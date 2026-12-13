<?php

namespace App\Http\Controllers\Family;

use App\Domain\Access\Association\AssociationCodeException;
use App\Domain\Access\Association\AssociationCodeRedemptionService;
use App\Domain\Family\ParentLinkService;
use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/**
 * « J'ai un code » — le parent saisit le code de l'association pour UN de ses enfants
 * (POST /api/v1/parent/association-codes/redeem, derrière can:parent).
 *
 * L'enfant passe par ParentLinkService::activeLink (un lien actif, sinon 404) : un parent n'offre une place qu'à un
 * enfant qui est le sien. L'accord du parent avant 15 ans reste la règle (AssociationCodeRedemptionService).
 */
class ParentAssociationCodeController extends Controller
{
    public function __construct(
        private ParentLinkService $links,
        private AssociationCodeRedemptionService $redemption,
    ) {}

    public function redeem(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'code' => 'required|string|max:40',
            'studentId' => 'required|integer',
        ], [
            'code.required' => 'Tapez le code de l’association.',
            'studentId.required' => 'Choisissez l’enfant.',
        ]);

        $link = $this->links->activeLink($request->user(), (int) $validated['studentId']);

        try {
            $result = $this->redemption->redeem($link->student, $request->user(), $validated['code']);
        } catch (AssociationCodeException $e) {
            return response()->json(['success' => false, 'reason' => $e->reason, 'message' => $e->getMessage()], $e->status);
        }

        return response()->json([
            'success' => true,
            'association' => $result['code']->association_name,
            'accessUntil' => $result['accessUntil'],
            'alreadyCovered' => $result['alreadyCovered'],
            'child' => ['id' => $link->student->id, 'firstName' => $link->student->first_name],
        ]);
    }
}
