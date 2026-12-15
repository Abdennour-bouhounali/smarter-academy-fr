<?php

namespace Tests\Feature;

use App\Domain\ThinkingLab\GateService;
use App\Domain\ThinkingLab\VoicedChallenge;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Carbon;
use Illuminate\Testing\TestResponse;
use Tests\Support\CommercialFixtures;
use Tests\Support\ThinkingLabFixtures;
use Tests\TestCase;

/**
 * Un défi RACONTÉ (`voiced`, THINKING_LAB.md « Voiced challenges ») : la séance guidée et SES VOIX portent la réponse.
 * Avant la porte, ni son texte ni un seul de ses clips ne quitte le serveur ; une clé fermée et la réponse d'une
 * erreur que l'élève n'a pas faite ne s'entendent pas non plus. Chaque élève entend SES nombres.
 */
class ThinkingLabVoicedTest extends TestCase
{
    use CommercialFixtures;
    use RefreshDatabase;
    use ThinkingLabFixtures;

    private User $student;

    private int $h;

    /** @var list<string> */
    private array $bodies = [];

    protected function setUp(): void
    {
        parent::setUp();
        Carbon::setTestNow('2026-12-14 09:00:00');
        $this->useThinkingLabFixture(voiced: true);
        $this->student = $this->student();
        $filled = app(GateService::class)->filled($this->student, app(GateService::class)->challengeOrFail('tl-voiced'));
        $this->h = (int) $filled['voiced']['scene']['props']['depth'];
        $this->assertContains($this->h, self::VOICED_H);
        // Tous les clips de SES nombres existent : seul le droit d'entendre décide.
        foreach (["VOICED-PRESENT {$this->h}", 'VOICED-NO', 'VOICED-TOMORROW', "VOICED-MISTAKE-REPLY {$this->h}", 'SECRET-KEY-1-TL_VOICED', 'SECRET-KEY-2-TL_VOICED', 'SECRET-KEY-3-TL_VOICED', 'SECRET-SESSION-OK '.($this->h * 3)] as $spoken) {
            $this->writeVoicedClip('z', $spoken);
        }
        $this->writeVoicedClip('s', 'SECRET-SESSION-THINK '.($this->h * 3));
    }

    protected function tearDown(): void
    {
        Carbon::setTestNow();
        parent::tearDown();
    }

    private function hit(string $method, string $uri, array $body = []): TestResponse
    {
        $r = $this->withToken($this->tokenOf($this->student))->json($method, "/api/v1/thinking-lab/challenges/tl-voiced{$uri}", $body);
        if (! str_contains($uri, '/voice/')) {
            $this->bodies[] = (string) $r->getContent();
        }

        return $r;
    }

    private function clip(string $line): TestResponse
    {
        return $this->withToken($this->tokenOf($this->student))->get("/api/v1/thinking-lab/challenges/tl-voiced/voice/{$line}");
    }

    private function heard(string $line): string
    {
        $r = $this->clip($line)->assertOk();
        $this->assertSame('audio/mpeg', $r->headers->get('Content-Type'));
        $this->assertStringContainsString('private', (string) $r->headers->get('Cache-Control'));

        return (string) file_get_contents($r->baseResponse->getFile()->getPathname());
    }

    public function test_the_clip_address_is_the_rule_of_the_voice_builder(): void
    {
        // scripts/thinking-lab-voice.mjs : sha1(who + "\n" + spoken), 16 hex — figé ici des deux côtés.
        $this->assertSame(substr(sha1("z\nBonjour 12"), 0, 16), VoicedChallenge::clipHash('z', 'Bonjour 12'));
        $this->assertSame(16, strlen(VoicedChallenge::clipHash('s', 'Le jour 10 ! Pas le jour 12.')));
    }

