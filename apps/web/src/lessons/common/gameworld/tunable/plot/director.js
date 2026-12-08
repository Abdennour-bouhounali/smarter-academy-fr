/**
 * THE SCENE KIND `plot` — ITS DIRECTOR: the state of the scene and everything that happens in it, in plain JS (no
 * React): the plan (the side x as it is drawn — not measured, then measured by the tape —, its grid of squares, the
 * counts of its beds), his handles, the launches — the tape measures x, the plan is drawn to scale, the squares are
 * counted against HIS numbers —, his rows kept in the table, the goals one after the other. `PlotScene.jsx` only
 * draws `M` after every `bump()`. The mathematics and the words are `plot.js`'s; the frame's services are `ctx`.
 */
import {
  addRow,
  askTex,
  HANDLES,
  holdTex,
  mustChoose,
  nextIndex,
  NOMINAL,
  nominalOf,
  outcomeOf,
  RANGE,
  rowTex,
  runWords,
  setHandle,
  startHis,
  winOf,
} from './plot';

const NB = ' ';
const WORD = { check: 'Tester' };
const SIGN = { s1: true, s0: true };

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
    xdraw: NOMINAL, // the side x as the plan draws it
    measured: null, // the tape's x once it is unrolled
    counted: false, // the squares are counted, bed by bed
    rows: [],
    met: false,
    miss: 0,
    tries: 0,
    served: 0,
    done: false,
    fade: 1,
    pull: 0,
    ask: null,
    gems: [],
  };
  let dead = false;
  let seq = 0;
  let typed = '';
  const motion = ctx.motion;
  const beat = (ms) => ctx.wait(motion ? ms : Math.min(ms, 120));
  const goal = () => M.goal;
  const kind = () => M.goal?.kind;
  const handles = () => HANDLES[kind()] ?? [];

  function refresh() {
    const G = goal();
    if (!G) return;
    if (!M.run && !M.done) ctx.formula(`$${askTex(G, M.nums, M.his)}$`);
    ctx.lever.set({ ready: !M.running && !M.done, label: WORD[kind()] ?? 'Mesurer', onPull: pull });
    bump();
  }
  /** The plan as the question finds it: x is not measured. */
  function blank() {
    M.xdraw = nominalOf(goal(), M.nums);
    M.measured = null;
    M.counted = false;
  }
  function deal(i) {
    const G = goal();
    M.idx = i;
    M.nums = [...G.pool[i]];
    M.his = startHis(G);
    M.handle = 0;
    M.run = null;
    M.met = false;
    typed = '';
    blank();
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
  function setHis(name, v, quiet = false) {
    if (M.running || M.done || !goal()) return;
    const next = setHandle(M.his, name, v);
    if (next === M.his) return;
    M.his = next;
    if (M.run) {
      // what was played is over: the plan is as the question found it
      M.run = null;
      blank();
    }
    if (!quiet) ctx.sound('click', Math.abs(Math.round(v)) % 15);
    refresh();
  }
  function onKey(key, { shift = false, digit } = {}) {
    if (M.running || M.done || !goal()) return false;
    const H = handles();
    if (key !== 'digit' && key !== 'back') typed = '';
    const name = H[M.handle];
    const now = M.his[name];
    if (key === 'left' || key === 'right') {
      M.handle = (M.handle + (key === 'right' ? 1 : -1) + H.length) % H.length;
      ctx.sound('select', M.handle + 2);
      bump();
      return true;
    }
    if (key === 'up' || key === 'down') {
      // a sign: ↑ « + », ↓ « − »; a number: one more, one less (ten with ⇧)
      if (SIGN[name]) setHis(name, key === 'up' ? 0 : 1);
      else setHis(name, now + (key === 'up' ? 1 : -1) * (shift ? 10 : 1));
      return true;
    }
    if (key !== 'digit' && key !== 'back') return false;
    if (SIGN[name]) return false;
    // digits write the number; a number that leaves the handle's range starts again with the last digit
    if (key === 'digit') typed = Number(`${typed}${digit}`) > RANGE[name][1] ? String(digit) : `${typed}${digit}`;
    else typed = (typed || String(now)).slice(0, -1);
    setHis(name, Number(typed));
    return true;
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
  /** The tape is unrolled along the old side: the plan is drawn again, to scale, with x = `X`. */
  async function measure(X) {
    const from = M.xdraw;
    M.measured = X;
    await glide(1, (u) => {
      const e = u * u * (3 - 2 * u);
      M.xdraw = from + (X - from) * e;
    });
    M.xdraw = X;
  }

  // ───────────────────────── a launch ─────────────────────────
  async function pull() {
    if (M.running || M.done || !goal()) return;
    if (mustChoose(goal(), M.his)) {
      ctx.sound('rest');
      ctx.say(`Choisis d’abord le signe de chaque terme${NB}: $+$ ou $-$.`);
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
    const o = outcomeOf(G, M.nums, his);
    seq += 1;
    M.run = { id: seq, ...o, live: true };
    M.counted = false;
    bump();
    await beat(250);
    if (dead) return undefined;
    // —— the tape: x is measured, the plan is drawn to scale ——
    await measure(o.X);
    if (dead) return undefined;
    await beat(500);
    if (dead) return undefined;
    // —— the squares are counted against HIS numbers ——
    M.counted = true;
    ctx.sound('tick', 5);
    bump();
    await beat(700);
    if (dead) return undefined;
    M.run = { ...M.run, live: false };
    M.rows = addRow(M.rows, { id: `r${seq}`, ok: o.ok, cells: [rowTex(G, M.nums, o, his)] });
    ctx.formula(`$${holdTex(G, M.nums, o, his)}$`);
    ctx.sound(o.ok ? 'fit' : 'rest');
    ctx.say(runWords(G, M.nums, o), o.ok ? 'happy' : '');
    bump();
    // a value for which both sides agree proves nothing: the question stays — unless it was the one launch
    if (o.open && !G.once) return undefined;
    if (G.evidence) ctx.evidence({ id: 'once', build: G.evidence(M.nums), values: o.values, ok: o.ok, first });
    return after(o.ok);
  }

  /** After a run: a gem and the next goal — or a neutral beat, and NEW numbers. */
  async function after(ok) {
    const G = goal();
    if (ok) {
      M.met = true;
      M.served += 1;
      gem();
      bump();
      await beat(1900);
      if (dead) return undefined;
      if (M.served >= (G.need ?? 1)) return nextGoal();
      await fadeTo(() => deal(nextIndex(G.pool, M.idx)));
      if (dead) return undefined;
      ctx.say(G.again ?? 'Encore une, avec d’autres nombres.');
      return undefined;
    }
    M.miss += 1;
    await beat(2600);
    if (dead) return undefined;
    await fadeTo(() => deal(nextIndex(G.pool, M.idx)));
    if (dead) return undefined;
    if (G.once) ctx.battery.set(1);
    ctx.say(
      G.once
        ? `Un seul essai par question${NB}: en voici une autre.`
        : `On ne refait pas le même essai${NB}: voici une autre parcelle.`,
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
    Object.entries(winOf(goal(), M.nums)).forEach(([name, v]) => setHis(name, v, true));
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
      need: goal()?.need ?? 1,
      once: Boolean(goal()?.once),
      running: M.running,
      settled: !M.running && M.fade === 1,
      done: M.done,
      nums: [...M.nums],
      his: { ...M.his },
      handle: handles()[M.handle] ?? null,
      handles: handles(),
      rows: M.rows.map((r) => [...r.cells]),
      measured: M.measured,
      counted: M.counted,
      run: M.run ? { ok: M.run.ok, open: Boolean(M.run.open), live: M.run.live } : null,
      met: M.met,
      miss: M.miss,
      tries: M.tries,
      served: M.served,
    }),
  };
}
