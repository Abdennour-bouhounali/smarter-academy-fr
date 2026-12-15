<?php

namespace Tests\Feature;

use App\Domain\Family\FamilyClock;
use App\Domain\Family\ParentReportService;
use App\Domain\ThinkingLab\ThinkingWeek;
use App\Models\ThinkingLabAttempt;
use App\Models\ThinkingLabLesson;
use App\Models\ThinkingLabProgress;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Carbon;
use Tests\Support\ThinkingLabFixtures;
use Tests\TestCase;

/**
 * La semaine au labo des énigmes dans le rapport du dimanche (ThinkingWeek) : des COMPTES dans la fenêtre du rapport
 * (lundi → lundi, fuseau de l'école), jamais une réponse, un brouillon, ni même quelle énigme.
 *
 * Semaine : lundi 7 → dimanche 13 décembre 2026 (Europe/Paris) ; la semaine d'avant : 30 novembre → 6 décembre.
 */
class ThinkingLabParentWeekTest extends TestCase
{
    use RefreshDatabase;
    use ThinkingLabFixtures;

    protected function setUp(): void
    {
        parent::setUp();
        Carbon::setTestNow(Carbon::parse('2026-12-13 18:00', 'Europe/Paris'));
        // tl-voiced (raconté, une carte), tl-twin (sans carte), tl-programme (raconté, une carte), la leçon « scan » (une carte).
        $this->useThinkingLabFixture(voiced: true, space: true);
    }

    protected function tearDown(): void
    {
        Carbon::setTestNow();
        parent::tearDown();
    }

    private static function paris(string $at): CarbonImmutable
    {
        return CarbonImmutable::parse($at, 'Europe/Paris')->utc();
    }

    private function progress(User $u, string $id, array $attrs = []): ThinkingLabProgress
    {
        return ThinkingLabProgress::create(array_merge(['user_id' => $u->id, 'challenge_id' => $id, 'state' => ThinkingLabProgress::TRYING], $attrs));
    }

    private function attempt(ThinkingLabProgress $p, string $at, bool $counted, bool $correct = false, ?string $reason = null): void
    {
        ThinkingLabAttempt::create([
            'progress_id' => $p->id, 'answer_raw' => 'SECRET-ANSWER-'.$p->challenge_id, 'answer_norm' => 'SECRET-NORM',
            'correct' => $correct, 'counted' => $counted, 'reason' => $reason, 'mistake_index' => $correct ? null : 0,
            'draft' => 'SECRET-DRAFT ce que j’ai changé', 'created_at' => self::paris($at),
        ]);
    }

    /** Une semaine pleine, la semaine d'avant, et un autre élève qui ne compte jamais. */
    private function lina(): User
    {
        $lina = User::factory()->create(['role' => User::ROLE_STUDENT, 'grade' => '3e', 'first_name' => 'Lina']);

        $voiced = $this->progress($lina, 'tl-voiced', [
            'state' => ThinkingLabProgress::SOLVED, 'outcome' => 'alone', 'attempts_counted' => 2,
            'first_attempt_at' => self::paris('2026-12-08 17:00'), 'solved_at' => self::paris('2026-12-09 17:30'),
        ]);
        $this->attempt($voiced, '2026-12-08 17:00', true);
        $this->attempt($voiced, '2026-12-09 17:30', true, true);

        $twin = $this->progress($lina, 'tl-twin', ['attempts_counted' => 2, 'keys_opened' => 1, 'first_attempt_at' => self::paris('2026-12-01 18:00')]);
        $this->attempt($twin, '2026-12-01 18:00', true);
        $this->attempt($twin, '2026-12-10 18:00', true);
        $this->attempt($twin, '2026-12-10 18:01', false, false, 'repeat');

        // Appris dans la semaine (la séance guidée), ses essais la semaine d'avant — le lundi 30 novembre à 00:30, Paris.
        $programme = $this->progress($lina, 'tl-programme', [
            'state' => ThinkingLabProgress::LEARNED, 'outcome' => 'learned', 'attempts_counted' => 3,
            'first_attempt_at' => self::paris('2026-11-30 00:30'), 'learned_at' => self::paris('2026-12-11 20:00'),
        ]);
        $this->attempt($programme, '2026-11-30 00:30', true);

        ThinkingLabLesson::create(['user_id' => $lina->id, 'lesson_id' => 'scan', 'stage' => 3, 'done_at' => self::paris('2026-12-12 10:00')]);
        // Une leçon finie la semaine d'avant (hors du contenu : pas de carte comptée), une autre jamais finie.
        ThinkingLabLesson::create(['user_id' => $lina->id, 'lesson_id' => 'gone', 'stage' => 2, 'done_at' => self::paris('2026-12-02 10:00')]);
        ThinkingLabLesson::create(['user_id' => $lina->id, 'lesson_id' => 'half', 'stage' => 1]);

        // Un autre élève, la même semaine : jamais compté pour Lina.
        $other = User::factory()->create(['role' => User::ROLE_STUDENT]);
        $theirs = $this->progress($other, 'tl-voiced', ['state' => ThinkingLabProgress::SOLVED, 'outcome' => 'keys', 'solved_at' => self::paris('2026-12-09 10:00')]);
        $this->attempt($theirs, '2026-12-09 10:00', true, true);
        ThinkingLabLesson::create(['user_id' => $other->id, 'lesson_id' => 'scan', 'stage' => 3, 'done_at' => self::paris('2026-12-09 10:00')]);

        return $lina;
    }

