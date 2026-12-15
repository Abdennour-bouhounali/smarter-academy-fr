<?php

namespace Tests\Feature;

use App\Domain\HubTheme\HubThemeService;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

/** The look of a student's space (owner, 2026-12-15): a random start, his own changes, the owner's table. */
class HubThemeTest extends TestCase
{
    use RefreshDatabase;

    protected function tearDown(): void
    {
        HubThemeService::$draw = null;
        parent::tearDown();
    }

    private function student(): User
    {
        return User::factory()->create(['role' => 'student', 'grade' => '3e']);
    }

    public function test_the_first_visit_draws_a_theme_once_and_logs_it(): void
    {
        HubThemeService::$draw = fn () => 'encre';
        $s = $this->student();
        $this->actingAs($s)->getJson('/api/v1/me/hub-theme')->assertOk()->assertJson(['theme' => 'encre', 'assigned' => 'encre']);
        HubThemeService::$draw = fn () => 'doux';
        $this->actingAs($s)->getJson('/api/v1/me/hub-theme')->assertOk()->assertJson(['theme' => 'encre']);
        $this->assertSame(1, DB::table('hub_theme_events')->where('user_id', $s->id)->where('origin', 'assigned')->count());
    }

    public function test_the_draw_reaches_every_theme(): void
    {
        $seen = [];
        for ($k = 0; $k < 120; $k++) {
            $seen[$this->actingAs($this->student())->getJson('/api/v1/me/hub-theme')->json('theme')] = true;
        }
        $this->assertEqualsCanonicalizing(HubThemeService::THEMES, array_keys($seen));
    }

    public function test_a_student_changes_his_theme_and_the_change_is_logged(): void
    {
        HubThemeService::$draw = fn () => 'jeu';
        $s = $this->student();
        $this->actingAs($s)->putJson('/api/v1/me/hub-theme', ['theme' => 'verre'])->assertOk()->assertJson(['theme' => 'verre', 'assigned' => 'jeu']);
        $this->actingAs($s)->putJson('/api/v1/me/hub-theme', ['theme' => 'verre'])->assertOk();
        $this->assertSame(1, DB::table('hub_theme_events')->where('user_id', $s->id)->where('origin', 'chosen')->count());
        $this->assertSame(1, DB::table('hub_themes')->where('user_id', $s->id)->value('changes'));
    }

    public function test_an_unknown_theme_is_refused(): void
    {
        $this->actingAs($this->student())->putJson('/api/v1/me/hub-theme', ['theme' => 'neon'])->assertStatus(422);
    }

    public function test_only_a_student_has_a_theme(): void
    {
        $teacher = User::factory()->create(['role' => 'teacher']);
        $this->actingAs($teacher)->getJson('/api/v1/me/hub-theme')->assertForbidden();
    }

    public function test_the_owner_table_counts_given_kept_chosen_and_left(): void
    {
        HubThemeService::$draw = fn () => 'doux';
        $a = $this->student();
        $b = $this->student();
        $this->actingAs($a)->getJson('/api/v1/me/hub-theme');
        $this->actingAs($b)->putJson('/api/v1/me/hub-theme', ['theme' => 'encre']);
        DB::table('study_time_days')->insert(['user_id' => $a->id, 'day' => now()->toDateString(), 'surface' => 'lesson', 'active_seconds' => 600, 'created_at' => now(), 'updated_at' => now()]);

        $admin = User::factory()->create(['role' => 'admin']);
        $rows = collect($this->actingAs($admin)->getJson('/api/v1/admin/analytics/hub-themes')->assertOk()->json('themes'))->keyBy('theme');
        $this->assertSame(2, $rows['doux']['assigned']);
        $this->assertSame(1, $rows['doux']['kept']);
        $this->assertSame(0.5, $rows['doux']['keptRate']);
        $this->assertSame(1, $rows['doux']['leftBy']);
        $this->assertSame(1, $rows['encre']['chosenBy']);
        $this->assertSame(1, $rows['encre']['current']);
        $this->assertEquals(10, $rows['doux']['activeMinutesPerStudent']);
    }

    public function test_a_student_cannot_read_the_owner_table(): void
    {
        $this->actingAs($this->student())->getJson('/api/v1/admin/analytics/hub-themes')->assertForbidden();
    }
}
