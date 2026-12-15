/**
 * THE SCENE FAMILY « bars » (THINKING_LAB.md « Voiced challenges ») — the bar model of Singapore's primary schools:
 * a quantity nobody knows is drawn as a bar, and a quantity « k fois plus » is k equal PARTS of that bar. Two rows:
 * Tom's bar (one part) above, Lina's bar (k parts) below, drawn large, on ONE scale. A gift is a PIECE cut from the
 * end of Lina's bar and carried to the end of Tom's; where the two bars end level, they have « autant ».
 * Lengths are counted in HALF-parts (`h`), so a piece may be half a part. Settings (`voiced.scene.props`): k (Lina's
 * parts), g (the marbles given), tom, lina (the names). Nothing before the gate shows a number of marbles: parts are
 * counted, values come only from the session (`fill`) and the marbles only from `pour`.
 *
 *   do('reset', { lina = k, show = 'both', data = 3, arrow = true })   the problem's picture, no animation
 *                                              show: 'none' | 'tom' | 'both'; marks, values, marbles, piece cleared
 *   do('show', { what: 'tom' | 'lina', on })   a bar appears / goes
 *   do('grow', { to = k })                     Lina's bar is shown and takes its parts one by one up to `to`
 *   do('mark', { what: 'tom' | 'lina' | 'gap' | 'data', on })   that thing pulses
 *   do('data', { n })                          the givens: 1 Tom's bar unknown, 2 « k fois plus », 3 the gift and « autant »
 *   do('arrow', { on })                        the gift's arrow from Lina's bar to Tom's, « g billes »
 *   do('gap', { on })                          the bracket of what Lina has more than Tom, counted in parts
 *   do('gift', { piece | h })                  a piece (half · one · right · whole, or h half-parts) travels to Tom
 *   do('back')                                 the piece goes back to Lina
 *   do('fill', { value, totals })              every part shows its value (marbles); totals: each bar's sum
 *   do('pour', { what = 'both' })              real marbles fall into the bar(s)
 *   do('move')                                 the right piece travels to Tom WITH its marbles; the counters follow
 *   act('build', { answer, low, high, right })           he sets Lina's parts with ＋ / − and presses « Prête »: fewer
 *                                              than `answer` hears `low`, more `high`, exactly `right`
 *   act('give', { pieces, answer, low, high, right, say })   he drags a piece (or taps it, then Tom's bar) onto Tom's
 *                                              bar; the world shows HIS piece moved; `say[name]` or `low` (Lina still
 *                                              has more) / `high` (Tom now has more) — `right` on `answer`
 *   act('pour', { right? })                    he touches each bar; its marbles fall in; resolves when both are full
 * Every `do` takes `instant: true`. Unknown names resolve quietly. `settle(act, args)` leaves the scene as his finished
 * gesture left it; `stop()` gives back the problem's picture. The search's sandbox (`voiced.search.sandbox`:
 * { target, title, done }) lets him draw an easier sentence himself (« deux fois plus »: `target` parts against one).
 */
import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import './bars.css';

export const X0 = 74;
export const BAR_W = 304;
export const BAR_H = 64;
export const ROW = { tom: 150, lina: 300 };
const PIECES = ['half', 'one', 'right', 'whole'];

const realSleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** The numbers of the scene, read from its settings. */
export function barNumbers(props = {}) {
  const k = Math.max(2, Math.round(Number(props.k ?? 3)) || 3);
  const g = Math.max(1, Math.round(Number(props.g ?? 4)) || 4);
  const maxParts = k + 1;
  const part = Math.floor(BAR_W / maxParts);
  /** Marbles in one part, when the story has a whole answer (the session pours them; never shown before). */
  const per = (2 * g) % (k - 1) === 0 ? (2 * g) / (k - 1) : null;
  return { k, g, maxParts, part, per, tom: String(props.tom ?? 'Tom'), lina: String(props.lina ?? 'Lina') };
}

/** A piece's width in half-parts. */
export function pieceWidth(name, k) {
  if (typeof name === 'number') return name;
  return { half: 1, one: 2, right: k - 1, whole: 2 * (k - 1) }[name] ?? (Number(name) || 0);
}

