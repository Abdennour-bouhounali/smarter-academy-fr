<?php

namespace App\Http\Controllers\Family;

use App\Domain\Compass\CompassService;
use App\Domain\Family\BrevetReadinessService;
use App\Domain\Family\ChildAccountService;
use App\Domain\Family\FamilyException;
use App\Domain\Family\ParentalConsentService;
use App\Domain\Family\ParentLinkService;
use App\Domain\Family\ParentProgressService;
use App\Domain\Family\ParentReportService;
use App\Domain\Identity\PersonName;
use App\Domain\StudyPlan\StudyPlanService;
use App\Http\Controllers\Controller;
use App\Models\ParentalConsent;
use App\Models\StudyTimeDay;
use App\Models\UsagePlaceDay;
use App\Models\UsageSession;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

/**
 * « فضاء الوليّ » — /api/v1/parent/*, derrière can:parent (PARENT_SPACE.md).
 * Chaque lecture d'un enfant passe par ParentLinkService::activeLink() : un
 * lien actif, sinon 404. Aucune réponse ne porte l'adresse de l'élève.
 */
class ParentController extends Controller
{
    public function __construct(
        private ParentLinkService $links,
        private ParentReportService $reports,
        private ParentProgressService $progress,
        private BrevetReadinessService $readiness,
        private ChildAccountService $accounts,
        private ParentalConsentService $consents,
        private StudyPlanService $plans,
        private CompassService $compass,
    ) {}

    /** Les classes pour lesquelles un parent peut créer un compte : le collège. */
    private const GRADES = ['6e', '5e', '4e', '3e'];

    /**
     * Le parent crée le compte de son enfant : ce geste est son accord (PARENT_SPACE.md §2quater). La réponse est le
     * SEUL endroit où le code d'accès existe en clair.
     */
    public function addChild(Request $request): JsonResponse
    {
        PersonName::normalizeRequest($request);
        $validated = $request->validate([
            'firstName' => PersonName::rules()['firstName'],
            'grade' => ['required', 'string', Rule::in(self::GRADES)],
            'birthDate' => ['required', 'date_format:Y-m-d', 'before:today', 'after:1920-01-01'],
            // La même case que partout : en créant l'accès, le parent autorise son enfant.
            'consent' => 'required|accepted',
        ], [
            ...PersonName::messages(),
            'grade.required' => 'Choisissez sa classe.',
            'grade.in' => 'Choisissez sa classe.',
            'birthDate.required' => 'Indiquez sa date de naissance.',
            'birthDate.date_format' => 'La date de naissance n’est pas valable.',
            'birthDate.before' => 'La date de naissance n’est pas valable.',
            'birthDate.after' => 'La date de naissance n’est pas valable.',
            'consent.required' => 'Votre accord est nécessaire pour créer son accès.',
            'consent.accepted' => 'Votre accord est nécessaire pour créer son accès.',
        ]);

        try {
            ['student' => $student, 'code' => $code] = $this->accounts->create($request->user(), $validated);
        } catch (FamilyException $e) {
            return response()->json(['success' => false, 'reason' => $e->reason, 'message' => $e->getMessage()], $e->status);
        }
        $link = $this->links->activeLink($request->user(), $student->id);

        return response()->json(['success' => true, 'child' => $this->child($link), 'accessCode' => $code], 201)
            ->header('Cache-Control', 'no-store');
    }

    /** Un nouveau code d'accès remplace l'ancien — pour un enfant qui entre par code, et pour son parent seulement. */
    public function reissueCode(Request $request, int $studentId): JsonResponse
    {
        $link = $this->links->activeLink($request->user(), $studentId);
        if ($link->student->access_code_hash === null || $this->consents->guardianConsent($request->user(), $link->student) === null) {
            return response()->json(['success' => false, 'reason' => FamilyException::NOT_GUARDIAN, 'message' => 'Ce compte n’entre pas par un code.'], 403);
        }

        return response()->json(['success' => true, 'accessCode' => $this->accounts->reissueCode($link->student)])
            ->header('Cache-Control', 'no-store');
    }

