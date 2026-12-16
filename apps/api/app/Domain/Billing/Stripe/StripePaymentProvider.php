<?php

namespace App\Domain\Billing\Stripe;

use App\Domain\Billing\CheckoutFailedException;
use App\Domain\Billing\CheckoutSession;
use App\Domain\Billing\OneOffPayments;
use App\Domain\Billing\PaymentProvider;
use App\Domain\Billing\PortalSession;
use App\Domain\Billing\ProviderSubscriptionState;
use App\Domain\Billing\TranslatedEvent;
use Illuminate\Support\Facades\Log;
use Stripe\Exception\ApiErrorException;
use Stripe\Exception\SignatureVerificationException;
use Stripe\StripeClient;
use Stripe\Webhook;

/**
 * Stripe — le SEUL fichier de l'application qui importe le SDK.
 *
 * Sa surface est délibérément minuscule : authentifier un corps, le traduire,
 * et ouvrir une session de paiement.
 *
 * Le SEUL appel réseau vers Stripe est `createCheckoutSession`, déclenché par
 * un clic explicite de l'élève. Aucun chemin d'AUTORISATION n'appelle Stripe :
 * le fournisseur est une source de facturation asynchrone, jamais une
 * dépendance d'exécution. Ouvrir une leçon ne doit pas pouvoir échouer parce
 * que Stripe est en panne.
 *
 * ── Le secret ────────────────────────────────────────────────────────────
 * Lu depuis la configuration, donc l'environnement. Jamais en base, jamais
 * dans le code, jamais renvoyé par une API, jamais écrit dans un journal.
 *
 * ── L'absence de secret FERME ────────────────────────────────────────────
 * Sans secret configuré, `verifySignature` renvoie faux — pas vrai. Un
 * environnement mal configuré rejette donc tous les webhooks au lieu de tous
 * les accepter. C'est le sens sûr : le défaut d'une vérification manquante
 * doit être le refus, jamais la confiance.
 */
class StripePaymentProvider implements OneOffPayments, PaymentProvider
{
    public const NAME = 'stripe';

    public function __construct(
        private StripeEventTranslator $translator,
        private ?string $webhookSecret = null,
        /**
         * La clé d'API — utilisée UNIQUEMENT pour ouvrir une session de
         * paiement, jamais sur un chemin d'autorisation. Absente,
         * `createCheckoutSession` refuse proprement : mieux vaut un bouton
         * qui répond « indisponible » qu'un appel qui part sans identité.
         */
        private ?string $apiKey = null,
        /**
         * Tolérance d'horodatage, en secondes. Une signature valide mais
         * ancienne est refusée : sans cette borne, un corps signé intercepté
         * resterait rejouable indéfiniment.
         */
        private int $tolerance = 300,
    ) {}

    public function name(): string
    {
        return self::NAME;
    }

    public function verifySignature(string $payload, ?string $signature): bool
    {
        if ($this->webhookSecret === null || $this->webhookSecret === '' || $signature === null) {
            // Journalisé une fois, sans secret ni corps : une configuration
            // manquante doit se voir, sinon on cherche la panne côté Stripe.
            Log::warning('Webhook Stripe refusé : secret ou signature absents.');

            return false;
        }

        try {
            // La vérification vient du SDK : c'est de la cryptographie à temps
            // constant, on ne la réécrit pas. Elle compare l'empreinte du corps
            // BRUT — d'où l'exigence de ne jamais re-sérialiser.
            Webhook::constructEvent($payload, $signature, $this->webhookSecret, $this->tolerance);

            return true;
        } catch (SignatureVerificationException|\UnexpectedValueException) {
            return false;
        }
    }

    public function translate(string $payload): TranslatedEvent
    {
        return $this->translator->translate($payload);
    }

