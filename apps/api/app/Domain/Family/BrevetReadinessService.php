<?php

namespace App\Domain\Family;

use App\Domain\Progress\Engine\MasteryState;
use App\Models\CompassProfile;
use App\Models\CompassReadinessSnapshot;
use App\Models\LearningPoint;
use App\Models\Lesson;
use App\Models\StudentLearningPointProgress;
use App\Models\Unit;
use App\Models\User;
use Carbon\CarbonImmutable;

/**
 * LA PRÉPARATION AU BREVET, chapitre par chapitre (PARENT_SPACE.md §2quinquies) — ce que le parent achète :
 * « est-ce qu'il progresse vraiment ? ».
 *
 * UN état par chapitre (unité du programme), lu dans la maîtrise que le serveur a déjà calculée
 * (`student_learning_point_progress`) — ce service ne juge aucune réponse et n'écrit rien :
 *
 *   ready         « prêt »            presque tous les savoir-faire maîtrisés, aucune lacune ;
 *   almost        « presque »         l'essentiel tient, il reste à consolider ;
 *   to_work       « à travailler »    des lacunes mesurées ;
 *   not_seen      « pas encore vu »   rien de mesuré, et la classe n'y est pas encore (le repère de l'élève) ;
 *   not_measured  « pas mesuré »      pas assez de travail pour le dire — jamais deviné, jamais « faible » ;
 *   coming        « bientôt »         aucune leçon du chapitre n'est encore sur la plateforme.
 *
 * L'élève lit exactement ce que lit son parent (les trois contrôleurs appellent `forStudent`).
 */
class BrevetReadinessService
{
    public const READY = 'ready';

    public const ALMOST = 'almost';

    public const TO_WORK = 'to_work';

    public const NOT_SEEN = 'not_seen';

    public const NOT_MEASURED = 'not_measured';

    public const COMING = 'coming';

    /** @return array<string, mixed> */
    public function forStudent(User $student): array
    {
        $current = $this->current($student);

        return $current + ['progress' => $this->progress($student, $current)];
    }

    /**
     * Ce que la fin d'une boussole complète garde (`compass_readiness_snapshots`) : l'état de chaque chapitre et les
     * comptes, à cet instant.
     *
     * @return array{units: array<string, string>, counts: array<string, int>}
     */
    public function snapshot(User $student): array
    {
        $current = $this->current($student);

        return [
            'units' => array_column($current['units'], 'state', 'code'),
            'counts' => array_diff_key($current['summary'], ['total' => true]),
        ];
    }

    /**
     * L'AVANT / APRÈS (« Deux mois après ») : `null` tant qu'aucune boussole complète n'est terminée ; sinon `first`, son
     * point de départ (la PREMIÈRE photo, qui ne change plus), `last`, sa préparation d'AUJOURD'HUI (vivante : le progrès
     * se voit dès qu'il travaille, sans attendre une autre boussole), et les chapitres dont l'état a changé entre les deux.
     *
     * @param  array<string, mixed>  $current
     * @return array<string, mixed>|null
     */
    private function progress(User $student, array $current): ?array
    {
        $first = CompassReadinessSnapshot::where('user_id', $student->id)->orderBy('taken_at')->orderBy('id')->first();
        if ($first === null) {
            return null;
        }
        $zone = (string) config('app.school_timezone', 'Europe/Paris');
        $then = (array) $first->units;
        $units = [];
        foreach ($current['units'] as $unit) {
            $from = $then[$unit['code']] ?? null;
            if ($from !== null && $from !== $unit['state']) {
                $units[] = ['code' => $unit['code'], 'title' => $unit['title'], 'from' => $from, 'to' => $unit['state']];
            }
        }

        return [
            'first' => ['date' => $first->taken_at->copy()->setTimezone($zone)->toDateString()] + $this->countsOf((array) $first->counts),
            'last' => ['date' => CarbonImmutable::now($zone)->toDateString()] + $this->countsOf($current['summary']),
            'units' => $units,
        ];
    }

    /** @param array<string, int> $counts */
    private function countsOf(array $counts): array
    {
        return [
            'ready' => (int) ($counts[self::READY] ?? 0),
            'almost' => (int) ($counts[self::ALMOST] ?? 0),
            'toWork' => (int) ($counts[self::TO_WORK] ?? 0),
            'notMeasured' => (int) ($counts[self::NOT_MEASURED] ?? 0),
        ];
    }

