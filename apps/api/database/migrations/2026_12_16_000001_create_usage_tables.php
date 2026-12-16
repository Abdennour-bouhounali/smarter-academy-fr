<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * OÙ LES ÉLÈVES PASSENT LEUR TEMPS (docs/architecture/USAGE_TRACKING.md ; propriétaire, 2026-12-16 : « which part of
 * which lesson … how much time … which game »). Le même battement que `study_time_days`, en plus fin :
 *  - `usage_place_days` : par élève, jour et LIEU (espace, contenu, partie), des secondes actives et des entrées.
 *    Des compteurs, jamais un journal : ni l'heure, ni l'ordre, ni ce que l'élève a répondu.
 *  - `usage_sessions` : ses séances (début, dernier battement, secondes actives, genre d'écran).
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('usage_place_days', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->date('day');
            $table->string('space', 16);            // UsagePlaceDay::SPACES
            $table->string('item', 100)->default(''); // code de leçon, jeu, énigme, instrument ; '' : l'espace lui-même
            $table->string('part', 40)->default('');  // l'étape de la leçon ; '' : sans partie
            $table->unsignedInteger('active_seconds')->default(0);
            $table->unsignedInteger('visits')->default(0);
            $table->timestamps();
            $table->unique(['user_id', 'day', 'space', 'item', 'part'], 'usage_place_days_place_unique');
            $table->index(['day', 'space', 'item'], 'usage_place_days_report_index');
            $table->index(['item', 'day'], 'usage_place_days_item_index');
        });

        Schema::create('usage_sessions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->dateTime('started_at');
            $table->dateTime('last_at');
            $table->unsignedInteger('active_seconds')->default(0);
            $table->string('device', 12)->nullable(); // computer | tablet | phone
            $table->timestamps();
            $table->index(['user_id', 'last_at']);
            $table->index('started_at');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('usage_sessions');
        Schema::dropIfExists('usage_place_days');
    }
};
