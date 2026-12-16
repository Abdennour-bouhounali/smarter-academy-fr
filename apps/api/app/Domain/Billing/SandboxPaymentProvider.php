<?php

namespace App\Domain\Billing;

/**
 * Un fournisseur de BAC À SABLE — pour vérifier le parcours sans contacter
 * personne.
 *
 * À quoi il sert : éprouver au navigateur la chaîne complète (page des tarifs,
 * bouton, redirection, page de retour) sans clé d'API, sans réseau, et sans le
 * moindre euro. C'est ce que la frontière neutre rend possible : l'application
 * ne sait pas quel fournisseur est branché.
 *
 * ── Ce qu'il n'est PAS ───────────────────────────────────────────────────
 * Il n'ouvre aucun accès, exactement comme le vrai : sa « page de paiement »
 * est une URL qui ramène sur le retour d'annulation. L'accès ne s'ouvre que
 * par un webhook signé, et ce fournisseur en refuse toutes les signatures —
 * il n'est donc pas une porte dérobée.
 *
 * ── Il ne s'active jamais tout seul ──────────────────────────────────────
 * Il faut le demander explicitement (BILLING_PROVIDER=sandbox), et
 * AppServiceProvider refuse de l'enregistrer hors d'un environnement local.
 * Un déploiement de production qui hériterait de cette variable ne
 * l'obtiendrait pas.
 */
class SandboxPaymentProvider implements OneOffPayments, PaymentProvider
{
    public const NAME = 'sandbox';

    public function name(): string
    {
        return self::NAME;
    }

    /**
     * Aucune signature n'est acceptée.
     *
     * Volontaire, et c'est ce qui empêche ce fournisseur de devenir un moyen
     * d'ouvrir un accès : il sait rendre une URL de paiement, jamais accorder
     * un droit.
     */
    public function verifySignature(string $payload, ?string $signature): bool
    {
        return false;
    }

    public function translate(string $payload): TranslatedEvent
    {
        throw new ProviderEventFormatException('Le bac à sable ne traite aucun évènement.');
    }

    /**
     * Une fausse page de paiement : l'URL d'annulation.
     *
     * Le parcours réel s'arrête donc sur « Paiement annulé », ce qui est
     * honnête — rien n'a été payé. Pour éprouver l'activation, on envoie un
     * webhook signé séparément, exactement comme le ferait le vrai
     * fournisseur.
     */
    public function createCheckoutSession(
        string $priceId,
        string $clientReferenceId,
        string $successUrl,
        string $cancelUrl,
        ?string $customerId = null,
        ?string $customerEmail = null,
        ?string $idempotencyKey = null,
        ?string $payerReferenceId = null,
        int $discountCents = 0,
        array $metadata = [],
    ): CheckoutSession {
        return new CheckoutSession(
            id: 'cs_sandbox_'.substr(hash('sha256', $clientReferenceId.$priceId), 0, 16),
            url: $cancelUrl,
            customerId: $customerId,
        );
    }

    /**
     * Le portail du bac à sable : une URL qui ramène simplement l'élève.
     *
     * Il n'y a rien à gérer ici — aucun moyen de paiement, aucune facture.
     * Rendre l'URL de retour permet d'éprouver la redirection du parcours
     * sans prétendre offrir un portail.
     */
    public function createPortalSession(string $customerId, string $returnUrl): PortalSession
    {
        return new PortalSession(url: $returnUrl);
    }

    /**
     * Le bac à sable ne tient aucun abonnement.
     *
     * Refuser est le comportement SÛR : rendre un état fabriqué laisserait
     * croire qu'une résiliation a eu lieu chez un fournisseur, et l'état local
     * refléterait une intention que personne n'honorera jamais.
     */
    public function cancelAtPeriodEnd(string $providerSubscriptionId): ProviderSubscriptionState
    {
        throw new CheckoutFailedException('Le bac à sable ne gère aucun abonnement.');
    }

    public function resumeSubscription(string $providerSubscriptionId): ProviderSubscriptionState
    {
        throw new CheckoutFailedException('Le bac à sable ne gère aucun abonnement.');
    }

    /**
     * Le bac à sable ne connaît aucun abonnement distant : il n'y a rien à
     * relire. `null` — surtout pas une exception, qui rendrait l'évènement
     * indéfiniment rejouable pour une cause qui ne se résoudra jamais.
     */
    public function fetchSubscription(string $providerSubscriptionId): ?ProviderSubscriptionState
    {
        return null;
    }

    public function ensurePrice(string $lookupKey, int $amountCents, string $currency, string $interval, string $productName): string
    {
        return 'price_sandbox_'.substr(hash('sha256', "{$lookupKey}|{$amountCents}|{$currency}|{$interval}"), 0, 16);
    }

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
    ): CheckoutSession {
        return new CheckoutSession(
            id: 'cs_sandbox_'.substr(hash('sha256', $clientReferenceId.$productName.$quantity), 0, 16),
            url: $cancelUrl,
            customerId: $customerId,
        );
    }

    public function creditCustomer(string $customerId, int $amountCents, string $currency, string $reason, string $idempotencyKey): void
    {
        throw new CheckoutFailedException('Le bac à sable ne crédite personne.');
    }
}