    /** @return array<string, mixed> la préparation d'aujourd'hui, sans l'avant / après */
    private function current(User $student): array
    {
        $units = $this->unitsOf($student);
        $lessons = Lesson::visibleToStudents()->whereIn('unit_id', $units->pluck('id'))
            ->where('status', 'available')->orderBy('order')->get(['id', 'unit_id', 'code', 'title', 'order']);
        $points = LearningPoint::whereIn('lesson_id', $lessons->pluck('id'))->whereNull('retired_at')
            ->orderBy('order')->get(['id', 'lesson_id', 'code', 'title']);
        $mastery = StudentLearningPointProgress::where('user_id', $student->id)
            ->whereIn('learning_point_id', $points->pluck('id'))->get()->keyBy('learning_point_id');

        $pointsByLesson = $points->groupBy('lesson_id');
        $lessonsByUnit = $lessons->groupBy('unit_id');
        [$classAt, $afterClass] = $this->classPosition($student, $units);

        $rows = [];
        foreach ($units as $index => $unit) {
            $unitLessons = $lessonsByUnit->get($unit->id) ?? collect();
            $unitPoints = $unitLessons->flatMap(fn ($l) => $pointsByLesson->get($l->id) ?? collect());
            $rows[] = $this->unitRow($unit, $unitLessons->count(), $unitPoints, $mastery, $afterClass[$index] ?? false);
        }

        $summary = array_fill_keys([self::READY, self::ALMOST, self::TO_WORK, self::NOT_SEEN, self::NOT_MEASURED, self::COMING], 0);
        foreach ($rows as $row) {
            $summary[$row['state']]++;
        }

        return [
            'grade' => $student->grade,
            'exam' => $this->exam(),
            'classPosition' => $classAt === null ? null : ['unitCode' => $units[$classAt]->code],
            'summary' => $summary + ['total' => count($rows)],
            'units' => array_map(fn ($r) => array_diff_key($r, ['score' => true]), $rows),
            'next' => $this->next($rows),
            'measuredAt' => collect($rows)->pluck('measuredAt')->filter()->max(),
        ];
    }

    /**
     * UN chapitre, pour sa page : ce qu'il sait faire, ce qui lui manque (les lacunes d'abord), ce qui n'est pas mesuré.
     * `null` quand le chapitre n'est pas de son niveau.
     *
     * @return array<string, mixed>|null
     */
    public function unitDetail(User $student, string $unitCode): ?array
    {
        $row = collect($this->forStudent($student)['units'])->firstWhere('code', $unitCode);
        $unit = $this->unitsOf($student)->firstWhere('code', $unitCode);
        if ($row === null || $unit === null) {
            return null;
        }
        $lessons = Lesson::visibleToStudents()->where('unit_id', $unit->id)->where('status', 'available')->orderBy('order')->pluck('id');
        $points = LearningPoint::whereIn('lesson_id', $lessons)->whereNull('retired_at')->orderBy('lesson_id')->orderBy('order')->get(['id', 'code', 'title']);
        $mastery = StudentLearningPointProgress::where('user_id', $student->id)->whereIn('learning_point_id', $points->pluck('id'))->pluck('status', 'learning_point_id');

        $known = $missing = $open = [];
        foreach ($points as $point) {
            $status = $mastery[$point->id] ?? MasteryState::STATUS_UNASSESSED;
            $entry = ['code' => $point->code, 'title' => $point->title, 'status' => $status];
            match ($status) {
                MasteryState::STATUS_MASTERED => $known[] = $entry,
                MasteryState::STATUS_GAP, MasteryState::STATUS_REINFORCE => $missing[] = $entry,
                default => $open[] = $entry,
            };
        }
        usort($missing, fn ($a, $b) => ($a['status'] === MasteryState::STATUS_GAP ? 0 : 1) <=> ($b['status'] === MasteryState::STATUS_GAP ? 0 : 1));

        return [...array_diff_key($row, ['weakPoints' => true]), 'known' => $known, 'missing' => $missing, 'notMeasured' => $open];
    }

    /** Les chapitres du niveau de l'élève, dans l'ordre de la classe. */
    private function unitsOf(User $student)
    {
        if (! $student->grade) {
            return collect();
        }

        return Unit::whereHas('chapter.grade', fn ($g) => $g->where('code', $student->grade))
            ->orderBy('order')->orderBy('id')->get(['id', 'code', 'title', 'order'])->values();
    }

    /**
     * Où en est sa classe (« Ta classe », `compass_profiles`) : [le rang du dernier chapitre vu, rang → « après la
     * classe »]. Depuis le 2026-12-13 c'est d'abord l'ENSEMBLE des chapitres vus (`seen_units`) : un chapitre hors de
     * l'ensemble est « après la classe ». Sans ensemble (null = « Je ne sais plus »), l'ancien pointeur : les chapitres
     * après celui de la leçon montrée. Sans rien des deux, aucun chapitre n'est « pas encore vu ».
     *
     * @return array{0: int|null, 1: array<int, bool>}
     */
    private function classPosition(User $student, $units): array
    {
        $profile = CompassProfile::where('user_id', $student->id)->first();
        if ($profile !== null && is_array($profile->seen_units)) {
            $seen = array_flip($profile->seen_units);
            $after = [];
            $at = null;
            foreach ($units as $index => $unit) {
                $after[$index] = ! isset($seen[$unit->code]);
                if (! $after[$index]) {
                    $at = $index;
                }
            }

            return [$at, $after];
        }
        if ($profile === null || $profile->pointer_mode !== CompassProfile::MODE_LESSON || ! $profile->pointer_lesson) {
            return [null, []];
        }
        $unitId = Lesson::where('code', $profile->pointer_lesson)->whereIn('unit_id', $units->pluck('id'))->value('unit_id');
        $index = $units->search(fn ($u) => $u->id === $unitId);
        if ($index === false) {
            return [null, []];
        }

        return [$index, $units->keys()->mapWithKeys(fn ($i) => [$i => $i > $index])->all()];
    }

