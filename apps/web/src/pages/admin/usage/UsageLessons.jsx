import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowBack } from '../../../components/common/DirectionalIcons';
import { useDocumentMeta } from '../../../hooks/useDocumentMeta';
import { btnSecondary } from '../adminUi';
import { insightsOf, loadStops, rowsOf } from './lessonStages';
import { duration, share } from './usageFormat';
import { RankTable, UsagePage, n } from './usageUi';

/** Sous ce nombre d'élèves, une médiane ou une perte ne dit rien de la leçon : l'écran ne conclut pas. */
const MIN_TO_CONCLUDE = 5;

const SORTS = {
  seconds: (r) => r.seconds,
  students: (r) => r.students,
  perStudent: (r) => r.secondsPerStudent ?? 0,
};

/** « Leçons » : quelle leçon prend le temps — et lesquelles personne n'ouvre. */
export function UsageLessons() {
  const { t } = useTranslation('admin');
  useDocumentMeta(t('usage.lessonsMeta'));
  const [view, setView] = useState('seconds');

  return (
    <UsagePage report="lessons" title={t('usage.lessonsTitle')} subtitle={t('usage.lessonsSubtitle')}>
      {(data, days) => {
        const opened = data.lessons.filter((r) => r.students > 0);
        const never = data.lessons.filter((r) => r.students === 0);
        const rows = view === 'never' ? never : [...opened].sort((a, b) => SORTS[view](b) - SORTS[view](a));
        const tabs = [...Object.keys(SORTS), 'never'];
        return (
          <section className="space-y-3">
            <div className="flex flex-wrap gap-1.5" role="group" aria-label={t('usage.sortLabel')}>
              {tabs.map((key) => (
                <button
                  key={key}
                  type="button"
                  aria-pressed={view === key}
                  onClick={() => setView(key)}
                  className={`${btnSecondary} px-3 py-1.5 text-xs ${view === key ? 'border-violet-300 bg-violet-50 text-violet-700 hover:bg-violet-50' : ''}`}
                >
                  {key === 'never' ? t('usage.neverOpened', { count: never.length }) : t(`usage.sort.${key}`)}
                </button>
              ))}
            </div>
            <RankTable
              rows={rows}
              rowKey={(r) => r.code}
              columns={[
                {
                  key: 'lesson',
                  label: t('usage.col.lesson'),
                  wide: true,
                  render: (r) => (
                    <>
                      <Link to={`/admin/usage/lecons/${r.code}?jours=${days}`} className="font-semibold text-slate-900 hover:underline">{r.title}</Link>
                      <span className="block text-xs text-slate-500">{[r.grade, r.unit].filter(Boolean).join(' · ')}</span>
                    </>
                  ),
                },
                { key: 'time', label: t('usage.col.time'), render: (r) => duration(r.seconds), bar: (r) => r.seconds },
                { key: 'students', label: t('usage.col.students'), render: (r) => n(r.students) },
                { key: 'per', label: t('usage.col.perStudent'), render: (r) => duration(r.secondsPerStudent) },
                { key: 'back', label: t('usage.col.returning'), hint: t('usage.returningHint'), render: (r) => n(r.returning) },
                { key: 'done', label: t('usage.col.finished'), hint: t('usage.finishedHint'), render: (r) => n(r.finished) },
              ]}
            />
            <p className="font-inter text-xs text-slate-500">{t('usage.returningHint')} {t('usage.finishedHint')}</p>
          </section>
        );
      }}
    </UsagePage>
  );
}

/** UNE leçon, étape par étape : où ils restent, où ils s'arrêtent. */
export function UsageLesson() {
  const { t } = useTranslation('admin');
  const { code } = useParams();
  const [stops, setStops] = useState(null);
  useDocumentMeta(t('usage.lessonsMeta'));

  useEffect(() => {
    let live = true;
    setStops(null);
    loadStops(code).then((found) => live && setStops(found));
    return () => { live = false; };
  }, [code]);

  return (
    <UsagePage
      report={`lessons/${code}`}
      title={(data) => data?.lesson.title ?? t('usage.lessonTitle')}
      subtitle={t('usage.lessonSubtitle')}
      actions={<Link to="/admin/usage/lecons" className={`${btnSecondary} py-1.5 text-xs`}><ArrowBack size={14} /> {t('usage.allLessons')}</Link>}
    >
      {(data) => stops && <Stages data={data} stops={stops} />}
    </UsagePage>
  );
}

function Stages({ data, stops }) {
  const { t } = useTranslation('admin');
  const rows = rowsOf(data.parts, stops);
  const nameOf = (r) => r.name ?? t(`usage.part.${r.key}`);
  const { longest, drop } = insightsOf(rows, MIN_TO_CONCLUDE);

  return (
    <section className="space-y-4">
      <p className="font-inter text-sm font-semibold text-slate-700">
        {data.lesson.grade} · {t('usage.studentsCount', { count: data.students })} · {duration(data.seconds)}
      </p>

      {(longest || drop) && (
        <ul className="space-y-1 rounded-xl border border-slate-200 bg-white p-4 font-inter text-sm text-slate-700" data-usage-insights>
          {longest && <li>{t('usage.longest', { stage: nameOf(longest), time: duration(longest.medianSeconds) })}</li>}
          {drop && <li>{t('usage.drop', { from: nameOf(drop.from), to: nameOf(drop.to), before: n(drop.from.students), after: n(drop.to.students) })}</li>}
        </ul>
      )}

      <RankTable
        rows={rows}
        rowKey={(r) => r.key}
        columns={[
          {
            key: 'stage',
            label: t('usage.col.stage'),
            wide: true,
            render: (r) => (
              <span className={r.stop ? 'font-semibold' : 'text-slate-600'}>
                <span className="me-2 inline-block w-5 text-center" aria-hidden="true">{r.icon ?? '·'}</span>
                {nameOf(r)}
              </span>
            ),
          },
          {
            key: 'students',
            label: t('usage.col.students'),
            render: (r) => `${n(r.students)}${data.students ? ` · ${share(r.students, data.students)} %` : ''}`,
            bar: (r) => r.students,
          },
          { key: 'median', label: t('usage.col.median'), render: (r) => duration(r.medianSeconds), bar: (r) => r.medianSeconds },
          { key: 'time', label: t('usage.col.time'), render: (r) => duration(r.seconds) },
          { key: 'visits', label: t('usage.col.visits'), render: (r) => n(r.visits) },
        ]}
      />
      <p className="font-inter text-xs text-slate-500">{t('usage.medianHint')}</p>
    </section>
  );
}
