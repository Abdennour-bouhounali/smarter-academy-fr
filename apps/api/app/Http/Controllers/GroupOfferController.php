<?php

namespace App\Http\Controllers;

use App\Domain\Billing\CheckoutFailedException;
use App\Domain\Billing\GroupOfferService;
use App\Domain\School\SchoolException;
use DomainException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/** L'achat d'un groupe, vu de l'acheteur : un parent (`/parent/group-offer`) ou un directeur (`/school/group-offer`). */
class GroupOfferController extends Controller
{
    public function __construct(private GroupOfferService $groups) {}

    public function show(Request $request): JsonResponse
    {
        // Le code acheté est rendu en clair à son acheteur : la réponse ne se garde nulle part.
        return response()->json(['success' => true, 'group' => $this->groups->state($request->user())])->header('Cache-Control', 'no-store');
    }

    public function checkout(Request $request): JsonResponse
    {
        $data = $request->validate(['seats' => 'required|integer|min:1']);
        try {
            return response()->json(['success' => true, 'checkoutUrl' => $this->groups->start($request->user(), (int) $data['seats'])], 201);
        } catch (DomainException|SchoolException $e) {
            return response()->json(['success' => false, 'message' => $e->getMessage()], 422);
        } catch (CheckoutFailedException $e) {
            report($e);

            return response()->json(['success' => false, 'message' => 'Le service de paiement est momentanément indisponible. Réessayez dans quelques instants.'], 503);
        }
    }
}