/** « ½ part », « 1 part », « 1 part ½ », « 3 parts ». */
export function pieceLabel(h) {
  const whole = Math.floor(h / 2);
  if (h === 1) return '½ part';
  if (h % 2 === 0) return `${whole} part${whole > 1 ? 's' : ''}`;
  return `${whole} part${whole > 1 ? 's' : ''} ½`;
}

/** The pieces offered, by name, widest last, the same width offered once. */
export function piecesOf(names, k) {
  const seen = new Set();
  return (names?.length ? names : PIECES)
    .map((name) => ({ name, h: pieceWidth(name, k) }))
    .filter((p) => p.h > 0 && !seen.has(p.h) && seen.add(p.h))
    .sort((a, b) => a.h - b.h);
}

/**
 * The scene's truth, with no React: what is drawn (`view()`), the actions, the acts and his gestures. `onChange(view)`
 * is told each change. Exported for the tests.
 */
export function createBars({ props, onChange = () => {}, fx = () => {}, sleep = realSleep }) {
  const n = barNumbers(props);
  const base = () => ({
    show: { tom: true, lina: true }, lina: n.k, tom: 1, gift: 0, fly: 0, pop: -1, marks: {}, data: 3, arrow: true, gap: false,
    value: null, totals: false, marbles: { tom: false, lina: false }, mode: null, pieces: [], sel: null, last: null,
    easy: 0, busy: false,
  });
  let s = base();
  let gen = 0;
  let pending = null; // what the act under way does with his gesture
  const view = () => {
    const L = 2 * s.lina - s.gift;
    const T = 2 * s.tom + s.gift;
    const both = s.show.tom && s.show.lina;
    const moved = s.marbles.lina && n.per ? (s.gift * n.per) / 2 : 0;
    return {
      ...s,
      show: { ...s.show },
      marks: { ...s.marks },
      marbles: { ...s.marbles },
      pieces: s.pieces.map((p) => ({ ...p })),
      L,
      T,
      equal: both && L === T,
      tomCount: s.marbles.tom && n.per ? s.tom * n.per + moved : null,
      linaCount: s.marbles.lina && n.per ? s.lina * n.per - moved : null,
    };
  };
  const emit = () => onChange(view());
  const pause = (ms, instant) => (instant ? Promise.resolve() : sleep(ms));

  /** The piece of `h` half-parts travels from Lina's end to Tom's (or back with h = 0). */
  async function carry(h, instant) {
    const width = Math.max(0, Math.min(Number(h) || 0, 2 * s.lina - 1));
    s.gift = width;
    s.fly = instant ? 0 : s.fly + 1;
    emit();
    if (!instant && width) fx('down');
    await pause(width ? 900 : 200, instant);
    if (view().equal && width && !instant) fx('win');
  }

  const actions = {
    reset: ({ lina = n.k, show = 'both', data = 3, arrow = true } = {}) => {
      gen += 1;
      const keep = { mode: s.mode, pieces: s.pieces };
      s = { ...base(), ...keep, lina: Math.max(1, Number(lina) || n.k), data: Number(data) || 0, arrow: Boolean(arrow) };
      s.show = { tom: show !== 'none', lina: show === 'both' };
      emit();
    },
    show: ({ what, on } = {}) => {
      if (what === 'tom' || what === 'lina') s.show = { ...s.show, [what]: Boolean(on) };
      emit();
    },
    grow: async ({ to = n.k, instant = false } = {}) => {
      const my = (gen += 1);
      const end = Math.max(1, Math.min(n.maxParts, Number(to) || n.k));
      if (!s.show.lina) {
        s.show = { ...s.show, lina: true };
        s.lina = 0;
      }
      if (instant || s.lina >= end) {
        s.lina = end;
        s.pop = -1;
        emit();
        return;
      }
      while (s.lina < end && my === gen) {
        s.lina += 1;
        s.pop = s.lina - 1;
        emit();
        fx('up');
        await pause(520, false);
      }
    },
    mark: ({ what, on } = {}) => {
      s.marks = { ...s.marks, [what]: Boolean(on) };
      emit();
    },
    data: ({ n: d } = {}) => {
      s.data = Number(d) || 0;
      emit();
    },
    arrow: ({ on } = {}) => {
      s.arrow = Boolean(on);
      emit();
    },
    gap: ({ on } = {}) => {
      s.gap = Boolean(on);
      emit();
    },
    gift: ({ piece, h, instant = false } = {}) => carry(h ?? pieceWidth(piece ?? 'right', n.k), instant),
    back: ({ instant = false } = {}) => carry(0, instant),
    fill: ({ value, totals = false } = {}) => {
      const v = Number(value);
      s.value = Number.isFinite(v) && value !== null && value !== undefined ? v : null;
      s.totals = Boolean(totals) && s.value !== null;
      emit();
    },
    pour: async ({ what = 'both', instant = false } = {}) => {
      s.marbles = { tom: s.marbles.tom || what !== 'lina', lina: s.marbles.lina || what !== 'tom' };
      emit();
      if (!instant) fx('up');
      await pause(700, instant);
    },
    move: ({ instant = false } = {}) => carry(n.k - 1, instant),
  };

  // ── his gestures ──
  const gesture = {
    /** Build: one part more / less on Lina's bar. */
    plus: () => {
      if (s.mode !== 'build' || s.lina >= n.maxParts) return;
      s.lina += 1;
      s.pop = s.lina - 1;
      fx('tap');
      emit();
    },
    minus: () => {
      if (s.mode !== 'build' || s.lina <= 1) return;
      s.lina -= 1;
      s.pop = -1;
      fx('tap');
      emit();
    },
    ready: () => {
      if (s.mode === 'build') pending?.(s.lina);
    },
    /** Give: he taps a piece (selects it) or drops it on Tom's bar. */
    select: (name) => {
      if (s.mode !== 'give' || s.busy) return;
      s.sel = s.sel === name ? null : name;
      fx('tap');
      emit();
    },
    drop: (name = s.sel) => {
      if (s.mode !== 'give' || s.busy || !name || !s.pieces.some((p) => p.name === name)) return undefined;
      return pending?.(name);
    },
    /** Pour: he touches a bar. */
    tap: (bar) => {
      if (s.mode !== 'pour' || (bar !== 'tom' && bar !== 'lina') || s.marbles[bar]) return;
      s.marbles = { ...s.marbles, [bar]: true };
      fx('up');
      emit();
      if (s.marbles.tom && s.marbles.lina) pending?.();
    },
  };

  const acts = {
    build: (args = {}, ctx = {}) =>
      new Promise((resolve) => {
        const answer = Number(args.answer ?? n.k);
        s.mode = 'build';
        s.show = { tom: true, lina: true };
        s.gift = 0;
        ctx.zone?.({ kind: 'label', text: 'Règle la barre de Lina avec ＋ et −, puis touche « Prête ! ».' });
        emit();
        pending = async (parts) => {
          ctx.hush?.();
          const right = parts === answer;
          const said = ctx.say?.(right ? args.right : parts < answer ? args.low : args.high, right ? 'good' : 'bad');
          if (!right) return;
          s.mode = null;
          pending = null;
          emit();
          await said;
          resolve();
        };
      }),
    give: (args = {}, ctx = {}) =>
      new Promise((resolve) => {
        s.mode = 'give';
        s.pieces = piecesOf(args.pieces, n.k);
        s.sel = null;
        s.last = null;
        s.show = { tom: true, lina: true };
        const answer = args.answer ?? 'right';
        ctx.zone?.({ kind: 'label', text: 'Glisse un morceau sur la barre de Tom (ou touche-le, puis touche la barre de Tom).' });
        emit();
        let turn = 0;
        pending = async (name) => {
          const mine = (turn += 1);
          ctx.hush?.();
          s.busy = true;
          s.sel = null;
          s.last = name;
          if (s.gift) await carry(0, true);
          await carry(pieceWidth(name, n.k), false);
          s.busy = false;
          emit();
          if (mine !== turn) return;
          const v = view();
          const right = name === answer;
          const line = right ? args.right : (args.say?.[name] ?? (v.L > v.T ? args.low : args.high));
          const said = ctx.say?.(line, right ? 'good' : 'bad');
          if (!right) return;
          s.mode = null;
          pending = null;
          emit();
          await said;
          resolve();
        };
      }),
    pour: (args = {}, ctx = {}) =>
      new Promise((resolve) => {
        s.mode = 'pour';
        ctx.zone?.({ kind: 'label', text: 'Touche chaque barre : ses billes y tombent.' });
        emit();
        pending = async () => {
          s.mode = null;
          pending = null;
          emit();
          if (args.right) await ctx.say?.(args.right, 'good');
          resolve();
        };
      }),
  };

  // ── the search's sandbox: an easier sentence he draws himself ──
  let told = false;
  const sandbox = {
    /** One part more (+1) or less (−1) on Lina's bar of the easy sentence. → true when it reaches `target`. */
    step: (delta, target = 2) => {
      if (s.mode) return false;
      if (!s.easy) {
        gen += 1;
        s = { ...base(), easy: 1, lina: 1, data: 0, arrow: false };
      }
      const before = s.lina;
      s.lina = Math.max(1, Math.min(4, s.lina + delta));
      s.pop = s.lina > before ? s.lina - 1 : -1;
      if (s.lina !== before) fx('tap');
      emit();
      const hit = s.lina === Number(target) && !told;
      if (hit) told = true;
      return hit;
    },
    reset: () => {
      if (s.mode) return;
      s = { ...base(), easy: 1, lina: 1, data: 0, arrow: false };
      fx('tap');
      emit();
    },
  };

  function settle(name, args = {}) {
    s.mode = null;
    pending = null;
    s.busy = false;
    s.show = { tom: true, lina: true };
    if (name === 'build') s.lina = Number(args.answer ?? n.k) || n.k;
    if (name === 'give') {
      s.gift = Math.min(pieceWidth(args.answer ?? 'right', n.k), 2 * s.lina - 1);
      s.last = args.answer ?? 'right';
      s.fly = 0;
    }
    if (name === 'pour') s.marbles = { tom: true, lina: true };
    emit();
    return Promise.resolve();
  }

  return {
    numbers: n,
    view,
    gesture,
    sandbox,
    do: (name, args = {}) => (actions[name] ? Promise.resolve(actions[name](args ?? {})).then(() => undefined) : Promise.resolve()),
    act: (name, args, ctx) => (acts[name] ? acts[name](args ?? {}, ctx ?? {}) : Promise.resolve()),
    settle,
    stop: () => {
      gen += 1;
      pending = null;
      s = base();
      emit();
      return Promise.resolve();
    },
    dispose: () => {
      gen += 1;
      pending = null;
    },
  };
}

