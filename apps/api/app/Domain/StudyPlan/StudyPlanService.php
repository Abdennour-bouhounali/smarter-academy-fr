<?php

namespace App\Domain\StudyPlan;

use App\Domain\Compass\CompassError;
use App\Domain\Compass\CompassService;
use App\Domain\Family\BrevetReadinessService;
use App\Domain\Family\FamilyClock;
use App\Models\CompassSession;
use App\Models\Lesson;
use App\Models\StudentLessonProgress;
use App\Models\StudyPlan;
use App\Models\StudySession;
use App\Models\Unit;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Support\Collection;

/**
 * LE PLAN (YEAR_COMPASS.md §10 ; maquette docs/reports/mockups/boussole-jeu.html, « Ton plan » et « Sa page
 * Aujourd'hui ») : la boussole finit en trois séances par semaine, et chaque jour l'élève sait quoi faire.
 *
 * Il ne juge rien : il lit la préparation au brevet (BrevetReadinessService) et range les chapitres — un test annoncé
 * d'abord, puis « à travailler », « pas mesuré », « presque », enfin le prochain chapitre de la classe. Les jours et la
 * semaine sont ceux de l'école (FamilyClock : Europe/Paris, semaine du lundi). Aucune ligne `study_plans` tant qu'il
 * n'a rien changé ni commencé : défaut lundi, mercredi, samedi, 15 min.
 */
class StudyPlanService
{
    public const PER_WEEK = 3;

    public function __construct(private BrevetReadinessService $readiness, private CompassService $compass) {}

    /** @return array<string, mixed> le plan complet, vu par l'élève */
    public function forStudent(User $user): array
    {
        $c = $this->context($user);

        return [
            'enabled' => $this->compass->enabledFor($user),
            'ready' => $c['ready'],
            'today' => $c['today'],
            'minutes' => $c['minutes'],
            'weekdays' => $c['weekdays'],
            'test' => $c['test'],
            'week' => $c['week'],
            'days' => $c['days'],
            'now' => $c['now'],
            'next' => $c['next'],
            'periods' => $c['periods'],
            'exam' => $c['exam'],
        ];
    }

    /** @return array<string, mixed> ce que le parent en lit : ses jours, sa semaine, où il en est aujourd'hui */
    public function forParent(User $user): array
    {
        $c = $this->context($user);

        return [
            'minutes' => $c['minutes'],
            'weekdays' => $c['weekdays'],
            'test' => $c['test'],
            'week' => $c['week'],
            'now' => ['state' => $c['now']['state'], 'unit' => $c['now']['unit'], 'nextOn' => $c['now']['nextOn']],
        ];
    }

    /** @param array{minutes?: int, weekdays?: int[], test?: array{unit: string, on: string}|null} $data */
    public function update(User $user, array $data): array
    {
        $plan = $this->planRow($user);
        if (array_key_exists('minutes', $data)) {
            $plan->minutes = (int) $data['minutes'];
        }
        if (array_key_exists('weekdays', $data)) {
            $days = array_values(array_unique(array_map('intval', $data['weekdays'])));
            sort($days);
            $plan->weekdays = $days;
        }
        if (array_key_exists('test', $data)) {
            if ($data['test'] === null) {
                $plan->test_unit_code = null;
                $plan->test_on = null;
            } else {
                if (! in_array($data['test']['unit'], $this->compass->unitCodesOf($user), true)) {
                    throw new CompassError('plan_unknown_unit');
                }
                if ($data['test']['on'] < FamilyClock::today()) {
                    throw new CompassError('plan_test_past');
                }
                $plan->test_unit_code = $data['test']['unit'];
                $plan->test_on = $data['test']['on'];
            }
        }
        $plan->save();

        return $this->forStudent($user);
    }

    /** Commence (ou reprend) la séance d'aujourd'hui — un jour de repos aussi : une séance en plus compte. */
    public function start(User $user, ?int $minutes): array
    {
        $plan = $this->planRow($user);
        if (! $plan->exists) {
            $plan->save();
        }
        $c = $this->context($user);
        $row = StudySession::firstOrNew(['user_id' => $user->id, 'day' => $c['today']]);
        if ($row->started_at === null) {
            $row->started_at = now();
            $row->minutes = $minutes ?? $c['minutes'];
        } elseif ($minutes !== null && $row->done_at === null) {
            $row->minutes = $minutes;
        }
        $row->unit_code ??= $c['now']['unit']['code'] ?? null;
        $row->save();

        return $this->forStudent($user);
    }

