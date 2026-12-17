import { useTranslation } from 'react-i18next';
import { Flag, Play } from 'lucide-react';
import { Zero } from './Art';
import Sheet, { Quay, primaryBtn, secondaryBtn } from './Sheet';

export default function PauseSheet({ onResume, onQuit }) {
  const { t } = useTranslation('madar');
  return (
    <Sheet labelledBy="madar-pause-title" onEscape={onResume} data-madar-pause>
      <Quay zero={<Zero pose="think" size={116} />}>
        <h2 id="madar-pause-title">{t('pause.title')}</h2>
        <p>{t('pause.body')}</p>
      </Quay>
      <div className="mg-sheet__in space-y-3">
        <button type="button" className={primaryBtn} onClick={onResume} data-action="resume" data-autofocus>
          <Play size={20} aria-hidden="true" /> {t('pause.resume')}
        </button>
        <button type="button" className={secondaryBtn} onClick={onQuit} data-action="quit">
          <Flag size={16} aria-hidden="true" /> {t('pause.quit')}
        </button>
      </div>
    </Sheet>
  );
}
