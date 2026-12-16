<?php

namespace Tests\Feature;

use App\Domain\Family\ReferralService;
use App\Domain\Plans\OfferSettings;
use App\Models\FamilyReferral;
use App\Models\User;
use App\Notifications\SignInLinkNotification;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Notifications\AnonymousNotifiable;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Notification;
use ReflectionProperty;
use Tests\TestCase;

/**
 * Le parrainage entre familles (ReferralService) : un code par parent, une arrivée notée une fois, jamais rien sur la
 * famille venue, et une inscription que rien ne bloque.
 */
class ParentReferralTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        config(['registration.open' => true, 'app.frontend_url' => 'https://exemple.test']);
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

    private function parent(string $email = 'claire@example.test'): User
    {
        return User::factory()->create(['role' => User::ROLE_PARENT, 'grade' => null, 'email' => $email]);
    }

    /** Demande un lien d'entrée (avec ou sans parrain) puis l'ouvre ; rend le parent. */
    private function enter(string $email, mixed $parrain = null): User
    {
        $body = ['email' => $email, 'accept_legal' => true];
        if ($parrain !== null) {
            $body['parrain'] = $parrain;
        }
        $this->anonymous('POST', '/auth/sign-in-link', $body)->assertOk();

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
        $this->anonymous('POST', '/auth/sign-in-link/consume', ['token' => $token])->assertOk();

        return User::where('email', $email)->firstOrFail();
    }

    public function test_a_parent_gets_one_readable_code_created_on_first_ask_and_kept(): void
    {
        $claire = $this->parent();
        $this->assertNull($claire->fresh()->referral_code);

        $first = $this->as($claire, 'GET', '/parent/referral')->assertOk()
            ->assertJsonPath('count', 0)
            ->assertJsonPath('reward.open', false)->assertJsonPath('reward.referrerCents', 0);
        $code = $first->json('code');
        $this->assertMatchesRegularExpression('/^[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{8}$/', $code);
        $this->assertSame("https://exemple.test/parents?parrain={$code}", $first->json('url'));

        $this->as($claire, 'GET', '/parent/referral')->assertJsonPath('code', $code);
        $this->assertSame($code, $claire->fresh()->referral_code);
    }

    public function test_the_page_is_for_parents_only(): void
    {
        $student = User::factory()->create(['role' => User::ROLE_STUDENT]);
        $this->as($student, 'GET', '/parent/referral')->assertForbidden();
        $this->anonymous('GET', '/parent/referral')->assertUnauthorized();
    }

    public function test_a_new_family_through_the_link_is_counted_once_and_nothing_about_it_is_shown(): void
    {
        $claire = $this->parent();
        $code = app(ReferralService::class)->codeFor($claire);

        $sami = $this->enter('sami@example.test', strtolower($code));

        $referral = FamilyReferral::sole();
        $this->assertSame($claire->id, $referral->referrer_id);
        $this->assertSame($sami->id, $referral->referred_id);
        $this->assertSame('joined', $referral->state);

        $response = $this->as($claire, 'GET', '/parent/referral')->assertOk()->assertJsonPath('count', 1);
        $this->assertSame(['success', 'code', 'url', 'count', 'reward'], array_keys($response->json()));
        $this->assertStringNotContainsString('sami', $response->getContent());

        // Le même parent qui revient par un autre lien n'est pas compté deux fois.
        $this->enter('sami@example.test', $code);
        $this->assertSame(1, FamilyReferral::count());
    }

    public function test_an_unknown_or_malformed_code_never_blocks_the_sign_up(): void
    {
        $this->parent();
        foreach (['ZZZZZZZZ', 'pas-un-code', str_repeat('A', 500), ['A']] as $i => $bad) {
            $user = $this->enter("famille{$i}@example.test", $bad);
            $this->assertTrue($user->isParent());
        }
        $this->assertSame(0, FamilyReferral::count());
    }

    public function test_an_existing_parent_entering_with_a_code_is_not_a_new_family(): void
    {
        $claire = $this->parent();
        $code = app(ReferralService::class)->codeFor($claire);
        $this->parent('sami@example.test');

        $this->enter('sami@example.test', $code);
        $this->assertSame(0, FamilyReferral::count());
    }

    public function test_no_self_referral(): void
    {
        $service = app(ReferralService::class);
        $claire = $this->parent();
        $service->recordJoin($claire, $service->codeFor($claire));
        $this->assertSame(0, FamilyReferral::count());
    }

    public function test_the_reward_is_shown_only_when_the_owner_sets_it(): void
    {
        $claire = $this->parent();
        $admin = User::factory()->create(['role' => User::ROLE_ADMIN]);
        app(OfferSettings::class)->setReferral($admin, true, 500, 1000);
        $this->as($claire, 'GET', '/parent/referral')->assertJsonPath('reward.referrerCents', 1000)->assertJsonPath('reward.friendCents', 500);
    }

    public function test_a_parent_who_registers_with_the_form_is_recorded_once_for_her_referrer(): void
    {
        Notification::fake();
        $referrer = User::factory()->create(['role' => User::ROLE_PARENT, 'email_verified_at' => now()]);
        $code = app(ReferralService::class)->codeFor($referrer);

        $payload = [
            'firstName' => 'Nadia', 'username' => 'nadia.form', 'email' => 'nadia.form@example.test',
            'password' => 'Un-Mot-2-Passe!', 'accept_legal' => true, 'accountType' => 'parent', 'parrain' => $code,
        ];
        $response = $this->postJson('/api/v1/auth/register', $payload);
        $response->assertStatus(201);
        $new = User::where('email', 'nadia.form@example.test')->firstOrFail();
        $this->assertSame(1, FamilyReferral::where('referrer_id', $referrer->id)->where('referred_id', $new->id)->count());

        // an unknown code never blocks a sign-up
        $this->postJson('/api/v1/auth/register', [...$payload, 'username' => 'autre.form', 'email' => 'autre.form@example.test', 'parrain' => 'ZZZZZZZZ'])->assertStatus(201);
        $this->assertSame(1, FamilyReferral::count());
    }
}
