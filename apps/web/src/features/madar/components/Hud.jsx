import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Pause, Shield, Volume2, VolumeX } from 'lucide-react';
import { sectorAt } from '../engine/constants';
import { formatScore } from '../madarModel';
import FullKey from './FullKey';
import HeartsRow from './HeartsRow';
import Stage from './Stage';

/** Les deux pastilles de toute partie : pause, son. */
export function RunKeys({ muted, onToggleMute, onPause, className = '' }) {
  const { t } = useTranslation('madar');
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <button type="button" onClick={onPause} className="mg-chip mg-chip--round" aria-label={t('hud.pause')} title={t('hud.pause')} data-action="pause">
        <Pause size={20} strokeWidth={3} aria-hidden="true" />
      </button>
      <button type="button" onClick={onToggleMute} className="mg-chip mg-chip--round" aria-label={muted ? t('sound.unmute') : t('sound.mute')} title={muted ? t('sound.unmute') : t('sound.mute')} aria-pressed={muted}>
        {muted ? <VolumeX size={20} strokeWidth={2.6} aria-hidden="true" /> : <Volume2 size={20} strokeWidth={2.6} aria-hidden="true" />}
      </button>
      <FullKey />
    </div>
  );
}

/**
 * L'affichage de « Saut d’orbite », sur les côtés (l'orbite garde tout le centre) : à gauche le score et le
 * multiplicateur d'une série d'étoiles ; à droite les vies et LA TOURNÉE — la planète que Zéro livre, ses cinq tours,
 * le bouclier ; au centre, la bannière quand une planète est livrée.
 *
 * Il lit `statsRef` à son propre rythme (requestAnimationFrame) et ne se re-rend que si une valeur affichée change : la
 * page, elle, reste immobile.
 */
export default function Hud({ statsRef, hearts, maxHearts, muted, onToggleMute, onPause }) {
  const { t } = useTranslation('madar');
  const reduce = useReducedMotion();
  const [stats, setStats] = useState({ score: 0, multiplier: 1, sector: 0, lap: 0, shield: false });
  const [banner, setBanner] = useState(null);
  const sectorRef = useRef(0);

  useEffect(() => {
    let raf = 0;
    const read = () => {
      raf = requestAnimationFrame(read);
      const s = statsRef.current;
      if (!s) return;
      setStats((cur) => (cur.score === s.score && cur.multiplier === s.multiplier && cur.sector === s.sector && cur.shield === s.shield && cur.lap === (s.lap ?? 0)
        ? cur
        : { score: s.score, multiplier: s.multiplier, sector: s.sector, lap: s.lap ?? 0, shield: s.shield }));
      if (s.sector > sectorRef.current) {
        setBanner({ done: sectorAt(s.sector - 1).id, next: sectorAt(s.sector).id, key: s.sector });
        sectorRef.current = s.sector;
      }
    };
    raf = requestAnimationFrame(read);
    return () => cancelAnimationFrame(raf);
  }, [statsRef]);

  useEffect(() => {
    if (!banner) return undefined;
    const id = setTimeout(() => setBanner(null), 2600);
    return () => clearTimeout(id);
  }, [banner]);

  return (
    <Stage pass className="z-20" data-madar-hud>
      <RunKeys muted={muted} onToggleMute={onToggleMute} onPause={onPause} className="absolute left-5 top-3.5" />

      <div className="mg-plate absolute left-5 top-[74px] min-w-[150px]">
        <small>{t('hud.score')}</small>
        <b data-score={stats.score}>{formatScore(stats.score)}</b>
        <AnimatePresence>
          {stats.multiplier > 1 && (
            <motion.span
              key={stats.multiplier}
              initial={reduce ? false : { scale: 0.4, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ opacity: 0, scale: 0.6 }}
              transition={{ type: 'spring', stiffness: 500, damping: 16 }}
              className="mg-tag mg-tag--plum mt-1.5 !text-[15px]"
            >
              {t('hud.series', { n: stats.multiplier })}
            </motion.span>
          )}
        </AnimatePresence>
      </div>

      <div className="mg-chip absolute right-5 top-3.5"><HeartsRow hearts={hearts} max={maxHearts} size={20} /></div>

      <div className="mg-plate absolute right-5 top-[74px] w-[190px]">
        <small>{t('hud.tour')}</small>
        <p className="text-[19px] font-black leading-tight">{t(`sectors.${sectorAt(stats.sector).id}`)}</p>
        <div className="mt-1.5 flex items-center gap-1.5" role="img" aria-label={t('hud.lap', { n: stats.lap + 1 })}>
          {[0, 1, 2, 3, 4].map((i) => (
            <span key={i} className="h-3 flex-1 rounded-full border-2 border-solid border-[#3b6cf6]" style={{ background: i < stats.lap ? '#ffd25e' : i === stats.lap ? '#fff3c4' : '#fff' }} />
          ))}
        </div>
        {stats.shield && (
          <span className="mg-tag mg-tag--leaf mt-2"><Shield size={13} strokeWidth={3} aria-hidden="true" /> {t('hud.shield')}</span>
        )}
      </div>

      <AnimatePresence>
        {banner && (
          <motion.div
            key={banner.key}
            initial={reduce ? false : { opacity: 0, y: -24, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ type: 'spring', stiffness: 380, damping: 20 }}
            className="mg-banner absolute left-1/2 top-4"
            style={{ marginLeft: -170, width: 340, pointerEvents: 'none' }}
            role="status"
          >
            <p className="text-[21px] leading-tight">{t('hud.delivered', { name: t(`sectors.${banner.done}`) })}</p>
            <p className="mt-0.5 text-[14px] font-bold text-[#5c6689]">{banner.done === banner.next ? t('hud.sameAgain') : t('hud.heading', { name: t(`sectors.${banner.next}`) })}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </Stage>
  );
}
