<?php

namespace App\Domain\Billing;

use Illuminate\Support\Carbon;

/** Une page de paiement menée au bout ET payée, en types neutres. `metadata` : ce que notre serveur y avait écrit. */
final class CompletedCheckout
{
    /** Ce qui s'achète, dans `metadata.kind`. Absent : un abonnement. */
    public const KIND_ACCESS = 'access';

    public const KIND_GROUP = 'group';

    /** @param  array<string, string>  $metadata */
    public function __construct(
        public readonly string $provider,
        public readonly string $paymentId,
        public readonly int $amountCents,
        public readonly string $currency,
        public readonly array $metadata,
        public readonly ?Carbon $paidAt = null,
    ) {}
}
