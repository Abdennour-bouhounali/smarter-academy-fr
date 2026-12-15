<?php

namespace App\Domain\ThinkingLab;

use App\Models\ThinkingLabProgress;

/**
 * Un défi RACONTÉ et GUIDÉ à voix haute (`voiced`, THINKING_LAB.md « Voiced challenges », 2026-12-14) : une scène
 * vivante, la présentation de Zéro, la recherche, puis — derrière la porte — la séance où une mathématicienne pense
 * tout haut.
 *
 * Deux frontières, tenues ici et nulle part ailleurs :
 *   - le TEXTE : tout ce qui est sous `after` (la séance, la phrase « trouvé », la carte) porte la réponse ; il ne
 *     quitte le serveur que porte ouverte (ChallengePresenter::replay) ;
 *   - la VOIX : un clip n'est rendu que si sa phrase peut être entendue maintenant par CET élève.
 *
 * L'adresse d'un clip est le hachage de QUI parle et de CE QUI est dit, la phrase étant remplie avec les nombres de
 * l'élève — la même règle que scripts/thinking-lab-voice.mjs, qui fabrique les clips :
 *   <content>/voice/<id>/<z|s>/<16 premiers hex de sha1(qui + "\n" + phrase dite)>.mp3
 */
final class VoicedChallenge
{
    /** Ce que le client reçoit AVANT la porte : la scène, les phrases et le script de la présentation, la recherche. */
    public static function before(array $filled): ?array
    {
        $v = $filled['voiced'] ?? null;
        if (! is_array($v)) {
            return null;
        }
        unset($v['after']);

        return $v;
    }

    /** Ce qui s'ajoute porte ouverte : la séance guidée, ses phrases, la carte. */
    public static function after(array $filled): ?array
    {
        $v = $filled['voiced'] ?? null;

        return is_array($v) ? ($v['after'] ?? null) : null;
    }

    public static function clipHash(string $who, string $spoken): string
    {
        return substr(sha1("{$who}\n{$spoken}"), 0, 16);
    }

    /**
     * La phrase `line` de ce défi REMPLI : qui la dit, ce qui est dit, et si elle se cache derrière la porte.
     *   un nom de `voiced.lines`        avant la porte
     *   un nom de `voiced.after.lines`  porte ouverte seulement
     *   key-<k>                         la clé k, une fois OUVERTE
     *   mistake-<i>                     la réponse « Pas encore » d'une erreur déclarée, une fois COMMISE
     *
     * @return array{who: string, spoken: string, needs: string}|null  needs : open | gate | key:<k> | mistake:<i>
     */
    public static function line(array $filled, string $line): ?array
    {
        $v = $filled['voiced'] ?? null;
        if (! is_array($v)) {
            return null;
        }
        if (preg_match('/^key-([1-9])$/', $line, $m)) {
            $key = $filled['keys'][(int) $m[1] - 1] ?? null;

            return $key ? ['who' => 'z', 'spoken' => $key['text'], 'needs' => 'key:'.$m[1]] : null;
        }
        if (preg_match('/^mistake-(\d{1,2})$/', $line, $m)) {
            $mistake = $filled['mistakes'][(int) $m[1]] ?? null;

            return $mistake ? ['who' => 'z', 'spoken' => $mistake['reply'], 'needs' => 'mistake:'.(int) $m[1]] : null;
        }
        foreach ([['lines', 'open'], ['after', 'gate']] as [$where, $needs]) {
            $l = $where === 'after' ? ($v['after']['lines'][$line] ?? null) : ($v['lines'][$line] ?? null);
            if (is_array($l)) {
                return ['who' => $l['who'], 'spoken' => $l['say'] ?? $l['text'], 'needs' => $needs];
            }
        }

        return null;
    }

    /** Cet élève peut-il entendre cette phrase maintenant ? `$canReplay` : la porte est ouverte pour lui. */
    public static function mayHear(array $found, ?ThinkingLabProgress $p, bool $canReplay): bool
    {
        if ($found['needs'] === 'open' || $canReplay) {
            return true;
        }
        if ($p === null) {
            return false;
        }
        [$kind, $n] = array_pad(explode(':', $found['needs']), 2, '0');

        return match ($kind) {
            'key' => (int) $n <= $p->keys_opened,
            'mistake' => $p->attempts()->where('mistake_index', (int) $n)->exists(),
            default => false,
        };
    }

    /** Le fichier du clip, ou null s'il n'a pas été fabriqué. */
    public static function clipPath(string $challengeId, array $found): ?string
    {
        $path = rtrim((string) config('thinking_lab.content_path'), '/')."/voice/{$challengeId}/{$found['who']}/".self::clipHash($found['who'], $found['spoken']).'.mp3';

        return is_file($path) ? $path : null;
    }
}
