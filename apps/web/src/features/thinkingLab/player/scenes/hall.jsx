/**
 * THE SCENE FAMILY « hall » (THINKING_LAB.md « Voiced challenges ») — a school's concert hall seen from above: the
 * stage, `rows` rows of seats (`seats` in all), the ticket desk with its two prices, and the TILL that shows what the
 * seats would bring in. A seat is empty, sold (its price still unknown: lavender « ? »), sold at the LOW price (pale
 * blue) or at the HIGH price (brand blue). Beside the till, the evening's real receipt (`takings`); between them, the
 * gap. The story the scene tells: fill every seat at the low price, read the till, then switch seats to the high price —
 * one by one or by a typed number — and watch the till rise by the price difference each time until it meets the
 * receipt. The scene never computes the answer: it only adds what the seats it shows would pay.
 * Settings (`voiced.scene.props`): title (the hall's name), seats, rows, low, high (the two prices, €), lowName,
 * highName (who pays them), takings (the real receipt, €).
 *
 *   do('reset', { sold = 0, known = false, hi = 0, till = false, goal = false, gap = false })   the hall, no animation
 *   do('sell', { to = seats })        seats are sold row by row up to `to` (their prices unknown: the telling)
 *   do('all', { price: 'low' | 'high' })   every sold seat at that price; the till shows its sum
 *   do('hide')                        the prices hidden again (sold seats read « ? »)
 *   do('till' | 'goal' | 'gap', { on })   the till's display · the receipt · the gap between them
 *   do('set', { hi })                 `hi` seats at the high price (the front ones first), the till follows step by step
 *   do('switch', { n = 1 })           n more seats at the high price
 *   do('mark', { what: 'seats' | 'desk' | 'till' | 'goal' | 'gap', on })   that thing pulses
 *   act('all', { answer = 'low', right, wrong?, say: { low?, high? } })   HE fills the whole hall at one price with one
 *                                    of the desk's two buttons; the till shows HIS hall; `right` on `answer`, else the
 *                                    line named for his price (or `wrong`)
 *   act('one', { count = 3, right, say: { again } })   HE touches seats at the low price one by one: each passes to the
 *                                    high price and the till rises by the difference; a seat already high is refused
 *                                    (`again`); resolves after `count` seats, on `right`
 *   act('block', { answer, low?, high?, wrong?, right })   HE TYPES how many seats pay the high price and poses it:
 *                                    the prices show (the others at the low price), the seats switch, the till moves. `right` on `answer`; otherwise `low` while the
 *                                    till stays under the receipt, `high` when it passes it, `wrong` without them
 * Every `do` takes `instant: true`. Unknown names resolve quietly. `settle(act, args)` leaves the scene as his finished
 * gesture left it. The search's sandbox (`voiced.search.sandbox`: { title, seats = 6, done }) shows the full hall at
 * the low price with the till and the receipt, and lets him switch a few seats (`seats`, no more) to the high price;
 * `done` is said when he has used them all; « ↺ » puts them back.
 */
import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import './hall.css';

export const W = 388;
export const H = 632;
const SEAT_Y0 = 94;
const SEATS_H = 212;
const SEATS_W = 344;

/** The receipt's paper, torn in a zigzag at its foot. */
const RECEIPT = `M236 408h136v104${Array.from({ length: 16 }, (_, j) => `l-8.5 ${j % 2 ? -7 : 7}`).join('')}z`;

const realSleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** The numbers of the scene, read from its settings. */
export function hallNumbers(props = {}) {
  const seats = Math.max(1, Math.round(Number(props.seats ?? 150)) || 150);
  const rows = Math.max(1, Math.min(seats, Math.round(Number(props.rows ?? 10)) || 10));
  const cols = Math.ceil(seats / rows);
  const low = Number(props.low ?? 5);
  const high = Number(props.high ?? 7);
  return {
    seats,
    rows,
    cols,
    low,
    high,
    diff: high - low,
    takings: Number(props.takings ?? 840),
    title: String(props.title ?? 'Salle des fêtes'),
    lowName: String(props.lowName ?? 'élève'),
    highName: String(props.highName ?? 'adulte'),
  };
}

