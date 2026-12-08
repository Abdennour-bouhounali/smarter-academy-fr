/**
 * THE SCENE KIND `flow` — ITS DIRECTOR: the state of the scene and everything that happens in it, in plain JS (no
 * React): the people of the queue, his handles (the till, the number a person carries, the modules of the arches),
 * the launches and what the world plays, the goals one after the other. `FlowScene.jsx` only draws `M` (the model)
 * after every `bump()`. The mathematics and the words are `flow.js`'s; the frame's services are `ctx` (`scenes.js`).
 */
import {
  antecedentsOf,
  backDigit,
  boardRows,
  cycleKind,
  dealNext,
  inputsOf,
  modsOfSlots,
  nudge,
  reverseWords,
  rowWords,
  growLine,
  preLine,
  SLOT_RANGE,
  slotsTex,
  TILL,
  againWords,
  tillWords,
  typeDigit,
} from './flow';
import { applyMod } from '../../../lessonlab/workbench/machineAtelier';
import { ARCH_HALF, createCrowd } from './crowd';

export const GROUND = 410;
/** Where the people of the queue wait (the head first), for a person on foot and for a car. */
const QX = { kid: [262, 194, 126, 58], car: [220, 96] };
/** The centres of the arches, by how many the machine has. */
const ARCHES = { 1: [540], 2: [430, 640], 3: [390, 540, 690] };
const TILL_X = 772; // where a walker stops, in front of the till
const same = (a, b) => Math.abs(a - b) < 1e-7;

