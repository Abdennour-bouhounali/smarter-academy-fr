import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Clock, Gem, Shield } from 'lucide-react';
import { formatScore } from '../madarModel';
import { ZeroFace } from './Art';
import HeartsRow from './HeartsRow';
import { RunKeys } from './Hud';
import ShipIcon from './ShipIcon';
import Stage from './Stage';

/**
 * L'affichage de « L’explorateur » : à gauche la sortie et le score ; en haut au centre LE CHEMIN — la tête de Zéro qui
 * avance vers la fusée du retour ; à droite les vies, les cristaux ramassés (x / total : la 2e étoile), le chrono (rose
 * dans les 15 dernières secondes) et le bouclier.
 */
export default function ExplorerHud({ statsRef, hearts, maxHearts, muted, onToggleMute, onPause }) {
  const { t } = useTranslation('madar');
  const [s, setS] = useState(null);

  useEffect(() => {
    let raf = 0;
    const read = () => {
      raf = requestAnimationFrame(read);
      const v = statsRef.current;
      if (!v) return;
      const time = Math.ceil(v.timeLeft);
      const progress = Math.round(v.progress * 100);
      setS((cur) => (cur && cur.score === v.score && cur.crystals === v.crystals && cur.time === time && cur.progress === progress && cur.shield === v.shield
        ? cur : { score: v.score, crystals: v.crystals, total: v.totalCrystals, time, progress, shield: v.shield, level: v.level, world: v.world }));
    };
    raf = requestAnimationFrame(read);
    return () => cancelAnimationFrame(raf);
  }, [statsRef]);

  if (!s) return null;
  const hurry = s.time <= 15;

  return (
    <Stage pass className="z-20" data-madar-hud="explorer">
      <RunKeys muted={muted} onToggleMute={onToggleMute} onPause={onPause} className="absolute left-5 top-3.5" />
      <div className="mg-plate absolute left-[176px] top-2.5 flex items-center gap-3 !py-1.5">
        <div>
          <small>{t('explorer.levelName', { n: s.level })} · {t(`explorer.worlds.${s.world}`)}</small>
          <b className="!text-[24px]" data-score={s.score}>{formatScore(s.score)}</b>
        </div>
      </div>

      {/* Le chemin : la sortie avance vers la droite, Zéro aussi. */}
      <div className="absolute left-1/2 top-3.5 flex h-[44px] w-[420px] -translate-x-1/2 items-center gap-2" style={{ pointerEvents: 'none' }} role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={s.progress} aria-label={t('explorer.progress')}>
        <div className="relative h-4 flex-1 rounded-full border-[3px] border-solid border-[#3b6cf6] bg-white">
          <span className="absolute inset-y-0 left-0 rounded-full bg-[#ffd25e] transition-all duration-200" style={{ width: `${s.progress}%` }} />
          <span className="absolute top-1/2 transition-all duration-200" style={{ left: `${s.progress}%`, transform: 'translate(-50%, -58%)' }}><ZeroFace size={38} /></span>
        </div>
        <ShipIcon id="sahm" size={46} className="-rotate-45" />
      </div>

      <div className="absolute right-5 top-3.5 flex items-center gap-2" style={{ pointerEvents: 'none' }}>
        {s.shield && <span className="mg-tag mg-tag--leaf"><Shield size={13} strokeWidth={3} aria-hidden="true" /> {t('hud.shield')}</span>}
        <span className="mg-chip mg-num gap-1.5 !text-[17px]" data-crystals={s.crystals}><Gem size={18} strokeWidth={2.6} className="text-[#19a3a8]" aria-hidden="true" /> {s.crystals}{' / '}{s.total}</span>
        <span className={`mg-chip mg-num gap-1.5 !text-[17px] ${hurry ? 'mg-pulse !border-[#e86fa3] !bg-[#fde4ee] !text-[#b02e6c]' : ''}`} data-time={s.time}><Clock size={18} strokeWidth={2.6} aria-hidden="true" /> {s.time}</span>
        <span className="mg-chip"><HeartsRow hearts={hearts} max={maxHearts} size={20} /></span>
      </div>
    </Stage>
  );
}
