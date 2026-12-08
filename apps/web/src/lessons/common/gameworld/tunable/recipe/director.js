/**
 * THE SCENE KIND `recipe` — ITS DIRECTOR: the state of the scene and everything that happens in it, in plain JS (no
 * React): the slips, his handles, the launches — the FILM of a launch (`recipe.js › playOf`) shown frame after frame
 * on the bench: closed trays when what he announced holds, an opened tray and its plants when it does not —, his rows
 * kept in the table, the goals one after the other. `RecipeScene.jsx` only draws `M` after every `bump()`. The
 * mathematics and the words are `recipe.js`'s; the frame's services are `ctx`.
 */
import {
  addRow,
  askTex,
  HANDLES,
  holdTex,
  mustChoose,
  nextIndex,
  outcomeOf,
  playOf,
  RANGE,
  rowTex,
  runWords,
  setHandle,
  startHis,
  winOf,
} from './recipe';

const NB = ' ';
const WORD = { hold: 'Jouer la fiche', twin: 'Jouer les fiches', counter: 'Tester', rows: 'Planter', equal: 'Planter' };
const PICK = { v: true };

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
    frame: null, // the frame of the film on the bench (null: the bench as the question finds it)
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
    ctx.lever.set({ ready: !M.running && !M.done, label: WORD[kind()], onPull: pull });
    bump();
  }
  function deal(i) {
    const G = goal();
    M.idx = i;
    M.nums = JSON.parse(JSON.stringify(G.pool[i]));
    M.his = startHis(G);
    M.handle = 0;
    M.run = null;
    M.frame = null;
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
      // what was played is over: the bench is as the question found it
      M.run = null;
      M.frame = null;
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
      if (H.length < 2) return false;
      M.handle = (M.handle + (key === 'right' ? 1 : -1) + H.length) % H.length;
      ctx.sound('select', M.handle + 2);
      bump();
      return true;
    }
    if (key === 'up' || key === 'down') {
      // his word: ↑ « toujours pareil », ↓ « pas toujours »; a number: one more, one less (ten with ⇧)
      if (PICK[name]) setHis(name, key === 'up' ? 0 : 1);
      else setHis(name, now + (key === 'up' ? 1 : -1) * (shift ? 10 : 1));
      return true;
    }
    if (key !== 'digit' && key !== 'back') return false;
    if (PICK[name]) return false;
    // digits write the number; a number that leaves the handle's range starts again with the last digit
    if (key === 'digit') typed = Number(`${typed}${digit}`) > RANGE[name][1] ? String(digit) : `${typed}${digit}`;
    else typed = (typed || String(now)).slice(0, -1);
    setHis(name, Number(typed));
    return true;
  }

  // ───────────────────────── a launch ─────────────────────────
  async function pull() {
    if (M.running || M.done || !goal()) return;
    if (mustChoose(goal(), M.his)) {
      ctx.sound('rest');
      ctx.say(`Dis d’abord ce que tu en penses${NB}: toujours pareil, ou pas toujours.`);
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
    bump();
    await beat(250);
    if (dead) return undefined;
    // —— the film: the slip is played on the bench, one step after the other ——
    let n = 0;
    for (const f of playOf(G, M.nums, his, o)) {
      M.frame = f;
      ctx.sound('tick', (n += 1) % 12);
      bump();
      await beat(850);
      if (dead) return undefined;
    }
    await beat(350);
    if (dead) return undefined;
    M.run = { ...M.run, live: false };
    M.rows = addRow(M.rows, { id: `r${seq}`, ok: o.ok, cells: [rowTex(G, M.nums, o, his)] });
    ctx.formula(`$${holdTex(G, M.nums, o, his)}$`);
    ctx.sound(o.ok ? 'fit' : 'rest');
    ctx.say(runWords(G, M.nums, o), o.ok ? 'happy' : '');
    bump();
    // a tray for which both slips agree proves nothing: the question stays — unless it was the one launch
    if (o.open && !G.once) return undefined;
    if (G.evidence) ctx.evidence({ id: 'once', build: G.evidence(M.nums), values: o.values, ok: o.ok, first });
    return after(o.ok);
  }

  /** After a run: a gem and the next goal — or a neutral beat, and ANOTHER question. */
  async function after(ok) {
    const G = goal();
    if (ok) {
      M.met = true;
      M.served += 1;
      gem();
      bump();
      await beat(2100);
      if (dead) return undefined;
      if (M.served >= (G.need ?? 1)) return nextGoal();
      await fadeTo(() => deal(nextIndex(G.pool, M.idx)));
      if (dead) return undefined;
      ctx.say(G.again ?? 'Encore une, avec une autre fiche.');
      return undefined;
    }
    M.miss += 1;
    await beat(2800);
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
      nums: JSON.parse(JSON.stringify(M.nums)),
      his: { ...M.his },
      handle: handles()[M.handle] ?? null,
      handles: handles(),
      rows: M.rows.map((r) => [...r.cells]),
      frame: M.frame ? JSON.parse(JSON.stringify(M.frame)) : null,
      run: M.run ? { ok: M.run.ok, open: Boolean(M.run.open), live: M.run.live, why: M.run.why ?? null } : null,
      met: M.met,
      miss: M.miss,
      tries: M.tries,
      served: M.served,
    }),
  };
}
