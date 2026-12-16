<?php

namespace Tests\Feature;

use App\Domain\Access\AccessTier;
use App\Domain\Access\EntitlementService;
use App\Domain\Billing\PaymentProviderRegistry;
use App\Domain\Billing\Stripe\StripeEventTranslator;
use App\Domain\Billing\Stripe\StripePaymentProvider;
use App\Domain\Plans\SubscriptionActivationService;
use App\Models\AssociationCode;
use App\Models\FamilyReferral;
use App\Models\ParentLink;
use App\Models\Payment;
use App\Models\Plan;
use App\Models\School;
use App\Models\SchoolStaff;
use App\Models\Subscription;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Carbon;
use Illuminate\Testing\TestResponse;
use Stripe\ApiRequestor;
use Stripe\HttpClient\CurlClient;
use Tests\Support\CommercialFixtures;
use Tests\Support\FakeStripeHttp;
use Tests\TestCase;

/**
 * Les offres (fondateur, 2026-12-16) : « a price for a certain period like now to juin 2027 », « a price for a period like
 * a week then the price rise to another price », et des offres « only for student, groupe of students (like school),
 * parrinage, groupe of parrent ». Le vrai adaptateur Stripe, sans réseau.
 */
class OffersTest extends TestCase
{
    use CommercialFixtures;
    use RefreshDatabase;

    private User $admin;

    private FakeStripeHttp $stripe;

    protected function setUp(): void
    {
        parent::setUp();
        Carbon::setTestNow('2026-12-16 10:00:00');
        config(['billing.provider' => 'stripe', 'billing.mode' => 'test', 'services.stripe.secret' => 'sk_test_essai', 'services.stripe.webhook_secret' => 'whsec_essai']);
        app(PaymentProviderRegistry::class)->register(new StripePaymentProvider(app(StripeEventTranslator::class), 'whsec_essai', 'sk_test_essai'));
        ApiRequestor::setHttpClient($this->stripe = new FakeStripeHttp);
        $this->admin = $this->admin();
    }

    protected function tearDown(): void
    {
        ApiRequestor::setHttpClient(CurlClient::instance());
        Carbon::setTestNow();
        parent::tearDown();
    }

    private function as(User $user, string $method, string $uri, array $body = []): TestResponse
    {
        $this->app['auth']->forgetGuards();
        $this->forgetAll();

        return $this->withToken($this->tokenOf($user))->json($method, "/api/v1{$uri}", $body);
    }

    private function offer(array $body): TestResponse
    {
        return $this->as($this->admin, 'PUT', '/admin/offers/student', $body);
    }

    private function shown(): ?array
    {
        return $this->getJson('/api/v1/billing/status')->assertOk()->json('price');
    }

    private function parentOf(User ...$children): User
    {
        $parent = User::factory()->create(['role' => User::ROLE_PARENT]);
        foreach ($children as $child) {
            ParentLink::create(['parent_id' => $parent->id, 'student_id' => $child->id, 'status' => ParentLink::STATUS_ACTIVE, 'linked_at' => now(), 'consented_at' => now(), 'consent_version' => '1']);
        }

        return $parent;
    }

    /** Stripe livre la session que notre serveur vient d'ouvrir, payée. */
    private function completed(array $more = [], string $id = '1'): TestResponse
    {
        $sent = $this->stripe->sent('post', '/v1/checkout/sessions');
        $line = $sent['line_items'][0];
        $object = $more + [
            'id' => "cs_{$id}", 'mode' => $sent['mode'], 'payment_status' => 'paid', 'currency' => 'eur', 'customer' => null, 'invoice' => null, 'subscription' => null,
            'payment_intent' => "pi_{$id}", 'client_reference_id' => $sent['client_reference_id'], 'metadata' => $sent['metadata'] ?? [],
            'amount_total' => isset($line['price_data']) ? $line['price_data']['unit_amount'] * $line['quantity'] : 3900,
        ];
        $body = json_encode(['id' => 'evt_'.uniqid(), 'type' => 'checkout.session.completed', 'created' => now()->timestamp, 'data' => ['object' => $object]]);
        $time = time();

        return $this->call('POST', '/api/v1/webhooks/stripe', [], [], [], [
            'HTTP_STRIPE_SIGNATURE' => "t={$time},v1=".hash_hmac('sha256', "{$time}.{$body}", 'whsec_essai'), 'CONTENT_TYPE' => 'application/json',
        ], $body);
    }

