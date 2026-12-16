<?php

namespace App\Http\Controllers;

use App\Domain\Billing\PaymentGate;
use App\Domain\Plans\AccessPriceService;
use Illuminate\Http\JsonResponse;

/**
 * « Le paiement en ligne est-il ouvert ? » — public, pour que l'interface sache s'il faut montrer une offre, un prix,
 * un cadenas (PaymentGate). Ouvert, la réponse porte aussi le prix de l'accès complet, celui que l'administration a
 * fixé (null tant qu'il ne l'est pas) ; fermé, tout est gratuit et aucun prix n'est annoncé.
 */
class BillingStatusController extends Controller
{
    public function show(PaymentGate $gate, AccessPriceService $price): JsonResponse
    {
        $open = $gate->isOpen();

        return response()->json(['success' => true, 'open' => $open] + ($open ? ['price' => $price->current()] : []));
    }
}
