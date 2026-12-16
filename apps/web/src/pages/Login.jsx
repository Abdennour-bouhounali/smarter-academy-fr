import { useState, useContext, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { AuthContext } from '../context/AuthContext';
import { login as loginRequest } from '../services/authService';
import { postAuthPath, readPendingClassJoin } from '../features/classJoin/pendingClassJoin';
import GoogleButton from '../components/auth/GoogleButton';
import AuthShell, { AuthDivider, AuthSubmit } from '../components/auth/AuthShell';
import PasswordInput from '../components/auth/PasswordInput';
import ClassJoinNotice from '../components/auth/ClassJoinNotice';

/**
 * Où va un utilisateur qui vient de s'authentifier.
 *
 * L'élève dont l'adresse n'est pas prouvée part vers l'écran de vérification :
 * le serveur ferme l'espace d'apprentissage tant qu'elle ne l'est pas, et
 * l'envoyer à /espace lui montrerait une suite de refus sans explication.
 * La décision reste au serveur — ceci ne fait que conduire l'élève là où il
 * peut agir.
 */
function postLoginPath(user) {
  if (user.role === 'admin') return '/admin';
  // Le gestionnaire de la librairie (BOOKS_STORE.md §6ter) : le panneau, réduit à la librairie.
  if (user.role === 'book_manager') return '/admin/livres/commandes';
  if (user.role === 'student') {
    // Venu du lien d'une classe : retour sur le lien, qui rejoint seul
    // (pendingClassJoin.js — jamais une URL lue dans la requête).
    return postAuthPath(user, user.emailVerified === false ? '/verification-email' : '/espace');
  }
  // Le professeur vérifie son adresse comme l'élève, puis entre dans SON espace.
  if (user.role === 'teacher') {
    return user.emailVerified === false ? '/verification-email' : '/enseignant';
  }
  // Le parent (PARENT_SPACE.md) : même vérification, puis l'espace parent.
  if (user.role === 'parent') {
    return user.emailVerified === false ? '/verification-email' : '/parent';
  }
  // Le directeur (SCHOOL_ADMIN_SPACE.md) : adresse vérifiée à sa nomination.
  if (user.role === 'school_admin') return '/etablissement';
  return '/';
}

export default function Login() {
  const { t } = useTranslation('auth');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const { login, user } = useContext(AuthContext);
  const navigate = useNavigate();
  const passwordReset = useLocation().state?.passwordReset === true;
  const [pendingJoin] = useState(() => readPendingClassJoin());

  // Redirect if already logged in
  useEffect(() => {
    if (user) {
      navigate(postLoginPath(user));
    }
  }, [user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');

    try {
      const data = await loginRequest(email, password);
      login(data.user, data.token);
      navigate(postLoginPath(data.user));
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      title={t('loginHeading')}
      subtitle={t('loginSubtitle')}
      filled={5}
      say={t('shell.login')}
      footer={
        <>
          {t('noAccountYet')}{' '}
          <Link to="/register" className="lnk">
            {t('registerLink')}
          </Link>
          {/* Les deux autres portes (PARENT_SPACE.md §2quater) : l'enfant qui entre par code, le parent qui entre par lien. */}
          <span className="doors">
            <Link to="/code" className="lnk">
              {t('doors.accessCode')}
            </Link>
            <Link to="/parent/entrer" className="lnk">
              {t('doors.parent')}
            </Link>
          </span>
        </>
      }
    >
      {passwordReset && (
        <div role="status" className="fb ok">
          {t('resetDone')}
        </div>
      )}
      {pendingJoin && <ClassJoinNotice text={t('classJoinPendingLogin', { name: pendingJoin.classroomName || '—' })} />}
      <GoogleButton label={t('continueWithGoogle')} />
      <AuthDivider />

      <form onSubmit={handleSubmit}>
        {errorMsg && (
          <div role="alert" className="fb">
            {errorMsg}
          </div>
        )}

        <div>
          <label htmlFor="email">{t('loginIdLabel')}</label>
          {/* An identifiant (2026-12-14) or an address: the server tells them apart by the « @ ». */}
          <input
            id="email"
            name="email"
            type="text"
            required
            autoCapitalize="none"
            spellCheck={false}
            autoComplete="username"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="inp"
          />
        </div>

        <div>
          <label htmlFor="password">{t('passwordLabel')}</label>
          <PasswordInput
            id="password"
            name="password"
            autoComplete="current-password"
            value={password}
            onChange={setPassword}
          />
        </div>

        <p className="aside-link">
          <Link to="/mot-de-passe-oublie" className="lnk">
            {t('forgotPasswordLink')}
          </Link>
        </p>

        <AuthSubmit loading={loading}>{loading ? t('loginButtonLoading') : t('loginButton')}</AuthSubmit>
      </form>
    </AuthShell>
  );
}
