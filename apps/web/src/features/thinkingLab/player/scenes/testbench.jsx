/**
 * THE SCENE FAMILY « testbench » (THINKING_LAB.md « Lessons of method », lesson « T · Test ») — a test bench. Zéro's
 * result arrives on a conveyor as a CARD; the student passes it through three TEST MACHINES by his own hand, then
 * stamps it « tient » or « ne tient pas ». The owner's idea « Zéro se trompe »: a result is never believed, it is
 * tested — even a machine's. The scene draws ONLY in the box x 24–688, y 122–716 of the 1366 × 732 stage; Zéro, his
 * bubble, the choices, the typed number of the shell, the rule window and the notebook belong to the shell.
 *
 * Settings (`scene.props`): `cards: { <key>: card }`, a card being
 *   { title, text, test?, scale?, statement? }      title: the context (small), text: Zéro's result (big); `$…$` is maths
 *   test:  { var: 'x', range: [lo, hi], unit?, left: side, right: side }      for the machine « Remplace »
 *          side: { tex, sub, of }  tex: the side as written · sub: a TeX template where `{x}` is replaced by the value ·
 *          of: the side AS DATA (never a string to eval): a node = number | 'x' | { poly: [c0, c1, c2…] } |
 *          { add: [nodes] } | { mul: [nodes] } | { pow: [node, k] }
 *   scale: { label, min, max, step, value, chip, tol, band: [lo, hi], bandLabel, dots?: [v] }   for « Bon sens »:
 *          a ruler from min to max (a labelled tick every `step`), the card's value `value` shown on a chip `chip`,
 *          `tol` the distance his mark may be from it, `band` the possible values, `dots` other values drawn on it
 *   statement: text with `[[key|words]]` — the conditions he may touch, for « Relis l’énoncé »
 *
 * Machines: `swap` « Remplace » · `sense` « Bon sens » · `read` « Relis l’énoncé ».
 *
 * Actions — `do(name, args)` → a promise; every one accepts `instant: true` (no animation, resolves at once):
 *   show  { card, machine?, docks?: bool (default true), tests?: [x], placed?: bool, hit?: key, stamp?: 'holds' |
 *           'breaks', fix? }                 a card on the bench in a given state; resets the rest
 *   machine { kind }                         a machine is mounted on the bench
 *   swap  { x }                              Zéro runs the machine « Remplace » with the value x
 *   place { }                                the card's value lands at its place on the ruler of « Bon sens »
 *   stamp { as: 'holds' | 'breaks' }         a stamp on the card
 *   fix   { text }                           a green correction written on the card
 *   clear                                    an empty bench (as `stop()`)
 * The card CRACKS by itself when a test fails: a test whose sides differ, a value placed outside the band, a condition
 * of the statement found broken.
 *
 * Acts — `act(name, args, ctx)` → resolves when HE has done the gesture; `args.hint` is shown in the zone meanwhile:
 *   feed  { good: [kind], say: { kind: lineId } }   he drags the card onto a machine's dock (or taps the dock);
 *                                           a good one is mounted (its line heard to the end, if any), another says
 *                                           its line
 *   swap  { until: 'differ' | 'tests', n?, at?, say: { agree?, differ?, range?, other?, same?, done? } }
 *                                           he TYPES a value in the machine, then « Tester »: both sides computed on
 *                                           two dials. `range`: not an integer of the card's range; `other`: not the
 *                                           value `at` the card claims; `same`: already tested. `until: 'differ'`
 *                                           resolves after the first failing test (`differ`; a passing one says
 *                                           `agree`); `until: 'tests'` after n passing tests of distinct values (`done`)
 *   place { say: { below, above } }         he drags the value's chip onto the ruler (or taps the ruler): within
 *                                           `tol` it lands, the band of possible values appears; else his mark STAYS
 *                                           where he put it and `below` / `above` is said
 *   read  { good: key, say: { key: lineId } }   he drags the card onto a condition of the statement (or taps it)
 *   stamp { answer: 'holds' | 'breaks', say: { holds?, breaks? } }   he drags a stamp onto the card (or taps it);
 *                                           the wrong one says its line and goes back
 * `settle(act, args)` leaves at once what his finished gesture leaves (for `swap`: the first values of 1, 2, 3, …,
 * −1, −2, … that end the act). `stop()` → an empty bench.
 *
 * Handles for a walk: root `[data-tl-scene="testbench"]` (`data-tl-showing` = the card's key, `data-tl-machine`, `data-tl-mode`,
 * `data-tl-crack`, `data-tl-stamped`), the card `[data-tl-card]`, the docks `[data-tl-dock="swap|sense|read"]`, the
 * value field `[data-tl-x]` and its button `[data-tl-test]`, the tests `[data-tl-test-row]`, the lamp
 * `[data-tl-lamp]`, the ruler `[data-tl-ruler]` (with `data-min`, `data-max`), the chip `[data-tl-token]`, the
 * conditions `[data-tl-chip="key"]`, the stamps `[data-tl-stamp="holds|breaks"]`.
 *
 * The logic is `createBench` (pure, no DOM) and the drawing `BenchView` (pure render): both are tested without a DOM.
 */
