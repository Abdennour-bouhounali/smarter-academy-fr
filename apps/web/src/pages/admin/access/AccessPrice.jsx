import { useContext, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AuthContext } from '../../../context/AuthContext';
import { usePayments } from '../../../context/PaymentsContext';
import { useAdminResource } from '../../../hooks/useAdminResource';
import { fetchAccessPrice, updateAccessPrice } from '../../../services/admin/accessPolicyService';
import { centsOf } from '../../../features/admin/access/accessPolicies';
import { formatEur } from '../../../utils/money';
import { AdminCard, btnPrimary, ErrorBox, input as inputClass, Loading } from '../adminUi';

/** « Prix » : combien coûte l'accès complet. Les pages des visiteurs lisent ce montant ; qui a payé garde son offre. */
export default function AccessPrice() {
  const { t } = useTranslation('admin');
  const { token } = useContext(AuthContext);
  const { refresh } = usePayments();
  const { data, loading, error, reload, setData } = useAdminResource(fetchAccessPrice);
  const [amount, setAmount] = useState('');
  const [interval, setInterval] = useState('year');
  const [state, setState] = useState(null);

  useEffect(() => {
    if (!data?.price) return;
    setAmount(formatEur(data.price.amountCents).replace(/\s*€/, ''));
    setInterval(data.price.interval);
  }, [data]);

  if (error) return <ErrorBox message={error} onRetry={reload} />;
  if (!data) return loading && <Loading label={t('common.loading')} rows={2} />;

  const cents = centsOf(amount);
  const same = data.price?.amountCents === cents && data.price?.interval === interval;
  const save = async (event) => {
    event.preventDefault();
    if (cents === null) {
      setState({ error: t('access.price.invalid') });
      return;
    }
    setState({ busy: true });
    try {
      setData(await updateAccessPrice(token, cents, interval));
      setState({ saved: true });
      refresh();
    } catch (caught) {
      setState({ error: caught.message });
    }
  };

  return (
    <AdminCard title={t('access.price.title')} className="max-w-3xl">
      <form onSubmit={save} className="space-y-4" data-access-price={data.price?.amountCents ?? 'none'}>
        <div className="flex flex-wrap items-end gap-3">
          <label className="font-inter text-xs font-semibold text-slate-600">
            {t('access.price.amount')}
            <input value={amount} onChange={(e) => { setAmount(e.target.value); setState(null); }} inputMode="decimal" className={`${inputClass} mt-1 block w-36 text-end text-lg font-bold`} />
          </label>
          <label className="font-inter text-xs font-semibold text-slate-600">
            {t('access.price.interval')}
            <select value={interval} onChange={(e) => { setInterval(e.target.value); setState(null); }} className={`${inputClass} mt-1 block w-40`}>
              <option value="month">{t('access.price.month')}</option>
              <option value="year">{t('access.price.year')}</option>
            </select>
          </label>
          <button type="submit" className={btnPrimary} disabled={same || state?.busy}>{state?.busy ? t('common.busy') : t('common.save')}</button>
        </div>
        {state?.error && <p role="alert" className="font-inter text-sm text-rose-700">{state.error}</p>}
        {state?.saved && <p role="status" className="font-inter text-sm text-emerald-700">{t('access.price.saved')}</p>}

        <ul className="space-y-2 border-t border-slate-100 pt-4 font-inter text-sm text-slate-700">
          <li data-access-price-shown={data.paymentsOpen ? 'price' : 'zero'}>
            {data.paymentsOpen && data.price
              ? t('access.price.shownOpen', { price: formatEur(data.price.amountCents) })
              : t(data.paymentsOpen ? 'access.price.shownNone' : 'access.price.shownClosed', { zero: formatEur(0) })}
          </li>
          <li>{t('access.price.subscribers', { count: data.subscribers })}</li>
          {!data.matchesProvider && <li className="text-amber-800" data-access-price-mismatch>{t('access.price.mismatch')}</li>}
        </ul>
      </form>
    </AdminCard>
  );
}
