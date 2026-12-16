import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useDocumentMeta } from '../../../hooks/useDocumentMeta';
import { AdminSection } from '../adminUi';
import { useContentName, usageLink } from './contentNames';
import { change, duration, share } from './usageFormat';
import { DailyChart, Figure, RankTable, UsagePage, n } from './usageUi';

/** Les quatre chiffres de l'usage, comparés à la période d'avant : l'espace « Usage » et l'accueil du panneau. */
export function UsageFigures({ data }) {
  const { t } = useTranslation('admin');
  const { now, before } = data;
  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      <Figure
        label={t('usage.activeStudents')}
        value={n(now.students)}
        delta={change(now.students, before.students)}
        hint={t('usage.ofStudents', { total: n(data.totalStudents) })}
      />
      <Figure label={t('usage.activeTime')} value={duration(now.seconds)} delta={change(now.seconds, before.seconds)} />
      <Figure
        label={t('usage.perStudentDay')}
        value={duration(now.secondsPerStudentDay)}
        delta={change(now.secondsPerStudentDay, before.secondsPerStudentDay)}
        hint={t('usage.perStudentDayHint')}
      />
      <Figure
        label={t('usage.sessions')}
        value={n(now.sessions)}
        delta={change(now.sessions, before.sessions)}
        hint={now.secondsPerSession === null ? undefined : t('usage.perSession', { time: duration(now.secondsPerSession) })}
      />
    </div>
  );
}

/** Où va le temps : une ligne par lieu de la plateforme, sa part du tout. */
export function SpacesTable({ spaces }) {
  const { t } = useTranslation('admin');
  const total = spaces.reduce((sum, s) => sum + s.seconds, 0);
  return (
    <RankTable
      rows={spaces}
      rowKey={(r) => r.space}
      columns={[
        { key: 'space', label: t('usage.col.place'), wide: true, render: (r) => t(`usage.space.${r.space}`) },
        { key: 'time', label: t('usage.col.time'), render: (r) => duration(r.seconds), bar: (r) => r.seconds },
        { key: 'share', label: t('usage.col.share'), render: (r) => `${share(r.seconds, total)} %` },
        { key: 'students', label: t('usage.col.students'), render: (r) => n(r.students) },
      ]}
    />
  );
}

/** Les contenus qui prennent le plus de temps, tous genres mêlés. */
export function TopContents({ rows, days }) {
  const { t } = useTranslation('admin');
  const nameOf = useContentName();
  return (
    <RankTable
      rows={rows}
      rowKey={(r) => `${r.space}-${r.item}`}
      columns={[
        {
          key: 'content',
          label: t('usage.col.content'),
          wide: true,
          render: (r) => {
            const to = usageLink(r, days);
            return (
              <>
                {to ? <Link to={to} className="font-semibold text-slate-900 hover:underline">{nameOf(r)}</Link> : <span className="font-semibold">{nameOf(r)}</span>}
                <span className="block text-xs text-slate-500">{t(`usage.space.${r.space}`)}</span>
              </>
            );
          },
        },
        { key: 'time', label: t('usage.col.time'), render: (r) => duration(r.seconds), bar: (r) => r.seconds },
        { key: 'students', label: t('usage.col.students'), render: (r) => n(r.students) },
      ]}
    />
  );
}

/** « Vue d'ensemble » : combien ils viennent, et où va leur temps. */
export default function UsageOverview() {
  const { t } = useTranslation('admin');
  useDocumentMeta(t('usage.overviewMeta'));
  return (
    <UsagePage report="overview" title={t('usage.overviewTitle')} subtitle={t('usage.overviewSubtitle')}>
      {(data, days) => (
        <>
          <UsageFigures data={data} />
          <DailyChart daily={data.daily} />
          <div className="grid gap-6 lg:grid-cols-2 [&>*]:min-w-0">
            <AdminSection title={t('usage.spacesTitle')}><SpacesTable spaces={data.spaces} /></AdminSection>
            <AdminSection title={t('usage.topTitle')}><TopContents rows={data.top} days={days} /></AdminSection>
          </div>
        </>
      )}
    </UsagePage>
  );
}
