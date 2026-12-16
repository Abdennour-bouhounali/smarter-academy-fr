<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

/**
 * La classe est GRATUITE, et un professeur ne couvre plus ses élèves (propriétaire, 2026-12-16) : un élève paie lui-même
 * pour les leçons payantes, qu'il soit dans une classe ou non.
 *
 * Ne touche que les deux offres semées par PlanSeeder, là où elles existent :
 *   teacher-free    ses 5 places deviennent « sans limite » (une autre valeur, choisie par l'administration, est gardée) ;
 *   teacher-seats   retirée de la vente ; elle n'est ni supprimée ni modifiée, un abonnement en cours la garde.
 */
return new class extends Migration
{
    public function up(): void
    {
        DB::table('plan_entitlements')->where('key', 'students.covered')->delete();

        $versions = DB::table('plan_versions')
            ->join('plans', 'plans.id', '=', 'plan_versions.plan_id')
            ->where('plans.slug', 'teacher-free')
            ->pluck('plan_versions.id');
        foreach (DB::table('plan_entitlements')->whereIn('plan_version_id', $versions)->where('key', 'students_total.max')->get() as $row) {
            if (json_decode((string) $row->value) === 5) {
                DB::table('plan_entitlements')->where('id', $row->id)->update(['value' => json_encode(null)]);
            }
        }

        DB::table('plans')->where('slug', 'teacher-seats')->update(['is_public' => false, 'allows_requests' => false]);
    }

    public function down(): void
    {
        DB::table('plans')->where('slug', 'teacher-seats')->update(['is_public' => true, 'allows_requests' => true]);
    }
};
