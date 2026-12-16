import { useTranslation } from 'react-i18next';
import { useDocumentMeta } from '../../../hooks/useDocumentMeta';
import RegistrationCard from '../../../components/admin/RegistrationCard';
import PaymentsSwitchCard from '../../../components/admin/PaymentsSwitchCard';
import ManagedAccountsCard from '../../../components/admin/ManagedAccountsCard';
import AdminNotifications from '../notifications/AdminNotifications';
import { AdminPage } from '../adminUi';

/**
 * « Réglages de la plateforme » : les trois interrupteurs (inscriptions, paiement — FRANCE_REBUILD_PLAN.md §4ter —,
 * comptes créés par un établissement ou un professeur) et les notifications de l'administrateur. Ils étaient en tête du
 * tableau de bord : on les touche rarement, ils cachaient ce qui change chaque jour. L'accueil dit leur état.
 */
export default function PlatformSettings() {
  const { t } = useTranslation('admin');
  useDocumentMeta(t('settings.metaTitle'));
  return (
    <AdminPage title={t('nav.platformSettings')} subtitle={t('settings.subtitle')}>
      <div className="max-w-3xl">
        <RegistrationCard />
        <PaymentsSwitchCard />
        <ManagedAccountsCard />
        <AdminNotifications />
      </div>
    </AdminPage>
  );
}
