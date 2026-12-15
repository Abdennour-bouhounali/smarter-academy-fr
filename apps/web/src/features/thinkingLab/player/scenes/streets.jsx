/**
 * THE SCENE FAMILY « streets » (THINKING_LAB.md « Voiced challenges ») — a district whose streets make a grid of
 * `c` blocks eastward by `r` blocks northward. The start (a bakery) is the crossing (0, 0), bottom left; the goal (a
 * school) is the crossing (c, r), top right. A path goes one street at a time, east (E) or north (N) only, so it is a
 * word of c « E » and r « N ». His hand TRACES paths on the streets (drag along them, or tap the next crossing); each
 * finished path is kept as a thumbnail in the strip on top, with a counter. Second mode: every crossing wears a BADGE
 * he fills by typing how many paths reach it — the scene checks a badge only against its west and south neighbours,
 * once they are filled, and says which street he forgot, never the number.
 * Settings (`voiced.scene.props`): c (blocks eastward), r (blocks northward), from (the start's name), to (the goal's).
 *
 *   do('reset')                               no path, empty strip, no badge, no mark (the givens stay)
 *   do('data', { n })                         the givens shown: 1 the two buildings' names, 2 « c vers l'est », 3 « r vers le nord »
 *   do('mark', { what, on })                  that thing pulses: from · to · east · north · border · goal
 *   do('show', { path, keep })                a path is driven street by street (path: a word of E/N, or 'east-first',
 *                                             'north-first', 'zigzag'); keep: it joins the strip
 *   do('jumble')                              a list made « at random »: eight paths, only six different (two repeats)
 *   do('dups', { on })                        the strip's repeats are marked, the counter says how many are different
 *   do('badges', { on, fill })                the badges: fill 'start' (only the bakery's 1) · 'border' · 'all'
 *   do('sum', { at })                         the two arrows into a crossing ('i,j' or 'goal'): from its west, from its south
 *   act('trace', { count, right, say: { dup, back, far } })    HE traces paths until `count` different ones are kept;
 *                                             dup: a path already kept · back: a step west or south · far: not a
 *                                             neighbour; `right` is said when the last one is kept
 *   act('spot', { right, say: { once } })     he touches, in the strip, a path that is there twice (once: it is there once)
 *   act('fill', { which, right, say: { side, west, south, one, both, first } })   he types the badges of `which`
 *                                             ('border' · 'inner' (all inside but the goal) · 'goal'); a wrong number
 *                                             stays his and hears: side (a border badge), south (he counted the west
 *                                             only), west (the south only), one (one of two equal neighbours), both,
 *                                             first (a neighbour is not filled yet)
 * Every `do` takes `instant: true`. Unknown names resolve quietly. `settle(act, args)` leaves the scene as his finished
 * gesture left it. The search's sandbox (`voiced.search.sandbox`: { title, done, dup, back, far }) is ONE block: he
 * traces its two paths in a small card, no more — enough to learn the gesture, nothing of the big district's count.
 */
import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import './streets.css';

const W = 396;
const H = 640;
const CX = 205; // the grid's centre
const CY = 400;

const realSleep = (ms) => new Promise((r) => setTimeout(r, ms));
const key = (i, j) => `${i},${j}`;

/** Every path from (0, 0) to (c, r), as words of E and N, in dictionary order. */
export function allPaths(c, r) {
  const out = [];
  const walk = (word, e, n) => {
    if (e === c && n === r) out.push(word);
    if (e < c) walk(`${word}E`, e + 1, n);
    if (n < r) walk(`${word}N`, e, n + 1);
  };
  walk('', 0, 0);
  return out;
}

/** The crossings a word goes through, from the start. */
export function pathPoints(word) {
  const pts = [[0, 0]];
  for (const ch of String(word)) {
    const [i, j] = pts.at(-1);
    pts.push(ch === 'E' ? [i + 1, j] : [i, j + 1]);
  }
  return pts;
}

/** How many paths reach each crossing, row after row (the scene's own truth; the oracle enumerates instead). */
export function waysTable(c, r) {
  const t = {};
  for (let j = 0; j <= r; j += 1)
    for (let i = 0; i <= c; i += 1) t[key(i, j)] = i === 0 || j === 0 ? 1 : t[key(i - 1, j)] + t[key(i, j - 1)];
  return t;
}

/** The numbers of the scene, read from its settings. */
export function streetNumbers(props = {}) {
  const c = Math.max(1, Number(props.c ?? 3));
  const r = Math.max(1, Number(props.r ?? 2));
  const s = Math.min(88, 270 / c, 344 / r);
  return {
    c,
    r,
    s,
    x0: CX - (c * s) / 2,
    y0: CY + (r * s) / 2,
    from: String(props.from ?? 'boulangerie'),
    to: String(props.to ?? 'école'),
    total: allPaths(c, r).length,
  };
}

