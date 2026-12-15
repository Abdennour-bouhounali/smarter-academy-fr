/**
 * THE SCENE FAMILY « pattern » (THINKING_LAB.md « Voiced challenges », used by the lesson of method « 👁 J’observe »)
 * — a table of SMALL CASES he builds with his own hand. Figures made of pieces (chairs around tables put end to end,
 * matchsticks in a row of squares, L-shaped corners round a growing square) are drawn stage by stage in panels; what
 * each stage ADDS is drawn in coral, what was already there in brand blue; the count of each stage writes itself in a
 * table under the figures. A far case (10, 100) is built fast before his eyes and counted, so the world tests his
 * prediction. A second kind of board, `values`, is a table of the values of a formula (n = 1…10) with their verdict
 * « premier ? », where a pattern that held nine times breaks: the dots of 121 line up in an 11 × 11 square.
 * The scene draws ONLY in the box x 24–688, y 122–716 of the 1366 × 732 stage; Zéro, his bubble, the choices, the
 * typed number, the « Suite » button, the rule window and the notebook belong to the shell.
 *
 * Settings (`scene.props`): `boards: { <key>: board }`, a board being
 *   figures: { kind: 'tables' | 'matches' | 'odd', title, text, cols: [n], step, steps, unit, tray, slots?, single?,
 *              expr? }
 *     tables  n square tables end to end, a chair on each free side (pieces: the chairs) — 2n + 2
 *     matches n squares of matchsticks in a row (pieces: the sticks)                     — 3n + 1
 *     odd     n L-shaped corners round a square, the k-th made of 2k − 1 tiles (pieces: the corners) — n²
 *     cols: the stages of the table under the figures · step / steps: « table » / « tables » · unit: what is counted
 *     tray: what his hand takes (« une chaise ») · slots: panels side by side (default 3) · single: ONE panel that
 *     grows in place (the odd square) · expr: the row label of « 1 + 3 + 5 » (odd only)
 *   values:  { kind: 'values', title, formula, a, b, c, cols: [n], cards: [n] }   the values of a·n² + b·n + c; `cards`
 *            are the cases Zéro wrote on loose slips, in the order they lie on the desk
 *   text: `$…$` is maths (MathText).
 *
 * Actions — `do(name, args)` → a promise; every one accepts `instant: true` (no animation, resolves at once):
 *   show  { board, panels?: [n], counts?: [n], glow?: [n], far?: n, cells?: [n], dots?: n }   a board in a given
 *         state (panels complete, counts written, new pieces glowing, the far case built, values shown); resets the rest
 *   add   { n }      the panel of stage n appears whole, its new pieces flying in; its count is written
 *   count { n }      the count of stage n is written in the table
 *   glow  { n }      the new pieces of panel n glow
 *   far   { n }      the far case n is built fast over the panels and counted (n > 12: the first three, « … », the
 *                    last two, the counter running to the end); its count is written in the table
 *   cell  { n }      (values) the value of case n and its verdict appear
 *   dots  { n }      (values) the value of case n as dots, which line up in a rectangle p × q (its smallest factor)
 *   clear            back to an empty board (as `stop()`)
 *
 * Acts — `act(name, args, ctx)` → resolves when HE has done the gesture; `args.hint` is shown in the zone meanwhile:
 *   build { n, say?: { miss } }   the panel of stage n with the NEW pieces as dashed slots; he drags the piece of the
 *                                 tray onto each slot (or taps the tray then a slot, or taps a slot); a drop beside
 *                                 every slot hears `miss`. Resolves when every slot is filled and the count written.
 *   grow  { upto }                he presses « ＋ Construis l’étape suivante »: each press adds the next stage whole
 *                                 (new pieces in coral) and its count; resolves when stage `upto` is there
 *   mark  { n, say: { new, old } }  he touches a piece of panel n: a NEW one makes them all glow (`new`, heard to the
 *                                 end, then resolves); one that was already there hears `old` and flashes
 *   order { say: { wrong } }      (values) he drags each slip onto the column of its n (or taps a slip then a cell);
 *                                 a wrong column hears `wrong`, the slip goes back; resolves when all are placed
 *   try   { cells: [n] }          (values) he touches the cells of those cases: each shows its value and verdict;
 *                                 resolves when all are shown
 * `settle(act, args)` leaves at once what his finished gesture leaves. `stop()` → an empty board.
 * Handles: root `data-tl-scene="pattern"`, `data-tl-board`, `data-tl-mode`; `data-tl-panel=n`, `data-tl-piece=id`
 * (+ `data-tl-new` 1/0), `data-tl-slot=id`, `data-tl-tray`, `data-tl-grow`, `data-tl-count=n`, `data-tl-far=n`,
 * `data-tl-card=n`, `data-tl-cell=n`, `data-tl-dots`.
 *
 * The logic is `createPattern` (pure, no DOM), the geometry `figure` / `patternCount` / `formulaValue`, and the
 * drawing `PatternView` (pure render): all tested without a DOM.
 */
import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react';
import MathText from '../../../../lessons/common/components/MathText';
import './pattern.css';

