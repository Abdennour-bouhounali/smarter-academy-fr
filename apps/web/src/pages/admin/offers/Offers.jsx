import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useSearchParams } from 'react-router-dom';
import { GraduationCap, School, Send, Users } from 'lucide-react';
import Modal from '../../../components/admin/ui/Modal';
import PaymentsSwitchCard from '../../../components/admin/PaymentsSwitchCard';
import { usePayments } from '../../../context/PaymentsContext';
import { useAdminResource } from '../../../hooks/useAdminResource';
import { useDocumentMeta } from '../../../hooks/useDocumentMeta';
import { fetchOffers } from '../../../services/admin/offerService';
import { formatEur } from '../../../utils/money';
import { AdminPage, btnPrimary, btnSecondary, ErrorBox, Loading } from '../adminUi';
import GroupOfferForm from './GroupOfferForm';
import ReferralOfferForm from './ReferralOfferForm';
import StudentOfferForm from './StudentOfferForm';

/** `?offre=` : l'adresse garde l'offre ouverte. */
const OFFERS = [
  { slug: 'eleve', id: 'student', icon: GraduationCap },
  { slug: 'ecole', id: 'school', icon: School },
  { slug: 'parents', id: 'parents', icon: Users },
  { slug: 'parrainage', id: 'referral', icon: Send },
];

/**
 * « Offres » (propriétaire, 2026-12-16) : ce que la plateforme vend, et à qui — l'élève, un groupe d'élèves, un groupe de
 * parents, et le parrainage. Le professeur n'y est pas : son compte est toujours gratuit. En haut, ce que les visiteurs
 * lisent en ce moment et l'interrupteur du paiement : un prix réglé ici ne se voit que paiement ouvert.
 */
export default function Offers() {
  const { t } = useTranslation('admin');
  useDocumentMeta(t('offers.metaTitle'));
  const [params, setParams] = useSearchParams();
  const { paymentsOpen, loaded, refresh } = usePayments();
  const { data, loading, error, reload, setData } = useAdminResource(fetchOffers);
  const [switching, setSwitching] = useState(false);
  const { id: current } = OFFERS.find((o) => o.slug === params.get('offre')) ?? OFFERS[0];

  const saved = (offers) => {
    setData(offers);
    refresh();
  };
  const line = (id) => {
    if (id === 'student') return data.student.price ? `${formatEur(data.student.price.amountCents)} ${t(`offers.per.${data.student.price.interval}`)}` : t('offers.noPrice');
    return t(data[id].open ? 'offers.on' : 'offers.off');
  };

  return (
    <AdminPage title={t('offers.title')} subtitle={t('offers.subtitle')}>
      {error && <ErrorBox message={error} onRetry={reload} />}
      {!data && loading && <Loading label={t('common.loading')} rows={5} />}
      {data && (
        <div className="space-y-5">
          {loaded && (
            <div
              className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-3 font-inter text-sm ${paymentsOpen ? 'border-emerald-200 bg-emerald-50 text-emerald-900' : 'border-amber-300 bg-amber-50 text-amber-900'}`}
              data-offers-payments={paymentsOpen ? 'open' : 'closed'}
            >
              <p>
                {!paymentsOpen && t('offers.visitorsFree', { zero: formatEur(0) })}
                {paymentsOpen && (data.student.price ? t('offers.visitorsRead', { price: formatEur(data.student.price.amountCents) }) : t('offers.visitorsNone'))}
              </p>
              <button type="button" className={paymentsOpen ? btnSecondary : btnPrimary} onClick={() => setSwitching(true)} data-offers-switch>
                {t(paymentsOpen ? 'offers.managePayments' : 'offers.openPayments')}
              </button>
            </div>
          )}

          <nav className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4" aria-label={t('offers.title')}>
            {OFFERS.map(({ slug, id, icon: Icon }) => (
              <button
                key={id}
                type="button"
                aria-current={current === id ? 'page' : undefined}
                data-offer={id}
                onClick={() => setParams({ offre: slug }, { replace: true })}
                className={`flex items-start gap-3 rounded-xl border bg-white p-4 text-start transition focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 ${current === id ? 'border-violet-600 ring-1 ring-violet-600' : 'border-slate-200 hover:border-slate-400'}`}
              >
                <Icon size={22} aria-hidden="true" className={`mt-0.5 flex-shrink-0 ${current === id ? 'text-violet-700' : 'text-slate-400'}`} />
                <span>
                  <span className="block font-space text-base font-bold text-slate-900">{t(`offers.${id}.title`)}</span>
                  <span className="block font-inter text-sm text-slate-500">{line(id)}</span>
                </span>
              </button>
            ))}
          </nav>

          {current === 'student' && <StudentOfferForm offer={data.student} onSaved={saved} />}
          {(current === 'school' || current === 'parents') && (
            <GroupOfferForm key={current} audience={current} offer={data[current]} price={data.student.price} onSaved={saved} />
          )}
          {current === 'referral' && <ReferralOfferForm offer={data.referral} onSaved={saved} />}
        </div>
      )}
      <Modal open={switching} onClose={() => setSwitching(false)} title={t('payments.title')} closeLabel={t('common.close')}>
        <PaymentsSwitchCard />
      </Modal>
    </AdminPage>
  );
}
