<?php

namespace App\Http\Controllers;

use App\Domain\Identity\PersonName;
use App\Models\User;

/**
 * La forme de l'utilisateur rendue au frontend — UNE seule définition.
 *
 * Elle était private dans AuthController tant qu'un seul contrôleur en avait
 * besoin. Trois en ont besoin désormais (mot de passe, Google, vérification),
 * et trois copies auraient divergé au premier champ ajouté : un élève connecté
 * par Google aurait reçu un objet différent de celui reçu par mot de passe, et
 * le frontend aurait appris à s'en méfier.
 *
 * ── Ce qui ne sort JAMAIS d'ici ──────────────────────────────────────────
 * Le hachage du mot de passe, le jeton de session, et les identifiants des
 * fournisseurs externes. `hasPassword` dit s'il EXISTE un mot de passe, sans
 * rien en révéler — c'est ce dont l'interface a besoin pour savoir quoi
 * proposer, et c'est tout ce qu'elle obtient.
 */
final class UserPresenter
{
    public static function format(User $user): array
    {
        return [
            'id' => $user->id,
            'firstName' => $user->first_name,
            'lastName' => $user->last_name,
            // Faux tant que « الاسم و اللقب » ne sont pas TOUS DEUX renseignés
            // ET écrits en lettres arabes (comptes antérieurs à leur collecte,
            // ou nom latin) : le frontend fait alors passer l'élève ou
            // l'enseignant par l'étape qui les demande.
            // Un compte né avec un IDENTIFIANT (2026-12-14) a un prénom facultatif et pas de nom : il est complet.
            'nameComplete' => $user->username !== null || PersonName::isComplete($user->first_name, $user->last_name),
            // Un élève sans adresse a un identifiant interne sans boîte aux lettres : il ne sort pas comme une adresse.
            'email' => $user->hasSchoolLogin() && $user->username !== null ? null : $user->email,
            'username' => $user->username,
            'role' => $user->role,
            'grade' => $user->grade,
            'accountStatus' => $user->account_status,
            // Le frontend en a besoin pour router : espace élève, ou écran
            // « vérifiez votre adresse ». La décision reste serveur (le
            // middleware refuse), ceci ne fait qu'éviter un aller-retour.
            // Depuis 2026-12-14 : la porte est-elle ouverte (User::emailGateOpen) — un élève inscrit avec un identifiant
            // n'attend pas sa vérification.
            'emailVerified' => $user->emailGateOpen(),
            // L'accord du parent (PARENT_SPACE.md §2quater) : `pending` tant qu'un enfant de moins de 15 ans attend son
            // parent. `entersByCode` : le compte a été créé par un parent, l'enfant entre par son code d'accès.
            'consentStatus' => $user->consent_status,
            'entersByCode' => $user->access_code_hash !== null,
            // Un compte Google créé avant le 2026-10-22 n'a pas de mot de
            // passe : l'interface ne doit pas lui proposer d'en changer un.
            'hasPassword' => $user->hasPassword(),
            // Le consentement tel qu'il a été donné. `null` pour les comptes
            // antérieurs à sa mise en place — jamais une date fabriquée.
            'legalConsentAt' => optional($user->legal_consent_at)->toIso8601String(),
            'termsAcceptedVersion' => $user->terms_accepted_version,
            'privacyPolicyAcceptedVersion' => $user->privacy_policy_accepted_version,
            // Ambassadeur (« سفير ») : un enseignant désigné par
            // l'administrateur. `canReviewContent` couvre aussi l'admin :
            // c'est lui que l'interface lit pour montrer l'état de
            // publication et le bouton de signalement. Le serveur décide.
            'isAmbassador' => $user->isAmbassador(),
            'canReviewContent' => $user->canReviewAllContent(),
        ];
    }
}
