/**
 * THE SCENE FAMILY « ferry » (THINKING_LAB.md « Voiced challenges ») — a river seen from above, the starting bank at
 * the bottom, the other bank at the top, a small boat that crosses between them with its rower (Inès) and AT MOST one
 * thing. Left alone on a bank (the rower gone), an eater eats what it eats: the scene shows it, says what is wrong
 * with HIS crossing and undoes that crossing — never the solution. A counter counts the crossings, there and back.
 * The scene draws ONLY in the box x 18–414, y 76–716 of the 1366 × 732 stage (the box of « tariffs »); Zéro, his
 * bubble, the statement, the answer, the keys, Sophie, her notebook and the zone belong to the shell. The sandbox card
 * sits where the shell keeps it free (the « play » slot under the statement).
 *
 * Settings (`voiced.scene.props`): who (the rower, « Inès »), things ([{ key, label }], default renard · poule · grain),
 * eats ([[eater, eaten]], default renard → poule, poule → grain). A thing is drawn by its key (renard, poule, grain);
 * another key is a labelled crate.
 *
 * Actions — `do(name, args)` → a promise; every one accepts `instant: true`; an unknown name resolves quietly:
 *   reset  { side = 0, far = [], count = 0 }   the boat on that bank (0 start, 1 other), the things named in `far` on the
 *                                               other bank, the rest at the start, the counter at `count`
 *   load   { what }                             a thing of the boat's bank hops into the boat
 *   unload                                      the thing in the boat goes back onto its bank
 *   cross  { what?, demo? }                     (load `what`, then) the boat crosses; a forbidden pair left behind is
 *                                               shown, then that crossing is undone (`demo`: the telling of what a
 *                                               crossing is — no pair is looked at)
 *   warn   { eater, eaten }                     the telling: the rower looks away and `eater` goes for `eaten` on the
 *                                               boat's bank, ~2 s, then all is calm again (instant: nothing)
 *   hop                                         the three things hop one after the other (instant: nothing)
 *   mark   { what: 'boat' | 'count' | 'rules' | <thing>, on }   that thing pulses
 *   data   { n }                                1 the boat's sign « Inès + 1 chose », 2 the sign « Qui mange qui ? »
 * Acts — `act(name, args, ctx)` → resolves when HE has done it. His gesture: he DRAGS a thing into the boat (or taps
 * it; a tap on the thing in the boat puts it back), then presses « Traverser ». « Recommencer » puts back the state the
 * act started from.
 *   cross  { want, right, say: { <thing> | none: lineId }, wrong? }   one crossing is asked. With `want` aboard (a
 *          thing's key, or 'none' for an empty boat): the crossing stays, `right` is said, it resolves — unless that
 *          crossing leaves a forbidden pair: then the pair is shown, `right` is said to its end (the scene REFUTES an
 *          idea he was asked to run), the crossing is undone, and it resolves. Anything else: the crossing is played,
 *          a forbidden pair is shown, `say[his cargo]` (else `wrong`) is said, the crossing is undone; he tries again.
 *   free   { answer, right, high, say: { <eater><eaten>: lineId }, wrong? }   he plays freely until everything and the
 *          rower are across. A forbidden pair: its line, the crossing undone. Everything across in `answer`
 *          crossings: `right`, resolves. In more: `high`, and the act's first state comes back.
 * `settle(act, args)` leaves at once what his finished gesture leaves (cross: the wanted crossing when it is safe;
 * free: everything across, the counter at `answer`). `stop()` → everything at the start, counter 0, marks off.
 * The sandbox (`voiced.search.sandbox`: { crossings, title, done, say: { <eater><eaten>: lineId } }) lets him make
 * `crossings` crossings himself with the same hand, the same dangers and the same undo; then `done` is said.
 *
 * Handles for a walk: `[data-tl-scene="ferry"]` (data-tl-side, data-tl-count, data-tl-cargo, data-tl-mode,
 * data-tl-danger « eater-eaten » or « », data-tl-busy, data-tl-over), `[data-tl-thing=<key>]` (data-tl-at 0 | 1 | boat),
 * `[data-tl-boat]`, `[data-tl-shore=0|1]` (the banks, where a dragged thing may be dropped), `[data-tl-go]`
 * (« Traverser »), `[data-tl-restart]` (« Recommencer »), `[data-tl-sandbox]`.
 *
 * The logic is `createFerry` (pure, no DOM) and the rules `crossingOutcome` / `dangerOn`: both tested without a DOM.
 */
