/**
 * THE SCENE FAMILY « tags » (THINKING_LAB.md « Voiced challenges ») — a shop window in the sales: an item, its PRICE TAG,
 * and its price drawn as a BAR OF 100 SMALL SQUARES (a grid of 10 rows of 10): one square is 1 % of the price of
 * departure. A discount CUTS the bar: the cut squares fall away and leave their dashed outline. The first discount
 * falls as whole rows; the second one bites WHAT REMAINS — the same share of every row still there, so it falls as
 * columns cut short (its band is visibly smaller than the same percentage taken from the whole bar). A second bar,
 * « l’idée », can be cut once by the two percentages added, to compare. The tag shows the current price, or a
 * calculation « base × coefficient = price » he typed.
 * Settings (`voiced.scene.props`): price (in euros, a multiple of 100 / gcd keeps the squares' value exact), first and
 * second (the two discounts in %, multiples of 10), who (the pupil who adds them).
 *
 *   do('reset', { grid = true, stickers = 2, leo = false, compare = false, cuts = 0 })   the window; `cuts` 1 or 2 puts
 *                                    the shop's discounts already cut (the first: rows 0…; the second: columns from the right)
 *   do('grid' | 'leo' | 'compare', { on })   the bar · the pupil and his claim · the bar of the idea
 *   do('sticker', { n, on })         the n-th discount's sticker on the window (1 or 2)
 *   do('cut', { n })                 the shop's n-th discount falls (the telling, the scripts' own cut)
 *   do('added')                      the bar of the idea appears and loses the two percentages added, at once
 *   do('restore')                    the bars whole again, the tag back to the price
 *   do('mark', { what: 'tag' | 'grid' | 'compare' | 'sticker1' | 'sticker2' | 'leo' | 'band', on })   that thing pulses
 *   act('first', { right, wrong?, low?, high? })    HE taps rows of the shop's bar (a tap selects, a second tap lets go)
 *                                    then « Couper »: the rows fall when they are the first discount's share; otherwise
 *                                    `low` (too few) / `high` (too many) / `wrong`, and nothing falls
 *   act('second', { right, wrong?, low?, high? })   the same with COLUMNS, after the first discount: each selected column
 *                                    loses the squares it still has (the second discount bites what remains)
 *   act('added', { right, wrong?, low?, high? })    the same with ROWS of the idea's bar: the two percentages added
 *   act('coef', { step: 'first' | 'second' | 'total', right, wrong, say: { cut?, up?, sum? } })   HE TYPES a
 *                                    coefficient (« 0,8 ») and poses it: the tag shows base × his number = what it gives.
 *                                    `cut` when he typed the discount itself (0,2), `up` when it is above 1, `sum` (total)
 *                                    when he typed the coefficient of the added percentages
 * Every `do` takes `instant: true`. Unknown names resolve quietly. `settle(act, args)` leaves the scene as his finished
 * gesture left it. The search's sandbox (`voiced.search.sandbox`: { title, done }) lets him make rows of the shop's bar
 * fall, one tap a row; `done` is said when exactly the first discount's rows have fallen. The second discount, the
 * idea's bar and the coefficients are never there.
 */
import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import './tags.css';

export const W = 396;
export const H = 640;
const PITCH = 17;
const CELL = 15;
export const GY = 284;
export const GX = { main: 22, cmp: 206 };

const realSleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** The numbers of the scene, read from its settings. */
export function tagsNumbers(props = {}) {
  const price = Math.max(1, Number(props.price ?? 200) || 200);
  const first = Math.max(0, Math.min(100, Number(props.first ?? 20) || 0));
  const second = Math.max(0, Math.min(100, Number(props.second ?? 30) || 0));
  const total = 1 - ((100 - first) * (100 - second)) / 10000; // the share lost, both discounts
  return {
    price,
    first,
    second,
    who: String(props.who ?? 'Léo'),
    rows1: Math.round(first / 10), // rows of the first discount
    cols2: Math.round(second / 10), // columns of the second
    rowsAdd: Math.round((first + second) / 10), // rows of the idea
    coef: { first: (100 - first) / 100, second: (100 - second) / 100, total: ((100 - first) * (100 - second)) / 10000 },
    added: 1 - (first + second) / 100, // the coefficient of the idea
    total,
  };
}