    /** @return array<string, mixed> */
    private function unitRow(Unit $unit, int $lessonCount, $points, $mastery, bool $afterClass): array
    {
        $counts = [
            MasteryState::STATUS_MASTERED => 0, MasteryState::STATUS_REINFORCE => 0,
            MasteryState::STATUS_GAP => 0, MasteryState::STATUS_UNASSESSED => 0,
        ];
        $weak = [];
        $measuredAt = null;
        foreach ($points as $point) {
            $row = $mastery->get($point->id);
            $status = $row?->status ?? MasteryState::STATUS_UNASSESSED;
            $status = array_key_exists($status, $counts) ? $status : MasteryState::STATUS_UNASSESSED;
            $counts[$status]++;
            if ($status === MasteryState::STATUS_GAP || $status === MasteryState::STATUS_REINFORCE) {
                $weak[] = ['code' => $point->code, 'title' => $point->title, 'status' => $status];
            }
            if ($row?->last_evidence_at !== null && ($measuredAt === null || $row->last_evidence_at->gt($measuredAt))) {
                $measuredAt = $row->last_evidence_at;
            }
        }
        // Les lacunes d'abord : c'est par elles que le plan commence.
        usort($weak, fn ($a, $b) => ($a['status'] === MasteryState::STATUS_GAP ? 0 : 1) <=> ($b['status'] === MasteryState::STATUS_GAP ? 0 : 1));

        $total = $points->count();
        $measured = $total - $counts[MasteryState::STATUS_UNASSESSED];
        $score = $total > 0 ? ($counts[MasteryState::STATUS_MASTERED] + 0.5 * $counts[MasteryState::STATUS_REINFORCE]) / $total : 0.0;

        return [
            'code' => $unit->code,
            'title' => $unit->title,
            'state' => $this->stateOf($lessonCount, $total, $measured, $counts, $score, $afterClass),
            'points' => [
                'total' => $total,
                'mastered' => $counts[MasteryState::STATUS_MASTERED],
                'reinforce' => $counts[MasteryState::STATUS_REINFORCE],
                'gap' => $counts[MasteryState::STATUS_GAP],
                'notMeasured' => $counts[MasteryState::STATUS_UNASSESSED],
            ],
            'weakPoints' => array_slice($weak, 0, 3),
            'measuredAt' => $measuredAt?->toIso8601String(),
            'score' => $score,
        ];
    }

    /** @param array<string, int> $counts */
    private function stateOf(int $lessonCount, int $total, int $measured, array $counts, float $score, bool $afterClass): string
    {
        if ($lessonCount === 0 || $total === 0) {
            return self::COMING;
        }
        if ($measured === 0) {
            return $afterClass ? self::NOT_SEEN : self::NOT_MEASURED;
        }
        if ($measured / $total < (float) config('family.readiness.min_coverage')) {
            return self::NOT_MEASURED;
        }
        $gap = $counts[MasteryState::STATUS_GAP];
        if ($gap === 0 && (float) config('family.readiness.ready_mastered') <= $counts[MasteryState::STATUS_MASTERED] / $total) {
            return self::READY;
        }
        if ($score >= (float) config('family.readiness.almost_score') && $gap / $total <= (float) config('family.readiness.almost_max_gap')) {
            return self::ALMOST;
        }

        return self::TO_WORK;
    }

    /**
     * LE prochain point faible — un seul : le chapitre « à travailler » le plus bas, sinon le « presque » le plus bas.
     *
     * @param  array<int, array<string, mixed>>  $rows
     * @return array<string, mixed>|null
     */
    private function next(array $rows): ?array
    {
        foreach ([self::TO_WORK, self::ALMOST] as $state) {
            $candidates = array_values(array_filter($rows, fn ($r) => $r['state'] === $state));
            if ($candidates !== []) {
                usort($candidates, fn ($a, $b) => $a['score'] <=> $b['score']);

                return ['unitCode' => $candidates[0]['code'], 'title' => $candidates[0]['title'], 'state' => $state, 'weakPoints' => $candidates[0]['weakPoints']];
            }
        }

        return null;
    }

    /** @return array{date: string, daysLeft: int}|null */
    private function exam(): ?array
    {
        $date = config('family.brevet_date');
        if (! $date) {
            return null;
        }
        $zone = (string) config('app.school_timezone', 'Europe/Paris');
        $day = CarbonImmutable::parse((string) $date, $zone)->startOfDay();
        $today = CarbonImmutable::now($zone)->startOfDay();

        return ['date' => $day->toDateString(), 'daysLeft' => max(0, (int) $today->diffInDays($day, false))];
    }
}
