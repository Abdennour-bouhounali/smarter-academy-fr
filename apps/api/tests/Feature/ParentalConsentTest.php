<?php

namespace Tests\Feature;

use App\Domain\Family\AccessCode;
use App\Domain\Family\Minority;
use App\Models\ParentalConsent;
use App\Models\ParentLink;
use App\Models\SignInLink;
use App\Models\User;
use App\Notifications\ParentalConsentRequestNotification;
use App\Notifications\SignInLinkNotification;
use Carbon\CarbonImmutable;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Notifications\AnonymousNotifiable;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Notification;
use ReflectionProperty;
use Tests\TestCase;

/**
 * L'ACCORD DU PARENT (docs/architecture/PARENT_SPACE.md §2quater ; propriétaire, 2026-12-13) : la date de naissance à
 * l'inscription, le compte d'un moins de 15 ans qui attend son parent, le « oui » qui crée le compte du parent, le
 * « non » et le silence qui suppriment celui de l'enfant, le lien d'entrée sans mot de passe, le compte créé par le
 * parent et son code d'accès, les droits du parent sur les données.
 */
class ParentalConsentTest extends TestCase
{
    use RefreshDatabase;

    private const CHILD = [
        'firstName' => 'Lina',
        'lastName' => 'Martin',
        'email' => 'lina@example.test',
        'password' => 'motdepasse1',
        'accept_legal' => true,
    ];

    protected function setUp(): void
    {
        parent::setUp();
        config(['registration.open' => true]);
        Carbon::setTestNow('2026-12-13 10:00:00');
        Notification::fake();
    }

    protected function tearDown(): void
    {
        Carbon::setTestNow();
        parent::tearDown();
    }

    private function as(User $user, string $method, string $uri, array $body = [])
    {
        $this->app['auth']->forgetGuards();

        return $this->withToken($user->createToken('t')->plainTextToken)->json($method, "/api/v1{$uri}", $body);
    }

    private function anonymous(string $method, string $uri, array $body = [])
    {
        $this->app['auth']->forgetGuards();

        return $this->withHeaders(['Authorization' => ''])->json($method, "/api/v1{$uri}", $body);
    }

    /** Le jeton que porte le dernier courriel de demande envoyé à cette adresse. */
    private function consentToken(string $email): string
    {
        $token = null;
        Notification::assertSentTo(new AnonymousNotifiable, ParentalConsentRequestNotification::class,
            function ($notification, $channels, $notifiable) use ($email, &$token) {
                if ($notifiable->routes['mail'] !== $email) {
                    return false;
                }
                $url = (new ReflectionProperty($notification, 'url'))->getValue($notification);
                $token = substr($url, strrpos($url, '/') + 1);

                return true;
            });

        return $token;
    }

    private function signInToken(string $email): string
    {
        $token = null;
        Notification::assertSentTo(new AnonymousNotifiable, SignInLinkNotification::class,
            function ($notification, $channels, $notifiable) use ($email, &$token) {
                if ($notifiable->routes['mail'] !== $email) {
                    return false;
                }
                $url = (new ReflectionProperty($notification, 'url'))->getValue($notification);
                $token = substr($url, strrpos($url, '/') + 1);

                return true;
            });

        return $token;
    }

    /** Un enfant de 14 ans inscrit seul, son parent prévenu. */
    private function pendingChild(): User
    {
        $this->anonymous('POST', '/auth/register', [...self::CHILD, 'birthDate' => '2012-03-12', 'guardianEmail' => 'claire@example.test'])
            ->assertCreated();

        return User::where('email', 'lina@example.test')->firstOrFail();
    }

    private function parentWithChild(): array
    {
        $parent = User::factory()->create(['role' => User::ROLE_PARENT, 'grade' => null, 'email' => 'claire@example.test']);
        $response = $this->as($parent, 'POST', '/parent/children', [
            'firstName' => 'Lina', 'grade' => '3e', 'birthDate' => '2012-03-12', 'consent' => true,
        ])->assertCreated();

        return [$parent, User::findOrFail($response->json('child.id')), $response->json('accessCode')];
    }