/** A number as he reads it: « 0,8 », « 144 », « 1,5 ». */
export function fr(v) {
  if (v === null || v === undefined || !Number.isFinite(v)) return '';
  const r = Math.round(v * 100) / 100;
  return String(r).replace('.', ',');
}

/** What he types as a coefficient: « 0,8 », « .8 », « 0.75 » → 0.8 / null. */
export function readCoef(raw) {
  const s = String(raw ?? '').trim().replace(',', '.');
  if (!/^\d*\.?\d*$/.test(s) || !/\d/.test(s)) return null;
  const v = Number(s);
  return Number.isFinite(v) ? v : null;
}

const same = (a, b) => Math.abs(a - b) < 1e-9;
const alive = (cells) => cells.filter((c) => c === 0).length;

/**
 * The scene's truth, with no React: what is drawn (`view()`), the actions and the acts. `onChange(view)` is told each
 * change. Exported for the tests.
 */
export function createTags({ props, onChange = () => {}, fx = () => {}, sleep = realSleep }) {
  const k = tagsNumbers(props);
  const whole = () => Array.from({ length: 100 }, () => 0);
  const s = {
    main: whole(), cmp: whole(), mainAt: whole(), cmpAt: whole(), grid: true, stickers: 2, leo: false, compare: false,
    mode: null, sel: [], typed: '', tag: null, marks: {}, free: false, gen: 0, anim: 0, hop: 0, bad: 0, verdict: null,
  };
  let onCut = null;
  let onPose = null;
  let freeCb = null;

  const view = () => ({
    ...s,
    main: s.main.slice(),
    cmp: s.cmp.slice(),
    mainAt: s.mainAt.slice(),
    cmpAt: s.cmpAt.slice(),
    sel: s.sel.slice(),
    marks: { ...s.marks },
    left: alive(s.main),
    leftCmp: alive(s.cmp),
    now: tagPrice(),
  });
  const emit = () => onChange(view());
  const pause = (ms, instant) => (instant ? Promise.resolve() : sleep(ms));
  function tagPrice() {
    if (s.tag) return s.tag.base * s.tag.k;
    return (k.price * alive(s.main)) / 100;
  }
  /** A row is whole (every square still there) on a bar. */
  const rowWhole = (cells, r) => cells.slice(r * 10, r * 10 + 10).every((c) => c === 0);
  const firstDone = () => s.main.some((c) => c === 1);

  /** A square falls: its tone (1 the first discount, 2 the second) and the cut it fell in (0: at once, unseen). */
  function drop(cells, i, tone) {
    if (cells[i] !== 0) return;
    cells[i] = tone;
    (cells === s.cmp ? s.cmpAt : s.mainAt)[i] = s.anim;
  }
  function cutRows(cells, rows, tone) {
    for (const r of rows) for (let c = 0; c < 10; c += 1) drop(cells, r * 10 + c, tone);
  }
  function cutCols(cells, cols, tone) {
    for (const c of cols) for (let r = 0; r < 10; r += 1) drop(cells, r * 10 + c, tone);
  }
  /** The next cut is seen falling (`instant`: not). */
  function animate(instant) {
    if (instant) s.anim = 0;
    else s.anim = s.gen += 1;
  }
  const shopRows = () => Array.from({ length: k.rows1 }, (_, r) => r);
  const shopCols = () => Array.from({ length: k.cols2 }, (_, i) => 9 - i);
  function cutFirst() {
    if (!firstDone()) cutRows(s.main, shopRows(), 1);
  }
  function cutSecond() {
    cutFirst();
    if (!s.main.some((c) => c === 2)) cutCols(s.main, shopCols(), 2);
  }
  /** The idea's bar: the first discount's share of the rows in coral, the rest in plum. */
  function cutAdded(rows) {
    s.cmp.fill(0);
    s.cmpAt.fill(0);
    const sorted = rows.slice().sort((a, b) => a - b);
    sorted.forEach((r, i) => cutRows(s.cmp, [r], i < k.rows1 ? 1 : 2));
  }

  function wipe() {
    s.main.fill(0);
    s.cmp.fill(0);
    s.mainAt.fill(0);
    s.cmpAt.fill(0);
  }

  function reset({ grid = true, stickers = 2, leo = false, compare = false, cuts = 0 } = {}) {
    wipe();
    s.anim = 0;
    s.grid = Boolean(grid);
    s.stickers = Math.max(0, Math.min(2, Number(stickers) || 0));
    s.leo = Boolean(leo);
    s.compare = Boolean(compare);
    s.sel = [];
    s.tag = null;
    s.verdict = null;
    if (Number(cuts) >= 1) cutFirst();
    if (Number(cuts) >= 2) cutSecond();
  }

  const actions = {
    reset: (args = {}) => {
      reset(args);
      emit();
    },
    grid: ({ on } = {}) => {
      s.grid = Boolean(on);
      emit();
    },
    leo: ({ on } = {}) => {
      s.leo = Boolean(on);
      emit();
    },
    compare: ({ on } = {}) => {
      s.compare = Boolean(on);
      emit();
    },
    sticker: ({ n, on, instant = false } = {}) => {
      const i = Math.max(1, Math.min(2, Number(n) || 1));
      s.stickers = on ? Math.max(s.stickers, i) : Math.min(s.stickers, i - 1);
      emit();
      if (on && !instant) fx('tap');
    },
    cut: async ({ n = 1, instant = false } = {}) => {
      s.grid = true;
      s.tag = null;
      animate(instant);
      if (Number(n) >= 2) cutSecond();
      else cutFirst();
      emit();
      if (!instant) fx('down');
      await pause(900, instant);
    },
    added: async ({ instant = false } = {}) => {
      s.compare = true;
      animate(instant);
      cutAdded(Array.from({ length: k.rowsAdd }, (_, r) => r));
      emit();
      if (!instant) fx('down');
      await pause(900, instant);
    },
    restore: () => {
      wipe();
      s.sel = [];
      s.tag = null;
      s.verdict = null;
      emit();
    },
    mark: ({ what, on } = {}) => {
      s.marks = { ...s.marks, [what]: Boolean(on) };
      emit();
    },
  };

  /** He taps a row (`first`, `added`, the sandbox) or a column (`second`). */
  function tap(i) {
    const n = Number(i);
    if (!(n >= 0 && n < 10)) return;
    if (s.free && !s.mode) {
      if (!rowWhole(s.main, n)) return;
      animate(false);
      cutRows(s.main, [n], 1);
      fx('down');
      emit();
      const rows = s.main.filter((c) => c === 1).length / 10;
      if (rows === k.rows1) freeCb?.done?.();
      else if (rows > k.rows1) freeCb?.over?.();
      return;
    }
    if (s.mode === 'first' && !rowWhole(s.main, n)) return;
    if (s.mode === 'added' && !rowWhole(s.cmp, n)) return;
    if (!['first', 'added', 'second'].includes(s.mode)) return;
    s.sel = s.sel.includes(n) ? s.sel.filter((x) => x !== n) : [...s.sel, n];
    s.verdict = null;
    fx('tap');
    emit();
  }

  /** He presses « Couper ». */
  function cutNow() {
    if (!['first', 'added', 'second'].includes(s.mode) || !s.sel.length) return;
    onCut?.(s.sel.slice());
  }

  /** What he types as a coefficient (act `coef`): digits and one comma, six characters at most. */
  function typing(raw) {
    if (s.mode !== 'coef') return;
    s.typed = String(raw ?? '').replace(/[^0-9.,]/g, '').replace('.', ',').slice(0, 6);
    emit();
  }

  /** He poses the typed coefficient (act `coef`). */
  function pose() {
    if (s.mode !== 'coef') return;
    const v = readCoef(s.typed);
    if (v === null || v > 9) return;
    onPose?.(v);
  }

  /** A cutting act: `want` items selected, `apply(sel)` makes them fall. */
  function cutting(mode, want, apply, args, ctx, label) {
    return new Promise((resolve) => {
      s.mode = mode;
      s.sel = [];
      s.verdict = null;
      if (mode === 'added') s.compare = true;
      ctx.zone?.({ kind: 'label', text: label });
      emit();
      onCut = async (sel) => {
        ctx.hush?.();
        if (sel.length !== want) {
          s.bad += 1;
          s.verdict = sel.length < want ? 'low' : 'high';
          emit();
          fx('notyet');
          const line = (sel.length < want ? args.low : args.high) ?? args.wrong;
          if (line) ctx.say?.(line, 'bad');
          return;
        }
        animate(false);
        apply(sel);
        s.sel = [];
        s.mode = null;
        s.verdict = 'ok';
        onCut = null;
        emit();
        fx('down');
        await sleep(900);
        if (args.right) await ctx.say?.(args.right, 'good');
        resolve();
      };
    });
  }

  const BASE = { first: () => k.price, second: () => (k.price * (100 - k.first)) / 100, total: () => k.price };

  const acts = {
    first: (args = {}, ctx = {}) => {
      if (firstDone()) return Promise.resolve();
      return cutting('first', k.rows1, (sel) => cutRows(s.main, sel, 1), args, ctx, 'Touche les rangées à faire tomber, puis « Couper ».');
    },
    added: (args = {}, ctx = {}) => {
      s.cmp.fill(0);
      s.cmpAt.fill(0);
      return cutting('added', k.rowsAdd, (sel) => cutAdded(sel), args, ctx, 'Touche les rangées de la barre de l’idée, puis « Couper ».');
    },
    second: (args = {}, ctx = {}) => {
      cutFirst();
      if (s.main.some((c) => c === 2)) return Promise.resolve();
      return cutting('second', k.cols2, (sel) => cutCols(s.main, sel, 2), args, ctx, 'Touche les colonnes à couper sur la barre du magasin, puis « Couper ».');
    },
    coef: (args = {}, ctx = {}) =>
      new Promise((resolve) => {
        const step = ['first', 'second', 'total'].includes(args.step) ? args.step : 'first';
        const answer = k.coef[step];
        const rate = 1 - answer;
        s.mode = 'coef';
        s.step = step;
        s.typed = '';
        s.tag = null;
        ctx.zone?.({ kind: 'label', text: 'Tape le coefficient sous la barre, puis « Poser ».' });
        emit();
        onPose = async (v) => {
          ctx.hush?.();
          s.tag = { base: BASE[step](), k: v };
          s.hop += 1;
          emit();
          fx('up');
          if (same(v, answer)) {
            s.mode = null;
            onPose = null;
            emit();
            await ctx.say?.(args.right, 'good');
            resolve();
            return;
          }
          const say = args.say ?? {};
          let line = args.wrong;
          if (say.sum && step === 'total' && same(v, k.added)) line = say.sum;
          else if (say.cut && same(v, rate)) line = say.cut;
          else if (say.up && v > 1) line = say.up;
          if (line) ctx.say?.(line, 'bad');
        };
      }),
  };

  return {
    numbers: k,
    view,
    tap,
    cutNow,
    typing,
    pose,
    do: (name, args = {}) => (actions[name] ? Promise.resolve(actions[name](args ?? {})).then(() => undefined) : Promise.resolve()),
    act: (name, args, ctx) => (acts[name] ? acts[name](args ?? {}, ctx ?? {}) : Promise.resolve()),
    settle: (name, args = {}) => {
      s.anim = 0;
      s.mode = null;
      onCut = onPose = null;
      s.sel = [];
      s.verdict = null;
      if (name === 'first') cutFirst();
      if (name === 'second') cutSecond();
      if (name === 'added') {
        s.compare = true;
        if (!s.cmp.some((c) => c)) cutAdded(Array.from({ length: k.rowsAdd }, (_, r) => r));
      }
      if (name === 'coef') {
        const step = ['first', 'second', 'total'].includes(args.step) ? args.step : 'first';
        s.tag = { base: BASE[step](), k: k.coef[step] };
      }
      emit();
      return Promise.resolve();
    },
    stop: () => {
      s.mode = null;
      onCut = onPose = null;
      s.marks = {};
      reset({});
      emit();
      return Promise.resolve();
    },
    /** The sandbox: rows of the shop's bar fall one tap at a time, with its own callbacks ({ done, over }). */
    free: (on, cb = null) => {
      s.free = Boolean(on);
      freeCb = on ? cb : null;
      emit();
    },
    dispose: () => {
      onCut = onPose = null;
      freeCb = null;
    },
  };
}

