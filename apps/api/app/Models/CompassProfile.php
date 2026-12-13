<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/**
 * Où en est la classe selon l'élève (« Où en est ta classe ? ») — Ma boussole. Depuis le 2026-12-13 un ENSEMBLE de
 * chapitres vus (`seen_units`, null = « Je ne sais plus ») ; l'ancien pointeur reste lu quand l'ensemble manque.
 */
class CompassProfile extends Model
{
    public const MODE_LESSON = 'lesson';

    public const MODE_NOT_FOLLOWING = 'not_following';

    protected $fillable = ['user_id', 'pointer_mode', 'pointer_lesson', 'pointer_set_at', 'seen_units', 'seen_units_set_at'];

    protected function casts(): array
    {
        return ['pointer_set_at' => 'datetime', 'seen_units' => 'array', 'seen_units_set_at' => 'datetime'];
    }
}
