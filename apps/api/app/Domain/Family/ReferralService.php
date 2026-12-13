<?php

namespace App\Domain\Family;

use App\Models\FamilyReferral;
use App\Models\User;
use Illuminate\Database\QueryException;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Log;

/**
 * LE PARRAINAGE ENTRE FAMILLES (carte de décision d'achat, ligne « Platform ») : les familles arrivent par d'autres
 * familles. Chaque parent a UN code personnel, créé à la première demande, que porte son lien
 * `/parents?parrain=CODE`.
 *
 * Quand un NOUVEAU compte parent naît par la porte (SignInLinkService::consume) avec un code, l'arrivée est notée une
 * fois. Un code inconnu, le sien, ou un compte qui existait déjà : rien n'est noté, et l'inscription n'est jamais
 * bloquée. Le parrain ne voit qu'un nombre — jamais le nom ni l'adresse de la famille venue (vie privée).
 *
 * La récompense n'est PAS décidée : `family.referral.reward_cents` est vide, rien n'est promis, rien n'est payé.
 */
class ReferralService
{
    /** Lettres et chiffres sans 0/O/1/I : un code se lit et se recopie sans hésiter. */
    public const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

    public const LENGTH = 8;

    /** Le code du parent, créé à la première demande. */
    public function codeFor(User $parent): string
    {
        if ($parent->referral_code) {
            return $parent->referral_code;
        }
        for ($try = 0; $try < 5; $try++) {
            $code = self::generate();
            try {
                $parent->forceFill(['referral_code' => $code])->save();

                return $code;
            } catch (QueryException $e) {
                // Un code déjà pris (l'index unique l'a refusé) : on en tire un autre.
                $parent->referral_code = null;
            }
        }
        throw new \RuntimeException('referral code: no free code');
    }

    /** La forme d'un code, majuscules ; null si ce n'en est pas un. */
    public static function normalize(?string $code): ?string
    {
        $code = strtoupper(trim((string) $code));

        return preg_match('/^['.self::ALPHABET.']{'.self::LENGTH.'}$/', $code) === 1 ? $code : null;
    }

    /** Ce que voit le parrain : son code, son lien, combien de familles l'ont rejoint. Rien sur elles. */
    public function summary(User $parent): array
    {
        $code = $this->codeFor($parent);

        return [
            'code' => $code,
            'url' => rtrim((string) config('app.frontend_url'), '/').'/parents?parrain='.$code,
            'count' => FamilyReferral::where('referrer_id', $parent->id)->count(),
        ];
    }

    /**
     * Le nouveau parent vient d'un lien de parrainage : noté une fois. Silencieux en cas de doute — un code faux ne
     * dit rien et n'empêche rien.
     */
    public function recordJoin(User $newParent, ?string $code): void
    {
        $code = self::normalize($code);
        if ($code === null || ! $newParent->isParent()) {
            return;
        }
        $referrer = User::where('referral_code', $code)->first();
        if ($referrer === null || $referrer->id === $newParent->id || ! $referrer->isParent()) {
            return;
        }
        if (FamilyReferral::where('referred_id', $newParent->id)->exists()) {
            return;
        }
        try {
            FamilyReferral::create([
                'referrer_id' => $referrer->id,
                'referred_id' => $newParent->id,
                'state' => FamilyReferral::STATE_JOINED,
                'joined_at' => Carbon::now(),
            ]);
        } catch (QueryException $e) {
            // Déjà noté (index unique) : l'inscription ne s'arrête jamais pour un parrainage.
            Log::info('family.referral_not_recorded', ['error' => $e->getMessage()]);
        }
    }

    private static function generate(): string
    {
        $max = strlen(self::ALPHABET) - 1;
        $code = '';
        for ($i = 0; $i < self::LENGTH; $i++) {
            $code .= self::ALPHABET[random_int(0, $max)];
        }

        return $code;
    }
}
