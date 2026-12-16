<?php

namespace App\Domain\Usage;

use App\Domain\Family\FamilyClock;
use App\Domain\ThinkingLab\ChallengeRepository;
use App\Models\Lesson;
use App\Models\UsagePlaceDay;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Database\Query\Builder;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Throwable;

/**
 * « Usage », côté administration (docs/architecture/USAGE_TRACKING.md §4) : où va le temps des élèves.
 *
 * Deux sources, jamais mélangées dans un même chiffre :
 *  - `study_time_days` (depuis l'espace parent) : combien de temps, quels jours, combien d'élèves ;
 *  - `usage_place_days` et `usage_sessions` (depuis le 2026-12-16) : dans quel lieu, en combien de séances. Rien
 *    n'existe avant leur premier jour : `trackedSince` le dit, et l'écran l'écrit.
 * Toujours des secondes ACTIVES. « Élèves » = élèves distincts avec au moins une seconde active.
 */
class UsageReportService
{
    /** Les jours qui font une habitude, et la fenêtre où on les compte. */
    private const SEGMENT_DAYS = 14;

    private const REGULAR_DAYS = 3;

    private const COHORT_WEEKS = 8;

    private const COHORT_STEPS = 4;

    /** Les durées de séance, en minutes : [borne basse, borne haute[. */
    private const LENGTHS = [[0, 5], [5, 15], [15, 30], [30, 60], [60, null]];

    public function __construct(private ChallengeRepository $riddles) {}

    // ───────────────────────── les écrans ─────────────────────────

    public function overview(int $days): array
    {
        [$from, $to] = $this->window($days);
        [$prevFrom, $prevTo] = $this->window($days, 1);
        $perDay = DB::table('study_time_days')->whereBetween('day', [$from, $to])->where('active_seconds', '>', 0)
            ->groupBy('day')->selectRaw('day, COUNT(DISTINCT user_id) as students, SUM(active_seconds) as seconds')->get()->keyBy('day');

        $daily = [];
        for ($d = CarbonImmutable::parse($from); $d->toDateString() <= $to; $d = $d->addDay()) {
            $row = $perDay->get($d->toDateString());
            $daily[] = ['date' => $d->toDateString(), 'students' => (int) ($row->students ?? 0), 'seconds' => (int) ($row->seconds ?? 0)];
        }

        $top = $this->placesBetween($from, $to)->where('item', '!=', '')
            ->groupBy('space', 'item')->selectRaw('space, item, '.$this->sums())
            ->orderByDesc('seconds')->limit(10)->get();

        return [
            ...$this->frame($days, $from, $to),
            'now' => $this->totals($from, $to),
            'before' => $this->totals($prevFrom, $prevTo),
            'totalStudents' => User::where('role', User::ROLE_STUDENT)->count(),
            'daily' => $daily,
            'spaces' => $this->spaces($from, $to),
            'top' => $this->named($top),
        ];
    }

    /** Une ligne par leçon publiée — celles que personne n'ouvre comprises : c'est aussi une réponse. */
    public function lessons(int $days): array
    {
        [$from, $to] = $this->window($days);
        $base = fn () => $this->placesBetween($from, $to)->whereIn('space', UsagePlaceDay::LESSON_SPACES)->where('item', '!=', '');

        $all = $base()->groupBy('item')->selectRaw('item, '.$this->sums())->get()->keyBy('item');
        $bySpace = $base()->groupBy('item', 'space')->selectRaw('item, space, SUM(active_seconds) as seconds')->get()->groupBy('item');
        $back = $this->returning($base(), ['item']);

        $lessons = Lesson::query()->with(['chapter.grade', 'unit'])
            ->where(fn ($q) => $q->whereIn('code', $all->keys())
                ->orWhere(fn ($p) => $p->where('publication_status', Lesson::PUB_PUBLISHED)
                    ->whereHas('chapter.grade', fn ($g) => $g->where('is_active', true))))
            ->get();

        // Parmi les élèves qui y ont passé du temps dans la période : combien l'ont terminée (à n'importe quelle date).
        $visitors = $base()->select('user_id', 'item')->distinct();
        $finished = DB::table('student_lesson_progress as p')->join('lessons as l', 'l.id', '=', 'p.lesson_id')
            ->joinSub($visitors, 'v', fn ($j) => $j->on('v.user_id', '=', 'p.user_id')->on('v.item', '=', 'l.code'))
            ->whereNotNull('p.completed_at')->groupBy('l.code')->selectRaw('l.code as code, COUNT(*) as c')->pluck('c', 'code');

        $rows = $lessons->map(function (Lesson $lesson) use ($all, $bySpace, $back, $finished) {
            $u = $all->get($lesson->code);
            $students = (int) ($u->students ?? 0);
            $seconds = (int) ($u->seconds ?? 0);
            $by = collect($bySpace->get($lesson->code, []))->pluck('seconds', 'space');

            return [
                'code' => $lesson->code,
                'title' => $lesson->title,
                'grade' => $lesson->chapter?->grade?->code,
                'unit' => $lesson->unit?->title,
                'students' => $students,
                'seconds' => $seconds,
                'secondsPerStudent' => $students > 0 ? intdiv($seconds, $students) : null,
                'returning' => (int) ($back[$lesson->code] ?? 0),
                'finished' => (int) ($finished[$lesson->code] ?? 0),
                'bySpace' => ['lesson' => (int) ($by['lesson'] ?? 0), 'practice' => (int) ($by['practice'] ?? 0), 'revision' => (int) ($by['revision'] ?? 0)],
            ];
        })->sortByDesc('seconds')->values();

        return [...$this->frame($days, $from, $to), 'lessons' => $rows->all()];
    }

