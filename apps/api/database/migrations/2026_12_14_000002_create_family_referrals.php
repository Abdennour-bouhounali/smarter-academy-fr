<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * LE PARRAINAGE ENTRE FAMILLES (carte de décision d'achat, ligne « Platform » ; propriétaire, 2026-12-11).
 *
 *   - users.referral_code : le code personnel d'un parent, 8 caractères lisibles, créé à la première demande ;
 *   - sign_in_links.referral_code : le code « parrain » porté par une demande de lien d'entrée (la page /parents le
 *     garde dans le navigateur) ; il ne sert que si le compte NAÎT de ce lien ;
 *   - family_referrals : une famille arrivée par une autre. UNE ligne au plus par nouveau parent. La récompense n'est
 *     pas décidée (config family.referral.reward_cents, vide) : `state` reste `joined`.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->string('referral_code', 8)->nullable()->unique();
        });

        Schema::table('sign_in_links', function (Blueprint $table) {
            $table->string('referral_code', 8)->nullable();
        });

        Schema::create('family_referrals', function (Blueprint $table) {
            $table->id();
            $table->foreignId('referrer_id')->constrained('users')->cascadeOnDelete();
            $table->foreignId('referred_id')->unique()->constrained('users')->cascadeOnDelete();
            // joined (la famille a créé son compte) ; d'autres états viendront avec la récompense, si elle est décidée.
            $table->string('state', 16)->default('joined');
            $table->timestamp('joined_at');
            $table->timestamps();

            $table->index(['referrer_id', 'state']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('family_referrals');
        Schema::table('sign_in_links', function (Blueprint $table) {
            $table->dropColumn('referral_code');
        });
        Schema::table('users', function (Blueprint $table) {
            $table->dropUnique(['referral_code']);
            $table->dropColumn('referral_code');
        });
    }
};
