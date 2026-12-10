import { forwardRef, useEffect, useImperativeHandle, useReducer, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowDown, ArrowRight, ArrowUp, Flag, Flame, Shield, Timer, Zap } from 'lucide-react';
import { aim, boost, createMental, isWarmingUp, multiplierFor, resultOf, steer, step, timeLeft } from '../mental/sim';
import { LANES, LIVES, PLANET_EVERY, timeLimit } from '../mental/constants';
import { SECTORS } from '../engine/constants';
import { buzz } from '../engine/audio';
import { formatScore } from '../madarModel';
import { RunKeys } from './Hud';
import MathTokens from './MathTokens';
import ShipIcon from './ShipIcon';
import { LevelBanner, SUB_LETTERS, WarmupChip } from './SniperHud';
import Stage from './Stage';

/** Les couloirs, dans la boîte de dessin : la fusée à gauche, les portes qui arrivent de la droite jusqu'à son nez. */
const LANE = { top: 296, h: 144 };
const laneY = (l) => LANE.top + l * LANE.h + LANE.h / 2;
const SHIP = { x: 120, size: 164 };
const GATE = { far: 1030, near: SHIP.x + SHIP.size + 26, w: 214, h: 108, past: 330, dash: 0.3 };

/** Une planète de l'étape : un disque pâle au trait bleu (la couleur claire de son secteur). */
function Planet({ sector, size = 132 }) {
  return (
    <span className="relative block" style={{ width: size, height: size }} aria-hidden="true">
      {sector.ring && <span className="absolute left-1/2 top-1/2 block rounded-[50%] border-[5px] border-solid border-[#3b6cf6]" style={{ width: size * 1.45, height: size * 0.36, transform: 'translate(-50%,-50%) rotate(-16deg)' }} />}
      <span className="absolute inset-0 block overflow-hidden rounded-full border-4 border-solid border-[#3b6cf6]" style={{ background: sector.planet[0] }}>
        <span className="absolute left-[14%] top-[12%] block h-[26%] w-[42%] rounded-[50%] bg-white/60" style={{ transform: 'rotate(-24deg)' }} />
        {sector.bands && <><span className="absolute inset-x-0 top-[42%] block h-[9%] bg-white/50" /><span className="absolute inset-x-0 top-[62%] block h-[7%] bg-white/40" /></>}
        {sector.land && <span className="absolute bottom-[14%] right-[10%] block h-[34%] w-[44%] rounded-[45%]" style={{ background: '#9ad5b0' }} />}
      </span>
    </span>
  );
}

/**
 * « Calcul mental » — LA COURSE DE FUSÉES. La fusée de Zéro FILE ; le calcul est EN HAUT ; trois portes arrivent sur
 * elle, chacune avec une réponse. L'élève MONTE ou DESCEND la fusée (↑ ↓, ou un clic dans un couloir) pour la mettre
 * devant la bonne porte ; les portes l'atteignent quand la barre du chrono est vide — ou tout de suite s'il FONCE
 * (→, Espace, ou un clic sur la porte) : plus il fonce tôt, plus le bonus de vitesse est gros. Dix bonnes portes font
 * une étape, jusqu'à la planète suivante.
 *
 * Une faute ne montre jamais la bonne réponse (règle du propriétaire) : seule la porte QU'IL A PASSÉE rosit, les
 * deux autres ne disent rien. La direction ne colle jamais : un appui = un couloir, même pendant un passage.
 *
 *   mode="attract"  derrière l'accueil : les couloirs et la fusée, sans partie
 *   mode="play"     la partie de l'élève (graine du serveur, position de départ)
 */
