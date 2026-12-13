<?php

namespace App\Notifications;

use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

/**
 * LE RAPPORT DU DIMANCHE (PARENT_SPACE.md §5 ; maquette docs/reports/mockups/espace-parent.html, écran 6) : la semaine
 * d'UN enfant, écrite pour un parent qui n'a pas le temps. La réponse est déjà dans l'objet ; le corps tient en sept
 * choses, dans cet ordre : UNE phrase, son travail, ce qui est acquis, où il en est pour le brevet, le prochain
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
        $mastered = array_slice($r['mastered']['items'], 0, 3);

        $sessions = $r['sessions'] ?? null; // le plan : « n séances sur 3 », seulement s'il en a un
        $message = (new MailMessage)
            ->subject($sessions ? self::sessionsSubject($first, (int) $sessions['done'], (int) $sessions['total']) : self::subject($first, $days))
            ->greeting('Bonjour,')
            ->line('**'.($sessions ? self::sessionsVerdict($first, (int) $sessions['done'], (int) $sessions['total']) : self::verdict($first, $days)).'**')
            ->line('Semaine '.self::period($r['weekStart'], $r['weekEnd']).'.');

        if ($days > 0) {
            $message->line('**Son travail :** '.self::count($days, 'jour', 'jours').' sur 7, '.self::duration((int) $r['time']['studySeconds']).' de vrai travail.');
        } else {
            $message->line('Rien n’a été travaillé cette semaine. Ce qui suit est le dernier niveau mesuré.');
        }
        if ($mastered !== []) {
            $message->line('**Ce qui est acquis cette semaine :**');
            foreach ($mastered as $item) {
                $message->line('• '.$item['title']);
            }
        }
        foreach ($this->brevetLines() as $line) {
            $message->line($line);
        }

        return $message
            ->line('**Une chose à lui dire :** « '.self::oneThingToSay($days, $mastered !== []).' »')
            // `/parent` : « Aujourd'hui », la même réponse que ce courriel (apps/web App.jsx).
            ->action('Ouvrir mon espace', $base.'/parent')
            ->line('Pour ne plus recevoir ce courriel : votre espace, puis « Compte ».')
            ->salutation((string) (config('family.report_signature') ?: 'L’équipe '.$brand));
    }

    /** L'objet porte déjà la réponse : un parent qui ne lit que lui sait. */
    public static function subject(string $first, int $days): string
    {
        return $days === 0
            ? "{$first} : pas de travail cette semaine"
            : "{$first} : ".self::count($days, 'jour', 'jours').' de travail cette semaine';
    }

    /** Avec un plan, l'objet dit ses séances : « Lina : 2 séances sur 3 cette semaine ». */
    public static function sessionsSubject(string $first, int $done, int $total): string
    {
        return "{$first}\u{00A0}: ".self::count($done, 'séance', 'séances')." sur {$total} cette semaine";
    }

    /** La phrase, avec un plan : ses séances d'abord. */
    public static function sessionsVerdict(string $first, int $done, int $total): string
    {
        return $done === 0
            ? "Pas de séance cette semaine (0\u{00A0}sur {$total})."
            : "{$first} a fait ".self::count($done, 'séance', 'séances')." sur {$total} cette semaine.";
    }

    /** LA phrase : des mots avant les chiffres. */
    public static function verdict(string $first, int $days): string
    {
        return match (true) {
            $days === 0 => 'Pas de travail cette semaine.',
            $days >= 3 => "{$first} avance bien.",
            default => "{$first} a travaillé ".self::count($days, 'jour', 'jours').' cette semaine.',
        };
    }

    /** UNE phrase bienveillante à dire à l'enfant — jamais un reproche. */
    public static function oneThingToSay(int $days, bool $acquired): string
    {
        return match (true) {
            $days === 0 => 'Quel moment de la semaine te va le mieux pour un quart d’heure de maths ?',
            $acquired => 'J’ai vu ce que tu as réussi cette semaine en maths. Bravo.',
            $days >= 3 => 'J’ai vu que tu as travaillé '.self::count($days, 'jour', 'jours').' cette semaine. C’est régulier, continue.',
            default => 'J’ai vu ton travail de cette semaine. On ajoute un jour la semaine prochaine ?',
        };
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

        return $h > 0 ? "{$h} h {$m} min" : "{$m} min";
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
