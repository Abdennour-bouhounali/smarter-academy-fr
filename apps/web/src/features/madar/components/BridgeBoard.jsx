import { forwardRef, useEffect, useImperativeHandle, useMemo, useReducer, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AnimatePresence, motion } from 'framer-motion';
import { Flag, Scissors, Shield, Timer } from 'lucide-react';
import { createOdd, isWarmingUp, multiplierFor, resultOf, step, timeLeft, toggle } from '../odd/sim';
import { LIVES, timeLimit } from '../odd/constants';
import { sizeOf } from '../odd/puzzle';
import { decimalOf, valueTokens } from '../sniper/cards';
import { zeroWalker } from '../art/zero.js';
import { buzz } from '../engine/audio';
import { formatScore } from '../madarModel';
import Art from './Art';
import { RunKeys } from './Hud';
import MathTokens from './MathTokens';
import { LevelBanner, SUB_LETTERS, WarmupChip } from './SniperHud';
import Stage from './Stage';

/** La scène, dans une bande de 1270 de large centrée : le sol des deux rives, le milieu du vide, le quai des planches. */
const VIEW = 1270;
const MID = VIEW / 2;
const GROUND = 452;
const QUAY = 536;
const SLOT = 104;
const SLOT_GAP = 16;
const PLANK_H = 24;
const ZERO = { w: 93, h: 124 };

/**
 * L'ÉCHELLE d'une énigme : une seule pour le vide ET pour toutes les planches — c'est ce qui rend le jeu lisible à
 * l'œil (une planche deux fois plus longue porte un nombre deux fois plus grand). Le vide fait au plus 520 de large,
 * et le quai tient sur une ligne.
 */
function layoutOf(p) {
  const sizes = p.planks.map((pl) => Math.abs(sizeOf(pl.value)));
  const span = sizeOf(p.target);
  let s = Math.min(520 / span, 400 / Math.max(...sizes));
  const row = () => sizes.reduce((w, v) => w + Math.max(v * s, SLOT), 0) + SLOT_GAP * (sizes.length - 1);
  while (row() > 1200) s *= 0.95;
  return { s, gap: span * s, xL: MID - (span * s) / 2, xR: MID + (span * s) / 2, widths: sizes.map((v) => Math.max(5, v * s)) };
}

/** Une valeur écrite comme les planches de l'énigme : en décimal si aucune planche n'est une fraction. */
function shown(v, p) {
  const fractions = p.planks.some((pl) => pl.tokens.some((t) => typeof t !== 'string' && t.frac));
  const d = decimalOf(v);
  return !fractions && d ? [d] : valueTokens(v);
}

/** « a + b − c » : les planches posées, dans l'ordre où il les a posées (une coupe se lit « − »). */
function sumTokens(planks) {
  return planks.flatMap((pl, j) => {
    if (!pl.cut) return j === 0 ? pl.tokens : [' + ', ...pl.tokens];
    const [first, ...rest] = pl.tokens;
    const bare = first === '−' ? rest : [first.slice(1), ...rest];
    return [j === 0 ? '−' : ' − ', ...bare];
  });
}

/** Le bois d'une planche (ou le trait de scie d'une coupe), à l'échelle. */
function Wood({ width, cut = false }) {
  const look = cut
    ? { background: 'repeating-linear-gradient(135deg, #fde4ee 0 7px, #ff8fb1 7px 11px)', borderColor: '#e86fa3' }
    : { background: '#ffd25e', borderColor: '#3b6cf6' };
  return <span className="block rounded-[6px] border-[3px] border-solid" style={{ width, height: PLANK_H, ...look }} />;
}

