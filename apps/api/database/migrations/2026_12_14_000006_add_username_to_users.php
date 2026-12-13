<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * LE NOUVEAU FORMULAIRE D'INSCRIPTION (propriétaire, 2026-12-14) : l'élève et le parent choisissent un IDENTIFIANT,
 * le prénom est facultatif, l'adresse e-mail seulement recommandée à l'élève, et une case « J'ai 15 ans ou plus, ou un
 * parent est d'accord » remplace la date de naissance et l'adresse du parent.
 *
 *   - users.username : l'identifiant de connexion (3 à 50 caractères : lettres, chiffres, point, tiret, underscore),
 *     stocké en minuscules, unique. Nul pour les comptes d'avant, un enseignant, un compte créé par un parent ou un
 *     établissement ;
 *   - users.age_declared_at : l'instant où la case a été cochée. C'est la seule trace de la déclaration.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->string('username', 50)->nullable()->unique()->after('email');
            $table->timestamp('age_declared_at')->nullable()->after('birth_date');
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropUnique(['username']);
            $table->dropColumn(['username', 'age_declared_at']);
        });
    }
};
