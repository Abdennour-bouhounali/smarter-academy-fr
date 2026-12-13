<?php

namespace App\Domain\Access\Association;

use DomainException;

/**
 * Un refus de saisie d'un code d'association, avec son motif clos.
 *
 * Inconnu, mal formé et ARRÊTÉ se confondent dans `invalid` (rien à apprendre pour qui tâtonne). Deux motifs seulement
 * sortent du lot, parce que la famille doit pouvoir les répéter à l'association : `full` (« plus de place ») et
 * `expired`. `guardian_pending` : l'enfant de moins de 15 ans attend encore l'accord de son parent — aucun code ne
 * contourne cet accord.
 */
class AssociationCodeException extends DomainException
{
    public const INVALID = 'invalid';

    public const FULL = 'full';

    public const EXPIRED = 'expired';

    public const GUARDIAN_PENDING = 'guardian_pending';

    public const NOT_A_STUDENT = 'not_a_student';

    private function __construct(public readonly string $reason, string $message, public readonly int $status = 422)
    {
        parent::__construct($message);
    }

    public static function invalid(): self
    {
        return new self(self::INVALID, 'Ce code ne fonctionne pas. Vérifiez-le auprès de l’association.');
    }

    public static function full(): self
    {
        return new self(self::FULL, 'Il n’y a plus de place sur ce code.');
    }

    public static function expired(): self
    {
        return new self(self::EXPIRED, 'Ce code a expiré.');
    }

    public static function guardianPending(): self
    {
        return new self(self::GUARDIAN_PENDING, 'Le compte attend encore l’accord d’un parent.', 403);
    }

    public static function notAStudent(): self
    {
        return new self(self::NOT_A_STUDENT, 'Ce code s’utilise pour un compte élève.');
    }
}
