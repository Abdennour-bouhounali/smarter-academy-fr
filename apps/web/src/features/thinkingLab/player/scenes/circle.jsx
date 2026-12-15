/**
 * THE SCENE FAMILY « circle » (THINKING_LAB.md « Voiced challenges ») — the members of a club standing in a circle,
 * and their handshakes drawn as STRINGS between two of them. He ties a string himself: he drags from one member to
 * another (or touches one, then the other); a pair already linked refuses a second string, with its own line. A live
 * counter tells the strings; a table of small cases (2, 3, 4… members → handshakes) fills under the circle; Sophie's
 * first idea is drawn as « every member tends his own strings, in his own colour »: each pair then holds TWO strings.
 * The scene draws only in the box x 18–414, y 76–716 of the 1366 × 732 stage (where `tariffs` draws); its sandbox card
 * sits at the search's play spot (left 430, top 566).
 * Settings (`voiced.scene.props`): n (the members of the story), club (its name on the plate).
 *
 *   do('reset', { m = n, strings: 'none' | 'all' | 'old' })   m members; no string · every pair linked · every pair
 *                                            but the last member's (he is the newcomer, coral). Table, marks, double off
 *   do('tie', { a, b })                      the string between members a and b (numbered from 1) is tended
 *   do('double', { on })                     Sophie's drawing: every member tends m − 1 strings in his colour, so each
 *                                            pair holds two strings; the counter says m × (m − 1) strings
 *   do('halve')                              the two strings of each pair become one: the counter says the handshakes
 *   do('table', { to, upto, on = true })     the table of small cases 2…to, written up to `upto`
 *   do('mark', { what: 'members' | 'counter' | 'table' | 'newest', on })   that thing pulses
 *   act('tie', { m?, preset?: 'none' | 'old', upto?, say: { twice } })   (m given: the circle is set first) HE ties
 *                                            strings until there are `upto` (default: every pair); a pair already
 *                                            linked hears `twice`; the table writes m's count if it shows m
 *   act('grow', { from = 1, to = 5, say: { twice } })   small cases: `from` members all linked, the table 2…to; he
 *                                            presses « ＋ Un nouveau membre », then ties the newcomer to every old
 *                                            member; each finished case writes its count (and what the newcomer
 *                                            added); resolves when `to` members are all linked
 *   act('ends', { say: { seen, miss } })     on Sophie's drawing he touches ONE string: its pair lights from both
 *                                            ends, both members glow, `seen` is heard to its end, then it resolves;
 *                                            a member touched instead of a string hears `miss`
 * Every `do` takes `instant: true`. Unknown names resolve quietly. `settle(act, args)` leaves the scene as his finished
 * gesture left it. `stop()` → the n members, no string.
 * The search's sandbox (`voiced.search.sandbox`: { members, title, done, twice }): a small club where he ties strings
 * freely; `done` is said when every pair is linked, `twice` when he ties a pair again.
 * Handles: root `data-tl-scene="circle"` (+ `data-tl-members`, `data-tl-count`, `data-tl-mode`, `data-tl-double`),
 * `data-tl-member=<k>` (1-based, + `data-tl-new`, `data-tl-armed`), `data-tl-string="a-b"` (a < b, 1-based),
 * `data-tl-grow`, `data-tl-cell=<m>` (+ `data-tl-value`), `data-tl-sandbox`, `data-tl-again`.
 * The logic is `createCircle` (pure, no DOM), tested without a DOM.
 */
import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import './circle.css';

const CX = 198;
const CY = 262;
const R = 132;
const COLOURS = ['#3b6cf6', '#e86fa3', '#19a3a8', '#7a6ff0', '#f29a3a', '#2fbf71', '#c9447f', '#2a8fd6', '#9a6b3f'];

const realSleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** The numbers of the scene, read from its settings. */
export function circleNumbers(props = {}) {
  const n = Math.max(2, Math.min(9, Number(props.n ?? 6) || 6));
  return { n, club: String(props.club ?? 'Le club d’astronomie') };
}

