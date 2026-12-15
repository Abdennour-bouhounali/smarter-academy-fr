import { useTranslation } from 'react-i18next';
import { formatDuration } from './format';
import { LOCALE } from '../../locale.js';
import { STATE_DOT, hasMeasure, verdictOf } from './readiness';
import { lessonsOfPoints, weekSessions } from './weekFacts';

function Card({ title, children }) {
  return (
    <section className="rounded-2xl border border-[#E1E4F2] bg-white p-4 lg:p-6">
      <h2 className="mb-1.5 text-[10.5px] font-extrabold uppercase tracking-[0.09em] text-slate-500">{title}</h2>
      {children}
    </section>
  );
}

/**
 * « Cette semaine : 2 séances sur 3 » — the dots and the next session's day. Counted as the Sunday email counts them
 * (since the plan started: `report.sessions`), else as the plan does. Words first, no red: a session not done is an
 * empty dot, never a mark.
 */
function PlanLine({ sessions, nextOn, t }) {
  const { done, total } = sessions;
  const next = nextOn ? new Date(`${nextOn}T12:00:00Z`).toLocaleDateString(LOCALE, { weekday: 'long', timeZone: 'UTC' }) : null;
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
 * « Aujourd'hui » (maquette, écran 7 ; PARENT_SPACE.md §4ter) — ONE body for the parent's account (ParentToday), the
 * private link `/p/<token>` and the student's « Ce que voit ton parent »: UNE phrase (the server's `headline`, the
 * same as the Sunday email), the week, the road of chapters, the next point in the LESSON's words. No button: here the
 * parent has nothing to decide. `detailLink` is the quiet link at the bottom, given by the page.
 */
export default function TodayView({ name, report, readiness, plan = null, progress = null, detailLink = null }) {
  const { t } = useTranslation('family');
  const activeDays = report.time?.activeDays ?? 0;
  const headline = report.headline ?? null;
  const verdict = verdictOf(activeDays);
  const mastered = report.mastered?.count ?? 0;
  // « Le labo des énigmes » (ThinkingWeek): ONE line of counts built by the server, never an answer; absent when he did nothing there.
  const thinking = report.thinking?.line ?? null;
  const { summary, units, next, exam } = readiness;
  const measured = hasMeasure(summary);
  const sessions = weekSessions(report, plan);
  const nextGroup = next?.weakPoints?.length ? lessonsOfPoints(next.weakPoints, progress)[0] : null;

  return (
    <div className="space-y-3.5 lg:grid lg:grid-cols-2 lg:items-start lg:gap-5 lg:space-y-0" data-parent-today>
      <div className="lg:col-span-2">
        <h1 className="text-balance font-space text-[22px] font-bold leading-tight lg:text-[28px]" data-verdict={headline?.case ?? verdict.key}>
          {headline?.verdict ?? t(`space.today.verdict.${verdict.key}`, { name, count: verdict.count })}
        </h1>
        {headline?.revision && <p className="mt-1.5 text-[15px] text-slate-700" data-test-revision>{headline.revision}</p>}
        {headline?.planNote && <p className="mt-1.5 text-[14px] text-slate-600">{headline.planNote}</p>}
      </div>

      {sessions && <PlanLine sessions={sessions} nextOn={plan?.now?.nextOn ?? null} t={t} />}

      <Card title={t('space.today.weekTitle')}>
        {activeDays === 0 ? (
          // The lab is not a study surface (/espace/enigmes counts as « other »): a week spent there is never « nothing ».
          !thinking && <p className="text-[14.5px] text-slate-700">{t('space.today.weekNone')}</p>
        ) : (
          <ul className="grid gap-1 text-[14.5px]">
            <li>{t('space.today.weekDays', { count: activeDays })}</li>
            <li>{t('space.today.weekTime', { duration: formatDuration(t, report.time.studySeconds) })}</li>
            {mastered > 0 && <li>{t('space.today.weekMastered', { count: mastered })}</li>}
          </ul>
        )}
        {thinking && (
          <p className={`text-[14px] text-slate-600 ${activeDays === 0 ? '' : 'mt-1.5'}`} data-week-thinking>
            {thinking}
          </p>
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
            {nextGroup?.title && (
              <p className="mt-0.5 text-[14px] text-slate-600" data-next-lesson>
                {t('reader.nextLesson', { lesson: nextGroup.title })}
              </p>
            )}
          </>
        ) : (
          <p className="text-[14.5px] text-slate-700">{t(measured ? 'space.today.nextNone' : 'space.today.nextNoMeasure')}</p>
        )}
      </Card>

      {detailLink && <p className="pt-1 text-center lg:col-span-2">{detailLink}</p>}
    </div>
  );
}
