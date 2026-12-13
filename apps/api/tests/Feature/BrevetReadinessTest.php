<?php

namespace Tests\Feature;

use App\Models\Chapter;
use App\Models\CompassProfile;
use App\Models\LearningEvidence;
use App\Models\Lesson;
use App\Models\StudentLearningPointProgress;
use App\Models\Unit;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Carbon;
use Tests\Support\CommercialFixtures;
use Tests\Support\LearningFixtures;
use Tests\TestCase;

/**
 * LA PRÉPARATION AU BREVET (BrevetReadinessService ; PARENT_SPACE.md §2quinquies) : un état par chapitre, lu dans la
 * maîtrise déjà calculée ; jamais deviné quand le travail manque ; le même pour le parent et pour l'élève.
 */
class BrevetReadinessTest extends TestCase
{
    use CommercialFixtures;
    use LearningFixtures;
    use RefreshDatabase;

    private Chapter $chapter;

    protected function setUp(): void
    {
        parent::setUp();
        $this->chapter = Chapter::factory()->create();
    }

    protected function tearDown(): void
    {
        Carbon::setTestNow();
        parent::tearDown();
    }

    private function as(User $user, string $method, string $uri, array $body = [])
    {
        $this->app['auth']->forgetGuards();

        return $this->withToken($this->tokenOf($user))->json($method, "/api/v1{$uri}", $body);
    }

    /** Un chapitre et ses leçons ; chaque leçon a 2 savoir-faire. `$lessons` = 0 : un chapitre sans leçon construite. */
    private function unit(string $code, int $order, int $lessons = 2): array
    {
        $unit = Unit::create(['chapter_id' => $this->chapter->id, 'code' => $code, 'title' => "Chapitre {$code}", 'order' => $order]);
        $points = [];
        for ($i = 1; $i <= $lessons; $i++) {
            $lesson = Lesson::factory()->inChapter($this->chapter)->create(['unit_id' => $unit->id, 'code' => "{$code}-l{$i}", 'order' => $i]);
            $points[] = $this->point($lesson, 1);
            $points[] = $this->point($lesson, 2);
        }

        return [$unit, $points];
    }

    /** @param string[] $statuses un statut par savoir-faire, dans l'ordre ; `null` = rien de mesuré */
    private function mastery(User $student, array $points, array $statuses): void
    {
        foreach ($statuses as $i => $status) {
            if ($status === null) {
                continue;
            }
            StudentLearningPointProgress::create([
                'user_id' => $student->id, 'learning_point_id' => $points[$i]->id, 'status' => $status,
                'confidence' => 0.5, 'last_evidence_at' => now(),
            ]);
        }
    }

    private function linkedParent(User $student): User
    {
        $parent = User::factory()->create(['role' => User::ROLE_PARENT, 'grade' => null]);
        $code = $this->as($student, 'POST', '/student/parents/code', ['consent' => true])->json('code.code');
        $this->as($parent, 'POST', '/parent/children/link', ['code' => $code])->assertCreated();

        return $parent;
    }

    private function stateOf(array $readiness, string $unitCode): string
    {
        return collect($readiness['units'])->firstWhere('code', $unitCode)['state'];
    }

    public function test_each_chapter_gets_one_state_from_the_mastery_already_computed(): void
    {
        $student = $this->student();
        [, $ready] = $this->unit('pret', 1);
        [, $almost] = $this->unit('presque', 2);
        [, $work] = $this->unit('a-travailler', 3);
        [, $thin] = $this->unit('mince', 4);
        $this->unit('vide', 5);
        $this->unit('a-venir', 6, 0);
        $this->mastery($student, $ready, ['mastered', 'mastered', 'mastered', 'mastered']);
        $this->mastery($student, $almost, ['mastered', 'mastered', 'reinforce', 'reinforce']);
        $this->mastery($student, $work, ['gap', 'gap', 'reinforce', 'mastered']);
        $this->mastery($student, $thin, ['gap', null, null, null]);

        $readiness = $this->as($student, 'GET', '/student/parents/readiness')->assertOk()->json('readiness');

        $this->assertSame('ready', $this->stateOf($readiness, 'pret'));
        $this->assertSame('almost', $this->stateOf($readiness, 'presque'));
        $this->assertSame('to_work', $this->stateOf($readiness, 'a-travailler'));
        // Un seul savoir-faire mesuré sur quatre : on ne juge pas le chapitre, même sur une lacune.
        $this->assertSame('not_measured', $this->stateOf($readiness, 'mince'));
        $this->assertSame('not_measured', $this->stateOf($readiness, 'vide'));
        $this->assertSame('coming', $this->stateOf($readiness, 'a-venir'));
        $this->assertSame(
            ['ready' => 1, 'almost' => 1, 'to_work' => 1, 'not_seen' => 0, 'not_measured' => 2, 'coming' => 1, 'total' => 6],
            $readiness['summary'],
        );
        $this->assertSame(['pret', 'presque', 'a-travailler', 'mince', 'vide', 'a-venir'], array_column($readiness['units'], 'code'));
        $this->assertSame(['total' => 4, 'mastered' => 1, 'reinforce' => 1, 'gap' => 2, 'notMeasured' => 0], collect($readiness['units'])->firstWhere('code', 'a-travailler')['points']);
    }

