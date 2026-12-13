import { useContext, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { AuthContext } from '../context/AuthContext';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { loginWithAccessCode } from '../services/authService';
import { formatAccessCode } from '../features/family/age';
import AuthShell, { AuthSubmit } from '../components/auth/AuthShell';

/**
 * /code — l'enfant dont le parent a créé le compte entre avec son CODE D'ACCÈS (PARENT_SPACE.md §2quater) : huit
 * caractères, écrits « K7M2-P9QX », mis en forme au fil de la frappe. Ni adresse, ni mot de passe.
 */
export default function AccessCodeLogin() {
  const { t } = useTranslation('auth');
  useDocumentMeta(t('accessCode.metaTitle'));
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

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
    <AuthShell title={t('accessCode.title')} subtitle={t('accessCode.subtitle')}>
      <form className="space-y-5" onSubmit={submit}>
        {error && <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div>}
        <div>
          <label htmlFor="access-code" className="block text-sm font-medium text-slate-700">{t('accessCode.label')}</label>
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
            className="mt-1.5 block h-14 w-full rounded-xl border border-slate-300 bg-white px-4 text-center font-mono text-2xl font-bold tracking-[0.15em] text-slate-900 placeholder-slate-300 shadow-sm focus:border-nav-accent focus:outline-none focus:ring-4 focus:ring-nav-accent/15"
          />
          <p className="mt-2 text-xs text-slate-500">{t('accessCode.help')}</p>
        </div>
        <AuthSubmit loading={loading}>{loading ? t('accessCode.buttonLoading') : t('accessCode.button')}</AuthSubmit>
      </form>
    </AuthShell>
  );
}
