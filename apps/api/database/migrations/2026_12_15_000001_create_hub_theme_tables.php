<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * THE LOOK OF A STUDENT'S SPACE (owner, 2026-12-15: « build the themes … with a random start … and I collect data so
 * I could know which one is the best »). The pages outside the lessons come in several dresses (HubThemeService::THEMES);
 * a student meets one drawn at random the first time his space opens, and may change it whenever he wants.
 *
 *   - hub_themes        : one row per student, the theme he has now and the one he was given.
 *   - hub_theme_events  : every assignment and every change, never edited — what the admin's table is computed from.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('hub_themes', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->unique()->constrained('users')->cascadeOnDelete();
            $table->string('theme', 16);
            // the one drawn at random on his first visit: kept, so « stayed with what he was given » can be counted
            $table->string('assigned', 16);
            $table->timestamp('assigned_at');
            $table->unsignedSmallInteger('changes')->default(0);
            $table->timestamps();
        });
        Schema::create('hub_theme_events', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->string('theme', 16);
            $table->string('previous', 16)->nullable();
            // assigned (the random start) | chosen (his own gesture)
            $table->string('origin', 12);
            $table->timestamp('created_at');
            $table->index(['theme', 'origin']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('hub_theme_events');
        Schema::dropIfExists('hub_themes');
    }
};
