<?php

namespace App\Http\Controllers;

use App\Domain\Access\Features\FeatureAccessService;
use App\Domain\Access\Features\FeatureRegistry;
use App\Domain\Compass\CompassError;
use App\Domain\StudyPlan\StudyPlanService;
use App\Models\StudyPlan;
use Closure;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/**
 * LE PLAN de l'élève (YEAR_COMPASS.md §10). Élève seulement (`learner`).
 *
 *   GET  /plan                     le plan : sa semaine, aujourd'hui, les prochains départs, l'année
 *   PUT  /plan                     { minutes?: 5|15|30, weekdays?: [3 jours ISO], test?: { unit, on } | null }
 *   POST /plan/sessions            { minutes? } — commence la séance du jour (un jour de repos aussi)
 *   POST /plan/sessions/done       la marque faite — 409 `plan_point_required` tant qu'un point reste à passer
 *   POST /plan/defer               { to: AAAA-MM-JJ } — la séance manquée part à un jour plus tard de la semaine
 *   POST /plan/controle            { unit, when: tomorrow|soon|next_week, minutes? } — « Contrôle demain ? 15 minutes. » :
 *                                  le contrôle est noté ; `tomorrow` commence aussi la séance du jour sur ce chapitre
 *   POST /plan/controle/ressenti   { feeling: good|medium|bad } — « Ton contrôle, ça s'est passé comment ? » (lui seul)
 */
class StudyPlanController extends Controller
{
    public function __construct(private StudyPlanService $plans, private FeatureAccessService $access) {}

    public function show(Request $request): JsonResponse
    {
        return $this->ok($this->plans->forStudent($request->user()));
    }

    public function update(Request $request): JsonResponse
    {
        $data = $request->validate([
            'minutes' => 'sometimes|integer|in:5,15,30',
            'weekdays' => 'sometimes|array|size:3',
            'weekdays.*' => 'integer|between:1,7|distinct',
            'test' => 'sometimes|nullable|array',
            'test.unit' => 'required_with:test|string|max:80',
            'test.on' => 'required_with:test|date_format:Y-m-d',
        ]);

        return $this->guard(fn () => $this->plans->update($request->user(), $data));
    }

    public function start(Request $request): JsonResponse
    {
        $data = $request->validate(['minutes' => 'sometimes|integer|in:5,15,30']);

        return $this->guard(fn () => $this->plans->start($request->user(), isset($data['minutes']) ? (int) $data['minutes'] : null));
    }

    public function done(Request $request): JsonResponse
    {
        return $this->guard(fn () => $this->plans->done($request->user()));
    }

    public function defer(Request $request): JsonResponse
    {
        $data = $request->validate(['to' => 'required|date_format:Y-m-d']);

        return $this->guard(fn () => $this->plans->defer($request->user(), $data['to']));
    }

    public function controle(Request $request): JsonResponse
    {
        $this->access->ensure($request->user(), FeatureRegistry::TEST_EVE);
        $data = $request->validate([
            'unit' => 'required|string|max:80',
            'when' => 'required|string|in:'.implode(',', array_keys(StudyPlanService::WHEN)),
            'minutes' => 'sometimes|integer|in:5,15,30',
        ]);

        return $this->guard(fn () => $this->plans->controle($request->user(), $data['unit'], $data['when'],
            isset($data['minutes']) ? (int) $data['minutes'] : null));
    }

    public function feeling(Request $request): JsonResponse
    {
        $data = $request->validate(['feeling' => 'required|string|in:'.implode(',', StudyPlan::FEELINGS)]);

        return $this->guard(fn () => $this->plans->feeling($request->user(), $data['feeling']));
    }

    private function ok(array $plan): JsonResponse
    {
        return response()->json(['success' => true, 'plan' => $plan]);
    }

    private function guard(Closure $fn): JsonResponse
    {
        try {
            return $this->ok($fn());
        } catch (CompassError $e) {
            return response()->json(['success' => false, 'code' => $e->errorCode] + $e->extra, $e->status);
        }
    }
}
