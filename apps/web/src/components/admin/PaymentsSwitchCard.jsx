import { useContext, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AuthContext } from '../../context/AuthContext';
import { usePayments } from '../../context/PaymentsContext';
import { useAdminResource } from '../../hooks/useAdminResource';
import { checkPayments, fetchPaymentsSwitch, updatePaymentsSwitch } from '../../services/admin/paymentsSwitchService';
import { AdminCard, btnPrimary, btnSecondary, formatDate } from '../../pages/admin/adminUi';
import Switch from './ui/Switch';

/**
 * Sends the change the administrator confirmed. Resolves `{ payments }` (the server's new state) or `{ refusal }`
 * when opening is refused because the provider is not configured (`payments_not_configured`, with its `missing`
 * names); any other failure throws.
 */
export async function changePayments(token, open) {
  try {
    return { payments: await updatePaymentsSwitch(token, open) };
  } catch (error) {
    if (error?.code === 'payments_not_configured') return { refusal: { missing: error.missing ?? [] } };
    throw error;
  }
}

/** What is missing, each with what to do about it; the setting's own name beside it, never its value. */
function Missing({ t, names }) {
  return (
    <ul className="mt-1 space-y-1" data-payments-missing>
      {names.map((name) => (
        <li key={name} className="text-slate-700">
          {t(`payments.missingHelp.${name.replace('.', '_')}`, { defaultValue: '' })}{' '}
          <span dir="ltr" className="rounded-md bg-slate-100 px-1.5 py-0.5 font-mono-jetbrains text-[11px]">{name}</span>
        </li>
      ))}
    </ul>
  );
}

/** What Stripe itself answers: can it take money, does it call us, can a subscriber manage his card. */
function StripeCheck({ t, check, onCheck }) {
  const { busy = false, error = false, result = null } = check ?? {};
  const webhookWrong = result?.checks.some((c) => c.id === 'webhook' && ['not_found', 'disabled', 'events_missing'].includes(c.reason));
  return (
    <div className="space-y-2 border-t border-slate-100 pt-3 font-inter text-xs text-slate-600" data-payments-check>
      <button type="button" className={btnSecondary} disabled={busy} onClick={onCheck}>{t(busy ? 'payments.check.busy' : 'payments.check.button')}</button>
      {error && <p role="alert" className="text-rose-600">{t('payments.check.error')}</p>}
      {result && (
        <>
          <ul className="space-y-1.5">
            {result.checks.map((c) => (
              <li key={c.id} className="flex gap-2" data-check={c.id} data-check-ok={c.ok ? 'yes' : 'no'}>
                <span aria-hidden="true" className={`font-bold ${c.ok ? 'text-emerald-600' : 'text-amber-700'}`}>{c.ok ? '✓' : '!'}</span>
                <span>
                  <span className="font-semibold text-slate-800">{t(`payments.check.${c.id}`)}</span>
                  {!c.ok && <span className="block text-amber-800">{t(`payments.check.reason.${c.reason}`)}</span>}
                </span>
              </li>
            ))}
          </ul>
          {webhookWrong && (
            <div className="space-y-1 rounded-lg bg-slate-50 p-2">
              <p>{t('payments.check.address')} <span className="break-all font-mono-jetbrains text-[11px] text-slate-800">{result.webhookUrl}</span></p>
              <p>{t('payments.check.events')} <span className="font-mono-jetbrains text-[11px] text-slate-800">{result.events.join(', ')}</span></p>
            </div>
          )}
          <p>{result.lastEventAt ? t('payments.check.lastEvent', { date: formatDate(result.lastEventAt, { withTime: true }) }) : t('payments.check.noEvent')}</p>
        </>
      )}
    </div>
  );
}

/**
 * The card, without state: what the server said (`payments`), the switch, and — once the switch is pressed — ONE
 * sentence saying what the change does, to confirm or cancel. Nothing is sent before the confirmation.
 */
