<?php

namespace App\Http\Controllers\Family;

use App\Domain\Billing\CheckoutFailedException;
use App\Domain\Billing\CheckoutService;
use App\Domain\Billing\SubscriptionManager;
use App\Domain\Family\ParentLinkService;
use App\Http\Controllers\Controller;
use App\Models\User;
use DomainException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/**
 * L'abonnement d'un enfant, payé et géré par son PARENT. Les mêmes services que l'élève (BillingCheckoutController,
 * BillingSubscriptionController) : l'abonnement et l'accès sont ceux de l'enfant, la carte et les reçus ceux du parent.
 * L'enfant est atteint par un LIEN ACTIF et lui seul (404 sinon). Rien ici n'ouvre un accès : le webhook signé le fait.
 */
class ParentBillingController extends Controller
{
    public function __construct(
        private ParentLinkService $links,
        private CheckoutService $checkout,
        private SubscriptionManager $subscriptions,
    ) {}

    public function show(Request $request, int $studentId): JsonResponse
    {
        $child = $this->child($request, $studentId);

        return response()->json([
            'success' => true,
            'plans' => $this->checkout->offers($request->user()),
            'status' => $this->checkout->statusFor($child),
            'billing' => $this->subscriptions->state($child, $request->user()),
        ]);
    }

    public function checkout(Request $request, int $studentId): JsonResponse
    {
        $child = $this->child($request, $studentId);
        $validated = $request->validate(['plan' => ['required', 'string', 'max:64']]);

        return $this->answer(fn () => ['checkoutUrl' => $this->checkout->start($child, $validated['plan'], $request->user())['url']], 201);
    }

    public function portal(Request $request, int $studentId): JsonResponse
    {
        $child = $this->child($request, $studentId);

        return $this->answer(fn () => ['portalUrl' => $this->subscriptions->openPortal($child, $request->user())]);
    }

    public function cancel(Request $request, int $studentId): JsonResponse
    {
        $child = $this->child($request, $studentId);

        return $this->answer(fn () => ['billing' => $this->subscriptions->cancel($child, $request->user())]);
    }

    public function resume(Request $request, int $studentId): JsonResponse
    {
        $child = $this->child($request, $studentId);

        return $this->answer(fn () => ['billing' => $this->subscriptions->resume($child, $request->user())]);
    }

    private function child(Request $request, int $studentId): User
    {
        return $this->links->activeLink($request->user(), $studentId)->student;
    }

    /** Un refus métier se lit (422) ; une panne du fournisseur reste dans le journal (503). */
    private function answer(callable $act, int $status = 200): JsonResponse
    {
        try {
            return response()->json(['success' => true] + $act(), $status);
        } catch (DomainException $e) {
            return response()->json(['success' => false, 'message' => $e->getMessage()], 422);
        } catch (CheckoutFailedException) {
            return response()->json([
                'success' => false,
                'message' => 'Le service de paiement est momentanément indisponible. Réessayez dans quelques instants.',
            ], 503);
        }
    }
}
