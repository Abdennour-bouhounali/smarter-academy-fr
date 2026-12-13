<?php

namespace App\Http\Controllers\Admin;

use App\Domain\Access\Association\AssociationCodeAdminService;
use App\Http\Controllers\Controller;
use App\Models\AssociationCode;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/**
 * /api/v1/admin/association-codes — les codes offerts aux associations d'aide aux devoirs : créer, lister, arrêter,
 * relire le code pour la fiche imprimable. Derrière can:admin (le groupe).
 */
class AdminAssociationCodeController extends Controller
{
    public function __construct(private AssociationCodeAdminService $codes) {}

    public function index(): JsonResponse
    {
        return response()->json([
            'success' => true,
            'codes' => AssociationCode::orderByDesc('id')->get()->map(fn ($c) => $this->codes->present($c))->values(),
            'defaultAccessUntil' => AssociationCodeAdminService::DEFAULT_ACCESS_UNTIL,
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'associationName' => 'required|string|min:2|max:120',
            'seats' => 'required|integer|min:1|max:5000',
            'redeemUntil' => 'required|date_format:Y-m-d|after_or_equal:today',
            'accessUntil' => 'nullable|date_format:Y-m-d|after_or_equal:redeemUntil',
        ], [
            'associationName.required' => 'Indiquez le nom de l’association.',
            'seats.required' => 'Indiquez le nombre de places.',
            'seats.min' => 'Au moins une place.',
            'redeemUntil.required' => 'Indiquez la date limite de saisie.',
            'redeemUntil.after_or_equal' => 'La date limite de saisie est passée.',
            'accessUntil.after_or_equal' => 'L’accès doit durer au moins jusqu’à la date limite de saisie.',
        ]);

        $code = $this->codes->create($request->user(), $validated);

        return response()->json(['success' => true, 'code' => $this->codes->present($code, true)], 201)
            ->header('Cache-Control', 'no-store');
    }

    /** Une ligne AVEC le code en clair : la fiche de l'association se réimprime. */
    public function show(int $id): JsonResponse
    {
        $code = AssociationCode::findOrFail($id);

        return response()->json(['success' => true, 'code' => $this->codes->present($code, true)])
            ->header('Cache-Control', 'no-store');
    }

    public function stop(Request $request, int $id): JsonResponse
    {
        $code = $this->codes->stop($request->user(), AssociationCode::findOrFail($id));

        return response()->json(['success' => true, 'code' => $this->codes->present($code)]);
    }
}
