<?php

namespace Tests\Support;

use Stripe\HttpClient\ClientInterface;

/** Le réseau de Stripe, sans réseau : retient chaque appel et répond la forme de l'API. */
class FakeStripeHttp implements ClientInterface
{
    /** @var array<int, array{0: string, 1: string, 2: array<string, mixed>}> */
    public array $calls = [];

    public array $prices = [];

    public array $webhooks = [];

    public array $portal = [];

    public array $subscription = [];

    public string $priceId = 'price_neuf';

    public bool $down = false;

    public function request($method, $absUrl, $headers, $params, $hasFile, $apiMode = 'v1', $maxNetworkRetries = null)
    {
        $path = parse_url($absUrl, PHP_URL_PATH);
        $this->calls[] = [$method, $path, $params];
        if ($this->down) {
            return [json_encode(['error' => ['message' => 'en panne', 'type' => 'api_error']]), 500, []];
        }
        $list = fn (array $data) => ['object' => 'list', 'data' => $data, 'has_more' => false, 'url' => $path];

        return [json_encode(match (true) {
            $path === '/v1/prices' && $method === 'get' => $list($this->prices),
            $path === '/v1/prices' => ['id' => $this->priceId, 'object' => 'price'],
            $path === '/v1/checkout/sessions' => ['id' => 'cs_1', 'object' => 'checkout.session', 'url' => 'https://checkout.stripe.com/c/pay/essai'],
            $path === '/v1/billing_portal/sessions' => ['id' => 'bps_1', 'object' => 'billing_portal.session', 'url' => 'https://billing.stripe.com/p/session/essai'],
            $path === '/v1/billing_portal/configurations' => $list($this->portal),
            $path === '/v1/webhook_endpoints' => $list($this->webhooks),
            $path === '/v1/coupons' => ['id' => $params['id'], 'object' => 'coupon'],
            str_ends_with($path, '/balance_transactions') => ['id' => 'cbtxn_1', 'object' => 'customer_balance_transaction'],
            $path === '/v1/account' => ['id' => 'acct_1', 'object' => 'account', 'charges_enabled' => true],
            str_starts_with($path, '/v1/subscriptions/') => $method === 'post' && ($params['cancel_at_period_end'] ?? null) === 'true'
                ? ['cancel_at_period_end' => true] + $this->subscription
                : $this->subscription,
        }), 200, []];
    }

    /** Les paramètres du dernier appel de cette forme, ou null. */
    public function sent(string $method, string $path): ?array
    {
        foreach (array_reverse($this->calls) as [$m, $p, $params]) {
            if ($m === $method && $p === $path) {
                return $params;
            }
        }

        return null;
    }
}