    public function test_the_next_weak_point_is_one_chapter_with_its_gaps_first(): void
    {
        $student = $this->student();
        [, $almost] = $this->unit('presque', 1);
        [, $work] = $this->unit('a-travailler', 2);
        $this->mastery($student, $almost, ['mastered', 'mastered', 'reinforce', 'reinforce']);
        $this->mastery($student, $work, ['reinforce', 'gap', 'gap', 'mastered']);

        $next = $this->as($student, 'GET', '/student/parents/readiness')->json('readiness.next');

        $this->assertSame('a-travailler', $next['unitCode']);
        $this->assertSame('to_work', $next['state']);
        $this->assertSame(['gap', 'gap', 'reinforce'], array_column($next['weakPoints'], 'status'));

        // Rien à travailler : le « presque » devient le prochain point. Tout prêt : aucun.
        StudentLearningPointProgress::whereIn('learning_point_id', collect($work)->pluck('id'))->update(['status' => 'mastered']);
        $this->assertSame('presque', $this->as($student, 'GET', '/student/parents/readiness')->json('readiness.next.unitCode'));
        StudentLearningPointProgress::where('user_id', $student->id)->update(['status' => 'mastered']);
        $this->assertNull($this->as($student, 'GET', '/student/parents/readiness')->json('readiness.next'));
    }

    public function test_a_chapter_the_class_has_not_reached_is_not_yet_seen_and_never_weak(): void
    {
        $student = $this->student();
        [, $first] = $this->unit('un', 1);
        $this->unit('deux', 2);
        [, $third] = $this->unit('trois', 3);
        $this->unit('quatre', 4);
        $this->mastery($student, $first, ['mastered', 'mastered', 'mastered', 'mastered']);

        // Sans repère : rien n'est « pas encore vu ».
        $before = $this->as($student, 'GET', '/student/parents/readiness')->json('readiness');
        $this->assertNull($before['classPosition']);
        $this->assertSame('not_measured', $this->stateOf($before, 'trois'));

        CompassProfile::create(['user_id' => $student->id, 'pointer_mode' => CompassProfile::MODE_LESSON, 'pointer_lesson' => 'deux-l1', 'pointer_set_at' => now()]);
        $after = $this->as($student, 'GET', '/student/parents/readiness')->json('readiness');
        $this->assertSame('deux', $after['classPosition']['unitCode']);
        // Le chapitre en cours sans travail : « pas mesuré ». Les suivants : « pas encore vu ».
        $this->assertSame('not_measured', $this->stateOf($after, 'deux'));
        $this->assertSame('not_seen', $this->stateOf($after, 'trois'));
        $this->assertSame('not_seen', $this->stateOf($after, 'quatre'));

        // Il a pris de l'avance : ce qu'il a fait est jugé, pas masqué.
        $this->mastery($student, $third, ['mastered', 'mastered', 'mastered', 'mastered']);
        $this->assertSame('ready', $this->stateOf($this->as($student, 'GET', '/student/parents/readiness')->json('readiness'), 'trois'));
    }

