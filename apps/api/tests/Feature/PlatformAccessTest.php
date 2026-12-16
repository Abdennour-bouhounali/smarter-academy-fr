<?php

namespace Tests\Feature;

use App\Domain\Access\EntitlementService;
use App\Domain\Access\Features\FeatureRegistry;
use App\Models\AdminActivityLog;
use App\Models\Chapter;
use App\Models\Classroom;
use App\Models\Entitlement;
use App\Models\FeatureAccessPolicy;
use App\Models\Grade;
use App\Models\Lesson;
use App\Models\MadarRun;
use App\Models\PracticeExercise;
use App\Models\Unit;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Testing\TestResponse;
use Tests\Support\CommercialFixtures;
use Tests\Support\FeatureAccessFixtures;
use Tests\Support\LearningFixtures;
use Tests\Support\ThinkingLabFixtures;
use Tests\TestCase;

/**
 * « Accès » (fondateur, 2026-12-16) : chaque leçon, jeu, outil, énigme et espace est gratuit, payant ou fermé, réglé
 * par l'administration — et c'est le SERVEUR qui refuse (ACCESS_AND_LIMITS.md). Les paiements sont OUVERTS dans la
 * suite (phpunit.xml) ; PaymentGateTest éprouve l'interrupteur fermé.
 */
class PlatformAccessTest extends TestCase
{
    use CommercialFixtures;
    use FeatureAccessFixtures;
    use LearningFixtures;
    use RefreshDatabase;
    use ThinkingLabFixtures;

    private User $admin;

    private User $free;

    private User $paying;

    protected function setUp(): void
    {
        parent::setUp();
        $this->useThinkingLabFixture(voiced: true, space: true);
        $this->admin = User::factory()->create(['role' => User::ROLE_ADMIN]);
        $this->free = $this->student();
        $this->paying = $this->premiumStudent();
    }

    private function premiumStudent(): User
    {
        $user = $this->student();
        Entitlement::create([
            'user_id' => $user->id,
            'type' => Entitlement::TYPE_ADMIN_OVERRIDE,
            'status' => Entitlement::STATUS_ACTIVE,
            'starts_at' => now()->subDay(),
            'expires_at' => null,
            'source' => 'test',
            'reason' => 'test',
        ]);
        app(EntitlementService::class)->forget();

        return $user;
    }

    private function as(User $user, string $method, string $uri, array $body = []): TestResponse
    {
        $this->app['auth']->forgetGuards();

        return $this->withToken($this->tokenOf($user))->json($method, "/api/v1{$uri}", $body);
    }

    private function mode(array $keys, string $mode): TestResponse
    {
        return $this->as($this->admin, 'POST', '/admin/access-policies/mode', ['keys' => $keys, 'mode' => $mode]);
    }

    public function test_tout_est_ouvert_tant_que_personne_n_a_rien_regle(): void
    {
        $features = $this->as($this->free, 'GET', '/me/feature-access')->assertOk()->json('features');
        foreach (['game.orbit', 'game.mental', 'compass', 'test_eve', 'brevet_blanc', 'thinking_lab.challenge.tl-voiced', 'thinking_lab.lesson.scan'] as $key) {
            $this->assertTrue($features[$key]['allowed'], $key);
        }
    }

    public function test_un_jeu_payant_s_ouvre_a_l_acces_complet_seulement(): void
    {
        $this->mode(['game.orbit'], 'paid')->assertOk()->assertJsonPath('features.0.mode', 'paid');

        $games = collect($this->as($this->free, 'GET', '/madar')->assertOk()->json('games'))->keyBy('id');
        $this->assertFalse($games['orbit']['enabled']);
        $this->assertSame('premium', $games['orbit']['closedBy']);
        $this->assertTrue($games['mental']['enabled']);

        $this->as($this->free, 'POST', '/madar/runs', ['game' => 'orbit'])->assertStatus(422)->assertJsonPath('reason', 'premium_required');
        $this->assertSame(0, MadarRun::count());
        $this->as($this->paying, 'POST', '/madar/runs', ['game' => 'orbit'])->assertCreated();
    }

