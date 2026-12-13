<?php

namespace Tests\Feature;

use App\Domain\Practice\ExerciseRepository;
use App\Models\Chapter;
use App\Models\CompassAnswer;
use App\Models\CompassItemState;
use App\Models\CompassSession;
use App\Models\Grade;
use App\Models\LearningPoint;
use App\Models\Lesson;
use App\Models\StudySession;
use App\Models\Unit;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

/**
 * « بوصلتي » (P1) — la jauge de départ côté serveur. Contrat : docs/architecture/YEAR_COMPASS.md.
 * Verrouille : la 3e seulement, questions SANS clé, correction serveur, bandes recalculées par le
 * serveur, jamais de preuve de maîtrise, une jauge complète tous les `compass.retake_days` jours, une session à soi.
 */
class CompassFlowTest extends TestCase
{
    use RefreshDatabase;

    private const ITEM = '3e.m1.r06'; // الجذر التربيعي — banque niveaux 1 et 2

    protected function setUp(): void
    {
        parent::setUp();
        $grade = Grade::create(['code' => '3e', 'name' => '3e', 'level' => 'college', 'order' => 0]);
        $chapter = Chapter::create(['grade_id' => $grade->id, 'code' => 'nombres', 'title' => 'Nombres', 'order' => 0]);
        // Le chapitre de la leçon : « le point » (2026-12-13) se passe sur UN chapitre.
        $unit = Unit::create(['chapter_id' => $chapter->id, 'code' => 'u-racines', 'title' => 'Racines', 'order' => 1]);
        $lesson = Lesson::create(['chapter_id' => $chapter->id, 'unit_id' => $unit->id, 'code' => 'lecon-d', 'title' => 'Leçon D', 'status' => 'available',
            'duration_minutes' => 45, 'tier' => 'free', 'order' => 0]);
        // les points d'apprentissage que la banque de la leçon déclare : sans eux aucune preuve ne peut être écrite
        foreach (range(1, 3) as $n) {
            LearningPoint::create(['lesson_id' => $lesson->id, 'code' => "3e_lecon-d_P{$n}", 'title' => "Point {$n}", 'order' => $n]);
        }
    }

    private function student(string $grade = '3e'): array
    {
        $user = User::factory()->create(['role' => 'student', 'grade' => $grade]);

        return [$user, $user->createToken('t')->plainTextToken];
    }

    private function api(string $token)
    {
        return $this->withHeader('Authorization', "Bearer {$token}");
    }

    private function start(string $token)
    {
        return $this->api($token)->postJson('/api/v1/compass/sessions', [
            'targets' => [self::ITEM], 'pointerLesson' => 'lecon-d', 'pointerSource' => 'student', 'schoolYear' => '2026/2027',
        ]);
    }

    /** La bonne réponse, lue dans le contenu (le test a le droit, le client jamais). */
    private function correctAnswerFor(array $pending): array
    {
        $row = CompassAnswer::findOrFail($pending['id']);
        $q = app(ExerciseRepository::class)->findQuestion($row->lesson_code, $row->exercise_id, $row->question_id);
        if ($q['answerType'] === 'choice') {
            foreach ($q['choices'] as $c) {
                if (! empty($c['isCorrect'])) {
                    return ['choiceId' => $c['id']];
                }
            }
        }

        return ['value' => (string) $q['expectedAnswer']];
    }

    private function ask(string $token, string $uuid, int $level): array
    {
        return $this->api($token)->postJson("/api/v1/compass/sessions/{$uuid}/questions", ['itemId' => self::ITEM, 'level' => $level])
            ->assertOk()->json('question');
    }

    private function bandOf($response): ?string
    {
        return $response->json('result.bands')[self::ITEM] ?? null;
    }

    public function test_only_3e_students_can_start(): void
    {
        [, $token] = $this->student('4e');
        $this->api($token)->getJson('/api/v1/compass')->assertOk()->assertJsonPath('compass.enabled', false);
        $this->start($token)->assertStatus(403)->assertJsonPath('code', 'compass_grade_unavailable');
    }

