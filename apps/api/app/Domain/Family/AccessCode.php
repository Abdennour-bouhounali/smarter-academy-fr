<?php

namespace App\Domain\Family;

use App\Models\User;

/**
 * Le CODE D'ACCÈS d'un enfant dont le parent a créé le compte (PARENT_SPACE.md §2quater) : huit caractères, sans 0/O ni
 * 1/I/L, écrits « K7M2-P9QX ». L'enfant n'a ni adresse ni mot de passe : ce code est sa clé. Il n'existe en clair que
 * dans la réponse qui le crée ; la base n'en garde que le condensat. Le parent en émet un nouveau quand il veut.
 */
final class AccessCode
{
    private const ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';

    private const LENGTH = 8;

    /** @return array{code: string, hash: string} un code neuf, jamais deux fois le même */
    public static function fresh(): array
    {
        do {
            $raw = '';
            for ($i = 0; $i < self::LENGTH; $i++) {
                $raw .= self::ALPHABET[random_int(0, strlen(self::ALPHABET) - 1)];
            }
            $hash = self::hash($raw);
        } while (User::where('access_code_hash', $hash)->exists());

        return ['code' => substr($raw, 0, 4).'-'.substr($raw, 4), 'hash' => $hash];
    }

    /** Le condensat d'un code tel qu'il est tapé : tirets, espaces et casse ne comptent pas. */
    public static function hash(string $typed): string
    {
        return hash('sha256', strtoupper((string) preg_replace('/[^A-Za-z0-9]/', '', $typed)));
    }

    public static function looksValid(string $typed): bool
    {
        return strlen((string) preg_replace('/[^A-Za-z0-9]/', '', $typed)) === self::LENGTH;
    }
}