    public function test_un_jeu_ferme_l_est_pour_tous_enseignant_compris(): void
    {
        $this->mode(['game.orbit'], 'closed')->assertOk();
        $this->as($this->paying, 'POST', '/madar/runs', ['game' => 'orbit'])->assertStatus(422)->assertJsonPath('reason', 'game_closed');

        $classroom = Classroom::factory()->create(['grade' => '3e']);
        $this->as($classroom->teacher, 'POST', "/teacher/classrooms/{$classroom->id}/madar/play/runs", ['game' => 'orbit'])
            ->assertStatus(422)->assertJsonPath('reason', 'game_closed');
    }

    public function test_une_enigme_payante_est_refusee_sur_chacune_de_ses_routes(): void
    {
        $key = FeatureRegistry::challengeKey('tl-voiced');
        $this->mode([$key], 'paid')->assertOk();

        $home = $this->as($this->free, 'GET', '/thinking-lab')->assertOk()->json();
        $trail = collect($home['trail'])->keyBy('id');
        $this->assertSame('premium_required', $trail['tl-voiced']['closed']);
        $this->assertNull($trail['tl-twin']['closed']);
        $this->assertSame('tl-twin', $home['next']['id'], 'la suivante est une énigme qu\'il peut ouvrir');

        $base = '/thinking-lab/challenges/tl-voiced';
        foreach ([['GET', $base], ['POST', "{$base}/attempts"], ['POST', "{$base}/keys/1"], ['POST', "{$base}/postpone"], ['GET', "{$base}/replay"], ['GET', "{$base}/voice/a1"], ['POST', "{$base}/extra"]] as [$method, $uri]) {
            $this->as($this->free, $method, $uri)->assertForbidden()->assertJsonPath('code', 'premium_required')->assertJsonPath('access.feature', $key);
        }
        $this->as($this->free, 'GET', '/thinking-lab/challenges/tl-twin')->assertOk();
        $this->as($this->paying, 'GET', $base)->assertOk();
    }

    public function test_une_lecon_de_methode_fermee_est_refusee(): void
    {
        $this->mode([FeatureRegistry::methodKey('scan')], 'closed')->assertOk();
        $this->assertSame([], $this->as($this->paying, 'GET', '/thinking-lab')->json('lessons'), 'fermée : elle quitte la liste');
        $this->mode([FeatureRegistry::methodKey('scan')], 'paid');
        $this->assertSame('premium_required', $this->as($this->free, 'GET', '/thinking-lab')->json('lessons.0.closed'));
        $this->mode([FeatureRegistry::methodKey('scan')], 'closed');
        $this->as($this->paying, 'GET', '/thinking-lab/lessons/scan')->assertForbidden()->assertJsonPath('code', 'feature_disabled');
        $this->as($this->paying, 'POST', '/thinking-lab/lessons/scan/progress', ['stage' => 1])->assertForbidden();
        $this->as($this->paying, 'GET', '/thinking-lab/lessons/scan/voice/a1')->assertForbidden();
    }

    public function test_la_boussole_et_controle_demain_se_refusent_au_depart(): void
    {
        $this->mode(['compass', 'test_eve'], 'paid')->assertOk();
        $this->as($this->free, 'POST', '/compass/sessions', [])->assertForbidden()->assertJsonPath('access.feature', 'compass');
        $this->as($this->free, 'POST', '/plan/controle', [])->assertForbidden()->assertJsonPath('access.feature', 'test_eve');
        // Permis, la requête vide s'arrête plus loin : à la validation.
        $this->as($this->paying, 'POST', '/compass/sessions', [])->assertStatus(422);
        $this->as($this->paying, 'POST', '/plan/controle', [])->assertStatus(422);
        // Lire où il en est reste permis.
        $this->as($this->free, 'GET', '/compass')->assertOk();
    }

    public function test_changer_l_etat_garde_les_limites_et_ne_journalise_que_les_changements(): void
    {
        $this->setPolicy('notebook', ['is_enabled' => true, 'free_allowed' => true, 'premium_allowed' => true, 'free_quota' => 7, 'premium_quota' => null]);
        $this->mode(['notebook', 'game.odd'], 'free')->assertOk();
        $this->assertSame(0, AdminActivityLog::where('action', 'access_policy.updated')->count(), 'déjà gratuits');

        $this->mode(['notebook', 'game.odd'], 'closed')->assertOk()->assertJsonPath('features.1.mode', 'closed');
        $this->assertSame(2, AdminActivityLog::where('action', 'access_policy.updated')->count());
        $this->assertSame(7, FeatureAccessPolicy::where('feature_key', 'notebook')->value('free_quota'));

        $this->mode(['notebook'], 'paid')->assertOk()->assertJsonPath('features.0.free.limit', 7)->assertJsonPath('features.0.enabled', true);
    }

