import { useTranslation } from 'react-i18next';
import { useDocumentMeta } from '../../../hooks/useDocumentMeta';
import { SpaceScreen, useLadder } from '../../../features/thinkingLab/space/SpaceFrame';
import Ladder from '../../../features/thinkingLab/space/Ladder';

/** « Le labo des énigmes » — features/thinkingLab/space/Ladder.jsx, on the ladder's data (`GET /thinking-lab`). */
export default function ThinkingLadderPage() {
  const { t } = useTranslation(['thinkingSpace', 'thinking']);
  useDocumentMeta(t('meta.archipel'), t('meta.description'));
  const ladder = useLadder();
  return (
    <SpaceScreen ladder={ladder} screen="enigmes-echelle" back="/espace/enigmes">
      {(home) => <Ladder home={home} />}
    </SpaceScreen>
  );
}
