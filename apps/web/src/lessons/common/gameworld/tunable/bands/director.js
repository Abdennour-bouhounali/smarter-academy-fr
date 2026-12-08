/**
 * THE SCENE KIND `bands` — ITS DIRECTOR: the state of the scene and everything that happens in it, in plain JS (no
 * React): the bars above the bands, his handles, the launches — the FILM of a launch (`bands.js › playOf`) shown frame
 * after frame: a throw that lands in its band, the cells of a group ticked up to his number, the values of a list
 * falling under the bars he raised —, his rows kept in the table, the goals one after the other. `BandsScene.jsx`
 * only draws `M` after every `bump()`. The mathematics and the words are `bands.js`'s; the frame's services are `ctx`.
 */
import {
  addRow,
  askTex,
  handlesOf,
  holdTex,
  mustChoose,
  nextIndex,
  outcomeOf,
  playOf,
  rangeOf,
  rowTex,
  runWords,
  setHandle,
  startHis,
  winOf,
} from './bands';

const NB = ' ';
const WORD = { sort: 'Lancer', read: 'Compter', group: 'Compter', share: 'Vérifier', build: 'Vérifier' };

export function director(S, ctx, bump) {
  const A = S.axis;
  const M = {
    g: -1,
    goal: null,
    idx: 0,
    nums: [],
    his: {},
    handle: 0,
    running: false,
    run: null, // the launch being played or just played: { id, ok, live, … }
    frame: null, // the frame of the film on the bars (null: the bars as the question finds them)
    pile: [], // a `sort` goal: the cells of the throws sorted so far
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
  const handles = () => (M.goal ? handlesOf(A, M.goal) : []);

  function refresh() {
    const G = goal();
    if (!G) return;
    if (!M.run && !M.done) ctx.formula(`$${askTex(A, G, M.nums, M.his)}$`);
    ctx.lever.set({ ready: !M.running && !M.done, label: WORD[kind()], onPull: pull });
    bump();
  }
  function deal(i) {
    const G = goal();
    M.idx = i;
    M.nums = JSON.parse(JSON.stringify(G.pool[i]));
    M.his = startHis(A, G);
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
    M.pile = Array(A.count).fill(0);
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
    const next = setHandle(A, M.his, name, v);
    if (next === M.his) return;
    M.his = next;
    if (M.run) {
      // what was played is over: the bars are as the question found them
      M.run = null;
      M.frame = null;
    }
    if (!quiet) ctx.sound('click', Math.abs(Math.round(v)) % 15);
    refresh();
  }
  function onKey(key, { digit } = {}) {
    if (M.running || M.done || !goal()) return false;
    const H = handles();
    if (key !== 'digit' && key !== 'back') typed = '';
    const name = H[M.handle];
    const now = M.his[name];
    if (name === 'k') {
      // his band: ← → (and ↑ ↓) walk along the lawn
      if (key === 'right' || key === 'up') setHis('k', now + 1);
      else if (key === 'left' || key === 'down') setHis('k', Math.max(now - 1, 0));
      else return false;
      return true;
    }
    if (key === 'left' || key === 'right') {
      if (H.length < 2) return false;
      M.handle = (M.handle + (key === 'right' ? 1 : -1) + H.length) % H.length;
      ctx.sound('select', M.handle + 2);
      bump();
      return true;
    }
    if (key === 'up' || key === 'down') {
      setHis(name, now + (key === 'up' ? 1 : -1));
      return true;
    }
    if (key !== 'digit' && key !== 'back') return false;
    // digits write the number; a number that leaves the handle's range starts again with the last digit
    if (key === 'digit') typed = Number(`${typed}${digit}`) > rangeOf(A, name)[1] ? String(digit) : `${typed}${digit}`;
    else typed = (typed || String(now)).slice(0, -1);
    setHis(name, Number(typed));
    return true;
  }

  // ───────────────────────── a launch ─────────────────────────
  async function pull() {
    if (M.running || M.done || !goal()) return;
    if (mustChoose(goal(), M.his)) {
      ctx.sound('rest');
      ctx.say(`Choisis d’abord une bande${NB}: c’est ta réponse.`);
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
    const o = outcomeOf(A, G, M.nums, his);
    seq += 1;
    M.run = { id: seq, ...o, live: true };
    bump();
    await beat(250);
    if (dead) return undefined;
    // —— the film: his answer is played on the bars, one frame after the other ——
    let n = 0;
    for (const f of playOf(A, G, M.nums, his, o, M.pile)) {
      M.frame = f;
      ctx.sound('tick', (n += 1) % 12);
      bump();
      await beat(1000);
      if (dead) return undefined;
    }
    // a throw stays where it landed: its cell is on the pile for the next throws
    if (G.kind === 'sort') M.pile = [...M.frame.piles];
    await beat(350);
    if (dead) return undefined;
    M.run = { ...M.run, live: false };
    M.rows = addRow(M.rows, { id: `r${seq}`, ok: o.ok, cells: [rowTex(A, G, M.nums, o, his)] });
    ctx.formula(`$${holdTex(A, G, M.nums, o, his)}$`);
    ctx.sound(o.ok ? 'fit' : 'rest');
    ctx.say(runWords(S, A, G, M.nums, o, his), o.ok ? 'happy' : '');
    bump();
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
      ctx.say(G.again ?? 'Encore une.');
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
    Object.entries(winOf(A, goal(), M.nums)).forEach(([name, v]) => setHis(name, v, true));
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
      pile: [...M.pile],
      rows: M.rows.map((r) => [...r.cells]),
      frame: M.frame ? JSON.parse(JSON.stringify(M.frame)) : null,
      run: M.run ? { ok: M.run.ok, live: M.run.live, why: M.run.why ?? null } : null,
      met: M.met,
      miss: M.miss,
      tries: M.tries,
      served: M.served,
    }),
  };
}
