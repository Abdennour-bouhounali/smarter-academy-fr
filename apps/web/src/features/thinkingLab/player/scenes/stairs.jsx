/**
 * THE SCENE FAMILY « stairs » (THINKING_LAB.md « Voiced challenges ») — a staircase of unit cubes for the school play's
 * decor: step k is a column of k cubes. Drawn LARGE for a small case (4 to 6 steps) so every cube can be counted; a
 * second staircase of another colour (pink) that his hand RETURNS and DRAGS until it locks onto the first: the two
 * make a rectangle `size` by `size + 1`, whose sides label themselves. For the big n of the statement the two are drawn
 * as smooth blocks with « … ».
 * Settings (`voiced.scene.props`): n (the steps of the real staircase), small (the steps of the small one, default 5).
 *
 *   do('reset', { size, built = 0, count = false })   a small staircase of `size` steps, `built` of them standing
 *   do('build', { to })                     steps added one by one, cube by cube, up to `to`
 *   do('count', { on })                     the cube counter (and the running totals under the steps)
 *   do('square', { on })                    the size × size square around the staircase, dashed
 *   do('cut')                               the square cut along its diagonal: the cubes it cuts, and size × size ÷ 2
 *   do('twin', { on, locked = false })      the pink staircase, at its place aside (or already locked on top)
 *   do('fit')                               the pink staircase turns over and slides onto the blue one
 *   do('sides', { on }) · do('total', { on }) · do('half', { on })   the rectangle's sides · its cubes · one half
 *   do('big', { on })                       the real staircase of n steps, smooth (with the twin, sides, total if on)
 *   do('mark', { what: 'last' | 'first' | 'diag' | 'rect', on })    that thing pulses
 *   act('build', { upto })                  HE touches the place of the next step, until `upto` steps stand
 *   act('cut', { miss })                    HE drags the scissors from one corner of the square to the opposite one
 *   act('fit', { flip, miss, right })       HE turns the pink staircase over (« ↻ Retourner ») and drags it onto the
 *                                           blue one: `flip` is said when he drops it there unturned, `right` when it locks
 * Every `do` takes `instant: true` (no animation, at once). Unknown names resolve quietly. `settle(act, args)` leaves
 * the scene as his finished gesture left it. The search's sandbox (`voiced.search.sandbox`: { steps, title, done })
 * lets him lay the last step of a small staircase of `steps` steps and read the counter, no more.
 */
import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import './stairs.css';

export const W = 396;
export const H = 640;
export const FLOOR = 540;
export const X0 = 40;
const NEAR = 34;

const realSleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** The geometry of a small staircase of `size` steps: the cube's side, the twin's place aside, its place on top. */
export function geometry(size) {
  const m = Math.max(1, Number(size) || 5);
  const c = Math.min(44, Math.floor(200 / m));
  return {
    m,
    c,
    start: { x: W - 16 - m * c, y: 96 },
    target: { x: X0, y: FLOOR - (m + 1) * c },
  };
}

/** The numbers of the scene, read from its settings. */
export function stairsNumbers(props = {}) {
  const n = Number(props.n ?? 20);
  const small = Number(props.small ?? 5);
  return { n, small };
}

const tri = (k) => (k * (k + 1)) / 2;
export const frDecimal = (x) => String(x).replace('.', ',');

/**
 * The scene's truth, with no React: what is drawn (`view()`), the actions and the acts. `onChange(view)` is told each
 * change. Exported for the tests.
 */
