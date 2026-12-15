/**
 * THE SCENE FAMILY « phrasebook » (THINKING_LAB.md « Voiced challenges », used by the lesson of method « M · Traduis »)
 * — a translation bench. On top, a sentence in words; he CUTS it into pieces (each piece then takes its colour); under
 * it, the book's two-column table « Ce que dit l’énoncé → En maths », one row per piece, whose empty slot he fills by
 * dragging (or tapping, then tapping) a maths tile from the tray; below, the brouillon line, assembled from the slots,
 * that locks and glows when it is whole. A second page, the DICTIONARY: phrases met in every exercise, linked by his
 * hand to their translation; it stays as the lesson's memory. The scene draws ONLY in the box x 24–688, y 122–716 of
 * the 1366 × 732 stage; Zéro, his bubble, the choices, the typed number, the buttons, the rule window and the notebook
 * belong to the shell.
 *
 * Settings (`scene.props`): `pages: { <key>: page }`, a page being either
 *   a bench { kind: 'bench', title, sentence, answers: { piece: tile }, tiles: { tile: tex }, line: [item], drawing? }
 *     sentence: plain text with `[[piece|words]]` pieces (`$…$` is maths). Between two pieces, a separator with no
 *               letter or digit (« , » « . ») can be cut; plain text with letters cannot.
 *     answers:  the tile that translates each piece (one table row per piece, in the sentence's order)
 *     tiles:    the tray, in its order (right tiles and wrong ones)
 *     line:     the brouillon line: `$…$` literal maths, `@piece` the slot of that piece
 *     drawing:  { kind: 'scale', label } — the kitchen scale beside the table (the opening situation)
 *   or a dictionary { kind: 'dict', title, rows: [{ key, words, math }], tiles: { tile: tex } }
 *     rows: a phrase (`words`) and the tile that translates it (`math`); tiles: the pool, in its order (with traps)
 *
 * Actions — `do(name, args)` → a promise; every one accepts `instant: true` (no animation, resolves at once):
 *   show  { page, cut?: bool (bench: default true), done?: bool (bench: every slot filled, line locked),
 *           rows?: [row] (dict: the rows shown, default all), linked?: [row] | 'all' (dict),
 *           pool?: [tile] (dict: the tiles offered while he links, default all), scale?: { grams, tone?, note? } }
 *                                           a page in a given state; resets the rest
 *   pour  { grams, tone?: 'bad' | 'ok', note? }   the scale's flour goes to `grams` (the display counts)
 *   fill  { piece }                         Zéro puts the right tile in that slot
 *   lock  { }                               the brouillon line locks and glows
 *   clear                                   back to an empty bench (as `stop()`)
 *
 * Acts — `act(name, args, ctx)` → resolves when HE has done the gesture; `args.hint` is shown in the zone meanwhile;
 * `args.say` maps what he touched to a line (the validator checks every one):
 *   cut   { say: { <piece>: line, '*': line, done?: line } }   he touches the gaps of the sentence: a gap between two
 *                                           pieces cuts (✂); a gap inside a piece hears say[piece] (else say['*']) and
 *                                           is refused. Resolves when every cut is made (after say.done, if given)
 *   build { say: { <tile>: line, misplaced: line, '*': line, done?: line } }   he drops tiles on the slots (drag, or tap
 *                                           a tile then a slot, or a slot then a tile). The right one stays (say[tile]
 *                                           as 'good', if given); a right tile under another piece hears `misplaced`;
 *                                           a wrong tile hears say[tile] and bounces back. When the line is whole it
 *                                           locks and glows; resolves after say.done
 *   link  { say: { <row>: line, <tile>: line, misplaced: line, '*': line } }   on the dictionary: he joins a phrase and
 *                                           a tile of the pool (same three ways). Right: the tile flies into the row
 *                                           and say[row] is heard; a tile of another row: `misplaced`; a trap: say[tile].
 *                                           Resolves when every shown row is linked, after the last row's line
 * `settle(act, args)` leaves at once what his finished gesture leaves. `stop()` → an empty bench.
 *
 * Handles for a walk: root `[data-tl-scene="phrasebook"]` (data-tl-page, data-tl-mode, data-tl-locked), gaps
 * `[data-tl-gap="<piece>.<i>"]` (`<piece>.end` = the cut after that piece), tiles `[data-tl-tile="<tile>"]` (data-tl-sel
 * when selected), slots `[data-tl-slot="<piece>"]` (data-tl-filled), rows `[data-tl-row="<row>"]` (data-tl-linked),
 * the scale `[data-tl-scale]` (data-tl-grams).
 *
 * The logic is `createPhrasebook` (pure, no DOM) and the drawing `PhrasebookView` (pure render): both tested without a DOM.
 */