    /** Marque la séance du jour faite — seulement quand il ne reste aucun « point » à passer (sinon le point la clôt). */
    public function done(User $user): array
    {
        $today = FamilyClock::today();
        $row = StudySession::where('user_id', $user->id)->where('day', $today)->first();
        if ($row === null || $row->started_at === null) {
            $this->start($user, null);
            $row = StudySession::where('user_id', $user->id)->where('day', $today)->first();
        }
        if ($row->done_at === null) {
            $steps = $row->unit_code ? $this->steps($user, $row->unit_code, (int) $row->minutes) : [];
            if (collect($steps)->contains('kind', 'point')) {
                throw new CompassError('plan_point_required', 409);
            }
            $row->forceFill(['done_at' => now()])->save();
        }

        return $this->forStudent($user);
    }

    /** La séance manquée part à un jour plus tard de la semaine en cours (une ligne `deferred_from`). */
    public function defer(User $user, string $to): array
    {
        $c = $this->context($user);
        if ($c['now']['state'] !== 'missed') {
            throw new CompassError('plan_nothing_missed', 409);
        }
        if ($to < $c['today'] || $to > $c['week']['to'] || $c['isPlanned']($to)
            || StudySession::where('user_id', $user->id)->where('day', $to)->exists()) {
            throw new CompassError('plan_bad_day');
        }
        $plan = $this->planRow($user);
        if (! $plan->exists) {
            $plan->save();
        }
        StudySession::create([
            'user_id' => $user->id, 'day' => $to, 'minutes' => $c['minutes'], 'deferred_from' => $c['now']['missedOn'],
        ]);

        return $this->forStudent($user);
    }

    /** Un « point » terminé (CompassService::finish) : la séance du jour est faite. */
    public function pointFinished(User $user, ?string $unitCode): void
    {
        $today = FamilyClock::today();
        $row = StudySession::firstOrNew(['user_id' => $user->id, 'day' => $today]);
        if ($row->done_at !== null) {
            return;
        }
        $row->started_at ??= now();
        $row->minutes ??= $this->planRow($user)->minutes;
        $row->unit_code ??= $unitCode;
        $row->done_at = now();
        $row->save();
    }

    /**
     * Combien de séances faites dans la semaine du lundi `$weekStart` — `null` quand il n'a ni plan ni séance
     * (le rapport du dimanche ne change pas pour lui).
     *
     * @return array{done: int, total: int}|null
     */
    public function weekCount(User $user, CarbonImmutable $weekStart): ?array
    {
        if (! StudyPlan::where('user_id', $user->id)->exists() && ! StudySession::where('user_id', $user->id)->exists()) {
            return null;
        }
        $done = StudySession::where('user_id', $user->id)->whereNotNull('done_at')
            ->whereBetween('day', [$weekStart->toDateString(), $weekStart->addDays(6)->toDateString()])->count();

        return ['done' => min($done, self::PER_WEEK), 'total' => self::PER_WEEK];
    }

    // ── Le calcul ───────────────────────────────────────────────────────────

    private function planRow(User $user): StudyPlan
    {
        return StudyPlan::firstOrNew(['user_id' => $user->id], [
            'weekdays' => StudyPlan::DEFAULT_WEEKDAYS, 'minutes' => StudyPlan::DEFAULT_MINUTES,
        ]);
    }

