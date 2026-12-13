<?php

namespace Tests\Feature;

use App\Domain\Family\ParentReportService;
use App\Domain\StudyPlan\StudyPlanService;
use App\Models\Chapter;
use App\Models\CompassSession;
use App\Models\Lesson;
use App\Models\StudentLearningPointProgress;
use App\Models\StudentLessonProgress;
use App\Models\StudyPlan;
use App\Models\StudySession;
use App\Models\Unit;
use App\Models\User;
use App\Notifications\ParentWeeklyReportNotification;
use Carbon\CarbonImmutable;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Carbon;
use Illuminate\Support\Str;
use Tests\Support\CommercialFixtures;
use Tests\Support\LearningFixtures;
use Tests\TestCase;

/**
 * LE PLAN qui suit la boussole (StudyPlanService ; YEAR_COMPASS.md §10) : trois séances par semaine, et chaque jour il
 * sait quoi faire. Semaine de test : lundi 7 → dimanche 13 décembre 2026 ; défaut lundi, mercredi, samedi.
 *
 * Chapitres : u-gap (« à travailler », sa leçon `lecon-d` a des questions dans la banque de la boussole),
 * u-almost (« presque »), u-new (pas encore vu en classe), u-coming (aucune leçon).
 */
class StudyPlanTest extends TestCase
{
    use CommercialFixtures;
    use LearningFixtures;
    use RefreshDatabase;

    private const ITEM = '3e.m1.r06';

    private Chapter $chapter;

    /** @var array<string, Lesson> */
    private array $lessons = [];

    protected function setUp(): void
    {
        parent::setUp();
        config(['family.brevet_date' => '2027-06-28']);
        $this->chapter = Chapter::factory()->create();
    }

    protected function tearDown(): void
    {
        Carbon::setTestNow();
        parent::tearDown();
    }

    private function at(string $local): void
    {
        Carbon::setTestNow(Carbon::parse($local, 'Europe/Paris'));
    }

    private function as(User $user, string $method, string $uri, array $body = [])
    {
        $this->app['auth']->forgetGuards();

        return $this->withToken($this->tokenOf($user))->json($method, "/api/v1{$uri}", $body);
    }

    /** @param  string[]|null  $statuses  4 savoir-faire (2 leçons × 2) */
    private function unit(User $student, string $code, int $order, ?array $statuses, array $lessonCodes): Unit
    {
        $unit = Unit::create(['chapter_id' => $this->chapter->id, 'code' => $code, 'title' => "Chapitre {$code}", 'order' => $order]);
        $points = [];
        foreach ($lessonCodes as $i => $lessonCode) {
            $lesson = Lesson::factory()->inChapter($this->chapter)->create(['unit_id' => $unit->id, 'code' => $lessonCode, 'title' => "Leçon {$lessonCode}", 'order' => $i + 1]);
            $this->lessons[$lessonCode] = $lesson;
            $points[] = $this->point($lesson, 1);
            $points[] = $this->point($lesson, 2);
        }
        foreach ($statuses ?? [] as $i => $status) {
            StudentLearningPointProgress::create([
                'user_id' => $student->id, 'learning_point_id' => $points[$i]->id, 'status' => $status,
                'confidence' => 0.5, 'last_evidence_at' => now(),
            ]);
        }

        return $unit;
    }

    /** Un élève de 3e, ses quatre chapitres, sa classe qui a vu u-gap et u-almost — et, si `$checkedOn`, une boussole finie ce jour-là. */
    private function scene(?string $checkedOn = '2026-12-07 18:00'): User
    {
        $student = $this->student();
        $this->unit($student, 'u-gap', 1, ['gap', 'gap', 'reinforce', 'mastered'], ['lecon-d', 'u-gap-l2']);
        $this->unit($student, 'u-almost', 2, ['mastered', 'mastered', 'reinforce', 'reinforce'], ['u-almost-l1', 'u-almost-l2']);
        $this->unit($student, 'u-new', 3, null, ['u-new-l1', 'u-new-l2']);
        Unit::create(['chapter_id' => $this->chapter->id, 'code' => 'u-coming', 'title' => 'Chapitre u-coming', 'order' => 4]);
        $this->as($student, 'PUT', '/compass/class', ['units' => ['u-gap', 'u-almost']])->assertOk();
        if ($checkedOn !== null) {
            $this->finishedCheck($student, $checkedOn);
        }

        return $student;
    }

