<?php

namespace App\Domain\Billing;

use App\Domain\Access\Association\AssociationCodeAdminService;
use App\Domain\Plans\AccessPriceService;
use App\Domain\Plans\OfferSettings;
use App\Domain\School\SchoolAccess;
use App\Models\AssociationCode;
use App\Models\Payment;
use App\Models\PlanPrice;
use App\Models\User;
use DomainException;
use Illuminate\Support\Carbon;

/**
 * L'ACHAT D'UN GROUPE : une personne paie N places en une fois (le directeur d'une école, un parent pour plusieurs
 * familles) et reçoit UN code à partager. Le code est celui des associations (AssociationCode) : une place par enfant,
 * saisie par la même page « J'ai un code ». Rien ne se renouvelle.
 */
class GroupOfferService
{
    public function __construct(
        private OfferSettings $settings,
        private AccessPriceService $price,
        private PaymentGate $gate,
        private PaymentProviderRegistry $providers,
        private AssociationCodeAdminService $codes,
    ) {}

    public static function audienceOf(User $buyer): ?string
    {
        return match (true) {
            $buyer->isParent() => OfferSettings::PARENTS,
            $buyer->isSchoolAdmin() => OfferSettings::SCHOOL,
            default => null,
        };
    }

    /**
     * Les prix par élève d'une offre, au prix d'aujourd'hui. Vide tant que l'offre, le paiement ou le prix manque.
     *
     * @return list<array{min: int, percent: int, unitCents: int}>
     */
    public function tiers(string $audience): array
    {
        $offer = $this->gate->isOpen() ? $this->price->offer() : null;
        $group = $this->settings->all()[$audience];
        if ($offer === null || ! $group['open']) {
            return [];
        }

        return array_map(fn (array $t) => $t + ['unitCents' => $this->unit($offer['price'], $t['percent'])], $group['tiers']);
    }

    /** @return array<string, mixed> ce que montre la page de l'acheteur */
    public function state(User $buyer): array
    {
        $tiers = $this->tiers(self::audienceOf($buyer));
        $price = $tiers === [] ? null : $this->price->offer()['price'];

        return [
            'open' => $tiers !== [],
            'tiers' => $tiers,
            'fullCents' => $price?->amount_cents,
            'accessUntil' => $price === null ? null : $this->accessUntil($price)->toDateString(),
            'maxSeats' => OfferSettings::MAX_SEATS,
            'purchases' => AssociationCode::where('buyer_id', $buyer->id)->orderByDesc('id')->get()
                ->map(fn (AssociationCode $c) => $this->codes->present($c, true) + ['amountCents' => $c->amount_cents])->values()->all(),
        ];
    }

    /**
     * @throws DomainException offre fermée, nombre refusé
     * @throws PaymentsClosedException
     * @throws CheckoutFailedException
     */
    public function start(User $buyer, int $seats): string
    {
        $this->gate->assertOpen();
        $audience = self::audienceOf($buyer);
        $tiers = $this->tiers($audience);
        $tier = collect($tiers)->where('min', '<=', $seats)->last();
        $provider = $this->providers->get(config('billing.provider', 'stripe'));
        if ($tiers === [] || ! $provider instanceof OneOffPayments) {
            throw new DomainException("Cette offre n'est pas disponible.");
        }
        if ($tier === null || $seats > OfferSettings::MAX_SEATS) {
            throw new DomainException("Cette offre va de {$tiers[0]['min']} à ".OfferSettings::MAX_SEATS.' élèves.');
        }

        $until = $this->accessUntil($this->price->offer()['price'])->toDateString();
        $name = $audience === OfferSettings::SCHOOL ? SchoolAccess::schoolOf($buyer)->name : 'Groupe de '.$buyer->first_name;
        $metadata = [
            'kind' => CompletedCheckout::KIND_GROUP, 'payer_id' => (string) $buyer->id, 'audience' => $audience,
            'seats' => (string) $seats, 'access_until' => $until, 'name' => mb_substr(trim($name), 0, 120),
        ];

        return $provider->createPaymentSession(
            productName: 'Accès complet par élève, jusqu’au '.Carbon::parse($until)->locale('fr')->isoFormat('D MMMM YYYY'),
            unitCents: $tier['unitCents'],
            currency: 'EUR',
            quantity: $seats,
            clientReferenceId: (string) $buyer->id,
            successUrl: config("billing.return_urls.{$audience}_group").'?statut=succes',
            cancelUrl: config("billing.return_urls.{$audience}_group").'?statut=annule',
            metadata: $metadata,
            customerEmail: $buyer->routeNotificationForMail(),
            idempotencyKey: 'group_'.hash('sha256', json_encode($metadata).$tier['unitCents'].'|'.floor(time() / 600)),
        )->url;
    }

    /** Le groupe est payé : son code naît, une seule fois par paiement. Appelé dans la transaction du webhook. */
    public function fulfil(CompletedCheckout $checkout): void
    {
        $meta = $checkout->metadata;
        if (($meta['kind'] ?? null) !== CompletedCheckout::KIND_GROUP || AssociationCode::where('payment_reference', $checkout->paymentId)->exists()) {
            return;
        }
        $buyer = User::find((int) ($meta['payer_id'] ?? 0));
        if ($buyer === null) {
            // Payé par un compte disparu entre-temps : l'évènement reste en échec, visible, au lieu de se perdre.
            throw new \RuntimeException('Achat de groupe sans acheteur connu.');
        }

        $this->codes->create($buyer, [
            'associationName' => $meta['name'],
            'seats' => (int) $meta['seats'],
            'redeemUntil' => $meta['access_until'],
            'accessUntil' => $meta['access_until'],
            'purchase' => [
                'buyer_id' => $buyer->id, 'audience' => $meta['audience'],
                'amount_cents' => $checkout->amountCents, 'payment_reference' => $checkout->paymentId,
            ],
        ]);
        Payment::updateOrCreate(
            ['provider' => $checkout->provider, 'external_reference' => $checkout->paymentId],
            [
                'user_id' => $buyer->id, 'amount_cents' => $checkout->amountCents, 'currency' => $checkout->currency,
                'status' => Payment::STATUS_SUCCEEDED, 'paid_at' => $checkout->paidAt ?? Carbon::now(),
            ],
        );
    }

    private function unit(PlanPrice $price, int $percent): int
    {
        return max(100, (int) round($price->amount_cents * (100 - $percent) / 100));
    }

    /** Le dernier jour ouvert : la date de l'offre, sinon un mois ou un an à partir d'aujourd'hui. */
    private function accessUntil(PlanPrice $price): Carbon
    {
        $today = Carbon::now((string) config('app.school_timezone', 'Europe/Paris'))->startOfDay();

        return match (true) {
            $price->accessEnd() !== null => $price->access_until->copy(),
            $price->billing_interval === PlanPrice::INTERVAL_MONTH => $today->addMonthNoOverflow(),
            default => $today->addYear(),
        };
    }
}
