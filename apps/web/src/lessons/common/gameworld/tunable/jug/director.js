/**
 * THE SCENE KIND `jug` — ITS DIRECTOR: the state of the scene and everything that happens in it, in plain JS (no
 * React): the tank (its level, the parts he cuts in what is there, his flag, the recipe's mark, the glasses filled),
 * his handles, the launches — the bar plays HIS calculation, pours HIS part, serves and stops beside HIS flag —, his
 * rows kept in the table, the goals one after the other. `JugScene.jsx` only draws `M` after every `bump()`. The
 * mathematics and the words are `jug.js`'s; the frame's services are `ctx` (`scenes.js`).
 */
import { compute, fracT, valueOf } from '../../vault/math';
import {
  addRow,
  askTex,
  CAP,
  fractionsOf,
  GLASSES,
  HANDLES,
  holdTex,
  leftOf,
  mustChoose,
  nextIndex,
  outcomeOf,
  RANGE,
  runWords,
  setHandle,
  SIGN_TEX,
  startHis,
  tokensOf,
  winOf,
} from './jug';

const NB = ' ';
const WORD = { op: 'Calculer', serve: 'Verser', rest: 'Servir', litres: 'Servir', calc: 'Remplir' };

export function director(S, ctx, bump) {
  const M = {
    g: -1,
    goal: null,
    idx: 0,
    nums: [],
    his: {},
    handle: 0,
    cursor: 0, // a recipe: the sign of its written line the keys are on (1 or 2; 0: none yet)
    step: 0, // which serving of a `serve` goal is next
    running: false,
    run: null, // the launch being played or just played: { id, ok, live, … }
    level: 0, // the juice in the tank, in tanks (or in litres in the pitcher)
    label: null, // what the level is worth, as TeX — shown beside it when it is exact
    glasses: 0, // glasses filled on the counter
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
  /** A fraction in a row of his table: small. */
  const cell = (f) => fracT(f, true);

  function refresh() {
    const G = goal();
    if (!G) return;
    if (!M.run && !M.done) ctx.formula(`$${askTex(G, M.nums, M.his, M.step)}$`);
    ctx.lever.set({ ready: !M.running && !M.done, label: WORD[kind()], onPull: pull });
    bump();
  }
  /** The tank as the question finds it. */
  function fill() {
    const G = goal();
    M.glasses = 0;
    if (G.kind === 'op') {
      const [A, B] = fractionsOf(G, M.nums);
      const start = M.nums[0] === 'of' ? B : A;
      M.level = valueOf(start);
      M.label = fracT(start);
    } else if (G.kind === 'calc') {
      M.level = 0;
      M.label = null;
    } else {
      M.level = 1;
      M.label = G.kind === 'litres' ? String(M.nums[4]) : '1';
    }
  }
  function deal(i) {
    const G = goal();
    M.idx = i;
    M.nums = [...G.pool[i]];
    M.his = startHis(G);
    M.handle = 0;
    M.cursor = 0;
    M.step = 0;
    M.run = null;
    M.met = false;
    M.rows = [];
    typed = '';
    fill();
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
    const next = setHandle(M.his, name, v);
    if (next === M.his) return;
    M.his = next;
    if (name === 'first') M.cursor = next.first; // the bar does that operation: HIS next line is written
    if (M.run) {
      // what was played is over: the tank is as the question found it (a serving already poured stays poured)
      M.run = null;
      if (kind() !== 'serve') fill();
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
    if (name === 'first' && onSign(key)) return true;
    if ((key === 'left' || key === 'right') && H.length > 1) {
      M.handle = (M.handle + (key === 'right' ? 1 : -1) + H.length) % H.length;
      // arriving on the recipe: the keys land on the sign nearest to where they come from
      if (H[M.handle] === 'first') M.cursor = key === 'right' ? 1 : 2;
      ctx.sound('select', M.handle + 2);
      bump();
      return true;
    }
    // a choice with nothing chosen yet starts on its first value
    const d = key === 'up' || key === 'right' ? 1 : key === 'down' || key === 'left' ? -1 : 0;
    if (d) setHis(name, now < RANGE[name][0] ? RANGE[name][0] : now + d * (shift && name === 'y' ? 10 : 1));
    else if (key === 'digit' || key === 'back') {
      if (name === 'op' || name === 'first') return false;
      // digits write the number; a number that leaves the handle's range starts again with the last digit
      if (key === 'digit') typed = Number(`${typed}${digit}`) > RANGE[name][1] ? String(digit) : `${typed}${digit}`;
      else typed = (typed || String(Math.abs(now))).slice(0, -1);
      setHis(name, Number(typed));
    }
    return Boolean(d) || key === 'digit' || key === 'back';
  }

  /**
   * A recipe: its written line holds two signs. ← → go from one to the other (and on to the result), ↑ chooses the
   * sign the keys are on (Entrée too: `pull`); a sign chosen, the keys go on to the result's numerator.
   */
  function onSign(key) {
    if (key === 'right' && M.cursor < 2) {
      M.cursor += 1;
    } else if (key === 'left' && M.cursor > 1) {
      M.cursor -= 1;
    } else if (key === 'up') {
      chooseSign(M.cursor || 1);
      return true;
    } else return key === 'down' || key === 'digit' || key === 'back';
    ctx.sound('select', M.cursor + 1);
    bump();
    return true;
  }
  /** He chooses the sign he does first (tapped in the recipe, or by the keys): the bar writes HIS next line. */
  function chooseSign(i) {
    if (M.running || M.done || kind() !== 'calc') return;
    M.cursor = i;
    if (M.his.first === i) ctx.sound('select', i + 1);
    setHis('first', i);
    M.handle = handles().indexOf('p');
    refresh();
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
  /** The juice moves to `to` (a fraction); its value is written beside it when it has arrived. */
  async function pour(to, label = fracT(to)) {
    const from = M.level;
    const cap = CAP[kind()];
    const target = Math.max(0, Math.min(cap, valueOf(to)));
    M.label = null;
    await glide(0.9, (u) => {
      M.level = from + (target - from) * u;
    });
    M.level = target;
    M.label = label;
  }

  // ───────────────────────── a launch ─────────────────────────
  async function pull() {
    if (M.running || M.done || !goal()) return;
    // a recipe whose sign under the keys is not chosen yet: Entrée chooses it, it launches nothing
    if (handles()[M.handle] === 'first' && M.cursor > 0 && M.cursor !== M.his.first) {
      chooseSign(M.cursor);
      return;
    }
    if (mustChoose(goal(), M.his)) {
      ctx.sound('rest');
      ctx.say(
        kind() === 'op'
          ? `Choisis d’abord l’opération${NB}: $+$, $-$, $\\times$ ou $\\div$.`
          : `Touche d’abord, dans la recette, le signe de l’opération que tu fais en premier.`,
      );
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
    const o = outcomeOf(G, M.nums, his, M.step);
    seq += 1;
    M.run = { id: seq, ...o, live: true };
    bump();
    await beat(250);
    if (dead) return undefined;
    // —— what the bar plays ——
    if (G.kind === 'op') {
      if (o.o === 3) {
        // a division counts glasses: the pitcher empties into them
        const n = Math.max(0, Math.min(GLASSES, Math.floor(valueOf(o.r))));
        for (let k = 1; k <= n; k += 1) {
          M.glasses = k;
          ctx.sound('tick', k);
          bump();
          await beat(220);
          if (dead) return undefined;
        }
        await pour([0, 1], fracT(o.r));
      } else await pour(o.r);
      if (dead) return undefined;
      M.rows = addRow(M.rows, {
        id: `o${o.o}`,
        cells: [`${cell(o.A)} ${SIGN_TEX[o.o]} ${cell(o.B)} = ${cell(o.r)}`],
      });
    } else if (G.kind === 'serve') {
      await pour(o.after);
      if (dead) return undefined;
      if (o.ok)
        M.rows = addRow(M.rows, {
          id: `s${o.step}`,
          cells: [`${cell(o.mine)} \\text{ ${o.step === 0 ? 'de la cuve' : 'du reste'}}`, cell(o.after)],
        });
    } else if (G.kind === 'rest' || G.kind === 'litres') {
      const Q = G.kind === 'litres' ? M.nums[4] : 1;
      const said = (f) => (Q === 1 ? fracT(f) : String(valueOf(f) * Q));
      await pour(o.first, said(o.first));
      if (dead) return undefined;
      ctx.sound('tick', 3);
      await beat(700);
      if (dead) return undefined;
      // the second serving: its end is shown, its value is not written unless he was right
      await pour(o.left, o.ok ? said(o.left) : null);
      if (dead) return undefined;
    } else {
      await pour(o.mine, `\\dfrac{${his.p}}{${his.q}}`);
      if (dead) return undefined;
      M.rows = addRow(M.rows, {
        id: `c${M.tries}`,
        cells: [`${SIGN_TEX[M.nums[his.first === 1 ? 2 : 5]]} \\text{ d’abord}`, `\\dfrac{${his.p}}{${his.q}}`],
      });
    }
    M.run = { ...M.run, live: false };
    const tex = holdTex(G, M.nums, o);
    if (tex) ctx.formula(`$${tex}$`);
    ctx.sound(o.ok ? 'fit' : 'rest');
    ctx.say(runWords(G, M.nums, o, his), o.ok ? 'happy' : '');
    bump();

    // —— what it is worth ——
    if (G.kind === 'serve') {
      // an experience: a wrong part is poured back, he sets the parts again
      if (!o.ok) {
        await beat(1500);
        if (dead) return undefined;
        await pour(o.from);
        M.run = null;
        return undefined;
      }
      M.step += 1;
      M.his = startHis(G);
      M.handle = 0;
      if (M.step < 2) {
        await beat(900);
        M.run = null;
        return undefined;
      }
      return after(true);
    }
    if (G.evidence) {
      const values = { op: [his.op + 1], rest: [his.p, his.q], litres: [his.y], calc: [his.p, his.q] };
      ctx.evidence({ id: 'once', build: G.evidence(M.nums), values: values[G.kind], ok: o.ok, first });
    }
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
    do {
      const step = M.step;
      // the number of parts first: the parts taken cannot exceed it
      const win = winOf(goal(), M.nums, step);
      Object.entries(win).forEach(([name, v]) => setHis(name, v, true));
      await pull();
      if (dead || kind() !== 'serve' || M.step === 0 || M.step === step) break;
    } while (M.step < 2);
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
    /** The recipe's own level, for the drawing: the mark the pitcher must reach. */
    mark: () => (kind() === 'calc' && M.nums.length ? valueOf(compute(tokensOf(M.nums))) : null),
    /** What is in the tank before the serving being set (a `serve` goal cuts THAT). */
    stock: () => (kind() === 'serve' && M.nums.length ? valueOf(M.step === 0 ? [1, 1] : leftOf(M.nums).first) : null),
    onKey,
    chooseSign,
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
      cursor: M.cursor,
      handles: handles(),
      step: M.step,
      rows: M.rows.map((r) => [...r.cells]),
      level: M.level,
      glasses: M.glasses,
      run: M.run ? { ok: M.run.ok, live: M.run.live } : null,
      met: M.met,
      miss: M.miss,
      tries: M.tries,
      served: M.served,
    }),
  };
}