export function director(S, ctx, bump) {
  const mach = S.machine;
  const truth = mach.mods;
  const name = mach.name;
  const unitX = mach.unitX ?? '';
  // the unit's word for a number: French writes the singular below 2 (« 1 partie », « 1,5 heure »)
  const unitX1 = mach.unitX1 ?? unitX;
  const uX = (n) => (n != null && Math.abs(n) < 2 ? unitX1 : unitX);
  const unitY = mach.unitY ?? '';
  const walker = S.walker ?? 'kid';
  const archX = ARCHES[truth.length];
  const motion = ctx.motion;
  const crowd = createCrowd({ motion, bump, walker, ground: GROUND });
  const M = {
    g: -1,
    goal: null,
    get people() {
      return crowd.people;
    },
    till: 0,
    fresh: true, // his till waits for a new announcement (a new customer)
    input: 0,
    slots: truth.map(() => null),
    handle: 0,
    running: false,
    tickets: [],
    board: null,
    served: 0,
    used: [],
    miss: 0,
    lit: -1,
    tries: 0,
    target: null,
    drag: null,
    done: false,
    gems: [],
    trace: [], // the last run's value after each arch (the dark strip of each arch's plate)
    carried: false, // a person is in his hand, led through the machine
  };
  let off = null;
  // HIS HAND LEADS THE RUN (owner, 2026-12-05: « drag the person to ×4 and see the result, then to +3 »): while
  // `hand` holds the head of the queue, its walk follows his pointer — never backwards, never past the next stop of
  // the run (an arch's way out, the till) — and each arch does its work when he brings the person out of it.
  let hand = null;
  let dead = false;
  const room = { exit: 1040 };
  const beat = (ms) => ctx.wait(motion ? ms : Math.min(ms, 120));

  // ───────────────────────── the people (`crowd.js`) ─────────────────────────
  const person = (v, extra = {}) => crowd.person(v, extra);
  const waiting = () => crowd.people.filter((p) => p.state === 'wait' && !p.ghost);
  const head = () => waiting()[0] ?? null;
  /** Every waiting person walks to its place in the queue. */
  function settle() {
    const slots = QX[walker];
    waiting().forEach((p, i) => {
      p.target = slots[Math.min(i, slots.length - 1)] - (i >= slots.length ? (i - slots.length + 1) * 60 : 0);
      if (!motion) p.pos = p.target;
    });
  }
  const walk = (p, x, fast = 1) => {
    if (!hand || hand.p !== p || hand.free) return crowd.walk(p, x, fast);
    return new Promise((res) => {
      hand.goal = x;
      hand.res = res;
      carryTo(hand.x);
    });
  };
  /** His pointer is at x: the person he leads comes along, up to the run's next stop. */
  function carryTo(x) {
    if (!hand || hand.free) return;
    hand.x = x;
    if (hand.goal == null) return;
    const p = hand.p;
    const to = Math.min(hand.goal, Math.max(p.pos, x));
    if (to !== p.pos) {
      p.walkT = (p.walkT ?? 0) + Math.min(0.05, Math.abs(to - p.pos) / 300);
      p.pos = to;
      p.target = to;
      bump();
    }
    if (p.pos >= hand.goal - 0.5) {
      const res = hand.res;
      hand.goal = null;
      hand.res = null;
      res();
    }
  }
  /** He lets go: the person finishes the walk alone. */
  function release() {
    if (!hand || hand.free) return;
    hand.free = true;
    M.carried = false;
    const { p, goal: to, res } = hand;
    if (to != null) crowd.walk(p, to).then(res);
    bump();
  }
  /** Can the head of the queue be led into the machine now? (what « Lancer » needs) */
  const canLead = () =>
    !M.running &&
    !M.done &&
    Boolean(goal()) &&
    (kind() !== 'build' || M.slots.some(Boolean)) &&
    !(tillMode() && M.fresh);
  /** The head of the queue taken by the hand and led in: it IS the launch (one launch of the battery). */
  function lead(p, x) {
    if (!canLead() || p !== head()) return false;
    hand = { p, x, goal: null, res: null, free: false };
    M.carried = true;
    pull().finally(() => {
      hand = null;
      M.carried = false;
    });
    return true;
  }
  /** A person leaves — and the ghost that walked beside it with it. */
  function leave(p, happy) {
    crowd.leave(p, happy, { exitX: room.exit, bag: ['menus', 'borne'].includes(S.decor) });
    crowd.people.filter((g) => g.ghost && g.state !== 'leave').forEach((g) => crowd.leave(g, false));
  }
  function frame(dt) {
    const moved = crowd.frame(dt);
    M.gems = M.gems.filter((gm) => (gm.t -= dt) > 0);
    if (moved || M.gems.length) bump();
  }

  // ───────────────────────── the values a walker carries arch after arch ─────────────────────────
  /** With the TRUE machine: one value per arch. With HIS slots (`build`): an empty arch changes nothing. */
  const archPath = (x, slots = null) => {
    const out = [x];
    if (!slots) {
      truth.forEach((m) => out.push(applyMod(m, out.at(-1))));
      return out;
    }
    slots.forEach((s) => out.push(s ? applyMod({ k: s.k, n: s.n }, out.at(-1)) : out.at(-1)));
    return out;
  };
  /** One walker through the arches: its badge changes under each arch, in the arch's colour; it stops at the till. */
  /** Before the tag (« La borne »), the line speaks the shop's words; after, the notation g(x). */
  const notation = () => (ctx.instruments ?? []).includes('tag');
  const lineOpts = (x) => ({ notation: notation(), unitX: uX(x), unitY });
  async function runThrough(p, path, slots = null) {
    p.state = 'walk';
    p.ask = null;
    const lead1 = !M.traceOf || M.traceOf === p.id || (hand && hand.p === p);
    if (lead1) {
      M.traceOf = p.id;
      M.trace = [];
    }
    for (let i = 0; i < archX.length; i += 1) {
      // under the arch it lights; its number changes as the walker comes OUT of it (cause, then effect)
      await walk(p, archX[i] - ARCH_HALF + 20);
      if (dead) return;
      M.lit = i;
      bump();
      await walk(p, archX[i] + ARCH_HALF);
      if (dead) return;
      const m = slots ? slots[i] : truth[i];
      crowd.pass(p, path[i + 1], m?.k ?? null);
      if (M.traceOf === p.id) M.trace = [...M.trace, path[i + 1]];
      // the calculation is written by the run, arch after arch (the true machine's runs only)
      if (!slots) ctx.formula(growLine(name, truth, path[0], i + 1, path[i + 1], lineOpts(path[0])));
      ctx.sound('pair', Math.round(Math.abs(p.v)) % 15);
      await beat(220);
    }
    M.lit = -1;
    await walk(p, TILL_X);
  }
  const gem = (x) => {
    M.gems.push({ id: Math.random(), x, t: 1.2 });
    bump();
  };

  // ───────────────────────── the goals ─────────────────────────
  const goal = () => M.goal;
  const kind = () => M.goal?.kind;
  const tillMode = () => ['serve', 'twins'].includes(kind()) || (kind() === 'once' && M.goal.mode === 'image');
  const inputMode = () => ['fill', 'reverse'].includes(kind()) || (kind() === 'once' && M.goal.mode === 'antecedent');
  const rangeOf = () => M.goal.range ?? [0, 30, 1];

  /** The handles of the goal, for ← →: the till, the number carried, or each arch's kind then number. */
  const handles = () =>
    kind() === 'build' ? M.slots.flatMap((_, i) => [`k${i}`, `n${i}`]) : tillMode() ? ['till'] : ['input'];

  /** Everything that depends on the handles, said again: the formula line, the lever, Zéro's chest. */
  function refresh() {
    const G = goal();
    if (!G) return;
    const p = head();
    // the place finished: the last run's calculation stays on the line (never a question asked to nobody)
    if (M.done) {
      // nothing to say again
    } else if (!M.running) {
      if (tillMode() && p) ctx.formula(preLine(name, p.v, M.fresh ? null : M.till, lineOpts(p.v)));
      else if (inputMode()) ctx.formula(preLine(name, M.input, M.target, lineOpts(M.input)));
      else if (kind() === 'fill') ctx.formula(preLine(name, M.input, null, lineOpts(M.input)));
    } else if (kind() === 'build') ctx.formula(`$${name}(x) = ${slotsTex(M.slots)}$`);
    const ready = !M.running && !M.done && (kind() !== 'build' || M.slots.some(Boolean)) && !(tillMode() && M.fresh);
    ctx.lever.set({ ready, label: 'Lancer', onPull: pull });
    bump();
  }

  /** The queue of a goal: its people, each carrying a number, walking in from the left. */
  function fillQueue(list, n = QX[walker].length) {
    while (waiting().length < n) {
      // dealt in the list's order: a number written twice is a customer who asks for the SAME number again
      const v = list[M.used.length];
      if (v == null) break;
      const again = M.used.some((u) => same(u, v));
      M.used.push(v);
      crowd.add(person(v, { ask: null, again }));
    }
    settle();
  }
  function askHead() {
    const p = head();
    if (!p) return;
    const G = goal();
    // a new customer: HIS till waits for a new announcement (it shows « … », it never keeps the last one silently)
    if (tillMode()) {
      M.fresh = true;
      M.till = 0;
    }
    if (G.kind === 'reverse' || (G.kind === 'once' && G.mode === 'antecedent')) {
      p.ask = G.ask?.(M.target) ?? null;
      p.v = M.input;
    } else if (G.kind === 'fill') p.ask = G.ask?.() ?? null;
    else if (G.kind !== 'build') p.ask = G.ask?.(p.v, { again: Boolean(p.again) }) ?? null;
  }

  function enter(g) {
    const G = S.goals[g];
    M.g = g;
    M.goal = G;
    M.tries = 0;
    M.served = 0;
    M.used = [];
    M.tickets = [];
    M.board = null;
    M.handle = 0;
    waiting().forEach((p) => leave(p, false));
    if (G.kind === 'serve') {
      ctx.battery.set(G.battery);
      fillQueue([...G.xs, ...G.spare]);
    } else if (G.kind === 'twins') {
      ctx.battery.set(G.battery);
      crowd.add(person(G.x), person(G.x));
      settle();
    } else if (G.kind === 'once') {
      ctx.battery.set(1);
      dealOnce();
    } else if (G.kind === 'fill') {
      ctx.battery.set(G.battery);
      M.input = G.start ?? G.range[0];
      M.board = { kind: 'fill', lines: G.board.map((x) => ({ x, y: null })) };
      crowd.add(person(M.input));
      settle();
    } else if (G.kind === 'build') {
      ctx.battery.set(G.battery);
      M.slots = truth.map(() => null);
      M.board = { kind: 'build', rows: G.board.map((x) => ({ x, want: mach.f(x), got: null, ok: null })) };
      spawnCrowd();
    } else if (G.kind === 'reverse') {
      ctx.battery.set(G.battery);
      M.target = G.targets[0];
      M.input = G.start ?? G.range[0];
      crowd.add(person(M.input, { target: M.target }));
      settle();
    }
    askHead();
    if (G.intro) ctx.say(G.intro);
    refresh();
  }
  function spawnCrowd() {
    waiting().forEach((p) => leave(p, false));
    goal().crowd.forEach((x) => crowd.add(person(x)));
    settle();
  }
  /** A one-launch goal: a NEW order each time, never one dealt before. */
  function dealOnce() {
    const G = goal();
    let v = dealNext(G.pool, M.used);
    if (v == null) {
      M.used = [];
      v = G.pool[0];
    }
    M.used.push(v);
    if (G.mode === 'image') crowd.add(person(v));
    else {
      M.target = v;
      M.input = G.start ?? G.range[0];
      crowd.add(person(M.input, { target: v }));
    }
    ctx.battery.set(1);
    settle();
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
  function setTill(v, quiet = false) {
    if (M.running || !tillMode()) return;
    const n = Math.max(TILL[0], Math.min(TILL[1], Math.round(v)));
    if (n === M.till && !M.fresh) return;
    M.till = n;
    M.fresh = false;
    if (!quiet) ctx.sound('click', n % 15);
    refresh();
  }
  function setInput(v, quiet = false) {
    if (M.running || !inputMode()) return;
    const r = rangeOf();
    const n = Math.max(r[0], Math.min(r[1], Math.round(v / r[2]) * r[2]));
    const next = Math.round(n * 1e6) / 1e6;
    if (same(next, M.input)) return;
    M.input = next;
    const p = head();
    if (p) p.v = next;
    if (!quiet) ctx.sound('click', Math.round(next) % 15);
    refresh();
  }
  function setSlot(i, slot, quiet = false) {
    if (M.running || kind() !== 'build') return;
    M.slots = M.slots.map((s, j) => (j === i ? slot : s));
    if (!quiet) ctx.sound(slot ? 'select' : 'erase', slot?.n ?? 0);
    refresh();
  }
  function onKey(key, { shift = false, digit } = {}) {
    if (M.running || M.done || !goal()) return false;
    const H = handles();
    if (key === 'left' || key === 'right') {
      if (H.length < 2) return false;
      M.handle = (M.handle + (key === 'right' ? 1 : -1) + H.length) % H.length;
      ctx.sound('select', M.handle + 2);
      bump();
      return true;
    }
    const h = H[M.handle] ?? H[0];
    const d = key === 'up' ? 1 : key === 'down' ? -1 : 0;
    if (h === 'till') {
      if (d) setTill(M.till + d * (shift ? 10 : 1));
      else if (key === 'digit') setTill(typeDigit(M.till, digit));
      else if (key === 'back') setTill(backDigit(M.till));
      return Boolean(d) || key === 'digit' || key === 'back';
    }
    if (h === 'input') {
      const r = rangeOf();
      if (d) setInput(nudge(M.input, d * (shift ? 10 : 1), r));
      else if (key === 'digit') {
        const t = typeDigit(M.input, digit);
        setInput(t > r[1] ? digit : t);
      } else if (key === 'back') setInput(Math.max(r[0], backDigit(M.input)));
      return Boolean(d) || key === 'digit' || key === 'back';
    }
    const i = Number(h.slice(1));
    if (!d) return false;
    if (h[0] === 'k') setSlot(i, cycleKind(M.slots[i], d));
    else if (M.slots[i]) setSlot(i, { ...M.slots[i], n: nudge(M.slots[i].n, d, SLOT_RANGE) });
    return true;
  }

  // ───────────────────────── a launch ─────────────────────────
  async function pull() {
    if (M.running || M.done || !goal()) return;
    if (kind() === 'build' && !M.slots.some(Boolean)) return;
    M.running = true;
    M.trace = [];
    M.traceOf = null;
    refresh();
    await ctx.battery.spend();
    // his card follows the launch at once: the instruction is gone, the run is what happens now
    ctx.say('C’est lancé\u00a0: regarde la machine compter.');
    try {
      await RUNS[kind()]();
    } finally {
      M.running = false;
      if (!dead) refresh();
    }
  }
  const RUNS = {
    async serve() {
      await serveOne(false);
    },
    async twins() {
      const G = goal();
      const [a, b] = waiting();
      const his = M.till;
      const path = archPath(a.v);
      const real = path.at(-1);
      a.ask = null;
      b.ask = null;
      M.tickets = [{ v: his, ghost: true }];
      const gh = crowd.ghostOf(a, his);
      bump();
      await Promise.all([
        runThrough(a, path),
        (async () => {
          await beat(500);
          await runThrough(b, path);
        })(),
      ]);
      if (dead) return;
      M.tickets = [{ v: his, ghost: true }, { v: real }, { v: real }];
      ctx.sound('pencil');
      ctx.record({ name, x: a.x0, y: real });
      ctx.record({ name, x: b.x0, y: real });
      ctx.formula(growLine(name, truth, a.x0, truth.length, real, lineOpts(a.x0)));
      const ok = ctx.ghost([a.x0, ...truth.slice(1).map(() => null), his], path).same;
      if (ok) crowd.melt(gh);
      else crowd.part(gh);
      ctx.sound(ok ? 'fit' : 'rest');
      ctx.say(`${tillWords(his, real, unitY)} ${G.after ?? ''}`.trim(), ok ? 'happy' : '');
      if (!ok) {
        M.miss += 1;
        await beat(700);
      }
      if (ok) {
        ctx.onServed({ gem: true });
        gem(TILL_X);
      }
      await beat(1600);
      leave(a, ok);
      leave(b, ok);
      M.tickets = [];
      await nextGoal();
    },
    async once() {
      const G = goal();
      if (G.mode === 'image') {
        const p = head();
        const x = p.v;
        const his = M.till;
        const first = M.tries === 0;
        M.tries += 1;
        const ok = await serveRun(p, his);
        if (G.evidence) ctx.evidence({ id: 'once', build: G.evidence(x), values: [his], ok, first });
        await afterOnce(ok, p, x);
      } else {
        const p = head();
        const x = M.input;
        const target = M.target;
        const first = M.tries === 0;
        M.tries += 1;
        const ok = await reverseRun(p, x);
        if (G.evidence) ctx.evidence({ id: 'once', build: G.evidence(target), values: [x], ok, first });
        await afterOnce(ok, p, x);
      }
    },
    async fill() {
      const p = head();
      const x = M.input;
      p.v = x;
      p.x0 = x;
      const path = archPath(x);
      await runThrough(p, path);
      if (dead) return;
      const real = path.at(-1);
      M.tickets = [{ v: real }];
      ctx.sound('pencil');
      ctx.record({ name, x, y: real });
      ctx.formula(growLine(name, truth, x, truth.length, real, lineOpts(x)));
      const line = M.board.lines.find((l) => same(l.x, x));
      const fresh = line && line.y == null;
      if (line) line.y = real;
      if (fresh) ctx.sound('fit');
      const left = M.board.lines.filter((l) => l.y == null).length;
      ctx.say(
        fresh
          ? `Le panneau s’écrit\u00a0: $${name}(${fmt(x)}) = ${fmt(real)}$.${left ? ` Encore ${left} ligne${left > 1 ? 's' : ''}.` : ''}`
          : line
            ? `$${name}(${fmt(x)}) = ${fmt(real)}$\u00a0: cette ligne était déjà écrite. Le rouleau le garde.`
            : `$${name}(${fmt(x)}) = ${fmt(real)}$ n’est pas une ligne du panneau, mais le rouleau le garde.`,
        fresh ? 'happy' : '',
      );
      await beat(900);
      leave(p, true);
      M.tickets = [];
      if (!left) return nextGoal();
      crowd.add(person(M.input));
      settle();
      askHead();
    },
    async build() {
      const G = goal();
      const slots = M.slots.map((s) => (s ? { ...s } : null));
      const crowd = waiting();
      const runs = crowd.map(async (p, i) => {
        await beat(i * 900);
        const path = archPath(p.x0, slots);
        await runThrough(p, path, slots);
        if (dead) return;
        const y = path.at(-1);
        M.tickets = [{ v: y }];
        ctx.sound('pencil');
        // the instruments keep what `name` gives: a run of another machine than his target is not one of its runs
        if (same(y, mach.f(p.x0))) ctx.record({ name, x: p.x0, y });
        leave(p, true);
      });
      await Promise.all(runs);
      if (dead) return;
      const rows = boardRows(G.board, truth, slots);
      M.board = { kind: 'build', rows };
      const ok = rows.every((r) => r.ok);
      ctx.sound(ok ? 'fit' : 'rest');
      ctx.say(rows.map((r) => rowWords(r, uX(r.x), unitY)).join(' '), ok ? 'happy' : '');
      if (!ok) {
        M.miss += 1;
        await beat(1400);
        M.tickets = [];
        spawnCrowd();
        return;
      }
      ctx.onServed({ gem: true });
      gem(TILL_X);
      await beat(1400);
      M.tickets = [];
      await nextGoal();
    },
    async reverse() {
      const G = goal();
      const p = head();
      const ok = await reverseRun(p, M.input);
      if (ok) {
        M.served += 1;
        ctx.onServed({ gem: true });
        gem(TILL_X);
        await beat(1500);
        leave(p, true);
        M.tickets = [];
        if (M.served >= G.targets.length) return nextGoal();
        M.target = G.targets[M.served];
        crowd.add(person(M.input, { target: M.target }));
        settle();
        askHead();
        refresh();
        return;
      }
      // the same person WAITS while he tries again: back at the head of the queue, the same ticket in hand
      M.miss += 1;
      await beat(1500);
      crowd.people.filter((g) => g.ghost).forEach((g) => crowd.leave(g, false));
      p.state = 'wait';
      p.v = M.input;
      p.color = null;
      p.pos = -60;
      M.tickets = [];
      settle();
      askHead();
      refresh();
    },
  };
  const fmt = (v) => String(Math.round(v * 1e6) / 1e6).replace('.', '{,}');

  /** A customer of the till: HIS price is the ghost ticket; the machine's prints beside it at the end of the walk. */
  async function serveRun(p, his) {
    const x = p.x0;
    const path = archPath(x);
    const real = path.at(-1);
    M.tickets = [{ v: his, ghost: true }];
    // HIS announcement walks beside the customer, pale: where the two numbers differ, it stops and parts
    const gh = crowd.ghostOf(p, his);
    bump();
    await runThrough(p, path);
    if (dead) return false;
    M.tickets = [{ v: his, ghost: true }, { v: real }];
    ctx.sound('pencil');
    ctx.record({ name, x, y: real });
    ctx.formula(growLine(name, truth, x, truth.length, real, lineOpts(x)));
    const out = ctx.ghost([x, ...truth.slice(1).map(() => null), his], path);
    if (out.same) crowd.melt(gh);
    else crowd.part(gh);
    ctx.sound(out.same ? 'fit' : 'rest');
    // a customer who came back with a number already served: the receipt printed then comes out again beside this one
    if (p.again && out.same) M.tickets = [{ v: real }, { v: real, again: true }];
    if (p.again) M.again = (M.again ?? 0) + 1;
    ctx.say(
      p.again ? `${tillWords(his, real, unitY)} ${againWords(x, real, uX(x), unitY)}` : tillWords(his, real, unitY),
      out.same ? 'happy' : '',
    );
    if (p.again && out.same) await beat(1200); // the two receipts side by side: a beat to read them
    if (!out.same) await beat(700); // where the ghost and the run part: a beat
    return out.same;
  }
  async function serveOne() {
    const G = goal();
    const p = head();
    const ok = await serveRun(p, M.till);
    if (dead) return;
    if (ok) {
      M.served += 1;
      ctx.onServed({ gem: true });
      gem(TILL_X);
    } else M.miss += 1;
    // a beat where both tickets stay side by side at the till (his, pale, and the machine's)
    await beat(ok ? 1500 : 2400);
    leave(p, ok);
    M.tickets = [];
    if (M.served >= G.need) return nextGoal();
    fillQueue([...G.xs, ...G.spare]);
    askHead();
    refresh();
  }
  /** A person who brought a ticket back: HIS number of hours goes in; the ticket brought back is the ghost. */
  async function reverseRun(p, x) {
    const target = M.target;
    p.v = x;
    p.x0 = x;
    const path = archPath(x);
    const real = path.at(-1);
    M.tickets = [{ v: target, ghost: true, label: 'rapporté' }];
    const gh = crowd.ghostOf(p, target, 'rapporté');
    bump();
    await runThrough(p, path);
    if (dead) return false;
    M.tickets = [{ v: target, ghost: true, label: 'rapporté' }, { v: real }];
    ctx.sound('pencil');
    ctx.record({ name, x, y: real });
    ctx.formula(growLine(name, truth, x, truth.length, real, lineOpts(x)));
    const out = ctx.ghost([null, ...truth.slice(1).map(() => null), target], path);
    if (out.same) crowd.melt(gh);
    else crowd.part(gh);
    ctx.sound(out.same ? 'fit' : 'rest');
    ctx.say(reverseWords(x, real, target, uX(x), unitY), out.same ? 'happy' : '');
    if (!out.same) await beat(700);
    return out.same;
  }
  async function afterOnce(ok, p) {
    const G = goal();
    if (ok) {
      ctx.onServed({ gem: true });
      gem(TILL_X);
      await beat(1500);
      leave(p, true);
      M.tickets = [];
      return nextGoal();
    }
    M.miss += 1;
    await beat(1700);
    leave(p, false);
    M.tickets = [];
    ctx.say(G.again ?? 'Il n’y a qu’un lancer par commande\u00a0: voici une nouvelle commande.');
    dealOnce();
    askHead();
    refresh();
  }

  // ───────────────────────── « Démo ▸ »: the current goal, played with the same gestures ─────────────────────────
  async function solve() {
    if (M.running || M.done || !goal()) return;
    const G = goal();
    if (tillMode()) setTill(mach.f(head().v), true);
    else if (G.kind === 'fill') setInput(M.board.lines.find((l) => l.y == null)?.x ?? M.input, true);
    else if (G.kind === 'build') truth.forEach((m, i) => setSlot(i, { k: m.k, n: m.n }, true));
    else if (inputMode()) setInput(antecedentsOf(truth, M.target, rangeOf())[0], true);
    await pull();
  }

  // ───────────────────────── the pointer (the drawing calls these) ─────────────────────────
  /**
   * HIS HAND ON THE QUEUE: a waiting person he carries is put back in the line at `idx` (0 = the head, served first).
   * A new head is a new customer: it asks, and HIS till waits for a new announcement. Never during a run.
   */
  function reorder(p, idx) {
    if (M.running || M.done || !goal()) return false;
    const line = waiting();
    if (line.length < 2 || !line.includes(p)) return false;
    const others = line.filter((q) => q !== p);
    const before = others[Math.max(0, Math.min(idx, others.length))] ?? null;
    const rest = crowd.people.filter((q) => q !== p);
    const at = before ? rest.indexOf(before) : rest.indexOf(others.at(-1)) + 1;
    rest.splice(at, 0, p);
    crowd.people.splice(0, crowd.people.length, ...rest);
    const changed = waiting()[0] !== line[0];
    settle();
    if (changed) {
      line.forEach((q) => (q.ask = null));
      askHead();
    }
    ctx.sound('swap');
    refresh();
    return changed;
  }
  const tray = (k) => ({ k, n: 2 });
  function dropOn(i, k) {
    if (i == null || i < 0) return;
    setSlot(i, M.slots[i] ? { ...M.slots[i], k } : tray(k));
    M.handle = 2 * i;
  }

  return {
    M,
    archX,
    walker,
    unitX,
    unitXof: uX,
    unitY,
    name,
    truth,
    f: mach.f,
    handles,
    tillMode,
    inputMode,
    head,
    setTill,
    setInput,
    setSlot,
    dropOn,
    reorder,
    waiting,
    lead,
    canLead,
    carryTo,
    release,
    sound: (name, a, b) => ctx.sound(name, a, b),
    later: (fn, ms) => ctx.later(fn, ms),
    focus(h) {
      const i = handles().indexOf(h);
      if (i >= 0 && i !== M.handle) {
        M.handle = i;
        bump();
      }
    },
    archPath,
    moving: (p) => crowd.moving(p),
    decor: S.decor ?? null,
    /** The room the scene has (a wide window): a served customer walks off to its right edge. */
    setRoom(ox, sw) {
      room.exit = sw - ox - 40;
    },
    modsOfSlots,
    inputsOf,
    onKey,
    pull,
    solve,
    start() {
      ctx.machine?.(name, truth, { unitX, unitY });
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
      mode: M.goal?.mode ?? null,
      running: M.running,
      // nobody walking in, out or along the queue: what a picture of the scene may wait for
      settled: crowd.settled(),
      done: M.done,
      till: M.till,
      fresh: M.fresh,
      input: M.input,
      target: M.target,
      head: head()?.v ?? null,
      queue: waiting().map((p) => p.v),
      slots: M.slots.map((s) => (s ? `${s.k}:${s.n}` : null)),
      handle: handles()[M.handle] ?? null,
      handles: handles(),
      tickets: M.tickets.map((t) => (t.ghost ? `~${t.v}` : t.v)),
      board: M.board,
      served: M.served,
      again: M.again ?? 0,
      miss: M.miss,
      tries: M.tries,
    }),
  };
}
