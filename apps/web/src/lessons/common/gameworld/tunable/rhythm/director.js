/**
 * THE SCENE KIND `rhythm` — ITS DIRECTOR: the state of the scene and everything that happens in it, in plain JS (no
 * React): the numbers dealt, his handles (his flags on the clock, the period of a lane he sets), the launches and what
 * the world plays — time running across the lanes, every passage ticking, then THE GHOST MOMENT at his flag —, the goals
 * one after the other. `RhythmScene.jsx` only draws `M` (the model) after every `bump()`. The mathematics and the words
 * are `rhythm.js`'s; the frame's services are `ctx` (`scenes.js`).
 */
import {
  answerOf,
  atTex,
  askTex,
  labelOf,
  lcmOf,
  nextIndex,
  nudgeFlag,
  outcomeAt,
  periodsFor,
  posOf,
  runWords,
  shareAt,
  shareStrip,
  shareTex,
  shareWords,
  spanOf,
  shareStart,
  startFlags,
  stopsOf,
  stripWords,
} from './rhythm';

/** The longest a watched run lasts (s), and the shortest; a run that JUMPS (one launch) lasts `JUMP`. */
const RUN_MAX = 6.2;
const RUN_MIN = 2.2;
const JUMP = 0.9;
/** The note of each line (`lessonlab/sound.js › noteOf`: 0 → C, 2 → E, 3 → G). */
const PITCH = [0, 2, 3];