import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react';
import MathText from '../../../../lessons/common/components/MathText';
import './phrasebook.css';

const EMPTY = {
  page: null, cut: true, cuts: {}, filled: {}, locked: false, rows: null, pool: null, linked: [], scale: null,
  mode: null, sel: null, bounce: null, miss: null, still: true,
};
const NO_PAGES = {};
const COLORS = ['#3b6cf6', '#e86fa3', '#19a3a8', '#7a6ff0', '#f2a33b', '#2fbf71'];
const RESERVED = new Set(['misplaced', '*', 'done']);
const defaultSleep = (ms) => new Promise((r) => setTimeout(r, ms));

// ── the sentence ──

/** `[[k|words]]` pieces and plain text → [{ key?, text }]. */
export function segmentsOf(sentence) {
  const out = [];
  const re = /\[\[([a-z0-9]+)\|([^\]]+)\]\]/g;
  const src = String(sentence ?? '');
  let last = 0;
  let m;
  while ((m = re.exec(src))) {
    if (m.index > last) out.push({ text: src.slice(last, m.index) });
    out.push({ key: m[1], text: m[2] });
    last = re.lastIndex;
  }
  if (last < src.length) out.push({ text: src.slice(last) });
  return out;
}

/** The words of a piece: a `$…$` formula stays one word. */
export const wordsOf = (text) => String(text).match(/\$[^$]*\$\S*|[^\s$]+/g) ?? [];

/** Can a plain text between two pieces be cut? Only when it holds no letter and no digit (« , » « . »). */
const cuttable = (text) => !/[\p{L}\p{N}]/u.test(text);

/** The pieces of a bench in the sentence's order, and the gaps a correct cut needs (`<piece>.end`). */
export function cutsOf(page) {
  const segs = segmentsOf(page?.sentence);
  const pieces = segs.filter((s) => s.key).map((s) => s.key);
  const good = [];
  segs.forEach((s, i) => {
    if (!s.key) return;
    const next = segs[i + 1];
    const after = next && !next.key && cuttable(next.text) ? segs[i + 2] : next;
    if (after?.key) good.push(`${s.key}.end`);
  });
  return { pieces, good };
}

const colorOf = (page, piece) => COLORS[Math.max(0, cutsOf(page).pieces.indexOf(piece)) % COLORS.length];

