<?php

namespace Tests\Feature;

use App\Domain\Family\ParentReportService;
use App\Models\User;
use App\Notifications\ActivationCodeIssuedNotification;
use App\Notifications\ParentLinkRevokedNotification;
use App\Notifications\ParentWeeklyReportNotification;
use App\Notifications\ResetPasswordNotification;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Support\Carbon;
use Tests\TestCase;

/**
 * CHAQUE COURRIEL EST FRANÇAIS — sujet, corps, gabarit, de gauche à droite,
 * au « vous », signé du nom configuré (config app.name). Aucune lettre arabe,
 * aucune phrase anglaise du gabarit de Laravel.
 */
class FrenchMailTest extends TestCase
{
    use RefreshDatabase;

    private function render(MailMessage $mail): string
    {
        app()->setLocale('fr');

        return (string) $mail->render();
    }

    private function assertFrench(MailMessage $mail, string $subject): string
    {
        $html = $this->render($mail);

        $this->assertSame($subject, $mail->subject);
        $this->assertDoesNotMatchRegularExpression('/\p{Arabic}/u', $mail->subject.$html);
        $this->assertStringContainsString('lang="fr"', $html);
        $this->assertStringNotContainsString('rtl', $html);
        $this->assertStringNotContainsString('Regards', $html);
        $this->assertStringNotContainsString("If you're having trouble", $html);

        return $html;
    }

    public function test_les_comptes_recoivent_leurs_courriels_en_francais(): void
    {
        $this->assertSame('fr', User::factory()->make()->preferredLocale());
    }

    public function test_le_code_d_activation(): void
    {
        $user = User::factory()->create();
        $mail = (new ActivationCodeIssuedNotification('ABCD-EFGH', 'Élève — accès complet', Carbon::parse('2026-12-01')))->toMail($user);

        $html = $this->assertFrench($mail, 'Votre code d’activation — '.config('app.name'));
        $this->assertStringContainsString('ABCD-EFGH', $html);
        $this->assertStringContainsString('1er décembre 2026', $html);
        $this->assertStringContainsString('L’équipe '.config('app.name'), $html);
    }

    public function test_le_lien_parent_retire(): void
    {
        $student = User::factory()->create(['role' => User::ROLE_STUDENT, 'first_name' => 'Zoé', 'last_name' => 'Martin']);
        $parent = User::factory()->create(['role' => User::ROLE_PARENT]);
        $mail = (new ParentLinkRevokedNotification($student))->toMail($parent);

        $html = $this->assertFrench($mail, 'Zoé Martin a retiré le lien avec votre compte — '.config('app.name'));
        $this->assertStringContainsString('le vôtre', $html);
        $this->assertStringContainsString(rtrim((string) config('app.frontend_url'), '/').'/parent"', $html);
        $this->assertStringNotContainsString('/wali', $html);
    }

