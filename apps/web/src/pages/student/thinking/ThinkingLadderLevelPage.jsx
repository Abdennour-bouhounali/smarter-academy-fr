import { useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useDocumentMeta } from '../../../hooks/useDocumentMeta';
import { SpaceScreen, useLadder } from '../../../features/thinkingLab/space/SpaceFrame';
import LadderLevel from '../../../features/thinkingLab/space/LadderLevel';

/** One island of « L'archipel des énigmes » — features/thinkingLab/space/LadderLevel.jsx, on `GET /thinking-lab`. */
export default function ThinkingLadderLevelPage() {
  const { level } = useParams();
  const { t } = useTranslation(['thinkingSpace', 'thinking']);
  useDocumentMeta(t('meta.level', { level }), t('meta.description'));
  const ladder = useLadder();
  return (
    <SpaceScreen ladder={ladder} screen="enigmes-niveau" back="/espace/enigmes/echelle">
      {(home) => <LadderLevel home={home} level={level} />}
    </SpaceScreen>
  );
}