    public function test_a_full_check_is_served_without_key_graded_on_the_server_and_banded(): void
    {
        [$user, $token] = $this->student();
        $state = $this->api($token)->getJson('/api/v1/compass')->assertOk()->json('compass');
        $this->assertTrue($state['enabled']);
        $this->assertSame([1, 2], $state['availability'][self::ITEM]);

        $uuid = $this->start($token)->assertOk()->json('compass.active.uuid');
        $this->assertNotNull($uuid);

        $q1 = $this->ask($token, $uuid, 1);
        $json = json_encode($q1);
        foreach (['expectedAnswer', 'isCorrect', 'misconceptionSignatures', 'solution', 'hints', 'feedback'] as $secret) {
            $this->assertStringNotContainsString($secret, $json, "la question publique ne doit pas contenir « $secret »");
        }
        // redemander rend la MÊME question tant qu'elle attend sa réponse (pas de relance)
        $this->assertSame($q1['id'], $this->ask($token, $uuid, 2)['id']);

        $this->api($token)->postJson("/api/v1/compass/sessions/{$uuid}/answers", ['answerId' => $q1['id'], 'answer' => $this->correctAnswerFor($q1)])
            ->assertOk()->assertJsonPath('result.correct', true)->assertJsonMissingPath('result.correctAnswer');
        // une réponse déjà donnée ne se rejoue pas
        $this->api($token)->postJson("/api/v1/compass/sessions/{$uuid}/answers", ['answerId' => $q1['id'], 'answer' => ['value' => '0']])
            ->assertStatus(409);

        $q2 = $this->ask($token, $uuid, 2);
        $this->assertNotSame($q1['id'], $q2['id']);
        $this->api($token)->postJson("/api/v1/compass/sessions/{$uuid}/answers", ['answerId' => $q2['id'], 'answer' => $this->correctAnswerFor($q2)])
            ->assertOk()->assertJsonPath('result.correct', true);

        $this->assertSame('solid', $this->bandOf($this->api($token)->postJson("/api/v1/compass/sessions/{$uuid}/finish")->assertOk()));
        $this->assertSame('solid', CompassItemState::where('user_id', $user->id)->where('item_id', self::ITEM)->value('band'));

        // France (propriétaire, 2026-12-13) : chaque réponse donnée est une preuve d'ENTRAÎNEMENT, jamais d'évaluation
        $evidence = DB::table('learning_evidence')->where('user_id', $user->id)->get();
        $this->assertCount(2, $evidence);
        $this->assertSame(['practice_exercise'], $evidence->pluck('assessment_type')->unique()->values()->all());
        $this->assertSame(["compass:{$uuid}"], $evidence->pluck('source_id')->unique()->values()->all());
        // … et deux réussites de la jauge ne rendent jamais seules un point « maîtrisé » : cela se gagne ailleurs
        $statuses = DB::table('student_learning_point_progress')->where('user_id', $user->id)->pluck('status');
        $this->assertNotEmpty($statuses);
        $this->assertNotContains('mastered', $statuses->all());

        // une boussole complète au plus tous les 42 jours (`compass.retake_days` ; 7 jusqu'au 2026-12-13)
        $this->start($token)->assertStatus(409)->assertJsonPath('code', 'compass_retake_too_early');
        $this->travel(43)->days();
        $this->start($token)->assertOk();
    }

