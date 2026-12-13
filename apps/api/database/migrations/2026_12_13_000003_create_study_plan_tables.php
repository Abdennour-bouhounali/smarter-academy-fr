<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Le plan de l'élève (YEAR_COMPASS.md §10) : trois séances par semaine, et chaque jour il sait quoi faire.
 *  - `study_plans` : ses trois jours (ISO 1 = lundi … 7 = dimanche), la durée d'une séance, un contrôle annoncé ;
 *    aucune ligne tant qu'il n'a rien changé (défaut : lundi, mercredi, samedi ; 15 min).
 *  - `study_sessions` : une ligne par jour travaillé (commencée, faite) ou reporté (`deferred_from`).
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('study_plans', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->unique()->constrained()->cascadeOnDelete();
            $table->json('weekdays');
            $table->unsignedSmallInteger('minutes')->default(15); // 5 | 15 | 30
            $table->string('test_unit_code', 80)->nullable();
            $table->date('test_on')->nullable();
            $table->timestamps();
        });

        Schema::create('study_sessions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->date('day');
            $table->string('unit_code', 80)->nullable();
            $table->unsignedSmallInteger('minutes')->default(15);
            $table->timestamp('started_at')->nullable();
            $table->timestamp('done_at')->nullable();
            $table->date('deferred_from')->nullable();
            $table->timestamps();
            $table->unique(['user_id', 'day']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('study_sessions');
        Schema::dropIfExists('study_plans');
    }
};