// ── drawing ──

const COLORS = { tom: { fill: '#d8e3ff', line: '#3b6cf6', ink: '#2a50c8' }, lina: { fill: '#ffe1ec', line: '#e86fa3', ink: '#b8386f' } };
const fmt = (x) => (Number.isInteger(x) ? String(x) : String(x).replace('.', ','));

/** The portions of a bar between half-units [from, to): one per part touched, `cut` when only half of it. */
function portions(from, to) {
  const out = [];
  for (let u = from; u < to; ) {
    const p = Math.floor(u / 2);
    const end = Math.min(2 * p + 2, to);
    out.push({ p, u, len: end - u });
    u = end;
  }
  return out;
}

/** The marbles of half-units [from, to) laid in each half-unit's own grid, relative to the bar's start `x0`. */
function marbleDots(from, to, per, part, x0) {
  if (!per) return [];
  const each = per / 2;
  const rows = each <= 4 ? 2 : 3;
  const cols = Math.ceil(each / rows);
  const half = part / 2;
  const step = Math.min(13, (half - 4) / cols, (BAR_H - 10) / rows);
  const r = Math.max(2.5, step * 0.38);
  const dots = [];
  for (let u = from; u < to; u += 1) {
    const cx0 = x0 + (u - from) * half + half / 2 - ((cols - 1) * step) / 2;
    const cy0 = BAR_H / 2 - ((rows - 1) * step) / 2;
    for (let i = 0; i < each; i += 1) dots.push({ id: `${u}-${i}`, x: cx0 + (i % cols) * step, y: cy0 + Math.floor(i / cols) * step, r, d: (u * each + i) % 9 });
  }
  return dots;
}

