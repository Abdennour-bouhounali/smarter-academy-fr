import { useTranslation } from 'react-i18next';
import { useDocumentMeta } from '../../../hooks/useDocumentMeta';
import { AdminCard, AdminSection, formatDate } from '../adminUi';
import { share } from './usageFormat';
import { RankTable, UsagePage, n } from './usageUi';

/** Les pas d'une teinte, du plus clair au plus soutenu : la case dit « plus » ou « moins », son nombre est au survol. */
const STEPS = ['#F1F5F9', '#d3e5fb', '#9cc5f4', '#5c9fea', '#257de0', '#1658a3'];
const tint = (value, max) => (value === 0 || max === 0 ? STEPS[0] : STEPS[Math.max(1, Math.ceil((value / max) * (STEPS.length - 1)))]);

/** « Rythme et fidélité » : quand ils viennent, combien de temps ils restent, et s'ils reviennent. */
export default function UsageRhythm() {
  const { t } = useTranslation('admin');
  useDocumentMeta(t('usage.rhythmMeta'));

  return (
    <UsagePage report="rhythm" title={t('usage.rhythmTitle')} subtitle={t('usage.rhythmSubtitle')}>
      {(data) => (
        <>
          <Segments segments={data.segments} />
          <Cohorts cohorts={data.cohorts} />
          <Heat heat={data.heat} />
          <div className="grid gap-6 lg:grid-cols-2 [&>*]:min-w-0">
            <Share
              title={t('usage.lengthsTitle')}
              head={t('usage.col.length')}
              rows={data.lengths.map((b) => ({
                key: `l${b.from}`,
                name: b.to === null ? t('usage.lengthOver', { from: b.from }) : b.from === 0 ? t('usage.lengthUnder', { to: b.to }) : t('usage.lengthRange', { from: b.from, to: b.to }),
                value: b.sessions,
              }))}
            />
            <Share
              title={t('usage.devicesTitle')}
              head={t('usage.col.device')}
              rows={['computer', 'tablet', 'phone', 'unknown'].filter((d) => data.devices[d]).map((d) => ({ key: d, name: t(`usage.device.${d}`), value: data.devices[d] }))}
            />
          </div>
        </>
      )}
    </UsagePage>
  );
}

/** Quatre groupes d'élèves par leur habitude : une décision (relancer, remercier) vise un groupe, pas une moyenne. */
function Segments({ segments }) {
  const { t } = useTranslation('admin');
  const keys = ['regular', 'occasional', 'asleep', 'never'];
  const total = keys.reduce((sum, k) => sum + segments[k], 0);
  return (
    <AdminSection title={t('usage.segmentsTitle')}>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {keys.map((k) => (
          <AdminCard key={k}>
            <p className="font-space text-sm font-bold text-slate-900">{t(`usage.segment.${k}`)}</p>
            <p className="mt-1 font-space text-2xl font-bold tabular-nums text-slate-900">
              {n(segments[k])} <span className="font-inter text-sm font-normal text-slate-500">{total ? `${share(segments[k], total)} %` : ''}</span>
            </p>
            <p className="mt-1 font-inter text-xs text-slate-500">{t(`usage.segmentHint.${k}`, { days: segments.days, regular: segments.regularDays })}</p>
          </AdminCard>
        ))}
      </div>
    </AdminSection>
  );
}

function Cohorts({ cohorts }) {
  const { t } = useTranslation('admin');
  return (
    <AdminSection title={t('usage.cohortsTitle')}>
      <p className="mb-3 font-inter text-sm text-slate-500">{t('usage.cohortsHint')}</p>
      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
        <table className="w-full table-fixed font-inter text-sm tabular-nums" data-usage-cohorts>
          <thead>
            <tr className="border-b border-slate-200 text-xs text-slate-500">
              <th scope="col" className="px-3 py-2.5 text-start font-semibold">{t('usage.col.cohort')}</th>
              <th scope="col" className="px-3 py-2.5 text-start font-semibold">{t('usage.col.registered')}</th>
              {[1, 2, 3, 4].map((week) => (
                <th key={week} scope="col" className="px-3 py-2.5 text-center font-semibold">{t('usage.weekNumber', { week })}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {cohorts.map((c) => (
              <tr key={c.week} className="border-b border-white">
                <th scope="row" className="px-3 py-2 text-start font-normal text-slate-700">{formatDate(c.week)}</th>
                <td className="px-3 py-2 text-slate-700">{n(c.size)}</td>
                {c.active.map((count, i) => {
                  const rate = count === null ? null : share(count, c.size);
                  return (
                    <td
                      key={i}
                      className={`border-s-2 border-white px-3 py-2 text-center ${rate > 60 ? 'text-white' : 'text-slate-800'}`}
                      style={rate === null ? undefined : { background: tint(rate, 100) }}
                      title={rate === null ? undefined : t('usage.cohortCell', { count, size: c.size })}
                    >
                      {rate === null ? <span className="text-slate-300">·</span> : `${rate} %`}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AdminSection>
  );
}

function Heat({ heat }) {
  const { t } = useTranslation('admin');
  const max = Math.max(...heat.flat());
  const days = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
  return (
    <AdminSection title={t('usage.heatTitle')}>
      <AdminCard>
        <p className="mb-3 font-inter text-sm text-slate-500">{t('usage.heatHint')}</p>
        <table className="w-full table-fixed border-separate border-spacing-0.5 font-inter text-xs" data-usage-heat>
          <thead>
            <tr className="text-slate-500">
              <td className="w-20" />
              {heat[0].map((_, hour) => (
                <th key={hour} scope="col" className="font-normal tabular-nums">{hour % 2 === 0 ? hour : <span className="sr-only">{hour}</span>}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {heat.map((row, d) => (
              <tr key={days[d]}>
                <th scope="row" className="pe-2 text-start font-normal text-slate-600">{t(`usage.day.${days[d]}`)}</th>
                {row.map((value, hour) => (
                  <td
                    key={hour}
                    className="h-7 rounded-sm hover:outline hover:outline-2 hover:outline-slate-500"
                    style={{ background: tint(value, max) }}
                    title={t('usage.heatCell', { day: t(`usage.day.${days[d]}`), hour, count: value })}
                  >
                    <span className="sr-only">{value}</span>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-3 flex items-center justify-end gap-1 font-inter text-xs text-slate-500">
          {t('usage.less')}
          {STEPS.map((color) => <span key={color} className="h-3 w-5 rounded-sm" style={{ background: color }} />)}
          {t('usage.more')}
        </p>
      </AdminCard>
    </AdminSection>
  );
}

function Share({ title, head, rows }) {
  const { t } = useTranslation('admin');
  const total = rows.reduce((sum, r) => sum + r.value, 0);
  return (
    <AdminSection title={title}>
      <RankTable
        rows={total ? rows : []}
        rowKey={(r) => r.key}
        columns={[
          { key: 'name', label: head, wide: true, render: (r) => r.name },
          { key: 'value', label: t('usage.sessions'), render: (r) => n(r.value), bar: (r) => r.value },
          { key: 'share', label: t('usage.col.share'), render: (r) => `${share(r.value, total)} %` },
        ]}
      />
    </AdminSection>
  );
}
