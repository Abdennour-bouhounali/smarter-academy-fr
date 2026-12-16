import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Copy, CreditCard, Minus, Plus, ShieldCheck } from 'lucide-react';
import { fetchGroupOffer, startGroupCheckout } from '../../services/billingService';
import { formatEur } from '../../utils/money';
import { longDay } from '../../utils/longDay';
import { attachHoldRepeat } from '../../lessons/common/holdRepeat';
import { groupQuote, justBought } from './groupQuote';

const POLL_MS = 2500;
const POLLS = 24;
const CARD = 'rounded-2xl border border-[#E1E4F2] bg-white p-6 text-[#0B1B3F]';
const STEP = 'grid h-12 w-12 place-items-center rounded-xl border border-slate-300 bg-white hover:bg-slate-50 disabled:opacity-40';

/**
 * Acheter des places pour un groupe (`audience` : `parent` ou `school`), puis retrouver ses codes. Revenir de Stripe ne
 * prouve rien : la page attend que le code existe au serveur, né du message signé de Stripe.
 */
export default function GroupOffer({ token, audience }) {
  const { t } = useTranslation('billing');
  const [params] = useSearchParams();
  const status = params.get('statut');
  const [group, setGroup] = useState(null);
  const [error, setError] = useState(null);
  const [typed, setTyped] = useState(null);
  const [agreed, setAgreed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [polls, setPolls] = useState(0);
  const [copied, setCopied] = useState(null);

  const load = useCallback(() => fetchGroupOffer(token, audience).then((g) => { setGroup(g); setError(null); }), [token, audience]);
  useEffect(() => { load().catch(() => setError('load')); }, [load]);
  useEffect(() => {
    const back = (event) => event.persisted && setBusy(false);
    window.addEventListener('pageshow', back);
    return () => window.removeEventListener('pageshow', back);
  }, []);

  const waiting = group !== null && status === 'succes' && !justBought(group.purchases);
  useEffect(() => {
    if (!waiting || polls >= POLLS) return undefined;
    const timer = setTimeout(() => load().catch(() => {}).finally(() => setPolls((n) => n + 1)), POLL_MS);
    return () => clearTimeout(timer);
  }, [waiting, polls, load]);

  const raw = typed ?? String(group?.tiers[0]?.min ?? '');
  const quote = group?.open ? groupQuote(group, raw) : null;
  const move = (by) => setTyped((now) => {
    const n = Number(now ?? raw) || 0;
    return String(Math.min(group.maxSeats, Math.max(group.tiers[0].min, n + by)));
  });
  // − / + kept pressed repeat, as everywhere on the platform.
  const counter = useRef(null);
  const selling = group?.open ?? false;
  useEffect(() => attachHoldRepeat(counter.current, 'button'), [selling]);

  const pay = async () => {
    setBusy(true);
    setError(null);
    try {
      window.location.assign(await startGroupCheckout(token, audience, quote.seats));
    } catch (caught) {
      setError(caught?.status === 503 ? 'provider' : 'action');
      setBusy(false);
    }
  };
  const copy = async (purchase) => {
    try {
      await navigator.clipboard.writeText(t(`group.${audience}.message`, { code: purchase.code, date: longDay(purchase.accessUntil) }));
      setCopied(purchase.id);
    } catch {
      setCopied(null);
    }
  };

  if (!group) return error ? <p role="alert" className="rounded-xl bg-red-50 p-4 text-sm text-red-700">{t('errors.load')}</p> : <p role="status" className="py-12 text-center text-sm text-slate-500">{t('loading')}</p>;

  return (
    <div className="space-y-4" data-group-offer={group.open ? 'open' : 'closed'}>
      {status === 'annule' && <p role="status" className="rounded-xl bg-slate-100 p-4 text-sm text-slate-700">{t('cancelled')}</p>}
      {waiting && <p role="status" className="rounded-xl bg-[#EEF1FD] p-4 text-sm">{t(polls < POLLS ? 'group.waiting' : 'waiting.slowBody')}</p>}
      {error && <p role="alert" className="rounded-xl bg-red-50 p-4 text-sm text-red-700">{t(`errors.${error}`)}</p>}

      {group.purchases.map((p) => (
        <section key={p.id} className={CARD} data-group-code={p.id}>
          <h2 className="font-space text-lg font-bold">{t('group.codeTitle', { seats: p.seats })}</h2>
          <p className="mt-3 select-all font-mono text-3xl font-bold tracking-wide text-nav-accent">{p.code}</p>
          <p className="mt-3 text-sm text-slate-600">{t(`group.${audience}.codeHelp`)}</p>
          <p className="mt-1 text-sm text-slate-600">{t('group.used', { used: p.seatsUsed, seats: p.seats, date: longDay(p.accessUntil) })}</p>
          <button type="button" onClick={() => copy(p)} className="mt-4 inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 text-sm font-bold hover:bg-slate-50">
            <Copy size={17} aria-hidden="true" /> {t(copied === p.id ? 'group.copied' : 'group.copy')}
          </button>
        </section>
      ))}

      {group.open ? (
        <section className={`${CARD} space-y-5`}>
          <div>
            <h2 className="font-space text-xl font-bold">{t(`group.${audience}.title`)}</h2>
            <p className="mt-1 text-slate-600">{t(`group.${audience}.lead`)}</p>
          </div>
          <div className="flex flex-wrap items-center gap-x-8 gap-y-4">
            <div className="text-sm font-bold">
              <label htmlFor="group-seats">{t('group.seats')}</label>
              <span ref={counter} className="mt-2 flex items-center gap-2">
                <button type="button" className={STEP} onClick={() => move(-1)} aria-label={t('group.less')}><Minus size={18} aria-hidden="true" /></button>
                <input id="group-seats" inputMode="numeric" value={raw} onChange={(e) => setTyped(e.target.value.replace(/\D/g, '').slice(0, 4))} className="h-12 w-24 rounded-xl border border-slate-300 text-center font-space text-2xl font-bold focus:border-nav-accent focus:outline-none" data-group-seats />
                <button type="button" className={STEP} onClick={() => move(1)} aria-label={t('group.more')}><Plus size={18} aria-hidden="true" /></button>
              </span>
            </div>
            {quote && (
              <div data-group-total={quote.totalCents}>
                <p className="font-space text-4xl font-bold">{formatEur(quote.totalCents)}</p>
                <p className="text-sm text-slate-600">{t('group.each', { price: formatEur(quote.unitCents), full: formatEur(group.fullCents) })}</p>
              </div>
            )}
          </div>
          {!quote && <p className="text-sm text-slate-600">{t('group.range', { min: group.tiers[0].min, max: group.maxSeats })}</p>}
          <ul className="space-y-1 text-sm text-slate-600">
            {group.tiers.map((tier) => <li key={tier.min}>{t('group.tier', { min: tier.min, price: formatEur(tier.unitCents) })}</li>)}
          </ul>
          <p className="text-sm text-slate-600">{t('group.once', { date: longDay(group.accessUntil) })}</p>
          <label className="flex items-start gap-3 text-sm">
            <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} className="mt-0.5 h-5 w-5 flex-shrink-0 accent-[#3B5BDB]" data-group-agree />
            <span>{t('offer.agree.parent')} <Link to="/cgu" target="_blank" className="font-bold text-nav-accent underline underline-offset-2">{t('offer.terms')}</Link>.</span>
          </label>
          <button type="button" onClick={pay} disabled={!quote || !agreed || busy} aria-describedby={agreed ? undefined : 'group-agree-first'} className="inline-flex min-h-[50px] items-center gap-2 rounded-xl bg-nav-accent px-6 font-space font-bold text-white hover:bg-[#3350c4] disabled:cursor-not-allowed disabled:opacity-60" data-group-pay>
            <CreditCard size={19} aria-hidden="true" />
            {busy ? t('offer.paying') : t('offer.pay', { price: quote ? formatEur(quote.totalCents) : '' })}
          </button>
          {!agreed && <p id="group-agree-first" className="text-sm text-slate-500">{t('offer.agreeFirst')}</p>}
          <p className="flex items-start gap-2 text-sm text-slate-500"><ShieldCheck size={18} className="mt-px flex-shrink-0 text-emerald-600" aria-hidden="true" />{t('offer.secure')}</p>
        </section>
      ) : (
        group.purchases.length === 0 && <p className={`${CARD} text-slate-600`}>{t('group.closed')}</p>
      )}
    </div>
  );
}
