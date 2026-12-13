<?php

namespace App\Http\Controllers;

use App\Domain\Classroom\PendingClassJoin;
use App\Domain\Classroom\StudentCredentials;
use App\Domain\Family\AccessCode;
use App\Domain\Family\ReferralService;
use App\Domain\Identity\LegalConsent;
use App\Domain\Identity\PersonName;
use App\Domain\Push\AdminPush;
use App\Domain\Registration\RegistrationGate;
use App\Models\User;
use App\Notifications\VerifyEmailAddress;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Password;

class AuthController extends Controller
{
    public function register(Request $request)
    {
        // LES INSCRIPTIONS FERMÉES (config/registration.php) : aucun compte ne naît ici, sauf l'élève invité par le
        // lien valide d'une classe. Décidé AVANT toute validation : la page n'a rien à corriger, elle a un message à lire.
        $gate = app(RegistrationGate::class);
        if (! $gate->allows($request->input('accountType'), $request->input('classJoinLink'), $request->boolean('classJoinConsent'))) {
            return response()->json([
                'success' => false,
                'code' => RegistrationGate::CLOSED_CODE,
                'message' => RegistrationGate::CLOSED_MESSAGE,
            ], 403);
        }

        PersonName::normalizeRequest($request);
        $role = $request->input('accountType') ?: User::ROLE_STUDENT;
        // LE FORMULAIRE DU 2026-12-14 (propriétaire) : l'élève et le parent choisissent un IDENTIFIANT, le prénom est
        // facultatif ; l'élève donne sa classe, son adresse s'il veut (recommandée), et coche « J'ai 15 ans ou plus, ou
        // un parent est d'accord » — la case remplace la date de naissance et l'adresse du parent. L'enseignant garde
        // son prénom, son nom et son adresse obligatoires.
        $byUsername = in_array($role, [User::ROLE_STUDENT, User::ROLE_PARENT], true);
        if ($byUsername && is_string($request->input('username'))) {
            $request->merge(['username' => mb_strtolower(trim($request->input('username')))]);
        }
        if ($request->input('email') === '') {
            $request->merge(['email' => null]);
        }
        $nameRule = ['string', 'min:'.PersonName::MIN, 'max:'.PersonName::MAX, 'regex:'.PersonName::PATTERN];

        $validated = $request->validate([
            ...($byUsername
                ? [
                    'firstName' => ['nullable', ...$nameRule],
                    'username' => ['required', 'string', 'min:3', 'max:50', 'regex:/^[a-z0-9._-]+$/', 'unique:users,username'],
                ]
                : PersonName::rules()),
            'email' => [$role === User::ROLE_STUDENT ? 'nullable' : 'required', 'email', 'max:255', 'unique:users,email'],
            'password' => ['required', Password::min(8)->letters()->numbers()],
            // LE CONSENTEMENT aux CGU — obligatoire, et réduit à un booléen. Depuis le 2026-12-14 le formulaire le dit
            // par une ligne sous le bouton (« En créant ton compte, tu acceptes… ») et l'envoie à `true`.
            //
            // `accepted` refuse false, "0", "", et l'absence du champ. Le client ne transmet AUCUNE version : les
            // versions acceptées sont écrites par le serveur d'après config/legal.php (voir LegalConsent).
            'accept_legal' => 'required|accepted',
            // Le TYPE de compte, dans une liste blanche. Jamais admin : refusé en 422, pas ignoré.
            'accountType' => ['nullable', 'string', Rule::in(User::SELF_REGISTERABLE_ROLES)],
            'grade' => [Rule::requiredIf($role === User::ROLE_STUDENT), 'nullable', Rule::in(['6e', '5e', '4e', '3e'])],
            // `accepted` s'applique même à un champ absent : la règle n'est donc posée qu'à l'élève.
            ...($role === User::ROLE_STUDENT ? ['ageConfirmed' => ['required', 'accepted']] : []),
            // Arrivé par le LIEN d'une classe, après avoir accepté le texte de partage sur sa page (PendingClassJoin).
            // Un lien périmé est ignoré, il ne fait jamais échouer l'inscription.
            'classJoinLink' => 'nullable|string|max:64',
            'classJoinConsent' => 'nullable|boolean',
        ], [
            'username.required' => 'Choisis un identifiant.',
            'username.min' => 'L’identifiant doit faire au moins 3 caractères.',
            'username.max' => 'L’identifiant ne doit pas dépasser 50 caractères.',
            'username.regex' => 'L’identifiant ne peut contenir que des lettres, des chiffres, un point, un tiret ou un underscore.',
            'username.unique' => 'Cet identifiant est déjà pris. Choisis-en un autre.',
            'grade.required' => 'Choisis ta classe.',
            'grade.in' => 'Choisis ta classe.',
            'ageConfirmed.required' => 'Coche la case : tu as 15 ans ou plus, ou un parent est d’accord.',
            'ageConfirmed.accepted' => 'Coche la case : tu as 15 ans ou plus, ou un parent est d’accord.',
            'email.required' => 'L’adresse e-mail est obligatoire.',
            'email.unique' => 'Un compte existe déjà avec cet email.',
            'email.email' => 'Format email invalide.',
            'password.min' => 'Le mot de passe doit faire au moins 8 caractères.',
            'password.letters' => 'Le mot de passe doit contenir au moins une lettre.',
            'password.numbers' => 'Le mot de passe doit contenir au moins un chiffre.',
            'accept_legal.required' => "Vous devez accepter les Conditions Générales d'Utilisation et la Politique de confidentialité.",
            'accept_legal.accepted' => "Vous devez accepter les Conditions Générales d'Utilisation et la Politique de confidentialité.",
            ...PersonName::messages(),
        ]);

        // Le rôle vient d'une LISTE BLANCHE — jamais d'une valeur libre du client. Le seul moyen de créer un
        // administrateur reste la commande CreateAdmin. Un élève sans adresse reçoit un identifiant interne sans boîte
        // aux lettres (User::hasSchoolLogin) : aucun courriel ne part vers lui, il se connecte par son identifiant.
        //
        // Le consentement naît avec le compte, dans le même INSERT : il n'existe pas d'instant où un compte existe
        // sans lui.
        $email = $validated['email'] ?? null;
        $user = User::create([
            'first_name' => ($validated['firstName'] ?? null) ?: null,
            'last_name' => $byUsername ? null : $validated['lastName'],
            'email' => $email ?? StudentCredentials::uniqueLogin('u'),
            'username' => $byUsername ? $validated['username'] : null,
            'password' => $validated['password'],
            'role' => $role,
            'grade' => $role === User::ROLE_STUDENT ? $validated['grade'] : null,
            ...LegalConsent::current()->attributes(),
        ]);
        if ($role === User::ROLE_STUDENT) {
            $user->forceFill(['age_declared_at' => now()])->save();
        }

        // Notification au tableau de bord (AdminPush) : un élève ou un enseignant vient de s'inscrire.
        if (in_array($user->role, [User::ROLE_STUDENT, User::ROLE_TEACHER], true)) {
            AdminPush::later($user->role === User::ROLE_TEACHER ? 'new_teacher' : 'new_student', $user->id);
        }

        // Un parent venu par le lien d'une autre famille (`/parents?parrain=CODE`) : noté une fois, jamais bloquant.
        app(ReferralService::class)->recordJoin($user, is_string($request->input('parrain')) ? $request->input('parrain') : null);

        if (! empty($validated['classJoinLink'])) {
            $pending = app(PendingClassJoin::class);
            $pending->remember($user, $validated['classJoinLink'], (bool) ($validated['classJoinConsent'] ?? false));
            // L'élève à identifiant n'attend pas sa vérification : il rejoint la classe tout de suite.
            if ($user->emailGateOpen()) {
                $pending->complete($user);
            }
        }

        // L'adresse n'est PAS vérifiée (email_verified_at reste nul) : le courriel qui suit est la seule façon de la
        // prouver. Pas d'adresse : rien à envoyer (`verificationEmailSent: null`).
        //
        // Un échec d'envoi ne fait PAS échouer l'inscription : le compte existe déjà. On répond 201, et
        // `verificationEmailSent: false` dit au frontend de proposer le renvoi tout de suite.
        $sent = $email === null ? null : VerifyEmailAddress::sendTo($user);

        // Un jeton est tout de même délivré. Sauf pour l'élève à identifiant
        // (User::emailGateOpen), il n'ouvre pas l'espace élève. Le middleware `email.verified` refuse chaque route
        // d'apprentissage tant que l'adresse n'est pas prouvée. Ce jeton ne
        // sert qu'à trois choses : lire son propre compte, redemander le
        // courriel, se déconnecter. Sans lui, l'écran « vérifiez votre
        // adresse » ne saurait même pas de qui il parle.
        $token = $user->createToken('student-token')->plainTextToken;

        return response()->json([
            'success' => true,
            'token' => $token,
            'user' => UserPresenter::format($user),
            'verificationEmailSent' => $sent,
        ], 201);
    }

