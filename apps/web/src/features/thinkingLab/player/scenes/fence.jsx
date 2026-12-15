/**
 * THE SCENE FAMILY « fence » (THINKING_LAB.md « Voiced challenges ») — a field's edge seen from the side, a ground line
 * graduated in metres, and posts that HIS hand plants on the graduations (one every `step` metres). Wire stretches
 * between two neighbour posts; two counters read « poteaux » and « intervalles » live. The same fence may also close
 * AROUND a small rectangular field (seen from above): there the last wire comes back to the first post.
 * The scene draws ONLY in its box (x 18–388, y 76–716 of the 1366 × 732 stage), as `tariffs` does: Zéro, the bubbles,
 * the statement, the answer, the keys and the zone belong to the shell.
 *
 * Settings (`voiced.scene.props`): length (m, the straight side), step (m between two posts), loopW, loopH (m, the
 * small field of the closed fence; multiples of `step`).
 *
 *   do('reset', { length?, shape = 'line' | 'loop', posts = 0, full = false })
 *                                          an empty fence (of `length` m, else the setting), the first `posts` planted,
 *                                          or all of them (`full`); clears the wheelbarrow, the gap and the pairs
 *   do('plant', { at })                    one post planted on graduation n° `at` (0 = the start)
 *   do('fill')                             every missing post planted, one after the other, from the start
 *   do('mark', { what: 'length' | 'ends' | 'step' | 'data' | 'count', on })   that thing pulses
 *   do('data', { n })                      the givens shown: 1 the side's length, 2 the step, 3 a post at each end
 *   do('table', { on })                    the table « clôture · intervalles · poteaux » shown or hidden
 *   do('pair', { on })                     each interval takes the post on its right (a coloured tag)
 *   act('run', { posts })                  the wheelbarrow holds `posts` posts; they are planted one every `step` m from
 *                                          the start until the barrow is empty — when too few, the fence stops short
 *                                          and the empty end is flagged (`data-tl-gap="1"`)
 *   act('build', { intervals, short, right })   a fence of `intervals` × step m: HE plants (touch a graduation; touch a
 *                                          post again to pull it out), then presses « Ma clôture est finie ». A post
 *                                          missing → `short` is said, nothing resolves; complete → a row of the table,
 *                                          `right` heard to its end, resolved
 *   act('lone', { right, no })             the fence as it stands, complete, each interval tagged with its right post;
 *                                          he touches the post left alone: the first one → `right`; another → `no`
 *   act('loop', { right, short })          the small field seen from above: he plants every post of the tour, then
 *                                          « Ma clôture est finie »; complete → the wire closes, a row « tour »
 * Every `do` takes `instant: true`. Unknown names resolve quietly. `settle(act, args)` leaves the scene as his
 * finished gesture left it; `stop()` an empty straight fence, no table, no mark.
 * The search's sandbox (`voiced.search.sandbox`: { posts, title, done }) lets him plant the first `posts` posts of the
 * real fence, no more: enough to see posts and wire, not enough to count to the end.
 */
import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import './fence.css';

const BOX_W = 370;
const GROUND = 292;
const POST_TOP = 226;
const LEFT = 30;
const RIGHT = 340;
const LOOP_BOX = { x: 40, y: 118, w: 290, h: 160 };

const realSleep = (ms) => new Promise((r) => setTimeout(r, ms));
const int = (x, d = 0) => (Number.isFinite(Number(x)) ? Math.round(Number(x)) : d);

/** The numbers of the scene, read from its settings. */
export function fenceNumbers(props = {}) {
  const step = Math.max(1, int(props.step, 3));
  const length = Math.max(step, int(props.length, 30));
  const loopW = Math.max(step, int(props.loopW, 6));
  const loopH = Math.max(step, int(props.loopH, 3));
  return { step, length, loopW, loopH, loopSpots: Math.round((2 * (loopW + loopH)) / step) };
}

/** Where a straight fence of `len` m sits in the box: x of a metre, pixels per metre. */
export function lineGeometry(len) {
  const ppm = Math.min((RIGHT - LEFT) / len, 34);
  const x0 = (LEFT + RIGHT) / 2 - (len * ppm) / 2;
  return { ppm, x0, X: (m) => x0 + m * ppm };
}

