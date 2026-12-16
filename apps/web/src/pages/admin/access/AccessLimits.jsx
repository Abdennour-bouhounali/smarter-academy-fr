import { useCallback, useContext, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useSearchParams } from 'react-router-dom';
import { AuthContext } from '../../../context/AuthContext';
import { isFeatureOn } from '../../../config/features';
import { usePayments } from '../../../context/PaymentsContext';
import { useAdminResource } from '../../../hooks/useAdminResource';
import { useDocumentMeta } from '../../../hooks/useDocumentMeta';
import { fetchAccessPolicies, fetchAccessUsage } from '../../../services/admin/accessPolicyService';
import { AdminPage, AdminSection, ErrorBox, Loading } from '../adminUi';
import AccessFeatures from './AccessFeatures';
import AccessLessons from './AccessLessons';
import AccessPrice from './AccessPrice';
import { QuotaEditor, UsageSection } from './QuotaPanels';

/** `?onglet=` : l'adresse garde l'onglet. Le labo des énigmes n'a d'onglet que s'il est dans ce site. */
const TABS = [
  ['lecons', 'lessons'],
  ['jeux', 'games'],
  ['atelier', 'lab'],
  ...(isFeatureOn('thinkingLab') ? [['enigmes', 'puzzles']] : []),
  ['espaces', 'spaces'],
  ['limites', 'limits'],
  ['prix', 'price'],
];

/**
 * « Accès et prix » — ce qui est gratuit, payant ou fermé dans la plateforme, les limites comptées et le prix de
 * l'accès complet, réglés ICI sans déploiement (docs/architecture/ACCESS_AND_LIMITS.md). Le serveur valide, journalise
 * et refuse ; cette page montre ce qu'il a gardé. Une leçon suit son palier (`lessons.tier`), tout le reste une ligne de
 * `feature_access_policies`.
 */
export default function AccessLimits() {
  const { t } = useTranslation('admin');
  useDocumentMeta(t('access.metaTitle'));
  const { paymentsOpen, loaded } = usePayments();
  const [params, setParams] = useSearchParams();
  const tab = (TABS.find(([slug]) => slug === params.get('onglet')) ?? TABS[0])[1];

  return (
    <AdminPage title={t('access.title')} subtitle={t('access.subtitle')}>
      {loaded && !paymentsOpen && (
        <p className="mb-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 font-inter text-sm text-amber-900" data-access-payments-closed>
          {t('access.paymentsClosed')} <Link to="/admin/reglages" className="font-semibold underline">{t('access.paymentsClosedLink')}</Link>
        </p>
      )}
      <nav className="mb-5 flex flex-wrap gap-1 border-b border-slate-200" aria-label={t('access.title')}>
        {TABS.map(([slug, id]) => (
          <button
            key={slug}
            type="button"
            aria-current={tab === id ? 'page' : undefined}
            data-access-tab={id}
            onClick={() => setParams({ onglet: slug }, { replace: true })}
            className={`-mb-px border-b-2 px-3 py-2 font-inter text-sm font-semibold ${tab === id ? 'border-violet-600 text-violet-700' : 'border-transparent text-slate-500 hover:text-slate-800'}`}
          >
            {t(`access.tab.${id}`)}
          </button>
        ))}
      </nav>
      {tab === 'lessons' && <AccessLessons />}
      {tab === 'price' && <AccessPrice />}
      {tab !== 'lessons' && tab !== 'price' && <Policies tab={tab} />}
    </AdminPage>
  );
}

function Policies({ tab }) {
  const { t } = useTranslation('admin');
  const { data, loading, error, reload } = useAdminResource(fetchAccessPolicies);
  const [features, setFeatures] = useState(null);
  useEffect(() => { if (data?.features) setFeatures(data.features); }, [data]);

  if (error) return <ErrorBox message={error} onRetry={reload} />;
  if (!features) return loading && <Loading label={t('common.loading')} rows={6} />;
  const replace = (saved) => setFeatures((rows) => rows.map((row) => saved.find((s) => s.key === row.key) ?? row));

  return tab === 'limits' ? <Limits features={features} onSaved={(saved) => replace([saved])} /> : <AccessFeatures tab={tab} features={features} onSaved={replace} />;
}

function Limits({ features, onSaved }) {
  const { t } = useTranslation('admin');
  const { token } = useContext(AuthContext);
  const usage = useAdminResource(useCallback((tok) => fetchAccessUsage(tok), []), []);
  const notebook = features.find((f) => f.key === 'notebook');
  const documents = features.find((f) => f.key === 'math_lab.documents');

  return (
    <div className="space-y-6">
      {notebook && (
        <AdminSection title={t('access.notebookTitle')}>
          <QuotaEditor feature={notebook} token={token} onSaved={onSaved} accessLabel={t('access.notebookAccess')} limitLabel={t('access.notebookLimit')} hint={t('access.notebookHint')} />
        </AdminSection>
      )}
      {documents && (
        <AdminSection title={t('access.documentsTitle')}>
          <QuotaEditor feature={documents} token={token} onSaved={onSaved} accessLabel={t('access.documentsAccess')} limitLabel={t('access.documentsLimit')} hint={t('access.documentsHint')} />
        </AdminSection>
      )}
      <UsageSection usage={usage} />
    </div>
  );
}
