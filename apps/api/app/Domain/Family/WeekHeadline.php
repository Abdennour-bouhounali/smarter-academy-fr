<?php

namespace App\Domain\Family;

use Carbon\CarbonImmutable;

/**
 * LA PHRASE DE LA SEMAINE (2026-12-13) — ce que le courriel du dimanche met dans l'objet et en tête, et ce que
 * « Aujourd'hui » affiche en titre (ParentReportService::week() la sert sous `headline`) : un seul calcul, deux
 * écrans, la même réponse. Elle dit la VRAIE semaine d'un seul souffle — les séances du plan ET le travail fait hors
 * d'elles — et « Une chose à lui dire » va toujours dans son sens. Jamais un reproche.
 */
class WeekHeadline
{
    /**
     * @param  array<string, mixed>  $report  ParentReportService::week() (sans `headline`)
     * @return array{case: string, subject: string, verdict: string, planNote: string|null, revision: string|null, say: string}
     */
    public static function forReport(string $first, array $report): array
    {
        $days = (int) ($report['time']['activeDays'] ?? 0);
        $revision = ParentReportService::testRevision($report);
        $h = self::headline($first, $days, $report['sessions'] ?? null, $report['planWeek']['startedOn'] ?? null);
        $acquired = ($report['mastered']['lessons'] ?? []) !== [];

        return $h + [
            'revision' => $revision ? self::revisionSentence($first, $revision['unitTitle']) : null,
            'say' => self::oneThingToSay($h['case'], $days, $acquired, (int) ($report['sessions']['done'] ?? 0), $revision['unitTitle'] ?? null),
        ];
    }

    /**
     * L'objet et LA phrase disent la VRAIE semaine d'un seul souffle : les séances du plan ET le travail fait hors
     * d'elles. Un parent qui ne lit que l'objet sait ; la première phrase ne contredit jamais la suivante.
     *
     * Les cas (`case`) : `plain` (pas de plan, ou un plan qui n'a encore aucune séance prévue cette semaine), `all`
     * (toutes ses séances), `some` (une partie), `outside` (aucune séance mais du travail ailleurs), `none` (rien).
     * Un plan commencé dans la semaine ne compte que ses séances depuis ce jour (`$startedOn`, ParentReportService).
     *
     * @param  array{done: int, total: int}|null  $sessions
     * @return array{case: string, subject: string, verdict: string, planNote: string|null}
     */
    public static function headline(string $first, int $days, ?array $sessions, ?string $startedOn = null): array
    {
        $total = (int) ($sessions['total'] ?? 0);
        $done = (int) ($sessions['done'] ?? 0);
        // Un plan commencé dans la semaine : la phrase le dit d'abord, et ne compte que depuis ce jour.
        $day = $startedOn !== null ? CarbonImmutable::parse($startedOn)->locale('fr')->translatedFormat('l') : null;
        $lead = $day !== null ? "Son plan a commencé {$day}\u{00A0}: " : '';
        $week = $day !== null ? '' : ' cette semaine';

        if ($sessions === null || $total === 0) {
            return [
                'case' => 'plain',
                'subject' => self::subject($first, $days),
                'verdict' => self::verdict($first, $days),
                // Un plan commencé trop tard dans la semaine pour une séance : on le dit, pour que rien ne surprenne dimanche prochain.
                'planNote' => $sessions !== null ? 'Son plan de trois séances par semaine a commencé : ses premières séances sont la semaine prochaine.' : null,
            ];
        }
        $of = "{$done}\u{00A0}sur {$total}";
        if ($done >= $total) {
            return [
                'case' => 'all',
                'subject' => $day !== null
                    ? "{$first}\u{00A0}: ".($total === 1 ? 'sa séance faite' : 'toutes ses séances faites')." depuis {$day}"
                    : self::sessionsSubject($first, $done, $total),
                'verdict' => $lead.$first.' a fait '.($total === 1 ? 'sa séance' : 'toutes ses séances')."{$week} ({$of}).",
                'planNote' => null,
            ];
        }
        if ($done > 0) {
            $sentence = "{$first} a fait ".self::count($done, 'séance', 'séances')." sur {$total}";

            return [
                'case' => 'some',
                'subject' => "{$first}\u{00A0}: ".self::count($done, 'séance', 'séances')." sur {$total}".($day !== null ? " depuis {$day}" : ' cette semaine'),
                'verdict' => $lead.($days > $done
                    ? "{$sentence}, et a travaillé ".self::count($days, 'jour', 'jours').' en tout cette semaine.'
                    : "{$sentence}{$week}."),
                'planNote' => null,
            ];
        }
        if ($days > 0) {
            return [
                'case' => 'outside',
                'subject' => "{$first}\u{00A0}: ".self::count($days, 'jour', 'jours').' de travail cette semaine, hors de ses séances',
                'verdict' => "{$first} a travaillé ".self::count($days, 'jour', 'jours')." cette semaine, en dehors de ses séances prévues (0\u{00A0}sur {$total}"
                    .($day !== null ? " depuis {$day}" : '').').',
                'planNote' => null,
            ];
        }

        return [
            'case' => 'none',
            'subject' => self::subject($first, 0),
            'verdict' => "{$first} n’a pas travaillé cette semaine (0\u{00A0}séance sur {$total}".($day !== null ? " depuis {$day}" : '').').',
            'planNote' => null,
        ];
    }

