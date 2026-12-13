<?php

namespace App\Domain\Compass;

use App\Domain\DailyChallenge\ChallengeQuestionPresenter;
use App\Domain\Family\BrevetReadinessService;
use App\Domain\Practice\ExerciseRepository;
use App\Domain\Practice\Support\AnswerEvaluator;
use App\Domain\Progress\Engine\EvidenceEvent;
use App\Domain\Progress\ProgressEngine;
use App\Domain\StudyPlan\StudyPlanService;
use App\Models\CompassAnswer;
use App\Models\CompassItemState;
use App\Models\CompassProfile;
use App\Models\CompassReadinessSnapshot;
use App\Models\CompassSession;
use App\Models\Lesson;
use App\Models\Unit;
use App\Models\User;
use Carbon\CarbonImmutable;
use DomainException;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;

/**
 * « بوصلتي » côté serveur (P1). Contrat : docs/architecture/YEAR_COMPASS.md.
 *
 * Partage des rôles :
 *  - le CLIENT calcule la portée (calendrier + réseau, packages/core/compass/scope.js)
 *    et choisit la prochaine كفاءة / le prochain niveau (engine.js, pur, rejouable) ;
 *  - le SERVEUR choisit la question (fraîche), la sert SANS clé de réponse
 *    (ChallengeQuestionPresenter::publicRef), la corrige (AnswerEvaluator),
 *    stocke la réponse et recalcule lui-même les bandes (ItemBand) à la fin.
 *
 * France (propriétaire, 2026-12-13, YEAR_COMPASS.md §2) : une réponse DONNÉE compte comme une réponse d'entraînement
 * ordinaire dans learning_evidence (`compass.counts_as_practice`) ; « Pas sûr » et une question passée n'écrivent rien.
 *
 * Deux genres de session (2026-12-13) : `check` (la boussole complète, une tous les `compass.retake_days` jours : 42 depuis
 * le 2026-12-14, la banque n'ayant que 7 à 8 questions par niveau et par item) et `point` (« le point » : quelques
 * questions d'UN chapitre, à tout moment, qui marque la séance du jour faite). `last` et la règle de reprise ne lisent
 * que les `check`. Une boussole complète terminée garde la préparation au brevet du moment (l'avant / après).
 */
final class CompassService
{
    // Un item du programme : « <classe>.m<n>.r<n> » (classes du collège).
    private const ITEM_ID = '/^[3-6]e\.m\d+\.[rx]\d+$/';

    public function __construct(
        private CompassBank $bank,
        private ExerciseRepository $exercises,
        private AnswerEvaluator $evaluator,
        private ChallengeQuestionPresenter $presenter,
        private ProgressEngine $progress,
    ) {}

    public function enabledFor(User $user): bool
    {
        return in_array($user->grade, (array) config('compass.grades'), true);
    }

    /** Tout ce que la page et la carte d'accueil doivent savoir. */
    public function state(User $user): array
    {
        $profile = CompassProfile::where('user_id', $user->id)->first();
        $active = $this->activeSession($user);
        $last = $this->lastCheck($user);

        return [
            'enabled' => $this->enabledFor($user),
            'grade' => $user->grade,
            // Non nul dès que le pointeur OU l'ensemble des chapitres vus existe.
            'profile' => $profile ? [
                'mode' => $profile->pointer_set_at ? $profile->pointer_mode : null,
                'lesson' => $profile->pointer_lesson,
                'setAt' => $profile->pointer_set_at?->toIso8601String(),
                'units' => $profile->seen_units,
                'unitsSetAt' => $profile->seen_units_set_at?->toIso8601String(),
            ] : null,
            'active' => $active ? $this->sessionPayload($active) : null,
            'last' => $last ? $this->finishedPayload($last) : null,
            'nextRetakeAt' => $this->nextRetakeAt($last),
            // Le jour (heure de l'école) où « Refaire ma boussole » rouvre ; null = ouvert.
            'retakeOn' => $this->retakeOn($last),
            'availability' => $this->enabledFor($user) ? $this->bank->availability() : (object) [],
        ];
    }

