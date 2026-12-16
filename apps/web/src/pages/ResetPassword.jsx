import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { resetPassword } from '../services/authService';
import AuthShell, { AuthSubmit } from '../components/auth/AuthShell';

/**
 * « Choisissez un nouveau mot de passe » — la page où mène le lien du courriel
 * (`?token=…&email=…`, voir ResetPasswordNotification).
 *
 * Le jeton et l'adresse viennent de l'URL et ne servent qu'à être renvoyés au
 * serveur, qui seul décide s'ils sont valables. Une fois le mot de passe
 * changé, toutes les sessions sont fermées : on repart sur la connexion.
 */
export default function ResetPassword() {
  const { t } = useTranslation('auth');
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const token = params.get('token') || '';
  const email = params.get('email') || '';

  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [linkBroken, setLinkBroken] = useState(!token || !email);

  // Mêmes règles que le serveur : 8 caractères, une lettre, un chiffre.
  const strong = password.length >= 8 && /\p{L}/u.test(password) && /\d/.test(password);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    if (password !== confirmation) {
      setErrorMsg(t('resetMismatch'));
      return;
    }
    setLoading(true);
    try {
      await resetPassword({ token, email, password, passwordConfirmation: confirmation });
      navigate('/login', { replace: true, state: { passwordReset: true } });
    } catch (err) {
      if (err.invalidLink) setLinkBroken(true);
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  };

  const field = (id, label, value, setValue, autoComplete) => (
    <div>
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        name={id}
        type="password"
        required
        minLength={8}
        autoComplete={autoComplete}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        className="inp"
      />
    </div>
  );

  return (
    <AuthShell
      title={t('resetTitle')}
      subtitle={t('resetSubtitle')}
      filled={3 + (strong ? 1 : 0) + (strong && password === confirmation ? 1 : 0)}
      say={t('shell.reset')}
      footer={
        <Link to="/login" className="lnk">
          {t('backToLogin')}
        </Link>
      }
    >
      {linkBroken ? (
        <div role="alert">
          <p className="fb warn">{errorMsg || t('resetMissingLink')}</p>
          <Link to="/mot-de-passe-oublie" className="lnk">
            {t('resetRequestNew')}
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit}>
          {errorMsg && (
            <div role="alert" className="fb">
              {errorMsg}
            </div>
          )}
          {field('new-password', t('resetNewPassword'), password, setPassword, 'new-password')}
          {field('confirm-password', t('resetConfirmPassword'), confirmation, setConfirmation, 'new-password')}
          <p className="hint">{t('passwordHint')}</p>
          <AuthSubmit loading={loading}>{loading ? t('resetButtonLoading') : t('resetButton')}</AuthSubmit>
        </form>
      )}
    </AuthShell>
  );
}
