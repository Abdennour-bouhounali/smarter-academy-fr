import { useContext, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AuthContext } from '../../context/AuthContext';
import { askGuardian, fetchGuardianStatus } from '../../services/familyService';

/**
 * L'élève de moins de 15 ans qui attend l'accord de son parent (PARENT_SPACE.md §2quater) : à qui nous avons écrit
 * (l'adresse à demi cachée), jusqu'à quand, et un champ pour corriger l'adresse ou redemander. Rien pour un compte
 * qui n'attend personne.
 */
export default function GuardianWaiting() {
  const { t, i18n } = useTranslation('family');
  const { token, user } = useContext(AuthContext);
  const waiting = user?.consentStatus === 'pending';
  const [guardian, setGuardian] = useState(null);
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!waiting) return undefined;
    let alive = true;
    fetchGuardianStatus(token).then((d) => alive && setGuardian(d.guardian)).catch(() => {});
    return () => {
      alive = false;
    };
  }, [waiting, token]);

  if (!waiting) return null;

  const until = guardian?.request?.expiresAt
    ? new Date(guardian.request.expiresAt).toLocaleDateString(i18n.language, { day: 'numeric', month: 'long' })
    : null;

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setMessage(null);
    try {
      await askGuardian(token, email.trim());
      setMessage({ ok: true, text: t('waiting.sent') });
      setEmail('');
      setGuardian((await fetchGuardianStatus(token)).guardian);
    } catch (err) {
      setMessage({ ok: false, text: err.message });
    } finally {
      setBusy(false);
    }
  };

  return (
    <section data-guardian-waiting className="rounded-2xl border border-amber-200 bg-amber-50 p-4 sm:p-5">
      <h2 className="font-space text-base font-bold text-amber-950">{t('waiting.title')}</h2>
      <p className="mt-1 font-inter text-sm text-amber-900">
        {guardian?.request?.emailHint ? t('waiting.textTo', { email: guardian.request.emailHint }) : t('waiting.text')}
        {until && ` ${t('waiting.until', { date: until })}`}
      </p>
      <form onSubmit={submit} className="mt-3 flex flex-col gap-2 sm:flex-row">
        <label className="sr-only" htmlFor="guardian-email">{t('waiting.label')}</label>
        <input
          id="guardian-email"
          type="email"
          required
          autoComplete="off"
          placeholder={t('waiting.label')}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="min-h-[44px] flex-1 rounded-xl border border-amber-300 bg-white px-3 font-inter text-sm text-slate-900 focus:border-nav-accent focus:outline-none focus:ring-2 focus:ring-indigo-200"
        />
        <button type="submit" disabled={busy} className="min-h-[44px] rounded-xl bg-nav-accent px-4 font-space text-sm font-bold text-white hover:bg-[#3350c4] disabled:opacity-60">
          {t('waiting.button')}
        </button>
      </form>
      {message && <p role={message.ok ? 'status' : 'alert'} className={`mt-2 font-inter text-sm ${message.ok ? 'text-emerald-800' : 'text-red-700'}`}>{message.text}</p>}
    </section>
  );
}