    public function setPointer(User $user, string $mode, ?string $lesson): CompassProfile
    {
        return CompassProfile::updateOrCreate(['user_id' => $user->id], [
            'pointer_mode' => $mode,
            'pointer_lesson' => $mode === CompassProfile::MODE_LESSON ? $lesson : null,
            'pointer_set_at' => now(),
        ]);
    }

    /**
     * Les chapitres que sa classe a vus (« Ta classe ») ; `null` = « Je ne sais plus ». Rangés dans l'ordre de la classe.
     *
     * @param  string[]|null  $units
     */
    public function setClassUnits(User $user, ?array $units): CompassProfile
    {
        if ($units !== null) {
            $known = $this->unitCodesOf($user);
            $units = array_values(array_unique($units));
            if (array_diff($units, $known) !== []) {
                throw new CompassError('compass_unknown_unit');
            }
            $units = array_values(array_intersect($known, $units));
        }
        $profile = CompassProfile::firstOrNew(['user_id' => $user->id]);
        $profile->forceFill(['seen_units' => $units, 'seen_units_set_at' => now()])->save();

        return $profile;
    }

    /** @return string[] les codes des chapitres de son niveau, dans l'ordre de la classe */
    public function unitCodesOf(User $user): array
    {
        if (! $user->grade) {
            return [];
        }

        return Unit::whereHas('chapter.grade', fn ($g) => $g->where('code', $user->grade))
            ->orderBy('order')->orderBy('id')->pluck('code')->all();
    }

    /** @param string[] $targets */
    public function start(User $user, array $targets, ?string $pointerLesson, string $pointerSource, string $schoolYear,
        string $kind = CompassSession::KIND_CHECK, ?string $unit = null): CompassSession
    {
        if (! $this->enabledFor($user)) {
            throw new CompassError('compass_grade_unavailable', 403);
        }
        $active = $this->activeSession($user);
        if ($kind === CompassSession::KIND_POINT) {
            return $this->startPoint($user, $active, $targets, $pointerLesson, $pointerSource, $schoolYear, (string) $unit);
        }
        if ($active && $active->kind === CompassSession::KIND_POINT) {
            // Le plus simple et sûr : il termine d'abord son point (finish), puis lance la boussole.
            throw new CompassError('compass_point_in_progress', 409, ['active' => $active->uuid]);
        }
        if ($active) {
            return $active; // idempotent : on reprend
        }
        $next = $this->nextRetakeAt($this->lastCheck($user));
        if ($next !== null && now()->lt($next)) {
            $on = (string) $this->retakeOn($this->lastCheck($user));
            throw new CompassError('compass_retake_too_early', 409, [
                'nextRetakeAt' => $next,
                'retakeOn' => $on,
                'message' => 'Ta prochaine boussole complète ouvre le '.$this->frenchDay($on)."\u{00A0}: il faut le temps de travailler pour que la nouvelle carte montre ton progrès.",
            ]);
        }
        $clean = $this->cleanTargets($targets);
        if ($clean === []) {
            throw new CompassError('compass_empty_scope');
        }

        return $this->create($user, CompassSession::KIND_CHECK, null, $clean, $pointerLesson, $pointerSource, $schoolYear);
    }

    /**
     * « Le point » : les items du chapitre parmi les cibles du client, sans la règle des 7 jours. Une boussole en cours
     * le refuse ; un point en cours du même chapitre se reprend, d'un autre chapitre se refuse.
     *
     * @param  string[]  $targets
     */
    private function startPoint(User $user, ?CompassSession $active, array $targets, ?string $pointerLesson, string $pointerSource, string $schoolYear, string $unit): CompassSession
    {
        if ($active && $active->kind !== CompassSession::KIND_POINT) {
            throw new CompassError('compass_check_in_progress', 409, ['active' => $active->uuid]);
        }
        if ($active) {
            if ($active->unit_code === $unit) {
                return $active;
            }
            throw new CompassError('compass_point_in_progress', 409, ['active' => $active->uuid]);
        }
        $unitRow = Unit::where('code', $unit)->whereHas('chapter.grade', fn ($g) => $g->where('code', $user->grade))->first();
        if (! $unitRow) {
            throw new CompassError('compass_unknown_unit');
        }
        $ofUnit = $this->bank->itemsOfLessons(Lesson::where('unit_id', $unitRow->id)->pluck('code')->all());
        $clean = array_values(array_intersect($this->cleanTargets($targets), $ofUnit));
        if ($clean === []) {
            throw new CompassError('compass_empty_scope');
        }

        return $this->create($user, CompassSession::KIND_POINT, $unit, $clean, $pointerLesson, $pointerSource, $schoolYear);
    }