export function director(S, ctx, bump) {
  const axis = S.axis;
  const M = {
    g: -1,
    goal: null,
    idx: 0, // the entry of the goal's pool in play
    nums: [],
    period: 0, // a `set` goal: the period he gives lane 0
    flags: [],
    handle: 0,
    running: false,
    t: 0,
    span: S.span,
    passed: [], // per lane, the stops the runs of these numbers went through
    lit: [], // per lane, the stop that just ticked
    cuts: [], // a share: the cuts made, per ribbon
    ghost: null, // the ghost moment: { id, T, together, best }
    jump: false,
    met: false, // the star at his flag
    miss: 0,
    tries: 0,
    served: 0,
    done: false,
    fade: 1, // the lanes' vehicles, faded out when new numbers are dealt
    last: null, // the last run, for the strip « Les mots »
    gems: [],
  };
  let dead = false;
  let seq = 0;
  let typed = ''; // the digits he is typing on a handle
  const motion = ctx.motion;
  const beat = (ms) => ctx.wait(motion ? ms : Math.min(ms, 120));

  // ───────────────────────── the goal and its numbers ─────────────────────────
  const goal = () => M.goal;
  const kind = () => M.goal?.kind;
  /** The periods running now: lane 0's is HIS in a `set` goal. */
  const periods = () => (kind() === 'set' ? [M.period, M.nums[0]] : M.nums);
  const target = () => (kind() === 'set' ? M.nums[1] : null);
  const handles = () =>
    kind() === 'set' ? ['period'] : kind() === 'all' ? M.flags.map((_, i) => `flag${i}`) : ['flag'];
  /** On a day axis the days are counted from day 1: the formula line writes « 1 + … ». */
  const dayO = () => (axis.kind === 'day' && kind() !== 'share' ? 1 : 0);
  const answers = () => {
    const A = answerOf(M.goal, M.nums);
    return Array.isArray(A) ? A : [A];
  };

  /** Everything that depends on the handles, said again: the formula line, the lever. */
  function refresh() {
    const G = goal();
    if (!G) return;
    if (!M.ghost) {
      if (kind() === 'set') ctx.formula(`$${askTex(G, periods(), target(), dayO())}$`);
      else ctx.formula(`$${askTex(G, M.nums, kind() === 'all' ? M.flags : M.flags[0], dayO())}$`);
    }
    ctx.lever.set({ ready: !M.running && !M.done, label: 'Lancer', onPull: pull });
    bump();
  }

  /** Deals the numbers of entry i of the goal's pool: the vehicles back at the start, his flag a third of the way. */
  function deal(i) {
    const G = goal();
    M.idx = i;
    M.nums = [...G.pool[i]];
    M.span = spanOf(S, G);
    M.t = 0;
    M.ghost = null;
    M.met = false;
    M.jump = false;
    M.cuts = [];
    M.lit = M.nums.map(() => null);
    M.passed = (G.kind === 'share' ? [0, 0] : S.lanes).map(() => []);
    if (G.kind === 'set') {
      M.period = G.start ?? G.range[0];
      if (periodsFor(M.nums[0], M.nums[1], G.range).includes(M.period)) M.period += 1;
      M.flags = [];
    } else if (G.kind === 'all') {
      M.flags = startFlags(M.nums, G.count, answerOf(G, M.nums), M.span);
    } else if (G.kind === 'share') {
      M.flags = [shareStart(M.span, answerOf(G, M.nums))];
    } else {
      M.flags = startFlags(M.nums, 1, [answerOf(G, M.nums)], M.span);
    }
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
    M.last = null;
    ctx.battery.set(G.kind === 'once' ? 1 : G.battery);
    deal(0);
    if (G.intro) ctx.say(G.intro);
    refresh();
  }
  async function nextGoal() {
    await beat(900);
    if (dead) return;
    if (M.g + 1 < S.goals.length) enter(M.g + 1);
    else {
      M.done = true;
      refresh();
      ctx.onDone({ miss: M.miss });
    }
  }

  // ───────────────────────── the handles ─────────────────────────
  function setFlag(i, v, quiet = false) {
    if (M.running || !goal() || kind() === 'set') return;
    const n = Math.max(1, Math.min(M.span, Math.round(v)));
    if (n === M.flags[i]) return;
    M.flags = M.flags.map((f, j) => (j === i ? n : f));
    if (!quiet) ctx.sound('tick', n % 12);
    refresh();
  }
  function setPeriod(v, quiet = false) {
    if (M.running || kind() !== 'set') return;
    const [lo, hi] = goal().range;
    const n = Math.max(lo, Math.min(hi, Math.round(v)));
    if (n === M.period) return;
    M.period = n;
    M.passed = M.passed.map(() => []);
    if (!quiet) ctx.sound('click', n % 15);
    refresh();
  }
  /** The value a handle shows the student (a day number on a day axis, else the clock's time). */
  const shown = (t) => (axis.kind === 'day' && kind() !== 'share' ? t + 1 : t);
  const fromShown = (v) => (axis.kind === 'day' && kind() !== 'share' ? v - 1 : v);
  /**
   * Digits typed on a handle: a number written from the left, as on paper (« 3 », « 30 »); past the handle's top it
   * starts again with the digit; ⌫ takes the last digit off. Any other gesture starts a new number.
   */
  const typeInto = (key, digit, now, top) => {
    if (key === 'digit') {
      typed = Number(`${typed}${digit}`) > top ? String(digit) : `${typed}${digit}`.replace(/^0+(?=\d)/, '');
    } else typed = (typed || String(now)).slice(0, -1);
    return Number(typed);
  };
  function onKey(key, { shift = false, digit } = {}) {
    if (M.running || M.done || !goal()) return false;
    const H = handles();
    if (key !== 'digit' && key !== 'back') typed = '';
    if (key === 'left' || key === 'right') {
      if (H.length < 2) return false;
      M.handle = (M.handle + (key === 'right' ? 1 : -1) + H.length) % H.length;
      ctx.sound('select', M.handle + 2);
      bump();
      return true;
    }
    const d = key === 'up' ? 1 : key === 'down' ? -1 : 0;
    if (kind() === 'set') {
      const [lo, hi] = goal().range;
      if (d) setPeriod(M.period + d * (shift ? 10 : 1));
      else if (key === 'digit' || key === 'back') {
        const v = typeInto(key, digit, M.period, hi);
        if (v >= lo) setPeriod(v);
      }
      return Boolean(d) || key === 'digit' || key === 'back';
    }
    const i = Math.min(M.handle, M.flags.length - 1);
    const v = M.flags[i];
    if (d) setFlag(i, nudgeFlag(v, d * (shift ? 10 : 1), M.span));
    else if (key === 'digit' || key === 'back') {
      const n = typeInto(key, digit, shown(v), shown(M.span));
      if (fromShown(n) >= 1) setFlag(i, fromShown(n));
    }
    return Boolean(d) || key === 'digit' || key === 'back';
  }

  // ───────────────────────── time running ─────────────────────────
  /**
   * Time runs from where it is to `to`: the vehicles drive, every stop passed ticks (and is written in the lists). A
   * JUMP (a one-launch goal) races there in a breath, without the ticks.
   */
  function runTo(to, { jump = false } = {}) {
    return new Promise((resolve) => {
      const from = M.t;
      if (!motion || to <= from) {
        passAll(from, to, true);
        M.t = to;
        bump();
        resolve();
        return;
      }
      const secs = jump ? JUMP : Math.max(RUN_MIN, Math.min(RUN_MAX, ((to - from) / M.span) * RUN_MAX));
      const rate = (to - from) / secs;
      M.jump = jump;
      const off = ctx.frame((dt) => {
        if (dead) return off();
        const t0 = M.t;
        const t1 = Math.min(to, t0 + rate * dt);
        passAll(t0, t1, jump);
        M.t = t1;
        bump();
        if (t1 >= to) {
          off();
          M.jump = false;
          resolve();
        }
        return undefined;
      });
    });
  }
  /** The stops crossed between t0 (excluded) and t1 (included): written, lit, heard. */
  function passAll(t0, t1, quiet) {
    if (kind() === 'share') return passCuts(t0, t1, quiet);
    periods().forEach((p, i) => {
      for (let k = Math.floor(t0 / p + 1e-9) + 1; k * p <= t1 + 1e-9; k += 1) {
        const s = k * p;
        if (!M.passed[i].includes(s)) M.passed[i] = [...M.passed[i], s];
        M.lit[i] = s;
        // each line has ITS note (C, E, G): two lines landing together are heard as a chord
        if (!quiet) ctx.sound('hop', PITCH[i]);
      }
    });
  }
  function passCuts(t0, t1, quiet) {
    const d = M.flags[0];
    M.nums.forEach((L, i) => {
      for (let k = Math.floor(t0 / d + 1e-9) + 1; k * d <= Math.min(t1, L) + 1e-9; k += 1) {
        if (!M.passed[i].includes(k * d)) M.passed[i] = [...M.passed[i], k * d];
        M.lit[i] = k * d;
        if (!quiet) ctx.sound('snip', i ? -1 : 1);
      }
    });
  }

  // ───────────────────────── a launch ─────────────────────────
  async function pull() {
    if (M.running || M.done || !goal()) return;
    M.running = true;
    M.pull = (M.pull ?? 0) + 1;
    refresh();
    await ctx.battery.spend();
    try {
      await RUN[kind() === 'share' ? 'share' : kind() === 'all' ? 'all' : 'meet']();
    } finally {
      M.running = false;
      if (!dead) refresh();
    }
  }
  /** THE GHOST MOMENT at T: the run holds, the pale doubles of his announcement beside the real vehicles. */
  async function ghostAt(T, together) {
    seq += 1;
    M.ghost = { id: seq, T, together };
    if (kind() !== 'share')
      ctx.ghost?.(
        periods().map(() => T),
        periods().map((p) => posOf(p, T)),
      );
    bump();
    ctx.sound(together ? 'fit' : 'rest');
    await beat(together ? 900 : 1500);
  }

  const RUN = {
    /** `meet`, `once`, `set`: one flag (the world's gold one in a `set` goal). */
    async meet() {
      const G = goal();
      const T = kind() === 'set' ? target() : M.flags[0];
      const first = M.tries === 0;
      M.tries += 1;
      const ps = periods();
      M.last = null;
      await runTo(T, { jump: kind() === 'once' || G.jump });
      if (dead) return;
      const o = outcomeAt(ps, T);
      const ok = o.first;
      // the card says what happened at HIS flag WHILE the ghosts stand there (never the meeting itself)
      M.last = { periods: ps, T };
      ctx.formula(`$${atTex(ps, T, dayO())}$`);
      ctx.say(runWords({ lanes: S.lanes, periods: ps, T, axis }), ok ? 'happy' : '');
      await ghostAt(T, o.together);
      if (dead) return;
      if (G.evidence) ctx.evidence({ id: 'once', build: G.evidence(M.nums), values: [T], ok, first });
      await after(ok);
    },
    /** `all`: his flags, in order; the run holds at the first one where they are not together. */
    async all() {
      const flags = [...M.flags].sort((a, b) => a - b);
      const ps = periods();
      const want = answers();
      M.tries += 1;
      for (const [k, T] of flags.entries()) {
        await runTo(T);
        if (dead) return;
        const o = outcomeAt(ps, T);
        if (!o.together || want[k] !== T) {
          M.last = { periods: ps, T };
          ctx.formula(`$${atTex(ps, T, dayO())}$`);
          // together but a meeting went by with no flag: the world says where (it was just played)
          const skipped = o.together ? want.find((w) => w < T && !flags.includes(w)) : null;
          ctx.say(
            skipped != null
              ? `${runWords({ lanes: S.lanes, periods: ps, T, axis }).replace(/ Mais.*$/, '')} Mais un rendez-vous était passé sans drapeau.`
              : runWords({ lanes: S.lanes, periods: ps, T, axis }),
          );
          await ghostAt(T, o.together);
          if (dead) return;
          return after(false);
        }
        // a flag that holds: a short star, and time goes on
        ctx.sound('pair', 6 + k * 2);
        M.ghost = { id: (seq += 1), T, together: true, quick: true };
        bump();
        await beat(500);
        M.ghost = null;
      }
      const T = flags.at(-1);
      M.last = { periods: ps, T };
      await ghostAt(T, true);
      ctx.formula(`$${flags.map((f) => atTex(ps, f, dayO())).join(' \\qquad ')}$`);
      ctx.say(
        `Tes ${flags.length} drapeaux, ${flags.length} rendez-vous : ${flags.map((f) => labelOf(axis, f)).join(', ')}. Chacun est un multiple de $${lcmOf(ps)}$.`,
        'happy',
      );
      await after(true);
    },
    /** `share`: the knife runs both ribbons every d; at each end, his ghost piece and the real rest. */
    async share() {
      const d = M.flags[0];
      M.tries += 1;
      M.cuts = [];
      const far = Math.max(...M.nums);
      await runTo(far);
      if (dead) return;
      const s = shareAt(M.nums, d);
      ctx.formula(`$${shareTex(M.nums, d)}$`);
      ctx.say(shareWords(M.nums, d, S.unit ?? 'cm'), s.fits && s.best ? 'happy' : '');
      M.last = { share: true, nums: M.nums, d };
      await ghostAt(far, s.fits);
      if (dead) return;
      await after(s.fits && s.best);
    },
  };

  /** After a run: a star and the next goal — or a neutral beat, and NEW numbers (never the same departure twice). */
  async function after(ok) {
    const G = goal();
    if (ok) {
      M.met = true;
      M.served += 1;
      ctx.onServed({ gem: true });
      M.gems.push({ id: (seq += 1), t: 1.4 });
      bump();
      await beat(1700);
      if (dead) return;
      if (M.served >= (G.need ?? 1)) return nextGoal();
      await fadeTo(() => deal(nextIndex(G.pool, M.idx)));
      if (dead) return;
      ctx.say(G.again ?? 'Encore une fois, avec d’autres nombres.');
      return undefined;
    }
    M.miss += 1;
    await beat(1900);
    if (dead) return;
    await fadeTo(() => deal(nextIndex(G.pool, M.idx)));
    if (dead) return;
    if (G.kind === 'once') ctx.battery.set(1);
    ctx.say(
      G.kind === 'once'
        ? 'Un seul lancer par question : voici d’autres nombres.'
        : 'On ne refait pas le même départ : voici d’autres nombres.',
    );
    return undefined;
  }
  /** The vehicles fade out, the change is made, they fade in at the departure. */
  async function fadeTo(change) {
    M.fade = 0;
    bump();
    await beat(350);
    change();
    M.fade = 1;
    refresh();
  }

  // ───────────────────────── « Démo ▸ »: the current goal, played with the same gestures ─────────────────────────
  async function solve() {
    if (M.running || M.done || !goal()) return;
    const G = goal();
    if (G.kind === 'set') setPeriod(periodsFor(M.nums[0], M.nums[1], G.range)[0], true);
    else answers().forEach((a, i) => setFlag(i, a, true));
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
    axis,
    periods,
    target,
    handles,
    shown,
    setFlag: (i, v) => ((typed = ''), setFlag(i, v)),
    setPeriod: (v) => ((typed = ''), setPeriod(v)),
    focus(h) {
      const i = handles().indexOf(h);
      if (i >= 0 && i !== M.handle) {
        M.handle = i;
        bump();
      }
    },
    stopsOf,
    onKey,
    pull,
    solve,
    stripWords: () => {
      if (!M.last) return [];
      if (M.last.share) return shareStrip(M.last.nums, M.last.d);
      return stripWords({ lanes: S.lanes, periods: M.last.periods, T: M.last.T, axis });
    },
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
      running: M.running,
      settled: !M.running && M.fade === 1,
      done: M.done,
      nums: [...M.nums],
      period: M.period,
      target: target(),
      flags: [...M.flags],
      span: M.span,
      axis: axis.kind,
      handle: handles()[M.handle] ?? null,
      handles: handles(),
      t: M.t,
      ghost: M.ghost ? { T: M.ghost.T, together: M.ghost.together } : null,
      met: M.met,
      miss: M.miss,
      tries: M.tries,
      served: M.served,
      passed: M.passed.map((l) => [...l]),
    }),
  };
}
