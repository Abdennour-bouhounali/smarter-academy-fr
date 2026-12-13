<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * « Contrôle demain ? 15 minutes. » (YEAR_COMPASS.md §10) :
 *  - `study_plans.test_set_on` : le jour où le contrôle a été annoncé — le départ de sa ligne quand il n'a pas encore
 *    fait sa boussole ;
 *  - `study_plans.test_feeling` / `test_feeling_at` : « Ton contrôle, ça s'est passé comment ? » (good | medium | bad),
 *    vu par lui seul, et qui garde ou non le chapitre en tête de son plan ;
 *  - `study_sessions.reason` : `test` quand la séance a révisé le chapitre d'un contrôle annoncé (le rapport du parent).
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('study_plans', function (Blueprint $table) {
            $table->date('test_set_on')->nullable()->after('test_on');
            $table->string('test_feeling', 12)->nullable()->after('test_set_on');
            $table->timestamp('test_feeling_at')->nullable()->after('test_feeling');
        });
        Schema::table('study_sessions', function (Blueprint $table) {
            $table->string('reason', 12)->nullable()->after('unit_code');
        });
    }

    public function down(): void
    {
        Schema::table('study_sessions', function (Blueprint $table) {
            $table->dropColumn('reason');
        });
        Schema::table('study_plans', function (Blueprint $table) {
            $table->dropColumn(['test_set_on', 'test_feeling', 'test_feeling_at']);
        });
    }
};
