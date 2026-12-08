/**
 * THE SCENE KIND `nursery` — ITS DIRECTOR: the state of the scene and everything that happens in it, in plain JS (no
 * React): the bench (its trays and its pots — a number under 0 is what is MISSING), his handles, the launches, his
 * rows kept in the table, the goals one after the other. A MOVEMENT (`undo`, `times`): the question opens with the
 * mistake played on the bench (`M.busy`). `undo`: every press of his makes ONE tray or pot come in or go out, at once;
 * a launch only checks that the bench is as before the mistake. `times`: he WRITES the cancelling slip (a sign and a
 * number for each sort) and nothing moves; a launch carries HIS slip out on the bench, then checks. An announce (`after`): the bench plays HIS answer,
 * then the check (the slip done again, or cancelled). `NurseryScene.jsx` only draws `M` after every `bump()`. The mathematics and the words are
 * `nursery.js`'s; the frame's services are `ctx` (`scenes.js`).
 */
import {
  addRow,
  askTex,
  beforeOf,
  HANDLES,
  holdTex,
  isMove,
  isSign,
  isWritten,
  flipSign,
  mistakeOf,
  nextIndex,
  outcomeOf,
  PARTNER,
  RANGE,
  rowTex,
  runWords,
  setHandle,
  slipReady,
  startHis,
  stockOf,
  unfinishedWords,
  winOf,
  writeSlip,
} from './nursery';

const NB = ' ';
const WORD = { undo: 'Annuler', times: 'Annuler', after: 'Annoncer' };
const MOVE = { mx: true, m1: true };