import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react';
import MathText from '../../../../lessons/common/components/MathText';
import './testbench.css';

export const MACHINES = [
  { kind: 'swap', name: 'Remplace', sub: 'une valeur simple' },
  { kind: 'sense', name: 'Bon sens', sub: 'les valeurs possibles' },
  { kind: 'read', name: 'Relis l’énoncé', sub: 'ses conditions' },
];
const EMPTY = { card: null, arrive: 0, machine: null, docks: true, tests: [], typed: '', placed: false, mark: null, hit: null, miss: null, missDock: null, missStamp: null, stamp: null, fix: null, mode: null, still: true };
const NO_CARDS = {};
const defaultSleep = (ms) => new Promise((r) => setTimeout(r, ms));
const ORDER = [1, 2, 3, 4, 5, 6, 7, 8, 9, -1, -2, -3, -4, -5, -6, -7, -8, -9, 10, 20, 50, 100];

// ── the maths: small evaluators of the sides declared as data ──

/** The value of a side at x. A node is a number, 'x', or { poly | add | mul | pow }. */
export function evalNode(node, x) {
  if (typeof node === 'number') return node;
  if (node === 'x') return x;
  if (Array.isArray(node?.poly)) return node.poly.reduce((acc, c, i) => acc + c * x ** i, 0);
  if (Array.isArray(node?.add)) return node.add.reduce((acc, n) => acc + evalNode(n, x), 0);
  if (Array.isArray(node?.mul)) return node.mul.reduce((acc, n) => acc * evalNode(n, x), 1);
  if (Array.isArray(node?.pow)) return evalNode(node.pow[0], x) ** node.pow[1];
  return NaN;
}

/** Two computed values agree (the sides may hold decimals: 0,96 × p). */
export const same = (a, b) => Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(a), Math.abs(b));

const round2 = (v) => Math.round(v * 100) / 100;
/** A number as French text: « −2 », « 6,72 ». */
export const frNumber = (v) => String(round2(v)).replace('.', ',').replace('-', '−');
/** A number inside TeX: « -2 », « 6{,}72 ». */
const texNumber = (v) => String(round2(v)).replace('.', '{,}');
/** A side's template with the value put in: a negative value between brackets. */
export const substitute = (sub, x) => String(sub ?? '').replaceAll('{x}', x < 0 ? `(${texNumber(x)})` : texNumber(x));

/** The machine « Remplace » run with x on a card → { x, l, r, ok }, or null. */
export function runTest(card, x) {
  const t = card?.test;
  if (!t) return null;
  const l = evalNode(t.left.of, x);
  const r = evalNode(t.right.of, x);
  return { x, l, r, ok: same(l, r) };
}

/** The values a settled `swap` act leaves: the first of 1, 2, 3, …, −1, … that end it. */
export function settledValues(card, args = {}) {
  const t = card?.test;
  if (!t) return [];
  if (args.at !== undefined && args.at !== null) return [Number(args.at)];
  const [lo, hi] = t.range ?? [-9, 9];
  const fits = ORDER.filter((x) => x >= lo && x <= hi);
  if (args.until === 'tests') return fits.filter((x) => runTest(card, x).ok).slice(0, Number(args.n ?? 1));
  const first = fits.find((x) => !runTest(card, x).ok);
  return first === undefined ? [] : [first];
}

/** Is the card's value outside its band of possible values? */
const outside = (sc) => sc.value < sc.band[0] || sc.value > sc.band[1];
/** The card cracks when one test failed. */
export function cracked(state, card) {
  if (!card) return false;
  if (state.tests.some((t) => !t.ok)) return true;
  if (state.placed && card.scale && outside(card.scale)) return true;
  return Boolean(state.hit);
}

// ── the logic ──

