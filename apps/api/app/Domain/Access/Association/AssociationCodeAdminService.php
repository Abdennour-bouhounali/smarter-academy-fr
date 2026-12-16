<?php

namespace App\Domain\Access\Association;

use App\Domain\Access\ActivationCodes\ActivationCodeFormat;
use App\Domain\Admin\ActivityLogger;
use App\Models\ActivationCode;
use App\Models\AssociationCode;
use App\Models\User;
use Illuminate\Support\Carbon;
use RuntimeException;

/**
 * Les gestes de l'administrateur sur les codes d'association : créer, arrêter, présenter.
 *
 * Le code a la forme des cartes d'activation (XXXX-XXXX-XXXX, ActivationCodeFormat) : un parent le tape comme il
 * taperait une carte, en minuscules ou avec des espaces. Il ne doit jamais coïncider avec une carte : l'élève qui le
 * saisit sur sa page « carte » est renvoyé ici quand la carte est inconnue.
 */
class AssociationCodeAdminService
{
    /** Le lendemain du brevet 2027 : le terme par défaut de l'accès offert (brief du 2026-12-13). */
    public const DEFAULT_ACCESS_UNTIL = '2027-06-29';

    public function __construct(private ActivityLogger $log) {}

    /**
     * @param  array{associationName: string, seats: int, redeemUntil: string, accessUntil?: ?string, purchase?: array<string, mixed>}  $attrs
     */
    public function create(User $admin, array $attrs): AssociationCode
    {
        $code = $this->freshCode();
        $normalized = ActivationCodeFormat::normalize($code);

        $row = AssociationCode::create([
            'association_name' => trim($attrs['associationName']),
            'code_hash' => ActivationCodeFormat::hash($normalized),
            'code_hint' => ActivationCodeFormat::hint($normalized),
            'code_secret' => $code,
            'seats' => (int) $attrs['seats'],
            'seats_used' => 0,
            'redeem_until' => $attrs['redeemUntil'],
            'access_until' => $attrs['accessUntil'] ?? self::DEFAULT_ACCESS_UNTIL,
            'status' => AssociationCode::STATUS_ACTIVE,
            'created_by' => $admin->id,
            ...($attrs['purchase'] ?? []),
        ]);

        $this->log->log($admin, 'association_code.created', 'association_code', $row->id, null, [
            'association' => $row->association_name,
            'seats' => $row->seats,
            'redeem_until' => $row->redeem_until->toDateString(),
            'access_until' => $row->access_until->toDateString(),
        ]);

        return $row;
    }

    /** Arrête les NOUVELLES saisies. Les droits déjà écrits restent tels quels jusqu'à leur terme. */
    public function stop(User $admin, AssociationCode $code): AssociationCode
    {
        if (! $code->isStopped()) {
            $code->forceFill(['status' => AssociationCode::STATUS_STOPPED, 'stopped_at' => Carbon::now()])->save();
            $this->log->log($admin, 'association_code.stopped', 'association_code', $code->id,
                ['status' => AssociationCode::STATUS_ACTIVE], ['status' => AssociationCode::STATUS_STOPPED]);
        }

        return $code;
    }

    /** La ligne de la liste ; `withCode` ajoute le code en clair (la fiche imprimable, l'administrateur seul). */
    public function present(AssociationCode $code, bool $withCode = false): array
    {
        $now = Carbon::now();
        $state = match (true) {
            $code->isStopped() => 'stopped',
            $code->isExpired($now) => 'expired',
            $code->isFull() => 'full',
            default => 'active',
        };

        return [
            'id' => $code->id,
            'associationName' => $code->association_name,
            'hint' => $code->code_hint,
            'seats' => $code->seats,
            'seatsUsed' => $code->seats_used,
            'redeemUntil' => $code->redeem_until->toDateString(),
            'accessUntil' => $code->access_until->toDateString(),
            'status' => $code->status,
            'state' => $state,
            'createdAt' => $code->created_at?->toIso8601String(),
            'stoppedAt' => $code->stopped_at?->toIso8601String(),
            // Né d'un achat de groupe (`school`, `parents`), sinon null : offert par l'administration.
            'audience' => $code->audience,
            ...($withCode ? ['code' => $code->code_secret] : []),
        ];
    }

    private function freshCode(): string
    {
        for ($i = 0; $i < 10; $i++) {
            $code = ActivationCodeFormat::generate();
            $hash = ActivationCodeFormat::hash(ActivationCodeFormat::normalize($code));
            if (! AssociationCode::where('code_hash', $hash)->exists() && ! ActivationCode::where('code_hash', $hash)->exists()) {
                return $code;
            }
        }

        throw new RuntimeException('Impossible de tirer un code d’association libre.');
    }
}
