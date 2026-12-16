<?php

namespace Tests\Feature;

use App\Models\StudentLessonProgress;
use App\Models\UsagePlaceDay;
use App\Models\UsageSession;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Tests\Support\CommercialFixtures;
use Tests\TestCase;

/** Où les élèves passent leur temps (docs/architecture/USAGE_TRACKING.md) : l'écriture, ses bornes, les réponses à l'administrateur. */
class UsageTrackingTest extends TestCase
{
    use CommercialFixtures;
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        Cache::flush();
        Carbon::setTestNow(Carbon::parse('2026-12-16 15:00:00', 'UTC')); // un mercredi, 16 h à Paris
    }

    private function beat(User $student, int $active, array $places, array $more = [])
    {
        return $this->actingAs($student)->postJson('/api/v1/student/study-time', [
            'segments' => [['surface' => 'lesson', 'active' => $active, 'idle' => 0, 'away' => 0, 'leaves' => 0]],
            'places' => $places,
        ] + $more);
    }

    private function place(string $item, string $part, int $active, int $visits = 1, string $space = 'lesson'): array
    {
        return compact('space', 'item', 'part', 'active', 'visits');
    }

    private function row(User $u, string $day, string $space, string $item, string $part, int $seconds): void
    {
        UsagePlaceDay::create(['user_id' => $u->id, 'day' => $day, 'space' => $space, 'item' => $item, 'part' => $part, 'active_seconds' => $seconds, 'visits' => 1]);
    }

    private function time(User $u, string $day, int $seconds, string $surface = 'lesson'): void
    {
        DB::table('study_time_days')->insert(['user_id' => $u->id, 'day' => $day, 'surface' => $surface, 'active_seconds' => $seconds, 'created_at' => now(), 'updated_at' => now()]);
    }

    private function admin(): User
    {
        return User::factory()->create(['role' => 'admin']);
    }

    private function usage(string $path): array
    {
        return $this->actingAs($this->admin())->getJson("/api/v1/admin/usage/{$path}")->assertOk()->json('usage');
    }

    public function test_a_beat_writes_the_place_and_the_session(): void
    {
        $s = $this->student();
        $this->beat($s, 50, [$this->place('fonction-lineaire', 'gps', 30), $this->place('fonction-lineaire', 'borne', 20)], ['device' => 'computer'])->assertOk();

        $gps = UsagePlaceDay::where('part', 'gps')->sole();
        $this->assertSame(['2026-12-16', 'lesson', 'fonction-lineaire', 30, 1], [$gps->day, $gps->space, $gps->item, $gps->active_seconds, $gps->visits]);
        $session = UsageSession::sole();
        $this->assertSame([50, 'computer'], [$session->active_seconds, $session->device]);
        $this->assertSame('14:59:10', $session->started_at->format('H:i:s')); // le battement couvre le temps déjà passé
    }

    public function test_the_detail_never_exceeds_the_time_the_server_accepted(): void
    {
        $s = $this->student();
        $this->beat($s, 50, [$this->place('a', 'x', 50)])->assertOk();
        Carbon::setTestNow(now()->addSeconds(10));
        // Le lieu prétend 3 600 s dans un battement de 20 s actives.
        $this->beat($s, 20, [$this->place('b', 'x', 3600)])->assertOk();

        $accepted = (int) DB::table('study_time_days')->sum('active_seconds');
        $this->assertLessThanOrEqual($accepted, (int) UsagePlaceDay::sum('active_seconds'));
        $this->assertSame($accepted, (int) UsageSession::sum('active_seconds'));
    }

    public function test_a_malformed_place_is_ignored_and_the_study_time_kept(): void
    {
        $s = $this->student();
        $this->beat($s, 40, [
            ['space' => 'facebook', 'item' => 'x', 'part' => '', 'active' => 10, 'visits' => 1],
            ['space' => 'lesson', 'item' => '<script>', 'part' => '', 'active' => 10, 'visits' => 1],
            ['space' => 'lesson', 'item' => ['x'], 'active' => 10],
            'nothing',
            $this->place('ok', '', 10),
        ])->assertOk();

        $this->assertSame(['ok'], UsagePlaceDay::pluck('item')->all());
        $this->assertSame(40, (int) DB::table('study_time_days')->sum('active_seconds'));
    }

    public function test_the_number_of_places_of_a_day_is_bounded(): void
    {
        config(['usage.max_places_per_day' => 2]);
        $this->beat($this->student(), 40, array_map(fn ($i) => $this->place("l{$i}", '', 10), range(1, 4)))->assertOk();
        $this->assertSame(2, UsagePlaceDay::count());
    }

    public function test_a_session_goes_on_until_a_long_silence(): void
    {
        $s = $this->student();
        $this->beat($s, 60, [])->assertOk();
        Carbon::setTestNow(now()->addMinutes(20));
        Cache::flush(); // la borne d'un battement lit l'horloge réelle (time()), pas celle du test
        $this->beat($s, 60, [])->assertOk();
        $this->assertSame(1, UsageSession::count());
        Carbon::setTestNow(now()->addMinutes(31));
        Cache::flush();
        // inactif : rien n'est ouvert
        $this->actingAs($s)->postJson('/api/v1/student/study-time', ['segments' => [['surface' => 'lesson', 'active' => 0, 'idle' => 60, 'away' => 0, 'leaves' => 0]]])->assertOk();
        $this->assertSame(1, UsageSession::count());
        Carbon::setTestNow(now()->addMinutes(1));
        Cache::flush();
        $this->beat($s, 60, [])->assertOk();
        $this->assertSame([120, 60], UsageSession::orderBy('id')->pluck('active_seconds')->all());
    }

    public function test_the_overview_compares_with_the_period_before(): void
    {
        [$a, $b] = [$this->student(), $this->student()];
        $this->time($a, '2026-12-16', 600);
        $this->time($a, '2026-12-15', 1200);
        $this->time($b, '2026-12-15', 600, 'game');
        $this->time($a, '2026-12-08', 300); // la semaine d'avant
        $this->row($a, '2026-12-15', 'lesson', 'x', 'gps', 1200);
        $this->row($b, '2026-12-15', 'game', 'orbit', '', 600);

        $u = $this->usage('overview?days=7');
        $this->assertSame([2, 2400, 3, 800], [$u['now']['students'], $u['now']['seconds'], $u['now']['studentDays'], $u['now']['secondsPerStudentDay']]);
        $this->assertSame([1, 300], [$u['before']['students'], $u['before']['seconds']]);
        $this->assertNull($u['now']['secondsPerSession']);
        $this->assertCount(7, $u['daily']);
        $this->assertSame(['date' => '2026-12-15', 'students' => 2, 'seconds' => 1800], $u['daily'][5]);
        $this->assertSame(['lesson', 'game'], array_column($u['spaces'], 'space'));
        $this->assertSame('2026-12-15', $u['trackedSince']);
    }

    public function test_lessons_count_their_practice_and_revision_and_show_those_nobody_opens(): void
    {
        ['lessons' => $lessons] = $this->grade3e(2);
        [$a, $b] = [$this->student(), $this->student()];
        $code = $lessons[0]->code;
        $this->row($a, '2026-12-14', 'lesson', $code, 'gps', 300);
        $this->row($a, '2026-12-15', 'practice', $code, '', 300);
        $this->row($b, '2026-12-15', 'revision', $code, '', 60);
        StudentLessonProgress::create(['user_id' => $a->id, 'lesson_id' => $lessons[0]->id, 'status' => 'completed', 'completed_modules' => [], 'last_activity_at' => now(), 'completed_at' => now()]);

        $rows = collect($this->usage('lessons?days=7')['lessons'])->keyBy('code');
        $this->assertSame([2, 660, 330, 1, 1], [$rows[$code]['students'], $rows[$code]['seconds'], $rows[$code]['secondsPerStudent'], $rows[$code]['returning'], $rows[$code]['finished']]);
        $this->assertSame(['lesson' => 300, 'practice' => 300, 'revision' => 60], $rows[$code]['bySpace']);
        $this->assertSame(0, $rows[$lessons[1]->code]['students']);
        $this->assertNull($rows[$lessons[1]->code]['secondsPerStudent']);
    }

    public function test_one_lesson_is_read_part_by_part_with_the_median_student(): void
    {
        ['lessons' => [$lesson]] = $this->grade3e(1);
        foreach ([100, 200, 3000] as $seconds) {
            $s = $this->student();
            $this->row($s, '2026-12-15', 'lesson', $lesson->code, 'borne', $seconds);
        }
        $this->row($s, '2026-12-16', 'lesson', $lesson->code, 'gps', 40);

        $u = $this->usage("lessons/{$lesson->code}?days=7");
        $parts = collect($u['parts'])->keyBy('part');
        $this->assertSame([3, 200, 3300], [$parts['borne']['students'], $parts['borne']['medianSeconds'], $parts['borne']['seconds']]);
        $this->assertSame(1, $parts['gps']['students']);
        $this->assertSame(3, $u['students']);
        $this->actingAs($this->admin())->getJson('/api/v1/admin/usage/lessons/no-such-lesson')->assertNotFound();
    }

    public function test_activities_say_who_came_back_another_day(): void
    {
        [$a, $b] = [$this->student(), $this->student()];
        $this->row($a, '2026-12-14', 'game', 'orbit', '', 100);
        $this->row($a, '2026-12-15', 'game', 'orbit', '', 100);
        $this->row($b, '2026-12-15', 'game', 'orbit', '', 100);
        $this->row($b, '2026-12-15', 'riddle', 'fence-posts', '', 50);

        $items = collect($this->usage('activities?days=7')['items'])->keyBy('item');
        $this->assertSame([2, 300, 1], [$items['orbit']['students'], $items['orbit']['seconds'], $items['orbit']['returning']]);
        $this->assertSame('Les poteaux de la clôture', $items['fence-posts']['title']);
    }

    public function test_the_rhythm_counts_in_school_time_and_ranges_the_students(): void
    {
        $habits = ['regular' => ['2026-12-10', '2026-12-12', '2026-12-16'], 'occasional' => ['2026-12-16'], 'asleep' => ['2026-11-01'], 'never' => []];
        foreach ($habits as $days) {
            $s = $this->student();
            foreach ($days as $day) {
                $this->time($s, $day, 60);
            }
        }
        // 22 h 30 UTC un mardi = 23 h 30 à Paris
        UsageSession::create(['user_id' => $s->id, 'started_at' => '2026-12-15 22:30:00', 'last_at' => '2026-12-15 22:50:00', 'active_seconds' => 20 * 60, 'device' => 'phone']);

        $u = $this->usage('rhythm?days=7');
        $this->assertSame(1, $u['heat'][1][23]);
        $this->assertSame(1, array_sum(array_map('array_sum', $u['heat'])));
        $this->assertSame([0, 0, 1, 0, 0], array_column($u['lengths'], 'sessions'));
        $this->assertSame(['phone' => 1], $u['devices']);
        $this->assertSame([1, 1, 1, 1], [$u['segments']['regular'], $u['segments']['occasional'], $u['segments']['asleep'], $u['segments']['never']]);
    }

    public function test_a_cohort_is_followed_from_each_students_own_first_day(): void
    {
        $a = $this->student();
        $b = $this->student();
        DB::table('users')->whereIn('id', [$a->id, $b->id])->update(['created_at' => '2026-11-25 10:00:00']);
        $this->time($a, '2026-11-25', 60); // sa 1re semaine
        $this->time($b, '2026-12-01', 60); // encore sa 1re semaine (7e jour)
        $this->time($a, '2026-12-02', 60); // sa 2e

        $cohort = collect($this->usage('rhythm?days=7')['cohorts'])->firstWhere('week', '2026-11-23');
        $this->assertSame(2, $cohort['size']);
        // la cohorte finit le 29/11 : sa 1re et sa 2e semaine sont closes le 16/12, pas la 3e
        $this->assertSame([2, 1, null, null], $cohort['active']);
    }

    public function test_only_the_administrator_reads_it(): void
    {
        $s = $this->student();
        foreach (['usage/overview', 'usage/lessons', 'usage/activities', 'usage/rhythm', "usage/students/{$s->id}", 'signals'] as $path) {
            $this->app['auth']->forgetGuards();
            $this->getJson("/api/v1/admin/{$path}")->assertUnauthorized();
            $this->actingAs($s)->getJson("/api/v1/admin/{$path}")->assertForbidden();
            $this->actingAs($this->teacher())->getJson("/api/v1/admin/{$path}")->assertForbidden();
            $this->actingAs($this->admin())->getJson("/api/v1/admin/{$path}")->assertOk();
        }
    }

    public function test_the_detail_is_purged_after_its_time_and_leaves_with_the_account(): void
    {
        $s = $this->student();
        $this->row($s, '2024-11-01', 'lesson', 'old', '', 10);
        $this->row($s, '2026-12-01', 'lesson', 'new', '', 10);
        $this->artisan('smarter:usage:purge')->assertSuccessful();
        $this->assertSame(['new'], UsagePlaceDay::pluck('item')->all());
        $s->delete();
        $this->assertSame(0, UsagePlaceDay::count());
    }
}
