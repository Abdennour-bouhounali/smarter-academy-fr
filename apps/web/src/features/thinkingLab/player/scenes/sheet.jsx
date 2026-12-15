/**
 * THE SCENE FAMILY « sheet » (THINKING_LAB.md « Voiced challenges », used by the lessons of method) — an exercise
 * sheet on the desk: its statement, its questions hidden under flaps, the student's hand-written lines, the arrows in
 * the margin that link a question to the one it prepares. Ported from the mockup `labo-lecon-scan.html` (lesson
 * « S · Scan »). The scene draws ONLY in the box x 24–688, y 122–716 of the 1366 × 732 stage; Zéro, his bubble, the
 * choices, the typed number, the « Suite » button, the rule window and the notebook belong to the shell.
 *
 * Settings (`scene.props`): `sheets: { <key>: sheet }`, a sheet being
 *   { title, statement, questions: [text], flap?: 'Question' | 'Étape', figure?, drawing? }
 *   text: `$…$` is maths (MathText); `[[key|words]]` are words he may touch; `!!…!!` is a warning (bold, coral).
 *   figure: { kind: 'right-triangle', corner, top, right, up, across, slant } — the triangle beside the statement
 *           (vertex names, then the lengths written on the vertical side, the bottom side and the slanted side).
 *   drawing: { kind: 'stool', shelf } — the stool to assemble, drawn in the margin (shelf: the shelf's label).
 *
 * Actions — `do(name, args)` → a promise; every one accepts `instant: true` (no animation, resolves at once):
 *   show  { sheet, open?: [n] | 'all', hands?: { n: parts }, links?: [{ from, to, label }], hits?: [key],
 *           tags?: { n: text }, stool? }    a sheet in a given state (flaps closed unless `open`); resets the rest
 *   open  { q: n | 'all' }                  a flap opens
 *   hand  { q, parts, add? }                the hand-written line of question q (`add`: after what is written).
 *                                           parts: [{ text, tone?: 'ok' | 'struck' }]
 *   strike { q }                            what is written under question q is struck through
 *   link  { from, to, label }               an arrow in the margin from question `from` to question `to`
 *   tag   { q, text }                       a green label on question q (« arrivée : 2000 »)
 *   stool { state: 'parts' | 'legs' | 'cushion' | 'stuck' | 'fall' }   the stool of the opening situation
 *   clear                                   back to an empty sheet (as `stop()`)
 *
 * Acts — `act(name, args, ctx)` → resolves when HE has done the gesture; `args.hint` is shown in the zone meanwhile:
 *   flap     { q, wrong? }                  he opens the flap of question q (another flap: `wrong` is said, if given)
 *   scan     { }                            he drags the scanner down the sheet: each flap opens as it passes
 *                                           (a tap on a flap opens it too); resolves when every question is open
 *   words    { good: [key], say: { key: lineId }, marks?: { key: { link: { from, to, label } } | { tag: { q, text } } } }
 *                                           he touches words of the sheet; a good one stays green (and its mark
 *                                           appears), another hears its line and goes back; resolves when all good
 *                                           ones are found, after the last good line
 *   question { from, answer, say: { n: lineId } }   he touches a question (`from` is marked as the one discussed);
 *                                           the right one: its line, heard to the end, then resolves; another: its line
 * `settle(act, args)` leaves at once what his finished gesture leaves. `stop()` → an empty sheet.
 *
 * The logic is `createSheet` (pure, no DOM) and the drawing `SheetView` (pure render): both are tested without a DOM.
 */
import { forwardRef, useEffect, useImperativeHandle, useLayoutEffect, useMemo, useRef, useState } from 'react';
import MathText from '../../../../lessons/common/components/MathText';
import './sheet.css';

const EMPTY = { sheet: null, open: {}, hands: {}, links: [], tags: {}, words: {}, mode: null, scanY: null, stool: 'parts', still: true };
const STOOL_MS = { parts: 0, legs: 900, cushion: 800, stuck: 1400, fall: 900 };
const STOOL_FX = { legs: 'up', cushion: 'tap', stuck: 'down', fall: 'down' };
const NO_SHEETS = {};
const defaultSleep = (ms) => new Promise((r) => setTimeout(r, ms));
const nums = (n) => Array.from({ length: n }, (_, i) => i + 1);

