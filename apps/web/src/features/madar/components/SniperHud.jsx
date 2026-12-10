import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Flame, Shield, TrendingDown, TrendingUp } from 'lucide-react';
import { LIVES } from '../sniper/constants';
import { formatScore } from '../madarModel';
import { RunKeys } from './Hud';
import MathTokens from './MathTokens';
import Stage from './Stage';

/** La manche d'échauffement : on gagne d'abord, une faute ne coûte rien. */
export function WarmupChip() {
  const { t } = useTranslation('madar');
  return (
    <p className="mg-tag mg-tag--leaf !whitespace-normal !px-3 !py-1 !text-[12.5px] !leading-snug" data-warmup>
      <Flame size={14} strokeWidth={2.8} className="shrink-0" aria-hidden="true" /> {t('sniper.hud.warmup')}
    </p>
  );
}

/** A / B / C — le sous-niveau. */
export const SUB_LETTERS = ['A', 'B', 'C'];

/** Le palier qui change : une bannière, toujours sur un ton qui encourage. */
export function LevelBanner({ change, className = '', style }) {
  const { t } = useTranslation('madar');
  const reduce = useReducedMotion();
  const up = change.kind === 'up';
  return (
    <motion.p
      initial={reduce ? false : { opacity: 0, y: -14, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ type: 'spring', stiffness: 380, damping: 20 }}
      className={`mg-banner !flex items-center justify-center gap-2 !px-5 !py-2 text-[16px] ${className}`}
      style={{ borderColor: up ? '#2fbf71' : '#3b6cf6', boxShadow: `0 6px 0 ${up ? '#2fbf71' : '#3b6cf6'}`, pointerEvents: 'none', ...style }}
      role="status"
      data-level-change={change.kind}
    >
      {up ? <TrendingUp size={19} strokeWidth={3} className="shrink-0 text-[#14703f]" aria-hidden="true" /> : <TrendingDown size={19} strokeWidth={3} className="shrink-0 text-[#2a50c8]" aria-hidden="true" />}
      {t(up ? 'sniper.hud.levelUp' : 'sniper.hud.levelDown', { n: change.level, sub: SUB_LETTERS[change.sub - 1] })}
    </motion.p>
  );
}

/**
 * L'affichage de « Chasseur de valeurs » : la CIBLE en haut au centre, sur une grande carte (les maths se lisent
 * bleu nuit sur blanc) avec sa consigne selon le niveau (« Attrape ce qui vaut », « … dont la solution est »,
 * « … pour x = … ») ; à gauche le score, la série et le palier (1…50 · A/B/C) avec son nom ; à droite les trois
 * boucliers de l'observatoire. Quand le palier change, une bannière le dit — toujours sur un ton qui encourage.
 * Il lit `statsRef` à son rythme et ne re-rend que si une valeur change.
 */
export default function SniperHud({ statsRef, muted, onToggleMute, onPause }) {
  const { t } = useTranslation('madar');
  const reduce = useReducedMotion();
  const [s, setS] = useState({ score: 0, lives: LIVES, mult: 1, level: 1, sub: 1, levelId: null, target: null, targetKey: null, mode: 'value', at: null, warming: false });
  const [banner, setBanner] = useState(null);

  useEffect(() => {
    let raf = 0;
    let lastChange = null;
    const read = () => {
      raf = requestAnimationFrame(read);
      const v = statsRef.current;
      if (!v) return;
      setS((cur) => (cur.score === v.score && cur.lives === v.lives && cur.mult === v.mult && cur.targetKey === v.targetKey && cur.warming === v.warming
        ? cur : { score: v.score, lives: v.lives, mult: v.mult, level: v.level, sub: v.sub, levelId: v.levelId, target: v.target, targetKey: v.targetKey, mode: v.mode, at: v.at, warming: v.warming }));
      if (v.change && v.change !== lastChange) {
        lastChange = v.change;
        setBanner(v.change);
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

  const prompt = s.mode === 'solution' ? t('sniper.hud.targetSolution') : s.mode === 'at' ? t('sniper.hud.targetAt', { x: s.at < 0 ? `−${-s.at}` : s.at }) : t('sniper.hud.target');

  return (
    <Stage pass className="z-20" data-madar-hud="sniper">
      <RunKeys muted={muted} onToggleMute={onToggleMute} onPause={onPause} className="absolute left-5 top-3.5" />

      <div className="mg-plate absolute left-5 top-[74px] w-[186px]">
        <small>{t('hud.score')}</small>
        <b className="mg-num" dir="ltr" data-score={s.score}>{formatScore(s.score)}</b>
        <AnimatePresence>
          {s.mult > 1 && (
            <motion.span
              key={s.mult}
              initial={reduce ? false : { scale: 0.4, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ opacity: 0, scale: 0.6 }}
              transition={{ type: 'spring', stiffness: 500, damping: 16 }}
              className="mg-tag mg-tag--plum mt-1.5 !text-[15px]"
              dir="ltr"
              data-mult={s.mult}
            >
              {t('hud.series', { n: s.mult })}
            </motion.span>
          )}
        </AnimatePresence>
      </div>

      {s.levelId && (
        <div className="mg-plate absolute left-5 top-[176px] w-[186px]" data-sniper-level={`${s.level}-${s.sub}`}>
          <small>{t('sniper.hud.level', { n: s.level, sub: SUB_LETTERS[s.sub - 1] })}</small>
          <p className="mt-0.5 text-[13.5px] font-extrabold leading-snug text-[#16203d]">{t(`sniper.levels.${s.levelId}`)}</p>
        </div>
      )}

      <div className="mg-chip absolute right-5 top-3.5 !gap-1.5" role="meter" aria-valuemin={0} aria-valuemax={LIVES} aria-valuenow={s.lives} aria-label={t('sniper.hud.shields')} data-lives={s.lives}>
        {Array.from({ length: LIVES }, (_, i) => (
          <Shield key={i} size={22} strokeWidth={2.6} aria-hidden="true" className={i < s.lives ? 'fill-[#19a3a8] text-[#3b6cf6]' : 'fill-white text-[#c3cdf0]'} />
        ))}
      </div>
      {s.warming && <div className="absolute right-5 top-[74px] w-[186px] text-right"><WarmupChip /></div>}

      <div className="absolute left-1/2 top-3.5 flex w-[620px] -translate-x-1/2 flex-col items-center" style={{ pointerEvents: 'none' }} aria-live="polite">
        <AnimatePresence mode="popLayout">
          {s.target && (
            <motion.div
              key={s.targetKey}
              initial={reduce ? false : { scale: 0.7, opacity: 0, y: -8 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={reduce ? undefined : { opacity: 0, scale: 0.9 }}
              transition={{ type: 'spring', stiffness: 380, damping: 22 }}
              className="mg-card mg-card--sun flex min-h-[78px] items-center gap-4 !bg-white px-6 py-2"
              data-sniper-target
            >
              <span className="max-w-[230px] text-[15px] font-extrabold leading-tight text-[#5c6689]">{prompt}</span>
              <MathTokens tokens={s.target.tokens} className="mg-num text-[40px] font-black text-[#16203d]" />
            </motion.div>
          )}
        </AnimatePresence>
        <AnimatePresence>
          {banner && <LevelBanner key={`${banner.id}-${banner.kind}`} change={banner} className="mt-4" />}
        </AnimatePresence>
      </div>
    </Stage>
  );
}
