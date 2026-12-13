<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * L'AVANT / APRÈS de « Ma boussole » (YEAR_COMPASS.md, « Deux mois après ») : quand une boussole complète (`check`) se
 * TERMINE, la préparation au brevet de l'élève à ce moment-là (un état par chapitre, les comptes). Une ligne par
 * session au plus ; la première est son « point de départ ». « Le point » n'en écrit aucune.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('compass_readiness_snapshots', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->foreignId('compass_session_id')->unique()->constrained()->cascadeOnDelete();
            $table->timestamp('taken_at');
            $table->json('units');  // { code d'unité: état }
            $table->json('counts'); // { ready, almost, to_work, not_measured, not_seen, coming }
            $table->timestamps();
            $table->index(['user_id', 'taken_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('compass_readiness_snapshots');
    }
};