    private function subscribed(User $student, string $id): array
    {
        $this->stripe->subscription = [
            'id' => "sub_{$id}", 'object' => 'subscription', 'customer' => "cus_{$id}", 'status' => 'active', 'cancel_at_period_end' => false, 'cancel_at' => null,
            'items' => ['object' => 'list', 'data' => [['price' => ['id' => $this->stripe->priceId], 'current_period_start' => now()->timestamp, 'current_period_end' => now()->addYear()->timestamp]]],
        ];

        return ['subscription' => "sub_{$id}", 'customer' => "cus_{$id}", 'invoice' => "in_{$id}", 'payment_intent' => null];
    }

    private function premium(User $user): bool
    {
        $this->forgetAll();
        app(EntitlementService::class)->forget();

        return app(EntitlementService::class)->satisfies($user->fresh(), AccessTier::PREMIUM);
    }

    // ── Le prix qui monte ────────────────────────────────────────────────

    public function test_le_prix_monte_tout_seul_le_lendemain_de_chaque_etape_a_l_heure_de_paris(): void
    {
        $this->offer(['amountCents' => 3900, 'interval' => 'year', 'steps' => [['amountCents' => 1900, 'until' => '2026-12-23'], ['amountCents' => 2900, 'until' => '2026-12-31']]])
            ->assertOk()->assertJsonPath('offers.student.schedule.steps.1.until', '2026-12-31');
        $this->assertSame([1900, '2026-12-23', 2900], [$this->shown()['amountCents'], $this->shown()['until'], $this->shown()['next']['amountCents']]);

        Carbon::setTestNow('2026-12-23 22:59:00'); // 23 h 59 à Paris
        $this->assertSame(1900, $this->shown()['amountCents']);
        Carbon::setTestNow('2026-12-23 23:01:00'); // minuit passé
        $this->assertSame([2900, 3900], [$this->shown()['amountCents'], $this->shown()['next']['amountCents']]);
        Carbon::setTestNow('2027-01-02 10:00:00');
        $this->assertSame(['amountCents' => 3900, 'currency' => 'EUR', 'interval' => 'year', 'intervalCount' => 1], $this->shown());
    }

    public function test_qui_paie_a_l_etape_est_debite_a_l_etape_et_garde_son_prix(): void
    {
        $this->offer(['amountCents' => 3900, 'interval' => 'year', 'steps' => [['amountCents' => 1900, 'until' => '2026-12-23']]])->assertOk();
        $student = $this->student();
        $this->as($student, 'POST', '/billing/checkout', ['plan' => 'student-premium'])->assertCreated();
        $this->assertSame(1900, $this->stripe->sent('post', '/v1/prices')['unit_amount']);
        $this->completed($this->subscribed($student, '1'))->assertOk();
        $this->assertTrue($this->premium($student));

        Carbon::setTestNow('2027-01-10 10:00:00');
        $this->as($student, 'GET', '/billing/subscription')->assertJsonPath('billing.subscription.amountCents', 1900)->assertJsonPath('billing.subscription.paidOnce', false);
        $this->assertSame(3900, $this->shown()['amountCents']);
    }

