import { useTranslation } from 'react-i18next';
import DeviceGuide from '../features/family/DeviceGuide';
import { LegalFrame } from './legal/LegalPage';

/** /protection — « Réserver l’appareil aux devoirs », PUBLIC: a parent may read it before any account (PARENT_SPACE.md §6). */
export default function Protection() {
  const { t } = useTranslation('family');
  return (
    <LegalFrame title={t('guide.title')}>
      <div className="device">
        <DeviceGuide />
      </div>
      <div className="callout callout--blue">
        <p>
          <b>{t('guide.parentCta')}</b>
        </p>
        <p>{t('guide.parentCtaText')}</p>
      </div>
    </LegalFrame>
  );
}