/** The scene's logic: a state, the actions, the acts and his gestures. `onChange(state)` after every change. */
export function createBench({ cards = {}, fx = () => {}, sleep = defaultSleep, onChange = () => {} } = {}) {
  let s = EMPTY;
  let pending = null;
  let gen = 0;
  const set = (p) => {
    s = { ...s, ...p };
    onChange(s);
  };
  const card = () => cards[s.card] ?? null;
  const pause = (ms, args) => {
    set({ still: Boolean(args?.instant) });
    return args?.instant || !ms ? Promise.resolve() : sleep(ms);
  };
  const done = (p) => {
    pending = null;
    p.ctx?.zone?.(null);
    set({ mode: null, typed: '', missDock: null, missStamp: null, miss: null });
  };
  /** A line said after a wrong gesture; the mark it leaves is cleared when it ends (if nothing else happened). */
  const wrong = async (p, line, mark) => {
    if (mark) set({ ...mark, still: false });
    if (line) await p.ctx.say?.(line, 'bad');
    if (mark && p.gen === gen && pending === p) set(Object.fromEntries(Object.keys(mark).map((k) => [k, null])));
  };

  const actions = {
    show: (a) => {
      gen += 1;
      pending = null;
      const c = cards[a.card] ?? null;
      s = {
        ...EMPTY,
        arrive: s.arrive + 1,
        card: a.card ?? null,
        machine: a.machine ?? null,
        docks: a.docks ?? true,
        tests: (a.tests ?? []).map((x) => runTest(c, Number(x))).filter(Boolean),
        placed: Boolean(a.placed && c?.scale),
        hit: a.hit ?? null,
        stamp: a.stamp ?? null,
        fix: a.fix ?? null,
      };
      if (!a.instant && c) fx('up');
      return pause(c ? 800 : 0, a);
    },
    machine: (a) => {
      set({ machine: a.kind ?? null });
      if (!a.instant) fx('tap');
      return pause(400, a);
    },
    swap: (a) => {
      const t = runTest(card(), Number(a.x));
      if (!t) return Promise.resolve();
      set({ machine: 'swap', tests: [...s.tests, t] });
      if (!a.instant) fx(t.ok ? 'up' : 'down');
      return pause(1000, a);
    },
    place: (a) => {
      if (!card()?.scale) return Promise.resolve();
      set({ machine: 'sense', placed: true, mark: null });
      if (!a.instant) fx(outside(card().scale) ? 'down' : 'up');
      return pause(900, a);
    },
    stamp: (a) => {
      set({ stamp: a.as === 'holds' ? 'holds' : 'breaks' });
      if (!a.instant) fx('tap');
      return pause(500, a);
    },
    fix: (a) => {
      set({ fix: a.text ?? null });
      if (!a.instant) fx('jot');
      return pause(400, a);
    },
    clear: () => stop(),
  };

  const acts = {
    feed: () => ({ kind: 'feed' }),
    swap: () => ({ kind: 'swap', passed: new Set(), tried: new Set() }),
    place: () => ({ kind: 'place' }),
    read: () => ({ kind: 'read' }),
    stamp: () => ({ kind: 'stamp' }),
  };

  function act(name, args = {}, ctx = {}) {
    if (!acts[name]) return Promise.resolve();
    return new Promise((resolve) => {
      const mode = acts[name](args);
      pending = { name, args, ctx, resolve, mode, gen };
      if (args.hint) ctx.zone?.({ kind: 'label', text: args.hint });
      const p = { mode: { kind: mode.kind }, typed: '', mark: null, still: false };
      if (name === 'swap') p.machine = 'swap';
      if (name === 'place') p.machine = 'sense';
      if (name === 'read') p.machine = 'read';
      set(p);
    });
  }

  function settle(name, args = {}) {
    pending = null;
    let next = { ...s, mode: null, typed: '', mark: null, miss: null, missDock: null, missStamp: null, still: true };
    if (name === 'feed') next.machine = (args.good ?? [])[0] ?? null;
    if (name === 'swap') next = { ...next, machine: 'swap', tests: [...s.tests, ...settledValues(card(), args).map((x) => runTest(card(), x))] };
    if (name === 'place') next = { ...next, machine: 'sense', placed: Boolean(card()?.scale) };
    if (name === 'read') next = { ...next, machine: 'read', hit: args.good ?? null };
    if (name === 'stamp') next.stamp = args.answer === 'holds' ? 'holds' : 'breaks';
    s = next;
    onChange(s);
    return Promise.resolve();
  }

  function stop() {
    gen += 1;
    pending = null;
    s = { ...EMPTY, arrive: s.arrive };
    onChange(s);
    return Promise.resolve();
  }

  const gesture = {
    /** He takes something: his gesture cuts what Zéro was saying. */
    grab: () => pending?.ctx.hush?.(),
    /** The card dropped on a machine's dock (or the dock tapped). */
    feed: async (kind) => {
      const p = pending;
      if (p?.mode.kind !== 'feed') return;
      p.ctx.hush?.();
      const line = p.args.say?.[kind];
      if ((p.args.good ?? []).includes(kind)) {
        done(p);
        set({ machine: kind, still: false });
        fx('tap');
        if (line) await p.ctx.say?.(line, 'good');
        if (p.gen === gen) p.resolve();
        return;
      }
      await wrong(p, line, { missDock: kind });
    },
    /** What he types in the machine's field: a sign and digits, four characters at most. */
    typing: (raw) => {
      if (pending?.mode.kind !== 'swap') return;
      set({ typed: String(raw ?? '').replace(/[^0-9−-]/g, '').replace('−', '-').slice(0, 4) });
    },
    /** « Tester »: the machine computes both sides with his value. */
    test: async () => {
      const p = pending;
      if (p?.mode.kind !== 'swap') return;
      const c = card();
      const [lo, hi] = c?.test?.range ?? [-9, 9];
      const raw = s.typed.trim();
      const x = /^-?\d+$/.test(raw) ? Number(raw) : null;
      p.ctx.hush?.();
      const say = p.args.say ?? {};
      if (x === null || x < lo || x > hi) return wrong(p, say.range);
      if (p.args.at !== undefined && p.args.at !== null && x !== Number(p.args.at)) return wrong(p, say.other);
      if (p.args.until === 'tests' && p.mode.tried.has(x)) return wrong(p, say.same);
      const t = runTest(c, x);
      p.mode.tried.add(x);
      set({ tests: [...s.tests, t], typed: '', still: false });
      fx(t.ok ? 'up' : 'down');
      if (!t.ok) {
        if (p.args.until !== 'tests') {
          done(p);
          await sleep(700);
          if (say.differ) await p.ctx.say?.(say.differ, 'good');
          if (p.gen === gen) p.resolve();
          return;
        }
        if (say.differ) p.ctx.say?.(say.differ, 'bad');
        return;
      }
      if (p.args.until === 'tests') {
        p.mode.passed.add(x);
        if (p.mode.passed.size < Number(p.args.n ?? 1)) return;
        done(p);
        await sleep(700);
        if (say.done) await p.ctx.say?.(say.done, 'good');
        if (p.gen === gen) p.resolve();
        return;
      }
      if (say.agree) p.ctx.say?.(say.agree);
    },
    /** The value's chip let go on the ruler at value v (or the ruler tapped there). */
    drop: async (v) => {
      const p = pending;
      const sc = card()?.scale;
      if (p?.mode.kind !== 'place' || !sc || !Number.isFinite(v)) return;
      p.ctx.hush?.();
      if (Math.abs(v - sc.value) <= sc.tol) {
        done(p);
        set({ placed: true, mark: null, still: false });
        fx(outside(sc) ? 'down' : 'up');
        await sleep(900);
        if (p.gen === gen) p.resolve();
        return;
      }
      set({ mark: Math.max(sc.min, Math.min(sc.max, v)), still: false });
      fx('tap');
      p.ctx.say?.(v < sc.value ? p.args.say?.below : p.args.say?.above, 'bad');
    },
    /** The card dropped on a condition of the statement (or the condition tapped). */
    chip: async (k) => {
      const p = pending;
      if (p?.mode.kind !== 'read' || s.hit) return;
      p.ctx.hush?.();
      const line = p.args.say?.[k];
      if (k === p.args.good) {
        done(p);
        set({ hit: k, still: false });
        fx('down');
        if (line) await p.ctx.say?.(line, 'good');
        if (p.gen === gen) p.resolve();
        return;
      }
      await wrong(p, line, { miss: k });
    },
    /** A stamp dropped on the card (or tapped). */
    stamp: async (as) => {
      const p = pending;
      if (p?.mode.kind !== 'stamp') return;
      p.ctx.hush?.();
      const line = p.args.say?.[as];
      if (as === p.args.answer) {
        done(p);
        set({ stamp: as, still: false });
        fx('tap');
        if (line) await p.ctx.say?.(line, 'good');
        if (p.gen === gen) p.resolve();
        return;
      }
      await wrong(p, line, { missStamp: as });
    },
  };

  return {
    get state() {
      return s;
    },
    do: (name, args = {}) => (actions[name] ? actions[name](args) : Promise.resolve()),
    act,
    settle,
    stop,
    gesture,
  };
}