    /** @return string[] */
    private function cleanTargets(array $targets): array
    {
        return array_values(array_unique(array_filter($targets, fn ($t) => is_string($t) && preg_match(self::ITEM_ID, $t))));
    }

    /** @param string[] $targets */
    private function create(User $user, string $kind, ?string $unit, array $targets, ?string $pointerLesson, string $pointerSource, string $schoolYear): CompassSession
    {
        return CompassSession::create([
            'uuid' => (string) Str::uuid(),
            'user_id' => $user->id,
            'grade' => $user->grade,
            'school_year' => $schoolYear,
            'pointer_lesson' => $pointerLesson,
            'pointer_source' => $pointerSource,
            'targets' => array_slice($targets, 0, (int) config('compass.max_targets')),
            'status' => CompassSession::ACTIVE,
            'kind' => $kind,
            'unit_code' => $unit,
        ]);
    }

    /** La dernière BOUSSOLE terminée (un point n'en est pas une). */
    public function lastCheck(User $user): ?CompassSession
    {
        return CompassSession::where('user_id', $user->id)->where('status', CompassSession::FINISHED)
            ->where('kind', CompassSession::KIND_CHECK)->orderByDesc('finished_at')->orderByDesc('id')->first();
    }

    /** @return array<string, true> « leçon/exercice/question » déjà servies à l'élève */
    public function servedRefs(int $userId): array
    {
        return CompassAnswer::where('user_id', $userId)->get(['lesson_code', 'exercise_id', 'question_id'])
            ->mapWithKeys(fn ($a) => ["{$a->lesson_code}/{$a->exercise_id}/{$a->question_id}" => true])->all();
    }

    /** Reste-t-il une question jamais servie pour les savoir-faire de ces leçons ? (l'étape « point » du plan) */
    public function hasFreshQuestion(User $user, array $lessonCodes): bool
    {
        $items = $this->bank->itemsOfLessons($lessonCodes);

        return $items !== [] && $this->bank->hasFresh($items, $this->servedRefs($user->id));
    }

    /** Sert une question (ou rend celle qui attend encore sa réponse). */
    public function serve(CompassSession $session, string $itemId, int $level): array
    {
        $this->assertActive($session);
        $pending = $session->answers()->whereNull('answered_at')->first();
        if ($pending) {
            return $this->pendingPayload($pending);
        }
        if (! preg_match(self::ITEM_ID, $itemId) || ! in_array($level, [1, 2], true) || ! $this->bank->has($itemId)) {
            throw new CompassError('compass_no_question');
        }
        $cap = $session->kind === CompassSession::KIND_POINT ? (int) config('compass.point_questions', 4) : (int) config('compass.max_questions');
        if ($session->answers()->count() >= $cap) {
            throw new CompassError('compass_limit_reached');
        }
        $ref = $this->bank->pick($itemId, $level, $this->servedRefs($session->user_id));
        if ($ref === null) {
            throw new CompassError('compass_no_question');
        }
        $row = CompassAnswer::create([
            'compass_session_id' => $session->id,
            'user_id' => $session->user_id,
            'item_id' => $itemId,
            'level' => $level,
            'lesson_code' => $ref['lesson'],
            'exercise_id' => $ref['exercise'],
            'question_id' => $ref['question'],
        ]);

        return $this->pendingPayload($row);
    }

