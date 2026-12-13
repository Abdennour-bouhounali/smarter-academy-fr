<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * La préparation au brevet de l'élève à la fin d'une boussole complète (BrevetReadinessService::snapshot). La première
 * est son « point de départ » : l'avant / après que lisent l'élève et son parent (`progress`).
 */
class CompassReadinessSnapshot extends Model
{
    protected $fillable = ['user_id', 'compass_session_id', 'taken_at', 'units', 'counts'];

    protected function casts(): array
    {
        return ['taken_at' => 'datetime', 'units' => 'array', 'counts' => 'array'];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