export function director(S, ctx, bump) {
  const M = {
    g: -1,
    goal: null,
    idx: 0,
    nums: [],
    his: {},
    handle: 0,
    running: false,
    busy: false, // the mistake is being played on the bench: nothing of his moves yet
    before: null, // a movement: the bench before the mistake
    run: null, // the launch being played or just played: { id, ok, live, … }
    bench: [0, 0], // what stands on the bench: trays, pots (under 0: what is missing)
    note: null, // what the bench is showing: 'slip' (the mistake), 'mine' (his answer), 'check'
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
  let dealt = 0;
  const motion = ctx.motion;
  const beat = (ms) => ctx.wait(motion ? ms : Math.min(ms, 120));
  const goal = () => M.goal;
  const kind = () => M.goal?.kind;
  const handles = () => HANDLES[kind()] ?? [];

  function refresh() {
    const G = goal();
    if (!G) return;
    if (!M.run && !M.done) ctx.formula(`$${askTex(G, M.nums, M.his)}$`);
    ctx.lever.set({ ready: !M.running && !M.busy && !M.done, label: WORD[kind()], onPull: pull });
    bump();
  }
  /** The bench as the question finds it — with HIS movement on it, when he is making one. */
  function fill() {
    const [p, q] = stockOf(M.nums);
    M.bench = isMove(goal()) ? [p + (M.his.mx ?? 0), q + (M.his.m1 ?? 0)] : [p, q];
    M.note = null;
  }
  /** A movement's question opens with the MISTAKE: the bench of before, then the slip done under his eyes. */
  async function mistake() {
    const my = (dealt += 1);
    const benches = mistakeOf(M.nums);
    M.busy = true;
    M.bench = [...benches[0]];
    M.note = null;
    const stale = () => dead || my !== dealt;
    await beat(900);
    if (stale()) return;
    M.note = 'slip';
    bump();
    for (const to of benches.slice(1)) {
      await beat(350);
      if (stale()) return;
      await carry(to);
      if (stale()) return;
    }
    await beat(500);
    if (stale()) return;
    M.note = null;
    M.busy = false;
    refresh();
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
    M.before = isMove(G) ? beforeOf(M.nums) : null;
    fill();
    M.ask = G.ask?.(M.nums) ?? null;
    if (isMove(G)) mistake();
    else M.busy = false;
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
    if (M.running || M.busy || M.done || !goal()) return;
    if (isWritten(goal())) return write(name, v, quiet);
    const next = setHandle(M.his, name, v, M.nums);
    if (next === M.his) {
      // nothing left to take out (or no room left): the bench says no
      if (MOVE[name] && !quiet) ctx.sound('rest');
      return;
    }
    M.his = next;
    // what was played is over; a movement is on the bench at once
    M.run = null;
    fill();
    if (!quiet) ctx.sound('click', Math.abs(Math.round(v)) % 15);
    refresh();
  }
  /** A part of the written slip set: nothing moves on the bench — the slip is only paper until the launch. */
  function write(name, v, quiet = false) {
    const next = writeSlip(M.his, name, v);
    if (next === M.his) return;
    M.his = next;
    M.run = null;
    fill();
    if (!quiet) {
      if (isSign(name)) ctx.sound('hop', v === 1 ? 5 : 3);
      else ctx.sound(v === null ? 'erase' : 'click', (v ?? 0) % 15);
    }
    refresh();
  }
  /** A tap on a sign of the slip: + entrer ↔ − sortir (the first tap: + entrer). */
  function flip(name) {
    if (M.running || M.busy || M.done || !goal() || !isWritten(goal())) return;
    focus(name);
    typed = '';
    write(name, flipSign(M.his[name]));
  }
  function focus(name) {
    const i = handles().indexOf(name);
    if (i >= 0 && i !== M.handle) {
      M.handle = i;
      typed = '';
      ctx.sound('select', i + 2);
      bump();
    }
  }
  /** The keys of a written slip: ← → from part to part; on a sign ↑ / + is « + entrer », ↓ / − is « − sortir », ⌫
   *  erases it; on a number the digits TYPE it, ⌫ erases a digit, ↑ ↓ one more or less, − / + set the line's sign.
   *  A digit typed on a sign goes to the number of its line (so « − 6 » is typed as it is read). */
  function slipKey(key, digit) {
    const name = handles()[M.handle];
    const now = M.his[name];
    if (key === 'minus' || key === 'plus') {
      const sign = isSign(name) ? name : PARTNER[name];
      write(sign, key === 'plus' ? 1 : -1);
      return true;
    }
    if (isSign(name)) {
      if (key === 'up' || key === 'down') write(name, key === 'up' ? 1 : -1);
      else if (key === 'back') write(name, null);
      else if (key === 'digit') {
        focus(PARTNER[name]);
        return slipKey(key, digit);
      } else return false;
      return true;
    }
    if (key === 'up' || key === 'down') {
      typed = '';
      write(name, (now ?? 0) + (key === 'up' ? 1 : -1));
      return true;
    }
    if (key === 'digit') typed = Number(`${typed}${digit}`) > RANGE[name][1] ? String(digit) : `${typed}${digit}`;
    else if (key === 'back') typed = (typed || (now === null ? '' : String(now))).slice(0, -1);
    else return false;
    typed = typed.replace(/^0+(?=\d)/, '');
    write(name, typed === '' ? null : Number(typed));
    return true;
  }
  function onKey(key, { digit } = {}) {
    if (M.running || M.busy || M.done || !goal()) return false;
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
    if (isWritten(goal())) return slipKey(key, digit);
    if (key === 'up' || key === 'down') {
      // ↑ one more (one comes in), ↓ one less (one goes out)
      setHis(name, now + (key === 'up' ? 1 : -1));
      return true;
    }
    if (key !== 'digit' && key !== 'back') return false;
    // a movement is made one by one, on the bench: it is not typed
    if (MOVE[name]) return false;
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
  /** Trays and pots come in or go out, one after the other, until the bench holds `to`. */
  async function carry(to) {
    const from = [...M.bench];
    if (from[0] === to[0] && from[1] === to[1]) return;
    await glide(0.9, (u) => {
      M.bench = from.map((v, i) => Math.round(v + (to[i] - v) * u));
    });
    M.bench = [...to];
  }

  // ───────────────────────── a launch ─────────────────────────
  async function pull() {
    if (M.running || M.busy || M.done || !goal()) return;
    if (isWritten(goal()) && !slipReady(M.his)) {
      // a slip not written to its end: nothing is carried out, no cell spent
      ctx.sound('rest');
      ctx.say(unfinishedWords);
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
    const o = outcomeOf(G, M.nums, { ...M.his });
    seq += 1;
    M.run = { id: seq, ...o, live: true };
    if (isWritten(G)) {
      // —— the gardener carries out HIS slip on the bench, then: is it as before the mistake? ——
      M.note = 'mine';
      bump();
      await beat(450);
      if (dead) return undefined;
      await carry(o.mine);
      if (dead) return undefined;
      await beat(600);
      if (dead) return undefined;
      M.note = 'check';
      ctx.sound('tick', 3);
      bump();
      await beat(1100);
      if (dead) return undefined;
    } else if (isMove(G)) {
      // —— his movement is already on the bench: is it as before the mistake? ——
      M.note = 'check';
      ctx.sound('tick', 3);
      bump();
      await beat(1100);
      if (dead) return undefined;
    } else {
      // —— the bench plays HIS answer ——
      M.note = 'mine';
      bump();
      await beat(250);
      if (dead) return undefined;
      await carry(o.mine);
      if (dead) return undefined;
      await beat(800);
      if (dead) return undefined;
      // —— the check: the slip again (or cancelled) — the bench must be as it was ——
      M.note = 'check';
      ctx.sound('tick', 3);
      bump();
      await beat(500);
      if (dead) return undefined;
      await carry(o.back);
      if (dead) return undefined;
    }
    M.run = { ...M.run, live: false };
    M.rows = addRow(M.rows, { id: `r${seq}`, ok: o.ok, cells: [rowTex(G, M.nums, o)] });
    ctx.formula(`$${holdTex(G, M.nums, o)}$`);
    ctx.sound(o.ok ? 'fit' : 'rest');
    ctx.say(runWords(G, M.nums, o), o.ok ? 'happy' : '');
    bump();
    // « Ton exemple » of the lesson window: the slips he has just cancelled by writing
    if (o.ok && isWritten(G)) ctx.lived?.({ slip: [...M.nums] });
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
      await beat(1700);
      if (dead) return undefined;
      if (M.served >= (G.need ?? 1)) return nextGoal();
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
        : `On ne refait pas le même essai${NB}: voici une autre fiche.`,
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
    if (M.done || !goal()) return;
    for (let n = 0; n < 200 && M.busy && !dead; n += 1) await ctx.wait(50);
    if (M.running || M.busy || dead) return;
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
    isMove: () => Boolean(goal()) && isMove(goal()),
    setHis: (name, v) => ((typed = ''), setHis(name, v)),
    flip,
    focus,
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
      running: M.running || M.busy,
      settled: !M.running && !M.busy && M.fade === 1,
      before: M.before ? [...M.before] : null,
      done: M.done,
      nums: [...M.nums],
      his: { ...M.his },
      handle: handles()[M.handle] ?? null,
      handles: handles(),
      rows: M.rows.map((r) => [...r.cells]),
      bench: [...M.bench],
      note: M.note,
      run: M.run ? { ok: M.run.ok, live: M.run.live } : null,
      met: M.met,
      miss: M.miss,
      tries: M.tries,
      served: M.served,
    }),
  };
}
