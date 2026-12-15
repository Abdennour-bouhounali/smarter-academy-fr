<?php

namespace Tests\Support;

use App\Domain\ThinkingLab\ChallengeRepository;

/**
 * Un contenu de « مختبر التفكير » FIXE pour les tests : #318 (une copie figée dans tests/Fixtures — la
 * banque de content/ est vidée par la reconstruction française) et trois
 * défis synthétiques aux chaînes reconnaissables (SECRET-…), pour que le balayage des fuites sache
 * exactement quoi chercher et que les tests ne bougent pas quand la banque grandit.
 *
 *   tl-first   #5    primaire, entier 4096, erreur 2048, jumeau tl-twin, plafond 8192, une suite (12)
 *   tl-second  #150  collège, entier 7777
 *   four-arcs-area  #318 (copie figée)
 *   tl-voiced  #160  (seulement avec useThinkingLabFixture(voiced: true)) collège, RACONTÉ : nombres par élève (h = 21 ou 23), entier h × 3, erreur h, sa séance SECRET-SESSION-…
 *                    et ses clips (deux voix) écrits dans le dossier du test
 *   tl-twin    #333  collège, entier 33
 */
trait ThinkingLabFixtures
{
    protected string $thinkingLabDir;

    /** `$voiced` : une AUTRE échelle, pour les tests des défis racontés — tl-voiced (#160) seul devant tl-twin (#333). */
    protected function useThinkingLabFixture(bool $voiced = false, bool $space = false): void
    {
        $real = json_decode((string) file_get_contents(base_path('tests/Fixtures/content/thinking-lab/0318-four-arcs-area.json')), true, 512, JSON_THROW_ON_ERROR);
        unset($real['$schema']);

        $challenges = [
            $this->syntheticChallenge('tl-first', 5, 'primary', '4096', [
                'mistakes' => [['value' => '2048', 'reply' => 'SECRET-MISTAKE-REPLY-FIRST']],
                'twin' => 'tl-twin',
                'ceiling' => ['statement' => 'سؤال أصعب على الفكرة نفسها.', 'answer' => ['check' => 'integer', 'value' => '8192']],
                'parts' => [['prompt' => 'سؤال تابع للقمّة.', 'answer' => ['check' => 'integer', 'value' => '12']]],
                'example' => ['statement' => 'مثال محلول.', 'steps' => ['خطوة أولى.'], 'answer' => '11'],
            ]),
            $this->syntheticChallenge('tl-second', 150, 'middle', '7777'),
            $real,
            $this->syntheticChallenge('tl-twin', 333, 'secondary', '33'),
        ];

        if ($voiced) {
            $challenges = [$this->voicedChallenge(), $this->syntheticChallenge('tl-twin', 333, 'secondary', '33')];
        }

        $lessons = [];
        if ($space) {
            // L'ESPACE : la même échelle racontée, un problème du programme (hors échelle) et une leçon de méthode.
            $challenges[] = $this->syntheticChallenge('tl-programme', 9001, 'programme', '55', [
                'track' => ['kind' => 'programme', 'grade' => '3e', 'unitCode' => 'unit-code', 'unit' => 'UNIT-NAME', 'title' => 'PROGRAMME-TITLE', 'tagline' => 'PROGRAMME-TAGLINE'],
                'voiced' => array_merge($this->voicedChallenge()['voiced'], ['scene' => ['family' => 'well', 'props' => ['depth' => '9']]]),
                'params' => ['vars' => ['h' => self::VOICED_H]],
            ]);
            $lessons[] = [
                'id' => 'scan', 'order' => 1, 'letter' => 'S', 'title' => 'LESSON-TITLE', 'tagline' => 'LESSON-TAGLINE', 'status' => 'published', 'source' => 'LESSON-SOURCE',
                'scene' => ['family' => 'well', 'props' => (object) []],
                'lines' => ['a1' => ['who' => 'z', 'text' => 'LESSON-LINE-ONE'], 'a2' => ['who' => 'z', 'text' => 'LESSON $x$', 'say' => 'LESSON-SPOKEN-X']],
                'stages' => [['title' => 'STAGE-A', 'beats' => [['say' => 'a1']]], ['title' => 'STAGE-B', 'beats' => [['say' => 'a2']]], ['title' => 'STAGE-C', 'beats' => [['card' => true]]]],
                'card' => ['title' => 'LESSON-CARD', 'text' => 'LESSON-CARD-TEXT'],
            ];
        }

        $this->thinkingLabDir = storage_path('framework/testing/thinking-lab-'.getmypid());
        if (! is_dir($this->thinkingLabDir)) {
            mkdir($this->thinkingLabDir, 0777, true);
        }
        file_put_contents($this->thinkingLabDir.'/index.generated.json', json_encode(['count' => count($challenges), 'challenges' => $challenges, 'lessons' => $lessons], JSON_UNESCAPED_UNICODE));
        config(['thinking_lab.content_path' => $this->thinkingLabDir]);
        app(ChallengeRepository::class)->forget();
    }

