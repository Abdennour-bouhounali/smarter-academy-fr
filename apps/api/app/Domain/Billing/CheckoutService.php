<?php

namespace App\Domain\Billing;

use App\Domain\Access\AccessTier;
use App\Domain\Access\EntitlementService;
use App\Domain\Plans\AccessPriceService;
use App\Models\PlanPrice;
use App\Models\Subscription;
use App\Models\User;
use DomainException;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Log;

/**
 * Ouvrir une session de paiement — et rien d'autre.
 *
 * Ce service est un POINT D'ENTRÉE DE PAIEMENT, pas un système de contrôle
 * d'accès. Il n'écrit aucun droit, ne crée aucun abonnement local, ne touche
 * jamais `entitlements`. Tout ce qu'il produit, c'est une URL vers une page
 * hébergée par le fournisseur.
 *
 *     élève → ce service → session chez le fournisseur → (il paie)
 *                                                            ↓
 *                                      webhook signé → phase 5 → droit → accès
 *
 * L'accès s'ouvre au bout de CETTE chaîne-là, jamais ici. Créer une session
 * n'est pas payer, et revenir sur l'URL de succès n'est pas payer non plus.
 *
 * ── Ce que le client peut décider ────────────────────────────────────────
 * Une clé d'offre. C'est tout. Le montant, la devise, la durée, le tarif chez
 * le fournisseur, l'identité de l'élève : tout vient du serveur. Un client qui
 * enverrait `amount: 0` ou un `price_...` de son choix n'obtiendrait rien —
 * ces champs ne sont même pas lus.
 */
class CheckoutService
{
    public function __construct(
        private PlanCatalog $plans,
        private PaymentProviderRegistry $providers,
        private EntitlementService $entitlements,
        private PaymentGate $gate,
        private AccessPriceService $price,
        private ReferralRewardService $referrals,
    ) {}

