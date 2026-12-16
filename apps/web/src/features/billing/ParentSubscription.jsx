import { useContext } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { AuthContext } from '../../context/AuthContext';
import { useDocumentMeta } from '../../hooks/useDocumentMeta';
import SubscriptionPanel from './SubscriptionPanel';

/** /parent/abonnement — the subscription of the child chosen at the top of the space, paid and kept by this parent. */
export default function ParentSubscription() {
  const { t } = useTranslation('billing');
  useDocumentMeta(t('title'));
  const { token } = useContext(AuthContext);
  const { children, child, loadError } = useOutletContext();

  return (
    <div className="space-y-4 lg:mx-auto lg:max-w-2xl" data-parent-subscription>
      <h1 className="font-space text-[22px] font-bold leading-tight">{t('title')}</h1>
      {loadError && <p role="alert" className="rounded-xl bg-red-50 p-4 text-sm text-red-700">{loadError}</p>}
      {child && <SubscriptionPanel key={child.id} who="parent" token={token} childId={child.id} name={child.firstName} codeTo="/parent/code-association" />}
      {children && !child && (
        <p className="rounded-2xl border border-[#E1E4F2] bg-white p-4 text-sm text-slate-600">
          <Link to="/parent/enfant" className="font-bold text-nav-accent underline underline-offset-2">{t('noChild')}</Link>
        </p>
      )}
    </div>
  );
}
