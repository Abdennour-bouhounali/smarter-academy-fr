import { useContext, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { AuthContext } from '../context/AuthContext';
import { loginWithAccessCode } from '../services/authService';
import { formatAccessCode } from '../features/family/age';
import AuthShell, { AuthSubmit } from '../components/auth/AuthShell';

const SIGNS = 8;

/**
 * /code — l'enfant dont le parent a créé le compte entre avec son CODE D'ACCÈS (PARENT_SPACE.md §2quater) : huit
 * caractères, écrits « K7M2-P9QX », mis en forme au fil de la frappe. Ni adresse, ni mot de passe.
 */
export default function AccessCodeLogin() {
  const { t } = useTranslation('auth');
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const signs = code.replace(/[^A-Z0-9]/gi, '').length;

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await loginWithAccessCode(code);
      login(data.user, data.token);
      navigate('/espace', { replace: true });
    } catch (err) {
      setError(err.status === 401 ? t('accessCode.invalid') : err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      title={t('accessCode.title')}
      subtitle={t('accessCode.subtitle')}
      filled={Math.min(5, Math.floor((signs * 5) / SIGNS))}
      say={t(signs >= SIGNS ? 'shell.codeFull' : 'shell.code')}
    >
      <form onSubmit={submit}>
        {error && (
          <div role="alert" className="fb">
            {error}
          </div>
        )}
        <label htmlFor="access-code">{t('accessCode.label')}</label>
        <input
          id="access-code"
          name="code"
          required
          autoFocus
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck="false"
          placeholder="K7M2-P9QX"
          value={code}
          onChange={(e) => setCode(formatAccessCode(e.target.value))}
          className="inp codebox"
        />
        <p className="hint">{t('accessCode.help')}</p>
        <AuthSubmit loading={loading}>{loading ? t('accessCode.buttonLoading') : t('accessCode.button')}</AuthSubmit>
      </form>
    </AuthShell>
  );
}
