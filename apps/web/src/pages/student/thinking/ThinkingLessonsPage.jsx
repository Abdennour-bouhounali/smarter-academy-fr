import { useTranslation } from 'react-i18next';
import { useDocumentMeta } from '../../../hooks/useDocumentMeta';
import { SpaceScreen, useLadder } from '../../../features/thinkingLab/space/SpaceFrame';
import Lessons from '../../../features/thinkingLab/space/Lessons';

/** « Le labo des énigmes » — features/thinkingLab/space/Lessons.jsx, on the ladder's data (`GET /thinking-lab`). */
export default function ThinkingLessonsPage() {
  const { t } = useTranslation(['thinkingSpace', 'thinking']);
  useDocumentMeta(t('meta.lessons'), t('meta.description'));
  const ladder = useLadder();
  return (
    <SpaceScreen ladder={ladder} screen="enigmes-methode" back="/espace/enigmes">
      {(home) => <Lessons home={home} />}
    </SpaceScreen>
  );
}
