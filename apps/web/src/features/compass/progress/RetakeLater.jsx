/**
 * « Refaire ma boussole » while it is closed: the day it opens, said calmly in place of the button
 * (server: `compass.retakeOn`, `config/compass.php › retake_days`).
 */
import { useTranslation } from 'react-i18next';
import { dayMonth } from './progressModel';
import './progress.css';

export default function RetakeLater({ retakeOn }) {
  const { t } = useTranslation('compass');
  if (!retakeOn) return null;
  return (
    <span className="cj-chip is-soft cjp-later" data-cj-retake-on={retakeOn}>
      {t('progress.retakeOn', { date: dayMonth(retakeOn) })}
    </span>
  );
}
