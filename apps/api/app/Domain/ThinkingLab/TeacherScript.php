<?php

namespace App\Domain\ThinkingLab;

/**
 * « Le script » — ce qu'un élève RENCONTRE dans un défi raconté ou une leçon de méthode, servi à l'ENSEIGNANT en
 * entier et sans porte (THINKING_LAB.md « The teacher's read-only preview », phase 5 du plan d'intégration).
 *
 * Il ne lit que le contenu, jamais l'état d'un élève : aucun essai, aucune clé ouverte, aucune étape atteinte. Un défi
 * arrive ici déjà REMPLI avec un jeu de nombres (TeacherPreview) ; les beats restent ceux du fichier, que la page
 * enseignant met en lignes lisibles (web: features/thinkingLab/teacher/scriptRows.js).
 */
final class TeacherScript
{
    /**
     * Le script d'un défi raconté : les trois moments, chaque phrase résolue par `lines`.
     *
     * @param  array  $f  le défi REMPLI (Params::fillChallenge)
     * @return array<string, mixed>|null null pour un défi sans `voiced`
     */
    public static function challenge(array $f): ?array
    {
        $v = $f['voiced'] ?? null;
        if (! is_array($v)) {
            return null;
        }
        $after = is_array($v['after'] ?? null) ? $v['after'] : [];
        $search = is_array($v['search'] ?? null) ? $v['search'] : [];
        $sandbox = $search['sandbox'] ?? null;

        return [
            'scene' => $v['scene']['family'] ?? null,
            // Avant la porte et après : un seul dictionnaire, comme le lecteur de l'élève (VoicedChallenge.jsx).
            'lines' => (object) array_merge($v['lines'] ?? [], $after['lines'] ?? []),
            'presentation' => array_values($v['presentation'] ?? []),
            'search' => [
                'prompt' => $search['prompt'] ?? null,
                'sandbox' => is_array($sandbox) ? ['title' => $sandbox['title'] ?? null, 'done' => $sandbox['done'] ?? null] : null,
                'copy' => array_map(static fn (array $q) => [
                    'title' => $q['title'] ?? null,
                    'beats' => array_values($q['beats'] ?? []),
                    'keep' => $q['keep'] ?? null,
                ], array_values($search['copy'] ?? [])),
                'last' => $search['last'] ?? null,
                'replies' => (object) ($search['replies'] ?? []),
            ],
            'session' => [
                'solved' => $after['solved'] ?? null,
                'thoughts' => self::byThought(array_values($after['session'] ?? []), array_values($after['thoughts'] ?? [])),
                'card' => $after['card'] ?? null,
            ],
            'gate' => self::gate($f),
        ];
    }

    /** La porte de CE défi, en nombres : essais comptés et heures de réflexion (config, jamais l'état d'un élève). */
    public static function gate(array $challenge): array
    {
        $hours = ($challenge['band'] ?? null) === 'primary'
            ? (int) config('thinking_lab.gate.primary_think_hours', 0)
            : (int) config('thinking_lab.gate.think_hours', 24);

        return ['tries' => (int) config('thinking_lab.gate.attempts_to_unlock', 3), 'hours' => $hours];
    }

    /**
     * La séance coupée pensée par pensée : un beat `{thought: i}` ouvre la pensée i (son nom, `thoughts[i]`).
     * Ce qui précède la première pensée forme un groupe sans nom.
     *
     * @return list<array{index: ?int, label: ?string, beats: list<array>}>
     */
    public static function byThought(array $session, array $thoughts): array
    {
        $groups = [];
        $current = null;
        foreach ($session as $beat) {
            if (is_array($beat) && array_key_exists('thought', $beat)) {
                if ($current !== null) {
                    $groups[] = $current;
                }
                $i = (int) $beat['thought'];
                $current = ['index' => $i, 'label' => $thoughts[$i] ?? null, 'beats' => []];

                continue;
            }
            $current ??= ['index' => null, 'label' => null, 'beats' => []];
            $current['beats'][] = $beat;
        }
        if ($current !== null) {
            $groups[] = $current;
        }

        return $groups;
    }

    /** Une leçon de méthode dans la liste de l'enseignant. */
    public static function lessonSummary(array $l): array
    {
        return [
            'id' => $l['id'],
            'order' => $l['order'],
            'letter' => $l['letter'] ?? null,
            'title' => $l['title'],
            'tagline' => $l['tagline'] ?? null,
            'stages' => count($l['stages'] ?? []),
        ];
    }

    /** Une leçon de méthode en entier (elle n'a ni porte ni secret) — sans aucune étape d'élève. */
    public static function lesson(array $l): array
    {
        return array_merge(self::lessonSummary($l), [
            'source' => $l['source'] ?? null,
            'scene' => $l['scene'] ?? null,
            'lines' => (object) ($l['lines'] ?? []),
            'stages' => array_map(static fn (array $s) => ['title' => $s['title'] ?? null, 'beats' => array_values($s['beats'] ?? [])], array_values($l['stages'] ?? [])),
            'card' => $l['card'] ?? null,
        ]);
    }
}