    // ── L'âge ────────────────────────────────────────────────────────────

    public function test_the_age_of_fifteen_is_counted_to_the_day_in_the_school_time_zone(): void
    {
        $today = CarbonImmutable::parse('2026-12-13 10:00', 'Europe/Paris');

        $this->assertTrue(Minority::needsGuardian('2011-12-14', $today), 'quinze ans demain');
        $this->assertFalse(Minority::needsGuardian('2011-12-13', $today), 'quinze ans aujourd’hui');
        $this->assertFalse(Minority::needsGuardian('2008-01-01', $today));
        $this->assertFalse(Minority::needsGuardian(null, $today));
    }

    // ── L'inscription de l'élève ─────────────────────────────────────────

    public function test_a_student_cannot_sign_up_without_a_birth_date(): void
    {
        $this->anonymous('POST', '/auth/register', self::CHILD)->assertStatus(422)->assertJsonValidationErrors('birthDate');
        $this->assertSame(0, User::count());
    }

    public function test_a_teacher_signs_up_without_a_birth_date(): void
    {
        $this->anonymous('POST', '/auth/register', [...self::CHILD, 'accountType' => 'teacher'])->assertCreated();
        $this->assertNull(User::first()->consent_status);
    }

    public function test_under_fifteen_no_account_is_born_without_a_parent_address(): void
    {
        $this->anonymous('POST', '/auth/register', [...self::CHILD, 'birthDate' => '2012-03-12'])
            ->assertStatus(422)->assertJsonPath('errors.guardianEmail.0', 'Avant 15 ans, il faut l’accord d’un parent : indique son adresse e-mail.');
        $this->anonymous('POST', '/auth/register', [...self::CHILD, 'birthDate' => '2012-03-12', 'guardianEmail' => 'LINA@example.test'])
            ->assertStatus(422)->assertJsonStructure(['errors' => ['guardianEmail']]);
        $this->assertSame(0, User::count());
    }

    public function test_under_fifteen_the_account_waits_and_the_parent_is_written_to(): void
    {
        $response = $this->anonymous('POST', '/auth/register', [...self::CHILD, 'birthDate' => '2012-03-12', 'guardianEmail' => 'Claire@Example.test'])
            ->assertCreated()
            ->assertJsonPath('user.consentStatus', 'pending')
            ->assertJsonPath('guardianEmailSent', true);
        $this->assertStringNotContainsString('claire', json_encode($response->json()));

        $child = User::where('email', 'lina@example.test')->firstOrFail();
        $this->assertSame('2012-03-12', $child->birth_date->format('Y-m-d'));
        $consent = ParentalConsent::sole();
        $this->assertSame(['claire@example.test', 'consent', 'requested', 'email_request'],
            [$consent->guardian_email, $consent->kind, $consent->status, $consent->method]);
        $this->assertSame('2026-12-20', $consent->expires_at->toDateString());
        $this->assertSame(40, strlen($this->consentToken('claire@example.test')));
        $this->assertSame(0, User::where('role', 'parent')->count(), 'le compte du parent ne naît qu’à son « oui »');
    }

    public function test_at_fifteen_the_account_is_free_and_a_parent_address_is_only_an_invitation(): void
    {
        $this->anonymous('POST', '/auth/register', [...self::CHILD, 'birthDate' => '2011-06-01'])
            ->assertCreated()->assertJsonPath('user.consentStatus', null)->assertJsonPath('guardianEmailSent', null);
        $this->assertSame(0, ParentalConsent::count());

        $this->anonymous('POST', '/auth/register', [...self::CHILD, 'email' => 'tom@example.test', 'birthDate' => '2011-06-01', 'guardianEmail' => 'paul@example.test'])
            ->assertCreated()->assertJsonPath('user.consentStatus', null);
        $this->assertSame('invitation', ParentalConsent::sole()->kind);
    }