    public function test_les_etapes_impossibles_sont_refusees(): void
    {
        $step = fn (int $cents, string $until) => ['amountCents' => $cents, 'until' => $until];
        foreach ([
            [$step(1900, '2026-12-15')],                                // déjà passée
            [$step(1900, '2026-12-23'), $step(2900, '2026-12-23')],     // deux fois le même jour
            [$step(4900, '2026-12-23')],                                // plus cher que le prix normal
            [$step(50, '2026-12-23')],
        ] as $steps) {
            $this->offer(['amountCents' => 3900, 'interval' => 'year', 'steps' => $steps])->assertStatus(422);
        }
        $this->offer(['amountCents' => 3900, 'interval' => 'one_time'])->assertStatus(422);
        $this->offer(['amountCents' => 3900, 'interval' => 'one_time', 'accessUntil' => '2026-12-16'])->assertStatus(422);
        $this->offer(['amountCents' => 3900, 'interval' => 'one_time', 'accessUntil' => '2027-06-30', 'steps' => [$step(1900, '2027-07-01')]])->assertStatus(422);
        $this->assertSame(0, Plan::count());
    }

    public function test_un_prix_de_depart_s_arrete_au_dernier_des_n_premiers_eleves(): void
    {
        $launch = fn (int $places) => ['amountCents' => 3999, 'interval' => 'one_time', 'accessUntil' => '2027-06-30', 'steps' => [['amountCents' => 999, 'until' => '2027-01-15', 'places' => $places]]];
        $this->offer($launch(0))->assertStatus(422);
        $this->offer($launch(2))->assertOk()->assertJsonPath('offers.student.schedule.steps.0.sold', 0);
        $this->assertSame([999, '2027-01-15', 3999, 2], [$this->shown()['amountCents'], $this->shown()['until'], $this->shown()['next']['amountCents'], $this->shown()['places']]);

        $buy = function (string $id, int $cents): void {
            $this->as($this->student(), 'POST', '/billing/checkout', ['plan' => 'student-premium'])->assertCreated();
            $this->assertSame($cents, $this->stripe->sent('post', '/v1/checkout/sessions')['line_items'][0]['price_data']['unit_amount']);
            $this->assertSame($cents, $this->shown()['amountCents'], 'ouvrir la page de paiement ne prend pas de place');
            $this->completed([], $id)->assertOk();
        };
        $buy('1', 999);
        // Corriger l'offre garde le compte des places ; l'enregistrer telle quelle n'écrit rien.
        $this->offer($launch(3))->assertOk()->assertJsonPath('offers.student.schedule.steps.0.sold', 1);
        $this->offer($launch(2))->assertOk();
        $versions = Plan::sole()->versions()->count();
        $this->offer($launch(2))->assertOk();
        $this->assertSame($versions, Plan::sole()->versions()->count());

        $buy('2', 999);
        $this->assertSame(['amountCents' => 3999, 'currency' => 'EUR', 'interval' => 'one_time', 'intervalCount' => 1, 'accessUntil' => '2027-06-30'], $this->shown());
        $buy('3', 3999);
        $this->assertSame(3, Subscription::where('ends_at', '2027-06-30 21:59:59')->count());
    }

    public function test_un_prix_de_depart_limite_en_places_s_arrete_aussi_a_sa_date(): void
    {
        $this->offer(['amountCents' => 3999, 'interval' => 'one_time', 'accessUntil' => '2027-06-30', 'steps' => [['amountCents' => 999, 'until' => '2027-01-15', 'places' => 100]]])->assertOk();
        Carbon::setTestNow('2027-01-15 22:59:00'); // 23 h 59 à Paris
        $this->assertSame(999, $this->shown()['amountCents']);
        Carbon::setTestNow('2027-01-15 23:01:00');
        $this->assertSame(3999, $this->shown()['amountCents']);
    }

    // ── L'accès jusqu'à une date, payé une fois ──────────────────────────

