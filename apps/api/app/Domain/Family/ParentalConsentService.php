<?php

namespace App\Domain\Family;

use App\Domain\Admin\UserDeletionService;
use App\Domain\Billing\CheckoutFailedException;
use App\Domain\Billing\SubscriptionManager;
use App\Domain\Identity\LegalConsent;
use App\Models\ParentalConsent;
use App\Models\ParentLink;
use App\Models\User;
use App\Notifications\ParentalConsentRequestNotification;
use DomainException;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Str;
use Throwable;

/**
 * L'ACCORD DU PARENT (PARENT_SPACE.md §2quater ; propriétaire, 2026-12-13).
 *
 * Avant 15 ans, c'est le parent qui autorise l'enfant, et non l'inverse. Un enfant inscrit seul donne l'adresse d'un
 * parent ; son compte ATTEND (`users.consent_status = pending`). Le parent reçoit un courriel, ouvre une page, répond
 * par un bouton. Son « oui » crée son propre compte (adresse prouvée par le courriel, aucun mot de passe) et le lien
 * parent ↔ enfant. Son « non », ou son silence au bout de `family.consent_wait_days`, supprime le compte de l'enfant.
 *
 * Un élève de 15 ans ou plus n'attend personne : la même demande, pour lui, est une INVITATION que le parent peut
 * ignorer sans conséquence.
 *
 * Le jeton du courriel n'est gardé que sous forme de condensat, et meurt avec la réponse.
 */
class ParentalConsentService
{
    public function __construct(private UserDeletionService $deletion, private SubscriptionManager $subscriptions) {}

    /**
     * Ouvre une demande et envoie le courriel. Une demande déjà ouverte pour cet élève est fermée : un seul lien vit.
     *
     * @return bool le courriel est-il parti ?
     */
    public function request(User $student, string $guardianEmail, string $kind): bool
    {
        $token = Str::random(40);

        $consent = DB::transaction(function () use ($student, $guardianEmail, $kind, $token) {
            ParentalConsent::where('student_id', $student->id)
                ->where('status', ParentalConsent::STATUS_REQUESTED)
                ->update(['status' => ParentalConsent::STATUS_EXPIRED, 'token_hash' => null]);

            return ParentalConsent::create([
                'student_id' => $student->id,
                'guardian_email' => mb_strtolower(trim($guardianEmail)),
                'kind' => $kind,
                'status' => ParentalConsent::STATUS_REQUESTED,
                'method' => ParentalConsent::METHOD_EMAIL_REQUEST,
                'token_hash' => self::hash($token),
                'consent_version' => (string) config('family.consent_version'),
                'requested_at' => Carbon::now(),
                'expires_at' => Carbon::now()->addDays((int) config('family.consent_wait_days', 7)),
            ]);
        });

        return $this->send($consent, $student, $token, false);
    }

    /** La demande que porte ce jeton, encore ouverte — sinon un refus qui dit pourquoi. */
    public function open(string $token): ParentalConsent
    {
        $consent = ParentalConsent::with('student')->where('token_hash', self::hash($token))->first();
        if ($consent === null || $consent->student === null) {
            throw new FamilyException(FamilyException::REQUEST_INVALID, 'Ce lien n’est pas valable.', 404);
        }
        if (! $consent->isOpen()) {
            throw new FamilyException(FamilyException::REQUEST_CLOSED, 'Cette demande est close.', 410);
        }

        return $consent;
    }

