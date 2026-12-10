import { useTranslation } from 'react-i18next';
import { Flag, Play } from 'lucide-react';
import { Zero } from './Art';
import Sheet, { primaryBtn, secondaryBtn } from './Sheet';

export default function PauseSheet({ onResume, onQuit }) {
  const { t } = useTranslation('madar');
  return (
    <Sheet labelledBy="madar-pause-title" onEscape={onResume} data-madar-pause>
      <div className="flex items-center gap-3">
        <Zero pose="think" size={88} />
        <div>
          <h2 id="madar-pause-title" className="text-[28px] font-black leading-tight">{t('pause.title')}</h2>
          <p className="mt-1 text-[14.5px] font-bold text-[#5c6689]">{t('pause.body')}</p>
        </div>
      </div>
      <div className="mt-5 space-y-3">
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