/** The scene's logic: a state, the actions, the acts and his gestures. `onChange(state)` after every change. */
export function createSheet({ sheets = {}, fx = () => {}, sleep = defaultSleep, onChange = () => {} } = {}) {
  let s = EMPTY;
  let pending = null;
  let gen = 0;
  const set = (p) => {
    s = { ...s, ...p };
    onChange(s);
  };
  const count = () => sheets[s.sheet]?.questions?.length ?? 0;
  const pause = (ms, args) => {
    set({ still: Boolean(args?.instant) });
    return args?.instant || !ms ? Promise.resolve() : sleep(ms);
  };
  const openMap = (open) => {
    if (open === 'all') return Object.fromEntries(nums(count()).map((n) => [n, true]));
    return Object.fromEntries((open ?? []).map((n) => [Number(n), true]));
  };
  const withMark = (st, mark) => {
    if (mark?.link) return { ...st, links: [...st.links, { ...mark.link }] };
    if (mark?.tag) return { ...st, tags: { ...st.tags, [mark.tag.q]: mark.tag.text } };
    return st;
  };
  const done = (p) => {
    pending = null;
    p.ctx?.zone?.(null);
    set({ mode: null, scanY: null });
  };

  const actions = {
    show: (a) => {
      gen += 1;
      pending = null;
      s = { ...EMPTY, sheet: a.sheet ?? null };
      set({
        open: openMap(a.open),
        hands: Object.fromEntries(Object.entries(a.hands ?? {}).map(([q, parts]) => [Number(q), parts.map((p) => ({ ...p }))])),
        links: (a.links ?? []).map((l) => ({ ...l })),
        tags: { ...(a.tags ?? {}) },
        words: Object.fromEntries((a.hits ?? []).map((k) => [k, 'hit'])),
        stool: a.stool ?? 'parts',
        still: true,
      });
      return Promise.resolve();
    },
    open: (a) => {
      set({ open: a.q === 'all' ? openMap('all') : { ...s.open, [Number(a.q)]: true } });
      if (!a.instant) fx('tap');
      return pause(500, a);
    },
    hand: (a) => {
      const q = Number(a.q);
      const parts = (a.parts ?? []).map((p) => ({ ...p }));
      set({ hands: { ...s.hands, [q]: a.add ? [...(s.hands[q] ?? []), ...parts] : parts } });
      return pause(300, a);
    },
    strike: (a) => {
      const q = Number(a.q);
      set({ hands: { ...s.hands, [q]: (s.hands[q] ?? []).map((p) => ({ ...p, tone: 'struck' })) } });
      return pause(450, a);
    },
    link: (a) => {
      set({ links: [...s.links, { from: Number(a.from), to: Number(a.to), label: a.label ?? '' }] });
      if (!a.instant) fx('jot');
      return pause(900, a);
    },
    tag: (a) => {
      set({ tags: { ...s.tags, [Number(a.q)]: a.text } });
      return pause(400, a);
    },
    stool: (a) => {
      const state = a.state in STOOL_MS ? a.state : 'parts';
      set({ stool: state });
      if (!a.instant && STOOL_FX[state]) fx(STOOL_FX[state]);
      return pause(STOOL_MS[state], a);
    },
    clear: () => stop(),
  };

  const acts = {
    flap: (a) => ({ kind: 'flap', q: Number(a.q) }),
    scan: () => ({ kind: 'scan' }),
    words: (a) => ({ kind: 'words', left: new Set((a.good ?? []).filter((k) => s.words[k] !== 'hit')) }),
    question: (a) => ({ kind: 'questions', from: Number(a.from) }),
  };

  function act(name, args = {}, ctx = {}) {
    if (!acts[name]) return Promise.resolve();
    return new Promise((resolve) => {
      const mode = acts[name](args);
      pending = { name, args, ctx, resolve, mode, gen };
      if (args.hint) ctx.zone?.({ kind: 'label', text: args.hint });
      set({ mode: { kind: mode.kind, q: mode.q, from: mode.from }, scanY: null });
      if (mode.kind === 'words' && !mode.left.size) {
        done(pending);
        resolve();
      }
      if (mode.kind === 'scan') scanDone();
    });
  }

  function settle(name, args = {}) {
    pending = null;
    let next = { ...s, mode: null, scanY: null, still: true };
    if (name === 'flap') next.open = { ...s.open, [Number(args.q)]: true };
    if (name === 'scan') next.open = openMap('all');
    if (name === 'words') {
      next.words = { ...s.words };
      for (const k of args.good ?? []) {
        if (next.words[k] !== 'hit') next = withMark(next, args.marks?.[k]);
        next.words[k] = 'hit';
      }
    }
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

  /** The scan is over when every question is open. */
  function scanDone() {
    const p = pending;
    if (p?.mode.kind !== 'scan' || !nums(count()).every((n) => s.open[n])) return;
    done(p);
    sleep(500).then(() => {
      if (p.gen === gen) p.resolve();
    });
  }

  const gesture = {
    /** He takes the scanner: his gesture cuts what Zéro was saying. */
    grab: () => pending?.ctx.hush?.(),
    /** The scanner is at y (sheet pixels); rows: [{ q, top, height }] measured on the sheet. */
    scanTo: (y, rows = []) => {
      if (pending?.mode.kind !== 'scan') return;
      const open = { ...s.open };
      let opened = false;
      for (const r of rows) {
        if (!open[r.q] && y + 22 > r.top + r.height * 0.55) {
          open[r.q] = true;
          opened = true;
        }
      }
      set({ scanY: y, open });
      if (opened) fx('tap');
      scanDone();
    },
    flap: (q) => {
      const p = pending;
      if (!p || s.open[q]) return;
      if (p.mode.kind === 'scan') {
        p.ctx.hush?.();
        set({ open: { ...s.open, [q]: true } });
        fx('tap');
        scanDone();
      } else if (p.mode.kind === 'flap') {
        if (q === p.mode.q) {
          p.ctx.hush?.();
          set({ open: { ...s.open, [q]: true } });
          fx('tap');
          done(p);
          p.resolve();
        } else if (p.args.wrong) {
          p.ctx.hush?.();
          p.ctx.say?.(p.args.wrong, 'bad');
        }
      }
    },
    word: async (k) => {
      const p = pending;
      if (p?.mode.kind !== 'words' || s.words[k] === 'hit') return;
      const line = p.args.say?.[k];
      p.ctx.hush?.();
      if (p.mode.left.has(k)) {
        p.mode.left.delete(k);
        set({ ...withMark({ ...s, words: { ...s.words, [k]: 'hit' } }, p.args.marks?.[k]), still: false });
        fx('jot');
        if (p.mode.left.size) {
          if (line) p.ctx.say?.(line, 'good');
          return;
        }
        done(p);
        if (line) await p.ctx.say?.(line, 'good');
        if (p.gen === gen) p.resolve();
        return;
      }
      if (!line) return;
      set({ words: { ...s.words, [k]: 'miss' } });
      await p.ctx.say?.(line, 'bad');
      if (p.gen === gen && s.words[k] === 'miss') set({ words: { ...s.words, [k]: undefined } });
    },
    question: async (n) => {
      const p = pending;
      if (p?.mode.kind !== 'questions') return;
      const line = p.args.say?.[n];
      p.ctx.hush?.();
      if (n === Number(p.args.answer)) {
        done(p);
        if (line) await p.ctx.say?.(line, 'good');
        if (p.gen === gen) p.resolve();
      } else if (line) p.ctx.say?.(line, 'bad');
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

/** A text of the sheet: maths, words to touch, a warning. */
function Rich({ text, words, mode, onWord }) {
  const out = [];
  const re = /\[\[([a-z0-9]+)\|([^\]]+)\]\]|!!(.+?)!!/g;
  let last = 0;
  let m;
  let i = 0;
  const src = String(text ?? '');
  while ((m = re.exec(src))) {
    if (m.index > last) out.push(<MathText key={i++}>{src.slice(last, m.index)}</MathText>);
    if (m[1]) {
      const k = m[1];
      const st = words?.[k];
      const can = mode?.kind === 'words' && st !== 'hit';
      out.push(
        <span key={i++} className={['tlp-sh-w', can && 'can', st].filter(Boolean).join(' ')} data-tl-word={k} onClick={can ? (e) => { e.stopPropagation(); onWord?.(k); } : undefined}>
          <MathText>{m[2]}</MathText>
        </span>,
      );
    } else out.push(<b key={i++} className="tlp-sh-warn"><MathText>{m[3]}</MathText></b>);
    last = re.lastIndex;
  }
  if (last < src.length) out.push(<MathText key={i++}>{src.slice(last)}</MathText>);
  return <>{out}</>;
}

function Triangle({ f }) {
  return (
    <svg className="tlp-sh-fig" width="128" height="92" viewBox="0 0 128 92" aria-hidden="true">
      <path d="M22 14V74H102Z" fill="#e6edff" stroke="#3b6cf6" strokeWidth="3.5" strokeLinejoin="round" />
      <g fontSize="14" fontWeight="700" fill="#16203d"><text x="8" y="88">{f.corner}</text><text x="8" y="14">{f.top}</text><text x="106" y="88">{f.right}</text></g>
      <g fontSize="12.5" fill="#5c6689"><text x="2" y="48">{f.up}</text><text x="56" y="89">{f.across}</text><text x="66" y="38">{f.slant}</text></g>
    </svg>
  );
}

function Stool({ d, state }) {
  return (
    <svg className={`tlp-sh-stool is-${state}`} viewBox="0 0 260 390" aria-hidden="true" data-tl-stool={state}>
      <ellipse cx="120" cy="290" rx="110" ry="10" fill="rgba(22,32,61,.1)" />
      <g stroke="#16203d" strokeWidth="4" strokeLinejoin="round">
        <g fill="#d9b98c">
          <path className="leg" d="M40 96h20l-14 188h-17z" />
          <path className="leg" d="M110 96h20l-2 188h-17z" />
          <path className="leg" d="M180 96h20l12 188h-17z" />
        </g>
        <rect x="16" y="70" width="210" height="30" rx="12" fill="#f2cf9b" />
        <path className="cush" d="M30 72q0-24 24-24h134q24 0 24 24z" fill="#e86fa3" />
        <g className="shelf">
          <rect x="60" y="318" width="130" height="18" rx="7" fill="#f2cf9b" />
          <text x="125" y="364" textAnchor="middle" fontSize="17" fontWeight="700" fill="#16203d" stroke="none">{d.shelf ?? ''}</text>
        </g>
      </g>
    </svg>
  );
}

/** Where a question's middle is: measured on the sheet, or a fair guess before the first measure. */
const midOf = (layout, n) => {
  const r = layout?.rows?.find((x) => x.q === n);
  return r ? r.top + r.height / 2 : 150 + (n - 1) * 140 + 64;
};

function Links({ links, layout }) {
  return (
    <svg className="tlp-sh-links" aria-hidden="true">
      <defs>
        <marker id="tlp-sh-ah" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10z" fill="#7a6ff0" /></marker>
      </defs>
      {links.map((l, i) => {
        const a = l.from;
        const b = l.to;
        const far = Math.abs(b - a) > 1;
        const o = far ? 34 : 12;
        const y1 = midOf(layout, a) + (a < b ? o : -o);
        const y2 = midOf(layout, b) + (a < b ? -o : o);
        const x = 474;
        const bx = x + 30 + (far ? 34 : 0);
        const my = far ? (midOf(layout, Math.min(a, b)) + midOf(layout, Math.max(a, b))) / 2 : (y1 + y2) / 2;
        const w = String(l.label).length * 7.4 + 18;
        const c = bx + (far ? 26 : 10);
        return (
          <g key={`${a}-${b}-${i}`} data-tl-link={`${a}-${b}`}>
            <path d={`M${x} ${y1}C${c} ${y1} ${c} ${y2} ${x + 6} ${y2}`} markerEnd="url(#tlp-sh-ah)" />
            {l.label && (
              <g className="lab">
                <rect x={bx - (far ? 2 : 8)} y={my - 13} width={w} height="26" rx="13" />
                <text x={bx + (far ? 7 : 1)} y={my + 5}>{l.label}</text>
              </g>
            )}
          </g>
        );
      })}
    </svg>
  );
}

/** The sheet, drawn from a state. `on`: { flap(q), word(k), question(n), grab(event) }; `layout`: the measures. */
export function SheetView({ sheets = {}, state, layout = null, on = {}, qRef, rootRef }) {
  const sh = state.sheet ? sheets[state.sheet] : null;
  const mode = state.mode;
  const cls = ['tlp-sh', state.still && 'tlp-sh-still', mode && `is-${mode.kind}`].filter(Boolean).join(' ');
  return (
    <div className={cls} ref={rootRef} data-tl-scene="sheet" data-tl-sheet={state.sheet ?? ''} data-tl-mode={mode?.kind ?? ''}>
      {sh && (
        <>
          <h2>{sh.title}</h2>
          <div className="tlp-sh-en">
            {sh.figure?.kind === 'right-triangle' && <Triangle f={sh.figure} />}
            <span><Rich text={sh.statement} words={state.words} mode={mode} onWord={on.word} /></span>
          </div>
          {(sh.questions ?? []).map((text, i) => {
            const n = i + 1;
            const open = Boolean(state.open[n]);
            const can = mode?.kind === 'questions' && n !== mode.from;
            const flapCan = !open && (mode?.kind === 'scan' || (mode?.kind === 'flap' && mode.q === n));
            const qc = ['tlp-sh-q', open && 'open', can && 'can', mode?.kind === 'questions' && n === mode.from && 'src'].filter(Boolean).join(' ');
            const hand = state.hands[n] ?? [];
            return (
              <div key={n} className={qc} data-q={n} data-tl-open={open ? '1' : '0'} ref={(el) => qRef?.(n, el)} onClick={mode?.kind === 'questions' ? () => on.question?.(n) : undefined}>
                <b>{n})</b> <Rich text={text} words={state.words} mode={mode} onWord={on.word} />
                {state.tags[n] && <span className="tlp-sh-tag" data-tl-tag={n}>{state.tags[n]}</span>}
                <div className="tlp-sh-hand" data-tl-hand={n}>
                  {hand.map((p, k) => {
                    const t = <MathText>{String(p.text)}</MathText>;
                    if (p.tone === 'struck') return <s key={k} className="x">{t}</s>;
                    return <span key={k} className={p.tone === 'ok' ? 'ok' : undefined}>{t}</span>;
                  })}
                </div>
                <button type="button" className={`tlp-sh-flap${flapCan ? ' can' : ''}`} data-tl-flap={n} tabIndex={open ? -1 : 0} aria-hidden={open} onClick={(e) => { e.stopPropagation(); on.flap?.(n); }}>
                  <span>{sh.flap ?? 'Question'} {n}</span>
                </button>
              </div>
            );
          })}
          <Links links={state.links} layout={layout} />
          {sh.drawing?.kind === 'stool' && <Stool d={sh.drawing} state={state.stool} />}
          {mode?.kind === 'scan' && (
            <div className="tlp-sh-scanner" data-tl-scanner style={{ top: state.scanY ?? layout?.top ?? 120 }} onPointerDown={on.grab}>
              <b>⇕ Scanner</b>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export const Scene = forwardRef(function SheetScene({ props, fx }, ref) {
  const sheets = props?.sheets ?? NO_SHEETS;
  const [state, setState] = useState(EMPTY);
  const fxRef = useRef(fx);
  fxRef.current = fx;
  const engine = useMemo(() => createSheet({ sheets, fx: (n) => fxRef.current?.(n), onChange: setState }), [sheets]);
  const rootRef = useRef(null);
  const qs = useRef({});
  const [layout, setLayout] = useState(null);
  const layoutRef = useRef(null);
  layoutRef.current = layout;

  // the measures of the questions (the arrows and the scanner need them)
  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const rows = Object.entries(qs.current)
      .filter(([, el]) => el)
      .map(([q, el]) => ({ q: Number(q), top: el.offsetTop, height: el.offsetHeight }))
      .sort((a, b) => a.q - b.q);
    const firstClosed = rows.find((r) => !state.open[r.q]);
    const next = { rows, top: (firstClosed ?? rows[0])?.top - 30 || 0, bot: Math.max(0, root.clientHeight - 48) };
    if (JSON.stringify(next) !== JSON.stringify(layoutRef.current)) setLayout(next);
  });

  const drag = useRef(null);
  useEffect(() => () => drag.current?.end(), []);
  const grab = (e) => {
    e.preventDefault();
    engine.gesture.grab();
    const root = rootRef.current;
    const k = root ? root.getBoundingClientRect().height / root.offsetHeight : 1;
    const K = Number.isFinite(k) && k > 0 ? k : 1;
    const L = layoutRef.current ?? { top: 0, bot: 546, rows: [] };
    const y0 = e.clientY;
    const p0 = engine.state.scanY ?? L.top;
    const move = (ev) => {
      const l = layoutRef.current ?? L;
      const y = Math.max(l.top, Math.min(Math.max(l.top, l.bot), p0 + (ev.clientY - y0) / K));
      engine.gesture.scanTo(y, l.rows);
    };
    const end = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', end);
      drag.current = null;
    };
    drag.current?.end();
    drag.current = { end };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', end);
  };

  useImperativeHandle(ref, () => ({
    do: (name, args = {}) => engine.do(name, args),
    act: (name, args = {}, ctx = {}) => engine.act(name, args, ctx),
    settle: (name, args = {}) => engine.settle(name, args),
    stop: () => engine.stop(),
  }));

  return (
    <SheetView
      sheets={sheets}
      state={state}
      layout={layout}
      rootRef={rootRef}
      qRef={(n, el) => {
        qs.current[n] = el;
      }}
      on={{ flap: engine.gesture.flap, word: engine.gesture.word, question: engine.gesture.question, grab }}
    />
  );
});
