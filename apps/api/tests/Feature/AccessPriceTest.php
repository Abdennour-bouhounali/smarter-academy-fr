<?php

namespace Tests\Feature;

use App\Domain\Access\EntitlementService;
use App\Domain\Billing\CheckoutService;
use App\Domain\Plans\AccessPriceService;
use App\Domain\Plans\SubscriptionActivationService;
use App\Models\Plan;
use App\Models\PlanVersion;
use App\Models\User;
use Database\Seeders\PlanSeeder;
use DomainException;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Carbon;
use Illuminate\Testing\TestResponse;
use Tests\Support\CommercialFixtures;
use Tests\TestCase;

/**
 * Le prix de l'accès complet (fondateur, 2026-12-16) : le changer change ce que lisent les visiteurs, et rien pour qui a
 * déjà payé — il garde son accès jusqu'au terme de son abonnement. Les paiements sont OUVERTS dans la suite.
 */
class AccessPriceTest extends TestCase
{
    use CommercialFixtures;
    use RefreshDatabase;

    private User $admin;

    protected function setUp(): void
    {
        parent::setUp();
        $this->admin = $this->admin();
    }

    protected function tearDown(): void
    {
        Carbon::setTestNow();
        parent::tearDown();
    }

    private function as(User $user, string $method, string $uri, array $body = []): TestResponse
    {
        $this->app['auth']->forgetGuards();
        $this->forgetAll();

        return $this->withToken($this->tokenOf($user))->json($method, "/api/v1{$uri}", $body);
    }

    private function price(int $cents, string $interval = 'year'): TestResponse
    {
        return $this->as($this->admin, 'PATCH', '/admin/access-price', ['amountCents' => $cents, 'interval' => $interval]);
    }

    private function shown(): ?array
    {
        return $this->getJson('/api/v1/billing/status')->assertOk()->json('price');
    }

    public function test_le_premier_prix_cree_l_offre_et_le_visiteur_le_lit(): void
    {
        $this->assertNull($this->shown());
        $this->price(3500)->assertOk()->assertJsonPath('accessPrice.price.amountCents', 3500)->assertJsonPath('accessPrice.subscribers', 0);

        $plan = Plan::where('slug', AccessPriceService::SLUG)->sole();
        $this->assertSame(Plan::STATUS_ACTIVE, $plan->status);
        $this->assertTrue($plan->is_public);
        $this->assertSame(['amountCents' => 3500, 'currency' => 'EUR', 'interval' => 'year', 'intervalCount' => 1], $this->shown());
    }

    public function test_changer_le_prix_publie_une_version_et_le_meme_prix_n_ecrit_rien(): void
    {
        $this->seed(PlanSeeder::class);
        $this->assertSame(3500, $this->shown()['amountCents']);

        $this->price(490, 'month')->assertOk();
        $this->assertSame(['amountCents' => 490, 'currency' => 'EUR', 'interval' => 'month', 'intervalCount' => 1], $this->shown());
        $plan = Plan::where('slug', AccessPriceService::SLUG)->sole();
        $this->assertSame(30, $plan->currentVersion->activePrice->durationDays());

        $versions = PlanVersion::count();
        $this->price(490, 'month')->assertOk();
        $this->assertSame($versions, PlanVersion::count());
    }

    public function test_qui_a_paye_garde_son_acces_jusqu_au_terme(): void
    {
        $this->price(3500)->assertOk();
        $student = $this->student();
        $free = $this->student();
        $lesson = $this->grade3e()['lessons'][0];
        $plan = Plan::where('slug', AccessPriceService::SLUG)->sole();
        $subscription = app(SubscriptionActivationService::class)->activate($this->admin, $student, $plan);
        $ends = $subscription->ends_at;
        $version = $subscription->plan_version_id;
        $this->assertNotNull($ends);

        // Le prix change, une leçon devient payante, l'offre est retirée, les paiements ferment puis rouvrent.
        $this->price(9900)->assertOk()->assertJsonPath('accessPrice.subscribers', 1);
        $this->as($this->admin, 'PATCH', "/admin/content/lesson/{$lesson->id}/tier", ['tier' => 'premium'])->assertOk();
        $this->as($this->admin, 'POST', '/admin/access-policies/mode', ['keys' => ['game.orbit'], 'mode' => 'paid'])->assertOk();
        $plan->refresh()->update(['status' => Plan::STATUS_ARCHIVED]);

        $subscription->refresh();
        $this->assertSame($version, $subscription->plan_version_id);
        $this->assertTrue($ends->equalTo($subscription->ends_at));
        $this->assertSame(3500, $subscription->planVersion->activePrice->amount_cents);

        $this->assertSame('premium', $lesson->fresh()->tier);
        $opens = fn (User $user) => [
            app(EntitlementService::class)->satisfies($user->fresh(), $lesson->fresh()->tier),
            $this->as($user, 'GET', '/me/feature-access')->json('features')['game.orbit']['allowed'],
        ];
        $this->assertSame([true, true], $opens($student));
        $this->assertSame([false, false], $opens($free));

        Carbon::setTestNow($ends->copy()->subDay());
        $this->assertSame([true, true], $opens($student));
        Carbon::setTestNow($ends->copy()->addDay());
        $this->assertSame([false, false], $opens($student), 'au terme, l’accès s’arrête');
    }

    public function test_une_demande_invalide_ne_change_rien(): void
    {
        $this->price(3500)->assertOk();
        $this->price(50)->assertStatus(422);
        $this->price(100_001)->assertStatus(422);
        $this->price(2000, 'one_time')->assertStatus(422);
        $this->as($this->student(), 'PATCH', '/admin/access-price', ['amountCents' => 1000, 'interval' => 'year'])->assertForbidden();
        $this->assertSame(3500, $this->shown()['amountCents']);
    }

    public function test_une_offre_retiree_ne_se_recree_pas_en_double(): void
    {
        $this->price(3500)->assertOk();
        Plan::query()->update(['status' => Plan::STATUS_ARCHIVED]);
        $this->assertNull($this->shown());
        $this->price(4000)->assertStatus(422);
        $this->assertSame(1, Plan::count());
    }

    public function test_on_ne_vend_pas_a_un_autre_prix_que_celui_affiche(): void
    {
        config(['billing.plans.annual' => ['key' => 'annual', 'price_id' => 'price_x', 'amount_cents' => 3500, 'currency' => 'EUR', 'interval' => 'year', 'active' => true]]);
        $this->price(3500)->assertOk()->assertJsonPath('accessPrice.matchesProvider', true);
        $this->price(4900)->assertOk()->assertJsonPath('accessPrice.matchesProvider', false);

        $this->expectException(DomainException::class);
        $this->expectExceptionMessage("Cette offre n'est pas disponible.");
        app(CheckoutService::class)->start($this->student(), 'annual');
    }
}
