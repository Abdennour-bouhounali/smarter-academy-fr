/**
 * THE SCENE FAMILY « scale » (THINKING_LAB.md « Voiced challenges ») — a two-pan balance with no weights, and a row of
 * numbered balls on a table below it. ONE ball is a little heavier. His hand DRAGS a ball onto the left pan, the right
 * pan or back to the table (a tap cycles table → left → right → table), then presses « Peser »: the beam tips or stays
 * level, the balls that weighing clears fade out, a counter counts the weighings. Pans holding a different number of
 * balls are refused with their own line (the balls look alike: only equal numbers say something).
 *
 * Who hides the heavy ball:
 *   - the SANDBOX (and `reset { honest: true }`): a ball drawn at random, the beam tells the truth;
 *   - everything else: an ADVERSARY. No ball is chosen; the scene keeps the suspects consistent with every weighing
 *     made, and answers each weighing with the outcome that leaves the MOST suspects (ties: level, then left, then
 *     right). « À coup sûr » made visible: a bad strategy really costs more weighings.
 *
 * Settings (`voiced.scene.props`): n (the story's number of balls).
 *
 *   do('reset', { n = props.n, honest = false })   n balls on the table, all suspect, no weighing yet
 *   do('put', { ball, to: 'L' | 'R' | 'T' })        ball number `ball` (1…n) moves to a pan or back to the table
 *   do('weigh')                                     the weighing of what is on the pans (an invalid one changes nothing)
 *   do('back')                                      every ball back on the table, the beam level
 *   do('mark', { what: 'count' | 'pans' | 'table', on })   that thing pulses
 *   do('split', { on })                             the table's balls tinted in three equal heaps (thirds)
 *   act('weigh', { balls = 9, plan: 'halves' | 'thirds' | null, say: { unequal, empty, plan, found } })
 *                                                   HE weighs, against the adversary, until one suspect is left; with a
 *                                                   plan, each weighing must put on each pan ⌊s/2⌋ (halves) or ⌈s/3⌉
 *                                                   (thirds) suspects and no cleared ball — else `say.plan`
 *   act('once', { balls = 9, say: { unequal, empty, many } })   ONE weighing of his choice, against the adversary;
 *                                                   then `say.many` (there are always several suspects left)
 * Every `do` takes `instant: true`. Unknown names resolve quietly. `settle(act, args)` leaves the scene as his finished
 * gesture left it (the plan played the canonical way). The sandbox (`voiced.search.sandbox`: { balls, weighings,
 * title, text, done, unequal, empty }) gives him `balls` balls, an honest scale and `weighings` weighings.
 */
import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import './scale.css';

export const BOX = { w: 396, h: 640 };
const PIVOT = { x: 198, y: 104 };
const ARM = 120;
const HANG = 122;
const TILT = 24; // px the pan goes down (or up) when the beam tips
const TABLE = 404;

const realSleep = (ms) => new Promise((r) => setTimeout(r, ms));
const SIDES = ['T', 'L', 'R'];

/** Ball size by the number on the table. */
export function ballSize(n) {
  if (n <= 9) return 34;
  if (n <= 27) return 28;
  return 18;
}

/** Where ball i (0-based) sits: on the table (its own slot), or on a pan (`k`-th ball of that pan). */
export function layout(view) {
  const { n, at, tilt } = view;
  const d = ballSize(n);
  const cols = Math.min(n, 9);
  const gap = n > 27 ? 4 : 8;
  const step = d + gap;
  const x0 = BOX.w / 2 - ((cols - 1) * step) / 2;
  const out = [];
  const onPan = { L: 0, R: 0 };
  const panY = { L: PIVOT.y + HANG + tilt * TILT, R: PIVOT.y + HANG - tilt * TILT };
  const panX = { L: PIVOT.x - ARM, R: PIVOT.x + ARM };
  const perRow = Math.max(1, Math.floor(124 / (d + 3)));
  for (let i = 0; i < n; i += 1) {
    if (at[i] === 'T') {
      const r = Math.floor(i / cols);
      const c = i % cols;
      out.push({ x: x0 + c * step, y: TABLE + 34 + r * step, d });
    } else {
      const side = at[i];
      const k = onPan[side];
      onPan[side] += 1;
      const row = Math.floor(k / perRow);
      const col = k % perRow;
      const inRow = perRow;
      out.push({ x: panX[side] + (col - (inRow - 1) / 2) * (d + 3), y: panY[side] - 6 - d / 2 - row * (d + 1), d });
    }
  }
  return out;
}

