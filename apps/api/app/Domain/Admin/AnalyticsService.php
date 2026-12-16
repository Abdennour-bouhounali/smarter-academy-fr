<?php

namespace App\Domain\Admin;

use App\Domain\Progress\Support\OutcomeStats;
use App\Models\LearningPoint;
use App\Models\Lesson;
use App\Models\StudentLearningPointProgress;
use App\Models\StudentLessonProgress;
use App\Models\StudentReport;
use App\Models\StudyTimeDay;
use App\Models\Subscription;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\DB;

/**
 * Les statistiques — à partir de ce qui est RÉELLEMENT enregistré.
 *
 * La règle de cette classe : ne jamais inventer un nombre. Certaines mesures
 * demandées par la spec (§6) n'ont aucune trace en base — les pages vues, les
 * questions passées, un abandon. (Le temps et les séances en ont une depuis
 * 2026-12-16 : USAGE_TRACKING.md.) Pour celles-là, on renvoie
 * explicitement `unavailable()` plutôt qu'un zéro : un zéro se lit comme « ça
 * ne marche pas », alors que la vérité est « ce n'est pas encore mesuré ».
 *
 * Ce qui EST mesurable vient de : users, student_lesson_progress,
 * learning_evidence, student_learning_point_progress, practice_sessions,
 * exercise_attempts, question_attempts, hint_events, diagnostic_*,
 * lesson_final_test_attempts, student_reports, subscriptions.
 */
class AnalyticsService
{
    /** Une mesure qu'aucune donnée existante ne permet de calculer. */
    private function unavailable(string $reason = 'no_tracking'): array
    {
        return ['available' => false, 'reason' => $reason];
    }

    private function value(mixed $value): array
    {
        return ['available' => true, 'value' => $value];
    }

    /**
     * Une valeur réelle, mais dont la MÉTHODE est approximative.
     *
     * Distincte de `value()` et de `unavailable()` : la donnée existe, elle
     * n'est simplement pas datable au module près. Mentir par omission — la
     * présenter comme un compte exact — serait aussi faux qu'inventer un
     * zéro.
     */
    private function approximate(mixed $value, string $reason = 'no_per_module_timestamp'): array
    {
        return ['available' => true, 'value' => $value, 'approximate' => true, 'reason' => $reason];
    }

    /**
     * @return array{from: CarbonImmutable, to: CarbonImmutable}
     */
    public function range(?string $from, ?string $to): array
    {
        $end = $to ? CarbonImmutable::parse($to)->endOfDay() : CarbonImmutable::now()->endOfDay();
        $start = $from ? CarbonImmutable::parse($from)->startOfDay() : $end->subDays(29)->startOfDay();

        return ['from' => $start, 'to' => $end];
    }

