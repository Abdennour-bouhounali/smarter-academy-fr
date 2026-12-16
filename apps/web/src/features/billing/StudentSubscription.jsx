import { useContext } from 'react';
import { useTranslation } from 'react-i18next';
import { AuthContext } from '../../context/AuthContext';
import { useContentAvailability } from '../../context/ContentAvailabilityContext';
import { useDocumentMeta } from '../../hooks/useDocumentMeta';
import SubscriptionPanel from './SubscriptionPanel';

/** /espace/abonnement — what the full access costs, paying it online, and the running subscription. */
export default function StudentSubscription() {
  const { t } = useTranslation('billing');
  useDocumentMeta(t('title'));
  const { token } = useContext(AuthContext);
  const { refresh } = useContentAvailability();
  return (
    <div className="sa-page py-8">
      <div className="mx-auto max-w-2xl space-y-5">
        <h1 className="font-space text-2xl font-bold text-slate-900 sm:text-3xl">{t('title')}</h1>
        <SubscriptionPanel who="student" token={token} onOpened={() => refresh().catch(() => {})} codeTo="/espace/activation" />
      </div>
    </div>
  );
}
