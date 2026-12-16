<?php

namespace Tests\Feature;

use App\Domain\Access\AccessTier;
use App\Domain\Access\EntitlementService;
use App\Domain\Admin\UserDeletionService;
use App\Domain\Billing\PaymentProviderRegistry;
use App\Domain\Billing\Stripe\StripeEventTranslator;
use App\Domain\Billing\Stripe\StripePaymentProvider;
use App\Domain\Plans\AccessPriceService;
use App\Domain\Plans\PlanEntitlementResolver;
use App\Models\ParentLink;
use App\Models\Payment;
use App\Models\PlanPrice;
use App\Models\ProviderEvent;
use App\Models\Subscription;
use App\Models\User;
use DomainException;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\URL;
use Illuminate\Testing\TestResponse;
use Stripe\ApiRequestor;
use Stripe\HttpClient\CurlClient;
use Tests\Support\CommercialFixtures;
use Tests\Support\FakeStripeHttp;
use Tests\TestCase;

/**
 * Le paiement en ligne de bout en bout (fondateur, 2026-12-16 : « all the payment is made online … make sure the payment
 * method works »), avec le VRAI adaptateur Stripe : seul le réseau est remplacé. Les corps sont ceux de l'API récente
 * (facture sous `parent`, fin programmée par `cancel_at`, période sur la ligne de l'abonnement).
 */
class StripeOnlinePaymentTest extends TestCase
{
    use CommercialFixtures;
    use RefreshDatabase;

    private const SECRET = 'whsec_essai';

    private User $admin;

    private User $student;

    private FakeStripeHttp $stripe;

    protected function setUp(): void
    {
        parent::setUp();
        config([
            'billing.provider' => 'stripe', 'billing.mode' => 'test',
            'services.stripe.secret' => 'sk_test_essai', 'services.stripe.webhook_secret' => self::SECRET,
        ]);
        app(PaymentProviderRegistry::class)->register(new StripePaymentProvider(app(StripeEventTranslator::class), self::SECRET, 'sk_test_essai'));
        $this->stripe = new FakeStripeHttp;
        ApiRequestor::setHttpClient($this->stripe);

        $this->admin = $this->admin();
        $this->student = $this->student();
        app(AccessPriceService::class)->set($this->admin, 3500, 'year');
    }

    protected function tearDown(): void
    {
        ApiRequestor::setHttpClient(CurlClient::instance());
        parent::tearDown();
    }

    private function as(User $user, string $method, string $uri, array $body = []): TestResponse
    {
        $this->app['auth']->forgetGuards();
        $this->forgetAll();

        return $this->withToken($this->tokenOf($user))->json($method, "/api/v1{$uri}", $body);
    }

    private function parentOf(User $student): User
    {
        $parent = User::factory()->create(['role' => User::ROLE_PARENT]);
        ParentLink::create(['parent_id' => $parent->id, 'student_id' => $student->id, 'status' => ParentLink::STATUS_ACTIVE, 'linked_at' => now(), 'consented_at' => now(), 'consent_version' => '1']);

        return $parent;
    }

    private function deliver(string $type, array $object, ?string $id = null): TestResponse
    {
        $id ??= 'evt_'.uniqid();
        $body = json_encode(['id' => $id, 'type' => $type, 'created' => now()->timestamp, 'data' => ['object' => $object]]);
        $time = time();

        return $this->call('POST', '/api/v1/webhooks/stripe', [], [], [], [
            'HTTP_STRIPE_SIGNATURE' => "t={$time},v1=".hash_hmac('sha256', "{$time}.{$body}", self::SECRET), 'CONTENT_TYPE' => 'application/json',
        ], $body);
    }

    /** Ce que Stripe livre après un paiement : la facture d'abord, la session ensuite. */
    private function pay(User $student, ?User $payer = null, string $suffix = '1'): Subscription
    {
        $this->stripe->subscription = $this->subscription($suffix);
        $this->deliver('invoice.paid', $this->invoice($suffix))->assertOk();
        $this->deliver('checkout.session.completed', [
            'id' => "cs_{$suffix}", 'mode' => 'subscription', 'payment_status' => 'paid', 'subscription' => "sub_{$suffix}", 'customer' => "cus_{$suffix}",
            'invoice' => "in_{$suffix}", 'amount_total' => 3500, 'currency' => 'eur',
            'client_reference_id' => (string) $student->id, 'metadata' => ['payer_id' => (string) ($payer ?? $student)->id],
        ])->assertOk();

        return Subscription::where('external_reference', "sub_{$suffix}")->sole();
    }

