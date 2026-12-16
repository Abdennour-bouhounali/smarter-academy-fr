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
 * LE PRIX de l'accès complet de l'élève, réglé par l'administration et lu par les pages des visiteurs
 * (GET /billing/status) : par mois, par an, ou en une fois jusqu'à une date. Avant le prix normal, des ÉTAPES facultatives
 * (19 € jusqu'au 23, puis 29 €…) : le jour choisit le prix, aucune tâche ne passe. Une étape peut aussi se limiter à N
 * élèves : le premier des deux, la date ou la dernière place, la termine. Qui s'est abonné à une étape garde
 * son prix à chaque renouvellement.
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
     * `accessUntil` : l'accès s'achète en une fois, jusqu'à ce jour. `until` et `next` : le dernier jour de ce prix et
     * celui qui suit. `places` : ce prix est réservé aux N premiers élèves.
     *
     * @return array{amountCents: int, currency: string, interval: string, intervalCount: int, accessUntil?: string, until?: string, next?: array{amountCents: int}, places?: int}|null
     */
    public function current(): ?array
    {
        $line = $this->line();
        $price = $line[0] ?? null;
        if ($price === null || $price->amount_cents <= 0 || ! $price->isOnSale()) {
            return null;
        }

        return [
            'amountCents' => $price->amount_cents,
            'currency' => $price->currency,
            'interval' => $price->billing_interval,
            'intervalCount' => $price->interval_count,
        ] + ($price->accessEnd() === null ? [] : ['accessUntil' => $price->access_until->toDateString()])
          + (isset($line[1]) ? ['until' => $price->sold_until->toDateString(), 'next' => ['amountCents' => $line[1]->amount_cents]] : [])
          + ($price->status === PlanPrice::STATUS_STEP && $price->places !== null ? ['places' => $price->places] : []);
    }

    /**
     * Ce que l'administrateur a réglé : le prix normal et les étapes encore à venir. Null tant qu'aucun prix n'est fixé.
     *
     * @return array{planId: int, name: string, amountCents: int, interval: string, accessUntil: ?string, ended: bool, steps: list<array{amountCents: int, until: string, places: ?int, sold: int}>}|null
     */
    public function schedule(): ?array
    {
        $line = $this->line();
        $normal = end($line);
        if ($normal === false || $normal->amount_cents <= 0) {
            return null;
        }
        $plan = $this->plan();

        return [
            'planId' => $plan->id,
            'name' => $plan->name,
            'amountCents' => $normal->amount_cents,
            'interval' => $normal->billing_interval,
            'accessUntil' => $normal->access_until?->toDateString(),
            'ended' => ! $normal->isOnSale(),
            'steps' => array_map(fn (PlanPrice $s) => $this->step($s) + ['sold' => $this->sold($s)], array_slice($line, 0, -1)),
        ];
    }

    /** @return list<PlanPrice> les étapes qui se vendent encore, dans l'ordre, puis le prix normal */
    private function line(): array
    {
        $version = $this->plan()?->currentVersion;
        if ($version?->activePrice === null) {
            return [];
        }
        $steps = $version->prices->where('status', PlanPrice::STATUS_STEP)
            ->filter(fn (PlanPrice $s) => $s->isOnSale() && ($s->places === null || $this->sold($s) < $s->places))->sortBy('sold_until')->values()->all();

        return [...$steps, $version->activePrice];
    }

    /** @return array{amountCents: int, until: string, places: ?int} */
    private function step(PlanPrice $step): array
    {
        return ['amountCents' => $step->amount_cents, 'until' => $step->sold_until->toDateString(), 'places' => $step->places];
    }

    /**
     * Les élèves qui ont payé ce prix de départ. Toutes les versions comptent : corriger l'offre ne remet pas le compteur
     * à zéro. Une page de paiement ouverte n'est pas une place prise.
     */
    private function sold(PlanPrice $step): int
    {
        $references = PlanPrice::query()->where('status', PlanPrice::STATUS_STEP)->where('amount_cents', $step->amount_cents)
            ->whereIn('plan_version_id', PlanVersion::where('plan_id', $step->version->plan_id)->select('id'))
            ->whereNotNull('provider_price_id')->select('provider_price_id');

        return Subscription::query()->whereIn('provider_price_id', $references)->distinct()->count('user_id');
    }

    /**
     * L'offre vendue en ligne : l'offre publique de l'élève et SON prix. Null tant qu'aucun prix n'est fixé.
     *
     * @return array{key: string, name: string, description: ?string, price: PlanPrice}|null
     */
    public function offer(): ?array
    {
        $plan = $this->plan();
        $price = $this->line()[0] ?? null;
        $sold = $price !== null && (isset(self::INTERVALS[$price->billing_interval]) ? $price->interval_count === 1 : $price->accessEnd() !== null);
        if (! $sold || $price->amount_cents <= 0 || ! $price->isOnSale()) {
            return null;
        }

        return ['key' => $plan->slug, 'name' => $plan->name, 'description' => $plan->description, 'price' => $price];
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
     * Une offre de config/billing.php (tarif fixé à la main chez le fournisseur) encaisse-t-elle le montant affiché ?
     * Sinon CheckoutService refuse de la vendre. L'offre de l'administration, elle, crée son tarif : voir offer().
     *
     * @param  array<string, mixed>|null  $offer  l'offre de config/billing.php
     */
    public function matches(?array $offer): bool
    {
        $price = $this->current();
        if ($price === null && $this->schedule() !== null) {
            return false; // l'accès vendu jusqu'à une date est terminé : rien d'autre ne se vend à sa place
        }

        return $price === null || $offer === null || (
            (int) ($offer['amount_cents'] ?? 0) === $price['amountCents']
            && ($offer['interval'] ?? null) === $price['interval']
            && $price['intervalCount'] === 1
        );
    }

    /**
     * @param  string  $interval  `month`, `year`, ou `one_time` : un paiement, l'accès jusqu'au `$accessUntil` (inclus)
     * @param  list<array{amountCents: int, until: string, places?: ?int}>  $steps  les prix d'avant, du premier au dernier, chacun jusqu'à son dernier jour (inclus) ou sa dernière place
     * @param  string|null  $name  le nom que lit l'acheteur sur la page de paiement ; null le laisse
     *
     * @throws DomainException montant, périodicité ou dates refusés, offre retirée, version en préparation
     */
    public function set(User $admin, int $amountCents, string $interval, ?string $accessUntil = null, array $steps = [], ?string $name = null): void
    {
        $once = $interval === PlanPrice::INTERVAL_ONE_TIME;
        if (! $once && ! isset(self::INTERVALS[$interval])) {
            throw new DomainException('Périodicité inconnue.');
        }
        $accessUntil = $once ? $accessUntil : null;
        $steps = array_map(fn (array $s) => ['amountCents' => (int) $s['amountCents'], 'until' => $s['until'], 'places' => isset($s['places']) ? (int) $s['places'] : null], array_values($steps));
        $this->check($amountCents, $once, $accessUntil, $steps);

        DB::transaction(function () use ($admin, $amountCents, $interval, $accessUntil, $steps, $name) {
            $now = $this->schedule();
            $running = array_map(fn (PlanPrice $s) => $this->step($s), array_slice($this->line(), 0, -1));
            $same = $now !== null && [$now['amountCents'], $now['interval'], $now['accessUntil'], $running] === [$amountCents, $interval, $accessUntil, $steps]
                && $this->plan()->currentVersion->activePrice->interval_count === 1;
            if (! $same) {
                $this->publish($admin, $amountCents, $interval, $accessUntil, $steps);
            }
            $plan = $this->plan();
            if (filled($name) && $plan->name !== trim($name)) {
                $this->plans->update($admin, $plan, ['name' => trim($name)]);
            }
        });
    }

    /** @param  list<array{amountCents: int, until: string, places: ?int}>  $steps */
    private function check(int $amountCents, bool $once, ?string $accessUntil, array $steps): void
    {
        foreach ([$amountCents, ...array_column($steps, 'amountCents')] as $cents) {
            if ($cents < 100 || $cents > 100_000) {
                throw new DomainException('Le prix est compris entre 1 € et 1 000 €.');
            }
        }
        $today = Carbon::now((string) config('app.school_timezone', 'Europe/Paris'))->toDateString();
        if ($once && ($accessUntil === null || $accessUntil <= $today)) {
            throw new DomainException('Choisissez une date de fin d’accès à venir.');
        }
        foreach ($steps as $i => $step) {
            if ($step['until'] < $today || ($i > 0 && $step['until'] <= $steps[$i - 1]['until'])) {
                throw new DomainException('Chaque prix de départ se termine après le précédent, et pas avant aujourd’hui.');
            }
            if ($accessUntil !== null && $step['until'] >= $accessUntil) {
                throw new DomainException('Un prix de départ se termine avant la fin de l’accès.');
            }
            if ($step['amountCents'] >= ($steps[$i + 1]['amountCents'] ?? $amountCents)) {
                throw new DomainException('Chaque prix est plus élevé que celui d’avant.');
            }
        }
    }

    /** @param  list<array{amountCents: int, until: string, places: ?int}>  $steps */
    private function publish(User $admin, int $amountCents, string $interval, ?string $accessUntil, array $steps): void
    {
        $price = [
            'amountCents' => $amountCents, 'currency' => 'EUR', 'billingInterval' => $interval,
            'intervalCount' => 1, 'durationDays' => self::INTERVALS[$interval] ?? null,
        ];
        $plan = $this->plan();
        $version = $plan === null
            ? $this->create($admin, $price)
            : $this->plans->updateVersion($admin, $this->plans->createVersion($admin, $plan, 'Nouveau prix de l’accès complet.'), null, $price);

        $version->prices()->where('status', PlanPrice::STATUS_STEP)->delete();
        $version->prices()->where('status', PlanPrice::STATUS_ACTIVE)->first()->update(['access_until' => $accessUntil]);
        foreach ($steps as $step) {
            $version->prices()->create([
                'currency' => 'EUR', 'amount_cents' => $step['amountCents'], 'billing_interval' => $interval, 'interval_count' => 1,
                'duration_days' => self::INTERVALS[$interval] ?? null, 'status' => PlanPrice::STATUS_STEP,
                'access_until' => $accessUntil, 'sold_until' => $step['until'], 'places' => $step['places'],
            ]);
        }
        $this->plans->publishVersion($admin, $version);
        if ($plan === null) {
            $this->plans->changeStatus($admin, $version->plan->fresh(), Plan::STATUS_ACTIVE);
        }
    }

    /** L'offre élève que le public voit : la première, active et publique. */
    private function plan(): ?Plan
    {
        return Plan::query()->ofType(Plan::TYPE_STUDENT)->public()->where('is_default', false)
            ->with(['currentVersion.activePrice', 'currentVersion.prices'])
            ->orderBy('display_order')->orderBy('id')->first();
    }

    /** @param  array<string, mixed>  $price */
    private function create(User $admin, array $price): PlanVersion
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

        return $plan->versions()->where('status', PlanVersion::STATUS_DRAFT)->firstOrFail();
    }
}
