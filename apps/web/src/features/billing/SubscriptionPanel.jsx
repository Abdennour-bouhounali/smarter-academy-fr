import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { CheckCircle2, Clock, CreditCard, Gift, ShieldCheck } from 'lucide-react';
import { cancelRenewal, fetchBilling, openPortal, resumeRenewal, startCheckout } from '../../services/billingService';
import EuroPrice from '../../components/common/EuroPrice';
import { formatEur } from '../../utils/money';
import { longDay } from '../../utils/longDay';
import { LOCALE } from '../../locale';
import { billingView } from './billingView';

const POLL_MS = 2500;
const POLLS = 24; // one minute, then the page says it is slow and stops asking

const CARD = 'rounded-2xl border border-[#E1E4F2] bg-white p-6 text-[#0B1B3F]';
const PRIMARY = 'inline-flex min-h-[50px] items-center justify-center gap-2 rounded-xl bg-nav-accent px-6 font-space font-bold text-white hover:bg-[#3350c4] disabled:cursor-not-allowed disabled:opacity-60';
const QUIET = 'inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 text-sm font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-60';

const longDate = (iso) => new Date(iso).toLocaleDateString(LOCALE, { day: 'numeric', month: 'long', year: 'numeric' });

function Title({ icon: Icon, tone = 'text-nav-accent', children }) {
  return (
    <h2 className="flex items-center gap-3 font-space text-xl font-bold">
      <Icon size={24} className={`flex-shrink-0 ${tone}`} aria-hidden="true" />
      {children}
    </h2>
  );
}

/**
 * The online subscription, for the student (`who="student"`) and for a parent (`who="parent"`, `childId`, `name`).
 * Paying happens on Stripe's page; coming back from it proves nothing (`?statut=succes` only makes this page wait), the
 * access is open when the SERVER says so. `onOpened` runs once when it opens, so the rest of the app drops its locks.
 */