export function createStairs({ props, onChange = () => {}, fx = () => {}, onFull = () => {}, sleep = realSleep }) {
  const k = stairsNumbers(props);
  const fresh = (size = k.small) => ({
    size,
    built: 0,
    cubes: 0,
    count: false,
    square: false,
    cut: false,
    knife: null,
    twin: false,
    tx: 0,
    ty: 0,
    flip: false,
    locked: false,
    sides: false,
    total: false,
    half: false,
    big: false,
    marks: {},
    mode: null,
    busy: false,
    drop: 0,
  });
  let s = { ...fresh(), gen: 0 };
  let onDone = null;
  let sandboxSteps = 0;
  let args = {};
  let ctx = {};
  const g = () => geometry(s.size);
  const view = () => ({ ...s, marks: { ...s.marks }, geo: g(), n: k.n });
  const emit = () => onChange(view());
  const pause = (ms, instant) => (instant ? Promise.resolve() : sleep(ms));

  function reset({ size = k.small, built = 0, count = false } = {}) {
    const gen = s.gen + 1;
    s = { ...fresh(Math.max(1, Number(size) || k.small)), gen };
    s.built = Math.min(s.size, Math.max(0, Number(built) || 0));
    s.cubes = tri(s.built);
    s.count = Boolean(count);
  }

  function placeTwin(at) {
    s.tx = at.x;
    s.ty = at.y;
  }

  /** One step more, cube after cube. */
  async function step({ instant = false } = {}) {
    if (s.built >= s.size) return;
    const { gen } = s;
    s.built += 1;
    s.drop = 0;
    for (let i = 1; i <= s.built; i += 1) {
      s.drop = i;
      s.cubes = tri(s.built - 1) + i;
      emit();
      if (!instant) fx('up');
      await pause(170, instant);
      if (gen !== s.gen) return;
    }
    s.drop = 0;
    emit();
    await pause(260, instant);
  }

  const actions = {
    reset: (a) => {
      reset(a);
      emit();
    },
    build: async ({ to, instant = false } = {}) => {
      const upto = Math.min(s.size, Math.max(0, Number(to) || 0));
      if (upto <= s.built) {
        s.built = upto;
        s.cubes = tri(upto);
        emit();
        return;
      }
      const { gen } = s;
      while (s.built < upto && gen === s.gen) await step({ instant });
    },
    count: ({ on } = {}) => {
      s.count = Boolean(on);
      emit();
    },
    square: ({ on } = {}) => {
      s.square = Boolean(on);
      if (!on) s.cut = false;
      emit();
    },
    cut: async ({ instant = false } = {}) => {
      s.square = true;
      s.knife = null;
      s.cut = true;
      emit();
      if (!instant) fx('down');
      await pause(700, instant);
    },
    twin: ({ on, locked = false } = {}) => {
      s.twin = Boolean(on);
      s.locked = Boolean(on && locked);
      s.flip = s.locked;
      placeTwin(s.locked ? g().target : g().start);
      emit();
    },
    fit: async ({ instant = false } = {}) => {
      s.twin = true;
      s.flip = true;
      emit();
      await pause(600, instant);
      placeTwin(g().target);
      s.locked = true;
      emit();
      if (!instant) fx('win');
      await pause(500, instant);
    },
    sides: ({ on } = {}) => {
      s.sides = Boolean(on);
      emit();
    },
    total: ({ on } = {}) => {
      s.total = Boolean(on);
      emit();
    },
    half: ({ on } = {}) => {
      s.half = Boolean(on);
      emit();
    },
    big: ({ on } = {}) => {
      s.big = Boolean(on);
      emit();
    },
    mark: ({ what, on } = {}) => {
      s.marks = { ...s.marks, [what]: Boolean(on) };
      emit();
    },
  };

  function finish() {
    s.mode = null;
    emit();
    const done = onDone;
    onDone = null;
    done?.();
  }

  /** He touches the place of step `i` (1-based): only the next one answers. */
  async function touchStep(i) {
    if (s.busy || Number(i) !== s.built + 1) return false;
    if (s.mode !== 'build' && s.mode !== 'sandbox') return false;
    s.busy = true;
    emit();
    await step();
    s.busy = false;
    if (s.mode === 'build' && s.built >= args.upto) finish();
    else {
      emit();
      if (s.mode === 'sandbox' && s.built >= s.size) onFull();
    }
    return true;
  }

  /** The scissors: he drags their tip to (x, y); `drop` says whether he let go on the opposite corner. */
  function knifeTo(x, y) {
    if (s.mode !== 'cut') return;
    s.knife = { x, y };
    emit();
  }
  async function knifeDrop() {
    if (s.mode !== 'cut' || !s.knife) return false;
    const { m, c } = g();
    const ok = Math.hypot(s.knife.x - (X0 + m * c), s.knife.y - (FLOOR - m * c)) <= NEAR;
    if (!ok) {
      s.knife = null;
      emit();
      fx('notyet');
      ctx.hush?.();
      if (args.miss) ctx.say?.(args.miss, 'bad');
      return false;
    }
    ctx.hush?.();
    s.mode = 'busy';
    await actions.cut({});
    finish();
    return true;
  }

  /** The pink staircase: turned over · dragged to (x, y) (its box's top-left corner) · let go. */
  function flipTwin() {
    if (s.mode !== 'fit' || s.locked) return;
    s.flip = !s.flip;
    emit();
    fx('tap');
  }
  function dragTwin(x, y) {
    if (s.mode !== 'fit' || s.locked) return;
    s.tx = Math.max(-40, Math.min(W - 40, x));
    s.ty = Math.max(40, Math.min(H - 60, y));
    emit();
  }
  async function dropTwin() {
    if (s.mode !== 'fit' || s.locked) return 'none';
    const { target, start } = g();
    const near = Math.abs(s.tx - target.x) <= NEAR && Math.abs(s.ty - target.y) <= NEAR;
    if (!near) return 'free';
    ctx.hush?.();
    if (!s.flip) {
      placeTwin(start);
      emit();
      fx('notyet');
      if (args.flip) ctx.say?.(args.flip, 'bad');
      return 'flip';
    }
    placeTwin(target);
    s.locked = true;
    s.mode = 'busy';
    emit();
    fx('win');
    await (args.right ? ctx.say?.(args.right, 'good') : null);
    finish();
    return 'locked';
  }

  const ask = (mode, a, c, label) =>
    new Promise((resolve) => {
      args = a;
      ctx = c;
      s.mode = mode;
      onDone = resolve;
      c.zone?.({ kind: 'label', text: label });
      emit();
    });

  const acts = {
    build: (a = {}, c = {}) => {
      const upto = Math.min(s.size, Number(a.upto) || s.built + 1);
      if (s.built >= upto) return Promise.resolve();
      return ask('build', { ...a, upto }, c, 'Touche la place de la marche suivante, dans le décor à gauche.');
    },
    cut: (a = {}, c = {}) => {
      s.square = true;
      s.cut = false;
      return ask('cut', a, c, 'Fais glisser les ciseaux jusqu’au coin opposé du carré.');
    },
    fit: (a = {}, c = {}) => {
      if (!s.twin) actions.twin({ on: true });
      if (s.locked) return Promise.resolve();
      return ask('fit', a, c, 'Retourne l’escalier rose, puis fais-le glisser sur le bleu.');
    },
  };

  return {
    numbers: k,
    view,
    touchStep,
    knifeTo,
    knifeDrop,
    flipTwin,
    dragTwin,
    dropTwin,
    do: (name, a = {}) => (actions[name] ? Promise.resolve(actions[name](a ?? {})).then(() => undefined) : Promise.resolve()),
    act: (name, a, c) => (acts[name] ? acts[name](a ?? {}, c ?? {}) : Promise.resolve()),
    settle: (name, a = {}) => {
      s.mode = null;
      onDone = null;
      s.knife = null;
      if (name === 'build') {
        s.built = Math.min(s.size, Math.max(s.built, Number(a.upto) || 0));
        s.cubes = tri(s.built);
        s.count = true;
      }
      if (name === 'cut') {
        s.square = true;
        s.cut = true;
      }
      if (name === 'fit') {
        s.twin = true;
        s.flip = true;
        s.locked = true;
        placeTwin(g().target);
      }
      emit();
      return Promise.resolve();
    },
    stop: () => {
      onDone = null;
      if (sandboxSteps) reset({ size: sandboxSteps, built: sandboxSteps - 1, count: true });
      else reset({});
      if (sandboxSteps) s.mode = 'sandbox';
      emit();
      return Promise.resolve();
    },
    /** The sandbox: a staircase of `steps` steps, all but the last standing, its counter on. */
    sandbox: (steps) => {
      const m = Number(steps) || 4;
      sandboxSteps = m;
      if (s.size !== m || s.big || s.twin || s.square || s.sides) reset({ size: m, built: m - 1, count: true });
      s.count = true;
      if (!s.mode) s.mode = 'sandbox';
      emit();
    },
    /** The sandbox's « ＋ »: one step more. Resolves true when the last step has landed. */
    more: async () => {
      if (s.mode !== 'sandbox' || s.busy || s.built >= s.size) return false;
      await touchStep(s.built + 1);
      return s.built >= s.size;
    },
    unsandbox: () => {
      sandboxSteps = 0;
      if (s.mode === 'sandbox') {
        s.mode = null;
        emit();
      }
    },
    dispose: () => {
      s.gen += 1;
      onDone = null;
    },
  };
}

