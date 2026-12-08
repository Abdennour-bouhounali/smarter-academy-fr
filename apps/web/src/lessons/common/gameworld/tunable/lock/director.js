/**
 * THE SCENE KIND `lock` — ITS DIRECTOR: the state of the scene and everything that happens in it, in plain JS (no
 * React): the basins dealt, his handles (his flag on the clock line; in a `write` goal the four plates), the launches
 * and what the world plays — the water rising or falling as time runs, then THE HOLD at his flag: the two levels side
 * by side, the gate that opens or stays shut —, the goals one after the other. `LockScene.jsx` only draws `M` after
 * every `bump()`. The mathematics and the words are `lock.js`'s; the frame's services are `ctx` (`scenes.js`).
 */
import {
  addTry,
  askTex,
  atTex,
  equationTex,
  meetOf,
  nextIndex,
  nudgeFlag,
  outcomeAt,
  PLATES,
  RANGE,
  runWords,
  setPlate,
  spanOf,
  startFlag,
  startPlates,
  topOf,
  triedWords,
  writeOutcome,
  writeWords,
} from './lock';

/** The longest a watched run lasts (s), the shortest, and a run that JUMPS (one launch on a long clock line). */
const RUN_MAX = 5.4;
const RUN_MIN = 2;
const JUMP = 1.1;