// ── the drawing ──

/** A text with conditions to touch: `[[key|words]]`. */
function Statement({ text, state, on }) {
  const out = [];
  const re = /\[\[([a-z0-9]+)\|([^\]]+)\]\]/g;
  const src = String(text ?? '');
  let last = 0;
  let m;
  let i = 0;
  const can = state.mode?.kind === 'read' && !state.hit;
  while ((m = re.exec(src))) {
    if (m.index > last) out.push(<MathText key={i++}>{src.slice(last, m.index)}</MathText>);
    const k = m[1];
    const cls = ['tlp-tb-chip', can && 'can', state.hit === k && 'hit', state.miss === k && 'miss'].filter(Boolean).join(' ');
    out.push(
      <span key={i++} className={cls} data-tl-chip={k} onClick={can ? () => on.chip?.(k) : undefined}>
        <MathText>{m[2]}</MathText>
        {state.hit === k && <em>ne respecte pas</em>}
      </span>,
    );
    last = re.lastIndex;
  }
  if (last < src.length) out.push(<MathText key={i++}>{src.slice(last)}</MathText>);
  return <>{out}</>;
}

/** A dial of the machine « Remplace »: a needle on a half circle. */
function Dial({ side, value, lo, hi, tone }) {
  const f = value === null ? 0.5 : Math.max(0, Math.min(1, (value - lo) / (hi - lo || 1)));
  const a = -80 + 160 * f;
  return (
    <div className={`tlp-tb-dial${tone ? ` ${tone}` : ''}`}>
      <div className="lab"><MathText>{`$${side.tex}$`}</MathText></div>
      <svg viewBox="0 0 160 88" width="150" height="82" aria-hidden="true">
        <path d="M14 80A66 66 0 0 1 146 80" fill="none" stroke="#cfd9ff" strokeWidth="12" strokeLinecap="round" />
        <path d="M14 80A66 66 0 0 1 146 80" fill="none" stroke="#3b6cf6" strokeWidth="3" strokeDasharray="2 12" />
        <g className="needle" style={{ transform: `rotate(${a}deg)` }}>
          <path d="M80 80L77 26L80 18L83 26Z" fill="#16203d" />
        </g>
        <circle cx="80" cy="80" r="7" fill="#3b6cf6" stroke="#16203d" strokeWidth="2.5" />
      </svg>
      <div className="val" data-tl-dial-value>{value === null ? '?' : frNumber(value)}</div>
    </div>
  );
}

