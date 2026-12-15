<?php

// « مختبر التفكير » (docs/architecture/THINKING_LAB.md). Même poignée de main que
// config/practice.php entre le monorepo et Laravel : le contenu vit dans
// content/thinking-lab/, le serveur ne lit que l'index généré.
//
// Les SEUILS de la porte sont ici, jamais dans le code : ils seront réglés sur les
// données réelles (plan §21). Les valeurs « proposées » des décisions ouvertes du
// plan §17 qui touchent la phase 1 y sont posées et nommées.
return [
    'content_path' => env('THINKING_LAB_CONTENT_PATH', base_path('../../content/thinking-lab')),

    'cache_ttl' => (int) env('THINKING_LAB_CONTENT_CACHE_TTL', 3600),

    // L'édition courante (§17 n° 5, proposé : un trimestre) : elle entre dans le choix
    // des nombres de l'élève (params). La renumérotation est la phase 7.
    'edition' => (int) env('THINKING_LAB_EDITION', 1),

    // Le fuseau des journées de réflexion : celui de l'école,
    // config('app.school_timezone') — le serveur, jamais l'horloge du client.

    'gate' => [
        // D3 : trois tentatives honnêtes ET au moins un jour de réflexion.
        'attempts_to_unlock' => 3,
        // THINKING_LAB_THINK_HOURS : pour JOUER la porte sur une machine locale (0 = la séance s'ouvre dès le 3ᵉ essai).
        // Jamais posé en production : la valeur du produit est 24.
        'think_hours' => (int) env('THINKING_LAB_THINK_HOURS', 24),
        // La tranche primaire (1–120) : exemple d'abord, PAS de verrou d'un jour (plan §5.1).
        'primary_think_hours' => 0,
    ],

    // La tentative honnête (plan §6.1) — seuils proposés, à régler sur les données réelles.
    'honest' => [
        // THINKING_LAB_MIN_SECONDS : pour une marche de test locale, comme THINKING_LAB_THINK_HOURS. Jamais en production.
        'min_seconds_between' => (int) env('THINKING_LAB_MIN_SECONDS', 120),
        // À partir de la 2ᵉ tentative, une phrase dans le brouillon « ماذا غيّرت هذه المرّة؟ ».
        'min_draft_chars' => 12,
        'max_draft_chars' => 2000,
        'max_answer_chars' => 300,
    ],

    // Défis en cours à la fois : 0 = pas de limite (décision du fondateur, 2026-12-15 : tout est ouvert).
    // Une valeur non nulle remet le plafond (GateService › attempt refuse alors « too_many_open »).
    'max_open' => 0,
];