    /** Propriétaire, 2026-12-13 : Zéro donne TOUJOURS un retour — la règle quand c'est faux, jamais la réponse. */
    public function test_every_answer_gets_a_feedback_and_a_wrong_one_gets_the_rule_not_the_answer(): void
    {
        [, $token] = $this->student();
        $uuid = $this->start($token)->json('compass.active.uuid');
        $questionOf = function (array $pending) {
            $row = CompassAnswer::findOrFail($pending['id']);

            return app(ExerciseRepository::class)->findQuestion($row->lesson_code, $row->exercise_id, $row->question_id);
        };

        $q = $this->ask($token, $uuid, 1);
        $content = $questionOf($q);
        $wrong = $content['answerType'] === 'choice'
            ? ['choiceId' => collect($content['choices'])->first(fn ($c) => empty($c['isCorrect']))['id']]
            : ['value' => '-987654321'];
        $res = $this->api($token)->postJson("/api/v1/compass/sessions/{$uuid}/answers", ['answerId' => $q['id'], 'answer' => $wrong])
            ->assertOk()->assertJsonPath('result.correct', false);
        $this->assertSame($content['feedback']['incorrect'] ?? null, $res->json('result.feedback.text'));
        $hints = collect($content['hints'] ?? []);
        $rule = $hints->firstWhere('type', 'direction') ?? $hints->last();
        $this->assertSame($rule['content'] ?? null, $res->json('result.feedback.rule'));
        $this->assertNotNull($res->json('result.feedback.text') ?? $res->json('result.feedback.rule'));
        foreach (['expectedAnswer', 'isCorrect', 'solution', 'correctAnswer'] as $secret) {
            $this->assertStringNotContainsString($secret, $res->getContent());
        }
        if (isset($content['feedback']['correct'])) {
            $this->assertStringNotContainsString(json_encode($content['feedback']['correct']), $res->getContent());
        }

        $q2 = $this->ask($token, $uuid, 1);
        $right = $this->api($token)->postJson("/api/v1/compass/sessions/{$uuid}/answers", ['answerId' => $q2['id'], 'answer' => $this->correctAnswerFor($q2)])
            ->assertOk()->assertJsonPath('result.correct', true)->assertJsonPath('result.feedback.rule', null);
        $this->assertSame($questionOf($q2)['feedback']['correct'] ?? null, $right->json('result.feedback.text'));
    }

    public function test_a_wrong_or_unsure_answer_is_never_correct_and_reveals_nothing(): void
    {
        [, $token] = $this->student();
        $uuid = $this->start($token)->json('compass.active.uuid');
        $q = $this->ask($token, $uuid, 1);
        $this->api($token)->postJson("/api/v1/compass/sessions/{$uuid}/answers", ['answerId' => $q['id'], 'answer' => $this->correctAnswerFor($q), 'unsure' => true])
            ->assertOk()->assertJsonPath('result.correct', false)->assertJsonPath('result.unsure', true);
        $q2 = $this->ask($token, $uuid, 1);
        $this->api($token)->postJson("/api/v1/compass/sessions/{$uuid}/answers", ['answerId' => $q2['id'], 'answer' => null])
            ->assertOk()->assertJsonPath('result.correct', false);
        $this->assertSame('start', $this->bandOf($this->api($token)->postJson("/api/v1/compass/sessions/{$uuid}/finish")->assertOk()));
        // « Pas sûr » et une question passée n'écrivent aucune preuve : l'honnêteté n'est pas punie
        $this->assertSame(0, DB::table('learning_evidence')->count());
    }

    public function test_the_old_rule_stays_one_setting_away(): void
    {
        config(['compass.counts_as_practice' => false]);
        [, $token] = $this->student();
        $uuid = $this->start($token)->json('compass.active.uuid');
        $q = $this->ask($token, $uuid, 1);
        $this->api($token)->postJson("/api/v1/compass/sessions/{$uuid}/answers", ['answerId' => $q['id'], 'answer' => $this->correctAnswerFor($q)])
            ->assertOk()->assertJsonPath('result.correct', true);
        $this->assertSame(0, DB::table('learning_evidence')->count());
    }

    public function test_a_session_belongs_to_its_student(): void
    {
        [, $token] = $this->student();
        [, $other] = $this->student();
        $uuid = $this->start($token)->json('compass.active.uuid');
        $this->app['auth']->forgetGuards(); // Sanctum garde sinon le premier élève
        $this->api($other)->postJson("/api/v1/compass/sessions/{$uuid}/questions", ['itemId' => self::ITEM, 'level' => 1])
            ->assertStatus(404);
    }

    public function test_the_pointer_is_saved_and_checked(): void
    {
        [, $token] = $this->student();
        $this->api($token)->putJson('/api/v1/compass/pointer', ['mode' => 'lesson', 'lesson' => 'lecon-d'])
            ->assertOk()->assertJsonPath('compass.profile.lesson', 'lecon-d');
        $this->api($token)->putJson('/api/v1/compass/pointer', ['mode' => 'lesson', 'lesson' => 'nope'])
            ->assertStatus(422)->assertJsonPath('code', 'compass_unknown_lesson');
        $this->api($token)->putJson('/api/v1/compass/pointer', ['mode' => 'not_following'])
            ->assertOk()->assertJsonPath('compass.profile.mode', 'not_following')->assertJsonPath('compass.profile.lesson', null);
    }

