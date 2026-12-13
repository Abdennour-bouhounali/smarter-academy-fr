<?php

namespace App\Http\Controllers\Family;

use App\Domain\Family\ReferralService;
use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/** « Inviter une famille » (ReferralService) : le code du parent, son lien, le nombre de familles venues. */
class ParentReferralController extends Controller
{
    public function __construct(private ReferralService $referrals) {}

    public function show(Request $request): JsonResponse
    {
        return response()->json([
            'success' => true,
            ...$this->referrals->summary($request->user()),
            // La récompense n'est pas décidée : vide tant que le propriétaire ne l'a pas fixée. Rien n'est promis.
            'rewardCents' => config('family.referral.reward_cents'),
        ]);
    }
}
