import { useTranslation } from 'react-i18next';
import { EDUSCOL } from './content/reference';

/** Whose papers these are, and whose corrections. */
export default function Source() {
  const { t } = useTranslation('free');
  return (
    <p className="small note">
      {t('reference.source')}{' '}
      <a href={EDUSCOL} target="_blank" rel="noopener">
        {t('reference.sourceLink')}
      </a>
    </p>
  );
}
