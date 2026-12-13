<?php

namespace Tests\Feature;

use App\Domain\Family\BrevetReadinessService;
use App\Models\Chapter;
use App\Models\CompassReadinessSnapshot;
use App\Models\CompassSession;
use App\Models\Grade;
use App\Models\LearningPoint;
use App\Models\Lesson;
use App\Models\StudentLearningPointProgress;
use App\Models\Unit;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Carbon;
use Tests\TestCase;

/**
 * L'AVANT / APRÈS de « Ma boussole » (« Deux mois après ») : la fin d'une boussole complète garde la préparation au
 * brevet du moment ; `progress` compare le point de départ (la première photo, qui ne change plus) à aujourd'hui ; « le
 * point » n'écrit rien ; une boussole complète se refait au plus tous les `compass.retake_days` jours (42).
 */
class CompassProgressTest extends TestCase
{
    use RefreshDatabase;

    private const ITEM = '3e.m1.r06';

    /** @var LearningPoint[] */
    private array $points = [];

    protected function setUp(): void
    {
        parent::setUp();
        Carbon::setTestNow('2026-12-12 10:00:00');
        $grade = Grade::create(['code' => '3e', 'name' => '3e', 'level' => 'college', 'order' => 0]);
        $chapter = Chapter::create(['grade_id' => $grade->id, 'code' => 'nombres', 'title' => 'Nombres', 'order' => 0]);
        $unit = Unit::create(['chapter_id' => $chapter->id, 'code' => 'u-racines', 'title' => 'Racines', 'order' => 1]);
        $lesson = Lesson::create(['chapter_id' => $chapter->id, 'unit_id' => $unit->id, 'code' => 'lecon-d', 'title' => 'Leçon D', 'status' => 'available',
            'duration_minutes' => 45, 'tier' => 'free', 'order' => 0]);
        foreach (range(1, 3) as $n) {
            $this->points[] = LearningPoint::create(['lesson_id' => $lesson->id, 'code' => "3e_lecon-d_P{$n}", 'title' => "Point {$n}", 'order' => $n]);
        }
    }

    protected function tearDown(): void
    {
        Carbon::setTestNow();
        parent::tearDown();
    }

    private function student(): array
    {
        $user = User::factory()->create(['role' => 'student', 'grade' => '3e']);

        return [$user, $this->tokenOf($user)];
    }

    private function tokenOf(User $user): string
    {
        return $user->createToken('t')->plainTextToken;
    }

    private function api(string $token)
    {
        $this->app['auth']->forgetGuards();

        return $this->withHeader('Authorization', "Bearer {$token}");
    }

    private function check(string $token): string
    {
        $uuid = $this->api($token)->postJson('/api/v1/compass/sessions', [
            'targets' => [self::ITEM], 'pointerLesson' => 'lecon-d', 'pointerSource' => 'student', 'schoolYear' => '2026/2027',
        ])->assertOk()->json('compass.active.uuid');
        $this->api($token)->postJson("/api/v1/compass/sessions/{$uuid}/finish")->assertOk();

        return $uuid;
    }

    private function master(User $user): void
    {
        foreach ($this->points as $p) {
            StudentLearningPointProgress::updateOrCreate(['user_id' => $user->id, 'learning_point_id' => $p->id],
                ['status' => 'mastered', 'confidence' => 0.9, 'last_evidence_at' => now()]);
        }
    }

    private function readiness(string $token): array
    {
        return $this->api($token)->getJson('/api/v1/student/parents/readiness')->assertOk()->json('readiness');
    }

    public function test_progress_is_null_until_a_check_finishes(): void
    {
        [, $token] = $this->student();
        $this->assertArrayHasKey('progress', $this->readiness($token));
        $this->assertNull($this->readiness($token)['progress']);
    }