    /** Statistiques de plateforme. */
    public function platform(?string $from = null, ?string $to = null): array
    {
        ['from' => $start, 'to' => $end] = $this->range($from, $to);
        $now = CarbonImmutable::now();

        $students = User::where('role', User::ROLE_STUDENT);

        return [
            'range' => ['from' => $start->toDateString(), 'to' => $end->toDateString()],
            'metrics' => [
                'registrations' => $this->value((clone $students)->whereBetween('created_at', [$start, $end])->count()),
                'totalStudents' => $this->value((clone $students)->count()),

                // Actifs = dernière activité connue. Voir
                // App\Domain\Progress\StudentActivity pour la définition
                // exacte : connexion, progression enregistrée, preuve
                // soumise, ou réponse à une question. Autrement dit un geste
                // D'APPRENTISSAGE, pas une page ouverte — c'est une mesure
                // plus stricte que la fréquentation, et volontairement.
                'activeToday' => $this->value((clone $students)->where('last_activity_at', '>=', $now->startOfDay())->count()),
                'dau' => $this->value((clone $students)->where('last_activity_at', '>=', $now->subDay())->count()),
                'wau' => $this->value((clone $students)->where('last_activity_at', '>=', $now->subDays(7))->count()),
                'mau' => $this->value((clone $students)->where('last_activity_at', '>=', $now->subDays(30))->count()),

                'lessonStarts' => $this->value(StudentLessonProgress::whereBetween('created_at', [$start, $end])->count()),
                'lessonCompletions' => $this->value(
                    StudentLessonProgress::where('status', StudentLessonProgress::STATUS_COMPLETED)
                        ->whereBetween('completed_at', [$start, $end])->count()
                ),
                // Approximation ASSUMÉE, signalée à l'appelant : voir
                // countCompletedModules(). L'interface doit l'afficher comme
                // approximative, jamais comme un compte exact.
                'moduleCompletions' => $this->approximate($this->countCompletedModules($start, $end)),

                'practiceSessions' => $this->value(
                    DB::table('practice_sessions')->whereBetween('started_at', [$start, $end])->count()
                ),
                'exerciseAttempts' => $this->value(
                    DB::table('exercise_attempts')->whereBetween('started_at', [$start, $end])->count()
                ),
                'questionsAnswered' => $this->value(
                    DB::table('question_attempts')->whereBetween('submitted_at', [$start, $end])->count()
                ),
                'reports' => $this->value(StudentReport::whereBetween('created_at', [$start, $end])->count()),
                'activeSubscriptions' => $this->value(Subscription::where('status', Subscription::STATUS_ACTIVE)->count()),
                'expiredSubscriptions' => $this->value(Subscription::where('status', Subscription::STATUS_EXPIRED)->count()),

                // Les séances et leur durée active, mesurées depuis le 2026-12-16 (USAGE_TRACKING.md). Les pages vues
                // ne le sont pas : la plateforme compte du temps par lieu, jamais un journal de pages.
                ...$this->sessionMetrics($start, $end),
                'pageViews' => $this->unavailable(),
            ],
            'series' => [
                'registrations' => $this->dailySeries(
                    (clone $students)->whereBetween('created_at', [$start, $end]),
                    'created_at', $start, $end
                ),
                'lessonCompletions' => $this->dailySeries(
                    StudentLessonProgress::where('status', StudentLessonProgress::STATUS_COMPLETED)
                        ->whereBetween('completed_at', [$start, $end]),
                    'completed_at', $start, $end
                ),
                'reports' => $this->dailySeries(
                    StudentReport::whereBetween('created_at', [$start, $end]),
                    'created_at', $start, $end
                ),
            ],
        ];
    }

    /** Les séances de la période, ou « pas encore de donnée » : un zéro d'avant la mesure mentirait. */
    private function sessionMetrics(CarbonImmutable $start, CarbonImmutable $end): array
    {
        $row = DB::table('usage_sessions')->whereBetween('started_at', [$start, $end])
            ->selectRaw('COUNT(*) as c, AVG(active_seconds) as a')->first();

        return (int) $row->c === 0
            ? ['sessions' => $this->unavailable('no_data'), 'averageSessionDuration' => $this->unavailable('no_data')]
            : ['sessions' => $this->value((int) $row->c), 'averageSessionDuration' => $this->value((int) round($row->a / 60))];
    }

