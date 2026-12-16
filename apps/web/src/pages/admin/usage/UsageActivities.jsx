import { useTranslation } from 'react-i18next';
import { useDocumentMeta } from '../../../hooks/useDocumentMeta';
import { AdminSection } from '../adminUi';
import { SpacesTable } from './UsageOverview';
import { useContentName } from './contentNames';
import { duration } from './usageFormat';
import { RankTable, UsagePage, n } from './usageUi';

/** « Jeux et activités » : quel jeu, quelle énigme, quel instrument — et à quoi ils reviennent. */
export default function UsageActivities() {
  const { t } = useTranslation('admin');
  const nameOf = useContentName();
  useDocumentMeta(t('usage.activitiesMeta'));

  return (
    <UsagePage report="activities" title={t('usage.activitiesTitle')} subtitle={t('usage.activitiesSubtitle')}>
      {(data) => (
        <>
          {['game', 'riddle', 'lab'].map((space) => (
            <AdminSection key={space} title={t(`usage.space.${space}`)}>
              <RankTable
                rows={data.items.filter((r) => r.space === space)}
                rowKey={(r) => r.item}
                empty={t('usage.emptyActivity')}
                columns={[
                  { key: 'item', label: t('usage.col.content'), wide: true, render: (r) => <span className="font-semibold">{nameOf(r)}</span> },
                  { key: 'time', label: t('usage.col.time'), render: (r) => duration(r.seconds), bar: (r) => r.seconds },
                  { key: 'students', label: t('usage.col.students'), render: (r) => n(r.students) },
                  { key: 'per', label: t('usage.col.perStudent'), render: (r) => duration(r.students ? r.seconds / r.students : null) },
                  { key: 'back', label: t('usage.col.returning'), hint: t('usage.returningHint'), render: (r) => n(r.returning) },
                ]}
              />
            </AdminSection>
          ))}
          <AdminSection title={t('usage.spacesTitle')}><SpacesTable spaces={data.spaces} /></AdminSection>
        </>
      )}
    </UsagePage>
  );
}