    private function finishedCheck(User $student, string $local): void
    {
        CompassSession::create([
            'uuid' => (string) Str::uuid(), 'user_id' => $student->id, 'grade' => '3e', 'school_year' => '2026/2027',
            'pointer_source' => 'student', 'targets' => [self::ITEM], 'status' => CompassSession::FINISHED,
            'finished_at' => Carbon::parse($local, 'Europe/Paris'), 'kind' => CompassSession::KIND_CHECK,
        ]);
    }

    private function plan(User $student): array
    {
        return $this->as($student, 'GET', '/plan')->assertOk()->json('plan');
    }

    private function linkedParent(User $student): User
    {
        $parent = User::factory()->create(['role' => User::ROLE_PARENT, 'grade' => null]);
        $code = $this->as($student, 'POST', '/student/parents/code', ['consent' => true])->json('code.code');
        $this->as($parent, 'POST', '/parent/children/link', ['code' => $code])->assertCreated();

        return $parent;
    }

    public function test_without_a_finished_check_the_plan_is_not_ready_and_nothing_is_written(): void
    {
        $this->at('2026-12-09 10:00');
        $student = $this->scene(null);

        $plan = $this->plan($student);
        $this->assertTrue($plan['enabled']);
        $this->assertFalse($plan['ready']);
        $this->assertSame('2026-12-09', $plan['today']);
        $this->assertSame([1, 3, 6], $plan['weekdays']);
        $this->assertSame(15, $plan['minutes']);
        $this->assertSame('none', $plan['now']['state']);
        $this->assertNull($plan['now']['unit']);
        $this->assertSame([], $plan['now']['steps']);
        $this->assertSame([], $plan['next']);
        $this->assertSame(0, StudyPlan::count());
        $this->assertSame(0, StudySession::count());
    }