    /** @return array<string, mixed> */
    private function context(User $user): array
    {
        $now = FamilyClock::now();
        $today = $now->toDateString();
        $weekStart = FamilyClock::weekStart(0, $now);
        $weekEnd = $weekStart->addDays(6)->toDateString();
        $plan = $this->planRow($user);
        $weekdays = array_values(array_map('intval', (array) $plan->weekdays));
        $minutes = (int) $plan->minutes;

        $readiness = $this->readiness->forStudent($user);
        $units = collect($readiness['units'])->keyBy('code');
        $testOn = $plan->test_on ? substr((string) $plan->test_on, 0, 10) : null;
        $testActive = $plan->test_unit_code && $testOn !== null && $testOn >= $today && $units->has($plan->test_unit_code);

        $firstCheck = CompassSession::where('user_id', $user->id)->where('status', CompassSession::FINISHED)
            ->where('kind', CompassSession::KIND_CHECK)->orderBy('finished_at')->value('finished_at');
        $anchor = $firstCheck ? CarbonImmutable::parse($firstCheck, 'UTC')->setTimezone(FamilyClock::timezone())->toDateString() : null;
        $ready = $anchor !== null;

        $rows = StudySession::where('user_id', $user->id)
            ->whereBetween('day', [$weekStart->toDateString(), $now->addDays(21)->toDateString()])->get()
            ->keyBy(fn ($r) => substr((string) $r->day, 0, 10));
        $movedAway = $rows->filter(fn ($r) => $r->deferred_from)->mapWithKeys(fn ($r) => [substr((string) $r->deferred_from, 0, 10) => true]);
        $isPlanned = function (string $date) use ($weekdays, $rows, $movedAway): bool {
            $row = $rows->get($date);
            if ($row && ($row->deferred_from || $row->started_at)) {
                return true;
            }

            return in_array(CarbonImmutable::parse($date)->dayOfWeekIso, $weekdays, true) && ! $movedAway->has($date);
        };
        $isDone = fn (string $date) => (bool) $rows->get($date)?->done_at;

        $week = [];
        for ($i = 0; $i < 7; $i++) {
            $week[] = $weekStart->addDays($i)->toDateString();
        }
        $doneCount = collect($week)->filter($isDone)->count();

        // L'état d'aujourd'hui.
        $missedOn = null;
        foreach (array_reverse($week) as $date) {
            if ($date < $today && $anchor !== null && $date >= $anchor && $isPlanned($date) && ! $isDone($date)) {
                $missedOn = $date;
                break;
            }
        }
        $todayRow = $rows->get($today);
        $state = match (true) {
            ! $ready => 'none',
            $isDone($today) => 'done',
            $isPlanned($today) => 'session',
            $missedOn !== null && $doneCount < self::PER_WEEK => 'missed',
            default => 'rest',
        };
        if ($state !== 'missed') {
            $missedOn = null;
        }

        // Les chapitres dans l'ordre où le plan les prend, puis la rotation des départs.
        $queue = $this->queue($readiness['units']);
        $k = 0;
        $pick = function (string $date, bool $consume) use (&$k, $queue, $testActive, $testOn, $plan): ?array {
            if ($testActive && $date <= $testOn) {
                return ['code' => $plan->test_unit_code, 'why' => 'test'];
            }
            if ($queue === []) {
                return null;
            }
            $entry = $queue[$k % count($queue)];
            if ($consume) {
                $k++;
            }

            return $entry;
        };
        $whyOf = function (string $code) use ($queue, $testActive, $plan): string {
            if ($testActive && $code === $plan->test_unit_code) {
                return 'test';
            }

            return collect($queue)->firstWhere('code', $code)['why'] ?? 'class';
        };

        $nowEntry = null;
        if ($state !== 'none') {
            if ($todayRow?->unit_code) {
                $nowEntry = ['code' => $todayRow->unit_code, 'why' => $whyOf($todayRow->unit_code)];
                if (($queue[0]['code'] ?? null) === $todayRow->unit_code && ! ($testActive && $today <= $testOn)) {
                    $k = 1;
                }
            } else {
                $nowEntry = $pick($today, in_array($state, ['session', 'missed'], true));
            }
        }

        $next = [];
        if ($ready) {
            for ($i = 1; $i <= 28 && count($next) < 3; $i++) {
                $date = $now->addDays($i)->toDateString();
                if ($isPlanned($date)) {
                    $entry = $pick($date, true);
                    $next[] = ['date' => $date, 'unit' => $this->unitRef($entry['code'] ?? null, $units), 'why' => $entry['why'] ?? 'class'];
                }
            }
        }
        $nextByDate = collect($next)->keyBy('date');

        $sessions = [];
        foreach ($week as $date) {
            if (! $isPlanned($date) || ($date < $today && ($anchor === null || $date < $anchor) && ! $isDone($date))) {
                continue;
            }
            $row = $rows->get($date);
            $sessionState = match (true) {
                $isDone($date) => 'done',
                $date === $today => 'today',
                $date < $today => 'missed',
                default => 'planned',
            };
            $code = $row?->unit_code
                ?? ($date <= $today ? ($nowEntry['code'] ?? null) : ($nextByDate->get($date)['unit']['code'] ?? $pick($date, false)['code'] ?? null));
            $sessions[] = ['date' => $date, 'state' => $sessionState, 'unit' => $this->unitRef($code, $units)];
        }

        $days = [];
        for ($i = 0; $i < 7; $i++) {
            $date = $now->addDays($i)->toDateString();
            $days[] = [
                'date' => $date, 'weekday' => CarbonImmutable::parse($date)->dayOfWeekIso, 'today' => $i === 0,
                'planned' => $isPlanned($date), 'done' => $isDone($date), 'test' => $testActive && $date === $testOn,
            ];
        }

        $nowCode = $nowEntry['code'] ?? null;
        $stepMinutes = $todayRow?->started_at ? (int) $todayRow->minutes : $minutes;

        return [
            'ready' => $ready,
            'today' => $today,
            'minutes' => $minutes,
            'weekdays' => $weekdays,
            'isPlanned' => $isPlanned,
            'test' => $testActive ? ['unit' => $this->unitRef($plan->test_unit_code, $units), 'on' => $testOn] : null,
            'week' => [
                'from' => $weekStart->toDateString(), 'to' => $weekEnd,
                'done' => min($doneCount, self::PER_WEEK), 'total' => self::PER_WEEK, 'sessions' => $sessions,
            ],
            'days' => $days,
            'now' => [
                'state' => $state,
                'number' => match ($state) {
                    'session', 'missed' => $doneCount + 1,
                    'done' => $doneCount,
                    default => null,
                },
                'unit' => $nowCode === null ? null : $this->unitRef($nowCode, $units) + ['state' => $units->get($nowCode)['state'] ?? null],
                'why' => $nowEntry['why'] ?? null,
                'steps' => ($nowCode !== null && in_array($state, ['session', 'missed', 'rest'], true)) ? $this->steps($user, $nowCode, $stepMinutes) : [],
                'missedOn' => $missedOn,
                'nextOn' => $next[0]['date'] ?? null,
            ],
            'next' => $next,
            'periods' => $this->periods($readiness, $today),
            'exam' => $readiness['exam'] ? ['date' => $readiness['exam']['date'], 'weeks' => intdiv((int) $readiness['exam']['daysLeft'], 7)] : null,
        ];
    }

