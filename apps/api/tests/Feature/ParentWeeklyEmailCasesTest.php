<?php

namespace Tests\Feature;

use App\Domain\Family\ParentReportService;
use App\Models\Chapter;
use App\Models\CompassSession;
use App\Models\StudyPlan;
use App\Models\StudySession;
use App\Models\StudyTimeDay;
use App\Models\ThinkingLabAttempt;
use App\Models\ThinkingLabLesson;
use App\Models\ThinkingLabProgress;
use App\Models\Unit;
use App\Models\User;
use App\Notifications\ParentWeeklyReportNotification;
use Illuminate\Console\Scheduling\Schedule;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Carbon;
use Illuminate\Support\Str;
use Tests\Support\CommercialFixtures;
use Tests\Support\ThinkingLabFixtures;
use Tests\TestCase;

/**
 * LE RAPPORT DU DIMANCHE dit la VRAIE semaine d'un seul souffle (2026-12-13). Trouvé sur un vrai élève local :
 * l'objet disait « 0 séance sur 3 » et la ligne suivante « 6 jours sur 7, 2 h 34 min de vrai travail » — les deux
 * vrais, et le parent lisait « il n'a rien fait ». Chaque cas a son objet, sa phrase, et « Une chose à lui dire »
 * qui va dans le même sens.
 *
 * Semaine : lundi 7 → dimanche 13 décembre 2026, envoi le dimanche à 18 h ; plan par défaut lundi, mercredi, samedi.
 * `PARENT_EMAIL_DUMP=<dossier>` écrit le HTML de chaque cas dans ce dossier, pour le lire.
 */
class ParentWeeklyEmailCasesTest extends TestCase
{
    use CommercialFixtures;
    use RefreshDatabase;
    use ThinkingLabFixtures;

    private User $parent;

    protected function setUp(): void
    {
        parent::setUp();
        Carbon::setTestNow(Carbon::parse('2026-12-13 18:00', 'Europe/Paris'));
        app()->setLocale('fr');
        $this->parent = User::factory()->create(['role' => User::ROLE_PARENT]);
    }

    protected function tearDown(): void
    {
        Carbon::setTestNow();
        parent::tearDown();
    }

    /** @param  string[]  $studyDays  jours de vrai travail (30 min chacun) */
    private function lucas(array $studyDays, array $doneSessions = [], ?string $checkedOn = '2026-12-01 18:00'): User
    {
        $student = $this->student(['first_name' => 'Lucas', 'last_name' => 'Martin']);
        foreach ($studyDays as $day) {
            StudyTimeDay::create(['user_id' => $student->id, 'day' => $day, 'surface' => 'lesson', 'active_seconds' => 1800]);
        }
        foreach ($doneSessions as $day) {
            StudySession::create(['user_id' => $student->id, 'day' => $day, 'minutes' => 15, 'started_at' => now(), 'done_at' => now()]);
        }
        if ($checkedOn !== null) {
            StudyPlan::create(['user_id' => $student->id, 'weekdays' => StudyPlan::DEFAULT_WEEKDAYS, 'minutes' => 15]);
            CompassSession::create([
                'uuid' => (string) Str::uuid(), 'user_id' => $student->id, 'grade' => '3e', 'school_year' => '2026/2027',
                'pointer_source' => 'student', 'targets' => ['3e.m1.r06'], 'status' => CompassSession::FINISHED,
                'finished_at' => Carbon::parse($checkedOn, 'Europe/Paris'), 'kind' => CompassSession::KIND_CHECK,
            ]);
        }

        return $student;
    }

    /** @return array{subject: string, text: string, html: string} */
    private function mail(User $student, string $case, ?array $report = null): array
    {
        $report ??= app(ParentReportService::class)->week($student);
        $mail = (new ParentWeeklyReportNotification($student, $report))->toMail($this->parent);
        $html = (string) $mail->render();
        if ($dir = getenv('PARENT_EMAIL_DUMP')) {
            @mkdir($dir, 0777, true);
            file_put_contents("{$dir}/{$case}.html", $html);
            file_put_contents("{$dir}/cases.txt", "{$case}\n  objet : {$mail->subject}\n", FILE_APPEND);
        }
        $this->assertStringNotContainsString('#e3342f', strtolower($html), 'pas de rouge');
        $this->assertDoesNotMatchRegularExpression('/\p{Arabic}/u', $mail->subject.$html);

        return ['subject' => $mail->subject, 'text' => html_entity_decode(strip_tags($html)), 'html' => $html];
    }

