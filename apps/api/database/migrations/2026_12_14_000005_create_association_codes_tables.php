<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * LE CODE D'ASSOCIATION (carte « What this changes » › Platform : « A free code for an association's children »).
     *
     * UN code partagé par une association d'aide aux devoirs : N places, une date limite de saisie, un accès complet
     * jusqu'à une date. Chaque saisie prend UNE place pour UN enfant et écrit un droit ordinaire
     * (`entitlements`, type `activation_code`, source `association_code`) : la couche d'accès ne sait rien des
     * associations, exactement comme pour les cartes d'activation.
     *
     *   — `code_hash` : HMAC du code normalisé (ActivationCodeFormat::hash), la recherche indexée ;
     *   — `code_secret` : le code CHIFFRÉ (cast `encrypted`, clé APP_KEY). À la différence d'une carte vendue, ce code
     *     est fait pour être distribué : l'administrateur doit pouvoir réimprimer la fiche de l'association ;
     *   — `seats_used` : compteur tenu par une mise à jour CONDITIONNELLE (`seats_used < seats`), vraie sous SQLite
     *     comme sous MySQL ; la table des saisies en est la preuve ligne à ligne ;
     *   — arrêter un code (`status = stopped`) ferme les NOUVELLES saisies, jamais un accès déjà donné.
     */
    public function up(): void
    {
        // Le déploiement du 2026-12-14 a échoué AU MILIEU de cette migration (nom d'index de 66 caractères, MySQL en
        // refuse plus de 64) : sous MySQL chaque CREATE / ALTER est validé seul, les deux tables ont pu rester, vides
        // et sans trace dans `migrations`. On repart de rien ; sur une base neuve ces deux lignes ne font rien.
        Schema::dropIfExists('association_code_redemptions');
        Schema::dropIfExists('association_codes');

        Schema::create('association_codes', function (Blueprint $table) {
            $table->id();
            $table->string('association_name', 120);
            $table->string('code_hash', 64)->unique();
            $table->string('code_hint', 8);
            $table->text('code_secret');
            $table->unsignedInteger('seats');
            $table->unsignedInteger('seats_used')->default(0);
            // Dernier jour (inclus) où une famille peut saisir le code.
            $table->date('redeem_until');
            // Dernier jour (inclus) de l'accès offert.
            $table->date('access_until');
            $table->string('status', 16)->default('active');
            $table->timestamp('stopped_at')->nullable();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });

        Schema::create('association_code_redemptions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('association_code_id')->constrained('association_codes')->cascadeOnDelete();
            $table->foreignId('student_id')->constrained('users')->cascadeOnDelete();
            // Le parent (ou l'élève lui-même) qui a saisi le code.
            $table->foreignId('redeemed_by')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('entitlement_id')->nullable()->constrained('entitlements')->nullOnDelete();
            $table->timestamps();

            // Le même enfant ne prend jamais deux places du même code — tenu en base.
            // Nom court : celui que Laravel forme (66 caractères) dépasse la limite de MySQL (64).
            $table->unique(['association_code_id', 'student_id'], 'assoc_code_redemptions_code_student_unique');
            $table->index('student_id');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('association_code_redemptions');
        Schema::dropIfExists('association_codes');
    }
};
