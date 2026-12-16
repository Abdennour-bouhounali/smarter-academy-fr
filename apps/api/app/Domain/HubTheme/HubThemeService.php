<?php

namespace App\Domain\HubTheme;

use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\DB;
use InvalidArgumentException;

/**
 * The look of a student's space — its theme (migration create_hub_theme_tables explains the why).
 *
 * The first time a student's space asks for its theme, one is DRAWN AT RANDOM among THEMES, each with the same chance,
 * so the owner can compare them on students who did not choose (owner, 2026-12-15). After that the student changes it
 * as he likes; every change is logged. A theme is a colour: it never changes a right, a progress or a lesson.
 */
class HubThemeService
{
    /** The dresses of the pages outside the lessons (web: features/hub/hubThemes.js holds the same list). */
    public const THEMES = ['jeu', 'adouci', 'doux', 'encre', 'verre'];

    /** @var (callable(): string)|null  a fixed draw, for the tests */
    public static $draw = null;

    /** His theme; drawn and logged on his first visit. */
    public function forStudent(User $student): array
    {
        $row = DB::table('hub_themes')->where('user_id', $student->id)->first();
        if ($row === null) {
            $theme = self::$draw ? (self::$draw)() : self::THEMES[random_int(0, count(self::THEMES) - 1)];
            $now = CarbonImmutable::now();
            DB::transaction(function () use ($student, $theme, $now) {
                // two tabs opened at once must not draw twice: the unique key keeps the first, the second reads it
                $inserted = DB::table('hub_themes')->insertOrIgnore([
                    'user_id' => $student->id, 'theme' => $theme, 'assigned' => $theme, 'assigned_at' => $now,
                    'changes' => 0, 'created_at' => $now, 'updated_at' => $now,
                ]);
                if ($inserted) {
                    DB::table('hub_theme_events')->insert([
                        'user_id' => $student->id, 'theme' => $theme, 'previous' => null, 'origin' => 'assigned', 'created_at' => $now,
                    ]);
                }
            });
            $row = DB::table('hub_themes')->where('user_id', $student->id)->first();
        }

        return ['theme' => $row->theme, 'assigned' => $row->assigned, 'themes' => self::THEMES];
    }

    /** His own choice. Choosing the theme he already has changes and logs nothing. */
    public function choose(User $student, string $theme): array
    {
        if (! in_array($theme, self::THEMES, true)) {
            throw new InvalidArgumentException('unknown_theme');
        }
        $current = $this->forStudent($student)['theme'];
        if ($current !== $theme) {
            $now = CarbonImmutable::now();
            DB::transaction(function () use ($student, $theme, $current, $now) {
                DB::table('hub_themes')->where('user_id', $student->id)
                    ->update(['theme' => $theme, 'changes' => DB::raw('changes + 1'), 'updated_at' => $now]);
                DB::table('hub_theme_events')->insert([
                    'user_id' => $student->id, 'theme' => $theme, 'previous' => $current, 'origin' => 'chosen', 'created_at' => $now,
                ]);
            });
        }

        return $this->forStudent($student);
    }

    /**
     * The owner's table: for each theme, how many were GIVEN it, how many kept it, how many came to it by choice, how
     * many have it now — and, over the last `$days` days, how much the students who have it now studied.
     * « Kept » is the fair comparison: students who were given a theme and never left it.
     */
    public function report(int $days = 28): array
    {
        $since = CarbonImmutable::now()->subDays($days)->toDateString();
        $rows = [];
        foreach (self::THEMES as $theme) {
            $assigned = DB::table('hub_themes')->where('assigned', $theme)->count();
            $kept = DB::table('hub_themes')->where('assigned', $theme)->where('theme', $theme)->count();
            $now = DB::table('hub_themes')->where('theme', $theme)->pluck('user_id');
            $chosenBy = DB::table('hub_theme_events')->where('theme', $theme)->where('origin', 'chosen')->distinct()->count('user_id');
            $leftBy = DB::table('hub_theme_events')->where('previous', $theme)->where('origin', 'chosen')->distinct()->count('user_id');
            $active = $now->isEmpty() ? 0 : (int) DB::table('study_time_days')->whereIn('user_id', $now)->where('day', '>=', $since)->sum('active_seconds');
            $finished = $now->isEmpty() ? 0 : DB::table('student_lesson_progress')->whereIn('user_id', $now)->whereNotNull('completed_at')->where('completed_at', '>=', $since)->count();
            $n = $now->count();
            $rows[] = [
                'theme' => $theme,
                'assigned' => $assigned,
                'kept' => $kept,
                'keptRate' => $assigned > 0 ? round($kept / $assigned, 3) : null,
                'chosenBy' => $chosenBy,
                'leftBy' => $leftBy,
                'current' => $n,
                'activeMinutesPerStudent' => $n > 0 ? round($active / 60 / $n, 1) : null,
                'lessonsFinishedPerStudent' => $n > 0 ? round($finished / $n, 2) : null,
            ];
        }

        return [
            'days' => $days,
            'themes' => $rows,
            'students' => DB::table('hub_themes')->count(),
            // Sous ce nombre d'élèves par allure, l'écran ne désigne pas de préférée (USAGE_TRACKING.md §4).
            'minStudents' => (int) config('usage.min_students_to_compare', 20),
        ];
    }
}