/** Where seat i sits (row by row from the stage, left to right). */
export function seatBox(k, i) {
  const sx = Math.min(24, SEATS_W / k.cols);
  const sy = Math.min(22, SEATS_H / k.rows);
  const x0 = (W - k.cols * sx) / 2;
  const r = Math.floor(i / k.cols);
  const c = i % k.cols;
  return { x: x0 + c * sx + 2, y: SEAT_Y0 + r * sy + 2, w: sx - 4, h: sy - 5 };
}

/** An amount as he reads it: « 1 050 » (narrow no-break space between thousands). */
export function frEuros(v) {
  if (v === null || v === undefined || !Number.isFinite(v)) return '';
  const sign = v < 0 ? '−' : '';
  return sign + String(Math.abs(Math.round(v))).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
}

/** What the till shows: every sold seat at its price (null while the prices are unknown). */
export function tillOf(k, sold, hiCount) {
  return k.low * (sold - hiCount) + k.high * hiCount;
}

/**
 * The scene's truth, with no React: what is drawn (`view()`), the actions and the acts. `onChange(view)` is told each
 * change. Exported for the tests.
 */
export function createHall({ props, onChange = () => {}, fx = () => {}, sleep = realSleep }) {
  const k = hallNumbers(props);
  const s = {
    sold: 0, known: false, hi: new Array(k.seats).fill(false), till: false, goal: false, gap: false, marks: {},
    pop: null, gain: null, mode: null, typed: '', free: false, freeLeft: 0, need: 0, done: 0, hop: 0, lastBad: null,
    moves: 0, gen: 0, poseGen: 0, busy: false,
  };
  let onPick = null;
  let onSeat = null;
  let onPose = null;
  let freeCb = null;
  let freeMax = 6;

  const hiCount = () => s.hi.reduce((n, h, i) => n + (h && i < s.sold ? 1 : 0), 0);
  const tillValue = () => (s.known ? tillOf(k, s.sold, hiCount()) : null);
  const view = () => {
    const hc = hiCount();
    const till = tillValue();
    return { ...s, hi: s.hi.slice(), marks: { ...s.marks }, hiCount: hc, lowCount: s.sold - hc, value: till, gapValue: s.known && s.goal ? k.takings - till : null };
  };
  const emit = () => onChange(view());
  const pause = (ms, instant) => (instant ? Promise.resolve() : sleep(ms));
  const clampHi = (n) => Math.max(0, Math.min(s.sold, Math.round(Number(n)) || 0));

  /** Puts `target` seats at the high price: the front ones are added first, the back ones removed first. */
  function setHiNow(target) {
    const want = clampHi(target);
    const changed = [];
    let cur = hiCount();
    for (let i = 0; i < s.sold && cur < want; i += 1)
      if (!s.hi[i]) {
        s.hi[i] = true;
        changed.push(i);
        cur += 1;
      }
    for (let i = s.sold - 1; i >= 0 && cur > want; i -= 1)
      if (s.hi[i]) {
        s.hi[i] = false;
        changed.push(i);
        cur -= 1;
      }
    return changed;
  }

  function reset({ sold = 0, known = false, hi = 0, till = false, goal = false, gap = false } = {}) {
    s.gen += 1;
    s.sold = Math.max(0, Math.min(k.seats, Math.round(Number(sold)) || 0));
    s.known = Boolean(known);
    s.hi = new Array(k.seats).fill(false);
    setHiNow(hi);
    s.till = Boolean(till);
    s.goal = Boolean(goal);
    s.gap = Boolean(gap);
    s.pop = null;
    s.gain = null;
    s.lastBad = null;
    s.busy = false;
  }

  /** The seats move to `target` high-price seats in at most 12 steps; the till follows each step. */
  async function moveTo(target, instant) {
    const want = clampHi(target);
    const from = hiCount();
    if (want === from) {
      emit();
      return;
    }
    if (instant) {
      setHiNow(want);
      s.pop = null;
      s.gain = null;
      emit();
      return;
    }
    const g = s.gen;
    const delta = want - from;
    const steps = Math.min(Math.abs(delta), 12);
    s.busy = true;
    for (let step = 1; step <= steps; step += 1) {
      if (g !== s.gen) return;
      const at = from + Math.round((delta * step) / steps);
      const before = hiCount();
      const changed = setHiNow(at);
      s.moves += 1;
      s.pop = { seats: changed, n: s.moves };
      s.gain = { v: (at - before) * k.diff, n: s.moves };
      emit();
      fx(delta > 0 ? 'up' : 'down');
      await sleep(steps > 6 ? 110 : 220);
    }
    if (g === s.gen) {
      s.busy = false;
      emit();
    }
  }

  const actions = {
    reset: (args = {}) => {
      reset(args);
      emit();
    },
    sell: async ({ to = k.seats, instant = false } = {}) => {
      const want = Math.max(0, Math.min(k.seats, Math.round(Number(to)) || 0));
      if (instant || want <= s.sold) {
        s.sold = want;
        s.pop = null;
        emit();
        return;
      }
      const g = s.gen;
      while (s.sold < want) {
        if (g !== s.gen) return;
        const from = s.sold;
        s.sold = Math.min(want, (Math.floor(from / k.cols) + 1) * k.cols);
        s.moves += 1;
        s.pop = { seats: Array.from({ length: s.sold - from }, (_, j) => from + j), n: s.moves };
        emit();
        fx('tap');
        await sleep(150);
      }
    },
    all: async ({ price = 'low', instant = false } = {}) => {
      s.known = true;
      s.till = true;
      const changed = setHiNow(price === 'high' ? s.sold : 0);
      s.moves += 1;
      s.pop = instant ? null : { seats: Array.from({ length: s.sold }, (_, i) => i), n: s.moves, wave: true };
      s.gain = null;
      s.hop += instant ? 0 : 1;
      emit();
      if (!instant) fx(changed.length ? 'down' : 'up');
      await pause(600, instant);
    },
    hide: () => {
      s.known = false;
      s.pop = null;
      s.gain = null;
      emit();
    },
    till: ({ on } = {}) => {
      s.till = Boolean(on);
      emit();
    },
    goal: ({ on, instant = false } = {}) => {
      s.goal = Boolean(on);
      emit();
      if (on && !instant) fx('jot');
    },
    gap: ({ on } = {}) => {
      s.gap = Boolean(on);
      emit();
    },
    set: ({ hi, instant = false } = {}) => {
      s.known = true;
      return moveTo(hi, instant);
    },
    switch: ({ n = 1, instant = false } = {}) => {
      s.known = true;
      return moveTo(hiCount() + (Math.round(Number(n)) || 0), instant);
    },
    mark: ({ what, on } = {}) => {
      s.marks = { ...s.marks, [what]: Boolean(on) };
      emit();
    },
  };

  /** He touches seat i (act `one`, or the sandbox). */
  function tap(i) {
    const n = Number(i);
    if (!(n >= 0 && n < s.sold) || !s.known) return;
    const free = s.free && !s.mode;
    if (s.mode === 'one') {
      onSeat?.(n);
      return;
    }
    if (!free) return;
    if (s.hi[n] || s.freeLeft <= 0) {
      s.lastBad = n;
      s.hop += 1;
      fx('notyet');
      emit();
      freeCb?.refuse?.(s.hi[n] ? 'again' : 'spent');
      return;
    }
    switchOne(n);
    s.freeLeft -= 1;
    emit();
    if (s.freeLeft === 0) {
      fx('win');
      freeCb?.done?.();
    }
  }

  function switchOne(n) {
    s.hi[n] = true;
    s.lastBad = null;
    s.moves += 1;
    s.pop = { seats: [n], n: s.moves };
    s.gain = { v: k.diff, n: s.moves };
    fx('up');
  }

  /** He presses one of the desk's two buttons (act `all`). */
  function pick(price) {
    if (s.mode !== 'all') return;
    onPick?.(price === 'high' ? 'high' : 'low');
  }

  /** What he types (act `block`): digits only, as many as the hall's count has. */
  function typing(raw) {
    if (s.mode !== 'block') return;
    s.typed = String(raw ?? '').replace(/[^0-9]/g, '').slice(0, String(k.seats).length);
    emit();
  }

  /** He poses the typed number (act `block`). */
  function pose() {
    if (s.mode !== 'block' || !/^\d+$/.test(s.typed)) return;
    const v = Number(s.typed);
    if (v > s.sold) return;
    onPose?.(v);
  }

  const acts = {
    all: (args = {}, ctx = {}) =>
      new Promise((resolve) => {
        const answer = args.answer === 'high' ? 'high' : 'low';
        s.mode = 'all';
        ctx.zone?.({ kind: 'label', text: 'Choisis au guichet le tarif de toute la salle.' });
        emit();
        onPick = async (price) => {
          ctx.hush?.();
          await actions.all({ price });
          if (price === answer) {
            s.mode = null;
            onPick = null;
            emit();
            if (args.right) await ctx.say?.(args.right, 'good');
            resolve();
            return;
          }
          const line = args.say?.[price] ?? args.wrong;
          if (line) ctx.say?.(line, 'bad');
        };
      }),
    one: (args = {}, ctx = {}) =>
      new Promise((resolve) => {
        s.known = true;
        s.till = true;
        s.mode = 'one';
        s.need = Math.max(1, Math.round(Number(args.count ?? 3)) || 3);
        s.done = 0;
        ctx.zone?.({ kind: 'label', text: 'Touche une place bleu clair : elle passe au tarif adulte.' });
        emit();
        onSeat = async (n) => {
          ctx.hush?.();
          if (s.hi[n]) {
            s.lastBad = n;
            s.hop += 1;
            fx('notyet');
            emit();
            const line = args.say?.again ?? args.wrong;
            if (line) ctx.say?.(line, 'bad');
            return;
          }
          switchOne(n);
          s.done += 1;
          if (s.done < s.need) {
            emit();
            return;
          }
          s.mode = null;
          onSeat = null;
          emit();
          if (args.right) await ctx.say?.(args.right, 'good');
          resolve();
        };
      }),
    block: (args = {}, ctx = {}) =>
      new Promise((resolve) => {
        const answer = Number(args.answer);
        s.mode = 'block';
        s.typed = '';
        ctx.zone?.({ kind: 'label', text: 'Tape en bas le nombre de places au tarif adulte, puis « Poser ».' });
        emit();
        onPose = async (v) => {
          const mine = (s.poseGen += 1);
          ctx.hush?.();
          s.hop += 1;
          s.known = true;
          s.till = true;
          await moveTo(v, false);
          if (mine !== s.poseGen || s.mode !== 'block') return;
          if (v === answer) {
            s.mode = null;
            onPose = null;
            emit();
            if (args.right) await ctx.say?.(args.right, 'good');
            resolve();
            return;
          }
          const till = tillValue();
          const line = till < k.takings ? (args.low ?? args.wrong) : till > k.takings ? (args.high ?? args.wrong) : args.wrong;
          if (line) ctx.say?.(line, 'bad');
        };
      }),
  };

  return {
    numbers: k,
    view,
    tap,
    pick,
    typing,
    pose,
    do: (name, args = {}) => (actions[name] ? Promise.resolve(actions[name](args ?? {})).then(() => undefined) : Promise.resolve()),
    act: (name, args, ctx) => (acts[name] ? acts[name](args ?? {}, ctx ?? {}) : Promise.resolve()),
    settle: (name, args = {}) => {
      s.mode = null;
      onPick = onSeat = onPose = null;
      if (name === 'all') {
        s.known = true;
        s.till = true;
        setHiNow(args.answer === 'high' ? s.sold : 0);
      }
      if (name === 'one') {
        s.known = true;
        s.till = true;
        const need = Math.max(1, Math.round(Number(args.count ?? 3)) || 3);
        if (hiCount() < need) setHiNow(need);
      }
      if (name === 'block') {
        s.known = true;
        s.till = true;
        setHiNow(Number(args.answer));
      }
      s.busy = false;
      s.pop = null;
      s.gain = null;
      emit();
      return Promise.resolve();
    },
    stop: () => {
      s.mode = null;
      onPick = onSeat = onPose = null;
      s.marks = {};
      reset({});
      emit();
      return Promise.resolve();
    },
    /** The sandbox: the full hall at the low price, a few seats he may switch ({ max, done, refuse }). */
    free: (on, cb = null) => {
      s.free = Boolean(on);
      freeCb = on ? cb : null;
      if (on) {
        freeMax = Math.max(1, Math.round(Number(cb?.max ?? 6)) || 6);
        s.gen += 1;
        s.sold = k.seats;
        s.known = true;
        s.till = true;
        s.goal = true;
        setHiNow(0);
        s.freeLeft = freeMax;
        s.pop = null;
        s.gain = null;
      }
      emit();
    },
    /** « ↺ » of the sandbox: every seat back at the low price, his seats to switch given back. */
    restore: () => {
      setHiNow(0);
      s.freeLeft = freeMax;
      s.lastBad = null;
      s.pop = null;
      s.gain = null;
      emit();
    },
    dispose: () => {
      s.gen += 1;
      onPick = onSeat = onPose = null;
      freeCb = null;
    },
  };
}

