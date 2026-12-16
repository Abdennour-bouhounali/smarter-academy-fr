<?php

use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;
use Minishlink\WebPush\VAPID;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

// Mastery V2 — chaque nuit, un échantillon de couples (élève, point) est
// rejoué et comparé à l'état enregistré. Un écart est journalisé
// (`state.verify_mismatch`) ; la commande ne corrige rien.
Schedule::command('smarter:mastery:verify')->dailyAt('03:30')->withoutOverlapping();

// Photos de copie (prototype BEM, 2026-10-06) : effacées au bout de 12 mois.
Schedule::command('smarter:answer-images:purge')->dailyAt('04:10')->withoutOverlapping();

// L'usage (USAGE_TRACKING.md §5) : le détail par lieu et les séances, effacés au bout de `usage.retention_months`.
Schedule::command('smarter:usage:purge')->dailyAt('04:20')->withoutOverlapping();

// L'espace parent : le rapport du dimanche — la semaine du lundi au dimanche qui s'achève, chaque dimanche à 18 h dans
// le fuseau de l'école (PARENT_SPACE.md §5 ; propriétaire, 2026-12-13 : « Chaque dimanche, vous savez où il en est »).
// La commande est idempotente.
Schedule::command('smarter:family:weekly-reports')
    ->weeklyOn(0, '18:00')->timezone((string) config('app.school_timezone'))->withoutOverlapping();

// L'accord du parent (PARENT_SPACE.md §2quater) : rappel au troisième jour, suppression au terme de l'attente.
Schedule::command('smarter:family:consent-sweep')->dailyAt('04:40')->withoutOverlapping();

/*
| Clés VAPID des notifications de commandes de livres (BOOKS_STORE.md §6quater). À lancer UNE
| fois ; copier les trois lignes dans le .env du serveur (le déploiement ne le livre jamais).
| Changer de clés désabonne tous les appareils : chacun devra réactiver ses notifications.
*/
Artisan::command('books:vapid-keys', function () {
    $keys = VAPID::createVapidKeys();
    $this->line('VAPID_PUBLIC_KEY='.$keys['publicKey']);
    $this->line('VAPID_PRIVATE_KEY='.$keys['privateKey']);
    $this->line('VAPID_SUBJECT=mailto:'.config('mail.contact_address'));
})->purpose('Generate the Web Push (VAPID) key pair for book-order notifications');
