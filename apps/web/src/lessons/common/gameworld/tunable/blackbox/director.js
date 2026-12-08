/**
 * THE SCENE KIND `blackbox` — ITS DIRECTOR: the state of the scene and everything that happens in it, in plain JS.
 * Two lanes (top: the real machine — shuttered in a `box` goal; bottom: HIS twin, or HIS way back, or the second
 * factor of a product), the people of `../flow/crowd.js`, his handles, the launches, the goals one after the other.
 * `BlackboxScene.jsx` draws `M` after every `bump()`. The mathematics and the words: `blackbox.js`.
 */
import { applyMod } from '../../../lessonlab/workbench/machineAtelier';
import { ARCH_HALF, createCrowd } from '../flow/crowd';
import { cycleKind, modsOfSlots, SLOT_RANGE } from '../flow/flow';
import {
  backCents,
  backRun,
  backWords,
  crowdWords,
  cyclePiece,
  growLine,
  hisLines,
  objectsOf,
  nudge,
  numOf,
  pieceId,
  probeWords,
  productMachine,
  qOf,
  noneWords,
  readWords,
  solvedWords,
  refusedWords,
  runLine,
  stagesOf,
  STAMP,
  stampWords,
  takes,
  truthOf,
  trayOf,
  typeCents,
  unitXOf,
  valTex,
  valueTex,
  zeroWords,
} from './blackbox';

export const TOP = 214; // the ground of the top lane
export const BOT = 430; // the ground of the bottom lane
export const SIZE = 92; // a kid's height in this scene
/** The centres of the arches of a lane, by how many modules it has. */
const ARCHES = { 1: [555], 2: [470, 640], 3: [410, 540, 670] };
/** The arches of the way back, NOT under the machine's (the ticket meets them from the right). */
const BACKS = { 1: [640], 2: [520, 700], 3: [470, 600, 730] };
const HEAD_X = 310; // where the head of a queue waits
const EXIT_X = 770; // the printer: where a walker's ticket comes out
const COLS = [812, 880, 948, 1016]; // the pairs of a crowd, side by side
const RIGHT_IN = 990; // where a person with a ticket stands, bottom right
const same = (a, b) => Math.abs(a - b) < 1e-7;
const round = (v) => Math.round(v * 1e6) / 1e6;

export const archesOf = (n) => ARCHES[n];
/** The way back's slots, in the order the ticket meets them (right to left). */
export const backXs = (n) => BACKS[n].slice().reverse();