/** The handshakes of m members: one per pair. */
export const pairs = (m) => (m * (m - 1)) / 2;
/** A pair's key, 0-based, smaller first. */
export const keyOf = (a, b) => (a < b ? `${a}-${b}` : `${b}-${a}`);
/** Where member i of m stands on the circle (the first on top, then clockwise). */
export function seat(i, m) {
  const t = -Math.PI / 2 + (2 * Math.PI * i) / m;
  return { x: CX + R * Math.cos(t), y: CY + R * Math.sin(t) };
}
/** Every pair of m members, in the order a club grows: each newcomer with every old member. */
export function allPairs(m) {
  const out = [];
  for (let j = 1; j < m; j += 1) for (let i = 0; i < j; i += 1) out.push(keyOf(i, j));
  return out;
}

/**
 * The scene's truth, with no React: what is drawn (`view()`), the actions and the acts. `onChange(view)` is told each
 * change. Exported for the tests.
 */
export function createCircle({ props, onChange = () => {}, fx = () => {}, sleep = realSleep }) {
  const k = circleNumbers(props);
  const s = { m: k.n, links: [], newest: null, armed: null, fresh: null, refused: null, refuseGen: 0, double: false, drawing: false, halving: false, touched: null, table: null, marks: {}, mode: null, canGrow: false, done: false };
  /** Who speaks for the current gesture, and what ends it. */
  let talk = null;
  const view = () => ({ ...s, links: [...s.links], marks: { ...s.marks }, table: s.table ? { ...s.table, vals: { ...s.table.vals } } : null, count: s.links.length });
  const emit = () => onChange(view());
  const pause = (ms, instant) => (instant ? Promise.resolve() : sleep(ms));

  function setCircle(m, strings = 'none') {
    s.m = Math.max(1, Math.min(9, Number(m) || k.n));
    s.links = strings === 'all' ? allPairs(s.m) : strings === 'old' ? allPairs(s.m - 1) : [];
    s.newest = strings === 'old' ? s.m - 1 : null;
    s.armed = s.fresh = s.refused = s.touched = null;
    s.canGrow = s.done = false;
  }

  function write(m) {
    if (s.table && m >= 2 && m <= s.table.to) s.table.vals[m] = pairs(m);
  }

  /** A string is complete: the gesture may end. */
  async function check() {
    const t = talk;
    if (!t || s.links.length < (t.upto ?? pairs(s.m))) return;
    write(s.m);
    if (s.mode === 'free') {
      if (!s.done) {
        s.done = true;
        emit();
        fx('win');
        if (t.done) t.say?.(t.done);
      }
      return;
    }
    if (s.mode === 'grow' && s.m < t.to) {
      s.canGrow = true;
      emit();
      fx('win');
      return;
    }
    s.mode = null;
    s.canGrow = false;
    talk = null;
    emit();
    fx('win');
    await sleep(600);
    t.resolve?.();
  }

  /** He ties a and b (0-based). */
  function link(a, b) {
    if (!['free', 'tie', 'grow'].includes(s.mode)) return false;
    if (!(a >= 0 && b >= 0 && a < s.m && b < s.m) || a === b) {
      s.armed = null;
      emit();
      return false;
    }
    talk?.hush?.(); // his gesture cuts what was being said
    const key = keyOf(a, b);
    s.armed = null;
    if (s.links.includes(key)) {
      s.refused = key;
      s.refuseGen += 1;
      emit();
      fx('down');
      if (talk?.twice) talk.say?.(talk.twice, 'bad');
      return false;
    }
    s.links.push(key);
    s.fresh = key;
    s.refused = null;
    fx('up');
    emit();
    check();
    return true;
  }

  /** He touches member i: the first of a pair (armed), or the second (a string), or a member on Sophie's drawing. */
  function tap(i) {
    if (s.mode === 'ends') {
      talk?.hush?.();
      fx('down');
      if (talk?.miss) talk.say?.(talk.miss, 'bad');
      return;
    }
    if (!['free', 'tie', 'grow'].includes(s.mode)) return;
    if (s.armed === null) {
      s.armed = i;
      fx('tap');
      emit();
    } else if (s.armed === i) {
      s.armed = null;
      emit();
    } else link(s.armed, i);
  }

  /** He touches a string on Sophie's drawing (the act `ends`). */
  async function touchString(key) {
    if (s.mode !== 'ends' || !s.links.includes(key)) return;
    const t = talk;
    t?.hush?.();
    s.touched = key;
    s.mode = null;
    talk = null;
    fx('tap');
    emit();
    await (t?.seen ? t.say?.(t.seen, 'good') : null);
    t?.resolve?.();
  }

  /** He lets a newcomer in (the act `grow`). */
  function newcomer() {
    if (s.mode !== 'grow' || !s.canGrow) return;
    talk?.hush?.();
    s.m += 1;
    s.newest = s.m - 1;
    s.canGrow = false;
    s.armed = s.fresh = s.refused = null;
    fx('tap');
    emit();
  }

  const actions = {
    reset: ({ m, strings = 'none' } = {}) => {
      setCircle(m ?? k.n, strings);
      s.double = s.drawing = s.halving = false;
      s.table = null;
      s.marks = {};
      s.mode = null;
      talk = null;
      emit();
    },
    tie: async ({ a, b, instant = false } = {}) => {
      const key = keyOf(Number(a) - 1, Number(b) - 1);
      if (!(Number(a) >= 1 && Number(b) >= 1 && Number(a) <= s.m && Number(b) <= s.m) || a === b || s.links.includes(key)) return;
      s.links.push(key);
      s.fresh = instant ? null : key;
      emit();
      if (!instant) fx('up');
      await pause(520, instant);
    },
    double: async ({ on = true, instant = false } = {}) => {
      s.double = Boolean(on);
      s.touched = null;
      if (s.double) s.links = allPairs(s.m);
      s.drawing = s.double && !instant;
      s.fresh = null;
      emit();
      if (s.drawing) fx('up');
      await pause(1100, instant);
      s.drawing = false;
      emit();
    },
    halve: async ({ instant = false } = {}) => {
      s.double = false;
      s.touched = null;
      s.links = allPairs(s.m);
      s.halving = !instant;
      emit();
      if (!instant) fx('down');
      await pause(900, instant);
      s.halving = false;
      emit();
    },
    table: ({ to, upto, on = true } = {}) => {
      if (!on) s.table = null;
      else {
        s.table = { to: Math.max(2, Math.min(9, Number(to) || s.m)), vals: {} };
        for (let m = 2; m <= (Number(upto) || 0); m += 1) write(m);
      }
      emit();
    },
    mark: ({ what, on } = {}) => {
      s.marks = { ...s.marks, [what]: Boolean(on) };
      emit();
    },
  };

  const acts = {
    tie: (args = {}, ctx = {}) => {
      if (args.m !== undefined || args.preset) setCircle(Number(args.m) || s.m, args.preset ?? 'none');
      s.double = false;
      const upto = Number(args.upto) || pairs(s.m);
      if (s.links.length >= upto) {
        emit();
        return Promise.resolve();
      }
      return new Promise((resolve) => {
        s.mode = 'tie';
        talk = { say: ctx.say, hush: ctx.hush, twice: args.say?.twice, upto, resolve };
        ctx.zone?.({ kind: 'label', text: 'Glisse d’un membre à un autre pour tendre un fil (ou touche l’un, puis l’autre).' });
        emit();
      });
    },
    grow: (args = {}, ctx = {}) => {
      const from = Math.max(1, Number(args.from) || 1);
      const to = Math.max(from + 1, Math.min(9, Number(args.to) || 5));
      setCircle(from, 'all');
      s.double = false;
      s.table = { to, vals: {} };
      for (let m = 2; m <= from; m += 1) write(m);
      return new Promise((resolve) => {
        s.mode = 'grow';
        s.canGrow = true;
        talk = { say: ctx.say, hush: ctx.hush, twice: args.say?.twice, to, resolve };
        ctx.zone?.({ kind: 'label', text: 'Fais entrer un nouveau membre, puis tends ses fils vers tous les anciens.' });
        emit();
      });
    },
    ends: (args = {}, ctx = {}) => {
      if (!s.double) {
        s.double = true;
        s.links = allPairs(s.m);
      }
      s.touched = null;
      return new Promise((resolve) => {
        s.mode = 'ends';
        talk = { say: ctx.say, hush: ctx.hush, seen: args.say?.seen, miss: args.say?.miss, resolve };
        ctx.zone?.({ kind: 'label', text: 'Touche un fil, entre deux membres.' });
        emit();
      });
    },
  };

  return {
    numbers: k,
    view,
    link,
    tap,
    touchString,
    newcomer,
    do: async (name, args = {}) => {
      if (actions[name]) await actions[name](args ?? {});
    },
    act: (name, args, ctx) => (acts[name] ? acts[name](args ?? {}, ctx ?? {}) : Promise.resolve()),
    settle: (name, args = {}) => {
      s.mode = null;
      talk = null;
      if (name === 'tie') {
        if (args.m !== undefined || args.preset) setCircle(Number(args.m) || s.m, args.preset ?? 'none');
        s.double = false;
        const upto = Number(args.upto) || pairs(s.m);
        s.links = allPairs(s.m).slice(0, upto);
        s.newest = null;
        if (s.links.length >= pairs(s.m)) write(s.m);
      } else if (name === 'grow') {
        const from = Math.max(1, Number(args.from) || 1);
        const to = Math.max(from + 1, Math.min(9, Number(args.to) || 5));
        setCircle(to, 'all');
        s.double = false;
        s.table = { to, vals: {} };
        for (let m = 2; m <= to; m += 1) write(m);
      } else if (name === 'ends') {
        s.double = true;
        s.links = allPairs(s.m);
        s.touched = s.links[0] ?? null;
      }
      s.armed = s.fresh = s.refused = null;
      s.canGrow = false;
      emit();
      return Promise.resolve();
    },
    stop: () => {
      talk = null;
      setCircle(k.n, 'none');
      s.mode = null;
      s.double = s.drawing = s.halving = false;
      s.table = null;
      s.marks = {};
      emit();
      return Promise.resolve();
    },
    /** The search's sandbox: a small club of `members`, strings tied freely. */
    free: (members, t = {}) => {
      setCircle(Number(members) || 4, 'none');
      s.double = s.drawing = s.halving = false;
      s.table = null;
      s.marks = {};
      s.mode = 'free';
      talk = { ...t, upto: pairs(s.m) };
      emit();
    },
    dispose: () => {
      talk = null;
    },
  };
}

