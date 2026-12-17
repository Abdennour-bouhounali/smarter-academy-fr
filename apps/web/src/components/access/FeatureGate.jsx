import { Suspense, lazy, useContext } from 'react';
import { Link, Outlet, useOutletContext, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { AuthContext } from '../../context/AuthContext';
import { useFeatureAccess } from '../../hooks/useFeatureAccess';
import { featureState } from '../../features/access/featureAccess';
import FeatureLockedPanel from './FeatureLockedPanel';

// the student's port: its drawings and letters stay out of the first download
const PortGate = lazy(() => import('../../features/hub/PortNotices').then((m) => ({ default: m.PortGate })));

/**
 * La porte d'une page réglée dans Administration › Accès (ACCESS_AND_LIMITS.md) : le résumé du serveur la dit fermée à
 * ce compte → on explique, on ne monte pas la page. Tant que le résumé n'est pas là, on ne ferme rien ; le serveur
 * refuse de toute façon. `feature` : une clé, ou une fonction des paramètres de l'adresse.
 *
 * Se pose en route parente (`<Route element={<FeatureGate … />}>`).
 */
export default function FeatureGate({ feature, back }) {
  const { t } = useTranslation('access');
  const params = useParams();
  const context = useOutletContext();
  const { summary } = useFeatureAccess();
  const { user } = useContext(AuthContext);
  const key = typeof feature === 'function' ? feature(params) : feature;
  const access = featureState(summary, key);
  if (!access.known || access.allowed) return <Outlet context={context} />;

  const panel = <FeatureLockedPanel reason={access.reason} page />;
  const plain = (
    <div className="mx-auto max-w-xl px-4 py-16" data-feature-gate={key}>
      {panel}
      <p className="mt-5 text-center">
        <Link to={back} className="font-inter text-sm font-bold text-nav-accent hover:underline">{t('feature.back')}</Link>
      </p>
    </div>
  );
  if (user?.role !== 'student') return plain;

  return (
    <Suspense fallback={null}>
      <PortGate feature={key} back={back} label={t('feature.back')} plain={plain}>{panel}</PortGate>
    </Suspense>
  );
}