    public function test_before_the_gate_the_student_gets_the_presentation_and_nothing_of_the_session(): void
    {
        $c = $this->hit('GET', '')->assertOk()->json('challenge');
        $this->assertSame("VOICED-PRESENT {$this->h}", $c['voiced']['lines']['p1']['text']);
        $this->assertSame((string) $this->h, $c['voiced']['scene']['props']['depth']);
        $this->assertArrayNotHasKey('after', $c['voiced']);

        $this->assertSame("CLIP:z:VOICED-PRESENT {$this->h}", $this->heard('p1'), 'la présentation s\'entend, avec SES nombres');
        $this->clip('ok')->assertStatus(403)->assertJsonPath('reason', 'gate_closed');
        $this->clip('s1')->assertStatus(403)->assertJsonPath('reason', 'gate_closed');
        $this->clip('key-1')->assertStatus(403)->assertJsonPath('reason', 'key_locked');
        $this->clip('mistake-0')->assertStatus(403);
        $this->clip('nope')->assertStatus(404);
        $this->clip('key-9')->assertStatus(404);

        // Une erreur déclarée : sa réponse arrive avec le nom de son clip, et ce clip seulement s'ouvre.
        $a = $this->hit('POST', '/attempts', ['answer' => (string) $this->h])->assertOk()->json('attempt');
        $this->assertSame(['kind' => 'mistake', 'text' => "VOICED-MISTAKE-REPLY {$this->h}", 'voice' => 'mistake-0'], $a['reply']);
        $this->assertSame("CLIP:z:VOICED-MISTAKE-REPLY {$this->h}", $this->heard('mistake-0'));

        // Une clé : fermée tant qu'elle n'est pas OUVERTE, même débloquée.
        $this->clip('key-1')->assertStatus(403);
        $this->hit('POST', '/keys/1')->assertOk();
        $this->assertSame('CLIP:z:SECRET-KEY-1-TL_VOICED', $this->heard('key-1'));
        $this->clip('key-2')->assertStatus(403);

        // Trois essais comptés, mais le jour de réflexion n'est pas passé : la séance reste fermée, texte et voix.
        Carbon::setTestNow(now()->addMinutes(3));
        $this->hit('POST', '/attempts', ['answer' => '1', 'draft' => 'une autre idée, plus petite'])->assertOk();
        Carbon::setTestNow(now()->addMinutes(3));
        $third = $this->hit('POST', '/attempts', ['answer' => '2', 'draft' => 'encore une autre piste'])->assertOk()->json('challenge');
        $this->assertSame(3, $third['state']['attemptsCounted']);
        $this->assertFalse($third['state']['canReplay']);
        $this->hit('GET', '/replay')->assertStatus(403);
        $this->clip('s1')->assertStatus(403);
        $this->clip('ok')->assertStatus(403);

        $answer = (string) ($this->h * 3);
        foreach ($this->bodies as $i => $body) {
            $decoded = (string) json_encode(json_decode($body, true), JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
            foreach (['SECRET-SESSION', '"after"', '"session"', '"thoughts"', 'SECRET-KEY-2', 'SECRET-KEY-3', "\"{$answer}\"", " {$answer}"] as $secret) {
                $this->assertStringNotContainsString($secret, $decoded, "« {$secret} » fuit dans la réponse n° {$i}");
            }
        }

        // Le lendemain : la porte s'ouvre, la séance arrive avec ses voix.
        Carbon::setTestNow(now()->addHours(24));
        $this->assertTrue($this->hit('GET', '')->json('challenge.state.canReplay'));
        $replay = $this->hit('GET', '/replay')->assertOk()->json('replay');
        $this->assertSame('SECRET-SESSION-THINK '.$answer, $replay['voiced']['lines']['s1']['text']);
        $this->assertSame($answer, $replay['voiced']['session'][2]['type']['answer']);
        $this->assertSame('SECRET-SESSION-CARD', $replay['voiced']['card']['title']);
        $this->assertSame("CLIP:s:SECRET-SESSION-THINK {$answer}", $this->heard('s1'));
        $this->assertSame('CLIP:z:SECRET-KEY-3-TL_VOICED', $this->heard('key-3'), 'porte franchie : toutes les clés s\'entendent');
    }

    public function test_solving_opens_the_session_and_its_voices_at_once(): void
    {
        $this->clip('ok')->assertStatus(403);
        $this->hit('POST', '/attempts', ['answer' => (string) ($this->h * 3)])->assertOk()->assertJsonPath('attempt.correct', true);
        $this->assertSame('CLIP:z:SECRET-SESSION-OK '.($this->h * 3), $this->heard('ok'));
        $this->hit('GET', '/replay')->assertOk()->assertJsonPath('replay.voiced.solved', 'ok');
    }

    public function test_a_clip_that_was_not_made_is_a_plain_404_and_an_unknown_challenge_gives_nothing(): void
    {
        unlink(config('thinking_lab.content_path').'/voice/tl-voiced/z/'.VoicedChallenge::clipHash('z', 'VOICED-NO').'.mp3');
        $this->clip('no')->assertStatus(404);
        // 2026-12-15 : plus aucun défi verrouillé (tout est ouvert) ; un défi qui n'existe pas ne donne rien.
        $this->withToken($this->tokenOf($this->student))->get('/api/v1/thinking-lab/challenges/no-such-challenge/voice/p1')->assertStatus(404);
    }

    public function test_a_text_challenge_has_no_voiced_block(): void
    {
        $this->hit('POST', '/attempts', ['answer' => '1'])->assertOk();
        $r = $this->withToken($this->tokenOf($this->student))->getJson('/api/v1/thinking-lab/challenges/tl-twin')->assertOk();
        $this->assertNull($r->json('challenge.voiced'));
        $this->withToken($this->tokenOf($this->student))->get('/api/v1/thinking-lab/challenges/tl-twin/voice/p1')->assertStatus(404);
    }
}
