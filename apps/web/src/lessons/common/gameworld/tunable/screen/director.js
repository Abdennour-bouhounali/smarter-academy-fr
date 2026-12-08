/**
 * THE SCENE KIND `screen` — ITS DIRECTOR: the state of the scene and everything that happens in it, in plain JS (no
 * React): the screen (how wide the curtains leave it, how far the canvas is down, lit or not), his handles, the
 * launches — the projector lights the image and its area is counted, or the remote moves both motors to his x —, his
 * rows kept in the table, the goals one after the other. A `plates` goal: the plate shapes he lays on the two motors
 * (`lay`, `carry`, ↑ ↓) and the number of each ☐ he types (digits, ⌫). An `isolate` goal: the area of ONE photo he types on
 * a photo of the wall (`photo` puts the field on the photo he taps); the launch covers the wall with his photos. `ScreenScene.jsx` only draws `M` after every `bump()`. The
 * mathematics and the words are `screen.js`'s; the frame's services are `ctx` (`scenes.js`).
 */
import {
  addRow,
  askTex,
  HANDLES,
  hisPlates,
  holdTex,
  isSquare,
  nextIndex,
  outcomeOf,
  platesCodes,
  platesReady,
  RANGE,
  runWords,
  setHandle,
  SHAPES,
  solutionsOf,
  startHis,
  targetOf,
  winOf,
} from './screen';

const NB = ' ';
const X_KINDS = ['zero', 'solve', 'frame'];