    // ── La réponse du parent ─────────────────────────────────────────────

    public function test_the_parent_page_shows_the_first_name_and_never_an_address(): void
    {
        $this->pendingChild();
        $token = $this->consentToken('claire@example.test');

        $response = $this->anonymous('GET', "/parental-consent/{$token}")
            ->assertOk()
            ->assertJsonPath('request.kind', 'consent')
            ->assertJsonPath('request.child.firstName', 'Lina')
            ->assertHeader('X-Robots-Tag', 'noindex, nofollow');
        $this->assertStringContainsString('no-store', $response->headers->get('Cache-Control'));
        $this->assertStringNotContainsString('@', json_encode($response->json()));

        $this->anonymous('GET', '/parental-consent/'.str_repeat('a', 40))->assertStatus(404)->assertJsonPath('reason', 'request_invalid');
    }

    public function test_the_yes_creates_the_parent_account_the_link_and_frees_the_child(): void
    {
        $child = $this->pendingChild();
        $token = $this->consentToken('claire@example.test');

        $response = $this->anonymous('POST', "/parental-consent/{$token}/grant")
            ->assertCreated()
            ->assertJsonPath('user.role', 'parent')
            ->assertJsonPath('user.emailVerified', true)
            ->assertJsonPath('user.hasPassword', false)
            ->assertJsonPath('child.firstName', 'Lina');

        $parent = User::where('email', 'claire@example.test')->firstOrFail();
        $this->assertNotNull($parent->legal_consent_at);
        $this->assertSame('granted', $child->fresh()->consent_status);
        $this->assertSame('active', ParentLink::where('parent_id', $parent->id)->where('student_id', $child->id)->value('status'));
        $consent = ParentalConsent::sole();
        $this->assertSame(['granted', $parent->id, null], [$consent->status, $consent->parent_id, $consent->token_hash]);

        // Le jeton rendu ouvre l'espace parent, et l'enfant y est.
        $this->app['auth']->forgetGuards();
        $this->withToken($response->json('token'))->getJson('/api/v1/parent/children')
            ->assertOk()->assertJsonPath('children.0.firstName', 'Lina')->assertJsonPath('children.0.guardian', true);

        // Le lien ne sert qu'une fois.
        $this->anonymous('POST', "/parental-consent/{$token}/grant")->assertStatus(404);
    }

    public function test_an_address_that_belongs_to_another_kind_of_account_does_not_become_a_parent(): void
    {
        User::factory()->create(['role' => User::ROLE_TEACHER, 'email' => 'claire@example.test']);
        $child = $this->pendingChild();

        $this->anonymous('POST', '/parental-consent/'.$this->consentToken('claire@example.test').'/grant')
            ->assertStatus(409)->assertJsonPath('reason', 'guardian_email_in_use');
        $this->assertSame('pending', $child->fresh()->consent_status);
        $this->assertSame(0, ParentLink::count());
    }

    public function test_the_no_deletes_the_childs_account(): void
    {
        $child = $this->pendingChild();

        $this->anonymous('POST', '/parental-consent/'.$this->consentToken('claire@example.test').'/refuse')->assertOk();

        $this->assertNull(User::find($child->id));
        $this->assertSame(0, User::count());
    }

    public function test_refusing_an_invitation_deletes_nothing(): void
    {
        $this->anonymous('POST', '/auth/register', [...self::CHILD, 'birthDate' => '2011-06-01', 'guardianEmail' => 'claire@example.test'])->assertCreated();

        $this->anonymous('POST', '/parental-consent/'.$this->consentToken('claire@example.test').'/refuse')->assertOk();

        $this->assertSame(1, User::count());
        $this->assertSame('refused', ParentalConsent::sole()->status);
    }

    // ── Le silence du parent ─────────────────────────────────────────────

