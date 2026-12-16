<?php

namespace App\Domain\Admin;

use App\Models\StudentReport;
use App\Models\SubscriptionRequest;

/**
 * Les pastilles de la barre du panneau : ce qui attend une décision, par espace (data/adminNavigation.js › spaces).
 * Deux comptes indexés, rien d'autre : cette réponse est lue à chaque ouverture du panneau.
 */
class SpaceSignalsService
{
    /** @return array<string, int> */
    public function counts(): array
    {
        return [
            'content' => StudentReport::where('status', StudentReport::STATUS_NEW)->count(),
            'commerce' => SubscriptionRequest::where('status', SubscriptionRequest::STATUS_PENDING)->count(),
        ];
    }
}
