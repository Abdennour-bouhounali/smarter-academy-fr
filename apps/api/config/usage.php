<?php

/*
 * « Usage » — où les élèves passent leur temps (docs/architecture/USAGE_TRACKING.md).
 * Mesuré par la plateforme elle-même, sur ses propres pages, pour les comptes élève seulement : aucun outil extérieur.
 */
return [
    // Sans battement depuis ce nombre de minutes, le suivant ouvre une nouvelle séance.
    'session_gap_minutes' => 30,

    // Au-delà, les lignes d'un élève pour un jour ne grandissent plus en nombre (un client qui inventerait des lieux).
    'max_places_per_day' => 400,

    // Le détail par lieu et les séances sont effacés après ce nombre de mois (smarter:usage:purge, chaque nuit).
    'retention_months' => (int) env('USAGE_RETENTION_MONTHS', 25),

    // En dessous de ce nombre d'élèves, un classement n'est pas un résultat : l'écran le dit.
    'min_students_to_compare' => 20,
];
