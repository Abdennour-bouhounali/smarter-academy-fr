import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { Plus, Trash2 } from 'lucide-react';
import Switch from '../../../components/admin/ui/Switch';
import { saveGroupOffer } from '../../../services/admin/offerService';
import { formatEur } from '../../../utils/money';
import { AdminCard, btnGhost, btnSecondary, input } from '../adminUi';
import SaveLine from './SaveLine';
import { useOfferForm } from './useOfferForm';

/** Une première ligne plausible à la première ouverture ; rien n'est en vente avant « Enregistrer » et l'interrupteur. */
const FIRST = { school: { min: '20', percent: '30' }, parents: { min: '3', percent: '15' } };

/** Un groupe paie en une fois et reçoit un code à partager. Son prix est une réduction sur celui de l'élève, donc il le suit. */
export default function GroupOfferForm({ audience, offer, price, onSaved }) {
  const { t } = useTranslation('admin');
  const [open, setOpen] = useState(offer.open);
  const [tiers, setTiers] = useState(() => (offer.tiers.length ? offer.tiers.map((x) => ({ min: String(x.min), percent: String(x.percent) })) : [FIRST[audience]]));
  const { state, save, refuse, touched } = useOfferForm(onSaved);
  const set = (next) => { setTiers(next); touched(); };
  const setTier = (i, more) => set(tiers.map((x, k) => (k === i ? { ...x, ...more } : x)));

  const submit = (event) => {
    event.preventDefault();
    const body = tiers.map((x) => ({ min: Number(x.min), percent: Number(x.percent) }));
    if (body.some((x) => !Number.isInteger(x.min) || !Number.isInteger(x.percent))) refuse(t('offers.group.whole'));
    else save((token) => saveGroupOffer(token, audience, { open, tiers: body }));
  };
  const unit = (percent) => {
    const n = Number(percent);
    return price && n >= 1 && n <= 90 ? t('offers.group.each', { price: formatEur(Math.round((price.amountCents * (100 - n)) / 100)) }) : null;
  };

  return (
    <AdminCard title={t(`offers.${audience}.title`)}>
      <form onSubmit={submit} className="space-y-5" data-offer-form={audience}>
        <div className="flex items-start justify-between gap-6">
          <p className="max-w-2xl font-inter text-sm text-slate-600">{t(`offers.${audience}.lead`)}</p>
          <span className="flex items-center gap-2 font-inter text-sm font-semibold text-slate-700">
            {t(open ? 'offers.on' : 'offers.off')}
            <Switch on={open} onToggle={() => { setOpen(!open); touched(); }} label={t(`offers.${audience}.title`)} onClass="bg-emerald-600" data-offer-switch />
          </span>
        </div>

        <div>
          <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200 font-inter text-sm text-slate-700">
            {tiers.map((tier, i) => (
              <li key={i} className="flex flex-wrap items-center gap-3 px-4 py-3" data-offer-tier={i}>
                <span>{t('offers.group.from')}</span>
                <input className={`${input} !w-24 text-end font-bold`} inputMode="numeric" value={tier.min} onChange={(e) => setTier(i, { min: e.target.value })} aria-label={t('offers.group.minAria', { n: i + 1 })} />
                <span>{t('offers.group.students')}</span>
                <input className={`${input} !w-20 text-end font-bold`} inputMode="numeric" value={tier.percent} onChange={(e) => setTier(i, { percent: e.target.value })} aria-label={t('offers.group.percentAria', { n: i + 1 })} />
                <span>{t('offers.group.percent')}</span>
                <span className="font-semibold text-slate-900">{unit(tier.percent)}</span>
                {tiers.length > 1 && (
                  <button type="button" className={`${btnGhost} ms-auto`} onClick={() => set(tiers.filter((_, k) => k !== i))} aria-label={t('offers.group.remove', { n: i + 1 })}><Trash2 size={16} aria-hidden="true" /></button>
                )}
              </li>
            ))}
          </ul>
          {tiers.length < 8 && (
            <button type="button" className={`${btnSecondary} mt-3`} onClick={() => set([...tiers, { min: '', percent: '' }])}><Plus size={16} aria-hidden="true" /> {t('offers.group.add')}</button>
          )}
          <p className="mt-2 font-inter text-sm text-slate-500">{t(price ? 'offers.group.follows' : 'offers.group.needsPrice')}</p>
        </div>

        <SaveLine state={state} />
        <p className="font-inter text-sm text-slate-500" data-offer-sold={offer.groups}>
          {offer.groups > 0 ? t('offers.group.sold', { count: offer.groups, seats: offer.seats, used: offer.seatsUsed }) : t('offers.group.soldNone')}{' '}
          <Link to="/admin/codes-association" className="font-semibold text-violet-700 hover:underline">{t('offers.group.codes')}</Link>
          {audience === 'school' && <>{' · '}<Link to="/admin/etablissements" className="font-semibold text-violet-700 hover:underline">{t('offers.school.licences')}</Link></>}
        </p>
      </form>
    </AdminCard>
  );
}
