<?php

namespace Tests\Feature;

use App\Models\ThinkingLabAttempt;
use App\Models\ThinkingLabLesson;
use App\Models\ThinkingLabProgress;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Carbon;
use Illuminate\Testing\TestResponse;
use Tests\Support\CommercialFixtures;
use Tests\Support\ThinkingLabFixtures;
use Tests\TestCase;

/**
 * L'aperçu du professeur, NOUVEAU FORMAT (THINKING_LAB.md §8bis, phase 5 du plan d'intégration) : un enseignant lit
 * tout le script d'un défi raconté — rempli avec un jeu de nombres — et chaque leçon de méthode, sans porte ; rien ne
 * dépend de l'état d'un élève, rien n'est écrit ; un élève n'entre pas ; la voix reste aux routes de l'élève.
 */
class TeacherThinkingScriptTest extends TestCase
{
    use CommercialFixtures;
    use RefreshDatabase;
    use ThinkingLabFixtures;

    private User $teacherUser;

    protected function setUp(): void
    {
        parent::setUp();
        Carbon::setTestNow('2026-12-14 09:00:00');
        $this->useThinkingLabFixture(voiced: true, space: true);
        $this->teacherUser = $this->teacher();
    }

    protected function tearDown(): void
    {
        Carbon::setTestNow();
        parent::tearDown();
    }

    private function asTeacher(string $uri): TestResponse
    {
        return $this->withToken($this->tokenOf($this->teacherUser))->json('GET', "/api/v1/teacher/thinking-lab{$uri}");
    }

    public function test_the_teacher_reads_the_whole_voiced_script_filled_with_the_first_numbers(): void
    {
        $c = $this->asTeacher('/challenges/tl-voiced')->assertOk()->json('challenge');
        $this->assertSame(0, $c['tuple']['index']);
        $this->assertSame(['h' => 21], $c['tuple']['values']);
        $s = $c['script'];

        // Zéro raconte : la présentation, ses phrases remplies.
        $this->assertSame('well', $s['scene']);
        $this->assertSame([['say' => 'p1'], ['search' => true]], $s['presentation']);
        $this->assertSame(['who' => 'z', 'text' => 'VOICED-PRESENT 21'], $s['lines']['p1']);
        $this->assertSame('VOICED-STATEMENT 21', $c['statement']);

        // L'élève cherche seul : l'invite, les réponses de Zéro, la porte ; la réponse, l'erreur prévue, les clés.
        $this->assertSame('VOICED-PROMPT', $s['search']['prompt']);
        $this->assertSame('tomorrow', $s['search']['replies']['tomorrow']);
        $this->assertSame([], $s['search']['copy']);
        $this->assertSame(['tries' => 3, 'hours' => (int) config('thinking_lab.gate.think_hours')], $s['gate']);
        $this->assertSame('63', $c['answer']['value']);
        $this->assertSame('VOICED-MISTAKE-REPLY 21', $c['mistakes'][0]['reply']);
        $this->assertSame('SECRET-KEY-3-TL_VOICED', $c['keys'][2]['text']);

        // La séance guidée : pensée par pensée, les phrases de Sophie, ce qu'il fait, la carte.
        $this->assertSame('ok', $s['session']['solved']);
        $this->assertSame('SECRET-SESSION-OK 63', $s['lines']['ok']['text']);
        $this->assertSame(['who' => 's', 'text' => 'SECRET-SESSION-THINK 63'], $s['lines']['s1']);
        $this->assertCount(1, $s['session']['thoughts']);
        $thought = $s['session']['thoughts'][0];
        $this->assertSame(0, $thought['index']);
        $this->assertSame('SECRET-SESSION-THOUGHT-A', $thought['label']);
        $this->assertSame(['say' => 's1'], $thought['beats'][0]);
        $this->assertSame('63', $thought['beats'][1]['type']['answer']);
        $this->assertSame(['card' => true], $thought['beats'][2]);
        $this->assertSame('SECRET-SESSION-CARD', $s['session']['card']['title']);
    }

    public function test_another_version_of_the_numbers_fills_the_whole_script(): void
    {
        $s = $this->asTeacher('/challenges/tl-voiced?tuple=1')->assertOk()->json('challenge.script');
        $this->assertSame('VOICED-PRESENT 23', $s['lines']['p1']['text']);
        $this->assertSame('SECRET-SESSION-THINK 69', $s['lines']['s1']['text']);
    }

