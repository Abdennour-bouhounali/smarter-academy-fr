import { useTranslation } from 'react-i18next';
import SceneFrame from '../../site/pythagore/SceneFrame';

/** A voiced scene at the top of a chapter page. `of`: the key of the page; `after`: where the page goes on. */
export default function Scene({ scene, voice, folder, of, after }) {
  const { t } = useTranslation('free');
  return (
    <SceneFrame
      scene={scene}
      lines={voice.lines}
      folder={folder}
      title={t(`scene.${of}`)}
      end={{ label: t('scene.next'), go: after }}
    />
  );
}