function Portions({ list, x0, part, who, value, pop, dim }) {
  const c = COLORS[who];
  return list.map(({ p, u, len }) => {
    const x = x0 + (u - list[0].u) * (part / 2);
    const w = len * (part / 2);
    return (
      <g key={`${who}${u}`} className={p === pop ? 'tlp-br-pop' : undefined}>
        <rect x={x} y={0} width={w} height={BAR_H} rx={len === 2 ? 8 : 4} fill={dim ? '#fff' : c.fill} stroke={c.line} strokeWidth="3" strokeDasharray={len === 2 ? undefined : '7 4'} />
        {value !== null && (
          <text className="tlp-br-val" x={x + w / 2} y={BAR_H / 2 + 7} textAnchor="middle" fill={c.ink}>{fmt((value * len) / 2)}</text>
        )}
      </g>
    );
  });
}

function Marbles({ dots, color }) {
  return dots.map((m) => (
    <circle key={m.id} className="tlp-br-marble" style={{ animationDelay: `${m.d * 45}ms` }} cx={m.x} cy={m.y} r={m.r} fill={color} stroke="#16203d" strokeWidth="1.4" />
  ));
}

function Kid({ y, name, hair, shirt, marked }) {
  return (
    <g className={marked ? 'tlp-br-kid is-marked' : 'tlp-br-kid'}>
      <rect x="14" y={y + 30} width="44" height="30" rx="12" fill={shirt} stroke="#16203d" strokeWidth="3" />
      <circle cx="36" cy={y + 18} r="16" fill="#ffdcc6" stroke="#16203d" strokeWidth="3" />
      <path d={`M20 ${y + 16}q2-18 16-18t16 16q-8-8-16-8t-16 10z`} fill={hair} stroke="#16203d" strokeWidth="2.5" strokeLinejoin="round" />
      <circle cx="31" cy={y + 18} r="2" fill="#16203d" /><circle cx="41" cy={y + 18} r="2" fill="#16203d" />
      <path d={`M31 ${y + 25}q5 4 10 0`} stroke="#16203d" strokeWidth="2" fill="none" strokeLinecap="round" />
      <text x="36" y={y + 80} textAnchor="middle" className="tlp-br-name">{name}</text>
    </g>
  );
}