    public function test_a_reminder_on_day_three_then_the_account_is_deleted_on_day_seven(): void
    {
        $child = $this->pendingChild();
        $first = $this->consentToken('claire@example.test');

        Carbon::setTestNow('2026-12-15 05:00:00');
        $this->artisan('smarter:family:consent-sweep')->assertSuccessful();
        Notification::assertSentTimes(ParentalConsentRequestNotification::class, 1);

        Carbon::setTestNow('2026-12-16 11:00:00');
        $this->artisan('smarter:family:consent-sweep')->assertSuccessful();
        $this->artisan('smarter:family:consent-sweep')->assertSuccessful();
        Notification::assertSentTimes(ParentalConsentRequestNotification::class, 2);
        // Le rappel porte un lien neuf ; l'ancien ne vaut plus rien.
        $this->anonymous('GET', "/parental-consent/{$first}")->assertStatus(404);
        $this->assertNotNull(User::find($child->id));

        Carbon::setTestNow('2026-12-20 10:00:01');
        $this->artisan('smarter:family:consent-sweep')->assertSuccessful();
        $this->assertNull(User::find($child->id));
    }

    public function test_the_sweep_never_touches_a_child_whose_parent_said_yes(): void
    {
        $child = $this->pendingChild();
        $this->anonymous('POST', '/parental-consent/'.$this->consentToken('claire@example.test').'/grant')->assertCreated();

        Carbon::setTestNow('2027-01-30 10:00:00');
        $this->artisan('smarter:family:consent-sweep')->assertSuccessful();

        $this->assertNotNull(User::find($child->id));
        Notification::assertSentTimes(ParentalConsentRequestNotification::class, 1);
    }

    public function test_the_waiting_child_reads_where_the_request_stands_and_can_ask_again(): void
    {
        $child = $this->pendingChild();
        $child->forceFill(['email_verified_at' => now()])->save();

        $this->as($child, 'GET', '/student/guardian')->assertOk()
            ->assertJsonPath('guardian.needed', true)
            ->assertJsonPath('guardian.consentStatus', 'pending')
            ->assertJsonPath('guardian.request.status', 'requested')
            ->assertJsonPath('guardian.request.emailHint', 'c•••@example.test');

        $this->as($child, 'POST', '/student/guardian', ['guardianEmail' => 'lina@example.test'])->assertStatus(422);
        $this->as($child, 'POST', '/student/guardian', ['guardianEmail' => 'marc@example.test'])->assertOk()->assertJsonPath('emailSent', true);

        $this->assertSame(['expired', 'requested'], ParentalConsent::orderBy('id')->pluck('status')->all());
        $this->assertSame('marc@example.test', ParentalConsent::latest('id')->first()->guardian_email);
    }

    // ── Le lien d'entrée du parent ───────────────────────────────────────

    public function test_a_new_parent_enters_by_an_emailed_link_and_the_account_is_born_when_it_is_opened(): void
    {
        $this->anonymous('POST', '/auth/sign-in-link', ['email' => 'claire@example.test'])->assertStatus(422)->assertJsonPath('code', 'consent_needed');
        $this->anonymous('POST', '/auth/sign-in-link', ['email' => 'Claire@example.test', 'accept_legal' => true])->assertOk();
        $this->assertSame(0, User::count(), 'demander un lien ne crée aucun compte');

        $token = $this->signInToken('claire@example.test');
        $this->anonymous('POST', '/auth/sign-in-link/consume', ['token' => $token])
            ->assertOk()->assertJsonPath('user.role', 'parent')->assertJsonPath('user.emailVerified', true);
        $this->assertNotNull(User::sole()->legal_consent_at);

        $this->anonymous('POST', '/auth/sign-in-link/consume', ['token' => $token])->assertStatus(410)->assertJsonPath('reason', 'sign_in_link_invalid');
    }