    /**
     * Ouvre une session de paiement pour CET élève et CETTE offre.
     *
     * @param  User|null  $payer  qui paie : un parent pour son enfant (le contrôleur a vérifié le lien), ou l'élève lui-même
     * @return array{url: string, sessionId: string, plan: string}
     *
     * @throws DomainException si l'offre n'existe pas, n'est pas achetable, ou
     *                         si l'élève ne doit pas s'abonner maintenant.
     * @throws CheckoutFailedException si le fournisseur refuse.
     * @throws PaymentsClosedException si le paiement en ligne est fermé.
     */
    public function start(User $user, string $planKey, ?User $payer = null): array
    {
        $payer ??= $user;

        // ── 0. La plateforme vend-elle ? ─────────────────────────────────
        // Refusé ICI, côté serveur : cacher un bouton n'a jamais protégé rien.
        $this->gate->assertOpen();

        // ── 1. L'offre existe-t-elle, et est-elle vendable ? ─────────────
        // Le catalogue est l'autorité. Une clé inconnue est refusée sans
        // même être journalisée telle quelle : c'est une entrée cliente.
        $offer = $this->price->offer();
        $managed = $offer !== null && $offer['key'] === $planKey;
        if (! $managed && ! $this->plans->purchasable($planKey)) {
            throw new DomainException("Cette offre n'est pas disponible.");
        }

        $plan = $this->plans->find($planKey);

        // Le prix affiché aux visiteurs est celui de l'administration ; le montant débité est celui du fournisseur.
        // Tant qu'ils diffèrent, on ne vend pas : personne ne paie un autre prix que celui qu'il a lu.
        if (! $managed && ! $this->price->matches($plan)) {
            Log::error('Paiement refusé : le tarif du fournisseur n’est pas le prix affiché.', ['plan' => $planKey]);

            throw new DomainException("Cette offre n'est pas disponible.");
        }

        // ── 2. Cet élève doit-il vraiment s'abonner ? ────────────────────
        $this->assertCanSubscribe($user);

        $provider = $this->providers->get(config('billing.provider', 'stripe'));

        // Réutiliser le client déjà connu du fournisseur, s'il y en a un :
        // sinon chaque paiement fabriquerait un client de plus, et
        // l'historique de facturation d'un même élève se disperserait entre
        // plusieurs fiches.
        $customerId = $this->existingCustomerId($user, $payer);
        $discount = $managed ? $this->referrals->discountFor($payer, $offer['price']->amount_cents) : ['cents' => 0, 'rewards' => []];
        $metadata = $discount['rewards'] === [] ? [] : ['rewards' => implode(',', $discount['rewards'])];
        $successUrl = config($payer->isParent() ? 'billing.return_urls.parent_success' : 'billing.return_urls.success');
        $cancelUrl = config($payer->isParent() ? 'billing.return_urls.parent_cancel' : 'billing.return_urls.cancel');

        try {
            $end = $managed ? $offer['price']->accessEnd() : null;
            if ($end !== null) {
                $session = $this->payOnce($provider, $user, $payer, $offer, $end, $discount['cents'], $metadata, $customerId, $successUrl, $cancelUrl);

                return ['url' => $session->url, 'sessionId' => $session->id, 'plan' => $planKey];
            }

            // L'offre de l'administration : son tarif chez le fournisseur est retrouvé ou créé ici, puis retenu sur la
            // version, pour que le webhook reconnaisse l'offre et que chacun garde le prix auquel il s'est abonné.
            $priceId = $managed ? $this->providerPrice($provider, $offer) : $plan['price_id'];

            $session = $provider->createCheckoutSession(
                // Le tarif vient du CATALOGUE. Jamais de la requête.
                priceId: $priceId,
                // Le pont vers le compte local : c'est NOTRE serveur qui pose
                // cette valeur, et c'est ce qui la rend digne de confiance
                // quand le webhook la relira (voir ProviderSubscriptionAdapter).
                clientReferenceId: (string) $user->id,
                successUrl: $successUrl,
                cancelUrl: $cancelUrl,
                customerId: $customerId,
                // Évite à l'élève de ressaisir son adresse. Non autoritaire :
                // l'identité vient de `clientReferenceId`.
                // Jamais un identifiant d'établissement : ce n'est pas une boîte aux lettres, le reçu se perdrait.
                customerEmail: $customerId === null ? $payer->routeNotificationForMail() : null,
                // Un double clic ne doit pas produire deux abonnements. La
                // clé est stable pour un même élève et une même offre sur une
                // courte fenêtre — voir idempotencyKeyFor().
                idempotencyKey: $this->idempotencyKeyFor($user, $planKey, $payer, $priceId.'|'.$discount['cents'].'|'.implode(',', $discount['rewards']), $customerId),
                payerReferenceId: (string) $payer->id,
                discountCents: $discount['cents'],
                metadata: $metadata,
            );
        } catch (CheckoutFailedException $e) {
            // Le message du fournisseur reste dans le journal, jamais dans la
            // réponse : il peut porter de l'interne, et l'élève n'en ferait
            // rien.
            Log::error('Ouverture de session de paiement refusée par le fournisseur.', [
                'user_id' => $user->id,
                'plan' => $planKey,
                'message' => $e->getMessage(),
            ]);

            throw $e;
        }

        Log::info('Session de paiement ouverte.', [
            'user_id' => $user->id,
            'plan' => $planKey,
            'session_id' => $session->id,
        ]);

        // AUCUNE écriture locale. Pas d'abonnement `pending`, pas de droit.
        // Une session ouverte est une intention, pas un fait comptable : si
        // l'élève ferme l'onglet, il ne doit rester aucune trace laissant
        // croire qu'il a commencé à payer.
        return [
            'url' => $session->url,
            'sessionId' => $session->id,
            'plan' => $planKey,
        ];
    }

