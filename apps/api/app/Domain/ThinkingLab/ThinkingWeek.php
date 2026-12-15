<?php

namespace App\Domain\ThinkingLab;

use App\Models\ThinkingLabAttempt;
use App\Models\ThinkingLabLesson;
use App\Models\ThinkingLabProgress;
use App\Models\User;
use Carbon\CarbonImmutable;
use DomainException;

/**
 * LA SEMAINE AU LABO DES ÉNIGMES, pour le rapport du dimanche (THINKING_LAB_INTEGRATION_PLAN.md, phase 5) : des
 * COMPTES, rien d'autre. Jamais le texte d'une réponse, d'un brouillon ou d'une rédaction, jamais quelles réponses
 * fausses il a données, jamais quelle énigme : « A student's private answers are never read by a teacher, a school
 * or a parent. »
 *
 * La fenêtre est celle du rapport (ParentReportService::week() : le lundi 00:00 → le lundi suivant 00:00 du fuseau
 * de l'école, passés en UTC). Chaque compte repose sur un instant QUE LA BASE GARDE :
 *
 *   worked          défis avec une tentative (comptée ou non) dans la semaine, ou résolus / appris dans la semaine
 *   solvedAlone     `solved_at` dans la semaine, issue `alone` (aucune clé ouverte)
 *   solvedWithKeys  `solved_at` dans la semaine, issue `keys`
 *   learned         `learned_at` dans la semaine : la séance guidée ouverte après la porte (§6)
 *   tries           tentatives COMPTÉES (`thinking_lab_attempts.counted`) créées dans la semaine
 *   lessonsDone     leçons de méthode dont `done_at` tombe dans la semaine
 *   cards           cartes gagnées dans la semaine : un défi raconté résolu / appris dans la semaine (s'il porte une
 *                   carte), une leçon de méthode finie dans la semaine — la règle de ChallengePresenter::home()
 *
 * Laissés de côté, faute d'un instant gardé : les CLÉS ouvertes dans la semaine (`keys_opened` est un maximum sans
 * date) et le TEMPS de recherche (le labo n'a pas de surface à lui dans study_time_days : /espace/enigmes compte en
 * « other », et first_attempt_at → solved_at est une durée d'horloge, pas de recherche).
 */
class ThinkingWeek
{
    public const KEYS = ['worked', 'solvedAlone', 'solvedWithKeys', 'learned', 'tries', 'lessonsDone', 'cards'];

    public function __construct(private ChallengeRepository $challenges) {}

    /**
     * @return array{worked: int, solvedAlone: int, solvedWithKeys: int, learned: int, tries: int, lessonsDone: int, cards: int}
     */
    public function counts(User $student, CarbonImmutable $from, CarbonImmutable $to): array
    {
        [$a, $b] = [self::at($from), self::at($to)];
        $in = fn (?CarbonImmutable $t) => $t !== null && $t->betweenIncluded($from, $to);

        $progress = ThinkingLabProgress::query()->where('user_id', $student->id)->get(['id', 'challenge_id', 'state', 'outcome', 'solved_at', 'learned_at']);
        $ids = $progress->pluck('id');

        // Les tentatives : seulement leur défi, leur instant et « comptée » — jamais answer_raw, answer_norm ni draft.
        $attempts = $ids->isEmpty() ? collect() : ThinkingLabAttempt::query()
            ->whereIn('progress_id', $ids)->whereBetween('created_at', [$a, $b])
            ->get(['progress_id', 'counted']);

        $solved = $progress->filter(fn ($p) => $p->state === ThinkingLabProgress::SOLVED && $in($p->solved_at));
        $learned = $progress->filter(fn ($p) => $p->state === ThinkingLabProgress::LEARNED && $in($p->learned_at));
        $worked = $attempts->pluck('progress_id')->merge($solved->pluck('id'))->merge($learned->pluck('id'))->unique();

        $lessons = ThinkingLabLesson::query()->where('user_id', $student->id)
            ->whereNotNull('done_at')->whereBetween('done_at', [$a, $b])->pluck('lesson_id');

        return [
            'worked' => $worked->count(),
            'solvedAlone' => $solved->where('outcome', 'alone')->count(),
            'solvedWithKeys' => $solved->where('outcome', 'keys')->count(),
            'learned' => $learned->count(),
            'tries' => $attempts->where('counted', true)->count(),
            'lessonsDone' => $lessons->count(),
            'cards' => $this->cards($solved->merge($learned)->pluck('challenge_id')->all(), $lessons->all()),
        ];
    }