    public function test_a_known_parent_gets_a_link_without_the_box_and_an_expired_link_opens_nothing(): void
    {
        User::factory()->create(['role' => User::ROLE_PARENT, 'grade' => null, 'email' => 'claire@example.test']);

        $this->anonymous('POST', '/auth/sign-in-link', ['email' => 'claire@example.test'])->assertOk();
        $token = $this->signInToken('claire@example.test');

        Carbon::setTestNow('2026-12-13 10:31:00');
        $this->anonymous('POST', '/auth/sign-in-link/consume', ['token' => $token])->assertStatus(410);
    }

    public function test_the_link_is_for_parents_only_and_the_answer_does_not_say_so(): void
    {
        User::factory()->create(['role' => User::ROLE_TEACHER, 'email' => 'prof@example.test']);

        $this->anonymous('POST', '/auth/sign-in-link', ['email' => 'prof@example.test', 'accept_legal' => true])->assertOk()->assertExactJson(['success' => true]);

        $this->assertSame(0, SignInLink::count());
        Notification::assertNothingSent();
    }

    public function test_registrations_closed_an_unknown_address_gets_no_link_and_a_known_parent_still_enters(): void
    {
        config(['registration.open' => false]);
        User::factory()->create(['role' => User::ROLE_PARENT, 'grade' => null, 'email' => 'claire@example.test']);

        $this->anonymous('POST', '/auth/sign-in-link', ['email' => 'autre@example.test', 'accept_legal' => true])
            ->assertStatus(403)->assertJsonPath('code', 'registration_closed');
        $this->anonymous('POST', '/auth/sign-in-link', ['email' => 'claire@example.test'])->assertOk();
        $this->assertSame(1, SignInLink::count());
    }

    // ── Le parent crée le compte de son enfant ───────────────────────────

    public function test_the_parent_creates_the_child_and_the_child_enters_with_the_code(): void
    {
        [$parent, $child, $code] = $this->parentWithChild();

        $this->assertMatchesRegularExpression('/^[A-HJKMNP-Z2-9]{4}-[A-HJKMNP-Z2-9]{4}$/', $code);
        $this->assertSame(['Lina', '3e', 'granted', '2012-03-12'], [$child->first_name, $child->grade, $child->consent_status, $child->birth_date->format('Y-m-d')]);
        $this->assertTrue($child->hasSchoolLogin(), 'aucun courriel ne part vers un enfant sans adresse');
        $this->assertNotNull($child->legal_consent_at);
        $this->assertSame(AccessCode::hash($code), $child->access_code_hash);
        $this->assertStringNotContainsString($code, json_encode($child->getAttributes()));
        $consent = ParentalConsent::sole();
        $this->assertSame(['consent', 'granted', 'parent_created', $parent->id], [$consent->kind, $consent->status, $consent->method, $consent->parent_id]);

        // Tapé en minuscules, sans tiret : le même code.
        $this->anonymous('POST', '/auth/access-code', ['code' => strtolower(str_replace('-', ' ', $code))])
            ->assertOk()->assertJsonPath('user.id', $child->id)->assertJsonPath('user.entersByCode', true)->assertJsonPath('user.emailVerified', true);
        $this->anonymous('POST', '/auth/access-code', ['code' => 'AAAA-BBBB'])->assertStatus(401)->assertJsonPath('reason', 'access_code_invalid');
    }

    public function test_the_parents_agreement_is_required_to_create_the_child(): void
    {
        $parent = User::factory()->create(['role' => User::ROLE_PARENT, 'grade' => null]);

        $this->as($parent, 'POST', '/parent/children', ['firstName' => 'Lina', 'grade' => '3e', 'birthDate' => '2012-03-12'])
            ->assertStatus(422)->assertJsonValidationErrors('consent');
        $this->as($parent, 'POST', '/parent/children', ['firstName' => 'Lina', 'grade' => 'terminale', 'birthDate' => '2012-03-12', 'consent' => true])
            ->assertStatus(422)->assertJsonValidationErrors('grade');
        $this->assertSame(1, User::count());
    }