    public function test_un_acces_jusqu_a_une_date_se_paie_une_fois_et_s_arrete_ce_soir_la(): void
    {
        $this->offer(['name' => 'Accès complet', 'amountCents' => 3900, 'interval' => 'one_time', 'accessUntil' => '2027-06-30', 'steps' => [['amountCents' => 2900, 'until' => '2026-12-23']]])->assertOk();
        $this->assertSame(['one_time', '2027-06-30', 2900], [$this->shown()['interval'], $this->shown()['accessUntil'], $this->shown()['amountCents']]);

        $student = $this->student();
        $parent = $this->parentOf($student);
        $uri = "/parent/children/{$student->id}/billing";
        $this->as($parent, 'POST', "{$uri}/checkout", ['plan' => 'student-premium'])->assertCreated();
        $sent = $this->stripe->sent('post', '/v1/checkout/sessions');
        $this->assertSame(['payment', 2900, 'Accès complet, jusqu’au 30 juin 2027', $parent->email], [
            $sent['mode'], $sent['line_items'][0]['price_data']['unit_amount'], $sent['line_items'][0]['price_data']['product_data']['name'], $sent['payment_intent_data']['receipt_email'],
        ]);

        // L'administration change l'offre pendant que le parent paie : il reçoit ce qu'il a acheté.
        $this->offer(['amountCents' => 900, 'interval' => 'month'])->assertOk();
        $this->completed()->assertOk();
        $this->completed()->assertOk();
        $subscription = Subscription::sole();
        $this->assertSame(['2027-06-30 21:59:59', Subscription::STATUS_ACTIVE, $parent->id], [$subscription->ends_at->toDateTimeString(), $subscription->status, $subscription->payer_id]);
        $this->assertSame([2900, $subscription->id], [Payment::sole()->amount_cents, Payment::sole()->subscription_id]);

        $this->as($parent, 'GET', $uri)->assertJsonPath('billing.subscription.paidOnce', true)->assertJsonPath('billing.subscription.amountCents', 2900)
            ->assertJsonPath('billing.canCancel', false)->assertJsonPath('billing.canManage', false)->assertJsonPath('billing.subscriptionActive', true);
        $this->as($parent, 'POST', "{$uri}/cancel")->assertStatus(422);

        Carbon::setTestNow('2027-06-30 21:30:00');
        $this->assertTrue($this->premium($student));
        Carbon::setTestNow('2027-06-30 22:01:00');
        $this->assertFalse($this->premium($student));
    }

    public function test_une_offre_dont_la_date_est_passee_ne_se_vend_plus_et_rien_ne_la_remplace(): void
    {
        config(['billing.plans.annual.price_id' => 'price_ancien']);
        $this->offer(['amountCents' => 3900, 'interval' => 'one_time', 'accessUntil' => '2027-06-30'])->assertOk();
        Carbon::setTestNow('2027-07-02 10:00:00');

        $this->assertNull($this->shown());
        $student = $this->student();
        $this->assertSame([], $this->as($student, 'GET', '/billing/plans')->json('plans'));
        foreach (['student-premium', 'annual'] as $key) {
            $this->as($student, 'POST', '/billing/checkout', ['plan' => $key])->assertStatus(422);
        }
        $this->as($this->admin, 'GET', '/admin/offers')->assertJsonPath('offers.student.schedule.ended', true);
    }

    public function test_une_activation_a_la_main_suit_la_date_de_l_offre(): void
    {
        $this->offer(['amountCents' => 3900, 'interval' => 'one_time', 'accessUntil' => '2027-06-30'])->assertOk();
        $subscription = app(SubscriptionActivationService::class)->activate($this->admin, $this->student(), Plan::sole());
        $this->assertSame('2027-06-30 21:59:59', $subscription->ends_at->toDateTimeString());
    }

    // ── Les groupes ──────────────────────────────────────────────────────