export function director(S, ctx, bump) {
  const motion = ctx.motion;
  const crowd = createCrowd({ motion, bump, walker: S.walker ?? 'kid', ground: TOP });
  const room = { exit: 1040 };
  const M = {
    g: -1,
    goal: null,
    mach: S.machine,
    get people() {
      return crowd.people;
    },
    handle: 0,
    running: false,
    done: false,
    miss: 0,
    tries: 0,
    used: [],
    lit: null, // { lane: 'top' | 'bot', i }
    shut: false,
    lifting: false,
    // box
    probe: 0,
    slots: [],
    pairs: [],
    // back
    pieces: [],
    tray: [],
    target: null,
    served: 0,
    tickets: [],
    // zero
    product: null,
    x: 0,
    a: 0,
    b: 0,
    found: [],
    gate: null,
    // read
    item: null,
    till: 0,
    fresh: true,
    gems: [],
    // the stamp of a judged goal: his choice (null: none yet), the order its two buttons are dealt in
    judge: null,
    stampOrder: [0, 1],
    sorts: [],
    refused: false,
    lastGate: null,
  };
  let off = null;
  let dead = false;
  const beat = (ms) => ctx.wait(motion ? ms : Math.min(ms, 120));
  const G = () => M.goal;
  const kind = () => M.goal?.kind;
  const once = () => Boolean(M.goal?.once);
  const unitY = () => M.mach.unitY ?? '';
  const money = () => unitY() === '€';
  const val = (v) => valueTex(v, money());

  // ───────────────────────── the people ─────────────────────────
  const person = (v, extra = {}) => crowd.person(v, { ground: TOP, ...extra });
  const waiting = () => crowd.people.filter((p) => p.state === 'wait' && !p.ghost);
  const head = () => waiting().find((p) => p.role === 'head') ?? null;
  const walk = (p, x, fast = 1) => crowd.walk(p, x, fast);
  function clearAll() {
    crowd.people.filter((p) => p.state !== 'leave').forEach((p) => crowd.leave(p, false));
  }
  function leaveHappy(p) {
    crowd.leave(p, true, { exitX: room.exit });
  }
  function frame(dt) {
    const moved = crowd.frame(dt);
    M.gems = M.gems.filter((gm) => (gm.t -= dt) > 0);
    if (moved || M.gems.length) bump();
  }
  /** The person's ground slides to another lane (the way back's lift, bottom → top). */
  function lift(p, ground) {
    return new Promise((res) => {
      if (!motion) {
        p.ground = ground;
        bump();
        res();
        return;
      }
      const from = p.ground;
      let t = 0;
      const stop = ctx.frame((dt) => {
        t = Math.min(1, t + dt / 0.6);
        p.ground = from + (ground - from) * (1 - (1 - t) ** 2);
        bump();
        if (t >= 1) {
          stop();
          res();
        }
      });
    });
  }
  const gem = (x, y = 120) => {
    M.gems.push({ id: Math.random(), x, y, t: 1.2 });
    bump();
  };

  /**
   * One walker through a line of arches (`xs` their centres, `values` what it carries after each, `colors` the
   * module of each): it lights an arch going under it, its number changes as it comes OUT. `dir` 1: left to right,
   * -1: right to left (the way back). `hidden`: the shutters are closed — no number shows until the last arch.
   */
  async function through(p, lane, xs, values, { dir = 1, colors = [], hidden = false, onPass } = {}) {
    p.state = 'walk';
    p.ask = null;
    for (let i = 0; i < xs.length; i += 1) {
      await walk(p, xs[i] - dir * (ARCH_HALF - 20));
      if (dead) return;
      M.lit = { lane, i: dir > 0 ? i : xs.length - 1 - i, x: xs[i] };
      if (hidden && i === 0) {
        p.hidden = true;
        bump();
      }
      await walk(p, xs[i] + dir * ARCH_HALF);
      if (dead) return;
      if (!hidden || i === xs.length - 1) {
        p.hidden = false;
        p.tex = values[i].tex ?? null;
        crowd.pass(p, values[i].v, hidden ? null : (colors[i] ?? null));
        ctx.sound('pair', Math.round(Math.abs(values[i].v)) % 15);
      }
      onPass?.(i);
      await beat(200);
    }
    M.lit = null;
  }
  const kidsOf = (mods) => mods.map(([k]) => k);
  /** The strip shows lines of text: each TeX line of his equation in its own `$…$`. */
  const strip = (lines) => lines.map((l) => `$${l}$`);

  // ───────────────────────── the goals ─────────────────────────
  function enter(g) {
    const goal = S.goals[g];
    M.g = g;
    M.goal = goal;
    M.mach = goal.machine;
    M.tries = 0;
    M.used = [];
    M.handle = 0;
    M.tickets = [];
    M.pairs = [];
    M.served = 0;
    M.gate = null;
    M.sorts = [];
    M.refused = false;
    clearAll();
    // the instruments learn the machine's modules only once he can see them (a shuttered machine shows none)
    if (goal.kind !== 'zero')
      ctx.machine?.(M.mach.name, goal.kind === 'box' ? [] : objectsOf(M.mach.mods), {
        unitX: M.mach.unitX,
        unitY: M.mach.unitY,
      });
    ctx.battery.set(goal.once ? 1 : goal.battery);
    if (goal.kind === 'box') {
      M.shut = true;
      M.slots = M.mach.mods.map(() => null);
      M.probe = goal.start ?? goal.probe[0];
      newProbe();
    } else if (goal.kind === 'back') {
      M.shut = false;
      M.tray = trayOf(M.mach.mods);
      M.pieces = M.mach.mods.map(() => null);
      dealBack();
    } else if (goal.kind === 'zero') {
      M.found = [];
      dealZero();
    } else if (goal.kind === 'read') {
      dealRead();
    }
    if (goal.intro) ctx.say(goal.intro);
    refresh();
  }
  function newProbe() {
    const p = crowd.add(person(M.probe, { role: 'head', pos: -60, ground: TOP }));
    p.ask = G().ask?.() ?? null;
    walk(p, HEAD_X);
  }
  /** A new ticket, a new reading: the stamp is blank again, its two buttons dealt anew. */
  function blankStamp() {
    M.judge = null;
    M.stampOrder = Math.random() < 0.5 ? [0, 1] : [1, 0];
    M.refused = false;
    M.handle = 0; // a new ticket, a new reading: his hand is back on the first thing to set
  }
  /** What the world will show for the ticket or the reading in play (a walk, « Démo ▸ »). */
  const truth = () => (G()?.judge ? truthOf(kind(), M.mach, kind() === 'back' ? M.target : M.item) : null);
  function dealBack() {
    const judged = Boolean(G().judge);
    const list = once() ? G().pool : judged ? [...G().targets, ...G().spare] : G().targets;
    let y = once() || judged ? list.find((v) => !M.used.includes(v)) : list[M.served];
    if (y == null) {
      M.used = [];
      y = list[0];
    }
    M.used.push(y);
    M.target = y;
    blankStamp();
    const p = crowd.add(
      person(y, { role: 'head', pos: room.exit + 60, ground: BOT, tex: val(y), unit: unitY(), ticket: true }),
    );
    p.ask = G().ask?.(y) ?? null;
    walk(p, RIGHT_IN);
  }
  function dealZero() {
    if (once()) {
      let P = G().pool.find((q) => !M.used.includes(q));
      if (!P) {
        M.used = [];
        P = G().pool[0];
      }
      M.used.push(P);
      M.product = productMachine(P);
      M.a = 0;
      M.b = 0;
      pairAt('a', M.a, HEAD_X);
      pairAt('b', M.b, HEAD_X - 74);
    } else {
      M.product = productMachine(G().product);
      M.x = G().start ?? 0;
      pairAt('x', M.x, HEAD_X);
    }
    ctx.machine?.(M.product.name, [], { unitX: '', unitY: '' });
  }
  function pairAt(role, v, x) {
    const top = crowd.add(person(v, { role: role === 'b' ? 'second' : 'head', hand: role, pos: -60, ground: TOP }));
    const bot = crowd.add(person(v, { role: 'twin', hand: role, pos: -60, ground: BOT, outfit: top.outfit }));
    walk(top, x);
    walk(bot, x);
  }
  function dealRead() {
    const goal = G();
    const list = once() ? goal.pool : [...goal.reads, ...(goal.spare ?? [])];
    let it = list.find((r) => !M.used.includes(r));
    if (!it) {
      M.used = [];
      it = list[0];
    }
    M.used.push(it);
    M.item = it;
    M.till = 0;
    M.fresh = true;
    blankStamp();
    const p = crowd.add(person(it.read, { role: 'head', pos: -60, ground: TOP }));
    walk(p, HEAD_X);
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

  // ───────────────────────── handles ─────────────────────────
  /** The handles of the goal, for ← →. */
  function handles() {
    const k = kind();
    if (k === 'box') return ['probe', ...M.slots.flatMap((_, i) => [`k${i}`, `n${i}`])];
    const stamp = G()?.judge ? ['judge'] : [];
    if (k === 'back') return [...M.pieces.map((_, i) => `s${i}`), ...stamp];
    if (k === 'zero') return once() ? ['a', 'b'] : ['x'];
    if (k === 'read') return ['till', ...stamp];
    return [];
  }
  const focus = () => handles()[M.handle] ?? handles()[0];
  const crowdMode = () => kind() === 'box' && focus() !== 'probe';
  const sayLine = () => {
    const k = kind();
    if (k === 'box') {
      if (crowdMode()) return `$${M.mach.name}(x) \\overset{?}{=} ${modsTex(modsOfSlots(M.slots))}$`;
      return `$${M.mach.name}(${valueTex(M.probe)}) = \\ ?$`;
    }
    if (k === 'back') return `$${M.mach.name}(x) = ${val(M.target)}$`;
    if (k === 'zero') {
      const P = M.product;
      return once()
        ? `$${P.name}(${valueTex(M.a)}) = 0 \\text{ et } ${P.name}(${valueTex(M.b)}) = 0\\ ?$`
        : `$${P.name}(${valueTex(M.x)}) = \\ldots$`;
    }
    if (k === 'read') return `$${M.mach.name}(${valueTex(M.item.read)}) = ${M.fresh ? '\\ldots' : val(M.till)}\\ ?$`;
    return '';
  };
  function refresh() {
    if (!G()) return;
    // a place that is won keeps the line of its last launch: no question stays on top of its card
    if (!M.running && !M.done) ctx.formula(sayLine());
    const k = kind();
    let ready = !M.running && !M.done;
    let label = 'Lancer';
    if (k === 'box') {
      label = crowdMode() ? 'Lancer la foule' : 'Envoyer';
      if (crowdMode()) ready &&= M.slots.some(Boolean);
    }
    if (k === 'back') ready &&= M.pieces.every(Boolean);
    if (k === 'read') ready &&= !M.fresh;
    if (G().judge) ready &&= M.judge != null;
    ctx.lever.set({ ready, label, onPull: pull });
    bump();
  }
  function setProbe(v, quiet = false) {
    if (M.running || kind() !== 'box') return;
    const n = nudge(v, 0, G().probe);
    if (same(n, M.probe)) return;
    M.probe = n;
    const p = head();
    if (p) p.v = n;
    if (!quiet) ctx.sound('click', Math.round(n) % 15);
    M.handle = 0;
    refresh();
  }
  function setSlot(i, slot, quiet = false) {
    if (M.running || kind() !== 'box') return;
    M.slots = M.slots.map((s, j) => (j === i ? slot : s));
    if (!quiet) ctx.sound(slot ? 'select' : 'erase', slot?.n ?? 0);
    refresh();
  }
  function setPiece(i, piece, quiet = false) {
    if (M.running || kind() !== 'back') return;
    M.pieces = M.pieces.map((s, j) => (j === i ? piece : s));
    M.handle = i;
    if (!quiet) ctx.sound(piece ? 'fit' : 'erase', i + 3);
    refresh();
  }
  function setX(which, v, quiet = false) {
    if (M.running || kind() !== 'zero') return;
    const n = nudge(v, 0, G().range);
    if (same(n, M[which])) return;
    M[which] = n;
    crowd.people.filter((p) => p.hand === which && p.state === 'wait').forEach((p) => (p.v = n));
    if (!quiet) ctx.sound('click', Math.round(Math.abs(n)) % 15);
    refresh();
  }
  function setTill(v, quiet = false) {
    if (M.running || kind() !== 'read') return;
    const n = Math.round(Math.max(0, Math.min(999.99, v)) * 100) / 100;
    if (same(n, M.till) && !M.fresh) return;
    M.till = n;
    M.fresh = false;
    if (!quiet) ctx.sound('click', Math.round(n * 10) % 15);
    refresh();
  }
  /** HIS stamp: one of the two positions of `STAMP[kind]`. */
  function setJudge(id, quiet = false) {
    if (M.running || !G()?.judge) return;
    M.judge = id;
    M.handle = Math.max(0, handles().indexOf('judge'));
    if (!quiet) ctx.sound('select', 4);
    refresh();
  }
  function onKey(key, { shift = false, digit } = {}) {
    if (M.running || M.done || !G()) return false;
    const H = handles();
    if (key === 'left' || key === 'right') {
      if (H.length < 2) return false;
      M.handle = (M.handle + (key === 'right' ? 1 : -1) + H.length) % H.length;
      ctx.sound('select', M.handle + 2);
      refresh();
      return true;
    }
    // digits typed in a reading always go to HIS till, even with the stamp in hand
    if (kind() === 'read' && (key === 'digit' || key === 'back')) M.handle = 0;
    const h = focus();
    const d = key === 'up' ? 1 : key === 'down' ? -1 : 0;
    if (h === 'probe') {
      if (d) setProbe(M.probe + d * (shift ? 10 : 1) * G().probe[2]);
      return Boolean(d);
    }
    if (/^[kn]\d$/.test(h)) {
      const i = Number(h.slice(1));
      if (!d) return false;
      if (h[0] === 'k') setSlot(i, cycleKind(M.slots[i], d));
      else if (M.slots[i]) setSlot(i, { ...M.slots[i], n: nudge(M.slots[i].n, d, SLOT_RANGE) });
      return true;
    }
    if (/^s\d$/.test(h)) {
      if (!d) return false;
      const i = Number(h.slice(1));
      setPiece(i, cyclePiece(M.tray, M.pieces[i], d));
      return true;
    }
    if (['x', 'a', 'b'].includes(h)) {
      if (d) setX(h, M[h] + d * (shift ? 5 : 1) * G().range[2]);
      return Boolean(d);
    }
    if (h === 'judge') {
      if (!d) return false;
      const ids = M.stampOrder.map((i) => STAMP[kind()][i][0]);
      // ↑ the first button, ↓ the second; then each press goes to the other
      setJudge(M.judge == null ? ids[d > 0 ? 0 : 1] : ids.find((id) => id !== M.judge));
      return true;
    }
    if (h === 'till') {
      if (d) setTill((M.fresh ? 0 : M.till) + d * (shift ? 1 : 0.1));
      else if (key === 'digit') setTill(typeCents(M.fresh ? 0 : M.till, digit));
      else if (key === 'back') setTill(backCents(M.till));
      return Boolean(d) || key === 'digit' || key === 'back';
    }
    return false;
  }

  // ───────────────────────── a launch ─────────────────────────
  async function pull() {
    if (M.running || M.done || !G()) return;
    M.running = true;
    refresh();
    await ctx.battery.spend();
    // his card follows the launch at once: the instruction is gone, the run is what happens now
    ctx.say('C’est lancé\u00a0: regarde la machine compter.');
    try {
      const k = kind();
      if (k === 'box') await (crowdMode() ? runCrowd() : runProbe());
      else if (k === 'back') await runBack();
      else if (k === 'zero') await runZero();
      else if (k === 'read') await runRead();
    } finally {
      M.running = false;
      if (!dead) refresh();
    }
  }

  async function runProbe() {
    const p = head();
    const x = M.probe;
    const st = stagesOf(M.mach.mods, x);
    const y = st.at(-1);
    p.role = null;
    const xs = archesOf(M.mach.mods.length);
    await through(
      p,
      'top',
      xs,
      st.slice(1).map((v) => ({ v, tex: val(v) })),
      { hidden: true },
    );
    if (dead) return;
    p.unit = unitY();
    await walk(p, EXIT_X);
    ctx.sound('pencil');
    M.tickets = [{ v: y, label: `${valueTex(x)}` }];
    ctx.record({ name: M.mach.name, x, y });
    ctx.formula(`$${M.mach.name}(${valueTex(x)}) = ${val(y)}$`);
    ctx.say(probeWords(M.mach, x, y));
    await beat(1100);
    leaveHappy(p);
    M.tickets = [];
    newProbe();
  }

  async function runCrowd() {
    const goal = G();
    // the pairs of a launch before leave
    crowd.people.filter((p) => p.pair != null && p.state !== 'leave').forEach((p) => crowd.leave(p, false));
    const h = head();
    if (h) crowd.leave(h, false);
    const slots = M.slots.map((s) => (s ? { ...s } : null));
    const xs = archesOf(M.mach.mods.length);
    const hisXs = archesOf(slots.length);
    M.pairs = goal.crowd.map((x) => ({ x, real: stagesOf(M.mach.mods, x).at(-1), his: null, done: false }));
    const runs = goal.crowd.map(async (x, i) => {
      await beat(i * 650);
      if (dead) return;
      const top = crowd.add(person(x, { pair: i, pos: -60, ground: TOP }));
      const bot = crowd.add(person(x, { pair: i, pos: -60, ground: BOT, outfit: top.outfit, skin: top.skin }));
      const real = stagesOf(M.mach.mods, x);
      const his = [x];
      slots.forEach((s) => his.push(s ? applyMod({ k: s.k, n: s.n }, his.at(-1)) : his.at(-1)));
      M.pairs[i].his = his.at(-1);
      await Promise.all([
        through(
          top,
          'top',
          xs,
          real.slice(1).map((v) => ({ v, tex: val(v) })),
          { hidden: true },
        ),
        through(
          bot,
          'bot',
          hisXs,
          his.slice(1).map((v) => ({ v, tex: val(v) })),
          { colors: slots.map((s) => s?.k ?? null) },
        ),
      ]);
      if (dead) return;
      top.unit = unitY();
      bot.unit = unitY();
      await Promise.all([walk(top, COLS[i]), walk(bot, COLS[i])]);
      top.state = 'wait';
      bot.state = 'wait';
      M.pairs[i].done = true;
      ctx.sound('pencil', i + 4);
      ctx.record({ name: M.mach.name, x, y: real.at(-1) });
      bump();
    });
    await Promise.all(runs);
    if (dead) return;
    const ok = M.pairs.every((p) => same(p.real, p.his));
    ctx.say(crowdWords(M.mach, M.pairs), ok ? 'happy' : '');
    await beat(700);
    // the pairs that agree leave together; a pair that differs stays with its two tickets
    M.pairs.forEach((pr, i) => {
      if (!same(pr.real, pr.his)) return;
      crowd.people.filter((p) => p.pair === i).forEach((p) => leaveHappy(p));
    });
    if (!ok) {
      M.miss += 1;
      ctx.sound('rest');
      M.handle = 0;
      newProbe();
      return;
    }
    ctx.sound('crown');
    M.shut = false;
    M.lifting = true;
    ctx.formula(`$${M.mach.name}(x) = ${M.mach.tex}$`);
    ctx.machine?.(M.mach.name, objectsOf(M.mach.mods), { unitX: M.mach.unitX, unitY: M.mach.unitY });
    ctx.sound('open');
    ctx.onServed({ gem: true });
    gem(EXIT_X);
    await beat(1800);
    M.lifting = false; // Zéro, who lifted it, goes back to his lever
    await nextGoal();
  }

  async function runBack() {
    const goal = G();
    const p = head();
    const y = M.target;
    const pieces = M.pieces.slice();
    const first = M.tries === 0;
    M.tries += 1;
    const run = backRun(M.mach.mods, y, pieces);
    const bxs = backXs(pieces.length);
    // the ticket walks BACK through his pieces, right to left; the equation writes itself line by line
    ctx.words?.(strip(hisLines(M.mach.mods, y, pieces, 0)));
    await through(
      p,
      'bot',
      bxs,
      run.stages.slice(1).map((v) => ({ v: v ? numOf(v) : 0, tex: v ? valTex(v, true) : '\\varnothing' })),
      {
        dir: -1,
        colors: pieces.map(([k]) => k),
        onPass: (i) => {
          const lines = strip(hisLines(M.mach.mods, y, pieces, i + 1));
          ctx.words?.(lines);
          ctx.formula(lines.at(-1));
        },
      },
    );
    if (dead) return;
    p.unit = unitXOf(M.mach, round(numOf(run.x ? run.x : qOf(0))));
    p.color = null;
    p.pop += 1;
    await walk(p, HEAD_X);
    // his number goes up to the machine, and FORWARD through it: the check
    await lift(p, TOP);
    if (dead) return;
    const stamp = goal.judge ? M.judge : null;
    if (run.x != null && !takes(M.mach, round(numOf(run.x)))) {
      // a machine that counts whole things only: this number is stopped at its entrance — no run, no ticket printed
      await walk(p, archesOf(M.mach.mods.length)[0] - ARCH_HALF - 34);
      if (dead) return;
      M.refused = true;
      // his last launch here, for the lesson window's example: a ticket that no number of the situation gives
      if (run.same) ctx.lived?.({ none: y });
      ctx.sound('rest');
      bump();
      ctx.words?.(strip(hisLines(M.mach.mods, y, pieces)));
      const stopped = refusedWords(M.mach, run);
      // his pieces undid the machine (the number found gives the ticket back): the ticket has NO antecedent here
      const ok = run.same && (!goal.judge || stamp === 'none');
      await beat(1300);
      if (!run.same) ctx.say(`${stopped} Regarde l’équation : ton chemin du retour ne laisse pas $x$ seul.`);
      else if (ok) ctx.say(`${stopped} ${noneWords(M.mach, y)}`, 'happy');
      else ctx.say(stampWords(M.mach, 'back', stamp, { y, run }));
      ctx.sound(ok ? 'fit' : 'rest');
      await beat(ok ? 2600 : 2800);
      return afterBack(ok, p, 'none');
    }
    const gh = crowd.ghostOf(p, y, 'rapporté');
    gh.tex = val(y);
    const fx = run.x ? run.x : qOf(0);
    const x = round(numOf(fx));
    const xs = archesOf(M.mach.mods.length);
    const xT = valTex(fx);
    const line = (done, v) =>
      run.short
        ? growLine(M.mach, x, done, v)
        : `$${M.mach.name}\\left(${xT}\\right) = ${done ? run.forwardTex[done] : '\\ldots'}$`;
    ctx.formula(line(0));
    await through(
      p,
      'top',
      xs,
      run.forward.slice(1).map((v, i) => ({ v, tex: run.short ? val(v) : run.forwardTex[i + 1] })),
      { colors: kidsOf(M.mach.mods), onPass: (i) => ctx.formula(line(i + 1, run.forward[i + 1])) },
    );
    if (dead) return;
    await walk(p, EXIT_X);
    // a stamped ticket: his pieces AND his stamp (« un antécédent ») are what the world shows
    const ok = run.same && (!goal.judge || stamp === 'yes');
    M.tickets = [
      { v: y, ghost: true, label: 'rapporté' },
      { v: run.out, label: 'machine' },
    ];
    ctx.sound('pencil');
    ctx.lived?.(null); // the run just printed is his last launch again
    // the roll keeps the numbers it can print (a fraction found stays on the strip and the formula line)
    if (run.short) ctx.record({ name: M.mach.name, x, y: run.out, words: strip(hisLines(M.mach.mods, y, pieces)) });
    else ctx.words?.(strip(hisLines(M.mach.mods, y, pieces)));
    ctx.formula(
      run.short ? runLine(M.mach, x, { real: run.out }) : `$${M.mach.name}\\left(${xT}\\right) = ${val(run.out)}$`,
    );
    if (run.same) crowd.melt(gh);
    else {
      crowd.part(gh);
      gh.target = p.pos + 62;
      if (!motion) gh.pos = gh.target;
      await beat(700);
    }
    ctx.sound(ok ? 'fit' : 'rest');
    ctx.say(
      run.same && !ok ? stampWords(M.mach, 'back', stamp, { y, run }) : backWords(M.mach, y, run),
      ok ? 'happy' : '',
    );
    if (goal.evidence) ctx.evidence({ id: 'once', build: goal.evidence(y), values: [x], ok, first });
    await beat(ok ? 1500 : 2400);
    M.tickets = [];
    return afterBack(ok, p, 'yes');
  }
  /** After a way back: served (the next ticket, or the next goal), or a miss (the same ticket, or another one). */
  function afterBack(ok, p, sort) {
    const goal = G();
    const y = M.target;
    if (ok) {
      ctx.onServed({ gem: true });
      gem(EXIT_X);
      leaveHappy(p);
      crowd.people.filter((g) => g.ghost).forEach((g) => crowd.leave(g, false));
      M.served += 1;
      M.sorts.push(sort);
      // stamped tickets: `need` served, one of each sort at least
      const enough =
        once() ||
        (goal.judge ? M.served >= (goal.need ?? 2) && new Set(M.sorts).size >= 2 : M.served >= goal.targets.length);
      if (enough) return nextGoal();
      M.pieces = M.pieces.map(() => null);
      M.handle = 0;
      dealBack();
      return null;
    }
    M.miss += 1;
    crowd.people.filter((g) => g.state !== 'leave').forEach((g) => crowd.leave(g, false));
    if (once() || goal.judge) {
      if (once()) ctx.say(goal.again ?? 'Il n’y a qu’un lancer par ticket : voici un autre ticket.');
      M.pieces = M.pieces.map(() => null);
      M.handle = 0;
      dealBack();
      return null;
    }
    // the same person comes back with the same ticket: he lays his pieces again
    M.refused = false;
    dealBackSame(y);
    return null;
  }
  function dealBackSame(y) {
    const p = crowd.add(
      person(y, { role: 'head', pos: room.exit + 60, ground: BOT, tex: val(y), unit: unitY(), ticket: true }),
    );
    p.ask = G().ask?.(y) ?? null;
    walk(p, RIGHT_IN);
  }

  async function runZero() {
    const goal = G();
    const P = M.product;
    const hands = once() ? ['a', 'b'] : ['x'];
    const first = M.tries === 0;
    M.tries += 1;
    const out = [];
    await Promise.all(
      hands.map(async (hand, j) => {
        await beat(j * 700);
        const x = M[hand];
        const [top, bot] = crowd.people.filter((p) => p.hand === hand && p.state === 'wait');
        const s1 = stagesOf(P.lines[0], x);
        const s2 = stagesOf(P.lines[1], x);
        await Promise.all([
          through(
            top,
            'top',
            archesOf(P.lines[0].length),
            s1.slice(1).map((v) => ({ v, tex: valueTex(v) })),
            { colors: kidsOf(P.lines[0]) },
          ),
          through(
            bot,
            'bot',
            archesOf(P.lines[1].length),
            s2.slice(1).map((v) => ({ v, tex: valueTex(v) })),
            { colors: kidsOf(P.lines[1]) },
          ),
        ]);
        if (dead) return;
        await Promise.all([walk(top, EXIT_X - j * 70), walk(bot, EXIT_X - j * 70)]);
        const uvw = P.at(x);
        out[j] = { x, uvw, top, bot };
        M.gate = { x, uvw };
        ctx.sound(uvw[2] === 0 ? 'found' : 'pencil', 6);
        ctx.record({ name: P.name, x, y: uvw[2] });
        ctx.formula(`$${P.name}(${valueTex(x)}) = ${productLineTex(uvw)}$`);
        bump();
      }),
    );
    if (dead) return;
    const zeros = out.filter((o) => o.uvw[2] === 0);
    if (once()) {
      const ok = zeros.length === 2 && !same(out[0].x, out[1].x);
      ctx.say(out.map((o) => zeroWords(o.x, o.uvw)).join(' '), ok ? 'happy' : '');
      if (goal.evidence) ctx.evidence({ id: 'once', build: goal.evidence(P), values: out.map((o) => o.x), ok, first });
      await beat(ok ? 1500 : 2400);
      out.forEach((o) => [o.top, o.bot].forEach((p) => (ok ? leaveHappy(p) : crowd.leave(p, false))));
      M.lastGate = M.gate; // the gate of a place that is won keeps its last product (never « … × … » behind its card)
      M.gate = null;
      if (ok) {
        ctx.onServed({ gem: true });
        gem(EXIT_X);
        return nextGoal();
      }
      M.miss += 1;
      ctx.say(goal.again ?? 'Un seul lancer par machine : voici une autre machine.');
      dealZero();
      return;
    }
    const o = out[0];
    const isZero = o.uvw[2] === 0;
    const fresh = isZero && !M.found.some((f) => same(f, o.x));
    if (fresh) M.found = [...M.found, o.x].sort((a, b) => a - b);
    ctx.say(zeroWords(o.x, o.uvw), isZero ? 'happy' : '');
    if (fresh) {
      ctx.onServed({ gem: true });
      gem(EXIT_X);
    }
    await beat(1600);
    [o.top, o.bot].forEach((p) => (isZero ? leaveHappy(p) : crowd.leave(p, false)));
    M.lastGate = M.gate;
    M.gate = null;
    if (M.found.length >= P.zeros.length) return nextGoal();
    pairAt('x', M.x, HEAD_X);
  }
  const productLineTex = ([u, v, w]) =>
    `${valueTex(u)} \\times ${v < 0 ? `(${valueTex(v)})` : valueTex(v)} = ${valueTex(w)}`;

  async function runRead() {
    const goal = G();
    const p = head();
    const it = M.item;
    const his = M.till;
    const first = M.tries === 0;
    M.tries += 1;
    const st = stagesOf(M.mach.mods, it.read);
    const real = st.at(-1);
    const gh = crowd.ghostOf(p, his, 'annoncé');
    gh.tex = val(his);
    gh.unit = unitY();
    await through(
      p,
      'top',
      archesOf(M.mach.mods.length),
      st.slice(1).map((v) => ({ v, tex: val(v) })),
      { colors: kidsOf(M.mach.mods), onPass: (i) => ctx.formula(growLine(M.mach, it.read, i + 1, st[i + 1])) },
    );
    if (dead) return;
    p.unit = unitY();
    await walk(p, EXIT_X);
    const stamp = goal.judge ? M.judge : null;
    const priced = same(his, real);
    // a stamped reading: his till AND his stamp (« exacte » / « approchée ») are what the world shows
    const ok = priced && (!goal.judge || stamp === truthOf('read', M.mach, it));
    M.tickets = [
      { v: his, ghost: true, label: 'annoncé' },
      { v: real, label: 'machine' },
      { v: it.target, ghost: true, label: goal.solved ? 'cherché' : 'sur la courbe', read: true },
    ];
    M.readDone = { read: it.read, real };
    ctx.sound('pencil');
    ctx.record({ name: M.mach.name, x: it.read, y: real });
    ctx.formula(runLine(M.mach, it.read, { real }));
    if (priced) crowd.melt(gh);
    else {
      crowd.part(gh);
      gh.target = p.pos + 62;
      if (!motion) gh.pos = gh.target;
      await beat(700);
    }
    ctx.sound(ok ? 'fit' : 'rest');
    ctx.say(
      goal.solved ? solvedWords(M.mach, it, his, real, stamp) : readWords(M.mach, it, his, real, stamp),
      ok ? 'happy' : '',
    );
    // the claim is the price he announced (the server re-computes it): the stamp is the world's own check
    if (goal.evidence) ctx.evidence({ id: 'once', build: goal.evidence(it), values: [his], ok: priced, first });
    await beat(ok ? 2000 : 2600);
    M.tickets = [];
    M.readDone = null;
    crowd.people.filter((g) => g.ghost).forEach((g) => crowd.leave(g, false));
    if (ok) {
      ctx.onServed({ gem: true });
      gem(EXIT_X);
      leaveHappy(p);
      M.served += 1;
      if (once() || M.served >= (goal.need ?? 1)) return nextGoal();
      dealRead();
      return;
    }
    M.miss += 1;
    crowd.leave(p, false);
    if (once()) ctx.say(goal.again ?? 'Un seul lancer par lecture : voici une autre lecture.');
    dealRead();
  }

  // ───────────────────────── « Démo ▸ »: the current goal, played with the same gestures ─────────────────────────
  async function solve() {
    if (M.running || M.done || !G()) return;
    const k = kind();
    if (k === 'box') {
      M.mach.mods.forEach(([kk, n], i) => setSlot(i, { k: kk, n }, true));
      M.handle = 1;
    } else if (k === 'back') {
      M.mach.mods
        .slice()
        .reverse()
        .forEach((m, i) =>
          setPiece(
            i,
            M.tray.find((t) => pieceId(t) === pieceId(inverse(m))),
            true,
          ),
        );
    } else if (k === 'zero') {
      const z = M.product.zeros;
      if (once()) {
        setX('a', z[0], true);
        setX('b', z[1], true);
      } else
        setX(
          'x',
          z.find((v) => !M.found.some((f) => same(f, v))),
          true,
        );
    } else if (k === 'read') setTill(M.mach.f(M.item.read), true);
    if (G().judge) setJudge(truth(), true);
    refresh();
    await pull();
  }
  const inverse = ([kk, n]) => [{ times: 'div', div: 'times', plus: 'minus', minus: 'plus' }[kk], n];

  // ───────────────────────── the pointer ─────────────────────────
  function dropSlot(i, k) {
    if (i == null || i < 0) return;
    setSlot(i, M.slots[i] ? { ...M.slots[i], k } : { k, n: 2 });
    M.handle = 1 + 2 * i;
    refresh();
  }

  return {
    M,
    head,
    handles,
    focus,
    crowdMode,
    once,
    val,
    setProbe,
    setSlot,
    dropSlot,
    setPiece,
    setX,
    setTill,
    setJudge,
    focusOn(h) {
      const i = handles().indexOf(h);
      if (i >= 0 && i !== M.handle) {
        M.handle = i;
        refresh();
      }
    },
    moving: (p) => crowd.moving(p),
    setRoom(ox, sw) {
      room.exit = sw - ox - 40;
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
      once: once(),
      running: M.running,
      settled: crowd.settled(),
      done: M.done,
      handle: focus() ?? null,
      handles: handles(),
      shut: M.shut,
      probe: M.probe,
      slots: M.slots.map((s) => (s ? `${s.k}:${s.n}` : null)),
      pieces: M.pieces.map((p) => (p ? pieceId(p) : null)),
      tray: M.tray.map(pieceId),
      target: M.target,
      x: M.x,
      a: M.a,
      b: M.b,
      zeros: M.product?.zeros ?? null,
      factors: M.product?.factors ?? null,
      found: M.found,
      read: M.item?.read ?? null,
      readTarget: M.item?.target ?? null,
      till: M.till,
      fresh: M.fresh,
      judged: Boolean(G()?.judge),
      judge: M.judge,
      // what the world WILL show for this ticket or this reading — for a walk, as `zeros` is
      truth: truth(),
      refused: M.refused,
      mods: M.mach.mods.map(([kk, n]) => `${kk}:${n}`),
      pairs: M.pairs.map((p) => ({ x: p.x, real: p.real, his: p.his })),
      tickets: M.tickets.map((t) => (t.ghost ? `~${t.v}` : t.v)),
      served: M.served,
      miss: M.miss,
      tries: M.tries,
    }),
  };
}

/** The TeX of a line of slots (his twin), « x » when empty. */
function modsTex(mods) {
  if (!mods.length) return 'x';
  let t = 'x';
  let sum = false;
  for (const m of mods) {
    if (m.k === 'times') t = sum ? `${m.n}(${t})` : t === 'x' ? `${m.n}x` : `${m.n} \\times ${t}`;
    else t = `${t} ${m.k === 'plus' ? '+' : '-'} ${m.n}`;
    sum = m.k !== 'times';
  }
  return t;
}