function SwapPanel({ c, state, on, inputRef }) {
  const t = c.test;
  const last = state.tests.at(-1) ?? null;
  const can = state.mode?.kind === 'swap';
  const vals = last ? [last.l, last.r] : [0, 1];
  const lo = Math.min(0, ...vals) * 1.15;
  const hi = Math.max(1, ...vals) * 1.15;
  const [rlo, rhi] = t.range ?? [-9, 9];
  return (
    <div className="tlp-tb-swap">
      <div className="in">
        <label>
          <span className="v"><MathText>{`$${t.var ?? 'x'} =$`}</MathText></span>
          <input
            ref={inputRef}
            className={can ? 'can' : undefined}
            inputMode="numeric"
            autoComplete="off"
            placeholder="?"
            aria-label={`${t.var ?? 'x'} =`}
            data-tl-x
            disabled={!can}
            value={can ? state.typed : ''}
            onChange={(e) => on.typing?.(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') on.test?.();
            }}
          />
          {t.unit && <span className="u">{t.unit}</span>}
        </label>
        <button type="button" className="go" data-tl-test disabled={!can || !/^-?\d+$/.test(state.typed)} onClick={() => on.test?.()}>Tester</button>
        <p className="hint">⌨ tape un entier de {frNumber(rlo)} à {frNumber(rhi)}</p>
      </div>
      <div className="dials">
        <Dial side={t.left} value={last ? last.l : null} lo={lo} hi={hi} tone={last ? (last.ok ? 'ok' : 'no') : null} />
        <div className={`tlp-tb-lamp${last ? (last.ok ? ' ok' : ' no') : ''}`} data-tl-lamp={last ? (last.ok ? 'ok' : 'no') : ''}>{last ? (last.ok ? '=' : '≠') : ''}</div>
        <Dial side={t.right} value={last ? last.r : null} lo={lo} hi={hi} tone={last ? (last.ok ? 'ok' : 'no') : null} />
        {last && (
          <div className="subs" key={state.tests.length}>
            <MathText>{`$${substitute(t.left.sub, last.x)}$`}</MathText>
            <MathText>{`$${substitute(t.right.sub, last.x)}$`}</MathText>
          </div>
        )}
      </div>
      <div className="log">
        {state.tests.slice(-4).map((x, i) => (
          <span key={`${i}-${x.x}`} className={x.ok ? 'ok' : 'no'} data-tl-test-row={x.ok ? 'ok' : 'no'}>
            {t.var ?? 'x'} = {frNumber(x.x)} : {frNumber(x.l)} {x.ok ? '=' : '≠'} {frNumber(x.r)}
          </span>
        ))}
      </div>
    </div>
  );
}

