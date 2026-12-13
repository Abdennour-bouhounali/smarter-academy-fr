<?php

namespace App\Domain\Family;

use DomainException;

/**
 * Un refus de l'espace parent, avec un motif stable que le client traduit
 * (student.json › parents.errors.*, parent.json › errors.*).
 */
class FamilyException extends DomainException
{
    public const CONSENT_REQUIRED = 'consent_required';

    public const INVALID_CODE = 'invalid_code';

    public const EXPIRED_CODE = 'expired_code';

    public const ALREADY_LINKED = 'already_linked';

    public const TOO_MANY_CHILDREN = 'too_many_children';

    public const TOO_MANY_PARENTS = 'too_many_parents';

    // « رابط الوليّ » (lien sans compte).
    public const LINK_INVALID = 'link_invalid';

    public const LINK_REVOKED = 'link_revoked';

    public const PIN_REQUIRED = 'pin_required';

    public const PIN_WRONG = 'pin_wrong';

    public const PIN_LOCKED = 'pin_locked';

    public const PIN_ALREADY_SET = 'pin_already_set';

    // L'accord du parent, le lien d'entrée, le code d'accès de l'enfant (PARENT_SPACE.md §2quater).
    public const REQUEST_INVALID = 'request_invalid';

    public const REQUEST_CLOSED = 'request_closed';

    public const GUARDIAN_EMAIL_IN_USE = 'guardian_email_in_use';

    public const NOT_GUARDIAN = 'not_guardian';

    public const SIGN_IN_LINK_INVALID = 'sign_in_link_invalid';

    public const ACCESS_CODE_INVALID = 'access_code_invalid';

    public function __construct(public readonly string $reason, string $message, public readonly int $status = 422)
    {
        parent::__construct($message);
    }
}