const pct = (v, of) => `${(v / of) * 100}%`;

/** One bar of 100 squares. */
function Bar({ x, cells, at, tone, sel, mode, marked, band }) {
  const out = [];
  for (let i = 0; i < 100; i += 1) {
    const r = Math.floor(i / 10);
    const c = i % 10;
    const cx = x + c * PITCH;
    const cy = GY + r * PITCH;
    const st = cells[i];
    const picked = (mode === 'rows' && sel.includes(r)) || (mode === 'cols' && sel.includes(c) && st === 0);
    if (st === 0) {
      out.push(<rect key={i} className={`tlp-dc-sq ${tone}${picked ? ' picked' : ''}${marked ? ' is-marked' : ''}`} x={cx} y={cy} width={CELL} height={CELL} rx="2.5" />);
    } else {
      out.push(<rect key={`g${i}`} className={`tlp-dc-ghost t${st}${band && st === 2 ? ' is-marked' : ''}`} x={cx + 0.5} y={cy + 0.5} width={CELL - 1} height={CELL - 1} rx="2.5" />);
      if (at[i]) out.push(<rect key={`f${i}-${at[i]}`} className={`tlp-dc-sq fall t${st}`} style={{ animationDelay: `${(c + r) * 18}ms` }} x={cx} y={cy} width={CELL} height={CELL} rx="2.5" />);
    }
  }
  return <g>{out}</g>;
}

