import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { LOCALE } from '../../../locale';
import { AdminSection } from '../adminUi';
import { LoadingState, ErrorState } from '../../../components/admin/ui/states';
import { useAdminResource } from '../../../hooks/useAdminResource';
import { fetchHubThemeReport } from '../../../services/hubThemeService';

/**
 * WHICH LOOK OF THE STUDENT'S SPACE WORKS BEST (owner, 2026-12-15). Each student was GIVEN a look at random on his first
 * visit (HubThemeService): « gardée » — given it and never left it — is the fair comparison; « choisie par » counts those
 * who came to it by their own gesture. Study time and finished lessons are those of the students who have it NOW,
 * over the chosen period.
 */
export default function HubThemeReport({ days }) {
  const { t } = useTranslation('admin');
  const loader = useCallback((token) => fetchHubThemeReport(token, days || 1), [days]);
  const { data, loading, error, reload } = useAdminResource(loader, [loader]);
  const num = (v, suffix = '') => (v === null || v === undefined ? '—' : `${v.toLocaleString(LOCALE)}${suffix}`);
  const best = data ? Math.max(...data.themes.map((r) => r.keptRate ?? -1)) : null;

  return (
    <AdminSection title={t('analytics.hubThemes.title')}>
      <p className="mb-3 font-inter text-sm text-slate-500">{t('analytics.hubThemes.hint', { count: data?.students ?? 0 })}</p>
      {loading && <LoadingState label={t('analytics.computing')} />}
      {error && <ErrorState message={error} onRetry={reload} />}
      {data && (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="w-full font-inter text-sm tabular-nums" data-hub-theme-report>
            <thead className="text-start text-xs text-slate-500">
              <tr>
                {['theme', 'assigned', 'kept', 'keptRate', 'chosenBy', 'leftBy', 'current', 'minutes', 'lessons'].map((k) => (
                  <th key={k} className="border-b border-slate-200 px-3 py-2 font-semibold">
                    {t(`analytics.hubThemes.col.${k}`)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.themes.map((r) => (
                <tr key={r.theme} className="border-b border-slate-100 last:border-0" data-hub-theme-row={r.theme}>
                  <td className="px-3 py-2 font-semibold text-slate-900">{t(`analytics.hubThemes.name.${r.theme}`)}</td>
                  <td className="px-3 py-2">{num(r.assigned)}</td>
                  <td className="px-3 py-2">{num(r.kept)}</td>
                  <td className={`px-3 py-2 ${r.keptRate !== null && best > 0 && r.keptRate === best ? 'font-bold text-emerald-700' : ''}`}>
                    {r.keptRate === null ? '—' : num(Math.round(r.keptRate * 100), ' %')}
                  </td>
                  <td className="px-3 py-2">{num(r.chosenBy)}</td>
                  <td className="px-3 py-2">{num(r.leftBy)}</td>
                  <td className="px-3 py-2">{num(r.current)}</td>
                  <td className="px-3 py-2">{num(r.activeMinutesPerStudent)}</td>
                  <td className="px-3 py-2">{num(r.lessonsFinishedPerStudent)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </AdminSection>
  );
}
