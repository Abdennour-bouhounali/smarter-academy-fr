import VersLeBrevet from '../../../../../../features/versLeBrevet/VersLeBrevet';
import { LESSON_CONFIG } from './lesson.config';
import { UNIT } from './brevet';

export default function VersLeBrevetGrandeursEtVolumesIndex() {
  return <VersLeBrevet unit={UNIT} config={LESSON_CONFIG} />;
}
