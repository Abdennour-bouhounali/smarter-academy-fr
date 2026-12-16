<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/** Une séance d'un élève : des battements que moins de `usage.session_gap_minutes` séparent (USAGE_TRACKING.md §3). */
class UsageSession extends Model
{
    public const DEVICES = ['computer', 'tablet', 'phone'];

    protected $fillable = ['user_id', 'started_at', 'last_at', 'active_seconds', 'device'];

    protected function casts(): array
    {
        return ['started_at' => 'datetime', 'last_at' => 'datetime', 'active_seconds' => 'integer'];
    }
}
