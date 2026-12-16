<?php

namespace App\Domain\Usage;

use App\Domain\Family\FamilyClock;
use App\Models\UsagePlaceDay;
use App\Models\UsageSession;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\DB;

/**
 * L'écriture de l'usage (USAGE_TRACKING.md). Appelé par StudyTimeService, dans le MÊME battement et avec la même borne :
 * le détail par lieu ne peut pas dépasser le temps que le serveur a accepté.
 *
 * Un lieu mal formé est ignoré, jamais refusé : le temps de travail du parent ne doit pas se perdre pour un détail.
 */
class UsageRecorder
{
    private const ITEM = '/^[A-Za-z0-9][A-Za-z0-9_-]{0,99}$/';

    private const PART = '/^[A-Za-z0-9][A-Za-z0-9_-]{0,39}$/';

    /**
     * @param  array<int, mixed>  $places  [{space, item, part, active, visits}] tels que le client les envoie
     * @param  float  $ratio  la part du battement que le serveur a acceptée (0..1)
     * @param  int  $activeSeconds  les secondes actives acceptées par ce battement, tous lieux confondus
     */
    public function record(User $student, array $places, float $ratio, int $activeSeconds, ?string $device = null): void
    {
        $this->places($student, $this->clean($places), $ratio, $activeSeconds);
        $this->session($student, $activeSeconds, $device);
    }

    /** @return array<string, array{space: string, item: string, part: string, active: int, visits: int}> */
    private function clean(array $places): array
    {
        $out = [];
        foreach ($places as $p) {
            if (! is_array($p) || ! in_array($p['space'] ?? null, UsagePlaceDay::SPACES, true)) {
                continue;
            }
            $item = $p['item'] ?? '';
            $part = $p['part'] ?? '';
            if (! is_string($item) || ! is_string($part)
                || ($item !== '' && ! preg_match(self::ITEM, $item)) || ($part !== '' && ! preg_match(self::PART, $part))) {
                continue;
            }
            $key = "{$p['space']}|{$item}|{$part}";
            $out[$key] ??= ['space' => $p['space'], 'item' => $item, 'part' => $part, 'active' => 0, 'visits' => 0];
            $out[$key]['active'] += max(0, min(3600, (int) ($p['active'] ?? 0)));
            $out[$key]['visits'] += max(0, min(60, (int) ($p['visits'] ?? 0)));
        }

        return $out;
    }

    private function places(User $student, array $places, float $ratio, int $left): void
    {
        $day = FamilyClock::today();
        $cap = (int) config('family.day_max_seconds', 16 * 3600);
        $room = null;

        foreach ($places as $p) {
            $add = min($left, (int) floor($p['active'] * $ratio));
            if ($add <= 0) {
                continue;
            }
            $left -= $add;
            $row = UsagePlaceDay::query()
                ->where('user_id', $student->id)->where('day', $day)
                ->where('space', $p['space'])->where('item', $p['item'])->where('part', $p['part'])
                ->lockForUpdate()->first();
            if ($row === null) {
                $room ??= (int) config('usage.max_places_per_day', 400)
                    - UsagePlaceDay::query()->where('user_id', $student->id)->where('day', $day)->count();
                if ($room <= 0) {
                    continue;
                }
                $room--;
                $row = new UsagePlaceDay(['user_id' => $student->id, 'day' => $day, 'space' => $p['space'], 'item' => $p['item'], 'part' => $p['part']]);
            }
            $row->active_seconds = min($cap, (int) $row->active_seconds + $add);
            $row->visits = min(5000, (int) $row->visits + $p['visits']);
            $row->save();
        }
    }

    private function session(User $student, int $activeSeconds, ?string $device): void
    {
        // Un onglet oublié (inactif, ailleurs) n'ouvre ni ne prolonge une séance.
        if ($activeSeconds <= 0) {
            return;
        }
        $now = CarbonImmutable::now();
        $session = UsageSession::query()->where('user_id', $student->id)
            ->where('last_at', '>=', $now->subMinutes((int) config('usage.session_gap_minutes', 30)))
            ->orderByDesc('last_at')->lockForUpdate()->first();

        if ($session === null) {
            // Le battement couvre le temps qui vient de passer : la séance a commencé avant lui.
            $session = new UsageSession(['user_id' => $student->id, 'started_at' => $now->subSeconds($activeSeconds), 'active_seconds' => 0]);
        }
        $session->last_at = $now;
        $session->active_seconds += $activeSeconds;
        $session->device ??= in_array($device, UsageSession::DEVICES, true) ? $device : null;
        $session->save();
    }

    /** Efface le détail trop ancien ; rend le nombre de lignes effacées. */
    public function purge(): int
    {
        $before = CarbonImmutable::now()->subMonths(max(1, (int) config('usage.retention_months', 25)));

        return DB::table('usage_place_days')->where('day', '<', $before->toDateString())->delete()
            + DB::table('usage_sessions')->where('last_at', '<', $before)->delete();
    }
}
