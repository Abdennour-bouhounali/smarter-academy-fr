<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * « Le labo des énigmes » — les leçons de méthode (THINKING_LAB.md « Lessons of method », 2026-12-14) : où un élève
 * en est d'une leçon. `lesson_id` est l'id stable du contenu (une chaîne, jamais une clé étrangère). `stage` est la
 * plus haute étape qu'il a ATTEINTE (il peut rouvrir celles d'avant) ; aucune note, aucune preuve de maîtrise.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('thinking_lab_lessons', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->string('lesson_id', 40);
            $table->unsignedTinyInteger('stage')->default(0);
            $table->timestamp('done_at', 3)->nullable();
            $table->timestamps(3);
            $table->unique(['user_id', 'lesson_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('thinking_lab_lessons');
    }
};
