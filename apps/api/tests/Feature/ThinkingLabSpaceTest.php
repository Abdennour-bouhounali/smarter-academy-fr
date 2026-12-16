<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Carbon;
use Illuminate\Testing\TestResponse;
use Tests\Support\CommercialFixtures;
use Tests\Support\ThinkingLabFixtures;
use Tests\TestCase;

/**
 * L'ESPACE autour des défis (THINKING_LAB.md « The space », 2026-12-14) : un problème du programme vit HORS de
 * l'échelle — toujours atteint, il ne compte pas parmi les défis ouverts et n'ouvre aucun numéro ; une leçon de
 * méthode est servie entière avec sa voix, et le serveur retient l'étape atteinte sans jamais reculer.
 */
class ThinkingLabSpaceTest extends TestCase
{
    use CommercialFixtures;
    use RefreshDatabase;
    use ThinkingLabFixtures;

    private User $student;

    protected function setUp(): void
    {
        parent::setUp();
        Carbon::setTestNow('2026-12-14 09:00:00');
        $this->useThinkingLabFixture(voiced: true, space: true);
        $this->student = $this->student();
    }

    protected function tearDown(): void
    {
        Carbon::setTestNow();
        parent::tearDown();
    }

    private function api(string $method, string $uri, array $body = []): TestResponse
    {
        return $this->withToken($this->tokenOf($this->student))->json($method, "/api/v1/thinking-lab{$uri}", $body);
    }

    public function test_a_programme_problem_is_off_the_ladder_and_always_reachable(): void
    {
        $home = $this->api('GET', '')->assertOk()->json();
        $this->assertSame(['tl-voiced', 'tl-twin'], array_column($home['trail'], 'id'));
        $this->assertSame([['id' => 'tl-programme', 'grade' => '3e', 'unitCode' => 'unit-code', 'unit' => 'UNIT-NAME', 'title' => 'PROGRAMME-TITLE', 'tagline' => 'PROGRAMME-TAGLINE', 'status' => 'open', 'closed' => null]], $home['programme']);
        $this->assertTrue($home['trail'][0]['voiced']);
        $this->assertSame('tl-voiced', $home['next']['id']);

        $shown = $this->api('GET', '/challenges/tl-programme')->assertOk()->json('challenge');
        $this->assertSame('PROGRAMME-TITLE', $shown['track']['title']);
        $this->assertArrayNotHasKey('after', $shown['voiced']);
    }

    public function test_a_programme_problem_in_progress_takes_no_place(): void
    {
        $this->api('POST', '/challenges/tl-programme/attempts', ['answer' => '54', 'draft' => null])->assertOk()->assertJsonPath('attempt.counted', true);
        $home = $this->api('GET', '')->assertOk()->json();
        $this->assertSame(0, $home['openCount']);
        $this->assertSame('trying', $home['programme'][0]['status']);
        // 2026-12-15 : tout est ouvert, le numéro voisin l'était déjà, sans lui.
        $this->assertSame('open', collect($home['trail'])->firstWhere('id', 'tl-twin')['status']);
        $this->assertSame([], $home['open']);
    }

    public function test_a_solved_programme_problem_gives_its_card(): void
    {
        $this->assertSame([], $this->api('GET', '')->json('cards'));
        $this->api('POST', '/challenges/tl-programme/attempts', ['answer' => '55', 'draft' => null])->assertOk()->assertJsonPath('attempt.correct', true);
        $home = $this->api('GET', '')->json();
        $this->assertSame('solved', $home['programme'][0]['status']);
        $this->assertSame([['from' => 'tl-programme', 'title' => 'SECRET-SESSION-CARD', 'text' => 'SECRET-SESSION-CARD-TEXT']], $home['cards']);
    }

