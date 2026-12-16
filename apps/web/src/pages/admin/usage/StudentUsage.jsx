import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { useAdminResource } from '../../../hooks/useAdminResource';
import { fetchUsage } from '../../../services/admin/usageService';
import { ErrorState, LoadingState } from '../../../components/admin/ui/states';
import { AdminSection } from '../adminUi';
import { SpacesTable, TopContents } from './UsageOverview';
import { duration } from './usageFormat';
import { Figure, n } from './usageUi';

const DAYS = 28;

/** Sur la fiche d'un élève : combien de temps il travaille, et où — jamais ce qu'il a répondu. */
export default function StudentUsage({ id }) {
  const { t } = useTranslation('admin');
  const loader = useCallback((token) => fetchUsage(token, `students/${id}`, DAYS), [id]);
  const { data, loading, error, reload } = useAdminResource(loader, [loader]);

  return (
    <AdminSection title={t('usage.studentTitle', { days: DAYS })}>
      {loading && <LoadingState label={t('analytics.computing')} />}
      {error && <ErrorState message={error} onRetry={reload} />}
      {data && (
        <div className="space-y-4" data-student-usage>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <Figure label={t('usage.activeTime')} value={duration(data.now.seconds)} />
            <Figure label={t('usage.activeDays')} value={n(data.now.studentDays)} />
            <Figure label={t('usage.perDay')} value={duration(data.now.secondsPerStudentDay)} />
            <Figure label={t('usage.sessions')} value={n(data.now.sessions)} />
          </div>
          {data.spaces.length > 0 && (
            <div className="grid gap-5 lg:grid-cols-2 [&>*]:min-w-0">
              <SpacesTable spaces={data.spaces} />
              <TopContents rows={data.top} days={DAYS} />
            </div>
          )}
        </div>
      )}
    </AdminSection>
  );
}