    private function subscription(string $suffix = '1', array $more = []): array
    {
        return $more + [
            'id' => "sub_{$suffix}", 'object' => 'subscription', 'customer' => "cus_{$suffix}", 'status' => 'active', 'cancel_at_period_end' => false, 'cancel_at' => null,
            'items' => ['object' => 'list', 'data' => [[
                'price' => ['id' => $this->stripe->priceId], 'current_period_start' => now()->timestamp, 'current_period_end' => now()->addYear()->timestamp,
            ]]],
        ];
    }

    private function invoice(string $suffix = '1'): array
    {
        return [
            'id' => "in_{$suffix}", 'customer' => "cus_{$suffix}", 'amount_paid' => 3500, 'currency' => 'eur',
            'parent' => ['type' => 'subscription_details', 'subscription_details' => ['subscription' => "sub_{$suffix}"]],
        ];
    }

    private function premium(User $user): bool
    {
        $this->forgetAll();
        app(EntitlementService::class)->forget();

        return app(EntitlementService::class)->satisfies($user->fresh(), AccessTier::PREMIUM);
    }

    // ── Le prix : réglé une fois, dans l'administration ─────────────────

    public function test_le_prix_de_l_administration_devient_le_tarif_stripe(): void
    {
        $plans = $this->as($this->student, 'GET', '/billing/plans')->assertOk();
        $this->assertSame([3500, 'year', true], [$plans->json('plans.0.amountCents'), $plans->json('plans.0.interval'), $plans->json('plans.0.purchasable')]);

        $this->as($this->student, 'POST', '/billing/checkout', ['plan' => $plans->json('plans.0.key')])->assertCreated()
            ->assertJsonPath('checkoutUrl', 'https://checkout.stripe.com/c/pay/essai');

        $created = $this->stripe->sent('post', '/v1/prices');
        $this->assertSame([3500, 'eur', 'year'], [$created['unit_amount'], $created['currency'], $created['recurring']['interval']]);
        $session = $this->stripe->sent('post', '/v1/checkout/sessions');
        $this->assertSame('subscription', $session['mode']);
        $this->assertSame($this->stripe->priceId, $session['line_items'][0]['price']);
        $this->assertSame((string) $this->student->id, $session['client_reference_id']);
        $this->assertSame((string) $this->student->id, $session['metadata']['payer_id']);
        $this->assertStringContainsString('/espace/abonnement?statut=succes', $session['success_url']);
        $this->assertSame($this->stripe->priceId, PlanPrice::whereNotNull('provider_price_id')->sole()->provider_price_id);
        $this->assertFalse($this->premium($this->student), 'ouvrir une page de paiement n’ouvre aucun accès');
    }

    public function test_un_tarif_qui_existe_deja_est_repris_sauf_s_il_ne_vaut_plus_le_meme_montant(): void
    {
        $price = fn (int $cents) => ['id' => 'price_deja', 'object' => 'price', 'unit_amount' => $cents, 'currency' => 'eur', 'recurring' => ['interval' => 'year', 'interval_count' => 1]];
        $this->stripe->prices = [$price(3500)];
        $this->as($this->student, 'POST', '/billing/checkout', ['plan' => AccessPriceService::SLUG])->assertCreated();
        $this->assertNull($this->stripe->sent('post', '/v1/prices'));
        $this->assertSame('price_deja', $this->stripe->sent('post', '/v1/checkout/sessions')['line_items'][0]['price']);

        $this->stripe->prices = [$price(100)];
        $this->as($this->student(), 'POST', '/billing/checkout', ['plan' => AccessPriceService::SLUG])->assertCreated();
        $this->assertSame(3500, $this->stripe->sent('post', '/v1/prices')['unit_amount']);
    }

    public function test_le_paiement_s_ouvre_sans_tarif_dans_l_environnement_des_qu_un_prix_est_fixe(): void
    {
        config(['billing.plans.annual.price_id' => null]);
        $this->as($this->admin, 'GET', '/admin/payments/switch')->assertOk()->assertJsonPath('payments.configured', true);

        config(['services.stripe.secret' => 'sk_live_essai']);
        $this->as($this->admin, 'GET', '/admin/payments/switch')->assertJsonPath('payments.missing', ['BILLING_MODE']);
    }

    // ── Payer ouvre l'accès ; tout l'accès ───────────────────────────────

