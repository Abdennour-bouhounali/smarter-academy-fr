import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import SceneFrame from './SceneFrame';
import { pythagoreScene } from './scene';
import { VOICE } from './voice';

/**
 * The Pythagorean theorem found by hand, voiced: cut, fill, change the triangle, then set a ladder against a roof.
 */
export default function PythagoreScene() {
  const { t } = useTranslation('marketing');
  const navigate = useNavigate();
  return (
    <SceneFrame
      scene={pythagoreScene}
      lines={VOICE.lines}
      folder="pythagore/voice"
      title={t('method.scene.title')}
      end={{ label: t('method.scene.start'), go: () => navigate('/register') }}
    />
  );
}
