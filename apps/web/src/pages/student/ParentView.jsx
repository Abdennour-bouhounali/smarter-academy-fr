import { useCallback, useContext, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ChevronBack } from '../../components/common/DirectionalIcons';
import { AuthContext } from '../../context/AuthContext';
import { useDocumentMeta } from '../../hooks/useDocumentMeta';
import { fetchMyProgress, fetchMyReadiness, fetchMyReport } from '../../services/familyService';
import { fetchCompassDetail, fetchPlan } from '../../services/planService';
import { useHubScreen } from '../../features/hub/HubStage';
import { DocHead, DocSea, portDoc } from '../../features/hub/PortDoc';
import ParentReaderView from '../../features/family/ParentReaderView';

/**
 * « Ce que voit ton parent » (/espace/profil/parent) — l'élève lit EXACTEMENT ce que lit
 * son parent par le lien privé : « Aujourd'hui », les chapitres, « Voir le détail », la semaine en chiffres (mêmes
 * services serveur, même composant ParentReaderView). La transparence n'est pas une phrase : c'est cette page
 * (PARENT_SPACE.md §4).
 */
export default function ParentView() {
  const { t } = useTranslation('family');
  useDocumentMeta(t('meta.studentView'));
  const { token, user } = useContext(AuthContext);
  const [error, setError] = useState(null);

  const source = useMemo(() => ({
    report: (weeksBack) => fetchMyReport(token, weeksBack).then((d) => d.report),
    readiness: () => fetchMyReadiness(token).then((d) => d.readiness),
    plan: () => fetchPlan(token),
    compass: () => fetchCompassDetail(token),
    progress: () => fetchMyProgress(token).then((d) => d.progress),
  }), [token]);
  const onError = useCallback((e) => setError(e.message), []);

  const drawn = useHubScreen(); // a wide window: the report stands in the port (portPlain.css)

  return (
    <div className={drawn ? portDoc('parent') : 'sa-page space-y-6 py-8 sm:py-10'}>
      {drawn ? (
        <DocHead back={{ to: '/espace/profil', label: t('student.title') }} title={t('student.viewTitle')} sub={t('student.viewIntro')} />
      ) : (
        <>
          <Link to="/espace/profil" className="inline-flex items-center gap-1 font-inter text-sm text-slate-600 hover:text-nav-accent">
            <ChevronBack size={16} aria-hidden="true" />
            {t('student.title')}
          </Link>
          <header>
            <p className="font-space text-sm font-bold text-slate-900">{t('student.viewTitle')}</p>
            <p className="font-inter text-sm text-slate-600">{t('student.viewIntro')}</p>
          </header>
        </>
      )}
      {error && <p role="alert" className="rounded-xl bg-slate-50 p-4 text-sm text-slate-700">{error}</p>}
      <div className={drawn ? undefined : 'max-w-3xl'}>
        <ParentReaderView name={user?.firstName ?? ''} source={source} onError={onError} />
      </div>
      {drawn && <DocSea />}
    </div>
  );
}
