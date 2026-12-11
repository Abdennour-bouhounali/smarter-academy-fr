import { forwardRef, useContext, useEffect, useImperativeHandle, useLayoutEffect, useReducer, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Bell, Flag, Gauge, Play } from 'lucide-react';
import { AuthContext } from '../../../context/AuthContext';
import { buzz } from '../engine/audio';
import { formatScore } from '../madarModel';
import { CoinIcon } from './RunnerRecords';
import { createRenderer } from '../runner/render';
import { createRun, giveUp, isFlying, jump, multiplier, nextGate, resultOf, revive, roll, steer, step } from '../runner/sim';
import { GATE_COINS, POWER, SPEED } from '../runner/constants';
import { gradeOfUser } from '../runner/rules';
import { playSounds } from '../runner/sounds';
import { keepRun } from '../runner/store';
import { RunKeys } from './Hud';
import { ZeroFace } from './Art';
import RunnerTex from './RunnerTex';
import Sheet, { primaryBtn, secondaryBtn } from './Sheet';
import Stage from './Stage';

/** How long a « Continuer » waits for his click before the run ends by itself. */
const CONTINUE_S = 7;
const POWERS = ['magnet', 'jetpack', 'double', 'spring'];
const LANE_KEYS = ['left', 'mid', 'right'];

/** A power-up's badge, drawn in the DOM (the chips of the powers he carries). */
function PowerIcon({ power, size = 30 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <circle cx="16" cy="16" r="14.5" fill="#fff" stroke="#3b6cf6" strokeWidth="2.5" />
      {power === 'magnet' && (
        <g>
          <path d="M9 17 a7 7 0 0 1 14 0" fill="none" stroke="#e86fa3" strokeWidth="4.5" />
          <rect x="6.8" y="16.5" width="4.4" height="5" fill="#c3cdf0" />
          <rect x="20.8" y="16.5" width="4.4" height="5" fill="#c3cdf0" />
        </g>
      )}
      {power === 'jetpack' && (
        <g>
          <rect x="10" y="8" width="12" height="11" rx="2.5" fill="#3b6cf6" />
          <path d="M11.5 19h4l-2 6zM16.5 19h4l-2 6z" fill="#ffd25e" />
        </g>
      )}
      {power === 'spring' && (
        <g>
          <path d="M11 17l10 2.5-10 2.5 10 2.5-10 2.5" fill="none" stroke="#e86fa3" strokeWidth="2.4" strokeLinejoin="round" />
          <ellipse cx="16.5" cy="12.5" rx="7.5" ry="4" fill="#19a3a8" />
        </g>
      )}
      {power === 'double' && <text x="16" y="21" textAnchor="middle" fontSize="13" fontWeight="900" fill="#16203d">×2</text>}
    </svg>
  );
}

/**
 * « Les rails de Zéro » — LE JEU (le jeu `odd` du serveur ; MADAR_GAME.md §16ter). Zéro court de dos le long de trois
 * rails, entre les trains, dans une ville pâle à l'heure dorée : ← → changent de rail (un appui = un rail, la direction
 * ne colle jamais), ↑ saute, ↓ glisse ; à la souris (ou au doigt) on GLISSE dans le sens voulu, ou on clique les
 * flèches du coin. Le monde est dessiné sur un canevas (`runner/render.js`), l'affichage en DOM par-dessus.
 *
 * Les portes des maths : un panneau annonce une règle et les trois nombres, dans l'ordre des rails ; passer par celui
 * qui la suit donne des pièces et un cran de multiplicateur et fait reculer Gaston ; un autre, ou aucun (la voie barrée
 * d'un « Vrai ou faux ? »), en retire un et le rapproche (constants.js › GUARD, GATES). Ignorer ne s'écrit pas : sa cloche.
 * Après une erreur, seul SON nombre se colore, avec ce qui ne va pas : jamais la bonne porte (règle du propriétaire).
 *
 * Une chute : un « Continuer » gratuit par partie (ni cœur, ni paiement), sinon le bilan. Le jeu est gratuit.
 *
 *   mode="attract"  derrière l'accueil : Zéro court seul (pilote automatique, sans chute)
 *   mode="play"     la partie de l'élève (graine du serveur, sa position dans les 50 niveaux)
 */