    public function test_un_parent_paie_pour_un_groupe_et_recoit_un_code_a_partager(): void
    {
        $this->offer(['amountCents' => 4000, 'interval' => 'one_time', 'accessUntil' => '2027-06-30'])->assertOk();
        $child = $this->student();
        $parent = $this->parentOf($child);
        $this->as($parent, 'GET', '/parent/group-offer')->assertOk()->assertJsonPath('group.open', false);
        $this->as($parent, 'POST', '/parent/group-offer/checkout', ['seats' => 5])->assertStatus(422);

        $this->as($this->admin, 'PUT', '/admin/offers/parents', ['open' => true, 'tiers' => []])->assertStatus(422);
        $this->as($this->admin, 'PUT', '/admin/offers/parents', ['open' => true, 'tiers' => [['min' => 10, 'percent' => 10], ['min' => 5, 'percent' => 20]]])->assertStatus(422);
        $this->as($this->admin, 'PUT', '/admin/offers/parents', ['open' => true, 'tiers' => [['min' => 3, 'percent' => 10], ['min' => 10, 'percent' => 25]]])->assertOk();

        $this->as($parent, 'GET', '/parent/group-offer')->assertJsonPath('group.tiers.1.unitCents', 3000)->assertJsonPath('group.accessUntil', '2027-06-30');
        $this->as($parent, 'POST', '/parent/group-offer/checkout', ['seats' => 2])->assertStatus(422);
        $this->as($parent, 'POST', '/parent/group-offer/checkout', ['seats' => 12])->assertCreated();
        $line = $this->stripe->sent('post', '/v1/checkout/sessions')['line_items'][0];
        $this->assertSame([3000, 12], [$line['price_data']['unit_amount'], $line['quantity']]);
        $this->assertSame(0, AssociationCode::count(), 'ouvrir la page de paiement ne donne aucun code');

        $this->completed()->assertOk();
        $this->completed()->assertOk();
        $code = AssociationCode::sole();
        $this->assertSame([12, 'parents', 36000, $parent->id], [$code->seats, $code->audience, $code->amount_cents, $code->buyer_id]);
        $this->assertSame([36000, $parent->id], [Payment::sole()->amount_cents, Payment::sole()->user_id]);
        $this->assertSame(0, Subscription::count());

        $plain = $this->as($parent, 'GET', '/parent/group-offer')->json('group.purchases.0.code');
        $other = $this->parentOf($pupil = $this->student());
        $this->as($other, 'POST', '/parent/association-codes/redeem', ['code' => $plain, 'studentId' => $pupil->id])->assertOk();
        $this->assertTrue($this->premium($pupil));
        $this->assertSame([], $this->as($other, 'GET', '/parent/group-offer')->json('group.purchases'));
        $this->as($this->admin, 'GET', '/admin/offers')->assertJsonPath('offers.parents.seats', 12)->assertJsonPath('offers.parents.seatsUsed', 1);
    }

    public function test_un_directeur_achete_les_places_de_son_ecole_a_l_annee(): void
    {
        $this->offer(['amountCents' => 4000, 'interval' => 'year'])->assertOk();
        $this->as($this->admin, 'PUT', '/admin/offers/school', ['open' => true, 'tiers' => [['min' => 20, 'percent' => 50]]])->assertOk();
        $director = User::factory()->create(['role' => User::ROLE_SCHOOL_ADMIN]);
        $school = School::create(['name' => 'Collège du Parc', 'current_academic_year' => '2026-2027']);
        $staff = new SchoolStaff(['appointed_at' => now()]);
        $staff->school_id = $school->id;
        $staff->user_id = $director->id;
        $staff->save();

        $this->as($director, 'POST', '/school/group-offer/checkout', ['seats' => 30])->assertCreated();
        $this->assertStringContainsString('/etablissement/places?statut=succes', $this->stripe->sent('post', '/v1/checkout/sessions')['success_url']);
        $this->completed()->assertOk();
        $code = AssociationCode::sole();
        $this->assertSame(['Collège du Parc', 'school', 60000, '2027-12-16'], [$code->association_name, $code->audience, $code->amount_cents, $code->access_until->toDateString()]);
        // L'offre des parents, elle, est restée fermée.
        $this->as($this->parentOf($this->student()), 'GET', '/parent/group-offer')->assertJsonPath('group.open', false);
    }

    // ── Le parrainage ────────────────────────────────────────────────────