    public function test_a_planned_day_is_a_session_on_the_weakest_chapter_and_the_next_departures_rotate(): void
    {
        $this->at('2026-12-09 10:00'); // mercredi
        $student = $this->scene();

        $plan = $this->plan($student);
        $this->assertTrue($plan['ready']);
        $this->assertSame(['from' => '2026-12-07', 'to' => '2026-12-13', 'done' => 0, 'total' => 3], array_diff_key($plan['week'], ['sessions' => 1]));
        // Lundi est passé sans séance, mais aujourd'hui est un jour prévu : c'est la séance.
        $this->assertSame([['2026-12-07', 'missed'], ['2026-12-09', 'today'], ['2026-12-12', 'planned']],
            array_map(fn ($s) => [$s['date'], $s['state']], $plan['week']['sessions']));
        $now = $plan['now'];
        $this->assertSame('session', $now['state']);
        $this->assertSame(1, $now['number']);
        $this->assertSame(['code' => 'u-gap', 'title' => 'Chapitre u-gap', 'state' => 'to_work'], $now['unit']);
        $this->assertSame('gap', $now['why']);
        $this->assertSame('2026-12-12', $now['nextOn']);
        // 15 min : la première leçon non terminée, l'entraînement, le point (la banque a des questions fraîches).
        $this->assertSame([
            ['kind' => 'lesson', 'minutes' => 6, 'count' => null, 'lesson' => ['code' => 'lecon-d', 'title' => 'Leçon lecon-d']],
            ['kind' => 'practice', 'minutes' => 7, 'count' => 8, 'lesson' => ['code' => 'lecon-d', 'title' => 'Leçon lecon-d']],
            ['kind' => 'point', 'minutes' => 2, 'count' => 2, 'lesson' => null],
        ], $now['steps']);
        // Deux départs de suite ne sont pas le même chapitre : presque, puis le prochain de la classe, puis on reprend.
        $this->assertSame([['2026-12-12', 'u-almost', 'almost'], ['2026-12-14', 'u-new', 'class'], ['2026-12-16', 'u-gap', 'gap']],
            array_map(fn ($n) => [$n['date'], $n['unit']['code'], $n['why']], $plan['next']));
        $this->assertSame([true, false, false, true, false, true, false], array_column($plan['days'], 'planned'));
        $this->assertSame([3, 4, 5, 6, 7, 1, 2], array_column($plan['days'], 'weekday'));
        $this->assertTrue($plan['days'][0]['today']);
        // L'année : rattraper (u-gap seul : 2 semaines), suivre la classe, réviser les 6 dernières semaines.
        $this->assertSame([
            ['key' => 'catch_up', 'from' => '2026-12-09', 'to' => '2026-12-22', 'count' => 1],
            ['key' => 'follow', 'from' => '2026-12-23', 'to' => '2027-05-16', 'count' => 1],
            ['key' => 'revise', 'from' => '2027-05-17', 'to' => '2027-06-27', 'count' => 3],
        ], $plan['periods']);
        $this->assertSame(['date' => '2027-06-28', 'weeks' => 28], $plan['exam']);
        $this->assertSame(0, StudyPlan::count(), 'lire le plan n’écrit rien');
    }

    public function test_a_finished_lesson_moves_the_lesson_step_to_the_next_one(): void
    {
        $this->at('2026-12-09 10:00');
        $student = $this->scene();
        StudentLessonProgress::create(['user_id' => $student->id, 'lesson_id' => $this->lessons['lecon-d']->id, 'status' => StudentLessonProgress::STATUS_COMPLETED, 'completed_modules' => [], 'last_activity_at' => now(), 'completed_at' => now()]);

        $this->assertSame('u-gap-l2', $this->plan($student)['now']['steps'][0]['lesson']['code']);
    }

    public function test_a_missed_session_is_said_and_moves_to_a_later_day_of_the_week(): void
    {
        $this->at('2026-12-10 17:00'); // jeudi : mercredi est passé sans séance
        $student = $this->scene();

        $now = $this->plan($student)['now'];
        $this->assertSame('missed', $now['state']);
        $this->assertSame('2026-12-09', $now['missedOn']);
        $this->assertSame('u-gap', $now['unit']['code']);

        // Pas dans le passé, pas un jour déjà prévu, pas la semaine suivante.
        $this->as($student, 'POST', '/plan/defer', ['to' => '2026-12-08'])->assertStatus(422)->assertJsonPath('code', 'plan_bad_day');
        $this->as($student, 'POST', '/plan/defer', ['to' => '2026-12-12'])->assertStatus(422);
        $this->as($student, 'POST', '/plan/defer', ['to' => '2026-12-15'])->assertStatus(422);

        $plan = $this->as($student, 'POST', '/plan/defer', ['to' => '2026-12-10'])->assertOk()->json('plan');
        $this->assertSame('session', $plan['now']['state']);
        $this->assertSame(['2026-12-07', '2026-12-10', '2026-12-12'], array_column($plan['week']['sessions'], 'date'));
        $this->assertSame('2026-12-09', StudySession::where('day', '2026-12-10')->value('deferred_from'));
        $this->assertSame(1, StudyPlan::count());
        // Aujourd'hui est désormais une séance : il n'y a plus rien à reporter.
        $this->as($student, 'POST', '/plan/defer', ['to' => '2026-12-11'])->assertStatus(409)->assertJsonPath('code', 'plan_nothing_missed');
    }