const plural = (n, one, many) => `${n} ${n > 1 ? many : one}`;
const line = (p, q) => `M${p.x.toFixed(1)} ${p.y.toFixed(1)}L${q.x.toFixed(1)} ${q.y.toFixed(1)}`;
/** The same pair's string pushed `d` px to one side (Sophie's drawing: two strings side by side). */
function shifted(p, q, d) {
  const len = Math.hypot(q.x - p.x, q.y - p.y) || 1;
  const nx = (-(q.y - p.y) / len) * d;
  const ny = ((q.x - p.x) / len) * d;
  return line({ x: p.x + nx, y: p.y + ny }, { x: q.x + nx, y: q.y + ny });
}
const parse = (key) => key.split('-').map(Number);

/** One member: a little figure, his number on his shirt. */
function Member({ i, m, v, on }) {
  const p = seat(i, m);
  const isNew = v.newest === i;
  const lit = v.touched && parse(v.touched).includes(i);
  const cls = ['tlp-ci-mem', isNew && 'is-new', v.armed === i && 'is-armed', lit && 'is-lit', v.marks.members && 'is-marked', v.marks.newest && isNew && 'is-marked'].filter(Boolean).join(' ');
  return (
    <g className={cls} style={{ transform: `translate(${p.x}px,${p.y}px)` }} data-tl-member={i + 1} data-tl-new={isNew ? 1 : 0} data-tl-armed={v.armed === i ? 1 : 0} onPointerDown={(e) => on.begin(e, i)}>
      <circle className="hit" r="30" fill="transparent" />
      <circle className="ring" r="27" fill="none" />
      <path d="M-8 20l-2 14M8 20l2 14" stroke="#16203d" strokeWidth="5" strokeLinecap="round" />
      <rect x="-13" y="-6" width="26" height="28" rx="10" fill={isNew ? '#ff8fb8' : COLOURS[i % COLOURS.length]} stroke="#16203d" strokeWidth="3" />
      <text y="13" textAnchor="middle" fontSize="13" fontWeight="700" fill="#fff">{i + 1}</text>
      <circle cy="-17" r="11" fill="#ffdcc6" stroke="#16203d" strokeWidth="3" />
      <circle cx="-4" cy="-18" r="1.7" fill="#16203d" />
      <circle cx="4" cy="-18" r="1.7" fill="#16203d" />
      <path d="M-4 -12q4 3 8 0" stroke="#16203d" strokeWidth="1.8" fill="none" strokeLinecap="round" />
    </g>
  );
}