    public function test_the_class_set_says_which_chapters_were_seen_and_null_falls_back_to_the_pointer(): void
    {
        $student = $this->student();
        $this->unit('un', 1);
        $this->unit('deux', 2);
        $this->unit('trois', 3);
        $this->unit('quatre', 4);

        // « Ta classe » (2026-12-13) : un ENSEMBLE, pas un rang — un chapitre hors de l'ensemble n'est pas encore vu,
        // même s'il vient avant un chapitre vu.
        $this->as($student, 'PUT', '/compass/class', ['units' => ['un', 'trois']])->assertOk();
        $readiness = $this->as($student, 'GET', '/student/parents/readiness')->json('readiness');
        $this->assertSame('not_measured', $this->stateOf($readiness, 'un'));
        $this->assertSame('not_seen', $this->stateOf($readiness, 'deux'));
        $this->assertSame('not_measured', $this->stateOf($readiness, 'trois'));
        $this->assertSame('not_seen', $this->stateOf($readiness, 'quatre'));
        $this->assertSame('trois', $readiness['classPosition']['unitCode']);

        // « Je ne sais plus » : l'ancien pointeur reprend la main (ici la leçon de « un »).
        CompassProfile::where('user_id', $student->id)->update(['pointer_mode' => CompassProfile::MODE_LESSON, 'pointer_lesson' => 'un-l1', 'pointer_set_at' => now()]);
        $this->as($student, 'PUT', '/compass/class', ['units' => null])->assertOk();
        $readiness = $this->as($student, 'GET', '/student/parents/readiness')->json('readiness');
        $this->assertSame('un', $readiness['classPosition']['unitCode']);
        $this->assertSame('not_seen', $this->stateOf($readiness, 'deux'));
        $this->assertSame('not_seen', $this->stateOf($readiness, 'trois'));
    }

    public function test_the_parent_reads_exactly_what_the_student_reads_and_nobody_else_does(): void
    {
        $student = $this->student();
        [, $points] = $this->unit('un', 1);
        $this->mastery($student, $points, ['mastered', 'gap', 'reinforce', 'mastered']);
        $parent = $this->linkedParent($student);

        $forStudent = $this->as($student, 'GET', '/student/parents/readiness')->assertOk()->json('readiness');
        $forParent = $this->as($parent, 'GET', "/parent/children/{$student->id}/readiness")->assertOk()->json('readiness');
        $this->assertSame($forStudent, $forParent);
        $this->assertStringNotContainsString($student->email, json_encode($forParent));

        $stranger = User::factory()->create(['role' => User::ROLE_PARENT, 'grade' => null]);
        $this->as($stranger, 'GET', "/parent/children/{$student->id}/readiness")->assertNotFound();
        // Lire n'écrit rien : ni preuve, ni maîtrise.
        $this->assertSame(0, LearningEvidence::count());
        $this->assertSame(4, StudentLearningPointProgress::count());
    }

    public function test_one_chapter_says_what_he_can_do_and_what_is_missing_gaps_first(): void
    {
        $student = $this->student();
        [, $points] = $this->unit('un', 1);
        $this->mastery($student, $points, ['mastered', 'reinforce', 'gap', null]);
        $parent = $this->linkedParent($student);

        $unit = $this->as($parent, 'GET', "/parent/children/{$student->id}/readiness/un")->assertOk()->json('unit');
        $this->assertSame($unit, $this->as($student, 'GET', '/student/parents/readiness/un')->assertOk()->json('unit'));

        $this->assertSame('to_work', $unit['state']);
        $this->assertSame([$points[0]->code], array_column($unit['known'], 'code'));
        $this->assertSame([$points[2]->code, $points[1]->code], array_column($unit['missing'], 'code'));
        $this->assertSame([$points[3]->code], array_column($unit['notMeasured'], 'code'));
        $this->assertArrayNotHasKey('score', $unit);

        $this->as($parent, 'GET', "/parent/children/{$student->id}/readiness/inconnu")->assertNotFound();
    }

    public function test_the_countdown_to_the_exam_is_counted_in_days_of_the_school_timezone(): void
    {
        config(['family.brevet_date' => '2027-06-28']);
        Carbon::setTestNow(Carbon::parse('2027-06-18 10:00:00', 'Europe/Paris'));
        $student = $this->student();
        $this->unit('un', 1);

        $exam = $this->as($student, 'GET', '/student/parents/readiness')->json('readiness.exam');
        $this->assertSame(['date' => '2027-06-28', 'daysLeft' => 10], $exam);

        Carbon::setTestNow(Carbon::parse('2027-07-02 10:00:00', 'Europe/Paris'));
        $this->assertSame(0, $this->as($student, 'GET', '/student/parents/readiness')->json('readiness.exam.daysLeft'));
    }
}