    public function test_a_rest_day_says_when_the_next_session_is_and_an_extra_session_counts(): void
    {
        $this->at('2026-12-08 17:00'); // mardi
        $student = $this->scene('2026-12-08 09:00'); // prêt depuis ce matin : lundi ne compte pas

        $plan = $this->plan($student);
        $this->assertSame('rest', $plan['now']['state']);
        $this->assertNull($plan['now']['number']);
        $this->assertSame('2026-12-09', $plan['now']['nextOn']);
        $this->assertSame('u-gap', $plan['now']['unit']['code']);
        $this->assertSame(['2026-12-09', '2026-12-12'], array_column($plan['week']['sessions'], 'date'));

        // Une séance en plus un jour de repos : elle commence, et elle compte.
        $plan = $this->as($student, 'POST', '/plan/sessions', ['minutes' => 5])->assertOk()->json('plan');
        $this->assertSame('session', $plan['now']['state']);
        $this->assertSame([['kind' => 'point', 'minutes' => 5, 'count' => 4, 'lesson' => null]], $plan['now']['steps']);
        $row = StudySession::firstOrFail();
        $this->assertSame(['2026-12-08', 'u-gap', 5], [substr((string) $row->day, 0, 10), $row->unit_code, $row->minutes]);
        $this->assertSame(1, StudyPlan::count(), 'commencer une séance écrit le plan par défaut');
    }

    public function test_done_waits_for_the_point_while_the_bank_has_a_fresh_question(): void
    {
        $this->at('2026-12-09 10:00');
        $student = $this->scene();
        $this->as($student, 'POST', '/plan/sessions')->assertOk();
        $this->as($student, 'POST', '/plan/sessions/done')->assertStatus(409)->assertJsonPath('code', 'plan_point_required');

        // Un chapitre sans question dans la banque : « c'est fait » suffit.
        StudySession::query()->update(['unit_code' => 'u-almost']);
        $plan = $this->as($student, 'POST', '/plan/sessions/done')->assertOk()->json('plan');
        $this->assertSame('done', $plan['now']['state']);
        $this->assertSame(1, $plan['now']['number']);
        $this->assertSame(1, $plan['week']['done']);
        $this->assertSame([], $plan['now']['steps']);
        $this->assertSame('done', collect($plan['week']['sessions'])->firstWhere('date', '2026-12-09')['state']);
        $this->assertTrue($plan['days'][0]['done']);
    }

    public function test_minutes_change_the_steps(): void
    {
        $this->at('2026-12-09 10:00');
        $student = $this->scene();

        $five = $this->as($student, 'PUT', '/plan', ['minutes' => 5])->assertOk()->json('plan');
        $this->assertSame(5, $five['minutes']);
        $this->assertSame([['kind' => 'point', 'minutes' => 5, 'count' => 4, 'lesson' => null]], $five['now']['steps']);

        $thirty = $this->as($student, 'PUT', '/plan', ['minutes' => 30])->assertOk()->json('plan');
        $this->assertSame([['lesson', 12, null], ['practice', 11, 12], ['point', 2, 2], ['game', 5, null]],
            array_map(fn ($s) => [$s['kind'], $s['minutes'], $s['count']], $thirty['now']['steps']));
        $this->as($student, 'PUT', '/plan', ['minutes' => 20])->assertStatus(422);
    }