    /**
     * Le rapport : `null` quand tout est à zéro (rien n'apparaît), sinon les comptes et LA ligne.
     *
     * @return array{counts: array<string, int>, line: string}|null
     */
    public function forReport(User $student, CarbonImmutable $from, CarbonImmutable $to): ?array
    {
        $counts = $this->counts($student, $from, $to);
        $line = self::sentence($counts);

        return $line === null ? null : ['counts' => $counts, 'line' => $line];
    }

    /**
     * LA ligne du parent, des comptes non nuls seulement : « Cette semaine au labo des énigmes : 2 énigmes cherchées,
     * 1 trouvée sans aide, 1 leçon de méthode terminée, 1 carte du mathématicien gagnée. » Les essais restent dans
     * les comptes, pas dans la phrase (PARENT_SPACE.md §5 : le courriel ne compte pas les réponses).
     *
     * @param  array<string, int>  $c
     */
    public static function sentence(array $c): ?string
    {
        $n = fn (string $k) => (int) ($c[$k] ?? 0);
        $parts = array_values(array_filter([
            $n('worked') > 0 ? self::count($n('worked'), 'énigme cherchée', 'énigmes cherchées') : null,
            $n('solvedAlone') > 0 ? self::count($n('solvedAlone'), 'trouvée', 'trouvées').' sans aide' : null,
            $n('solvedWithKeys') > 0 ? self::count($n('solvedWithKeys'), 'trouvée', 'trouvées').' avec des indices' : null,
            $n('learned') > 0 ? self::count($n('learned'), 'comprise', 'comprises').' avec la séance guidée' : null,
            $n('lessonsDone') > 0 ? self::count($n('lessonsDone'), 'leçon de méthode terminée', 'leçons de méthode terminées') : null,
            $n('cards') > 0 ? self::count($n('cards'), 'carte du mathématicien gagnée', 'cartes du mathématicien gagnées') : null,
        ]));

        return $parts === [] ? null : "Cette semaine au labo des énigmes\u{00A0}: ".implode(', ', $parts).'.';
    }

    /**
     * @param  list<string>  $challengeIds  résolus ou appris dans la semaine
     * @param  list<string>  $lessonIds  finies dans la semaine
     */
    private function cards(array $challengeIds, array $lessonIds): int
    {
        if ($challengeIds === [] && $lessonIds === []) {
            return 0;
        }
        try {
            $n = 0;
            foreach ($challengeIds as $id) {
                if ((($this->challenges->find($id)['voiced'] ?? null)['after']['card'] ?? null) !== null) {
                    $n++;
                }
            }
            foreach ($this->challenges->lessons() as $l) {
                if (in_array($l['id'], $lessonIds, true) && ($l['card'] ?? null) !== null) {
                    $n++;
                }
            }

            return $n;
        } catch (DomainException) {
            // Pas de contenu sur ce serveur : le rapport ne tombe jamais pour une carte ; on ne la compte pas.
            return 0;
        }
    }

    /** Les colonnes du labo gardent les millisecondes (`Y-m-d H:i:s.v`, UTC) : la borne s'écrit de même. */
    private static function at(CarbonImmutable $t): string
    {
        return $t->utc()->format('Y-m-d H:i:s.v');
    }

    /** « 1 énigme cherchée », « 2 énigmes cherchées » — le nombre et son nom ne se séparent pas. */
    private static function count(int $n, string $one, string $other): string
    {
        return $n."\u{00A0}".($n <= 1 ? $one : $other);
    }
}
