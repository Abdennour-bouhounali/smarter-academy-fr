import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ZeroFace } from './Art';
import Stage from './Stage';

/**
 * 3 · 2 · 1 · C’est parti ! — et, la première fois seulement, Zéro qui dit le geste à faire (UNE phrase, le but, les
 * touches). Le coach se range au premier geste de l'élève et ne revient plus sur cet appareil.
 */
export function Countdown({ onDone }) {
  const { t } = useTranslation('madar');
  const reduce = useReducedMotion();
  const [n, setN] = useState(3);
  useEffect(() => {
    if (n < 0) {
      onDone();
      return undefined;
    }
    const id = setTimeout(() => setN((x) => x - 1), n === 0 ? 450 : 600);
    return () => clearTimeout(id);
  }, [n, onDone]);

  return (
    <div className="mg pointer-events-none absolute inset-0 z-20 grid place-items-center" aria-live="assertive">
      <AnimatePresence mode="popLayout">
        {n >= 0 && (
          <motion.p
            key={n}
            initial={reduce ? false : { scale: 2.2, opacity: 0, rotate: -8 }}
            animate={{ scale: 1, opacity: 1, rotate: 0 }}
            exit={reduce ? undefined : { scale: 0.6, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 18 }}
            className="mg-toon mg-toon--over text-center"
            style={{ fontSize: n === 0 ? 'min(13vw, 96px)' : 'min(22vw, 170px)' }}
          >
            {n === 0 ? t('countdown.go') : n}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}

const coachKey = (game) => (game === 'orbit' ? 'madar.coached' : `madar.coached.${game}`);

export function hasBeenCoached(game = 'orbit') {
  try {
    return window.localStorage.getItem(coachKey(game)) === '1';
  } catch {
    return false;
  }
}

export function markCoached(game = 'orbit') {
  try {
    window.localStorage.setItem(coachKey(game), '1');
  } catch {
    // Stockage indisponible : le coach reviendra, sans gravité.
  }
}

/** Où Zéro parle, par jeu : hors du chemin de l'action (boîte de 1270 × 768). */
const PLACE = {
  orbit: { right: 20, top: 250 },
  defense: { right: 20, bottom: 120 },
  explorer: { left: '50%', top: 150, transform: 'translateX(-50%)' },
  sniper: { right: 20, bottom: 96 },
  // Les rails filent au milieu, les records en haut à droite, les flèches en bas à droite : Zéro parle entre les deux.
  odd: { right: 20, top: 236 },
  // Dans la course, la fusée est à gauche et les portes arrivent de la droite : Zéro parle entre les deux.
  mental: { left: 440, top: 330 },
};

export function Coach({ game = 'orbit' }) {
  const { t } = useTranslation('madar');
  const k = game === 'orbit' ? 'coach' : `${game}.coach`;
  return (
    <Stage pass className="z-20">
      <div className="mg-rise absolute flex items-start gap-2" style={{ width: 300, ...PLACE[game], pointerEvents: 'none' }} data-madar-coach role="status">
        <ZeroFace size={58} className="mg-bob mt-1" />
        <div className="mg-bubble min-w-0 flex-1">
          <p className="text-[15.5px] font-black leading-snug">{t(`${k}.tap`)}</p>
          <p className="mt-0.5 text-[14px] font-bold leading-snug text-[#4b6976]">{t(`${k}.goal`)}</p>
          <p className="mt-1.5 text-[14px] font-bold leading-snug text-[#157a4b]">{t(`${k}.keys`)}</p>
        </div>
      </div>
    </Stage>
  );
}