    /**
     * L'enfant dont le parent a créé le compte entre par son CODE D'ACCÈS (AccessCode) : ni adresse, ni mot de passe.
     * Un code inconnu et un compte fermé répondent pareil.
     */
    public function accessCode(Request $request)
    {
        $validated = $request->validate(['code' => 'required|string|max:32'], ['code.required' => 'Tape ton code d’accès.']);

        $user = AccessCode::looksValid($validated['code'])
            ? User::where('access_code_hash', AccessCode::hash($validated['code']))->first()
            : null;

        if ($user === null || ! $user->isStudent() || ! $user->hasActiveAccount()) {
            return response()->json([
                'success' => false,
                'reason' => 'access_code_invalid',
                'message' => 'Ce code n’ouvre aucun compte. Vérifie-le avec ton parent.',
            ], 401);
        }

        $user->forceFill(['last_activity_at' => now()])->save();

        return response()->json([
            'success' => true,
            'token' => $user->createToken('student-token')->plainTextToken,
            'user' => UserPresenter::format($user),
        ]);
    }

    public function login(Request $request)
    {
        // Le champ `email` porte une adresse OU un identifiant (2026-12-14) : sans « @ », c'est un identifiant.
        $request->validate([
            'email' => 'required|string|max:255',
            'password' => 'required',
        ], [
            'email.required' => 'Indique ton identifiant ou ton adresse e-mail.',
        ]);
        $login = trim((string) $request->input('email'));
        $field = str_contains($login, '@') ? 'email' : 'username';
        if ($field === 'username') {
            $login = mb_strtolower($login);
        }

        // Un compte créé par Google n'a pas de mot de passe (NULL, et non un
        // secret aléatoire). Auth::attempt() échouerait de toute façon, mais
        // le message serait « identifiants incorrects » — vrai, et inutile :
        // l'élève a un compte, il se trompe seulement de porte.
        $candidate = User::where($field, $login)->first();

        if ($candidate !== null && ! $candidate->hasPassword()) {
            return response()->json([
                'success' => false,
                'message' => 'Ce compte se connecte avec Google. Utilisez « Continuer avec Google ».',
            ], 401);
        }

        if (Auth::attempt([$field => $login, 'password' => (string) $request->input('password')])) {
            $user = Auth::user();

            // Un compte suspendu ou désactivé n'obtient pas de jeton du tout :
            // le middleware account.active refuserait chaque appel ensuite, mais
            // délivrer un jeton utilisable nulle part n'aurait aucun sens.
            if (! $user->hasActiveAccount()) {
                return response()->json([
                    'success' => false,
                    'message' => $user->account_status === User::STATUS_SUSPENDED
                        ? 'Votre compte est temporairement suspendu.'
                        : 'Votre compte a été désactivé.',
                ], 403);
            }

            // Trace d'activité, utilisée par les indicateurs d'activité
            // (actifs du jour, DAU/WAU/MAU) côté administration.
            $user->forceFill(['last_activity_at' => now()])->save();

            // Une adresse non vérifiée ne REFUSE pas la connexion : elle la
            // limite. L'élève reçoit un jeton et atterrit sur l'écran de
            // vérification (le frontend lit `emailVerified`), d'où il peut
            // redemander le courriel. Refuser ici l'enfermerait dehors sans
            // aucun moyen de s'en sortir.
            $token = $user->createToken($user->role.'-token')->plainTextToken;

            return response()->json([
                'success' => true,
                'token' => $token,
                'user' => UserPresenter::format($user),
            ]);
        }

        return response()->json([
            'success' => false,
            'message' => 'Identifiant, e-mail ou mot de passe incorrect.',
        ], 401);
    }

