<?php

namespace App\Http\Controllers\Admin;

use App\Domain\Admin\SpaceSignalsService;
use App\Domain\Usage\UsageReportService;
use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/** « Usage » (USAGE_TRACKING.md §4) : /api/v1/admin/usage/*, derrière can:admin. Lecture seule. */
class AdminUsageController extends Controller
{
    public function __construct(private UsageReportService $usage) {}

    private function days(Request $request): int
    {
        return max(1, min(365, (int) $request->query('days', 28)));
    }

    private function usage(array $report): JsonResponse
    {
        return response()->json(['success' => true, 'usage' => $report]);
    }

    public function overview(Request $request): JsonResponse
    {
        return $this->usage($this->usage->overview($this->days($request)));
    }

    public function lessons(Request $request): JsonResponse
    {
        return $this->usage($this->usage->lessons($this->days($request)));
    }

    public function lesson(Request $request, string $code): JsonResponse
    {
        $report = $this->usage->lesson($code, $this->days($request));
        abort_if($report === null, 404);

        return $this->usage($report);
    }

    public function activities(Request $request): JsonResponse
    {
        return $this->usage($this->usage->activities($this->days($request)));
    }

    public function rhythm(Request $request): JsonResponse
    {
        return $this->usage($this->usage->rhythm($this->days($request)));
    }

    public function student(Request $request, int $id): JsonResponse
    {
        $student = User::where('role', User::ROLE_STUDENT)->findOrFail($id);

        return $this->usage($this->usage->student($student, $this->days($request)));
    }

    /** Ce qui attend l'administrateur, par espace du panneau : les pastilles de la barre. */
    public function signals(SpaceSignalsService $signals): JsonResponse
    {
        return response()->json(['success' => true, 'signals' => $signals->counts()]);
    }
}
