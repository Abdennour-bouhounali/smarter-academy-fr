/**
 * THE SCENE FAMILY « shadow » (THINKING_LAB.md « Voiced challenges ») — a school's park at the end of an afternoon: a
 * tall tree one cannot climb, a vertical stick (a surveyor's « jalon ») planted on the lawn, a sun HE can move. The sun's
 * rays are parallel lines drawn across the sky; every shadow is computed from them, on ONE scale (metres → pixels), so
 * the two right triangles « object, shadow, ray » always have the same shape. Two lanes: the tree's line at the back,
 * the gravel path in front where the stick first stands; planted on the tree's line, the stick makes the nested figure
 * of Thalès (its shadow ends where the tree's ends).
 * Settings (`voiced.scene.props`): stick (the stick's height, cm), stickShadow (its shadow, m, at the statement's
 * moment), shadow (the tree's shadow, m, at that moment), who (the pupil), tree (the tree's name), park (the title).
 * The tree's height is COMPUTED here (stick × shadow ÷ stickShadow) and is written nowhere before HIS right factor.
 *
 *   do('reset', { sun = 0, stick = 1, rays = true, shadows = true, tape = false, tri = false })   a state at once
 *   do('show', { what: 'stick' | 'rays' | 'shadows' | 'triangles' | 'idea' | 'ratio', on = true })  a piece appears
 *   do('tape', { on: 'tree' | 'stick' | 'both', show = true })   the measuring tape unrolls on that shadow, its length
 *   do('sun', { to: 0 | 1 | 2 })               the sun goes low (0, the statement's moment) · higher (1) · highest (2);
 *                                              the shadows shorten or stretch with it, the ratio of the two stays
 *   do('plant', { at })                        the stick is planted on the tree's line, `at` metres from the trunk
 *   do('grow', { k })                          the small triangle, enlarged k times from the shared tip
 *   do('mark', { what: 'tree' | 'stick' | 'sun' | 'shadows' | 'tip', on })   that thing pulses
 *   do('data', { n })                          the givens: 1 the stick · 2 the rays and the shadows · 3 both tapes
 *   act('tape', { right?, wrong?, say?: { tree, stick } })   HE touches what can be measured: both shadows (the tape
 *                                              unrolls on each); touching the tree or the stick hears its own line
 *   act('sun', { visits = 2, idea?, ratio? })  HE moves the sun to `visits` other places; with `idea` a board reads the
 *                                              « difference » idea (stick + shadow − shadow) at each place, `ratio` the
 *                                              « how many times » (shadow ÷ shadow): the first changes, the second stays
 *   act('plant', { answer, low, high, right }) HE touches the lawn where to plant the stick so that its shadow ends at
 *                                              the tree's shadow's end; `low`: too near (wholly in the tree's shade),
 *                                              `high`: too far (its shadow goes past), `right` on `answer` (metres)
 *   act('grow', { answer, low, high, right })  HE chooses by how much to enlarge the small triangle; the scene draws
 *                                              HIS triangle; `right` when it covers the big one (`answer` = the ratio)
 * Every `do` takes `instant: true`. Unknown names resolve quietly. `settle(act, args)` leaves the scene as his finished
 * gesture left it. The search's sandbox (`voiced.search.sandbox`: { title, done }) lets him move the sun among its
 * three places, with NO number on screen (no tape away from the statement's moment): enough to see the shadows
 * change and the shapes stay, nothing to read the answer from.
 */
import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import './shadow.css';

const XT = 72; // the trunk
const RIGHT = 384; // the tree's shadow's end at the statement's moment
const FT = 404; // the tree's line (back)
const FJ = 452; // the gravel path (front)
const SUNS = [
  { x: 32, y: 150 },
  { x: 68, y: 104 },
  { x: 124, y: 72 },
];
const SUN_NAMES = ['Soleil bas', 'Soleil moyen', 'Soleil haut'];

const realSleep = (ms) => new Promise((r) => setTimeout(r, ms));
const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));
/** A length in French: « 1,5 », « 12 ». */
export const fr = (x) => String(Math.round(x * 100) / 100).replace('.', ',');

/** The numbers of the scene, read from its settings. */
export function shadowNumbers(props = {}) {
  const stickCm = Number(props.stick ?? 200);
  const s = stickCm / 100;
  const b = Number(props.stickShadow ?? 3);
  const L = Number(props.shadow ?? 12);
  const f0 = b / s; // metres of shadow per metre of height, at the statement's moment
  const H = (s * L) / b;
  const k = L / b;
  return {
    stickCm,
    s,
    b,
    L,
    H,
    k,
    F: [f0, (f0 * 2) / 3, f0 / 2],
    ppm: (RIGHT - XT) / L,
    spot0: 2,
    plantAt: L - b,
    maxF: Math.ceil(k) + 3,
    who: String(props.who ?? 'Inès'),
    tree: String(props.tree ?? 'peuplier'),
    park: String(props.park ?? 'Le parc du collège'),
  };
}

