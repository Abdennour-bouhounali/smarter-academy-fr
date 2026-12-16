<?php

namespace App\Console\Commands;

use App\Domain\Usage\UsageRecorder;
use Illuminate\Console\Command;

/** La garde du détail de l'usage (USAGE_TRACKING.md §5) : `usage.retention_months`, puis effacement. Chaque nuit. */
class PurgeUsage extends Command
{
    protected $signature = 'smarter:usage:purge';

    protected $description = 'Efface le détail du temps par lieu et les séances dont la garde est échue.';

    public function handle(UsageRecorder $usage): int
    {
        $this->info($usage->purge().' ligne(s) d’usage effacée(s).');

        return self::SUCCESS;
    }
}