    public function test_le_resume_de_la_semaine(): void
    {
        Carbon::setTestNow(Carbon::parse('2026-11-23 07:00:00', 'UTC')); // un lundi matin à Paris
        $student = User::factory()->create(['role' => User::ROLE_STUDENT, 'first_name' => 'Hugo', 'last_name' => 'Lefèvre']);
        $parent = User::factory()->create(['role' => User::ROLE_PARENT]);
        $report = app(ParentReportService::class)->week($student, 1);
        $mail = (new ParentWeeklyReportNotification($student, $report))->toMail($parent);

        // Le rapport du dimanche (2026-12-13) : la réponse est dans l'objet, et une semaine vide est dite sans reproche.
        $html = $this->assertFrench($mail, 'Hugo : pas de travail cette semaine');
        $this->assertStringContainsString('du lundi 16 au dimanche 22 novembre 2026', $html);
        $this->assertStringContainsString('Pas de travail cette semaine.', $html);
        $this->assertStringContainsString('Une chose à lui dire', $html);
        $this->assertStringContainsString(rtrim((string) config('app.frontend_url'), '/').'/parent"', $html);
        $this->assertStringContainsString('L’équipe '.config('app.name'), $html);
        // Le temps passé hors de la page ne part plus dans le courriel (il reste sur la page de détail).
        $this->assertStringNotContainsString('Hors de la plateforme', $html);
        $this->assertStringNotContainsString('/wali', $html);

        // Une semaine de travail, un savoir-faire acquis, des chapitres mesurés : sept choses, dans l'ordre.
        $worked = $report;
        $worked['time']['activeDays'] = 3;
        $worked['time']['studySeconds'] = 2700;
        // Les mots du parent (2026-12-13) : la LEÇON et un compte, jamais l'énoncé technique du savoir-faire.
        $worked['mastered'] = ['count' => 1, 'items' => [['code' => 'x', 'title' => 'Appliquer la propriété de Thalès dans une configuration emboîtée', 'lessonTitle' => 'Calculer une longueur avec Thalès']],
            'lessons' => [['title' => 'Calculer une longueur avec Thalès', 'count' => 1, 'total' => 3]]];
        $readiness = [
            'summary' => ['ready' => 2, 'almost' => 1, 'to_work' => 1, 'not_seen' => 8, 'not_measured' => 1, 'coming' => 0, 'total' => 13],
            'next' => ['unitCode' => 'thales', 'title' => 'Thalès et triangles semblables', 'state' => 'to_work', 'weakPoints' => []],
        ];
        config(['family.report_signature' => 'Karim, professeur de mathématiques']);
        $full = (new ParentWeeklyReportNotification($student, $worked, $readiness))->toMail($parent);
        $text = html_entity_decode(strip_tags($this->assertFrench($full, 'Hugo : 3 jours de travail cette semaine')));
        $order = array_map(fn ($needle) => mb_strpos($text, $needle), [
            'Hugo avance bien.', '3 jours sur 7', 'Calculer une longueur avec Thalès — 1 point sur 3', '2 chapitres prêts sur 13',
            'Thalès et triangles semblables', 'Une chose à lui dire', 'Karim, professeur de mathématiques',
        ]);
        $this->assertNotContains(false, $order, 'une des sept choses manque');
        $sorted = $order;
        sort($sorted);
        $this->assertSame($sorted, $order, 'les sept choses ne sont pas dans l’ordre');
        $this->assertStringNotContainsString('configuration emboîtée', $text, 'l’énoncé technique reste derrière « Voir le détail »');

        // Rien de mesuré : on le dit, on ne devine pas.
        $none = (new ParentWeeklyReportNotification($student, $worked, ['summary' => ['ready' => 0, 'almost' => 0, 'to_work' => 0, 'total' => 13], 'next' => null]))->toMail($parent);
        $this->assertStringContainsString('pas encore assez de travail pour mesurer', $this->assertFrench($none, 'Hugo : 3 jours de travail cette semaine'));
        $this->assertSame("1\u{00A0}h\u{00A0}25\u{00A0}min", ParentWeeklyReportNotification::duration(5100));
        $this->assertSame("4\u{00A0}min", ParentWeeklyReportNotification::duration(240));
    }

    public function test_la_reinitialisation_du_mot_de_passe(): void
    {
        $user = User::factory()->create(['first_name' => 'Léa']);
        $mail = (new ResetPasswordNotification('jeton'))->toMail($user);

        $html = $this->assertFrench($mail, 'Réinitialisez votre mot de passe — '.config('app.name'));
        $this->assertStringContainsString('Bonjour Léa,', $html);
        $this->assertStringContainsString('Choisir un nouveau mot de passe', $html);
        $this->assertStringContainsString(config('mail.contact_address'), $html);
    }

    public function test_l_expediteur_vient_de_la_configuration(): void
    {
        $this->assertSame(config('app.name'), config('mail.from.name'));
    }
}