export default function SubscriptionPanel({ who, token, childId = null, name = '', onOpened, codeTo = null }) {
  const { t } = useTranslation('billing');
  const [params, setParams] = useSearchParams();
  const status = params.get('statut');
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(null);
  const [polls, setPolls] = useState(0);
  const [agreed, setAgreed] = useState(false);
  const [asking, setAsking] = useState(false);
  const opened = useRef(onOpened);
  opened.current = onOpened;

  const load = useCallback(
    () => fetchBilling(token, childId).then((d) => { setData(d); setError(null); return d; }),
    [token, childId],
  );
  useEffect(() => {
    let alive = true;
    setData(null);
    load().catch(() => alive && setError('load'));
    return () => { alive = false; };
  }, [load]);

  // The browser's « back » from Stripe shows this page as it was left: its button must work again.
  useEffect(() => {
    const back = (event) => event.persisted && setBusy(null);
    window.addEventListener('pageshow', back);
    return () => window.removeEventListener('pageshow', back);
  }, []);

  const view = data && billingView(data, status === 'succes');
  useEffect(() => {
    if (view !== 'waiting' || polls >= POLLS) return undefined;
    const timer = setTimeout(() => load().catch(() => {}).finally(() => setPolls((n) => n + 1)), POLL_MS);
    return () => clearTimeout(timer);
  }, [view, polls, load]);

  // Paid and open: the app re-reads what is open, and the address forgets the payment.
  useEffect(() => {
    if (view !== 'subscribed' || status === null) return;
    opened.current?.();
    setParams((p) => { p.delete('statut'); return p; }, { replace: true });
  }, [view, status, setParams]);

  const act = async (id, run) => {
    setBusy(id);
    setError(null);
    try {
      await run();
    } catch (caught) {
      setError(caught?.status === 503 ? 'provider' : 'action');
      setBusy(null);
    }
  };
  // Leaving for Stripe keeps the button busy: the page is about to go.
  const leave = (id, address) => act(id, async () => window.location.assign(await address()));
  const change = (id, run) => act(id, async () => {
    const billing = await run(token, childId);
    setData((d) => ({ ...d, billing }));
    setAsking(false);
    setBusy(null);
  });

  if (!data) {
    if (!error) return <p role="status" className="py-12 text-center text-sm text-slate-500">{t('loading')}</p>;
    return (
      <div role="alert" className={`${CARD} text-center`}>
        <p>{t('errors.load')}</p>
        <button type="button" className={`${QUIET} mt-4`} onClick={() => { setError(null); load().catch(() => setError('load')); }}>{t('retry')}</button>
      </div>
    );
  }

  const { billing, offers } = data;
  const sub = billing.subscription;
  const offer = offers.find((o) => o.purchasable);
  const toPay = offer ? offer.amountCents - (offer.discountCents ?? 0) : 0;
  const end = sub?.currentPeriodEnd ?? sub?.endsAt ?? billing.expiresAt;

  return (
    <div className="space-y-4" data-billing={view}>
      {status === 'annule' && view === 'offer' && (
        <p role="status" className="rounded-xl bg-slate-100 p-4 text-sm text-slate-700" data-billing-cancelled>{t('cancelled')}</p>
      )}
      {error && <p role="alert" className="rounded-xl bg-red-50 p-4 text-sm text-red-700">{t(`errors.${error}`)}</p>}

      {view === 'offer' && (
        <section className={`${CARD} space-y-5`}>
          <div>
            <h2 className="font-space text-xl font-bold">{t(`offer.${who}.title`, { name })}</h2>
            <p className="mt-1 text-slate-600">{t(`offer.${who}.lead`)}</p>
          </div>
          <div data-billing-price={offer.amountCents}>
            <p className="flex items-baseline gap-2">
              <span className="font-space text-4xl font-bold"><EuroPrice cents={offer.amountCents} /></span>
              <span className="text-slate-600">{t(`per.${offer.interval}`)}</span>
            </p>
            {offer.next && <p className="mt-1 text-slate-600" data-billing-next={offer.next.amountCents}>{t(offer.places ? 'offer.nextPlaces' : 'offer.next', { places: offer.places, date: longDay(offer.until), price: formatEur(offer.next.amountCents) })}</p>}
            {offer.discountCents > 0 && <p className="mt-1 font-bold text-emerald-700" data-billing-discount={offer.discountCents}>{t('offer.discount', { amount: formatEur(offer.discountCents), price: formatEur(toPay) })}</p>}
          </div>
          {who === 'student' && <p className="rounded-xl bg-[#EEF1FD] p-4 text-sm">{t('offer.adult')}</p>}
          <p className="text-sm text-slate-600">{t(`offer.renews.${offer.interval}`, { price: formatEur(offer.amountCents), date: longDay(offer.accessUntil) })}</p>
          <label className="flex items-start gap-3 text-sm">
            <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} className="mt-0.5 h-5 w-5 flex-shrink-0 accent-[#3B5BDB]" data-billing-agree />
            <span>
              {t(`offer.agree.${who}`)}{' '}
              <Link to="/cgu" target="_blank" className="font-bold text-nav-accent underline underline-offset-2">{t('offer.terms')}</Link>.
            </span>
          </label>
          <div className="space-y-3">
            <button
              type="button"
              className={PRIMARY}
              disabled={!agreed || busy !== null}
              aria-describedby={agreed ? undefined : 'billing-agree-first'}
              onClick={() => leave('pay', () => startCheckout(token, offer.key, childId))}
              data-billing-pay
            >
              <CreditCard size={19} aria-hidden="true" />
              {busy === 'pay' ? t('offer.paying') : t('offer.pay', { price: formatEur(toPay) })}
            </button>
            {!agreed && <p id="billing-agree-first" className="text-sm text-slate-500">{t('offer.agreeFirst')}</p>}
            <p className="flex items-start gap-2 text-sm text-slate-500">
              <ShieldCheck size={18} className="mt-px flex-shrink-0 text-emerald-600" aria-hidden="true" />
              {t('offer.secure')}
            </p>
          </div>
        </section>
      )}

      {view === 'waiting' && (
        <section className={`${CARD} space-y-3`} role="status">
          <Title icon={Clock}>{t(polls < POLLS ? 'waiting.title' : 'waiting.slowTitle')}</Title>
          <p className="text-slate-600">{t(polls < POLLS ? 'waiting.body' : 'waiting.slowBody')}</p>
          {polls >= POLLS && (
            <div className="flex flex-wrap gap-2">
              <button type="button" className={QUIET} onClick={() => setPolls(POLLS - 1)}>{t('waiting.check')}</button>
              <Link to="/contact" className={QUIET}>{t('waiting.contact')}</Link>
            </div>
          )}
        </section>
      )}

      {view === 'subscribed' && (
        <section className={`${CARD} space-y-4`}>
          <Title icon={CheckCircle2} tone="text-emerald-600">{t(`subscribed.${who}.title`, { name })}</Title>
          <div className="space-y-1 text-slate-700">
            {sub?.amountCents > 0 && sub.interval && !sub.paidOnce && (
              <p className="font-bold">{t('subscribed.price', { price: formatEur(sub.amountCents), per: t(`per.${sub.interval}`) })}</p>
            )}
            {end && <p data-billing-end>{t(`subscribed.${sub?.paidOnce ? 'onceUntil' : sub?.cancelAtPeriodEnd ? 'endsOn' : 'renewsOn'}`, { date: longDate(end) })}</p>}
          </div>
          {sub?.paymentFailed && !billing.managedByOther && <p role="alert" className="rounded-xl bg-amber-50 p-4 text-sm text-amber-900">{t('subscribed.failed')}</p>}
          {billing.managedByOther && <p className="text-sm text-slate-600">{t(`subscribed.byOther.${who}`)}</p>}

          {asking ? (
            <div role="alertdialog" aria-label={t('subscribed.stop')} className="rounded-xl border border-amber-200 bg-amber-50 p-4">
              <p className="text-sm">{t('subscribed.confirmStop', { date: longDate(end) })}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <button type="button" className={QUIET} disabled={busy !== null} onClick={() => change('stop', cancelRenewal)} data-billing-stop-yes>{t('subscribed.confirmYes')}</button>
                <button type="button" className={QUIET} disabled={busy !== null} onClick={() => setAsking(false)}>{t('subscribed.confirmNo')}</button>
              </div>
            </div>
          ) : (
            <div className="flex flex-wrap gap-2">
              {who === 'student' && <Link to="/espace/cours" className={PRIMARY}>{t('subscribed.go')}</Link>}
              {billing.canManage && (
                <button type="button" className={QUIET} disabled={busy !== null} onClick={() => leave('portal', () => openPortal(token, childId))} data-billing-portal>
                  <CreditCard size={17} aria-hidden="true" />{t('subscribed.portal')}
                </button>
              )}
              {billing.canCancel && <button type="button" className={QUIET} disabled={busy !== null} onClick={() => setAsking(true)} data-billing-stop>{t('subscribed.stop')}</button>}
              {billing.canResume && <button type="button" className={QUIET} disabled={busy !== null} onClick={() => change('resume', resumeRenewal)} data-billing-resume>{t('subscribed.resume')}</button>}
            </div>
          )}
        </section>
      )}

      {view === 'covered' && (
        <section className={`${CARD} space-y-2`}>
          <Title icon={CheckCircle2} tone="text-emerald-600">{t('covered.title')}</Title>
          <p className="text-slate-600">{billing.expiresAt ? t('covered.until', { date: longDate(billing.expiresAt) }) : t('covered.noEnd')}</p>
        </section>
      )}

      {(view === 'free' || view === 'none') && (
        <section className={`${CARD} space-y-2`}>
          <Title icon={Gift}>{t(`${view}.title`)}</Title>
          <p className="text-slate-600">{t(`${view}.body`)}</p>
        </section>
      )}

      {codeTo && (view === 'offer' || view === 'none' || view === 'covered') && (
        <p><Link to={codeTo} className="text-sm font-bold text-nav-accent underline underline-offset-2">{t('code')}</Link></p>
      )}
    </div>
  );
}