    public function test_days_and_a_test_change_the_plan_and_the_test_leads_until_its_date(): void
    {
        $this->at('2026-12-08 10:00'); // mardi
        $student = $this->scene();

        $plan = $this->as($student, 'PUT', '/plan', ['weekdays' => [7, 2, 4], 'test' => ['unit' => 'u-almost', 'on' => '2026-12-12']])
            ->assertOk()->json('plan');
        $this->assertSame([2, 4, 7], $plan['weekdays']);
        $this->assertSame(['unit' => ['code' => 'u-almost', 'title' => 'Chapitre u-almost'], 'on' => '2026-12-12'], $plan['test']);
        $this->assertSame('session', $plan['now']['state']);
        $this->assertSame(['u-almost', 'test'], [$plan['now']['unit']['code'], $plan['now']['why']]);
        // Le contrôle mène jusqu'à sa date ; après, la rotation reprend au plus faible.
        $this->assertSame([['2026-12-10', 'u-almost', 'test'], ['2026-12-13', 'u-gap', 'gap'], ['2026-12-15', 'u-almost', 'almost']],
            array_map(fn ($n) => [$n['date'], $n['unit']['code'], $n['why']], $plan['next']));
        $this->assertSame('2026-12-12', collect($plan['days'])->firstWhere('test', true)['date']);

        $this->as($student, 'PUT', '/plan', ['weekdays' => [1, 1, 2]])->assertStatus(422);
        $this->as($student, 'PUT', '/plan', ['weekdays' => [1, 2]])->assertStatus(422);
        $this->as($student, 'PUT', '/plan', ['test' => ['unit' => 'inconnu', 'on' => '2026-12-12']])->assertStatus(422)->assertJsonPath('code', 'plan_unknown_unit');
        $this->as($student, 'PUT', '/plan', ['test' => ['unit' => 'u-gap', 'on' => '2026-12-01']])->assertStatus(422)->assertJsonPath('code', 'plan_test_past');

        // La date passée, le contrôle s'efface de lui-même.
        $this->at('2026-12-13 10:00');
        $this->assertNull($this->plan($student)['test']);
        // Et on peut l'enlever.
        $this->as($student, 'PUT', '/plan', ['test' => null])->assertOk();
        $this->assertNull(StudyPlan::value('test_unit_code'));
    }

    public function test_the_parent_reads_the_plan_and_the_detail_and_nobody_else_does(): void
    {
        $this->at('2026-12-09 10:00');
        $student = $this->scene();
        $parent = $this->linkedParent($student);

        $plan = $this->as($parent, 'GET', "/parent/children/{$student->id}/plan")->assertOk()->json('plan');
        // `revisedTests` (2026-12-14) : les séances de la semaine qui ont révisé un contrôle annoncé (« Contrôle demain »).
        $this->assertSame(['minutes', 'weekdays', 'test', 'week', 'now', 'revisedTests'], array_keys($plan));
        $this->assertSame([], $plan['revisedTests']);
        $this->assertSame(['state', 'unit', 'nextOn'], array_keys($plan['now']));
        $this->assertSame('session', $plan['now']['state']);
        $this->assertSame($this->plan($student)['week'], $plan['week']);

        $detail = $this->as($parent, 'GET', "/parent/children/{$student->id}/compass")->assertOk()->json('checks');
        $this->assertSame($this->as($student, 'GET', '/compass/detail')->assertOk()->json('checks'), $detail);

        $stranger = User::factory()->create(['role' => User::ROLE_PARENT, 'grade' => null]);
        $this->as($stranger, 'GET', "/parent/children/{$student->id}/plan")->assertNotFound();
        $this->as($stranger, 'GET', "/parent/children/{$student->id}/compass")->assertNotFound();
        // Un élève n'entre pas dans l'espace parent.
        $this->as($student, 'GET', "/parent/children/{$student->id}/plan")->assertForbidden();
    }

    public function test_the_private_parent_link_reads_the_same_plan_and_detail(): void
    {
        $this->at('2026-12-09 10:00');
        $student = $this->scene();
        $url = $this->as($student, 'POST', '/student/parent-link', ['consent' => true])->assertCreated()->json('link.url');
        $token = substr($url, strrpos($url, '/p/') + 3);
        $parentView = $this->as($this->linkedParent($student), 'GET', "/parent/children/{$student->id}/plan")->json('plan');

        $this->app['auth']->forgetGuards();
        $this->flushHeaders();
        $this->getJson("/api/v1/parent-link/{$token}/plan")->assertOk()->assertJsonPath('plan', $parentView);
        $this->getJson("/api/v1/parent-link/{$token}/compass")->assertOk()->assertJsonPath('checks.0.kind', 'check');
        $this->getJson('/api/v1/parent-link/'.str_repeat('a', 32).'/plan')->assertNotFound();
    }