/** A point at `d` m along the small field's tour, clockwise from its top-left corner. */
export function loopGeometry(w, h) {
  const ppm = Math.min(LOOP_BOX.w / w, LOOP_BOX.h / h);
  const x0 = LOOP_BOX.x + (LOOP_BOX.w - w * ppm) / 2;
  const y0 = LOOP_BOX.y + (LOOP_BOX.h - h * ppm) / 2;
  const P = 2 * (w + h);
  const at = (dist) => {
    let d = ((dist % P) + P) % P;
    if (d <= w) return [x0 + d * ppm, y0];
    d -= w;
    if (d <= h) return [x0 + w * ppm, y0 + d * ppm];
    d -= h;
    if (d <= w) return [x0 + (w - d) * ppm, y0 + h * ppm];
    d -= w;
    return [x0, y0 + (h - d) * ppm];
  };
  /** The wire from a to b metres along the tour, turning the corners between. */
  const path = (a, b) => {
    const pts = [at(a)];
    for (const c of [w, w + h, 2 * w + h]) if (c > a && c < b) pts.push(at(c));
    pts.push(at(b));
    return pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join('');
  };
  return { ppm, x0, y0, at, path, P };
}

/** The intervals between two planted neighbours: along a line, or around the closed tour. */
export function countIntervals(planted, spots, closed) {
  let n = 0;
  const last = closed ? spots : spots - 1;
  for (let k = 0; k < last; k += 1) if (planted.has(k) && planted.has(closed ? (k + 1) % spots : k + 1)) n += 1;
  return n;
}

/**
 * The scene's truth, with no React: what is drawn (`view()`), the actions and the acts. `onChange(view)` is told each
 * change. Exported for the tests.
 */
