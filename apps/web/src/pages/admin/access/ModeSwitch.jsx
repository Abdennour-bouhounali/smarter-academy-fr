import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ConfirmDialog } from '../../../components/admin/ui/Modal';
import { usePayments } from '../../../context/PaymentsContext';
import { confirmFor, MODES } from '../../../features/admin/access/accessPolicies';
import { useAdminLabels } from '../adminUi';

const ON = {
  free: 'bg-emerald-600 text-white',
  paid: 'bg-violet-600 text-white',
  closed: 'bg-slate-700 text-white',
};

/** Gratuit | Payant | Fermé. `value` null : la liste est mélangée, rien n'est choisi. */
export default function ModeSwitch({ value, onChange, label, options = MODES, busy = false }) {
  const { t } = useTranslation('admin');
  return (
    <div role="radiogroup" aria-label={label} data-access-mode={value ?? 'mixed'} className="inline-flex shrink-0 rounded-lg border border-slate-200 bg-slate-50 p-0.5">
      {options.map((mode) => (
        <button
          key={mode}
          type="button"
          role="radio"
          aria-checked={value === mode}
          disabled={busy}
          data-mode={mode}
          onClick={() => value !== mode && onChange(mode)}
          className={`rounded-md px-3 py-1.5 font-inter text-xs font-semibold transition-colors disabled:opacity-60 ${value === mode ? ON[mode] : 'text-slate-600 hover:bg-white'}`}
        >
          {t(`access.mode.${mode}`)}
        </button>
      ))}
    </div>
  );
}

/**
 * Le geste commun à tous les onglets : confirmer si le changement retire quelque chose, l'envoyer, dire l'échec.
 * `ask({ modes, next, name, run })` — `run` envoie et range la réponse du serveur ; rien ne bouge à l'écran avant elle.
 */
export function useAccessChange() {
  const { t } = useTranslation('admin');
  const L = useAdminLabels();
  const { paymentsOpen } = usePayments();
  const [pending, setPending] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  const go = async (run) => {
    setBusy(true);
    setError(null);
    try {
      await run();
    } catch (caught) {
      setError(caught.message || t('access.errors.save'));
    } finally {
      setBusy(false);
      setPending(null);
    }
  };

  const ask = ({ modes, next, name, run }) => {
    const kind = confirmFor(modes, next, paymentsOpen);
    if (kind) setPending({ kind, name, run });
    else go(run);
  };

  const feedback = (
    <>
      {error && <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 font-inter text-sm text-rose-800">{error}</p>}
      <ConfirmDialog
        open={pending !== null}
        onClose={() => setPending(null)}
        onConfirm={() => go(pending.run)}
        title={pending ? t(`access.confirm.${pending.kind}Title`, { name: pending.name }) : ''}
        message={pending ? t(`access.confirm.${pending.kind}Body`) : ''}
        confirmLabel={pending ? t(`access.confirm.${pending.kind}Action`) : ''}
        tone="danger"
        busy={busy}
        cancelLabel={L.dialog.cancelLabel}
        busyLabel={t('common.busy')}
        closeLabel={L.dialog.closeLabel}
      />
    </>
  );

  return { ask, busy, feedback };
}

/** Une liste titrée, et le geste pour toute la liste. */
export function ModeGroup({ title, hint, value, options, onChange, busy, children }) {
  const { t } = useTranslation('admin');
  return (
    <section className="rounded-xl border border-slate-200 bg-white" data-access-group={title}>
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-slate-50 px-4 py-2.5">
        <div className="min-w-0">
          <h3 className="font-space text-sm font-bold text-slate-900">{title}</h3>
          {hint && <p className="font-inter text-xs text-slate-500">{hint}</p>}
        </div>
        <div className="flex items-center gap-2">
          <span className="font-inter text-xs text-slate-500">{value ? t('access.all') : t('access.allMixed')}</span>
          <ModeSwitch value={value} options={options} busy={busy} onChange={onChange} label={t('access.allOf', { name: title })} />
        </div>
      </header>
      <ul className="divide-y divide-slate-100">{children}</ul>
    </section>
  );
}
