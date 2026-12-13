<?php

namespace App\Domain\Family;

use App\Models\ParentalConsent;
use App\Models\User;
use Illuminate\Validation\Rule;

/**
 * Ce que l'inscription d'un ÉLÈVE demande en plus depuis le 2026-12-13 (PARENT_SPACE.md §2quater) : sa date de
 * naissance, et, avant 15 ans, l'adresse d'un parent. Les deux portes qui créent un compte (courriel + mot de passe,
 * Google) passent par ici : la règle n'est écrite qu'une fois.
 */
final class StudentSignupConsent
{
    /** @return array<string, mixed> */
    public static function rules(?string $role): array
    {
        return [
            'birthDate' => [Rule::requiredIf(self::concerns($role)), 'nullable', 'date_format:Y-m-d', 'before:today', 'after:1920-01-01'],
            'guardianEmail' => ['nullable', 'email', 'max:255'],
        ];
    }

    /** @return array<string, string> */
    public static function messages(): array
    {
        return [
            'birthDate.required' => 'Indique ta date de naissance.',
            'birthDate.date_format' => 'La date de naissance n’est pas valable.',
            'birthDate.before' => 'La date de naissance n’est pas valable.',
            'birthDate.after' => 'La date de naissance n’est pas valable.',
            'guardianEmail.email' => 'L’adresse de ton parent n’est pas valable.',
        ];
    }

    /**
     * Ce qui manque encore, une fois les règles passées : avant 15 ans, l'adresse d'un parent, qui n'est pas la sienne.
     *
     * @return array<string, string[]> vide si tout y est
     */
    public static function missing(?string $role, array $validated, string $ownEmail): array
    {
        if (! self::concerns($role)) {
            return [];
        }
        $guardian = mb_strtolower(trim((string) ($validated['guardianEmail'] ?? '')));
        if ($guardian !== '' && $guardian === mb_strtolower(trim($ownEmail))) {
            return ['guardianEmail' => ['L’adresse de ton parent doit être différente de la tienne.']];
        }
        if ($guardian === '' && Minority::needsGuardian($validated['birthDate'] ?? null)) {
            return ['guardianEmail' => ['Avant 15 ans, il faut l’accord d’un parent : indique son adresse e-mail.']];
        }

        return [];
    }

    /**
     * Écrit la date de naissance sur le compte qui vient de naître, met un moins de 15 ans en attente et envoie la
     * demande (ou l'invitation, à 15 ans ou plus, si une adresse a été donnée).
     *
     * @return ?bool le courriel au parent est-il parti ? `null` : aucun courriel n'était à envoyer
     */
    public static function apply(User $user, array $validated): ?bool
    {
        if (! $user->isStudent() || empty($validated['birthDate'])) {
            return null;
        }
        $minor = Minority::needsGuardian($validated['birthDate']);
        $user->forceFill([
            'birth_date' => $validated['birthDate'],
            'consent_status' => $minor ? User::CONSENT_PENDING : null,
        ])->save();

        $guardian = trim((string) ($validated['guardianEmail'] ?? ''));
        if ($guardian === '') {
            return null;
        }

        return app(ParentalConsentService::class)->request(
            $user, $guardian, $minor ? ParentalConsent::KIND_CONSENT : ParentalConsent::KIND_INVITATION,
        );
    }

    private static function concerns(?string $role): bool
    {
        return ($role ?? User::ROLE_STUDENT) === User::ROLE_STUDENT;
    }
}