const MentalBoard = forwardRef(function MentalBoard({
  mode = 'play', seed, start = 0, paused = false, reduced = false, audio, muted, onToggleMute, onPause, onOver, onTap,
}, ref) {
  const { t } = useTranslation('madar');
  const play = mode === 'play';
  const gameRef = useRef(null);
  const barRef = useRef(null);
  const gatesRef = useRef(null);
  // Où étaient les portes quand la fusée a foncé : elles finissent leur course de là.
  const crossed = useRef({ i: -1, x: GATE.near });
  const [, render] = useReducer((x) => x + 1, 0);
  const [pop, setPop] = useState(null);
  const [banner, setBanner] = useState(null);
  const live = useRef({});
  live.current = { paused, onOver, onTap };

  if (!gameRef.current) gameRef.current = createMental(seed ?? 1, { start, autopilot: !play });
  useEffect(() => {
    gameRef.current = createMental(seed ?? 1, { start, autopilot: !play });
    render();
  }, [seed, start, play]);

  useImperativeHandle(ref, () => ({ result: () => resultOf(gameRef.current), game: () => gameRef.current }));

  /** Les portes, à l'instant : elles glissent de `far` à `near` pendant le chrono, puis filent derrière la fusée. */
  const gateX = (game) => {
    const flying = GATE.far + (GATE.near - GATE.far) * Math.min(1, game.t / timeLimit(game.i));
    const fb = game.feedback;
    if (!fb) return flying;
    if (crossed.current.i !== game.i) crossed.current = { i: game.i, x: flying };
    const k = Math.min(1, (fb.total - fb.left) / GATE.dash);
    const from = crossed.current.x;
    // Une faute : la fusée cale DANS la porte, elle ne la traverse pas.
    const to = fb.correct ? GATE.near - GATE.past : GATE.near - 40;
    return from + (to - from) * k;
  };

  const react = (e) => {
    if (!e || !play) return;
    if (e.type === 'steer') audio?.tap();
    if (e.type === 'hit') {
      // Un turbo : il restait plus de la moitié du chrono.
      const turbo = e.speed * e.mult >= (e.points - e.speed) * 0.5;
      audio?.star(Math.min(5, e.streak));
      audio?.whoosh(turbo ? 1.6 : 1.1);
      buzz(8);
      setPop({ id: Date.now(), points: e.points, speed: e.speed, turbo });
      if (e.planet) {
        audio?.sector();
        setBanner({ id: Date.now(), kind: 'planet', planet: SECTORS[Math.min(SECTORS.length - 1, e.planet)].id });
      } else if (e.streak > 0 && e.streak % 5 === 0) {
        audio?.multiplier(Math.min(4, e.mult));
        setBanner({ id: Date.now(), kind: 'streak', n: e.streak });
      }
    }
    if (e.type === 'wrong') { audio?.wrong(); buzz([30, 30, 30]); }
    if (e.type === 'problem') audio?.page();
    if (e.type === 'roundEnd') {
      if (e.perfect) audio?.great();
      if (e.change !== 'same') {
        const c = gameRef.current.lastChange;
        if (c) setBanner({ ...c, id: Date.now() });
        if (e.change === 'up') audio?.multiplier(2);
      }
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
      events.forEach(react);
      if (events.length) render();
      if (gatesRef.current) gatesRef.current.style.transform = `translateX(${gateX(game)}px)`;
      if (!play) return;
      const left = timeLeft(game);
      if (barRef.current) {
        const k = game.feedback ? 0 : left / timeLimit(game.i);
        barRef.current.style.transform = `scaleX(${k})`;
        barRef.current.style.background = k > 0.3 ? '#ffd25e' : '#e86fa3';
      }
      // Les trois dernières secondes s'entendent.
      const sec = Math.ceil(left);
      if (!game.feedback && sec <= 3 && sec >= 1 && sec !== lastTick) { lastTick = sec; audio?.tick(); }
      if (game.feedback || sec > 3) lastTick = 0;
      if (game.status === 'over' && !reported) {
        reported = true;
        live.current.onOver?.(resultOf(game));
      }
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [play, audio]);

  /** Un geste de l'élève : `fn` est un coup de la simulation (monter, descendre, viser, foncer). */
  const act = (...moves) => {
    if (!play || live.current.paused) return;
    audio?.unlock();
    let drew = false;
    moves.forEach((fn) => {
      const e = fn(gameRef.current);
      if (!e) return;
      react(e);
      if (e.type !== 'steer') live.current.onTap?.(e);
      drew = true;
    });
    if (drew) render();
  };

  useEffect(() => {
    if (!play) return undefined;
    const onKey = (e) => {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.key === 'ArrowUp' || e.key === 'z' || e.key === 'w') act((g) => steer(g, -1));
      else if (e.key === 'ArrowDown' || e.key === 's') act((g) => steer(g, 1));
      else if (e.key === 'ArrowRight' || e.key === ' ' || e.key === 'Enter' || e.key === 'd') { if (!e.repeat) act(boost); }
      else return;
      e.preventDefault();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [play]);

  useEffect(() => {
    if (!pop) return undefined;
    const id = setTimeout(() => setPop(null), 900);
    return () => clearTimeout(id);
  }, [pop]);
  useEffect(() => {
    if (!banner) return undefined;
    const id = setTimeout(() => setBanner(null), 2200);
    return () => clearTimeout(id);
  }, [banner]);

  const game = gameRef.current;
  const p = game.problem;
  const fb = game.feedback;
  const mult = multiplierFor(game.streak);
  const planet = Math.floor(game.hits / PLANET_EVERY);
  const nextPlanet = SECTORS[Math.min(SECTORS.length - 1, planet + 1)];
  const climb = (game.hits % PLANET_EVERY) / PLANET_EVERY;
  const stalled = fb && !fb.correct;
  // Les traits de vitesse filent plus vite quand la série monte.
  const warp = reduced ? '0s' : `${Math.max(0.7, 2.6 - game.streak * 0.3)}s`;

  /** Les couloirs : les traits de vitesse, la fusée dans le sien, les trois portes qui arrivent. */
  const lanes = (
    <div className="absolute inset-x-0 bottom-0 overflow-hidden border-0 border-t-4 border-solid border-[#3b6cf6] bg-white/30" style={{ top: LANE.top }} data-mental-lane={game.lane}>
      <div className="mg-warp absolute inset-0" style={{ '--warp': warp, animationPlayState: reduced ? 'paused' : 'running' }} aria-hidden="true" />
      {Array.from({ length: LANES }, (_, l) => (
        <button
          key={l}
          type="button"
          tabIndex={-1}
          aria-hidden="true"
          onClick={() => act((g) => aim(g, l))}
          className={`absolute inset-x-0 m-0 block cursor-pointer border-0 border-solid border-[#3b6cf6]/35 p-0 ${l > 0 ? 'border-t-[3px] !border-dashed' : ''} ${l === game.lane ? 'bg-[#fff3c4]/55' : 'bg-transparent'}`}
          style={{ top: l * LANE.h, height: LANE.h }}
        />
      ))}
      <motion.div
        className="pointer-events-none absolute"
        style={{ left: SHIP.x }}
        initial={false}
        animate={{ top: laneY(game.lane) - LANE.top - 72, x: stalled && !reduced ? [0, -16, 8, -5, 0] : fb?.correct && !reduced ? [0, 46, 0] : 0 }}
        transition={{ top: { type: 'spring', stiffness: 620, damping: 34 }, x: { duration: 0.42 } }}
        aria-hidden="true"
      >
        <AnimatePresence>
          {pop && !reduced && (
            <motion.span
              key={pop.id}
              className="absolute right-[86%] top-[52%] block h-[22px] origin-right rounded-full"
              style={{ width: pop.turbo ? 190 : 110, background: 'linear-gradient(270deg, #ffd25e, #ff8fb1 60%, rgba(255,143,177,0))' }}
              initial={{ scaleX: 0.2, opacity: 1 }}
              animate={{ scaleX: 1, opacity: 0.9 }}
              exit={{ scaleX: 0.3, opacity: 0 }}
              transition={{ duration: 0.25 }}
            />
          )}
        </AnimatePresence>
        <span className="mg-flame absolute right-[88%] top-[56%]" style={{ width: stalled ? 22 : 74 + Math.min(4, game.streak) * 14 }} />
        <ShipIcon id="sahm" size={SHIP.size} pilot className={reduced ? '' : 'mg-bob'} />
      </motion.div>
      {play && (
        <div ref={gatesRef} key={p.i} className="absolute left-0 top-0" style={{ transform: `translateX(${gateX(game)}px)` }} data-mental-gates={p.choices.length}>
          {p.choices.map((text, l) => {
            const mine = fb?.lane === l;
            const tone = mine ? (fb.correct ? 'mg-card--leaf !bg-[#d5f3e1]' : 'mg-card--coral mg-shake !bg-[#fde4ee]') : '';
            return (
              <button
                // eslint-disable-next-line react/no-array-index-key
                key={l}
                type="button"
                disabled={Boolean(fb)}
                onClick={() => act((g) => aim(g, l), boost)}
                className={`mg-card mg-card--sm mg-num absolute grid cursor-pointer place-items-center !rounded-[26px] p-0 text-[44px] font-black text-[#16203d] transition-opacity duration-150 enabled:hover:-translate-y-0.5 disabled:cursor-default ${tone} ${fb && !mine ? 'opacity-40' : ''}`}
                style={{ left: 0, top: laneY(l) - LANE.top - GATE.h / 2 - 4, width: GATE.w, height: GATE.h }}
                dir="ltr"
                data-mental-gate={l}
              >
                {text}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );

  if (!play) {
    return (
      <div className="mg absolute inset-0 overflow-hidden" data-madar-canvas="mental-attract" aria-hidden="true">
        <Stage>{lanes}</Stage>
      </div>
    );
  }

  const keyBtn = 'mg-btn !h-[52px] !min-h-0 !w-[58px] !px-0';

  return (
    <div className="mg absolute inset-0 overflow-hidden" data-madar-canvas={`mental-${mode}`}>
      <Stage className="z-10" data-madar-hud="mental">
        {lanes}

        <RunKeys muted={muted} onToggleMute={onToggleMute} onPause={onPause} className="absolute left-5 top-3.5" />
        <div className="mg-plate absolute left-5 top-[74px] w-[186px]">
          <small>{t('hud.score')}</small>
          <b className="mg-num" dir="ltr" data-score={game.score}>{formatScore(game.score)}</b>
          {game.streak >= 3 && (
            <span className="mg-tag mg-tag--plum mg-pop mt-1.5 !text-[15px]" dir="ltr" key={game.streak} data-streak={game.streak}>
              <Flame size={15} strokeWidth={2.8} aria-hidden="true" /> {game.streak} · ×{mult}
            </span>
          )}
        </div>
        <div className="mg-plate absolute left-5 top-[196px] w-[250px] !py-2" data-mental-level={`${p.level}-${p.sub}`}>
          <small>{t('sniper.hud.level', { n: p.level, sub: SUB_LETTERS[p.sub - 1] })}</small>
          <p className="mt-0.5 truncate text-[13.5px] font-extrabold leading-snug text-[#16203d]">{t(`mental.levels.${p.levelId}`)}</p>
        </div>

        <div className="mg-chip absolute right-5 top-3.5 !gap-1.5" role="meter" aria-valuemin={0} aria-valuemax={LIVES} aria-valuenow={game.lives} aria-label={t('sniper.hud.shields')} data-lives={game.lives}>
          {Array.from({ length: LIVES }, (_, i) => (
            <Shield key={i} size={22} strokeWidth={2.6} aria-hidden="true" className={i < game.lives ? 'fill-[#19a3a8] text-[#3b6cf6]' : 'fill-white text-[#c3cdf0]'} />
          ))}
        </div>
        {isWarmingUp(game) && <div className="absolute right-5 top-[74px] w-[186px] text-right"><WarmupChip /></div>}

        {/* L'étape : dix portes jusqu'à la planète suivante. */}
        <div className="absolute right-5 top-[128px] flex w-[240px] flex-col items-end gap-1.5" data-mental-track={Math.round(climb * PLANET_EVERY)}>
          <span className="flex items-center gap-2">
            <span className="mg-tag !text-[13px]"><Flag size={13} strokeWidth={3} aria-hidden="true" /> {t(`sectors.${nextPlanet.id}`)}</span>
            <Planet sector={nextPlanet} size={54} />
          </span>
          <span className="flex gap-[5px]" aria-hidden="true">
            {Array.from({ length: PLANET_EVERY }, (_, i) => (
              <span key={i} className={`block h-[14px] w-[14px] rounded-full border-[3px] border-solid border-[#3b6cf6] ${i < Math.round(climb * PLANET_EVERY) ? 'bg-[#f2b84b]' : 'bg-white'}`} />
            ))}
          </span>
        </div>

        <div className="absolute left-1/2 top-3 z-10 -translate-x-1/2" style={{ pointerEvents: 'none' }}>
          <AnimatePresence>
            {banner && (banner.kind === 'up' || banner.kind === 'down') && <LevelBanner key={banner.id} change={banner} />}
            {banner && (banner.kind === 'planet' || banner.kind === 'streak') && (
              <motion.p
                key={banner.id}
                initial={reduced ? false : { opacity: 0, y: -14, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0 }}
                className="mg-banner !flex items-center gap-2 !px-5 !py-2 text-[16px]"
                style={{ borderColor: '#f2b84b', boxShadow: '0 6px 0 #f2b84b' }}
                role="status"
                data-mental-banner={banner.kind}
              >
                {banner.kind === 'planet' ? <Flag size={18} strokeWidth={3} className="shrink-0 text-[#2a50c8]" aria-hidden="true" /> : <Zap size={18} strokeWidth={3} className="shrink-0 text-[#2a50c8]" aria-hidden="true" />}
                {banner.kind === 'planet' ? t('mental.hud.planet', { planet: t(`sectors.${banner.planet}`) }) : t('mental.hud.streak', { n: banner.n })}
              </motion.p>
            )}
          </AnimatePresence>
        </div>

        {/* Le calcul, EN HAUT, sous la barre du chrono (la distance qui reste jusqu'aux portes). */}
        <motion.div
          key={`${p.i}-${fb ? (fb.correct ? 'ok' : 'ko') : 'ask'}`}
          initial={reduced ? false : fb ? { x: '-50%' } : { x: '-50%', scale: 0.9, opacity: 0 }}
          animate={{ x: '-50%', scale: 1, opacity: 1 }}
          transition={{ duration: 0.22 }}
          className={`mg-card absolute left-1/2 top-[70px] w-[560px] px-7 pb-3 pt-4 text-center ${fb ? (fb.correct ? 'mg-card--leaf' : 'mg-card--coral') : ''}`}
          data-mental-problem={p.i}
        >
          <div className="flex items-center gap-2.5" aria-hidden="true">
            <Timer size={17} strokeWidth={3} className="shrink-0 text-[#2a50c8]" />
            <span className="block h-4 flex-1 overflow-hidden rounded-full border-[3px] border-solid border-[#3b6cf6] bg-white">
              <span ref={barRef} className="block h-full origin-left rounded-full bg-[#ffd25e]" style={{ transform: 'scaleX(1)' }} />
            </span>
          </div>
          <div className="mt-3 flex h-[78px] items-center justify-center">
            <MathTokens tokens={p.tokens} className="mg-num text-[58px] font-black leading-none text-[#16203d]" />
          </div>
          <p className="m-0 mt-1.5 flex h-[26px] items-center justify-center gap-2 text-[15px] font-extrabold" aria-live="polite">
            {!fb && <span className="text-[#2a50c8]">{t('mental.hud.steerIt')}</span>}
            {fb?.correct && <span className="text-[#14703f]">{t('mental.hud.right')}</span>}
            {stalled && <span className="text-[#b02e6c]" data-mental-correction>{t('mental.hud.wrong')}</span>}
          </p>
        </motion.div>

        <AnimatePresence>
          {pop && (
            <motion.p
              key={pop.id}
              initial={{ opacity: 0, y: 0, scale: 0.8 }}
              animate={{ opacity: 1, y: -34, scale: 1 }}
              exit={{ opacity: 0 }}
              className="absolute left-[930px] top-[150px] m-0 flex flex-col items-start"
              style={{ pointerEvents: 'none' }}
              dir="ltr"
            >
              <span className="mg-num text-[30px] font-black text-[#2a50c8]" style={{ textShadow: '0 0 0 #fff, 2px 2px 0 #fff, -2px -2px 0 #fff, 2px -2px 0 #fff, -2px 2px 0 #fff' }}>+{pop.points}</span>
              {pop.turbo && <span className="mg-tag mg-tag--sun !text-[13px]"><Zap size={13} strokeWidth={3} aria-hidden="true" /> {t('mental.hud.turbo')}</span>}
            </motion.p>
          )}
        </AnimatePresence>

        {/* Les trois commandes, pour la souris et le doigt (le clavier marche partout). */}
        <div className="absolute left-5 top-[262px] z-10 flex items-center gap-2" data-mental-keys>
          <button type="button" className={keyBtn} onClick={() => act((g) => steer(g, -1))} aria-label={t('mental.hud.up')} title={t('mental.hud.up')} data-key="up"><ArrowUp size={26} strokeWidth={3} aria-hidden="true" /></button>
          <button type="button" className={keyBtn} onClick={() => act((g) => steer(g, 1))} aria-label={t('mental.hud.down')} title={t('mental.hud.down')} data-key="down"><ArrowDown size={26} strokeWidth={3} aria-hidden="true" /></button>
          <button type="button" className="mg-btn mg-btn--go !h-[52px] !min-h-0 !px-4 !text-[16px]" onClick={() => act(boost)} disabled={Boolean(fb)} data-key="boost"><ArrowRight size={22} strokeWidth={3} aria-hidden="true" /> {t('mental.hud.boost')}</button>
        </div>
      </Stage>
    </div>
  );
});

export default MentalBoard;