    /**
     * Cet élève peut-il ouvrir un paiement maintenant ?
     *
     * Le cas intéressant est le troisième : un élève qui a déjà un accès
     * premium par DÉROGATION peut tout de même s'abonner. Sa dérogation est
     * un geste commercial temporaire, pas un abonnement ; lui refuser l'achat
     * parce qu'on lui a offert l'accès un mois serait absurde. On ne fabrique
     * donc pas d'abonnement au motif qu'il a accès, et on ne bloque pas
     * l'achat au même motif.
     *
     * @throws DomainException
     */
    private function assertCanSubscribe(User $user): void
    {
        $subscriptions = $user->subscriptions()->get();

        // Déjà abonné, et l'abonnement court toujours : ne pas en vendre un
        // second. L'élève paierait deux fois la même chose.
        $active = $subscriptions->first(fn (Subscription $s) => in_array($s->status, [
            Subscription::STATUS_ACTIVE,
        ], true) && ($s->ends_at === null || $s->ends_at->isFuture()));

        if ($active !== null) {
            throw new DomainException('Vous êtes déjà abonné.');
        }

        // Résilié mais pas encore terminé : la période payée court encore.
        // Racheter maintenant ferait payer deux fois les mêmes jours. L'élève
        // pourra reprendre un abonnement à l'échéance.
        $stillRunning = $subscriptions->first(
            fn (Subscription $s) => $s->status === Subscription::STATUS_CANCELLED
                && $s->ends_at !== null
                && $s->ends_at->isFuture()
        );

        if ($stillRunning !== null) {
            throw new DomainException(
                'Votre abonnement reste actif jusqu\'au '
                .$stillRunning->ends_at->locale('fr')->isoFormat('D MMMM YYYY')
                .'. Vous pourrez vous réabonner à cette date.'
            );
        }

        // `pending` : un paiement a été entamé sans aboutir. On laisse
        // repasser — une session abandonnée ne doit pas enfermer l'élève
        // dehors, et Stripe abandonne de lui-même les sessions non finies.
        // L'idempotence (côté fournisseur) évite les doublons rapprochés.
    }

    /**
     * Le client déjà connu du fournisseur pour cet élève, s'il existe.
     *
     * Lu depuis `subscriptions.provider_customer_id`, posé par la phase 5 :
     * aucune table de clients n'est introduite. L'association existe déjà,
     * il suffit de la relire.
     */
    private function existingCustomerId(User $user, User $payer): ?string
    {
        return $user->subscriptions()
            ->whereNotNull('provider_customer_id')
            // Le client du fournisseur porte la carte et les factures de celui qui a payé : jamais celles d'un autre.
            ->where(fn ($q) => $payer->is($user)
                ? $q->whereNull('payer_id')->orWhere('payer_id', $user->id)
                : $q->where('payer_id', $payer->id))
            ->orderByDesc('id')
            ->value('provider_customer_id');
    }

    /**
     * La clé d'idempotence d'un paiement.
     *
     * Le problème résolu : l'élève double-clique, ou le réseau rejoue la
     * requête. Deux sessions de paiement, c'est un risque de deux
     * abonnements.
     *
     * La clé est dérivée de l'élève, de l'offre, et d'une FENÊTRE DE TEMPS —
     * pas d'un horodatage exact, qui changerait à chaque milliseconde et ne
     * dédoublonnerait rien. Dix minutes : assez large pour couvrir un
     * double clic et un rejeu réseau, assez courte pour qu'un élève qui
     * revient une heure plus tard obtienne bien une nouvelle session.
     *
     * Elle inclut l'identifiant de l'élève, ce qui rend impossible qu'un
     * client réutilise la session d'un autre : deux élèves ne partagent
     * jamais une clé.
     */
    private function idempotencyKeyFor(User $user, string $planKey, User $payer, string $priceId, ?string $customerId): string
    {
        $window = (int) floor(time() / 600);

        // Tout ce qui change la session change la clé : le fournisseur refuse une même clé avec d'autres paramètres
        // (un prix modifié, un parent qui paie à la place de l'élève dans les dix minutes).
        return 'checkout_'.hash('sha256', "{$user->id}|{$planKey}|{$payer->id}|{$priceId}|{$customerId}|{$window}");
    }