const W = 560; // the ruler's length, in pixels
const X0 = 34; // where it starts in the panel
const PANEL_X = 17; // where the panel's inside starts in the bench (its left + its border)
function SensePanel({ c, state, on, ghost, rulerRef }) {
  const sc = c.scale;
  const at = (v) => X0 + (W * (v - sc.min)) / (sc.max - sc.min);
  const ticks = [];
  for (let v = sc.min; v <= sc.max + 1e-9; v += sc.step) ticks.push(round2(v));
  const can = state.mode?.kind === 'place';
  const placed = state.placed;
  const out = outside(sc);
  let tx = 70;
  let tone = '';
  if (placed) {
    tx = at(sc.value);
    tone = out ? 'no' : 'ok';
  } else if (ghost?.kind === 'token') tx = Math.max(X0, Math.min(X0 + W, ghost.x - PANEL_X));
  else if (state.mark !== null) {
    tx = at(state.mark);
    tone = 'miss';
  }
  const parked = !placed && ghost?.kind !== 'token' && state.mark === null;
  const [b0, b1] = sc.band;
  return (
    <div className="tlp-tb-sense">
      <div className="lab"><MathText>{sc.label}</MathText></div>
      {placed && (
        <>
          <div className="band" style={{ left: at(b0), width: Math.max(6, at(b1) - at(b0)) }} data-tl-band />
          <p className="legend"><i /><MathText>{sc.bandLabel}</MathText></p>
        </>
      )}
      <div className={`ruler${can ? ' can' : ''}`} ref={rulerRef} style={{ left: X0, width: W }} data-tl-ruler data-min={sc.min} data-max={sc.max} onClick={can ? (e) => on.ruler?.(e) : undefined} />
      {ticks.map((v) => (
        <span key={v} className="tick" style={{ left: at(v) }}>{frNumber(v)}</span>
      ))}
      {(sc.dots ?? []).map((v, i) => (
        <span key={`d${i}`} className="dot" style={{ left: at(v) }}><b>{frNumber(v)}</b></span>
      ))}
      <div
        className={['tok', tone, parked && 'parked', can && 'can'].filter(Boolean).join(' ')}
        style={{ left: tx }}
        data-tl-token={tone || 'parked'}
        onPointerDown={can ? (e) => on.grabToken?.(e) : undefined}
      >
        <b><MathText>{sc.chip}</MathText></b>
      </div>
      {placed && <p className={`verdict ${out ? 'no' : 'ok'}`}>{out ? 'hors des valeurs possibles' : 'dans les valeurs possibles'}</p>}
    </div>
  );
}

function ReadPanel({ c, state, on }) {
  return (
    <div className="tlp-tb-read">
      <p className="lab">L’énoncé</p>
      <p className="st"><Statement text={c.statement} state={state} on={on} /></p>
    </div>
  );
}