    /** Corrige côté serveur. Ne renvoie QUE ✓ / pas encore — jamais la bonne réponse. */
    public function answer(CompassSession $session, int $answerId, mixed $answer, bool $unsure): array
    {
        $this->assertActive($session);
        $row = CompassAnswer::where('compass_session_id', $session->id)->where('id', $answerId)->first();
        if (! $row || $row->answered_at !== null) {
            throw new CompassError('compass_answer_not_pending', 409);
        }
        $question = $this->exercises->findQuestion($row->lesson_code, $row->exercise_id, $row->question_id);
        if ($question === null) {
            throw new CompassError('compass_no_question');
        }
        $evaluation = $answer === null ? [] : $this->evaluator->evaluate($answer, $question);
        $correct = (bool) ($evaluation['isCorrect'] ?? false);
        $row->forceFill([
            'answer' => $answer === null ? null : ['value' => $answer],
            'correct' => $correct,
            'unsure' => $unsure,
            'answered_at' => now(),
        ])->save();
        if ($answer !== null && ! $unsure) {
            $this->recordAsPractice($session, $row, $question, $evaluation['outcome'] ?? ($correct ? 'correct' : 'incorrect'), $answer);
        }

        return ['correct' => $correct && ! $unsure, 'unsure' => $unsure, 'feedback' => $this->feedbackOf($question, $correct && ! $unsure)];
    }

    /**
     * Ce que Zéro dit après CHAQUE réponse (propriétaire, 2026-12-13 : « always gives the feedback … specially when it
     * is wrong, giving the rule »). Juste : la correction de la banque. Pas juste ou « Pas sûr » : sa remarque « incorrect »
     * et l'indice de direction (la règle) — JAMAIS la solution ni la réponse attendue.
     *
     * @return array{text: ?string, rule: ?string}
     */
    private function feedbackOf(array $question, bool $right): array
    {
        $clean = fn ($v) => is_string($v) && trim($v) !== '' ? trim($v) : null;
        if ($right) {
            return ['text' => $clean($question['feedback']['correct'] ?? null), 'rule' => null];
        }
        $hints = collect($question['hints'] ?? [])->filter(fn ($h) => is_array($h) && $clean($h['content'] ?? null) !== null);
        $rule = $hints->firstWhere('type', 'direction') ?? $hints->last();

        return ['text' => $clean($question['feedback']['incorrect'] ?? null), 'rule' => $rule ? trim($rule['content']) : null];
    }

    /**
     * Une réponse donnée devient une preuve d'ENTRAÎNEMENT (jamais d'évaluation) : la règle du moteur — trois réussites
     * distinctes dont une difficile ou en évaluation — empêche donc la jauge de rendre seule un point « maîtrisé ».
     * Les learning points viennent du contenu, jamais du client. Une preuve refusée ne casse pas la jauge.
     */
    private function recordAsPractice(CompassSession $session, CompassAnswer $row, array $question, string $outcome, mixed $answer): void
    {
        if (! config('compass.counts_as_practice') || ! AnswerEvaluator::countsForMastery($question)) {
            return;
        }
        $refs = array_values(array_map(
            fn ($lp) => ['code' => $lp['code'], 'role' => $lp['role'] ?? 'primary'],
            $question['learningPoints'] ?? [],
        ));
        if ($refs === []) {
            return;
        }
        try {
            $this->progress->recordEvidence($session->user, $row->lesson_code, [
                'questionCode' => "{$row->exercise_id}:{$row->question_id}",
                'exerciseCode' => $row->exercise_id,
                'questionId' => $row->question_id,
                'attemptId' => "compass:{$session->uuid}:{$row->id}",
                'outcome' => $outcome,
                'learningPointRefs' => $refs,
                'assessmentType' => ProgressEngine::SOURCE_PRACTICE,
                'level' => $row->level,
                'difficulty' => isset($question['difficulty']) ? (int) $question['difficulty'] : (int) $row->level,
                'templateKey' => $question['templateId'] ?? null,
                'hintsUsed' => 0,
                'evaluatedBy' => EvidenceEvent::EVALUATED_BY_SERVER,
                'sourceId' => 'compass:'.$session->uuid,
                'answer' => is_array($answer) ? $answer : ['value' => $answer],
            ]);
        } catch (DomainException $e) {
            Log::channel(config('mastery.log_channel', 'mastery'))->warning('compass.evidence_failed', [
                'session' => $session->uuid, 'answer' => $row->id, 'error' => $e->getMessage(),
            ]);
        }
    }