    public function test_a_text_challenge_has_no_script_and_a_programme_problem_carries_its_track(): void
    {
        $this->assertNull($this->asTeacher('/challenges/tl-twin')->assertOk()->json('challenge.script'));

        $list = $this->asTeacher('/challenges')->assertOk()->json('challenges');
        $byId = array_column($list, null, 'id');
        $this->assertTrue($byId['tl-voiced']['voiced']);
        $this->assertFalse($byId['tl-twin']['voiced']);
        $this->assertNull($byId['tl-voiced']['track']);
        $this->assertSame('UNIT-NAME', $byId['tl-programme']['track']['unit']);
        $this->assertSame('3e', $byId['tl-programme']['track']['grade']);

        $p = $this->asTeacher('/challenges/tl-programme')->assertOk()->json('challenge');
        $this->assertSame('PROGRAMME-TITLE', $p['track']['title']);
        $this->assertNull($p['world']);
        $this->assertSame('SECRET-SESSION-CARD', $p['script']['session']['card']['title']);
    }

    public function test_the_teacher_reads_every_lesson_of_method_whole(): void
    {
        $this->assertSame(
            [['id' => 'scan', 'order' => 1, 'letter' => 'S', 'title' => 'LESSON-TITLE', 'tagline' => 'LESSON-TAGLINE', 'stages' => 3]],
            $this->asTeacher('/lessons')->assertOk()->json('lessons'),
        );

        $l = $this->asTeacher('/lessons/scan')->assertOk()->json('lesson');
        $this->assertSame('LESSON-SOURCE', $l['source']);
        $this->assertSame(['STAGE-A', 'STAGE-B', 'STAGE-C'], array_column($l['stages'], 'title'));
        $this->assertSame([['say' => 'a2']], $l['stages'][1]['beats']);
        $this->assertSame('LESSON $x$', $l['lines']['a2']['text']);
        $this->assertSame('LESSON-CARD', $l['card']['title']);
        $this->assertArrayNotHasKey('progress', $this->asTeacher('/lessons/scan')->json());

        $this->assertSame(404, $this->asTeacher('/lessons/nope')->status());
        $this->assertSame(0, ThinkingLabLesson::count(), 'aucune étape écrite');
    }

    public function test_nothing_in_the_preview_depends_on_a_students_state_and_nothing_is_written(): void
    {
        $before = $this->asTeacher('/challenges/tl-voiced')->assertOk()->json();
        $lessonBefore = $this->asTeacher('/lessons/scan')->assertOk()->json();
        $this->assertSame(0, ThinkingLabProgress::count());
        $this->assertSame(0, ThinkingLabAttempt::count());

        // Un élève joue : un essai compté, une leçon avancée.
        $student = $this->student();
        $this->withToken($this->tokenOf($student))->json('POST', '/api/v1/thinking-lab/challenges/tl-voiced/attempts', ['answer' => '5', 'draft' => null])->assertOk();
        $this->withToken($this->tokenOf($student))->json('POST', '/api/v1/thinking-lab/lessons/scan/progress', ['stage' => 1])->assertOk();
        $this->assertSame(1, ThinkingLabAttempt::count());

        $this->assertSame($before, $this->asTeacher('/challenges/tl-voiced')->assertOk()->json());
        $this->assertSame($lessonBefore, $this->asTeacher('/lessons/scan')->assertOk()->json());
        $this->assertSame(1, ThinkingLabAttempt::count(), 'l’aperçu n’écrit rien');
    }

    public function test_a_student_is_refused_and_the_voice_stays_on_the_students_routes(): void
    {
        $student = $this->student();
        foreach (['/challenges', '/challenges/tl-voiced', '/lessons', '/lessons/scan'] as $uri) {
            $this->withToken($this->tokenOf($student))->json('GET', "/api/v1/teacher/thinking-lab{$uri}")->assertForbidden();
        }

        // L'aperçu est du TEXTE : les clips restent derrière la porte de l'élève, qu'un enseignant ne franchit pas.
        $this->writeVoicedClip('z', 'VOICED-PRESENT 21');
        $token = $this->tokenOf($this->teacherUser);
        $this->withToken($token)->get('/api/v1/thinking-lab/challenges/tl-voiced/voice/p1')->assertForbidden();
        $this->withToken($token)->get('/api/v1/thinking-lab/lessons/scan/voice/a1')->assertForbidden();
    }
}
