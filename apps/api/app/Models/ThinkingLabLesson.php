<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/**
 * Où un élève en est d'UNE leçon de méthode du labo des énigmes : la plus haute étape atteinte, et si elle est finie.
 */
class ThinkingLabLesson extends Model
{
    protected $table = 'thinking_lab_lessons';

    protected $dateFormat = 'Y-m-d H:i:s.v';

    protected $fillable = ['user_id', 'lesson_id', 'stage', 'done_at'];

    protected function casts(): array
    {
        return ['stage' => 'integer', 'done_at' => 'immutable_datetime'];
    }
}
