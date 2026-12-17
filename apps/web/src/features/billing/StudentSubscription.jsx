import { useContext } from 'react';
import { useTranslation } from 'react-i18next';
import { AuthContext } from '../../context/AuthContext';
import { useContentAvailability } from '../../context/ContentAvailabilityContext';
import { useDocumentMeta } from '../../hooks/useDocumentMeta';
import { useHubScreen } from '../hub/HubStage';
import { DocHead, DocSea, portDoc } from '../hub/PortDoc';
import SubscriptionPanel from './SubscriptionPanel';

const ACCOUNT = { to: '/espace/profil', label: 'Mon compte' };

/** /espace/abonnement — what the full access costs, paying it online, and the running subscription. */
export default function StudentSubscription() {
  const { t } = useTranslation('billing');
  useDocumentMeta(t('title'));
  const { token } = useContext(AuthContext);
  const { refresh } = useContentAvailability();
  const drawn = useHubScreen();
  // one tree for both looks: a window that changes size keeps the box he ticked
  return (
    <div className={drawn ? portDoc('ticket') : 'sa-page py-8'}>
      <div className={drawn ? undefined : 'mx-auto max-w-2xl space-y-5'}>
        {drawn ? <DocHead back={ACCOUNT} title={t('title')} /> : <h1 className="font-space text-2xl font-bold text-slate-900 sm:text-3xl">{t('title')}</h1>}
        <SubscriptionPanel who="student" token={token} onOpened={() => refresh().catch(() => {})} codeTo="/espace/activation" />
      </div>
      {drawn && <DocSea />}
    </div>
  );
}