    /**
     * Le « oui » du parent. Crée son compte s'il n'en a pas, le lien, et libère le compte de l'enfant.
     *
     * @return array{parent: User, student: User}
     */
    public function grant(string $token): array
    {
        return DB::transaction(function () use ($token) {
            $consent = $this->open($token);
            $student = $consent->student;

            $parent = User::whereRaw('LOWER(email) = ?', [$consent->guardian_email])->first();
            if ($parent !== null && ! $parent->isParent()) {
                // Une adresse déjà prise par un compte élève ou enseignant ne devient pas un parent en silence.
                throw new FamilyException(FamilyException::GUARDIAN_EMAIL_IN_USE, 'Cette adresse appartient déjà à un autre compte.', 409);
            }
            if ($parent === null) {
                // Elle a ouvert le lien reçu à cette adresse : l'adresse est prouvée. Aucun mot de passe.
                $parent = new User([
                    'email' => $consent->guardian_email,
                    'role' => User::ROLE_PARENT,
                    ...LegalConsent::current()->attributes(),
                ]);
                $parent->email_verified_at = Carbon::now();
                $parent->save();
            } elseif (! $parent->hasVerifiedEmail()) {
                $parent->forceFill(['email_verified_at' => Carbon::now()])->save();
            }

            self::link($parent, $student, $consent->consent_version);

            $consent->update([
                'parent_id' => $parent->id,
                'status' => ParentalConsent::STATUS_GRANTED,
                'decided_at' => Carbon::now(),
                'token_hash' => null,
            ]);
            if ($consent->kind === ParentalConsent::KIND_CONSENT) {
                $student->forceFill(['consent_status' => User::CONSENT_GRANTED])->save();
            }

            return ['parent' => $parent, 'student' => $student];
        });
    }

    /** Le « non » du parent : la demande est close ; le compte d'un enfant de moins de 15 ans est supprimé. */
    public function refuse(string $token): void
    {
        $consent = $this->open($token);
        $student = $consent->student;
        $consent->update(['status' => ParentalConsent::STATUS_REFUSED, 'decided_at' => Carbon::now(), 'token_hash' => null]);

        if ($consent->kind === ParentalConsent::KIND_CONSENT && $student->consent_status === User::CONSENT_PENDING) {
            $this->deletion->erase($student, 'parental_consent_refused');
        }
    }

    /** Ce parent est-il celui qui a donné son accord pour cet enfant ? Lui seul retire l'accord ou supprime le compte. */
    public function guardianConsent(User $parent, User $student): ?ParentalConsent
    {
        return ParentalConsent::where('student_id', $student->id)
            ->where('parent_id', $parent->id)
            ->where('kind', ParentalConsent::KIND_CONSENT)
            ->where('status', ParentalConsent::STATUS_GRANTED)
            ->latest('id')
            ->first();
    }

    /**
     * Le parent retire son accord : le compte de l'enfant se ferme (désactivé, jetons révoqués), ses données restent
     * jusqu'à ce que le parent les supprime. Le lien est rompu.
     */
    public function withdraw(User $parent, User $student): void
    {
        $consent = $this->guardianConsent($parent, $student)
            ?? throw new FamilyException(FamilyException::NOT_GUARDIAN, 'Seul le parent qui a donné son accord peut le retirer.', 403);

        // Le compte se ferme : sa carte n'est plus débitée au renouvellement.
        try {
            $this->subscriptions->stopRenewals($student);
        } catch (CheckoutFailedException) {
            throw new FamilyException('payment_unavailable', 'Le service de paiement ne répond pas : l’abonnement n’a pas pu être arrêté. Réessayez dans quelques instants.', 503);
        }

        DB::transaction(function () use ($consent, $parent, $student) {
            $consent->update(['status' => ParentalConsent::STATUS_WITHDRAWN, 'withdrawn_at' => Carbon::now()]);
            ParentLink::where('parent_id', $parent->id)->where('student_id', $student->id)
                ->update(['status' => ParentLink::STATUS_REVOKED, 'revoked_at' => Carbon::now(), 'revoked_by' => 'parent']);
            $student->forceFill(['account_status' => User::STATUS_DISABLED, 'consent_status' => User::CONSENT_PENDING])->save();
            $student->tokens()->delete();
        });
    }

    /** Le parent supprime le compte de son enfant, complètement. */
    public function erase(User $parent, User $student): void
    {
        if ($this->guardianConsent($parent, $student) === null) {
            throw new FamilyException(FamilyException::NOT_GUARDIAN, 'Seul le parent qui a donné son accord peut supprimer ce compte.', 403);
        }
        try {
            $this->deletion->erase($student, 'deleted_by_guardian');
        } catch (DomainException $e) {
            throw new FamilyException('payment_unavailable', $e->getMessage(), 503);
        }
    }

