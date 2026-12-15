<?php

namespace App\Domain\Family;

use App\Domain\Progress\Engine\MasteryState;
use App\Domain\Progress\Outcome;
use App\Domain\StudyPlan\StudyPlanService;
use App\Domain\ThinkingLab\ThinkingWeek;
use App\Models\CompassSession;
use App\Models\LearningPoint;
use App\Models\LearningPointStateTransition;
use App\Models\QuestionAttempt;
use App\Models\StudentLessonProgress;
use App\Models\StudyPlan;
use App\Models\StudySession;
use App\Models\StudyTimeDay;
use App\Models\Unit;
use App\Models\User;
use Carbon\CarbonImmutable;

/**
 * Le RAPPORT DE LA SEMAINE d'un élève (PARENT_SPACE.md §4) — une seule forme,
 * servie au parent (/parent/children/{id}/report), à l'élève lui-même
 * (« ما يراه وليّك », /student/parents/report) et au courriel du dimanche.
 * Ce que l'élève voit est exactement ce que son وليّ voit.
 *
 * Il dit ce qui a été FAIT, pas ce qui a été ouvert : temps actif mesuré,
 * réponses justes sur réponses données, leçons travaillées et terminées,
 * الكفاءات passées à « متقنة » dans la semaine. Jamais une adresse, jamais
 * une note du cahier, jamais une photo de copie.
 */
class ParentReportService
{
    private const LESSONS_LIMIT = 12;

    private const MASTERED_LIMIT = 20;

    public function __construct(private StudyPlanService $plans, private ThinkingWeek $thinking) {}

    /** @return array<string, mixed> */
    public function week(User $student, int $weeksBack = 0): array
    {
        $weeksBack = max(0, min((int) config('family.report_weeks_back', 8), $weeksBack));
        $start = FamilyClock::weekStart($weeksBack);
        $end = $start->addDays(7);
        [$fromUtc, $toUtc] = [$start->utc(), $end->utc()];

        $report = [
            'weekStart' => $start->toDateString(),
            'weekEnd' => $end->subDay()->toDateString(),
            'weeksBack' => $weeksBack,
            'time' => $this->time($student, $start),
            'practice' => $this->practice($student, $fromUtc, $toUtc),
            'lessons' => $this->lessons($student, $fromUtc, $toUtc),
            'mastered' => $this->mastered($student, $fromUtc, $toUtc),
            'lastSeenAt' => $this->lastSeen($student),
        ];
        // Les séances du plan (« n séances sur 3 ») — seulement s'il a un plan ou une séance : sinon rien ne change.
        if ($this->plans->weekCount($student, $start) !== null) {
            $week = $this->planWeek($student, $start);
            if ($week !== null) {
                // `sessions` garde sa forme d'origine ({done, total}) ; le détail des séances est à côté, dans `planWeek`.
                $report['sessions'] = ['done' => $week['done'], 'total' => $week['total']];
                $report['planWeek'] = ['startedOn' => $week['startedOn'], 'items' => $week['items']];
            }
        }
        // Le labo des énigmes : des comptes et UNE ligne, jamais une réponse (ThinkingWeek) — absent quand il n'y a rien fait.
        $thinking = $this->thinking->forReport($student, $fromUtc, $toUtc);
        if ($thinking !== null) {
            $report['thinking'] = $thinking;
        }
        // LA phrase de la semaine — la même dans le courriel du dimanche et en tête d'« Aujourd'hui ».
        $first = trim((string) ($student->first_name ?? '')) ?: trim((string) ($student->last_name ?? ''));
        $report['headline'] = WeekHeadline::forReport($first, $report);

        return $report;
    }