    /** Statistiques d'apprentissage. */
    public function learning(?string $from = null, ?string $to = null): array
    {
        ['from' => $start, 'to' => $end] = $this->range($from, $to);

        $outcomes = DB::table('question_attempts')
            ->whereBetween('submitted_at', [$start, $end])
            ->select('outcome', DB::raw('COUNT(*) as c'))
            ->groupBy('outcome')
            ->pluck('c', 'outcome');

        // OutcomeStats : la même sémantique que le dossier et la classe.
        $stats = OutcomeStats::fromCounts($outcomes->all());
        $answered = $stats['answered'];
        $correct = $stats['successes'];

        $masteryCounts = StudentLearningPointProgress::select('status', DB::raw('COUNT(*) as c'))
            ->groupBy('status')->pluck('c', 'status');

        return [
            'range' => ['from' => $start->toDateString(), 'to' => $end->toDateString()],
            'metrics' => [
                'lessonsStarted' => $this->value(StudentLessonProgress::whereBetween('created_at', [$start, $end])->count()),
                'lessonsCompleted' => $this->value(
                    StudentLessonProgress::where('status', StudentLessonProgress::STATUS_COMPLETED)
                        ->whereBetween('completed_at', [$start, $end])->count()
                ),
                'modulesCompleted' => $this->approximate($this->countCompletedModules($start, $end)),
                'exercisesStarted' => $this->value(DB::table('exercise_attempts')->whereBetween('started_at', [$start, $end])->count()),
                'exercisesCompleted' => $this->value(
                    DB::table('exercise_attempts')->where('status', 'completed')->whereBetween('completed_at', [$start, $end])->count()
                ),
                'questionsAnswered' => $this->value($answered),
                'correctAnswers' => $this->value($correct),
                'partialAnswers' => $this->value($stats['partials']),
                'incorrectAnswers' => $this->value($stats['failures']),
                'inertAnswers' => $this->value($stats['inert']),
                'successRate' => $stats['successRate'] !== null
                    ? $this->value($stats['successRate'])
                    : $this->unavailable('no_data'),
                'hints' => $this->value(DB::table('hint_events')->whereBetween('requested_at', [$start, $end])->count()),
                'diagnosticsCompleted' => $this->value(
                    DB::table('diagnostic_sessions')->whereNotNull('completed_at')
                        ->whereBetween('completed_at', [$start, $end])->count()
                ),
                'finalAssessments' => $this->value(
                    DB::table('lesson_final_test_attempts')->whereBetween('submitted_at', [$start, $end])->count()
                ),
                'evidenceRecorded' => $this->value(
                    DB::table('learning_evidence')->whereBetween('submitted_at', [$start, $end])->count()
                ),

                // Les minutes ACTIVES d'étude (PARENT_SPACE.md §3), jeux et pages d'accueil exclus.
                'timeSpent' => $this->value((int) round(DB::table('study_time_days')
                    ->whereBetween('day', [$start->toDateString(), $end->toDateString()])
                    ->whereIn('surface', StudyTimeDay::STUDY_SURFACES)->sum('active_seconds') / 60)),
                // Rien ne distingue « quitté » de « pas encore revenu ».
                'skips' => $this->unavailable(),
                'abandonment' => $this->unavailable(),
            ],
            'outcomes' => $outcomes,
            'mastery' => $masteryCounts,
        ];
    }

    /**
     * Statistiques par contenu. Une ligne par leçon : combien d'élèves l'ont
     * commencée, terminée, et comment ils s'en sortent.
     */
    public function content(array $filters = []): array
    {
        $lessons = Lesson::query()
            ->with('chapter.grade')
            ->withCount([
                'studentProgress as starts_count',
                'studentProgress as completions_count' => fn ($q) => $q->where('status', StudentLessonProgress::STATUS_COMPLETED),
                'reports as reports_count',
                'modules as modules_count' => fn ($q) => $q->whereNull('retired_at'),
            ]);

        if ($grade = ($filters['grade'] ?? null)) {
            $lessons->whereHas('chapter.grade', fn ($q) => $q->where('code', $grade));
        }

        // Classes dormantes hors des statistiques par défaut — voir ContentService::lessons().
        if (($filters['scope'] ?? null) !== 'all' && config('curriculum.enforce_active_grades', true)) {
            $lessons->whereHas('chapter.grade', fn ($q) => $q->where('is_active', true));
        }

        $rows = $lessons->get()->map(function (Lesson $lesson) {
            $starts = (int) $lesson->starts_count;
            $completions = (int) $lesson->completions_count;

            return [
                'id' => $lesson->id,
                'code' => $lesson->code,
                'title' => $lesson->title,
                'grade' => $lesson->chapter?->grade?->code,
                'chapter' => $lesson->chapter?->code,
                'publicationStatus' => $lesson->publication_status,
                'tier' => $lesson->tier,
                'modules' => (int) $lesson->modules_count,
                'starts' => $starts,
                'completions' => $completions,
                // null quand personne n'a commencé : un taux de 0 % sur zéro
                // élève est une affirmation qu'on ne peut pas soutenir.
                'completionRate' => $starts > 0 ? round($completions / $starts * 100, 1) : null,
                'reports' => (int) $lesson->reports_count,
                // Mesures sans source : pas de vues, pas de chronomètre.
                'views' => null,
                'averageTime' => null,
                'abandonment' => null,
            ];
        })->sortByDesc('starts')->values()->all();

        return [
            'lessons' => $rows,
            'unavailableMetrics' => ['views', 'averageTime', 'abandonment'],
        ];
    }

