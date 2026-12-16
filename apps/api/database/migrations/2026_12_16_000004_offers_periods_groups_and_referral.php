<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * LES OFFRES (propriétaire, 2026-12-16) : un prix jusqu'à une date (« now to juin 2027 »), un prix qui monte par étapes
 * (« a price for a period like a week then the price rise »), l'achat d'un groupe, le parrainage récompensé.
 *
 *   - plan_prices.access_until : dernier jour (inclus) de l'accès vendu par un paiement unique ;
 *   - plan_prices.sold_until   : dernier jour (inclus) où une ÉTAPE de prix se vend (statut `step`) ;
 *   - association_codes        : un code peut naître d'un achat de groupe (qui a payé, combien, quel paiement) ;
 *   - family_referrals         : la réduction gagnée par le parrain quand la famille invitée a payé.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('plan_prices', function (Blueprint $table) {
            $table->date('access_until')->nullable();
            $table->date('sold_until')->nullable();
        });
        Schema::table('association_codes', function (Blueprint $table) {
            $table->foreignId('buyer_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('audience', 16)->nullable();
            $table->unsignedInteger('amount_cents')->nullable();
            $table->string('payment_reference')->nullable()->unique();
        });
        Schema::table('family_referrals', function (Blueprint $table) {
            $table->unsignedInteger('reward_cents')->nullable();
            $table->timestamp('paid_at')->nullable();
            $table->timestamp('reward_used_at')->nullable();
        });
    }

    public function down(): void
    {
        Schema::table('family_referrals', fn (Blueprint $table) => $table->dropColumn(['reward_cents', 'paid_at', 'reward_used_at']));
        Schema::table('association_codes', function (Blueprint $table) {
            $table->dropUnique(['payment_reference']);
            $table->dropConstrainedForeignId('buyer_id');
            $table->dropColumn(['audience', 'amount_cents', 'payment_reference']);
        });
        Schema::table('plan_prices', fn (Blueprint $table) => $table->dropColumn(['access_until', 'sold_until']));
    }
};
