/**
 * THE SCENE KIND `percent` — ITS DIRECTOR: the state of the scene and everything that happens in it, in plain JS (no
 * React): the machine in play, his handles (the width he feeds, his multiplier, the width or the percentage he
 * announces), the launches — the poster that comes out growing or shrinking, its ruler counting —, his prints kept in
 * the table, the goals one after the other. `PercentScene.jsx` only draws `M` after every `bump()`. A `result` goal's
 * announced width is the right edge of HIS outline on the wall: the scene pulls it with the pointer through
 * `setHis('y', …)`; ← → move it by 1 cm, digits type it. The mathematics and the words are `percent.js`'s; the frame's
 * services are `ctx` (`scenes.js`).
 */
import {
  addRow,
  drawnOf,
  askTex,
  coefTyped,
  HANDLES,
  holdTex,
  LIMIT,
  machineOf,
  nextIndex,
  outcomeOf,
  runWords,
  setHandle,
  startHis,
  typeCoef,
  winOf,
} from './percent';

const NB = ' ';

export function director(S, ctx, bump) {
  const M = {
    g: -1,
    goal: null,
    idx: 0,
    nums: [],
    t: S.machine.t,
    his: {},
    handle: 0,
    running: false,
    run: null, // the launch being played or just played: { id, ok, x, y, part?, live }
    at: 0, // how far the print is out of the machine (0 … 1)
    rows: [], // his prints with the machine in play: [{ x, y }]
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
  };
  let dead = false;
  let seq = 0;
  let typed = '';
  const motion = ctx.motion;
  const beat = (ms) => ctx.wait(motion ? ms : Math.min(ms, 120));
  const goal = () => M.goal;
  const kind = () => M.goal?.kind;
  const handles = () => HANDLES[kind()] ?? [];
  const launchWord = () => (kind() === 'coef' || kind() === 'label' ? 'Tester' : 'Imprimer');

  function refresh() {
    const G = goal();
    if (!G) return;
    if (!M.run && !M.done) ctx.formula(`$${askTex(G, M.t, M.nums, M.his)}$`);
    const chosen = G.kind !== 'label' || (M.his.dir > 0 && M.his.t > 0);
    ctx.lever.set({ ready: !M.running && !M.done && chosen, label: launchWord(), onPull: pull });
    bump();
  }

  function deal(i) {
    const G = goal();
    M.idx = i;
    M.nums = G.pool ? [...G.pool[i]] : [];
    const t = machineOf(S, G, M.nums);
    if (t !== M.t || G.kind === 'label') M.rows = [];
    M.t = t;
    M.his = startHis(G, M.nums);
    M.handle = 0;
    M.run = null;
    M.at = 0;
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
    M.tried = [];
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
    // the print that was shown is over: the machine is empty again
    M.run = null;
    M.at = 0;
    if (!quiet) ctx.sound(name === 'dir' ? 'select' : 'click', Math.abs(Math.round(v)) % 15);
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
    const name = H[M.handle];
    const now = M.his[name];
    if (name === 'dir') {
      // two words: ↑ says « augmente », ↓ says « diminue »; ← → go to the percentage
      if (key === 'up' || key === 'down') setHis('dir', key === 'up' ? 1 : 2);
      else if (key === 'left' || key === 'right') {
        M.handle = (M.handle + 1) % H.length;
        ctx.sound('select', M.handle + 2);
        bump();
      } else return false;
      return true;
    }
    if ((key === 'left' || key === 'right') && H.length > 1) {
      M.handle = (M.handle + (key === 'right' ? 1 : -1) + H.length) % H.length;
      ctx.sound('select', M.handle + 2);
      bump();
      return true;
    }
    const step = name === 'x' ? (shift ? 1 : 10) : shift ? 10 : 1;
    const d = key === 'up' || key === 'right' ? 1 : key === 'down' || key === 'left' ? -1 : 0;
    if (d) setHis(name, now + d * step);
    else if (name === 'c' && (key === 'digit' || key === 'back')) {
      // a multiplier is typed the way it is written: its units, then its hundredths
      typed = typeCoef(typed, key, digit, now);
      setHis('c', coefTyped(typed));
    } else if (key === 'digit' || key === 'back') setHis(name, typeInto(key, digit, now, LIMIT[name]));
    return Boolean(d) || key === 'digit' || key === 'back';
  }

  // ───────────────────────── the print ─────────────────────────
  /** The poster comes out of the machine: from the width fed to the width printed. */
  function print() {
    return new Promise((resolve) => {
      if (!motion) {
        M.at = 1;
        bump();
        resolve();
        return;
      }
      let u = 0;
      let last = 0;
      const off = ctx.frame((dt) => {
        if (dead) return off();
        u = Math.min(1, u + dt / 1.5);
        M.at = u;
        const k = Math.floor(u * 10);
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

  // ───────────────────────── a launch ─────────────────────────
  async function pull() {
    if (M.running || M.done || !goal()) return;
    if (kind() === 'label' && !(M.his.dir && M.his.t)) return;
    M.running = true;
    typed = ''; // the next digit he types starts another number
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
    const o = outcomeOf(G, M.t, M.nums, his);
    seq += 1;
    M.run = { id: seq, ...o, drawn: drawnOf(G, o, his), live: true };
    M.at = 0;
    bump();
    await beat(300);
    if (dead) return undefined;
    await print();
    if (dead) return undefined;
    M.run = { ...M.run, live: false };
    // an announcement he missed writes nothing in his table: its row would be the width he was asked
    if (G.kind !== 'result' || o.ok) M.rows = addRow(M.rows, o.x, o.y);
    // the lesson window's « Ton exemple »: the poster he last saw come out of a machine here (the machine's own print)
    ctx.lived?.({ t: M.t, x: o.x, y: o.y });
    const tex = holdTex(G, M.t, o);
    if (tex) ctx.formula(`$${tex}$`);
    if (G.kind === 'try') {
      if (M.tried.includes(o.x)) {
        ctx.sound('rest');
        ctx.say(`Tu as déjà imprimé cette largeur${NB}: change-la, puis relance.`);
        return undefined;
      }
      M.tried.push(o.x);
      M.served += 1;
      ctx.sound('fit');
      ctx.say(runWords(G, M.t, o, his), 'happy');
      bump();
      if (M.served < (G.need ?? 1)) return undefined;
      M.met = true;
      ctx.onServed({ gem: true });
      M.gems.push({ id: (seq += 1), t: 1.4 });
      bump();
      await beat(1700);
      if (dead) return undefined;
      return nextGoal();
    }
    ctx.sound(o.ok ? 'fit' : G.kind === 'result' ? 'miss' : 'rest');
    ctx.say(runWords(G, M.t, o, his), o.ok ? 'happy' : '');
    if (G.evidence) {
      const values = { coef: [his.c], result: [his.y], label: [his.dir, his.t] };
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
      ctx.onServed({ gem: true });
      M.gems.push({ id: (seq += 1), t: 1.4 });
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
    // no pool: the same machine, he changes HIS number and launches again
    if (!G.pool) return undefined;
    await fadeTo(() => deal(nextIndex(G.pool, M.idx)));
    if (dead) return undefined;
    if (G.once) ctx.battery.set(1);
    ctx.say(
      G.once
        ? `Un seul essai par question${NB}: en voici une autre.`
        : `On ne refait pas le même essai${NB}: voici une autre machine.`,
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
    Object.entries(winOf(goal(), M.t, M.nums, M.tried)).forEach(([name, v]) => setHis(name, v, true));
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
      pooled: Boolean(goal()?.pool),
      running: M.running,
      settled: !M.running && M.fade === 1,
      done: M.done,
      nums: [...M.nums],
      his: { ...M.his },
      handle: handles()[M.handle] ?? null,
      handles: handles(),
      rows: M.rows.map((r) => ({ ...r })),
      tried: [...M.tried],
      run: M.run ? { ok: M.run.ok, x: M.run.x, y: M.run.y, drawn: M.run.drawn, live: M.run.live } : null,
      met: M.met,
      miss: M.miss,
      tries: M.tries,
      served: M.served,
    }),
  };
}