    /**
     * Ouvre une session de paiement Stripe.
     *
     * LE seul appel sortant de l'application vers Stripe, et il n'a lieu que
     * sur un clic d'élève. Rien dans le chemin d'ouverture d'une leçon ne
     * passe par ici.
     *
     * Le mode `subscription` : Stripe crée et facture l'abonnement, puis
     * émet les évènements que la phase 5 sait déjà traiter. L'application
     * n'a aucun calendrier de facturation à tenir.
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
        if ($this->apiKey === null || $this->apiKey === '') {
            throw new CheckoutFailedException('Aucune clé d\'API Stripe configurée.');
        }

        $params = [
            'mode' => 'subscription',
            // La quantité est imposée : un abonnement, pas dix. Sans cela,
            // rien n'empêcherait une session de facturer plusieurs fois.
            'line_items' => [['price' => $priceId, 'quantity' => 1]],
            'success_url' => $successUrl,
            'cancel_url' => $cancelUrl,
            // LE PONT vers le compte local. Posé par notre serveur, relu par
            // le webhook (voir ProviderSubscriptionAdapter::resolveUser).
            'client_reference_id' => $clientReferenceId,
            // La page de paiement en français, quel que soit le navigateur.
            'locale' => 'fr',
        ];

        if ($payerReferenceId !== null) {
            $metadata['payer_id'] = $payerReferenceId;
        }

        return $this->openSession($params, $metadata, $customerId, $customerEmail, $idempotencyKey, $discountCents, 'eur');
    }

    /**
     * Voir OneOffPayments. La carte seule (Apple Pay et Google Pay compris) : un moyen dont l'argent arrive des jours
     * plus tard demanderait un évènement de plus. Le reçu part à l'adresse de celui qui paie.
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
    ): CheckoutSession {
        $params = [
            'mode' => 'payment',
            'payment_method_types' => ['card'],
            'line_items' => [[
                'price_data' => ['currency' => strtolower($currency), 'unit_amount' => $unitCents, 'product_data' => ['name' => $productName]],
                'quantity' => $quantity,
            ]],
            'success_url' => $successUrl,
            'cancel_url' => $cancelUrl,
            'client_reference_id' => $clientReferenceId,
            'locale' => 'fr',
        ];
        if ($customerEmail !== null) {
            $params['payment_intent_data'] = ['receipt_email' => $customerEmail];
        }

        return $this->openSession($params, $metadata, $customerId, $customerEmail, $idempotencyKey, $discountCents, $currency);
    }

    public function creditCustomer(string $customerId, int $amountCents, string $currency, string $reason, string $idempotencyKey): void
    {
        $this->requireKey();
        try {
            // Négatif chez Stripe : une somme que nous devons au client, déduite de sa prochaine facture.
            $this->client()->customers->createBalanceTransaction(
                $customerId,
                ['amount' => -$amountCents, 'currency' => strtolower($currency), 'description' => $reason],
                ['idempotency_key' => $idempotencyKey],
            );
        } catch (ApiErrorException $e) {
            throw new CheckoutFailedException($e->getMessage(), previous: $e);
        }
    }

    /**
     * @param  array<string, mixed>  $params
     * @param  array<string, string>  $metadata
     */
    private function openSession(array $params, array $metadata, ?string $customerId, ?string $customerEmail, ?string $idempotencyKey, int $discountCents, string $currency): CheckoutSession
    {
        $this->requireKey();
        if ($metadata !== []) {
            $params['metadata'] = $metadata;
        }

        // Réutiliser le client existant, sinon pré-remplir l'adresse. Les
        // deux à la fois est refusé par Stripe.
        if ($customerId !== null) {
            $params['customer'] = $customerId;
        } elseif ($customerEmail !== null) {
            $params['customer_email'] = $customerEmail;
        }

        try {
            if ($discountCents > 0) {
                $params['discounts'] = [['coupon' => $this->coupon($discountCents, strtolower($currency))]];
            }
            $session = $this->client()->checkout->sessions->create(
                $params,
                // L'idempotence est celle de Stripe : la même clé rejouée
                // rend LA MÊME session au lieu d'en créer une seconde. Aucun
                // mécanisme local n'est nécessaire, et en inventer un
                // dupliquerait une garantie qui existe déjà.
                $idempotencyKey !== null ? ['idempotency_key' => $idempotencyKey] : [],
            );
        } catch (ApiErrorException $e) {
            // Le message de Stripe reste ici ; l'appelant le journalise et
            // rend à l'élève un message neutre.
            throw new CheckoutFailedException($e->getMessage(), previous: $e);
        }

        if (! is_string($session->url) || $session->url === '') {
            // Stripe a répondu sans URL de redirection : la réponse est
            // inexploitable, et rediriger vers une chaîne vide enverrait
            // l'élève nulle part.
            throw new CheckoutFailedException('Session de paiement sans URL de redirection.');
        }

        return new CheckoutSession(
            id: (string) $session->id,
            url: $session->url,
            customerId: is_string($session->customer) ? $session->customer : null,
        );
    }

