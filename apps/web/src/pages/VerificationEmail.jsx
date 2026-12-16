import { useContext, useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { AuthContext } from '../context/AuthContext';
import { resendVerificationEmail } from '../services/authService';
import { postAuthPath } from '../features/classJoin/pendingClassJoin';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import AuthShell from '../components/auth/AuthShell';
import { CONTACT_EMAIL } from '../data/contact';

/**
 * « VÉRIFIEZ VOTRE ADRESSE E-MAIL ».
 *
 * L'écran d'attente entre l'inscription et l'espace élève. Il sert deux
 * publics à la fois :
 *
 *   - celui qui vient de s'inscrire et n'a encore rien cliqué ;
 *   - celui qui REVIENT du lien reçu par courriel, l'API l'ayant redirigé
 *     ici avec `?statut=succes|deja-verifie|invalide` (`invalide` couvre
 *     aussi le lien expiré ou altéré) ;
 *   - celui dont le PREMIER envoi a échoué à l'inscription
 *     (`?statut=envoi-echoue`, posé par Register.jsx) : on ne lui dit pas
 *     « Nous avons envoyé », on lui propose le renvoi.
 *
 * ── Ce que cette page n'est PAS ──────────────────────────────────────────
 * Elle ne garde aucune porte. La fermeture de l'espace élève est le fait du
 * serveur (middleware `email.verified`), pas de cet écran : quelqu'un qui
 * taperait /espace directement se heurterait au refus de l'API, pas à
 * l'absence de cette page.
 *
 * ── « Modifier mon adresse » ─────────────────────────────────────────────
 * Volontairement ABSENT. Changer l'adresse d'un compte demande un point
 * d'entrée qui n'existe pas côté serveur, et l'inventer ici ouvrirait une
 * question de sécurité entière (que faire des liens déjà émis, comment
 * empêcher de revendiquer l'adresse d'un autre). Tant que ce point d'entrée
 * n'existe pas, la page propose la seule issue honnête : recommencer avec
 * une autre adresse, ou nous écrire.
 */
export default function VerificationEmail() {
  const { t } = useTranslation('auth');
  const { user, token, logout, refreshUser } = useContext(AuthContext);
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const [sending, setSending] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const statut = searchParams.get('statut');

  useDocumentMeta(t('verifyMetaTitle'), t('verifyMetaDescription'));

  // On relit le compte à CHAQUE arrivée, pas seulement au retour du lien :
  // l'élève a pu cliquer le lien sur son téléphone, et cet onglet — renvoyé
  // ici par ProtectedRoute en tentant d'ouvrir son espace — croirait encore
  // l'adresse non vérifiée. C'est le serveur qui sait ; s'il dit « vérifiée »,
  // l'effet suivant ouvre l'espace.
  useEffect(() => {
    if (!token) return;

    refreshUser?.();
  }, [statut, token, refreshUser]);

  // Vérifié : l'élève n'a plus rien à faire ici. Venu du lien d'une classe,
  // il y retourne — la page du lien rejoint seule (ou constate que la
  // vérification l'a déjà fait côté serveur : alreadyMember).
  useEffect(() => {
    if (user?.emailVerified) {
      // each role at home: the teacher in his space, the parent in hers (where she creates her children's accounts)
      const home = user.role === 'teacher' ? '/enseignant' : user.role === 'parent' ? '/parent' : null;
      navigate(home ?? postAuthPath(user, user.grade ? '/espace' : '/espace/bienvenue'), { replace: true });
    }
  }, [user, navigate]);

  const handleResend = async () => {
    setSending(true);
    setFeedback('');
    setErrorMsg('');
    try {
      const data = await resendVerificationEmail(token);
      setFeedback(data.alreadyVerified ? t('verifyAlreadyShort') : t('verifyResent'));
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setSending(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const clearStatut = () => {
    searchParams.delete('statut');
    setSearchParams(searchParams, { replace: true });
  };

  const done = statut === 'succes' || statut === 'deja-verifie';

  return (
    <AuthShell
      title={t('verifyTitle')}
      subtitle={statut === 'envoi-echoue' ? undefined : t('verifySent', { email: user?.email || '—' })}
      filled={done ? 5 : 4}
      say={t(done ? 'shell.full.other' : 'shell.verify')}
      footer={
        <>
          {t('wrongAddress')}{' '}
          <a href={`mailto:${CONTACT_EMAIL}`} className="lnk">
            {CONTACT_EMAIL}
          </a>
        </>
      }
    >
      {statut === 'invalide' && (
        <p role="alert" className="fb warn">
          {t('verifyLinkExpired')}
        </p>
      )}
      {statut === 'envoi-echoue' && (
        <p role="alert" className="fb warn">
          {t('verifySendFailed')}
        </p>
      )}
      {statut === 'deja-verifie' && <p className="fb ok">{t('verifyAlready')}</p>}
      {statut === 'succes' && <p className="fb ok">{t('verifyDone')}</p>}

      <p className="hint">{t('verifyValidity')}</p>

      {user?.consentStatus === 'pending' && (
        <p data-guardian-note className="fb warn">
          {t('birth.guardianNote')}
        </p>
      )}
      {feedback && (
        <p role="status" className="fb ok">
          {feedback}
        </p>
      )}
      {errorMsg && (
        <p role="alert" className="fb">
          {errorMsg}
        </p>
      )}

      {token ? (
        <>
          <button
            type="button"
            className="btn wide"
            onClick={() => {
              clearStatut();
              handleResend();
            }}
            disabled={sending}
          >
            {sending ? t('sending') : t('resendEmail')}
          </button>
          <button type="button" className="btn btn--line wide" onClick={handleLogout}>
            {t('logout')}
          </button>
        </>
      ) : (
        <Link to="/login" className="btn wide">
          {t('login')}
        </Link>
      )}
    </AuthShell>
  );
}