export const Scene = forwardRef(function TagsScene({ props, sandbox, say, hush, fx }, ref) {
  const fxRef = useRef(fx);
  fxRef.current = fx;
  const sayRef = useRef(say);
  sayRef.current = say;
  const [v, setV] = useState(null);
  const [engine] = useState(() => createTags({ props, onChange: (x) => setV(x), fx: (n) => fxRef.current?.(n) }));
  const [hint, setHint] = useState('');
  useEffect(() => () => engine.dispose(), [engine]);
  useImperativeHandle(ref, () => ({ do: engine.do, act: engine.act, settle: engine.settle, stop: engine.stop }), [engine]);

  const done = sandbox?.done ?? null;
  useEffect(() => {
    if (!sandbox) {
      engine.free(false);
      return undefined;
    }
    engine.free(true, {
      done: () => {
        setHint('done');
        if (done) sayRef.current?.(done);
      },
      over: () => setHint('over'),
    });
    return () => engine.free(false);
  }, [engine, sandbox, done]);

  const view = v ?? engine.view();
  const k = engine.numbers;
  const square = fr(k.price / 100);
  const rowsMode = view.mode === 'first' || view.mode === 'added' || (view.free && !view.mode);
  const onCmp = view.mode === 'added';
  const gx = onCmp ? GX.cmp : GX.main;
  const priceShown = view.now;
  const changed = !view.tag && view.left < 100;
  const cutting = ['first', 'added', 'second'].includes(view.mode);
  const unit = view.mode === 'second' ? 'colonne' : 'rangée';
  const sq = view.mode === 'second' ? view.sel.reduce((n, c) => n + view.main.filter((st, i) => i % 10 === c && st === 0).length, 0) : view.sel.length * 10;
  const tap = (i) => {
    hush?.();
    setHint('');
    engine.tap(i);
  };

  return (
    <>
      <div className="tlp-dc-sky" />
      <div
        className={`tlp-dc-board${rowsMode || view.mode === 'second' ? ' can-tap' : ''}`}
        data-tl-scene="tags"
        data-tl-first={k.first}
        data-tl-second={k.second}
        data-tl-mode={view.mode ?? (view.free ? 'free' : '')}
        data-tl-left={view.left}
        data-tl-left-idea={view.compare ? view.leftCmp : ''}
        data-tl-price={fr(priceShown)}
        data-tl-sel={view.sel.slice().sort((a, b) => a - b).join(',')}
        data-tl-stickers={view.stickers}
        data-tl-compare={view.compare ? '1' : '0'}
        data-tl-verdict={view.verdict ?? ''}
      >
        <svg viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
          {/* the sign */}
          <rect x="14" y="12" width="236" height="34" rx="12" fill="#fff" stroke="#16203d" strokeWidth="3" />
          <text x="132" y="35" textAnchor="middle" fontSize="15" fontWeight="700" fill="#16203d" letterSpacing="1.5">SKATE-SHOP · SOLDES</text>
          <rect x="258" y="12" width="124" height="34" rx="17" fill={changed || view.tag ? '#ffd25e' : '#fff'} stroke="#16203d" strokeWidth="3" />
          <text x="320" y="35" textAnchor="middle" fontSize="15" fontWeight="700" fill="#16203d" data-tl-price-chip>{`prix ${fr(priceShown)} €`}</text>

          {/* the window */}
          <rect x="14" y="58" width="368" height="184" rx="16" fill="#fff8ef" stroke="#3b6cf6" strokeWidth="3" />
          {Array.from({ length: 9 }, (_, i) => (
            <path key={i} d={`M${16 + i * 40.6} 60h40.6v14a20.3 12 0 0 1-40.6 0z`} fill={i % 2 ? '#fff' : '#d8e3ff'} stroke="#3b6cf6" strokeWidth="1.5" />
          ))}
          {/* the stickers */}
          {[1, 2].map((n) =>
            view.stickers >= n ? (
              <g key={n} className={`tlp-dc-stick tlp-dc-pop${view.marks[`sticker${n}`] ? ' is-marked' : ''}`} data-tl-sticker={n}>
                <circle cx={n === 1 ? 50 : 110} cy="114" r="25" fill={n === 1 ? '#e86fa3' : '#7a6ff0'} stroke="#16203d" strokeWidth="2.5" />
                <text x={n === 1 ? 50 : 110} y="120" textAnchor="middle" fontSize="15" fontWeight="700" fill="#fff">{`−${n === 1 ? k.first : k.second} %`}</text>
                <text x={n === 1 ? 50 : 110} y="156" textAnchor="middle" fontSize="11" fontWeight="700" fill="#5c6689">{n === 1 ? 'lundi' : '+ 1 semaine'}</text>
              </g>
            ) : null,
          )}
          {/* the skateboard */}
          <g className="tlp-dc-item">
            <path d="M118 196q-14 0-14-10h16q6 6 14 6h104q8 0 14-6h16q0 10-14 10z" fill="#3b6cf6" stroke="#16203d" strokeWidth="2.5" />
            <rect x="140" y="200" width="16" height="5" rx="2" fill="#5c6689" />
            <rect x="214" y="200" width="16" height="5" rx="2" fill="#5c6689" />
            <circle cx="148" cy="212" r="8" fill="#ffd25e" stroke="#16203d" strokeWidth="2.5" />
            <circle cx="222" cy="212" r="8" fill="#ffd25e" stroke="#16203d" strokeWidth="2.5" />
          </g>
          {/* the price tag */}
          <g className={`tlp-dc-tag${view.marks.tag ? ' is-marked' : ''}`} key={`tag${view.hop}`} data-tl-tag>
            <path d="M262 190q8-22 18-38" fill="none" stroke="#5c6689" strokeWidth="1.5" />
            <path d="M282 92h90v116h-90l-14-58z" fill="#fff" stroke="#16203d" strokeWidth="2.5" />
            <circle cx="282" cy="150" r="4" fill="#fff8ef" stroke="#16203d" strokeWidth="2" />
            {view.tag ? (
              <>
                <text x="327" y="124" textAnchor="middle" fontSize="15" fontWeight="700" fill="#5c6689">{`${fr(view.tag.base)} €`}</text>
                <text x="327" y="148" textAnchor="middle" fontSize="16" fontWeight="700" fill="#7a6ff0">{`× ${fr(view.tag.k)}`}</text>
                <text x="327" y="188" textAnchor="middle" fontSize="24" fontWeight="700" fill="#16203d">{`${fr(view.tag.base * view.tag.k)} €`}</text>
              </>
            ) : (
              <>
                <text x="327" y="116" textAnchor="middle" fontSize="12" fontWeight="700" fill="#5c6689">PRIX</text>
                {changed && (
                  <g>
                    <text x="327" y="146" textAnchor="middle" fontSize="17" fontWeight="700" fill="#9aa2c0">{`${fr(k.price)} €`}</text>
                    <line x1="300" y1="141" x2="354" y2="141" stroke="#e86fa3" strokeWidth="3" />
                  </g>
                )}
                <text x="327" y={changed ? 186 : 166} textAnchor="middle" fontSize="27" fontWeight="700" fill="#16203d">{`${fr(priceShown)} €`}</text>
              </>
            )}
          </g>
          {/* the pupil who adds */}
          {view.leo && (
            <g className={`tlp-dc-leo hop${view.marks.leo ? ' is-marked' : ''}`} data-tl-leo>
              <rect x="166" y="92" width="96" height="30" rx="12" fill="#fff" stroke="#e86fa3" strokeWidth="2.5" />
              <text x="214" y="112" textAnchor="middle" fontSize="14" fontWeight="700" fill="#b8386f">{`−${k.first + k.second} % !`}</text>
              <circle cx="214" cy="146" r="12" fill="#ffdcc6" stroke="#16203d" strokeWidth="2.5" />
              <path d="M202 143q2-12 12-12t12 11q-6-5-12-5t-12 6z" fill="#16203d" />
              <circle cx="210" cy="147" r="1.5" fill="#16203d" />
              <circle cx="218" cy="147" r="1.5" fill="#16203d" />
              <text x="214" y="176" textAnchor="middle" fontSize="12" fontWeight="700" fill="#5c6689">{k.who}</text>
            </g>
          )}

          {/* the bars */}
          {view.grid && (
            <g className={view.marks.grid ? 'is-marked' : ''} data-tl-bar="main">
              <text x={GX.main} y={GY - 12} fontSize="13" fontWeight="700" fill="#16203d">Le magasin</text>
              <Bar x={GX.main} cells={view.main} at={view.mainAt} tone="shop" sel={view.mode === 'first' ? view.sel : view.mode === 'second' ? view.sel : []} mode={view.mode === 'second' ? 'cols' : view.mode === 'first' ? 'rows' : ''} marked={view.marks.grid} band={view.marks.band} />
              <text className="tlp-dc-left" x={GX.main} y={GY + 10 * PITCH + 18} data-tl-left-label>{`reste ${view.left} carreaux`}</text>
            </g>
          )}
          {view.compare && (
            <g className={`tlp-dc-idea${view.marks.compare ? ' is-marked' : ''}`} data-tl-bar="idea">
              <text x={GX.cmp} y={GY - 12} fontSize="13" fontWeight="700" fill="#b8386f">{`L’idée : −${k.first + k.second} %`}</text>
              <Bar x={GX.cmp} cells={view.cmp} at={view.cmpAt} tone="idea" sel={onCmp ? view.sel : []} mode={onCmp ? 'rows' : ''} marked={view.marks.compare} band={false} />
              <text className="tlp-dc-left" x={GX.cmp} y={GY + 10 * PITCH + 18}>{`reste ${view.leftCmp} carreaux`}</text>
            </g>
          )}
          {view.grid && (
            <g>
              <rect x="22" y="490" width="13" height="13" rx="2.5" className="tlp-dc-sq shop" />
              <text x="42" y="501" fontSize="12.5" fontWeight="600" fill="#5c6689">{`1 carreau = 1 % du prix de départ = ${square} €`}</text>
            </g>
          )}
        </svg>

        {/* his taps: rows (first, added, the sandbox) or columns (second) */}
        <div className="tlp-dc-over">
          {view.grid &&
            rowsMode &&
            Array.from({ length: 10 }, (_, r) => (
              <button
                key={`r${r}`}
                type="button"
                className={`tlp-dc-hit row${view.sel.includes(r) ? ' on' : ''}`}
                style={{ left: pct(gx - 3, W), top: pct(GY + r * PITCH - 1, H), width: pct(10 * PITCH + 4, W), height: pct(PITCH, H) }}
                data-tl-row={r}
                aria-label={`Rangée ${r + 1}`}
                onClick={() => tap(r)}
              />
            ))}
          {view.mode === 'second' &&
            Array.from({ length: 10 }, (_, c) => (
              <button
                key={`c${c}`}
                type="button"
                className={`tlp-dc-hit col${view.sel.includes(c) ? ' on' : ''}`}
                style={{ left: pct(GX.main + c * PITCH - 1, W), top: pct(GY - 3, H), width: pct(PITCH, W), height: pct(10 * PITCH + 4, H) }}
                data-tl-colcut={c}
                aria-label={`Colonne ${c + 1}`}
                onClick={() => tap(c)}
              />
            ))}
        </div>

        {cutting && (
          <div className="tlp-dc-ctl" data-tl-cut-panel>
            <p className="sel" data-tl-cut-count={sq}>
              {view.sel.length ? `${view.sel.length} ${unit}${view.sel.length > 1 ? 's' : ''} : ${sq} carreaux` : `Touche une ${unit} pour la choisir.`}
            </p>
            <button type="button" className="tlp-btn y" data-tl-cut-go disabled={!view.sel.length} onClick={() => engine.cutNow()}>
              Couper
            </button>
            <p className="hint">Une seconde touche relâche une {unit}.</p>
          </div>
        )}

        {view.mode === 'coef' && (
          <form
            className="tlp-dc-ctl"
            onSubmit={(e) => {
              e.preventDefault();
              engine.pose();
            }}
          >
            <label htmlFor="tlp-dc-in">{`${fr(view.step === 'second' ? (k.price * (100 - k.first)) / 100 : k.price)} € ×`}</label>
            <input
              id="tlp-dc-in"
              className="tlp-dc-in"
              inputMode="decimal"
              autoComplete="off"
              placeholder="?"
              data-tl-coef-in
              value={view.typed}
              onChange={(e) => engine.typing(e.target.value)}
            />
            <button type="submit" className="tlp-btn y" data-tl-coef-go disabled={readCoef(view.typed) === null}>
              Poser
            </button>
            <p className="hint">⌨ tape le coefficient, par exemple 0,5</p>
          </form>
        )}
      </div>
      {sandbox && (
        <div className="tlp-card tlp-play tlp-pop" style={{ left: 430, top: 566, zIndex: 3 }} data-tl-sandbox>
          <h3>{sandbox.title}</h3>
          <div className="row">
            <button
              type="button"
              className="tlp-btn"
              title="Recommencer"
              aria-label="Recommencer"
              data-tl-sandbox-reset
              onClick={() => {
                hush?.();
                fx?.('tap');
                setHint('');
                engine.do('restore');
              }}
            >
              ↺
            </button>
            <p className="tlp-dc-say">
              {hint === 'done'
                ? `Il reste ${view.left} carreaux sur 100 : la planche a perdu ${k.first} % de son prix.`
                : hint === 'over'
                  ? `Trop de carreaux sont tombés : ${k.first} %, c’est ${k.first} carreaux sur 100. Recommence.`
                  : 'Touche une rangée de la barre du magasin : ses 10 carreaux tombent.'}
            </p>
          </div>
        </div>
      )}
    </>
  );
});
