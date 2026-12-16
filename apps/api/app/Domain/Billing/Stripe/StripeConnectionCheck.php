<?php

namespace App\Domain\Billing\Stripe;

use App\Models\ProviderEvent;
use Stripe\Exception\ApiErrorException;
use Stripe\StripeClient;

/**
 * « Stripe est-il vraiment prêt ? » — demandé à Stripe lui-même, pas déduit des variables (PaymentGate::providerStatus
 * ne voit que leur présence). Lecture seule : rien n'est créé, aucune valeur secrète ne sort. Le résultat va à
 * l'administrateur, qui le lit avant d'ouvrir le paiement.
 *
 *   account   la clé est acceptée, et le compte peut encaisser
 *   webhook   Stripe prévient CETTE adresse, pour les évènements qui ouvrent et ferment un accès
 *   portal    le portail de facturation est enregistré (sans lui, « Gérer ma carte » échoue)
 */
final class StripeConnectionCheck
{
    /**
     * @param  string  $webhookUrl  l'adresse à laquelle Stripe doit livrer
     * @return array{checks: array<int, array{id: string, ok: bool, reason: ?string}>, webhookUrl: string, events: string[], lastEventAt: ?string}
     */
    public function run(string $webhookUrl): array
    {
        $key = (string) config('services.stripe.secret');
        $client = $key === '' ? null : new StripeClient($key);

        return [
            'checks' => [
                $this->check('account', $client, fn (StripeClient $c) => $c->accounts->retrieve()->charges_enabled === true ? null : (str_contains($key, '_test_') ? 'charges_disabled_test' : 'charges_disabled')),
                $this->check('webhook', $client, fn (StripeClient $c) => $this->webhook($c, $webhookUrl)),
                $this->check('portal', $client, fn (StripeClient $c) => $c->billingPortal->configurations->all(['is_default' => true, 'active' => true, 'limit' => 1])->data === [] ? 'not_saved' : null),
            ],
            'webhookUrl' => $webhookUrl,
            'events' => StripeEventTranslator::HANDLED,
            // La preuve que le secret de signature est le bon : un évènement n'est enregistré que s'il est signé.
            'lastEventAt' => ProviderEvent::where('provider', StripePaymentProvider::NAME)->latest('received_at')->first()?->received_at?->toIso8601String(),
        ];
    }

    /** @return array{id: string, ok: bool, reason: ?string} */
    private function check(string $id, ?StripeClient $client, callable $ask): array
    {
        try {
            $reason = $client === null ? 'no_key' : $ask($client);
        } catch (ApiErrorException $e) {
            $reason = $e->getHttpStatus() === 401 ? 'bad_key' : ($e->getHttpStatus() === 403 ? 'key_not_allowed' : 'unreachable');
        }

        return ['id' => $id, 'ok' => $reason === null, 'reason' => $reason];
    }

    private function webhook(StripeClient $client, string $url): ?string
    {
        // Stripe ne peut pas joindre un ordinateur de développement : `stripe listen` relaie ses messages.
        if (in_array(parse_url($url, PHP_URL_HOST), ['localhost', '127.0.0.1'], true)) {
            return 'local';
        }
        foreach ($client->webhookEndpoints->all(['limit' => 100])->data as $endpoint) {
            if (rtrim((string) $endpoint->url, '/') !== $url) {
                continue;
            }
            if ($endpoint->status !== 'enabled') {
                return 'disabled';
            }
            $events = (array) $endpoint->enabled_events;

            return in_array('*', $events, true) || array_diff(StripeEventTranslator::HANDLED, $events) === [] ? null : 'events_missing';
        }

        return 'not_found';
    }
}
