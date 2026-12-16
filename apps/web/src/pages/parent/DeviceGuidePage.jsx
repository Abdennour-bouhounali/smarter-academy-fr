import { useTranslation } from 'react-i18next';
import { useDocumentMeta } from '../../hooks/useDocumentMeta';
import DeviceGuide from '../../features/family/DeviceGuide';

/**
 * « Réserver l’appareil aux devoirs » dans l’espace parent, /parent/protection (PARENT_SPACE.md §6). Le même guide est
 * PUBLIC à /protection (pages/Protection.jsx), dans le cadre des pages visiteur.
 */
export default function DeviceGuidePage() {
  const { t } = useTranslation('family');
  useDocumentMeta(t('meta.guide'));

  return (
    <>
      <h1 className="mb-5 font-space text-xl font-bold text-slate-900 sm:mb-6 sm:text-2xl">{t('guide.title')}</h1>
      <DeviceGuide />
    </>
  );
}
