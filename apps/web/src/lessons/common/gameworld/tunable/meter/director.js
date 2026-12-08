/**
 * THE SCENE KIND `meter` — ITS DIRECTOR: the state of the scene and everything that happens in it, in plain JS (no
 * React): the tariffs in play, his handles (the x he rides, the formula he writes, the value he announces, the line he
 * picks), the launches — the ride, the meter counting unit after unit —, the rides kept in the table and on the graph,
 * the goals one after the other. `MeterScene.jsx` only draws `M` after every `bump()`. The mathematics and the words
 * are `meter.js`'s; the frame's services are `ctx` (`scenes.js`).
 */
import {
  addRow,
  askTex,
  handlesOf,
  holdTex,
  isTwo,
  layIn,
  limitsOf,
  nextIndex,
  outcomeOf,
  priceOf,
  quotientOf,
  readyTwo,
  runWords,
  saidOf,
  setHandle,
  SETTINGS,
  stageOf,
  startHis,
  tariffsOf,
  toolReady,
  TWO,
  winOf,
} from './meter';
import { dropIn } from '../notate/notate';

const NB = ' ';

export function director(S, ctx, bump) {
  const names = S.lines.map((l) => l.name);
  const M = {
    g: -1,
    goal: null,
    idx: 0,
    nums: [],
    T: S.lines.map((l) => [l.a, l.b]),
    his: {},
    limits: limitsOf(S.span),
    handle: 0,
    running: false,
    run: null, // the launch being played or just played: { id, ok, x, ys, part?, live }
    at: 0, // how far the ride is (0 … run.x)
    rows: [], // the rides made with the tariffs in play: [{ x, ys }]
    tried: [], // the x ridden in the `try` goal in play
    traced: false, // a scene with `draw` goals: he has placed, rightly, a point other than the origin — the line is his
    cross: null, // the x where he has SEEN the two lines display the same (the graph then tells who is under)
    met: false,
    miss: 0,
    tries: 0,
    served: 0,
    done: false,
    fade: 1,
    pull: 0,
    ask: null,
    said: null, // a `ratio` goal: the numbers the person says, [x, y] — or [x1, y1, x2, y2] (two readings)
    stage: null, // a two-pair `ratio` goal: 'a' (the pace), then 'b' (the start), or 'both' in one launch
    bText: null, // a two-pair `ratio` goal: his b as he is typing it (a comma may end it)
    drag: null, // a `ratio` goal: the chip in his hand; a `tool` goal: the reading point (`hand.js`)
    calcText: null, // a `tool` goal: his number as he is typing it on the calculation line (a comma may end it)
    gems: [],
  };
  let dead = false;
  let seq = 0;
  let typed = '';
  const motion = ctx.motion;
  const beat = (ms) => ctx.wait(motion ? ms : Math.min(ms, 120));
  const goal = () => M.goal;
  const kind = () => M.goal?.kind;
  const handles = () => handlesOf(goal(), M.stage);
  const two = () => isTwo(goal());
  const opts = () => ({
    line: goal().line ?? 0,
    until: goal().until ?? 4,
    linear: Boolean(goal().linear),
    names,
    secret: Boolean(goal().secret),
    said: M.said,
    stage: M.stage,
    table: goal().table,
    grid: goal().grid,
  });
  const launchWord = () => (kind() === 'write' ? 'Tester' : SETTINGS[S.setting].words.launch);

  function refresh() {
    const G = goal();
    if (!G) return;
    if (!M.run && !M.done) ctx.formula(`$${askTex(G.kind, M.T, M.nums, M.his, opts())}$`);
    const chosen =
      G.kind === 'best'
        ? M.his.pick > 0
        : isTwo(G)
          ? readyTwo(M.his, M.stage)
          : G.kind === 'ratio'
            ? Boolean(M.his.in && M.his.out)
            : G.kind === 'tool'
              ? toolReady(M.his)
              : G.kind !== 'signs' || (M.his.sa > 0 && M.his.sb > 0);
    ctx.lever.set({ ready: !M.running && !M.done && chosen, label: launchWord(), onPull: pull });
    bump();
  }

  function deal(i) {
    const G = goal();
    M.idx = i;
    M.nums = G.pool ? [...G.pool[i]] : [];
    const T = tariffsOf(S, G, M.nums);
    if (JSON.stringify(T) !== JSON.stringify(M.T)) {
      M.rows = [];
      M.cross = null;
      M.traced = false;
    }
    M.T = T;
    M.said = G.kind === 'ratio' ? saidOf(G, T, M.nums, G.line ?? 0).flat() : null;
    // a `tool` goal: the table is GIVEN, already filled (and its points draw the graph's line)
    if (G.kind === 'tool')
      M.rows = [...G.table].sort((p, q) => p - q).map((x) => ({ x, ys: T.map((t) => priceOf(t, x)) }));
    M.calcText = null;
    M.stage = stageOf(G);
    M.bText = null;
    M.his = startHis(G.kind, G);
    M.handle = 0;
    M.run = null;
    M.at = 0;
    M.met = false;
    typed = '';
    M.ask = G.ask?.(M.nums, M.T) ?? null;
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
    const next = setHandle(M.his, name, v, M.limits);
    if (next === M.his) return;
    M.his = next;
    // the ride that was shown is over: the taxi is back at its start
    M.run = null;
    M.at = 0;
    if (!quiet)
      ctx.sound(name === 'pick' || name === 'sa' || name === 'sb' ? 'select' : 'click', Math.abs(Math.round(v)) % 15);
    refresh();
  }
  const typeInto = (key, digit, now, top) => {
    if (key === 'digit') {
      typed = Number(`${typed}${digit}`) > top ? String(digit) : `${typed}${digit}`.replace(/^0+(?=\d)/, '');
    } else typed = (typed || String(now)).slice(0, -1);
    return Number(typed);
  };
  /** A `ratio` goal: the chip `which` (`x`, `y`, `x1`…, or null to empty it) laid into a hole of his line. */
  function setChip(hole, which) {
    if (M.running || M.done || kind() !== 'ratio' || M.stage === 'b') return;
    const next = two() ? layIn(M.his, hole, which) : dropIn(M.his, hole, which);
    if (Object.keys(next).every((h) => next[h] === M.his[h])) return;
    M.his = next;
    M.run = null;
    M.at = 0;
    ctx.sound(which ? 'fit' : 'erase');
    refresh();
  }
  /** His line by the keys: ← → lay the two numbers one way, then the other; ⌫ empties it. */
  function ratioKey(key) {
    if (key === 'back') {
      if (!M.his.in && !M.his.out) return true;
      M.his = { in: null, out: null };
      ctx.sound('erase');
    } else if (key === 'left' || key === 'right') {
      const full = M.his.in && M.his.out;
      M.his = full ? { in: M.his.out, out: M.his.in } : key === 'right' ? { in: 'x', out: 'y' } : { in: 'y', out: 'x' };
      ctx.sound('swap');
    } else return false;
    M.run = null;
    M.at = 0;
    refresh();
    return true;
  }
  /** His b, TYPED: digits, one decimal comma (two decimals at most), ⌫. */
  function typeB(key, digit) {
    let t = typed || (M.his.b == null ? '' : String(M.his.b).replace('.', ','));
    if (key === 'digit') {
      const dec = t.split(',')[1];
      if (dec != null && dec.length >= 2) return true;
      t = `${t}${digit}`.replace(/^0+(?=\d)/, '');
      if (Number(t.replace(',', '.')) > M.limits.b) t = String(digit);
    } else if (key === 'comma') {
      if (t.includes(',')) return true;
      t = `${t || '0'},`;
    } else t = t.slice(0, -1);
    typed = t;
    M.bText = t;
    M.his = { ...M.his, b: t === '' ? null : Number(t.replace(',', '.')) };
    M.run = null;
    M.at = 0;
    ctx.sound(key === 'back' ? 'erase' : 'click', Math.round(M.his.b ?? 0) % 15);
    refresh();
    return true;
  }
  /**
   * A two-pair line by the keys: ← → go from one hole to the next (then to b), ↑ ↓ lay the next / previous of the four
   * chips into the hole in focus (a chip already elsewhere swaps with it), ⌫ empties it; at b, digits, comma, ⌫ type it
   * and ↑ ↓ add or take 1.
   */
  function twoKey(key, { shift = false, digit } = {}) {
    const H = handles();
    const name = H[M.handle];
    if (key === 'left' || key === 'right') {
      if (H.length < 2) return false;
      typed = '';
      M.bText = null;
      M.handle = (M.handle + (key === 'right' ? 1 : -1) + H.length) % H.length;
      ctx.sound('select', M.handle + 2);
      bump();
      return true;
    }
    if (name === 'b') {
      if (key === 'digit' || key === 'comma' || key === 'back') return typeB(key, digit);
      if (key === 'up' || key === 'down') {
        typed = '';
        M.bText = null;
        setHis('b', (M.his.b ?? 0) + (key === 'up' ? 1 : -1) * (shift ? 10 : 1));
        return true;
      }
      return false;
    }
    if (key === 'back') {
      if (M.his[name]) setChip(name, null);
      return true;
    }
    if (key === 'up' || key === 'down') {
      // the chips he may lay here: the one in it, and those no other hole holds
      const free = ['x1', 'y1', 'x2', 'y2'].filter(
        (c) => c === M.his[name] || !TWO.some((h) => h !== name && M.his[h] === c),
      );
      const i = free.indexOf(M.his[name]);
      const n = free.length;
      const next = i < 0 ? (key === 'up' ? 0 : n - 1) : (i + (key === 'up' ? 1 : n - 1)) % n;
      if (free[next] !== M.his[name]) setChip(name, free[next]);
      return true;
    }
    return false;
  }
  // ───────────────────────── a `tool` goal: the table, the graph, the calculation ─────────────────────────
  /** The tool in his hand (1 the table, 2 the graph, 3 the calculation): it lights its object. */
  function setTool(n) {
    if (M.running || M.done || kind() !== 'tool' || n === M.his.tool) return;
    M.his = { ...M.his, tool: n };
    M.run = null;
    M.at = 0;
    ctx.sound('select', n + 2);
    refresh();
  }
  /** A row of the table tapped (null: none): the table is the tool. */
  function setRow(x) {
    if (M.running || M.done || kind() !== 'tool') return;
    if (M.his.tool === 1 && M.his.row === x) return;
    M.his = { ...M.his, tool: 1, row: x };
    M.run = null;
    M.at = 0;
    ctx.sound(x == null ? 'erase' : 'click', (x ?? 0) % 15);
    refresh();
  }
  /** The reading point moved along the line, to a whole x of the span: the graph is the tool. */
  function setPt(x) {
    if (M.running || M.done || kind() !== 'tool') return;
    const v = Math.max(0, Math.min(S.span, Math.round(x)));
    if (M.his.tool === 2 && M.his.pt === v) return;
    M.his = { ...M.his, tool: 2, pt: v };
    M.run = null;
    M.at = 0;
    ctx.sound('tick', v % 12);
    refresh();
  }
  /** His number on the calculation line, TYPED: digits, one decimal comma (two decimals at most), ⌫. */
  function typeCalc(key, digit) {
    let t = M.calcText ?? (M.his.calc == null ? '' : String(M.his.calc).replace('.', ','));
    if (key === 'digit') {
      const dec = t.split(',')[1];
      if (dec != null && dec.length >= 2) return true;
      t = `${t}${digit}`.replace(/^0+(?=\d)/, '');
      if (Number(t.replace(',', '.')) > M.limits.calc) t = String(digit);
    } else if (key === 'comma') {
      if (t.includes(',')) return true;
      t = `${t || '0'},`;
    } else t = t.slice(0, -1);
    M.calcText = t;
    M.his = { ...M.his, tool: 3, calc: t === '' ? null : Number(t.replace(',', '.')) };
    M.run = null;
    M.at = 0;
    ctx.sound(key === 'back' ? 'erase' : 'click', Math.round(M.his.calc ?? 0) % 15);
    refresh();
    return true;
  }
  /**
   * The keys of a `tool` goal: ↑ ↓ change the tool; ← → walk the rows of the table, or move the reading point by one
   * graduation; digits, a comma and ⌫ type on the calculation line (a digit takes the calculation in hand).
   */
  function toolKey(key, { digit } = {}) {
    const tool = M.his.tool;
    if (key === 'up' || key === 'down') {
      setTool(tool === 0 ? (key === 'up' ? 3 : 1) : ((tool + (key === 'down' ? 0 : 1)) % 3) + 1);
      return true;
    }
    if (key === 'digit' || key === 'comma') {
      if (tool !== 3) setTool(3);
      return typeCalc(key, digit);
    }
    if (key === 'back') {
      if (tool === 3) return typeCalc(key, digit);
      if (tool === 1 && M.his.row != null) setRow(null);
      return true;
    }
    if (key === 'left' || key === 'right') {
      const d = key === 'right' ? 1 : -1;
      if (tool === 1) {
        const xs = M.rows.map((r) => r.x);
        const i = xs.indexOf(M.his.row);
        setRow(i < 0 ? (d > 0 ? xs[0] : xs.at(-1)) : xs[(i + d + xs.length) % xs.length]);
      } else if (tool === 2) setPt(M.his.pt + d);
      else return false;
      return true;
    }
    return false;
  }

  function onKey(key, { shift = false, digit } = {}) {
    if (M.running || M.done || !goal()) return false;
    if (kind() === 'tool') return toolKey(key, { digit });
    if (two()) return twoKey(key, { shift, digit });
    if (kind() === 'ratio') return ratioKey(key);
    const H = handles();
    if (key !== 'digit' && key !== 'back') typed = '';
    const name = H[M.handle];
    const now = M.his[name];
    if (name === 'pick') {
      // three choices in a row: the arrows walk them, a digit names one
      if (key === 'digit') setHis('pick', digit);
      else if (key === 'left' || key === 'down') setHis('pick', now <= 1 ? 3 : now - 1);
      else if (key === 'right' || key === 'up') setHis('pick', now >= 3 ? 1 : now + 1);
      else return false;
      return true;
    }
    if (name === 'sa' || name === 'sb') {
      // two choices each: ← → go from one question to the other, ↑ says « above / up », ↓ says « under / down »
      if (key === 'up' || key === 'down') setHis(name, key === 'up' ? 1 : 2);
      else if (key === 'digit' && (digit === 1 || digit === 2)) setHis(name, digit);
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
    const d = key === 'up' || key === 'right' ? 1 : key === 'down' || key === 'left' ? -1 : 0;
    if (d) setHis(name, now + d * (shift ? 5 : 1));
    else if (key === 'digit' || key === 'back') setHis(name, typeInto(key, digit, now, M.limits[name]));
    return Boolean(d) || key === 'digit' || key === 'back';
  }

  // ───────────────────────── the ride ─────────────────────────
  /** The ride goes from `from` (0, or a first reading) to x: the meter counts, one tick per unit. */
  function ride(x, from = 0) {
    return new Promise((resolve) => {
      if (!motion || x === from) {
        M.at = x;
        bump();
        resolve();
        return;
      }
      const secs = Math.min(3, 0.8 + 0.13 * (x - from));
      let u = 0;
      let last = Math.floor(from);
      const off = ctx.frame((dt) => {
        if (dead) return off();
        u = Math.min(1, u + dt / secs);
        M.at = from + (x - from) * u;
        const k = Math.floor(M.at + 1e-9);
        if (k !== last) {
          last = k;
          ctx.sound('tick', k % 12);
        }
        bump();
        if (u >= 1) {
          M.at = x;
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
    if (kind() === 'best' && !M.his.pick) return;
    if (kind() === 'signs' && !(M.his.sa && M.his.sb)) return;
    if (two() && !readyTwo(M.his, M.stage)) return;
    if (kind() === 'ratio' && !two() && !(M.his.in && M.his.out)) return;
    if (kind() === 'tool' && !toolReady(M.his)) return;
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
    const o = outcomeOf(G.kind, M.T, M.nums, his, opts());
    seq += 1;
    M.run = { id: seq, ...o, live: true };
    M.at = o.from ?? 0;
    bump();
    await beat(300);
    if (dead) return undefined;
    // a tool that gave no answer (no row, a reading between two graduations) pours nothing
    if (o.still) M.at = 0;
    else await ride(o.x, o.from ?? 0);
    if (dead) return undefined;
    M.run = { ...M.run, live: false };
    // a `ratio` walk at a pace that is not the person's writes nothing in the table of THEIR walk; two readings write
    // their rows (and the start) only once he has found the start too
    if (isTwo(G)) {
      if (o.ok && M.stage !== 'a') {
        const [x1, y1, x2, y2] = M.said;
        [
          [0, his.b],
          [x1, y1],
          [x2, y2],
        ].forEach(([x, y]) => (M.rows = addRow(M.rows, x, [y])));
      }
    } else if (G.kind === 'tool') {
      // the table is given: a launch writes nothing in it; the lesson window says the tool he answered with
      if (o.ok) ctx.lived?.({ x: o.x, y: o.ys[0], tool: o.tool });
    } else if (G.kind !== 'ratio' || o.ok) M.rows = addRow(M.rows, o.x, o.ys);
    if (G.draw && o.ok && o.x > 0) M.traced = true;
    if (o.ys.length === 2 && o.ys[0] === o.ys[1]) M.cross = o.x;
    const tex = holdTex(G.kind, M.T, o, opts());
    if (tex) ctx.formula(`$${tex}$`);
    if (G.kind === 'try') {
      if (M.tried.includes(o.x)) {
        ctx.sound('rest');
        ctx.say(`Tu as déjà essayé cette valeur${NB}: change-la, puis relance.`);
        return undefined;
      }
      M.tried.push(o.x);
      M.served += 1;
      ctx.sound('fit');
      ctx.say(runWords('try', M.T, M.nums, his, S, opts()), 'happy');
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
    ctx.sound(o.ok ? 'fit' : 'rest');
    ctx.say(runWords(G.kind, M.T, M.nums, his, S, opts()), o.ok ? 'happy' : '');
    if (G.evidence) {
      const values = {
        write: G.linear ? [his.a] : [his.a, his.b],
        price: [his.y],
        reverse: [his.x],
        meet: [his.x],
        best: [his.pick],
        signs: [his.sa, his.sb],
        // the coefficient he claims: his quotient when it is a whole number (and the start he typed, two readings)
        ratio: isTwo(G) ? [Number.isInteger(o.q) ? o.q : -1, his.b ?? -1] : [Number.isInteger(o.q) ? o.q : -1],
        // the x his tool gave (−1 when it gave none: no row, a reading between two graduations)
        tool: [o.answer ?? -1],
      };
      ctx.evidence({ id: 'once', build: G.evidence(M.nums, M.T), values: values[G.kind], ok: o.ok, first });
    }
    return after(o.ok);
  }

  /** After a run: a gem and the next goal — or a neutral beat, and NEW numbers when the goal has a pool. */
  async function after(ok) {
    const G = goal();
    if (ok && M.stage === 'a') {
      // the pace is found: the same readings, the start is asked now — his line stays as he laid it
      await beat(1700);
      if (dead) return undefined;
      M.stage = 'b';
      M.handle = 0;
      M.run = null;
      M.at = 0;
      typed = '';
      M.bText = null;
      refresh();
      if (G.then) ctx.say(G.then);
      return undefined;
    }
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
    // no pool: the same meter, he changes HIS numbers and launches again
    if (!G.pool) return undefined;
    await fadeTo(() => deal(nextIndex(G.pool, M.idx)));
    if (dead) return undefined;
    if (G.once) ctx.battery.set(1);
    ctx.say(
      G.once
        ? `Un seul essai par question${NB}: en voici une autre.`
        : `On ne refait pas le même essai${NB}: voici d’autres nombres.`,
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
    const win = winOf(kind(), M.T, M.nums, {
      line: opts().line,
      tried: M.tried,
      span: S.span,
      stage: M.stage,
      table: goal().table,
      grid: goal().grid,
    });
    if (kind() === 'ratio' || kind() === 'tool') {
      M.calcText = null;
      M.his = win;
      refresh();
    } else Object.entries(win).forEach(([name, v]) => setHis(name, v, true));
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
    setHis: (name, v) => ((typed = ''), (M.bText = null), setHis(name, v)),
    focus(h) {
      const i = handles().indexOf(h);
      if (i >= 0 && i !== M.handle) {
        M.handle = i;
        ctx.sound('select', i + 2);
        bump();
      }
    },
    onKey,
    setChip,
    setTool,
    setRow,
    setPt,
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
      line: goal()?.line ?? 0,
      need: goal()?.need ?? 1,
      once: Boolean(goal()?.once),
      linear: Boolean(goal()?.linear),
      draw: Boolean(goal()?.draw),
      pooled: Boolean(goal()?.pool),
      running: M.running,
      settled: !M.running && M.fade === 1,
      done: M.done,
      nums: [...M.nums],
      tariffs: M.T.map((t) => [...t]),
      his: { ...M.his },
      span: S.span,
      handle: handles()[M.handle] ?? null,
      handles: handles(),
      rows: M.rows.map((r) => ({ x: r.x, ys: [...r.ys] })),
      tried: [...M.tried],
      cross: M.cross,
      traced: M.traced,
      run: M.run
        ? {
            ok: M.run.ok,
            x: M.run.x,
            ys: [...M.run.ys],
            live: M.run.live,
            q: M.run.q ?? null,
            still: Boolean(M.run.still),
            tool: M.run.tool ?? null,
          }
        : null,
      // a `tool` goal: the graduation of the graph's values (what the student sees: its gridlines)
      grid: goal()?.grid ?? null,
      // a `ratio` goal: the numbers said, the chips in his holes, the quotient his line shows (two readings: the
      // stage, four holes and his b)
      said: M.said ? [...M.said] : null,
      stage: M.stage,
      holes:
        kind() === 'ratio'
          ? two()
            ? Object.fromEntries(TWO.map((h) => [h, M.his[h]]))
            : { in: M.his.in, out: M.his.out }
          : null,
      quotient: kind() === 'ratio' ? quotientOf(M.his, M.said) : null,
      met: M.met,
      miss: M.miss,
      tries: M.tries,
      served: M.served,
    }),
  };
}
