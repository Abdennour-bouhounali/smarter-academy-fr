<?php

namespace App\Notifications;

use App\Models\ParentalConsent;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

/**
 * Le courriel envoyé au parent quand son enfant s'est inscrit seul (PARENT_SPACE.md §2quater). Une seule chose lui est
 * demandée, par un seul bouton ; la page qu'il ouvre dit ce qui est gardé et ce qui ne l'est jamais. Le même courriel,
 * autrement tourné, porte l'invitation d'un élève de 15 ans ou plus, et le rappel du troisième jour.
 */
class ParentalConsentRequestNotification extends Notification
{
    use Queueable;

    public function __construct(
        private string $firstName,
        private string $kind,
        private string $url,
        private int $daysLeft,
        private bool $reminder = false,
    ) {}

    public function via(object $notifiable): array
    {
        return ['mail'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        $brand = config('app.name');
        $name = $this->firstName !== '' ? $this->firstName : 'Votre enfant';

        if ($this->kind === ParentalConsent::KIND_INVITATION) {
            return (new MailMessage)
                ->subject("{$name} vous invite à suivre son travail en maths")
                ->greeting('Bonjour,')
                ->line("{$name} révise ses mathématiques sur {$brand} et vous invite à suivre son travail.")
                ->line('Chaque dimanche, vous recevrez un court rapport : ce qui est acquis, ce qui vient ensuite.')
                ->action('Suivre son travail', $this->url)
                ->line('Si vous ne connaissez pas cet élève, ignorez ce message : rien ne se passera.');
        }

        return (new MailMessage)
            ->subject($this->reminder ? "Rappel : {$name} attend votre accord" : "{$name} a besoin de votre accord")
            ->greeting('Bonjour,')
            ->line("{$name} veut réviser ses mathématiques sur {$brand}. Avant 15 ans, il faut l’accord d’un parent.")
            ->line('La page qui s’ouvre dit en quelques lignes ce que nous gardons et ce que nous ne faisons jamais.')
            ->action('Répondre', $this->url)
            ->line($this->daysLeft > 1
                ? "Sans réponse dans {$this->daysLeft} jours, son compte est supprimé."
                : 'Sans réponse d’ici demain, son compte est supprimé.')
            ->line('Si vous ne connaissez pas cet enfant, ouvrez la page et refusez : son compte sera supprimé aussitôt.');
    }
}