function Icon({ kind }) {
  if (kind === 'swap')
    return (
      <svg viewBox="0 0 44 44" width="40" height="40" aria-hidden="true">
        <rect x="3" y="9" width="38" height="26" rx="7" fill="#e6edff" stroke="#3b6cf6" strokeWidth="3" />
        <text x="22" y="28" textAnchor="middle" fontSize="15" fontWeight="800" fill="#2a50c8">x→2</text>
      </svg>
    );
  if (kind === 'sense')
    return (
      <svg viewBox="0 0 44 44" width="40" height="40" aria-hidden="true">
        <path d="M4 30H40" stroke="#3b6cf6" strokeWidth="4" strokeLinecap="round" />
        <rect x="14" y="20" width="14" height="10" rx="3" fill="#c9f2da" stroke="#2fbf71" strokeWidth="2.5" />
        <path d="M34 12L34 26" stroke="#e86fa3" strokeWidth="4" strokeLinecap="round" />
      </svg>
    );
  return (
    <svg viewBox="0 0 44 44" width="40" height="40" aria-hidden="true">
      <rect x="7" y="4" width="24" height="32" rx="4" fill="#fff" stroke="#3b6cf6" strokeWidth="3" />
      <path d="M12 13H26M12 19H26M12 25H20" stroke="#3b6cf6" strokeWidth="2.5" />
      <circle cx="30" cy="28" r="7" fill="#fff3c4" stroke="#16203d" strokeWidth="3" />
      <path d="M35 33L40 39" stroke="#16203d" strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
}

/** The bench, drawn from a state. `on`: { feed, chip, stamp, typing, test, ruler, grabCard, grabStamp, grabToken }. */
export function BenchView({ cards = {}, state, on = {}, ghost = null, rootRef, rulerRef, inputRef }) {
  const c = state.card ? cards[state.card] : null;
  const mode = state.mode?.kind ?? '';
  const crack = cracked(state, c);
  const cls = ['tlp-tb', state.still && 'tlp-tb-still', mode && `is-${mode}`].filter(Boolean).join(' ');
  const cardCls = ['tlp-tb-card', crack && 'crack', state.stamp === 'holds' && 'holds', (mode === 'feed' || mode === 'read') && 'can', mode === 'stamp' && 'target'].filter(Boolean).join(' ');
  const m = MACHINES.find((x) => x.kind === state.machine);
  const ready = c && m && ((m.kind === 'swap' && c.test) || (m.kind === 'sense' && c.scale) || (m.kind === 'read' && c.statement));
  return (
    <div
      className={cls}
      ref={rootRef}
      data-tl-scene="testbench"
      data-tl-showing={state.card ?? ''}
      data-tl-machine={state.machine ?? ''}
      data-tl-mode={mode}
      data-tl-crack={crack ? '1' : '0'}
      data-tl-stamped={state.stamp ?? ''}
    >
      <h2>Banc de test</h2>
      <div className={`tlp-tb-belt${state.still ? '' : ' run'}`} key={`b${state.arrive}`} />
      {c && (
        <div className={cardCls} key={`c${state.arrive}`} data-tl-card={state.card} onPointerDown={mode === 'feed' || mode === 'read' ? (e) => on.grabCard?.(e) : undefined}>
          <span className="k"><MathText>{c.title}</MathText></span>
          <span className="t"><MathText>{c.text}</MathText></span>
          {state.fix && <span className="fix" data-tl-fix><MathText>{state.fix}</MathText></span>}
          {crack && (
            <svg className="cr" viewBox="0 0 440 112" preserveAspectRatio="none" aria-hidden="true">
              <path d="M228 0L214 24L236 40L208 62L230 80L216 112" />
              <path d="M236 40L262 48M208 62L188 70" />
            </svg>
          )}
          {state.stamp && <b className={`imp ${state.stamp}`} data-tl-imprint={state.stamp}>{state.stamp === 'holds' ? 'tient' : 'ne tient pas'}</b>}
        </div>
      )}
      {c && (
        <div className="tlp-tb-stamps">
          {['holds', 'breaks'].map((as) => (
            <button
              type="button"
              key={as}
              className={['tlp-tb-stamp', as, mode === 'stamp' && 'can', state.missStamp === as && 'miss', state.stamp === as && 'used'].filter(Boolean).join(' ')}
              data-tl-stamp={as}
              disabled={mode !== 'stamp'}
              onPointerDown={mode === 'stamp' ? (e) => on.grabStamp?.(e, as) : undefined}
              onClick={mode === 'stamp' ? () => on.stamp?.(as) : undefined}
            >
              <i />
              <span>{as === 'holds' ? 'tient' : 'ne tient pas'}</span>
            </button>
          ))}
        </div>
      )}
      {c && (
        <div className={`tlp-tb-panel${m ? ` m-${m.kind}` : ''}`} key={`p${state.arrive}-${state.machine}`} data-tl-panel={state.machine ?? ''}>
          <div className="ph">{m ? <><Icon kind={m.kind} /> {m.name}</> : 'Choisis une machine de test'}</div>
          {ready && m.kind === 'swap' && <SwapPanel c={c} state={state} on={on} inputRef={inputRef} />}
          {ready && m.kind === 'sense' && <SensePanel c={c} state={state} on={on} ghost={ghost} rulerRef={rulerRef} />}
          {ready && m.kind === 'read' && <ReadPanel c={c} state={state} on={on} />}
          {!m && <p className="idle">Glisse la carte sur une des trois machines.</p>}
        </div>
      )}
      {c && state.docks && (
        <div className="tlp-tb-docks">
          {MACHINES.map((x) => (
            <button
              type="button"
              key={x.kind}
              className={['tlp-tb-dock', state.machine === x.kind && 'on', mode === 'feed' && 'can', state.missDock === x.kind && 'miss'].filter(Boolean).join(' ')}
              data-tl-dock={x.kind}
              disabled={mode !== 'feed'}
              onClick={mode === 'feed' ? () => on.feed?.(x.kind) : undefined}
            >
              <Icon kind={x.kind} />
              <span><b>{x.name}</b><small>{x.sub}</small></span>
            </button>
          ))}
        </div>
      )}
      {ghost?.kind === 'card' && c && (
        <div className="tlp-tb-ghost card" style={{ left: ghost.x - 90, top: ghost.y - 26 }}><MathText>{c.text}</MathText></div>
      )}
      {ghost?.kind === 'stamp' && (
        <div className={`tlp-tb-ghost stamp ${ghost.as}`} style={{ left: ghost.x - 64, top: ghost.y - 22 }}>{ghost.as === 'holds' ? 'tient' : 'ne tient pas'}</div>
      )}
    </div>
  );
}

export const Scene = forwardRef(function TestbenchScene({ props, fx }, ref) {
  const cards = props?.cards ?? NO_CARDS;
  const [state, setState] = useState(EMPTY);
  const fxRef = useRef(fx);
  fxRef.current = fx;
  const engine = useMemo(() => createBench({ cards, fx: (n) => fxRef.current?.(n), onChange: setState }), [cards]);
  const rootRef = useRef(null);
  const rulerRef = useRef(null);
  const inputRef = useRef(null);
  const [ghost, setGhost] = useState(null);
  const drag = useRef(null);
  const justDragged = useRef(false);
  useEffect(() => () => drag.current?.end(), []);

  // the machine's field takes the keyboard as soon as he is asked to type
  const mode = state.mode?.kind;
  useEffect(() => {
    if (mode === 'swap') inputRef.current?.focus();
  }, [mode]);

  const valueAt = (clientX) => {
    const el = rulerRef.current;
    const sc = cards[engine.state.card]?.scale;
    if (!el || !sc) return NaN;
    const r = el.getBoundingClientRect();
    return sc.min + ((clientX - r.left) / (r.width || 1)) * (sc.max - sc.min);
  };

  /** A drag in the scene's own pixels; on release, what lies under the pointer receives it. */
  const startDrag = (e, what) => {
    e.preventDefault();
    engine.gesture.grab();
    const root = rootRef.current;
    if (!root) return;
    const box = root.getBoundingClientRect();
    const k = box.width / (root.offsetWidth || 1);
    const K = Number.isFinite(k) && k > 0 ? k : 1;
    const local = (ev) => ({ x: (ev.clientX - box.left) / K, y: (ev.clientY - box.top) / K });
    const p0 = local(e);
    let moved = false;
    const move = (ev) => {
      const p = local(ev);
      if (Math.hypot(p.x - p0.x, p.y - p0.y) > 6) moved = true;
      if (moved) setGhost({ ...what, ...p });
    };
    const end = (ev) => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', end);
      drag.current = null;
      setGhost(null);
      if (!moved || !ev) return;
      justDragged.current = true;
      setTimeout(() => (justDragged.current = false), 0);
      if (what.kind === 'token') return engine.gesture.drop(valueAt(ev.clientX));
      const el = typeof document !== 'undefined' ? document.elementFromPoint(ev.clientX, ev.clientY) : null;
      if (what.kind === 'card') {
        const dock = el?.closest?.('[data-tl-dock]');
        if (dock) return engine.gesture.feed(dock.getAttribute('data-tl-dock'));
        const chip = el?.closest?.('[data-tl-chip]');
        if (chip) return engine.gesture.chip(chip.getAttribute('data-tl-chip'));
      }
      if (what.kind === 'stamp' && el?.closest?.('[data-tl-card]')) return engine.gesture.stamp(what.as);
      return undefined;
    };
    drag.current?.end();
    drag.current = { end: () => end(null) };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', end);
  };
  const tapped = (f) => (...a) => {
    if (!justDragged.current) f(...a);
  };

  useImperativeHandle(ref, () => ({
    do: (name, args = {}) => engine.do(name, args),
    act: (name, args = {}, ctx = {}) => engine.act(name, args, ctx),
    settle: (name, args = {}) => engine.settle(name, args),
    stop: () => engine.stop(),
  }));

  return (
    <BenchView
      cards={cards}
      state={state}
      ghost={ghost}
      rootRef={rootRef}
      rulerRef={rulerRef}
      inputRef={inputRef}
      on={{
        feed: tapped(engine.gesture.feed),
        chip: tapped(engine.gesture.chip),
        stamp: tapped(engine.gesture.stamp),
        typing: engine.gesture.typing,
        test: engine.gesture.test,
        ruler: tapped((e) => engine.gesture.drop(valueAt(e.clientX))),
        grabCard: (e) => startDrag(e, { kind: 'card' }),
        grabStamp: (e, as) => startDrag(e, { kind: 'stamp', as }),
        grabToken: (e) => startDrag(e, { kind: 'token' }),
      }}
    />
  );
});