    public function test_une_demande_invalide_ne_change_rien(): void
    {
        $this->mode(['game.odd', 'game.inconnu'], 'closed')->assertStatus(422);
        $this->mode(['game.odd'], 'demi')->assertStatus(422);
        $this->mode([], 'closed')->assertStatus(422);
        $this->assertSame(0, FeatureAccessPolicy::where('feature_key', 'game.odd')->count());
        $this->as($this->free, 'POST', '/admin/access-policies/mode', ['keys' => ['game.odd'], 'mode' => 'closed'])->assertForbidden();
        $this->as($this->free, 'GET', '/admin/access-lessons')->assertForbidden();
    }

    public function test_l_administration_lit_le_titre_d_une_enigme_l_eleve_jamais(): void
    {
        $key = FeatureRegistry::challengeKey('tl-programme');
        $features = collect($this->as($this->admin, 'GET', '/admin/access-policies')->assertOk()->json('features'))->keyBy('key');
        $this->assertSame('programme', $features[$key]['puzzle']['kind']);
        $this->assertNotEmpty($features[$key]['puzzle']['title']);
        $this->assertSame('lesson', $features[FeatureRegistry::methodKey('scan')]['puzzle']['kind']);
        $this->assertArrayNotHasKey('puzzle', $this->as($this->free, 'GET', '/me/feature-access')->json('features')[$key]);
    }

    public function test_sans_contenu_des_enigmes_le_reste_repond(): void
    {
        config(['thinking_lab.content_path' => '/nulle/part']);
        $features = $this->as($this->free, 'GET', '/me/feature-access')->assertOk()->json('features');
        $this->assertArrayHasKey('game.orbit', $features);
        $this->assertArrayNotHasKey(FeatureRegistry::challengeKey('tl-voiced'), $features);
    }

    public function test_les_lecons_se_lisent_par_chapitre_avec_le_palier_de_leur_banque(): void
    {
        $chapter = Chapter::factory()->create(['grade_id' => Grade::firstOrCreate(['code' => '3e'], ['name' => 'Troisième', 'level' => 'college', 'order' => 0])->id]);
        $unit = Unit::create(['chapter_id' => $chapter->id, 'code' => 'u-a', 'title' => 'Chapitre A', 'order' => 1]);
        $lesson = Lesson::factory()->inChapter($chapter)->create(['unit_id' => $unit->id, 'code' => 'l-a', 'title' => 'Leçon A', 'order' => 1, 'publication_status' => Lesson::PUB_PUBLISHED]);
        Lesson::factory()->inChapter($chapter)->create(['unit_id' => $unit->id, 'code' => 'l-b', 'order' => 2, 'publication_status' => Lesson::PUB_DRAFT]);
        foreach ([null, null, 'free'] as $i => $tier) {
            PracticeExercise::create(['lesson_id' => $lesson->id, 'exercise_code' => "ex-{$i}", 'level' => 1, 'tier' => $tier]);
        }

        $body = $this->as($this->admin, 'GET', '/admin/access-lessons?grade=3e')->assertOk()->json();
        $this->assertSame('3e', $body['grade']);
        $own = collect($body['units'])->firstWhere('code', 'u-a');
        $this->assertSame(['l-a'], array_column($own['lessons'], 'code'), 'une leçon en brouillon n\'est pas listée');
        $this->assertSame(['inherit' => 2, 'free' => 1, 'premium' => 0], $own['lessons'][0]['exercises']);

        $this->as($this->admin, 'PATCH', "/admin/content/lesson/{$lesson->id}/exercises-tier", ['tier' => 'premium'])->assertOk()->assertJsonCount(3, 'applied');
        $this->as($this->admin, 'PATCH', "/admin/content/lesson/{$lesson->id}/exercises-tier", ['tier' => null])->assertOk();
        $this->assertSame(0, PracticeExercise::whereNotNull('tier')->count());
        $this->as($this->admin, 'PATCH', "/admin/content/lesson/{$lesson->id}/exercises-tier", ['tier' => 'or'])->assertStatus(422);
    }
}