    /**
     * L'accès vendu en UNE fois jusqu'à une date. La fin et la ligne de prix voyagent dans la session, écrites ici : le
     * webhook signé les rend, et l'élève garde cette date même si l'administration change l'offre entre-temps.
     *
     * @param  array{key: string, name: string, price: PlanPrice}  $offer
     * @param  array<string, string>  $metadata
     */
    private function payOnce(PaymentProvider $provider, User $user, User $payer, array $offer, Carbon $end, int $discountCents, array $metadata, ?string $customerId, string $successUrl, string $cancelUrl): CheckoutSession
    {
        if (! $provider instanceof OneOffPayments) {
            throw new CheckoutFailedException('Ce fournisseur n’encaisse pas un paiement unique.');
        }
        $price = $offer['price'];
        // Aucun tarif n'existe chez le fournisseur pour un paiement unique : la ligne se désigne elle-même.
        $reference = "once_{$price->id}";
        if ($price->provider_price_id !== $reference) {
            $price->update(['provider_price_id' => $reference]);
        }

        return $provider->createPaymentSession(
            productName: $offer['name'].', jusqu’au '.$price->access_until->locale('fr')->isoFormat('D MMMM YYYY'),
            unitCents: $price->amount_cents,
            currency: $price->currency,
            quantity: 1,
            clientReferenceId: (string) $user->id,
            successUrl: $successUrl,
            cancelUrl: $cancelUrl,
            metadata: $metadata + [
                'kind' => CompletedCheckout::KIND_ACCESS, 'payer_id' => (string) $payer->id,
                'price' => $reference, 'access_end' => (string) $end->timestamp,
            ],
            customerId: $customerId,
            customerEmail: $customerId === null ? $payer->routeNotificationForMail() : null,
            idempotencyKey: $this->idempotencyKeyFor($user, $offer['key'], $payer, "{$reference}|{$offer['name']}|{$discountCents}|".($metadata['rewards'] ?? ''), $customerId),
            discountCents: $discountCents,
        );
    }

    /** @param  array{key: string, name: string, price: PlanPrice}  $offer */
    private function providerPrice(PaymentProvider $provider, array $offer): string
    {
        $price = $offer['price'];
        $id = $provider->ensurePrice(
            "{$offer['key']}-{$price->billing_interval}-{$price->amount_cents}-".strtolower($price->currency),
            $price->amount_cents,
            $price->currency,
            $price->billing_interval,
            $offer['name'],
        );
        if ($price->provider_price_id !== $id) {
            $price->update(['provider_price_id' => $id]);
        }

        return $id;
    }

    /**
     * Les offres montrées à qui veut payer : celle de l'administration dès qu'un prix est fixé, sinon le catalogue de
     * config/billing.php. Jamais un identifiant du fournisseur.
     *
     * @param  User|null  $payer  qui paierait : sa réduction de parrainage est déjà comptée (`discountCents`)
     * @return array<int, array<string, mixed>>
     */
    public function offers(?User $payer = null): array
    {
        if (! $this->gate->isOpen()) {
            return [];
        }
        $offer = $this->price->offer();
        if ($offer === null) {
            return $this->price->schedule() === null ? $this->plans->publicList() : [];
        }

        return [[
            'key' => $offer['key'],
            'name' => $offer['name'],
            'description' => $offer['description'],
            'purchasable' => true,
            'discountCents' => $payer === null ? 0 : $this->referrals->discountFor($payer, $offer['price']->amount_cents)['cents'],
            ...$this->price->current(),
        ]];
    }

    /**
     * L'état de facturation de cet élève, pour l'interface.
     *
     * Sert à décider ce que montre la page des tarifs : un bouton, ou un
     * état. Ne renvoie AUCUN identifiant du fournisseur — un élève n'a pas
     * besoin de connaître sa référence d'abonnement, et la publier invite à
     * s'en servir.
     *
     * @return array<string, mixed>
     */
    public function statusFor(?User $user): array
    {
        $access = $this->entitlements->summarize($user);

        if ($user === null) {
            return [
                'canSubscribe' => false,
                'reason' => 'authentication_required',
                'access' => $access,
            ];
        }

        if (! $this->gate->isOpen()) {
            return ['canSubscribe' => false, 'reason' => PaymentGate::CLOSED_CODE, 'access' => $access];
        }

        try {
            $this->assertCanSubscribe($user);

            return ['canSubscribe' => true, 'reason' => null, 'access' => $access];
        } catch (DomainException $e) {
            return [
                'canSubscribe' => false,
                'reason' => 'already_subscribed',
                'message' => $e->getMessage(),
                'access' => $access,
            ];
        }
    }

    /** Le palier requis pour le contenu payant — exposé pour les tests. */
    public const PREMIUM_TIER = AccessTier::PREMIUM;
}