/** The table of small cases: members → handshakes, and what each newcomer added. */
function Table({ t, marked }) {
  const cols = Array.from({ length: t.to - 1 }, (_, i) => i + 2);
  const x0 = 96;
  const w = Math.min(54, (382 - x0) / cols.length);
  return (
    <g className={`tlp-ci-table${marked ? ' is-marked' : ''}`} data-tl-table={t.to}>
      <rect className="out" x="10" y="480" width="376" height="136" rx="16" fill="#fff" stroke="#3b6cf6" strokeWidth="3" />
      <text className="tlp-ci-th" x="18" y="510">membres</text>
      <text className="tlp-ci-th" x="18" y="550">poignées</text>
      <text className="tlp-ci-tn" x="18" y="594">le nouveau</text>
      <text className="tlp-ci-tn" x="18" y="608">ajoute</text>
      <path d={`M14 522H382M14 566H382`} stroke="#dbe4ff" strokeWidth="2" />
      {cols.map((m, i) => {
        const x = x0 + w * i + w / 2;
        const val = t.vals[m];
        const prev = m === 2 ? 0 : t.vals[m - 1];
        return (
          <g key={m}>
            <text className="tlp-ci-tm" x={x} y="510" textAnchor="middle">{m}</text>
            <g data-tl-cell={m} data-tl-value={val ?? ''}>
              <rect x={x - w / 2 + 3} y="530" width={w - 6} height="30" rx="8" fill={val === undefined ? '#f3f6ff' : '#fff6d6'} stroke={val === undefined ? '#c9d6ff' : '#f2b84b'} strokeWidth="2" />
              {val !== undefined && <text className="tlp-ci-tv" x={x} y="551" textAnchor="middle">{val}</text>}
            </g>
            {val !== undefined && prev !== undefined && <text className="tlp-ci-ta" x={x} y="600" textAnchor="middle">+{val - prev}</text>}
          </g>
        );
      })}
    </g>
  );
}