/** A path named by its shape, for any district. */
function named(path, c, r) {
  if (path === 'east-first') return 'E'.repeat(c) + 'N'.repeat(r);
  if (path === 'north-first') return 'N'.repeat(r) + 'E'.repeat(c);
  if (path === 'zigzag') {
    let w = '';
    let e = 0;
    let n = 0;
    while (e < c || n < r) {
      if ((w.length % 2 === 0 && e < c) || n >= r) {
        w += 'E';
        e += 1;
      } else {
        w += 'N';
        n += 1;
      }
    }
    return w;
  }
  return String(path ?? '');
}

/** Sophie's list « at random »: six different paths, two of them written twice. */
export function jumbleOf(c, r) {
  const all = allPaths(c, r);
  const pick = (k) => all[(k * 3 + 1) % all.length];
  const q = [0, 1, 2, 3, 4, 5].map(pick);
  return [q[0], q[1], q[2], q[0], q[3], q[4], q[1], q[5]];
}

/**
 * The scene's truth, with no React: what is drawn (`view()`), the actions and the acts. `onChange(view)` is told each
 * change. Exported for the tests.
 */
export function createStreets({ props, onChange = () => {}, fx = () => {}, sleep = realSleep }) {
  const k = streetNumbers(props);
  const ways = waysTable(k.c, k.r);
  const goal = key(k.c, k.r);
  const s = { path: null, kept: [], flash: null, dups: false, badges: null, marks: {}, data: 0, arrows: null, mode: null, gen: 0, busy: false };
  let done = null; // the act waiting for him
  let ctxNow = {};
  let lastTouch = null;

  const twice = () => s.kept.map((w, i) => s.kept.indexOf(w) !== i || s.kept.lastIndexOf(w) !== i);
  const view = () => ({
    ...s,
    path: s.path ? s.path.map((p) => p.slice()) : null,
    kept: s.kept.slice(),
    marks: { ...s.marks },
    badges: s.badges ? Object.fromEntries(Object.entries(s.badges).map(([q, b]) => [q, { ...b }])) : null,
    distinct: new Set(s.kept).size,
    twice: twice(),
    filled: s.badges ? Object.values(s.badges).filter((b) => b.state === 'ok' || b.state === 'given').length : 0,
    open: s.badges ? Object.values(s.badges).filter((b) => b.open).length : 0,
  });
  const emit = () => onChange(view());
  const pause = (ms, instant) => (instant ? Promise.resolve() : sleep(ms));

  /** The crossings of a set of badges. */
  function crossings(which) {
    const out = [];
    for (let j = 0; j <= k.r; j += 1)
      for (let i = 0; i <= k.c; i += 1) {
        const q = key(i, j);
        const border = (i === 0 || j === 0) && !(i === 0 && j === 0);
        if (which === 'start' && i === 0 && j === 0) out.push(q);
        else if (which === 'border' && border) out.push(q);
        else if (which === 'inner' && i > 0 && j > 0 && q !== goal) out.push(q);
        else if (which === 'goal' && q === goal) out.push(q);
        else if (which === 'all' && !(i === 0 && j === 0)) out.push(q);
      }
    return out;
  }

  function badgesOn(fill = 'start') {
    if (!s.badges) s.badges = { [key(0, 0)]: { v: 1, typed: '1', state: 'given', open: false } };
    const list = fill === 'all' ? crossings('all') : fill === 'border' ? crossings('border') : fill === 'start' ? [] : crossings(fill);
    for (const q of list) s.badges[q] = { v: ways[q], typed: String(ways[q]), state: 'given', open: false };
  }

  function clearAct() {
    s.mode = null;
    s.busy = false;
    done = null;
    ctxNow = {};
    lastTouch = null;
  }

  async function drive(word, { keep = false, instant = false } = {}) {
    s.gen += 1;
    const { gen } = s;
    const pts = pathPoints(word);
    s.path = [pts[0]];
    emit();
    for (const p of pts.slice(1)) {
      await pause(230, instant);
      if (gen !== s.gen) return;
      s.path.push(p);
      if (!instant) fx('tap');
      emit();
    }
    if (keep) {
      await pause(300, instant);
      if (gen !== s.gen) return;
      s.kept.push(word);
      if (!instant) fx('jot');
      emit();
    }
  }

  const actions = {
    reset: () => {
      s.gen += 1;
      clearAct();
      Object.assign(s, { path: null, kept: [], flash: null, dups: false, badges: null, marks: {}, arrows: null });
      emit();
    },
    data: ({ n } = {}) => {
      s.data = Number(n) || 0;
      emit();
    },
    mark: ({ what, on } = {}) => {
      s.marks = { ...s.marks, [what]: Boolean(on) };
      emit();
    },
    show: ({ path, keep = false, instant = false } = {}) => drive(named(path, k.c, k.r), { keep, instant }),
    jumble: async ({ instant = false } = {}) => {
      s.gen += 1;
      const { gen } = s;
      Object.assign(s, { kept: [], dups: false, flash: null, path: null });
      emit();
      for (const w of jumbleOf(k.c, k.r)) {
        await pause(420, instant);
        if (gen !== s.gen) return;
        s.kept.push(w);
        if (!instant) fx('jot');
        emit();
      }
    },
    dups: ({ on } = {}) => {
      s.dups = Boolean(on);
      emit();
    },
    badges: ({ on = true, fill = 'start' } = {}) => {
      if (!on) s.badges = null;
      else badgesOn(fill);
      emit();
    },
    sum: ({ at } = {}) => {
      s.arrows = at === 'goal' ? goal : at ? String(at) : null;
      emit();
    },
  };

  /** He touches a crossing (tap, or the drag passing over it). */
  function touch(i, j, { drag = false } = {}) {
    if (s.mode !== 'trace' || s.busy || !s.path) return;
    const q = key(i, j);
    if (drag && q === lastTouch) return;
    lastTouch = q;
    const [hi, hj] = s.path.at(-1);
    if (i === hi && j === hj) return;
    const say = ctxNow.args?.say ?? {};
    const forward = (i === hi + 1 && j === hj) || (i === hi && j === hj + 1);
    if (!forward) {
      const back = s.path.some(([a, b]) => a === i && b === j) || (i <= hi && j <= hj && Math.abs(i - hi) + Math.abs(j - hj) === 1);
      ctxNow.hush?.();
      fx('down');
      ctxNow.say?.(back ? say.back : say.far, 'bad');
      return;
    }
    s.path.push([i, j]);
    fx('tap');
    if (q !== goal) return emit();
    finish();
  }

  async function finish() {
    const word = s.path
      .slice(1)
      .map(([i], n) => (i > s.path[n][0] ? 'E' : 'N'))
      .join('');
    const say = ctxNow.args?.say ?? {};
    s.busy = true;
    const { gen } = s;
    const already = s.kept.indexOf(word);
    if (already >= 0) {
      s.flash = already;
      emit();
      ctxNow.hush?.();
      ctxNow.say?.(say.dup, 'bad');
      await sleep(900);
      if (gen !== s.gen || s.mode !== 'trace') return;
      s.flash = null;
      s.path = [[0, 0]];
      s.busy = false;
      lastTouch = null;
      return emit();
    }
    s.kept.push(word);
    fx('jot');
    emit();
    await sleep(450);
    if (gen !== s.gen || s.mode !== 'trace') return;
    const count = Number(ctxNow.args?.count) || 1;
    if (new Set(s.kept).size >= count) {
      const { right } = ctxNow.args;
      const said = ctxNow.say?.(right, 'good');
      const resolve = done;
      s.path = null;
      clearAct();
      emit();
      await said;
      resolve?.();
      return;
    }
    s.path = [[0, 0]];
    s.busy = false;
    lastTouch = null;
    emit();
  }

  /** He wipes the path he is tracing, back to the start. */
  function wipe() {
    if (s.mode !== 'trace' || s.busy) return;
    s.path = [[0, 0]];
    lastTouch = null;
    emit();
  }

  /** He touches a thumbnail of the strip (the act `spot`). */
  async function spot(n) {
    if (s.mode !== 'spot') return;
    const word = s.kept[n];
    if (word === undefined) return;
    ctxNow.hush?.();
    fx('tap');
    if (!twice()[n]) {
      s.flash = n;
      emit();
      ctxNow.say?.(ctxNow.args?.say?.once, 'bad');
      return;
    }
    s.flash = null;
    s.dups = true;
    const resolve = done;
    const said = ctxNow.say?.(ctxNow.args?.right, 'good');
    clearAct();
    emit();
    await said;
    resolve?.();
  }

  /** What a badge should hold, read from its neighbours as HE filled them. */
  function judge(q, value) {
    const [i, j] = q.split(',').map(Number);
    const near = [];
    if (i > 0) near.push(['west', key(i - 1, j)]);
    if (j > 0) near.push(['south', key(i, j - 1)]);
    const ready = (p) => s.badges[p] && (s.badges[p].state === 'ok' || s.badges[p].state === 'given');
    if (near.some(([, p]) => !ready(p))) return 'first';
    const sum = near.reduce((t, [, p]) => t + s.badges[p].v, 0);
    if (value === sum) return 'ok';
    if (near.length === 1) return 'side';
    const wv = s.badges[near[0][1]].v;
    const sv = s.badges[near[1][1]].v;
    if (value === wv && value === sv) return 'one';
    if (value === wv) return 'south';
    if (value === sv) return 'west';
    return 'both';
  }

  /** He types a number in a badge (the act `fill`). Resolves the act once every open badge is right. */
  async function enter(q, raw) {
    if (s.mode !== 'fill' || !s.badges?.[q]?.open) return;
    const typed = String(raw ?? '').trim();
    const b = s.badges[q];
    b.typed = typed;
    if (!/^\d+$/.test(typed)) {
      b.state = '';
      return emit();
    }
    const value = Number(typed);
    const verdict = judge(q, value);
    ctxNow.hush?.();
    if (verdict !== 'ok') {
      b.state = 'bad';
      b.v = null;
      emit();
      fx('down');
      ctxNow.say?.(ctxNow.args?.say?.[verdict] ?? ctxNow.args?.say?.both, 'bad');
      return;
    }
    b.state = 'ok';
    b.v = value;
    b.open = false;
    fx('up');
    emit();
    if (Object.values(s.badges).some((x) => x.open)) return;
    const resolve = done;
    const said = ctxNow.say?.(ctxNow.args?.right, 'good');
    clearAct();
    emit();
    await said;
    resolve?.();
  }

  /** What he types before validating, kept on the badge. */
  function draft(q, raw) {
    if (s.mode !== 'fill' || !s.badges?.[q]?.open) return;
    s.badges[q].typed = String(raw ?? '').replace(/[^\d]/g, '').slice(0, 4);
    s.badges[q].state = '';
    emit();
  }

  const LABEL = {
    trace: 'Trace un chemin dans les rues : glisse, ou touche le carrefour suivant.',
    spot: 'Touche, dans la liste en haut, un chemin écrit deux fois.',
    fill: 'Touche un badge vide, tape son nombre de chemins, puis Entrée.',
  };

  const acts = {
    trace: (args = {}, ctx = {}) =>
      new Promise((resolve) => {
        s.gen += 1;
        clearAct();
        s.mode = 'trace';
        s.path = [[0, 0]];
        s.flash = null;
        ctxNow = { ...ctx, args };
        done = resolve;
        ctx.zone?.({ kind: 'label', text: LABEL.trace });
        emit();
      }),
    spot: (args = {}, ctx = {}) =>
      new Promise((resolve) => {
        clearAct();
        s.mode = 'spot';
        ctxNow = { ...ctx, args };
        done = resolve;
        ctx.zone?.({ kind: 'label', text: LABEL.spot });
        emit();
      }),
    fill: (args = {}, ctx = {}) =>
      new Promise((resolve) => {
        clearAct();
        badgesOn('start');
        const list = crossings(args.which ?? 'border');
        for (const q of list) if (!s.badges[q] || s.badges[q].state !== 'given') s.badges[q] = { v: null, typed: '', state: '', open: true };
        if (!list.some((q) => s.badges[q].open)) return resolve();
        s.mode = 'fill';
        ctxNow = { ...ctx, args };
        done = resolve;
        ctx.zone?.({ kind: 'label', text: LABEL.fill });
        emit();
      }),
  };

  return {
    numbers: k,
    ways,
    view,
    touch,
    wipe,
    spot,
    enter,
    draft,
    do: (name, args = {}) => (actions[name] ? Promise.resolve(actions[name](args ?? {})).then(() => undefined) : Promise.resolve()),
    act: (name, args, ctx) => (acts[name] ? acts[name](args ?? {}, ctx ?? {}) : Promise.resolve()),
    settle: (name, args = {}) => {
      s.gen += 1;
      clearAct();
      if (name === 'trace') {
        const count = Number(args.count) || 1;
        for (const w of [named('east-first', k.c, k.r), named('north-first', k.c, k.r), ...allPaths(k.c, k.r)]) {
          if (new Set(s.kept).size >= count) break;
          if (!s.kept.includes(w)) s.kept.push(w);
        }
        s.path = null;
      }
      if (name === 'spot') {
        if (!s.kept.length) s.kept = jumbleOf(k.c, k.r);
        s.dups = true;
        s.flash = null;
      }
      if (name === 'fill') {
        badgesOn('start');
        for (const q of crossings(args.which ?? 'border')) s.badges[q] = { v: ways[q], typed: String(ways[q]), state: 'ok', open: false };
      }
      emit();
      return Promise.resolve();
    },
    stop: () => {
      s.gen += 1;
      clearAct();
      Object.assign(s, { path: null, kept: [], flash: null, dups: false, badges: null, marks: {}, arrows: null });
      emit();
      return Promise.resolve();
    },
    dispose: () => {
      s.gen += 1;
      done = null;
      ctxNow = {};
    },
  };
}

