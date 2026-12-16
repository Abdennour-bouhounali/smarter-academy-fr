import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { Plus, Trash2 } from 'lucide-react';
import { draftOf, studentBody, withStep } from '../../../features/admin/offers/offerDraft';
import { saveStudentOffer } from '../../../services/admin/offerService';
import { longDay } from '../../../utils/longDay';
import { AdminCard, btnGhost, btnSecondary, input, label } from '../adminUi';
import SaveLine from './SaveLine';
import { useOfferForm } from './useOfferForm';

const PERIODS = ['month', 'year', 'one_time'];
const euros = `${input} !w-28 text-end text-lg font-bold`;

/**
 * Le prix de l'élève : sa période (au mois, à l'année, ou en une fois jusqu'à une date), puis la suite des prix dans
 * l'ordre où ils se vendront — les prix de départ, chacun jusqu'à son dernier jour, et le prix normal en dernier.
 */
export default function StudentOfferForm({ offer, onSaved }) {
  const { t } = useTranslation('admin');
  const [draft, setDraft] = useState(() => draftOf(offer.schedule));
  const { state, save, refuse, touched } = useOfferForm(onSaved);
  const set = (more) => { setDraft((d) => ({ ...d, ...more })); touched(); };
  const setStep = (i, more) => set({ steps: draft.steps.map((s, k) => (k === i ? { ...s, ...more } : s)) });

  const submit = (event) => {
    event.preventDefault();
    const { body, error } = studentBody(draft);
    if (error) refuse(t(`offers.student.errors.${error}`));
    else save((token) => saveStudentOffer(token, body));
  };

  return (
    <AdminCard title={t('offers.student.title')}>
      <form onSubmit={submit} className="space-y-5" data-offer-form="student">
        {offer.schedule?.ended && <p role="status" className="rounded-xl bg-amber-50 px-4 py-3 font-inter text-sm text-amber-900">{t('offers.student.ended', { date: longDay(offer.schedule.accessUntil) })}</p>}
        <div className="flex flex-wrap items-end gap-4">
          <label className="block w-80">
            <span className={label}>{t('offers.student.name')}</span>
            <input className={input} maxLength={120} value={draft.name} onChange={(e) => set({ name: e.target.value })} placeholder={t('offers.student.namePlaceholder')} />
          </label>
          <label className="block w-72">
            <span className={label}>{t('offers.student.period')}</span>
            <select className={input} value={draft.interval} onChange={(e) => set({ interval: e.target.value })} data-offer-period>
              {PERIODS.map((p) => <option key={p} value={p}>{t(`offers.student.periods.${p}`)}</option>)}
            </select>
          </label>
          {draft.interval === 'one_time' && (
            <label className="block w-48">
              <span className={label}>{t('offers.student.accessUntil')}</span>
              <input type="date" className={input} value={draft.accessUntil} onChange={(e) => set({ accessUntil: e.target.value })} data-offer-until />
            </label>
          )}
        </div>
        <p className="font-inter text-sm text-slate-500">{t(`offers.student.periodHint.${draft.interval}`)}</p>

        <div>
          <h3 className={label}>{t('offers.student.prices')}</h3>
          <ol className="divide-y divide-slate-100 rounded-xl border border-slate-200 font-inter text-sm text-slate-700">
            {draft.steps.map((step, i) => (
              <li key={i} className="flex flex-wrap items-center gap-3 px-4 py-3" data-offer-step={i}>
                <input className={euros} inputMode="decimal" value={step.amount} onChange={(e) => setStep(i, { amount: e.target.value })} aria-label={t('offers.student.stepAmount', { n: i + 1 })} />
                <span>{t('offers.student.stepUntil')}</span>
                <input type="date" className={`${input} !w-44`} value={step.until} onChange={(e) => setStep(i, { until: e.target.value })} aria-label={t('offers.student.stepDate', { n: i + 1 })} />
                <span className="text-slate-500">{t('offers.student.stepIncluded')}</span>
                <label className="flex items-center gap-3">
                  <span>{t('offers.student.stepPlaces')}</span>
                  <input className={`${input} !w-24 text-end`} inputMode="numeric" value={step.places} onChange={(e) => setStep(i, { places: e.target.value })} placeholder={t('offers.student.stepNoLimit')} data-offer-places />
                  <span>{t('offers.student.stepPupils')}</span>
                </label>
                {step.sold > 0 && <span className="font-semibold text-slate-900">{t('offers.student.stepSold', { count: step.sold })}</span>}
                <button type="button" className={`${btnGhost} ms-auto`} onClick={() => set({ steps: draft.steps.filter((_, k) => k !== i) })} aria-label={t('offers.student.stepRemove', { n: i + 1 })}>
                  <Trash2 size={16} aria-hidden="true" />
                </button>
              </li>
            ))}
            <li className="flex flex-wrap items-center gap-3 px-4 py-3">
              <input className={euros} inputMode="decimal" value={draft.amount} onChange={(e) => set({ amount: e.target.value })} aria-label={t('offers.student.amount')} data-offer-amount />
              <span>{t(draft.steps.length ? 'offers.student.then' : 'offers.student.always')}</span>
            </li>
          </ol>
          {draft.steps.length < 5 && (
            <button type="button" className={`${btnSecondary} mt-3`} onClick={() => { setDraft((d) => withStep(d)); touched(); }} data-offer-add-step>
              <Plus size={16} aria-hidden="true" /> {t('offers.student.addStep')}
            </button>
          )}
          <p className="mt-2 font-inter text-sm text-slate-500">{t(draft.interval === 'one_time' ? 'offers.student.stepsHintOnce' : 'offers.student.stepsHint')}</p>
        </div>

        <SaveLine state={state}>
          {offer.schedule && <Link to={`/admin/offres/${offer.schedule.planId}`} className="ms-auto font-inter text-sm font-semibold text-violet-700 hover:underline">{t('offers.student.details')}</Link>}
        </SaveLine>
        {offer.subscribers > 0 && <p className="font-inter text-sm text-slate-500">{t('offers.student.subscribers', { count: offer.subscribers })}</p>}
      </form>
    </AdminCard>
  );
}