    public function test_all_sessions_done(): void
    {
        $m = $this->mail($this->lucas(['2026-12-07', '2026-12-09', '2026-12-12'], ['2026-12-07', '2026-12-09', '2026-12-12']), '1-toutes');

        $this->assertSame("Lucas\u{00A0}: 3\u{00A0}séances sur 3 cette semaine", $m['subject']);
        $this->assertStringContainsString("Lucas a fait toutes ses séances cette semaine (3\u{00A0}sur 3).", $m['text']);
        $this->assertStringContainsString('Tu as fait toutes tes séances cette semaine. Bravo', $m['text']);
        $this->assertStringContainsString("1\u{00A0}h\u{00A0}30\u{00A0}min de vrai travail", $m['text']);
        $this->assertSame("2\u{00A0}h", ParentWeeklyReportNotification::duration(7200));
        $this->assertStringNotContainsString('u{00A0}', $m['html']);
    }

    public function test_some_sessions_done_and_more_work_around_them(): void
    {
        $m = $this->mail($this->lucas(['2026-12-07', '2026-12-09', '2026-12-10', '2026-12-11'], ['2026-12-07', '2026-12-09']), '2-une-partie');

        $this->assertSame("Lucas\u{00A0}: 2\u{00A0}séances sur 3 cette semaine", $m['subject']);
        $this->assertStringContainsString("Lucas a fait 2\u{00A0}séances sur 3, et a travaillé 4\u{00A0}jours en tout cette semaine.", $m['text']);
        $this->assertStringContainsString('J’ai vu tes 2 séances cette semaine.', $m['text']);
    }

    public function test_no_session_but_real_work_outside_the_plan_is_said_first(): void
    {
        $days = ['2026-12-07', '2026-12-08', '2026-12-09', '2026-12-10', '2026-12-11', '2026-12-12'];
        $student = $this->lucas($days);
        $m = $this->mail($student, '3-hors-seances');
        // « Aujourd'hui » reçoit la même phrase (week()['headline']).
        $headline = app(ParentReportService::class)->week($student)['headline'];
        $this->assertSame(['outside', "Lucas a travaillé 6\u{00A0}jours cette semaine, en dehors de ses séances prévues (0\u{00A0}sur 3)."], [$headline['case'], $headline['verdict']]);

        $this->assertSame("Lucas\u{00A0}: 6\u{00A0}jours de travail cette semaine, hors de ses séances", $m['subject']);
        $this->assertStringContainsString("Lucas a travaillé 6\u{00A0}jours cette semaine, en dehors de ses séances prévues (0\u{00A0}sur 3).", $m['text']);
        $this->assertStringNotContainsString('Pas de séance', $m['text']);
        $this->assertStringContainsString("6\u{00A0}jours sur 7", $m['text']);
        $this->assertStringContainsString('on leur trouve un moment ensemble ?', $m['text']);
    }

    public function test_no_session_and_no_work(): void
    {
        $m = $this->mail($this->lucas([]), '4-rien');

        $this->assertSame("Lucas\u{00A0}: pas de travail cette semaine", $m['subject']);
        $this->assertStringContainsString("Lucas n’a pas travaillé cette semaine (0\u{00A0}séance sur 3).", $m['text']);
        $this->assertStringContainsString('Rien n’a été travaillé cette semaine.', $m['text']);
        $this->assertStringContainsString('Quel moment de la semaine te va le mieux', $m['text']);
        $this->assertStringNotContainsString('labo des énigmes', $m['text'], 'rien au labo : aucune ligne');
    }

