/**
 * THE SCENE FAMILY « target » (THINKING_LAB.md « Voiced challenges », used by the lesson of method « A · Aim ») — on
 * the left, the question's card; on the right, Zéro's TARGET. Under it, candidate goals written on plates; the student
 * plants the « but » flag on one, and the arrow Zéro shoots (from the right, where he stands) lands where the flag is:
 * the precise goal in the bull's-eye, a goal that is a real one but not the question's on a ring, a vague one in the
 * grass. Then a long goal is CUT: the plates fold away, a path of stepping stones climbs to the planted goal, and he
 * lays the step cards of the card's tray on the stones, in order (a misplaced card slides back, with its reason).
 * The scene draws ONLY in the box x 24–688, y 122–716 of the 1366 × 732 stage; Zéro, his bubble, the choices, the typed
 * number, the « Suite » button, the rule window and the notebook belong to the shell.
 *
 * Settings (`scene.props`): `boards: { <key>: board }`, a board being
 *   { title, question, facts?: [text], goals: [{ key, text, land: 'center' | 'ring' | 'grass' }],
 *     steps?: [{ key, text }] (in the RIGHT order: step i goes on stone i), tray?: [key] (the order the cards lie in) }
 *   text: `$…$` is maths (MathText); `[[key|words]]` are words he may touch.
 *
 * Actions — `do(name, args)` → a promise; every one accepts `instant: true` (no animation, resolves at once):
 *   show  { board, flag?, arrow?, hits?: [key], misses?: [goal], path?, placed?: 'all' | [step], ticks?: 'all' | [n],
 *           notes?: [{ text, tone? }] }     a board in a given state; resets the rest
 *   shoot { at: goal | 'none' }             Zéro's arrow flies to that goal's landing ('none': no goal → the grass)
 *   plant { at }                            the flag is planted on a goal
 *   path  { }                               the plates fold away, the path of stones appears under the planted goal
 *   place { key }                           a step card goes onto its stone
 *   tick  { n }                             stone n is done (a green tick)
 *   note  { text, tone?: 'ok' }             a hand-written line at the bottom of the card
 *   strike { }                              every note is struck through
 *   clear                                   back to an empty scene (as `stop()`)
 *
 * Acts — `act(name, args, ctx)` → resolves when HE has done the gesture; `args.hint` is shown in the zone meanwhile:
 *   spot  { good: [key], say: { key: lineId } }   he touches words of the card; a good one stays green, another hears
 *                                           its line and goes back; resolves when all good ones are found, after the
 *                                           last good line
 *   flag  { answer, say: { goal: lineId } } he drags the flag onto a goal plate (or taps the flag, then a plate); the
 *                                           arrow flies there; the answer: its line, heard to the end, then resolves;
 *                                           another: the arrow lands in the ring or the grass, its line is said, the
 *                                           plate stays marked and the flag comes back
 *   path  { say: { step: lineId }, late?: { step: lineId }, right? }   he drags each card of the tray onto a stone (or
 *                                           taps a card, then a stone); on its stone it stays; elsewhere it slides
 *                                           back and Zéro says `say[step]` (put too early) or `late[step]` (too late,
 *                                           else `say`); resolves when every stone holds its card, after `right`
 * `settle(act, args)` leaves at once what his finished gesture leaves. `stop()` → an empty scene.
 *
 * Handles for a walk: `[data-tl-scene="target"]` (data-tl-board, data-tl-mode, data-tl-flag-at, data-tl-placed),
 * `[data-tl-word=k]`, `[data-tl-flag]` (the flag in its holder), `[data-tl-goal=k]` (data-tl-miss), `[data-tl-card=k]`
 * (a card of the tray), `[data-tl-stone=n]` (data-tl-holds), `[data-tl-arrow]` (data-tl-land).
 *
 * The logic is `createTarget` (pure, no DOM) and the drawing `TargetView` (pure render): both are tested without a DOM.
 */
import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react';
import MathText from '../../../../lessons/common/components/MathText';
import './target.css';

const EMPTY = { board: null, flag: null, hits: {}, misses: {}, arrow: null, path: false, placed: {}, ticks: {}, notes: [], mode: null, sel: null, back: null, flying: false, still: true };
const NO_BOARDS = {};
const FLIGHT_MS = 800;
const defaultSleep = (ms) => new Promise((r) => setTimeout(r, ms));