/** The scene's logic: a state, the actions, the acts and his gestures. `onChange(state)` after every change. */
export function createPhrasebook({ pages = {}, fx = () => {}, sleep = defaultSleep, onChange = () => {} } = {}) {
  let s = EMPTY;
  let pending = null;
  let gen = 0;
  const set = (p) => {
    s = { ...s, ...p };
    onChange(s);
  };
  const page = () => pages[s.page] ?? null;
  const pause = (ms, args) => {
    set({ still: Boolean(args?.instant) });
    return args?.instant || !ms ? Promise.resolve() : sleep(ms);
  };
  const shownRows = () => {
    const pg = page();
    if (pg?.kind !== 'dict') return [];
    const all = (pg.rows ?? []).map((r) => r.key);
    return s.rows ? all.filter((k) => s.rows.includes(k)) : all;
  };
  const rowOf = (key) => (page()?.rows ?? []).find((r) => r.key === key);
  const allFilled = () => ({ ...(page()?.answers ?? {}) });
  const done = (p) => {
    pending = null;
    p?.ctx?.zone?.(null);
    set({ mode: null, sel: null, bounce: null, miss: null });
  };
  /** A refused gesture: the thing shakes in coral while its line is heard, then comes back. */
  const refuse = async (p, line, mark) => {
    fx('down');
    set({ sel: null, ...mark, still: false });
    if (line) await p.ctx.say?.(line, 'bad');
    else await sleep(700);
    if (p.gen === gen && pending === p) set({ bounce: null, miss: null });
  };

  const actions = {
    show: (a) => {
      gen += 1;
      pending = null;
      s = { ...EMPTY, page: a.page ?? null };
      const pg = page();
      const bench = pg?.kind !== 'dict';
      const rows = !bench && Array.isArray(a.rows) ? [...a.rows] : null;
      s = { ...s, rows, pool: !bench && Array.isArray(a.pool) ? [...a.pool] : null };
      const linked = bench ? [] : a.linked === 'all' ? shownRows() : (a.linked ?? []).filter((k) => shownRows().includes(k));
      set({
        cut: bench ? a.cut !== false : true,
        cuts: bench && a.cut !== false ? Object.fromEntries(cutsOf(pg).good.map((g) => [g, true])) : {},
        filled: bench && a.done ? allFilled() : {},
        locked: Boolean(bench && a.done),
        linked,
        scale: a.scale ? { grams: Number(a.scale.grams) || 0, tone: a.scale.tone ?? null, note: a.scale.note ?? '' } : null,
        still: true,
      });
      return Promise.resolve();
    },
    pour: (a) => {
      set({ scale: { grams: Number(a.grams) || 0, tone: a.tone ?? null, note: a.note ?? '' } });
      if (!a.instant) fx(a.tone === 'bad' ? 'down' : 'up');
      return pause(1500, a);
    },
    fill: (a) => {
      const tile = page()?.answers?.[a.piece];
      if (!tile) return Promise.resolve();
      set({ filled: { ...s.filled, [a.piece]: tile } });
      if (!a.instant) fx('jot');
      return pause(450, a);
    },
    lock: (a) => {
      set({ locked: true });
      if (!a.instant) fx('win');
      return pause(700, a);
    },
    clear: () => stop(),
  };

  const acts = {
    cut: () => ({ kind: 'cut', left: new Set(cutsOf(page()).good.filter((g) => !s.cuts[g])) }),
    build: () => ({ kind: 'build', left: new Set(Object.keys(page()?.answers ?? {}).filter((k) => !s.filled[k])) }),
    link: () => ({ kind: 'link', left: new Set(shownRows().filter((k) => !s.linked.includes(k))) }),
  };

  function act(name, args = {}, ctx = {}) {
    if (!acts[name]) return Promise.resolve();
    return new Promise((resolve) => {
      const mode = acts[name](args);
      pending = { name, args, ctx, resolve, mode, gen };
      if (args.hint) ctx.zone?.({ kind: 'label', text: args.hint });
      if (name === 'cut') set({ cut: false, mode: { kind: 'cut' }, sel: null });
      else set({ mode: { kind: mode.kind }, sel: null });
      if (!mode.left.size) {
        finish(pending);
      }
    });
  }

  /** Everything he had to do is done: the last look, the last line, then the beat goes on. */
  async function finish(p, first = null) {
    const line = p.args.say?.done;
    if (p.mode.kind === 'cut') {
      set({ cut: true, still: false });
      fx('spark');
    }
    if (p.mode.kind === 'build') {
      set({ locked: true, still: false });
      fx('win');
    }
    done(p);
    if (first) await p.ctx.say?.(first, 'good');
    if (p.gen !== gen) return;
    if (line) await p.ctx.say?.(line, 'good');
    else if (!first) await sleep(600);
    if (p.gen === gen) p.resolve();
  }

  function settle(name) {
    pending = null;
    const next = { ...s, mode: null, sel: null, bounce: null, miss: null, still: true };
    if (name === 'cut') {
      next.cut = true;
      next.cuts = Object.fromEntries(cutsOf(page()).good.map((g) => [g, true]));
    }
    if (name === 'build') {
      next.filled = { ...s.filled, ...allFilled() };
      next.locked = true;
    }
    if (name === 'link') next.linked = [...new Set([...s.linked, ...shownRows()])];
    s = next;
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

  /** A tile meets a target (a slot of the bench, a row of the dictionary): his choice is judged. */
  async function drop(tile, target) {
    const p = pending;
    if (!p || (p.mode.kind !== 'build' && p.mode.kind !== 'link')) return;
    if (!p.mode.left.has(target)) return;
    const say = p.args.say ?? {};
    p.ctx.hush?.();
    const right = p.mode.kind === 'build' ? page()?.answers?.[target] : rowOf(target)?.math;
    if (tile === right) {
      p.mode.left.delete(target);
      if (p.mode.kind === 'build') set({ filled: { ...s.filled, [target]: tile }, sel: null, still: false });
      else set({ linked: [...s.linked, target], sel: null, still: false });
      fx('jot');
      const line = p.mode.kind === 'build' ? say[tile] : say[target];
      if (p.mode.left.size) {
        if (line) p.ctx.say?.(line, 'good');
        return;
      }
      finish(p, line);
      return;
    }
    const elsewhere = p.mode.kind === 'build'
      ? Object.entries(page()?.answers ?? {}).some(([k, v]) => v === tile && k !== target && !s.filled[k])
      : shownRows().some((k) => k !== target && rowOf(k)?.math === tile && !s.linked.includes(k));
    const line = elsewhere ? say.misplaced ?? say['*'] : (RESERVED.has(tile) ? null : say[tile]) ?? say['*'];
    await refuse(p, line, { bounce: tile, miss: target });
  }

  const free = (tile) => {
    const pg = page();
    if (pg?.kind === 'dict') return (!s.pool || s.pool.includes(tile)) && !shownRows().some((k) => s.linked.includes(k) && rowOf(k)?.math === tile);
    return !Object.values(s.filled).includes(tile);
  };

  const gesture = {
    /** He takes a tile in his hand: his gesture cuts what Zéro was saying. */
    grab: () => pending?.ctx.hush?.(),
    gap: async (id) => {
      const p = pending;
      if (p?.mode.kind !== 'cut' || s.cuts[id]) return;
      p.ctx.hush?.();
      if (p.mode.left.has(id)) {
        p.mode.left.delete(id);
        set({ cuts: { ...s.cuts, [id]: true }, still: false });
        fx('tap');
        if (!p.mode.left.size) finish(p);
        return;
      }
      const piece = id.split('.')[0];
      const say = p.args.say ?? {};
      fx('down');
      set({ miss: id, still: false });
      const line = (RESERVED.has(piece) ? null : say[piece]) ?? say['*'];
      if (line) await p.ctx.say?.(line, 'bad');
      else await sleep(700);
      if (p.gen === gen && pending === p && s.miss === id) set({ miss: null });
    },
    tile: (k) => {
      const p = pending;
      if (!p || (p.mode.kind !== 'build' && p.mode.kind !== 'link') || !free(k)) return;
      p.ctx.hush?.();
      if (s.sel?.kind === 'target') return drop(k, s.sel.key);
      set({ sel: s.sel?.kind === 'tile' && s.sel.key === k ? null : { kind: 'tile', key: k }, still: false });
      fx('tap');
      return undefined;
    },
    target: (t) => {
      const p = pending;
      if (!p || (p.mode.kind !== 'build' && p.mode.kind !== 'link') || !p.mode.left.has(t)) return;
      p.ctx.hush?.();
      if (s.sel?.kind === 'tile') return drop(s.sel.key, t);
      set({ sel: s.sel?.kind === 'target' && s.sel.key === t ? null : { kind: 'target', key: t }, still: false });
      fx('tap');
      return undefined;
    },
    drop,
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

/** A count-up display: the scale's grams move from the last value to the new one. */
function Count({ value, still }) {
  const [shown, setShown] = useState(value);
  const from = useRef(value);
  useEffect(() => {
    if (still || typeof window === 'undefined' || !window.requestAnimationFrame) {
      from.current = value;
      setShown(value);
      return undefined;
    }
    const a = from.current;
    const t0 = performance.now();
    let raf = 0;
    const tick = (t) => {
      const k = Math.min(1, (t - t0) / 1200);
      setShown(Math.round(a + (value - a) * (1 - (1 - k) ** 2)));
      if (k < 1) raf = window.requestAnimationFrame(tick);
      else from.current = value;
    };
    raf = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(raf);
  }, [value, still]);
  return <>{shown}</>;
}

function Scale({ d, scale, still }) {
  const g = scale?.grams ?? 0;
  const h = Math.min(1, g / 320) * 92;
  const tone = scale?.tone ?? '';
  return (
    <div className={`tlp-pb-scale ${tone}`} data-tl-scale data-tl-grams={g}>
      <svg viewBox="0 0 190 250" aria-hidden="true">
        <ellipse cx="95" cy="236" rx="84" ry="8" fill="rgba(22,32,61,.1)" />
        {/* the flour, a mound in the bowl */}
        <path className="flour" d={`M34 ${132 - h * 0.15}Q95 ${132 - h - 18} 156 ${132 - h * 0.15}L150 132H40Z`} fill="#fbf3df" stroke="#d9c79f" strokeWidth="3" />
        {tone === 'bad' && <path d="M80 118l10-12l8 10l10-14" fill="none" stroke="#c9447f" strokeWidth="3" strokeLinecap="round" />}
        <path d="M22 128h146q-6 46-73 46t-73-46z" fill="#e6edff" stroke="#3b6cf6" strokeWidth="4" strokeLinejoin="round" />
        <rect x="70" y="172" width="50" height="14" rx="4" fill="#3b6cf6" />
        <rect x="18" y="184" width="154" height="48" rx="14" fill="#fff" stroke="#3b6cf6" strokeWidth="4" />
        <rect x="52" y="192" width="86" height="32" rx="7" className="lcd" />
      </svg>
      <b className="tlp-pb-lcd"><Count value={g} still={still} /> g</b>
      <span className="tlp-pb-lab">{d.label ?? ''}</span>
      {scale?.note && <span className="tlp-pb-note">{scale.note}</span>}
    </div>
  );
}

/** The sentence: plain while uncut, gaps to touch in the cut mode, coloured pieces once cut. */
function Sentence({ page, state, on }) {
  const segs = segmentsOf(page.sentence);
  const cutting = state.mode?.kind === 'cut';
  const { good } = cutsOf(page);
  const out = [];
  const gap = (id) => {
    const isCut = Boolean(state.cuts[id]);
    out.push(
      <button
        key={`g-${id}`}
        type="button"
        className={['tlp-pb-gap', isCut && 'cut', state.miss === id && 'miss'].filter(Boolean).join(' ')}
        data-tl-gap={id}
        tabIndex={cutting && !isCut ? 0 : -1}
        onClick={cutting ? () => on.gap?.(id) : undefined}
      >
        <i aria-hidden="true">{isCut ? '✂' : ''}</i>
      </button>,
    );
  };
  segs.forEach((sg, i) => {
    if (!sg.key) {
      out.push(<MathText key={`t-${i}`}>{sg.text}</MathText>);
      if (cutting && i > 0 && segs[i - 1].key && good.includes(`${segs[i - 1].key}.end`) && cuttable(sg.text)) gap(`${segs[i - 1].key}.end`);
      return;
    }
    const style = state.cut ? { '--pc': colorOf(page, sg.key) } : undefined;
    if (!cutting) {
      out.push(
        <span key={`p-${i}`} className={state.cut ? 'tlp-pb-piece' : undefined} style={style} data-tl-piece={sg.key}>
          <MathText>{sg.text}</MathText>
        </span>,
      );
      return;
    }
    const words = wordsOf(sg.text);
    words.forEach((w, k) => {
      out.push(<span key={`w-${i}-${k}`} className="tlp-pb-word"><MathText>{w}</MathText></span>);
      if (k < words.length - 1) gap(`${sg.key}.${k}`);
    });
    const next = segs[i + 1];
    if (next?.key && good.includes(`${sg.key}.end`)) gap(`${sg.key}.end`);
  });
  return <p className={`tlp-pb-msg${cutting ? ' is-cutting' : ''}`} data-tl-sentence>{out}</p>;
}

function Tile({ k, tex, state, on, drag }) {
  const sel = state.sel?.kind === 'tile' && state.sel.key === k;
  const cls = ['tlp-pb-tile', sel && 'sel', state.bounce === k && 'bounce', drag?.key === k && 'drag'].filter(Boolean).join(' ');
  const style = drag?.key === k ? { transform: `translate(${drag.dx}px,${drag.dy}px)` } : undefined;
  return (
    <button type="button" className={cls} style={style} data-tl-tile={k} data-tl-sel={sel ? '1' : undefined} onPointerDown={(e) => on.press?.(e, k)} onClick={() => on.tile?.(k)}>
      <MathText>{tex}</MathText>
    </button>
  );
}

function Bench({ page, state, on, drag }) {
  const can = state.mode?.kind === 'build';
  const pieces = cutsOf(page).pieces.filter((k) => page.answers?.[k]);
  const segs = Object.fromEntries(segmentsOf(page.sentence).filter((x) => x.key).map((x) => [x.key, x.text]));
  const tray = Object.entries(page.tiles ?? {}).filter(([k]) => !Object.values(state.filled).includes(k));
  return (
    <>
      <Sentence page={page} state={state} on={on} />
      {state.cut && (
        <div className="tlp-pb-table">
          <div className="tlp-pb-head"><span>Ce que dit l’énoncé</span><span>En maths</span></div>
          {pieces.map((k) => {
            const f = state.filled[k];
            const sel = state.sel?.kind === 'target' && state.sel.key === k;
            const cls = ['tlp-pb-slot', f && 'full', can && !f && 'can', sel && 'sel', state.miss === k && 'miss'].filter(Boolean).join(' ');
            return (
              <div key={k} className="tlp-pb-row" style={{ '--pc': colorOf(page, k) }}>
                <span className="tlp-pb-chip"><MathText>{segs[k]}</MathText></span>
                <i className="tlp-pb-arrow" aria-hidden="true">→</i>
                <span className={cls} data-tl-slot={k} data-tl-drop={k} data-tl-filled={f ?? ''} onClick={can && !f ? () => on.target?.(k) : undefined}>
                  {f ? <MathText>{page.tiles[f]}</MathText> : <em>?</em>}
                </span>
              </div>
            );
          })}
        </div>
      )}
      {state.cut && (
        <div className={`tlp-pb-line${state.locked ? ' locked' : ''}`} data-tl-line>
          <small>Brouillon</small>
          {(page.line ?? []).map((it, i) => {
            if (String(it).startsWith('@')) {
              const k = String(it).slice(1);
              const f = state.filled[k];
              return f
                ? <span key={i} className="lb" style={{ '--pc': colorOf(page, k) }}><MathText>{page.tiles[f]}</MathText></span>
                : <span key={i} className="lb empty" style={{ '--pc': colorOf(page, k) }} />;
            }
            return <MathText key={i}>{it}</MathText>;
          })}
          {state.locked && <b className="tlp-pb-seal" aria-hidden="true">✓</b>}
        </div>
      )}
      {can && (
        <div className="tlp-pb-tray" data-tl-tray>
          {tray.map(([k, tex]) => <Tile key={k} k={k} tex={tex} state={state} on={on} drag={drag} />)}
        </div>
      )}
    </>
  );
}

function Dict({ page, state, on, drag }) {
  const can = state.mode?.kind === 'link';
  const rows = (page.rows ?? []).filter((r) => !state.rows || state.rows.includes(r.key));
  const used = new Set(rows.filter((r) => state.linked.includes(r.key)).map((r) => r.math));
  const pool = can ? Object.entries(page.tiles ?? {}).filter(([k]) => !used.has(k) && (!state.pool || state.pool.includes(k))) : [];
  return (
    <div className={`tlp-pb-dict${pool.length ? ' with-pool' : ''}`}>
      <div className="tlp-pb-dtab">
        <div className="tlp-pb-head"><span>Ce que dit l’énoncé</span><span>En maths</span></div>
        {rows.map((r, i) => {
          const linked = state.linked.includes(r.key);
          const sel = state.sel?.kind === 'target' && state.sel.key === r.key;
          const cls = ['tlp-pb-drow', linked && 'linked', can && !linked && 'can', sel && 'sel', state.miss === r.key && 'miss'].filter(Boolean).join(' ');
          return (
            <div key={r.key} className={cls} style={{ '--pc': COLORS[i % COLORS.length] }} data-tl-row={r.key} data-tl-drop={r.key} data-tl-linked={linked ? '1' : '0'} onClick={can && !linked ? () => on.target?.(r.key) : undefined}>
              <span className="w"><MathText>{r.words}</MathText></span>
              <span className="m">{linked ? <MathText>{page.tiles?.[r.math] ?? ''}</MathText> : <em>?</em>}</span>
            </div>
          );
        })}
      </div>
      {pool.length > 0 && (
        <div className="tlp-pb-pool" data-tl-tray>
          {pool.map(([k, tex]) => <Tile key={k} k={k} tex={tex} state={state} on={on} drag={drag} />)}
        </div>
      )}
    </div>
  );
}

/** The bench, drawn from a state. `on`: { gap(id), press(event, tile), tile(key), target(key) }; `drag`: { key, dx, dy } while a tile flies. */
export function PhrasebookView({ pages = {}, state, on = {}, drag = null, rootRef }) {
  const pg = state.page ? pages[state.page] : null;
  const mode = state.mode;
  const dict = pg?.kind === 'dict';
  const cls = ['tlp-pb', state.still && 'tlp-pb-still', mode && `is-${mode.kind}`, pg?.drawing && 'has-draw', dict && 'is-dict'].filter(Boolean).join(' ');
  return (
    <div className={cls} ref={rootRef} data-tl-scene="phrasebook" data-tl-page={state.page ?? ''} data-tl-mode={mode?.kind ?? ''} data-tl-locked={state.locked ? '1' : '0'}>
      {pg && (
        <>
          <h2>{pg.title}</h2>
          {dict ? <Dict page={pg} state={state} on={on} drag={drag} /> : <Bench page={pg} state={state} on={on} drag={drag} />}
          {pg.drawing?.kind === 'scale' && <Scale d={pg.drawing} scale={state.scale} still={state.still} />}
        </>
      )}
    </div>
  );
}

export const Scene = forwardRef(function PhrasebookScene({ props, fx }, ref) {
  const pages = props?.pages ?? NO_PAGES;
  const [state, setState] = useState(EMPTY);
  const fxRef = useRef(fx);
  fxRef.current = fx;
  const engine = useMemo(() => createPhrasebook({ pages, fx: (n) => fxRef.current?.(n), onChange: setState }), [pages]);
  const rootRef = useRef(null);
  const [drag, setDrag] = useState(null);
  const dragRef = useRef(null);
  useEffect(() => () => dragRef.current?.end(), []);

  /** A tile pressed and moved more than a few pixels is dragged, and dropped where it is let go (a tap is its click). */
  const press = (e, key) => {
    if (e.button) return;
    const st = engine.state;
    if (!st.mode || (st.mode.kind !== 'build' && st.mode.kind !== 'link')) return;
    engine.gesture.grab();
    const root = rootRef.current;
    const k = root ? root.getBoundingClientRect().width / root.offsetWidth : 1;
    const K = Number.isFinite(k) && k > 0 ? k : 1;
    const x0 = e.clientX;
    const y0 = e.clientY;
    let moved = false;
    const move = (ev) => {
      const dx = (ev.clientX - x0) / K;
      const dy = (ev.clientY - y0) / K;
      if (!moved && Math.hypot(dx, dy) < 6) return;
      moved = true;
      setDrag({ key, dx, dy });
    };
    const end = (ev) => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', end);
      dragRef.current = null;
      setDrag(null);
      if (!ev || !moved) return; // a tap is the button's click (a walk's click, the keyboard too)
      const under = document.elementFromPoint(ev.clientX, ev.clientY)?.closest?.('[data-tl-drop]');
      if (under) engine.gesture.drop(key, under.getAttribute('data-tl-drop'));
    };
    dragRef.current?.end();
    dragRef.current = { end: () => end(null) };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', end);
  };

  useImperativeHandle(ref, () => ({
    do: (name, args = {}) => engine.do(name, args),
    act: (name, args = {}, ctx = {}) => engine.act(name, args, ctx),
    settle: (name, args = {}) => engine.settle(name, args),
    stop: () => engine.stop(),
  }));

  return <PhrasebookView pages={pages} state={state} drag={drag} rootRef={rootRef} on={{ gap: engine.gesture.gap, press, tile: engine.gesture.tile, target: engine.gesture.target }} />;
});