    public function test_a_plan_started_mid_week_counts_only_the_sessions_planned_since(): void
    {
        // La boussole finie jeudi 10 : lundi et mercredi n'étaient pas encore des séances ; samedi l'est, et il l'a faite.
        $student = $this->lucas(['2026-12-07', '2026-12-08', '2026-12-09', '2026-12-10', '2026-12-11', '2026-12-12'], ['2026-12-12'], '2026-12-10 17:00');
        $report = app(ParentReportService::class)->week($student);
        $this->assertSame(['done' => 1, 'total' => 1], $report['sessions']);
        $this->assertSame('2026-12-10', $report['planWeek']['startedOn']);

        $m = $this->mail($student, '5-plan-en-cours-de-semaine', $report);
        $this->assertSame("Lucas\u{00A0}: sa séance faite depuis jeudi", $m['subject']);
        $this->assertStringContainsString("Son plan a commencé jeudi\u{00A0}: Lucas a fait sa séance (1\u{00A0}sur 1).", $m['text']);
        $this->assertStringContainsString('Tu as fait ta séance cette semaine.', $m['text']);

        // Le cas trouvé ce jour-là : le plan commence le dimanche même, aucune séance prévue avant lundi.
        $sunday = $this->lucas(['2026-12-07', '2026-12-08', '2026-12-09', '2026-12-10', '2026-12-11', '2026-12-12'], [], '2026-12-13 10:00');
        $report = app(ParentReportService::class)->week($sunday);
        $this->assertSame(['done' => 0, 'total' => 0], $report['sessions']);
        $m = $this->mail($sunday, '5b-plan-commence-dimanche', $report);
        $this->assertSame("Lucas\u{00A0}: 6\u{00A0}jours de travail cette semaine", $m['subject']);
        $this->assertStringContainsString('Lucas avance bien.', $m['text']);
        $this->assertStringContainsString('ses premières séances sont la semaine prochaine', $m['text']);
        $this->assertStringNotContainsString('0 sur', str_replace("\u{00A0}", ' ', $m['text']));
    }

    public function test_no_plan_keeps_the_old_subject(): void
    {
        $student = $this->lucas(['2026-12-08', '2026-12-10', '2026-12-11', '2026-12-12'], [], null);
        $report = app(ParentReportService::class)->week($student);
        $this->assertArrayNotHasKey('sessions', $report);

        $m = $this->mail($student, '6-sans-plan', $report);
        $this->assertSame("Lucas\u{00A0}: 4\u{00A0}jours de travail cette semaine", $m['subject']);
        $this->assertStringContainsString('Lucas avance bien.', $m['text']);
        $this->assertStringContainsString('C’est régulier, continue.', $m['text']);
    }

    /**
     * LA VEILLE D'UN CONTRÔLE (agent E, « Contrôle demain ») : une séance FAITE dont `reason === 'test'` et son chapitre
     * (`planWeek.items[].unit.title`) — lue par ParentReportService::testRevision, et seulement là.
     */
    public function test_the_test_eve_session_is_said_in_the_email(): void
    {
        $student = $this->lucas(['2026-12-07', '2026-12-09', '2026-12-12'], ['2026-12-07', '2026-12-09', '2026-12-12']);
        $report = app(ParentReportService::class)->week($student);
        $this->assertNull(ParentReportService::testRevision($report));

        $report['planWeek']['items'][1]['reason'] = 'test';
        $report['planWeek']['items'][1]['unit'] = ['code' => 'thales', 'title' => 'Thalès et triangles semblables'];
        $this->assertSame(['unitTitle' => 'Thalès et triangles semblables', 'date' => '2026-12-09'], ParentReportService::testRevision($report));

        $m = $this->mail($student, '7-controle', $report);
        $this->assertStringContainsString('Lucas a révisé son contrôle de Thalès et triangles semblables.', $m['text']);
        $this->assertStringContainsString('J’ai vu que tu as révisé ton contrôle de Thalès et triangles semblables.', $m['text']);

        // Une séance prévue pour un contrôle mais pas faite ne dit rien.
        $report['planWeek']['items'][1]['state'] = 'missed';
        $this->assertNull(ParentReportService::testRevision($report));
    }

