<?php

namespace Tests\Feature;

use App\Domain\Access\Association\AssociationCodeRedemptionService;
use App\Domain\Access\EntitlementService;
use App\Domain\Billing\PaymentGate;
use App\Models\AssociationCode;
use App\Models\AssociationCodeRedemption;
use App\Models\Entitlement;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Carbon;
use Tests\Support\CommercialFixtures;
use Tests\TestCase;

/**
 * Le code d'association : un code, N places, l'accès complet offert jusqu'à une date. L'administrateur le crée, une
 * famille le saisit pour UN enfant, l'enfant est couvert — et le reste le jour où les paiements s'ouvrent.
 */
class AssociationCodeTest extends TestCase
{
    use CommercialFixtures;
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        Carbon::setTestNow('2026-12-14 10:00:00');
        $this->payments(false);
    }

    protected function tearDown(): void
    {
        Carbon::setTestNow();
        parent::tearDown();
    }

    private function payments(bool $open): void
    {
        config(['billing.payments.open' => $open]);
        app(PaymentGate::class)->forget();
        $this->forgetAll();
    }

    private function as(User $user, string $method, string $uri, array $body = [])
    {
        $this->app['auth']->forgetGuards();

        return $this->withToken($this->tokenOf($user))->json($method, "/api/v1{$uri}", $body);
    }

    private function parent(): User
    {
        return User::factory()->create(['role' => User::ROLE_PARENT, 'grade' => null]);
    }

    /** Un parent et un enfant liés par le vrai chemin : consentement de l'élève, code de liaison, saisie. */
    private function family(?User $parent = null): array
    {
        $student = $this->student(['first_name' => 'Inès']);
        $parent ??= $this->parent();
        $code = $this->as($student, 'POST', '/student/parents/code', ['consent' => true])->json('code.code');
        $this->as($parent, 'POST', '/parent/children/link', ['code' => $code])->assertCreated();

        return [$parent, $student];
    }

    /** @return array{0: int, 1: string} l'identifiant et le code en clair */
    private function createCode(array $attrs = []): array
    {
        $response = $this->as($this->admin(), 'POST', '/admin/association-codes', array_merge([
            'associationName' => 'Coup de pouce Belleville',
            'seats' => 3,
            'redeemUntil' => '2027-03-31',
        ], $attrs))->assertCreated();

        return [$response->json('code.id'), $response->json('code.code')];
    }

    private function access(User $student): array
    {
        $this->forgetAll();

        return $this->as($student, 'GET', '/me/access')->assertOk()->json('access');
    }

    // ── L'administrateur ───────────────────────────────────────────────

    public function test_the_admin_creates_lists_reads_and_stops_a_code(): void
    {
        [$id, $code] = $this->createCode();

        $this->assertMatchesRegularExpression('/^[A-Z2-9]{4}-[A-Z2-9]{4}-[A-Z2-9]{4}$/', $code);
        $row = AssociationCode::findOrFail($id);
        $this->assertSame('2027-06-29', $row->access_until->toDateString(), 'le lendemain du brevet par défaut');
        $this->assertNotSame($code, $row->getRawOriginal('code_secret'), 'le code est chiffré en base');

        $list = $this->as($this->admin(), 'GET', '/admin/association-codes')->assertOk();
        $list->assertJsonPath('codes.0.associationName', 'Coup de pouce Belleville')
            ->assertJsonPath('codes.0.seats', 3)
            ->assertJsonPath('codes.0.seatsUsed', 0)
            ->assertJsonPath('codes.0.state', 'active')
            ->assertJsonPath('defaultAccessUntil', '2027-06-29')
            ->assertJsonMissingPath('codes.0.code');

        $this->as($this->admin(), 'GET', "/admin/association-codes/{$id}")->assertOk()->assertJsonPath('code.code', $code);
        $this->as($this->admin(), 'POST', "/admin/association-codes/{$id}/stop")->assertOk()->assertJsonPath('code.state', 'stopped');
    }

    public function test_only_an_admin_touches_the_codes(): void
    {
        [$parent] = $this->family();
        $this->as($parent, 'GET', '/admin/association-codes')->assertForbidden();
        $this->as($this->student(), 'POST', '/admin/association-codes', ['associationName' => 'X', 'seats' => 1, 'redeemUntil' => '2027-01-01'])
            ->assertForbidden();
    }

    public function test_the_admin_form_is_validated(): void
    {
        $this->as($this->admin(), 'POST', '/admin/association-codes', ['associationName' => '', 'seats' => 0, 'redeemUntil' => '2026-01-01'])
            ->assertStatus(422)->assertJsonValidationErrors(['associationName', 'seats', 'redeemUntil']);
    }

    // ── La famille ─────────────────────────────────────────────────────

    public function test_a_parent_redeems_for_one_child_typed_loosely_and_the_seat_is_taken_once(): void
    {
        [, $code] = $this->createCode();
        [$parent, $child] = $this->family();

        $loose = strtolower(str_replace('-', ' ', $code));
        $this->as($parent, 'POST', '/parent/association-codes/redeem', ['code' => $loose, 'studentId' => $child->id])
            ->assertOk()
            ->assertJsonPath('association', 'Coup de pouce Belleville')
            ->assertJsonPath('accessUntil', '2027-06-29')
            ->assertJsonPath('alreadyCovered', false)
            ->assertJsonPath('child.firstName', 'Inès');

        $entitlement = Entitlement::where('user_id', $child->id)->sole();
        $this->assertSame(Entitlement::TYPE_ACTIVATION_CODE, $entitlement->type);
        $this->assertSame(AssociationCodeRedemptionService::SOURCE, $entitlement->source);
        $this->assertSame('Coup de pouce Belleville', $entitlement->reason);
        // Le 29 juin 2027 reste ouvert en entier, heure de Paris.
        $this->assertSame('2027-06-29 22:00:00', $entitlement->expires_at->utc()->format('Y-m-d H:i:s'));

        // La même enfant, une seconde fois : aucune place de plus, une réponse calme.
        $this->as($parent, 'POST', '/parent/association-codes/redeem', ['code' => $code, 'studentId' => $child->id])
            ->assertOk()->assertJsonPath('alreadyCovered', true);
        $this->assertSame(1, AssociationCode::sole()->seats_used);
        $this->assertSame(1, AssociationCodeRedemption::count());
        $this->assertSame(1, Entitlement::count());
    }

    public function test_a_parent_cannot_redeem_for_a_child_who_is_not_his(): void
    {
        [, $code] = $this->createCode();
        [$parent] = $this->family();
        $stranger = $this->student();

        $this->as($parent, 'POST', '/parent/association-codes/redeem', ['code' => $code, 'studentId' => $stranger->id])
            ->assertNotFound();
        $this->assertSame(0, Entitlement::count());
    }

    public function test_unknown_and_stopped_codes_share_one_answer_full_and_expired_have_their_own(): void
    {
        [$stoppedId, $stopped] = $this->createCode();
        [, $full] = $this->createCode(['seats' => 1]);
        [, $short] = $this->createCode(['redeemUntil' => '2026-12-20']);
        $this->as($this->admin(), 'POST', "/admin/association-codes/{$stoppedId}/stop")->assertOk();

        [$first, $a] = $this->family();
        [$second, $b] = $this->family();

        $this->as($first, 'POST', '/parent/association-codes/redeem', ['code' => 'ABCD-EFGH-JKLM', 'studentId' => $a->id])
            ->assertStatus(422)->assertJsonPath('reason', 'invalid');
        $this->as($first, 'POST', '/parent/association-codes/redeem', ['code' => $stopped, 'studentId' => $a->id])
            ->assertStatus(422)->assertJsonPath('reason', 'invalid');
        $this->as($first, 'POST', '/parent/association-codes/redeem', ['code' => 'nope', 'studentId' => $a->id])
            ->assertStatus(422)->assertJsonPath('reason', 'invalid');

        $this->as($first, 'POST', '/parent/association-codes/redeem', ['code' => $full, 'studentId' => $a->id])->assertOk();
        $this->as($second, 'POST', '/parent/association-codes/redeem', ['code' => $full, 'studentId' => $b->id])
            ->assertStatus(422)->assertJsonPath('reason', 'full');

        Carbon::setTestNow('2026-12-20 23:30:00'); // 00:30 le 21 à Paris : le dernier jour est passé
        $this->as($second, 'POST', '/parent/association-codes/redeem', ['code' => $short, 'studentId' => $b->id])
            ->assertStatus(422)->assertJsonPath('reason', 'expired');
        $this->assertSame(1, Entitlement::count());
    }

    public function test_the_last_day_of_redemption_is_open_in_paris(): void
    {
        [, $short] = $this->createCode(['redeemUntil' => '2026-12-20']);
        [$parent, $child] = $this->family();

        Carbon::setTestNow('2026-12-20 22:30:00'); // 23:30 à Paris, le 20
        $this->as($parent, 'POST', '/parent/association-codes/redeem', ['code' => $short, 'studentId' => $child->id])->assertOk();
    }

    public function test_stopping_a_code_never_removes_access_already_given(): void
    {
        [$id, $code] = $this->createCode();
        [$parent, $child] = $this->family();
        $this->as($parent, 'POST', '/parent/association-codes/redeem', ['code' => $code, 'studentId' => $child->id])->assertOk();

        $this->as($this->admin(), 'POST', "/admin/association-codes/{$id}/stop")->assertOk();
        $this->payments(true);

        $this->assertTrue($this->access($child)['premiumAccess']);
        $this->assertTrue(Entitlement::sole()->isValid());
    }

    // ── L'interrupteur des paiements ───────────────────────────────────

    public function test_with_payments_open_a_redeemed_child_is_covered_and_another_is_not(): void
    {
        [, $code] = $this->createCode();
        [$parent, $covered] = $this->family();
        $other = $this->student();

        // Paiements FERMÉS : la saisie écrit quand même le droit.
        $this->as($parent, 'POST', '/parent/association-codes/redeem', ['code' => $code, 'studentId' => $covered->id])->assertOk();
        $this->assertSame(1, Entitlement::where('user_id', $covered->id)->count());

        $this->payments(true);
        $mine = $this->access($covered);
        $this->assertTrue($mine['premiumAccess']);
        $this->assertSame('activation_code', $mine['reason']);
        $this->assertTrue($mine['activationCodeActive']);
        $theirs = $this->access($other);
        $this->assertFalse($theirs['premiumAccess']);
        $this->assertSame('premium_required', $theirs['reason']);

        // Le même accès qu'un enfant qui a payé : la décision d'EntitlementService pour le palier payant.
        $this->forgetAll();
        $this->assertTrue(app(EntitlementService::class)->satisfies($covered->fresh(), 'premium'));
        $this->assertFalse(app(EntitlementService::class)->satisfies($other->fresh(), 'premium'));
    }

    public function test_with_payments_closed_nothing_changes_for_anyone(): void
    {
        [, $code] = $this->createCode();
        [$parent, $covered] = $this->family();
        $other = $this->student();
        $this->as($parent, 'POST', '/parent/association-codes/redeem', ['code' => $code, 'studentId' => $covered->id])->assertOk();

        $this->assertTrue($this->access($covered)['premiumAccess']);
        $theirs = $this->access($other);
        $this->assertTrue($theirs['premiumAccess']);
        $this->assertSame('payments_closed', $theirs['reason']);
        $this->assertFalse($theirs['paymentsOpen']);
    }

    // ── Le compte de l'élève ───────────────────────────────────────────

    public function test_a_student_redeems_on_his_own_card_page(): void
    {
        [, $code] = $this->createCode();
        $student = $this->student();

        $this->as($student, 'POST', '/activation-codes/redeem', ['code' => $code])
            ->assertOk()->assertJsonPath('association', 'Coup de pouce Belleville');
        $this->assertSame(1, AssociationCode::sole()->seats_used);
    }

    public function test_an_unknown_code_on_the_card_page_answers_exactly_as_before(): void
    {
        $this->as($this->student(), 'POST', '/activation-codes/redeem', ['code' => 'ABCD-EFGH-JKLM'])
            ->assertStatus(422)->assertJsonPath('reason', 'invalid');
        $this->as($this->teacher(), 'POST', '/activation-codes/redeem', ['code' => 'ABCD-EFGH-JKLM'])
            ->assertStatus(422)->assertJsonPath('reason', 'invalid');
    }

    public function test_a_child_under_15_awaiting_his_parent_stays_blocked(): void
    {
        [, $code] = $this->createCode();
        $waiting = $this->student(['consent_status' => User::CONSENT_PENDING, 'birth_date' => '2014-05-01']);

        $this->as($waiting, 'POST', '/activation-codes/redeem', ['code' => $code])
            ->assertStatus(403)->assertJsonPath('reason', 'guardian_pending');
        $this->assertSame(0, AssociationCode::sole()->seats_used);
        $this->assertSame(0, Entitlement::count());
    }

    public function test_a_teacher_cannot_take_a_seat(): void
    {
        [, $code] = $this->createCode();
        $this->as($this->teacher(), 'POST', '/activation-codes/redeem', ['code' => $code])
            ->assertStatus(422)->assertJsonPath('reason', 'not_a_student');
        $this->assertSame(0, AssociationCode::sole()->seats_used);
    }

    // ── L'abus ─────────────────────────────────────────────────────────

    public function test_redemption_attempts_are_throttled(): void
    {
        [$parent, $child] = $this->family();
        for ($i = 0; $i < 5; $i++) {
            $this->as($parent, 'POST', '/parent/association-codes/redeem', ['code' => 'ABCD-EFGH-JKL'.$i, 'studentId' => $child->id])
                ->assertStatus(422);
        }
        $this->as($parent, 'POST', '/parent/association-codes/redeem', ['code' => 'ABCD-EFGH-JKLM', 'studentId' => $child->id])
            ->assertStatus(429);
    }
}
