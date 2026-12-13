<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

/** Le lien d'entrée du parent (PARENT_SPACE.md §2quater) : pas de mot de passe, un bouton, une courte durée. */
class SignInLinkNotification extends Notification
{
    use Queueable;

    public function __construct(private string $url, private int $minutes) {}

    public function via(object $notifiable): array
    {
        return ['mail'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        return (new MailMessage)
            ->subject('Votre lien pour entrer — '.config('app.name'))
            ->greeting('Bonjour,')
            ->line('Voici votre lien pour entrer dans votre espace parent. Il n’y a pas de mot de passe à retenir.')
            ->action('Entrer', $this->url)
            ->line("Ce lien fonctionne une seule fois, pendant {$this->minutes} minutes.")
            ->line('Si vous n’avez rien demandé, ignorez ce message.');
    }
}
