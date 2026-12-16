<?php

namespace App\Http\Controllers\Family;

use App\Domain\Billing\PaymentGate;
use App\Domain\Billing\ReferralRewardService;
use App\Domain\Family\ReferralService;
use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/** « Inviter une famille » (ReferralService) : le code du parent, son lien, le nombre de familles venues. */
class ParentReferralController extends Controller
{
    public function __construct(private ReferralService $referrals, private ReferralRewardService $rewards, private PaymentGate $gate) {}

    public function show(Request $request): JsonResponse
    {
        return response()->json([
            'success' => true,
            ...$this->referrals->summary($request->user()),
            // Offre ou paiement fermés : aucun montant, rien n'est promis.
            'reward' => $this->rewards->summary($request->user(), $this->gate->isOpen()),
        ]);
    }
}