    public function test_a_session_on_the_announced_tests_unit_carries_the_reason_test(): void
    {
        $unit = Unit::create(['chapter_id' => Chapter::factory()->create()->id, 'code' => 'thales', 'title' => 'Thalès et triangles semblables', 'order' => 1]);
        $student = $this->lucas(['2026-12-12'], []);
        StudyPlan::where('user_id', $student->id)->update(['test_unit_code' => $unit->code, 'test_on' => '2026-12-14']);
        StudySession::create(['user_id' => $student->id, 'day' => '2026-12-12', 'unit_code' => 'thales', 'minutes' => 15, 'started_at' => now(), 'done_at' => now()]);

        $report = app(ParentReportService::class)->week($student);
        $this->assertSame(['unitTitle' => 'Thalès et triangles semblables', 'date' => '2026-12-12'], ParentReportService::testRevision($report));
    }

    public function test_the_signature_and_the_sunday_six_pm_schedule(): void
    {
        $student = $this->lucas([]);
        config(['family.report_signature' => null]);
        $this->assertStringContainsString('L’équipe '.config('app.name'), $this->mail($student, 'signature-vide')['text']);
        config(['family.report_signature' => 'Karim, professeur de mathématiques']);
        $this->assertStringContainsString('Karim, professeur de mathématiques', $this->mail($student, 'signature-prof')['text']);

        $event = collect(app(Schedule::class)->events())->first(fn ($e) => str_contains((string) $e->command, 'smarter:family:weekly-reports'));
        $this->assertNotNull($event, 'le rapport du dimanche n’est pas planifié');
        $this->assertSame('0 18 * * 0', $event->expression);
        $this->assertSame('Europe/Paris', (string) $event->timezone);
    }

    /** Le labo des énigmes : une énigme trouvée sans aide (essai faux puis juste) et une leçon de méthode finie. */
    private function searched(User $student): void
    {
        $this->useThinkingLabFixture(space: true);
        $p = ThinkingLabProgress::create([
            'user_id' => $student->id, 'challenge_id' => 'tl-second', 'state' => ThinkingLabProgress::SOLVED, 'outcome' => 'alone',
            'attempts_counted' => 2, 'solved_at' => Carbon::parse('2026-12-10 18:05', 'Europe/Paris'),
        ]);
        foreach ([['SECRET-WRONG-ANSWER', false, '2026-12-10 18:00'], ['7777', true, '2026-12-10 18:05']] as [$raw, $correct, $at]) {
            ThinkingLabAttempt::create(['progress_id' => $p->id, 'answer_raw' => $raw, 'correct' => $correct, 'counted' => true,
                'draft' => 'SECRET-DRAFT-TEXT', 'created_at' => Carbon::parse($at, 'Europe/Paris')]);
        }
        ThinkingLabLesson::create(['user_id' => $student->id, 'lesson_id' => 'scan', 'stage' => 3, 'done_at' => Carbon::parse('2026-12-11 17:00', 'Europe/Paris')]);
    }

    public function test_the_thinking_lab_line_follows_the_work_and_never_holds_an_answer(): void
    {
        $student = $this->lucas(['2026-12-07', '2026-12-09'], ['2026-12-07', '2026-12-09']);
        $this->searched($student);
        $m = $this->mail($student, '5-labo');

        $line = "Cette semaine au labo des énigmes\u{00A0}: 1\u{00A0}énigme cherchée, 1\u{00A0}trouvée sans aide, 1\u{00A0}leçon de méthode terminée, 1\u{00A0}carte du mathématicien gagnée.";
        $this->assertStringContainsString($line, $m['text']);
        // Juste après son travail, avant « Une chose à lui dire ».
        $this->assertTrue(mb_strpos($m['text'], "2\u{00A0}jours sur 7") < mb_strpos($m['text'], $line));
        $this->assertTrue(mb_strpos($m['text'], $line) < mb_strpos($m['text'], 'Une chose à lui dire'));
        foreach (['SECRET', '7777', 'tl-second', 'LESSON-CARD'] as $needle) {
            $this->assertStringNotContainsString($needle, $m['html']);
        }
    }

    public function test_a_week_spent_only_in_the_lab_is_not_called_nothing(): void
    {
        // Le labo n'est pas une surface d'étude : aucun jour de travail, mais il a cherché.
        $student = $this->lucas([], [], null);
        $this->searched($student);
        $m = $this->mail($student, '6-labo-seul');

        $this->assertStringContainsString('Cette semaine au labo des énigmes', $m['text']);
        $this->assertStringNotContainsString('Rien n’a été travaillé cette semaine.', $m['text']);
    }
}
