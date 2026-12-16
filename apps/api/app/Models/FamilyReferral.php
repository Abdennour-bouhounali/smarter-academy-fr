<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/** Une famille arrivée par une autre (ReferralService). Une ligne au plus par nouveau parent. */
class FamilyReferral extends Model
{
    public const STATE_JOINED = 'joined';

    /** La famille invitée a payé : son parrain a gagné `reward_cents` (ReferralRewardService). */
    public const STATE_PAID = 'paid';

    protected $fillable = ['referrer_id', 'referred_id', 'state', 'joined_at', 'reward_cents', 'paid_at', 'reward_used_at'];

    protected function casts(): array
    {
        return ['joined_at' => 'datetime', 'paid_at' => 'datetime', 'reward_used_at' => 'datetime', 'reward_cents' => 'integer'];
    }
}