    private function startPoint(string $token, string $unit = 'u-racines')
    {
        return $this->api($token)->postJson('/api/v1/compass/sessions', [
            'targets' => [self::ITEM], 'schoolYear' => '2026/2027', 'kind' => 'point', 'unit' => $unit,
        ]);
    }

    private function answerRight(string $token, string $uuid, int $level = 1): void
    {
        $q = $this->ask($token, $uuid, $level);
        $this->api($token)->postJson("/api/v1/compass/sessions/{$uuid}/answers", ['answerId' => $q['id'], 'answer' => $this->correctAnswerFor($q)])->assertOk();
    }

    public function test_the_class_set_is_saved_and_checked(): void
    {
        [, $token] = $this->student();
        $profile = $this->api($token)->putJson('/api/v1/compass/class', ['units' => ['u-racines']])->assertOk()->json('compass.profile');
        // Le profil existe dès que l'ensemble existe, même sans pointeur.
        $this->assertSame(['u-racines'], $profile['units']);
        $this->assertNotNull($profile['unitsSetAt']);
        $this->assertNull($profile['mode']);
        $this->api($token)->putJson('/api/v1/compass/class', ['units' => ['u-racines', 'nope']])
            ->assertStatus(422)->assertJsonPath('code', 'compass_unknown_unit');
        $this->api($token)->putJson('/api/v1/compass/class', [])->assertStatus(422);
        // « Je ne sais plus » : null, et la date dit qu'il a répondu.
        $profile = $this->api($token)->putJson('/api/v1/compass/class', ['units' => null])->assertOk()->json('compass.profile');
        $this->assertNull($profile['units']);
        $this->assertNotNull($profile['unitsSetAt']);
    }

    public function test_a_point_skips_the_retake_rule_is_capped_and_marks_today_done(): void
    {
        [$user, $token] = $this->student();
        $check = $this->start($token)->json('compass.active.uuid');
        $this->answerRight($token, $check);
        $this->api($token)->postJson("/api/v1/compass/sessions/{$check}/finish")->assertOk();
        $this->start($token)->assertStatus(409)->assertJsonPath('code', 'compass_retake_too_early');
        $retake = $this->api($token)->getJson('/api/v1/compass')->json('compass.nextRetakeAt');
        $this->travel(2)->minutes(); // les limites de débit (une clé par élève) se vident

        $active = $this->startPoint($token)->assertOk()->json('compass.active');
        $this->assertSame(['point', 'u-racines'], [$active['kind'], $active['unit']]);
        foreach (range(1, (int) config('compass.point_questions')) as $n) {
            $this->answerRight($token, $active['uuid']);
        }
        $this->api($token)->postJson("/api/v1/compass/sessions/{$active['uuid']}/questions", ['itemId' => self::ITEM, 'level' => 1])
            ->assertStatus(422)->assertJsonPath('code', 'compass_limit_reached');
        $this->travel(2)->minutes();
        $this->api($token)->postJson("/api/v1/compass/sessions/{$active['uuid']}/finish")->assertOk();

        // Le point ne touche ni la dernière boussole ni la règle de reprise…
        $state = $this->api($token)->getJson('/api/v1/compass')->json('compass');
        $this->assertSame([$check, 'check'], [$state['last']['uuid'], $state['last']['kind']]);
        $this->assertSame($retake, $state['nextRetakeAt']);
        // … mais la carte suit ce qu'il a mesuré, et la séance du jour est faite.
        $this->assertSame(CompassSession::where('uuid', $active['uuid'])->value('id'),
            CompassItemState::where('user_id', $user->id)->where('item_id', self::ITEM)->value('compass_session_id'));
        $row = StudySession::where('user_id', $user->id)->firstOrFail();
        $this->assertNotNull($row->done_at);
        $this->assertSame('u-racines', $row->unit_code);
        // Un autre point, le même jour : permis.
        $this->travel(2)->minutes();
        $this->startPoint($token)->assertOk();
    }