    /**
     * La révision d'un contrôle dans la semaine (« Contrôle demain ») : `['unitTitle' => …, 'date' => …]` de la plus
     * récente séance FAITE pour un contrôle, sinon `null`. LE SEUL endroit qui lit la forme : une séance
     * `planWeek.items[]` dont `reason === 'test'`, et son `unit.title`. Le courriel et « Aujourd'hui » (web,
     * features/family/weekFacts.js) disent alors « Lucas a révisé son contrôle de <chapitre>. »
     *
     * @param  array<string, mixed>  $report  week()
     * @return array{unitTitle: string, date: string}|null
     */
    public static function testRevision(array $report): ?array
    {
        $items = $report['planWeek']['items'] ?? [];
        foreach (array_reverse(is_array($items) ? $items : []) as $item) {
            if (($item['reason'] ?? null) === 'test' && ($item['state'] ?? null) === 'done' && ! empty($item['unit']['title'])) {
                return ['unitTitle' => (string) $item['unit']['title'], 'date' => (string) ($item['date'] ?? '')];
            }
        }

        return null;
    }

    /**
     * Les séances de la semaine du lundi `$start`, comptées À PARTIR DU DÉBUT DU PLAN (le premier point de départ
     * terminé) : un plan commencé jeudi ne compte pas les séances de lundi et mercredi. Sans point de départ
     * terminé mais avec des séances faites, toute la semaine compte. `null` quand le plan n'a pas encore commencé
     * et qu'aucune séance n'est faite (le rapport reste celui d'un élève sans plan).
     *
     * `total` : les séances prévues depuis le début du plan (au plus 3 ; une séance faite un jour de repos compte),
     * `startedOn` : le jour où le plan a commencé, s'il tombe dans cette semaine après le lundi,
     * `items` : chaque séance prévue, son état (`done`, `missed`, `today`, `planned`), son chapitre et sa raison
     * (`reason`, `test` pour une séance qui prépare un contrôle).
     *
     * @return array{done: int, total: int, startedOn: string|null, items: array<int, array<string, mixed>>}|null
     */
    private function planWeek(User $student, CarbonImmutable $start): ?array
    {
        $from = $start->toDateString();
        $to = $start->addDays(6)->toDateString();
        $today = FamilyClock::today();
        $plan = StudyPlan::where('user_id', $student->id)->first();
        $weekdays = array_map('intval', (array) ($plan?->weekdays ?? StudyPlan::DEFAULT_WEEKDAYS));

        $firstCheck = CompassSession::where('user_id', $student->id)->where('status', CompassSession::FINISHED)
            ->where('kind', CompassSession::KIND_CHECK)->orderBy('finished_at')->value('finished_at');
        $anchor = $firstCheck ? CarbonImmutable::parse($firstCheck, 'UTC')->setTimezone(FamilyClock::timezone())->toDateString() : null;

        $rows = StudySession::where('user_id', $student->id)->whereBetween('day', [$from, $to])->get()
            ->keyBy(fn ($r) => substr((string) $r->day, 0, 10));
        $movedAway = $rows->filter(fn ($r) => $r->deferred_from)->mapWithKeys(fn ($r) => [substr((string) $r->deferred_from, 0, 10) => true]);

        $items = [];
        for ($i = 0; $i < 7; $i++) {
            $date = $start->addDays($i)->toDateString();
            $row = $rows->get($date);
            $done = (bool) $row?->done_at;
            $planned = ($row && ($row->deferred_from || $row->started_at))
                || (in_array($start->addDays($i)->dayOfWeekIso, $weekdays, true) && ! $movedAway->has($date));
            if (! $done && (! $planned || ($anchor !== null && $date < $anchor))) {
                continue;
            }
            $items[] = [
                'date' => $date,
                'state' => match (true) {
                    $done => 'done',
                    $date === $today => 'today',
                    $date < $today => 'missed',
                    default => 'planned',
                },
                'reason' => self::reasonOf($row, $plan, $date),
                'unit' => $row?->unit_code ? ['code' => $row->unit_code, 'title' => $this->unitTitle($row->unit_code)] : null,
            ];
        }

        $done = count(array_filter($items, fn ($s) => $s['state'] === 'done'));
        if ($anchor === null && $done === 0) {
            return null;
        }

        return [
            'done' => min($done, StudyPlanService::PER_WEEK),
            'total' => min(count($items), StudyPlanService::PER_WEEK),
            'startedOn' => ($anchor !== null && $anchor > $from && $anchor <= $to) ? $anchor : null,
            'items' => $items,
        ];
    }