    public function me(Request $request)
    {
        return response()->json([
            'success' => true,
            'user' => UserPresenter::format($request->user()),
        ]);
    }

    public function logout(Request $request)
    {
        // Révoque le jeton de CETTE session, ici, sur nos serveurs.
        //
        // Un compte connecté par Google n'est PAS déconnecté de Google pour
        // autant : ce sont deux sessions distinctes, chez deux acteurs
        // distincts. Nous n'avons ni le pouvoir ni le droit de fermer la
        // session Google de quelqu'un, et laisser croire le contraire serait
        // trompeur. L'interface le dit à l'élève.
        $request->user()->currentAccessToken()->delete();

        return response()->json([
            'success' => true,
            'message' => 'Déconnecté.',
        ]);
    }

    /**
     * « الاسم و اللقب » — le seul geste par lequel un élève ou un enseignant
     * change son propre nom (profil, ou l'étape d'accueil qui le demande à
     * un compte qui n'en a pas encore). Les deux parties, toujours ensemble :
     * un nom à moitié rempli ne sortirait pas l'utilisateur de l'étape.
     */
    public function updateProfile(Request $request)
    {
        PersonName::normalizeRequest($request);
        $validated = $request->validate(PersonName::rules(), PersonName::messages());

        $user = $request->user();
        $user->update([
            'first_name' => $validated['firstName'],
            'last_name' => $validated['lastName'],
        ]);

        return response()->json([
            'success' => true,
            'user' => UserPresenter::format($user),
        ]);
    }

    /**
     * Updates the current user's grade — the one way a student's default
     * learning context changes after registration. Never touches progress
     * data (which lives client-side, keyed by lesson id, not grade).
     */
    public function updateGrade(Request $request)
    {
        $validated = $request->validate([
            'grade' => 'required|string|max:50',
        ], [
            'grade.required' => 'Merci de sélectionner une classe.',
        ]);

        $user = $request->user();
        $user->update(['grade' => $validated['grade']]);

        return response()->json([
            'success' => true,
            'user' => UserPresenter::format($user),
        ]);
    }
}
