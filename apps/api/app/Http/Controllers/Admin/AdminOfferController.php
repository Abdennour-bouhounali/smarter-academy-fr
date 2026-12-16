<?php

namespace App\Http\Controllers\Admin;

use App\Domain\Billing\PaymentGate;
use App\Domain\Plans\AccessPriceService;
use App\Domain\Plans\OfferSettings;
use App\Http\Controllers\Controller;
use App\Models\AssociationCode;
use App\Models\FamilyReferral;
use DomainException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/** « Offres » : les quatre offres de la plateforme sur une page — l'élève, le groupe d'élèves, le groupe de parents, le parrainage. */
class AdminOfferController extends Controller
{
    public function __construct(
        private AccessPriceService $price,
        private OfferSettings $settings,
        private PaymentGate $gate,
    ) {}

    public function show(): JsonResponse
    {
        return response()->json(['success' => true, 'offers' => $this->state()]);
    }

    public function updateStudent(Request $request): JsonResponse
    {
        $data = $request->validate([
            'name' => 'nullable|string|max:120',
            'amountCents' => 'required|integer',
            'interval' => 'required|string',
            'accessUntil' => 'nullable|date_format:Y-m-d',
            'steps' => 'array|max:5',
            'steps.*.amountCents' => 'required|integer',
            'steps.*.until' => 'required|date_format:Y-m-d',
            'steps.*.places' => 'nullable|integer|min:1|max:100000',
        ]);

        return $this->answer(fn () => $this->price->set(
            $request->user(), (int) $data['amountCents'], $data['interval'], $data['accessUntil'] ?? null, $data['steps'] ?? [], $data['name'] ?? null,
        ));
    }

    public function updateGroup(Request $request, string $audience): JsonResponse
    {
        $data = $request->validate(['open' => 'required|boolean', 'tiers' => 'present|array|max:8', 'tiers.*.min' => 'required|integer', 'tiers.*.percent' => 'required|integer']);

        return $this->answer(fn () => $this->settings->setGroup($request->user(), $audience, $data['open'], $data['tiers']));
    }

    public function updateReferral(Request $request): JsonResponse
    {
        $data = $request->validate(['open' => 'required|boolean', 'friendCents' => 'required|integer', 'referrerCents' => 'required|integer']);

        return $this->answer(fn () => $this->settings->setReferral($request->user(), $data['open'], $data['friendCents'], $data['referrerCents']));
    }

    private function answer(callable $act): JsonResponse
    {
        try {
            $act();
        } catch (DomainException $e) {
            return response()->json(['success' => false, 'message' => $e->getMessage()], 422);
        }

        return response()->json(['success' => true, 'offers' => $this->state()]);
    }

    /** @return array<string, mixed> */
    private function state(): array
    {
        $settings = $this->settings->all();
        $sold = fn (string $audience) => AssociationCode::where('audience', $audience);
        foreach (OfferSettings::AUDIENCES as $audience) {
            $settings[$audience] += [
                'groups' => $sold($audience)->count(),
                'seats' => (int) $sold($audience)->sum('seats'),
                'seatsUsed' => (int) $sold($audience)->sum('seats_used'),
            ];
        }

        return [
            'paymentsOpen' => $this->gate->isOpen(),
            'student' => [
                'schedule' => $this->price->schedule(),
                'price' => $this->price->current(),
                'subscribers' => $this->price->runningSubscribers(),
            ],
            OfferSettings::SCHOOL => $settings[OfferSettings::SCHOOL],
            OfferSettings::PARENTS => $settings[OfferSettings::PARENTS],
            'referral' => $settings['referral'] + [
                'joined' => FamilyReferral::count(),
                'paid' => FamilyReferral::where('state', FamilyReferral::STATE_PAID)->count(),
            ],
        ];
    }
}