    /** Clôt la jauge : le SERVEUR recalcule les bandes depuis les réponses (ItemBand). */
    public function finish(CompassSession $session): array
    {
        $this->assertActive($session);
        $bands = DB::transaction(function () use ($session) {
            $session->answers()->whereNull('answered_at')->delete();
            $bands = $this->bandsOf($session);
            foreach ($bands as $itemId => $band) {
                CompassItemState::updateOrCreate(
                    ['user_id' => $session->user_id, 'item_id' => $itemId],
                    ['band' => $band, 'compass_session_id' => $session->id, 'measured_at' => now()],
                );
            }
            $session->forceFill(['status' => CompassSession::FINISHED, 'finished_at' => now()])->save();

            return $bands;
        });
        if ($session->kind === CompassSession::KIND_POINT) {
            app(StudyPlanService::class)->pointFinished($session->user, $session->unit_code);
        } else {
            $this->snapshotReadiness($session);
        }

        return ['bands' => (object) $bands, 'finishedAt' => $session->finished_at->toIso8601String()];
    }

    /** @return array<string, string> item → bande, pour les items TERMINÉS */
    public function bandsOf(CompassSession $session): array
    {
        $byItem = [];
        foreach ($session->answers()->whereNotNull('answered_at')->get() as $a) {
            $byItem[$a->item_id][] = ['correct' => $a->correct, 'unsure' => $a->unsure];
        }
        $out = [];
        foreach ($byItem as $itemId => $answers) {
            $r = ItemBand::of($answers);
            if ($r['done']) {
                $out[$itemId] = $r['band'];
            }
        }

        return $out;
    }

    public function findOwned(User $user, string $uuid): CompassSession
    {
        $s = CompassSession::where('uuid', $uuid)->where('user_id', $user->id)->first();
        if (! $s) {
            throw new CompassError('compass_not_found', 404);
        }

        return $s;
    }

    private function activeSession(User $user): ?CompassSession
    {
        return CompassSession::where('user_id', $user->id)->where('status', CompassSession::ACTIVE)->latest('id')->first();
    }

    private function assertActive(CompassSession $session): void
    {
        if ($session->status !== CompassSession::ACTIVE) {
            throw new CompassError('compass_session_closed', 409);
        }
    }

    /**
     * L'avant / après : la préparation au brevet au moment où une boussole complète se termine (une ligne par session,
     * la première est son point de départ). Une photo manquée ne casse jamais la fin de la boussole.
     */
    private function snapshotReadiness(CompassSession $session): void
    {
        try {
            if (CompassReadinessSnapshot::where('compass_session_id', $session->id)->exists()) {
                return;
            }
            $snap = app(BrevetReadinessService::class)->snapshot($session->user);
            CompassReadinessSnapshot::create([
                'user_id' => $session->user_id,
                'compass_session_id' => $session->id,
                'taken_at' => $session->finished_at ?? now(),
                'units' => $snap['units'],
                'counts' => $snap['counts'],
            ]);
        } catch (\Throwable $e) {
            Log::warning('compass.snapshot_failed', ['session' => $session->uuid, 'error' => $e->getMessage()]);
        }
    }

    /** « YYYY-MM-DD » : le jour, à l'heure de l'école, où une nouvelle boussole complète s'ouvre ; null = ouverte. */
    private function retakeOn(?CompassSession $last): ?string
    {
        $next = $this->nextRetakeAt($last);

        return $next === null ? null
            : CarbonImmutable::parse($next)->setTimezone((string) config('app.school_timezone', 'Europe/Paris'))->toDateString();
    }

    /** « 24 janvier » */
    private function frenchDay(string $date): string
    {
        $months = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
        $d = CarbonImmutable::parse($date);

        return ($d->day === 1 ? '1er' : (string) $d->day).' '.$months[$d->month - 1];
    }

    private function nextRetakeAt(?CompassSession $last): ?string
    {
        if (! $last?->finished_at) {
            return null;
        }
        $next = $last->finished_at->copy()->addDays((int) config('compass.retake_days'));

        return now()->lt($next) ? $next->toIso8601String() : null;
    }

