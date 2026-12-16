<?php

namespace App\Domain\Billing;

use App\Domain\Plans\OfferSettings;
use App\Models\FamilyReferral;
use App\Models\Subscription;
use App\Models\User;
use Illuminate\Support\Carbon;

/**
 * LE PARRAINAGE RÉCOMPENSÉ. La famille invitée a une réduction sur son PREMIER paiement ; quand elle a payé, son parrain
 * en gagne une à son tour : déduite de son prochain prélèvement s'il est abonné, sinon gardée pour son prochain achat.
 * Toujours une réduction, jamais de l'argent versé. Une réduction gagnée reste due même si l'offre ferme ensuite.
 */
class ReferralRewardService
{
    /** Ce qui reste toujours à payer : le fournisseur n'encaisse pas une somme nulle. */
    private const MIN_PAYMENT_CENTS = 100;

    public function __construct(private OfferSettings $settings, private PaymentProviderRegistry $providers) {}

    /**
     * La réduction de ce parent sur un paiement de `$amountCents`.
     *
     * @return array{cents: int, rewards: list<int>} les gains de parrain consommés, par leur numéro
     */
    public function discountFor(User $payer, int $amountCents): array
    {
        $room = max(0, $amountCents - self::MIN_PAYMENT_CENTS);
        if (! $payer->isParent()) {
            return ['cents' => 0, 'rewards' => []];
        }
        $cents = $this->friendDiscount($payer);
        $rewards = [];
        foreach ($this->unused($payer)->orderBy('id')->get() as $row) {
            // Un gain se prend entier : celui qui ne tient plus dans ce paiement attend le suivant.
            if ($cents + $row->reward_cents <= $room) {
                $cents += $row->reward_cents;
                $rewards[] = $row->id;
            }
        }

        return ['cents' => min($cents, $room), 'rewards' => $rewards];
    }

    /** Un paiement a abouti : les gains utilisés sont pris, et le parrain de cette famille gagne le sien. */
    public function settle(CompletedCheckout $checkout): void
    {
        $payer = User::find((int) ($checkout->metadata['payer_id'] ?? 0));
        if ($payer === null || ! $payer->isParent() || ($checkout->metadata['kind'] ?? null) === CompletedCheckout::KIND_GROUP) {
            return;
        }
        $now = Carbon::now();
        $used = array_filter(explode(',', $checkout->metadata['rewards'] ?? ''), 'ctype_digit');
        $this->unused($payer)->whereIn('id', $used)->update(['reward_used_at' => $now]);

        $row = FamilyReferral::where('referred_id', $payer->id)->where('state', FamilyReferral::STATE_JOINED)->first();
        $offer = $this->settings->all()['referral'];
        if ($row === null || ! $offer['open']) {
            return;
        }
        $row->forceFill(['state' => FamilyReferral::STATE_PAID, 'paid_at' => $now, 'reward_cents' => $offer['referrerCents'] ?: null])->save();
        if ($row->reward_cents !== null && $this->creditRunning($row)) {
            $row->forceFill(['reward_used_at' => $now])->save();
        }
    }

    /** @return array{open: bool, friendCents: int, referrerCents: int, paid: int, waitingCents: int} ce que lit le parrain */
    public function summary(User $parent, bool $selling): array
    {
        $offer = $this->settings->all()['referral'];
        $open = $selling && $offer['open'];

        return [
            'open' => $open,
            'friendCents' => $open ? $offer['friendCents'] : 0,
            'referrerCents' => $open ? $offer['referrerCents'] : 0,
            'paid' => FamilyReferral::where('referrer_id', $parent->id)->where('state', FamilyReferral::STATE_PAID)->count(),
            'waitingCents' => (int) $this->unused($parent)->sum('reward_cents'),
        ];
    }

    private function friendDiscount(User $payer): int
    {
        $offer = $this->settings->all()['referral'];

        return $offer['open'] && FamilyReferral::where('referred_id', $payer->id)->where('state', FamilyReferral::STATE_JOINED)->exists()
            ? $offer['friendCents'] : 0;
    }

    private function unused(User $referrer)
    {
        return FamilyReferral::where('referrer_id', $referrer->id)->where('state', FamilyReferral::STATE_PAID)
            ->whereNotNull('reward_cents')->whereNull('reward_used_at');
    }

    /** Un abonnement qui se renouvelle : le gain se déduit du prochain prélèvement, chez le fournisseur. */
    private function creditRunning(FamilyReferral $row): bool
    {
        $subscription = Subscription::where('payer_id', $row->referrer_id)->where('status', Subscription::STATUS_ACTIVE)
            ->where('cancel_at_period_end', false)->whereNotNull('provider_customer_id')
            ->where(fn ($q) => $q->whereNull('provider_status')->orWhere('provider_status', '!=', ProviderSubscriptionState::PAID_ONCE))
            ->orderByDesc('id')->get()->first(fn (Subscription $s) => $s->isRunning());
        $provider = $subscription !== null && $this->providers->has($subscription->provider) ? $this->providers->get($subscription->provider) : null;
        if (! $provider instanceof OneOffPayments) {
            return false;
        }
        // Une panne fait échouer l'évènement : le fournisseur le relivre, et la clé empêche un second crédit.
        $provider->creditCustomer($subscription->provider_customer_id, $row->reward_cents, 'EUR', 'Parrainage', "referral-{$row->id}");

        return true;
    }
}
