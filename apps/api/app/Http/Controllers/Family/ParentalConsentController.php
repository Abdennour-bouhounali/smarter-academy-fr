<?php

namespace App\Http\Controllers\Family;

use App\Domain\Family\FamilyException;
use App\Domain\Family\Minority;
use App\Domain\Family\ParentalConsentService;
use App\Http\Controllers\Controller;
use App\Http\Controllers\UserPresenter;
use App\Models\ParentalConsent;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/**
 * L'ACCORD DU PARENT (PARENT_SPACE.md §2quater). Trois routes publiques, portées par le jeton du courriel
 * (`/parental-consent/{token}`), et deux pour l'élève qui attend (`/student/guardian`).
 *
 * La page du parent ne reçoit que le prénom de l'enfant et sa classe : jamais son adresse.
 */
class ParentalConsentController extends Controller
{
    public function __construct(private ParentalConsentService $consents) {}

    public function show(string $token): JsonResponse
    {
        return $this->guarded(function () use ($token) {
            $consent = $this->consents->open($token);

            return $this->sealed(['success' => true, 'request' => [
                'kind' => $consent->kind,
                'child' => ['firstName' => $consent->student->first_name, 'grade' => $consent->student->grade],
                'expiresAt' => $consent->expires_at?->toIso8601String(),
            ]]);
        });
    }

    /** Le « oui » : le parent est connecté par la même réponse, sans mot de passe. */
    public function grant(string $token): JsonResponse
    {
        return $this->guarded(function () use ($token) {
            ['parent' => $parent, 'student' => $student] = $this->consents->grant($token);

            return $this->sealed([
                'success' => true,
                'token' => $parent->createToken('parent-token')->plainTextToken,
                'user' => UserPresenter::format($parent),
                'child' => ['id' => $student->id, 'firstName' => $student->first_name],
            ], 201);
        });
    }

    public function refuse(string $token): JsonResponse
    {
        return $this->guarded(function () use ($token) {
            $this->consents->refuse($token);

            return $this->sealed(['success' => true]);
        });
    }

    /** L'élève : où en est la demande faite à son parent ? Jamais l'adresse entière. */
    public function mine(Request $request): JsonResponse
    {
        $student = $request->user();
        $consent = ParentalConsent::where('student_id', $student->id)->latest('id')->first();

        return response()->json(['success' => true, 'guardian' => [
            'needed' => Minority::needsGuardian($student->birth_date),
            'consentStatus' => $student->consent_status,
            'request' => $consent === null ? null : [
                'status' => $consent->isOpen() || $consent->status !== ParentalConsent::STATUS_REQUESTED ? $consent->status : ParentalConsent::STATUS_EXPIRED,
                'kind' => $consent->kind,
                'emailHint' => self::hint($consent->guardian_email),
                'expiresAt' => $consent->expires_at?->toIso8601String(),
            ],
        ]]);
    }

    /** L'élève redemande l'accord, ou corrige l'adresse de son parent. */
    public function ask(Request $request): JsonResponse
    {
        $validated = $request->validate(['guardianEmail' => 'required|email|max:255'], [
            'guardianEmail.required' => 'Indique l’adresse e-mail de ton parent.',
            'guardianEmail.email' => 'L’adresse de ton parent n’est pas valable.',
        ]);
        $student = $request->user();
        if (mb_strtolower(trim($validated['guardianEmail'])) === mb_strtolower((string) $student->email)) {
            return response()->json(['success' => false, 'errors' => ['guardianEmail' => ['L’adresse de ton parent doit être différente de la tienne.']]], 422);
        }
        $kind = $student->consent_status === User::CONSENT_PENDING ? ParentalConsent::KIND_CONSENT : ParentalConsent::KIND_INVITATION;

        return response()->json(['success' => true, 'emailSent' => $this->consents->request($student, $validated['guardianEmail'], $kind)]);
    }

    /** « c•••@exemple.fr » : assez pour reconnaître l'adresse, pas assez pour la lire par-dessus l'épaule. */
    private static function hint(string $email): string
    {
        [$local, $domain] = array_pad(explode('@', $email, 2), 2, '');

        return mb_substr($local, 0, 1).'•••@'.$domain;
    }

    private function guarded(callable $run): JsonResponse
    {
        try {
            return $run();
        } catch (FamilyException $e) {
            return $this->sealed(['success' => false, 'reason' => $e->reason, 'message' => $e->getMessage()], $e->status);
        }
    }

    private function sealed(array $body, int $status = 200): JsonResponse
    {
        return response()->json($body, $status)
            ->header('Cache-Control', 'no-store')
            ->header('X-Robots-Tag', 'noindex, nofollow');
    }
}