    private function sessionPayload(CompassSession $s): array
    {
        $answered = $s->answers()->whereNotNull('answered_at')->get();
        $pending = $s->answers()->whereNull('answered_at')->first();

        return [
            'uuid' => $s->uuid,
            'kind' => $s->kind ?? CompassSession::KIND_CHECK,
            'unit' => $s->unit_code,
            'targets' => $s->targets,
            'pointerLesson' => $s->pointer_lesson,
            'pointerSource' => $s->pointer_source,
            'startedAt' => $s->created_at?->toIso8601String(),
            'answers' => $answered->map(fn ($a) => [
                'itemId' => $a->item_id, 'level' => $a->level, 'correct' => (bool) $a->correct, 'unsure' => (bool) $a->unsure,
            ])->values()->all(),
            'pending' => $pending ? $this->pendingPayload($pending) : null,
        ];
    }

    private function finishedPayload(CompassSession $s): array
    {
        return [
            'uuid' => $s->uuid,
            'kind' => $s->kind ?? CompassSession::KIND_CHECK,
            'unit' => $s->unit_code,
            'finishedAt' => $s->finished_at?->toIso8601String(),
            'targets' => $s->targets,
            'pointerLesson' => $s->pointer_lesson,
            'answers' => $s->answers()->whereNotNull('answered_at')->get()->map(fn ($a) => [
                'itemId' => $a->item_id, 'level' => $a->level, 'correct' => (bool) $a->correct, 'unsure' => (bool) $a->unsure,
            ])->values()->all(),
            'bands' => (object) $this->bandsOf($s),
        ];
    }

    private function pendingPayload(CompassAnswer $row): array
    {
        return [
            'id' => $row->id,
            'itemId' => $row->item_id,
            'level' => $row->level,
            'content' => $this->presenter->publicRef($row->lesson_code, $row->exercise_id, $row->question_id),
        ];
    }

    /**
     * « Voir le détail » (décision 6, France) : les 5 dernières sessions terminées, la plus récente d'abord, chaque
     * question telle qu'il l'a reçue et son résultat. JAMAIS ce qu'il a tapé ni la bonne réponse. Le parent et l'élève
     * lisent la même chose.
     *
     * @return array{checks: array<int, array<string, mixed>>}
     */
    public function detail(User $student): array
    {
        $sessions = CompassSession::where('user_id', $student->id)->where('status', CompassSession::FINISHED)
            ->orderByDesc('finished_at')->orderByDesc('id')->limit(5)->get();
        $answers = CompassAnswer::whereIn('compass_session_id', $sessions->pluck('id'))->whereNotNull('answered_at')
            ->orderBy('id')->get(['id', 'compass_session_id', 'lesson_code', 'exercise_id', 'question_id', 'answer', 'correct', 'unsure'])
            ->groupBy('compass_session_id');
        $lessons = Lesson::with('unit:id,code,title')
            ->whereIn('code', $answers->collapse()->pluck('lesson_code')->unique()->values())
            ->get(['id', 'code', 'title', 'unit_id'])->keyBy('code');

        return ['checks' => $sessions->map(fn (CompassSession $s) => [
            'uuid' => $s->uuid,
            'kind' => $s->kind ?? CompassSession::KIND_CHECK,
            'finishedAt' => $s->finished_at?->toIso8601String(),
            'answers' => ($answers->get($s->id) ?? collect())->map(function (CompassAnswer $a) use ($lessons) {
                $lesson = $lessons->get($a->lesson_code);

                return [
                    'unit' => $lesson?->unit ? ['code' => $lesson->unit->code, 'title' => $lesson->unit->title] : null,
                    'lesson' => ['code' => $a->lesson_code, 'title' => $lesson?->title],
                    'content' => $this->presenter->publicRef($a->lesson_code, $a->exercise_id, $a->question_id),
                    // « Pas sûr » ou passée : `unsure` ; jamais la réponse tapée.
                    'result' => ($a->unsure || $a->answer === null) ? 'unsure' : ($a->correct ? 'ok' : 'retry'),
                ];
            })->values()->all(),
        ])->values()->all()];
    }
}