export function createFence({ props, onChange = () => {}, fx = () => {}, sleep = realSleep }) {
  const k = fenceNumbers(props);
  const s = {
    shape: 'line', len: k.length, planted: new Set(), pile: null, gap: false, pair: false, lone: null, loneFound: false,
    table: false, rows: [], marks: {}, data: 0, pop: null, mode: null, closed: false, gen: 0, busy: false, sandboxDone: false,
  };
  let finishAct = null; // build / loop: « Ma clôture est finie »
  let touchAct = null; // lone: a touched post
  const spots = () => (s.shape === 'loop' ? k.loopSpots : Math.round(s.len / k.step) + 1);
  const full = () => s.planted.size === spots();
  const view = () => ({
    shape: s.shape, len: s.len, step: k.step, spots: spots(), planted: [...s.planted].sort((a, b) => a - b),
    posts: s.planted.size, intervals: countIntervals(s.planted, spots(), s.shape === 'loop'),
    pile: s.pile, gap: s.gap, pair: s.pair, lone: s.lone, loneFound: s.loneFound, table: s.table, rows: s.rows.slice(),
    marks: { ...s.marks }, data: s.data, pop: s.pop, mode: s.mode, closed: s.closed, busy: s.busy,
  });
  const emit = () => onChange(view());
  const pause = (ms, instant) => (instant ? Promise.resolve() : sleep(ms));

  function set({ length, shape = 'line', posts = 0, full: all = false } = {}) {
    s.gen += 1;
    s.shape = shape === 'loop' ? 'loop' : 'line';
    if (s.shape === 'line') s.len = Math.max(k.step, int(length, k.length));
    s.planted = new Set();
    const n = all ? spots() : Math.min(spots(), Math.max(0, int(posts)));
    for (let i = 0; i < n; i += 1) s.planted.add(i);
    Object.assign(s, { pile: null, gap: false, pair: false, lone: null, loneFound: false, pop: null, closed: s.shape === 'loop' && full(), busy: false });
  }

  function addRow(row) {
    if (!s.rows.some((r) => r.kind === row.kind && r.intervals === row.intervals)) s.rows = [...s.rows, row];
    s.table = true;
  }
  const rowOf = () =>
    s.shape === 'loop'
      ? { kind: 'loop', intervals: k.loopSpots, posts: k.loopSpots }
      : { kind: 'line', len: s.len, intervals: spots() - 1, posts: spots() };

  async function plant({ at, instant = false } = {}) {
    const i = int(at, -1);
    if (i < 0 || i >= spots()) return;
    s.planted.add(i);
    s.pop = instant ? null : i;
    if (s.shape === 'loop' && full()) s.closed = true;
    emit();
    if (!instant) fx('tap');
    await pause(380, instant);
  }

  async function fill({ instant = false } = {}) {
    s.gen += 1;
    const { gen } = s;
    for (let i = 0; i < spots(); i += 1) {
      if (gen !== s.gen) return;
      if (s.planted.has(i)) continue;
      s.planted.add(i);
      s.pop = instant ? null : i;
      emit();
      if (!instant) fx('up');
      await pause(230, instant);
    }
    if (s.shape === 'loop') s.closed = true;
    emit();
  }

  async function run({ posts, instant = false } = {}) {
    set({});
    const n = Math.max(0, int(posts));
    s.pile = n;
    emit();
    const { gen } = s;
    await pause(400, instant);
    for (let i = 0; i < n && i < spots(); i += 1) {
      if (gen !== s.gen) return;
      s.planted.add(i);
      s.pile -= 1;
      s.pop = instant ? null : i;
      emit();
      if (!instant) fx('tap');
      await pause(330, instant);
    }
    if (gen !== s.gen) return;
    if (s.planted.size < spots()) {
      s.gap = true;
      emit();
      if (!instant) fx('down');
      await pause(700, instant);
    }
  }

  const flag = (on) => ({ what, on: v } = {}) => {
    s.marks = { ...s.marks, [what]: Boolean(on ?? v) };
    emit();
  };

  const actions = {
    reset: (args = {}) => {
      set(args);
      emit();
    },
    plant,
    fill,
    mark: flag(),
    data: ({ n } = {}) => {
      s.data = int(n);
      emit();
    },
    table: ({ on } = {}) => {
      s.table = Boolean(on);
      emit();
    },
    pair: ({ on } = {}) => {
      s.pair = Boolean(on);
      emit();
    },
  };

  /** He touches graduation n° i (or the post standing on it). */
  function tap(i) {
    if (s.mode === 'lone') return void touchAct?.(i);
    if (s.mode !== 'build' && s.mode !== 'loop') return;
    if (i < 0 || i >= spots()) return;
    if (s.planted.has(i)) {
      s.planted.delete(i);
      s.closed = false;
      s.pop = null;
      fx('down');
    } else {
      s.planted.add(i);
      s.pop = i;
      if (s.shape === 'loop' && full()) s.closed = true;
      fx('tap');
    }
    emit();
  }

  /** He presses « Ma clôture est finie ». */
  function finish() {
    if (s.mode === 'build' || s.mode === 'loop') finishAct?.();
  }

  function plantAct(shapeArgs, args, ctx) {
    return new Promise((resolve) => {
      set(shapeArgs);
      s.mode = shapeArgs.shape === 'loop' ? 'loop' : 'build';
      ctx.zone?.({ kind: 'label', text: s.mode === 'loop' ? 'Plante les poteaux tout autour du champ, à gauche. Puis touche « Ma clôture est finie ».' : 'Touche la règle, à gauche, pour planter les poteaux. Puis touche « Ma clôture est finie ».' });
      emit();
      let done = false;
      finishAct = async () => {
        if (done) return;
        ctx.hush?.();
        if (!full()) {
          ctx.say?.(args.short, 'bad');
          return;
        }
        done = true;
        s.mode = null;
        if (s.shape === 'loop') s.closed = true;
        addRow(rowOf());
        finishAct = null;
        emit();
        fx('win');
        await ctx.say?.(args.right, 'good');
        resolve();
      };
    });
  }

  const acts = {
    run: (args = {}) => run(args),
    build: (args = {}, ctx = {}) => plantAct({ length: Math.max(1, int(args.intervals, 1)) * k.step }, args, ctx),
    loop: (args = {}, ctx = {}) => plantAct({ shape: 'loop' }, args, ctx),
    lone: (args = {}, ctx = {}) =>
      new Promise((resolve) => {
        if (!full()) set({ length: s.len, shape: s.shape, full: true });
        s.pair = true;
        s.lone = null;
        s.loneFound = false;
        s.mode = 'lone';
        ctx.zone?.({ kind: 'label', text: 'Touche, à gauche, le poteau qui reste tout seul.' });
        emit();
        touchAct = async (i) => {
          if (!s.planted.has(i)) return;
          ctx.hush?.();
          if (i !== 0) {
            s.lone = i;
            emit();
            ctx.say?.(args.no, 'bad');
            return;
          }
          s.lone = null;
          s.loneFound = true;
          s.mode = null;
          touchAct = null;
          emit();
          fx('win');
          await ctx.say?.(args.right, 'good');
          resolve();
        };
      }),
  };

  return {
    numbers: k,
    view,
    tap,
    finish,
    do: (name, args = {}) => (actions[name] ? Promise.resolve(actions[name](args ?? {})).then(() => undefined) : Promise.resolve()),
    act: (name, args, ctx) => (acts[name] ? acts[name](args ?? {}, ctx ?? {}) : Promise.resolve()),
    settle: async (name, args = {}) => {
      s.mode = null;
      finishAct = touchAct = null;
      if (name === 'run') await run({ ...args, instant: true });
      if (name === 'build') {
        set({ length: Math.max(1, int(args.intervals, 1)) * k.step, full: true });
        addRow(rowOf());
      }
      if (name === 'loop') {
        set({ shape: 'loop', full: true });
        addRow(rowOf());
      }
      if (name === 'lone') {
        set({ length: s.len, shape: s.shape, full: true });
        s.pair = true;
        s.loneFound = true;
      }
      emit();
    },
    stop: () => {
      s.mode = null;
      finishAct = touchAct = null;
      s.marks = {};
      s.table = false;
      s.rows = [];
      s.sandboxDone = false;
      set({});
      emit();
      return Promise.resolve();
    },
    /** The sandbox: he plants (or pulls out) one of the first `max` posts. → true when the `max` are all standing. */
    sandboxTap: (i, max) => {
      if (s.mode || s.shape !== 'line' || i < 0 || i >= Math.min(max, spots())) return false;
      if (s.planted.has(i)) {
        s.planted.delete(i);
        s.pop = null;
        fx('down');
      } else {
        s.planted.add(i);
        s.pop = i;
        fx('tap');
      }
      s.gap = false;
      s.pile = null;
      emit();
      const all = Array.from({ length: Math.min(max, spots()) }, (_, j) => j).every((j) => s.planted.has(j));
      const first = all && !s.sandboxDone;
      if (all) s.sandboxDone = true;
      return first;
    },
    dispose: () => {
      s.gen += 1;
      finishAct = touchAct = null;
    },
  };
}