    /**
     * Les données de l'enfant, à télécharger : son compte, sa progression, son temps d'étude, les accords donnés.
     * Jamais ses réponses privées, ses notes ni ses photos de copie (PARENT_SPACE.md §4) : celles-là se demandent par
     * écrit, à l'adresse de la politique de confidentialité.
     */
    public function exportData(Request $request, int $studentId): JsonResponse
    {
        $link = $this->links->activeLink($request->user(), $studentId);
        $student = $link->student;

        return response()->json([
            'success' => true,
            'exportedAt' => now()->toIso8601String(),
            'child' => [
                'firstName' => $student->first_name,
                'lastName' => $student->last_name,
                'grade' => $student->grade,
                'birthDate' => $student->birth_date?->format('Y-m-d'),
                'createdAt' => $student->created_at?->toIso8601String(),
            ],
            'progress' => $this->progress->forStudent($student),
            'studyTime' => StudyTimeDay::where('user_id', $student->id)->orderBy('day')
                ->get(['day', 'surface', 'active_seconds', 'idle_seconds', 'away_seconds', 'leave_count'])
                ->map(fn ($d) => [
                    'day' => $d->day, 'surface' => $d->surface, 'activeSeconds' => (int) $d->active_seconds,
                    'idleSeconds' => (int) $d->idle_seconds, 'awaySeconds' => (int) $d->away_seconds, 'leaves' => (int) $d->leave_count,
                ])->values(),
            // Le détail du même temps, par lieu, et les séances (USAGE_TRACKING.md).
            'usage' => [
                'places' => UsagePlaceDay::where('user_id', $student->id)->orderBy('day')->orderBy('id')->get()
                    ->map(fn ($p) => [
                        'day' => $p->day, 'space' => $p->space, 'item' => $p->item, 'part' => $p->part,
                        'activeSeconds' => $p->active_seconds, 'visits' => $p->visits,
                    ])->values(),
                'sessions' => UsageSession::where('user_id', $student->id)->orderBy('id')->get()
                    ->map(fn ($s) => [
                        'startedAt' => $s->started_at->toIso8601String(), 'lastAt' => $s->last_at->toIso8601String(),
                        'activeSeconds' => $s->active_seconds, 'device' => $s->device,
                    ])->values(),
            ],
            'consents' => ParentalConsent::where('student_id', $student->id)->where('parent_id', $request->user()->id)->orderBy('id')
                ->get()->map(fn ($c) => [
                    'kind' => $c->kind, 'status' => $c->status, 'method' => $c->method, 'version' => $c->consent_version,
                    'decidedAt' => $c->decided_at?->toIso8601String(), 'withdrawnAt' => $c->withdrawn_at?->toIso8601String(),
                ])->values(),
        ])->header('Cache-Control', 'no-store');
    }

    /** Le parent retire son accord : le compte de l'enfant se ferme, ses données restent jusqu'à leur suppression. */
    public function withdrawConsent(Request $request, int $studentId): JsonResponse
    {
        return $this->asGuardian($request, $studentId, fn ($student) => $this->consents->withdraw($request->user(), $student));
    }

    /** Le parent supprime le compte de son enfant, complètement. Le prénom est retapé : le geste ne s'annule pas. */
    public function eraseChild(Request $request, int $studentId): JsonResponse
    {
        $validated = $request->validate(['confirmFirstName' => 'required|string|max:60']);

        return $this->asGuardian($request, $studentId, function ($student) use ($request, $validated) {
            if (mb_strtolower(trim($validated['confirmFirstName'])) !== mb_strtolower(trim((string) $student->first_name))) {
                throw new FamilyException('confirmation_mismatch', 'Le prénom saisi ne correspond pas.');
            }
            $this->consents->erase($request->user(), $student);
        });
    }

    private function asGuardian(Request $request, int $studentId, callable $act): JsonResponse
    {
        $link = $this->links->activeLink($request->user(), $studentId);
        try {
            $act($link->student);
        } catch (FamilyException $e) {
            return response()->json(['success' => false, 'reason' => $e->reason, 'message' => $e->getMessage()], $e->status);
        }

        return response()->json(['success' => true]);
    }

    public function children(Request $request): JsonResponse
    {
        return response()->json([
            'success' => true,
            'children' => $this->links->childrenOf($request->user())->map(fn ($l) => [
                ...$this->child($l),
                ...$this->reports->glance($l->student),
            ])->values(),
        ]);
    }