    public function test_payer_ouvre_l_acces_complet_et_garde_la_trace_du_premier_paiement(): void
    {
        $this->as($this->student, 'POST', '/billing/checkout', ['plan' => AccessPriceService::SLUG])->assertCreated();
        $subscription = $this->pay($this->student);

        $this->assertTrue($this->premium($this->student));
        $this->assertSame(AccessPriceService::SLUG, $subscription->plan);
        $this->assertTrue($subscription->ends_at->isSameDay(now()->addYear()));
        // Les limites des jeux et des outils suivent l'offre payée, pas celle du gratuit.
        $base = app(PlanEntitlementResolver::class)->basePlanVersion($this->student->fresh());
        $this->assertSame(['subscription', AccessPriceService::SLUG], [$base['source'], $base['version']->plan->slug]);

        // La facture est arrivée AVANT la session : elle n'est ni perdue, ni comptée deux fois.
        $payment = Payment::sole();
        $this->assertSame([3500, $subscription->id, $this->student->id], [$payment->amount_cents, $payment->subscription_id, $payment->user_id]);
        $this->deliver('invoice.paid', $this->invoice())->assertOk();
        $this->assertSame(1, Payment::count());

        $this->as($this->student, 'POST', '/billing/checkout', ['plan' => AccessPriceService::SLUG])->assertStatus(422);
    }

    public function test_un_nouveau_prix_ne_change_rien_pour_qui_est_deja_abonne(): void
    {
        $this->as($this->student, 'POST', '/billing/checkout', ['plan' => AccessPriceService::SLUG])->assertCreated();
        $this->pay($this->student);
        $version = Subscription::sole()->plan_version_id;

        app(AccessPriceService::class)->set($this->admin, 4900, 'year');
        $this->as($this->student, 'GET', '/billing/subscription')->assertOk()->assertJsonPath('billing.subscription.amountCents', 3500);

        $this->deliver('customer.subscription.updated', $this->subscription())->assertOk();
        $this->assertSame($version, Subscription::sole()->plan_version_id);
    }

    public function test_un_evenement_dont_le_traitement_a_echoue_aboutit_a_la_seconde_livraison(): void
    {
        $this->as($this->student, 'POST', '/billing/checkout', ['plan' => AccessPriceService::SLUG])->assertCreated();
        $this->stripe->subscription = $this->subscription();
        $object = ['id' => 'cs_1', 'mode' => 'subscription', 'payment_status' => 'paid', 'subscription' => 'sub_1', 'customer' => 'cus_1', 'client_reference_id' => (string) $this->student->id];

        Subscription::creating(fn () => throw new \RuntimeException('base indisponible'));
        $this->deliver('checkout.session.completed', $object, 'evt_fixe')->assertStatus(500);
        $this->assertFalse($this->premium($this->student));

        Subscription::flushEventListeners();
        $this->deliver('checkout.session.completed', $object, 'evt_fixe')->assertOk()->assertJsonPath('outcome', 'processed');
        $this->assertTrue($this->premium($this->student));
        $this->deliver('checkout.session.completed', $object, 'evt_fixe')->assertOk()->assertJsonPath('outcome', 'duplicate');
        $this->assertSame([1, 1], [Subscription::count(), ProviderEvent::count()]);
    }

    // ── Résilier : jusqu'au terme ────────────────────────────────────────

    public function test_une_resiliation_faite_dans_le_portail_garde_l_acces_jusqu_au_terme_et_se_reprend(): void
    {
        $this->as($this->student, 'POST', '/billing/checkout', ['plan' => AccessPriceService::SLUG])->assertCreated();
        $this->pay($this->student);
        Carbon::setTestNow(now()->addMinute());
        $dated = $this->subscription('1', ['cancel_at' => now()->addYear()->timestamp]);
        $this->deliver('customer.subscription.updated', $dated)->assertOk();

        $this->as($this->student, 'GET', '/billing/subscription')->assertJsonPath('billing.subscription.cancelAtPeriodEnd', true)->assertJsonPath('billing.canResume', true);
        $this->assertTrue($this->premium($this->student));

        $this->stripe->subscription = $dated;
        $this->as($this->student, 'POST', '/billing/subscription/resume')->assertOk();
        $this->assertSame(['cancel_at' => ''], $this->stripe->sent('post', '/v1/subscriptions/sub_1'));

        Carbon::setTestNow(now()->addYears(2));
        $this->assertFalse($this->premium($this->student), 'au terme, l’accès s’arrête');
        Carbon::setTestNow();
    }

    // ── Le parent paie pour son enfant ───────────────────────────────────

