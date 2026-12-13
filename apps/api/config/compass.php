<?php

// « بوصلتي » — la jauge de départ (docs/architecture/YEAR_COMPASS.md).
return [
    // La banque générée par scripts/generate-compass-index.mjs (références seulement, aucune réponse).
    'index_path' => env('COMPASS_INDEX_PATH', base_path('../../content/compass/index.generated.json')),

    // Les niveaux où la jauge est ouverte (P1 : la dernière année du collège seulement).
    'grades' => ['3e'],

    // Une boussole complète refaite au plus tous les N jours. 7 jusqu'au 2026-12-13 (décision 7 du propriétaire) ; 42
    // depuis le 2026-12-14 : la banque n'a que 7 à 8 questions par niveau et par item (une question n'est jamais servie
    // deux fois), et six semaines laissent le temps d'un vrai progrès à montrer (l'avant / après). « Le point » n'est
    // pas concerné.
    'retake_days' => (int) env('COMPASS_RETAKE_DAYS', 42),

    // Plafond de questions servies par jauge (3 manches de 12 + marge).
    'max_questions' => 40,

    // Plafond de cibles envoyées par le client (règles A + B).
    'max_targets' => 24,

    // « Le point » (2026-12-13) : quelques questions d'UN chapitre, hors règle des 7 jours.
    'point_questions' => 4,

    // France (propriétaire, 2026-12-13) : une réponse donnée compte comme une réponse d'entraînement ordinaire
    // (learning_evidence, source « practice ») ; « Pas sûr » n'écrit rien. false = l'ancienne règle (jamais une preuve).
    'counts_as_practice' => env('COMPASS_COUNTS_AS_PRACTICE', true),
];
