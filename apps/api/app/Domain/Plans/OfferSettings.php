<?php

namespace App\Domain\Plans;

use App\Domain\Admin\ActivityLogger;
use App\Models\PlatformSetting;
use App\Models\User;
use DomainException;

/**
 * LES OFFRES AUTRES que le prix de l'élève (propriétaire, 2026-12-16) : un groupe d'élèves (une école), un groupe de
 * parents, le parrainage. Fermées tant que l'administrateur ne les ouvre pas. Un groupe se règle en POURCENTAGE du prix
 * de l'élève : sa période et ses étapes de prix le suivent donc toutes seules.
 */
class OfferSettings
{
    public const SCHOOL = 'school';

    public const PARENTS = 'parents';

    public const AUDIENCES = [self::SCHOOL, self::PARENTS];

    public const MAX_SEATS = 1000;

    public function __construct(private ActivityLogger $log) {}

    /**
     * @return array{school: array{open: bool, tiers: list<array{min: int, percent: int}>}, parents: array{open: bool, tiers: list<array{min: int, percent: int}>}, referral: array{open: bool, friendCents: int, referrerCents: int}}
     */
    public function all(): array
    {
        $saved = PlatformSetting::where('key', PlatformSetting::OFFERS_KEY)->first()?->values ?? [];
        $group = fn (string $key) => ['open' => (bool) ($saved[$key]['open'] ?? false), 'tiers' => array_values($saved[$key]['tiers'] ?? [])];

        return [
            self::SCHOOL => $group(self::SCHOOL),
            self::PARENTS => $group(self::PARENTS),
            'referral' => [
                'open' => (bool) ($saved['referral']['open'] ?? false),
                'friendCents' => (int) ($saved['referral']['friendCents'] ?? 0),
                'referrerCents' => (int) ($saved['referral']['referrerCents'] ?? 0),
            ],
        ];
    }

    /**
     * @param  list<array{min: int, percent: int}>  $tiers
     *
     * @throws DomainException
     */
    public function setGroup(User $admin, string $audience, bool $open, array $tiers): void
    {
        $clean = array_map(fn ($t) => ['min' => (int) $t['min'], 'percent' => (int) $t['percent']], array_values($tiers));
        if ($open && $clean === []) {
            throw new DomainException('Ajoutez au moins une réduction avant d’ouvrir cette offre.');
        }
        foreach ($clean as $i => $tier) {
            if ($tier['min'] < 2 || $tier['min'] > self::MAX_SEATS || $tier['percent'] < 1 || $tier['percent'] > 90) {
                throw new DomainException('Une réduction va de 1 à 90 %, à partir de 2 élèves.');
            }
            if ($i > 0 && ($tier['min'] <= $clean[$i - 1]['min'] || $tier['percent'] <= $clean[$i - 1]['percent'])) {
                throw new DomainException('Chaque ligne demande plus d’élèves que la précédente, et donne une plus grande réduction.');
            }
        }
        $this->save($admin, $audience, ['open' => $open, 'tiers' => $clean]);
    }

    /** @throws DomainException */
    public function setReferral(User $admin, bool $open, int $friendCents, int $referrerCents): void
    {
        foreach ([$friendCents, $referrerCents] as $cents) {
            if ($cents < 0 || $cents > 10_000) {
                throw new DomainException('Une réduction de parrainage va de 0 à 100 euros.');
            }
        }
        if ($open && $friendCents + $referrerCents === 0) {
            throw new DomainException('Fixez au moins une des deux réductions avant d’ouvrir le parrainage.');
        }
        $this->save($admin, 'referral', compact('open', 'friendCents', 'referrerCents'));
    }

    /** @param  array<string, mixed>  $value */
    private function save(User $admin, string $key, array $value): void
    {
        $before = $this->all();
        $row = PlatformSetting::firstOrNew(['key' => PlatformSetting::OFFERS_KEY]);
        $row->values = [$key => $value] + ($row->values ?? []);
        $row->updated_by = $admin->id;
        $row->save();
        $this->log->log($admin, ActivityLogger::OFFER_SETTINGS_CHANGED, 'platform_setting', $row->id, [$key => $before[$key]], [$key => $value]);
    }
}