// ── drawing ──

const BLUE = { fill: '#d8e3ff', stroke: '#3b6cf6', ink: '#2a50c8' };
const PINK = { fill: '#ffd9e8', stroke: '#e86fa3', ink: '#b8386f' };

/** The blue staircase's cubes: step i (0-based) is a column of i + 1 cubes; the step being laid shows `drop` of them. */
function Cubes({ c, built, drop, cls = '' }) {
  const out = [];
  for (let i = 0; i < built; i += 1) {
    const h = i === built - 1 && drop ? drop : i + 1;
    for (let j = 0; j < h; j += 1) {
      const fresh = drop && i === built - 1 && j === h - 1;
      out.push(
        <rect key={`${i}-${j}`} className={`tlp-st-cube${fresh ? ' tlp-st-drop' : ''}${cls}`} x={X0 + i * c + 1.5} y={FLOOR - (j + 1) * c + 1.5} width={c - 3} height={c - 3} rx="4" fill={BLUE.fill} stroke={BLUE.stroke} strokeWidth="2.5" data-tl-cube />,
      );
    }
  }
  return <g data-tl-steps={built}>{out}</g>;
}

/** The smooth staircase of n steps, unit `u` px, its bottom-left corner at (x, y). */
function smoothPath(n, x, y, u) {
  let d = `M${x} ${y}`;
  for (let i = 0; i < n; i += 1) d += `V${y - (i + 1) * u}H${x + (i + 1) * u}`;
  return `${d}V${y}Z`;
}

