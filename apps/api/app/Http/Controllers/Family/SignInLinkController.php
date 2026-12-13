<?php

namespace App\Http\Controllers\Family;

use App\Domain\Family\FamilyException;
use App\Domain\Family\SignInLinkService;
use App\Domain\Registration\RegistrationGate;
use App\Http\Controllers\Controller;
use App\Http\Controllers\UserPresenter;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/** Le lien d'entrée du parent (PARENT_SPACE.md §2quater) : le demander, puis l'ouvrir. */
class SignInLinkController extends Controller
{
    public function __construct(private SignInLinkService $links) {}

    public function request(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'email' => 'required|email|max:255',
            'accept_legal' => 'nullable|boolean',
        ], ['email.required' => 'Indiquez votre adresse e-mail.', 'email.email' => 'Format email invalide.']);

        return match ($this->links->request($validated['email'], (bool) ($validated['accept_legal'] ?? false), is_string($request->input('parrain')) ? $request->input('parrain') : null)) {
            SignInLinkService::CLOSED => response()->json([
                'success' => false, 'code' => RegistrationGate::CLOSED_CODE, 'message' => RegistrationGate::CLOSED_MESSAGE,
            ], 403),
            SignInLinkService::CONSENT_NEEDED => response()->json([
                'success' => false,
                'code' => 'consent_needed',
                'message' => "Vous devez accepter les Conditions Générales d'Utilisation et la Politique de confidentialité.",
            ], 422),
            default => response()->json(['success' => true]),
        };
    }

    public function consume(Request $request): JsonResponse
    {
        $validated = $request->validate(['token' => 'required|string|size:40']);
        try {
            $parent = $this->links->consume($validated['token']);
        } catch (FamilyException $e) {
            return response()->json(['success' => false, 'reason' => $e->reason, 'message' => $e->getMessage()], $e->status);
        }
        $parent->forceFill(['last_activity_at' => now()])->save();

        return response()->json([
            'success' => true,
            'token' => $parent->createToken('parent-token')->plainTextToken,
            'user' => UserPresenter::format($parent),
        ])->header('Cache-Control', 'no-store');
    }
}
