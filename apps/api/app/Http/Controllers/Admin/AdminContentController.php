<?php

namespace App\Http\Controllers\Admin;

use App\Domain\Access\AccessTier;
use App\Domain\Admin\ContentService;
use App\Http\Controllers\Controller;
use App\Models\Lesson;
use DomainException;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class AdminContentController extends Controller
{
    public function __construct(private ContentService $content) {}

    public function lessons(Request $request)
    {
        $lessons = $this->content->lessons($request->query());

        return response()->json([
            'success' => true,
            'lessons' => $lessons->through(fn (Lesson $lesson) => $this->serializeLesson($lesson)),
            // Les options du filtre « الوحدة », lues en base.
            'units' => $this->content->lessonUnits($request->query()),
        ]);
    }

    public function lesson(string $code)
    {
        try {
            $lesson = $this->content->lesson($code);
        } catch (DomainException) {
            abort(404);
        }

        return response()->json([
            'success' => true,
            'lesson' => $this->serializeLesson($lesson) + [
                'modules' => $lesson->modules->map(fn ($m) => [
                    'id' => $m->id,
                    'code' => $m->code,
                    'number' => $m->number,
                    'title' => $m->title,
                    'stage' => $m->stage,
                    'estimatedMin' => $m->estimated_min,
                    'difficulty' => $m->difficulty,
                    'teachesLearningPointCodes' => $m->teaches_learning_point_codes,
                    'publicationStatus' => $m->publication_status,
                    'retiredAt' => $m->retired_at,
                ]),
                'exercises' => $lesson->practiceExercises->map(fn ($e) => [
                    'id' => $e->id,
                    'exerciseCode' => $e->exercise_code,
                    'level' => $e->level,
                    'title' => $e->title,
                    'questionCount' => $e->question_count,
                    'publicationStatus' => $e->publication_status,
                    'tier' => $e->tier,
                    'effectiveTier' => AccessTier::effective($e->tier, $e->lesson?->tier),
                    'retiredAt' => $e->retired_at,
                ]),
                'learningPoints' => $lesson->learningPoints->map(fn ($lp) => [
                    'id' => $lp->id,
                    'code' => $lp->code,
                    'title' => $lp->title,
                    'order' => $lp->order,
                ]),
            ],
        ]);
    }

    /** Tous les exercices, toutes leçons confondues. */
    public function exercises(Request $request)
    {
        $exercises = $this->content->exercises($request->query());

        return response()->json([
            'success' => true,
            'exercises' => $exercises->through(fn ($exercise) => [
                'id' => $exercise->id,
                'exerciseCode' => $exercise->exercise_code,
                'level' => $exercise->level,
                'title' => $exercise->title,
                'questionCount' => $exercise->question_count,
                'publicationStatus' => $exercise->publication_status,
                'tier' => $exercise->tier,
                'effectiveTier' => AccessTier::effective($exercise->tier, $exercise->lesson?->tier),
                // Le palier de la LEÇON, pour que la vue transversale sache
                // de quoi un exercice hérite. Sans lui, « Hérité » ne dirait
                // pas hérité de quoi, et l'administrateur devrait ouvrir la
                // leçon pour le savoir.
                'lessonTier' => $exercise->lesson?->tier,
                'lessonCode' => $exercise->lesson?->code,
                'lessonTitle' => $exercise->lesson?->title,
                'grade' => $exercise->lesson?->chapter?->grade?->code,
            ]),
        ]);
    }

    /**
     * Publier / masquer / archiver. Un seul point d'entrée pour les trois
     * niveaux de contenu, donc une seule validation et un seul journal.
     * Sur une leçon, l'état est recopié sur tous ses modules ET ses exercices.
     */
    public function changeStatus(Request $request, string $type, int $id)
    {
        $validated = $request->validate([
            'status' => ['required', Rule::in(Lesson::PUBLICATION_STATUSES)],
        ], [
            'status.in' => 'État de publication inconnu.',
        ]);

        try {
            $result = $this->content->changeStatus($request->user(), $type, $id, $validated['status']);
        } catch (DomainException $e) {
            return response()->json(['success' => false, 'message' => $e->getMessage()], 422);
        }

        return response()->json([
            'success' => true,
            'changed' => $result['changed'],
            'id' => $result['model']->id,
            'publicationStatus' => $result['model']->publication_status,
            // Leçon seulement : les modules et les exercices qui ont suivi.
            ...(isset($result['modules']) ? ['modules' => $result['modules']] : []),
            ...(isset($result['exercises']) ? ['exercises' => $result['exercises']] : []),
        ]);
    }

    /**
     * L'état de TOUTE la banque d'exercices d'une leçon, d'un seul geste.
     * Même forme de réponse que bulkChangeStatus (applied / unchanged /
     * failed) : chaque exercice est traité comme à l'unité.
     */
    public function changeLessonExercisesStatus(Request $request, int $id)
    {
        $validated = $request->validate([
            'status' => ['required', Rule::in(Lesson::PUBLICATION_STATUSES)],
        ], [
            'status.in' => 'État de publication inconnu.',
        ]);

        try {
            $result = $this->content->changeLessonExercisesStatus($request->user(), $id, $validated['status']);
        } catch (DomainException $e) {
            return response()->json(['success' => false, 'message' => $e->getMessage()], 422);
        }

        return response()->json(['success' => true] + $result);
    }

    /** Le palier de toute la banque d'une leçon ; `tier: null` = « comme la leçon ». */
    public function changeLessonExercisesTier(Request $request, int $id)
    {
        $validated = $request->validate([
            'tier' => ['present', 'nullable', Rule::in(AccessTier::TIERS)],
        ], [
            'tier.in' => 'Palier inconnu.',
        ]);

        try {
            $result = $this->content->changeLessonExercisesTier($request->user(), $id, $validated['tier']);
        } catch (DomainException $e) {
            return response()->json(['success' => false, 'message' => $e->getMessage()], 422);
        }

        return response()->json(['success' => true] + $result);
    }

    /**
     * Changer le PALIER commercial — gratuit / payant.
     *
     * Point d'entrée distinct de changeStatus : publication et palier sont
     * deux dimensions indépendantes (voir ContentService::changeTier).
     * `tier: null` n'est valable que pour un exercice, où il signifie
     * « hérite de sa leçon ».
     */
    public function changeTier(Request $request, string $type, int $id)
    {
        $validated = $request->validate([
            'tier' => ['present', 'nullable', Rule::in(AccessTier::TIERS)],
        ], [
            'tier.in' => 'Palier inconnu.',
        ]);

        try {
            $result = $this->content->changeTier($request->user(), $type, $id, $validated['tier']);
        } catch (DomainException $e) {
            return response()->json(['success' => false, 'message' => $e->getMessage()], 422);
        }

        return response()->json([
            'success' => true,
            'changed' => $result['changed'],
            'id' => $result['model']->id,
            'tier' => $result['model']->tier,
            // La publication est renvoyée telle quelle, pour rendre visible
            // qu'elle n'a PAS bougé.
            'publicationStatus' => $result['model']->publication_status,
        ]);
    }

    /**
     * Publier / masquer / archiver PLUSIEURS contenus du même type.
     *
     * Même vocabulaire d'états, même service, même journal que changeStatus() :
     * ce point d'entrée ne fait que lui passer une liste. La seule chose qu'il
     * ajoute est la validation de la LISTE elle-même — un plafond, et des
     * entiers.
     *
     * Répond 200 même quand des contenus ont été refusés : le lot a bien été
     * traité, et le détail par contenu est dans `failed`. Un 422 global
     * effacerait l'information « 23 sur 25 ont marché ».
     */
    public function bulkChangeStatus(Request $request, string $type)
    {
        $validated = $request->validate([
            'ids' => ['required', 'array', 'min:1', 'max:200'],
            'ids.*' => ['required', 'integer', 'min:1'],
            'status' => ['required', Rule::in(Lesson::PUBLICATION_STATUSES)],
        ], [
            'status.in' => 'État de publication inconnu.',
            'ids.max' => 'Un lot ne peut pas dépasser 200 contenus.',
        ]);

        $result = $this->content->bulkChangeStatus(
            $request->user(),
            $type,
            $validated['ids'],
            $validated['status'],
        );

        return response()->json(['success' => true] + $result);
    }

    /**
     * Le PALIER de plusieurs contenus. Jumeau de bulkChangeStatus().
     *
     * Pas de module ici — la route ne l'accepte pas, exactement comme pour le
     * geste unitaire : un module suit le palier de sa leçon.
     */
    public function bulkChangeTier(Request $request, string $type)
    {
        $validated = $request->validate([
            'ids' => ['required', 'array', 'min:1', 'max:200'],
            'ids.*' => ['required', 'integer', 'min:1'],
            'tier' => ['present', 'nullable', Rule::in(AccessTier::TIERS)],
        ], [
            'tier.in' => 'Palier inconnu.',
            'ids.max' => 'Un lot ne peut pas dépasser 200 contenus.',
        ]);

        $result = $this->content->bulkChangeTier(
            $request->user(),
            $type,
            $validated['ids'],
            $validated['tier'],
        );

        return response()->json(['success' => true] + $result);
    }
    private function serializeLesson(Lesson $lesson): array
    {
        return [
            'id' => $lesson->id,
            'code' => $lesson->code,
            'title' => $lesson->title,
            'description' => $lesson->description,
            'grade' => $lesson->chapter?->grade?->code,
            'gradeName' => $lesson->chapter?->grade?->name,
            'chapter' => $lesson->chapter?->code,
            'chapterTitle' => $lesson->chapter?->title,
            // الوحدة du manuel (null pour une leçon hors unité).
            'unit' => $lesson->unit?->code,
            'unitTitle' => $lesson->unit?->title,
            'publicationStatus' => $lesson->publication_status,
            'catalogueStatus' => $lesson->status,
            'tier' => $lesson->tier,
            'durationMinutes' => $lesson->duration_minutes,
            'publishedAt' => $lesson->published_at,
            'archivedAt' => $lesson->archived_at,
            'updatedAt' => $lesson->updated_at,
            'modulesCount' => $lesson->modules_count,
            'exercisesCount' => $lesson->exercises_count,
            // Présent dans la LISTE seulement (withCount) : la banque par état.
            'exerciseStatusCounts' => $lesson->exercises_published_count === null ? null : [
                'published' => (int) $lesson->exercises_published_count,
                'hidden' => (int) $lesson->exercises_hidden_count,
                'draft' => (int) $lesson->exercises_draft_count,
                'archived' => (int) $lesson->exercises_archived_count,
            ],
            'openReportsCount' => $lesson->open_reports_count,
            'studentsCount' => $lesson->students_count,
        ];
    }
}
