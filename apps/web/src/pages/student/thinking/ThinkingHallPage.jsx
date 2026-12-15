import { useTranslation } from 'react-i18next';
import { useDocumentMeta } from '../../../hooks/useDocumentMeta';
import { SpaceScreen, useLadder } from '../../../features/thinkingLab/space/SpaceFrame';
import Hall from '../../../features/thinkingLab/space/Hall';

/** « Le labo des énigmes » — features/thinkingLab/space/Hall.jsx, on the ladder's data (`GET /thinking-lab`). */
export default function ThinkingHallPage() {
  const { t } = useTranslation(['thinkingSpace', 'thinking']);
  useDocumentMeta(t('meta.hall'), t('meta.description'));
  const ladder = useLadder();
  return (
    <SpaceScreen ladder={ladder} screen="enigmes" back="/espace/entrainement">
      {(home) => <Hall home={home} />}
    </SpaceScreen>
  );
}