export const Scene = forwardRef(function BarsScene({ props, sandbox, say, hush, fx }, ref) {
  const fxRef = useRef(fx);
  fxRef.current = fx;
  const [v, setV] = useState(null);
  const [engine] = useState(() => createBars({ props, onChange: (x) => setV(x), fx: (name) => fxRef.current?.(name) }));
  useEffect(() => () => engine.dispose(), [engine]);
  useImperativeHandle(ref, () => ({ do: engine.do, act: engine.act, settle: engine.settle, stop: engine.stop }), [engine]);
  const rootRef = useRef(null);
  const [drag, setDrag] = useState(null);
  const live = useRef(null);
  useEffect(() => () => live.current?.end(), []);

  const view = v ?? engine.view();
  const { k, g, part, per, tom: tomName, lina: linaName } = engine.numbers;
  const half = part / 2;
  const L = view.L;
  const T = view.T;
  const linaEnd = X0 + L * half;
  const tomEnd = X0 + T * half;
  const fullLina = X0 + view.lina * part;
  const target = Number(sandbox?.target ?? 2);

  /** A piece pressed: a tap selects it, a drag onto Tom's bar gives it. */
  const down = (e, name) => {
    if (view.mode !== 'give' || view.busy) return;
    e.preventDefault();
    const root = rootRef.current;
    const r = root?.getBoundingClientRect();
    const kk = root && r && root.offsetWidth ? r.width / root.offsetWidth : 1;
    const K = Number.isFinite(kk) && kk > 0 ? kk : 1;
    const local = (ev) => ({ x: (ev.clientX - (r?.left ?? 0)) / K, y: (ev.clientY - (r?.top ?? 0)) / K });
    const x0 = e.clientX;
    const y0 = e.clientY;
    let moved = false;
    const move = (ev) => {
      if (!moved && Math.hypot(ev.clientX - x0, ev.clientY - y0) < 6) return;
      moved = true;
      setDrag({ name, ...local(ev) });
    };
    const end = (ev) => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', end);
      live.current = null;
      setDrag(null);
      if (!ev || ev.type !== 'pointerup') return;
      if (!moved) return engine.gesture.select(name);
      const el = document.elementFromPoint(ev.clientX, ev.clientY);
      if (el?.closest('[data-tl-drop]')) engine.gesture.drop(name);
      return undefined;
    };
    live.current?.end();
    live.current = { end };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', end);
  };

  // ── the bars, cut where the piece leaves Lina ──
  const linaList = portions(0, L);
  const pieceList = view.gift ? portions(L, 2 * view.lina) : [];
  const tomList = portions(0, 2 * view.tom);
  const dx = linaEnd - (X0 + 2 * view.tom * half);
  const dy = ROW.lina - ROW.tom;
  const tomDots = view.marbles.tom ? marbleDots(0, 2 * view.tom, per, part, X0) : [];
  const linaDots = view.marbles.lina ? marbleDots(0, L, per, part, X0) : [];
  const pieceDots = view.marbles.lina && view.gift ? marbleDots(L, 2 * view.lina, per, part, X0 + 2 * view.tom * half) : [];
  const gapParts = (L - T) / 2;
  const canPour = view.mode === 'pour';

  const cls = ['tlp-br-room', view.marks.data && 'tlp-br-lit', view.easy && 'is-easy'].filter(Boolean).join(' ');
  return (
    <>
      <div className="tlp-br-sky" />
      <div
        ref={rootRef}
        className={cls}
        data-tl-scene="bars"
        data-tl-lina={view.lina}
        data-tl-tom={view.tom}
        data-tl-gift={view.gift}
        data-tl-equal={view.equal ? 'yes' : 'no'}
        data-tl-mode={view.mode ?? ''}
        data-tl-easy={view.easy ? 'yes' : 'no'}
        data-tl-tomcount={view.tomCount ?? ''}
        data-tl-linacount={view.linaCount ?? ''}
      >
        <svg viewBox="0 0 396 640" aria-hidden="true">
          <g opacity=".5"><circle cx="330" cy="600" r="9" fill="#cfe9ea" /><circle cx="352" cy="612" r="7" fill="#ffe9b0" /><circle cx="40" cy="606" r="8" fill="#e3dcff" /><circle cx="210" cy="618" r="6" fill="#ffd9e8" /></g>
          <rect x="16" y="12" width="200" height="34" rx="12" fill="#fff" stroke="#16203d" strokeWidth="3" />
          <text x="116" y="35" textAnchor="middle" fontSize="16" fontWeight="700" fill="#16203d" letterSpacing="2">LES BILLES</text>
          <rect x="226" y="12" width="154" height="34" rx="17" fill="#ffd25e" stroke="#16203d" strokeWidth="3" />
          <text x="303" y="35" textAnchor="middle" fontSize="15" fontWeight="700" fill="#16203d" data-tl-count>{view.easy ? 'un essai' : 'des barres'}</text>

          {/* Tom */}
          {view.show.tom && (
            <g data-tl-row="tom">
              <Kid y={ROW.tom - 6} name={tomName} hair="#6b4a2e" shirt="#7fb2ff" marked={view.marks.tom} />
              <g transform={`translate(0 ${ROW.tom})`} className={view.marks.tom ? 'is-marked' : undefined}>
                <Portions list={tomList} x0={X0} part={part} who="tom" value={view.value} pop={-1} dim={false} />
                <Marbles dots={tomDots} color="#7fb2ff" />
                {view.gift > 0 && (
                  <g key={`fly${view.fly}`} className={view.fly ? 'tlp-br-fly' : undefined} style={{ '--dx': `${dx}px`, '--dy': `${dy}px` }} data-tl-piece-on="tom">
                    <Portions list={pieceList} x0={X0 + 2 * view.tom * half} part={part} who="lina" value={view.value} pop={-1} dim={false} />
                    <Marbles dots={pieceDots} color="#f39bc0" />
                  </g>
                )}
                <rect
                  className={`tlp-br-hit${view.mode === 'give' ? ' can' : ''}${canPour && !view.marbles.tom ? ' can' : ''}`}
                  x={X0 - 6}
                  y={-6}
                  width={BAR_W + 12}
                  height={BAR_H + 12}
                  rx="12"
                  data-tl-drop={view.mode === 'give' ? 'tom' : undefined}
                  data-tl-pour="tom"
                  onClick={() => (view.mode === 'give' ? engine.gesture.drop() : engine.gesture.tap('tom'))}
                />
              </g>
            </g>
          )}

          {/* Lina */}
          {view.show.lina && (
            <g data-tl-row="lina">
              <Kid y={ROW.lina - 6} name={linaName} hair="#2b2440" shirt="#f39bc0" marked={view.marks.lina} />
              <g transform={`translate(0 ${ROW.lina})`} className={view.marks.lina ? 'is-marked' : undefined}>
                {view.gift > 0 && <rect x={linaEnd} y="0" width={fullLina - linaEnd} height={BAR_H} rx="6" fill="none" stroke="#e86fa3" strokeWidth="2" strokeDasharray="4 5" opacity=".6" />}
                <Portions list={linaList} x0={X0} part={part} who="lina" value={view.value} pop={view.pop} dim={false} />
                <Marbles dots={linaDots} color="#f39bc0" />
                <rect className={`tlp-br-hit${canPour && !view.marbles.lina ? ' can' : ''}`} x={X0 - 6} y={-6} width={BAR_W + 12} height={BAR_H + 12} rx="12" data-tl-pour="lina" onClick={() => engine.gesture.tap('lina')} />
              </g>
            </g>
          )}

          {/* what Lina has more than Tom, counted in parts */}
          {view.gap && view.show.tom && view.show.lina && gapParts > 0 && (
            <g className={`tlp-br-gap${view.marks.gap ? ' is-marked' : ''}`} data-tl-gap={gapParts}>
              <path d={`M${tomEnd} ${ROW.lina + BAR_H + 8}v10H${linaEnd}v-10`} stroke="#7a6ff0" strokeWidth="3.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
              <rect x={(tomEnd + linaEnd) / 2 - 62} y={ROW.lina + BAR_H + 24} width="124" height="26" rx="13" fill="#efeaff" stroke="#7a6ff0" strokeWidth="2" />
              <text x={(tomEnd + linaEnd) / 2} y={ROW.lina + BAR_H + 42} textAnchor="middle" fontSize="14" fontWeight="700" fill="#4a3f8f">{`écart : ${pieceLabel(L - T)}`}</text>
            </g>
          )}

          {/* level: « autant » */}
          {view.equal && (
            <g className="tlp-br-eq" data-tl-level>
              <line x1={tomEnd} y1={ROW.tom - 14} x2={tomEnd} y2={ROW.lina + BAR_H + 10} stroke="#f2b84b" strokeWidth="5" strokeDasharray="10 7" />
              {(view.gift > 0 || view.easy) && <text x={Math.min(tomEnd + 8, 316)} y={ROW.tom - 36} fontSize="16" fontWeight="700" fill="#16203d">autant !</text>}
            </g>
          )}

          {/* the gift's arrow and the data */}
          {view.arrow && view.show.tom && view.show.lina && !view.gift && (
            <g className="tlp-br-caps" data-tl-arrow>
              <path d={`M${linaEnd - half} ${ROW.lina - 6}C${linaEnd - half} ${ROW.lina - 50} ${tomEnd + 30} ${ROW.tom + BAR_H + 60} ${tomEnd + 12} ${ROW.tom + BAR_H + 10}`} stroke="#7a6ff0" strokeWidth="4" fill="none" strokeLinecap="round" />
              <path d={`M${tomEnd + 4} ${ROW.tom + BAR_H + 20}l8-12 8 12`} stroke="#7a6ff0" strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
              <rect x={Math.min(Math.max(tomEnd + 20, 150), 296)} y={ROW.tom + BAR_H + 22} width="92" height="28" rx="14" fill="#fff" stroke="#7a6ff0" strokeWidth="2.5" />
              <text x={Math.min(Math.max(tomEnd + 20, 150), 296) + 46} y={ROW.tom + BAR_H + 41} textAnchor="middle" fontSize="15" fontWeight="700" fill="#4a3f8f">{`${g} billes`}</text>
            </g>
          )}
          {view.tomCount !== null && view.show.tom && <text className="tlp-br-count" x="380" y={ROW.tom - 12} textAnchor="end" data-tl-counter="tom">{`${view.tomCount} billes`}</text>}
          {view.linaCount !== null && view.show.lina && <text className="tlp-br-count" x="380" y={ROW.lina - 12} textAnchor="end" data-tl-counter="lina">{`${view.linaCount} billes`}</text>}
          {view.totals && view.value !== null && view.tomCount === null && (
            <>
              <text className="tlp-br-count" x="380" y={ROW.tom - 12} textAnchor="end" data-tl-total="tom">{`${fmt((view.value * T) / 2)} billes`}</text>
              <text className="tlp-br-count" x="380" y={ROW.lina - 12} textAnchor="end" data-tl-total="lina">{`${fmt((view.value * L) / 2)} billes`}</text>
            </>
          )}
          <g className="tlp-br-legend">
            {view.easy ? (
              <text className="tlp-br-capb" x="198" y="440" textAnchor="middle">Essai : {view.lina === target ? 'deux fois plus !' : `${view.lina} part${view.lina > 1 ? 's' : ''} contre 1`}</text>
            ) : (
              <>
                {view.data >= 1 && view.show.tom && <text className="tlp-br-cap tlp-br-caps" x="198" y="444" textAnchor="middle" data-tl-caption="1">{`${tomName} : on ne sait pas combien, c’est une part.`}</text>}
                {view.data >= 2 && view.show.lina && <text className="tlp-br-cap tlp-br-caps" x="198" y="468" textAnchor="middle" data-tl-caption="2">{`${linaName} : ${k} fois plus, ${k} parts.`}</text>}
                {view.data >= 3 && view.show.lina && <text className="tlp-br-cap tlp-br-caps" x="198" y="492" textAnchor="middle" data-tl-caption="3">{`${linaName} donne ${g} billes : ils en ont autant.`}</text>}
              </>
            )}
          </g>
        </svg>
        {view.mode === 'build' && (
          <div className="tlp-br-ctl" role="group" aria-label="La barre de Lina">
            <button type="button" className="tlp-btn" data-tl-minus disabled={view.lina <= 1} onClick={() => engine.gesture.minus()}>− une part</button>
            <button type="button" className="tlp-btn" data-tl-plus disabled={view.lina >= engine.numbers.maxParts} onClick={() => engine.gesture.plus()}>＋ une part</button>
            <button type="button" className="tlp-btn y" data-tl-ready onClick={() => engine.gesture.ready()}>Prête !</button>
          </div>
        )}
        {view.mode === 'give' && (
          <div className="tlp-br-tray" role="group" aria-label="Les morceaux">
            {view.pieces.map((p) => (
              <button
                key={p.name}
                type="button"
                className={['tlp-br-chip', view.sel === p.name && 'on', view.last === p.name && 'last', drag?.name === p.name && 'lift'].filter(Boolean).join(' ')}
                data-tl-piece={p.name}
                data-tl-width={p.h}
                disabled={view.busy}
                onPointerDown={(e) => down(e, p.name)}
                onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), engine.gesture.select(p.name))}
              >
                <span className="bit" style={{ width: 8 + p.h * 6 }} />
                {pieceLabel(p.h)}
              </button>
            ))}
          </div>
        )}
        {drag && (
          <div className="tlp-br-ghost" style={{ left: drag.x - (pieceWidth(drag.name, k) * half) / 2, top: drag.y - BAR_H / 2, width: pieceWidth(drag.name, k) * half, height: BAR_H }} />
        )}
      </div>
      {sandbox && (
        <div className="tlp-card tlp-play tlp-pop" style={{ left: 430, top: 566, zIndex: 3 }} data-tl-sandbox>
          <h3>{sandbox.title}</h3>
          <div className="row">
            <button type="button" className="tlp-btn" data-tl-easy-minus disabled={Boolean(view.mode) || (view.easy && view.lina <= 1)} onClick={() => { hush?.(); engine.sandbox.step(-1, target); }}>− une part</button>
            <button type="button" className="tlp-btn" data-tl-easy-plus disabled={Boolean(view.mode) || (view.easy && view.lina >= 4)} onClick={() => { hush?.(); if (engine.sandbox.step(1, target) && sandbox.done) say?.(sandbox.done); }}>＋ une part</button>
            <button type="button" className="tlp-btn" title="Recommencer" aria-label="Recommencer" data-tl-easy-reset disabled={Boolean(view.mode)} onClick={() => { hush?.(); engine.sandbox.reset(); }}>↺</button>
          </div>
          <p>{!view.easy ? 'Tom a une part. Donne à Lina deux fois plus.' : view.lina === target ? 'Deux parts contre une : deux fois plus.' : `Lina : ${view.lina} part${view.lina > 1 ? 's' : ''}. Tom : 1 part.`}</p>
        </div>
      )}
    </>
  );
});