    /** Un bon d'un montant donné, pour UN paiement. Son identifiant dit son montant : il n'en existe qu'un par somme. */
    private function coupon(int $cents, string $currency): string
    {
        $id = "reduction-{$cents}-{$currency}";
        try {
            $this->client()->coupons->create([
                'id' => $id, 'amount_off' => $cents, 'currency' => $currency, 'duration' => 'once', 'name' => 'Parrainage',
            ]);
        } catch (ApiErrorException $e) {
            if ($e->getStripeCode() !== 'resource_already_exists') {
                throw $e;
            }
        }

        return $id;
    }

    private function requireKey(): void
    {
        if ($this->apiKey === null || $this->apiKey === '') {
            throw new CheckoutFailedException('Aucune clé d\'API Stripe configurée.');
        }
    }

    /**
     * Le client Stripe, construit à la demande.
     *
     * Pas en propriété : une instance créée au démarrage ferait porter à
     * chaque requête HTTP le coût d'un objet dont la quasi-totalité n'a
     * jamais besoin.
     */
    private function client(): StripeClient
    {
        return new StripeClient($this->apiKey);
    }

    /**
     * Le portail client hébergé — phase 7.
     *
     * Un seul appel sortant, sur clic explicite. `$customerId` a été résolu
     * depuis l'abonnement local de l'élève authentifié : aucune valeur venue
     * du navigateur n'atteint jamais ce paramètre.
     */
    public function createPortalSession(string $customerId, string $returnUrl): PortalSession
    {
        if ($this->apiKey === null || $this->apiKey === '') {
            throw new CheckoutFailedException('Aucune clé d\'API Stripe configurée.');
        }

        try {
            $session = $this->client()->billingPortal->sessions->create([
                'customer' => $customerId,
                'return_url' => $returnUrl,
            ]);
        } catch (ApiErrorException $e) {
            throw new CheckoutFailedException($e->getMessage(), previous: $e);
        }

        if (! is_string($session->url) || $session->url === '') {
            throw new CheckoutFailedException('Session de portail sans URL de redirection.');
        }

        return new PortalSession(url: $session->url);
    }

    /**
     * Programme la résiliation à la fin de la période payée.
     *
     * `cancel_at_period_end = true` chez Stripe : l'abonnement reste ACTIF,
     * et c'est précisément ce qu'on veut — l'élève a payé jusqu'à une date.
     * Une résiliation immédiate (`cancel()`) lui retirerait des jours dus.
     */
    public function cancelAtPeriodEnd(string $providerSubscriptionId): ProviderSubscriptionState
    {
        return $this->updateSubscription($providerSubscriptionId, ['cancel_at_period_end' => true]);
    }

    /** Annule la résiliation programmée — l'abonnement reprend son cours. */
    public function resumeSubscription(string $providerSubscriptionId): ProviderSubscriptionState
    {
        // Le portail client programme une fin de deux façons selon le mode de facturation : `cancel_at_period_end`
        // (classique) ou une date `cancel_at` (flexible, le défaut des versions récentes de l'API). On efface celle
        // qui est posée ; Stripe refuse les deux dans un même appel.
        $current = $this->rawSubscription($providerSubscriptionId);
        $dated = ($current['cancel_at_period_end'] ?? false) !== true && ($current['cancel_at'] ?? null) !== null;

        return $this->updateSubscription($providerSubscriptionId, $dated ? ['cancel_at' => ''] : ['cancel_at_period_end' => false]);
    }

