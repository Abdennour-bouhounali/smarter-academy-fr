<?php

namespace App\Domain\Family;

use App\Domain\Identity\LegalConsent;
use App\Domain\Registration\RegistrationGate;
use App\Models\SignInLink;
use App\Models\User;
use App\Notifications\SignInLinkNotification;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Str;
use Throwable;

/**
 * LE LIEN D'ENTRÉE DU PARENT (PARENT_SPACE.md §2quater ; propriétaire, 2026-12-13) : une adresse, un courriel, un
 * bouton. Pas de mot de passe à inventer ni à retenir.
 *
 * Le compte ne naît PAS à la demande du lien (n'importe qui peut taper n'importe quelle adresse) : il naît quand le
 * lien est OUVERT, ce qui prouve l'adresse. Le lien ne sert qu'une fois et vit `family.sign_in_link_minutes`.
 *
 * Réservé aux parents : une adresse qui appartient à un élève ou à un enseignant ne reçoit rien — ces comptes ont leur
 * mot de passe.
 */
class SignInLinkService
{
    public const SENT = 'sent';

    public const CLOSED = 'closed';

    public const CONSENT_NEEDED = 'consent_needed';

    public function __construct(private RegistrationGate $gate, private ReferralService $referrals) {}

    /**
     * @return string SENT (la réponse est la même que l'adresse soit connue ou non), CLOSED (adresse inconnue et
     *                inscriptions fermées), CONSENT_NEEDED (adresse inconnue, case non cochée)
     */
    public function request(string $email, bool $legalAccepted, ?string $referralCode = null): string
    {
        $email = mb_strtolower(trim($email));
        $user = User::whereRaw('LOWER(email) = ?', [$email])->first();

        if ($user === null) {
            if (! $this->gate->isOpen()) {
                return self::CLOSED;
            }
            if (! $legalAccepted) {
                return self::CONSENT_NEEDED;
            }
        } elseif (! $user->isParent() || ! $user->hasActiveAccount()) {
            return self::SENT;
        }

        $token = Str::random(40);
        $minutes = (int) config('family.sign_in_link_minutes', 30);
        SignInLink::create([
            'email' => $email,
            'token_hash' => hash('sha256', $token),
            'legal_accepted' => $legalAccepted,
            // Le code « parrain » venu de /parents : il ne sert que si le compte naît de ce lien.
            'referral_code' => ReferralService::normalize($referralCode),
            'expires_at' => Carbon::now()->addMinutes($minutes),
        ]);

        try {
            Notification::route('mail', $email)->notify(new SignInLinkNotification(
                rtrim((string) config('app.frontend_url'), '/').'/entrer/'.$token, $minutes,
            ));
        } catch (Throwable $e) {
            Log::warning('family.sign_in_mail_failed', ['error' => $e->getMessage()]);
        }

        return self::SENT;
    }

    /** Ouvre le lien : rend le parent, créé à cet instant s'il n'existait pas. */
    public function consume(string $token): User
    {
        return DB::transaction(function () use ($token) {
            $link = SignInLink::where('token_hash', hash('sha256', $token))->lockForUpdate()->first();
            if ($link === null || $link->used_at !== null || $link->expires_at->isPast()) {
                throw new FamilyException(FamilyException::SIGN_IN_LINK_INVALID, 'Ce lien a déjà servi ou a expiré.', 410);
            }
            $link->update(['used_at' => Carbon::now()]);

            $user = User::whereRaw('LOWER(email) = ?', [$link->email])->first();
            if ($user === null) {
                if (! $link->legal_accepted) {
                    throw new FamilyException(FamilyException::SIGN_IN_LINK_INVALID, 'Ce lien n’est pas valable.', 410);
                }
                $user = new User([
                    'email' => $link->email,
                    'role' => User::ROLE_PARENT,
                    ...LegalConsent::current()->attributes(),
                ]);
                $user->email_verified_at = Carbon::now();
                $user->save();
                $this->referrals->recordJoin($user, $link->referral_code);
            } elseif (! $user->isParent() || ! $user->hasActiveAccount()) {
                throw new FamilyException(FamilyException::SIGN_IN_LINK_INVALID, 'Ce lien n’est pas valable.', 410);
            } elseif (! $user->hasVerifiedEmail()) {
                $user->forceFill(['email_verified_at' => Carbon::now()])->save();
            }

            return $user;
        });
    }
}
