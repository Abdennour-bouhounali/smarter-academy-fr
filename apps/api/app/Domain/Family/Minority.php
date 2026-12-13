<?php

namespace App\Domain\Family;

use Carbon\CarbonImmutable;
use DateTimeInterface;

/**
 * Un élève a-t-il besoin de l'accord d'un parent ? Oui tant qu'il n'a pas l'âge de `family.consent_age` (15 ans en
 * France), compté au jour d'aujourd'hui dans le fuseau de l'école. Une date de naissance inconnue ne décide rien ici :
 * c'est l'inscription qui l'exige.
 */
final class Minority
{
    public static function needsGuardian(DateTimeInterface|string|null $birthDate, ?CarbonImmutable $today = null): bool
    {
        if ($birthDate === null || $birthDate === '') {
            return false;
        }
        $birth = CarbonImmutable::parse(is_string($birthDate) ? $birthDate : $birthDate->format('Y-m-d'), FamilyClock::timezone())->startOfDay();
        $today = ($today ?? FamilyClock::now())->setTimezone(FamilyClock::timezone())->startOfDay();

        return $birth->diffInYears($today) < (int) config('family.consent_age', 15);
    }
}