    /**
     * Pourquoi cette séance : la raison que la séance porte (`reason`, posée par le plan), sinon `test` quand elle
     * travaillait le chapitre du contrôle annoncé, au plus tard le jour du contrôle.
     */
    private static function reasonOf(?StudySession $row, ?StudyPlan $plan, string $date): ?string
    {
        $own = $row?->getAttribute('reason');
        if (is_string($own) && $own !== '') {
            return $own;
        }
        $testOn = $plan?->test_on ? substr((string) $plan->test_on, 0, 10) : null;
        if ($row?->unit_code && $plan?->test_unit_code === $row->unit_code && $testOn !== null && $date <= $testOn) {
            return 'test';
        }

        return null;
    }

    /** @var array<string, string|null> */
    private array $unitTitles = [];

    private function unitTitle(string $code): ?string
    {
        return $this->unitTitles[$code] ??= Unit::where('code', $code)->value('title');
    }

    /** Le résumé d'une ligne de la liste « أبنائي » : aujourd'hui et la semaine en cours. */
    public function glance(User $student): array
    {
        $today = FamilyClock::today();
        $weekStart = FamilyClock::weekStart()->toDateString();
        $rows = StudyTimeDay::where('user_id', $student->id)->where('day', '>=', $weekStart)->get();
        $study = fn ($r) => in_array($r->surface, StudyTimeDay::STUDY_SURFACES, true) ? $r->active_seconds : 0;

        return [
            'todayStudySeconds' => (int) $rows->where('day', $today)->sum($study),
            'weekStudySeconds' => (int) $rows->sum($study),
            'lastSeenAt' => $this->lastSeen($student),
        ];
    }

    private function lastSeen(User $student): ?string
    {
        $at = StudyTimeDay::where('user_id', $student->id)->max('updated_at');

        return $at === null ? null : CarbonImmutable::parse($at, 'UTC')->toIso8601String();
    }

    /** @return array<string, mixed> */
    private function time(User $student, CarbonImmutable $start): array
    {
        $rows = StudyTimeDay::where('user_id', $student->id)
            ->where('day', '>=', $start->toDateString())
            ->where('day', '<=', $start->addDays(6)->toDateString())
            ->get();

        $days = [];
        for ($i = 0; $i < 7; $i++) {
            $date = $start->addDays($i)->toDateString();
            $dayRows = $rows->where('day', $date);
            $days[] = [
                'date' => $date,
                'studySeconds' => (int) $dayRows->whereIn('surface', StudyTimeDay::STUDY_SURFACES)->sum('active_seconds'),
                'gameSeconds' => (int) $dayRows->where('surface', 'game')->sum('active_seconds'),
                'otherSeconds' => (int) $dayRows->where('surface', 'other')->sum('active_seconds'),
                'idleSeconds' => (int) $dayRows->sum('idle_seconds'),
                'awaySeconds' => (int) $dayRows->sum('away_seconds'),
                'leaves' => (int) $dayRows->sum('leave_count'),
            ];
        }

        $bySurface = [];
        foreach (StudyTimeDay::SURFACES as $surface) {
            $bySurface[$surface] = (int) $rows->where('surface', $surface)->sum('active_seconds');
        }

        $total = fn (string $k) => array_sum(array_column($days, $k));

        return [
            'days' => $days,
            'bySurface' => $bySurface,
            'studySeconds' => $total('studySeconds'),
            'gameSeconds' => $total('gameSeconds'),
            'otherSeconds' => $total('otherSeconds'),
            'idleSeconds' => $total('idleSeconds'),
            'awaySeconds' => $total('awaySeconds'),
            'leaves' => $total('leaves'),
            'activeDays' => count(array_filter($days, fn ($d) => $d['studySeconds'] >= 60)),
        ];
    }