    /**
     * UNE leçon, partie par partie. Les étapes sont rendues par leur code : leur nom et leur ordre sont dans le contenu
     * de la leçon, que seul le client possède (pages/admin/usage/lessonStages.js).
     */
    public function lesson(string $code, int $days): ?array
    {
        $lesson = Lesson::query()->with('chapter.grade')->where('code', $code)->first();
        if ($lesson === null) {
            return null;
        }
        [$from, $to] = $this->window($days);
        $base = fn () => $this->placesBetween($from, $to)->whereIn('space', UsagePlaceDay::LESSON_SPACES)->where('item', $code);

        // Une ligne par élève et par partie : la MÉDIANE dit le temps d'un élève ordinaire, qu'une seule longue séance ne déplace pas.
        $parts = $base()->groupBy('space', 'part', 'user_id')
            ->selectRaw('space, part, user_id, SUM(active_seconds) as seconds, SUM(visits) as visits')->get()
            ->groupBy(fn ($r) => "{$r->space}|{$r->part}")
            ->map(fn (Collection $rows) => [
                'space' => $rows[0]->space,
                'part' => $rows[0]->part,
                'students' => $rows->count(),
                'seconds' => (int) $rows->sum('seconds'),
                'visits' => (int) $rows->sum('visits'),
                'medianSeconds' => (int) round((float) $rows->median('seconds')),
            ])->values();

        $total = $base()->selectRaw($this->sums())->first();

        return [
            ...$this->frame($days, $from, $to),
            'lesson' => ['code' => $lesson->code, 'title' => $lesson->title, 'grade' => $lesson->chapter?->grade?->code],
            'students' => (int) $total->students,
            'seconds' => (int) $total->seconds,
            'parts' => $parts->all(),
        ];
    }

    /** Tout ce qui n'est pas une leçon : jeux, énigmes, labo, boussole, cahier… */
    public function activities(int $days): array
    {
        [$from, $to] = $this->window($days);
        $base = fn () => $this->placesBetween($from, $to)->whereIn('space', ['game', 'riddle', 'lab']);
        $items = $base()->where('item', '!=', '')->groupBy('space', 'item')->selectRaw('space, item, '.$this->sums())
            ->orderByDesc('seconds')->get();
        $back = $this->returning($base()->where('item', '!=', ''), ['space', 'item']);

        return [
            ...$this->frame($days, $from, $to),
            'spaces' => $this->spaces($from, $to),
            'items' => array_map(
                fn ($r) => $r + ['returning' => (int) ($back["{$r['space']}|{$r['item']}"] ?? 0)],
                $this->named($items),
            ),
        ];
    }

    /** Quand ils viennent, combien de temps, sur quel écran, et s'ils reviennent. */
    public function rhythm(int $days): array
    {
        [$from, $to] = $this->window($days);
        $tz = FamilyClock::timezone();
        $heat = array_fill(0, 7, array_fill(0, 24, 0)); // lundi = 0
        $lengths = array_fill(0, count(self::LENGTHS), 0);
        $devices = [];

        $this->sessionsBetween($from, $to)->orderBy('id')->select('id', 'started_at', 'active_seconds', 'device')
            ->chunk(2000, function ($rows) use (&$heat, &$lengths, &$devices, $tz) {
                foreach ($rows as $s) {
                    $at = CarbonImmutable::parse($s->started_at, 'UTC')->setTimezone($tz);
                    $heat[$at->dayOfWeekIso - 1][$at->hour]++;
                    foreach (self::LENGTHS as $i => [$low, $high]) {
                        if ($s->active_seconds >= $low * 60 && ($high === null || $s->active_seconds < $high * 60)) {
                            $lengths[$i]++;
                        }
                    }
                    $devices[$s->device ?? 'unknown'] = ($devices[$s->device ?? 'unknown'] ?? 0) + 1;
                }
            });

        return [
            ...$this->frame($days, $from, $to),
            'heat' => $heat,
            'lengths' => array_map(fn ($b, $n) => ['from' => $b[0], 'to' => $b[1], 'sessions' => $n], self::LENGTHS, $lengths),
            'devices' => $devices,
            'segments' => $this->segments(),
            'cohorts' => $this->cohorts(),
        ];
    }