    public function test_the_sunday_report_counts_the_sessions_only_when_he_has_a_plan(): void
    {
        $this->at('2026-12-13 18:00'); // dimanche
        $student = $this->student(['first_name' => 'Hugo', 'last_name' => 'Lefèvre']);
        $parent = User::factory()->create(['role' => User::ROLE_PARENT]);
        $reports = app(ParentReportService::class);

        $plain = $reports->week($student);
        $this->assertArrayNotHasKey('sessions', $plain);
        $this->assertSame("Hugo\u{00A0}: pas de travail cette semaine", (new ParentWeeklyReportNotification($student, $plain))->toMail($parent)->subject);

        foreach (['2026-12-07', '2026-12-09', '2026-12-10', '2026-12-04'] as $i => $day) {
            StudySession::create(['user_id' => $student->id, 'day' => $day, 'unit_code' => 'x', 'minutes' => 15,
                'started_at' => now(), 'done_at' => $i === 2 ? null : now()]);
        }
        $report = $reports->week($student);
        $this->assertSame(['done' => 2, 'total' => 3], $report['sessions']);
        $mail = (new ParentWeeklyReportNotification($student, $report))->toMail($parent);
        $this->assertSame("Hugo\u{00A0}: 2\u{00A0}séances sur 3 cette semaine", $mail->subject);
        $this->assertStringContainsString("Hugo a fait 2\u{00A0}séances sur 3 cette semaine.", html_entity_decode(strip_tags((string) $mail->render())));
        $this->assertSame("Hugo\u{00A0}: 1\u{00A0}séance sur 3 cette semaine", ParentWeeklyReportNotification::sessionsSubject('Hugo', 1, 3));
    }

    // ── « Contrôle demain ? 15 minutes. » (la porte /espace/controle) ──────────────────────────────────

