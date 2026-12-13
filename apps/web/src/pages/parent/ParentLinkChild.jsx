import { useContext, useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Link2 } from 'lucide-react';
import { AuthContext } from '../../context/AuthContext';
import { useDocumentMeta } from '../../hooks/useDocumentMeta';
import { linkChild } from '../../services/familyService';

/**
 * « Lier un compte avec un code » (PARENT_SPACE.md §2ter) : l'enfant a DÉJÀ un compte et donne son code de liaison.
 * Chemin rare, rangé derrière « Compte » ; le chemin ordinaire est « Créer l'accès de mon enfant » (/parent/enfant).
 */
export default function ParentLinkChild() {
  const { t } = useTranslation('family');
  useDocumentMeta(t('meta.parentLinkChild'));
  const { reload } = useOutletContext();
  const { token } = useContext(AuthContext);
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(null);
  const submit = async (event) => {
    event.preventDefault();
    if (!code.trim()) return;
    setBusy(true);
    setMessage(null);
    try {
      const data = await linkChild(token, code);
      setMessage({ ok: true, text: t('link.success', { name: data.child.firstName }) });
      setCode('');
      reload();
    } catch (e) {
      setMessage({ ok: false, text: t(`errors.${e.reason}`, { defaultValue: e.reason ? t('errors.generic') : e.message }) });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4 lg:mx-auto lg:max-w-2xl">
      <Link to="/parent/compte" className="inline-flex min-h-[44px] items-center gap-1 font-inter text-sm font-bold text-nav-accent">
        <span aria-hidden="true">‹</span> {t('space.linkBack')}
      </Link>
      <section className="grid gap-5 rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 ">
        <div>
          <h2 className="flex items-center gap-2 font-space text-lg font-bold text-slate-900">
            <Link2 size={20} className="text-nav-accent" aria-hidden="true" />
            {t('link.title')}
          </h2>
          <form onSubmit={submit} className="mt-4 space-y-3">
            <label htmlFor="parent-link-code" className="block font-inter text-sm font-semibold text-slate-700">{t('link.label')}</label>
            <input
              id="parent-link-code"
              dir="ltr"
              autoComplete="off"
              spellCheck={false}
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              placeholder={t('link.placeholder')}
              maxLength={12}
              className="w-full rounded-xl border border-slate-300 px-4 py-3 text-center font-mono text-xl tracking-widest text-slate-900 focus:border-nav-accent focus:outline-none focus:ring-2 focus:ring-indigo-200"
            />
            <button
              type="submit"
              disabled={busy || !code.trim()}
              className="w-full rounded-xl bg-nav-accent px-4 py-3 font-space font-bold text-white hover:bg-[#3350c4] disabled:opacity-50"
            >
              {t('link.submit')}
            </button>
            {message && (
              <p role={message.ok ? 'status' : 'alert'} className={`rounded-xl p-3 font-inter text-sm ${message.ok ? 'bg-emerald-50 text-emerald-800' : 'bg-red-50 text-red-700'}`}>
                {message.text}
              </p>
            )}
          </form>
        </div>
        <div className="rounded-xl bg-slate-50 p-4 sm:p-5">
          <h3 className="font-space font-bold text-slate-900">{t('link.howTitle')}</h3>
          <ol className="mt-3 list-decimal space-y-2 ps-5 font-inter text-sm leading-relaxed text-slate-700">
            <li>{t('link.step1')}</li>
            <li>{t('link.step2')}</li>
            <li>{t('link.step3')}</li>
          </ol>
        </div>
      </section>

    </div>
  );
}