const EMPTY = { board: null, panels: [], counts: {}, glow: {}, far: null, cells: {}, dots: null, mode: null, armed: null, miss: null, still: true };
const NO_BOARDS = {};
const FULL_FAR = 12; // up to this stage the far case is drawn whole
const defaultSleep = (ms) => new Promise((r) => setTimeout(r, ms));
const sortPanels = (list) => list.slice().sort((a, b) => a.n - b.n);

// ── the geometry, in units (a table, a square, a tile is 1) ──

/** The pieces of stage n of a figure: `born` is the stage that added the piece, `w` what it counts. */
export function figure(kind, n) {
  const items = [];
  const decor = [];
  if (kind === 'tables') {
    for (let k = 1; k <= n; k += 1) decor.push({ id: `T${k}`, x: k - 1, y: 0 });
    items.push({ id: 'l', born: 1, w: 1, t: 'chair', x: -0.36, y: 0.5, side: 'l' });
    for (let k = 1; k <= n; k += 1) {
      items.push({ id: `t${k}`, born: k, w: 1, t: 'chair', x: k - 0.5, y: -0.36, side: 't' });
      items.push({ id: `b${k}`, born: k, w: 1, t: 'chair', x: k - 0.5, y: 1.36, side: 'b' });
    }
    items.push({ id: 'r', born: 1, w: 1, t: 'chair', x: n + 0.36, y: 0.5, side: 'r' });
    return { items, decor, x0: -0.62, y0: -0.62, bw: n + 1.24, bh: 2.24 };
  }
  if (kind === 'matches') {
    items.push({ id: 'v0', born: 1, w: 1, t: 'stick', x: 0, y: 0, dx: 0, dy: 1 });
    for (let k = 1; k <= n; k += 1) {
      items.push({ id: `h${k}`, born: k, w: 1, t: 'stick', x: k - 1, y: 0, dx: 1, dy: 0 });
      items.push({ id: `g${k}`, born: k, w: 1, t: 'stick', x: k - 1, y: 1, dx: 1, dy: 0 });
      items.push({ id: `v${k}`, born: k, w: 1, t: 'stick', x: k, y: 0, dx: 0, dy: 1 });
    }
    return { items, decor, x0: -0.14, y0: -0.14, bw: n + 0.28, bh: 1.28 };
  }
  if (kind === 'odd') {
    for (let k = 1; k <= n; k += 1) items.push({ id: `q${k}`, born: k, w: 2 * k - 1, t: 'L', k, x: 0, y: 0 });
    return { items, decor, x0: 0, y0: 0, bw: Math.max(1, n), bh: Math.max(1, n) };
  }
  return { items, decor, x0: 0, y0: 0, bw: 1, bh: 1 };
}

/** What stage n of a figure counts (chairs, sticks, tiles). */
export const patternCount = (kind, n) => figure(kind, n).items.reduce((s, it) => s + it.w, 0);

/** The value of a·n² + b·n + c. */
export const formulaValue = (board, n) => Number(board.a ?? 1) * n * n + Number(board.b ?? 0) * n + Number(board.c ?? 0);

/** The smallest factor of v (v itself when v is prime). */
export function smallestFactor(v) {
  for (let p = 2; p * p <= v; p += 1) if (v % p === 0) return p;
  return v;
}

/** The sum of the first n odd numbers, written. */
export function oddExpr(n) {
  if (n <= 5) return Array.from({ length: n }, (_, i) => 2 * i + 1).join(' + ');
  return `1 + 3 + … + ${2 * n - 1}`;
}

