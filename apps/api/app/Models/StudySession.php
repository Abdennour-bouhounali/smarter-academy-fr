<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/** Une séance du plan, un jour : commencée, faite, ou reportée depuis `deferred_from` (YEAR_COMPASS.md §10). */
class StudySession extends Model
{
    // `day` et `deferred_from` restent des chaînes AAAA-MM-JJ (jour de l'école) : comparées telles quelles.
    protected $fillable = ['user_id', 'day', 'unit_code', 'minutes', 'started_at', 'done_at', 'deferred_from'];

    protected function casts(): array
    {
        return [
            'minutes' => 'integer',
            'started_at' => 'datetime',
            'done_at' => 'datetime',
        ];
    }
}
