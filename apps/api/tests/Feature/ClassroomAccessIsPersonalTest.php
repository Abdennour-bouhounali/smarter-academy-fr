<?php

namespace Tests\Feature;

use App\Domain\Access\AccessDecision;
use App\Domain\Access\AccessTier;
use App\Domain\Access\EntitlementService;
use App\Domain\Plans\SubscriptionActivationService;
use App\Models\Classroom;
use App\Models\Entitlement;
use App\Models\Plan;
use App\Models\User;
use Database\Seeders\PlanSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Tests\Support\CommercialFixtures;
use Tests\TestCase;

/**
 * Propriétaire, 2026-12-16 : le professeur ouvre sa classe gratuitement, envoie le lien, l'élève la rejoint gratuitement ;
 * pour les leçons payantes, l'élève paie. La suite tourne paiement OUVERT (phpunit.xml).
 */
class ClassroomAccessIsPersonalTest extends TestCase
{
    use CommercialFixtures;
    use RefreshDatabase;

    private function join(User $student, Classroom $classroom): void
    {
        $this->withToken($this->tokenOf($student))
            ->postJson('/api/v1/student/classrooms/join', ['consent' => true, 'code' => $classroom->join_code])
            ->assertCreated();
        $this->forgetAll();
    }

    private function reason(User $student): string
    {
        return app(EntitlementService::class)->decide($student, AccessTier::PREMIUM)->reason;
    }

    public function test_sans_aucune_offre_la_classe_est_gratuite_et_l_eleve_paie_les_lecons_payantes(): void
    {
        $this->assertDatabaseCount('plans', 0);
        ['lessons' => [$free, $paid]] = $this->grade3e(2);
        $paid->update(['tier' => 'premium']);
        $teacher = $this->teacher();

        $created = $this->withToken($this->tokenOf($teacher))
            ->postJson('/api/v1/teacher/classrooms', ['name' => '3e B', 'grade' => '3e'])->assertCreated();
        $classroom = Classroom::ownedBy($teacher)->firstOrFail();
        $this->assertNotNull($created->json());

        // Plus d'élèves que les cinq places de l'ancienne formule gratuite.
        $students = collect(range(1, 7))->map(fn () => $this->student());
        $students->each(fn (User $s) => $this->join($s, $classroom));
        $student = $students->last();

        $this->assertSame(AccessDecision::PREMIUM_REQUIRED, $this->reason($student));
        $locked = $this->withToken($this->tokenOf($student))->getJson('/api/v1/content/availability')->assertOk()->json('closed.locked');
        $this->assertContains($paid->code, $locked);
        $this->assertNotContains($free->code, $locked);

        // Il paie : la leçon s'ouvre, pour lui seul.
        Entitlement::factory()->activationCode()->create(['user_id' => $student->id]);
        $this->forgetAll();
        $this->assertSame(AccessDecision::VIA_ACTIVATION_CODE, $this->reason($student));
        $this->assertSame(AccessDecision::PREMIUM_REQUIRED, $this->reason($students->first()));
    }

    public function test_l_abonnement_du_professeur_n_ouvre_rien_a_ses_eleves(): void
    {
        $this->defaultTeacherPlan();
        $this->grade3e(1);
        $teacher = $this->teacher();
        app(SubscriptionActivationService::class)->activate($this->admin(), $teacher, $this->paidTeacherPlan());
        $student = $this->student();
        $this->join($student, Classroom::factory()->ownedBy($teacher)->create());

        $this->assertSame(AccessDecision::PREMIUM_REQUIRED, $this->reason($student));
    }

    public function test_les_formules_semees_ne_vendent_rien_au_professeur(): void
    {
        $this->seed(PlanSeeder::class);

        $this->assertSame(['teacher-free'], Plan::ofType(Plan::TYPE_TEACHER)->pluck('slug')->all());
        $students = $this->withToken($this->tokenOf($this->teacher()))->getJson('/api/v1/teacher/entitlements')->assertOk()->json('entitlements.students');
        $this->assertNull($students['maximum']);
        $this->assertTrue($students['canAdd']);
    }

    public function test_la_migration_libere_l_ancienne_formule_gratuite_et_garde_un_choix_de_l_administration(): void
    {
        $value = fn (Plan $plan) => $plan->currentVersion->entitlements()->where('key', 'students_total.max')->firstOrFail()->value;
        $migration = require database_path('migrations/2026_12_16_000003_free_classes_for_teachers.php');
        $free = $this->freeSeatsPlan(5);
        $seats = $this->seatTeacherPlan();

        $migration->up();
        $this->assertNull($value($free));
        $this->assertFalse($seats->fresh()->is_public);
        $this->assertFalse($seats->fresh()->allows_requests);

        $free->currentVersion->entitlements()->where('key', 'students_total.max')->update(['value' => json_encode(40)]);
        $migration->up();
        $this->assertSame(40, $value($free));
        $this->assertSame(0, DB::table('plan_entitlements')->where('key', 'students.covered')->count());
    }
}
