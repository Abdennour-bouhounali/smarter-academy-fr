import { useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useDocumentMeta } from '../../hooks/useDocumentMeta';
import { SideFrame } from '../../components/student/GameSpaceFrame';
import Journey from '../../features/compass/journey/Journey';

/**
 * « Ma boussole » — /espace/boussole (behind the flag `compass`, lazy). Since 2026-12-13 a PLAYABLE JOURNEY: Zéro's ride,
 * a question at each stop, his map of the brevet at the terminus (`features/compass/journey/`; the owner's validated
 * mockup `docs/reports/mockups/boussole-jeu.html`; contract docs/architecture/YEAR_COMPASS.md §2). `?point=<unit>` is
 * « Le point »: a short ride on one chapter, then back to his plan.
 *
 * It opens beside the nav bar and takes the whole screen only on its key (owner, 2026-12-09: `SideFrame`).
 */
export default function CompassPage() {
  const { t } = useTranslation('compass');
  const [params] = useSearchParams();
  const point = params.get('point') || null;
  useDocumentMeta(t('meta.title'), t('meta.description'));
  const stops = Number(params.get('n')) || null;
  return (
    <SideFrame name="boussole" ownKey>
      {(frame) => <Journey key={point ?? 'check'} point={point} stops={stops} {...frame} />}
    </SideFrame>
  );
}
