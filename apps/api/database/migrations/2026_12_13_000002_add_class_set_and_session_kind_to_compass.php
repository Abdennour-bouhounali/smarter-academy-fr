<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * « Ma boussole » finit en un plan (YEAR_COMPASS.md §2, France 2026-12-13) :
 *  - la position de la classe devient un ENSEMBLE de chapitres vus (`seen_units`, codes d'unités ; null = « Je ne sais
 *    plus ») — l'ancien pointeur (`pointer_*`) reste lu quand l'ensemble est absent ;
 *  - une session a un genre : `check` (la boussole) ou `point` (« le point », quelques questions d'UN chapitre).
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('compass_profiles', function (Blueprint $table) {
            $table->json('seen_units')->nullable();
            $table->timestamp('seen_units_set_at')->nullable();
        });

        Schema::table('compass_sessions', function (Blueprint $table) {
            $table->string('kind', 16)->default('check'); // check | point
            $table->string('unit_code', 80)->nullable();   // le chapitre d'un `point`
        });
    }

    public function down(): void
    {
        Schema::table('compass_sessions', function (Blueprint $table) {
            $table->dropColumn(['kind', 'unit_code']);
        });
        Schema::table('compass_profiles', function (Blueprint $table) {
            $table->dropColumn(['seen_units', 'seen_units_set_at']);
        });
    }
};