    public function test_un_parent_paie_pour_son_enfant_et_gere_l_abonnement(): void
    {
        $parent = $this->parentOf($this->student);
        $uri = "/parent/children/{$this->student->id}/billing";
        $this->as($parent, 'GET', $uri)->assertOk()->assertJsonPath('plans.0.amountCents', 3500)->assertJsonPath('status.canSubscribe', true);
        $this->as($parent, 'POST', "{$uri}/checkout", ['plan' => AccessPriceService::SLUG])->assertCreated();
        $session = $this->stripe->sent('post', '/v1/checkout/sessions');
        $this->assertSame([(string) $this->student->id, (string) $parent->id, $parent->email], [$session['client_reference_id'], $session['metadata']['payer_id'], $session['customer_email']]);
        $this->assertStringContainsString('/parent/abonnement?statut=succes', $session['success_url']);

        $this->assertSame($parent->id, $this->pay($this->student, $parent)->payer_id);
        $this->assertTrue($this->premium($this->student));

        // L'enfant voit l'état, sans pouvoir toucher à la carte de son parent ; un second parent non plus.
        $this->as($this->student, 'GET', '/billing/subscription')->assertJsonPath('billing.accessActive', true)
            ->assertJsonPath('billing.canCancel', false)->assertJsonPath('billing.canManage', false)->assertJsonPath('billing.managedByOther', true);
        $this->as($this->student, 'POST', '/billing/portal')->assertStatus(422);
        $this->as($this->student, 'POST', '/billing/subscription/cancel')->assertStatus(422);
        $this->as($this->parentOf($this->student), 'POST', "{$uri}/portal")->assertStatus(422);

        $this->as($parent, 'POST', "{$uri}/portal")->assertOk()->assertJsonPath('portalUrl', 'https://billing.stripe.com/p/session/essai');
        $this->as($parent, 'POST', "{$uri}/cancel")->assertOk()->assertJsonPath('billing.subscription.cancelAtPeriodEnd', true);
        $this->assertTrue($this->premium($this->student));
    }

    public function test_un_parent_n_atteint_que_son_enfant(): void
    {
        $stranger = $this->parentOf($this->student());
        $uri = "/parent/children/{$this->student->id}/billing";
        $this->as($stranger, 'GET', $uri)->assertNotFound();
        foreach (['checkout', 'portal', 'cancel', 'resume'] as $act) {
            $this->as($stranger, 'POST', "{$uri}/{$act}", ['plan' => AccessPriceService::SLUG])->assertNotFound();
        }
        $this->as($this->student, 'GET', $uri)->assertForbidden();
        $this->assertSame([], $this->stripe->calls);
    }

    // ── Un compte supprimé n'est plus débité ─────────────────────────────

    public function test_supprimer_un_compte_arrete_les_prelevements_ou_ne_supprime_rien(): void
    {
        $this->as($this->student, 'POST', '/billing/checkout', ['plan' => AccessPriceService::SLUG])->assertCreated();
        $this->pay($this->student);

        $this->stripe->down = true;
        try {
            app(UserDeletionService::class)->delete($this->admin, $this->student->id, $this->student->email);
            $this->fail('La suppression devait être refusée.');
        } catch (DomainException $e) {
            $this->assertStringContainsString('rien n’a été supprimé', $e->getMessage());
        }
        $this->assertNotNull($this->student->fresh());

        $this->stripe->down = false;
        app(UserDeletionService::class)->delete($this->admin, $this->student->id, $this->student->email);
        $this->assertNull($this->student->fresh());
        $this->assertSame(['cancel_at_period_end' => 'true'], $this->stripe->sent('post', '/v1/subscriptions/sub_1'));
    }

    // ── La vérification de l'administrateur ──────────────────────────────

    public function test_la_verification_dit_ce_qui_manque_chez_stripe(): void
    {
        $reasons = fn () => collect($this->as($this->admin, 'GET', '/admin/payments/check')->assertOk()->json('check.checks'))->pluck('reason', 'id')->all();
        // Un ordinateur de développement : Stripe ne peut pas le joindre, aucun webhook n'est à créer.
        $this->assertSame('local', $reasons()['webhook']);

        URL::useOrigin('https://site.test');
        $url = url('/api/v1/webhooks/stripe');
        $this->assertSame(['account' => null, 'webhook' => 'not_found', 'portal' => 'not_saved'], $reasons());

        $this->stripe->portal = [['id' => 'bpc_1', 'object' => 'billing_portal.configuration']];
        $this->stripe->webhooks = [['id' => 'we_1', 'object' => 'webhook_endpoint', 'url' => $url, 'status' => 'enabled', 'enabled_events' => ['invoice.paid']]];
        $this->assertSame(['account' => null, 'webhook' => 'events_missing', 'portal' => null], $reasons());
        $this->stripe->webhooks[0]['enabled_events'] = StripeEventTranslator::HANDLED;
        $this->assertSame(['account' => null, 'webhook' => null, 'portal' => null], $reasons());

        $this->as($this->student, 'GET', '/admin/payments/check')->assertForbidden();
    }
}
