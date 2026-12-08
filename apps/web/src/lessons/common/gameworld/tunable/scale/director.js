/**
 * THE SCENE KIND `scale` — ITS DIRECTOR: the state of the scene and everything that happens in it, in plain JS (no
 * React): the pans dealt, his handles (what he takes off the pans, what he announces), the launches and what the world
 * plays — the beam let go, level or tipping; one sack weighed against HIS kilograms; every sack filled with the
 * customer's kilograms —, the goals one after the other. `ScaleScene.jsx` only draws `M` after every `bump()`. The
 * mathematics and the words are `scale.js`'s; the frame's services are `ctx` (`scenes.js`).
 */
import {
  askTex,
  checkTex,
  HANDLES,
  limitsOf,
  nextIndex,
  outcomeOf,
  runWords,
  setHandle,
  startHis,
  winOf,
} from './scale';

export function director(S, ctx, bump) {
  const M = {
    g: -1,
    goal: null,
    idx: 0,
    nums: [1, 0, 0, 1],
    his: {},
    limits: {},
    handle: 0,
    running: false,
    weigh: null, // the weighing a launch plays: { id, ok, lean, left, right, part?, same? }
    lean: 0, // the beam, −1 the right pan down … 1 the left pan down
    held: true, // the seller's hand on the beam (an `even` goal before its launch)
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
    if (!M.weigh && !M.done) ctx.formula(`$${askTex(G.kind, M.nums, M.his)}$`);
    ctx.lever.set({ ready: !M.running && !M.done, label: G.kind === 'even' ? 'Lâcher' : 'Peser', onPull: pull });
    bump();
  }

  function deal(i) {
    const G = goal();
    M.idx = i;
    M.nums = [...G.pool[i]];
    M.his = startHis(G.kind);
    M.limits = limitsOf(G.kind, M.nums);
    M.handle = 0;
    M.weigh = null;
    M.lean = 0;
    M.held = G.kind === 'even';
    M.met = false;
    typed = '';
    M.ask = G.ask?.(M.nums) ?? null;
  }
  function enter(g) {
    const G = S.goals[g];
    M.g = g;
    M.goal = G;
    M.tries = 0;
    M.served = 0;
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
    const next = setHandle(M.his, name, v, M.limits);
    if (next === M.his) return;
    M.his = next;
    if (!quiet) ctx.sound(name === 'sacs' ? 'pair' : 'click', Math.abs(Math.round(v)) % 15);
    refresh();
  }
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
      M.handle = (M.handle + (key === 'right' ? 1 : -1) + H.length) % H.length;
      ctx.sound('select', M.handle + 2);
      bump();
      return true;
    }
    const name = H[M.handle];
    const now = M.his[name];
    const d = key === 'up' ? 1 : key === 'down' ? -1 : 0;
    if (d) setHis(name, now + d * (shift ? 5 : 1));
    else if (key === 'digit' || key === 'back') setHis(name, typeInto(key, digit, now, M.limits[name]));
    return Boolean(d) || key === 'digit' || key === 'back';
  }

  // ───────────────────────── the beam ─────────────────────────
  /** The beam goes to `to` (−1 … 1): it swings past, comes back, settles. */
  function swing(to, secs = 1.3) {
    return new Promise((resolve) => {
      if (!motion) {
        M.lean = to;
        bump();
        resolve();
        return;
      }
      const from = M.lean;
      let u = 0;
      const off = ctx.frame((dt) => {
        if (dead) return off();
        u = Math.min(1, u + dt / secs);
        // a damped swing around where it settles
        const wobble = Math.exp(-4.2 * u) * Math.cos(u * 15) * (to === 0 ? 0.32 : 0.22);
        const e = 1 - (1 - u) ** 3;
        M.lean = from + (to - from) * e + wobble * (1 - u);
        bump();
        if (u >= 1) {
          M.lean = to;
          bump();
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
    M.running = true;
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
  async function run() {
    const G = goal();
    const first = M.tries === 0;
    M.tries += 1;
    const his = { ...M.his };
    const o = outcomeOf(G.kind, M.nums, his);
    if (G.kind !== 'even') {
      // the pans change: one sack against his kilograms — or every sack filled with the customer's kilograms
      await fadeTo(() => {
        seq += 1;
        M.weigh = { id: seq, ...o };
      }, false);
      if (dead) return;
      ctx.sound('drawer');
      await beat(450);
      if (dead) return;
    } else {
      seq += 1;
      M.weigh = { id: seq, ...o };
    }
    M.held = false;
    bump();
    if (G.kind === 'check') ctx.formula(`$${checkTex(M.nums)}$`);
    await swing(o.lean);
    if (dead) return;
    ctx.sound(o.ok ? 'fit' : 'rest');
    ctx.say(runWords(G.kind, M.nums, his, S.unit), o.ok ? 'happy' : '');
    if (G.evidence) {
      const values = G.kind === 'solve' ? [his.x] : G.kind === 'check' ? [his.left, his.right] : [his.sacs, his.kg];
      ctx.evidence({ id: 'once', build: G.evidence(M.nums), values, ok: o.ok, first });
    }
    await after(o.ok);
  }

  /** After a run: a gem and the next goal — or a neutral beat, and NEW numbers (never the same pans twice). */
  async function after(ok) {
    const G = goal();
    if (ok) {
      M.met = true;
      M.served += 1;
      ctx.onServed({ gem: true });
      M.gems.push({ id: (seq += 1), t: 1.4 });
      bump();
      await beat(1700);
      if (dead) return undefined;
      if (M.served >= (G.need ?? 1)) return nextGoal();
      await fadeTo(() => deal(nextIndex(G.pool, M.idx)));
      if (dead) return undefined;
      ctx.say(G.again ?? 'Encore une pesée, avec d’autres sacs.');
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
        ? `Une seule pesée par client${' '}: en voici un autre.`
        : `On ne refait pas la même pesée${' '}: voici d’autres sacs.`,
    );
    return undefined;
  }
  /** What is on the pans fades out, the change is made, it fades in. */
  async function fadeTo(change, again = true) {
    M.fade = 0;
    bump();
    await beat(350);
    if (dead) return;
    change();
    M.fade = 1;
    if (again) refresh();
    else bump();
  }

  // ───────────────────────── « Démo ▸ »: the current goal, played with the same gestures ─────────────────────────
  async function solve() {
    if (M.running || M.done || !goal()) return;
    Object.entries(winOf(kind(), M.nums)).forEach(([name, v]) => setHis(name, v, true));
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
      once: Boolean(goal()?.once),
      running: M.running,
      settled: !M.running && M.fade === 1,
      done: M.done,
      nums: [...M.nums],
      his: { ...M.his },
      limits: { ...M.limits },
      handle: handles()[M.handle] ?? null,
      handles: handles(),
      weigh: M.weigh ? { ok: M.weigh.ok, lean: M.weigh.lean, left: M.weigh.left, right: M.weigh.right } : null,
      lean: M.lean,
      met: M.met,
      miss: M.miss,
      tries: M.tries,
      served: M.served,
    }),
  };
}
