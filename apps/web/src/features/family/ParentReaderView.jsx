import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import TodayView from './TodayView';
import ChapterGroups from './ChapterGroups';
import QuestionsList from './QuestionsList';
import WeekReport from './WeekReport';
import WeekNav from './WeekNav';
import ProgressDetail from './ProgressDetail';
import ReportTabs, { tabFrom } from './ReportTabs';

const VIEWS = ['detail', 'semaine'];

/** `?vue=detail` (the questions) or `?vue=semaine` (the week's figures); the home otherwise. */
function viewFrom(searchParams) {
  const v = searchParams.get('vue');
  return VIEWS.includes(v) ? v : 'home';
}

const loading = <div className="h-64 animate-pulse rounded-2xl bg-slate-100" />;

/**
 * WHAT THE READER OF A CHILD'S REPORT SEES WITHOUT AN ACCOUNT — the private link `/p/<token>` (ParentLinkPage) and,
 * identical, the student's « Ce que voit ton parent » (ParentView): the parent account's own screens, mounted from the
 * same components (PARENT_SPACE.md §2, §4ter):
 *  - the home: « Aujourd'hui » (TodayView: the week's sentence, the sessions line, the road, the next point) then the
 *    chapters by state (ChapterGroups), and two quiet links;
 *  - « Voir le détail » (`?vue=detail`): each question asked and its result (QuestionsList);
 *  - « Voir le détail de la semaine » (`?vue=semaine`): the week's figures and « La progression en détail ».
 *
 * `source` holds the readers: `report(weeksBack)`, `readiness()`, `plan()`, `compass()`, `progress()` — each a promise
 * of the unwrapped data. `onError(e)` hears a failed read of the home (the link page turns 401 / 410 into its screens);
 * the plan, the questions and the progress fail quietly to « nothing ».
 */
export default function ParentReaderView({ name, source, onError }) {
  const { t } = useTranslation('family');
  const [searchParams, setSearchParams] = useSearchParams();
  const view = viewFrom(searchParams);
  const tab = tabFrom(searchParams);
  const [home, setHome] = useState(null);
  const [checks, setChecks] = useState(null);
  const [weeksBack, setWeeksBack] = useState(0);
  const [week, setWeek] = useState(null);
  const [progress, setProgress] = useState(null);

  useEffect(() => {
    if (view !== 'home') return undefined;
    let alive = true;
    const quiet = (p) => p.catch(() => null);
    Promise.all([source.report(0), source.readiness(), quiet(source.plan()), quiet(source.progress())])
      .then(([report, readiness, plan, prog]) => alive && setHome({ report, readiness, plan, progress: prog }))
      .catch((e) => alive && onError?.(e));
    return () => { alive = false; };
  }, [view, source, onError]);

  useEffect(() => {
    if (view !== 'detail') return undefined;
    let alive = true;
    source.compass().then((d) => alive && setChecks(d.checks)).catch(() => alive && setChecks([]));
    return () => { alive = false; };
  }, [view, source]);

  useEffect(() => {
    if (view !== 'semaine') return undefined;
    let alive = true;
    const request = tab === 'progress'
      ? source.progress().then((p) => alive && setProgress(p))
      : source.report(weeksBack).then((r) => alive && setWeek(r));
    request.catch((e) => alive && onError?.(e));
    return () => { alive = false; };
  }, [view, tab, weeksBack, source, onError]);

  const go = (next) => setSearchParams(next ? { vue: next } : {}, { replace: false });
  const quietLink = (to, label, attr) => (
    <button type="button" onClick={() => go(to)} className="min-h-[44px] text-sm text-slate-500 underline underline-offset-2" {...attr}>{label}</button>
  );
  const back = (
    <button type="button" onClick={() => go(null)} className="inline-flex min-h-[44px] items-center gap-1 text-sm font-bold text-nav-accent" data-reader-back>
      <span aria-hidden="true">‹</span> {t('reader.back')}
    </button>
  );

  if (view === 'detail') {
    return <div className="space-y-3.5">{back}{checks ? <QuestionsList name={name} checks={checks} /> : loading}</div>;
  }

  if (view === 'semaine') {
    return (
      <div className="space-y-4" data-reader-week>
        {back}
        <h1 className="font-space text-[22px] font-bold leading-tight">{t('reader.weekTitle')}</h1>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <ReportTabs tab={tab} onChange={(next) => setSearchParams(next === 'week' ? { vue: 'semaine' } : { vue: 'semaine', tab: next }, { replace: true })} />
          {tab === 'week' && <WeekNav weeksBack={weeksBack} onChange={setWeeksBack} report={week} />}
        </div>
        {tab === 'week' && (week ? <WeekReport report={week} audience="parent" /> : loading)}
        {tab === 'progress' && (progress ? <ProgressDetail progress={progress} audience="parent" /> : loading)}
      </div>
    );
  }

  if (!home) return loading;
  return (
    <div className="space-y-5" data-reader-home>
      <TodayView
        name={name}
        report={home.report}
        readiness={home.readiness}
        plan={home.plan}
        progress={home.progress}
        detailLink={quietLink('semaine', t('space.today.weekDetail'), { 'data-reader-week-link': true })}
      />
      <section className="space-y-3.5" data-reader-chapters>
        <h2 className="font-space text-[20px] font-bold leading-tight">{t('space.chapters.title')}</h2>
        <ChapterGroups units={home.readiness.units} />
        <p className="text-center">{quietLink('detail', t('space.chapters.detail'), { 'data-parent-detail-link': true })}</p>
      </section>
    </div>
  );
}