const plural = (n, one, many) => `${n} ${n > 1 ? many : one}`;
const TAGS = ['#7a6ff0', '#19a3a8', '#e86fa3', '#f2a93b'];

export const Scene = forwardRef(function FenceScene({ props, sandbox, say, hush, fx }, ref) {
  const fxRef = useRef(fx);
  fxRef.current = fx;
  const [v, setV] = useState(null);
  const [engine] = useState(() => createFence({ props, onChange: (x) => setV(x), fx: (n) => fxRef.current?.(n) }));
  useEffect(() => () => engine.dispose(), [engine]);
  useImperativeHandle(ref, () => ({ do: engine.do, act: engine.act, settle: engine.settle, stop: engine.stop }), [engine]);

  const view = v ?? engine.view();
  const { step, length, loopW, loopH } = engine.numbers;
  const planted = new Set(view.planted);
  const max = Number(sandbox?.posts ?? 0);
  const sandboxOn = Boolean(sandbox) && !view.mode && view.shape === 'line';
  const tappable = (i) => (view.mode === 'build' || view.mode === 'loop' ? true : view.mode === 'lone' ? planted.has(i) : sandboxOn && i < max);
  const onTap = (i) => {
    if (view.mode) return engine.tap(i);
    if (!sandboxOn) return;
    hush?.();
    if (engine.sandboxTap(i, max) && sandbox?.done) say?.(sandbox.done);
  };
  const sandboxPlanted = Array.from({ length: Math.min(max, view.spots) }, (_, j) => j).filter((j) => planted.has(j)).length;

  // ── the straight fence, seen from the side ──
  const line = () => {
    const { ppm, X } = lineGeometry(view.len);
    const n = view.spots;
    const tickEvery = ppm * step < 22 ? 2 : 1;
    const hw = Math.max(8, Math.min(15, (ppm * step) / 2 - 1));
    const x0 = X(0);
    const x1 = X(view.len);
    const lastPlanted = view.planted.length ? view.planted[view.planted.length - 1] : -1;
    return (
      <g data-tl-shape="line">
        <rect x="0" y="200" width={BOX_W} height={GROUND - 200} fill="#e3f3dc" />
        <path d={`M0 205Q90 196 185 204T${BOX_W} 202`} stroke="#cfe8c6" strokeWidth="3" fill="none" />
        {/* the side's length, from end to end */}
        <g className={`tlp-fc-len${view.marks.length ? ' is-marked' : ''}`}>
          <path d={`M${x0} 168V184M${x1} 168V184M${x0 + 2} 176H${x1 - 2}`} stroke="#3b6cf6" strokeWidth="3" fill="none" strokeLinecap="round" />
          <path d={`M${x0 + 10} 170l-8 6 8 6M${x1 - 10} 170l8 6-8 6`} stroke="#3b6cf6" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <rect x={(x0 + x1) / 2 - 34} y="160" width="68" height="28" rx="14" fill="#fff" stroke="#3b6cf6" strokeWidth="2.5" />
          <text x={(x0 + x1) / 2} y="179" textAnchor="middle" className="tlp-fc-t15">{`${view.len} m`}</text>
        </g>
        {/* the two ends of the side */}
        <g className={`tlp-fc-ends${view.marks.ends ? ' is-marked' : ''}`}>
          <path d={`M${x0} 196V${GROUND}M${x1} 196V${GROUND}`} stroke="#e86fa3" strokeWidth="2.5" strokeDasharray="5 5" />
          <text x={x0} y="214" textAnchor="middle" className="tlp-fc-t11">début</text>
          <text x={x1} y="214" textAnchor="middle" className="tlp-fc-t11">bout</text>
        </g>
        {/* the ground and its graduations */}
        <line x1="8" y1={GROUND} x2={BOX_W - 8} y2={GROUND} stroke="#16203d" strokeWidth="3.5" strokeLinecap="round" />
        {ppm >= 5 && Array.from({ length: view.len + 1 }, (_, m) => m).filter((m) => m % step).map((m) => (
          <line key={`m${m}`} x1={X(m)} y1={GROUND} x2={X(m)} y2={GROUND + 5} stroke="#5c6689" strokeWidth="1.5" />
        ))}
        {Array.from({ length: n }, (_, i) => i).map((i) => (
          <g key={`g${i}`} className={`tlp-fc-grad${view.marks.step ? ' is-marked' : ''}`}>
            <line x1={X(i * step)} y1={GROUND} x2={X(i * step)} y2={GROUND + 11} stroke="#16203d" strokeWidth="2.5" />
            {(i % tickEvery === 0 || i === n - 1) && (
              <text x={X(i * step)} y={GROUND + 26} textAnchor="middle" className="tlp-fc-t11">{i === n - 1 ? `${i * step} m` : i * step}</text>
            )}
          </g>
        ))}
        {/* the wire between two planted neighbours */}
        {Array.from({ length: n - 1 }, (_, i) => i).filter((i) => planted.has(i) && planted.has(i + 1)).map((i) => {
          const tag = view.pair ? TAGS[i % TAGS.length] : '#3b6cf6';
          return (
            <g key={`w${i}`} className="tlp-fc-wire" data-tl-wire={i}>
              <line x1={X(i * step)} y1="240" x2={X((i + 1) * step)} y2="240" stroke={tag} strokeWidth={view.pair ? 4 : 2.5} />
              <line x1={X(i * step)} y1="264" x2={X((i + 1) * step)} y2="264" stroke={tag} strokeWidth={view.pair ? 4 : 2.5} />
              {view.pair && <path className="tlp-fc-tag" d={`M${X(i * step + step / 2)} 252h${(ppm * step) / 2 - 7}`} stroke={tag} strokeWidth="3" markerEnd="url(#tlp-fc-arrow)" />}
            </g>
          );
        })}
        {/* the gap Sophie's idea leaves: the end with no post */}
        {view.gap && lastPlanted >= 0 && (
          <g className="tlp-fc-gap" data-tl-gap="1">
            <line x1={X(lastPlanted * step)} y1="252" x2={x1} y2="252" stroke="#e86fa3" strokeWidth="3" strokeDasharray="6 5" />
            <circle cx={x1} cy={GROUND - 4} r="11" fill="#fff0f6" stroke="#e86fa3" strokeWidth="3" />
            <text x={x1} y={GROUND + 1} textAnchor="middle" className="tlp-fc-t13" fill="#b8386f">?</text>
            <rect x={x1 - 98} y="120" width="104" height="26" rx="13" fill="#fff0f6" stroke="#e86fa3" strokeWidth="2.5" />
            <text x={x1 - 46} y="138" textAnchor="middle" className="tlp-fc-t12" fill="#b8386f">pas de poteau</text>
          </g>
        )}
        {/* the posts */}
        {view.planted.map((i) => {
          const x = X(i * step);
          const tag = view.pair && i > 0 && planted.has(i - 1) ? TAGS[(i - 1) % TAGS.length] : null;
          const cls = ['tlp-fc-post', view.pop === i && 'tlp-fc-drop', view.lone === i && 'is-no', view.loneFound && i === 0 && 'is-alone'].filter(Boolean).join(' ');
          return (
            <g key={`p${i}`} className={cls} data-tl-post={i}>
              {view.loneFound && i === 0 && <circle cx={x} cy={POST_TOP + 30} r="22" fill="#ffd25e" opacity=".55" />}
              <rect x={x - 4.5} y={POST_TOP} width="9" height={GROUND - POST_TOP} rx="3" fill={tag ? '#fff' : '#d8e3ff'} stroke={tag ?? '#3b6cf6'} strokeWidth="2.5" />
              <path d={`M${x - 4.5} ${POST_TOP + 3}l4.5-7 4.5 7`} fill={tag ?? '#3b6cf6'} />
            </g>
          );
        })}
        {/* where his hand plants: one target per graduation */}
        {Array.from({ length: n }, (_, i) => i).map((i) => {
          const can = tappable(i);
          return (
            <g key={`h${i}`} className={`tlp-fc-hit${can ? ' can' : ''}`} data-tl-spot={i} onClick={can ? () => onTap(i) : undefined}>
              {can && !planted.has(i) && <rect className="glow" x={X(i * step) - hw} y={GROUND - 8} width={hw * 2} height="16" rx="8" />}
              <rect className="area" x={X(i * step) - hw} y={POST_TOP - 16} width={hw * 2} height={GROUND - POST_TOP + 46} />
            </g>
          );
        })}
        {/* the wheelbarrow of Sophie's posts */}
        {view.pile !== null && (
          <g className="tlp-fc-barrow" data-tl-pile={view.pile}>
            <path d="M262 92h82l-10 30h-62z" fill="#fff" stroke="#3b6cf6" strokeWidth="3" strokeLinejoin="round" />
            <circle cx="300" cy="130" r="8" fill="#d8e3ff" stroke="#16203d" strokeWidth="2.5" />
            <path d="M262 92l-12-8" stroke="#16203d" strokeWidth="3" strokeLinecap="round" />
            {Array.from({ length: Math.min(view.pile, 12) }, (_, j) => j).map((j) => (
              <rect key={j} x={268 + (j % 6) * 11} y={j < 6 ? 78 : 66} width="7" height="16" rx="2" fill="#d8e3ff" stroke="#3b6cf6" strokeWidth="1.8" />
            ))}
            <text x="303" y="160" textAnchor="middle" className="tlp-fc-t13">{plural(view.pile, 'poteau', 'poteaux')}</text>
          </g>
        )}
      </g>
    );
  };

  // ── the closed fence, around a small field seen from above ──
  const loop = () => {
    const G = loopGeometry(loopW, loopH);
    const n = view.spots;
    const at = (i) => G.at(i * step);
    return (
      <g data-tl-shape="loop">
        <text x={BOX_W / 2} y="310" textAnchor="middle" className="tlp-fc-t13" fill="#5c6689">le petit champ, vu d’en haut</text>
        <rect x={G.x0} y={G.y0} width={loopW * G.ppm} height={loopH * G.ppm} rx="4" className={`tlp-fc-plot${view.closed ? ' is-closed' : ''}`} />
        <text x={G.x0 + (loopW * G.ppm) / 2} y={G.y0 - 12} textAnchor="middle" className="tlp-fc-t13">{`${loopW} m`}</text>
        <text x={G.x0 + loopW * G.ppm + 12} y={G.y0 + (loopH * G.ppm) / 2 + 5} className="tlp-fc-t13">{`${loopH} m`}</text>
        {Array.from({ length: n }, (_, i) => i).filter((i) => planted.has(i) && planted.has((i + 1) % n)).map((i) => (
          <path key={`w${i}`} className="tlp-fc-wire" data-tl-wire={i} d={G.path(i * step, (i + 1) * step)} stroke={view.closed ? '#2a50c8' : '#3b6cf6'} strokeWidth={view.closed ? 4 : 3} fill="none" strokeLinejoin="round" />
        ))}
        {Array.from({ length: n }, (_, i) => i).map((i) => {
          const [x, y] = at(i);
          const can = tappable(i);
          const on = planted.has(i);
          return (
            <g key={`s${i}`} className={`tlp-fc-hit${can ? ' can' : ''}`} data-tl-spot={i} onClick={can ? () => onTap(i) : undefined}>
              {!on && <circle cx={x} cy={y} r="6" fill="#fff" stroke="#5c6689" strokeWidth="2" strokeDasharray="3 2" />}
              {can && !on && <circle className="glow" cx={x} cy={y} r="13" />}
              {on && (
                <g className={`tlp-fc-post${view.pop === i ? ' tlp-fc-drop' : ''}`} data-tl-post={i}>
                  <circle cx={x} cy={y} r="9" fill="#d8e3ff" stroke="#3b6cf6" strokeWidth="3" />
                  <circle cx={x} cy={y} r="3" fill="#3b6cf6" />
                </g>
              )}
              <circle className="area" cx={x} cy={y} r="18" />
            </g>
          );
        })}
      </g>
    );
  };

  // ── the givens, the table ──
  const DATA = [`le côté : ${length} m`, `un poteau tous les ${step} m`, 'un poteau à chaque bout'];
  const rows = view.rows;
  const cls = ['tlp-fc-box', view.marks.data && 'is-lit', view.marks.count && 'is-count'].filter(Boolean).join(' ');
  return (
    <>
      <div className="tlp-fc-sky" />
      <div className={cls} data-tl-scene="fence" data-tl-shape={view.shape} data-tl-posts={view.posts} data-tl-intervals={view.intervals} data-tl-mode={view.mode ?? ''} data-tl-closed={view.closed ? '1' : '0'} data-tl-rows={rows.length}>
        <svg viewBox={`0 0 ${BOX_W} 640`} aria-hidden="true">
          <defs>
            <marker id="tlp-fc-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10z" fill="context-stroke" /></marker>
          </defs>
          <g opacity=".55"><path d="M40 96q14-16 30-4t-6 26-24-22z" fill="#e3dcff" /><path d="M150 70q16-10 26 4t-12 20-14-24z" fill="#ffe9b0" /></g>
          {/* the two live counters */}
          <g className="tlp-fc-counts">
            <rect x="12" y="12" width="166" height="34" rx="17" fill="#fff" stroke="#3b6cf6" strokeWidth="3" />
            <text x="95" y="35" textAnchor="middle" className="tlp-fc-t16" data-tl-count="posts">{plural(view.posts, 'poteau', 'poteaux')}</text>
            <rect x="188" y="12" width="170" height="34" rx="17" fill="#ffd25e" stroke="#16203d" strokeWidth="3" />
            <text x="273" y="35" textAnchor="middle" className="tlp-fc-t16" data-tl-count="intervals">{plural(view.intervals, 'intervalle', 'intervalles')}</text>
          </g>
          {view.shape === 'loop' ? loop() : line()}
          {/* the givens */}
          <g className="tlp-fc-data">
            {DATA.slice(0, Math.max(0, Math.min(3, view.data))).map((d, i) => (
              <g key={d} className="tlp-fc-chip" data-tl-data={i + 1}>
                <rect x="20" y={348 + i * 32} width="330" height="26" rx="13" fill="#fff" stroke={['#e86fa3', '#3b6cf6', '#19a3a8'][i]} strokeWidth="2.5" />
                <text x="185" y={366 + i * 32} textAnchor="middle" className="tlp-fc-t14">{d}</text>
              </g>
            ))}
          </g>
          {/* the table of the small cases */}
          {view.table && (
            <g className="tlp-fc-table" data-tl-table>
              <rect x="14" y="452" width="342" height={32 + Math.max(1, rows.length) * 30} rx="12" fill="#fff" stroke="#3b6cf6" strokeWidth="3" />
              <text x="80" y="473" textAnchor="middle" className="tlp-fc-t13" fill="#5c6689">clôture</text>
              <text x="208" y="473" textAnchor="middle" className="tlp-fc-t13" fill="#5c6689">intervalles</text>
              <text x="304" y="473" textAnchor="middle" className="tlp-fc-t13" fill="#5c6689">poteaux</text>
              <line x1="146" y1="458" x2="146" y2={478 + Math.max(1, rows.length) * 30} stroke="#d8e3ff" strokeWidth="2" />
              <line x1="262" y1="458" x2="262" y2={478 + Math.max(1, rows.length) * 30} stroke="#d8e3ff" strokeWidth="2" />
              {rows.map((r, i) => (
                <g key={`${r.kind}${r.intervals}`} className="tlp-fc-row" data-tl-row={i}>
                  <line x1="22" y1={482 + i * 30} x2="348" y2={482 + i * 30} stroke="#eef2ff" strokeWidth="2" />
                  <text x="80" y={502 + i * 30} textAnchor="middle" className="tlp-fc-t14">{r.kind === 'loop' ? 'le tour' : `${r.len} m`}</text>
                  <text x="208" y={502 + i * 30} textAnchor="middle" className="tlp-fc-t16">{r.intervals}</text>
                  <text x="304" y={502 + i * 30} textAnchor="middle" className="tlp-fc-t16">{r.posts}</text>
                </g>
              ))}
            </g>
          )}
        </svg>
        {(view.mode === 'build' || view.mode === 'loop') && (
          <div className="tlp-fc-ctl">
            <button type="button" className="tlp-btn y" data-tl-done onClick={() => engine.finish()}>✓ Ma clôture est finie</button>
          </div>
        )}
      </div>
      {sandbox && (
        <div className="tlp-card tlp-play tlp-pop" style={{ left: 430, top: 566, zIndex: 3 }} data-tl-sandbox>
          <h3>{sandbox.title}</h3>
          <div className="row">
            <span className="tlp-fc-sbc" data-tl-sandbox-count={sandboxPlanted}>{`${sandboxPlanted} / ${max}`}</span>
            <button type="button" className="tlp-btn" title="Recommencer" aria-label="Recommencer" disabled={Boolean(view.mode)} onClick={() => { hush?.(); fx?.('tap'); engine.stop(); }}>↺</button>
          </div>
          <p>{sandboxPlanted >= max ? 'Les premiers poteaux sont plantés. La suite se trouve en réfléchissant.' : 'Touche la règle, sous le champ, pour planter un poteau.'}</p>
        </div>
      )}
    </>
  );
});
