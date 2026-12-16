<?php

namespace App\Domain\Billing;

/**
 * Ce qu'un fournisseur sait faire HORS abonnement : encaisser une seule fois (un accès jusqu'à une date, les places d'un
 * groupe) et créditer un client (la réduction d'un parrain, déduite de son prochain prélèvement). À part de
 * PaymentProvider : un fournisseur qui ne sait qu'abonner reste un fournisseur.
 */
interface OneOffPayments
{
    /**
     * Ouvre une page de paiement pour UN paiement, sans renouvellement. `$metadata` est posé par NOTRE serveur et
     * revient dans le webhook signé : c'est lui qui dit ce qui a été acheté.
     *
     * @param  array<string, string>  $metadata
     *
     * @throws CheckoutFailedException
     */
    public function createPaymentSession(
        string $productName,
        int $unitCents,
        string $currency,
        int $quantity,
        string $clientReferenceId,
        string $successUrl,
        string $cancelUrl,
        array $metadata,
        ?string $customerId = null,
        ?string $customerEmail = null,
        ?string $idempotencyKey = null,
        int $discountCents = 0,
    ): CheckoutSession;

    /**
     * Le prochain prélèvement de ce client sera diminué d'autant. La clé rend un second appel sans effet.
     *
     * @throws CheckoutFailedException
     */
    public function creditCustomer(string $customerId, int $amountCents, string $currency, string $reason, string $idempotencyKey): void;
}
