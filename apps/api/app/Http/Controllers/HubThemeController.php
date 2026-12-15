<?php

namespace App\Http\Controllers;

use App\Domain\HubTheme\HubThemeService;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

/** The look of a student's space: his theme, drawn at random the first time (HubThemeService), then his to change. */
class HubThemeController extends Controller
{
    public function __construct(private HubThemeService $themes) {}

    public function show(Request $request)
    {
        $user = $request->user();
        abort_unless($user->isStudent(), 403);

        return response()->json(['success' => true] + $this->themes->forStudent($user));
    }

    public function update(Request $request)
    {
        $user = $request->user();
        abort_unless($user->isStudent(), 403);
        $validated = $request->validate(['theme' => ['required', 'string', Rule::in(HubThemeService::THEMES)]]);

        return response()->json(['success' => true] + $this->themes->choose($user, $validated['theme']));
    }

    /** The owner's table (admin only, by the route's group). */
    public function report(Request $request)
    {
        $days = max(1, min(365, (int) $request->query('days', 28)));

        return response()->json(['success' => true] + $this->themes->report($days));
    }
}
