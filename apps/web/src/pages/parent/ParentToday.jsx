import { useContext, useEffect, useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { UserPlus } from 'lucide-react';
import { AuthContext } from '../../context/AuthContext';
import { useDocumentMeta } from '../../hooks/useDocumentMeta';
import { fetchChildPlan, fetchChildReadiness, fetchChildReport } from '../../services/familyService';
import { formatDuration } from '../../features/family/format';
import { LOCALE } from '../../locale.js';
import { STATE_DOT, hasMeasure, verdictOf } from '../../features/family/readiness';

function Card({ title, children }) {
  return (
    <section className="rounded-2xl border border-[#E1E4F2] bg-white p-4 lg:p-6">
      <h2 className="mb-1.5 text-[10.5px] font-extrabold uppercase tracking-[0.09em] text-slate-500">{title}</h2>
      {children}
    </section>
  );
}

/**
 * « Cette semaine : 2 séances sur 3 » — three dots and the next session's day. Words first, no red: a session not done is
 * an empty dot, never a mark.
 */
function PlanLine({ plan, t }) {
  const done = plan.week.done ?? 0;
  const total = plan.week.total ?? 3;
  const next = plan.now?.nextOn ? new Date(`${plan.now.nextOn}T12:00:00Z`).toLocaleDateString(LOCALE, { weekday: 'long', timeZone: 'UTC' }) : null;
  return (
    <section className="flex items-center gap-3 rounded-2xl border border-[#E1E4F2] bg-white p-4 lg:col-span-2 lg:p-6" data-parent-plan={`${done}/${total}`}>
      <span className="flex gap-1.5" role="img" aria-label={t('space.today.planDots', { count: done, total })}>
        {Array.from({ length: total }, (_, i) => (
          <span key={i} className={`h-3.5 w-3.5 rounded-full border-2 ${i < done ? 'border-emerald-500 bg-emerald-400' : 'border-slate-300 bg-white'}`} />
        ))}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[15px] font-bold">{t('space.today.planWeek', { count: done, total })}</span>
        {next && <span className="block text-[13.5px] text-slate-600">{t('space.today.planNext', { day: next })}</span>}
      </span>
    </section>
  );
}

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
    Promise.all([fetchChildReport(token, childId, 0), fetchChildReadiness(token, childId)])
      .then(([week, ready]) => alive && setData({ childId, report: week.report, readiness: ready.readiness }))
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

  const { report, readiness } = data;
  const name = child.firstName;
  const activeDays = report.time?.activeDays ?? 0;
  const verdict = verdictOf(activeDays);
  const mastered = report.mastered?.count ?? 0;
  const { summary, units, next, exam } = readiness;
  const measured = hasMeasure(summary);

  return (
    <div className="space-y-3.5 lg:grid lg:grid-cols-2 lg:items-start lg:gap-5 lg:space-y-0" data-parent-today>
      <h1 className="text-balance font-space text-[22px] font-bold leading-tight lg:col-span-2 lg:text-[28px]" data-verdict={verdict.key}>
        {t(`space.today.verdict.${verdict.key}`, { name, count: verdict.count })}
      </h1>

      {plan && plan.childId === child.id && <PlanLine plan={plan} t={t} />}

      <Card title={t('space.today.weekTitle')}>
        {activeDays === 0 ? (
          <p className="text-[14.5px] text-slate-700">{t('space.today.weekNone')}</p>
        ) : (
          <ul className="grid gap-1 text-[14.5px]">
            <li>{t('space.today.weekDays', { count: activeDays })}</li>
            <li>{t('space.today.weekTime', { duration: formatDuration(t, report.time.studySeconds) })}</li>
            {mastered > 0 && <li>{t('space.today.weekMastered', { count: mastered })}</li>}
          </ul>
        )}
      </Card>

      {units.length > 0 && (
        <Card title={t('space.today.roadTitle')}>
          <ol className="flex flex-wrap gap-1.5" aria-hidden="true" data-road>
            {units.map((u) => (
              <li key={u.code} className={`h-4 w-4 rounded-full border-2 ${STATE_DOT[u.state]}`} data-state={u.state} />
            ))}
          </ol>
          <p className="mt-2.5 text-[14.5px]">
            {summary.ready > 0 ? t('space.today.roadReady', { count: summary.ready, total: summary.total }) : t('space.today.roadNone')}
          </p>
          {exam && exam.daysLeft > 0 && <p className="mt-0.5 text-[13px] text-slate-500">{t('space.today.countdown', { count: exam.daysLeft })}</p>}
        </Card>
      )}

      <Card title={t('space.today.nextTitle')}>
        {next ? (
          <>
            <p className="font-space text-[15px] font-bold">{next.title}</p>
            {next.weakPoints[0] && <p className="mt-0.5 text-[14px] text-slate-600">{next.weakPoints[0].title}</p>}
          </>
        ) : (
          <p className="text-[14.5px] text-slate-700">{t(measured ? 'space.today.nextNone' : 'space.today.nextNoMeasure')}</p>
        )}
      </Card>

      <p className="pt-1 text-center lg:col-span-2">
        <Link to={`/parent/enfants/${child.id}`} className="text-sm text-slate-500 underline underline-offset-2">{t('space.today.weekDetail')}</Link>
      </p>
    </div>
  );
}