    /**
     * Le passage quotidien : un rappel au troisième jour, la suppression au terme de l'attente.
     *
     * @return array{reminded: int, erased: int, expired: int}
     */
    public function sweep(): array
    {
        $done = ['reminded' => 0, 'erased' => 0, 'expired' => 0];
        $now = Carbon::now();

        ParentalConsent::with('student')
            ->where('status', ParentalConsent::STATUS_REQUESTED)
            ->where('expires_at', '<=', $now)
            ->get()
            ->each(function (ParentalConsent $consent) use (&$done) {
                $consent->update(['status' => ParentalConsent::STATUS_EXPIRED, 'token_hash' => null]);
                $done['expired']++;
                $student = $consent->student;
                if ($consent->kind === ParentalConsent::KIND_CONSENT && $student?->consent_status === User::CONSENT_PENDING) {
                    $this->deletion->erase($student, 'parental_consent_never_given');
                    $done['erased']++;
                }
            });

        ParentalConsent::with('student')
            ->where('status', ParentalConsent::STATUS_REQUESTED)
            ->where('kind', ParentalConsent::KIND_CONSENT)
            ->whereNull('reminded_at')
            ->where('requested_at', '<=', $now->copy()->subDays((int) config('family.consent_reminder_days', 3)))
            ->get()
            ->each(function (ParentalConsent $consent) use (&$done) {
                // Le jeton d'origine n'existe plus en clair : le rappel en porte un neuf, qui remplace l'ancien.
                $token = Str::random(40);
                $consent->update(['token_hash' => self::hash($token), 'reminded_at' => Carbon::now()]);
                if ($consent->student !== null && $this->send($consent, $consent->student, $token, true)) {
                    $done['reminded']++;
                }
            });

        return $done;
    }

    /** Le lien parent ↔ enfant, créé ou rétabli. Les plafonds de PARENT_SPACE.md §2ter tiennent. */
    public static function link(User $parent, User $student, string $consentVersion): ParentLink
    {
        $existing = ParentLink::where('parent_id', $parent->id)->where('student_id', $student->id)->first();
        if ($existing?->status !== ParentLink::STATUS_ACTIVE) {
            $children = ParentLink::where('parent_id', $parent->id)->where('status', ParentLink::STATUS_ACTIVE)->count();
            if ($children >= (int) config('family.max_children', 6)) {
                throw new FamilyException(FamilyException::TOO_MANY_CHILDREN, 'Trop d\'enfants liés.');
            }
            $parents = ParentLink::where('student_id', $student->id)->where('status', ParentLink::STATUS_ACTIVE)->count();
            if ($parents >= (int) config('family.max_parents', 4)) {
                throw new FamilyException(FamilyException::TOO_MANY_PARENTS, 'Trop de parents liés.');
            }
        }
        $attributes = [
            'status' => ParentLink::STATUS_ACTIVE,
            'consent_version' => $consentVersion,
            'consented_at' => Carbon::now(),
            'linked_at' => Carbon::now(),
            'revoked_at' => null,
            'revoked_by' => null,
        ];

        return $existing
            ? tap($existing)->update($attributes)
            : ParentLink::create(['parent_id' => $parent->id, 'student_id' => $student->id, ...$attributes]);
    }

    public static function url(string $token): string
    {
        return rtrim((string) config('app.frontend_url'), '/').'/accord/'.$token;
    }

    private static function hash(string $token): string
    {
        return hash('sha256', $token);
    }

    private function send(ParentalConsent $consent, User $student, string $token, bool $reminder): bool
    {
        $daysLeft = max(1, (int) ceil(Carbon::now()->diffInHours($consent->expires_at, false) / 24));
        try {
            Notification::route('mail', $consent->guardian_email)->notify(new ParentalConsentRequestNotification(
                trim((string) $student->first_name), $consent->kind, self::url($token), $daysLeft, $reminder,
            ));

            return true;
        } catch (Throwable $e) {
            Log::warning('family.consent_mail_failed', ['consent' => $consent->id, 'error' => $e->getMessage()]);

            return false;
        }
    }
}
