<?php

namespace App\Notifications;

use App\Domain\Family\WeekHeadline;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

/**
 * LE RAPPORT DU DIMANCHE (PARENT_SPACE.md §5 ; maquette docs/reports/mockups/espace-parent.html, écran 6) : la semaine
 * d'UN enfant, écrite pour un parent qui n'a pas le temps. La réponse est déjà dans l'objet ; le corps tient en sept
 * choses, dans cet ordre : UNE phrase, son travail (puis la ligne du labo des énigmes, s'il y a cherché), ce qui est acquis, où il en est pour le brevet, le prochain
 * point, UNE chose à lui dire, la signature. Ouvrir l'espace est facultatif.
 *
 * Jamais un reproche, jamais « faible » : une semaine sans travail est dite telle quelle, et le niveau reste le
 * dernier mesuré. Le temps passé hors de la page n'est plus ici : il reste sur la page de détail.
 */
class ParentWeeklyReportNotification extends Notification
{
    /**
     * @param  array<string, mixed>  $report  ParentReportService::week()
     * @param  array<string, mixed>|null  $readiness  BrevetReadinessService::forStudent()
     */
    public function __construct(private User $student, private array $report, private ?array $readiness = null) {}

    /** @return string[] */
    public function via(object $notifiable): array
    {
        return ['mail'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        $r = $this->report;
        $first = trim((string) ($this->student->first_name ?? '')) ?: trim((string) ($this->student->last_name ?? ''));
        $base = rtrim((string) config('app.frontend_url'), '/');
        $brand = (string) config('app.name');
        $days = (int) $r['time']['activeDays'];
        $lessons = array_slice($r['mastered']['lessons'] ?? [], 0, 3);
        $h = WeekHeadline::forReport($first, $r); // recomputed: the same as the report's `headline`

        $message = (new MailMessage)
            ->subject($h['subject'])
            ->greeting('Bonjour,')
            ->line('**'.$h['verdict'].'**')
            ->line('Semaine '.self::period($r['weekStart'], $r['weekEnd']).'.');

        // Le labo des énigmes (ThinkingWeek) : UNE ligne de comptes, jamais une réponse ; absente quand il n'y a rien fait.
        $thinking = $r['thinking']['line'] ?? null;
        if ($days > 0) {
            $message->line('**Son travail :** '.self::count($days, 'jour', 'jours').' sur 7, '.self::duration((int) $r['time']['studySeconds']).' de vrai travail.'
                .($h['revision'] ? ' '.$h['revision'] : ''));
        } elseif ((int) ($r['sessions']['done'] ?? 0) === 0 && $thinking === null) {
            // Le labo n'est pas une surface d'étude (/espace/enigmes compte en « other ») : s'il y a cherché, on ne dit pas « rien ».
            $message->line('Rien n’a été travaillé cette semaine. Ce qui suit est le dernier niveau mesuré.');
        }
        if ($thinking !== null) {
            $message->line($thinking);
        }
        if ($h['planNote'] !== null) {
            $message->line($h['planNote']);
        }
        if ($lessons !== []) {
            // Les mots du parent : la leçon et un compte, jamais l'énoncé technique d'un savoir-faire.
            $message->line('**Ce qui est acquis cette semaine :**');
            foreach ($lessons as $lesson) {
                $message->line('• '.$lesson['title'].' — '.self::count((int) $lesson['count'], 'point', 'points').' sur '.(int) $lesson['total']);
            }
        }
        foreach ($this->brevetLines() as $line) {
            $message->line($line);
        }

        return $message
            ->line('**Une chose à lui dire :** « '.$h['say'].' »')
            // `/parent` : « Aujourd'hui », la même réponse que ce courriel (apps/web App.jsx).
            ->action('Ouvrir mon espace', $base.'/parent')
            ->line('Pour ne plus recevoir ce courriel : votre espace, puis « Compte ».')
            ->salutation((string) (config('family.report_signature') ?: 'L’équipe '.$brand));
    }

    /** L'objet sans plan (WeekHeadline). */
    public static function subject(string $first, int $days): string
    {
        return WeekHeadline::subject($first, $days);
    }

    /** Avec un plan : « Lina : 2 séances sur 3 cette semaine » (WeekHeadline). */
    public static function sessionsSubject(string $first, int $done, int $total): string
    {
        return WeekHeadline::sessionsSubject($first, $done, $total);
    }

    /**
     * Où il en est pour le brevet, puis LE prochain point. Sans mesure, on le dit ; on ne devine pas.
     *
     * @return string[]
     */
    private function brevetLines(): array
    {
        $summary = $this->readiness['summary'] ?? null;
        if ($summary === null || (int) $summary['total'] === 0) {
            return [];
        }
        if ($summary['ready'] + $summary['almost'] + $summary['to_work'] === 0) {
            return ['**Brevet :** pas encore assez de travail pour mesurer.'];
        }
        $ready = (int) $summary['ready'];
        $lines = ['**Brevet :** '.($ready === 0
            ? 'aucun chapitre n’est encore prêt'
            : self::count($ready, 'chapitre prêt', 'chapitres prêts')).' sur '.$summary['total'].'.'];
        if (($this->readiness['next'] ?? null) !== null) {
            $lines[] = '**Le prochain point :** '.$this->readiness['next']['title'].'.';
        }

        return $lines;
    }

    /** « 1 h 25 min » — lisible dans un courriel, sans dépendre du client. */
    public static function duration(int $seconds): string
    {
        $minutes = intdiv(max(0, $seconds), 60);
        $h = intdiv($minutes, 60);
        $m = $minutes % 60;

        return match (true) {
            $h > 0 && $m === 0 => "{$h} h",
            $h > 0 => "{$h} h {$m} min",
            default => "{$m} min",
        };
    }

    /** « 0 jour », « 1 jour », « 3 jours » — le nombre et son nom ne se séparent pas. */
    private static function count(int $n, string $one, string $other): string
    {
        return $n.' '.($n <= 1 ? $one : $other);
    }

    /** « du lundi 16 au dimanche 22 novembre 2026 » (dates AAAA-MM-JJ du rapport). */
    private static function period(string $from, string $to): string
    {
        $a = CarbonImmutable::parse($from)->locale('fr');
        $b = CarbonImmutable::parse($to)->locale('fr');
        // « lundi 1er » : l'ordinal du premier jour du mois, à la française.
        $day = fn (CarbonImmutable $d) => $d->translatedFormat('l').' '.($d->day === 1 ? '1er' : $d->day);
        $left = $a->month === $b->month ? $day($a) : $day($a).' '.$a->translatedFormat('F');

        return 'du '.$left.' au '.$day($b).' '.$b->translatedFormat('F Y');
    }
}