/** The scene's logic: a state, the actions, the acts and his gestures. `onChange(state)` after every change. */
export function createPattern({ boards = {}, fx = () => {}, sleep = defaultSleep, onChange = () => {} } = {}) {
  let s = EMPTY;
  let pending = null;
  let gen = 0;
  const set = (p) => {
    s = { ...s, ...p };
    onChange(s);
  };
  const board = () => boards[s.board] ?? {};
  const countOf = (n) => (board().kind === 'values' ? formulaValue(board(), n) : patternCount(board().kind, n));
  const pause = (ms, args) => {
    set({ still: Boolean(args?.instant) });
    return args?.instant || !ms ? Promise.resolve() : sleep(ms);
  };
  /** The panels with stage n complete (a single board keeps one panel, the last). */
  const withPanel = (panels, n, filled = null) => {
    if (board().single) return [{ n, filled }];
    return sortPanels([...panels.filter((p) => p.n !== n), { n, filled }]);
  };
  const newIds = (n) => figure(board().kind, n).items.filter((it) => it.born === n).map((it) => it.id);
  const done = (p) => {
    pending = null;
    p.ctx?.zone?.(null);
    set({ mode: null, armed: null, miss: null });
  };

  const actions = {
    show: (a) => {
      gen += 1;
      pending = null;
      s = { ...EMPTY, board: a.board ?? null };
      const panels = (a.panels ?? []).reduce((list, n) => withPanel(list, Number(n)), []);
      const counts = Object.fromEntries((a.counts ?? []).map((n) => [Number(n), countOf(Number(n))]));
      const far = a.far != null ? { n: Number(a.far), k: Number(a.far), shown: countOf(Number(a.far)), done: true } : null;
      if (far) counts[far.n] = far.shown;
      set({
        panels,
        counts,
        glow: Object.fromEntries((a.glow ?? []).map((n) => [Number(n), true])),
        far,
        cells: Object.fromEntries((a.cells ?? []).map((n) => [Number(n), true])),
        dots: a.dots ? { n: Number(a.dots), arranged: true } : null,
        still: true,
      });
      return Promise.resolve();
    },
    add: (a) => {
      const n = Number(a.n);
      set({ panels: withPanel(s.panels, n), counts: { ...s.counts, [n]: countOf(n) } });
      if (!a.instant) fx('up');
      return pause(700, a);
    },
    count: (a) => {
      const n = Number(a.n);
      set({ counts: { ...s.counts, [n]: countOf(n) } });
      if (!a.instant) fx('jot');
      return pause(400, a);
    },
    glow: (a) => {
      set({ glow: { ...s.glow, [Number(a.n)]: true } });
      return pause(400, a);
    },
    far: async (a) => {
      const n = Number(a.n);
      const total = countOf(n);
      const my = gen;
      if (a.instant) {
        set({ far: { n, k: n, shown: total, done: true }, counts: { ...s.counts, [n]: total }, still: true });
        return;
      }
      fx('up');
      set({ still: false });
      const whole = Math.min(n, n <= FULL_FAR ? n : 3);
      for (let k = 1; k <= whole; k += 1) {
        if (my !== gen) return;
        set({ far: { n, k, shown: countOf(k), done: false } });
        await sleep(n <= FULL_FAR ? 140 : 260);
      }
      if (n > FULL_FAR) {
        const from = countOf(whole);
        for (let i = 1; i <= 16; i += 1) {
          if (my !== gen) return;
          set({ far: { n, k: n, shown: Math.round(from + ((total - from) * i) / 16), done: false } });
          await sleep(70);
        }
      }
      if (my !== gen) return;
      set({ far: { n, k: n, shown: total, done: true }, counts: { ...s.counts, [n]: total } });
      fx('jot');
      await sleep(600);
    },
    cell: (a) => {
      set({ cells: { ...s.cells, [Number(a.n)]: true } });
      if (!a.instant) fx('tap');
      return pause(500, a);
    },
    dots: async (a) => {
      const n = Number(a.n);
      if (a.instant) {
        set({ dots: { n, arranged: true }, still: true });
        return;
      }
      const my = gen;
      set({ dots: { n, arranged: false }, still: false });
      await sleep(700);
      if (my !== gen) return;
      fx('up');
      set({ dots: { n, arranged: true } });
      await sleep(1600);
    },
    clear: () => stop(),
  };

  const acts = {
    build: (a) => {
      const n = Number(a.n);
      const have = s.panels.find((p) => p.n === n);
      if (have && have.filled === null) return { kind: 'build', n, left: new Set() };
      set({ panels: withPanel(s.panels, n, have?.filled ?? []) });
      const filled = new Set(have?.filled ?? []);
      return { kind: 'build', n, left: new Set(newIds(n).filter((id) => !filled.has(id))) };
    },
    grow: (a) => ({ kind: 'grow', upto: Number(a.upto) }),
    mark: (a) => ({ kind: 'mark', n: Number(a.n) }),
    order: () => ({ kind: 'order', left: new Set((board().cards ?? []).map(Number).filter((n) => !s.cells[n])) }),
    try: (a) => ({ kind: 'try', left: new Set((a.cells ?? []).map(Number).filter((n) => !s.cells[n])) }),
  };

  /** What the drawing needs of a mode (its sets as sorted lists). */
  const modeView = (m) => ({ kind: m.kind, n: m.n ?? null, left: m.left ? [...m.left].sort((x, y) => String(x).localeCompare(String(y))) : null });

  function act(name, args = {}, ctx = {}) {
    if (!acts[name]) return Promise.resolve();
    return new Promise((resolve) => {
      const mode = acts[name](args);
      pending = { name, args, ctx, resolve, mode, gen };
      if (args.hint) ctx.zone?.({ kind: 'label', text: args.hint });
      set({ mode: modeView(mode), armed: null, miss: null });
      const already =
        (mode.left && mode.left.size === 0) ||
        (mode.kind === 'grow' && s.panels.some((p) => p.n >= mode.upto && p.filled === null));
      if (already) {
        if (mode.kind === 'build') finishBuild(mode.n);
        done(pending);
        resolve();
      }
    });
  }

  function finishBuild(n) {
    set({ panels: withPanel(s.panels, n), counts: { ...s.counts, [n]: countOf(n) } });
  }

  function settle(name, args = {}) {
    pending = null;
    s = { ...s, mode: null, armed: null, miss: null, still: true };
    if (name === 'build') {
      const n = Number(args.n);
      s = { ...s, panels: withPanel(s.panels, n), counts: { ...s.counts, [n]: countOf(n) } };
    }
    if (name === 'grow') {
      const top = Math.max(0, ...s.panels.map((p) => p.n));
      let { panels, counts } = s;
      for (let n = top + 1; n <= Number(args.upto); n += 1) {
        panels = board().single ? [{ n, filled: null }] : sortPanels([...panels.filter((p) => p.n !== n), { n, filled: null }]);
        counts = { ...counts, [n]: countOf(n) };
      }
      s = { ...s, panels, counts };
    }
    if (name === 'mark') s = { ...s, glow: { ...s.glow, [Number(args.n)]: true } };
    if (name === 'order') s = { ...s, cells: { ...s.cells, ...Object.fromEntries((board().cards ?? []).map((n) => [Number(n), true])) } };
    if (name === 'try') s = { ...s, cells: { ...s.cells, ...Object.fromEntries((args.cells ?? []).map((n) => [Number(n), true])) } };
    onChange(s);
    return Promise.resolve();
  }

  function stop() {
    gen += 1;
    pending = null;
    s = EMPTY;
    onChange(s);
    return Promise.resolve();
  }

  const gesture = {
    /** He takes a piece or a slip: his gesture cuts what Zéro was saying. */
    grab: () => {
      pending?.ctx.hush?.();
      if (s.armed) set({ armed: null });
    },
    /** A tap on the tray or a slip: it is in his hand until he taps where it goes. */
    arm: (what) => {
      const p = pending;
      if (!p) return;
      p.ctx.hush?.();
      const same = s.armed && s.armed.type === what?.type && s.armed.n === what?.n;
      set({ armed: same ? null : what });
      if (!same) fx('tap');
    },
    /** What he holds is let go on a target: { slot: id } · { cell: n } · null (beside every target). */
    drop: async (what, target) => {
      const p = pending;
      if (!p) return;
      const m = p.mode;
      if (m.kind === 'build' && what?.type === 'piece') {
        if (target?.slot !== undefined && m.left.has(target.slot)) {
          p.ctx.hush?.();
          m.left.delete(target.slot);
          const panel = s.panels.find((x) => x.n === m.n);
          const filled = [...(panel?.filled ?? []), target.slot];
          set({ panels: withPanel(s.panels, m.n, filled), mode: modeView(m), still: false, miss: null, armed: m.left.size ? s.armed : null });
          fx('tap');
          if (m.left.size) return;
          finishBuild(m.n);
          fx('jot');
          done(p);
          await sleep(600);
          if (p.gen === gen) p.resolve();
          return;
        }
        if (!target && p.args.say?.miss) {
          p.ctx.hush?.();
          set({ armed: null });
          p.ctx.say?.(p.args.say.miss, 'bad');
        }
        return;
      }
      if (m.kind === 'order' && what?.type === 'card') {
        const n = Number(what.n);
        if (!m.left.has(n) || target?.cell === undefined) return;
        p.ctx.hush?.();
        if (Number(target.cell) === n) {
          m.left.delete(n);
          set({ cells: { ...s.cells, [n]: true }, mode: modeView(m), armed: null, still: false });
          fx('tap');
          if (m.left.size) return;
          fx('jot');
          done(p);
          await sleep(500);
          if (p.gen === gen) p.resolve();
          return;
        }
        set({ armed: null, miss: `c${target.cell}` });
        await p.ctx.say?.(p.args.say?.wrong, 'bad');
        if (p.gen === gen && s.miss === `c${target.cell}`) set({ miss: null });
      }
    },
    grow: async () => {
      const p = pending;
      if (p?.mode.kind !== 'grow') return;
      const top = Math.max(0, ...s.panels.map((x) => x.n));
      if (top >= p.mode.upto) return;
      p.ctx.hush?.();
      const n = top + 1;
      set({ panels: withPanel(s.panels, n), counts: { ...s.counts, [n]: countOf(n) }, still: false });
      fx('up');
      if (n < p.mode.upto) return;
      done(p);
      await sleep(800);
      if (p.gen === gen) p.resolve();
    },
    touch: async (n, id) => {
      const p = pending;
      if (p?.mode.kind !== 'mark' || Number(n) !== p.mode.n) return;
      const it = figure(board().kind, p.mode.n).items.find((x) => x.id === id);
      if (!it) return;
      p.ctx.hush?.();
      if (it.born === p.mode.n) {
        set({ glow: { ...s.glow, [p.mode.n]: true }, miss: null, still: false });
        fx('jot');
        done(p);
        await p.ctx.say?.(p.args.say?.new, 'good');
        if (p.gen === gen) p.resolve();
        return;
      }
      set({ miss: id, still: false });
      await p.ctx.say?.(p.args.say?.old, 'bad');
      if (p.gen === gen && s.miss === id) set({ miss: null });
    },
    cell: async (n) => {
      const p = pending;
      if (p?.mode.kind !== 'try' || !p.mode.left.has(Number(n))) return;
      p.ctx.hush?.();
      p.mode.left.delete(Number(n));
      set({ cells: { ...s.cells, [Number(n)]: true }, mode: modeView(p.mode), still: false });
      fx('tap');
      if (p.mode.left.size) return;
      done(p);
      await sleep(600);
      if (p.gen === gen) p.resolve();
    },
  };

  return {
    get state() {
      return s;
    },
    do: (name, args = {}) => (actions[name] ? Promise.resolve(actions[name](args)).then(() => undefined) : Promise.resolve()),
    act,
    settle,
    stop,
    gesture,
  };
}

