/**
 * THE SCENE FAMILY « chocolate » (THINKING_LAB.md « Voiced challenges ») — a chocolate bar of `rows` × `cols` squares,
 * drawn large, that HIS hand breaks. Every piece shows its own grooves (the lines between its squares); touching a
 * groove snaps THAT piece in two along it, with a crack and a small drift apart. A groove that would cut two pieces at
 * once does not exist: only the grooves inside one piece are drawn and answer. The pieces stay where they were,
 * slightly spread (each square keeps its place on a grid whose grooves open when they break). Two live counters on
 * top, « cassures » and « morceaux »; optionally a third, « morceaux − cassures », that never moves.
 * The scene draws ONLY in the box x 18–414, y 76–716 of the stage (as `tariffs` does); its sandbox is a card in the
 * shell's play slot (x 430, y 566). Zéro, his bubble, the statement, the answer card, the keys and the zone are the
 * shell's.
 * Settings (`voiced.scene.props`): rows, cols (the bar of the statement).
 *
 *   do('reset', { rows?, cols? })          a whole bar (default: the statement's), counters at 0 cassure, 1 morceau
 *   do('snap', { dir: 'v'|'h', at, along = 0 })   Zéro breaks: the piece crossed by grid line `at` (a column line for
 *                                          'v', a row line for 'h') at cell `along` of that line, if one exists
 *   do('crumble')                          Zéro breaks the whole bar into squares, in an order of his own (halves)
 *   do('mark', { what: 'bar' | 'counters' | 'data', on })   that thing pulses
 *   do('data', { n })                      n ≥ 1: the sizes of the bar are written along two of its sides
 *   do('diff', { on })                     the chip « morceaux − cassures = 1 », live
 *   act('split', { rows?, cols?, other?, say?: { same } })   HE breaks the bar (rebuilt if rows/cols are given) until
 *                                          every square is alone; resolves then. `other`: his first break must not
 *                                          be the first break of the last bar he split — else `say.same` is heard
 *                                          and the bar is whole again
 *   act('breaks', { count, rows?, cols? }) HE makes `count` breaks where he likes; resolves after the last one
 * During an act, « Recommencer » rebuilds the bar (the act goes on). Every `do` takes `instant: true`. Unknown names
 * resolve quietly. `settle(act, args)` leaves the scene as his finished gesture left it; `stop()` an intact bar.
 * The search's sandbox (`voiced.search.sandbox`: { rows, cols, title, done }) is a SMALL bar of its own that he may
 * break completely, with its counters and « Recommencer »; `done` is said the first time it is all in squares.
 */
import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import './chocolate.css';

const realSleep = (ms) => new Promise((r) => setTimeout(r, ms));
const int = (v, d) => {
  const n = Math.round(Number(v));
  return Number.isFinite(n) && n > 0 ? n : d;
};

/** The grooves of a piece: its inner grid lines, each { dir, at } (absolute grid line). */
export function groovesOf(p) {
  const out = [];
  for (let k = 1; k < p.w; k += 1) out.push({ dir: 'v', at: p.c + k });
  for (let k = 1; k < p.h; k += 1) out.push({ dir: 'h', at: p.r + k });
  return out;
}

/** Where a bar of rows × cols sits in a box { x, y, w, h, max }: pitch P, gap g, origin. */
export function layout(rows, cols, box) {
  const P = Math.min(box.w / cols, box.h / rows, box.max);
  const g = Math.max(4, Math.round(P * 0.12));
  const bw = cols * P - g;
  const bh = rows * P - g;
  return { P, g, bw, bh, ox: box.x + (box.w - bw) / 2, oy: box.y + (box.h - bh) / 2 };
}

/**
 * The scene's truth, with no React: the pieces, the counters, the actions and the acts. `free`: every touch breaks
 * (the sandbox's small bar); else a touch breaks only during an act. `onChange(view)` is told each change.
 */
