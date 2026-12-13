<?php

/*
 * « فضاء الوليّ » — réglages de l'espace parent (docs/architecture/PARENT_SPACE.md).
 */
return [
    // Changer le texte « ما يراه وليّك » (student.json › parents.disclosure.*)
    // impose d'incrémenter cette version : les codes et liens portent la
    // version acceptée.
    'consent_version' => env('FAMILY_CONSENT_VERSION', '2026-10-22'),

    // Durée de vie d'un code de liaison (heures).
    'code_ttl_hours' => 72,

    // Bornes : enfants par parent, parents par élève (liens actifs).
    'max_children' => 6,
    'max_parents' => 4,

    // Le jour et la semaine du rapport (du lundi au dimanche) se comptent
    // dans le fuseau de l'école : config('app.school_timezone'), FamilyClock.

    // Le temps d'étude : un battement couvre au plus `heartbeat_max_seconds`,
    // et une journée d'une surface au plus `day_max_seconds` par compteur.
    'heartbeat_max_seconds' => 180,
    'day_max_seconds' => 16 * 3600,

    // Combien de semaines passées le rapport peut relire.
    'report_weeks_back' => 8,

    // L'ACCORD DU PARENT (PARENT_SPACE.md §2quater ; propriétaire, 2026-12-13).
    // L'âge à partir duquel un mineur consent seul, en France (loi Informatique et Libertés, article 45).
    'consent_age' => 15,
    // Un enfant inscrit seul attend son parent : rappel au parent, puis suppression du compte sans accord.
    'consent_reminder_days' => 3,
    'consent_wait_days' => 7,
    // Le lien d'entrée du parent : usage unique, courte durée.
    'sign_in_link_minutes' => 30,

    // La signature du rapport du dimanche. Vide : « L’équipe {nom de la plateforme} ».
    'report_signature' => env('FAMILY_REPORT_SIGNATURE'),

    // LA PRÉPARATION AU BREVET, chapitre par chapitre (BrevetReadinessService ; PARENT_SPACE.md §2quinquies).
    // Le premier jour des épreuves écrites — À CONFIRMER chaque année sur le calendrier officiel (la date de la
    // session 2027 n'est pas publiée : valeur provisoire, choisie par défaut).
    'brevet_date' => env('BREVET_DATE', '2027-06-28'),
    'readiness' => [
        // En dessous de cette part de savoir-faire mesurés, le chapitre n'est pas jugé : « pas assez de travail ».
        'min_coverage' => 0.5,
        // « Prêt » : cette part de savoir-faire maîtrisés, et aucune lacune.
        'ready_mastered' => 0.8,
        // « Presque » : ce score (maîtrisé = 1, à consolider = 0,5) et au plus cette part de lacunes.
        'almost_score' => 0.5,
        'almost_max_gap' => 0.25,
    ],

    // LE PARRAINAGE ENTRE FAMILLES (ReferralService). La récompense n'est PAS décidée par le propriétaire : vide, la
    // page n'affiche aucun montant et ne promet rien. Aucun paiement n'est construit.
    'referral' => [
        'reward_cents' => env('FAMILY_REFERRAL_REWARD_CENTS') !== null ? (int) env('FAMILY_REFERRAL_REWARD_CENTS') : null,
    ],
];