// ── the drawing ──

const BLUE = '#3b6cf6';
const BLUE_D = '#2a50c8';
const NEW = '#e86fa3';
const TURQ = '#19a3a8';

/** One piece at the scale u (px per unit). tone: 'old' | 'new' | 'ghost'. */
function Piece({ it, u, tone }) {
  const fill = tone === 'new' ? NEW : BLUE;
  if (it.t === 'chair') {
    const c = 0.42 * u;
    const back = { t: [0, -1], b: [0, 1], l: [-1, 0], r: [1, 0] }[it.side] ?? [0, -1];
    return (
      <g style={{ transform: `translate(${it.x * u}px,${it.y * u}px)` }} className="tlp-pt-mv">
        <g className="tlp-pt-pop">
          <rect className="hit" x={-0.34 * u} y={-0.34 * u} width={0.68 * u} height={0.68 * u} />
          {tone === 'ghost' ? (
            <rect className="ghost" x={-c / 2} y={-c / 2} width={c} height={c} rx={c * 0.25} />
          ) : (
            <>
              <rect x={-c / 2} y={-c / 2} width={c} height={c} rx={c * 0.25} fill={fill} stroke={BLUE_D} strokeWidth="2" />
              <rect x={back[0] ? (back[0] > 0 ? c / 2 - 2 : -c / 2 - 4) : -c / 2} y={back[1] ? (back[1] > 0 ? c / 2 - 2 : -c / 2 - 4) : -c / 2}
                width={back[0] ? 6 : c} height={back[1] ? 6 : c} rx="3" fill={BLUE_D} />
            </>
          )}
        </g>
      </g>
    );
  }
  if (it.t === 'stick') {
    const ax = it.dx * 0.07 * u;
    const ay = it.dy * 0.07 * u;
    const ex = it.dx * u - ax;
    const ey = it.dy * u - ay;
    return (
      <g style={{ transform: `translate(${it.x * u}px,${it.y * u}px)` }} className="tlp-pt-mv">
        <g className="tlp-pt-pop">
          <line className="hit" x1={ax} y1={ay} x2={ex} y2={ey} strokeWidth={Math.max(16, 0.34 * u)} />
          {tone === 'ghost' ? (
            <line className="ghost" x1={ax} y1={ay} x2={ex} y2={ey} strokeWidth={Math.max(4, 0.1 * u)} />
          ) : (
            <>
              <line x1={ax} y1={ay} x2={ex} y2={ey} stroke={fill} strokeWidth={Math.max(4, 0.11 * u)} strokeLinecap="round" />
              <circle cx={ex} cy={ey} r={Math.max(3.5, 0.08 * u)} fill="#f2b84b" stroke={BLUE_D} strokeWidth="1.5" />
            </>
          )}
        </g>
      </g>
    );
  }
  if (it.t === 'L') {
    const k = it.k;
    const tiles = [];
    for (let i = 0; i < k; i += 1) tiles.push([i, k - 1]);
    for (let j = 0; j < k - 1; j += 1) tiles.push([k - 1, j]);
    const col = tone === 'new' ? NEW : k % 2 ? BLUE : TURQ;
    return (
      <g className="tlp-pt-mv">
        <g className="tlp-pt-pop">
          {tiles.map(([x, y]) => (
            <rect key={`${x}-${y}`} className={tone === 'ghost' ? 'ghost' : undefined} x={(x + 0.05) * u} y={(y + 0.05) * u} width={0.9 * u} height={0.9 * u} rx={0.14 * u}
              fill={tone === 'ghost' ? undefined : col} stroke={tone === 'ghost' ? undefined : BLUE_D} strokeWidth={tone === 'ghost' ? undefined : 1.5} />
          ))}
        </g>
      </g>
    );
  }
  return null;
}