    public function test_a_lesson_is_served_whole_with_where_he_is(): void
    {
        $home = $this->api('GET', '')->json();
        $this->assertSame([['id' => 'scan', 'order' => 1, 'letter' => 'S', 'title' => 'LESSON-TITLE', 'tagline' => 'LESSON-TAGLINE', 'stages' => 3, 'stage' => 0, 'done' => false, 'closed' => null]], $home['lessons']);

        $r = $this->api('GET', '/lessons/scan')->assertOk()->json();
        $this->assertSame('LESSON-LINE-ONE', $r['lesson']['lines']['a1']['text']);
        $this->assertCount(3, $r['lesson']['stages']);
        $this->assertSame(['stage' => 0, 'done' => false], $r['progress']);
        $this->api('GET', '/lessons/nope')->assertNotFound();
    }

    public function test_a_lesson_progress_never_goes_back_and_ends_only_on_its_last_stage(): void
    {
        $this->api('POST', '/lessons/scan/progress', ['stage' => 1])->assertOk()->assertJsonPath('progress', ['stage' => 1, 'done' => false]);
        $this->api('POST', '/lessons/scan/progress', ['stage' => 0])->assertOk()->assertJsonPath('progress.stage', 1);
        $this->api('POST', '/lessons/scan/progress', ['stage' => 1, 'done' => true])->assertOk()->assertJsonPath('progress.done', false);
        $this->api('POST', '/lessons/scan/progress', ['stage' => 3])->assertStatus(422);
        $this->api('POST', '/lessons/scan/progress', ['stage' => 2, 'done' => true])->assertOk()->assertJsonPath('progress', ['stage' => 2, 'done' => true]);

        $home = $this->api('GET', '')->json();
        $this->assertTrue($home['lessons'][0]['done']);
        $this->assertSame([['from' => 'lesson-scan', 'title' => 'LESSON-CARD', 'text' => 'LESSON-CARD-TEXT']], $home['cards']);
    }

    public function test_a_lesson_line_is_heard_in_its_spoken_form(): void
    {
        $bytes = $this->writeVoicedClip('z', 'LESSON-SPOKEN-X', 'lesson-scan');
        $r = $this->withToken($this->tokenOf($this->student))->get('/api/v1/thinking-lab/lessons/scan/voice/a2')->assertOk();
        $this->assertSame('audio/mpeg', $r->headers->get('Content-Type'));
        $this->assertSame($bytes, file_get_contents($r->baseResponse->getFile()->getPathname()));
        // Une phrase sans clip, une phrase inconnue : 404, jamais une erreur.
        $this->withToken($this->tokenOf($this->student))->get('/api/v1/thinking-lab/lessons/scan/voice/a1')->assertNotFound();
        $this->withToken($this->tokenOf($this->student))->get('/api/v1/thinking-lab/lessons/scan/voice/zz')->assertNotFound();
    }

    public function test_preloading_a_lesson_s_clips_never_blocks_its_progress_or_an_attempt(): void
    {
        // A lesson asks for its sixty-odd clips at once. Each throttled route keeps its OWN counter: with a shared one
        // (Laravel's default key is the user alone) the progress was refused (429) after the preload, the server kept
        // stage 0, and a student who came back started the lesson again (walk of « Viser », 2026-12-14).
        $token = $this->tokenOf($this->student);
        for ($i = 0; $i < 70; $i++) {
            $this->withToken($token)->get('/api/v1/thinking-lab/lessons/scan/voice/a1');
        }
        $this->api('POST', '/lessons/scan/progress', ['stage' => 1])->assertOk()->assertJsonPath('progress.stage', 1);
        $this->api('POST', '/challenges/tl-voiced/attempts', ['answer' => '1'])->assertStatus(200);
    }

    public function test_a_teacher_cannot_play_the_space(): void
    {
        $teacher = User::factory()->create(['role' => 'teacher']);
        $this->withToken($this->tokenOf($teacher))->getJson('/api/v1/thinking-lab/lessons/scan')->assertForbidden();
    }
}