    /**
     * Les chapitres que le plan prend, dans l'ordre : « à travailler » (gap), « pas mesuré » (not_measured),
     * « presque » (almost), puis le prochain chapitre de la classe (class). Seulement ceux qui ont une leçon.
     *
     * @param  array<int, array<string, mixed>>  $rows  BrevetReadinessService::forStudent()['units'], ordre de la classe
     * @return array<int, array{code: string, why: string}>
     */
    private function queue(array $rows): array
    {
        $built = array_values(array_filter($rows, fn ($r) => $r['state'] !== BrevetReadinessService::COMING));
        $queue = [];
        foreach ([BrevetReadinessService::TO_WORK => 'gap', BrevetReadinessService::NOT_MEASURED => 'not_measured', BrevetReadinessService::ALMOST => 'almost'] as $state => $why) {
            foreach ($built as $r) {
                if ($r['state'] === $state) {
                    $queue[] = ['code' => $r['code'], 'why' => $why];
                }
            }
        }
        $class = collect($built)->firstWhere('state', BrevetReadinessService::NOT_SEEN);
        if ($class !== null) {
            $queue[] = ['code' => $class['code'], 'why' => 'class'];
        }
        if ($queue === []) {
            // Tout est prêt : on revoit les chapitres dans l'ordre de la classe.
            $queue = array_map(fn ($r) => ['code' => $r['code'], 'why' => 'class'], $built);
        }

        return $queue;
    }