/**
 * « Le pont des nombres » (le jeu `odd` du serveur). Zéro est au bord d'un VIDE dont la longueur est écrite ; sur le
 * quai, des PLANCHES portent chacune un nombre et sont dessinées À L'ÉCHELLE du vide. L'élève pose celles (deux, plus
 * tard trois) qui le comblent pile : chaque planche posée se couche sur le vide, il VOIT ce qui reste à combler ; une
 * planche rose est une COUPE (un nombre négatif), elle retire sa longueur. À la dernière planche le pont est jugé :
 *   – pile : Zéro traverse, l'île suivante arrive ;
 *   – trop court / trop long : le pont le montre (un trou, un bout qui dépasse), les planches tombent à l'eau, et
 *     l'écran dit ce que SES planches font — jamais lesquelles il fallait (règle du propriétaire) ;
 *   – trop tard : la marée est montée.
 *
 *   mode="attract"  derrière l'accueil : les deux rives, sans partie
 *   mode="play"     la partie de l'élève (graine du serveur, position de départ)
 *
 * Clavier : 1 … 6 posent (ou reprennent) la planche de ce rang ; Retour arrière reprend la dernière. Le plateau est
 * en DOM (du vrai texte, de vrais boutons) ; la simulation est pure (odd/sim.js), ce composant l'avance et la montre.
 */