export function createChocolate({ props = {}, onChange = () => {}, fx = () => {}, sleep = realSleep, free = false }) {
  const base = { rows: int(props.rows, 4), cols: int(props.cols, 6) };
  const s = { rows: base.rows, cols: base.cols, pieces: [], breaks: 0, last: null, born: {}, marks: {}, data: 0, diff: false, mode: null, gen: 0, hop: 0 };
  let next = 1;
  let run = null; // the act in progress: { kind, count, goal, first, other, same, resolve, ctx }
  let lastFirst = null; // the first break of the last bar he split
  const view = () => ({ ...s, pieces: s.pieces.map((p) => ({ ...p })), marks: { ...s.marks }, count: s.pieces.length, whole: s.pieces.every((p) => p.w === 1 && p.h === 1) });
  const emit = () => onChange(view());
  const pause = (ms, instant) => (instant ? Promise.resolve() : sleep(ms));

  function build(rows = s.rows, cols = s.cols) {
    s.gen += 1;
    s.rows = int(rows, base.rows);
    s.cols = int(cols, base.cols);
    s.pieces = [{ id: next++, r: 0, c: 0, h: s.rows, w: s.cols }];
    s.breaks = 0;
    s.last = null;
    s.born = {};
  }
  build();

  const alone = () => s.pieces.every((p) => p.w === 1 && p.h === 1);

  /** The piece that holds groove { dir, at } at cell `along` of that line, or null. */
  function pieceAt(dir, at, along = 0) {
    return s.pieces.find((p) => (dir === 'v' ? p.r <= along && along < p.r + p.h && p.c < at && at < p.c + p.w : p.c <= along && along < p.c + p.w && p.r < at && at < p.r + p.h)) ?? null;
  }

  /** One piece in two, along one of its grooves. → true when it broke. */
  function split(id, dir, at, instant = false) {
    const i = s.pieces.findIndex((p) => p.id === id);
    const p = s.pieces[i];
    if (!p || !groovesOf(p).some((x) => x.dir === dir && x.at === at)) return false;
    const a = dir === 'v' ? { id: next++, r: p.r, c: p.c, h: p.h, w: at - p.c } : { id: next++, r: p.r, c: p.c, h: at - p.r, w: p.w };
    const b = dir === 'v' ? { id: next++, r: p.r, c: at, h: p.h, w: p.c + p.w - at } : { id: next++, r: at, c: p.c, h: p.r + p.h - at, w: p.w };
    s.pieces.splice(i, 1, a, b);
    s.breaks += 1;
    s.hop += 1;
    s.last = instant ? null : { dir, at, from: dir === 'v' ? p.r : p.c, len: dir === 'v' ? p.h : p.w, k: s.hop };
    s.born = instant ? {} : { [a.id]: dir === 'v' ? 'l' : 't', [b.id]: dir === 'v' ? 'r' : 'b' };
    if (!instant) fx('up');
    return true;
  }

  /** Zéro's order: always the first piece that is not a square, cut in its middle (columns before rows). */
  function nextCut() {
    const p = s.pieces.find((x) => x.w > 1 || x.h > 1);
    if (!p) return null;
    return p.w > 1 ? { id: p.id, dir: 'v', at: p.c + Math.floor(p.w / 2) } : { id: p.id, dir: 'h', at: p.r + Math.floor(p.h / 2) };
  }

  const actions = {
    reset: ({ rows, cols } = {}) => {
      build(rows ?? base.rows, cols ?? base.cols);
      emit();
      return Promise.resolve();
    },
    snap: async ({ dir = 'v', at = 1, along = 0, instant = false } = {}) => {
      const p = pieceAt(dir, Number(at), Number(along));
      if (!p || !split(p.id, dir, Number(at), instant)) return;
      emit();
      await pause(520, instant);
    },
    crumble: async ({ instant = false } = {}) => {
      s.gen += 1;
      const { gen } = s;
      for (let cut = nextCut(); cut && gen === s.gen; cut = nextCut()) {
        split(cut.id, cut.dir, cut.at, instant);
        if (!instant) {
          emit();
          await sleep(260);
        }
      }
      if (gen === s.gen) {
        if (!instant) fx('spark');
        emit();
      }
    },
    mark: ({ what, on } = {}) => {
      s.marks = { ...s.marks, [what]: Boolean(on) };
      emit();
      return Promise.resolve();
    },
    data: ({ n } = {}) => {
      s.data = Number(n) || 0;
      emit();
      return Promise.resolve();
    },
    diff: ({ on } = {}) => {
      s.diff = Boolean(on);
      emit();
      return Promise.resolve();
    },
  };

  /** He touches the groove { dir, at } of piece `id`. */
  async function touch(id, dir, at) {
    if (!free && !run) return;
    if (!split(id, dir, Number(at))) return;
    const mine = run;
    if (!mine) return void emit();
    mine.ctx.hush?.(); // his gesture cuts what was being said
    mine.count += 1;
    if (mine.count === 1) mine.first = { dir, at: Number(at) };
    emit();
    if (mine.kind === 'split' && mine.other && mine.count === 1 && lastFirst && lastFirst.dir === dir && lastFirst.at === Number(at)) {
      if (mine.same) mine.ctx.say?.(mine.same, 'bad');
      await sleep(600);
      if (run !== mine) return;
      restart();
      return;
    }
    const over = mine.kind === 'split' ? alone() : mine.count >= mine.goal;
    if (!over) return;
    if (mine.kind === 'split') {
      lastFirst = mine.first;
      fx('spark');
    }
    run = null;
    s.mode = null;
    emit();
    await sleep(mine.kind === 'split' ? 700 : 500);
    mine.resolve();
  }

  /** « Recommencer »: the same bar, whole again; an act in progress goes on from zero. */
  function restart() {
    build();
    if (run) {
      run.count = 0;
      run.first = null;
    }
    fx('down');
    emit();
  }

  const acts = {
    split: (args = {}, ctx = {}) =>
      new Promise((resolve) => {
        if (args.rows || args.cols) build(args.rows ?? s.rows, args.cols ?? s.cols);
        run = { kind: 'split', count: 0, first: null, other: Boolean(args.other), same: args.say?.same ?? null, resolve, ctx };
        s.mode = 'split';
        ctx.zone?.({ kind: 'label', text: 'Touche une rainure d’un morceau pour le casser, à gauche.' });
        emit();
      }),
    breaks: (args = {}, ctx = {}) =>
      new Promise((resolve) => {
        if (args.rows || args.cols) build(args.rows ?? s.rows, args.cols ?? s.cols);
        run = { kind: 'breaks', count: 0, goal: int(args.count, 1), first: null, resolve, ctx };
        s.mode = 'breaks';
        ctx.zone?.({ kind: 'label', text: 'Casse où tu veux, et regarde les deux compteurs.' });
        emit();
      }),
  };

  return {
    view,
    touch,
    restart,
    do: (name, args = {}) => (actions[name] ? Promise.resolve(actions[name](args ?? {})) : Promise.resolve()),
    act: (name, args, ctx) => (acts[name] ? acts[name](args ?? {}, ctx ?? {}) : Promise.resolve()),
    settle: (name, args = {}) => {
      run = null;
      s.mode = null;
      if (name === 'split' || name === 'breaks') {
        if (args.rows || args.cols) build(args.rows ?? s.rows, args.cols ?? s.cols);
        const goal = name === 'split' ? Infinity : int(args.count, 1);
        for (let k = 0, cut = nextCut(); cut && k < goal; k += 1, cut = nextCut()) split(cut.id, cut.dir, cut.at, true);
      }
      emit();
      return Promise.resolve();
    },
    stop: () => {
      run = null;
      s.mode = null;
      s.marks = {};
      s.diff = false;
      build(base.rows, base.cols);
      emit();
      return Promise.resolve();
    },
    dispose: () => {
      s.gen += 1;
      run = null;
    },
  };
}