    /** « Lucas a révisé son contrôle de Thalès et triangles semblables. » */
    public static function revisionSentence(string $first, string $unitTitle): string
    {
        return "{$first} a révisé son contrôle de {$unitTitle}.";
    }

    /** L'objet sans plan : « Lina : 3 jours de travail cette semaine ». */
    public static function subject(string $first, int $days): string
    {
        return $days === 0
            ? "{$first}\u{00A0}: pas de travail cette semaine"
            : "{$first}\u{00A0}: ".self::count($days, 'jour', 'jours').' de travail cette semaine';
    }

    /** Avec un plan, l'objet dit ses séances : « Lina : 2 séances sur 3 cette semaine ». */
    public static function sessionsSubject(string $first, int $done, int $total): string
    {
        return "{$first}\u{00A0}: ".self::count($done, 'séance', 'séances')." sur {$total} cette semaine";
    }

    /** LA phrase sans plan : des mots avant les chiffres. */
    public static function verdict(string $first, int $days): string
    {
        return match (true) {
            $days === 0 => 'Pas de travail cette semaine.',
            $days >= 3 => "{$first} avance bien.",
            default => "{$first} a travaillé ".self::count($days, 'jour', 'jours').' cette semaine.',
        };
    }

    /** UNE phrase bienveillante à dire à l'enfant — jamais un reproche, toujours d'accord avec LA phrase. */
    public static function oneThingToSay(string $case, int $days, bool $acquired, int $done = 0, ?string $revisedUnit = null): string
    {
        if ($revisedUnit !== null) {
            return "J’ai vu que tu as révisé ton contrôle de {$revisedUnit}. C’est comme ça qu’on se prépare.";
        }

        return match (true) {
            $case === 'all' => ($done === 1 ? 'Tu as fait ta séance' : 'Tu as fait toutes tes séances').' cette semaine. Bravo, continue comme ça.',
            $case === 'some' => 'J’ai vu '.($done === 1 ? 'ta séance' : "tes {$done} séances").' cette semaine. On choisit ensemble un moment pour la prochaine ?',
            $case === 'outside' => 'J’ai vu que tu as travaillé '.self::count($days, 'jour', 'jours').' cette semaine. Tes séances sont courtes : on leur trouve un moment ensemble ?',
            $days === 0 => 'Quel moment de la semaine te va le mieux pour un quart d’heure de maths ?',
            $acquired => 'J’ai vu ce que tu as réussi cette semaine en maths. Bravo.',
            $days >= 3 => 'J’ai vu que tu as travaillé '.self::count($days, 'jour', 'jours').' cette semaine. C’est régulier, continue.',
            default => 'J’ai vu ton travail de cette semaine. On ajoute un jour la semaine prochaine ?',
        };
    }

    /** « 0 jour », « 1 jour », « 3 jours » — le nombre et son nom ne se séparent pas. */
    private static function count(int $n, string $one, string $other): string
    {
        return $n.' '.($n <= 1 ? $one : $other);
    }
}