function BigView({ v }) {
  const n = v.n;
  const u = Math.min(300 / n, 260 / (n + 1));
  const x = 46;
  const y = FLOOR;
  const wpx = n * u;
  const hpx = (n + 1) * u;
  const answer = (n * (n + 1)) / 2;
  return (
    <g data-tl-big={n}>
      <path d={smoothPath(n, x, y, u)} fill={BLUE.fill} stroke={BLUE.stroke} strokeWidth="3" strokeLinejoin="round" className={v.marks.last ? 'tlp-st-pulse' : undefined} />
      {[0, 1, 2].map((i) => (
        <rect key={i} x={x + i * u} y={y - (i + 1) * u} width={u} height={(i + 1) * u} fill="none" stroke={BLUE.stroke} strokeWidth="1.2" opacity=".7" />
      ))}
      <text className="tlp-st-dots" x={x + wpx * 0.46} y={y - hpx * 0.18} textAnchor="middle">…</text>
      {v.twin && (
        <g className="tlp-st-pop" data-tl-big-twin>
          <path d={smoothPath(n, x, y, u)} transform={`rotate(180 ${x + wpx / 2} ${y - hpx / 2})`} fill={PINK.fill} stroke={PINK.stroke} strokeWidth="3" strokeLinejoin="round" opacity={v.half ? 0.35 : 1} />
          <text className="tlp-st-dots" x={x + wpx * 0.56} y={y - hpx * 0.78} textAnchor="middle" fill={PINK.ink}>…</text>
        </g>
      )}
      {!v.sides && !v.twin && (
        <>
          <text className="tlp-st-cap" x={x + u / 2} y={y + 22} textAnchor="middle">1</text>
          <text className="tlp-st-cap" x={x + wpx - u / 2} y={y - wpx - 10} textAnchor="middle" data-tl-big-last>{n} cubes</text>
          <text className="tlp-st-capb" x={x + wpx / 2} y={y + 46} textAnchor="middle">{n} marches</text>
        </>
      )}
      {v.sides && (
        <g className="tlp-st-pop" data-tl-big-sides>
          <path d={`M${x} ${y + 14}v8H${x + wpx}v-8`} stroke="#7a6ff0" strokeWidth="3" fill="none" />
          <text className="tlp-st-side" x={x + wpx / 2} y={y + 44} textAnchor="middle">{n}</text>
          <path d={`M${x + wpx + 14} ${y}h8V${y - hpx}h-8`} stroke="#7a6ff0" strokeWidth="3" fill="none" />
          <text className="tlp-st-side" x={x + wpx + 30} y={y - hpx / 2 + 8}>{n + 1}</text>
        </g>
      )}
      {v.total && (
        <g className="tlp-st-pop" data-tl-big-total={answer}>
          <rect x="40" y="70" width="316" height="40" rx="14" fill="#fff" stroke="#3b6cf6" strokeWidth="3" />
          <text className="tlp-st-sum" x="198" y="97" textAnchor="middle">{n} × {n + 1} ÷ 2 = {answer}</text>
        </g>
      )}
    </g>
  );
}