export function director(S, ctx, bump) {
  const M = {
    g: -1,
    goal: null,
    idx: 0,
    nums: [],
    his: {},
    handle: 0,
    running: false,
    run: null, // the launch being played or just played: { id, ok, live, … }
    view: { A: 3, B: 2 }, // what the screen is set to: its width and its height (signed, m)
    lit: false, // the projector is on: the image and its area show
    count: 1, // how far the area's counter has run (0 … 1)
    x: null, // the value of x the remote shows
    rows: [],
    found: [], // what he has found in the question in play: ways of `dark`, zeros of `zero`
    tried: [],
    met: false,
    miss: 0,
    tries: 0,
    served: 0,
    done: false,
    fade: 1,
    pull: 0,
    ask: null,
    gems: [],
    drag: null, // a `plates` goal: the plate shape in his hand (`hand.js`)
    photo: 0, // an `isolate` goal: the photo of the wall his number is typed on
    cover: 0, // an `isolate` goal: how far his photos have covered the wall (0 … 1)
  };
  let dead = false;
  let seq = 0;
  let typed = '';
  const motion = ctx.motion;
  const beat = (ms) => ctx.wait(motion ? ms : Math.min(ms, 120));
  const goal = () => M.goal;
  const kind = () => M.goal?.kind;
  const handles = () => HANDLES[kind()] ?? [];
  const launchWord = () =>
    ({ plates: 'Tester', count: 'Compter', isolate: 'Couvrir' })[kind()] ??
    (X_KINDS.includes(kind()) ? 'Régler' : 'Projeter');

  function refresh() {
    const G = goal();
    if (!G) return;
    if (!M.run && !M.done) ctx.formula(`$${askTex(G, M.nums, M.his)}$`);
    ctx.lever.set({ ready: !M.running && !M.done, label: launchWord(), onPull: pull });
    bump();
  }

  function deal(i) {
    const G = goal();
    M.idx = i;
    M.nums = G.pool ? [...G.pool[i]] : [];
    M.his = startHis(G, M.nums);
    M.handle = 0;
    M.run = null;
    M.lit = false;
    M.count = 1;
    M.x = null;
    M.found = [];
    M.met = false;
    M.photo = 0;
    M.cover = 0;
    M.rows = G.kind === 'try' || G.kind === 'dark' ? M.rows : [];
    typed = '';
    if (G.kind === 'try' || G.kind === 'dark') M.view = { A: M.his.w, B: M.his.h };
    else if (G.kind === 'area') M.view = { A: M.nums[0], B: M.nums[1] };
    else M.view = isSquare(G) ? { A: 4, B: 4 } : { A: 4, B: 3 };
    if (G.kind === 'zero') ctx.battery.set(G.battery ?? 8);
    M.ask = G.ask?.(M.nums) ?? null;
  }
  function enter(g) {
    const G = S.goals[g];
    const before = kind();
    M.g = g;
    M.goal = G;
    M.tries = 0;
    M.served = 0;
    M.tried = [];
    if (!(before === 'try' && G.kind === 'dark')) M.rows = [];
    ctx.battery.set(G.once ? 1 : (G.battery ?? 4));
    deal(0);
    if (G.intro) ctx.say(G.intro);
    refresh();
  }
  async function nextGoal() {
    await beat(900);
    if (dead) return;
    if (M.g + 1 < S.goals.length) {
      await fadeTo(() => enter(M.g + 1));
    } else {
      M.done = true;
      refresh();
      ctx.onDone({ miss: M.miss });
    }
  }

  // ───────────────────────── the handles ─────────────────────────
  function setHis(name, v, quiet = false) {
    if (M.running || M.done || !goal()) return;
    const next = setHandle(M.his, name, v);
    if (next === M.his) return;
    M.his = next;
    // what was projected is over; the curtains and the canvas follow his hands at once
    M.run = null;
    M.lit = false;
    if (name === 'w' || name === 'h') M.view = { A: next.w, B: next.h };
    if (!quiet) ctx.sound('click', Math.abs(Math.round(v)) % 15);
    refresh();
  }
  /** A field emptied: no number in it any more (an `isolate` goal's area). */
  function clear(name) {
    if (M.his[name] === null) return;
    M.his = { ...M.his, [name]: null };
    M.run = null;
    M.lit = false;
    ctx.sound('erase');
    refresh();
  }
  /** An `isolate` goal: he taps a photo of the wall — his number is typed on it. */
  function photo(i) {
    if (M.running || M.done || kind() !== 'isolate') return;
    typed = '';
    M.photo = i;
    ctx.sound('select', i + 2);
    bump();
  }
  // ───────────────────────── a `plates` goal: shapes laid on the motors, the numbers typed ─────────────────────────
  const hasBox = (m) => m === 'minus' || m === 'plus';
  /** The shape `shape` (or null: the motor emptied) laid on motor 1 or 2. */
  function lay(motor, shape) {
    if (M.running || M.done || kind() !== 'plates') return;
    const m = `m${motor}`;
    if (M.his[m] === shape) return;
    M.his = { ...M.his, [m]: shape, ...(shape ? {} : { [`k${motor}`]: null }) };
    M.run = null;
    M.lit = false;
    typed = '';
    ctx.sound(shape ? 'fit' : 'erase');
    refresh();
  }
  /** The plate of motor `from` carried onto motor `to`: the two motors swap what they hold. */
  function carry(from, to) {
    if (M.running || M.done || kind() !== 'plates' || from === to) return;
    const h = M.his;
    M.his = {
      ...h,
      [`m${to}`]: h[`m${from}`],
      [`k${to}`]: h[`k${from}`],
      [`m${from}`]: h[`m${to}`],
      [`k${from}`]: h[`k${to}`],
    };
    M.run = null;
    M.lit = false;
    typed = '';
    ctx.sound('fit');
    refresh();
  }
  /** The number of the ☐ of a motor, TYPED: digits, ⌫ (99 at most; a number beyond starts again). */
  function typePlate(motor, key, digit) {
    const k = `k${motor}`;
    if (key === 'digit')
      typed = Number(`${typed}${digit}`) > RANGE[k][1] ? String(digit) : `${typed}${digit}`.replace(/^0+(?=\d)/, '');
    else typed = (typed || (M.his[k] == null ? '' : String(M.his[k]))).slice(0, -1);
    M.his = { ...M.his, [k]: typed === '' ? null : Number(typed) };
    M.run = null;
    M.lit = false;
    ctx.sound(key === 'back' ? 'erase' : 'click', (M.his[k] ?? 0) % 15);
    refresh();
    return true;
  }
  /** The keys of a `plates` goal on the motor in focus: ↑ ↓ change its shape, digits type its ☐, ⌫ erases. */
  function platesKey(key, digit) {
    const motor = M.handle + 1;
    const m = M.his[`m${motor}`];
    if (key === 'up' || key === 'down') {
      const i = SHAPES.indexOf(m);
      const n = SHAPES.length;
      lay(motor, SHAPES[i < 0 ? (key === 'up' ? 0 : n - 1) : (i + (key === 'up' ? 1 : n - 1)) % n]);
      return true;
    }
    if (key === 'digit') return hasBox(m) ? typePlate(motor, key, digit) : false;
    if (key === 'back') {
      if (hasBox(m) && (typed || M.his[`k${motor}`] != null)) return typePlate(motor, key);
      if (m) lay(motor, null);
      return true;
    }
    return false;
  }

  function onKey(key, { shift = false, digit } = {}) {
    if (M.running || M.done || !goal()) return false;
    const H = handles();
    if (key !== 'digit' && key !== 'back') typed = '';
    const name = H[M.handle];
    const now = M.his[name];
    if ((key === 'left' || key === 'right') && H.length > 1) {
      M.handle = (M.handle + (key === 'right' ? 1 : -1) + H.length) % H.length;
      ctx.sound('select', M.handle + 2);
      bump();
      return true;
    }
    if (kind() === 'plates') return platesKey(key, digit);
    const d = key === 'up' || key === 'right' ? 1 : key === 'down' || key === 'left' ? -1 : 0;
    if (d) setHis(name, now + d * (shift && (name === 'y' || name === 'a') ? 10 : 1));
    else if (key === 'digit' || key === 'back') {
      // digits write the number; a number that leaves the handle's range starts again with the last digit
      if (key === 'digit') typed = Number(`${typed}${digit}`) > RANGE[name][1] ? String(digit) : `${typed}${digit}`;
      else typed = (typed || String(Math.abs(now ?? ''))).slice(0, -1);
      // the area of a photo erased to nothing is no number: « ☐ » again
      if (typed === '' && kind() === 'isolate') clear(name);
      else setHis(name, Number(typed));
    }
    return Boolean(d) || key === 'digit' || key === 'back';
  }

  // ───────────────────────── what moves ─────────────────────────
  /** Runs `step(u)` for u from 0 to 1 over `seconds`. */
  function glide(seconds, step) {
    return new Promise((resolve) => {
      if (!motion) {
        step(1);
        bump();
        resolve();
        return;
      }
      let u = 0;
      let last = 0;
      const off = ctx.frame((dt) => {
        if (dead) return off();
        u = Math.min(1, u + dt / seconds);
        step(u);
        const k = Math.floor(u * 8);
        if (k !== last) {
          last = k;
          ctx.sound('tick', k % 12);
        }
        bump();
        if (u >= 1) {
          off();
          resolve();
        }
        return undefined;
      });
    });
  }
  /** The projector lights the image: its area is counted. */
  async function project() {
    M.lit = true;
    M.count = 0;
    await glide(0.8, (u) => {
      M.count = u;
    });
  }
  /** The remote is set to x: both motors move the screen to their sizes. */
  async function tune(t) {
    const from = { ...M.view };
    M.x = t.x;
    M.lit = true;
    M.count = 1;
    await glide(0.9, (u) => {
      M.view = { A: from.A + (t.A - from.A) * u, B: from.B + (t.B - from.B) * u };
    });
    M.view = { A: t.A, B: t.B };
  }

  // ───────────────────────── a launch ─────────────────────────
  async function pull() {
    if (M.running || M.done || !goal()) return;
    if (kind() === 'plates' && !platesReady(M.his)) {
      // nothing to multiply yet: no launch, no cell spent
      ctx.sound('rest');
      ctx.say(runWords(goal(), M.nums, { empty: true }, M.his));
      return;
    }
    if (kind() === 'isolate' && !Number.isInteger(M.his.a)) {
      // no area typed yet: no launch, no cell spent
      ctx.sound('rest');
      ctx.say(runWords(goal(), M.nums, { empty: true }, M.his));
      return;
    }
    M.running = true;
    typed = '';
    M.pull += 1;
    refresh();
    await ctx.battery.spend();
    try {
      await run();
    } finally {
      M.running = false;
      if (!dead) refresh();
    }
  }
  const gem = () => {
    ctx.onServed({ gem: true });
    M.gems.push({ id: (seq += 1), t: 1.4 });
  };
  async function run() {
    const G = goal();
    const first = M.tries === 0;
    M.tries += 1;
    const his = { ...M.his };
    const o = outcomeOf(G, M.nums, his, M.found);
    const T = targetOf(G, M.nums);
    /** A row of his table: x, both sizes and their product — on the square screen, x and the area. */
    const cells = (t) => (isSquare(G) ? [t.x, t.p] : [t.x, t.A, t.B, t.p]);
    seq += 1;
    M.run = { id: seq, ...o, live: true };
    bump();
    await beat(250);
    if (dead) return undefined;
    // —— what the room plays ——
    if (G.kind === 'try' || G.kind === 'dark' || G.kind === 'area') {
      await project();
      if (dead) return undefined;
      M.rows = addRow(M.rows, { id: `${o.w}x${o.h}`, cells: [o.w, o.h, o.area] });
    } else if (G.kind === 'zero') {
      await tune(o);
      if (dead) return undefined;
      M.rows = addRow(M.rows, { id: `x${o.x}`, cells: cells(o) });
    } else if (G.kind === 'count') {
      // the room tries every setting of the remote, one after the other
      const [lo, hi] = RANGE.x;
      M.lit = true;
      M.count = 1;
      await glide(2.4, (u) => {
        const x = lo + (hi - lo) * u;
        M.x = Math.round(x);
        M.view = { A: x, B: x };
      });
      if (dead) return undefined;
      M.x = null;
      M.lit = false;
      M.view = { A: 4, B: 4 };
      if (o.ok) o.sols.forEach((x) => (M.rows = addRow(M.rows, { id: `x${x}`, cells: [x, x * x] })));
    } else if (G.kind === 'isolate') {
      // HIS photos cover the wall, one after the other, then the strip; the room counts what they cover
      await glide(1.4, (u) => {
        M.cover = u;
      });
      if (dead) return undefined;
      ctx.sound(o.ok ? 'fit' : 'rest');
      bump();
      await beat(700);
      if (dead) return undefined;
      // a right area: the room sets the remote by itself on the two settings whose photo has that area
      for (const t of o.tests) {
        await tune(t);
        if (dead) return undefined;
        M.rows = addRow(M.rows, { id: `x${t.x}`, cells: cells(t) });
        ctx.sound('fit');
        bump();
        await beat(800);
        if (dead) return undefined;
      }
      if (o.ok) ctx.lived?.({ wall: [...M.nums] });
    } else if (G.kind === 'solve' || G.kind === 'frame') {
      for (const t of o.tests) {
        await tune(t);
        if (dead) return undefined;
        M.rows = addRow(M.rows, { id: `x${t.x}`, cells: cells(t) });
        const hit = G.kind === 'frame' ? o.ok : t.p === T;
        ctx.sound(hit ? 'fit' : 'rest');
        bump();
        await beat(900);
        if (dead) return undefined;
        if (G.kind !== 'frame' && !hit) break;
      }
    } else {
      // `plates`: the room multiplies HIS plates (the formula line writes his product, developed), then compares
      ctx.formula(`$${holdTex(G, M.nums, o)}$`);
      for (const r of o.rows) {
        M.rows = addRow(M.rows, { id: `x${r.x}`, cells: [r.x, r.card, r.mine], off: r.card !== r.mine });
        ctx.sound(r.card === r.mine ? 'tick' : 'rest', r.x);
        bump();
        await beat(650);
        if (dead) return undefined;
        if (r.card !== r.mine) break;
      }
      // right plates: the room turns the remote by itself — the image goes out at each value that zeroes a plate
      const [p, q] = o.plates;
      for (const x of o.zeros) {
        await tune({ x, A: p[0] * x + p[1], B: q[0] * x + q[1] });
        if (dead) return undefined;
        ctx.sound('fit');
        await beat(700);
        if (dead) return undefined;
      }
      if (o.ok) ctx.lived?.({ card: [...M.nums], plates: o.plates });
    }
    M.run = { ...M.run, live: false };
    bump(); // the launch is over: what it left is drawn at once (the wall writes what his photos cover)
    const tex = holdTex(G, M.nums, o);
    if (tex) ctx.formula(`$${tex}$`);

    // —— what it is worth ——
    if (G.kind === 'try') {
      const id = `${o.w}x${o.h}`;
      if (M.tried.includes(id)) {
        ctx.sound('rest');
        ctx.say(`Tu as déjà projeté cette image${NB}: change la largeur ou la hauteur, puis relance.`);
        return undefined;
      }
      M.tried.push(id);
      M.served += 1;
      ctx.sound('fit');
      ctx.say(runWords(G, M.nums, o, his), 'happy');
      bump();
      if (M.served < (G.need ?? 1)) return undefined;
      M.met = true;
      gem();
      bump();
      await beat(1700);
      if (dead) return undefined;
      return nextGoal();
    }
    if (G.kind === 'dark' || G.kind === 'zero') {
      // a search: a launch that does not put the image out is no miss
      const total = G.kind === 'dark' ? 2 : solutionsOf(G, M.nums).length;
      if (o.ok) M.found = [...M.found, G.kind === 'dark' ? o.way : o.x];
      const left = total - M.found.length;
      ctx.sound(o.ok ? 'fit' : 'rest');
      ctx.say(runWords(G, M.nums, o, his, left), o.ok ? 'happy' : '');
      bump();
      if (!o.ok || left > 0) return undefined;
      return after(true);
    }
    ctx.sound(o.ok ? 'fit' : 'rest');
    ctx.say(runWords(G, M.nums, o, his), o.ok ? 'happy' : '');
    if (G.evidence) {
      const values = {
        area: [his.y],
        solve: [Math.min(his.s1, his.s2), Math.max(his.s1, his.s2)],
        plates: o.plates ? platesCodes(o.plates) : [],
        count: [his.n],
        frame: [his.n],
        isolate: [his.a],
      };
      ctx.evidence({ id: 'once', build: G.evidence(M.nums), values: values[G.kind], ok: o.ok, first });
    }
    return after(o.ok);
  }

  /** After a run: a gem and the next goal — or a neutral beat, and NEW numbers when the goal has a pool. */
  async function after(ok) {
    const G = goal();
    if (ok) {
      M.met = true;
      M.served += 1;
      gem();
      bump();
      await beat(1700);
      if (dead) return undefined;
      if (M.served >= (G.need ?? 1) || !G.pool) return nextGoal();
      await fadeTo(() => deal(nextIndex(G.pool, M.idx)));
      if (dead) return undefined;
      ctx.say(G.again ?? 'Encore une, avec d’autres nombres.');
      return undefined;
    }
    M.miss += 1;
    await beat(2300);
    if (dead) return undefined;
    await fadeTo(() => deal(nextIndex(G.pool, M.idx)));
    if (dead) return undefined;
    if (G.once) ctx.battery.set(1);
    ctx.say(
      G.once
        ? `Un seul essai par question${NB}: en voici une autre.`
        : `On ne refait pas le même essai${NB}: voici une autre question.`,
    );
    return undefined;
  }
  /** The scene fades out, the change is made, it fades in. */
  async function fadeTo(change) {
    M.fade = 0;
    bump();
    await beat(350);
    if (dead) return;
    change();
    M.fade = 1;
    refresh();
  }

  // ───────────────────────── « Démo ▸ »: the current goal, played with the same gestures ─────────────────────────
  async function solve() {
    if (M.running || M.done || !goal()) return;
    if (kind() === 'plates') M.his = { ...winOf(goal(), M.nums) };
    else Object.entries(winOf(goal(), M.nums, M.found, M.tried)).forEach(([name, v]) => setHis(name, v, true));
    await pull();
  }

  function frame(dt) {
    if (!M.gems.length) return;
    M.gems = M.gems.filter((g) => (g.t -= dt) > 0);
    bump();
  }
  let off = null;

  return {
    M,
    handles,
    setHis: (name, v) => ((typed = ''), setHis(name, v)),
    focus(h) {
      const i = handles().indexOf(h);
      if (i >= 0 && i !== M.handle) {
        typed = '';
        M.handle = i;
        ctx.sound('select', i + 2);
        bump();
      }
    },
    onKey,
    lay,
    carry,
    photo,
    pull,
    solve,
    start() {
      off = ctx.frame(frame);
      enter(0);
    },
    stop() {
      dead = true;
      off?.();
    },
    state: () => ({
      goal: M.g,
      kind: kind(),
      need: goal()?.need ?? 1,
      once: Boolean(goal()?.once),
      card: Boolean(goal()?.card),
      square: isSquare(goal()),
      running: M.running,
      settled: !M.running && M.fade === 1,
      done: M.done,
      nums: [...M.nums],
      his: { ...M.his },
      plates: kind() === 'plates' ? hisPlates(M.his) : null,
      photo: M.photo,
      cover: M.cover,
      handle: handles()[M.handle] ?? null,
      handles: handles(),
      rows: M.rows.map((r) => [...r.cells]),
      found: [...M.found],
      tried: [...M.tried],
      view: { ...M.view },
      lit: M.lit,
      run: M.run ? { ok: M.run.ok, live: M.run.live } : null,
      met: M.met,
      miss: M.miss,
      tries: M.tries,
      served: M.served,
    }),
  };
}
