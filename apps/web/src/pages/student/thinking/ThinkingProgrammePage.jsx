import { useTranslation } from 'react-i18next';
import { useDocumentMeta } from '../../../hooks/useDocumentMeta';
import { SpaceScreen, useLadder } from '../../../features/thinkingLab/space/SpaceFrame';
import Programme from '../../../features/thinkingLab/space/Programme';

/** « Le labo des énigmes » — features/thinkingLab/space/Programme.jsx, on the ladder's data (`GET /thinking-lab`). */
export default function ThinkingProgrammePage() {
  const { t } = useTranslation(['thinkingSpace', 'thinking']);
  useDocumentMeta(t('meta.programme'), t('meta.description'));
  const ladder = useLadder();
  return (
    <SpaceScreen ladder={ladder} screen="enigmes-programme" back="/espace/enigmes">
      {(home) => <Programme home={home} />}
    </SpaceScreen>
  );
}