function SmallView({ v, engine, svgRef }) {
  const { m, c, target } = v.geo;
  const top = FLOOR - m * c;
  const rectTop = FLOOR - (m + 1) * c;
  const toSvg = (e) => {
    const svg = svgRef.current;
    const ctm = svg?.getScreenCTM?.();
    if (!svg || !ctm) return null;
    const p = svg.createSVGPoint();
    p.x = e.clientX;
    p.y = e.clientY;
    return p.matrixTransform(ctm.inverse());
  };
  const drag = useRef(null);

  // the twin: drag by the body, the offset kept from the grab
  const grab = (e) => {
    if (v.mode !== 'fit' || v.locked) return;
    const p = toSvg(e);
    if (!p) return;
    e.preventDefault();
    drag.current = { what: 'twin', dx: p.x - v.tx, dy: p.y - v.ty };
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };
  const grabKnife = (e) => {
    if (v.mode !== 'cut') return;
    e.preventDefault();
    drag.current = { what: 'knife' };
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };
  const move = (e) => {
    const d = drag.current;
    if (!d) return;
    const p = toSvg(e);
    if (!p) return;
    if (d.what === 'twin') engine.dragTwin(p.x - d.dx, p.y - d.dy);
    else engine.knifeTo(p.x, p.y);
  };
  const up = () => {
    const d = drag.current;
    drag.current = null;
    if (!d) return;
    if (d.what === 'twin') engine.dropTwin();
    else engine.knifeDrop();
  };

  // the cubes of the twin, in its own box (m·c square): step i has i + 1 cubes standing; turned, the box turns 180°
  const twinCubes = [];
  for (let i = 0; i < m; i += 1) {
    for (let j = 0; j <= i; j += 1) {
      twinCubes.push(<rect key={`${i}-${j}`} x={i * c + 1.5} y={(m - j - 1) * c + 1.5} width={c - 3} height={c - 3} rx="4" fill={PINK.fill} stroke={PINK.stroke} strokeWidth="2.5" />);
    }
  }
  const box = m * c;
  const twinY = v.locked ? target.y : v.ty;
  const twinX = v.locked ? target.x : v.tx;
  const rectCubes = m * (m + 1);
  const ghosts = v.mode === 'build' || v.mode === 'sandbox';
  const knife = v.knife ?? { x: X0, y: FLOOR };

  return (
    <g onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
      <rect x="0" y="0" width={W} height={H} fill="transparent" />
      {/* the square of Sophie's first idea, dashed, around the staircase */}
      {v.square && (
        <g className="tlp-st-pop" data-tl-square={m}>
          {Array.from({ length: m }, (_, i) =>
            Array.from({ length: m }, (__, j) => (j > i ? <rect key={`${i}-${j}`} x={X0 + i * c + 1.5} y={FLOOR - (j + 1) * c + 1.5} width={c - 3} height={c - 3} rx="4" fill="#fff" stroke="#9fb3f5" strokeWidth="2" strokeDasharray="5 4" /> : null)),
          )}
        </g>
      )}
      <Cubes c={c} built={v.built} drop={v.drop} />
      {/* the places of the steps still to lay: only the next one answers */}
      {ghosts &&
        Array.from({ length: m - v.built }, (_, q) => {
          const i = v.built + q;
          const next = q === 0;
          return (
            <g key={i} className={`tlp-st-ghost${next ? ' next' : ''}`} data-tl-step={i + 1} onClick={next ? () => engine.touchStep(i + 1) : undefined}>
              <rect x={X0 + i * c + 2} y={FLOOR - (i + 1) * c + 2} width={c - 4} height={(i + 1) * c - 4} rx="6" />
              {next && <text x={X0 + i * c + c / 2} y={FLOOR - ((i + 1) * c) / 2 + 7} textAnchor="middle">＋</text>}
            </g>
          );
        })}
      {/* the cut along the diagonal: the cubes it cuts in two */}
      {v.cut && (
        <g className="tlp-st-pop" data-tl-cut={m}>
          {Array.from({ length: m }, (_, i) => (
            <path key={i} d={`M${X0 + i * c} ${FLOOR - i * c}L${X0 + (i + 1) * c} ${FLOOR - (i + 1) * c}H${X0 + i * c}Z`} fill="#ffd25e" opacity=".8" className="tlp-st-pulse" />
          ))}
          <line x1={X0} y1={FLOOR} x2={X0 + m * c} y2={top} stroke="#e86fa3" strokeWidth="4" strokeDasharray="9 6" />
          <rect x={X0 + m * c - 150} y={top - 58} width="190" height="38" rx="13" fill="#fff" stroke="#e86fa3" strokeWidth="3" />
          <text className="tlp-st-sum" x={X0 + m * c - 55} y={top - 32} textAnchor="middle" data-tl-half-square={frDecimal((m * m) / 2)}>{m} × {m} ÷ 2 = {frDecimal((m * m) / 2)}</text>
        </g>
      )}
      {v.mode === 'cut' && (
        <g data-tl-cut-live>
          <circle cx={X0 + m * c} cy={top} r="16" fill="#fff6d6" stroke="#f2b84b" strokeWidth="3" strokeDasharray="5 4" className="tlp-st-pulse" data-tl-cut-end />
          <line x1={X0} y1={FLOOR} x2={knife.x} y2={knife.y} stroke="#e86fa3" strokeWidth="4" strokeDasharray="9 6" />
          <g className="tlp-st-knife" data-tl-knife transform={`translate(${knife.x} ${knife.y})`} onPointerDown={grabKnife}>
            <circle r="24" fill="#fff" stroke="#e86fa3" strokeWidth="3.5" />
            <text y="9" textAnchor="middle" fontSize="26">✂</text>
          </g>
        </g>
      )}
      {/* the pink staircase */}
      {v.twin && (
        <g
          className={`tlp-st-twin${v.locked ? ' is-locked' : ''}${v.mode === 'fit' ? ' can' : ''}`}
          style={{ transform: `translate(${twinX}px, ${twinY}px)` }}
          data-tl-twin={v.locked ? 'locked' : v.flip ? 'turned' : 'upright'}
          onPointerDown={grab}
          opacity={v.half ? 0.3 : 1}
        >
          <g className={`tlp-st-turn${v.flip ? ' is-flip' : ''}`} style={{ transformOrigin: `${box / 2}px ${box / 2}px` }}>
            <rect x="0" y="0" width={box} height={box} fill="transparent" />
            {twinCubes}
          </g>
        </g>
      )}
      {v.mode === 'fit' && !v.locked && (
        <rect x={target.x} y={target.y} width={box} height={c} rx="6" fill="none" stroke="#e86fa3" strokeWidth="2.5" strokeDasharray="6 5" opacity=".6" data-tl-fit-target />
      )}
      {/* the rectangle's sides, its cubes, its half */}
      {v.sides && (
        <g className="tlp-st-pop" data-tl-sides={`${m}x${m + 1}`}>
          <path d={`M${X0} ${FLOOR + 12}v8H${X0 + m * c}v-8`} stroke="#7a6ff0" strokeWidth="3" fill="none" />
          <text className="tlp-st-side" x={X0 + (m * c) / 2} y={FLOOR + 44} textAnchor="middle">{m}</text>
          <path d={`M${X0 + m * c + 12} ${FLOOR}h8V${rectTop}h-8`} stroke="#7a6ff0" strokeWidth="3" fill="none" />
          <text className="tlp-st-side" x={X0 + m * c + 28} y={(FLOOR + rectTop) / 2 + 9}>{m + 1}</text>
        </g>
      )}
      {v.total && (
        <g className="tlp-st-pop" data-tl-total={rectCubes}>
          <rect x={X0 + 6} y={rectTop - 54} width={m * c + 40} height="40" rx="14" fill="#fff" stroke="#3b6cf6" strokeWidth="3" />
          <text className="tlp-st-sum" x={X0 + 26 + (m * c) / 2} y={rectTop - 27} textAnchor="middle">
            {v.half ? `${m} × ${m + 1} ÷ 2 = ${rectCubes / 2}` : `${m} × ${m + 1} = ${rectCubes} cubes`}
          </text>
        </g>
      )}
      {/* the running totals, under the steps */}
      {v.count && v.built > 0 && !v.sides && (
        <g data-tl-totals>
          {Array.from({ length: v.built }, (_, i) => (
            <text key={i} className="tlp-st-run" x={X0 + i * c + c / 2} y={FLOOR + 26} textAnchor="middle">{i === v.built - 1 ? v.cubes : tri(i + 1)}</text>
          ))}
        </g>
      )}
      {(v.marks.last || v.marks.first) && v.built > 0 && (
        <rect className="tlp-st-pulse" x={X0 + (v.marks.last ? v.built - 1 : 0) * c - 3} y={FLOOR - (v.marks.last ? v.built : 1) * c - 3} width={c + 6} height={(v.marks.last ? v.built : 1) * c + 6} rx="8" fill="none" stroke="#ffd25e" strokeWidth="5" />
      )}
    </g>
  );
}