    public function test_a_point_and_a_check_never_run_together(): void
    {
        [, $token] = $this->student();
        $check = $this->start($token)->json('compass.active.uuid');
        $this->startPoint($token)->assertStatus(409)->assertJsonPath('code', 'compass_check_in_progress');
        $this->api($token)->postJson("/api/v1/compass/sessions/{$check}/finish")->assertOk();
        $this->travel(43)->days();

        $point = $this->startPoint($token)->assertOk()->json('compass.active.uuid');
        $this->assertSame($point, $this->startPoint($token)->json('compass.active.uuid'), 'le même point se reprend');
        $this->start($token)->assertStatus(409)->assertJsonPath('code', 'compass_point_in_progress');
        $this->api($token)->postJson("/api/v1/compass/sessions/{$point}/finish")->assertOk();
        $this->start($token)->assertOk();
    }

    public function test_a_point_needs_a_chapter_of_his_grade_with_questions(): void
    {
        [, $token] = $this->student();
        $this->api($token)->postJson('/api/v1/compass/sessions', ['targets' => [self::ITEM], 'schoolYear' => '2026/2027', 'kind' => 'point'])
            ->assertStatus(422);
        $this->startPoint($token, 'nope')->assertStatus(422)->assertJsonPath('code', 'compass_unknown_unit');
        $grade = Grade::create(['code' => '4e', 'name' => '4e', 'level' => 'college', 'order' => 1]);
        $chapter = Chapter::create(['grade_id' => $grade->id, 'code' => 'autre', 'title' => 'Autre', 'order' => 0]);
        Unit::create(['chapter_id' => $chapter->id, 'code' => 'u-vide', 'title' => 'Vide', 'order' => 1]);
        $this->startPoint($token, 'u-vide')->assertStatus(422)->assertJsonPath('code', 'compass_unknown_unit');
    }

    public function test_the_detail_shows_each_question_and_its_result_never_the_answer(): void
    {
        [, $token] = $this->student();
        $uuid = $this->start($token)->json('compass.active.uuid');
        $this->answerRight($token, $uuid);
        $q = $this->ask($token, $uuid, 1);
        $this->api($token)->postJson("/api/v1/compass/sessions/{$uuid}/answers", ['answerId' => $q['id'], 'answer' => ['value' => '-987654321']])->assertOk();
        $q = $this->ask($token, $uuid, 1);
        $this->api($token)->postJson("/api/v1/compass/sessions/{$uuid}/answers", ['answerId' => $q['id'], 'answer' => $this->correctAnswerFor($q), 'unsure' => true])->assertOk();
        $q = $this->ask($token, $uuid, 2);
        $this->api($token)->postJson("/api/v1/compass/sessions/{$uuid}/answers", ['answerId' => $q['id'], 'answer' => null])->assertOk();
        $this->api($token)->postJson("/api/v1/compass/sessions/{$uuid}/finish")->assertOk();

        $checks = $this->api($token)->getJson('/api/v1/compass/detail')->assertOk()->json('checks');
        $this->assertCount(1, $checks);
        $this->assertSame([$uuid, 'check'], [$checks[0]['uuid'], $checks[0]['kind']]);
        $answers = $checks[0]['answers'];
        $this->assertSame(['ok', 'retry', 'unsure', 'unsure'], array_column($answers, 'result'));
        foreach ($answers as $a) {
            $this->assertSame(['unit', 'lesson', 'content', 'result'], array_keys($a));
            $this->assertSame(['code' => 'u-racines', 'title' => 'Racines'], $a['unit']);
            $this->assertSame(['code' => 'lecon-d', 'title' => 'Leçon D'], $a['lesson']);
        }
        $json = json_encode($checks);
        foreach (['expectedAnswer', 'isCorrect', 'solution', '-987654321', '"answer"'] as $secret) {
            $this->assertStringNotContainsString($secret, $json, "le détail ne doit pas contenir « $secret »");
        }
    }
}
