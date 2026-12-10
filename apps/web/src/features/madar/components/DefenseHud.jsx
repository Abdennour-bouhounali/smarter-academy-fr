import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Recycle } from 'lucide-react';
import { PLANET_HEALTH } from '../defense/constants';
import { waveInfo } from '../defense/render';
import { formatScore } from '../madarModel';
import HeartsRow from './HeartsRow';
import { RunKeys } from './Hud';
import Stage from './Stage';

/**
 * L'affichage de « Défense de la planète », sur les côtés (le plateau garde tout le centre) : à gauche le score et les
 * points de recyclage (ce qui paie les machines) ; à droite les vies, la planète (propre sur 20) et la vague avec le
 * temps avant la suivante ; au centre, une bannière à chaque vague (« Une épave ! » quand il en vient une).
 * Il lit `statsRef` à son propre rythme et ne se re-rend que si une valeur change.
 */
export default function DefenseHud({ statsRef, hearts, maxHearts, muted, onToggleMute, onPause }) {
  const { t } = useTranslation('madar');
  const reduce = useReducedMotion();
  const [s, setS] = useState({ score: 0, wave: 0, health: PLANET_HEALTH, crystals: 0, nextIn: 0 });
  const [banner, setBanner] = useState(null);
  const waveRef = useRef(0);

  useEffect(() => {
    let raf = 0;
    const read = () => {
      raf = requestAnimationFrame(read);
      const v = statsRef.current;
      if (!v) return;
      const nextIn = Math.ceil(v.nextIn);
      setS((cur) => (cur.score === v.score && cur.wave === v.wave && cur.health === v.health && cur.crystals === v.crystals && cur.nextIn === nextIn
        ? cur : { score: v.score, wave: v.wave, health: v.health, crystals: v.crystals, nextIn }));
      if (v.wave > waveRef.current) {
        waveRef.current = v.wave;
        setBanner({ wave: v.wave, ...waveInfo(v.wave) });
      }
    };
    raf = requestAnimationFrame(read);
    return () => cancelAnimationFrame(raf);
  }, [statsRef]);

  useEffect(() => {
    if (!banner) return undefined;
    const id = setTimeout(() => setBanner(null), 2400);
    return () => clearTimeout(id);
  }, [banner]);

  const ratio = Math.max(0, s.health / PLANET_HEALTH);
  const tone = ratio > 0.5 ? '#2fbf71' : ratio > 0.25 ? '#f2b84b' : '#e86fa3';

  return (
    <Stage pass className="z-20" data-madar-hud="defense">
      <RunKeys muted={muted} onToggleMute={onToggleMute} onPause={onPause} className="absolute left-5 top-3.5" />

      <div className="mg-plate absolute left-5 top-[74px] w-[176px]">
        <small>{t('hud.score')}</small>
        <b data-score={s.score}>{formatScore(s.score)}</b>
      </div>
      <div className="mg-plate absolute left-5 top-[150px] w-[176px]" data-crystals={s.crystals}>
        <small>{t('defense.hud.crystals')}</small>
        <b className="!flex items-center gap-1.5 !text-[26px] text-[#14703f]"><Recycle size={22} strokeWidth={2.8} aria-hidden="true" />{s.crystals}</b>
      </div>

      <div className="mg-chip absolute right-5 top-3.5"><HeartsRow hearts={hearts} max={maxHearts} size={20} /></div>

      <div className="mg-plate absolute right-5 top-[74px] w-[210px]">
        <small>{t('defense.hud.health')}</small>
        <div className="mt-1 flex items-center gap-2" role="meter" aria-valuemin={0} aria-valuemax={PLANET_HEALTH} aria-valuenow={s.health} aria-label={t('defense.hud.health')}>
          <span className="block h-4 flex-1 overflow-hidden rounded-full border-2 border-solid border-[#3b6cf6] bg-white">
            <span className="block h-full rounded-full transition-all duration-300" style={{ width: `${ratio * 100}%`, background: tone }} />
          </span>
          <span className="mg-num text-[14px] font-black">{s.health}{' / '}{PLANET_HEALTH}</span>
        </div>
        <p className="mt-2 text-[19px] font-black leading-tight" data-wave={s.wave}>{s.wave > 0 ? t('defense.hud.wave', { n: s.wave }) : t('defense.hud.ready')}</p>
        <p className="text-[12.5px] font-bold text-[#5c6689]">{t('defense.hud.next', { s: s.nextIn })}</p>
      </div>

      <AnimatePresence>
        {banner && (
          <motion.div
            key={banner.wave}
            initial={reduce ? false : { opacity: 0, y: -24, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ type: 'spring', stiffness: 380, damping: 20 }}
            className="mg-banner absolute left-1/2 top-4"
            style={{ marginLeft: -150, width: 300, pointerEvents: 'none' }}
            role="status"
          >
            <p className="text-[22px] leading-tight">{t('defense.hud.wave', { n: banner.wave })}</p>
            <p className="mt-0.5 text-[14px] font-bold text-[#5c6689]">
              {t('defense.hud.enemies', { n: banner.enemies })}
              {banner.boss && <span className="ms-1 font-black text-[#b02e6c]">· {t('defense.hud.boss')}</span>}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </Stage>
  );
}