    public function test_controle_demain_works_without_a_compass_and_is_an_ordinary_session_flagged_test(): void
    {
        $this->at('2026-12-09 10:00'); // mercredi
        $student = $this->scene(null); // pas de boussole, pas de plan

        $this->as($student, 'POST', '/plan/controle', ['unit' => 'u-coming', 'when' => 'tomorrow'])->assertStatus(422)->assertJsonPath('code', 'plan_unit_coming');
        $this->as($student, 'POST', '/plan/controle', ['unit' => 'inconnu', 'when' => 'tomorrow'])->assertStatus(422)->assertJsonPath('code', 'plan_unknown_unit');
        $this->as($student, 'POST', '/plan/controle', ['unit' => 'u-gap', 'when' => 'hier'])->assertStatus(422);
        $this->as($student, 'POST', '/plan/controle', ['unit' => 'u-gap', 'when' => 'tomorrow', 'minutes' => 20])->assertStatus(422);
        $this->assertSame(0, StudyPlan::count());

        $plan = $this->as($student, 'POST', '/plan/controle', ['unit' => 'u-gap', 'when' => 'tomorrow'])->assertOk()->json('plan');
        $this->assertTrue($plan['ready'], 'un contrôle annoncé donne des arrêts à sa ligne');
        $this->assertFalse($plan['checked']);
        $this->assertSame(['unit' => ['code' => 'u-gap', 'title' => 'Chapitre u-gap'], 'on' => '2026-12-10'], $plan['test']);
        $now = $plan['now'];
        $this->assertSame(['session', 'u-gap', 'test', 'test'], [$now['state'], $now['unit']['code'], $now['why'], $now['reason']]);
        // La veille : l'essentiel du chapitre (révision), l'entraînement, le point.
        $this->assertSame([['revision', 6, 'lecon-d'], ['practice', 7, 'lecon-d'], ['point', 2, null]],
            array_map(fn ($s) => [$s['kind'], $s['minutes'], $s['lesson']['code'] ?? null], $now['steps']));
        $row = StudySession::firstOrFail();
        $this->assertSame(['2026-12-09', 'u-gap', 'test', 15], [substr((string) $row->day, 0, 10), $row->unit_code, $row->reason, $row->minutes]);
        $this->assertNotNull($row->started_at);
        $this->assertSame('2026-12-09', substr((string) StudyPlan::value('test_set_on'), 0, 10));
        $this->assertSame(['date' => '2026-12-09', 'state' => 'today', 'reason' => 'test'],
            array_intersect_key(collect($plan['week']['sessions'])->firstWhere('date', '2026-12-09'), ['date' => 1, 'state' => 1, 'reason' => 1]));
        $this->assertSame([], collect($plan['week']['sessions'])->where('date', '<', '2026-12-09')->values()->all(), 'rien de « manqué » avant le jour annoncé');

        // 30 minutes s'il le demande : la même séance, plus longue.
        $plan = $this->as($student, 'POST', '/plan/sessions', ['minutes' => 30])->assertOk()->json('plan');
        $this->assertSame(['revision', 'practice', 'point', 'game'], array_column($plan['now']['steps'], 'kind'));

        // Une séance ordinaire : faite seulement quand « le point » est répondu.
        $this->as($student, 'POST', '/plan/sessions/done')->assertStatus(409)->assertJsonPath('code', 'plan_point_required');
        app(StudyPlanService::class)->pointFinished($student, 'u-gap');
        $plan = $this->plan($student);
        $this->assertSame('done', $plan['now']['state']);
        $this->assertSame(1, $plan['week']['done']);

        // Le parent le lit : « Il a révisé son contrôle de Chapitre u-gap ».
        $parentPlan = $this->as($this->linkedParent($student), 'GET', "/parent/children/{$student->id}/plan")->assertOk()->json('plan');
        $this->assertSame([['day' => '2026-12-09', 'unit' => ['code' => 'u-gap', 'title' => 'Chapitre u-gap']]], $parentPlan['revisedTests']);
        $this->assertSame('test', collect($parentPlan['week']['sessions'])->firstWhere('date', '2026-12-09')['reason']);
        $this->assertSame($parentPlan['revisedTests'], app(StudyPlanService::class)->revisedTests($student, CarbonImmutable::parse('2026-12-07')));
        $this->assertSame([], app(StudyPlanService::class)->revisedTests($student, CarbonImmutable::parse('2026-12-14')));

        // Le contrôle passé, sans boussole, sa ligne n'a plus d'arrêts : la boussole est proposée de nouveau.
        $this->at('2026-12-11 10:00');
        $this->assertFalse($this->plan($student)['ready']);
    }

    public function test_controle_demain_moves_todays_unfinished_session_to_the_test_chapter(): void
    {
        $this->at('2026-12-09 10:00');
        $student = $this->scene();
        $this->as($student, 'POST', '/plan/sessions', ['minutes' => 5])->assertOk();
        $this->assertSame('u-gap', StudySession::value('unit_code'));

        $plan = $this->as($student, 'POST', '/plan/controle', ['unit' => 'u-almost', 'when' => 'tomorrow'])->assertOk()->json('plan');
        $this->assertSame(['u-almost', 'test'], [$plan['now']['unit']['code'], $plan['now']['reason']]);
        $row = StudySession::firstOrFail();
        $this->assertSame(['u-almost', 'test', 5], [$row->unit_code, $row->reason, $row->minutes], 'la durée choisie reste');
        $this->assertSame(1, StudySession::count());

        // Une séance déjà faite ne change pas de chapitre.
        StudySession::query()->update(['done_at' => now(), 'unit_code' => 'u-gap', 'reason' => null]);
        $this->as($student, 'POST', '/plan/controle', ['unit' => 'u-almost', 'when' => 'tomorrow'])->assertOk();
        $this->assertSame(['u-gap', null], [StudySession::value('unit_code'), StudySession::value('reason')]);
    }