    /** UN élève : combien de temps, et où (fiche de l'élève). Jamais ce qu'il a répondu. */
    public function student(User $student, int $days): array
    {
        [$from, $to] = $this->window($days);
        $mine = fn () => $this->placesBetween($from, $to)->where('user_id', $student->id);

        return [
            ...$this->frame($days, $from, $to),
            'now' => $this->totals($from, $to, $student->id),
            'spaces' => $this->spaces($from, $to, $student->id),
            'top' => $this->named($mine()->where('item', '!=', '')->groupBy('space', 'item')
                ->selectRaw('space, item, '.$this->sums())->orderByDesc('seconds')->limit(8)->get()),
        ];
    }

    // ───────────────────────── les briques ─────────────────────────

    /** [premier jour, dernier jour] de la fenêtre, en jours de l'école ; `$back` fenêtres plus tôt. */
    private function window(int $days, int $back = 0): array
    {
        $to = CarbonImmutable::parse(FamilyClock::today())->subDays($days * $back);

        return [$to->subDays($days - 1)->toDateString(), $to->toDateString()];
    }

    private function frame(int $days, string $from, string $to): array
    {
        $since = DB::table('usage_place_days')->min('day');

        return ['days' => $days, 'from' => $from, 'to' => $to, 'trackedSince' => $since === null ? null : substr((string) $since, 0, 10)];
    }

    private function placesBetween(string $from, string $to): Builder
    {
        return DB::table('usage_place_days')->whereBetween('day', [$from, $to])->where('active_seconds', '>', 0);
    }

    private function sessionsBetween(string $from, string $to): Builder
    {
        $tz = FamilyClock::timezone();

        return DB::table('usage_sessions')
            ->where('started_at', '>=', CarbonImmutable::parse($from, $tz)->startOfDay()->utc()->toDateTimeString())
            ->where('started_at', '<', CarbonImmutable::parse($to, $tz)->addDay()->startOfDay()->utc()->toDateTimeString());
    }

    private function sums(): string
    {
        return 'COUNT(DISTINCT user_id) as students, SUM(active_seconds) as seconds, SUM(visits) as visits';
    }

    /** Combien d'élèves sont revenus à ce contenu un AUTRE jour. @return array<string, int> clé : colonnes jointes par | */
    private function returning(Builder $places, array $columns): array
    {
        $perStudent = $places->groupBy('user_id', ...$columns)->select('user_id', ...$columns)->havingRaw('COUNT(DISTINCT day) >= 2');

        return DB::query()->fromSub($perStudent, 'r')->groupBy(...$columns)->select($columns)->selectRaw('COUNT(*) as c')->get()
            ->mapWithKeys(fn ($r) => [implode('|', array_map(fn ($c) => $r->{$c}, $columns)) => (int) $r->c])->all();
    }

    private function totals(string $from, string $to, ?int $userId = null): array
    {
        $time = DB::table('study_time_days')->whereBetween('day', [$from, $to])->where('active_seconds', '>', 0)
            ->when($userId, fn ($q) => $q->where('user_id', $userId));
        $sum = (clone $time)->selectRaw('COUNT(DISTINCT user_id) as students, COALESCE(SUM(active_seconds), 0) as seconds')->first();
        $studentDays = DB::query()->fromSub((clone $time)->select('user_id', 'day')->distinct(), 'd')->count();
        $sessions = $this->sessionsBetween($from, $to)->when($userId, fn ($q) => $q->where('user_id', $userId))
            ->selectRaw('COUNT(*) as c, AVG(active_seconds) as a')->first();

        return [
            'students' => (int) $sum->students,
            'seconds' => (int) $sum->seconds,
            'studentDays' => $studentDays,
            'secondsPerStudentDay' => $studentDays > 0 ? intdiv((int) $sum->seconds, $studentDays) : null,
            'sessions' => (int) $sessions->c,
            'secondsPerSession' => $sessions->a === null ? null : (int) round((float) $sessions->a),
        ];
    }

    private function spaces(string $from, string $to, ?int $userId = null): array
    {
        return $this->placesBetween($from, $to)->when($userId, fn ($q) => $q->where('user_id', $userId))
            ->groupBy('space')->selectRaw('space, '.$this->sums())->orderByDesc('seconds')->get()
            ->map(fn ($r) => ['space' => $r->space, 'students' => (int) $r->students, 'seconds' => (int) $r->seconds, 'visits' => (int) $r->visits])->all();
    }

