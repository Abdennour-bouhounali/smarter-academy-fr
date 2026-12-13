<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/** Le lien d'entrée d'un parent, envoyé à son adresse : usage unique, courte durée (PARENT_SPACE.md §2quater). */
class SignInLink extends Model
{
    protected $fillable = ['email', 'token_hash', 'legal_accepted', 'referral_code', 'expires_at', 'used_at'];

    protected $hidden = ['token_hash'];

    protected function casts(): array
    {
        return ['legal_accepted' => 'boolean', 'expires_at' => 'datetime', 'used_at' => 'datetime'];
    }
}
