<?php

use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

// Mastery V2 — chaque nuit, un échantillon de couples (élève, point) est
// rejoué et comparé à l'état enregistré. Un écart est journalisé
// (`state.verify_mismatch`) ; la commande ne corrige rien.
\Illuminate\Support\Facades\Schedule::command('smarter:mastery:verify')->dailyAt('03:30')->withoutOverlapping();

// Photos de copie (prototype BEM, 2026-10-06) : effacées au bout de 12 mois.
\Illuminate\Support\Facades\Schedule::command('smarter:answer-images:purge')->dailyAt('04:10')->withoutOverlapping();

// L'espace parent : le résumé de la semaine écoulée (du lundi au dimanche),
// chaque lundi matin dans le fuseau de l'école (PARENT_SPACE.md §5). La
// commande est idempotente.
\Illuminate\Support\Facades\Schedule::command('smarter:family:weekly-reports')
    ->weeklyOn(1, '08:00')->timezone((string) config('app.school_timezone'))->withoutOverlapping();

// L'accord du parent (PARENT_SPACE.md §2quater) : rappel au troisième jour, suppression au terme de l'attente.
\Illuminate\Support\Facades\Schedule::command('smarter:family:consent-sweep')->dailyAt('04:40')->withoutOverlapping();

/*
| Clés VAPID des notifications de commandes de livres (BOOKS_STORE.md §6quater). À lancer UNE
| fois ; copier les trois lignes dans le .env du serveur (le déploiement ne le livre jamais).
| Changer de clés désabonne tous les appareils : chacun devra réactiver ses notifications.
*/
Artisan::command('books:vapid-keys', function () {
    $keys = \Minishlink\WebPush\VAPID::createVapidKeys();
    $this->line('VAPID_PUBLIC_KEY='.$keys['publicKey']);
    $this->line('VAPID_PRIVATE_KEY='.$keys['privateKey']);
    $this->line('VAPID_SUBJECT=mailto:'.config('mail.contact_address'));
})->purpose('Generate the Web Push (VAPID) key pair for book-order notifications');