    /** @return array{answered: int, correct: int, partial: int} */
    private function practice(User $student, CarbonImmutable $from, CarbonImmutable $to): array
    {
        $counts = QuestionAttempt::where('user_id', $student->id)
            ->whereBetween('submitted_at', [$from, $to])
            ->whereNotNull('outcome')
            ->where('outcome', '!=', Outcome::Abandoned->value)
            ->selectRaw('outcome, COUNT(*) as n')
            ->groupBy('outcome')
            ->pluck('n', 'outcome');

        $n = fn (Outcome ...$o) => (int) collect($o)->sum(fn ($x) => (int) ($counts[$x->value] ?? 0));

        return [
            'answered' => (int) $counts->sum(),
            'correct' => $n(Outcome::Correct, Outcome::EquivalentCorrect),
            'partial' => $n(Outcome::PartiallyCorrect),
        ];
    }

    /** @return array{worked: int, completed: int, items: array<int, array<string, mixed>>} */
    private function lessons(User $student, CarbonImmutable $from, CarbonImmutable $to): array
    {
        $rows = StudentLessonProgress::with('lesson:id,code,title')
            ->where('user_id', $student->id)
            ->whereBetween('last_activity_at', [$from, $to])
            ->orderByDesc('last_activity_at')
            ->get();

        $completedInWeek = fn ($p) => $p->completed_at !== null && $p->completed_at->between($from, $to);

        return [
            'worked' => $rows->count(),
            'completed' => $rows->filter($completedInWeek)->count(),
            'items' => $rows->take(self::LESSONS_LIMIT)->map(fn ($p) => [
                'code' => $p->lesson?->code,
                'title' => $p->lesson?->title,
                'completedThisWeek' => $completedInWeek($p),
                'completed' => $p->status === StudentLessonProgress::STATUS_COMPLETED,
            ])->values()->all(),
        ];
    }

    /** @return array{count: int, items: array<int, array<string, mixed>>, lessons: array<int, array{title: string, count: int, total: int}>} */
    private function mastered(User $student, CarbonImmutable $from, CarbonImmutable $to): array
    {
        $rows = LearningPointStateTransition::with('learningPoint:id,code,title,lesson_id', 'learningPoint.lesson:id,title')
            ->where('user_id', $student->id)
            ->where('status_after', MasteryState::STATUS_MASTERED)
            ->where(fn ($q) => $q->whereNull('status_before')->orWhere('status_before', '!=', MasteryState::STATUS_MASTERED))
            ->whereBetween('occurred_at', [$from, $to])
            ->orderByDesc('occurred_at')
            ->get()
            ->unique('learning_point_id');

        // Les mots du parent : la LEÇON et un compte (« 2 points sur 4 ») ; l'énoncé technique reste dans `items`,
        // derrière « Voir le détail ».
        $byLesson = $rows->filter(fn ($t) => $t->learningPoint?->lesson_id !== null)->groupBy(fn ($t) => $t->learningPoint->lesson_id);
        $totals = $byLesson->isEmpty() ? collect() : LearningPoint::whereIn('lesson_id', $byLesson->keys())->whereNull('retired_at')
            ->groupBy('lesson_id')->selectRaw('lesson_id, COUNT(*) as n')->pluck('n', 'lesson_id');

        return [
            'count' => $rows->count(),
            'items' => $rows->take(self::MASTERED_LIMIT)->map(fn ($t) => [
                'code' => $t->learningPoint?->code,
                'title' => $t->learningPoint?->title,
                'lessonTitle' => $t->learningPoint?->lesson?->title,
            ])->values()->all(),
            'lessons' => $byLesson->map(fn ($group, $lessonId) => [
                'title' => $group->first()->learningPoint?->lesson?->title,
                'count' => $group->count(),
                'total' => max($group->count(), (int) ($totals[$lessonId] ?? 0)),
            ])->filter(fn ($l) => $l['title'] !== null)->values()->all(),
        ];
    }
}