/** A figure (stage n) in a box w × h. `box`: the bounds that place it (another stage's, for a square that grows in place). */
function Figure({ kind, n, w, h, u, box, filled, panelN, glow, miss, mode, on, tint = true, far = false }) {
  const f = figure(kind, n);
  const b = box ?? f;
  const ox = (w - b.bw * u) / 2 - b.x0 * u;
  const oy = (h - b.bh * u) / 2 - b.y0 * u;
  const building = filled !== null && filled !== undefined;
  const marking = mode?.kind === 'mark' && mode.n === panelN;
  return (
    <svg className="tlp-pt-fig" width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
      <g transform={`translate(${ox} ${oy})`}>
        {f.decor.map((d) => (
          <g key={d.id} style={{ transform: `translate(${d.x * u}px,${d.y * u}px)` }} className="tlp-pt-mv">
            <rect className="tlp-pt-desk" x={0.04 * u} y={0.04 * u} width={0.92 * u} height={0.92 * u} rx={0.1 * u} />
          </g>
        ))}
        {f.items.map((it) => {
          const isNew = it.born === n && n > 1 && tint && !far;
          const ghost = building && it.born === n && !filled.includes(it.id);
          const tone = ghost ? 'ghost' : isNew ? 'new' : 'old';
          const cls = ['tlp-pt-pc', ghost && 'slot', isNew && glow && 'glow', marking && 'can', miss === it.id && 'miss', far && kind === 'odd' && 'far'].filter(Boolean).join(' ');
          const attrs = ghost
            ? { 'data-tl-slot': it.id, onClick: (e) => { e.stopPropagation(); on.slot?.(it.id); } }
            : { 'data-tl-piece': it.id, 'data-tl-new': it.born === n ? '1' : '0', onClick: marking ? (e) => { e.stopPropagation(); on.touch?.(panelN, it.id); } : undefined };
          return (
            <g key={it.id} className={cls} {...attrs}>
              <Piece it={it} u={u} tone={far && kind === 'odd' ? 'old' : tone} />
            </g>
          );
        })}
      </g>
    </svg>
  );
}