const plural = (n, one, many) => `${n} ${n > 1 ? many : one}`;

/** One bar, its pieces and their grooves, in a box of the svg. `onTouch(id, dir, at)` or null (nothing answers). */
function Bar({ v, box, onTouch, tag = 'groove' }) {
  const { P, g, bw, bh, ox, oy } = layout(v.rows, v.cols, box);
  const X = (c) => ox + c * P;
  const Y = (r) => oy + r * P;
  const inset = Math.max(3, P * 0.09);
  return (
    <g className={`tlp-ch-bar${v.marks?.bar ? ' is-marked' : ''}`}>
      {v.data >= 1 && (
        <g className="tlp-ch-dims" data-tl-dims>
          <path d={`M${ox} ${oy - 10}v-6H${ox + bw}v6`} stroke="#3b6cf6" strokeWidth="2.5" fill="none" />
          <text x={ox + bw / 2} y={oy - 22} textAnchor="middle">{plural(v.cols, 'carré', 'carrés')}</text>
          <path d={`M${ox - 10} ${oy}h-6V${oy + bh}h6`} stroke="#3b6cf6" strokeWidth="2.5" fill="none" />
          <text x={ox - 24} y={oy + bh / 2} textAnchor="middle" transform={`rotate(-90 ${ox - 24} ${oy + bh / 2})`}>{plural(v.rows, 'carré', 'carrés')}</text>
        </g>
      )}
      {v.pieces.map((p) => {
        const x = X(p.c);
        const y = Y(p.r);
        const w = p.w * P - g;
        const h = p.h * P - g;
        const born = v.born?.[p.id];
        return (
          <g key={p.id} className={`tlp-ch-piece${born ? ` tlp-ch-d${born}` : ''}`} style={{ '--d': `${g / 2 + 2}px` }} data-tl-piece={p.id} data-tl-size={`${p.h}x${p.w}`}>
            <rect x={x} y={y} width={w} height={h} rx={Math.min(8, P * 0.14)} fill="#a8694a" stroke="#6e3f2a" strokeWidth="2.5" />
            {Array.from({ length: p.h * p.w }, (_, i) => {
              const r = Math.floor(i / p.w);
              const c = i % p.w;
              return <rect key={i} x={x + c * P + inset} y={y + r * P + inset} width={P - g - 2 * inset} height={P - g - 2 * inset} rx={Math.min(6, P * 0.1)} fill="#c58a66" stroke="#e2b394" strokeWidth="1.5" />;
            })}
            {groovesOf(p).map(({ dir, at }) => {
              const gx = dir === 'v' ? X(at) - g / 2 : null;
              const gy = dir === 'h' ? Y(at) - g / 2 : null;
              const line = dir === 'v' ? { x1: gx, y1: y + 3, x2: gx, y2: y + h - 3 } : { x1: x + 3, y1: gy, x2: x + w - 3, y2: gy };
              const hit = dir === 'v' ? { x: gx - 9, y, width: 18, height: h } : { x, y: gy - 9, width: w, height: 18 };
              const props = onTouch
                ? { role: 'button', tabIndex: 0, 'aria-label': 'Casser ce morceau ici', onClick: () => onTouch(p.id, dir, at), onKeyDown: (e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), onTouch(p.id, dir, at)) }
                : {};
              return (
                <g key={`${dir}${at}`} className={`tlp-ch-groove${onTouch ? ' live' : ''}`} {...{ [`data-tl-${tag}`]: `${dir}${at}` }} data-tl-of={p.id} {...props}>
                  <line {...line} className="tlp-ch-gl" />
                  <rect {...hit} fill="transparent" />
                </g>
              );
            })}
          </g>
        );
      })}
      {v.last && (
        <line
          key={v.last.k}
          className="tlp-ch-crack"
          x1={v.last.dir === 'v' ? X(v.last.at) - g / 2 : X(v.last.from)}
          y1={v.last.dir === 'v' ? Y(v.last.from) : Y(v.last.at) - g / 2}
          x2={v.last.dir === 'v' ? X(v.last.at) - g / 2 : X(v.last.from + v.last.len) - g}
          y2={v.last.dir === 'v' ? Y(v.last.from + v.last.len) - g : Y(v.last.at) - g / 2}
        />
      )}
    </g>
  );
}