    public function test_a_finished_check_writes_one_snapshot_and_progress_compares_it_with_today(): void
    {
        [$user, $token] = $this->student();
        $this->check($token);

        $this->assertSame(1, CompassReadinessSnapshot::where('user_id', $user->id)->count());
        $snap = CompassReadinessSnapshot::where('user_id', $user->id)->first();
        $this->assertSame(['u-racines' => 'not_measured'], $snap->units);
        // idempotent : une seconde fin de la même session ne fait qu'un refus, aucune seconde photo
        $this->api($token)->postJson("/api/v1/compass/sessions/{$this->sessionUuid($snap)}/finish")->assertStatus(409);
        $this->assertSame(1, CompassReadinessSnapshot::where('user_id', $user->id)->count());

        $progress = $this->readiness($token)['progress'];
        $this->assertSame(['date' => '2026-12-12', 'ready' => 0, 'almost' => 0, 'toWork' => 0, 'notMeasured' => 1], $progress['first']);
        $this->assertSame([], $progress['units']);

        // Il travaille : la préparation d'aujourd'hui est vivante, sans attendre une autre boussole.
        Carbon::setTestNow('2027-01-20 09:00:00');
        $token = $this->tokenOf($user); // un jeton vit 30 jours
        $this->master($user);
        $progress = $this->readiness($token)['progress'];
        $this->assertSame(['date' => '2026-12-12', 'ready' => 0, 'almost' => 0, 'toWork' => 0, 'notMeasured' => 1], $progress['first']);
        $this->assertSame(['date' => '2027-01-20', 'ready' => 1, 'almost' => 0, 'toWork' => 0, 'notMeasured' => 0], $progress['last']);
        $this->assertSame([['code' => 'u-racines', 'title' => 'Racines', 'from' => 'not_measured', 'to' => 'ready']], $progress['units']);

        // Le parent lit la même chose (le même service).
        $this->assertSame($progress, app(BrevetReadinessService::class)->forStudent($user->fresh())['progress']);
    }

    public function test_the_first_snapshot_never_changes(): void
    {
        [$user, $token] = $this->student();
        $this->check($token);
        Carbon::setTestNow('2027-02-01 10:00:00');
        $token = $this->tokenOf($user);
        $this->master($user);
        $this->check($token);

        $this->assertSame(2, CompassReadinessSnapshot::where('user_id', $user->id)->count());
        $this->assertSame(['ready' => 1], array_filter(CompassReadinessSnapshot::where('user_id', $user->id)->latest('id')->first()->counts));
        $progress = $this->readiness($token)['progress'];
        $this->assertSame('2026-12-12', $progress['first']['date']);
        $this->assertSame(0, $progress['first']['ready']);
        $this->assertSame(1, $progress['last']['ready']);
    }

    public function test_a_point_writes_no_snapshot(): void
    {
        [$user, $token] = $this->student();
        $uuid = $this->api($token)->postJson('/api/v1/compass/sessions', [
            'targets' => [self::ITEM], 'pointerLesson' => 'lecon-d', 'pointerSource' => 'student', 'schoolYear' => '2026/2027',
            'kind' => 'point', 'unit' => 'u-racines',
        ])->assertOk()->json('compass.active.uuid');
        $this->api($token)->postJson("/api/v1/compass/sessions/{$uuid}/finish")->assertOk();

        $this->assertSame(0, CompassReadinessSnapshot::where('user_id', $user->id)->count());
        $this->assertNull($this->readiness($token)['progress']);
    }

    public function test_the_retake_window_is_forty_two_days_and_says_when_it_opens(): void
    {
        $this->assertSame(42, (int) config('compass.retake_days'));
        [$user, $token] = $this->student();
        $this->assertNull($this->api($token)->getJson('/api/v1/compass')->json('compass.retakeOn'));
        $this->check($token);

        $this->assertSame('2027-01-23', $this->api($token)->getJson('/api/v1/compass')->json('compass.retakeOn'));
        Carbon::setTestNow('2027-01-22 10:00:00');
        $token = $this->tokenOf($user);
        $refused = $this->api($token)->postJson('/api/v1/compass/sessions', [
            'targets' => [self::ITEM], 'pointerLesson' => 'lecon-d', 'pointerSource' => 'student', 'schoolYear' => '2026/2027',
        ])->assertStatus(409)->assertJsonPath('code', 'compass_retake_too_early')->assertJsonPath('retakeOn', '2027-01-23');
        $this->assertStringContainsString('23 janvier', $refused->json('message'));

        Carbon::setTestNow('2027-01-23 10:00:01');
        $this->assertNull($this->api($token)->getJson('/api/v1/compass')->json('compass.retakeOn'));
        $this->check($token);
    }

    private function sessionUuid(CompassReadinessSnapshot $snap): string
    {
        return CompassSession::findOrFail($snap->compass_session_id)->uuid;
    }
}
