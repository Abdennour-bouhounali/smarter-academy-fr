<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/** Un prix de départ peut aussi s'arrêter après N élèves (fondateur, 2026-12-17 : « les 100 premiers élèves 9.99 »). */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('plan_prices', fn (Blueprint $table) => $table->unsignedInteger('places')->nullable());
    }

    public function down(): void
    {
        Schema::table('plan_prices', fn (Blueprint $table) => $table->dropColumn('places'));
    }
};
