/**
 * KIT2D — HE COMES BACK EXACTLY WHERE HE LEFT, INSIDE THE STAGE (founder, 2026-12-11: « the student must be able to
 * resume from where he left : not from the begining , and must return exactly where he left in the stage not the begining
 * of the stage »).
 *
 * A place is a world's own code: its state lives in its closures, sixty places each with its own. So nothing is asked of
 * them: the kit keeps THE TAPE of the stage — his gestures (a press, a drag, a typed number), and in what order the
 * planned steps ran between them — and plays it back at once, unseen and silent, when he returns. The place lands in the
 * state it was left in: the same question, the same numbers, his own tries still on the screen.
 *
 * What makes a replay exact: every random draw of a place comes from the tape's seed (`rand`); every step it plans goes
 * through `later` / `afterVoice`, which the tape numbers and runs in the recorded ORDER, never by a clock; a continuous
 * motion (`update(dt)`) is replayed for as long as it ran. A place must therefore use `ctx.rand`, `ctx.later`,
 * `ctx.afterVoice` and `ctx.now()` — never `Math.random`, `setTimeout` or `performance.now` (`resume.test.js` reads
 * every world's places for them).
 *
 * When the lesson has changed since, the tape is not played: world2d stamps each tape with its stage's data (`v`), and a
 * stage made of other numbers starts from its beginning. A change the stamp cannot see (a button that is not there,
 * another label) stops the replay THERE: he finds the stage in the last state both versions share. Never a broken screen.
 *
 *   const rec = createTape({ root, stage, modal, prefix, on, later, afterVoice, flow(target), keys(), onChange });
 *   flow(node): is a gesture on it the stage's? · keys(): does the world listen to keys now (not under its pause)?
 *   rec.begin(tape | null, base)   a new tape (or one to play back: `replay`) ; `base`: what he had when the stage began
 *   rec.replay(step) → { ran, of } plays the tape back (`step(dt)`: the scene's motion), then the steps still planned
 *                                  are planned for real
 *   rec.stop()                     the stage is left: nothing more is written on its tape
 *   rec.later · rec.afterVoice · rec.rand · rec.now · rec.motion(dt) · rec.tape() · rec.replaying()
 *   onChange(kind): a token was written (`kind` 'motion': only the scene's motion grew — kept with the next save)
 * A tape is small plain JSON: { s: seed, b: base, p: [places pointed at], l: [tokens], v: its stage's stamp }.
 * PURE parts: `seeded`, `pathOf`, `nodeAt`.
 */

/** Past this many tokens the tape stops growing: he would come back to that moment of the stage, not to its start. */
export const TAPE_MAX = 5000;
/** A drag is kept every 6 units of a scene 960 wide — and always its last point. */
const UNITS = 3840;
const STEP = 24;
/** A continuous motion between two gestures is replayed for 30 s at most: everything has settled by then. */
const MOTION_MAX = 30;

/** A draw from a seed: the same seed, the same draws (mulberry32). PURE. */
export function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * The voice wraps the words it lights up in spans (`voice.js › piecesOf`) and puts ▶ keys beside a window's parts when
 * the voice is on: neither is the place's own node, so a path never counts them.
 */
const wordOf = (prefix) => (n) =>
  (n.tagName === 'SPAN' && n.classList.contains(`${prefix}-w`) && !n.classList.contains('katex')) ||
  n.hasAttribute?.(`data-${prefix}-play`);
const label = (n) => {
  const b = n.closest?.('button');
  return b ? b.textContent.replace(/\s+/g, ' ').trim().slice(0, 18) : '';
};

/** Where a node stands under one of the anchors `{ s: stage, m: modal }` → « s0.2.1|its button's words », or 'b'. */
export function pathOf(target, anchors, prefix = 'k2') {
  const isWord = wordOf(prefix);
  let n = target;
  while (n?.closest?.('.katex')) n = n.closest('.katex').parentElement;
  while (n?.classList && isWord(n)) n = n.parentElement;
  const name = label(n ?? target);
  const steps = [];
  while (n && n.parentElement) {
    const at = Object.entries(anchors).find(([, a]) => a === n);
    if (at) return `${at[0]}${steps.reverse().join('.')}${name ? `|${name}` : ''}`;
    steps.push([...n.parentElement.children].filter((c) => !isWord(c)).indexOf(n));
    n = n.parentElement;
  }
  return 'b';
}