    /**
     * Statistiques par learning point — la vue qui répond à « sur quoi les
     * élèves butent-ils ? ».
     *
     * La réussite au premier essai est calculée à partir de
     * question_attempts.attempt_number = 1, joint aux learning points par le
     * pivot des preuves.
     */
    public function learningPoints(array $filters = []): array
    {
        $query = LearningPoint::query()
            ->with('lesson:id,code,title')
            ->whereNull('retired_at')
            ->withCount([
                'progress as students_exposed' => fn ($q) => $q->where('attempts', '>', 0),
                'progress as mastered_count' => fn ($q) => $q->where('status', 'mastered'),
                'progress as reinforce_count' => fn ($q) => $q->where('status', 'reinforce'),
                'progress as gap_count' => fn ($q) => $q->where('status', 'gap'),
                // Mastery V2 — pourquoi un point reste « à consolider » malgré
                // une confiance haute : preuve insuffisante, ou pas d'évaluation.
                'progress as insufficient_evidence_count' => fn ($q) => $q->where('status', 'reinforce')->where('status_reason', 'insufficient_evidence'),
                'progress as needs_assessment_count' => fn ($q) => $q->where('status', 'reinforce')->where('status_reason', 'needs_assessment'),
            ]);

        if ($lesson = ($filters['lesson'] ?? null)) {
            $query->whereHas('lesson', fn ($q) => $q->where('code', $lesson));
        }

        if ($search = ($filters['search'] ?? null)) {
            $query->where(fn ($q) => $q
                ->where('title', 'like', "%{$search}%")
                ->orWhere('code', 'like', "%{$search}%"));
        }

        $rows = $query->get()->map(function (LearningPoint $lp) {
            $exposed = (int) $lp->students_exposed;
            $mastered = (int) $lp->mastered_count;

            return [
                'id' => $lp->id,
                'code' => $lp->code,
                'title' => $lp->title,
                'lesson' => $lp->lesson?->title,
                'lessonCode' => $lp->lesson?->code,
                'studentsExposed' => $exposed,
                'mastered' => $mastered,
                'reinforce' => (int) $lp->reinforce_count,
                'struggling' => (int) $lp->gap_count,
                'insufficientEvidence' => (int) $lp->insufficient_evidence_count,
                'needsAssessment' => (int) $lp->needs_assessment_count,
                'masteryRate' => $exposed > 0 ? round($mastered / $exposed * 100, 1) : null,
            ];
        })
            ->filter(fn ($row) => ($filters['onlyExposed'] ?? false) ? $row['studentsExposed'] > 0 : true)
            ->sortByDesc('studentsExposed')
            ->values()
            ->all();

        return ['learningPoints' => $rows];
    }

    /**
     * Modules terminés sur une période.
     *
     * completed_modules est un tableau JSON, pas une table de faits : AUCUNE
     * date n'existe par module. On compte donc la taille du tableau des
     * progressions actives sur la période — ce qui répond à « combien de
     * modules ont été terminés par les élèves actifs sur cette période », et
     * NON à « combien de modules ont été terminés pendant cette période ».
     *
     * La différence est réelle : un élève actif hier voit tous ses modules
     * comptés, y compris ceux terminés le mois dernier. D'où le marqueur
     * `approximate` renvoyé à l'interface — la seule alternative honnête
     * serait de ne rien afficher, et le nombre reste utile en ordre de
     * grandeur.
     */
    private function countCompletedModules(CarbonImmutable $start, CarbonImmutable $end): int
    {
        return (int) StudentLessonProgress::whereBetween('last_activity_at', [$start, $end])
            ->get()
            ->sum(fn ($row) => count($row->completed_modules ?? []));
    }

    /**
     * Série journalière pour un graphique, avec les jours vides à zéro : une
     * courbe qui saute les jours sans donnée ment sur sa propre forme.
     */
    private function dailySeries($query, string $column, CarbonImmutable $start, CarbonImmutable $end): array
    {
        $counts = $query
            ->select(DB::raw("DATE({$column}) as day"), DB::raw('COUNT(*) as c'))
            ->groupBy('day')
            ->pluck('c', 'day');

        $series = [];
        for ($day = $start; $day->lessThanOrEqualTo($end); $day = $day->addDay()) {
            $key = $day->toDateString();
            $series[] = ['date' => $key, 'value' => (int) ($counts[$key] ?? 0)];
        }

        return $series;
    }
}