export function director(S, ctx, bump) {
  const M = {
    g: -1,
    goal: null,
    idx: 0,
    nums: [1, 0, 1, 0],
    flag: 0,
    his: startPlates(),
    handle: 0,
    running: false,
    t: 0,
    span: 8,
    step: 1,
    top: 20,
    hold: null, // the hold at his flag: { id, T, same } — or, in a `write` goal, { id, T, same, part }
    open: 0, // the gate, 0 shut … 1 open
    sail: 0, // the barge, 0 in the left basin … 1 through the gate
    met: false,
    miss: 0,
    tries: 0,
    served: 0,
    done: false,
    fade: 1,
    pull: 0,
    ask: null,
    gems: [],
    rows: [], // a `try` goal: his table, { T, left, right } per minute he ran
  };
  let dead = false;
  let seq = 0;
  let typed = '';
  const motion = ctx.motion;
  const beat = (ms) => ctx.wait(motion ? ms : Math.min(ms, 120));
  const goal = () => M.goal;
  const kind = () => M.goal?.kind;
  const handles = () => (kind() === 'write' ? PLATES : ['flag']);
  const until = () => M.goal?.until ?? 4;

  /** Everything that depends on the handles, said again: the formula line, the lever. */
  function refresh() {
    const G = goal();
    if (!G) return;
    if (!M.hold && !M.done) {
      // a `write` goal shows HIS equation growing under his hand; `try` and `meet` ask the equation at HIS minute
      ctx.formula(kind() === 'write' ? `$${equationTex(M.his)}$` : `$${askTex(M.nums, M.flag)}$`);
    }
    ctx.lever.set({ ready: !M.running && !M.done, label: 'Lancer', onPull: pull });
    bump();
  }

  function deal(i) {
    const G = goal();
    M.idx = i;
    M.nums = [...G.pool[i]];
    M.span = spanOf(G);
    M.step = G.step ?? 1;
    M.top = topOf(G, M.span);
    M.t = 0;
    M.hold = null;
    M.open = 0;
    M.sail = 0;
    M.met = false;
    M.flag = G.kind === 'write' ? until() : startFlag(M.nums, M.span, M.step);
    M.his = startPlates();
    M.handle = 0;
    typed = '';
    M.ask = G.ask?.(M.nums) ?? null;
  }

  function enter(g) {
    const G = S.goals[g];
    M.g = g;
    M.goal = G;
    M.tries = 0;
    M.served = 0;
    M.rows = [];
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
  function setFlag(v, quiet = false) {
    if (M.running || M.done || kind() === 'write') return;
    const n = nudgeFlag(v, 0, M.span, M.step);
    if (n === M.flag) return;
    M.flag = n;
    if (!quiet) ctx.sound('tick', Math.round(n) % 12);
    refresh();
  }
  function setHis(name, v, quiet = false) {
    if (M.running || M.done || kind() !== 'write') return;
    const next = setPlate(M.his, name, v);
    if (next.every((x, i) => x === M.his[i])) return;
    M.his = next;
    if (!quiet) ctx.sound('click', Math.abs(Math.round(v)) % 15);
    refresh();
  }
  /** Digits typed on a handle: a number written from the left; past the top it starts again with the digit. */
  const typeInto = (key, digit, now, top) => {
    if (key === 'digit') {
      typed = Number(`${typed}${digit}`) > top ? String(digit) : `${typed}${digit}`.replace(/^0+(?=\d)/, '');
    } else typed = (typed || String(Math.abs(now))).slice(0, -1);
    return Number(typed);
  };
  function onKey(key, { shift = false, digit } = {}) {
    if (M.running || M.done || !goal()) return false;
    const H = handles();
    if (key !== 'digit' && key !== 'back') typed = '';
    if (key === 'left' || key === 'right') {
      if (H.length < 2) {
        // one handle: ← → move the flag, as ↑ ↓ do
        setFlag(M.flag + (key === 'right' ? 1 : -1) * M.step * (shift ? 5 : 1));
        return true;
      }
      M.handle = (M.handle + (key === 'right' ? 1 : -1) + H.length) % H.length;
      ctx.sound('select', M.handle + 2);
      bump();
      return true;
    }
    const d = key === 'up' ? 1 : key === 'down' ? -1 : 0;
    if (kind() === 'write') {
      const name = H[M.handle];
      const now = M.his[M.handle];
      if (d) setHis(name, now + d * (shift ? 5 : 1));
      else if (key === 'digit' || key === 'back') {
        // digits write the size; the sign of a rise stays the one he chose with ↓
        const size = typeInto(key, digit, now, RANGE[name[0]][1]);
        setHis(name, now < 0 ? -size : size);
      }
      return Boolean(d) || key === 'digit' || key === 'back';
    }
    if (d) setFlag(M.flag + d * M.step * (shift ? 5 : 1));
    else if (key === 'digit' || key === 'back') setFlag(typeInto(key, digit, M.flag, M.span));
    return Boolean(d) || key === 'digit' || key === 'back';
  }

  // ───────────────────────── time running ─────────────────────────
  /** A value of the model eased from where it is to `to` in `secs` seconds (the gate, the barge). */
  function glide(name, to, secs) {
    return new Promise((resolve) => {
      if (!motion) {
        M[name] = to;
        bump();
        resolve();
        return;
      }
      const from = M[name];
      let u = 0;
      const off = ctx.frame((dt) => {
        if (dead) return off();
        u = Math.min(1, u + dt / secs);
        const e = u < 0.5 ? 2 * u * u : 1 - (-2 * u + 2) ** 2 / 2;
        M[name] = from + (to - from) * e;
        bump();
        if (u >= 1) {
          off();
          resolve();
        }
        return undefined;
      });
    });
  }
  /** Time runs from where it is to `to`: the water moves, each whole minute ticks. */
  function runTo(to, { jump = false } = {}) {
    return new Promise((resolve) => {
      const from = M.t;
      if (!motion || to <= from) {
        M.t = to;
        bump();
        resolve();
        return;
      }
      const secs = jump ? JUMP : Math.max(RUN_MIN, Math.min(RUN_MAX, ((to - from) / M.span) * RUN_MAX));
      const rate = (to - from) / secs;
      const off = ctx.frame((dt) => {
        if (dead) return off();
        const t0 = M.t;
        const t1 = Math.min(to, t0 + rate * dt);
        if (!jump && Math.floor(t1 + 1e-9) > Math.floor(t0 + 1e-9)) ctx.sound('hop', Math.floor(t1) % 5);
        M.t = t1;
        bump();
        if (t1 >= to) {
          off();
          resolve();
        }
        return undefined;
      });
    });
  }

  // ───────────────────────── a launch ─────────────────────────
  async function pull() {
    if (M.running || M.done || !goal()) return;
    if (kind() === 'try' && M.rows.some((r) => r.T === M.flag)) {
      // a minute he has already run: nothing to see again, nothing spent
      ctx.sound('rest');
      ctx.say(triedWords(M.flag));
      return;
    }
    M.running = true;
    M.pull += 1;
    refresh();
    await ctx.battery.spend();
    try {
      await (kind() === 'write' ? runWrite() : kind() === 'try' ? runTry() : runMeet());
    } finally {
      M.running = false;
      if (!dead) refresh();
    }
  }
  /** THE HOLD at T: time stops, the two levels stand side by side (the scene draws the gap, or the open gate). */
  async function holdAt(T, same, part = null) {
    seq += 1;
    M.hold = { id: seq, T, same, part };
    bump();
    // a `try` asks nothing: every minute he runs is something seen, never a fault
    ctx.sound(same || kind() === 'try' ? 'fit' : 'rest');
    await beat(same ? 700 : 1500);
  }
  async function runMeet() {
    const G = goal();
    const T = M.flag;
    const first = M.tries === 0;
    M.tries += 1;
    await runTo(T, { jump: Boolean(G.once) || M.span > 16 });
    if (dead) return;
    const o = outcomeAt(M.nums, T);
    ctx.formula(`$${atTex(M.nums, T)}$`);
    ctx.say(runWords(M.nums, T, S.unit), o.same ? 'happy' : '');
    await holdAt(T, o.same);
    if (dead) return;
    if (o.same) {
      // the gate opens, the barge goes through
      ctx.sound('open');
      await glide('open', 1, 0.8);
      if (dead) return;
      await glide('sail', 1, 1.3);
      if (dead) return;
    }
    if (G.evidence) ctx.evidence({ id: 'once', build: G.evidence(M.nums), values: [T], ok: o.same, first });
    await after(o.same);
  }
  /** A `try` run: time runs to HIS minute and holds; the two levels become a row of his table. No miss. */
  async function runTry() {
    const G = goal();
    const T = M.flag;
    M.tries += 1;
    await runTo(T, { jump: M.span > 16 });
    if (dead) return undefined;
    const o = outcomeAt(M.nums, T);
    ctx.formula(`$${atTex(M.nums, T)}$`);
    ctx.say(runWords(M.nums, T, S.unit), 'happy');
    M.rows = addTry(M.rows, M.nums, T);
    M.served = M.rows.length;
    await holdAt(T, o.same);
    if (dead) return undefined;
    if (o.same) {
      // his minute happened to be the meeting: the gate opens, the barge goes through — a moment, not an answer
      ctx.sound('open');
      await glide('open', 1, 0.8);
      if (dead) return undefined;
      await glide('sail', 1, 1.3);
      if (dead) return undefined;
    }
    if (M.served >= (G.need ?? 3)) {
      M.met = true;
      ctx.onServed({ gem: true });
      M.gems.push({ id: (seq += 1), t: 1.4 });
      bump();
      await beat(1500);
      if (dead) return undefined;
      return nextGoal();
    }
    await beat(900);
    if (dead) return undefined;
    // the same lock again, its water back at the start; his flag stays where he planted it
    await fadeTo(() => {
      M.t = 0;
      M.hold = null;
      M.open = 0;
      M.sail = 0;
    });
    if (dead) return undefined;
    ctx.say(G.again ?? `Une autre minute ? Plante ton drapeau ailleurs, puis lance.`);
    return undefined;
  }
  async function runWrite() {
    const G = goal();
    const first = M.tries === 0;
    M.tries += 1;
    await runTo(until());
    if (dead) return;
    const out = writeOutcome(M.nums, M.his, until());
    ctx.say(writeWords(out, S.unit), out.ok ? 'happy' : '');
    await holdAt(out.part?.t ?? until(), out.ok, out.part);
    if (dead) return;
    if (G.evidence)
      ctx.evidence({
        id: 'once',
        build: G.evidence(M.nums),
        values: G.values ? G.values(M.his) : [...M.his],
        ok: out.ok,
        first,
      });
    await after(out.ok);
  }

  /** After a run: a gem and the next goal — or a neutral beat, and NEW numbers (never the same basins twice). */
  async function after(ok) {
    const G = goal();
    if (ok) {
      M.met = true;
      M.served += 1;
      ctx.onServed({ gem: true });
      M.gems.push({ id: (seq += 1), t: 1.4 });
      bump();
      await beat(1500);
      if (dead) return undefined;
      if (M.served >= (G.need ?? 1)) return nextGoal();
      await fadeTo(() => deal(nextIndex(G.pool, M.idx)));
      if (dead) return undefined;
      ctx.say(G.again ?? 'Encore une écluse, avec d’autres bassins.');
      return undefined;
    }
    M.miss += 1;
    await beat(1900);
    if (dead) return undefined;
    await fadeTo(() => deal(nextIndex(G.pool, M.idx)));
    if (dead) return undefined;
    if (G.once) ctx.battery.set(1);
    ctx.say(
      G.once
        ? 'Un seul lancer par écluse : en voici une autre.'
        : 'On ne rejoue pas la même écluse : voici d’autres bassins.',
    );
    return undefined;
  }
  /** The water fades out, the change is made, it fades in. */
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
    if (kind() === 'write') {
      PLATES.forEach((name, i) => setHis(name, M.nums[i], true));
    } else if (kind() === 'try') {
      // a minute he has not run yet, from the start of the clock line
      const free = Array.from({ length: Math.floor(M.span / M.step) + 1 }, (_, i) => i * M.step).find(
        (t) => !M.rows.some((r) => r.T === t),
      );
      if (free != null) setFlag(free, true);
    } else setFlag(meetOf(M.nums), true);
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
    until,
    setFlag: (v) => ((typed = ''), setFlag(v)),
    setHis: (name, v) => ((typed = ''), setHis(name, v)),
    focus(h) {
      const i = handles().indexOf(h);
      if (i >= 0 && i !== M.handle) {
        M.handle = i;
        ctx.sound('select', i + 2);
        bump();
      }
    },
    onKey,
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
      once: Boolean(goal()?.once),
      running: M.running,
      settled: !M.running && M.fade === 1,
      done: M.done,
      nums: [...M.nums],
      flag: M.flag,
      his: [...M.his],
      span: M.span,
      step: M.step,
      handle: handles()[M.handle] ?? null,
      handles: handles(),
      t: M.t,
      hold: M.hold ? { T: M.hold.T, same: M.hold.same, part: M.hold.part } : null,
      open: M.open,
      met: M.met,
      miss: M.miss,
      tries: M.tries,
      served: M.served,
      rows: M.rows.map((r) => ({ ...r })),
    }),
  };
}
