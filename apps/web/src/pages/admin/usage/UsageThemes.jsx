import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { useAdminResource } from '../../../hooks/useAdminResource';
import { useDocumentMeta } from '../../../hooks/useDocumentMeta';
import { fetchHubThemeReport } from '../../../services/hubThemeService';
import { ErrorState, LoadingState } from '../../../components/admin/ui/states';
import { AdminPage } from '../adminUi';
import { RankTable, n, useDays } from './usageUi';

/**
 * « Allures » : laquelle des cinq allures de l'espace élève est préférée (propriétaire, 2026-12-15). Chaque élève en a
 * REÇU une au hasard à sa première visite (HubThemeService) : « gardée » — reçue et jamais quittée — est la comparaison
 * juste ; « choisie par » compte ceux qui y sont venus de leur main. Sous `minStudents` élèves par allure, l'écran dit
 * qu'il est trop tôt, il ne désigne personne.
 */
export default function UsageThemes() {
  const { t } = useTranslation('admin');
  useDocumentMeta(t('usage.themesMeta'));
  const [days] = useDays();
  const loader = useCallback((token) => fetchHubThemeReport(token, days), [days]);
  const { data, loading, error, reload } = useAdminResource(loader, [loader]);

  return (
    <AdminPage title={t('analytics.hubThemes.title')} subtitle={t('usage.themesSubtitle')}>
      {loading && <LoadingState label={t('analytics.computing')} />}
      {error && <ErrorState message={error} onRetry={reload} />}
      {data && <Themes data={data} days={days} />}
    </AdminPage>
  );
}

function Themes({ data, days }) {
  const { t } = useTranslation('admin');
  const name = (theme) => t(`analytics.hubThemes.name.${theme}`);
  const rows = [...data.themes].sort((a, b) => (b.keptRate ?? -1) - (a.keptRate ?? -1) || b.chosenBy - a.chosenBy);
  const enough = data.themes.every((r) => r.assigned >= data.minStudents);
  const [first, second] = rows;
  const verdict = !enough
    ? t('usage.themesTooSoon', { min: data.minStudents })
    : first.keptRate === second.keptRate
      ? t('usage.themesTie', { a: name(first.theme), b: name(second.theme) })
      : t('usage.themesBest', { theme: name(first.theme), rate: Math.round(first.keptRate * 100) });

  return (
    <div className="space-y-4">
      <p className="rounded-xl border border-slate-200 bg-white p-4 font-space text-base font-bold text-slate-900" data-usage-theme-verdict>{verdict}</p>
      <RankTable
        rows={rows}
        rowKey={(r) => r.theme}
        columns={[
          { key: 'theme', label: t('analytics.hubThemes.col.theme'), wide: true, render: (r) => <span className="font-semibold">{name(r.theme)}</span> },
          {
            key: 'kept',
            label: t('analytics.hubThemes.col.keptRate'),
            render: (r) => (r.keptRate === null ? '—' : `${Math.round(r.keptRate * 100)} %`),
            bar: (r) => r.keptRate,
          },
          { key: 'assigned', label: t('analytics.hubThemes.col.assigned'), render: (r) => n(r.assigned) },
          { key: 'chosen', label: t('analytics.hubThemes.col.chosenBy'), render: (r) => n(r.chosenBy) },
          { key: 'left', label: t('analytics.hubThemes.col.leftBy'), render: (r) => n(r.leftBy) },
          { key: 'current', label: t('analytics.hubThemes.col.current'), render: (r) => n(r.current) },
          { key: 'minutes', label: t('analytics.hubThemes.col.minutes'), render: (r) => n(r.activeMinutesPerStudent) },
          { key: 'lessons', label: t('analytics.hubThemes.col.lessons'), render: (r) => n(r.lessonsFinishedPerStudent) },
        ]}
      />
      <p className="font-inter text-xs text-slate-500">{t('usage.themesHint', { days })}</p>
    </div>
  );
}
