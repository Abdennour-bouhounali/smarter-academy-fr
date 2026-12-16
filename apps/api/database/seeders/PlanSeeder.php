<?php

namespace Database\Seeders;

use App\Domain\Plans\EntitlementKeys as K;
use App\Models\Plan;
use App\Models\PlanEntitlement;
use App\Models\PlanPrice;
use App\Models\PlanPricingTier;
use App\Models\PlanVersion;
use Illuminate\Database\Seeder;

/**
 * Les OFFRES INITIALES — des valeurs de départ configurables, jamais des
 * règles.
 *
 * La CLASSE est gratuite (propriétaire, 2026-12-16) : le professeur l'ouvre,
 * envoie son lien, les élèves la rejoignent, sans limite et sans payer. Pour
 * les leçons payantes, chaque élève a son propre abonnement ; le professeur
 * ne paie rien et ne couvre personne. Aucune offre professeur ne se vend.
 *
 *   teacher-free      l'offre par défaut du professeur, effective sans ligne ;
 *   student-premium   l'accès complet de l'élève.
 *
 * IDEMPOTENT et NON DESTRUCTIF : une offre dont le slug existe déjà n'est
 * pas touchée. Aucun abonnement n'est créé ici. Les montants sont en
 * centimes d'euro.
 *
 * LES PRIX : le propriétaire ne les a pas encore fixés (le paiement est
 * fermé par défaut — PaymentGate). Seul le prix de l'élève est connu : celui
 * de config/billing.php (35 € par an). Tout autre montant payant vaut
 * PRICE_TO_BE_DECIDED_BY_OWNER (0) ; une formule à 0 ne se demande pas et ne
 * s'achète pas (SubscriptionRequestService, PlanCatalog::purchasable). La
 * formule gratuite du professeur vaut FREE.
 */
class PlanSeeder extends Seeder
{
    /** Un prix que le propriétaire n'a pas encore fixé : rien ne se vend à ce prix. */
    public const PRICE_TO_BE_DECIDED_BY_OWNER = 0;

    /** Une gratuité voulue par la structure de l'offre, pas un prix en attente. */
    public const FREE = 0;

    public function run(): void
    {
        $this->seed('teacher-free', [
            // Les NOMS et descriptions sont ce que le professeur et l'élève lisent
            // dans leur espace ; l'administration les modifie depuis le panneau.
            'name' => 'Professeur — gratuit',
            'description' => 'Autant de classes et d’élèves que vous voulez. Chaque élève a son propre abonnement pour les leçons payantes.',
            'type' => Plan::TYPE_TEACHER,
            'status' => Plan::STATUS_ACTIVE,
            'display_order' => 0,
            'is_public' => true,
            'is_default' => true,
            'allows_requests' => false,
        ], [
            K::STUDENTS_TOTAL_MAX => null,
            K::CLASSROOMS_MAX => null,
            K::STUDENTS_PER_CLASSROOM_MAX => null,
            K::LESSONS_VISIBILITY => true,
            K::LESSONS_BULK_ACTIONS => true,
            K::PROGRESS_CLASS => true,
            K::PROGRESS_STUDENT => true,
            K::ANALYTICS_ADVANCED => true,
            K::REPORTS_EXPORT => true,
            K::CONTENT_ALLOWED_GRADES => ['3e'],
        ], ['amount_cents' => self::FREE, 'billing_interval' => PlanPrice::INTERVAL_ONE_TIME, 'duration_days' => null]);

        // L'offre ÉLÈVE payante : ce à quoi l'administration lie un lot de
        // codes ou une activation directe. Le gratuit élève reste une règle
        // (EntitlementService), pas une offre : aucune offre élève par défaut.
        $this->seed('student-premium', [
            'name' => 'Élève — accès complet',
            'description' => 'Toutes les leçons et tous les exercices de l’année.',
            'type' => Plan::TYPE_STUDENT,
            'status' => Plan::STATUS_ACTIVE,
            'display_order' => 0,
            'is_public' => true,
            'is_default' => false,
            'allows_requests' => true,
        ], [], ['amount_cents' => (int) config('billing.plans.annual.amount_cents'), 'billing_interval' => PlanPrice::INTERVAL_YEAR, 'duration_days' => 365]);
    }

    /**
     * @param  array<string, mixed>  $attributes
     * @param  array<string, mixed>  $entitlements
     * @param  array<string, mixed>  $price
     * @param  array<int, array{0: int, 1: ?int, 2: int}>  $tiers
     */
    private function seed(string $slug, array $attributes, array $entitlements, array $price, array $tiers = []): void
    {
        if (Plan::where('slug', $slug)->exists()) {
            $this->command?->line("Offre déjà présente, inchangée : {$slug}");

            return;
        }

        $plan = Plan::create(['slug' => $slug] + $attributes);

        $version = PlanVersion::create([
            'plan_id' => $plan->id,
            'version' => 1,
            'status' => PlanVersion::STATUS_CURRENT,
            'notes' => 'Version initiale (seeder).',
            'published_at' => now(),
        ]);

        foreach ($entitlements as $key => $value) {
            PlanEntitlement::create([
                'plan_version_id' => $version->id,
                'key' => $key,
                'value' => K::normalize($key, $value),
            ]);
        }

        PlanPrice::create(['plan_version_id' => $version->id, 'currency' => 'EUR'] + $price);

        foreach ($tiers as $i => [$min, $max, $cents]) {
            PlanPricingTier::create([
                'plan_version_id' => $version->id,
                'min_students' => $min,
                'max_students' => $max,
                'price_per_student_cents' => $cents,
                'currency' => 'EUR',
                'sort_order' => $i,
                'is_active' => true,
            ]);
        }

        $this->command?->info("Offre créée : {$slug}");
    }
}