const PANEL_W = 632;
const PANEL_H = 252;
const GAP = 10;

const stepName = (b, n) => `${n} ${n > 1 ? b.steps ?? b.step ?? '' : b.step ?? ''}`.trim();

function Panels({ b, state, on }) {
  const slots = b.single ? 1 : Math.max(1, Number(b.slots ?? 3));
  const pw = (PANEL_W - GAP * (slots - 1)) / slots;
  const top = b.single ? Number(b.max ?? 4) : slots;
  const big = figure(b.kind, top);
  const fh = PANEL_H - 40;
  const u = Math.min((pw - 20) / big.bw, (fh - 10) / big.bh, 64);
  const shown = b.single ? state.panels.slice(-1) : state.panels;
  return (
    <div className="tlp-pt-panels">
      {shown.map((p) => {
        const i = b.single ? 0 : p.n - 1;
        const building = p.filled !== null;
        return (
          <div key={b.single ? 'one' : p.n} className={`tlp-pt-panel${building ? ' building' : ''}`} data-tl-panel={p.n} style={{ left: i * (pw + GAP), width: pw }}>
            <b>{stepName(b, p.n)}</b>
            <Figure kind={b.kind} n={p.n} w={pw} h={fh} u={u} box={b.single ? big : null} filled={p.filled} panelN={p.n} glow={state.glow[p.n]} miss={state.miss} mode={state.mode} on={on} />
          </div>
        );
      })}
      {state.far && <Far b={b} far={state.far} />}
    </div>
  );
}

function Far({ b, far }) {
  const w = PANEL_W - 190;
  const h = PANEL_H - 50;
  const whole = far.n <= FULL_FAR || far.k <= 3;
  let body;
  if (whole) {
    const f = figure(b.kind, far.k);
    const top = figure(b.kind, far.n);
    const u = Math.min((w - 16) / top.bw, (h - 8) / top.bh, 60);
    body = <Figure kind={b.kind} n={far.k} w={w} h={h} u={u} box={b.kind === 'odd' ? top : { ...f, x0: top.x0, bw: top.bw }} filled={null} far tint={false} on={{}} />;
  } else {
    const a = figure(b.kind, 3);
    const z = figure(b.kind, 2);
    const u = Math.min((w - 70) / (a.bw + z.bw), (h - 30) / a.bh, 48);
    const wa = a.bw * u + 8;
    const wz = z.bw * u + 8;
    body = (
      <div className="tlp-pt-cut">
        <Figure kind={b.kind} n={3} w={wa} h={a.bh * u + 8} u={u} filled={null} far tint={false} on={{}} />
        <span>…</span>
        <Figure kind={b.kind} n={2} w={wz} h={z.bh * u + 8} u={u} filled={null} far tint={false} on={{}} />
        <i>{stepName(b, far.n)}</i>
      </div>
    );
  }
  return (
    <div className={`tlp-pt-far${far.done ? ' done' : ''}`} data-tl-far={far.n}>
      <b className="lab">{stepName(b, far.n)}</b>
      <div className="fig">{body}</div>
      <div className="ctr">
        <strong>{far.shown}</strong>
        <small>{b.unit}</small>
      </div>
    </div>
  );
}

function Table({ b, state }) {
  const cols = b.cols ?? [];
  const row = (label, cells, cls) => (
    <div className={`tlp-pt-row ${cls}`}>
      <span className="lb"><MathText>{label}</MathText></span>
      {cells}
    </div>
  );
  return (
    <div className="tlp-pt-table" data-tl-table>
      {row(b.steps ?? '', cols.map((n) => <span key={n}>{n}</span>), 'hd')}
      {b.expr && row(b.expr, cols.map((n) => <span key={n} className="ex">{n in state.counts ? oddExpr(n) : ''}</span>), 'xp')}
      {row(b.unit ?? '', cols.map((n) => (
        <span key={n} data-tl-count={n} className={n in state.counts ? 'on' : 'q'}>
          {n in state.counts ? <em key={state.counts[n]}>{state.counts[n]}</em> : '?'}
        </span>
      )), 'vl')}
    </div>
  );
}

