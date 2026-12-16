<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/** Le temps actif d'un élève, un jour, dans un lieu de la plateforme (USAGE_TRACKING.md §2). Des compteurs, jamais un journal. */
class UsagePlaceDay extends Model
{
    /** Les espaces que le client sait nommer (web : features/studyTime/usagePlace.js tient la même liste). */
    public const SPACES = [
        'lesson', 'practice', 'revision', 'riddle', 'game', 'lab', 'compass', 'exam', 'notebook', 'home', 'catalogue', 'me', 'other',
    ];

    /** Les espaces dont `item` est un code de leçon : leur temps compte dans celui de la leçon. */
    public const LESSON_SPACES = ['lesson', 'practice', 'revision'];

    protected $fillable = ['user_id', 'day', 'space', 'item', 'part', 'active_seconds', 'visits'];

    protected function casts(): array
    {
        return ['active_seconds' => 'integer', 'visits' => 'integer'];
    }
}
