import { useContext } from 'react';
import { useTranslation } from 'react-i18next';
import { AuthContext } from '../../context/AuthContext';
import { useDocumentMeta } from '../../hooks/useDocumentMeta';
import GroupOffer from '../../features/billing/GroupOffer';

/** /parent/groupe — un parent paie pour plusieurs enfants, les siens ou ceux d'autres familles, et partage le code. */
export default function ParentGroup() {
  const { t } = useTranslation('billing');
  useDocumentMeta(t('group.parent.page'));
  const { token } = useContext(AuthContext);
  return (
    <div className="space-y-4 lg:mx-auto lg:max-w-2xl">
      <h1 className="font-space text-[22px] font-bold leading-tight">{t('group.parent.page')}</h1>
      <GroupOffer token={token} audience="parent" />
    </div>
  );
}
