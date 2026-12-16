import { useContext, useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { AuthContext } from '../context/AuthContext';
import { completeGoogleSignup, fetchCurrentUser } from '../services/authService';
import { postAuthPath } from '../features/classJoin/pendingClassJoin';
import LegalConsentCheckbox from '../components/auth/LegalConsentCheckbox';
import PersonNameFields from '../components/auth/PersonNameFields';
import AgeConfirmCheckbox from '../components/auth/AgeConfirmCheckbox';
import PasswordInput from '../components/auth/PasswordInput';
import AuthShell, { AuthSubmit } from '../components/auth/AuthShell';
import { nameError, normalizeName, personNameErrors } from '../utils/personName';
import { useDocumentMeta } from '../hooks/useDocumentMeta';

/**
 * LE RETOUR DE GOOGLE — la page d'atterrissage.
 *
 * L'API redirige le navigateur ici avec, dans l'URL, l'un de trois états :
 *
 *   ?etape=connecte&token=…       le compte existait (ou vient d'être lié)
 *   ?etape=consentement&handoff=… compte NEUF : il faut le consentement
 *   ?erreur=…                     refus, panne, ou autorisation annulée
 *
 * ── Pourquoi le jeton passe par l'URL ────────────────────────────────────
 * Le retour de Google est une NAVIGATION : le frontend ne peut pas lire la
 * réponse d'une redirection comme il lirait un fetch. L'URL est donc le seul
 * canal disponible. On la nettoie immédiatement (`replace`) pour que le jeton
 * ne reste ni dans la barre d'adresse, ni dans l'historique, ni dans le
 * référent d'une éventuelle requête suivante.
 *
 * ── Le consentement ──────────────────────────────────────────────────────
 * Un compte neuf n'existe PAS encore à ce stade : le serveur n'a rien créé et
 * ne conserve rien. Tant que la case n'est pas cochée, il n'y a pas de compte
 * — et si l'élève referme l'onglet, il n'en restera aucun (§22).
 */
/**
 * Où atterrit un compte Google authentifié : chaque rôle chez lui. L'élève
 * sans classe scolaire passe par l'accueil qui la lui fait choisir.
 */
function landingFor(user) {
  if (user?.role === 'teacher') return '/enseignant';
  if (user?.role === 'parent') return '/parent';
  if (user?.role === 'school_admin') return '/etablissement';
  if (user?.role === 'admin') return '/admin';
  if (user?.role === 'book_manager') return '/admin/livres/commandes';
  // Arrivé par le lien d'une classe (et consentant) : on y retourne, et la
  // page du lien rejoint seule. Voir features/classJoin/pendingClassJoin.js.
  return postAuthPath(user, user?.grade ? '/espace' : '/espace/bienvenue');
}

export default function AuthGoogle() {
  const { t } = useTranslation('auth');
  const { t: tm } = useTranslation('marketing');
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { login } = useContext(AuthContext);

  const etape = searchParams.get('etape');
  const handoff = searchParams.get('handoff');
  const email = searchParams.get('email');
  const erreur = searchParams.get('erreur');
  // Le type de compte choisi AVANT le départ chez Google, revenu avec le
  // jeton d'attente ; confirmable ici, dans la même liste blanche (élève,
  // enseignant ou parent) que l'inscription classique. Jamais admin.
  const [accountType, setAccountType] = useState(() => {
    const type = searchParams.get('type');
    return type === 'teacher' || type === 'parent' ? type : 'student';
  });

  // « Prénom et nom » : PRÉ-REMPLIS avec ce que Google suggère (`prenom`,
  // `nom`), mais confirmés ici — c'est la première connexion, et le nom
  // enregistré est celui que la personne valide, pas celui de Google.
  // Seuls des noms déjà ARABES sont suggérés (le serveur filtre, et on
  // revérifie ici) : un « Léa » latin ouvrirait l'écran sur une erreur.
  const suggested = (param) => {
    const v = searchParams.get(param) || '';
    return nameError(v) === null ? v : '';
  };
  const [names, setNames] = useState({ firstName: suggested('prenom'), lastName: suggested('nom') });
  const [nameErrors, setNameErrors] = useState({});
  const prefilledByGoogle = Boolean(names.firstName || names.lastName);
  // Le mot de passe, obligatoire depuis le 2026-10-22 : le compte s'ouvre
  // aussi par courriel + mot de passe (GoogleAuthController::complete).
  const [password, setPassword] = useState('');
  // La case « J'ai 15 ans ou plus, ou un parent est d'accord » (2026-12-14) : remplace la date de naissance et
  // l'adresse du parent.
  const [ageConfirmed, setAgeConfirmed] = useState(false);
  const [ageError, setAgeError] = useState('');
  const [passwordError, setPasswordError] = useState(false);
  const [acceptLegal, setAcceptLegal] = useState(false);
  const [consentError, setConsentError] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);

  // Le jeton ne doit être consommé qu'UNE fois : sans ce garde, un nouveau
  // rendu rejouerait la connexion.
  const consumed = useRef(false);

  useDocumentMeta(t('googleMetaTitle'), t('googleMetaDescription'));

  useEffect(() => {
    if (etape !== 'connecte' || consumed.current) return;

    const token = searchParams.get('token');
    if (!token) return;

    consumed.current = true;

    (async () => {
      try {
        const currentUser = await fetchCurrentUser(token);
        login(currentUser, token);
        navigate(landingFor(currentUser), { replace: true });
      } catch {
        setErrorMsg(t('googleRetry'));
      }
    })();
  }, [etape, searchParams, login, navigate]);

  const handleComplete = async (e) => {
    e.preventDefault();
    setConsentError('');
    setErrorMsg('');

    const errors = personNameErrors(names);
    setNameErrors(errors);
    if (Object.keys(errors).length > 0) return;

    // Mêmes règles que le serveur : 8 caractères, une lettre, un chiffre.
    if (password.length < 8 || !/\p{L}/u.test(password) || !/\d/.test(password)) {
      setPasswordError(true);
      return;
    }

    if (accountType === 'student' && !ageConfirmed) {
      setAgeError(t('register.ageRequired'));
      return;
    }

    if (!acceptLegal) {
      setConsentError(tm('consent.required'));
      return;
    }

    setLoading(true);
    try {
      const data = await completeGoogleSignup({
        handoff,
        firstName: normalizeName(names.firstName),
        lastName: normalizeName(names.lastName),
        password,
        acceptLegal,
        accountType,
        ageConfirmed,
      });
      login(data.user, data.token);
      // L'adresse est déjà prouvée par Google : pas d'écran de vérification.
      navigate(landingFor(data.user), { replace: true });
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Les codes d'erreur viennent du SERVEUR et restent des identifiants
  // techniques ; seul leur rendu est traduit. `errors.<code>` n'existant pas
  // pour un code inconnu, on retombe sur le message générique plus bas.
  const messageErreur = erreur ? t(`errors.${erreur}`, { defaultValue: '' }) : '';

  if (erreur || errorMsg) {
    return (
      <AuthShell title={t('googleInterrupted')} filled={4} say={t('shell.forgot')}>
        <p role="alert" className="fb warn">
          {errorMsg || messageErreur || t('googleGenericFail')}
        </p>
        <Link to="/login" className="btn wide">
          {t('backToLogin')}
        </Link>
      </AuthShell>
    );
  }

  // Le compte existait : la session s'ouvre, l'effet ci-dessus conduit à l'espace.
  if (etape === 'connecte') return <AuthShell title={t('connecting')} filled={5} say={t('shell.login')} />;

  // Une URL sans état exploitable.
  if (etape !== 'consentement' || !handoff) {
    return (
      <AuthShell title={t('pageNotDirect')} filled={4} say={t('shell.forgot')}>
        <Link to="/login" className="btn wide">
          {t('goToLogin')}
        </Link>
      </AuthShell>
    );
  }

  // Le consentement : le compte n'existe pas encore.
  const who = accountType === 'student' ? 'student' : 'other';
  const typeButton = (type, label) => (
    <button type="button" onClick={() => setAccountType(type)} aria-pressed={accountType === type} disabled={loading}>
      {label}
    </button>
  );
  return (
    <AuthShell
      title={t('googleLastStep')}
      subtitle={t('googleConfirmed', { email: email || '—' })}
      filled={acceptLegal ? 5 : 4}
      say={t(acceptLegal ? `shell.full.${who}` : 'shell.piece')}
      footer={t('googleNoAccountYet')}
    >
      <form onSubmit={handleComplete}>
        {/* Le type de compte, à confirmer : un professeur venu par la porte élève ne doit pas se retrouver élève. */}
        <div role="group" aria-label={t('accountTypeLabel')} className="seg gap">
          {typeButton('student', t('register.typeStudent'))}
          {typeButton('parent', t('register.typeParent'))}
          {typeButton('teacher', t('register.typeTeacher'))}
        </div>

        <PersonNameFields
          idPrefix="google"
          value={names}
          onChange={(next) => {
            setNames(next);
            setNameErrors({});
          }}
          errors={nameErrors}
          disabled={loading}
          autoFocus={!prefilledByGoogle}
          hint={prefilledByGoogle ? t('name.googlePrefilled') : undefined}
        />

        <div>
          <label htmlFor="google-password">{t('googlePasswordLabel')}</label>
          <PasswordInput
            id="google-password"
            name="password"
            minLength={8}
            autoComplete="new-password"
            value={password}
            onChange={(next) => {
              setPassword(next);
              setPasswordError(false);
            }}
            disabled={loading}
            aria-invalid={passwordError ? 'true' : undefined}
            aria-describedby="google-password-hint"
          />
          <p
            id="google-password-hint"
            role={passwordError ? 'alert' : undefined}
            className={passwordError ? 'hint err' : 'hint'}
          >
            {t('googlePasswordHint')}
          </p>
        </div>

        {accountType === 'student' && (
          <AgeConfirmCheckbox
            id="age-confirmed-google"
            checked={ageConfirmed}
            onChange={(next) => {
              setAgeConfirmed(next);
              if (next) setAgeError('');
            }}
            error={ageError}
            disabled={loading}
          />
        )}

        <LegalConsentCheckbox
          id="accept-legal-google"
          checked={acceptLegal}
          onChange={(next) => {
            setAcceptLegal(next);
            if (next) setConsentError('');
          }}
          error={consentError}
          disabled={loading}
        />

        <AuthSubmit loading={loading}>{loading ? t('creatingAccount') : t('createMyAccount')}</AuthSubmit>
      </form>
    </AuthShell>
  );
}