/** Where everything is drawn, for a view `v` (pure; exported for the tests). */
export function layout(k, v) {
  const P = k.ppm;
  const Lf = k.H * v.f;
  const bf = k.s * v.f;
  const planted = v.stick === 2;
  const lane = planted ? FT : FJ;
  const at = planted ? v.at : k.spot0;
  const jb = { x: XT + at * P, y: lane };
  return {
    P,
    Lf,
    bf,
    top: { x: XT, y: FT - k.H * P },
    tip: { x: XT + Lf * P, y: FT },
    jb,
    jt: { x: jb.x, y: lane - k.s * P },
    jtip: { x: jb.x + bf * P, y: lane },
    lane,
    at,
    // planted too near: its top is in the tree's shade, its own shadow is lost in the big one
    shaded: planted && at + bf < Lf - 1e-9,
    meets: planted && Math.abs(at + bf - Lf) < 1e-9,
    idea: k.s + Lf - bf,
    ratio: Lf / bf,
  };
}

const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - 2 * (1 - t) * (1 - t));

/**
 * The scene's truth, with no React: what is drawn (`view()`), the actions and the acts. `onChange(view)` is told each
 * change. Exported for the tests.
 */
export function createShadow({ props, onChange = () => {}, fx = () => {}, sleep = realSleep }) {
  const k = shadowNumbers(props);
  const blank = () => ({ sun: 0, f: k.F[0], stick: 0, at: k.spot0, rays: false, shadows: false, tri: false, tape: { tree: false, stick: false }, idea: false, ratio: false, grow: 0, marks: {}, mode: null, visited: [], picked: null, pop: null });
  const s = { ...blank(), sunGen: 0, pickGen: 0, hop: 0, seen: [] };
  let onTouch = null;
  let sand = null;
  const view = () => ({ ...s, tape: { ...s.tape }, marks: { ...s.marks }, visited: [...s.visited] });
  const emit = () => onChange(view());

  async function moveSun(to, instant = false) {
    const i = clamp(Math.round(Number(to) || 0), 0, 2);
    const from = s.f;
    const goal = k.F[i];
    s.sunGen += 1;
    const gen = s.sunGen;
    s.sun = i;
    if (instant || from === goal) {
      s.f = goal;
      emit();
      return;
    }
    fx(goal < from ? 'up' : 'down');
    const N = 14;
    for (let j = 1; j <= N; j += 1) {
      s.f = from + (goal - from) * ease(j / N);
      emit();
      await sleep(42);
      if (gen !== s.sunGen) return;
    }
    s.f = goal;
    emit();
  }

  function apply({ sun = 0, stick = 1, rays = true, shadows = true, tape = false, tri = false } = {}) {
    s.sunGen += 1;
    s.sun = clamp(Number(sun) || 0, 0, 2);
    s.f = k.F[s.sun];
    s.stick = Number(stick) || 0;
    s.at = k.spot0;
    s.rays = Boolean(rays);
    s.shadows = Boolean(shadows);
    s.tape = { tree: Boolean(tape), stick: Boolean(tape) };
    s.tri = Boolean(tri);
    s.grow = 0;
    s.idea = s.ratio = false;
    s.pop = null;
  }

  const actions = {
    reset: (args = {}) => {
      apply(args);
      emit();
    },
    show: ({ what, on = true } = {}) => {
      const yes = Boolean(on);
      if (what === 'stick') s.stick = yes ? Math.max(1, s.stick) : 0;
      else if (what === 'rays') s.rays = yes;
      else if (what === 'shadows') s.shadows = yes;
      else if (what === 'triangles') s.tri = yes;
      else if (what === 'idea') s.idea = yes;
      else if (what === 'ratio') s.ratio = yes;
      else return;
      s.pop = yes ? what : null;
      emit();
    },
    tape: async ({ on = 'both', show = true, instant = false } = {}) => {
      const yes = Boolean(show);
      if (on === 'tree' || on === 'both') s.tape.tree = yes;
      if (on === 'stick' || on === 'both') s.tape.stick = yes;
      s.pop = yes && !instant ? `tape-${on}` : null;
      emit();
      if (yes && !instant) {
        fx('tap');
        await sleep(700);
      }
    },
    sun: ({ to = 0, instant = false } = {}) => moveSun(to, instant),
    plant: async ({ at, instant = false } = {}) => {
      s.stick = 2;
      s.at = Number(at ?? k.plantAt);
      s.hop += 1;
      emit();
      if (!instant) {
        fx('tap');
        await sleep(400);
      }
    },
    grow: async ({ k: m = k.k, instant = false } = {}) => {
      s.grow = Math.max(0, Number(m) || 0);
      emit();
      if (!instant) await sleep(500);
    },
    mark: ({ what, on } = {}) => {
      s.marks = { ...s.marks, [what]: Boolean(on) };
      emit();
    },
    data: ({ n } = {}) => {
      const m = Number(n) || 0;
      if (m >= 1) s.stick = Math.max(1, s.stick);
      if (m >= 2) s.rays = s.shadows = true;
      if (m >= 3) s.tape = { tree: true, stick: true };
      emit();
    },
  };

  /** He touches something of the park: ('tape', what) · ('sun', i) · ('spot', metres) · ('factor', m). */
  function touch(kind, value) {
    onTouch?.(kind, value);
  }

  /** A pick act: his touch shows HIS choice; `right` resolves, the others hear their line and wait. */
  function picking(mode, args, ctx, place, label) {
    return new Promise((resolve) => {
      const answer = Number(args.answer);
      s.mode = mode;
      s.picked = null;
      ctx.zone?.({ kind: 'label', text: label });
      emit();
      onTouch = async (kind, value) => {
        if (kind !== (mode === 'plant' ? 'spot' : 'factor')) return;
        const n = Number(value);
        const mine = (s.pickGen += 1);
        ctx.hush?.(); // a new choice cuts what was said about the last one: it is HIS gesture
        place(n);
        s.picked = n;
        s.hop += 1;
        emit();
        fx('tap');
        const right = n === answer;
        const said = ctx.say?.(right ? args.right : n < answer ? args.low : args.high, right ? 'good' : 'bad');
        if (!right) return;
        s.mode = null;
        onTouch = null;
        emit();
        await said;
        if (mine === s.pickGen) resolve();
      };
    });
  }

  const acts = {
    tape: (args = {}, ctx = {}) =>
      new Promise((resolve) => {
        s.mode = 'tape';
        s.stick = Math.max(1, s.stick);
        s.rays = s.shadows = true;
        s.tape = { tree: false, stick: false };
        ctx.zone?.({ kind: 'label', text: 'Touche, dans le parc, ce qu’on peut mesurer.' });
        emit();
        onTouch = async (kind, what) => {
          if (kind !== 'tape') return;
          ctx.hush?.();
          fx('tap');
          if (what === 'tree-shadow' || what === 'stick-shadow') {
            const key = what === 'tree-shadow' ? 'tree' : 'stick';
            s.tape = { ...s.tape, [key]: true };
            s.pop = `tape-${key}`;
            const done = s.tape.tree && s.tape.stick;
            if (done) {
              s.mode = null;
              onTouch = null;
            }
            emit();
            if (!done) return;
            if (args.right) await ctx.say?.(args.right, 'good');
            resolve();
            return;
          }
          const line = args.say?.[what] ?? args.wrong;
          if (line) ctx.say?.(line, 'bad');
        };
      }),
    sun: (args = {}, ctx = {}) =>
      new Promise((resolve) => {
        const need = Math.max(1, Number(args.visits ?? 2));
        s.mode = 'sun';
        s.idea = Boolean(args.idea);
        s.ratio = Boolean(args.ratio ?? args.idea);
        s.stick = s.stick === 2 ? 2 : 1;
        s.rays = s.shadows = true;
        s.tape = { tree: true, stick: true };
        s.visited = [s.sun];
        ctx.zone?.({ kind: 'label', text: 'Touche une autre place du soleil, en haut du parc.' });
        emit();
        onTouch = async (kind, i) => {
          if (kind !== 'sun' || Number(i) === s.sun) return;
          ctx.hush?.();
          const n = Number(i);
          if (!s.visited.includes(n)) s.visited = [...s.visited, n];
          const done = s.visited.length >= need + 1;
          if (done) {
            s.mode = null;
            onTouch = null;
          }
          await moveSun(n);
          emit();
          if (done) {
            await sleep(1200);
            resolve();
          }
        };
      }),
    plant: (args = {}, ctx = {}) => {
      if (s.sun !== 0) moveSun(0, true);
      s.grow = 0;
      s.rays = s.shadows = true;
      return picking('plant', { answer: k.plantAt, ...args }, ctx, (p) => {
        s.stick = 2;
        s.at = p;
      }, 'Touche l’herbe, sur l’ombre de l’arbre, là où planter le jalon.');
    },
    grow: (args = {}, ctx = {}) => {
      if (s.sun !== 0) moveSun(0, true);
      s.stick = 2;
      s.at = k.plantAt;
      s.rays = s.shadows = s.tri = true;
      return picking('grow', { answer: k.k, ...args }, ctx, (m) => {
        s.grow = m;
      }, 'Choisis, en haut du parc, par combien agrandir le petit triangle.');
    },
  };

  return {
    numbers: k,
    view,
    touch,
    do: (name, args = {}) => (actions[name] ? Promise.resolve(actions[name](args ?? {})).then(() => undefined) : Promise.resolve()),
    act: (name, args, ctx) => (acts[name] ? acts[name](args ?? {}, ctx ?? {}) : Promise.resolve()),
    settle: (name, args = {}) => {
      s.mode = null;
      onTouch = null;
      if (name === 'tape') {
        s.stick = Math.max(1, s.stick);
        s.rays = s.shadows = true;
        s.tape = { tree: true, stick: true };
      } else if (name === 'sun') {
        s.stick = s.stick === 2 ? 2 : 1;
        s.rays = s.shadows = true;
        s.tape = { tree: true, stick: true };
        s.idea = Boolean(args.idea);
        s.ratio = Boolean(args.ratio ?? args.idea);
        s.visited = [0, 1, 2];
        moveSun(2, true);
      } else if (name === 'plant' || name === 'grow') {
        moveSun(0, true);
        s.rays = s.shadows = true;
        s.stick = 2;
        s.at = name === 'plant' ? Number(args.answer ?? k.plantAt) : k.plantAt;
        s.picked = name === 'plant' ? s.at : Number(args.answer ?? k.k);
        if (name === 'grow') {
          s.tri = true;
          s.grow = Number(args.answer ?? k.k);
        }
      }
      emit();
      return Promise.resolve();
    },
    stop: () => {
      onTouch = null;
      sand = null;
      Object.assign(s, blank());
      s.sunGen += 1;
      emit();
      return Promise.resolve();
    },
    /** The sandbox: the sun to place i, no number away from the statement's moment. Resolves true the first time
     *  he has seen the three places. */
    sandSun: async (i) => {
      if (s.mode) return false;
      const n = clamp(Number(i) || 0, 0, 2);
      if (!sand) sand = { tape: { ...s.tape }, seen: [s.sun], told: false };
      if (n === s.sun) return false;
      if (!sand.seen.includes(n)) sand.seen.push(n);
      s.tape = n === 0 ? { ...sand.tape } : { tree: false, stick: false };
      await moveSun(n);
      if (sand.seen.length >= 3 && !sand.told) {
        sand.told = true;
        return true;
      }
      return false;
    },
    /** The sandbox's « ↺ »: the statement's moment again. */
    sandReset: () => {
      if (s.mode) return;
      if (sand) s.tape = { ...sand.tape };
      moveSun(0, true);
    },
    sandSeen: () => (sand ? sand.seen.length : 1),
    dispose: () => {
      s.sunGen += 1;
      onTouch = null;
    },
  };
}