export function PaymentsSwitchView({ t, payments, loading, pending, saving, error, refusal, onAsk, onConfirm, onCancel, check = null, onCheck = null }) {
  const open = Boolean(payments?.open);
  const by = payments?.lastChange?.by?.name;
  const at = payments?.lastChange?.at;

  return (
    <AdminCard title={t('payments.title')} className="mb-6">
      {payments ? (
        <div className="space-y-3" data-payments={open ? 'open' : 'closed'}>
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className={`font-inter text-sm font-semibold ${open ? 'text-emerald-700' : 'text-slate-800'}`}>
                {open ? t('payments.open') : t('payments.closed')}
              </p>
              <p className="font-inter text-xs text-slate-500">{open ? t('payments.openHint') : t('payments.closedHint')}</p>
            </div>
            <Switch
              on={open}
              label={t('payments.switchLabel')}
              disabled={saving || pending !== null}
              onToggle={() => onAsk(!open)}
              onClass="bg-emerald-600"
              data-payments-switch
            />
          </div>

          <dl className="grid gap-1 border-t border-slate-100 pt-3 font-inter text-xs text-slate-600">
            <div className="flex flex-wrap gap-x-2" data-payments-provider>
              <dt className="font-semibold text-slate-700">{t('payments.provider')}</dt>
              <dd dir="ltr">{payments.provider}</dd>
              <dd data-payments-mode={payments.mode}>{payments.mode === 'live' ? t('payments.modeLive') : t('payments.modeTest')}</dd>
            </div>
            <div data-payments-configured={payments.configured ? 'yes' : 'no'}>
              <dt className="sr-only">{t('payments.configuration')}</dt>
              <dd className={payments.configured ? 'text-emerald-700' : 'text-amber-800'}>
                {payments.configured ? t('payments.configured') : t('payments.notConfigured')}
                {!payments.configured && <Missing t={t} names={payments.missing ?? []} />}
              </dd>
            </div>
            <div data-payments-last-change>
              <dt className="sr-only">{t('payments.lastChangeLabel')}</dt>
              <dd>
                {!payments.lastChange
                  ? t('payments.neverChanged')
                  : by
                    ? t('payments.lastChange', { name: by, date: formatDate(at, { withTime: true }) })
                    : t('payments.lastChangeNoName', { date: formatDate(at, { withTime: true }) })}
              </dd>
            </div>
          </dl>

          {payments.provider === 'stripe' && onCheck && <StripeCheck t={t} check={check} onCheck={onCheck} />}

          {pending !== null && (
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-3" role="alertdialog" aria-label={t('payments.switchLabel')} data-payments-confirm={pending ? 'open' : 'close'}>
              <p className="font-inter text-sm text-slate-800">{pending ? t('payments.confirmOpen') : t('payments.confirmClose')}</p>
              <div className="mt-2 flex flex-wrap gap-2">
                <button type="button" className={btnPrimary} disabled={saving} onClick={onConfirm} data-payments-confirm-yes>
                  {pending ? t('payments.confirmOpenButton') : t('payments.confirmCloseButton')}
                </button>
                <button type="button" className={btnSecondary} disabled={saving} onClick={onCancel} data-payments-confirm-no>
                  {t('payments.cancel')}
                </button>
              </div>
            </div>
          )}

          {refusal && (
            <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-3 font-inter text-xs text-rose-800" data-payments-refusal>
              {t('payments.refusedNotConfigured')}
              <Missing t={t} names={refusal.missing} />
            </div>
          )}

          {saving && <p role="status" className="font-inter text-xs text-slate-500">{t('payments.saving')}</p>}
        </div>
      ) : (
        loading && <p role="status" className="font-inter text-xs text-slate-500">{t('payments.loading')}</p>
      )}
      {error && <p role="alert" className="mt-2 font-inter text-xs text-rose-600">{error}</p>}
    </AdminCard>
  );
}

/** « Paiement en ligne » on the dashboard, beside « Inscriptions »: open or close online payment (§4ter). */
export default function PaymentsSwitchCard() {
  const { t } = useTranslation('admin');
  const { token } = useContext(AuthContext);
  const { refresh } = usePayments();
  const { data, loading, error: loadError, setData } = useAdminResource(fetchPaymentsSwitch);
  const [pending, setPending] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [refusal, setRefusal] = useState(null);
  const [check, setCheck] = useState(null);

  const onCheck = async () => {
    setCheck({ busy: true });
    try {
      setCheck({ result: await checkPayments(token) });
    } catch {
      setCheck({ error: true });
    }
  };

  const onAsk = (next) => {
    setError(null);
    setRefusal(null);
    setPending(next);
  };

  const onConfirm = async () => {
    setSaving(true);
    try {
      const result = await changePayments(token, pending);
      if (result.refusal) setRefusal(result.refusal);
      else {
        setData(result.payments);
        // The administrator's own app follows the switch at once.
        refresh();
      }
    } catch {
      setError(t('payments.error'));
    } finally {
      setSaving(false);
      setPending(null);
    }
  };

  return (
    <PaymentsSwitchView
      t={t}
      payments={data}
      loading={loading}
      pending={pending}
      saving={saving}
      error={error ?? (loadError && t('payments.loadError'))}
      refusal={refusal}
      onAsk={onAsk}
      onConfirm={onConfirm}
      onCancel={() => setPending(null)}
      check={check}
      onCheck={onCheck}
    />
  );
}
