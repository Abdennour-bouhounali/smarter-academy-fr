<?php

namespace App\Domain\ThinkingLab;

use App\Models\ThinkingLabProgress;
use App\Models\User;
use Illuminate\Support\Collection;

/**
 * « سُلَّم التحدّيات » — qui peut ouvrir quel numéro (THINKING_LAB.md §5).
 *
 *   - TOUT est ouvert (décision du fondateur, 2026-12-15) : un défi de l'échelle jamais touché est `open`, aucun
 *     n'est jamais `locked` ; l'échelle est rangée par difficulté en îles (le client groupe par `rating`) ;
 *   - aucune limite de défis en cours par défaut : `max_open` vaut 0 (« pas de limite ») ; une valeur non nulle
 *     dans la configuration remet le plafond (GateService le vérifie alors) ;
 *   - la porte de CHAQUE défi (trois tentatives comptées + une journée, les clés) ne change pas.
 *
 * Rien n'est caché que le contenu : le client reçoit des numéros et des états, jamais une tranche.
 */
class LadderService
{
    public function __construct(private ChallengeRepository $challenges) {}

    /** @return Collection<string, ThinkingLabProgress> par challenge_id */
    public function progressOf(User $user): Collection
    {
        return ThinkingLabProgress::query()->where('user_id', $user->id)->get()->keyBy('challenge_id');
    }

    /** @return array<string, string> challenge_id → solved|learned|trying|postponed|open|locked */
    public function statuses(User $user, ?Collection $progress = null): array
    {
        $progress ??= $this->progressOf($user);

        $out = [];
        foreach ($this->challenges->all() as $c) {
            $p = $progress->get($c['id']);
            if (ChallengeRepository::isProgramme($c)) {
                // Hors de l'échelle (son propre écran) : jamais « reporté ».
                $out[$c['id']] = match (true) {
                    $p === null => 'open',
                    $p->state === ThinkingLabProgress::SOLVED => 'solved',
                    $p->state === ThinkingLabProgress::LEARNED => 'learned',
                    default => 'trying',
                };

                continue;
            }
            $out[$c['id']] = match (true) {
                $p === null => 'open',
                $p->state === ThinkingLabProgress::SOLVED => 'solved',
                $p->state === ThinkingLabProgress::LEARNED => 'learned',
                $p->postponed_at !== null => 'postponed',
                default => 'trying',
            };
        }

        return $out;
    }

    public function isReachable(User $user, string $challengeId): bool
    {
        return ($this->statuses($user)[$challengeId] ?? 'locked') !== 'locked';
    }

    /** Les défis ouverts (en cours, non reportés) — ceux qui occupent une place. */
    public function openCount(User $user, ?string $except = null): int
    {
        return ThinkingLabProgress::query()
            ->where('user_id', $user->id)
            ->where('state', ThinkingLabProgress::TRYING)
            ->whereNull('postponed_at')
            ->whereNotIn('challenge_id', $this->challenges->programmeIds())
            ->when($except, fn ($q) => $q->where('challenge_id', '!=', $except))
            ->count();
    }

    /** Le plafond de défis en cours ; 0 = pas de limite (le défaut depuis 2026-12-15). */
    public function maxOpen(): int
    {
        return max(0, (int) config('thinking_lab.max_open', 0));
    }
}