import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import './ferry.css';

const SAIL_MS = 1100;
const DANGER_MS = 1700;
const realSleep = (ms) => new Promise((r) => setTimeout(r, ms));

const THINGS = [
  { key: 'renard', label: 'le renard' },
  { key: 'poule', label: 'la poule' },
  { key: 'grain', label: 'le grain' },
];
const EATS = [
  ['renard', 'poule'],
  ['poule', 'grain'],
];

/** The settings of the scene, read once. */
export function ferryNumbers(props = {}) {
  const things = Array.isArray(props.things) && props.things.length ? props.things.map((t) => ({ key: String(t.key), label: String(t.label ?? t.key) })) : THINGS;
  const eats = Array.isArray(props.eats) && props.eats.length ? props.eats.map(([a, b]) => [String(a), String(b)]) : EATS;
  return { who: String(props.who ?? 'Inès'), things, eats };
}

/** The forbidden pair left on `bank` when the rower is on `side` (null when she is there, or when all is calm). */
export function dangerOn({ side, at }, bank, eats = EATS) {
  if (side === bank) return null;
  for (const [eater, eaten] of eats) if (at[eater] === bank && at[eaten] === bank) return { bank, eater, eaten };
  return null;
}

/** One crossing from a state, with `cargo` (a key on the rower's bank, or null): the next state and the danger left. */
export function crossingOutcome({ side, at }, cargo, eats = EATS) {
  const to = { ...at };
  if (cargo) to[cargo] = 1 - side;
  const next = { side: 1 - side, at: to };
  return { next, danger: dangerOn(next, side, eats) };
}