/**
 * The scene's truth, with no React. `onChange(view)` is told each change; `random` draws the honest heavy ball.
 * Exported for the tests.
 */
export function createScale({ props = {}, onChange = () => {}, fx = () => {}, sleep = realSleep, random = Math.random }) {
  const start = Math.max(1, Number(props.n ?? 9) || 9);
  const s = {
    n: start, at: [], sus: [], heavy: null, honest: false, count: 0, tilt: 0, result: null, found: null,
    mode: null, plan: null, busy: false, marks: {}, split: false, max: 0, gen: 0, hop: 0,
  };
  let act = null; // { args, ctx, resolve }
  let box = null; // the sandbox's settings
  let talk = {}; // the sandbox's voice: { say, hush }

  const view = () => ({ ...s, at: s.at.slice(), sus: s.sus.slice(), marks: { ...s.marks }, suspects: s.sus.filter(Boolean).length });
  const emit = () => onChange(view());
  const pause = (ms, instant) => (instant ? Promise.resolve() : sleep(ms));

  function set(n, honest = false) {
    s.gen += 1;
    s.n = Math.max(1, Number(n) || start);
    s.at = Array(s.n).fill('T');
    s.sus = Array(s.n).fill(true);
    s.honest = Boolean(honest);
    s.heavy = s.honest ? Math.min(s.n - 1, Math.floor(random() * s.n)) : null;
    s.count = 0;
    s.tilt = 0;
    s.result = null;
    s.found = null;
    s.busy = false;
  }
  set(start);

  const on = (side) => s.at.map((a, i) => (a === side ? i : -1)).filter((i) => i >= 0);
  const suspectsOf = (list) => list.filter((i) => s.sus[i]);

  /** Is this weighing allowed? → null, or the reason: 'empty' | 'unequal' | 'plan'. */
  function refusal(plan = s.plan) {
    const L = on('L');
    const R = on('R');
    if (!L.length || !R.length) return 'empty';
    if (L.length !== R.length) return 'unequal';
    if (plan) {
      const left = s.sus.filter(Boolean).length;
      const want = plan === 'halves' ? Math.floor(left / 2) : Math.ceil(left / 3);
      if (suspectsOf(L).length !== want || suspectsOf(R).length !== want || suspectsOf(L).length !== L.length || suspectsOf(R).length !== R.length) return 'plan';
    }
    return null;
  }

  /** The weighing itself: the outcome, the suspects left. Returns the outcome 'L' | 'R' | 'level'. */
  function outcome() {
    const groups = { level: suspectsOf(on('T')), L: suspectsOf(on('L')), R: suspectsOf(on('R')) };
    let pick;
    if (s.honest) pick = s.at[s.heavy] === 'T' ? 'level' : s.at[s.heavy];
    else pick = ['level', 'L', 'R'].reduce((best, k) => (groups[k].length > groups[best].length ? k : best), 'level');
    const keep = new Set(groups[pick]);
    s.sus = s.sus.map((_, i) => keep.has(i));
    s.count += 1;
    s.result = pick;
    s.tilt = pick === 'L' ? 1 : pick === 'R' ? -1 : 0;
    const left = s.sus.map((x, i) => (x ? i : -1)).filter((i) => i >= 0);
    if (left.length === 1) s.found = left[0] + 1;
    return pick;
  }

  /** Weigh what is on the pans: the beam moves, the cleared balls fade, then (not found) every ball comes back. */
  async function weigh({ instant = false } = {}) {
    if (refusal(null) || s.found) return null;
    const { gen } = s;
    const pick = outcome();
    s.busy = !instant;
    emit();
    if (!instant) fx(pick === 'level' ? 'tap' : 'down');
    await pause(1300, instant);
    if (gen !== s.gen) return pick;
    if (s.found) {
      s.busy = false;
      emit();
      if (!instant) fx('win');
      return pick;
    }
    s.at = s.at.map(() => 'T');
    s.tilt = 0;
    s.busy = false;
    s.hop += 1;
    emit();
    await pause(450, instant);
    return pick;
  }

  /** Play a plan the canonical way (the lowest-numbered suspects on the left, the next on the right) to the end. */
  async function autoplay(plan, instant) {
    for (let guard = 0; guard < 12 && !s.found; guard += 1) {
      const sus = s.sus.map((x, i) => (x ? i : -1)).filter((i) => i >= 0);
      const want = plan === 'halves' ? Math.floor(sus.length / 2) : Math.ceil(sus.length / 3);
      s.at = s.at.map(() => 'T');
      sus.slice(0, want).forEach((i) => (s.at[i] = 'L'));
      sus.slice(want, 2 * want).forEach((i) => (s.at[i] = 'R'));
      emit();
      await pause(500, instant);
      await weigh({ instant });
    }
  }

  const actions = {
    reset: ({ n = start, honest = false } = {}) => {
      set(n, honest);
      if (!act) s.mode = null; // a script's reset ends the sandbox's play (the presentation replayed from the search)
      emit();
    },
    put: async ({ ball, to = 'T', instant = false } = {}) => {
      const i = Number(ball) - 1;
      if (!(i >= 0 && i < s.n) || !SIDES.includes(to)) return;
      s.at[i] = to;
      s.result = null;
      s.tilt = 0;
      emit();
      if (!instant) fx('tap');
      await pause(450, instant);
    },
    weigh: (args = {}) => weigh(args),
    back: () => {
      s.at = s.at.map(() => 'T');
      s.tilt = 0;
      s.result = null;
      emit();
    },
    mark: ({ what, on: lit } = {}) => {
      s.marks = { ...s.marks, [what]: Boolean(lit) };
      emit();
    },
    split: ({ on: lit } = {}) => {
      s.split = Boolean(lit);
      emit();
    },
    auto: ({ plan = 'thirds', n = 9, instant = false } = {}) => {
      set(n);
      emit();
      return autoplay(plan, instant);
    },
  };

  const voice = () => (act ? act.ctx : talk);
  const line = (what) => (act ? act.args.say?.[what] : box?.[what]);

  /** A ball goes to a place (his drag), or to the next place (his tap). */
  function move(ball, to) {
    if (!s.mode || s.busy || s.found) return;
    if (s.mode === 'sandbox' && s.count >= s.max) return;
    const i = Number(ball) - 1;
    if (!(i >= 0 && i < s.n)) return;
    const next = to ?? SIDES[(SIDES.indexOf(s.at[i]) + 1) % 3];
    if (!SIDES.includes(next) || next === s.at[i]) return;
    s.at[i] = next;
    s.result = null;
    s.tilt = 0;
    s.hop += 1;
    emit();
    fx('tap');
  }

  /** Every ball back on the table (his « ↺ »). */
  function clear() {
    if (!s.mode || s.busy || s.found) return;
    s.at = s.at.map(() => 'T');
    s.result = null;
    s.tilt = 0;
    emit();
  }

  /** He presses « Peser ». */
  async function press() {
    if (!s.mode || s.busy || s.found) return;
    if (s.mode === 'sandbox' && s.count >= s.max) return;
    const v = voice();
    v.hush?.();
    const why = refusal(s.mode === 'weigh' ? s.plan : null);
    if (why) {
      const id = line(why);
      if (id) v.say?.(id, 'bad');
      else fx('tap');
      return;
    }
    const mode = s.mode;
    await weigh();
    if (mode === 'once') {
      s.mode = null;
      emit();
      const done = act;
      act = null;
      if (done?.args.say?.many) await done.ctx.say?.(done.args.say.many, 'good');
      done?.resolve();
      return;
    }
    if (mode === 'weigh' && s.found) {
      s.mode = null;
      emit();
      const done = act;
      act = null;
      if (done?.args.say?.found) await done.ctx.say?.(done.args.say.found, 'good');
      done?.resolve();
      return;
    }
    if (mode === 'sandbox' && s.found && box?.done) talk.say?.(box.done, 'good');
    emit();
  }

  const acts = {
    weigh: (args = {}, ctx = {}) =>
      new Promise((resolve) => {
        set(Number(args.balls) || 9);
        s.mode = 'weigh';
        s.plan = args.plan ?? null;
        act = { args, ctx, resolve };
        ctx.zone?.({ kind: 'label', text: 'Glisse les billes sur les plateaux, puis appuie sur « Peser ».' });
        emit();
      }),
    once: (args = {}, ctx = {}) =>
      new Promise((resolve) => {
        set(Number(args.balls) || 9);
        s.mode = 'once';
        s.plan = null;
        act = { args, ctx, resolve };
        ctx.zone?.({ kind: 'label', text: 'Une seule pesée : place les billes comme tu veux, puis « Peser ».' });
        emit();
      }),
  };

  function sandbox(spec, voiceOf = {}) {
    box = spec ?? null;
    talk = voiceOf;
    if (!box) {
      if (s.mode === 'sandbox') s.mode = null;
      emit();
      return;
    }
    set(Number(box.balls) || 3, true);
    s.mode = 'sandbox';
    s.max = Number(box.weighings) || 1;
    emit();
  }

  return {
    view,
    move,
    press,
    clear,
    sandbox,
    refusal,
    do: async (name, args = {}) => {
      if (actions[name]) await actions[name](args ?? {});
    },
    act: (name, args, ctx) => (acts[name] ? acts[name](args ?? {}, ctx ?? {}) : Promise.resolve()),
    settle: async (name, args = {}) => {
      act = null;
      s.mode = null;
      if (name === 'weigh') await actions.auto({ plan: args.plan ?? 'thirds', n: Number(args.balls) || 9, instant: true });
      if (name === 'once') {
        set(Number(args.balls) || 9);
        const third = Math.ceil(s.n / 3);
        s.at = s.at.map((_, i) => (i < third ? 'L' : i < 2 * third ? 'R' : 'T'));
        await weigh({ instant: true });
      }
      emit();
    },
    stop: async () => {
      act = null;
      s.marks = {};
      s.split = false;
      s.mode = null;
      if (box) sandbox(box, talk);
      else {
        set(start);
        emit();
      }
    },
    dispose: () => {
      s.gen += 1;
      act = null;
    },
  };
}