/** The small bar of the sandbox, in the shell's play slot. */
function Sandbox({ sandbox, say, hush, fx }) {
  const fxRef = useRef(fx);
  fxRef.current = fx;
  const [v, setV] = useState(null);
  const [mini] = useState(() => createChocolate({ props: { rows: sandbox.rows ?? 2, cols: sandbox.cols ?? 2 }, free: true, onChange: (x) => setV(x), fx: (n) => fxRef.current?.(n) }));
  const told = useRef(false);
  const view = v ?? mini.view();
  useEffect(() => () => mini.dispose(), [mini]);
  useEffect(() => {
    if (view.whole && !told.current) {
      told.current = true;
      fxRef.current?.('spark');
      if (sandbox.done) say?.(sandbox.done);
    }
  }, [view.whole, sandbox.done, say]);
  const box = { x: 4, y: 4, w: 96, h: 96, max: 52 };
  return (
    <div className="tlp-card tlp-play tlp-pop tlp-ch-play" style={{ left: 430, top: 566, zIndex: 3 }} data-tl-sandbox data-tl-mini-breaks={view.breaks} data-tl-mini-pieces={view.count}>
      <svg viewBox="0 0 104 104" className="tlp-ch-mini">
        <Bar v={view} box={box} tag="mini-groove" onTouch={(id, dir, at) => { hush?.(); mini.touch(id, dir, at); }} />
      </svg>
      <div className="tlp-ch-side">
        <h3>{sandbox.title}</h3>
        <p className="tlp-ch-count"><b>{plural(view.breaks, 'cassure', 'cassures')}</b> · <b>{plural(view.count, 'morceau', 'morceaux')}</b></p>
        <div className="row">
          <button type="button" className="tlp-btn" data-tl-mini-restart onClick={() => { hush?.(); mini.restart(); }}>↺ Recommencer</button>
          <span className="tlp-ch-tip">{view.whole ? 'Tous les carrés sont séparés.' : 'Touche une rainure.'}</span>
        </div>
      </div>
    </div>
  );
}