    public function test_a_later_test_reshapes_the_plan_without_starting_a_session(): void
    {
        $this->at('2026-12-08 10:00'); // mardi
        $student = $this->scene(null);

        $plan = $this->as($student, 'POST', '/plan/controle', ['unit' => 'u-almost', 'when' => 'next_week'])->assertOk()->json('plan');
        $this->assertSame('2026-12-15', $plan['test']['on']);
        $this->assertTrue($plan['ready']);
        $this->assertSame('rest', $plan['now']['state']);
        $this->assertSame(0, StudySession::count());
        $this->assertSame([['2026-12-09', 'u-almost', 'test'], ['2026-12-12', 'u-almost', 'test'], ['2026-12-14', 'u-almost', 'test']],
            array_map(fn ($n) => [$n['date'], $n['unit']['code'], $n['why']], $plan['next']));
        $this->assertSame(['test', 'test'], array_column($plan['week']['sessions'], 'reason'));

        $soon = $this->as($student, 'POST', '/plan/controle', ['unit' => 'u-gap', 'when' => 'soon'])->assertOk()->json('plan');
        $this->assertSame(['unit' => ['code' => 'u-gap', 'title' => 'Chapitre u-gap'], 'on' => '2026-12-11'], $soon['test']);
    }

    public function test_after_the_test_he_is_asked_once_and_his_answer_keeps_or_drops_the_chapter(): void
    {
        $this->at('2026-12-08 10:00');
        $student = $this->scene();
        $this->as($student, 'POST', '/plan/controle/ressenti', ['feeling' => 'bad'])->assertStatus(409)->assertJsonPath('code', 'plan_no_test_to_rate');
        $this->as($student, 'POST', '/plan/controle', ['unit' => 'u-almost', 'when' => 'soon'])->assertOk(); // jeudi 11
        $this->assertNull($this->plan($student)['testAfter'], 'pas avant le contrôle');

        $this->at('2026-12-12 10:00'); // samedi, jour prévu
        $plan = $this->plan($student);
        $this->assertSame(['unit' => ['code' => 'u-almost', 'title' => 'Chapitre u-almost'], 'on' => '2026-12-11'], $plan['testAfter']);
        $this->assertSame('u-gap', $plan['now']['unit']['code'], 'sans réponse, la rotation reprend');
        $parent = $this->as($this->linkedParent($student), 'GET', "/parent/children/{$student->id}/plan")->assertOk()->json('plan');
        $this->assertArrayNotHasKey('testAfter', $parent, 'sa réponse n’est qu’à lui');

        $this->as($student, 'POST', '/plan/controle/ressenti', ['feeling' => 'super'])->assertStatus(422);
        $plan = $this->as($student, 'POST', '/plan/controle/ressenti', ['feeling' => 'bad'])->assertOk()->json('plan');
        $this->assertNull($plan['testAfter']);
        $this->assertSame(['u-almost', 'after_test'], [$plan['now']['unit']['code'], $plan['now']['why']]);
        $this->assertSame('bad', StudyPlan::value('test_feeling'));

        $plan = $this->as($student, 'POST', '/plan/controle/ressenti', ['feeling' => 'good'])->assertOk()->json('plan');
        $this->assertSame(['u-gap', 'gap'], [$plan['now']['unit']['code'], $plan['now']['why']]);

        // Deux semaines plus tard, on ne le lui demande plus et le chapitre ne mène plus.
        $this->at('2026-12-26 10:00');
        $this->as($student, 'POST', '/plan/controle/ressenti', ['feeling' => 'bad'])->assertStatus(409);
    }
}
