<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * Une demande d'accord faite à un parent, et sa réponse (PARENT_SPACE.md §2quater). `kind = consent` : l'enfant a moins
 * de 15 ans, son compte en dépend. `kind = invitation` : l'élève de 15 ans ou plus invite un parent à suivre son travail.
 */
class ParentalConsent extends Model
{
    public const KIND_CONSENT = 'consent';

    public const KIND_INVITATION = 'invitation';

    public const STATUS_REQUESTED = 'requested';

    public const STATUS_GRANTED = 'granted';

    public const STATUS_REFUSED = 'refused';

    public const STATUS_WITHDRAWN = 'withdrawn';

    public const STATUS_EXPIRED = 'expired';

    public const METHOD_EMAIL_REQUEST = 'email_request';

    public const METHOD_PARENT_CREATED = 'parent_created';

    protected $fillable = [
        'student_id', 'parent_id', 'guardian_email', 'kind', 'status', 'method', 'token_hash', 'consent_version',
        'requested_at', 'reminded_at', 'expires_at', 'decided_at', 'withdrawn_at',
    ];

    protected $hidden = ['token_hash'];

    protected function casts(): array
    {
        return [
            'requested_at' => 'datetime',
            'reminded_at' => 'datetime',
            'expires_at' => 'datetime',
            'decided_at' => 'datetime',
            'withdrawn_at' => 'datetime',
        ];
    }

    public function student(): BelongsTo
    {
        return $this->belongsTo(User::class, 'student_id');
    }

    public function parent(): BelongsTo
    {
        return $this->belongsTo(User::class, 'parent_id');
    }

    public function isOpen(): bool
    {
        return $this->status === self::STATUS_REQUESTED && ($this->expires_at === null || $this->expires_at->isFuture());
    }
}