export const Scene = forwardRef(function ChocolateScene({ props, sandbox, say, hush, fx }, ref) {
  const fxRef = useRef(fx);
  fxRef.current = fx;
  const [v, setV] = useState(null);
  const [engine] = useState(() => createChocolate({ props, onChange: (x) => setV(x), fx: (n) => fxRef.current?.(n) }));
  useEffect(() => () => engine.dispose(), [engine]);
  useImperativeHandle(ref, () => ({ do: engine.do, act: engine.act, settle: engine.settle, stop: engine.stop }), [engine]);

  const view = v ?? engine.view();
  const live = Boolean(view.mode);
  const box = { x: 44, y: 118, w: 332, h: 440, max: 92 };
  const cls = ['tlp-ch-room', view.marks.counters && 'is-counting', view.marks.data && 'tlp-ch-lit'].filter(Boolean).join(' ');

  return (
    <>
      <div className="tlp-ch-sky" />
      <div className={cls} data-tl-scene="chocolate" data-tl-breaks={view.breaks} data-tl-pieces={view.count} data-tl-mode={view.mode ?? ''} data-tl-rows={view.rows} data-tl-cols={view.cols} data-tl-whole={view.whole ? 1 : 0}>
        <svg viewBox="0 0 396 640">
          <g opacity=".55">
            <circle cx="40" cy="600" r="16" fill="#e3dcff" />
            <circle cx="360" cy="108" r="10" fill="#ffe9b0" />
            <path d="M330 596q14-14 28 0t-14 22-14-22z" fill="#cfe9ea" />
          </g>
          <g className="tlp-ch-counter" data-tl-counter="breaks">
            <rect x="14" y="14" width="178" height="48" rx="16" fill="#fff" stroke="#3b6cf6" strokeWidth="3" />
            <text x="97" y="45" textAnchor="middle" className="tlp-ch-ct">cassures : <tspan className="tlp-ch-num">{view.breaks}</tspan></text>
            {view.hop > 0 && view.last && <text key={`b${view.hop}`} x="186" y="45" className="tlp-ch-plus">+1</text>}
          </g>
          <g className="tlp-ch-counter" data-tl-counter="pieces">
            <rect x="204" y="14" width="178" height="48" rx="16" fill="#fff" stroke="#3b6cf6" strokeWidth="3" />
            <text x="281" y="45" textAnchor="middle" className="tlp-ch-ct">morceaux : <tspan className="tlp-ch-num">{view.count}</tspan></text>
            {view.hop > 0 && view.last && <text key={`p${view.hop}`} x="377" y="45" className="tlp-ch-plus">+1</text>}
          </g>
          {view.diff && (
            <g className="tlp-ch-diff" data-tl-diff={view.count - view.breaks}>
              <rect x="58" y="74" width="280" height="40" rx="20" fill="#fff6d6" stroke="#f2b84b" strokeWidth="3" />
              <text x="198" y="100" textAnchor="middle" className="tlp-ch-ct">morceaux − cassures = {view.count - view.breaks}</text>
            </g>
          )}
          <Bar v={view} box={box} onTouch={live ? (id, dir, at) => engine.touch(id, dir, at) : null} />
        </svg>
        {live && (
          <div className="tlp-ch-ctl">
            <button type="button" className="tlp-btn" data-tl-restart onClick={() => engine.restart()}>↺ Recommencer</button>
          </div>
        )}
      </div>
      {sandbox && <Sandbox sandbox={sandbox} say={say} hush={hush} fx={fx} />}
    </>
  );
});