function Tray({ b, state, on }) {
  const m = state.mode;
  if (m?.kind !== 'build') return null;
  const left = m.left?.length ?? 0;
  const u = b.kind === 'odd' ? Math.min(22, 84 / Math.max(1, m.n)) : 54;
  const it = b.kind === 'odd' ? { t: 'L', k: m.n, x: 0, y: 0 } : b.kind === 'matches' ? { t: 'stick', x: 0, y: 0, dx: 1, dy: 0 } : { t: 'chair', x: 0, y: 0, side: 't' };
  const w = b.kind === 'odd' ? m.n * u + 4 : b.kind === 'matches' ? 70 : 48;
  const h = b.kind === 'odd' ? m.n * u + 4 : b.kind === 'matches' ? 20 : 48;
  return (
    <button type="button" className={`tlp-pt-tray${state.armed ? ' armed' : ''}`} data-tl-tray onPointerDown={(e) => on.begin?.(e, { type: 'piece' })} onClick={(e) => e.stopPropagation()}>
      <svg width={w} height={h} viewBox={`${it.t === 'chair' ? -24 : it.t === 'stick' ? -4 : -2} ${it.t === 'chair' ? -24 : it.t === 'stick' ? -10 : -2} ${w} ${h}`} aria-hidden="true">
        <Piece it={it} u={u} tone="new" />
      </svg>
      <span>Glisse {b.tray}{left > 1 ? <small> ×{left}</small> : null}</span>
    </button>
  );
}

/** The values of a formula, case by case, with the verdict « premier ? ». */
function Values({ b, state, on }) {
  const cols = b.cols ?? [];
  const m = state.mode;
  return (
    <>
      <div className="tlp-pt-table vals" data-tl-table>
        <div className="tlp-pt-row hd"><span className="lb"><MathText>$n$</MathText></span>{cols.map((n) => <span key={n}>{n}</span>)}</div>
        <div className="tlp-pt-row vl">
          <span className="lb"><MathText>{b.formula ?? ''}</MathText></span>
          {cols.map((n) => {
            const can = (m?.kind === 'try' && m.left?.includes(n)) || (m?.kind === 'order' && !state.cells[n] && (b.cards ?? []).includes(n));
            const cls = [state.cells[n] ? 'on' : 'q', can && 'can', state.miss === `c${n}` && 'miss'].filter(Boolean).join(' ');
            return (
              <span key={n} className={cls} data-tl-cell={n} onClick={(e) => { e.stopPropagation(); on.cell?.(n); }}>
                {state.cells[n] ? <em>{formulaValue(b, n)}</em> : '?'}
              </span>
            );
          })}
        </div>
        <div className="tlp-pt-row pr">
          <span className="lb">premier ?</span>
          {cols.map((n) => {
            if (!state.cells[n]) return <span key={n} />;
            const v = formulaValue(b, n);
            const p = smallestFactor(v);
            return p === v ? <span key={n} className="yes">✓</span> : <span key={n} className="no">{p} × {v / p}</span>;
          })}
        </div>
      </div>
      {m?.kind === 'order' && (
        <div className="tlp-pt-cards">
          {(b.cards ?? []).filter((n) => !state.cells[n]).map((n) => (
            <button key={n} type="button" className={`tlp-pt-card${state.armed?.n === n ? ' armed' : ''}`} data-tl-card={n} onPointerDown={(e) => on.begin?.(e, { type: 'card', n })} onClick={(e) => e.stopPropagation()}>
              <small><MathText>{`$n = ${n}$`}</MathText></small>
              <b>{formulaValue(b, n)}</b>
            </button>
          ))}
        </div>
      )}
      {state.dots && <Dots b={b} dots={state.dots} />}
    </>
  );
}

function Dots({ b, dots }) {
  const v = formulaValue(b, dots.n);
  const p = smallestFactor(v);
  const q = v / p;
  const pitch = 15;
  const cx = 200;
  const cy = 160;
  const per = 24;
  const list = Array.from({ length: v }, (_, i) => {
    const sx = cx - (per * 13) / 2 + (i % per) * 13 + ((Math.floor(i / per) % 2) * 6);
    const sy = cy - 40 + Math.floor(i / per) * 13;
    const gx = cx - (q * pitch) / 2 + (i % q) * pitch;
    const gy = cy - (p * pitch) / 2 + Math.floor(i / q) * pitch;
    return dots.arranged ? [gx, gy] : [sx, sy];
  });
  return (
    <div className={`tlp-pt-dots${dots.arranged ? ' arranged' : ''}`} data-tl-dots={dots.n} data-tl-arranged={dots.arranged ? '1' : '0'}>
      {list.map(([x, y], i) => (
        <i key={i} style={{ transform: `translate(${x}px,${y}px)`, transitionDelay: `${(i % 30) * 8}ms` }} />
      ))}
      {dots.arranged && (
        <p className="cap">
          <b>{v}</b> points<br />
          {p === v ? 'une seule rangée' : <>= <b>{p}</b> rangées de <b>{q}</b><br /><strong>{v} = {p} × {q}</strong></>}
        </p>
      )}
    </div>
  );
}

