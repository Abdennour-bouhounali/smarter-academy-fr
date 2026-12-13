<?php

namespace App\Console\Commands;

use App\Domain\Family\ParentalConsentService;
use Illuminate\Console\Command;

/**
 * L'accord du parent, chaque nuit (PARENT_SPACE.md §2quater) : un rappel au parent au troisième jour, et, au terme de
 * l'attente, la suppression du compte d'un enfant de moins de 15 ans dont le parent n'a pas répondu.
 */
class SweepParentalConsents extends Command
{
    protected $signature = 'smarter:family:consent-sweep';

    protected $description = 'Rappelle les parents qui n’ont pas répondu et supprime les comptes d’enfants restés sans accord.';

    public function handle(ParentalConsentService $consents): int
    {
        $done = $consents->sweep();
        $this->info("Rappels : {$done['reminded']} · comptes supprimés : {$done['erased']} · demandes closes : {$done['expired']}");

        return self::SUCCESS;
    }
}
