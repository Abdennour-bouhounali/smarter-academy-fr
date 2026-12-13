<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/** Le plan de l'élève : ses trois jours, la durée d'une séance, un contrôle annoncé (YEAR_COMPASS.md §10). */
class StudyPlan extends Model
{
    public const DEFAULT_WEEKDAYS = [1, 3, 6];

    public const DEFAULT_MINUTES = 15;

    public const MINUTES = [5, 15, 30];

    public const FEELINGS = ['good', 'medium', 'bad'];

    protected $fillable = ['user_id', 'weekdays', 'minutes', 'test_unit_code', 'test_on', 'test_set_on', 'test_feeling', 'test_feeling_at'];

    protected function casts(): array
    {
        return ['weekdays' => 'array', 'minutes' => 'integer', 'test_feeling_at' => 'datetime']; // `test_on`, `test_set_on` : chaînes AAAA-MM-JJ
    }
}