export function createFerry({ props, onChange = () => {}, fx = () => {}, sleep = realSleep }) {
  const k = ferryNumbers(props);
  const keys = k.things.map((t) => t.key);
  const startAt = () => Object.fromEntries(keys.map((key) => [key, 0]));
  const s = { side: 0, at: startAt(), cargo: null, count: 0, moving: false, danger: null, away: false, data: 0, marks: {}, mode: null, busy: false, hop: null, refuse: null, gen: 0 };
  let act = null; // { kind, args, ctx, resolve, start }
  let sandbox = null; // { cfg, talk, hush }

  const over = () => s.side === 1 && keys.every((key) => s.at[key] === 1);
  const view = () => ({ ...s, at: { ...s.at }, marks: { ...s.marks }, over: over(), interactive: Boolean(s.mode) || Boolean(sandbox) });
  const emit = () => onChange(view());
  const pause = (ms, instant) => (instant ? Promise.resolve() : sleep(ms));
  const snap = () => ({ side: s.side, at: { ...s.at }, count: s.count });
  const restore = (x) => {
    s.side = x.side;
    s.at = { ...x.at };
    s.count = x.count;
    s.cargo = null;
    s.danger = null;
    s.away = false;
  };

  function load(key, { quiet = false } = {}) {
    if (!keys.includes(key)) return false;
    if (s.at[key] !== s.side) {
      // On the other bank: the boat is not there. It shakes, and nothing moves.
      s.refuse = key;
      emit();
      if (!quiet) fx('tap');
      return false;
    }
    s.cargo = key;
    s.hop = key;
    s.refuse = null;
    emit();
    if (!quiet) fx('up');
    return true;
  }

  function unload() {
    if (!s.cargo) return;
    s.hop = s.cargo;
    s.cargo = null;
    emit();
  }

  /** The boat crosses with what it holds. Resolves { from, cargo, danger } on arrival, or { stale } after a reset. */
  async function sail({ instant = false, demo = false } = {}) {
    const from = snap();
    const cargo = s.cargo;
    const { gen } = s;
    const { next, danger: left } = crossingOutcome({ side: s.side, at: s.at }, cargo, k.eats);
    const danger = demo ? null : left;
    s.side = next.side;
    s.at = next.at;
    s.count += 1;
    s.moving = !instant;
    s.danger = null;
    s.refuse = null;
    emit();
    if (!instant) fx('down');
    await pause(SAIL_MS, instant);
    if (gen !== s.gen) return { stale: true };
    s.moving = false;
    s.cargo = null; // on arrival, the thing steps onto its new bank
    s.danger = danger;
    emit();
    return { from, cargo: cargo ?? 'none', danger };
  }

  /** The crossing that left a forbidden pair is undone: the boat sails back, the counter too. */
  async function undo(from, { instant = false } = {}) {
    const { gen } = s;
    await pause(DANGER_MS, instant);
    if (gen !== s.gen) return false;
    restore(from);
    s.moving = !instant;
    emit();
    await pause(SAIL_MS * 0.8, instant);
    if (gen !== s.gen) return false;
    s.moving = false;
    emit();
    return true;
  }

  const actions = {
    reset: ({ side = 0, far = [], count = 0 } = {}) => {
      s.gen += 1;
      const at = startAt();
      for (const key of Array.isArray(far) ? far : []) if (key in at) at[key] = 1;
      restore({ side: Number(side) === 1 ? 1 : 0, at, count: Math.max(0, Number(count) || 0) });
      s.moving = false;
      s.busy = false;
      s.hop = null;
      s.refuse = null;
      emit();
      return Promise.resolve();
    },
    load: async ({ what, instant = false } = {}) => {
      if (load(String(what), { quiet: instant })) await pause(450, instant);
    },
    unload: async ({ instant = false } = {}) => {
      unload();
      await pause(300, instant);
    },
    cross: async ({ what, demo = false, instant = false } = {}) => {
      if (what && what !== 'none') load(String(what), { quiet: instant });
      if (what && !instant) await pause(450);
      const r = await sail({ instant, demo: Boolean(demo) });
      if (!r.stale && r.danger) await undo(r.from, { instant });
    },
    warn: async ({ eater, eaten, instant = false } = {}) => {
      if (instant) return;
      const { gen } = s;
      s.away = true;
      s.danger = { bank: s.side, eater: String(eater), eaten: String(eaten) };
      emit();
      await sleep(2000);
      if (gen !== s.gen) return;
      s.away = false;
      s.danger = null;
      emit();
    },
    hop: async ({ instant = false } = {}) => {
      if (instant) return;
      for (const key of keys) {
        s.hop = key;
        emit();
        fx('tap');
        await sleep(380);
      }
      s.hop = null;
      emit();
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
  };

  const LABEL = 'Glisse une chose dans la barque (ou touche-la), puis appuie sur « Traverser ».';
  const begin = (kind) => (args = {}, ctx = {}) =>
    new Promise((resolve) => {
      act = { kind, args, ctx, resolve, start: snap() };
      s.mode = kind;
      s.busy = false;
      ctx.zone?.({ kind: 'label', text: args.hint ?? LABEL });
      emit();
    });

  const finish = (a) => {
    if (act !== a) return;
    act = null;
    s.mode = null;
    s.busy = false;
    emit();
    a.resolve();
  };

  async function playAct(a) {
    const { args, ctx } = a;
    ctx.hush?.(); // his gesture cuts what was being said
    s.busy = true;
    emit();
    const r = await sail();
    if (r.stale || act !== a) return;
    if (a.kind === 'cross') {
      const right = r.cargo === String(args.want ?? 'none');
      if (right && !r.danger) {
        s.busy = false;
        emit();
        await ctx.say?.(args.right, 'good');
        return finish(a);
      }
      if (right) {
        // The idea he was asked to run fails in front of him: heard to its end, then undone.
        await ctx.say?.(args.right, 'good');
        if (act !== a) return;
        await undo(r.from);
        return finish(a);
      }
      ctx.say?.(args.say?.[r.cargo] ?? args.wrong, 'bad');
      if (!(await undo(r.from)) || act !== a) return;
      s.busy = false;
      return emit();
    }
    // free
    if (r.danger) {
      ctx.say?.(args.say?.[`${r.danger.eater}${r.danger.eaten}`] ?? args.wrong, 'bad');
      if (!(await undo(r.from)) || act !== a) return;
      s.busy = false;
      return emit();
    }
    if (over()) {
      if (s.count === Number(args.answer)) {
        s.busy = false;
        emit();
        fx('win');
        await ctx.say?.(args.right, 'good');
        return finish(a);
      }
      ctx.say?.(args.high ?? args.wrong, 'bad');
      const { gen } = s;
      await pause(DANGER_MS);
      if (gen !== s.gen || act !== a) return;
      restore(a.start);
    }
    s.busy = false;
    emit();
  }

  async function playSandbox(sb) {
    const max = Number(sb.cfg?.crossings ?? 2);
    if (s.count >= max) return;
    sb.hush?.();
    s.busy = true;
    emit();
    const r = await sail();
    if (r.stale) return;
    if (r.danger) {
      sb.talk?.(sb.cfg?.say?.[`${r.danger.eater}${r.danger.eaten}`]);
      if (!(await undo(r.from))) return;
      s.busy = false;
      return emit();
    }
    s.busy = false;
    emit();
    if (s.count >= max && sb.cfg?.done) sb.talk?.(sb.cfg.done);
  }

  const canTouch = () => (Boolean(s.mode) || Boolean(sandbox)) && !s.busy && !s.moving && !s.danger;
  const sandboxFull = () => !s.mode && sandbox && s.count >= Number(sandbox.cfg?.crossings ?? 2);

  return {
    numbers: k,
    view,
    /** He taps a thing: into the boat, or back onto its bank when it is the boat's. */
    tap: (key) => {
      if (!canTouch() || sandboxFull()) return;
      if (s.cargo === key) {
        unload();
        fx('tap');
      } else load(key);
    },
    /** He lets a dragged thing go: on the boat, or on a bank. */
    drop: (key, where) => {
      if (!canTouch() || sandboxFull()) return;
      if (where === 'boat' && s.cargo !== key) load(key);
      else if (where !== 'boat' && s.cargo === key) {
        unload();
        fx('tap');
      }
    },
    /** « Traverser ». */
    go: () => {
      if (!canTouch()) return Promise.resolve();
      if (act) return playAct(act);
      if (sandbox) return playSandbox(sandbox);
      return Promise.resolve();
    },
    /** « Recommencer »: the act's first state, or (sandbox) the start. */
    restart: () => {
      if (s.busy || s.moving) return;
      s.gen += 1;
      restore(act ? act.start : { side: 0, at: startAt(), count: 0 });
      s.refuse = null;
      emit();
      fx('tap');
    },
    setSandbox: (cfg, talk, hush) => {
      sandbox = cfg ? { cfg, talk, hush } : null;
      emit();
    },
    do: (name, args = {}) => (actions[name] ? Promise.resolve(actions[name](args ?? {})) : Promise.resolve()),
    act: (name, args, ctx) => (name === 'cross' || name === 'free' ? begin(name)(args ?? {}, ctx ?? {}) : Promise.resolve()),
    settle: (name, args = {}) => {
      s.gen += 1;
      act = null;
      s.mode = null;
      s.busy = false;
      s.moving = false;
      s.danger = null;
      s.cargo = null;
      if (name === 'cross') {
        const want = String(args.want ?? 'none');
        const cargo = want === 'none' ? null : want;
        if (!cargo || s.at[cargo] === s.side) {
          const { next, danger } = crossingOutcome({ side: s.side, at: s.at }, cargo, k.eats);
          if (!danger) {
            s.side = next.side;
            s.at = next.at;
            s.count += 1;
          }
        }
      }
      if (name === 'free') {
        s.side = 1;
        for (const key of keys) s.at[key] = 1;
        s.count = Number(args.answer) || s.count;
      }
      emit();
      return Promise.resolve();
    },
    stop: () => {
      s.gen += 1;
      act = null;
      s.mode = null;
      s.busy = false;
      s.moving = false;
      s.marks = {};
      s.hop = null;
      s.refuse = null;
      restore({ side: 0, at: startAt(), count: 0 });
      emit();
      return Promise.resolve();
    },
    dispose: () => {
      s.gen += 1;
      act = null;
      sandbox = null;
    },
  };
}

// ── the drawing ──────────────────────────────────────────────────────────────────────────────────────────────────
const VW = 396;
const VH = 640;
const SHORE_Y = [505, 132]; // a thing's centre on the start bank, on the other bank
const BOAT_Y = [400, 226]; // the boat's centre at the start dock, at the other dock
const SLOT_X = [76, 198, 320];
const plural = (n) => `${n} traversée${n > 1 ? 's' : ''}`;

/** A thing, drawn around (0, 0), about 64 px wide. */
function Thing({ name, label }) {
  if (name === 'renard')
    return (
      <g>
        <path d="M18 10q22-4 20-24-8 14-22 12z" fill="#f2a65a" stroke="#16203d" strokeWidth="2.5" strokeLinejoin="round" />
        <path d="M32-12q6-2 6-8" stroke="#fff" strokeWidth="5" strokeLinecap="round" fill="none" />
        <ellipse cx="2" cy="10" rx="20" ry="13" fill="#f2a65a" stroke="#16203d" strokeWidth="2.5" />
        <path d="M-6 22v6M10 22v6" stroke="#16203d" strokeWidth="4" strokeLinecap="round" />
        <path d="M-30-6l10-20 6 14 8-14 4 20q-2 14-14 16t-14-16z" fill="#f2a65a" stroke="#16203d" strokeWidth="2.5" strokeLinejoin="round" />
        <path d="M-22 4q6 6 12 0" fill="#fff" stroke="#16203d" strokeWidth="2" />
        <circle cx="-21" cy="-6" r="2" fill="#16203d" />
        <circle cx="-11" cy="-6" r="2" fill="#16203d" />
        <circle cx="-16" cy="2" r="2.4" fill="#16203d" />
        <title>{label}</title>
      </g>
    );
  if (name === 'poule')
    return (
      <g>
        <path d="M-4-22q4-10 10-2 6-8 8 4" fill="#e86f6f" stroke="#16203d" strokeWidth="2" strokeLinejoin="round" />
        <path d="M-22 2q0-22 22-22 16 0 18 14l2 8q4 20-20 24-22 0-22-24z" fill="#fff" stroke="#16203d" strokeWidth="2.5" />
        <path d="M18-6l12 4-12 4z" fill="#ffd25e" stroke="#16203d" strokeWidth="2" strokeLinejoin="round" />
        <path d="M-20 0q-12-10-8 10" fill="#fff" stroke="#16203d" strokeWidth="2.5" />
        <path d="M-8 6q8 8 16 0" fill="none" stroke="#cfd7f6" strokeWidth="3" strokeLinecap="round" />
        <circle cx="10" cy="-8" r="2.2" fill="#16203d" />
        <path d="M-4 26v6M6 26v6" stroke="#f2b84b" strokeWidth="3.5" strokeLinecap="round" />
        <title>{label}</title>
      </g>
    );
  if (name === 'grain')
    return (
      <g>
        <path d="M-20 28q-8-30 6-44h28q14 14 6 44z" fill="#f3dfb3" stroke="#16203d" strokeWidth="2.5" strokeLinejoin="round" />
        <path d="M-14-16q14 6 28 0" stroke="#3b6cf6" strokeWidth="3.5" fill="none" strokeLinecap="round" />
        <path d="M-10-18q-4-10 4-8M10-18q4-10-4-8" stroke="#16203d" strokeWidth="2" fill="#f3dfb3" />
        <text x="0" y="12" textAnchor="middle" fontSize="11" fontWeight="700" fill="#7a5a1e">GRAIN</text>
        <circle cx="-26" cy="26" r="2.4" fill="#e0b24a" />
        <circle cx="26" cy="24" r="2.4" fill="#e0b24a" />
        <title>{label}</title>
      </g>
    );
  return (
    <g>
      <rect x="-22" y="-18" width="44" height="40" rx="6" fill="#d8e3ff" stroke="#3b6cf6" strokeWidth="2.5" />
      <text x="0" y="8" textAnchor="middle" fontSize="11" fontWeight="700" fill="#16203d">{label}</text>
    </g>
  );
}

/** The rower, drawn seated around (0, 0). */
function Rower({ away }) {
  return (
    <g className={`tlp-fy-ines${away ? ' is-away' : ''}`}>
      <rect x="-12" y="-10" width="24" height="26" rx="9" fill="#7a6ff0" stroke="#16203d" strokeWidth="2.5" />
      <circle cx="0" cy="-20" r="11" fill="#ffdcc6" stroke="#16203d" strokeWidth="2.5" />
      <path d="M-20-24q20-14 40 0q-4 4-20 4t-20-4z" fill="#ffd25e" stroke="#16203d" strokeWidth="2.5" strokeLinejoin="round" />
      <circle cx="-4" cy="-18" r="1.7" fill="#16203d" />
      <circle cx="4" cy="-18" r="1.7" fill="#16203d" />
      <path d="M-26 14l40-18" stroke="#a5743a" strokeWidth="4" strokeLinecap="round" />
    </g>
  );
}

export function FerryView({ numbers, view: v, rootRef, ghost, on = {} }) {
  const { things, who } = numbers;
  const slot = Object.fromEntries(things.map((t, i) => [t.key, SLOT_X[i] ?? 60 + i * 90]));
  const label = Object.fromEntries(things.map((t) => [t.key, t.label]));
  const danger = v.danger;
  const eaterName = danger ? String(label[danger.eater] ?? danger.eater) : '';
  const pairText = danger ? `${eaterName.charAt(0).toUpperCase()}${eaterName.slice(1)} mange ${label[danger.eaten] ?? danger.eaten} !` : '';
  const touch = v.interactive && !v.busy && !v.moving && !danger;
  const cls = (key) =>
    [
      'tlp-fy-thing',
      touch && 'is-touch',
      v.hop === key && 'is-hop',
      v.refuse === key && 'is-refused',
      danger?.eater === key && 'is-eating',
      danger?.eaten === key && 'is-eaten',
      v.marks[key] && 'is-marked',
    ]
      .filter(Boolean)
      .join(' ');
  const grab = (key) => (touch ? (e) => on.grab?.(key, e) : undefined);
  const boatY = BOAT_Y[v.side];

  return (
    <svg ref={rootRef} viewBox={`0 0 ${VW} ${VH}`} aria-hidden="true">
      {/* the other bank */}
      <g data-tl-shore="1">
        <rect x="0" y="0" width={VW} height="200" fill="#e3f3d6" />
        <path d="M0 196q40-10 80 0t80 0 80 0 80 0 76 0v8H0z" fill="#cfe7bd" />
        <g opacity=".55"><circle cx="30" cy="70" r="6" fill="#ffd25e" /><circle cx="366" cy="84" r="5" fill="#e86fa3" /><circle cx="280" cy="60" r="4" fill="#ffd25e" /></g>
        <text x={VW - 14} y="182" textAnchor="end" className="tlp-fy-shorelbl">l’autre rive</text>
      </g>
      {/* the river */}
      <rect x="0" y="200" width={VW} height="232" fill="#d6ebfb" />
      <g className="tlp-fy-waves" stroke="#b5d6f3" strokeWidth="3" fill="none" strokeLinecap="round">
        <path d="M150 250q10-6 20 0t20 0" />
        <path d="M290 300q10-6 20 0t20 0" />
        <path d="M200 380q10-6 20 0t20 0" />
        <path d="M300 400q10-6 20 0t20 0" />
      </g>
      {/* the start bank */}
      <g data-tl-shore="0">
        <path d="M0 432q40 10 80 0t80 0 80 0 80 0 76 0V640H0z" fill="#e3f3d6" />
        <path d="M0 428q40 10 80 0t80 0 80 0 80 0 76 0v8q-38 10-76 0t-80 0-80 0-80 0-80 0z" fill="#cfe7bd" />
        <text x={VW - 14} y="572" textAnchor="end" className="tlp-fy-shorelbl">le départ</text>
      </g>
      {/* header: the boat's sign, the counter */}
      {v.data >= 1 && (
        <g className="tlp-fy-pop">
          <rect x="10" y="10" width="170" height="32" rx="12" fill="#fff" stroke="#3b6cf6" strokeWidth="2.5" />
          <text x="95" y="31" textAnchor="middle" fontSize="14" fontWeight="700" fill="#16203d">{`Barque : ${who} + 1 chose`}</text>
        </g>
      )}
      <g className={v.marks.count ? 'tlp-fy-pulse' : undefined}>
        <rect x="236" y="8" width="152" height="36" rx="18" fill="#ffd25e" stroke="#16203d" strokeWidth="3" />
        <text x="312" y="32" textAnchor="middle" fontSize="16" fontWeight="700" fill="#16203d" data-tl-count>{plural(v.count)}</text>
      </g>
      {/* the sign « Qui mange qui ? », on the left of the river */}
      {v.data >= 2 && (
        <g className={`tlp-fy-pop${v.marks.rules ? ' tlp-fy-pulse' : ''}`} data-tl-rules>
          <rect x="8" y="262" width="118" height="112" rx="12" fill="#fffaf0" stroke="#3b6cf6" strokeWidth="2.5" />
          <text x="67" y="284" textAnchor="middle" fontSize="13" fontWeight="700" fill="#16203d">Qui mange qui ?</text>
          {numbers.eats.map(([a, b], i) => (
            <g key={`${a}${b}`}>
              <text x="67" y={310 + i * 32} textAnchor="middle" fontSize="12.5" fill="#16203d">{label[a] ?? a}</text>
              <text x="67" y={326 + i * 32} textAnchor="middle" fontSize="12.5" fill="#5c6689">{`→ ${label[b] ?? b}`}</text>
            </g>
          ))}
        </g>
      )}
      {/* the things on the banks */}
      {things.map(({ key, label: l }) =>
        v.cargo === key ? null : (
          <g key={key} transform={`translate(${slot[key]} ${SHORE_Y[v.at[key]]})`}>
            <g className={cls(key)} data-tl-thing={key} data-tl-at={v.at[key]} onPointerDown={grab(key)}>
              <rect x="-36" y="-36" width="72" height="72" rx="16" fill="transparent" />
              <Thing name={key} label={l} />
            </g>
          </g>
        ),
      )}
      {/* the boat (with the rower, and at most one thing) */}
      <g className={`tlp-fy-boat${v.marks.boat ? ' is-marked' : ''}`} style={{ transform: `translate(198px, ${boatY}px)` }} data-tl-boat>
        <path className="hull" d="M-66-6h132q-6 30-30 32h-72q-24-2-30-32z" fill="#d8e3ff" stroke="#3b6cf6" strokeWidth="3.5" strokeLinejoin="round" />
        <path d="M-56 4h112" stroke="#3b6cf6" strokeWidth="2" opacity=".5" />
        <g transform="translate(-30 -4)">
          <Rower away={v.away} />
        </g>
        {v.cargo && (
          <g transform="translate(30 -18) scale(.82)">
            <g className={cls(v.cargo)} data-tl-thing={v.cargo} data-tl-at="boat" onPointerDown={grab(v.cargo)}>
              <rect x="-36" y="-36" width="72" height="72" rx="16" fill="transparent" />
              <Thing name={v.cargo} label={label[v.cargo]} />
            </g>
          </g>
        )}
      </g>
      <text x="198" y={boatY + 46} textAnchor="middle" fontSize="12" fontWeight="700" fill="#5c6689" className="tlp-fy-who">{who}</text>
      {/* a forbidden pair, shown on its bank */}
      {danger && (
        <g className="tlp-fy-danger" data-tl-warn={`${danger.eater}-${danger.eaten}`}>
          <rect x="70" y={danger.bank === 0 ? 554 : 56} width="256" height="30" rx="15" fill="#ffe3e3" stroke="#e86f6f" strokeWidth="2.5" />
          <text x="198" y={danger.bank === 0 ? 574 : 76} textAnchor="middle" fontSize="14" fontWeight="700" fill="#16203d">{pairText}</text>
        </g>
      )}
      {ghost && (
        <g transform={`translate(${ghost.x} ${ghost.y})`} className="tlp-fy-ghost" pointerEvents="none">
          <Thing name={ghost.what} label={label[ghost.what]} />
        </g>
      )}
    </svg>
  );
}

export const Scene = forwardRef(function FerryScene({ props, sandbox, say, hush, fx }, ref) {
  const fxRef = useRef(fx);
  fxRef.current = fx;
  const talk = useRef({ say, hush });
  talk.current = { say, hush };
  const [v, setV] = useState(null);
  const [engine] = useState(() => createFerry({ props, onChange: (x) => setV(x), fx: (n) => fxRef.current?.(n) }));
  useEffect(() => () => engine.dispose(), [engine]);
  useImperativeHandle(ref, () => ({ do: engine.do, act: engine.act, settle: engine.settle, stop: engine.stop }), [engine]);

  // The sandbox: the same hand, the same dangers, a few crossings.
  const sbKey = sandbox ? JSON.stringify(sandbox) : '';
  useEffect(() => {
    engine.setSandbox(
      sbKey ? JSON.parse(sbKey) : null,
      (line) => {
        if (line) talk.current.say?.(line, line === JSON.parse(sbKey).done ? null : 'bad');
      },
      () => talk.current.hush?.(),
    );
  }, [engine, sbKey]);

  const view = v ?? engine.view();
  const rootRef = useRef(null);
  const [ghost, setGhost] = useState(null);
  const drag = useRef(null);
  useEffect(() => () => drag.current?.end(), []);

  /** He presses a thing: a drag (let go on the boat or a bank) or a tap. */
  const grab = (key, e) => {
    e.preventDefault?.();
    const svg = rootRef.current;
    const rect = svg?.getBoundingClientRect?.();
    const K = rect && rect.width ? rect.width / VW : 1;
    const at = (ev) => ({ x: (ev.clientX - (rect?.left ?? 0)) / K, y: (ev.clientY - (rect?.top ?? 0)) / K });
    const x0 = e.clientX;
    const y0 = e.clientY;
    let moved = false;
    const move = (ev) => {
      if (!moved && Math.hypot(ev.clientX - x0, ev.clientY - y0) < 6) return;
      moved = true;
      setGhost({ what: key, ...at(ev) });
    };
    const up = (ev) => {
      end();
      if (!moved) return engine.tap(key);
      const el = typeof document !== 'undefined' ? document.elementFromPoint(ev.clientX, ev.clientY) : null;
      if (el?.closest?.('[data-tl-boat]')) engine.drop(key, 'boat');
      else if (el?.closest?.('[data-tl-shore]')) engine.drop(key, 'shore');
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

  const max = Number(sandbox?.crossings ?? 0);
  const full = Boolean(sandbox) && !view.mode && view.count >= max;
  const live = view.interactive && !view.busy && !view.moving && !view.danger;
  return (
    <>
      <div className="tlp-fy-sky" />
      <div
        className="tlp-fy-river"
        data-tl-scene="ferry"
        data-tl-side={view.side}
        data-tl-count={view.count}
        data-tl-cargo={view.cargo ?? ''}
        data-tl-mode={view.mode ?? (sandbox ? 'sandbox' : '')}
        data-tl-danger={view.danger ? `${view.danger.eater}-${view.danger.eaten}` : ''}
        data-tl-busy={view.busy || view.moving ? '1' : '0'}
        data-tl-over={view.over ? '1' : '0'}
      >
        <FerryView numbers={engine.numbers} view={view} rootRef={rootRef} ghost={ghost} on={{ grab }} />
        {view.interactive && (
          <div className="tlp-fy-ctl">
            <button type="button" className="tlp-btn y" data-tl-go disabled={!live || full} onClick={() => engine.go()}>
              Traverser ➜
            </button>
            <button type="button" className="tlp-btn" data-tl-restart disabled={view.busy || view.moving} onClick={() => { talk.current.hush?.(); engine.restart(); }}>
              ↺ Recommencer
            </button>
          </div>
        )}
      </div>
      {sandbox && (
        <div className="tlp-card tlp-play tlp-pop" style={{ left: 430, top: 566, zIndex: 3 }} data-tl-sandbox>
          <h3>{sandbox.title}</h3>
          <p>
            {full
              ? `${plural(max)} jouée${max > 1 ? 's' : ''}. La suite se trouve en réfléchissant.`
              : 'Glisse une chose dans la barque (ou touche-la), puis appuie sur « Traverser », dans la rivière à gauche.'}
          </p>
        </div>
      )}
    </>
  );
});