const plural = (n, one, many) => `${n} ${n > 1 ? many : one}`;

/** A path drawn small: the strip's thumbnail. */
function Thumb({ word, c, r, w = 50, h = 40 }) {
  const m = Math.min((w - 10) / c, (h - 10) / r);
  const ox = (w - c * m) / 2;
  const oy = (h + r * m) / 2;
  const pts = pathPoints(word).map(([i, j]) => `${ox + i * m},${oy - j * m}`).join(' ');
  const lines = [];
  for (let i = 0; i <= c; i += 1) lines.push(<line key={`v${i}`} x1={ox + i * m} y1={oy} x2={ox + i * m} y2={oy - r * m} />);
  for (let j = 0; j <= r; j += 1) lines.push(<line key={`h${j}`} x1={ox} y1={oy - j * m} x2={ox + c * m} y2={oy - j * m} />);
  return (
    <svg viewBox={`0 0 ${w} ${h}`} width={w} height={h} aria-hidden="true">
      <g stroke="#c9d6ff" strokeWidth="1.5">{lines}</g>
      <polyline points={pts} fill="none" stroke="#3b6cf6" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Pointer → the nearest crossing (or null), in the scene's own units. */
function nearest(e, el, k, radius) {
  const box = el.getBoundingClientRect();
  if (!box.width) return null;
  const x = ((e.clientX - box.left) / box.width) * W;
  const y = ((e.clientY - box.top) / box.height) * H;
  const i = Math.round((x - k.x0) / k.s);
  const j = Math.round((k.y0 - y) / k.s);
  if (i < 0 || j < 0 || i > k.c || j > k.r) return null;
  const dx = x - (k.x0 + i * k.s);
  const dy = y - (k.y0 - j * k.s);
  return Math.hypot(dx, dy) <= radius * k.s ? [i, j] : null;
}

const pct = (x, total) => `${(x / total) * 100}%`;

/** The one-block card of the search: he traces its two paths, no more. */
function Sandbox({ sandbox, say, hush, fx }) {
  const fxRef = useRef(fx);
  fxRef.current = fx;
  const [v, setV] = useState(null);
  const [mini] = useState(() => createStreets({ props: { c: 1, r: 1 }, onChange: (x) => setV(x), fx: (n) => fxRef.current?.(n) }));
  const [over, setOver] = useState(false);
  const [round, setRound] = useState(0);
  useEffect(() => {
    let live = true;
    setOver(false);
    mini.act('trace', { count: 2, say: { dup: sandbox.dup, back: sandbox.back, far: sandbox.far } }, { say, hush }).then(() => {
      if (!live) return;
      setOver(true);
      if (sandbox.done) say?.(sandbox.done);
    });
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mini, round]);
  useEffect(() => () => mini.dispose(), [mini]);
  const view = v ?? mini.view();
  const S = 56;
  const ox = 22;
  const oy = 78;
  const pts = (view.path ?? []).map(([i, j]) => `${ox + i * S},${oy - j * S}`).join(' ');
  return (
    <div className="tlp-card tlp-play tlp-pop tlp-sr-sand" style={{ left: 430, top: 566, zIndex: 3 }} data-tl-sandbox data-tl-kept={view.kept.length}>
      <div className="tlp-sr-mini" data-tl-mini>
        <svg viewBox="0 0 100 100" width="100" height="100" aria-hidden="true">
          <rect x={ox + 6} y={oy - S + 6} width={S - 12} height={S - 12} rx="6" fill="#efe9ff" />
          <g stroke="#c9d6ff" strokeWidth="6" strokeLinecap="round">
            <line x1={ox} y1={oy} x2={ox + S} y2={oy} /><line x1={ox} y1={oy - S} x2={ox + S} y2={oy - S} />
            <line x1={ox} y1={oy} x2={ox} y2={oy - S} /><line x1={ox + S} y1={oy} x2={ox + S} y2={oy - S} />
          </g>
          {pts && <polyline points={pts} fill="none" stroke="#3b6cf6" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />}
          <rect x={ox - 9} y={oy - 4} width="14" height="14" rx="3" fill="#ffd9e8" stroke="#e86fa3" strokeWidth="2" />
          <rect x={ox + S - 5} y={oy - S - 10} width="14" height="14" rx="3" fill="#d8e3ff" stroke="#3b6cf6" strokeWidth="2" />
        </svg>
        {[[0, 0], [1, 0], [0, 1], [1, 1]].map(([i, j]) => (
          <button key={key(i, j)} type="button" className="tlp-sr-mx" aria-label={`Carrefour ${i}, ${j}`} data-tl-mini-cross={key(i, j)}
            style={{ left: ox + i * S - 15, top: oy - j * S - 15 }} disabled={over} onPointerDown={() => mini.touch(i, j)} />
        ))}
      </div>
      <div className="tlp-sr-sandr">
        <h3>{sandbox.title}</h3>
        <div className="tlp-sr-sandk">
          {view.kept.map((w, n) => (
            <span key={`${w}${n}`} className={`tlp-sr-thumb${view.flash === n ? ' is-flash' : ''}`}><Thumb word={w} c={1} r={1} w={40} h={34} /></span>
          ))}
          <b>{plural(view.kept.length, 'chemin', 'chemins')}</b>
          <button type="button" className="tlp-btn tlp-sr-wipe" title="Effacer ce tracé" aria-label="Effacer ce tracé" disabled={over}
            onClick={() => { hush?.(); fx?.('tap'); mini.wipe(); }}>↺</button>
          {over && (
            <button type="button" className="tlp-btn tlp-sr-wipe" title="Recommencer" aria-label="Recommencer" data-tl-mini-again
              onClick={() => { hush?.(); fx?.('tap'); mini.stop(); setRound((x) => x + 1); }}>⟲</button>
          )}
        </div>
        <p>{over ? 'Deux chemins, pas un de plus. À toi le grand quartier.' : 'Pars de la boulangerie (rose) : touche le carrefour suivant.'}</p>
      </div>
    </div>
  );
}

export const Scene = forwardRef(function StreetsScene({ props, sandbox, say, hush, fx }, ref) {
  const fxRef = useRef(fx);
  fxRef.current = fx;
  const [v, setV] = useState(null);
  const [engine] = useState(() => createStreets({ props, onChange: (x) => setV(x), fx: (n) => fxRef.current?.(n) }));
  useEffect(() => () => engine.dispose(), [engine]);
  useImperativeHandle(ref, () => ({ do: engine.do, act: engine.act, settle: engine.settle, stop: engine.stop }), [engine]);
  const box = useRef(null);
  const dragging = useRef(false);

  const view = v ?? engine.view();
  const k = engine.numbers;
  const { c, r, s: S, x0, y0 } = k;
  const X = (i) => x0 + i * S;
  const Y = (j) => y0 - j * S;
  const goalKey = key(c, r);
  const head = view.path?.at(-1);

  const down = (e) => {
    if (view.mode !== 'trace') return;
    const at = nearest(e, box.current, k, 0.42);
    if (!at) return;
    dragging.current = true;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    engine.touch(at[0], at[1]);
  };
  const move = (e) => {
    if (!dragging.current || view.mode !== 'trace') return;
    const at = nearest(e, box.current, k, 0.3);
    if (at) engine.touch(at[0], at[1], { drag: true });
  };
  const up = () => {
    dragging.current = false;
  };

  // ── the district ──
  const blocks = [];
  for (let j = 0; j < r; j += 1)
    for (let i = 0; i < c; i += 1)
      blocks.push(
        <g key={`b${i}${j}`}>
          <rect x={X(i) + 9} y={Y(j + 1) + 9} width={S - 18} height={S - 18} rx="8" fill={(i + j) % 2 ? '#f3eefe' : '#fdf3e7'} stroke="#e3dcff" strokeWidth="2" />
          <rect x={X(i) + 20} y={Y(j + 1) + 22} width={S * 0.18} height={S * 0.16} rx="2" fill="#dfe7ff" />
          <rect x={X(i) + S - 20 - S * 0.18} y={Y(j + 1) + 22} width={S * 0.18} height={S * 0.16} rx="2" fill="#dfe7ff" />
        </g>,
      );
  const streets = [];
  for (let i = 0; i <= c; i += 1) streets.push(<line key={`v${i}`} x1={X(i)} y1={Y(0)} x2={X(i)} y2={Y(r)} />);
  for (let j = 0; j <= r; j += 1) streets.push(<line key={`h${j}`} x1={X(0)} y1={Y(j)} x2={X(c)} y2={Y(j)} />);
  const border = (i, j) => (i === 0 || j === 0) && !(i === 0 && j === 0);

  const crosses = [];
  for (let j = 0; j <= r; j += 1)
    for (let i = 0; i <= c; i += 1) {
      const q = key(i, j);
      const lit = view.marks.border && border(i, j);
      crosses.push(<circle key={q} cx={X(i)} cy={Y(j)} r={lit ? 9 : 6} className={lit ? 'tlp-sr-lit' : undefined} fill="#fff" stroke="#3b6cf6" strokeWidth="2.5" />);
    }

  const pathPts = (view.path ?? []).map(([i, j]) => `${X(i)},${Y(j)}`).join(' ');
  const counter = view.dups ? `${plural(view.kept.length, 'chemin', 'chemins')} · ${view.distinct} différents` : plural(view.kept.length, 'chemin', 'chemins');

  // ── the badges ──
  const badges = view.badges ? Object.entries(view.badges) : [];
  const arrow = view.arrows ? view.arrows.split(',').map(Number) : null;

  const cls = ['tlp-sr-town', view.mode && `is-${view.mode}`].filter(Boolean).join(' ');
  return (
    <>
      <div className="tlp-sr-sky" />
      <div ref={box} className={cls} data-tl-scene="streets" data-tl-mode={view.mode ?? ''} data-tl-kept={view.kept.length} data-tl-distinct={view.distinct}
        data-tl-path={view.path ? view.path.length - 1 : ''} data-tl-filled={view.filled} data-tl-open={view.open} data-tl-dups={view.dups ? 1 : 0}
        onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
        <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true">
          <g opacity=".5"><path d="M30 200q14-16 30-4t-6 26-24-22z" fill="#cfe9ea" /><path d="M356 560q16-10 26 4t-12 20-14-24z" fill="#ffe9b0" /><path d="M20 470q14-12 26 2t-10 22-16-24z" fill="#e3dcff" /></g>
          <rect x="16" y="12" width="176" height="34" rx="12" fill="#fff" stroke="#16203d" strokeWidth="3" />
          <text x="104" y="35" textAnchor="middle" fontSize="16" fontWeight="700" fill="#16203d" letterSpacing="2">LE QUARTIER</text>
          <rect x="200" y="12" width="180" height="34" rx="17" fill="#ffd25e" stroke="#16203d" strokeWidth="3" />
          <text x="290" y="35" textAnchor="middle" fontSize={view.dups ? 13 : 16} fontWeight="700" fill="#16203d" data-tl-count>{counter}</text>
          {blocks}
          <g stroke="#c9d6ff" strokeWidth="12" strokeLinecap="round">{streets}</g>
          <g stroke="#fff" strokeWidth="1.5" strokeDasharray="6 8" opacity=".9">{streets}</g>
          {view.marks.east && <path className="tlp-sr-lit" d={`M${X(0)} ${Y(0) + 4}H${X(c)}`} stroke="#ffd25e" strokeWidth="8" opacity=".8" />}
          {view.marks.north && <path className="tlp-sr-lit" d={`M${X(0) - 4} ${Y(0)}V${Y(r)}`} stroke="#ffd25e" strokeWidth="8" opacity=".8" />}
          {crosses}
          {pathPts && <polyline className="tlp-sr-path" points={pathPts} fill="none" stroke="#3b6cf6" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />}
          {/* the bakery (start) and the school (goal) */}
          <g className={view.marks.from ? 'tlp-sr-lit' : undefined}>
            <rect x={X(0) - 46} y={Y(0) + 4} width="40" height="34" rx="5" fill="#ffd9e8" stroke="#e86fa3" strokeWidth="3" />
            <path d={`M${X(0) - 50} ${Y(0) + 6}l24-16 24 16z`} fill="#fff" stroke="#e86fa3" strokeWidth="3" strokeLinejoin="round" />
            <path d={`M${X(0) - 40} ${Y(0) + 18}h28`} stroke="#e86fa3" strokeWidth="5" strokeDasharray="5 3" />
          </g>
          <g className={view.marks.to ? 'tlp-sr-lit' : undefined}>
            <rect x={X(c) + 6} y={Y(r) - 44} width="40" height="38" rx="5" fill="#d8e3ff" stroke="#3b6cf6" strokeWidth="3" />
            <path d={`M${X(c) + 2} ${Y(r) - 42}l24-16 24 16z`} fill="#fff" stroke="#3b6cf6" strokeWidth="3" strokeLinejoin="round" />
            <path d={`M${X(c) + 26} ${Y(r) - 58}v-10l12 4-12 4`} stroke="#3b6cf6" strokeWidth="2.5" fill="#ffd25e" />
            <rect x={X(c) + 20} y={Y(r) - 22} width="12" height="16" rx="2" fill="#fff" stroke="#3b6cf6" strokeWidth="2" />
          </g>
          {view.data >= 1 && (
            <g className="tlp-sr-caps">
              <text className="tlp-sr-cap" x={Math.max(8, X(0) - 50)} y={Y(0) + 54}>{k.from}</text>
              <text className="tlp-sr-cap" x={X(c) - 10} y={Y(r) - 24} textAnchor="end">{k.to}</text>
            </g>
          )}
          {view.data >= 2 && (
            <g className="tlp-sr-caps" data-tl-caption="east">
              <path d={`M${X(0) + 10} ${Y(0) + 30}H${X(c) - 4}`} stroke="#3b6cf6" strokeWidth="3" markerEnd="url(#tlp-sr-tip)" />
              <text className="tlp-sr-capb" x={(X(0) + X(c)) / 2 + 10} y={Y(0) + 54} textAnchor="middle">{c} vers l’est</text>
            </g>
          )}
          {view.data >= 3 && (
            <g className="tlp-sr-caps" data-tl-caption="north">
              <path d={`M${X(0) - 30} ${Y(0) - 10}V${Y(r) + 4}`} stroke="#3b6cf6" strokeWidth="3" markerEnd="url(#tlp-sr-tip)" />
              <text className="tlp-sr-capb" x={X(0) - 40} y={(Y(0) + Y(r)) / 2} textAnchor="middle" transform={`rotate(-90 ${X(0) - 40} ${(Y(0) + Y(r)) / 2})`}>{r} vers le nord</text>
            </g>
          )}
          <defs>
            <marker id="tlp-sr-tip" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10z" fill="#3b6cf6" /></marker>
          </defs>
          {arrow && arrow[0] > 0 && arrow[1] > 0 && (
            <g className="tlp-sr-sum" data-tl-sum={view.arrows}>
              <path d={`M${X(arrow[0] - 1) + 22} ${Y(arrow[1]) - 14}H${X(arrow[0]) - 24}`} stroke="#7a6ff0" strokeWidth="5" markerEnd="url(#tlp-sr-tip)" />
              <path d={`M${X(arrow[0]) + 14} ${Y(arrow[1] - 1) - 22}V${Y(arrow[1]) + 24}`} stroke="#7a6ff0" strokeWidth="5" markerEnd="url(#tlp-sr-tip)" />
            </g>
          )}
          {badges.map(([q, b]) => {
            const [i, j] = q.split(',').map(Number);
            if (b.open) return null;
            const isGoal = q === goalKey;
            const fill = b.state === 'bad' ? '#fff4f8' : b.state === 'given' ? '#fff6d6' : '#fff';
            const stroke = b.state === 'bad' ? '#e86fa3' : '#3b6cf6';
            return (
              <g key={q} className={`tlp-sr-badge${isGoal && view.marks.goal ? ' tlp-sr-lit' : ''}`} data-tl-badge-v={q}>
                <circle cx={X(i)} cy={Y(j)} r={isGoal ? 22 : 18} fill={fill} stroke={stroke} strokeWidth="3" />
                <text x={X(i)} y={Y(j) + 6} textAnchor="middle" fontSize={isGoal ? 19 : 17} fontWeight="700" fill="#16203d">{b.typed}</text>
              </g>
            );
          })}
          {head && (
            <g className="tlp-sr-head" transform={`translate(${X(head[0])} ${Y(head[1])})`}>
              <rect x="-11" y="-11" width="22" height="22" rx="4" fill="#ffd25e" stroke="#16203d" strokeWidth="2.5" />
              <path d="M-11 -2h22M0 -11v22" stroke="#16203d" strokeWidth="2" />
            </g>
          )}
        </svg>

        {/* the strip: every finished path, small */}
        <div className="tlp-sr-strip" data-tl-strip>
          {view.kept.map((w, n) => {
            const dup = view.dups && view.twice[n];
            return (
              <button key={`${w}${n}`} type="button" className={`tlp-sr-thumb${dup ? ' is-dup' : ''}${view.flash === n ? ' is-flash' : ''}`}
                data-tl-thumb={n} data-tl-twice={view.twice[n] ? 1 : 0} disabled={view.mode !== 'spot'} onClick={() => engine.spot(n)}>
                <Thumb word={w} c={c} r={r} />
              </button>
            );
          })}
        </div>

        {/* the crossings he taps (the drag is read on the whole district) */}
        {view.mode === 'trace' &&
          Array.from({ length: (c + 1) * (r + 1) }, (_, n) => [n % (c + 1), Math.floor(n / (c + 1))]).map(([i, j]) => (
            <span key={key(i, j)} className="tlp-sr-x" data-tl-cross={key(i, j)} style={{ left: pct(X(i), W), top: pct(Y(j), H) }} />
          ))}
        {view.mode === 'trace' && (
          <button type="button" className="tlp-btn tlp-sr-clear" data-tl-wipe onPointerDown={(e) => e.stopPropagation()} onClick={() => { hush?.(); fx?.('tap'); engine.wipe(); }}>
            ↺ Effacer ce tracé
          </button>
        )}

        {/* the badges he types */}
        {badges.filter(([, b]) => b.open).map(([q, b]) => {
          const [i, j] = q.split(',').map(Number);
          return (
            <input key={q} className={`tlp-sr-in${b.state === 'bad' ? ' is-bad' : ''}`} inputMode="numeric" autoComplete="off" placeholder="?"
              aria-label={`Chemins jusqu’au carrefour ${i}, ${j}`} data-tl-badge={q} value={b.typed}
              style={{ left: pct(X(i), W), top: pct(Y(j), H) }}
              onPointerDown={(e) => e.stopPropagation()}
              onChange={(e) => engine.draft(q, e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && engine.enter(q, e.currentTarget.value)}
              onBlur={(e) => b.state === '' && e.currentTarget.value !== '' && engine.enter(q, e.currentTarget.value)} />
          );
        })}
      </div>
      {sandbox && <Sandbox sandbox={sandbox} say={say} hush={hush} fx={fx} />}
    </>
  );
});