    /**
     * Relit l'abonnement chez Stripe. Lecture seule, aucun paramètre envoyé.
     *
     * Passe par `fromApiSubscription`, donc par EXACTEMENT la même traduction
     * qu'un webhook : la forme 2025 (période sur `items.data[0]`) est ainsi
     * gérée par le même code, et ne peut pas régresser d'un côté seulement.
     */
    public function fetchSubscription(string $providerSubscriptionId): ?ProviderSubscriptionState
    {
        if ($this->apiKey === null || $this->apiKey === '') {
            throw new CheckoutFailedException('Aucune clé d\'API Stripe configurée.');
        }

        try {
            $subscription = $this->client()->subscriptions->retrieve($providerSubscriptionId);
        } catch (ApiErrorException $e) {
            // Introuvable : ce n'est pas une panne. On le distingue d'une
            // indisponibilité, qui doit rester rejouable.
            if ($e->getHttpStatus() === 404) {
                return null;
            }

            throw new CheckoutFailedException($e->getMessage(), previous: $e);
        }

        return $this->translator->fromApiSubscription($subscription->toArray());
    }

    /** Voir PaymentProvider::ensurePrice. La clé de recherche vit CHEZ Stripe : le mode test et le mode réel ont chacun la leur. */
    public function ensurePrice(string $lookupKey, int $amountCents, string $currency, string $interval, string $productName): string
    {
        if ($this->apiKey === null || $this->apiKey === '') {
            throw new CheckoutFailedException('Aucune clé d\'API Stripe configurée.');
        }
        $currency = strtolower($currency);

        try {
            $found = $this->client()->prices->all(['lookup_keys' => [$lookupKey], 'active' => true, 'limit' => 1])->data[0] ?? null;
            // Un tarif retouché à la main dans Stripe ne porte plus ce montant : on ne le vend pas, on en crée un.
            if ($found !== null && $found->unit_amount === $amountCents && $found->currency === $currency
                && ($found->recurring->interval ?? null) === $interval && ($found->recurring->interval_count ?? 1) === 1) {
                return (string) $found->id;
            }

            return (string) $this->client()->prices->create([
                'currency' => $currency,
                'unit_amount' => $amountCents,
                'recurring' => ['interval' => $interval],
                'lookup_key' => $lookupKey,
                'transfer_lookup_key' => true,
                'product_data' => ['name' => $productName],
            ])->id;
        } catch (ApiErrorException $e) {
            throw new CheckoutFailedException($e->getMessage(), previous: $e);
        }
    }

    /** @return array<string, mixed> */
    private function rawSubscription(string $providerSubscriptionId): array
    {
        if ($this->apiKey === null || $this->apiKey === '') {
            throw new CheckoutFailedException('Aucune clé d\'API Stripe configurée.');
        }

        try {
            return $this->client()->subscriptions->retrieve($providerSubscriptionId)->toArray();
        } catch (ApiErrorException $e) {
            throw new CheckoutFailedException($e->getMessage(), previous: $e);
        }
    }

    /**
     * @param  array<string, mixed>  $params
     */
    private function updateSubscription(string $providerSubscriptionId, array $params): ProviderSubscriptionState
    {
        if ($this->apiKey === null || $this->apiKey === '') {
            throw new CheckoutFailedException('Aucune clé d\'API Stripe configurée.');
        }

        try {
            $subscription = $this->client()->subscriptions->update($providerSubscriptionId, $params);
        } catch (ApiErrorException $e) {
            throw new CheckoutFailedException($e->getMessage(), previous: $e);
        }

        // La MÊME traduction que celle d'un webhook : une réponse d'API et un
        // évènement décrivent le même objet, et les lire différemment est la
        // façon dont le défaut D1 avait échappé aux tests.
        $state = $this->translator->fromApiSubscription($subscription->toArray());

        if ($state === null) {
            throw new CheckoutFailedException('Réponse d\'abonnement inexploitable.');
        }

        return $state;
    }
}
