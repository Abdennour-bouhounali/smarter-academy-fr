import { useCallback, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { TrendingDown, TrendingUp } from 'lucide-react';
import { LOCALE } from '../../../locale';
import { useAdminResource } from '../../../hooks/useAdminResource';
import { fetchUsage } from '../../../services/admin/usageService';
import { EmptyState, ErrorState, LoadingState } from '../../../components/admin/ui/states';
import { AdminCard, AdminPage, btnSecondary, formatDate } from '../adminUi';
import { duration } from './usageFormat';

/**
 * Les pièces communes de l'espace « Usage » (docs/architecture/USAGE_TRACKING.md §4). Une seule teinte pour toute
 * grandeur (le bleu de la marque) : la longueur dit la valeur, jamais la couleur. Chaque classement est un TABLEAU dont
 * une cellule porte une barre : le graphique et ses chiffres sont le même objet.
 */
const BLUE = '#257de0';
const RANGES = [7, 28, 90];

export const n = (value) => (value === null || value === undefined ? '—' : value.toLocaleString(LOCALE));

/** La période choisie, dans l'adresse : elle suit d'un onglet de l'espace à l'autre par le lien des fiches. */
export function useDays() {
  const [params, setParams] = useSearchParams();
  const asked = Number(params.get('jours'));
  const days = RANGES.includes(asked) ? asked : 28;
  const setDays = (value) => setParams((now) => { now.set('jours', value); return now; }, { replace: true });
  return [days, setDays];
}

function RangePicker({ days, onChange }) {
  const { t } = useTranslation('admin');
  return (
    <div className="flex gap-1" role="group" aria-label={t('usage.period')}>
      {RANGES.map((range) => (
        <button
          key={range}
          type="button"
          onClick={() => onChange(range)}
          aria-pressed={days === range}
          className={`${btnSecondary} px-3 py-1.5 text-xs ${days === range ? 'border-violet-300 bg-violet-50 text-violet-700 hover:bg-violet-50' : ''}`}
        >
          {t('analytics.rangeDays', { count: range })}
        </button>
      ))}
    </div>
  );
}

/**
 * Une page de l'espace : son titre, la période, ses trois états. `children(data, days)` n'est appelé qu'avec des données.
 * `title` : un texte, ou une fonction des données (une leçon porte son propre titre).
 * @param {string} report le rapport du serveur (services/admin/usageService.js)
 */
export function UsagePage({ report, title, subtitle, actions, children }) {
  const { t } = useTranslation('admin');
  const [days, setDays] = useDays();
  const loader = useCallback((token) => fetchUsage(token, report, days), [report, days]);
  const { data, loading, error, reload } = useAdminResource(loader, [loader]);
  const fresh = data?.days === days;

  return (
    <AdminPage title={typeof title === 'function' ? title(data) : title} subtitle={subtitle} actions={<>{actions}<RangePicker days={days} onChange={setDays} /></>}>
      {loading && !data && <LoadingState label={t('analytics.computing')} />}
      {error && <ErrorState message={error} onRetry={reload} />}
      {data && !error && (
        <div className={`space-y-6 transition-opacity ${fresh && !loading ? '' : 'opacity-50'}`} data-usage={report} aria-busy={loading}>
          <TrackedSince data={data} />
          {children(data, days)}
        </div>
      )}
    </AdminPage>
  );
}

/** La mesure par lieu a un premier jour : avant lui, l'écran ne dit pas zéro, il dit qu'elle n'existait pas. */
function TrackedSince({ data }) {
  const { t } = useTranslation('admin');
  if (data.trackedSince && data.trackedSince <= data.from) return null;
  return (
    <p className="rounded-xl border border-blue-200 bg-blue-50 px-4 py-2.5 font-inter text-sm text-blue-900" data-usage-since>
      {data.trackedSince ? t('usage.since', { date: formatDate(data.trackedSince) }) : t('usage.notYet')}
    </p>
  );
}

/** Un chiffre, et son écart à la période d'avant. `delta` : des pour cent entiers, ou `null` (rien à comparer). */
export function Figure({ label, value, delta, hint }) {
  const { t } = useTranslation('admin');
  const Icon = delta < 0 ? TrendingDown : TrendingUp;
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4">
      <p className="font-inter text-xs text-slate-500">{label}</p>
      <p className="mt-1 font-space text-2xl font-bold tabular-nums text-slate-900">{value}</p>
      {delta !== undefined && (
        <p className="mt-1 flex items-center gap-1 font-inter text-xs text-slate-500">
          {delta === null ? t('usage.noComparison') : (
            <>
              {delta !== 0 && <Icon size={14} className={delta < 0 ? 'text-rose-600' : 'text-emerald-600'} />}
              {t('usage.change', { value: `${delta > 0 ? '+' : ''}${n(delta)}` })}
            </>
          )}
        </p>
      )}
      {hint && <p className="mt-1 font-inter text-xs text-slate-500">{hint}</p>}
    </div>
  );
}