    public function link(Request $request): JsonResponse
    {
        $validated = $request->validate(['code' => 'required|string|max:32']);

        try {
            $link = $this->links->link($request->user(), $validated['code']);
        } catch (FamilyException $e) {
            return response()->json(['success' => false, 'reason' => $e->reason, 'message' => $e->getMessage()], $e->status);
        }

        return response()->json(['success' => true, 'child' => $this->child($link)], 201);
    }

    public function report(Request $request, int $studentId): JsonResponse
    {
        $request->validate(['week' => 'nullable|integer|min:0|max:52']);
        $link = $this->links->activeLink($request->user(), $studentId);

        return response()->json([
            'success' => true,
            'child' => $this->child($link),
            'report' => $this->reports->week($link->student, (int) $request->query('week', 0)),
        ]);
    }

    /** « التقدّم بالتفصيل » : l'année entière, leçon par leçon (PARENT_SPACE.md §4bis). */
    public function progress(Request $request, int $studentId): JsonResponse
    {
        $link = $this->links->activeLink($request->user(), $studentId);

        return response()->json([
            'success' => true,
            'child' => $this->child($link),
            'progress' => $this->progress->forStudent($link->student),
        ]);
    }

    /** La préparation au brevet, un état par chapitre (BrevetReadinessService). */
    public function readiness(Request $request, int $studentId): JsonResponse
    {
        $link = $this->links->activeLink($request->user(), $studentId);

        return response()->json([
            'success' => true,
            'child' => $this->child($link),
            'readiness' => $this->readiness->forStudent($link->student),
        ]);
    }

    /** Un chapitre : ce qu'il sait faire, ce qui lui manque. */
    public function readinessUnit(Request $request, int $studentId, string $unitCode): JsonResponse
    {
        $link = $this->links->activeLink($request->user(), $studentId);
        $unit = $this->readiness->unitDetail($link->student, $unitCode);
        abort_if($unit === null, 404);

        return response()->json(['success' => true, 'child' => $this->child($link), 'unit' => $unit]);
    }

    /** Son plan : ses jours, sa semaine (« n séances sur 3 »), où il en est aujourd'hui. */
    public function plan(Request $request, int $studentId): JsonResponse
    {
        $link = $this->links->activeLink($request->user(), $studentId);

        return response()->json(['success' => true, 'child' => $this->child($link), 'plan' => $this->plans->forParent($link->student)]);
    }

    /** « Voir le détail » : les questions de ses dernières boussoles et leur résultat, jamais ce qu'il a tapé. */
    public function compass(Request $request, int $studentId): JsonResponse
    {
        $link = $this->links->activeLink($request->user(), $studentId);

        return response()->json(['success' => true, 'child' => $this->child($link), ...$this->compass->detail($link->student)]);
    }

    public function update(Request $request, int $studentId): JsonResponse
    {
        $validated = $request->validate(['weeklyEmail' => 'required|boolean']);
        $link = $this->links->activeLink($request->user(), $studentId);
        $link->update(['weekly_email' => $validated['weeklyEmail']]);

        return response()->json(['success' => true, 'child' => $this->child($link)]);
    }

    public function unlink(Request $request, int $studentId): JsonResponse
    {
        // Le parent qui a donné son accord ne « se délie » pas : il laisserait un enfant de moins de 15 ans sans
        // personne. Il retire son accord (le compte se ferme) ou supprime le compte.
        $link = $this->links->activeLink($request->user(), $studentId);
        if ($this->consents->guardianConsent($request->user(), $link->student) !== null) {
            return response()->json([
                'success' => false,
                'reason' => 'guardian_must_withdraw',
                'message' => 'Vous avez donné votre accord pour ce compte : retirez-le ou supprimez le compte.',
            ], 409);
        }
        $this->links->revokeByParent($request->user(), $studentId);

        return response()->json(['success' => true]);
    }

    /** L'identité d'un enfant côté parent : nom, année — jamais l'adresse. */
    private function child($link): array
    {
        return [
            ...ParentLinkService::identity($link->student),
            'grade' => $link->student->grade,
            'linkedAt' => $link->linked_at?->toIso8601String(),
            'weeklyEmail' => (bool) $link->weekly_email,
            // L'enfant entre-t-il par un code d'accès, et ce parent est-il celui qui a donné son accord ? (§2quater)
            'entersByCode' => $link->student->access_code_hash !== null,
            'guardian' => $this->consents->guardianConsent(request()->user(), $link->student) !== null,
        ];
    }
}
