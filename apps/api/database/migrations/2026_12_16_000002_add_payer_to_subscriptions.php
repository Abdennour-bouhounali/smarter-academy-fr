<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Qui PAIE l'abonnement d'un élève : un parent, ou l'élève lui-même (null ou son propre identifiant). C'est ce compte
 * qui ouvre le portail de facturation et résilie (SubscriptionManager) : la carte d'un parent ne se montre pas ailleurs.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('subscriptions', function (Blueprint $table) {
            $table->foreignId('payer_id')->nullable()->after('user_id')->constrained('users')->nullOnDelete();
        });
    }

    public function down(): void
    {
        Schema::table('subscriptions', function (Blueprint $table) {
            $table->dropConstrainedForeignId('payer_id');
        });
    }
};
