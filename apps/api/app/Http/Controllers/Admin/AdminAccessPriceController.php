<?php

namespace App\Http\Controllers\Admin;

use App\Domain\Billing\PaymentGate;
use App\Domain\Plans\AccessPriceService;
use App\Http\Controllers\Controller;
use DomainException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/** Le prix de l'accès complet : le lire et le changer (AccessPriceService). */
class AdminAccessPriceController extends Controller
{
    public function __construct(
        private AccessPriceService $price,
        private PaymentGate $gate,
    ) {}

    public function show(): JsonResponse
    {
        return response()->json(['success' => true, 'accessPrice' => $this->state()]);
    }

    public function update(Request $request): JsonResponse
    {
        $data = $request->validate(['amountCents' => 'required|integer', 'interval' => 'required|string']);

        try {
            $this->price->set($request->user(), (int) $data['amountCents'], $data['interval']);
        } catch (DomainException $e) {
            return response()->json(['success' => false, 'message' => $e->getMessage()], 422);
        }

        return response()->json(['success' => true, 'accessPrice' => $this->state()]);
    }

    /** @return array<string, mixed> */
    private function state(): array
    {
        return [
            'price' => $this->price->current(),
            'paymentsOpen' => $this->gate->isOpen(),
            'subscribers' => $this->price->runningSubscribers(),
            'matchesProvider' => $this->price->matches(config('billing.plans.annual')),
        ];
    }
}
