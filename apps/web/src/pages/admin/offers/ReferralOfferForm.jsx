import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import Switch from '../../../components/admin/ui/Switch';
import { reductionCents, typedReduction } from '../../../features/admin/offers/offerDraft';
import { saveReferralOffer } from '../../../services/admin/offerService';
import { AdminCard, input, label } from '../adminUi';
import SaveLine from './SaveLine';
import { useOfferForm } from './useOfferForm';

/** Le parrainage : ce que gagne la famille invitée à son premier paiement, et ce que gagne alors celle qui l'a invitée. */
export default function ReferralOfferForm({ offer, onSaved }) {
  const { t } = useTranslation('admin');
  const [draft, setDraft] = useState({ open: offer.open, friend: typedReduction(offer.friendCents), referrer: typedReduction(offer.referrerCents) });
  const { state, save, refuse, touched } = useOfferForm(onSaved);
  const set = (more) => { setDraft((d) => ({ ...d, ...more })); touched(); };

  const submit = (event) => {
    event.preventDefault();
    const friendCents = reductionCents(draft.friend);
    const referrerCents = reductionCents(draft.referrer);
    if (friendCents === null || referrerCents === null) refuse(t('offers.referral.invalid'));
    else save((token) => saveReferralOffer(token, { open: draft.open, friendCents, referrerCents }));
  };

  return (
    <AdminCard title={t('offers.referral.title')}>
      <form onSubmit={submit} className="space-y-5" data-offer-form="referral">
        <div className="flex items-start justify-between gap-6">
          <p className="max-w-2xl font-inter text-sm text-slate-600">{t('offers.referral.lead')}</p>
          <span className="flex items-center gap-2 font-inter text-sm font-semibold text-slate-700">
            {t(draft.open ? 'offers.on' : 'offers.off')}
            <Switch on={draft.open} onToggle={() => set({ open: !draft.open })} label={t('offers.referral.title')} onClass="bg-emerald-600" data-offer-switch />
          </span>
        </div>
        <div className="grid gap-6 lg:grid-cols-2">
          {['friend', 'referrer'].map((who) => (
            <label key={who} className="block">
              <span className={label}>{t(`offers.referral.${who}`)}</span>
              <input className={`${input} !w-28 text-end text-lg font-bold`} inputMode="decimal" value={draft[who]} onChange={(e) => set({ [who]: e.target.value })} data-offer-referral={who} />
              <span className="mt-1.5 block font-inter text-sm text-slate-500">{t(`offers.referral.${who}Hint`)}</span>
            </label>
          ))}
        </div>
        <SaveLine state={state} />
        <p className="font-inter text-sm text-slate-500">{t('offers.referral.figures', { joined: offer.joined, paid: offer.paid })}</p>
      </form>
    </AdminCard>
  );
}