// The geometry of the field, in scene pixels (the scene is 664 × 594).
export const TX = 473;
export const TY = 146;
export const R = 104;
const RINGS = [[58, -52], [-66, 42], [72, 40]];
const GRASS = [[-112, 282], [118, 284], [-150, 286]];

/** Where the arrow's tip lands for a goal of a board ('none': no goal at all → the grass). */
export function landing(board, at) {
  const goals = board?.goals ?? [];
  const g = goals.find((x) => x.key === at);
  const land = g?.land ?? 'grass';
  if (land === 'center') return { land, x: TX, y: TY };
  const same = goals.filter((x) => x.land === land);
  const i = g ? same.indexOf(g) : 0;
  if (land === 'ring') {
    const [dx, dy] = RINGS[i % RINGS.length];
    return { land, x: TX + dx, y: TY + dy };
  }
  const [dx, y] = GRASS[(g ? i : 0) % GRASS.length];
  return { land: 'grass', x: TX + dx, y };
}

/** The scene's logic: a state, the actions, the acts and his gestures. `onChange(state)` after every change. */
export function createTarget({ boards = {}, fx = () => {}, sleep = defaultSleep, onChange = () => {} } = {}) {
  let s = EMPTY;
  let pending = null;
  let gen = 0;
  let shots = 0;
  let backs = 0;
  const set = (p) => {
    s = { ...s, ...p };
    onChange(s);
  };
  const board = () => boards[s.board] ?? null;
  const steps = () => board()?.steps ?? [];
  const stoneOf = (key) => steps().findIndex((x) => x.key === key) + 1;
  const allPlaced = (placed) => steps().length > 0 && steps().every((x, i) => placed[i + 1] === x.key);
  const pause = (ms, args) => {
    set({ still: Boolean(args?.instant) });
    return args?.instant || !ms ? Promise.resolve() : sleep(ms);
  };
  const placedMap = (placed) => {
    const keys = placed === 'all' ? steps().map((x) => x.key) : (placed ?? []);
    return Object.fromEntries(keys.filter((k) => stoneOf(k)).map((k) => [stoneOf(k), k]));
  };
  const tickMap = (ticks) => {
    const ns = ticks === 'all' ? steps().map((_, i) => i + 1) : (ticks ?? []);
    return Object.fromEntries(ns.map((n) => [Number(n), true]));
  };
  const done = (p) => {
    pending = null;
    p.ctx?.zone?.(null);
    set({ mode: null, sel: null });
  };

  const actions = {
    show: (a) => {
      gen += 1;
      pending = null;
      s = { ...EMPTY, board: a.board ?? null };
      set({
        flag: a.flag ?? null,
        arrow: a.arrow ? { at: a.arrow, n: shots } : null,
        hits: Object.fromEntries((a.hits ?? []).map((k) => [k, 'hit'])),
        misses: Object.fromEntries((a.misses ?? []).map((k) => [k, true])),
        path: Boolean(a.path),
        placed: placedMap(a.placed),
        ticks: tickMap(a.ticks),
        notes: (a.notes ?? []).map((n) => ({ ...n })),
        still: true,
      });
      return Promise.resolve();
    },
    shoot: async (a) => {
      shots += 1;
      const at = a.at ?? 'none';
      set({ arrow: { at, n: shots } });
      if (a.instant) return pause(0, a);
      fx('up');
      await pause(FLIGHT_MS, a);
      fx(landing(board(), at).land === 'center' ? 'win' : 'down');
      return undefined;
    },
    plant: (a) => {
      set({ flag: a.at ?? null });
      if (!a.instant) fx('tap');
      return pause(400, a);
    },
    path: (a) => {
      set({ path: true });
      if (!a.instant) fx('up');
      return pause(600, a);
    },
    place: (a) => {
      const n = stoneOf(a.key);
      if (n) set({ placed: { ...s.placed, [n]: a.key } });
      if (n && !a.instant) fx('jot');
      return pause(400, a);
    },
    tick: (a) => {
      set({ ticks: { ...s.ticks, [Number(a.n)]: true } });
      if (!a.instant) fx('jot');
      return pause(300, a);
    },
    note: (a) => {
      set({ notes: [...s.notes, { text: String(a.text ?? ''), tone: a.tone ?? null }] });
      return pause(300, a);
    },
    strike: (a) => {
      set({ notes: s.notes.map((n) => ({ ...n, tone: 'struck' })) });
      return pause(450, a);
    },
    clear: () => stop(),
  };

  const acts = {
    spot: (a) => ({ kind: 'spot', left: new Set((a.good ?? []).filter((k) => s.hits[k] !== 'hit')) }),
    flag: () => ({ kind: 'flag' }),
    path: () => ({ kind: 'path' }),
  };

  function act(name, args = {}, ctx = {}) {
    if (!acts[name]) return Promise.resolve();
    return new Promise((resolve) => {
      const mode = acts[name](args);
      pending = { name, args, ctx, resolve, mode, gen };
      if (args.hint) ctx.zone?.({ kind: 'label', text: args.hint });
      const p = { mode: { kind: mode.kind }, sel: null, back: null };
      if (mode.kind === 'flag') p.flag = null;
      if (mode.kind === 'path') p.path = true;
      set(p);
      if ((mode.kind === 'spot' && !mode.left.size) || (mode.kind === 'path' && allPlaced(s.placed))) {
        done(pending);
        resolve();
      }
    });
  }

  function settle(name, args = {}) {
    pending = null;
    const next = { ...s, mode: null, sel: null, back: null, flying: false, still: true };
    if (name === 'spot') {
      next.hits = { ...s.hits };
      for (const k of args.good ?? []) next.hits[k] = 'hit';
    }
    if (name === 'flag') {
      next.flag = args.answer ?? null;
      next.arrow = { at: args.answer, n: shots };
    }
    if (name === 'path') {
      next.path = true;
      next.placed = placedMap('all');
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

  /** The flag lands on a goal: the arrow flies there, then the verdict of the world. */
  async function fly(p, at) {
    p.ctx.hush?.();
    shots += 1;
    set({ flag: at, sel: null, arrow: { at, n: shots }, flying: true, still: false });
    fx('up');
    await sleep(FLIGHT_MS);
    if (p.gen !== gen || pending !== p) return;
    const { land } = landing(board(), at);
    fx(land === 'center' ? 'win' : 'down');
    const line = p.args.say?.[at];
    if (at === p.args.answer) {
      set({ flying: false });
      done(p);
      if (line) await p.ctx.say?.(line, 'good');
      if (p.gen === gen) p.resolve();
      return;
    }
    // what is wrong with HIS goal stays on screen (the plate, the arrow); the flag comes back to its holder
    set({ flying: false, flag: null, misses: { ...s.misses, [at]: true } });
    if (line) p.ctx.say?.(line, 'bad');
  }

  function lay(p, key, n) {
    const right = stoneOf(key);
    if (!right || s.placed[n] || Object.values(s.placed).includes(key) || n < 1 || n > steps().length) return;
    p.ctx.hush?.();
    if (n === right) {
      const placed = { ...s.placed, [n]: key };
      set({ placed, sel: null, back: null, still: false });
      fx('jot');
      if (!allPlaced(placed)) return;
      done(p);
      (async () => {
        if (p.args.right) await p.ctx.say?.(p.args.right, 'good');
        else await sleep(500);
        if (p.gen === gen) p.resolve();
      })();
      return;
    }
    backs += 1;
    set({ sel: null, back: { key, n: backs }, still: false });
    fx('down');
    const line = n < right ? p.args.say?.[key] : (p.args.late?.[key] ?? p.args.say?.[key]);
    if (line) p.ctx.say?.(line, 'bad');
  }

  const gesture = {
    /** He takes the flag or a card: his gesture cuts what Zéro was saying. */
    grab: () => pending?.ctx.hush?.(),
    /** A tap on the flag or on a card selects it (tap, then tap where it goes). */
    pick: (what) => {
      const p = pending;
      if (!p) return;
      if (p.mode.kind === 'flag' && what === 'flag' && !s.flying && !s.flag) set({ sel: s.sel === 'flag' ? null : 'flag', still: false });
      if (p.mode.kind === 'path' && what !== 'flag' && stoneOf(what) && !Object.values(s.placed).includes(what)) set({ sel: s.sel === what ? null : what, back: null, still: false });
    },
    /** What he holds is let go on a goal plate (flag) or a stone (card). */
    drop: (what, where) => {
      const p = pending;
      if (!p) return;
      if (p.mode.kind === 'flag' && what === 'flag') {
        const goal = board()?.goals?.find((g) => g.key === where);
        if (!goal || s.misses[where] || s.flying || s.flag) return;
        fly(p, where);
      } else if (p.mode.kind === 'path' && what !== 'flag') lay(p, what, Number(where));
    },
    /** A tap on a plate or a stone: what he selected goes there. */
    to: (where) => {
      if (s.sel) gesture.drop(s.sel, where);
    },
    word: async (k) => {
      const p = pending;
      if (p?.mode.kind !== 'spot' || s.hits[k] === 'hit') return;
      const line = p.args.say?.[k];
      p.ctx.hush?.();
      if (p.mode.left.has(k)) {
        p.mode.left.delete(k);
        set({ hits: { ...s.hits, [k]: 'hit' }, still: false });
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
      set({ hits: { ...s.hits, [k]: 'miss' }, still: false });
      await p.ctx.say?.(line, 'bad');
      if (p.gen === gen && s.hits[k] === 'miss') set({ hits: { ...s.hits, [k]: undefined } });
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

/** A text of the card: maths and words to touch. */
function Rich({ text, hits, mode, onWord }) {
  const out = [];
  const re = /\[\[([a-z0-9]+)\|([^\]]+)\]\]/g;
  let last = 0;
  let m;
  let i = 0;
  const src = String(text ?? '');
  while ((m = re.exec(src))) {
    if (m.index > last) out.push(<MathText key={i++}>{src.slice(last, m.index)}</MathText>);
    const k = m[1];
    const st = hits?.[k];
    const can = mode?.kind === 'spot' && st !== 'hit';
    out.push(
      <span key={i++} className={['tlp-tg-w', can && 'can', st].filter(Boolean).join(' ')} data-tl-word={k} onClick={can ? () => onWord?.(k) : undefined}>
        <MathText>{m[2]}</MathText>
      </span>,
    );
    last = re.lastIndex;
  }
  if (last < src.length) out.push(<MathText key={i++}>{src.slice(last)}</MathText>);
  return <>{out}</>;
}

function FlagIcon({ size = 30 }) {
  return (
    <svg className="tlp-tg-flagi" width={size} height={size} viewBox="0 0 30 30" aria-hidden="true">
      <path d="M7 3v25" stroke="#16203d" strokeWidth="3" strokeLinecap="round" />
      <path d="M8.5 4h15l-4 5.5 4 5.5h-15z" fill="#e86fa3" stroke="#16203d" strokeWidth="2" strokeLinejoin="round" />
    </svg>
  );
}

/** Where stone n sits (n = 1 at the bottom, the path climbs to the planted goal). */
export function stoneBox(n, count) {
  return { top: 344 + (count - n) * 58, left: 296 + (n % 2 ? 0 : 40), width: 314, height: 48 };
}

function Field({ b, state }) {
  const arrow = state.arrow ? landing(b, state.arrow.at) : null;
  const count = b.steps?.length ?? 0;
  const pts = state.path ? Array.from({ length: count }, (_, i) => stoneBox(i + 1, count)).map((r) => `${r.left + r.width / 2},${r.top + r.height / 2}`) : [];
  return (
    <svg className="tlp-tg-field" viewBox="0 0 664 594" width="664" height="594" aria-hidden="true">
      <rect x="282" y="0" width="382" height="594" rx="26" className="sky" />
      <path d={`M282 ${TY + R + 4}H664V594H282z`} className="lawn" />
      <g className="stand">
        <path d={`M${TX - 50} ${TY + 70}L${TX - 70} ${TY + R + 34}M${TX + 50} ${TY + 70}L${TX + 70} ${TY + R + 34}`} />
      </g>
      <g className={`tlp-tg-target${arrow?.land === 'center' ? ' hit' : ''}`}>
        <circle cx={TX} cy={TY} r={R} className="r0" />
        <circle cx={TX} cy={TY} r={R * 0.75} className="r1" />
        <circle cx={TX} cy={TY} r={R * 0.5} className="r2" />
        <circle cx={TX} cy={TY} r={R * 0.25} className="r3" />
      </g>
      <g className="tufts">
        {[300, 340, 395, 560, 610, 645].map((x) => (
          <path key={x} d={`M${x} ${TY + R + 34}l4 -12l3 12l4 -9l2 9`} />
        ))}
      </g>
      {pts.length > 0 && <polyline className="trail" points={[...pts, `${TX},312`].join(' ')} />}
      {arrow && (
        <g key={state.arrow.n} transform={`translate(${arrow.x} ${arrow.y})`} data-tl-arrow={state.arrow.at} data-tl-land={arrow.land}>
          <g className="tlp-tg-arrow">
            <path d="M0 0L66 -18" className="shaft" />
            <path d="M0 0L13 -9L10 2z" className="tip" />
            <path d="M58 -16l12 -10l4 4zM60 -15l14 2l-2 5z" className="feath" />
          </g>
        </g>
      )}
    </svg>
  );
}

/** The scene, drawn from a state. `on`: { word(k), grab(what, event), to(where) }; `ghost`: what he drags, where. */
export function TargetView({ boards = {}, state, on = {}, rootRef, ghost = null }) {
  const b = state.board ? boards[state.board] : null;
  const mode = state.mode;
  const count = b?.steps?.length ?? 0;
  const cls = ['tlp-tg', state.still && 'tlp-tg-still', mode && `is-${mode.kind}`, state.sel && 'has-sel', ghost && 'is-dragging'].filter(Boolean).join(' ');
  const placedKeys = new Set(Object.values(state.placed));
  const tray = b ? (b.tray ?? (b.steps ?? []).map((x) => x.key)).filter((k) => !placedKeys.has(k)) : [];
  const stepText = (k) => b?.steps?.find((x) => x.key === k)?.text ?? '';
  const planted = b?.goals?.find((g) => g.key === state.flag);
  return (
    <div className={cls} ref={rootRef} data-tl-scene="target" data-tl-board={state.board ?? ''} data-tl-mode={mode?.kind ?? ''} data-tl-flag-at={state.flag ?? ''} data-tl-placed={placedKeys.size}>
      {b && (
        <>
          <Field b={b} state={state} />
          <section className="tlp-tg-card">
            <h2>{b.title}</h2>
            {(b.facts ?? []).map((f, i) => (
              <p key={i} className="fact"><Rich text={f} hits={state.hits} mode={mode} onWord={on.word} /></p>
            ))}
            <p className="q"><Rich text={b.question} hits={state.hits} mode={mode} onWord={on.word} /></p>
            {state.path && tray.length > 0 && (
              <div className="tlp-tg-tray">
                {tray.map((k) => (
                  <button
                    key={state.back?.key === k ? `${k}-${state.back.n}` : k}
                    type="button"
                    className={['tlp-tg-step', mode?.kind === 'path' && 'can', state.sel === k && 'sel', state.back?.key === k && 'back'].filter(Boolean).join(' ')}
                    data-tl-card={k}
                    data-back={state.back?.key === k ? state.back.n : undefined}
                    onPointerDown={mode?.kind === 'path' ? (e) => on.grab?.(k, e) : undefined}
                  >
                    <MathText>{stepText(k)}</MathText>
                  </button>
                ))}
              </div>
            )}
            {state.notes.length > 0 && (
              <div className="tlp-tg-notes">
                {state.notes.map((n, i) => (
                  <div key={i} className={n.tone === 'ok' ? 'ok' : n.tone === 'struck' ? 'x' : undefined} data-tl-note={i}>
                    <MathText>{n.text}</MathText>
                  </div>
                ))}
              </div>
            )}
          </section>

          {!state.path && (
            <div className="tlp-tg-goals">
              {(b.goals ?? []).map((g) => {
                const miss = Boolean(state.misses[g.key]);
                const can = mode?.kind === 'flag' && !miss && !state.flag && !state.flying;
                const gc = ['tlp-tg-goal', can && 'can', miss && 'miss', state.flag === g.key && 'flagged'].filter(Boolean).join(' ');
                return (
                  <button key={g.key} type="button" className={gc} data-tl-goal={g.key} data-tl-miss={miss ? '1' : '0'} onClick={can ? () => on.to?.(g.key) : undefined}>
                    <i>{state.flag === g.key && <FlagIcon size={26} />}</i>
                    <span><MathText>{g.text}</MathText></span>
                  </button>
                );
              })}
            </div>
          )}
          {!state.path && (
            <div className="tlp-tg-holder">
              <span className="lbl">{state.flag ? 'Le drapeau est planté.' : 'Ton drapeau :'}</span>
              {!state.flag && (
                <button
                  type="button"
                  className={['tlp-tg-flag', mode?.kind === 'flag' && !state.flying && 'can', state.sel === 'flag' && 'sel', ghost?.what === 'flag' && 'lifted'].filter(Boolean).join(' ')}
                  data-tl-flag
                  onPointerDown={mode?.kind === 'flag' ? (e) => on.grab?.('flag', e) : undefined}
                >
                  <FlagIcon />
                  <b>but</b>
                </button>
              )}
            </div>
          )}

          {state.path && (
            <div className="tlp-tg-path">
              <div className="tlp-tg-banner" data-tl-banner>
                <FlagIcon size={26} />
                <span><MathText>{planted?.text ?? ''}</MathText></span>
              </div>
              {Array.from({ length: count }, (_, i) => i + 1).map((n) => {
                const k = state.placed[n];
                const box = stoneBox(n, count);
                const can = mode?.kind === 'path' && !k;
                return (
                  <div
                    key={n}
                    className={['tlp-tg-stone', k && 'full', can && 'can', state.ticks[n] && 'done'].filter(Boolean).join(' ')}
                    style={box}
                    data-tl-stone={n}
                    data-tl-holds={k ?? ''}
                    onClick={can ? () => on.to?.(n) : undefined}
                  >
                    <b>{n}</b>
                    {k ? <span className="txt"><MathText>{stepText(k)}</MathText></span> : <span className="empty">{n === 1 ? 'départ' : ''}</span>}
                    {state.ticks[n] && <em>✓</em>}
                  </div>
                );
              })}
            </div>
          )}

          {ghost && (
            <div className={`tlp-tg-ghost ${ghost.what === 'flag' ? 'flag' : 'card'}`} style={{ left: ghost.x, top: ghost.y }} aria-hidden="true">
              {ghost.what === 'flag' ? (
                <>
                  <FlagIcon />
                  <b>but</b>
                </>
              ) : (
                <MathText>{stepText(ghost.what)}</MathText>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}

export const Scene = forwardRef(function TargetScene({ props, fx }, ref) {
  const boards = props?.boards ?? NO_BOARDS;
  const [state, setState] = useState(EMPTY);
  const fxRef = useRef(fx);
  fxRef.current = fx;
  const engine = useMemo(() => createTarget({ boards, fx: (n) => fxRef.current?.(n), onChange: setState }), [boards]);
  const rootRef = useRef(null);
  const [ghost, setGhost] = useState(null);
  const drag = useRef(null);
  useEffect(() => () => drag.current?.end(), []);

  /** He presses the flag or a card: a drag (let go on a plate or a stone), or a tap (then a tap where it goes). */
  const grab = (what, e) => {
    e.preventDefault();
    engine.gesture.grab();
    const root = rootRef.current;
    const rect = root?.getBoundingClientRect();
    const k = root && root.offsetWidth ? rect.width / root.offsetWidth : 1;
    const K = Number.isFinite(k) && k > 0 ? k : 1;
    const at = (ev) => ({ x: (ev.clientX - (rect?.left ?? 0)) / K, y: (ev.clientY - (rect?.top ?? 0)) / K });
    const x0 = e.clientX;
    const y0 = e.clientY;
    let moved = false;
    const move = (ev) => {
      if (!moved && Math.hypot(ev.clientX - x0, ev.clientY - y0) < 6) return;
      moved = true;
      setGhost({ what, ...at(ev) });
    };
    const up = (ev) => {
      end();
      if (!moved) {
        engine.gesture.pick(what);
        return;
      }
      const el = typeof document !== 'undefined' ? document.elementFromPoint(ev.clientX, ev.clientY) : null;
      const goal = el?.closest?.('[data-tl-goal]')?.getAttribute('data-tl-goal');
      const stone = el?.closest?.('[data-tl-stone]')?.getAttribute('data-tl-stone');
      if (what === 'flag' && goal) engine.gesture.drop('flag', goal);
      if (what !== 'flag' && stone) engine.gesture.drop(what, stone);
    };
    const end = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      drag.current = null;
      setGhost(null);
    };
    drag.current?.end();
    drag.current = { end };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
  };

  useImperativeHandle(ref, () => ({
    do: (name, args = {}) => engine.do(name, args),
    act: (name, args = {}, ctx = {}) => engine.act(name, args, ctx),
    settle: (name, args = {}) => engine.settle(name, args),
    stop: () => engine.stop(),
  }));

  return <TargetView boards={boards} state={state} rootRef={rootRef} ghost={ghost} on={{ word: engine.gesture.word, grab, to: engine.gesture.to }} />;
});