    public function test_a_new_code_replaces_the_old_one(): void
    {
        [$parent, $child, $old] = $this->parentWithChild();

        $new = $this->as($parent, 'POST', "/parent/children/{$child->id}/access-code")->assertOk()->json('accessCode');

        $this->assertNotSame($old, $new);
        $this->anonymous('POST', '/auth/access-code', ['code' => $old])->assertStatus(401);
        $this->anonymous('POST', '/auth/access-code', ['code' => $new])->assertOk();
    }

    // ── Les droits du parent ─────────────────────────────────────────────

    public function test_the_parent_downloads_the_childs_data_without_an_address(): void
    {
        [$parent, $child] = $this->parentWithChild();

        $response = $this->as($parent, 'GET', "/parent/children/{$child->id}/data")
            ->assertOk()
            ->assertJsonPath('child.firstName', 'Lina')
            ->assertJsonPath('child.birthDate', '2012-03-12')
            ->assertJsonPath('consents.0.status', 'granted')
            ->assertJsonStructure(['progress' => ['summary'], 'studyTime']);
        $this->assertStringNotContainsString($child->email, json_encode($response->json()));

        $other = User::factory()->create(['role' => User::ROLE_PARENT, 'grade' => null]);
        $this->as($other, 'GET', "/parent/children/{$child->id}/data")->assertStatus(404);
    }

    public function test_withdrawing_the_agreement_closes_the_childs_account_and_keeps_the_data(): void
    {
        [$parent, $child, $code] = $this->parentWithChild();

        $this->as($parent, 'DELETE', "/parent/children/{$child->id}")->assertStatus(409)->assertJsonPath('reason', 'guardian_must_withdraw');
        $this->as($parent, 'POST', "/parent/children/{$child->id}/withdraw-consent")->assertOk();

        $child->refresh();
        $this->assertSame(User::STATUS_DISABLED, $child->account_status);
        $this->assertSame('withdrawn', ParentalConsent::sole()->status);
        $this->assertSame('revoked', ParentLink::sole()->status);
        $this->anonymous('POST', '/auth/access-code', ['code' => $code])->assertStatus(401);
    }

    public function test_the_parent_deletes_the_childs_account_after_retyping_the_first_name(): void
    {
        [$parent, $child] = $this->parentWithChild();

        $this->as($parent, 'DELETE', "/parent/children/{$child->id}/account", ['confirmFirstName' => 'Nina'])
            ->assertStatus(422)->assertJsonPath('reason', 'confirmation_mismatch');
        $this->as($parent, 'DELETE', "/parent/children/{$child->id}/account", ['confirmFirstName' => ' lina '])->assertOk();

        $this->assertNull(User::find($child->id));
        $this->assertNotNull(User::find($parent->id));
    }

    public function test_a_parent_who_was_only_invited_cannot_close_or_delete_the_students_account(): void
    {
        $this->anonymous('POST', '/auth/register', [...self::CHILD, 'birthDate' => '2011-06-01', 'guardianEmail' => 'claire@example.test'])->assertCreated();
        $student = User::where('email', 'lina@example.test')->firstOrFail();
        $this->anonymous('POST', '/parental-consent/'.$this->consentToken('claire@example.test').'/grant')->assertCreated();
        $parent = User::where('email', 'claire@example.test')->firstOrFail();

        $this->as($parent, 'POST', "/parent/children/{$student->id}/withdraw-consent")->assertStatus(403)->assertJsonPath('reason', 'not_guardian');
        $this->as($parent, 'DELETE', "/parent/children/{$student->id}/account", ['confirmFirstName' => 'Lina'])->assertStatus(403);
        $this->as($parent, 'POST', "/parent/children/{$student->id}/access-code")->assertStatus(403);
        $this->assertSame(User::STATUS_ACTIVE, $student->fresh()->account_status);
        // Invité, il se délie librement.
        $this->as($parent, 'DELETE', "/parent/children/{$student->id}")->assertOk();
    }
}