/** The board, drawn from a state. `on`: { slot(id), touch(n, id), cell(n), grow(), begin(event, what), loose() }. */
export function PatternView({ boards = {}, state, on = {}, float = null, rootRef }) {
  const b = state.board ? boards[state.board] : null;
  const mode = state.mode;
  const cls = ['tlp-pt', state.still && 'tlp-pt-still', mode && `is-${mode.kind}`, state.armed && 'armed'].filter(Boolean).join(' ');
  return (
    <div className={cls} ref={rootRef} data-tl-scene="pattern" data-tl-board={state.board ?? ''} data-tl-mode={mode?.kind ?? ''} onClick={on.loose}>
      {b && (
        <>
          <div className="tlp-pt-head">
            <h2>{b.title}</h2>
            {b.kind === 'values' ? <p className="fm"><MathText>{b.formula ?? ''}</MathText></p> : <p><MathText>{b.text ?? ''}</MathText></p>}
          </div>
          {b.kind === 'values' ? (
            <Values b={b} state={state} on={on} />
          ) : (
            <>
              <Panels b={b} state={state} on={on} />
              <Table b={b} state={state} />
              <div className="tlp-pt-foot">
                <Tray b={b} state={state} on={on} />
                {mode?.kind === 'grow' && (
                  <button type="button" className="tlp-pt-grow" data-tl-grow onClick={(e) => { e.stopPropagation(); on.grow?.(); }}>
                    ＋ Construis l’étape suivante
                  </button>
                )}
              </div>
            </>
          )}
          {float && (
            <div className="tlp-pt-float" style={{ transform: `translate(${float.x}px,${float.y}px)` }}>
              {float.what.type === 'card' ? <b>{formulaValue(b, float.what.n)}</b> : <i />}
            </div>
          )}
        </>
      )}
    </div>
  );
}

export const Scene = forwardRef(function PatternScene({ props, fx }, ref) {
  const boards = props?.boards ?? NO_BOARDS;
  const [state, setState] = useState(EMPTY);
  const fxRef = useRef(fx);
  fxRef.current = fx;
  const engine = useMemo(() => createPattern({ boards, fx: (n) => fxRef.current?.(n), onChange: setState }), [boards]);
  const rootRef = useRef(null);
  const [float, setFloat] = useState(null);
  const drag = useRef(null);
  useEffect(() => () => drag.current?.end(), []);

  /** He presses on the tray or a slip: a drag if he moves, a tap (the piece in his hand) if he does not. */
  const begin = (e, what) => {
    e.preventDefault();
    e.stopPropagation();
    const root = rootRef.current;
    if (!root) return;
    const r = root.getBoundingClientRect();
    const k = r.width / root.offsetWidth;
    const K = Number.isFinite(k) && k > 0 ? k : 1;
    const at = (ev) => ({ x: (ev.clientX - r.left) / K, y: (ev.clientY - r.top) / K });
    const x0 = e.clientX;
    const y0 = e.clientY;
    let moved = false;
    const move = (ev) => {
      if (!moved && Math.hypot(ev.clientX - x0, ev.clientY - y0) > 6) {
        moved = true;
        engine.gesture.grab();
      }
      if (moved) setFloat({ ...at(ev), what });
    };
    const end = (ev) => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', end);
      drag.current = null;
      setFloat(null);
      if (!ev) return;
      if (!moved) {
        engine.gesture.arm(what);
        return;
      }
      const el = document.elementFromPoint(ev.clientX, ev.clientY);
      const slot = el?.closest?.('[data-tl-slot]');
      const cell = el?.closest?.('[data-tl-cell]');
      if (slot) engine.gesture.drop(what, { slot: slot.getAttribute('data-tl-slot') });
      else if (cell) engine.gesture.drop(what, { cell: Number(cell.getAttribute('data-tl-cell')) });
      else if (el && root.contains(el) && !el.closest('[data-tl-tray],[data-tl-card]')) engine.gesture.drop(what, null);
    };
    drag.current?.end();
    drag.current = { end: () => end(null) };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', end);
  };

  const on = {
    begin,
    grow: engine.gesture.grow,
    touch: engine.gesture.touch,
    /** A slot tapped: the piece in his hand goes there (a tap on a slot alone places one too). */
    slot: (id) => engine.gesture.drop({ type: 'piece' }, { slot: id }),
    cell: (n) => {
      const st = engine.state;
      if (st.mode?.kind === 'try') engine.gesture.cell(n);
      else if (st.mode?.kind === 'order' && st.armed?.type === 'card') engine.gesture.drop(st.armed, { cell: n });
    },
    /** A tap beside every target while a piece is in his hand. */
    loose: () => {
      const st = engine.state;
      if (st.armed?.type === 'piece') engine.gesture.drop(st.armed, null);
    },
  };

  useImperativeHandle(ref, () => ({
    do: (name, args = {}) => engine.do(name, args),
    act: (name, args = {}, ctx = {}) => engine.act(name, args, ctx),
    settle: (name, args = {}) => engine.settle(name, args),
    stop: () => engine.stop(),
  }));

  return <PatternView boards={boards} state={state} on={on} float={float} rootRef={rootRef} />;
});
