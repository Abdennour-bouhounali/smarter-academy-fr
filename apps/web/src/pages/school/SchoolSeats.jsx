import { useContext } from 'react';
import { useTranslation } from 'react-i18next';
import { AuthContext } from '../../context/AuthContext';
import { useDocumentMeta } from '../../hooks/useDocumentMeta';
import GroupOffer from '../../features/billing/GroupOffer';

/** /etablissement/places — le directeur achète l'accès complet de ses élèves et leur donne le code. */
export default function SchoolSeats() {
  const { t } = useTranslation('billing');
  useDocumentMeta(t('group.school.page'));
  const { token } = useContext(AuthContext);
  return (
    <div className="max-w-3xl space-y-6">
      <h1 className="font-space text-2xl font-bold text-slate-900">{t('group.school.page')}</h1>
      <GroupOffer token={token} audience="school" />
    </div>
  );
}
