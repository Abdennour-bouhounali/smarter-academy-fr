<?php

namespace App\Domain\Plans;

use App\Models\Plan;
use App\Models\PlanPrice;
use App\Models\PlanVersion;
use App\Models\Subscription;
use App\Models\User;
use DomainException;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;

/**
 * LE PRIX de l'accès complet de l'élève — un montant, une périodicité, réglés par l'administration et lus par les pages
 * des visiteurs (GET /billing/status).
 *
 * Changer le prix PUBLIE une nouvelle version de l'offre : un abonnement garde la version sous laquelle il a été pris et
 * sa date de fin. Qui a déjà payé n'est donc jamais touché par un changement de prix.
 */
class AccessPriceService
{
    public const SLUG = 'student-premium';

    public const INTERVALS = [PlanPrice::INTERVAL_MONTH => 30, PlanPrice::INTERVAL_YEAR => 365];

    public function __construct(private PlanAdminService $plans) {}

    /**
     * Le prix public en cours, ou null tant qu'aucun n'est fixé (une offre à 0 attend son prix : PlanSeeder).
     *
     * @return array{amountCents: int, currency: string, interval: string, intervalCount: int}|null
     */
    public function current(): ?array
    {
        $price = $this->plan()?->currentVersion?->activePrice;
        if ($price === null || $price->amount_cents <= 0) {
            return null;
        }

        return [
            'amountCents' => $price->amount_cents,
            'currency' => $price->currency,
            'interval' => $price->billing_interval,
            'intervalCount' => $price->interval_count,
        ];
    }

    /** Les élèves dont l'abonnement court encore : ils gardent leur offre jusqu'à son terme. */
    public function runningSubscribers(): int
    {
        return Subscription::query()
            ->whereIn('status', [Subscription::STATUS_ACTIVE, Subscription::STATUS_TRIALING, Subscription::STATUS_CANCELLED])
            ->whereHas('user', fn ($q) => $q->where('role', User::ROLE_STUDENT))
            ->get(['id', 'user_id', 'status', 'ends_at'])
            ->filter(fn (Subscription $s) => $s->isRunning(Carbon::now()))
            ->unique('user_id')
            ->count();
    }

    /**
     * Le tarif du fournisseur encaisse-t-il le montant affiché ? Le montant débité vient du tarif du FOURNISSEUR
     * (config/billing.php), pas d'ici : tant que les deux diffèrent, CheckoutService refuse de vendre.
     *
     * @param  array<string, mixed>|null  $offer  l'offre de config/billing.php
     */
    public function matches(?array $offer): bool
    {
        $price = $this->current();

        return $price === null || $offer === null || (
            (int) ($offer['amount_cents'] ?? 0) === $price['amountCents']
            && ($offer['interval'] ?? null) === $price['interval']
            && $price['intervalCount'] === 1
        );
    }

    /**
     * @throws DomainException montant ou périodicité refusés, offre retirée, version en préparation
     */
    public function set(User $admin, int $amountCents, string $interval): void
    {
        if (! isset(self::INTERVALS[$interval])) {
            throw new DomainException('Périodicité inconnue.');
        }
        if ($amountCents < 100 || $amountCents > 100_000) {
            throw new DomainException('Le prix est compris entre 1 € et 1 000 €.');
        }

        $now = $this->current();
        if ($now !== null && $now['amountCents'] === $amountCents && $now['interval'] === $interval && $now['intervalCount'] === 1) {
            return;
        }

        $price = [
            'amountCents' => $amountCents, 'currency' => 'EUR', 'billingInterval' => $interval,
            'intervalCount' => 1, 'durationDays' => self::INTERVALS[$interval],
        ];

        DB::transaction(function () use ($admin, $price) {
            $plan = $this->plan();
            if ($plan === null) {
                $this->create($admin, $price);

                return;
            }
            $version = $this->plans->createVersion($admin, $plan, 'Nouveau prix de l’accès complet.');
            $this->plans->publishVersion($admin, $this->plans->updateVersion($admin, $version, null, $price));
        });
    }

    /** L'offre élève que le public voit : la première, active et publique. */
    private function plan(): ?Plan
    {
        return Plan::query()->ofType(Plan::TYPE_STUDENT)->public()->where('is_default', false)
            ->with('currentVersion.activePrice')
            ->orderBy('display_order')->orderBy('id')->first();
    }

    /** @param  array<string, mixed>  $price */
    private function create(User $admin, array $price): void
    {
        if (Plan::where('slug', self::SLUG)->exists()) {
            throw new DomainException('L’offre « Élève — accès complet » existe mais n’est pas publique : réactivez-la dans « Offres ».');
        }
        $plan = $this->plans->create($admin, [
            'slug' => self::SLUG,
            'name' => 'Élève — accès complet',
            'description' => 'Toutes les leçons et tous les exercices de l’année.',
            'type' => Plan::TYPE_STUDENT,
            'isPublic' => true,
            'allowsRequests' => true,
            'price' => $price,
        ]);
        $this->plans->publishVersion($admin, $plan->versions()->where('status', PlanVersion::STATUS_DRAFT)->firstOrFail());
        $this->plans->changeStatus($admin, $plan->fresh(), Plan::STATUS_ACTIVE);
    }
}