    private function syntheticChallenge(string $id, int $number, string $band, string $answer, array $extra = []): array
    {
        $tag = strtoupper(str_replace('-', '_', $id));

        return array_merge([
            'id' => $id,
            'number' => $number,
            'title' => "SECRET-TITLE-{$tag}",
            'status' => 'published',
            'family' => 'numbers',
            'band' => $band,
            'summit' => false,
            'licence' => 'FOLK',
            'source' => "SECRET-SOURCE-{$tag}",
            'examTag' => null,
            'rating' => 1234,
            'statement' => 'نصّ التحدّي بدون أي رقم من الجواب.',
            'figure' => null,
            'params' => null,
            'answer' => ['check' => 'integer', 'value' => $answer],
            'parts' => null,
            'mistakes' => [],
            'keys' => [
                ['phase' => 'S', 'text' => "SECRET-KEY-1-{$tag}"],
                ['phase' => 'O', 'text' => "SECRET-KEY-2-{$tag}"],
                ['phase' => 'R', 'text' => "SECRET-KEY-3-{$tag}"],
            ],
            'example' => null,
            'replay' => [
                ['phase' => 'S', 'think' => "SECRET-REPLAY-1-{$tag}"],
                ['phase' => 'R', 'think' => "SECRET-REPLAY-2-{$tag}"],
                ['phase' => 'T', 'think' => "SECRET-REPLAY-3-{$tag}"],
            ],
            'keyMoves' => ["SECRET-KEYMOVE-{$tag}"],
            'move' => ['id' => 'move-'.$id, 'title' => "SECRET-MOVE-{$tag}"],
            'twin' => null,
            'ceiling' => null,
        ], $extra);
    }

    /** Les deux tuples de tl-voiced, dans l'ordre des indices. */
    protected const VOICED_H = [21, 23];

    /** Le défi raconté : chaque phrase porte une marque, celles de `after` la marque SECRET-. */
    private function voicedChallenge(): array
    {
        $z = static fn (string $t) => ['who' => 'z', 'text' => $t];

        return $this->syntheticChallenge('tl-voiced', 160, 'middle', '{h}*3', [
            'params' => ['vars' => ['h' => self::VOICED_H]],
            'statement' => 'VOICED-STATEMENT {h}',
            'mistakes' => [['value' => '{h}', 'reply' => 'VOICED-MISTAKE-REPLY {h}']],
            'voiced' => [
                'scene' => ['family' => 'well', 'props' => ['depth' => '{h}']],
                'lines' => ['p1' => $z('VOICED-PRESENT {h}'), 'no' => $z('VOICED-NO'), 'tomorrow' => $z('VOICED-TOMORROW')],
                'presentation' => [['say' => 'p1'], ['search' => true]],
                'search' => ['prompt' => 'VOICED-PROMPT', 'replies' => ['generic' => 'no', 'repeat' => 'no', 'soon' => 'no', 'draft' => 'no', 'tomorrow' => 'tomorrow']],
                'after' => [
                    'lines' => ['ok' => $z('SECRET-SESSION-OK {=h*3}'), 's1' => ['who' => 's', 'text' => 'SECRET-SESSION-THINK {=h*3}']],
                    'solved' => 'ok',
                    'thoughts' => ['SECRET-SESSION-THOUGHT-A', 'SECRET-SESSION-THOUGHT-B'],
                    'session' => [['thought' => 0], ['say' => 's1'], ['type' => ['label' => 'SECRET-SESSION-LABEL', 'answer' => '{=h*3}', 'wrong' => 'ok', 'right' => 'ok']], ['card' => true]],
                    'card' => ['title' => 'SECRET-SESSION-CARD', 'text' => 'SECRET-SESSION-CARD-TEXT'],
                ],
            ],
        ]);
    }

    /** Écrit un clip (quelques octets reconnaissables) à l'adresse que le serveur calcule pour cette phrase DITE. */
    protected function writeVoicedClip(string $who, string $spoken, string $folder = 'tl-voiced'): string
    {
        $dir = $this->thinkingLabDir."/voice/{$folder}/{$who}";
        if (! is_dir($dir)) {
            mkdir($dir, 0777, true);
        }
        $bytes = "CLIP:{$who}:{$spoken}";
        file_put_contents($dir.'/'.substr(sha1("{$who}\n{$spoken}"), 0, 16).'.mp3', $bytes);

        return $bytes;
    }
}
