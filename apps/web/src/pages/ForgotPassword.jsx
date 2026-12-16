import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { requestPasswordReset } from '../services/authService';
import AuthShell, { AuthSubmit } from '../components/auth/AuthShell';

/**
 * « Mot de passe oublié » — demande du lien par courriel.
 *
 * Après l'envoi, le message est le même que l'adresse existe ou non : le
 * serveur ne le révèle pas, l'écran non plus.
 */
export default function ForgotPassword() {
  const { t } = useTranslation('auth');
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');
    try {
      await requestPasswordReset(email.trim());
      setSent(true);
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      title={t('forgotTitle')}
      subtitle={t('forgotSubtitle')}
      filled={4}
      say={t('shell.forgot')}
      footer={
        <Link to="/login" className="lnk">
          {t('backToLogin')}
        </Link>
      }
    >
      {sent ? (
        <p role="status" className="fb ok">
          {t('forgotSent')}
        </p>
      ) : (
        <form onSubmit={handleSubmit}>
          {errorMsg && (
            <div role="alert" className="fb">
              {errorMsg}
            </div>
          )}
          <div>
            <label htmlFor="email">{t('emailLabel')}</label>
            <input
              id="email"
              name="email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="inp"
            />
          </div>
          <AuthSubmit loading={loading}>{loading ? t('forgotButtonLoading') : t('forgotButton')}</AuthSubmit>
        </form>
      )}
    </AuthShell>
  );
}