/** A line through `q` along the rays (direction f metres right per metre down), from the top of the sky to `q`. */
const rayFrom = (q, f, y0 = 8) => `M${q.x - f * (q.y - y0)} ${y0}L${q.x} ${q.y}`;

export const Scene = forwardRef(function ShadowScene({ props, sandbox, say, hush, fx }, ref) {
  const fxRef = useRef(fx);
  fxRef.current = fx;
  const [v, setV] = useState(null);
  const [engine] = useState(() => createShadow({ props, onChange: (x) => setV(x), fx: (n) => fxRef.current?.(n) }));
  useEffect(() => () => engine.dispose(), [engine]);
  useImperativeHandle(ref, () => ({ do: engine.do, act: engine.act, settle: engine.settle, stop: engine.stop }), [engine]);

  const view = v ?? engine.view();
  const k = engine.numbers;
  const g = layout(k, view);
  const { P, top, tip, jb, jt, jtip } = g;
  const f = view.f;
  const hasStick = view.stick > 0;
  const mode = view.mode;
  const hit = (kind, value) => () => engine.touch(kind, value);

  // ── the tree: a narrow poplar whose crown ends on a point (the ray touches its top, nothing else) ──
  const Hp = k.H * P;
  const crown = `M${XT} ${top.y}C${XT + 8} ${top.y + Hp * 0.14},${XT + 25} ${top.y + Hp * 0.3},${XT + 24} ${top.y + Hp * 0.5}C${XT + 23} ${top.y + Hp * 0.64},${XT + 14} ${top.y + Hp * 0.72},${XT} ${top.y + Hp * 0.73}C${XT - 14} ${top.y + Hp * 0.72},${XT - 23} ${top.y + Hp * 0.64},${XT - 24} ${top.y + Hp * 0.5}C${XT - 25} ${top.y + Hp * 0.3},${XT - 8} ${top.y + Hp * 0.14},${XT} ${top.y}z`;

  // ── the background rays: parallel lines across the sky ──
  const rays = [];
  for (let x = -260; x <= 640; x += 44) rays.push(rayFrom({ x, y: FT }, f));

  // ── his triangle, enlarged from the shared tip ──
  const m = view.grow;
  const big = m > 0 && view.stick === 2 ? { x0: jtip.x, x1: jtip.x - g.bf * P * m, y1: FT - k.s * P * m } : null;
  const covers = big && m === k.k && g.meets;

  // ── the sandbox: he moves the sun himself ──
  const [seen, setSeen] = useState(1);
  const sandSun = async (i) => {
    hush?.();
    fx?.('tap');
    const first = await engine.sandSun(i);
    setSeen(engine.sandSeen());
    if (first && sandbox?.done) say?.(sandbox.done);
  };

  const tapes = view.tape;
  const pct = (x, total) => `${(x / total) * 100}%`;
  const cls = ['tlp-sw-park', mode && `is-${mode}`, view.marks.shadows && 'mark-shadows'].filter(Boolean).join(' ');
  return (
    <>
      <div className="tlp-sw-sky" />
      <div
        className={cls}
        data-tl-scene="shadow"
        data-tl-sun={view.sun}
        data-tl-mode={mode ?? ''}
        data-tl-stick={view.stick}
        data-tl-at={view.stick === 2 ? view.at : ''}
        data-tl-grow={view.grow}
        data-tl-tapes={[tapes.tree && 'tree', tapes.stick && 'stick'].filter(Boolean).join(',')}
        data-tl-visited={view.visited.join(',')}
      >
        <svg viewBox="0 0 396 640" aria-hidden={mode ? undefined : 'true'}>
          <defs>
            <linearGradient id="tlp-sw-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#eae6ff" /><stop offset="1" stopColor="#fff1e2" /></linearGradient>
          </defs>
          <rect x="0" y="0" width="396" height={FT} fill="url(#tlp-sw-sky)" />
          {/* far hedges and the school, pale */}
          <path d={`M0 ${FT - 26}q40-22 80-6t90-10 100 4 126-8V${FT}H0z`} fill="#d9efdf" />
          <g opacity=".55"><rect x="250" y={FT - 70} width="120" height="52" rx="6" fill="#fff" stroke="#b9c5f5" strokeWidth="2.5" /><path d={`M244 ${FT - 70}l66-26 66 26z`} fill="#efe9ff" stroke="#b9c5f5" strokeWidth="2.5" />{[0, 1, 2, 3].map((i) => <rect key={i} x={262 + i * 26} y={FT - 58} width="14" height="14" rx="3" fill="#dce6ff" />)}</g>
          {/* the lawn and the gravel path */}
          <rect x="0" y={FT} width="396" height={640 - FT} fill="#e3f4e6" />
          <rect x="0" y={FJ - 12} width="396" height="26" fill="#f6eedd" />
          <line x1="0" y1={FT} x2="396" y2={FT} stroke="#9fd3ad" strokeWidth="2.5" />

          {/* the rays: parallel, from a sun far away */}
          {view.rays && (
            <g className={`tlp-sw-rays${view.pop === 'rays' ? ' tlp-sw-in' : ''}`}>
              {rays.map((d, i) => <path key={i} d={d} stroke="#ffd25e" strokeWidth="2" opacity=".55" />)}
            </g>
          )}

          {/* the sun, and its three places */}
          <g className={`tlp-sw-sun${view.marks.sun ? ' is-marked' : ''}`} style={{ transform: `translate(${SUNS[view.sun].x}px,${SUNS[view.sun].y}px)` }}>
            {Array.from({ length: 8 }, (_, i) => <path key={i} d="M0 -27V-35" stroke="#f2b84b" strokeWidth="4" strokeLinecap="round" transform={`rotate(${i * 45})`} />)}
            <circle r="19" fill="#ffd25e" stroke="#f2b84b" strokeWidth="3.5" />
          </g>

          {/* the triangles of the figure */}
          {view.tri && view.shadows && (
            <g className="tlp-sw-tri">
              <path d={`M${XT} ${FT}L${top.x} ${top.y}L${tip.x} ${tip.y}z`} fill="#3b6cf6" fillOpacity=".09" stroke="#3b6cf6" strokeWidth="2.5" strokeDasharray="7 5" />
              {hasStick && !g.shaded && <path d={`M${jb.x} ${jb.y}L${jt.x} ${jt.y}L${jtip.x} ${jtip.y}z`} fill="#e86fa3" fillOpacity=".18" stroke="#e86fa3" strokeWidth="2.5" />}
            </g>
          )}

          {/* the shadows on the ground */}
          {view.shadows && (
            <g className={`tlp-sw-shadows${view.pop === 'shadows' ? ' tlp-sw-in' : ''}`}>
              <path d={`M${XT - 6} ${FT - 3}L${tip.x} ${FT - 1}L${tip.x} ${FT + 2}L${XT - 6} ${FT + 6}z`} fill="#4a3f8f" opacity=".42" data-tl-shadow="tree" />
              {hasStick && !g.shaded && <path d={`M${jb.x - 3} ${jb.y - 2}L${jtip.x} ${jtip.y - 1}L${jtip.x} ${jtip.y + 1.5}L${jb.x - 3} ${jb.y + 4}z`} fill="#4a3f8f" opacity=".42" data-tl-shadow="stick" />}
            </g>
          )}

          {/* the rays that matter: over the tree's top, over the stick's top */}
          {view.rays && view.shadows && (
            <g className="tlp-sw-key">
              <path d={rayFrom(tip, f, top.y - 120 > 8 ? top.y - 120 : 8)} stroke="#f2b84b" strokeWidth="3.5" strokeLinecap="round" />
              {hasStick && <path d={rayFrom(jtip, f, jt.y - 60)} stroke={g.shaded ? '#c9a35a' : '#f2b84b'} strokeWidth="3" strokeDasharray={g.shaded ? '6 5' : undefined} strokeLinecap="round" />}
              {view.stick === 2 && <circle className={g.meets ? 'tlp-sw-meet' : undefined} cx={jtip.x} cy={jtip.y} r="6" fill={g.meets ? '#2fbf71' : '#fff'} stroke="#16203d" strokeWidth="2.5" />}
            </g>
          )}

          {/* the tree */}
          <g className={`tlp-sw-tree${view.marks.tree ? ' is-marked' : ''}`}>
            <rect x={XT - 5} y={FT - Hp * 0.3} width="10" height={Hp * 0.3} rx="3" fill="#d9b48a" stroke="#8a6a49" strokeWidth="2.5" />
            <path className="crown" d={crown} fill="#a9dcb4" stroke="#2f8f5b" strokeWidth="3" strokeLinejoin="round" />
            <path d={`M${XT} ${top.y + Hp * 0.18}V${top.y + Hp * 0.68}M${XT} ${top.y + Hp * 0.36}l9 -12M${XT} ${top.y + Hp * 0.5}l-10 -12`} stroke="#2f8f5b" strokeWidth="2" fill="none" />
          </g>

          {/* his enlarged triangle */}
          {big && (
            <g className={`tlp-sw-grow${covers ? ' is-ok' : ''}`} key={`g${m}`}>
              <path d={`M${big.x0} ${FT}L${big.x1} ${FT}L${big.x1} ${big.y1}z`} fill="#7a6ff0" fillOpacity=".12" stroke="#7a6ff0" strokeWidth="3.5" strokeDasharray={covers ? undefined : '9 6'} strokeLinejoin="round" />
              <rect x={clamp(big.x1, 4, 300) + 6} y={clamp(big.y1, 60, 380) + 4} width="50" height="26" rx="13" fill="#efeaff" stroke="#7a6ff0" strokeWidth="2" />
              <text x={clamp(big.x1, 4, 300) + 31} y={clamp(big.y1, 60, 380) + 22} textAnchor="middle" fontSize="15" fontWeight="700" fill="#4a3f8f">× {m}</text>
            </g>
          )}
          {covers && (
            <g className="tlp-sw-in" data-tl-height>
              <rect x={XT + 30} y={top.y - 4} width="96" height="30" rx="15" fill="#f1fcf5" stroke="#2fbf71" strokeWidth="2.5" />
              <text x={XT + 78} y={top.y + 16} textAnchor="middle" fontSize="16" fontWeight="700" fill="#16203d">{fr(k.H)} m</text>
            </g>
          )}

          {/* the stick (a surveyor's jalon, red and white) */}
          {hasStick && (
            <g key={`j${view.hop}${view.stick}`} className={`tlp-sw-stick${view.marks.stick ? ' is-marked' : ''}${view.stick === 2 ? ' tlp-sw-in' : ''}`}>
              {Array.from({ length: 4 }, (_, i) => (
                <rect key={i} x={jb.x - 3} y={jb.y - ((i + 1) * k.s * P) / 4} width="6" height={(k.s * P) / 4} fill={i % 2 ? '#fff' : '#e86fa3'} stroke="#b8386f" strokeWidth="1.5" />
              ))}
              <circle cx={jt.x} cy={jt.y} r="3.5" fill="#b8386f" />
              {view.stick === 1 && (
                <g><rect x={jb.x + 8} y={jt.y - 26} width="62" height="22" rx="11" fill="#fff" stroke="#e86fa3" strokeWidth="2" /><text x={jb.x + 39} y={jt.y - 10} textAnchor="middle" fontSize="13" fontWeight="700" fill="#16203d">{k.stickCm} cm</text></g>
              )}
            </g>
          )}

          {/* the measuring tape on each shadow, its length on it */}
          {view.shadows && tapes.tree && (
            <g className={`tlp-sw-tape${view.pop === 'tape-tree' || view.pop === 'tape-both' ? ' unroll' : ''}`} data-tl-tape-len="tree">
              <rect x={XT} y={FT + 9} width={tip.x - XT} height="9" rx="2" fill="#ffd25e" stroke="#c99a2e" strokeWidth="1.5" />
              <rect x={(XT + tip.x) / 2 - 30} y={FT + 22} width="60" height="24" rx="12" fill="#fff" stroke="#c99a2e" strokeWidth="2" />
              <text x={(XT + tip.x) / 2} y={FT + 39} textAnchor="middle" fontSize="15" fontWeight="700" fill="#16203d">{fr(g.Lf)} m</text>
            </g>
          )}
          {view.shadows && hasStick && tapes.stick && !g.shaded && (
            <g className={`tlp-sw-tape${view.pop === 'tape-stick' || view.pop === 'tape-both' ? ' unroll' : ''}`} data-tl-tape-len="stick">
              <rect x={jb.x} y={jb.y + 7} width={jtip.x - jb.x} height="8" rx="2" fill="#ffd25e" stroke="#c99a2e" strokeWidth="1.5" />
              <rect x={(jb.x + jtip.x) / 2 - 27} y={jb.y + 18} width="54" height="22" rx="11" fill="#fff" stroke="#c99a2e" strokeWidth="2" />
              <text x={(jb.x + jtip.x) / 2} y={jb.y + 34} textAnchor="middle" fontSize="14" fontWeight="700" fill="#16203d">{fr(g.bf)} m</text>
            </g>
          )}

          {/* what he can touch: the shadows, the tree, the stick (act « tape ») */}
          {mode === 'tape' && (
            <g className="tlp-sw-hits">
              <rect className="hit" x={XT} y={FT - 8} width={tip.x - XT} height="22" rx="6" data-tl-tape="tree-shadow" onClick={hit('tape', 'tree-shadow')} />
              <rect className="hit" x={jb.x} y={jb.y - 9} width={jtip.x - jb.x} height="22" rx="6" data-tl-tape="stick-shadow" onClick={hit('tape', 'stick-shadow')} />
              <rect className="hit soft" x={XT - 26} y={top.y} width="52" height={Hp - 10} rx="10" data-tl-tape="tree" onClick={hit('tape', 'tree')} />
              <rect className="hit soft" x={jb.x - 10} y={jt.y - 4} width="20" height={k.s * P - 6} rx="6" data-tl-tape="stick" onClick={hit('tape', 'stick')} />
            </g>
          )}
          {/* the lawn's places on the tree's line, one per metre (act « plant ») */}
          {mode === 'plant' && (
            <g className="tlp-sw-hits">
              {Array.from({ length: Math.max(0, Math.floor(k.L) - 1) }, (_, i) => i + 1).map((p) => (
                <rect key={p} className={`hit spot${view.picked === p ? ' on' : ''}`} x={XT + (p - 0.5) * P} y={FT - 16} width={P} height="34" rx="4" data-tl-spot={p} onClick={hit('spot', p)} />
              ))}
            </g>
          )}

          {/* the pupil, in front, with her tape reel */}
          <g className="tlp-sw-who">
            <path d="M30 626l3-30M44 626l-3-30" stroke="#16203d" strokeWidth="6" strokeLinecap="round" />
            <rect x="24" y="556" width="26" height="42" rx="11" fill="#7a6ff0" stroke="#16203d" strokeWidth="3" />
            <circle cx="37" cy="542" r="13" fill="#ffdcc6" stroke="#16203d" strokeWidth="3" />
            <path d="M24 540q2-17 14-15t13 13q-6-7-13-7t-14 9z" fill="#4a3f8f" stroke="#16203d" strokeWidth="2.5" strokeLinejoin="round" />
            <circle cx="33" cy="542" r="1.8" fill="#16203d" /><circle cx="41" cy="542" r="1.8" fill="#16203d" />
            <circle cx="58" cy="584" r="10" fill="#ffd25e" stroke="#16203d" strokeWidth="2.5" /><circle cx="58" cy="584" r="3" fill="#16203d" />
            <path d="M48 574l-4 8" stroke="#16203d" strokeWidth="4" strokeLinecap="round" />
          </g>
          <text x="38" y="636" textAnchor="middle" fontSize="12" fontWeight="700" fill="#5c6689">{k.who}</text>

          {/* the board of the idea: « de combien ? » against « combien de fois ? » */}
          {(view.idea || view.ratio) && (
            <g className="tlp-sw-board tlp-sw-in" data-tl-idea={fr(g.idea)} data-tl-ratio={fr(g.ratio)}>
              <rect x="80" y="497" width="308" height={view.idea && view.ratio ? 132 : 90} rx="14" fill="#fff" stroke="#3b6cf6" strokeWidth="3" />
              <text x="94" y="518" fontSize="14" fill="#5c6689">Ombres : {fr(g.Lf)} m et {fr(g.bf)} m</text>
              {view.idea && (
                <>
                  <text x="94" y="540" fontSize="14" fontWeight="700" fill="#b8386f">Idée des différences :</text>
                  <text x="94" y="561" fontSize="17" fontWeight="700" fill="#16203d">{fr(k.s)} + {fr(g.Lf)} − {fr(g.bf)} = {fr(g.idea)} m</text>
                </>
              )}
              {view.ratio && (
                <>
                  <text x="94" y={view.idea ? 586 : 540} fontSize="14" fontWeight="700" fill="#2a50c8">Combien de fois :</text>
                  <text x="94" y={view.idea ? 607 : 561} fontSize="17" fontWeight="700" fill="#16203d">{fr(g.Lf)} ÷ {fr(g.bf)} = {fr(g.ratio)}</text>
                </>
              )}
            </g>
          )}

          <rect x="196" y="12" width="188" height="32" rx="12" fill="#fff" stroke="#16203d" strokeWidth="3" />
          <text x="290" y="33" textAnchor="middle" fontSize="13" fontWeight="700" fill="#16203d" letterSpacing="1.5">{k.park.toUpperCase()}</text>
        </svg>

        {/* the sun's places he can touch (act « sun ») */}
        {mode === 'sun' &&
          SUNS.map((p, i) => (
            <button key={i} type="button" className={`tlp-sw-sunb${i === view.sun ? ' on' : ''}`} style={{ left: pct(p.x, 396), top: pct(p.y, 640) }} data-tl-sun={i} aria-label={SUN_NAMES[i]} disabled={i === view.sun} onClick={hit('sun', i)}>
              ☀
            </button>
          ))}
        {/* by how much to enlarge (act « grow ») */}
        {mode === 'grow' && (
          <div className="tlp-sw-ctl" role="group" aria-label="Agrandir le petit triangle">
            {Array.from({ length: k.maxF - 1 }, (_, i) => i + 2).map((n) => (
              <button key={n} type="button" className={`tlp-sw-num${view.picked === n ? ' on' : ''}`} data-tl-factor={n} onClick={hit('factor', n)}>×{n}</button>
            ))}
          </div>
        )}
      </div>
      {sandbox && (
        <div className="tlp-card tlp-play tlp-pop" style={{ left: 430, top: 566, zIndex: 3 }} data-tl-sandbox data-tl-seen={seen}>
          <h3>{sandbox.title}</h3>
          <div className="row">
            {SUN_NAMES.map((name, i) => (
              <button key={name} type="button" className={`tlp-btn tlp-sw-sbtn${view.sun === i ? ' on' : ''}`} data-tl-sunpos={i} disabled={Boolean(mode) || view.sun === i} onClick={() => sandSun(i)}>{name}</button>
            ))}
            <button type="button" className="tlp-btn" title="Recommencer" aria-label="Recommencer" data-tl-sandreset onClick={() => { hush?.(); fx?.('tap'); engine.sandReset(); }}>↺</button>
          </div>
          <p>{seen >= 3 ? 'Les ombres changent. Le peuplier, lui, ne grandit pas.' : 'Regarde les ombres et les triangles qu’elles dessinent.'}</p>
        </div>
      )}
    </>
  );
});