const plural = (n, one, many) => `${n} ${n > 1 ? many : one}`;
const RESULT = { L: 'Le plateau de gauche descend', R: 'Le plateau de droite descend', level: 'Équilibre' };
const THIRDS = ['#d8e3ff', '#ffe3c9', '#dff3e8'];

export const Scene = forwardRef(function ScaleScene({ props, sandbox, say, hush, fx }, ref) {
  const fxRef = useRef(fx);
  fxRef.current = fx;
  const sayRef = useRef({ say, hush });
  sayRef.current = { say, hush };
  const [v, setV] = useState(null);
  const [engine] = useState(() => createScale({ props, onChange: (x) => setV(x), fx: (n) => fxRef.current?.(n) }));
  useEffect(() => () => engine.dispose(), [engine]);
  useImperativeHandle(ref, () => ({ do: engine.do, act: engine.act, settle: engine.settle, stop: engine.stop }), [engine]);

  const spec = sandbox ?? null;
  const specKey = spec ? JSON.stringify(spec) : '';
  useEffect(() => {
    engine.sandbox(spec, {
      say: (...a) => sayRef.current.say?.(...a),
      hush: () => sayRef.current.hush?.(),
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [engine, specKey]);

  // ── his drag (a tap cycles the ball's place) ──
  const rootRef = useRef(null);
  const [drag, setDrag] = useState(null);
  const live = useRef(null);
  useEffect(() => () => live.current?.end(), []);
  const down = (e, ball) => {
    const st = engine.view();
    if (!st.mode || st.busy || st.found) return;
    e.preventDefault();
    const root = rootRef.current;
    const r = root?.getBoundingClientRect();
    const k = root && r && root.offsetWidth ? r.width / root.offsetWidth : 1;
    const K = Number.isFinite(k) && k > 0 ? k : 1;
    const local = (ev) => ({ x: (ev.clientX - (r?.left ?? 0)) / K - 4, y: (ev.clientY - (r?.top ?? 0)) / K - 4 });
    const x0 = e.clientX;
    const y0 = e.clientY;
    let moved = false;
    const move = (ev) => {
      if (!moved && Math.hypot(ev.clientX - x0, ev.clientY - y0) < 6) return;
      moved = true;
      setDrag({ ball, ...local(ev) });
    };
    const end = (ev) => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', end);
      live.current = null;
      setDrag(null);
      if (!ev || ev.type !== 'pointerup') return;
      sayRef.current.hush?.();
      if (!moved) return engine.move(ball);
      const el = typeof document !== 'undefined' ? document.elementFromPoint(ev.clientX, ev.clientY) : null;
      const pan = el?.closest?.('[data-tl-pan]');
      if (pan) return engine.move(ball, pan.getAttribute('data-tl-pan'));
      if (el?.closest?.('[data-tl-table]')) return engine.move(ball, 'T');
      return undefined;
    };
    live.current?.end();
    live.current = { end };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', end);
  };

  const view = v ?? engine.view();
  const spots = layout(view);
  const panL = { x: PIVOT.x - ARM, y: PIVOT.y + HANG + view.tilt * TILT };
  const panR = { x: PIVOT.x + ARM, y: PIVOT.y + HANG - view.tilt * TILT };
  const playing = Boolean(view.mode);
  const third = Math.ceil(view.n / 3);
  const sandboxDone = view.mode === 'sandbox' && (view.found || view.count >= view.max);

  const ANGLE = (Math.asin(TILT / ARM) * 180) / Math.PI;
  const swing = { transform: `rotate(${-view.tilt * ANGLE}deg)`, transformOrigin: `${PIVOT.x}px ${PIVOT.y}px` };
  const pan = (side) => {
    const x = PIVOT.x + (side === 'L' ? -ARM : ARM);
    const y = PIVOT.y + HANG;
    const dy = (side === 'L' ? 1 : -1) * view.tilt * TILT;
    return (
      <g className={`tlp-sc-pan${view.marks.pans ? ' is-marked' : ''}`} data-side={side} style={{ transform: `translateY(${dy}px)` }}>
        <line x1={x} y1={y - HANG} x2={x - 62} y2={y} stroke="#5c6689" strokeWidth="2" />
        <line x1={x} y1={y - HANG} x2={x + 62} y2={y} stroke="#5c6689" strokeWidth="2" />
        <path d={`M${x - 72} ${y}h144q-8 22-40 24h-64q-32-2-40-24z`} fill="#d8e3ff" stroke="#3b6cf6" strokeWidth="3.5" strokeLinejoin="round" />
        <circle cx={x} cy={y - HANG} r="5" fill="#3b6cf6" stroke="#16203d" strokeWidth="2" />
      </g>
    );
  };

  return (
    <>
      <div className="tlp-sc-sky" />
      <div
        ref={rootRef}
        className={`tlp-sc-room${playing ? ' is-playing' : ''}`}
        data-tl-scene="scale"
        data-tl-mode={view.mode ?? ''}
        data-tl-balls={view.n}
        data-tl-weighings={view.count}
        data-tl-suspects={view.suspects}
        data-tl-tilt={view.tilt > 0 ? 'L' : view.tilt < 0 ? 'R' : 'level'}
        data-tl-result={view.result ?? ''}
        data-tl-found={view.found ?? ''}
      >
        <svg viewBox={`0 0 ${BOX.w} ${BOX.h}`} aria-hidden="true">
          <g opacity=".5"><path d="M24 300q14-16 30-4t-6 26-24-22z" fill="#cfe9ea" /><path d="M350 290q16-10 26 4t-12 20-14-24z" fill="#ffe9b0" /></g>
          {/* the stand */}
          <path d={`M${PIVOT.x} ${PIVOT.y}V318`} stroke="#16203d" strokeWidth="9" strokeLinecap="round" />
          <path d={`M${PIVOT.x - 54} 332q54-30 108 0z`} fill="#efe9ff" stroke="#16203d" strokeWidth="3.5" strokeLinejoin="round" />
          {/* the beam */}
          <g className="tlp-sc-beam" style={swing}>
            <line x1={PIVOT.x - ARM} y1={PIVOT.y} x2={PIVOT.x + ARM} y2={PIVOT.y} stroke="#3b6cf6" strokeWidth="10" strokeLinecap="round" />
            <path d={`M${PIVOT.x} ${PIVOT.y}v-30`} stroke="#e86fa3" strokeWidth="4" strokeLinecap="round" />
          </g>
          <path d={`M${PIVOT.x - 14} ${PIVOT.y + 22}L${PIVOT.x} ${PIVOT.y - 2}L${PIVOT.x + 14} ${PIVOT.y + 22}z`} fill="#ffd25e" stroke="#16203d" strokeWidth="3" strokeLinejoin="round" />
          {pan('L')}
          {pan('R')}
          {/* the table */}
          <rect className={`tlp-sc-tablebrd${view.marks.table ? ' is-marked' : ''}`} x="10" y={TABLE} width={BOX.w - 20} height={BOX.h - TABLE - 12} rx="18" fill="#fff6e6" stroke="#c9a86a" strokeWidth="3" />
          <text x={BOX.w / 2} y={TABLE + 18} textAnchor="middle" fontSize="13" fontWeight="700" fill="#8a6d3b" letterSpacing="1.5">SUR LA TABLE</text>
        </svg>

        {/* the drop zones */}
        <div className="tlp-sc-drop" data-tl-pan="L" style={{ left: panL.x - 78, top: panL.y - 90, width: 156, height: 124 }} />
        <div className="tlp-sc-drop" data-tl-pan="R" style={{ left: panR.x - 78, top: panR.y - 90, width: 156, height: 124 }} />
        <div className="tlp-sc-drop" data-tl-table style={{ left: 10, top: TABLE, width: BOX.w - 20, height: BOX.h - TABLE - 12 }} />

        {/* the counters */}
        <div className={`tlp-sc-chip${view.marks.count ? ' is-marked' : ''}`} data-tl-count={view.count}>
          {plural(view.count, 'pesée', 'pesées')}
        </div>
        <div className="tlp-sc-chip sus" data-tl-suspect-count={view.suspects}>
          {view.found ? 'Trouvée !' : `${plural(view.suspects, 'suspecte', 'suspectes')}`}
        </div>
        {view.result && (
          <div key={`r${view.count}`} className={`tlp-sc-result${view.result === 'level' ? ' lv' : ''}`} data-tl-outcome={view.result}>
            {RESULT[view.result]}
          </div>
        )}

        {/* the balls */}
        {spots.map((p, i) => {
          const lifted = drag?.ball === i + 1;
          const tint = view.split && view.at[i] === 'T' ? THIRDS[Math.min(2, Math.floor(i / third))] : null;
          const cls = ['tlp-sc-ball', !view.sus[i] && 'out', view.found === i + 1 && 'heavy', lifted && 'lift', playing && 'can', p.d < 24 && 'small'].filter(Boolean).join(' ');
          const style = lifted
            ? { left: drag.x - p.d / 2, top: drag.y - p.d / 2, width: p.d, height: p.d }
            : { left: p.x - p.d / 2, top: p.y - p.d / 2, width: p.d, height: p.d, ...(tint ? { background: tint } : {}) };
          return (
            <div key={i} className={cls} style={style} data-tl-ball={i + 1} data-tl-at={view.at[i]} data-tl-suspect={view.sus[i] ? '1' : '0'} onPointerDown={(e) => down(e, i + 1)}>
              {p.d >= 24 ? i + 1 : ''}
            </div>
          );
        })}

        {playing && (
          <div className="tlp-sc-ctl">
            <button type="button" className="tlp-btn y" data-tl-weigh disabled={view.busy || Boolean(view.found) || sandboxDone} onClick={() => engine.press()}>⚖ Peser</button>
            <button type="button" className="tlp-btn" data-tl-clear title="Tout remettre sur la table" aria-label="Tout remettre sur la table" disabled={view.busy || Boolean(view.found)} onClick={() => engine.clear()}>↺</button>
          </div>
        )}
      </div>
      {sandbox && (
        <div className="tlp-card tlp-play tlp-pop" style={{ left: 430, top: 566, zIndex: 3 }} data-tl-sandbox>
          <h3>{sandbox.title}</h3>
          <div className="row">
            <button type="button" className="tlp-btn" data-tl-sandbox-again onClick={() => { hush?.(); fx?.('tap'); engine.sandbox(sandbox, sayRef.current); }}>↺ Une autre bille lourde</button>
          </div>
          <p>{view.found ? `C’est la bille ${view.found}. ${sandbox.after ?? ''}` : sandboxDone ? 'Plus de pesée : recommence avec ↺.' : (sandbox.text ?? 'Pose une bille sur chaque plateau, puis pèse.')}</p>
        </div>
      )}
    </>
  );
});
