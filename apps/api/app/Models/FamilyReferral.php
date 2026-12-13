<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/** Une famille arrivée par une autre (ReferralService). Une ligne au plus par nouveau parent. */
class FamilyReferral extends Model
{
    public const STATE_JOINED = 'joined';

    protected $fillable = ['referrer_id', 'referred_id', 'state', 'joined_at'];

    protected function casts(): array
    {
        return ['joined_at' => 'datetime'];
    }
}
