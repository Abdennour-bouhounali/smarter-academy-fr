<?php

namespace App\Http\Controllers;

use App\Domain\Access\Features\FeatureAccessService;
use App\Domain\Access\Features\FeatureRegistry;
use App\Domain\ThinkingLab\ChallengePresenter;
use App\Domain\ThinkingLab\ChallengeRepository;
use App\Domain\ThinkingLab\GateService;
use App\Domain\ThinkingLab\LadderService;
use App\Domain\ThinkingLab\ThinkingLabException;
use App\Domain\ThinkingLab\VoicedChallenge;
use App\Models\ThinkingLabLesson;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * « مختبر التفكير » — l'échelle des défis, côté élève (THINKING_LAB.md §6–§8).
 *
 * Le client n'envoie JAMAIS une justesse, un compte ou un temps : une réponse brute et un
 * brouillon. Le serveur juge, compte, ouvre les clés et la porte. Toute réponse passe par
 * ChallengePresenter (aucune réponse, clé fermée ou relecture avant la porte).
 */
class ThinkingLabController extends Controller
{
    public function __construct(
        private GateService $gate,
        private ChallengePresenter $presenter,
        private ChallengeRepository $challenges,
        private LadderService $ladder,
        private FeatureAccessService $access,
    ) {}

    /** Le labo d'abord, puis CETTE énigme ou CETTE leçon (une clé inconnue est un contenu inconnu : la route dira 404). */
    private function allow(Request $request, ?string $item = null): void
    {
        $this->access->ensure($request->user(), FeatureRegistry::THINKING_LAB_LADDER);
        if ($item !== null && FeatureRegistry::exists($item)) {
            $this->access->ensure($request->user(), $item);
        }
    }

    private static function refuse(ThinkingLabException $e): JsonResponse
    {
        return response()->json(['message' => $e->reason, 'reason' => $e->reason, ...$e->context], $e->status());
    }

    /** L'échelle : la piste des numéros, les défis ouverts, le prochain numéro. */
    public function home(Request $request): JsonResponse
    {
        $this->allow($request);

        return response()->json($this->presenter->home($request->user()));
    }

    /** « التحدّي 318 » → l'id stable (les liens partagés citent le numéro). */
    public function byNumber(Request $request, int $number): JsonResponse
    {
        $this->allow($request);
        $id = $this->challenges->idForNumber($number);

        return $id === null
            ? response()->json(['message' => 'not_found', 'reason' => 'not_found'], 404)
            : response()->json(['id' => $id, 'number' => $number]);
    }

    public function show(Request $request, string $id): JsonResponse
    {
        $this->allow($request, FeatureRegistry::challengeKey($id));
        try {
            $challenge = $this->gate->challengeOrFail($id);
            if (! $this->ladder->isReachable($request->user(), $id)) {
                throw new ThinkingLabException(ThinkingLabException::LOCKED);
            }

            return response()->json(['challenge' => $this->presenter->challenge($request->user(), $challenge)]);
        } catch (ThinkingLabException $e) {
            return self::refuse($e);
        }
    }

    public function attempt(Request $request, string $id): JsonResponse
    {
        $this->allow($request, FeatureRegistry::challengeKey($id));
        $data = $request->validate([
            'answer' => 'required|string|max:'.(int) config('thinking_lab.honest.max_answer_chars', 300),
            'draft' => 'nullable|string|max:'.(int) config('thinking_lab.honest.max_draft_chars', 2000),
        ]);
        try {
            $result = $this->gate->attempt($request->user(), $id, $data['answer'], $data['draft'] ?? null);
            $challenge = $this->gate->challengeOrFail($id);
            $filled = $this->gate->filled($request->user(), $challenge, $result['progress']);
            $a = $result['attempt'];

            return response()->json([
                'attempt' => [
                    'counted' => $a->counted,
                    'correct' => $a->correct,
                    'outcome' => $result['check']['outcome'],
                    'reason' => $a->reason,
                    'reply' => $this->presenter->reply($filled, $a),
                ],
                'challenge' => $this->presenter->challenge($request->user(), $challenge),
            ]);
        } catch (ThinkingLabException $e) {
            return self::refuse($e);
        }
    }

    public function openKey(Request $request, string $id, int $k): JsonResponse
    {
        $this->allow($request, FeatureRegistry::challengeKey($id));
        try {
            $this->gate->openKey($request->user(), $id, $k);

            return response()->json(['challenge' => $this->presenter->challenge($request->user(), $this->gate->challengeOrFail($id))]);
        } catch (ThinkingLabException $e) {
            return self::refuse($e);
        }
    }

    public function postpone(Request $request, string $id): JsonResponse
    {
        $this->allow($request, FeatureRegistry::challengeKey($id));
        try {
            $this->gate->postpone($request->user(), $id);

            return response()->json(['home' => $this->presenter->home($request->user())]);
        } catch (ThinkingLabException $e) {
            return self::refuse($e);
        }
    }

    public function replay(Request $request, string $id): JsonResponse
    {
        $this->allow($request, FeatureRegistry::challengeKey($id));
        try {
            [$challenge, $progress] = $this->gate->openReplay($request->user(), $id);

            return response()->json(['replay' => $this->presenter->replay($request->user(), $challenge, $progress)]);
        } catch (ThinkingLabException $e) {
            return self::refuse($e);
        }
    }

