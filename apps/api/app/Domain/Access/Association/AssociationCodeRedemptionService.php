<?php

namespace App\Domain\Access\Association;

use App\Domain\Access\ActivationCodes\ActivationCodeFormat;
use App\Domain\Access\EntitlementService;
use App\Models\AssociationCode;
use App\Models\AssociationCodeRedemption;
use App\Models\Entitlement;
use App\Models\User;
use Illuminate\Database\QueryException;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

/**
 * La SAISIE d'un code d'association, pour UN enfant.
 *
 *     code saisi → ce service → entitlements (type = activation_code, source = association_code)
 *                                       ↓
 *                              EntitlementService → ContentAccess
 *
 * Le droit est écrit MÊME paiements fermés : le jour où ils s'ouvrent, ces enfants sont déjà couverts. Le type
 * `activation_code` est réutilisé tel quel — c'est la notion existante la plus proche de « l'offre complète jusqu'à
 * une date » — ; `source` et `reason` (le nom de l'association) disent d'où il vient.
 *
 * Une place par enfant, tenue à trois niveaux comme pour les cartes : le verrou de la ligne (MySQL), la mise à jour
 * conditionnelle `seats_used < seats` (partout), l'index unique (code, enfant) et l'index (type, reference) des droits.
 * Un enfant déjà couvert par une association ne prend pas de seconde place : la réponse le dit, calmement.
 */
class AssociationCodeRedemptionService
{
    public const SOURCE = 'association_code';

    public function __construct(private EntitlementService $entitlements) {}

    /**
     * @return array{code: AssociationCode, alreadyCovered: bool, accessUntil: string}
     *
     * @throws AssociationCodeException
     */
    public function redeem(User $student, User $actor, ?string $rawCode): array
    {
        $normalized = ActivationCodeFormat::normalize($rawCode);
        if ($normalized === null) {
            throw $this->reject($student, AssociationCodeException::invalid());
        }
        $hash = ActivationCodeFormat::hash($normalized);
        $now = Carbon::now();

        $result = DB::transaction(function () use ($student, $actor, $hash, $now) {
            $code = AssociationCode::where('code_hash', $hash)->lockForUpdate()->first();

            if ($code === null || $code->isStopped()) {
                throw $this->reject($student, AssociationCodeException::invalid());
            }

            // APRÈS la recherche : un code inconnu reste `invalid` pour tout le monde (la page « carte » de l'élève
            // et d'un enseignant y renvoie). Avant 15 ans, l'accord du parent passe d'abord : aucun code ne l'enjambe.
            if (! $student->isStudent()) {
                throw AssociationCodeException::notAStudent();
            }
            if ($student->consent_status === User::CONSENT_PENDING) {
                throw AssociationCodeException::guardianPending();
            }

            // Déjà couvert (par ce code ou par un autre encore valable) : aucune place prise, aucune erreur.
            $held = $this->validRedemption($student, $now);
            if ($held !== null) {
                return ['code' => $held->code, 'alreadyCovered' => true];
            }

            if ($code->isExpired($now)) {
                throw $this->reject($student, AssociationCodeException::expired());
            }

            $applied = AssociationCode::where('id', $code->id)
                ->where('status', AssociationCode::STATUS_ACTIVE)
                ->whereColumn('seats_used', '<', 'seats')
                ->update(['seats_used' => DB::raw('seats_used + 1'), 'updated_at' => $now]);
            if ($applied !== 1) {
                throw $this->reject($student, AssociationCodeException::full());
            }

            try {
                $entitlement = Entitlement::create([
                    'user_id' => $student->id,
                    'type' => Entitlement::TYPE_ACTIVATION_CODE,
                    'status' => Entitlement::STATUS_ACTIVE,
                    'starts_at' => $now,
                    // Copié à la saisie : arrêter ou modifier le code ensuite ne retire rien.
                    'expires_at' => $code->accessExpiresAt(),
                    'source' => self::SOURCE,
                    'reference' => self::referenceFor($code, $student),
                    'reason' => $code->association_name,
                ]);
                AssociationCodeRedemption::create([
                    'association_code_id' => $code->id,
                    'student_id' => $student->id,
                    'redeemed_by' => $actor->id,
                    'entitlement_id' => $entitlement->id,
                ]);
            } catch (QueryException) {
                // Une course que le verrou n'a pas arrêtée (SQLite) : l'index unique a parlé, la transaction annule
                // aussi la place comptée.
                throw $this->reject($student, AssociationCodeException::invalid());
            }

            return ['code' => $code->fresh(), 'alreadyCovered' => false];
        });

        $this->entitlements->forget($student);

        return [
            ...$result,
            'accessUntil' => $result['code']->access_until->toDateString(),
        ];
    }

    /** La place encore valable d'un enfant, s'il en a une (le droit qu'elle a écrit n'a ni expiré ni été retiré). */
    public function validRedemption(User $student, ?Carbon $now = null): ?AssociationCodeRedemption
    {
        $now ??= Carbon::now();

        return AssociationCodeRedemption::with('code')
            ->where('student_id', $student->id)
            ->whereHas('entitlement', fn ($q) => $q->validNow($now))
            ->latest('id')
            ->first();
    }

    public static function referenceFor(AssociationCode $code, User $student): string
    {
        return 'association_code:'.$code->id.':'.$student->id;
    }

    /** Le code saisi n'est jamais journalisé, même faux. */
    private function reject(User $student, AssociationCodeException $e): AssociationCodeException
    {
        Log::info('association_code.rejected', ['user_id' => $student->id, 'reason' => $e->reason]);

        return $e;
    }
}
