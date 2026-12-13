import { useContext, useEffect, useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { UserPlus } from 'lucide-react';
import { AuthContext } from '../../context/AuthContext';
import { useDocumentMeta } from '../../hooks/useDocumentMeta';
import { fetchChildPlan, fetchChildProgress, fetchChildReadiness, fetchChildReport } from '../../services/familyService';
import TodayView from '../../features/family/TodayView';

/**
 * « Aujourd'hui » (maquette, écran 7 ; PARENT_SPACE.md §4ter) : UNE phrase, la semaine, la route des chapitres, le
 * prochain point. AUCUN bouton : ici le parent n'a rien à décider. Des mots avant les chiffres, jamais de rouge, et
 * une semaine sans travail est dite telle quelle — le niveau affiché reste le dernier mesuré.
 */
export default function ParentToday() {
  const { t } = useTranslation('family');
  useDocumentMeta(t('meta.parentHome'));
  const { token } = useContext(AuthContext);
  const { children, child, loadError } = useOutletContext();
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const childId = child?.id ?? null;
  // the week's plan of three sessions (PARENT_SPACE.md §4ter): read apart, so a plan that fails never empties the page
  const [plan, setPlan] = useState(null);
  useEffect(() => {
    if (childId === null) return undefined;
    let alive = true;
    setPlan(null);
    fetchChildPlan(token, childId)
      .then((p) => alive && setPlan(p?.week ? { childId, ...p } : null))
      .catch(() => alive && setPlan(null));
    return () => {
      alive = false;
    };
  }, [token, childId]);

  useEffect(() => {
    if (childId === null) return undefined;
    let alive = true;
    // « La progression en détail » donne le titre des leçons : le prochain point se dit dans les mots du parent.
    const progress = fetchChildProgress(token, childId).then((d) => d.progress).catch(() => null);
    Promise.all([fetchChildReport(token, childId, 0), fetchChildReadiness(token, childId), progress])
      .then(([week, ready, prog]) => alive && setData({ childId, report: week.report, readiness: ready.readiness, progress: prog }))
      .catch((e) => alive && setError(e.message));
    return () => {
      alive = false;
    };
  }, [token, childId]);

  if (loadError || error) return <p role="alert" className="rounded-xl bg-red-50 p-4 text-sm text-red-700">{loadError || error}</p>;
  if (!children) return <div className="h-64" />;

  if (!child) {
    return (
      <div className="flex min-h-[70vh] flex-col gap-4 lg:mx-auto lg:min-h-0 lg:max-w-lg lg:pt-10" data-parent-empty>
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-6 text-center">
          <UserPlus size={28} className="mx-auto text-indigo-500" aria-hidden="true" />
          <p className="mt-2 font-space font-bold text-slate-900">{t('home.emptyTitle')}</p>
          <p className="mt-1 text-sm text-slate-600">{t('home.emptyCreate')}</p>
        </div>
        <Link to="/parent/enfant" className="mt-auto flex min-h-[50px] lg:mt-2 items-center justify-center gap-2 rounded-xl bg-nav-accent px-4 font-space font-bold text-white hover:bg-[#3350c4]">
          {t('home.createFirst')}
        </Link>
        <Link to="/parent/lier" className="pb-2 text-center text-sm text-slate-500 underline underline-offset-2">{t('space.today.haveCode')}</Link>
      </div>
    );
  }

  if (!data || data.childId !== child.id) return <div className="h-64" />;

  return (
    <TodayView
      name={child.firstName}
      report={data.report}
      readiness={data.readiness}
      plan={plan && plan.childId === child.id ? plan : null}
      progress={data.progress}
      detailLink={
        <Link to={`/parent/enfants/${child.id}`} className="text-sm text-slate-500 underline underline-offset-2">{t('space.today.weekDetail')}</Link>
      }
    />
  );
}