const RunnerBoard = forwardRef(function RunnerBoard({
  mode = 'play', seed, start = 0, paused = false, reduced = false, audio, muted, onToggleMute, onPause, onOver, onTap,
}, ref) {
  const { t } = useTranslation('madar');
  const { user } = useContext(AuthContext) ?? {};
  const userRef = useRef(user?.id);
  userRef.current = user?.id;
  const play = mode === 'play';
  const gameRef = useRef(null);
  const wrapRef = useRef(null);
  const canvasRef = useRef(null);
  const rendererRef = useRef(null);
  const finalRef = useRef(null);
  const numRef = useRef({});
  const [, render] = useReducer((x) => x + 1, 0);
  const [call, setCall] = useState(null);
  const [verdict, setVerdict] = useState(null);
  const [crashed, setCrashed] = useState(false);
  const live = useRef({});
  live.current = { paused, onOver, onTap, play, audio };

  // the gates ask from his grade and the grades below it (rules.js › GRADE_SPLIT)
  const grade = gradeOfUser(user?.grade);
  if (!gameRef.current) gameRef.current = createRun(seed ?? 1, { start, autopilot: !play, grade });
  useEffect(() => {
    gameRef.current = createRun(seed ?? 1, { start, autopilot: !play, grade });
    finalRef.current = null;
    setCrashed(false);
    setVerdict(null);
    render();
  }, [seed, start, play, grade]);

  // « Terminer » from the pause also ends a run: its records are kept the same way
  useImperativeHandle(ref, () => ({ result: () => (live.current.play ? seal() : resultOf(gameRef.current)), game: () => gameRef.current }));

  // the canvas fills the board; its pixels follow the window (and the screen's density, up to 1.5)
  useLayoutEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return undefined;
    rendererRef.current = createRenderer(canvas);
    const fit = () => {
      const r = wrap.getBoundingClientRect();
      const w = wrap.clientWidth || r.width;
      const h = wrap.clientHeight || r.height;
      if (w > 0 && h > 0) rendererRef.current.resize(w, h, Math.min(1.5, window.devicePixelRatio || 1));
    };
    fit();
    if (typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver(fit);
    ro.observe(wrap);
    return () => ro.disconnect();
  }, []);

  const callout = (text, tone = 'sun') => setCall({ id: performance.now(), text, tone });

  /** The end of a run: the device keeps its records, the page gets the result (once). */
  const seal = () => {
    if (!finalRef.current) {
      const res = resultOf(gameRef.current);
      const kept = keepRun(userRef.current, res);
      finalRef.current = { ...res, record: kept.beat, store: kept.store };
    }
    return finalRef.current;
  };
  const finish = () => {
    if (finalRef.current || !live.current.play) return;
    live.current.onOver?.(seal());
  };

  const react = (events) => {
    const a = live.current.audio;
    const game = gameRef.current;
    rendererRef.current?.react(events, game);
    if (!live.current.play) return;
    let dirty = false;
    for (const e of events) {
      playSounds(a, e);
      switch (e.type) {
        case 'faster':
          callout(t('odd.hud.faster', { kmh: e.kmh }), 'sun');
          break;
        case 'guard':
          // an ignored gate is only heard: his bell, no word
          if (e.cause !== 'ignored') callout(t('odd.guard.near'), 'coral');
          dirty = true;
          break;
        case 'guardLost':
          callout(t('odd.guard.lost'), 'leaf');
          dirty = true;
          break;
        case 'trick':
          callout(`${t(`odd.trick.${e.kind}`)}${e.combo >= 2 ? ` · ${t('odd.hud.combo', { n: e.combo })}` : ''}`, e.kind === 'near' ? 'plum' : 'leaf');
          break;
        case 'bump':
          buzz(30);
          callout(t('odd.trick.bump'), 'coral');
          break;
        case 'crash':
          buzz([80, 50, 120]);
          break;
        case 'crashed':
          setCrashed(true);
          dirty = true;
          break;
        case 'over':
          finish();
          dirty = true;
          break;
        case 'power':
          callout(t(`odd.power.${e.power}`), 'plum');
          dirty = true;
          break;
        case 'powerEnd':
          dirty = true;
          break;
        case 'gate':
          buzz(e.ok ? 10 : [30, 30, 30]);
          if (!e.ignored) setVerdict({ ...game.lastGate, until: game.t + 2.6 });
          dirty = true;
          break;
        case 'milestone':
          callout(t('odd.hud.milestone', { m: formatScore(e.m) }), 'sun');
          break;
        default:
      }
    }
    if (dirty) render();
  };

  // the loop: the world steps while he plays, the drawing never stops (a pause keeps the picture)
  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    let shownGate = null;
    let shownPowers = '';
    let shownMult = 0;
    const frame = (now) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;
      const game = gameRef.current;
      const r = rendererRef.current;
      if (!game || !r) return;
      const moving = !live.current.paused && ['run', 'down'].includes(game.status);
      if (moving) react(step(game, dt));
      r.draw(game, { t: now / 1000, dt: moving ? dt : 0, reduced });
      if (!live.current.play) return;
      // the numbers of the HUD, written straight into the page (no re-render at 60 fps)
      const n = numRef.current;
      if (n.points) n.points.textContent = formatScore(game.points);
      if (n.coins) n.coins.textContent = formatScore(game.coins);
      if (n.dist) n.dist.textContent = `${formatScore(game.z)} m`;
      if (n.speed) n.speed.textContent = `${Math.round(game.v * 3.6)}\u202fkm/h`;
      if (n.speedBar) n.speedBar.style.transform = `scaleX(${Math.max(0.04, (game.v - SPEED.start) / (SPEED.max - SPEED.start))})`;
      for (const p of POWERS) if (n[p]) n[p].style.transform = `scaleX(${game.power[p] / POWER[p]})`;
      const gate = nextGate(game);
      const powers = POWERS.filter((p) => game.power[p] > 0).join();
      const mult = multiplier(game);
      if ((gate?.id ?? null) !== shownGate || powers !== shownPowers || mult !== shownMult) {
        shownGate = gate?.id ?? null;
        shownPowers = powers;
        shownMult = mult;
        render();
      }
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [play, reduced]);

  useEffect(() => {
    if (!verdict) return undefined;
    const id = setTimeout(() => setVerdict(null), 2600);
    return () => clearTimeout(id);
  }, [verdict]);
  useEffect(() => {
    if (!call) return undefined;
    const id = setTimeout(() => setCall(null), 1100);
    return () => clearTimeout(id);
  }, [call]);

  /** A gesture of the student. */
  const act = (fn) => {
    const game = gameRef.current;
    if (!play || live.current.paused || game.status !== 'run') return;
    audio?.unlock();
    const out = fn(game);
    const events = Array.isArray(out) ? out : out ? [out] : [];
    if (events.some((e) => e.type === 'edge')) audio?.tap();
    react(events.filter((e) => e.type !== 'edge'));
    if (events.length) live.current.onTap?.();
  };
  const moves = {
    left: (g) => steer(g, -1),
    right: (g) => steer(g, 1),
    up: jump,
    down: roll,
  };

  useEffect(() => {
    if (!play) return undefined;
    const onKey = (e) => {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      const move = { ArrowLeft: 'left', q: 'left', a: 'left', ArrowRight: 'right', d: 'right', ArrowUp: 'up', z: 'up', w: 'up', ' ': 'up', ArrowDown: 'down', s: 'down' }[k];
      if (move) {
        e.preventDefault();
        // one press, one move: a held key does not repeat (the steering never sticks)
        if (!e.repeat) act(moves[move]);
      } else if ((k === 'Escape' || k === 'p') && gameRef.current.status === 'run' && !live.current.paused) {
        onPause?.();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [play]);

  // a swipe (mouse or finger): one move each time the pointer travels 36 px; a long drag can chain two rails
  const swipe = useRef(null);
  const onPointerDown = (e) => {
    if (!play || e.button > 0) return;
    swipe.current = { x: e.clientX, y: e.clientY, id: e.pointerId };
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };
  const onPointerMove = (e) => {
    const s = swipe.current;
    if (!s || s.id !== e.pointerId) return;
    const dx = e.clientX - s.x;
    const dy = e.clientY - s.y;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 36) return;
    act(moves[Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy < 0 ? 'up' : 'down']);
    swipe.current = { x: e.clientX, y: e.clientY, id: e.pointerId };
  };
  const endSwipe = () => {
    swipe.current = null;
  };

  // the dev hook of the walks (time, never an answer: the walk steers like a student)
  useEffect(() => {
    if (!import.meta.env.DEV || !play) return undefined;
    window.__runner = {
      game: () => gameRef.current,
      ff: (sec) => {
        for (let k = 0; k < sec * 60; k += 1) react(step(gameRef.current, 1 / 60));
      },
      act: (move) => act(moves[move]),
    };
    return () => {
      delete window.__runner;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [play]);

  const game = gameRef.current;
  const canvas = (
    <div
      ref={wrapRef}
      className="absolute inset-0 touch-none select-none"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endSwipe}
      onPointerCancel={endSwipe}
      aria-hidden="true"
    >
      <canvas ref={canvasRef} className="block h-full w-full" />
    </div>
  );

  if (!play) {
    return (
      <div className="mg absolute inset-0 overflow-hidden" data-madar-canvas="runner-attract" aria-hidden="true">
        {canvas}
      </div>
    );
  }

  const gate = nextGate(game);
  const shownVerdict = verdict && game.t < verdict.until ? verdict : null;
  const sign = shownVerdict ?? (gate ? { q: gate.q } : null);
  const mult = multiplier(game);
  const powers = POWERS.filter((p) => game.power[p] > 0);
  const keyBtn = 'mg-btn !h-[50px] !min-h-0 !w-[54px] !px-0';

  const continueRun = () => {
    if (revive(gameRef.current)) {
      setCrashed(false);
      audio?.go();
      render();
    }
  };
  const endRun = () => {
    giveUp(gameRef.current);
    setCrashed(false);
    finish();
  };

  return (
    <div className="mg absolute inset-0 overflow-hidden" data-madar-canvas="runner-play" data-runner-status={game.status} data-runner-flying={isFlying(game) || undefined}>
      {canvas}
      <Stage pass className="z-10" data-madar-hud="odd">
        <RunKeys muted={muted} onToggleMute={onToggleMute} onPause={onPause} className="absolute left-5 top-3.5" />

        {/* the powers he carries, each with the time it has left */}
        <div className="absolute left-5 top-[76px] flex flex-col gap-2" data-runner-powers={powers.join() || 'none'}>
          {powers.map((p) => (
            <div key={p} className="mg-chip mg-pop !h-auto !gap-2 !py-1.5 !pe-3">
              <PowerIcon power={p} />
              <span className="flex flex-col gap-1">
                <span className="text-[13px] font-black leading-none">{t(`odd.power.${p}`)}</span>
                <span className="block h-[7px] w-[96px] overflow-hidden rounded-full border-2 border-solid border-[#3b6cf6] bg-white">
                  <span ref={(el) => { numRef.current[p] = el; }} className="block h-full origin-left bg-[#7a6ff0]" />
                </span>
              </span>
            </div>
          ))}
        </div>

        {/* the points, the multiplier, the coins, the distance */}
        <div className="absolute right-5 top-3.5 flex flex-col items-end gap-2">
          <div className="mg-plate !flex items-center gap-3 !py-2">
            <span className="flex flex-col items-end">
              <span className="text-[12px] font-black uppercase tracking-wider text-[#5c6689]">{t('odd.hud.points')}</span>
              <b ref={(el) => { numRef.current.points = el; }} className="mg-num !text-[30px]" dir="ltr">0</b>
            </span>
            <motion.span
              key={mult}
              initial={reduced ? false : { scale: 1.6 }}
              animate={{ scale: 1 }}
              className={`mg-tag mg-num !px-2.5 !py-1 !text-[20px] ${mult > 1 ? 'mg-tag--sun' : ''}`}
              dir="ltr"
              data-runner-mult={mult}
            >
              ×{mult}
            </motion.span>
          </div>
          <div className="flex gap-2">
            {game.guard.near && (
              <span className="mg-chip mg-pop !gap-1.5 !bg-[#fde4ee]" data-runner-guard>
                <Bell size={17} strokeWidth={2.8} className="text-[#e86fa3]" aria-hidden="true" />
                <b className="text-[14px]">{t('odd.guard.chip')}</b>
              </span>
            )}
            <span className="mg-chip !gap-1.5" data-runner-coins={game.coins}>
              <CoinIcon />
              <b ref={(el) => { numRef.current.coins = el; }} className="mg-num text-[17px]" dir="ltr">0</b>
            </span>
            <span className="mg-chip" data-runner-distance>
              <b ref={(el) => { numRef.current.dist = el; }} className="mg-num text-[17px]" dir="ltr">0 m</b>
            </span>
          </div>
          {/* the speed: it climbs the longer he lasts */}
          <span className="mg-chip !h-auto !gap-2 !py-1.5" data-runner-speed title={t('odd.hud.speed')}>
            <Gauge size={18} strokeWidth={2.8} className="text-[#3b6cf6]" aria-hidden="true" />
            <span className="block h-[8px] w-[86px] overflow-hidden rounded-full border-2 border-solid border-[#3b6cf6] bg-white" aria-hidden="true">
              <span ref={(el) => { numRef.current.speedBar = el; }} className="block h-full origin-left bg-[#ffd25e]" />
            </span>
            <b ref={(el) => { numRef.current.speed = el; }} className="mg-num w-[66px] text-end text-[15px]" dir="ltr">0 km/h</b>
          </span>
        </div>

        {/* the sign of the next maths gate: the rule, then the three numbers in the order of the rails */}
        <AnimatePresence mode="wait">
          {sign?.q && (
            <motion.div
              key={`${sign.q.i}-${shownVerdict ? 'v' : 'q'}`}
              initial={reduced ? { x: '-50%' } : { x: '-50%', y: -30, opacity: 0 }}
              animate={{ x: '-50%', y: 0, opacity: 1 }}
              exit={{ x: '-50%', y: -20, opacity: 0 }}
              className={`mg-card absolute left-1/2 top-3 w-[540px] px-5 pb-3 pt-2.5 text-center ${shownVerdict ? (shownVerdict.ok ? 'mg-card--leaf' : 'mg-card--coral') : 'mg-card--sun'}`}
              style={{ pointerEvents: 'none' }}
              data-runner-sign={shownVerdict ? (shownVerdict.ok ? 'ok' : 'miss') : 'ask'}
            >
              <p className="m-0 flex items-center justify-center gap-2 text-[13px] font-black uppercase tracking-wider text-[#5c6689]">
                {t(sign.q.form === 'tf' ? 'odd.hud.statement' : 'odd.hud.gate')}
              </p>
              <div className="mt-0.5 flex min-h-[44px] items-center justify-center" data-runner-rule>
                <RunnerTex tokens={sign.q.rule} className={`${sign.q.form === 'tf' ? 'text-[24px]' : 'text-[30px]'} font-bold leading-none text-[#16203d]`} />
              </div>
              <div className="mt-2 grid grid-cols-3 gap-3">
                {sign.q.values.map((v, lane) => {
                  if (v.empty) {
                    // a statement's third rail: a barrier, no answer
                    return (
                      <span
                        // eslint-disable-next-line react/no-array-index-key
                        key={lane}
                        className={`flex h-[58px] flex-col items-center justify-center gap-1 rounded-2xl border-[3px] border-dashed border-[#b9c6f5] text-[13px] font-extrabold text-[#5c6689] ${shownVerdict ? 'opacity-50' : ''}`}
                        data-runner-card={LANE_KEYS[lane]}
                        data-runner-free
                      >
                        <BarrierIcon />
                        {t('odd.hud.freeLane')}
                      </span>
                    );
                  }
                  const mine = shownVerdict && shownVerdict.lane === lane;
                  const tone = mine ? (shownVerdict.ok ? '!border-[#2fbf71] !bg-[#d5f3e1]' : '!border-[#e86fa3] !bg-[#fde4ee]') : '';
                  return (
                    <span
                      // eslint-disable-next-line react/no-array-index-key
                      key={lane}
                      className={`mg-card--sm flex h-[58px] items-center justify-center rounded-2xl border-[3px] border-solid border-[#3b6cf6] bg-white ${tone} ${shownVerdict && !mine ? 'opacity-50' : ''}`}
                      data-runner-card={LANE_KEYS[lane]}
                    >
                      <RunnerTex tokens={v.tokens} className="text-[26px] font-bold leading-none text-[#16203d]" />
                    </span>
                  );
                })}
              </div>
              <p className="m-0 mt-2 flex min-h-[22px] items-center justify-center gap-1.5 text-[15px] font-extrabold" aria-live="polite">
                {!shownVerdict && <span className="text-[#2a50c8]">{t(sign.q.form === 'tf' ? 'odd.hud.judge' : 'odd.hud.pick')}</span>}
                {shownVerdict?.ok && <span className="text-[#14703f]">{t('odd.hud.yes', { n: GATE_COINS })}</span>}
                {shownVerdict && !shownVerdict.ok && (
                  <span className="flex items-center gap-1.5 text-[#b02e6c]" data-runner-why>
                    {t('odd.hud.wrong')} <RunnerTex tokens={shownVerdict.why} className="text-[16px] text-[#16203d]" />
                  </span>
                )}
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* a word for what he just did: a near miss, a combo, a power */}
        {/* up in the sky Zéro is high on the screen: the word goes under him */}
        <div className={`absolute left-1/2 -translate-x-1/2 ${isFlying(game) ? 'top-[500px]' : 'top-[300px]'}`} style={{ pointerEvents: 'none' }}>
          <AnimatePresence>
            {call && (
              <motion.p
                key={call.id}
                initial={reduced ? false : { y: 14, opacity: 0, scale: 0.85 }}
                animate={{ y: 0, opacity: 1, scale: 1 }}
                exit={{ y: -16, opacity: 0 }}
                className={`mg-tag mg-tag--${call.tone} m-0 whitespace-nowrap !px-4 !py-1.5 !text-[20px] shadow-[0_4px_0_#3b6cf6]`}
                role="status"
                data-runner-call
              >
                {call.text}
              </motion.p>
            )}
          </AnimatePresence>
        </div>

        {/* the four moves, for the mouse (the keyboard and the swipe work everywhere) */}
        <div className="absolute bottom-5 right-5 grid grid-cols-3 gap-1.5" data-runner-keys>
          <span />
          <button type="button" className={keyBtn} onClick={() => act(moves.up)} aria-label={t('odd.hud.up')} title={t('odd.hud.up')} data-key="up"><ArrowUp size={24} strokeWidth={3} aria-hidden="true" /></button>
          <span />
          <button type="button" className={keyBtn} onClick={() => act(moves.left)} aria-label={t('odd.hud.left')} title={t('odd.hud.left')} data-key="left"><ArrowLeft size={24} strokeWidth={3} aria-hidden="true" /></button>
          <button type="button" className={keyBtn} onClick={() => act(moves.down)} aria-label={t('odd.hud.down')} title={t('odd.hud.down')} data-key="down"><ArrowDown size={24} strokeWidth={3} aria-hidden="true" /></button>
          <button type="button" className={keyBtn} onClick={() => act(moves.right)} aria-label={t('odd.hud.right')} title={t('odd.hud.right')} data-key="right"><ArrowRight size={24} strokeWidth={3} aria-hidden="true" /></button>
        </div>
      </Stage>

      {crashed && game.status === 'crashed' && (
        <ContinueSheet cause={game.cause} distance={Math.floor(game.z)} reduced={reduced} paused={paused} onContinue={continueRun} onEnd={endRun} />
      )}
    </div>
  );
});

/** The barrier that closes a statement's third rail, as on the rails. */
function BarrierIcon() {
  return (
    <svg width="58" height="18" viewBox="0 0 58 18" aria-hidden="true">
      <path d="M8 2v15M50 2v15" stroke="#aebdf3" strokeWidth="4" strokeLinecap="round" />
      <rect x="2" y="3" width="54" height="9" rx="3" fill="#ffd25e" stroke="#3b6cf6" strokeWidth="2" />
      <path d="M14 12l6-9M27 12l6-9M40 12l6-9" stroke="#fff" strokeWidth="4" />
    </svg>
  );
}

/** After a fall: one free « Continuer » (no heart, nothing to pay), or the end. It ends by itself after a while. */
function ContinueSheet({ cause, distance, reduced, paused, onContinue, onEnd }) {
  const { t } = useTranslation('madar');
  const [left, setLeft] = useState(CONTINUE_S);
  const end = useRef(onEnd);
  end.current = onEnd;
  useEffect(() => {
    if (paused) return undefined;
    if (left <= 0) {
      end.current();
      return undefined;
    }
    const id = setTimeout(() => setLeft((x) => x - 1), 1000);
    return () => clearTimeout(id);
  }, [left, paused]);
  return (
    <Sheet labelledBy="runner-continue-title" tone="danger" onEscape={onEnd} data-runner-continue>
      <div className="flex items-center gap-3">
        <ZeroFace mood="hurt" size={84} className={reduced ? '' : 'mg-shake'} />
        <div className="min-w-0 flex-1">
          <h2 id="runner-continue-title" className="text-[27px] font-black leading-tight">{t(`odd.crash.${cause ?? 'train'}`)}</h2>
          <p className="mt-1 text-[15px] font-bold text-[#5c6689]">{t('odd.crash.subtitle', { m: formatScore(distance) })}</p>
        </div>
      </div>
      <div className="mt-5 space-y-3">
        <button type="button" className={primaryBtn} onClick={onContinue} data-action="continue" data-autofocus>
          <Play size={22} aria-hidden="true" /> {t('odd.crash.continue')}
          <span className="mg-tag mg-tag--leaf !text-[12px]">{t('sniper.free')}</span>
          <span className="mg-num ms-auto text-[16px] font-black text-[#2a50c8]" dir="ltr">{left}</span>
        </button>
        <button type="button" className={secondaryBtn} onClick={onEnd} data-action="end">
          <Flag size={16} aria-hidden="true" /> {t('crash.end')}
        </button>
      </div>
      <p className="mt-4 text-center text-[13px] font-bold text-[#5c6689]">{t('odd.crash.once')}</p>
    </Sheet>
  );
}

export default RunnerBoard;