export const Scene = forwardRef(function StairsScene({ props, sandbox, say, hush, fx }, ref) {
  const fxRef = useRef(fx);
  fxRef.current = fx;
  const [v, setV] = useState(null);
  const doneRef = useRef(null);
  doneRef.current = sandbox?.done ? () => say?.(sandbox.done) : null;
  const [engine] = useState(() => createStairs({ props, onChange: (x) => setV(x), fx: (n) => fxRef.current?.(n), onFull: () => doneRef.current?.() }));
  const svgRef = useRef(null);
  useEffect(() => () => engine.dispose(), [engine]);
  useImperativeHandle(ref, () => ({ do: engine.do, act: engine.act, settle: engine.settle, stop: engine.stop }), [engine]);

  const steps = Number(sandbox?.steps ?? 0);
  useEffect(() => {
    if (steps) engine.sandbox(steps);
    else engine.unsandbox();
  }, [engine, steps]);

  const view = v ?? engine.view();
  const [busy, setBusy] = useState(false);
  const played = steps > 0 && view.built >= steps && view.size === steps;
  const more = async () => {
    if (busy) return;
    hush?.();
    setBusy(true);
    await engine.more(); // the last step tells `onFull`, whether laid here or by a touch on the scene
    setBusy(false);
  };

  const turnBtn = view.twin && !view.locked && view.mode === 'fit';
  const box = view.geo.m * view.geo.c;
  const cls = ['tlp-st-stage', view.mode && `is-${view.mode}`, view.marks.rect && 'tlp-st-lit'].filter(Boolean).join(' ');
  return (
    <>
      <div className="tlp-st-sky" />
      <div className={cls} data-tl-scene="stairs" data-tl-size={view.geo.m} data-tl-built={view.built} data-tl-cubes={view.cubes} data-tl-mode={view.mode ?? ''} data-tl-view={view.big ? 'big' : 'small'}>
        <svg ref={svgRef} viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
          {/* the decor: a pale stage curtain and its floor */}
          <path d="M0 0H396V34Q330 58 264 34T132 34T0 34Z" fill="#efe6ff" />
          <path d="M0 0V200Q20 120 26 40L40 0Z" fill="#f3ecff" />
          <path d="M396 0V200Q376 120 370 40L356 0Z" fill="#f3ecff" />
          <rect x="16" y="12" width="150" height="34" rx="12" fill="#fff" stroke="#16203d" strokeWidth="3" />
          <text x="91" y="35" textAnchor="middle" fontSize="16" fontWeight="700" fill="#16203d" letterSpacing="2">LE DÉCOR</text>
          {view.count && !view.big && (
            <g data-tl-count={view.cubes}>
              <rect x="226" y="12" width="154" height="34" rx="17" fill="#ffd25e" stroke="#16203d" strokeWidth="3" />
              <text x="303" y="35" textAnchor="middle" fontSize="16" fontWeight="700" fill="#16203d">{view.cubes} {view.cubes > 1 ? 'cubes' : 'cube'}</text>
            </g>
          )}
          <rect x="12" y={FLOOR} width="372" height={H - FLOOR} fill="#f7ecdf" />
          <line x1="12" y1={FLOOR} x2="384" y2={FLOOR} stroke="#16203d" strokeWidth="4" strokeLinecap="round" />
          {view.big ? <BigView v={view} /> : <SmallView v={view} engine={engine} svgRef={svgRef} />}
          {!view.big && !view.sides && (
            <text className="tlp-st-capb" x={X0 + box / 2} y={FLOOR + 62} textAnchor="middle">
              {view.geo.m} marches
            </text>
          )}
        </svg>
        {turnBtn && (
          <div className="tlp-st-ctl" style={{ left: Math.min(W - 150, Math.max(8, view.tx + box / 2 - 70)), top: Math.max(50, view.ty - 52) }}>
            <button type="button" className="tlp-btn" data-tl-flip onClick={() => engine.flipTwin()}>↻ Retourner</button>
          </div>
        )}
      </div>
      {sandbox && (
        <div className="tlp-card tlp-play tlp-pop" style={{ left: 430, top: 566, zIndex: 3 }} data-tl-sandbox>
          <h3>{sandbox.title}</h3>
          <div className="row">
            <button type="button" className="tlp-btn" data-tl-more disabled={busy || played || view.mode !== 'sandbox'} onClick={more}>＋ La marche suivante</button>
            <button type="button" className="tlp-btn" title="Recommencer" aria-label="Recommencer" disabled={busy} onClick={() => { hush?.(); fx?.('tap'); engine.stop(); }}>↺</button>
          </div>
          <p>{played ? `${steps} marches : regarde le compteur. La suite se trouve en réfléchissant.` : 'Pose la marche, cube après cube, et regarde le compteur.'}</p>
        </div>
      )}
    </>
  );
});