    /**
     * Les étapes d'une séance selon sa durée (maquette « Sa page Aujourd'hui ») : 15 min = leçon 6, entraînement 7
     * (8 questions), point 2 (2 questions) ; 5 min = point 5 (4 questions) ; 30 min = leçon 12, entraînement 11 (12),
     * point 2 (2), jeu 5. Pas de leçon dans le chapitre : pas d'étape leçon. Plus de question fraîche : pas de point
     * (à 5 min, l'entraînement le remplace).
     *
     * @return array<int, array{kind: string, minutes: int, count: int|null, lesson: array<string, string>|null}>
     */
    public function steps(User $user, string $unitCode, int $minutes): array
    {
        $unit = Unit::where('code', $unitCode)->first();
        $lessons = $unit ? Lesson::where('unit_id', $unit->id)->orderBy('order')->get(['id', 'code', 'title', 'status', 'publication_status']) : collect();
        $lesson = $this->lessonToDo($user, $lessons);
        $point = $lessons->isNotEmpty() && $this->compass->hasFreshQuestion($user, $lessons->pluck('code')->all());
        $ref = $lesson ? ['code' => $lesson->code, 'title' => $lesson->title] : null;
        $step = fn (string $kind, int $min, ?int $count = null, ?array $l = null) => ['kind' => $kind, 'minutes' => $min, 'count' => $count, 'lesson' => $l];

        $steps = match ($minutes) {
            5 => [$point ? $step('point', 5, 4) : $step('practice', 5, 4, $ref)],
            30 => [$ref ? $step('lesson', 12, null, $ref) : null, $step('practice', 11, 12, $ref), $point ? $step('point', 2, 2) : null, $step('game', 5)],
            default => [$ref ? $step('lesson', 6, null, $ref) : null, $step('practice', 7, 8, $ref), $point ? $step('point', 2, 2) : null],
        };

        return array_values(array_filter($steps));
    }

    /** La première leçon disponible du chapitre qu'il n'a pas terminée ; sinon la première disponible. */
    private function lessonToDo(User $user, Collection $lessons): ?Lesson
    {
        $open = $lessons->filter(fn ($l) => $l->status === 'available' && $l->publication_status === Lesson::PUB_PUBLISHED)->values();
        if ($open->isEmpty()) {
            return null;
        }
        $completed = StudentLessonProgress::where('user_id', $user->id)->whereIn('lesson_id', $open->pluck('id'))
            ->where('status', StudentLessonProgress::STATUS_COMPLETED)->pluck('lesson_id')->all();

        return $open->first(fn ($l) => ! in_array($l->id, $completed, true)) ?? $open->first();
    }

    /**
     * Les trois temps de l'année : rattraper (2 semaines par chapitre « à travailler » ou « pas mesuré », au moins 2),
     * suivre la classe, réviser (les 6 dernières semaines avant l'examen). Sans date d'examen : aucun.
     *
     * @return array<int, array{key: string, from: string, to: string, count: int}>
     */
    private function periods(array $readiness, string $today): array
    {
        if (! $readiness['exam']) {
            return [];
        }
        $t = CarbonImmutable::parse($today);
        $exam = CarbonImmutable::parse($readiness['exam']['date']);
        if ($t->gte($exam)) {
            return [];
        }
        $states = collect($readiness['units'])->countBy('state');
        $catchUp = (int) ($states[BrevetReadinessService::TO_WORK] ?? 0) + (int) ($states[BrevetReadinessService::NOT_MEASURED] ?? 0);
        $built = collect($readiness['units'])->where('state', '!=', BrevetReadinessService::COMING)->count();
        $reviseFrom = $exam->subWeeks(6);
        $out = [];
        if ($t->lt($reviseFrom)) {
            $followFrom = $t;
            if ($catchUp > 0) {
                $end = $t->addWeeks(max(2, 2 * $catchUp))->subDay();
                $end = $end->gte($reviseFrom) ? $reviseFrom->subDay() : $end;
                $out[] = ['key' => 'catch_up', 'from' => $t->toDateString(), 'to' => $end->toDateString(), 'count' => $catchUp];
                $followFrom = $end->addDay();
            }
            if ($followFrom->lt($reviseFrom)) {
                $out[] = ['key' => 'follow', 'from' => $followFrom->toDateString(), 'to' => $reviseFrom->subDay()->toDateString(),
                    'count' => (int) ($states[BrevetReadinessService::NOT_SEEN] ?? 0)];
            }
            $reviseFrom = $reviseFrom->toDateString();
        } else {
            $reviseFrom = $t->toDateString();
        }
        $out[] = ['key' => 'revise', 'from' => $reviseFrom, 'to' => $exam->subDay()->toDateString(), 'count' => $built];

        return $out;
    }

    /** @return array{code: string, title: string|null}|null */
    private function unitRef(?string $code, Collection $units): ?array
    {
        return $code === null ? null : ['code' => $code, 'title' => $units->get($code)['title'] ?? null];
    }
}
