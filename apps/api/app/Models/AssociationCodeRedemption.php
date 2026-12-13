<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/** Une place prise : un enfant, un code d'association, le droit qu'elle a écrit. */
class AssociationCodeRedemption extends Model
{
    protected $fillable = [
        'association_code_id',
        'student_id',
        'redeemed_by',
        'entitlement_id',
    ];

    public function code(): BelongsTo
    {
        return $this->belongsTo(AssociationCode::class, 'association_code_id');
    }

    public function student(): BelongsTo
    {
        return $this->belongsTo(User::class, 'student_id');
    }

    public function entitlement(): BelongsTo
    {
        return $this->belongsTo(Entitlement::class);
    }
}