const BridgeBoard = forwardRef(function BridgeBoard({
  mode = 'play', seed, start = 0, paused = false, reduced = false, audio, muted, onToggleMute, onPause, onOver, onTap,
}, ref) {
  const { t } = useTranslation('madar');
  const gameRef = useRef(null);
  const barRef = useRef(null);
  const [, render] = useReducer((x) => x + 1, 0);
  const [banner, setBanner] = useState(null);
  const live = useRef({});
  live.current = { paused, onOver, onTap };
  const play = mode === 'play';

  if (!gameRef.current) gameRef.current = createOdd(seed ?? 1, { start, autopilot: !play });
  useEffect(() => {
    gameRef.current = createOdd(seed ?? 1, { start, autopilot: !play });
    render();
  }, [seed, start, play]);

  useImperativeHandle(ref, () => ({ result: () => resultOf(gameRef.current), game: () => gameRef.current }));

  const sound = (e) => {
    if (!play || !e) return;
    if (e.type === 'lay') { audio?.tap(); buzz(6); }
    if (e.type === 'lift') audio?.page();
    if (e.type === 'hit') { audio?.star(Math.min(5, e.streak)); audio?.good(); buzz(8); }
    if (e.type === 'wrong') { audio?.wrong(); buzz([30, 30, 30]); }
    if (e.type === 'timeout') { audio?.whoosh(0.7); audio?.shieldBreak(); buzz([30, 30, 30]); }
    if (e.type === 'puzzle') audio?.page();
    if (e.type === 'roundEnd') {
      if (e.perfect) audio?.great();
      if (e.change === 'up') audio?.multiplier(2);
      if (e.change !== 'same') setBanner(gameRef.current.lastChange);
    }
    if (e.type === 'over') { audio?.crash(); buzz([80, 50, 120]); }
  };

  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    let reported = false;
    let lastTick = 0;
    const frame = (now) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;
      const game = gameRef.current;
      if (!game || live.current.paused) return;
      const events = step(game, dt).filter(Boolean);
      events.forEach(sound);
      if (events.length) render();
      if (!play) return;
      const left = timeLeft(game);
      if (barRef.current) {
        barRef.current.style.transform = `scaleX(${game.reveal ? 0 : left / timeLimit(game.i)})`;
        barRef.current.style.background = left <= 4 ? '#e86fa3' : '#ffd25e';
      }
      // Les trois dernières secondes s'entendent.
      const sec = Math.ceil(left);
      if (!game.reveal && sec <= 3 && sec >= 1 && sec !== lastTick) { lastTick = sec; audio?.tick(); }
      if (game.reveal || sec > 3) lastTick = 0;
      if (game.status === 'over' && !reported) {
        reported = true;
        live.current.onOver?.(resultOf(game));
      }
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [play, audio]);

  useEffect(() => {
    if (!banner) return undefined;
    const id = setTimeout(() => setBanner(null), 2400);
    return () => clearTimeout(id);
  }, [banner]);

  const choose = (index) => {
    if (!play || live.current.paused) return;
    audio?.unlock();
    const e = toggle(gameRef.current, index);
    if (e) {
      sound(e);
      if (e.type !== 'lay' && e.type !== 'lift') live.current.onTap?.(e);
      render();
    }
  };

  useEffect(() => {
    if (!play) return undefined;
    const onKey = (e) => {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      const n = Number(e.key);
      if (e.key !== ' ' && Number.isInteger(n) && n >= 1 && n <= 6) choose(n - 1);
      else if (e.key === 'Backspace') { const c = gameRef.current.chosen; if (c.length) choose(c[c.length - 1]); } else return;
      e.preventDefault();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [play]);

  const game = gameRef.current;
  const p = game.puzzle;
  const reveal = game.reveal;
  const lay = useMemo(() => layoutOf(p), [p]);
  const mult = multiplierFor(game.streak);
  const found = Boolean(reveal?.correct);
  const missed = reveal && !reveal.correct;
  const late = missed && reveal.chosen === null;

  // Le pont : les planches posées, bout à bout depuis la rive gauche ; les coupes retirent de la longueur au bout.
  const laid = (reveal?.chosen ?? game.chosen).map((j) => ({ ...p.planks[j], index: j, width: lay.widths[j] }));
  const boards = laid.filter((pl) => !pl.cut);
  const sawn = laid.filter((pl) => pl.cut).reduce((w, pl) => w + pl.width, 0);
  const built = boards.reduce((w, pl) => w + pl.width, 0);
  const reach = Math.max(0, built - sawn);

  const zero = (mood, a) => zeroWalker({ a, mood, arms: mood === 'wow' ? 'up' : 'swing' });
  const zeroAt = lay.xL - ZERO.w - 6;

  /** Les deux rives et l'eau : la rive gauche finit où le vide commence, la droite commence où il finit. */
  const shores = (
    <>
      <div className="absolute border-0 border-t-4 border-solid border-[#3b6cf6] bg-[#cdeeee]" style={{ left: -3000, right: -3000, top: late ? GROUND + 2 : GROUND + 34, bottom: 0, transition: 'top .6s' }} aria-hidden="true">
        <div className="mt-3 border-0 border-t-[3px] border-dashed border-white/80" />
      </div>
      <div className="absolute rounded-tr-[18px] border-4 border-l-0 border-solid border-[#3b6cf6] bg-[#9ad5b0]" style={{ left: -3000, width: 3000 + lay.xL, top: GROUND, height: 96 }} aria-hidden="true" />
      <div className="absolute rounded-tl-[18px] border-4 border-r-0 border-solid border-[#3b6cf6] bg-[#9ad5b0]" style={{ left: lay.xR, width: 3000, top: GROUND, height: 96 }} aria-hidden="true">
        <Flag size={46} strokeWidth={2.6} className="absolute left-[150px] top-[-50px] fill-[#ffd25e] text-[#2a50c8]" />
      </div>
    </>
  );

  if (!play) {
    return (
      <div className="mg absolute inset-0 overflow-hidden" data-madar-canvas="odd-attract" aria-hidden="true">
        <Stage>
          <div className="absolute inset-y-0 left-1/2" style={{ width: VIEW, marginLeft: -MID }}>
            {shores}
            <div className="absolute flex" style={{ left: lay.xL, top: GROUND - PLANK_H + 8 }}>
              {boards.map((pl) => <Wood key={pl.id} width={pl.width} />)}
            </div>
            <Art html={zero('happy', 0.5)} className="mg-bob absolute" style={{ left: zeroAt, top: GROUND - ZERO.h * 0.95, width: ZERO.w, height: ZERO.h }} />
          </div>
        </Stage>
      </div>
    );
  }

  return (
    <div className="mg absolute inset-0 overflow-hidden" data-madar-canvas={`odd-${mode}`}>
      <Stage className="z-10" data-madar-hud="odd">
        {/* L'île : chaque énigme arrive de la droite — Zéro avance toujours. */}
        <motion.div
          key={`isle-${p.i}`}
          className="absolute inset-y-0 left-1/2"
          style={{ width: VIEW, marginLeft: -MID }}
          initial={reduced || p.i === 0 ? false : { x: 260, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 170, damping: 24 }}
        >
          {shores}

          {/* La mesure du vide, au-dessus : d'un bord à l'autre. */}
          <div className="absolute flex flex-col items-center" style={{ left: lay.xL, width: lay.gap, top: GROUND - 96 }} aria-hidden="true">
            <MathTokens tokens={shown(p.target, p)} className="mg-tag mg-tag--sun mg-num !text-[18px]" />
            <span className="mt-1 block h-[10px] w-full border-x-[3px] border-b-0 border-t-[3px] border-solid border-[#3b6cf6]" />
          </div>

          {/* Le pont : SES planches, à l'échelle ; ce qu'une coupe retire est rayé au bout. */}
          <motion.div
            className="absolute flex"
            style={{ left: lay.xL, top: GROUND - PLANK_H + 8 }}
            animate={missed && !late && !reduced ? { y: [0, 0, 150], rotate: [0, 0, 7], opacity: [1, 1, 0] } : { y: 0, rotate: 0, opacity: 1 }}
            transition={missed ? { duration: 1.05, times: [0, 0.5, 1], ease: 'easeIn' } : { duration: 0 }}
            data-odd-bridge={laid.length}
          >
            {boards.map((pl) => (
              <motion.button
                key={pl.id}
                type="button"
                onClick={() => choose(pl.index)}
                disabled={Boolean(reveal)}
                className="relative m-0 block cursor-pointer border-0 bg-transparent p-0 disabled:cursor-default"
                initial={reduced ? false : { y: -46, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ type: 'spring', stiffness: 420, damping: 22 }}
                aria-label={t('odd.hud.lift', { plank: pl.text })}
                title={t('odd.hud.lift', { plank: pl.text })}
                data-odd-laid={pl.index}
              >
                <Wood width={pl.width} />
                <span className="pointer-events-none absolute bottom-full left-1/2 mb-0.5 -translate-x-1/2"><MathTokens tokens={pl.tokens} className="mg-num whitespace-nowrap text-[16px] font-black text-[#16203d]" /></span>
              </motion.button>
            ))}
            {sawn > 0 && (
              <span className="pointer-events-none absolute top-0 flex items-center justify-center" style={{ left: reach, width: Math.max(5, built - reach) }} data-odd-sawn>
                <Wood width={Math.max(5, built - reach)} cut />
                <Scissors size={18} strokeWidth={3} className="absolute -top-6 text-[#b02e6c]" aria-hidden="true" />
              </span>
            )}
          </motion.div>
          {missed && !late && (
            <span className="mg-tag mg-tag--coral mg-pop absolute !text-[15px]" style={{ left: reveal.side === 'short' ? lay.xL + reach + 8 : lay.xR + 8, top: GROUND - 44 }} data-odd-side={reveal.side}>{t(`odd.reveal.${reveal.side}Tag`)}</span>
          )}

          {/* Zéro : au bord du vide ; le pont juste, il le traverse. */}
          <motion.div
            className="absolute"
            style={{ top: GROUND - ZERO.h * 0.95 - (found ? PLANK_H - 8 : 0), width: ZERO.w, height: ZERO.h }}
            initial={false}
            animate={{ left: found ? lay.xR + 26 : zeroAt }}
            transition={found ? { duration: reduced ? 0 : 0.95, ease: 'easeInOut' } : { duration: 0 }}
            aria-hidden="true"
          >
            <span className={`relative block h-full w-full ${found && !reduced ? 'mg-walk' : ''}`}>
              <Art html={zero(found ? 'wow' : missed ? 'hurt' : 'focus', found ? 0.9 : 0.25)} className={`absolute inset-0 ${reveal || reduced ? '' : 'mg-bob'}`} />
              {found && <Art html={zero('wow', -0.9)} className="absolute inset-0" />}
            </span>
          </motion.div>
        </motion.div>

        {/* Le quai : les planches à poser, à la même échelle que le vide. */}
        <div className="absolute inset-x-0 bottom-0 border-0 border-t-4 border-solid border-[#3b6cf6] bg-[#eef2ff]" style={{ top: QUAY }} aria-hidden="true" />
        <ul className="absolute inset-x-0 m-0 flex list-none items-end justify-center p-0" style={{ top: QUAY + 26, gap: SLOT_GAP }} data-odd-planks={p.planks.length} key={`quay-${p.i}`}>
          {p.planks.map((pl, idx) => {
            const used = (reveal?.chosen ?? game.chosen).includes(idx);
            return (
              <motion.li key={pl.id} initial={reduced ? false : { opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: reduced ? 0 : idx * 0.05, type: 'spring', stiffness: 260, damping: 22 }}>
                <button
                  type="button"
                  onClick={() => choose(idx)}
                  disabled={Boolean(reveal)}
                  aria-pressed={used}
                  aria-label={`${idx + 1} : ${pl.text}`}
                  className={`m-0 flex cursor-pointer flex-col items-center gap-2 rounded-[20px] border-0 bg-transparent px-0 pb-1 pt-0 transition-transform duration-100 enabled:hover:-translate-y-1.5 enabled:active:translate-y-0.5 disabled:cursor-default ${used ? 'opacity-35' : ''}`}
                  style={{ width: Math.max(SLOT, lay.widths[idx]) }}
                  data-odd-plank={idx}
                  data-odd-cut={pl.cut || undefined}
                >
                  <span className={`mg-card mg-card--sm flex h-[82px] w-full max-w-[200px] flex-col items-center justify-center !rounded-[18px] px-2 ${pl.cut ? 'mg-card--coral' : ''}`}>
                    <MathTokens tokens={pl.tokens} className={`mg-num font-black text-[#16203d] ${pl.text.length > 7 ? 'text-[20px]' : 'text-[30px]'}`} />
                    {pl.cut && <span className="flex items-center gap-1 text-[11.5px] font-black text-[#b02e6c]"><Scissors size={12} strokeWidth={3} aria-hidden="true" /> {t('odd.hud.cut')}</span>}
                  </span>
                  <Wood width={lay.widths[idx]} cut={pl.cut} />
                  <span className="mg-key" dir="ltr" aria-hidden="true">{idx + 1}</span>
                </button>
              </motion.li>
            );
          })}
        </ul>

        <RunKeys muted={muted} onToggleMute={onToggleMute} onPause={onPause} className="absolute left-5 top-3.5" />
        <div className="mg-plate absolute left-5 top-[74px] w-[186px]">
          <small>{t('hud.score')}</small>
          <b className="mg-num" dir="ltr" data-score={game.score}>{formatScore(game.score)}</b>
          {mult > 1 && <span className="mg-tag mg-tag--plum mg-pop mt-1.5 !text-[15px]" dir="ltr" key={mult}>{t('hud.series', { n: mult })}</span>}
        </div>
        <div className="mg-plate absolute left-5 top-[176px] w-[250px] !py-2" data-odd-level={`${p.level}-${p.sub}`}>
          <small>{t('sniper.hud.level', { n: p.level, sub: SUB_LETTERS[p.sub - 1] })}</small>
          <p className="mt-0.5 truncate text-[13.5px] font-extrabold leading-snug text-[#16203d]">{t(`odd.levels.${p.levelId}`)}</p>
        </div>

        <div className="mg-chip absolute right-5 top-3.5 !gap-1.5" role="meter" aria-valuemin={0} aria-valuemax={LIVES} aria-valuenow={game.lives} aria-label={t('sniper.hud.shields')} data-lives={game.lives}>
          {Array.from({ length: LIVES }, (_, i) => (
            <Shield key={i} size={22} strokeWidth={2.6} aria-hidden="true" className={i < game.lives ? 'fill-[#19a3a8] text-[#3b6cf6]' : 'fill-white text-[#c3cdf0]'} />
          ))}
        </div>
        {isWarmingUp(game) && <div className="absolute right-5 top-[74px] w-[186px] text-right"><WarmupChip /></div>}

        {/* La consigne : la longueur du vide, combien de planches, et la marée (le chrono). */}
        <div className={`mg-card absolute left-1/2 top-3.5 w-[560px] -translate-x-1/2 px-6 pb-3 pt-2.5 text-center ${found ? 'mg-card--leaf' : missed ? 'mg-card--coral' : ''}`} data-odd-puzzle={p.i}>
          <h2 className="mg-h m-0 flex items-center justify-center gap-3 text-[24px] leading-tight">
            <span>{t('odd.hud.question')}</span>
            <MathTokens tokens={shown(p.target, p)} className="mg-num rounded-2xl bg-[#fff3c4] px-3 py-0.5 text-[38px] font-black text-[#16203d] [text-shadow:none]" />
          </h2>
          <p className="m-0 mt-1 flex min-h-[32px] flex-wrap items-center justify-center gap-x-2 text-[16px] font-extrabold" aria-live="polite" data-odd-reveal={reveal ? (found ? 'correct' : 'wrong') : undefined}>
            {!reveal && <span className="text-[#2a50c8]">{t('odd.hud.ask', { count: p.k })}</span>}
            {!reveal && <span className="flex gap-1" aria-hidden="true">{Array.from({ length: p.k }, (_, j) => <span key={j} className={`block h-[12px] w-[26px] rounded-full border-[3px] border-solid border-[#3b6cf6] ${j < game.chosen.length ? 'bg-[#ffd25e]' : 'bg-white'}`} />)}</span>}
            {found && (
              <>
                <b className="text-[#14703f]">{t('odd.reveal.correct')}</b>
                <MathTokens tokens={[...sumTokens(laid), ' = ', ...shown(reveal.sum, p)]} className="mg-num text-[20px] font-black" />
              </>
            )}
            {missed && !late && (
              <>
                <b className="text-[#b02e6c]">{t(`odd.reveal.${reveal.side}`)}</b>
                <span>{t('odd.reveal.own')}</span>
                <MathTokens tokens={shown(reveal.sum, p)} className="mg-num text-[20px] font-black" />
              </>
            )}
            {late && <b className="text-[#b02e6c]">{t('odd.reveal.timeout')}</b>}
          </p>
          <div className="mt-1.5 flex items-center gap-2.5" aria-hidden="true">
            <span className="flex items-center gap-1 text-[12.5px] font-black text-[#2a50c8]"><Timer size={16} strokeWidth={3} /> {t('odd.hud.tide')}</span>
            <span className="block h-4 flex-1 overflow-hidden rounded-full border-[3px] border-solid border-[#3b6cf6] bg-white">
              <span ref={barRef} className="block h-full origin-left rounded-full bg-[#ffd25e]" style={{ transform: 'scaleX(1)' }} />
            </span>
          </div>
        </div>
        <div className="absolute left-1/2 top-[168px] z-10 -translate-x-1/2" style={{ pointerEvents: 'none' }}>
          <AnimatePresence>{banner && <LevelBanner key={`${banner.id}-${banner.kind}`} change={banner} />}</AnimatePresence>
        </div>
      </Stage>
    </div>
  );
});

export default BridgeBoard;