/** Une barre de grandeur dans une cellule : la part du plus grand de la colonne. */
function Meter({ value, max }) {
  const width = max > 0 ? Math.max(value > 0 ? 1.5 : 0, (value / max) * 100) : 0;
  return (
    <span className="block h-2.5 w-full min-w-[90px] overflow-hidden rounded-e bg-slate-100" aria-hidden="true">
      <span className="block h-full rounded-e" style={{ width: `${width}%`, background: BLUE }} />
    </span>
  );
}

/**
 * Un classement : des colonnes `{ key, label, render(row), bar?(row) → nombre, wide? }`. Une colonne `bar` est suivie de
 * sa barre. `rowKey` nomme la ligne.
 */
export function RankTable({ columns, rows, rowKey, empty }) {
  const { t } = useTranslation('admin');
  if (rows.length === 0) return <EmptyState title={t('usage.emptyTitle')} hint={empty ?? t('usage.emptyHint')} />;
  const max = Object.fromEntries(columns.filter((c) => c.bar).map((c) => [c.key, Math.max(...rows.map((r) => c.bar(r) ?? 0), 0)]));

  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
      <table className="w-full font-inter text-sm tabular-nums">
        <thead>
          <tr className="border-b border-slate-200 text-xs text-slate-500">
            {columns.map((c) => (
              <th key={c.key} scope="col" title={c.hint} className="px-3 py-2.5 text-start font-semibold">{c.label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={rowKey(row)} className="border-b border-slate-100 last:border-0 hover:bg-slate-50" data-usage-row={rowKey(row)}>
              {columns.map((c) => (
                <td key={c.key} className={`px-3 py-2 ${c.bar ? 'w-[22%]' : ''} ${c.wide ? 'text-slate-900' : 'whitespace-nowrap text-slate-700'}`}>
                  {c.bar ? (
                    <span className="grid grid-cols-[6.25rem_1fr] items-center gap-2">
                      <span>{c.render(row)}</span>
                      <Meter value={c.bar(row) ?? 0} max={max[c.key]} />
                    </span>
                  ) : c.render(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const dayLabel = (iso, options) => new Date(`${iso}T12:00:00`).toLocaleDateString(LOCALE, options);

/** Jour par jour : le temps, OU les élèves — jamais deux échelles sur un même dessin. */
export function DailyChart({ daily, className = '' }) {
  const { t } = useTranslation('admin');
  const [metric, setMetric] = useState('seconds');
  const inTime = metric === 'seconds';
  const top = Math.max(...daily.map((d) => d.seconds), 0);
  const unit = top >= 2 * 3600 ? 3600 : 60; // l'axe en heures dès qu'un jour en compte deux
  const rows = daily.map((d) => ({ ...d, shown: inTime ? d.seconds / unit : d.students }));
  const axis = inTime ? t(unit === 3600 ? 'usage.axisHours' : 'usage.axisMinutes') : t('usage.axisStudents');

  return (
    <AdminCard
      title={t('usage.dailyTitle')}
      className={className}
      actions={(
        <div className="flex rounded-lg bg-slate-100 p-0.5" role="group" aria-label={t('usage.dailyTitle')}>
          {['seconds', 'students'].map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setMetric(key)}
              aria-pressed={metric === key}
              className={`rounded-md px-3 py-1 font-inter text-xs font-semibold ${metric === key ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}
            >
              {t(key === 'seconds' ? 'usage.metricTime' : 'usage.metricStudents')}
            </button>
          ))}
        </div>
      )}
    >
      <p className="font-inter text-xs text-slate-500">{axis}</p>
      <div dir="ltr" className="h-52 min-w-0 overflow-hidden" role="img" aria-label={t('usage.dailyTitle')} data-usage-daily>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={rows} margin={{ top: 8, right: 4, bottom: 0, left: -18 }} barCategoryGap={2}>
            <CartesianGrid stroke="#E2E8F0" vertical={false} />
            <XAxis
              dataKey="date" tick={{ fontSize: 12, fill: '#64748B' }} tickLine={false} axisLine={{ stroke: '#CBD5E1' }} minTickGap={28}
              tickFormatter={(iso) => dayLabel(iso, { day: 'numeric', month: 'short' })}
            />
            <YAxis tick={{ fontSize: 12, fill: '#64748B' }} tickLine={false} axisLine={false} allowDecimals={false} tickFormatter={(v) => v.toLocaleString(LOCALE)} />
            <Tooltip
              cursor={{ fill: '#F1F5F9' }}
              content={({ active, payload }) => active && payload?.[0] && (
                <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 font-inter text-xs text-slate-600 shadow-md">
                  <p className="font-semibold text-slate-900">{dayLabel(payload[0].payload.date, { weekday: 'long', day: 'numeric', month: 'long' })}</p>
                  <p>{t('usage.studentsCount', { count: payload[0].payload.students })}</p>
                  <p>{duration(payload[0].payload.seconds)}</p>
                </div>
              )}
            />
            <Bar dataKey="shown" fill={BLUE} radius={[4, 4, 0, 0]} maxBarSize={24} isAnimationActive={false} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </AdminCard>
  );
}