export const Scene = forwardRef(function CircleScene({ props, sandbox, say, hush, fx }, ref) {
  const fxRef = useRef(fx);
  fxRef.current = fx;
  const [v, setV] = useState(null);
  const [engine] = useState(() => createCircle({ props, onChange: (x) => setV(x), fx: (n) => fxRef.current?.(n) }));
  useEffect(() => () => engine.dispose(), [engine]);
  useImperativeHandle(ref, () => ({ do: engine.do, act: engine.act, settle: engine.settle, stop: engine.stop }), [engine]);

  // ── the sandbox: a small club, his own strings ──
  const sayRef = useRef({ say, hush });
  sayRef.current = { say, hush };
  const members = Number(sandbox?.members ?? 0);
  const free = () =>
    engine.free(members, {
      say: (...a) => sayRef.current.say?.(...a),
      hush: () => sayRef.current.hush?.(),
      twice: sandbox?.twice,
      done: sandbox?.done,
    });
  const freeRef = useRef(free);
  freeRef.current = free;
  useEffect(() => {
    if (members > 0) freeRef.current();
  }, [members]);

  // ── his hand: a drag from a member to another, or a tap on each ──
  const rootRef = useRef(null);
  const [float, setFloat] = useState(null);
  const drag = useRef(null);
  useEffect(() => () => drag.current?.end(), []);
  const begin = (e, i) => {
    e.preventDefault();
    e.stopPropagation();
    const root = rootRef.current;
    if (!root) return;
    const r = root.getBoundingClientRect();
    const kk = r.width / root.offsetWidth;
    const K = Number.isFinite(kk) && kk > 0 ? kk : 1;
    const at = (ev) => ({ x: (ev.clientX - r.left) / K, y: (ev.clientY - r.top) / K });
    const x0 = e.clientX;
    const y0 = e.clientY;
    let moved = false;
    const linkable = ['free', 'tie', 'grow'].includes(engine.view().mode);
    const move = (ev) => {
      if (!moved && Math.hypot(ev.clientX - x0, ev.clientY - y0) > 8) moved = true;
      if (moved && linkable) setFloat({ from: i, ...at(ev) });
    };
    const end = (ev) => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', end);
      drag.current = null;
      setFloat(null);
      if (!ev) return;
      if (!moved || !linkable) return void engine.tap(i);
      const el = document.elementFromPoint(ev.clientX, ev.clientY);
      const to = el?.closest?.('[data-tl-member]');
      if (to) engine.link(i, Number(to.getAttribute('data-tl-member')) - 1);
    };
    drag.current?.end();
    drag.current = { end: () => end(null) };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', end);
  };
  const on = { begin };

  const view = v ?? engine.view();
  const { club } = engine.numbers;
  const m = view.m;
  const shown = view.double ? m * (m - 1) : view.count;
  const strings = view.links.map((key) => {
    const [a, b] = parse(key);
    return { key, a, b, p: seat(a, m), q: seat(b, m) };
  });
  const touched = view.touched ? parse(view.touched) : null;
  const sandboxDone = view.mode === 'free' && view.done;

  return (
    <>
      <div className="tlp-ci-sky" />
      <div ref={rootRef} className="tlp-ci-room" data-tl-scene="circle" data-tl-members={m} data-tl-count={view.count} data-tl-mode={view.mode ?? ''} data-tl-double={view.double ? 1 : 0}>
        <svg viewBox="0 0 396 640" aria-hidden="true">
          <g opacity=".55">
            <circle cx="40" cy="96" r="3" fill="#ffd25e" /><circle cx="352" cy="110" r="2.5" fill="#ffd25e" /><circle cx="320" cy="440" r="3" fill="#ffd25e" /><circle cx="60" cy="430" r="2.5" fill="#ffd25e" />
            <path d="M366 74l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill="#e3dcff" /><path d="M30 150l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="#e3dcff" />
          </g>
          <circle cx={CX} cy={CY} r={R + 4} fill="#efeaff" stroke="#d6dcff" strokeWidth="3" strokeDasharray="6 8" />
          <rect x="12" y="12" width="216" height="36" rx="12" fill="#fff" stroke="#16203d" strokeWidth="3" />
          <text x="120" y="36" textAnchor="middle" fontSize="15" fontWeight="700" fill="#16203d" letterSpacing="1">{club.toUpperCase()}</text>
          <g className={`tlp-ci-counter${view.marks.counter ? ' is-marked' : ''}`}>
            <rect className="out" x="236" y="12" width="148" height="36" rx="18" fill="#ffd25e" stroke="#16203d" strokeWidth="3" />
            <text x="310" y="36" textAnchor="middle" fontSize="15" fontWeight="700" fill="#16203d" data-tl-counter={shown}>{view.double ? plural(shown, 'fil', 'fils') : plural(shown, 'poignée', 'poignées')}</text>
          </g>
          {/* the strings: one per handshake, or two per pair on Sophie's drawing */}
          <g className={`tlp-ci-strings${view.drawing ? ' is-drawing' : ''}${view.halving ? ' is-halving' : ''}${touched ? ' is-dim' : ''}`}>
            {strings.map(({ key, a, b, p, q }) => {
              const lit = view.touched === key;
              const hit = view.mode === 'ends' ? { onPointerDown: (e) => { e.preventDefault(); engine.touchString(key); } } : {};
              return (
                <g key={key} className={`tlp-ci-pair${lit ? ' is-lit' : ''}${view.refused === key ? ' is-refused' : ''}`} data-tl-string={`${a + 1}-${b + 1}`}>
                  {view.double ? (
                    <>
                      <path className="str" d={shifted(p, q, 3)} stroke={COLOURS[a % COLOURS.length]} pathLength="1" />
                      <path className="str" d={shifted(q, p, 3)} stroke={COLOURS[b % COLOURS.length]} pathLength="1" />
                    </>
                  ) : (
                    <path key={view.refused === key ? `r${view.refuseGen}` : 'k'} className={`str${view.fresh === key ? ' is-fresh' : ''}`} d={line(p, q)} stroke={view.newest !== null && (a === view.newest || b === view.newest) ? '#e86fa3' : '#3b6cf6'} pathLength="1" />
                  )}
                  {view.mode === 'ends' && <path className="tlp-ci-hit" d={line(p, q)} {...hit} />}
                </g>
              );
            })}
            {float && <path className="tlp-ci-rubber" d={line(seat(float.from, m), float)} />}
          </g>
          {Array.from({ length: m }, (_, i) => <Member key={i} i={i} m={m} v={view} on={on} />)}
          {touched && (
            <g className="tlp-ci-note" data-tl-note>
              <rect x="40" y="424" width="316" height="44" rx="12" fill="#fff" stroke="#7a6ff0" strokeWidth="2.5" />
              <text x="198" y="442" textAnchor="middle" fontSize="13.5" fontWeight="700" fill="#16203d">Une seule poignée entre n°{touched[0] + 1} et n°{touched[1] + 1}…</text>
              <text x="198" y="460" textAnchor="middle" fontSize="13.5" fill="#4a3f8f">comptée par n°{touched[0] + 1} ET par n°{touched[1] + 1}</text>
            </g>
          )}
          {view.table && <Table t={view.table} marked={view.marks.table} />}
        </svg>
        {view.mode === 'grow' && (
          <div className="tlp-ci-ctl">
            <button type="button" className="tlp-btn" data-tl-grow disabled={!view.canGrow} onClick={() => engine.newcomer()}>＋ Un nouveau membre</button>
          </div>
        )}
      </div>
      {sandbox && (
        <div className="tlp-card tlp-play tlp-pop" style={{ left: 430, top: 566, zIndex: 3 }} data-tl-sandbox>
          <h3>{sandbox.title}</h3>
          <div className="row">
            <button type="button" className="tlp-btn" title="Recommencer" aria-label="Recommencer" data-tl-again onClick={() => { hush?.(); fx?.('tap'); free(); }}>↺</button>
            <span className="tlp-ci-sbc">{plural(view.mode === 'free' ? view.count : 0, 'poignée', 'poignées')}</span>
          </div>
          <p>{sandboxDone ? 'Tout le petit club s’est salué. Pour le grand club, réfléchis sans tout dessiner.' : 'Glisse d’un membre à un autre (ou touche l’un, puis l’autre).'}</p>
        </div>
      )}
    </>
  );
});