function Seat({ box, state, pop, delay, bad, marked }) {
  return (
    <g className={`tlp-hl-seat ${state}${pop ? ' pop' : ''}${bad ? ' is-bad' : ''}${marked ? ' is-marked' : ''}`} style={pop && delay ? { animationDelay: `${delay}ms` } : undefined}>
      <rect className="back" x={box.x} y={box.y} width={box.w} height={Math.max(3, box.h * 0.32)} rx="2.5" />
      <rect className="pad" x={box.x} y={box.y + box.h * 0.38} width={box.w} height={box.h * 0.62} rx="3.5" />
    </g>
  );
}

export const Scene = forwardRef(function HallScene({ props, sandbox, say, hush, fx }, ref) {
  const fxRef = useRef(fx);
  fxRef.current = fx;
  const sayRef = useRef(say);
  sayRef.current = say;
  const [v, setV] = useState(null);
  const [engine] = useState(() => createHall({ props, onChange: (x) => setV(x), fx: (n) => fxRef.current?.(n) }));
  const [hint, setHint] = useState('');
  useEffect(() => () => engine.dispose(), [engine]);
  useImperativeHandle(ref, () => ({ do: engine.do, act: engine.act, settle: engine.settle, stop: engine.stop }), [engine]);

  const done = sandbox?.done ?? null;
  const max = sandbox?.seats ?? 6;
  useEffect(() => {
    if (!sandbox) {
      engine.free(false);
      return undefined;
    }
    setHint('');
    engine.free(true, {
      max,
      done: () => {
        setHint('done');
        if (done) sayRef.current?.(done);
      },
      refuse: (why) => setHint(why),
    });
    return () => engine.free(false);
  }, [engine, sandbox, done, max]);

  const view = v ?? engine.view();
  const k = engine.numbers;
  const canTap = view.mode === 'one' || (view.free && !view.mode);
  const popSet = new Set(view.pop?.seats ?? []);
  const shown = view.till && view.known;
  const gapV = view.gapValue;
  const tapSeat = (i) => {
    hush?.();
    setHint('');
    engine.tap(i);
  };

  const seats = [];
  for (let i = 0; i < k.seats; i += 1) {
    const state = i >= view.sold ? 'empty' : !view.known ? 'sold' : view.hi[i] ? 'high' : 'low';
    const p = popSet.has(i);
    seats.push(
      <Seat
        key={`${i}-${p ? view.pop.n : 0}`}
        box={seatBox(k, i)}
        state={state}
        pop={p}
        delay={p && view.pop.wave ? Math.floor(i / k.cols) * 40 : 0}
        bad={view.lastBad === i}
        marked={view.marks.seats && i < view.sold}
      />,
    );
  }

  return (
    <>
      <div className="tlp-hl-sky" />
      <div
        className={`tlp-hl-hall${canTap ? ' can-tap' : ''}`}
        data-tl-scene="hall"
        data-tl-sold={view.sold}
        data-tl-known={view.known ? '1' : '0'}
        data-tl-hi={view.known ? view.hiCount : ''}
        data-tl-low={view.known ? view.lowCount : ''}
        data-tl-till={shown ? view.value : ''}
        data-tl-goal={view.goal ? k.takings : ''}
        data-tl-gap={view.gap && gapV !== null ? gapV : ''}
        data-tl-mode={view.mode ?? (view.free ? 'free' : '')}
        data-tl-busy={view.busy ? '1' : '0'}
      >
        <svg viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
          <g opacity=".5">
            <path d="M18 600q12-12 24 0t-8 20-16-20z" fill="#cfe9ea" />
            <path d="M350 588q14-14 28-2t-6 24-22-22z" fill="#ffe9b0" />
          </g>
          {/* the hall's name */}
          <rect x="14" y="10" width={W - 28} height="32" rx="12" fill="#fff" stroke="#16203d" strokeWidth="3" />
          <text x={W / 2} y="32" textAnchor="middle" fontSize="15" fontWeight="700" fill="#16203d">{`${k.title} · ${k.seats} places`}</text>

          {/* the stage */}
          <g className={`tlp-hl-stage${view.sold === k.seats ? ' live' : ''}`}>
            <rect x="40" y="50" width={W - 80} height="34" rx="14" fill="#fff6d6" stroke="#f2b84b" strokeWidth="3" />
            <path d={`M52 50v34M${W - 52} 50v34`} stroke="#f2b84b" strokeWidth="2" strokeDasharray="4 4" />
            <text x={W / 2} y="72" textAnchor="middle" fontSize="14" fontWeight="700" fill="#16203d">Scène</text>
            <g className="note n1"><text x="96" y="74" fontSize="18" fill="#3b6cf6">♪</text></g>
            <g className="note n2"><text x={W - 112} y="74" fontSize="18" fill="#3b6cf6">♫</text></g>
            <path d={`M150 60v18M${W - 150} 60v18`} stroke="#3b6cf6" strokeWidth="2.5" strokeLinecap="round" />
            <circle cx="150" cy="59" r="4" fill="#3b6cf6" />
            <circle cx={W - 150} cy="59" r="4" fill="#3b6cf6" />
          </g>

          {/* the seats */}
          <g className="tlp-hl-seats">{seats}</g>
          <text x={W / 2} y={SEAT_Y0 + SEATS_H + 10} textAnchor="middle" fontSize="12" fontWeight="700" fill="#5c6689">
            {view.sold === k.seats ? 'Complet ce soir' : `${view.sold} place${view.sold > 1 ? 's' : ''} vendue${view.sold > 1 ? 's' : ''} sur ${k.seats}`}
          </text>

          {/* the ticket desk and its two prices */}
          <g className={`tlp-hl-desk${view.marks.desk ? ' is-marked' : ''}`}>
            <rect x="14" y="322" width={W - 28} height="72" rx="16" fill="#f6f1ff" stroke="#16203d" strokeWidth="3" />
            <text x="30" y="340" fontSize="11.5" fontWeight="700" fill="#5c6689">Guichet</text>
            {[
              { x: 28, name: k.lowName, price: k.low, n: view.known ? view.lowCount : null, tone: 'low' },
              { x: W / 2 + 4, name: k.highName, price: k.high, n: view.known ? view.hiCount : null, tone: 'high' },
            ].map((t) => (
              <g key={t.tone}>
                <rect className="tag" x={t.x} y="346" width={W / 2 - 32} height="40" rx="10" fill="#fff" stroke="#3b6cf6" strokeWidth="2.5" />
                <g className={`tlp-hl-seat ${t.tone}`}>
                  <rect className="back" x={t.x + 10} y="355" width="18" height="6" rx="2.5" />
                  <rect className="pad" x={t.x + 10} y="363" width="18" height="12" rx="3.5" />
                </g>
                <text x={t.x + 36} y="363" fontSize="13" fontWeight="700" fill="#16203d">{`${t.name} · ${t.price} €`}</text>
                <text x={t.x + 36} y="380" fontSize="12.5" fontWeight="600" fill="#5c6689" data-tl-count={t.tone}>{t.n === null ? '× ?' : `× ${t.n}`}</text>
              </g>
            ))}
          </g>

          {/* the till */}
          <g className={`tlp-hl-till${view.marks.till ? ' is-marked' : ''}`}>
            <path d="M30 470l14-62h148l14 62z" fill="#d8e3ff" stroke="#16203d" strokeWidth="3" strokeLinejoin="round" />
            <rect x="50" y="414" width="136" height="40" rx="9" fill="#eef9f2" stroke="#3b6cf6" strokeWidth="2.5" />
            <text key={shown ? view.value : 'off'} className={shown ? 'tlp-hl-digits bump' : 'tlp-hl-digits'} x="178" y="443" textAnchor="end" fontSize="24" fontWeight="800" fill="#16203d" data-tl-till-label>
              {shown ? `${frEuros(view.value)} €` : '… €'}
            </text>
            <rect x="24" y="470" width="188" height="44" rx="8" fill="#f4f7ff" stroke="#16203d" strokeWidth="3" />
            <path d="M40 492h156" stroke="#9fb3ee" strokeWidth="2" />
            <circle cx="118" cy="492" r="4" fill="#3b6cf6" />
            {[0, 1, 2, 3].map((j) => (
              <rect key={j} x={62 + j * 30} y="458" width="20" height="8" rx="3" fill="#fff" stroke="#3b6cf6" strokeWidth="1.5" />
            ))}
            <text x="118" y="530" textAnchor="middle" fontSize="12" fontWeight="700" fill="#5c6689">Caisse</text>
            {view.gain && view.gain.v !== 0 && (
              <text key={view.gain.n} className="tlp-hl-gain" x="186" y="410" textAnchor="end" fontSize="16" fontWeight="800" fill={view.gain.v > 0 ? '#2a50c8' : '#b8386f'}>
                {`${view.gain.v > 0 ? '+' : '−'}${frEuros(Math.abs(view.gain.v))} €`}
              </text>
            )}
          </g>

          {/* the evening's receipt */}
          {view.goal && (
            <g className={`tlp-hl-receipt${view.marks.goal ? ' is-marked' : ''}`} data-tl-receipt>
              <path d={RECEIPT} fill="#fff" stroke="#16203d" strokeWidth="2.5" strokeLinejoin="round" />
              <text x="304" y="430" textAnchor="middle" fontSize="12" fontWeight="700" fill="#5c6689">Recette du soir</text>
              <path d="M250 440h108" stroke="#c9d3f2" strokeWidth="1.5" strokeDasharray="3 3" />
              <text x="304" y="474" textAnchor="middle" fontSize="25" fontWeight="800" fill="#16203d">{`${frEuros(k.takings)} €`}</text>
              <text x="304" y="496" textAnchor="middle" fontSize="11" fontWeight="600" fill="#5c6689">{`${k.seats} places · complet`}</text>
            </g>
          )}

          {/* the gap between the till and the receipt */}
          {view.gap && gapV !== null && shown && (
            <g className={`tlp-hl-gap${gapV === 0 ? ' met' : ''}${view.marks.gap ? ' is-marked' : ''}`} data-tl-gap-pill>
              <path d="M186 434h44" stroke={gapV === 0 ? '#2fae6b' : '#e86fa3'} strokeWidth="3" strokeDasharray="6 4" />
              <rect x={W / 2 - 92} y="534" width="184" height="26" rx="13" fill="#fff" stroke={gapV === 0 ? '#2fae6b' : '#e86fa3'} strokeWidth="2.5" />
              <text x={W / 2} y="552" textAnchor="middle" fontSize="13.5" fontWeight="700" fill="#16203d">
                {gapV === 0 ? 'caisse = recette' : gapV > 0 ? `il manque ${frEuros(gapV)} €` : `${frEuros(-gapV)} € de trop`}
              </text>
            </g>
          )}
        </svg>

        {/* his touches on the seats (act one, the sandbox) */}
        {canTap &&
          Array.from({ length: view.sold }, (_, i) => {
            const b = seatBox(k, i);
            return (
              <button
                key={i}
                type="button"
                className={`tlp-hl-hit${view.hi[i] ? ' hi' : ''}`}
                style={{ left: b.x - 1, top: b.y - 1, width: b.w + 2, height: b.h + 2 }}
                data-tl-seat={i}
                data-tl-price={view.hi[i] ? 'high' : 'low'}
                aria-label={`Place ${i + 1} : ${view.hi[i] ? k.highName : k.lowName}`}
                onClick={() => tapSeat(i)}
              />
            );
          })}

        {/* his choice of one price for the whole hall (act all) */}
        {view.mode === 'all' && (
          <div className="tlp-hl-ctl">
            <span className="lab">Toute la salle :</span>
            <button type="button" className="tlp-btn" data-tl-all="low" onClick={() => engine.pick('low')}>{`à ${k.low} €`}</button>
            <button type="button" className="tlp-btn" data-tl-all="high" onClick={() => engine.pick('high')}>{`à ${k.high} €`}</button>
          </div>
        )}

        {/* his count of seats one by one (act one) */}
        {view.mode === 'one' && (
          <div className="tlp-hl-ctl">
            <span className="lab">{`Places changées : ${view.done} / ${view.need}`}</span>
            <span className="hint">Touche une place bleu clair.</span>
          </div>
        )}

        {/* his typed number of seats at the high price (act block) */}
        {view.mode === 'block' && (
          <form
            className="tlp-hl-ctl"
            onSubmit={(e) => {
              e.preventDefault();
              engine.pose();
            }}
          >
            <label htmlFor="tlp-hl-in" className="lab">{`Places ${k.highName}s :`}</label>
            <input
              id="tlp-hl-in"
              className="tlp-hl-in"
              inputMode="numeric"
              autoComplete="off"
              placeholder="?"
              data-tl-hall-in
              value={view.typed}
              onChange={(e) => engine.typing(e.target.value)}
            />
            <button type="submit" className="tlp-btn y" data-tl-hall-go disabled={view.busy || !/^\d+$/.test(view.typed) || Number(view.typed) > view.sold}>Poser</button>
            <span className="hint">{`⌨ tape le nombre, de 0 à ${view.sold}`}</span>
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
                engine.restore();
              }}
            >
              ↺
            </button>
            <p className="tlp-hl-say">
              {hint === 'done' || (view.free && view.freeLeft === 0)
                ? 'Plus de place à changer. Regarde ce que la caisse a fait.'
                : hint === 'again'
                  ? 'Celle-ci est déjà au tarif adulte : touche une place bleu clair.'
                  : `Touche une place bleu clair : elle passe au tarif adulte. Encore ${view.freeLeft}.`}
            </p>
          </div>
        </div>
      )}
    </>
  );
});