/** The node a path names on the screen now, or null when it is not there any more (or is another button). */
export function nodeAt(path, anchors, prefix = 'k2') {
  if (path === 'b') return document.body;
  const isWord = wordOf(prefix);
  const cut = path.indexOf('|');
  const steps = cut < 0 ? path : path.slice(0, cut);
  let n = anchors[steps[0]] ?? null;
  for (const k of steps.slice(1).split('.').filter(Boolean))
    n = n ? ([...n.children].filter((c) => !isWord(c))[Number(k)] ?? null) : null;
  if (n && cut >= 0 && label(n) !== path.slice(cut + 1)) return null;
  return n;
}

const DOWN = { pointerdown: 'd', pointermove: 'm', pointerup: 'r', pointercancel: 'x' };
const TYPES = { d: 'pointerdown', m: 'pointermove', r: 'pointerup', x: 'pointercancel' };
const b36 = (n) => Math.round(n).toString(36);
const n36 = (s) => Number.parseInt(s, 36);

export function createTape({
  root,
  stage,
  modal,
  prefix = 'k2',
  on,
  later,
  afterVoice,
  flow = () => true,
  keys = () => true,
  onChange = () => {},
}) {
  const P = prefix;
  const anchors = { s: stage, m: modal };
  let tape = null;
  let draw = Math.random;
  let ids = 0; // the steps planned so far in this stage
  let lastRun = -1; // the last step run (tokens: « +n », the n next ones in order; « =id », another one)
  const planned = new Map();
  let playing = false;
  let clock = 0; // a replay's own time: a second passes at each press
  let shift = 0; // after a replay, the page's clock goes on from the replay's: a place's times never go back
  let motionMs = null; // the motion since the last gesture, unrounded (a frame of 16.67 ms is not 17)
  let held = null; // the drag in hand: { box, at: the last point kept, tail: the last one seen, node }

  /** Is a gesture or a step written now? Never during a replay; never past the end of a full tape. */
  const open = () => Boolean(tape) && !playing && tape.l.length < TAPE_MAX;
  const put = (token) => {
    if (!open()) return;
    tape.l.push(token);
    motionMs = null;
    onChange();
  };
  const ranStep = (id) => {
    if (!open()) return;
    const { l } = tape;
    const prev = l.at(-1);
    if (id === lastRun + 1) {
      if (/^\+\d+$/.test(prev ?? '')) {
        l[l.length - 1] = `+${Number(prev.slice(1)) + 1}`;
        onChange();
      } else put('+1');
    } else put(`=${id}`);
    lastRun = id;
  };
  const plan = (raw) => (fn, ms) => {
    if (!tape) {
      raw(fn, ms);
      return;
    }
    const id = ids;
    ids += 1;
    const step = {
      raw,
      ms,
      run() {
        if (!planned.delete(id)) return;
        ranStep(id);
        fn();
      },
    };
    planned.set(id, step);
    if (!playing) raw(step.run, ms);
  };

  // ───────────────────────── his gestures ─────────────────────────
  const boxOf = (target) =>
    (modal.contains(target) ? (target.closest('svg') ?? modal) : stage.querySelector(`[data-${P}-scene-box]`)) ?? stage;
  const unitsOf = (box, e) => {
    const r = box.getBoundingClientRect();
    const k = UNITS / (r.width || 1);
    return [(e.clientX - r.left) * k, (e.clientY - r.top) * k];
  };
  const pathNo = (target) => {
    const path = pathOf(target, anchors, P);
    let i = tape.p.indexOf(path);
    if (i < 0) i = tape.p.push(path) - 1;
    return i.toString(36);
  };
  // `flow` decides for the body too: under the lab or a window of the top bar, nothing is the stage's
  const mine = (e) => tape && !playing && e.target instanceof Node && flow(e.target);
  const point = (t, e, at) => put(`${t}${pathNo(e.target)},${b36(at[0])},${b36(at[1])}`);
  on(
    window,
    'pointerdown',
    (e) => {
      if (!mine(e)) return;
      const box = boxOf(e.target);
      const at = unitsOf(box, e);
      held = { box, at, tail: null };
      point('d', e, at);
    },
    true,
  );
  on(
    window,
    'pointermove',
    (e) => {
      if (!held || !mine(e)) return;
      const at = unitsOf(held.box, e);
      if (Math.hypot(at[0] - held.at[0], at[1] - held.at[1]) < STEP) {
        held.tail = [e, at];
        return;
      }
      held.at = at;
      held.tail = null;
      point('m', e, at);
    },
    true,
  );
  for (const type of ['pointerup', 'pointercancel'])
    on(
      window,
      type,
      (e) => {
        if (!held) return;
        const { box, tail } = held;
        held = null;
        if (!mine(e)) return;
        if (tail) point('m', tail[0], tail[1]);
        point(DOWN[type], e, unitsOf(box, e));
      },
      true,
    );
  on(
    window,
    'click',
    (e) => {
      if (!mine(e)) return;
      // a press on a label is followed by the press on its field, which is the one kept
      const lab = e.target.closest?.('label');
      if (lab?.control && !lab.control.contains(e.target)) return;
      put(`k${pathNo(e.target)}`);
    },
    true,
  );
  for (const type of ['input', 'change'])
    on(
      window,
      type,
      (e) => {
        if (!mine(e) || e.target.value === undefined || /^(checkbox|radio)$/.test(e.target.type)) return;
        put(`${type === 'input' ? 'i' : 'h'}${pathNo(e.target)},${e.target.value}`);
      },
      true,
    );
  // a key aimed at a button of the top bar (it keeps the focus once clicked) still moves the world: it is the stage's
  const keyTarget = (e) => {
    if (!tape || playing || !(e.target instanceof Node) || !keys()) return null;
    if (flow(e.target)) return e.target;
    const outside = !stage.contains(e.target) && !modal.contains(e.target);
    return outside && !e.target.closest?.('input, textarea, select') && flow(document.body) ? document.body : null;
  };
  for (const type of ['keydown', 'keyup'])
    on(
      window,
      type,
      (e) => {
        const target = keyTarget(e);
        if (!target) return;
        // a typed character is kept by its field's `input`
        const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName) || target.isContentEditable;
        if (typing && e.key.length === 1) return;
        if (['Shift', 'Control', 'Alt', 'Meta', 'CapsLock', 'Dead'].includes(e.key)) return;
        // a held key repeats: kept as a repeat (a place that ignores repeats ignores them again)
        const t = type === 'keydown' ? (e.repeat ? 'Y' : 'y') : 'z';
        put(`${t}${pathNo(target)},${e.key}`);
      },
      true,
    );

  // ───────────────────────── the replay ─────────────────────────
  const Pointer = window.PointerEvent ?? window.MouseEvent;
  const fire = {
    point(t, node, x, y) {
      if (t === 'd' || !held) held = { box: boxOf(node), at: [x, y], tail: null, node };
      const r = held.box.getBoundingClientRect();
      const k = (r.width || 1) / UNITS;
      if (t === 'd') clock += 1000;
      const up = t === 'r' || t === 'x';
      if (up && playing) held = null;
      else if (held) held.at = [x, y];
      node.dispatchEvent(
        new Pointer(TYPES[t], {
          bubbles: true,
          cancelable: true,
          composed: true,
          pointerId: 1,
          isPrimary: true,
          pointerType: 'mouse',
          button: t === 'm' ? -1 : 0,
          buttons: up ? 0 : 1,
          clientX: r.left + x * k,
          clientY: r.top + y * k,
        }),
      );
    },
    click: (node) => node.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, composed: true })),
    value(type, node, v) {
      node.value = v;
      node.dispatchEvent(new Event(type, { bubbles: true }));
    },
    key: (type, node, key, repeat = false) =>
      node.dispatchEvent(
        new KeyboardEvent(type, { key, code: key === ' ' ? 'Space' : key, repeat, bubbles: true, cancelable: true }),
      ),
  };
  /** One token played → false when the screen no longer has what it needs. */
  const playOne = (token, step) => {
    const t = token[0];
    if (t === '+' || t === '=') {
      const n = Number(token.slice(1));
      const list = t === '=' ? [n] : Array.from({ length: n }, (_, i) => lastRun + 1 + i);
      for (const id of list) {
        const s = planned.get(id);
        if (!s) return false;
        lastRun = id;
        s.run();
      }
      return true;
    }
    if (t === 'w' || t === 'u') {
      // « w »: microseconds (« u »: milliseconds, a tape of before); steps of 50 ms, then what is left, never lost
      const total = Math.min(MOTION_MAX, n36(token.slice(1)) / (t === 'w' ? 1e6 : 1e3));
      const whole = Math.floor(total / 0.05);
      for (let i = 0; i < whole; i += 1) step(0.05);
      if (total - whole * 0.05 > 1e-9) step(total - whole * 0.05);
      return true;
    }
    const cut = token.indexOf(',');
    const node = nodeAt(tape.p[n36(cut < 0 ? token.slice(1) : token.slice(1, cut))] ?? '', anchors, P);
    if (!node) return false;
    const rest = cut < 0 ? '' : token.slice(cut + 1);
    if (TYPES[t]) {
      const [x, y] = rest.split(',');
      fire.point(t, node, n36(x), n36(y));
    } else if (t === 'k') fire.click(node);
    else if (t === 'i' || t === 'h') fire.value(t === 'i' ? 'input' : 'change', node, rest);
    else if (t === 'y' || t === 'Y' || t === 'z') fire.key(t === 'z' ? 'keyup' : 'keydown', node, rest, t === 'Y');
    return true;
  };

  return {
    /** A stage begins: a new tape, or `old` to play back. → the tape (kept in the save by reference). */
    begin(old = null, base = {}) {
      planned.clear();
      ids = 0;
      lastRun = -1;
      held = null;
      clock = 0;
      shift = 0;
      motionMs = null;
      tape = old ?? { s: Math.floor(Math.random() * 2 ** 31), b: base, p: [], l: [] };
      draw = seeded(tape.s);
      playing = Boolean(old); // nothing is planned for real before the replay has run
      return tape;
    },
    stop() {
      planned.clear();
      tape = null;
      held = null;
      draw = Math.random;
      playing = false;
    },
    replay(step = () => {}) {
      if (!tape) return { ran: 0, of: 0 };
      playing = true;
      const of = tape.l.length;
      let ran = 0;
      // a made-up pointer cannot be captured: the browser would throw in the middle of a place's own handler
      const proto = Element.prototype;
      const kept = [proto.setPointerCapture, proto.releasePointerCapture];
      proto.setPointerCapture = () => {};
      proto.releasePointerCapture = () => {};
      try {
        while (ran < of && playOne(tape.l[ran], step)) ran += 1;
      } finally {
        [proto.setPointerCapture, proto.releasePointerCapture] = kept;
        if (ran < of) tape.l.length = ran; // from here he takes another road: the rest of the tape is not his any more
        playing = false;
        shift = Math.max(0, clock + 1 - performance.now());
      }
      for (const s of [...planned.values()]) s.raw(s.run, s.ms);
      // a piece left in the air (the page closed under his finger) is let go
      if (held) fire.point('x', held.node, ...held.at);
      return { ran, of };
    },
    later: plan((fn, ms) => later(fn, ms)),
    afterVoice: plan((fn, ms) => afterVoice(fn, ms)),
    rand: () => draw(),
    /** A place's clock: the page's, or the replay's own. */
    now: () => (playing ? clock : performance.now() + shift),
    /**
     * The scene moved by `dt` seconds (a place with an `update`). It rides on the save with his next gesture (or when
     * the page closes: `onChange('motion')`), never alone — a screen left untouched does not rewrite the save.
     */
    motion(dt) {
      if (!open()) return;
      const prev = tape.l.at(-1);
      // kept to the microsecond: a place's clock read to the hundredth (a station's minutes) comes back the same
      if (prev?.[0] === 'w') {
        motionMs = (motionMs ?? n36(prev.slice(1)) / 1000) + dt * 1000;
        tape.l[tape.l.length - 1] = `w${b36(motionMs * 1000)}`;
      } else {
        motionMs = dt * 1000;
        tape.l.push(`w${b36(motionMs * 1000)}`);
      }
      onChange('motion');
    },
    tape: () => tape,
    replaying: () => playing,
    root,
  };
}