    public function test_le_parrainage_reduit_le_premier_paiement_puis_le_prochain_du_parrain(): void
    {
        $this->offer(['amountCents' => 3900, 'interval' => 'year'])->assertOk();
        $claire = $this->parentOf($hers = $this->student());
        $sonia = $this->parentOf($his = $this->student());
        FamilyReferral::create(['referrer_id' => $claire->id, 'referred_id' => $sonia->id, 'state' => FamilyReferral::STATE_JOINED, 'joined_at' => now()]);
        $offer = fn (User $parent, User $child) => $this->as($parent, 'GET', "/parent/children/{$child->id}/billing")->json('plans.0.discountCents');
        $this->assertSame(0, $offer($sonia, $his));

        $this->as($this->admin, 'PUT', '/admin/offers/referral', ['open' => true, 'friendCents' => 0, 'referrerCents' => 0])->assertStatus(422);
        $this->as($this->admin, 'PUT', '/admin/offers/referral', ['open' => true, 'friendCents' => 500, 'referrerCents' => 700])->assertOk();
        $this->assertSame([500, 0], [$offer($sonia, $his), $offer($claire, $hers)]);

        $this->as($sonia, 'POST', "/parent/children/{$his->id}/billing/checkout", ['plan' => 'student-premium'])->assertCreated();
        $this->assertSame([500, 'once'], [$this->stripe->sent('post', '/v1/coupons')['amount_off'], $this->stripe->sent('post', '/v1/coupons')['duration']]);
        $this->assertSame('reduction-500-eur', $this->stripe->sent('post', '/v1/checkout/sessions')['discounts'][0]['coupon']);
        $this->completed($this->subscribed($his, '1'))->assertOk();

        // Claire n'a pas encore payé : son gain l'attend, même si le parrainage ferme. Sonia, elle, n'a plus rien.
        $this->as($this->admin, 'PUT', '/admin/offers/referral', ['open' => false, 'friendCents' => 500, 'referrerCents' => 700])->assertOk();
        $this->assertSame([0, 700], [$offer($sonia, $his), $offer($claire, $hers)]);
        $this->as($claire, 'GET', '/parent/referral')->assertJsonPath('reward.waitingCents', 700)->assertJsonPath('reward.paid', 1)->assertJsonPath('reward.open', false);
        $this->as($claire, 'POST', "/parent/children/{$hers->id}/billing/checkout", ['plan' => 'student-premium'])->assertCreated();
        $this->completed($this->subscribed($hers, '2'), '2')->assertOk();
        $this->assertNotNull(FamilyReferral::sole()->reward_used_at);
        $this->as($claire, 'GET', '/parent/referral')->assertJsonPath('reward.waitingCents', 0);
    }

    public function test_un_parrain_deja_abonne_est_credite_sur_son_prochain_prelevement(): void
    {
        $this->offer(['amountCents' => 3900, 'interval' => 'year'])->assertOk();
        $this->as($this->admin, 'PUT', '/admin/offers/referral', ['open' => true, 'friendCents' => 500, 'referrerCents' => 700])->assertOk();
        $claire = $this->parentOf($hers = $this->student());
        $this->as($claire, 'POST', "/parent/children/{$hers->id}/billing/checkout", ['plan' => 'student-premium'])->assertCreated();
        $this->completed($this->subscribed($hers, '1'))->assertOk();

        $sonia = $this->parentOf($his = $this->student());
        FamilyReferral::create(['referrer_id' => $claire->id, 'referred_id' => $sonia->id, 'state' => FamilyReferral::STATE_JOINED, 'joined_at' => now()]);
        $this->as($sonia, 'POST', "/parent/children/{$his->id}/billing/checkout", ['plan' => 'student-premium'])->assertCreated();
        $this->completed($this->subscribed($his, '2'), '2')->assertOk();
        $this->assertSame(-700, $this->stripe->sent('post', '/v1/customers/cus_1/balance_transactions')['amount']);
        $this->assertNotNull(FamilyReferral::sole()->reward_used_at);
    }

    public function test_seul_l_administrateur_regle_les_offres(): void
    {
        foreach ([$this->student(), $this->parentOf()] as $user) {
            $this->as($user, 'GET', '/admin/offers')->assertForbidden();
            $this->as($user, 'PUT', '/admin/offers/referral', ['open' => true, 'friendCents' => 500, 'referrerCents' => 0])->assertForbidden();
        }
    }
}