    /**
     * La VOIX d'une phrase d'un défi raconté (VoicedChallenge) : le clip de CET élève (ses nombres), rendu seulement
     * si la phrase peut être entendue maintenant — une phrase de la séance, une clé fermée, la réponse d'une erreur
     * qu'il n'a pas faite sont refusées comme la relecture l'est (403). Jamais dans le dossier public du site.
     */
    public function voice(Request $request, string $id, string $line): Response
    {
        $this->allow($request, FeatureRegistry::challengeKey($id));
        try {
            $user = $request->user();
            $challenge = $this->gate->challengeOrFail($id);
            if (! $this->ladder->isReachable($user, $id)) {
                throw new ThinkingLabException(ThinkingLabException::LOCKED);
            }
            $p = $this->gate->progress($user, $id);
            $found = VoicedChallenge::line($this->gate->filled($user, $challenge, $p), $line);
            if ($found === null) {
                throw new ThinkingLabException(ThinkingLabException::NOT_FOUND);
            }
            if (! VoicedChallenge::mayHear($found, $p, $this->gate->canReplay($p, $challenge))) {
                throw new ThinkingLabException(str_starts_with($found['needs'], 'key') ? ThinkingLabException::KEY_LOCKED : ThinkingLabException::GATE_CLOSED);
            }
            $path = VoicedChallenge::clipPath($id, $found) ?? throw new ThinkingLabException(ThinkingLabException::NOT_FOUND);

            // PRIVÉ : un clip de la séance ne doit jamais rester dans un cache partagé (BinaryFileResponse est public par défaut).
            return response()->file($path, ['Content-Type' => 'audio/mpeg'])->setPrivate()->setMaxAge(86400);
        } catch (ThinkingLabException $e) {
            return self::refuse($e);
        }
    }

    /** Où CET élève en est d'une leçon : la plus haute étape atteinte, finie ou non. */
    private static function lessonProgress(Request $request, string $id): array
    {
        $mine = ThinkingLabLesson::query()->where('user_id', $request->user()->id)->where('lesson_id', $id)->first();

        return ['stage' => (int) ($mine?->stage ?? 0), 'done' => $mine?->done_at !== null];
    }

    /**
     * Une LEÇON DE MÉTHODE (THINKING_LAB.md « Lessons of method ») : servie entière — elle n'a ni réponse ni porte —
     * avec l'étape où l'élève en est.
     */
    public function lesson(Request $request, string $id): JsonResponse
    {
        $this->allow($request, FeatureRegistry::methodKey($id));
        $lesson = $this->challenges->lesson($id);

        return $lesson === null
            ? response()->json(['message' => 'not_found', 'reason' => 'not_found'], 404)
            : response()->json(['lesson' => $lesson, 'progress' => self::lessonProgress($request, $id)]);
    }

    /** Il a atteint une étape, ou fini la leçon. Ne recule jamais : une étape rouverte ne lui retire rien. */
    public function lessonProgressed(Request $request, string $id): JsonResponse
    {
        $this->allow($request, FeatureRegistry::methodKey($id));
        $lesson = $this->challenges->lesson($id);
        if ($lesson === null) {
            return response()->json(['message' => 'not_found', 'reason' => 'not_found'], 404);
        }
        $data = $request->validate(['stage' => ['required', 'integer', 'min:0', 'max:'.(count($lesson['stages']) - 1)], 'done' => ['sometimes', 'boolean']]);
        $mine = ThinkingLabLesson::query()->firstOrNew(['user_id' => $request->user()->id, 'lesson_id' => $id]);
        $mine->stage = max((int) $mine->stage, (int) $data['stage']);
        // Finie : seulement depuis sa dernière étape — la carte ne se gagne pas en sautant.
        if (($data['done'] ?? false) && (int) $data['stage'] === count($lesson['stages']) - 1 && $mine->done_at === null) {
            $mine->done_at = now();
        }
        $mine->save();

        return response()->json(['progress' => self::lessonProgress($request, $id)]);
    }

    /** La voix d'une phrase d'une leçon : aucun secret, mais jamais dans le dossier public (le même chemin que les défis). */
    public function lessonVoice(Request $request, string $id, string $line): Response
    {
        $this->allow($request, FeatureRegistry::methodKey($id));
        $said = ($this->challenges->lesson($id) ?? [])['lines'][$line] ?? null;
        $path = $said === null ? null : VoicedChallenge::clipPath('lesson-'.$id, ['who' => $said['who'], 'spoken' => $said['say'] ?? $said['text']]);

        return $path === null
            ? response()->json(['message' => 'not_found', 'reason' => 'not_found'], 404)
            : response()->file($path, ['Content-Type' => 'audio/mpeg'])->setPrivate()->setMaxAge(86400);
    }

    /** « ارفع السقف » (kind = ceiling) ou une suite de sommet (kind = part, index). */
    public function extra(Request $request, string $id): JsonResponse
    {
        $this->allow($request, FeatureRegistry::challengeKey($id));
        $data = $request->validate([
            'kind' => 'required|in:ceiling,part',
            'index' => 'nullable|integer|min:0|max:9',
            'answer' => 'required|string|max:'.(int) config('thinking_lab.honest.max_answer_chars', 300),
        ]);
        try {
            return response()->json($this->gate->checkExtra($request->user(), $id, $data['kind'], (int) ($data['index'] ?? 0), $data['answer']));
        } catch (ThinkingLabException $e) {
            return self::refuse($e);
        }
    }
}
