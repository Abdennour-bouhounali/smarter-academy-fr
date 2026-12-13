<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * L'ACCORD DU PARENT (docs/architecture/PARENT_SPACE.md §2quater ; propriétaire, 2026-12-13).
 *
 * En France, un enfant de moins de 15 ans ne consent pas seul : son compte a besoin de l'accord d'un parent.
 *
 *   - users.consent_status : null (compte non concerné : 15 ans ou plus, enseignant, parent…), `pending` (l'enfant
 *     s'est inscrit seul, on attend le parent), `granted` ;
 *   - users.access_code_hash : le code d'accès d'un enfant dont le PARENT a créé le compte (sha256 ; le code en clair
 *     n'est jamais stocké). L'enfant entre avec ce code, sans adresse ni mot de passe ;
 *   - parental_consents : la trace de chaque demande et de chaque accord. Rien n'y est effacé tant que le compte de
 *     l'enfant existe ;
 *   - sign_in_links : le lien d'entrée du parent, envoyé à son adresse. Pas de mot de passe à retenir.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->string('consent_status', 16)->nullable()->after('birth_date');
            $table->string('access_code_hash', 64)->nullable()->unique()->after('consent_status');
        });

        Schema::create('parental_consents', function (Blueprint $table) {
            $table->id();
            $table->foreignId('student_id')->constrained('users')->cascadeOnDelete();
            // Nul tant que le parent n'a pas répondu : son compte naît de son « oui ».
            $table->foreignId('parent_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('guardian_email');
            // consent (moins de 15 ans : sans accord, pas de compte) | invitation (15 ans ou plus : l'élève invite).
            $table->string('kind', 16);
            // requested | granted | refused | withdrawn | expired
            $table->string('status', 16);
            // email_request (l'enfant s'est inscrit, le parent répond par courriel) | parent_created (le parent a créé le compte).
            $table->string('method', 24);
            // sha256 du jeton porté par le courriel ; nul une fois la demande close.
            $table->string('token_hash', 64)->nullable()->unique();
            $table->string('consent_version', 32);
            $table->timestamp('requested_at');
            $table->timestamp('reminded_at')->nullable();
            $table->timestamp('expires_at')->nullable();
            $table->timestamp('decided_at')->nullable();
            $table->timestamp('withdrawn_at')->nullable();
            $table->timestamps();

            $table->index(['student_id', 'status']);
            $table->index(['status', 'expires_at']);
        });

        Schema::create('sign_in_links', function (Blueprint $table) {
            $table->id();
            $table->string('email');
            $table->string('token_hash', 64)->unique();
            // La case « j'accepte » cochée en demandant le lien : écrite sur le compte s'il naît de ce lien.
            $table->boolean('legal_accepted')->default(false);
            $table->timestamp('expires_at');
            $table->timestamp('used_at')->nullable();
            $table->timestamps();

            $table->index('email');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('sign_in_links');
        Schema::dropIfExists('parental_consents');
        Schema::table('users', function (Blueprint $table) {
            $table->dropUnique(['access_code_hash']);
            $table->dropColumn(['consent_status', 'access_code_hash']);
        });
    }
};