    /** Les noms que le serveur connaît (leçons, énigmes) ; jeux et instruments sont nommés par le catalogue du client. */
    private function named(Collection $rows): array
    {
        $codes = $rows->whereIn('space', UsagePlaceDay::LESSON_SPACES)->pluck('item')->unique();
        $titles = $codes->isEmpty() ? collect() : Lesson::whereIn('code', $codes)->pluck('title', 'code');

        return $rows->map(fn ($r) => [
            'space' => $r->space,
            'item' => $r->item,
            'title' => in_array($r->space, UsagePlaceDay::LESSON_SPACES, true)
                ? $titles->get($r->item)
                : ($r->space === 'riddle' ? $this->riddleTitle($r->item) : null),
            'students' => (int) $r->students,
            'seconds' => (int) $r->seconds,
            'visits' => (int) $r->visits,
        ])->values()->all();
    }

    private function riddleTitle(string $item): ?string
    {
        try {
            return str_starts_with($item, 'methode-')
                ? ($this->riddles->lesson(substr($item, 8))['title'] ?? null)
                : ($this->riddles->find($item)['title'] ?? null);
        } catch (Throwable) {
            return null; // le contenu des énigmes n'est pas livré ici : l'écran montre le code
        }
    }

    /** Les élèves rangés par leur habitude des 14 derniers jours. */
    private function segments(): array
    {
        $since = CarbonImmutable::parse(FamilyClock::today())->subDays(self::SEGMENT_DAYS - 1)->toDateString();
        $students = User::where('role', User::ROLE_STUDENT)->count();
        $ever = DB::table('study_time_days')->where('active_seconds', '>', 0)->distinct()->count('user_id');
        $recent = DB::query()->fromSub(
            DB::table('study_time_days')->where('day', '>=', $since)->where('active_seconds', '>', 0)
                ->groupBy('user_id')->selectRaw('user_id, COUNT(DISTINCT day) as d'), 'r');
        $regular = (clone $recent)->where('d', '>=', self::REGULAR_DAYS)->count();
        $active = (clone $recent)->count();

        return [
            'days' => self::SEGMENT_DAYS,
            'regularDays' => self::REGULAR_DAYS,
            'regular' => $regular,
            'occasional' => $active - $regular,
            'asleep' => max(0, $ever - $active),
            'never' => max(0, $students - $ever),
        ];
    }

    /**
     * Par semaine d'inscription : quelle part travaille encore pendant sa 1re, 2e, 3e, 4e semaine. Chaque élève est
     * compté depuis SON jour d'inscription ; une case n'est remplie que lorsque toute la cohorte a fini cette semaine-là.
     */
    private function cohorts(): array
    {
        $tz = FamilyClock::timezone();
        $today = CarbonImmutable::parse(FamilyClock::today());
        $first = CarbonImmutable::parse(FamilyClock::weekStart(self::COHORT_WEEKS - 1)->toDateString());
        $students = User::where('role', User::ROLE_STUDENT)
            ->where('created_at', '>=', CarbonImmutable::parse($first->toDateString(), $tz)->utc())->get(['id', 'created_at']);
        $days = DB::table('study_time_days')->whereIn('user_id', $students->pluck('id'))->where('active_seconds', '>', 0)
            ->distinct()->get(['user_id', 'day'])->groupBy('user_id');

        $out = [];
        for ($w = 0; $w < self::COHORT_WEEKS; $w++) {
            $start = $first->addWeeks($w);
            $end = $start->addDays(6);
            $members = $students->map(fn ($s) => ['id' => $s->id, 'day' => CarbonImmutable::parse($s->created_at->setTimezone($tz)->toDateString())])
                ->filter(fn ($s) => $s['day']->betweenIncluded($start, $end));
            $steps = [];
            for ($k = 0; $k < self::COHORT_STEPS; $k++) {
                if ($members->isEmpty() || $end->addDays(7 * ($k + 1))->greaterThan($today)) {
                    $steps[] = null;

                    continue;
                }
                $steps[] = $members->filter(function ($s) use ($days, $k) {
                    $a = $s['day']->addDays(7 * $k)->toDateString();
                    $b = $s['day']->addDays(7 * $k + 6)->toDateString();

                    return collect($days->get($s['id'], []))->contains(fn ($r) => substr((string) $r->day, 0, 10) >= $a && substr((string) $r->day, 0, 10) <= $b);
                })->count();
            }
            $out[] = ['week' => $start->toDateString(), 'size' => $members->count(), 'active' => $steps];
        }

        return $out;
    }
}