    private function window(int $weeksBack): array
    {
        $start = FamilyClock::weekStart($weeksBack);

        return [$start->utc(), $start->addDays(7)->utc()];
    }

    public function test_counts_follow_the_reports_week_and_only_this_student(): void
    {
        $lina = $this->lina();
        $week = app(ThinkingWeek::class);

        $this->assertSame([
            'worked' => 3, 'solvedAlone' => 1, 'solvedWithKeys' => 0, 'learned' => 1, 'tries' => 3, 'lessonsDone' => 1, 'cards' => 3,
        ], $week->counts($lina, ...$this->window(0)));

        // La semaine d'avant : deux énigmes essayées (dont le lundi 00:30 Paris, dimanche 23:30 UTC), une leçon finie hors contenu.
        $this->assertSame([
            'worked' => 2, 'solvedAlone' => 0, 'solvedWithKeys' => 0, 'learned' => 0, 'tries' => 2, 'lessonsDone' => 1, 'cards' => 0,
        ], $week->counts($lina, ...$this->window(1)));

        $this->assertNull($week->forReport($lina, ...$this->window(3)));
    }

    public function test_the_sentence_says_the_non_zero_counts_with_their_plural(): void
    {
        $this->assertSame(
            "Cette semaine au labo des énigmes\u{00A0}: 3\u{00A0}énigmes cherchées, 1\u{00A0}trouvée sans aide, 1\u{00A0}comprise avec la séance guidée, "
            ."1\u{00A0}leçon de méthode terminée, 3\u{00A0}cartes du mathématicien gagnées.",
            ThinkingWeek::sentence(['worked' => 3, 'solvedAlone' => 1, 'solvedWithKeys' => 0, 'learned' => 1, 'tries' => 3, 'lessonsDone' => 1, 'cards' => 3]),
        );
        $this->assertSame(
            "Cette semaine au labo des énigmes\u{00A0}: 1\u{00A0}énigme cherchée, 1\u{00A0}trouvée avec des indices, 2\u{00A0}leçons de méthode terminées.",
            ThinkingWeek::sentence(['worked' => 1, 'solvedWithKeys' => 1, 'tries' => 4, 'lessonsDone' => 2]),
        );
        // Des essais seuls ne font pas une ligne : le courriel ne compte pas les réponses (PARENT_SPACE.md §5) — mais
        // un essai suppose une énigme cherchée, donc ce cas n'arrive pas par la base.
        $this->assertNull(ThinkingWeek::sentence(array_fill_keys(ThinkingWeek::KEYS, 0)));
        $this->assertNull(ThinkingWeek::sentence([]));
    }

    public function test_the_report_carries_the_line_and_never_an_answer_a_draft_or_a_challenge(): void
    {
        $lina = $this->lina();
        $report = app(ParentReportService::class)->week($lina);

        $this->assertSame(['counts', 'line'], array_keys($report['thinking']));
        $this->assertSame(ThinkingWeek::KEYS, array_keys($report['thinking']['counts']));
        $this->assertStringStartsWith('Cette semaine au labo des énigmes', $report['thinking']['line']);

        $json = json_encode($report, JSON_UNESCAPED_UNICODE);
        foreach (['SECRET', 'tl-voiced', 'tl-twin', 'tl-programme', 'scan', 'LESSON-', 'PROGRAMME-', 'VOICED', 'ce que j’ai changé', 'SECRET-NORM', 'mistake', 'draft'] as $needle) {
            $this->assertStringNotContainsString($needle, $json, "le rapport ne dit jamais « {$needle} »");
        }

        // La semaine d'avant a sa ligne ; une semaine sans rien au labo n'a pas la clé du tout.
        $this->assertSame(2, app(ParentReportService::class)->week($lina, 1)['thinking']['counts']['worked']);
        $this->assertArrayNotHasKey('thinking', app(ParentReportService::class)->week($lina, 3));
        $quiet = User::factory()->create(['role' => User::ROLE_STUDENT]);
        $this->assertArrayNotHasKey('thinking', app(ParentReportService::class)->week($quiet));
    }
}
