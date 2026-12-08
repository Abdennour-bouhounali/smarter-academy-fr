/**
 * THE SCENE KIND `flow` — ITS PURE PART (tested by `flow.test.js`). People carrying a number walk a lane through ARCHES
 * that are the machine's modules; their badge changes as they pass each arch; they reach the till, where a ticket
 * prints. The machine is the atelier's own line of modules (`lessonlab/workbench/machineAtelier.js`: `outOf`,
 * `exprTex`, `modTex` — never rewritten here).
 *
 * A place of kind `flow` (`place.scene`, the lesson's data):
 *   { kind: 'flow', machine: { name, mods: 'times:4|plus:3', unitX, unitX1? (its singular: « partie »), unitY: '€', money?: true },
 *     walker?: 'kid' | 'car', cap?: the formula line's caption,
 *     goals: [GOAL, …] }   played in order; the last one usually seals the key
 * A GOAL (what someone of the world needs — he sets, announces, launches, watches):
 *   { kind: 'serve', xs: [3, 5, 3], spare: [6, 4, …], need: 3, battery: 5, ask(x, { again }) }   (a number written
 *       twice is a customer who asks for the same number AGAIN: `again` is true for him)
 *       a customer carrying x asks; he sets HIS TILL to the price he expects (the announcement); one launch per
 *       customer: the same price → served, a gem; another → the customer pays what the machine counted and leaves, a
 *       NEW customer steps up (from `spare`). `need` customers served.
 *   { kind: 'build', board: [x, x], crowd: [x, …], words, battery: 4 }
 *       the arches are EMPTY: he builds the machine (a module dragged into each arch, its number set) so that the queue
 *       leaves with the prices of the shop's board; the ghost prices over the queue follow his hands. Done when every
 *       row of the board comes out of his machine.
 *   { kind: 'fill', board: [x, x, x], range: [lo, hi, step], battery: 5 }
 *       the board's lines `g(x) = …` are blank: HE sets the number the next customer carries; a launch fills its line.
 *   { kind: 'twins', x, ask(x), battery: 2 }   two customers with THE SAME number come together: he announces once;
 *       both get the same ticket (one input, one output).
 *   { kind: 'reverse', targets: [9, 13, …], range, battery: 6, ask(y) }   a person comes back with a ticket: he sets
 *       the INPUT (the hours on the car) and announces nothing else; the person WAITS while he tries again.
 *   { kind: 'once', mode: 'image' | 'antecedent', pool: [x | y, …], ask(v), evidence?: (v) => build(values) }
 *       a ONE-LAUNCH goal: battery of one; a miss deals a NEW one from `pool` (never the same twice); the first try of
 *       the place may count as evidence (`evidence(v)`: the claim's builder for the order v dealt). Every value must
 *       pass `rules.js › unguessable`.
 * `checkFlow(spec)` THROWS on data the scene cannot play (an antecedent that is not unique in its range, a guessable
 * one-launch goal, a board the truth does not give…).
 */
import { exprTex, modTex, outOf, parseMods } from '../../../lessonlab/workbench/machineAtelier';
import { frTex } from '../../numberGallery/rules';
import { unguessable } from '../rules';

const same = (a, b) => Math.abs(a - b) < 1e-7;
const round = (n) => Math.round(n * 1e6) / 1e6;

/** The machine of a place: its name, its modules (parsed), and the function. */
export function machineOf(m) {
  const mods = Array.isArray(m.mods) ? m.mods : parseMods(m.mods, 'm');
  return { ...m, mods, f: (x) => outOf(mods, x) };
}

/** The inputs of a range [lo, hi, step], in order. */
export function inputsOf([lo, hi, step]) {
  const out = [];
  for (let v = lo; v <= hi + 1e-9; v = round(v + step)) out.push(round(v));
  return out;
}

/** Every input of the range whose image is y — the antecedents the world could reach. */
export const antecedentsOf = (mods, y, range) => inputsOf(range).filter((x) => same(outOf(mods, x), y));

/** A value moved by a handle: d steps of `step`, kept inside [lo, hi]. */
export const nudge = (v, d, [lo, hi, step]) => Math.max(lo, Math.min(hi, round(v + d * step)));

/** The till: a price he announces, 0 to 999, by 1 (shift: by 10); typed digits push in from the right. */
export const TILL = [0, 999, 1];
export const typeDigit = (v, digit) => {
  const next = Number(`${Math.floor(Math.max(0, v))}${digit}`);
  return next > TILL[1] ? digit : next;
};
export const backDigit = (v) => Math.floor(Math.max(0, v) / 10);

// ───────────────────────── building a machine (the `build` goal) ─────────────────────────

/** The kinds a slot of an arch may hold, in the order ↑ cycles them (null: the arch is empty). */
const SLOT_KINDS = [null, 'times', 'plus', 'minus'];
export const SLOT_RANGE = [1, 12, 1];
/** A slot's kind moved by ↑ ↓ (a new module carries 2; its number stays when its kind changes). */
export function cycleKind(slot, d) {
  const i = SLOT_KINDS.indexOf(slot?.k ?? null);
  const k = SLOT_KINDS[(i + d + SLOT_KINDS.length) % SLOT_KINDS.length];
  return k ? { k, n: slot?.n ?? 2 } : null;
}
/** The machine his slots make: the modules of the arches that hold one, in order. */
export const modsOfSlots = (slots) => slots.map((s, i) => (s ? { id: `s${i}`, k: s.k, n: s.n } : null)).filter(Boolean);
/** His machine's expression as TeX: `6x + 2`, or `x` with no module. */
export const slotsTex = (slots) => exprTex(modsOfSlots(slots));
/** What each row of the board shows after his machine: { x, want, got, ok }. */
export const boardRows = (board, truth, slots) =>
  board.map((x) => {
    const want = outOf(truth, x);
    const got = outOf(modsOfSlots(slots), x);
    return { x, want, got, ok: same(want, got) };
  });

// ───────────────────────── dealing ─────────────────────────

/** The next number a goal deals: its list first, then its spare ones, never one already dealt (null when none is left). */
export function dealNext(list, used) {
  return list.find((v) => !used.some((u) => same(u, v))) ?? null;
}

// ───────────────────────── the words of the world (neutral: what each showed, never a verdict) ─────────────────────────

const NB = '\u00a0';
const NN = '\u202f';
const m = (v) => `$${frTex(round(v))}$`;
const money = (v, unit) => `${m(v)}${unit ? `${NB}${unit}` : ''}`;
/** The till and the machine: what each showed. */
export const tillWords = (his, real, unit) =>
  same(his, real)
    ? `${money(real, unit)}${NB}: ta caisse et la machine disent la même chose.`
    : `Ta caisse annonçait ${money(his, unit)}. La machine a compté ${money(real, unit)}.`;
/** A customer who asked for a number ALREADY served: the same number in, the same price out. */
export const againWords = (x, real, unitX, unit) =>
  `${m(x)}${NB}${unitX} donnaient déjà ${money(real, unit)} tout à l’heure${NB}: le même nombre entre, le même prix sort.`;
/** A row of the board after his machine ran. */
export const rowWords = ({ x, want, got }, unitX, unit) =>
  same(want, got)
    ? `Pour ${m(x)}${NB}${unitX}, ta machine sort ${money(got, unit)}, comme le panneau.`
    : `Pour ${m(x)}${NB}${unitX}, ta machine sort ${money(got, unit)}${NN}; le panneau dit ${money(want, unit)}.`;
/** A ticket brought back and the run he sent. */
export const reverseWords = (x, real, target, unitX, unit) =>
  same(real, target)
    ? `Avec ${m(x)}${NB}${unitX}, la machine sort ${money(real, unit)}${NB}: le même ticket.`
    : `Avec ${m(x)}${NB}${unitX}, la machine sort ${money(real, unit)}. Le ticket rapporté dit ${money(target, unit)}.`;

/**
 * The formula line BEFORE a launch: only what he set — never the calculation (the run writes it). Before the notation
 * is his (`notation` false): « 2 menus → 15 € ? »; after: « g(2) = 15 ? ». An unknown side is « … ».
 */
export function preLine(name, x, y, { notation = false, unitX = '', unitY = '' } = {}) {
  const v = (n) => (n == null ? '\\ldots' : frTex(round(n)));
  const u = (t) => (t ? `\\text{\\,${t}}` : '');
  if (notation) return `$${name}(${v(x)}) = ${v(y)}\\ ?$`;
  return `$${v(x)}${u(unitX)} \\longrightarrow ${v(y)}${u(unitY)}\\ ?$`;
}
/**
 * The formula line WHILE a walker goes: the calculation written by the run, arch after arch (`done` arches passed):
 * « g(2) = 4 × 2 = 8 », then « g(2) = 4 × 2 + 3 = 11 » (before the notation: « 2 menus → 4 × 2 + 3 = 11 € »).
 */
export function growLine(name, mods, x, done, value, { notation = false, unitX = '', unitY = '' } = {}) {
  const calc = done ? exprTex(mods.slice(0, done), x) : frTex(x);
  const head = notation
    ? `${name}(${frTex(x)}) =`
    : `${frTex(x)}${unitX ? `\\text{\\,${unitX}}` : ''} \\longrightarrow`;
  const end = !notation && unitY && done === mods.length ? `\\text{\\,${unitY}}` : '';
  return `$${head} ${calc}${done ? ` = ${frTex(round(value))}${end}` : ''}$`;
}
/** A module as it is written on its arch. */
export const archTex = modTex;

// ───────────────────────── the check of a place's data ─────────────────────────

const GOALS = ['serve', 'build', 'fill', 'twins', 'reverse', 'once'];
/** THROWS on data the scene cannot play; returns the spec with its machine parsed. */
export function checkFlow(spec) {
  const fail = (why) => {
    throw new Error(`tunable/flow: ${why}`);
  };
  if (!spec?.machine?.name || !spec.machine.mods) fail('a flow place has a machine { name, mods }');
  const M = machineOf(spec.machine);
  if (M.mods.length < 1 || M.mods.length > 3) fail('a machine has 1 to 3 modules');
  if (!Array.isArray(spec.goals) || !spec.goals.length) fail('a flow place has goals');
  spec.goals.forEach((g, i) => {
    const at = `goal ${i} (${g.kind})`;
    if (!GOALS.includes(g.kind)) fail(`${at}: unknown kind`);
    if (g.kind !== 'once' && !(Number.isInteger(g.battery) && g.battery >= 1 && g.battery <= 8))
      fail(`${at}: a battery of 1 to 8 launches`);
    if (g.kind === 'serve') {
      if (!(g.need >= 1) || g.xs.length < g.need) fail(`${at}: as many customers as it needs`);
      // `xs` may write a number twice (a customer who asks for it AGAIN); a spare customer never repeats a number
      const spare = g.spare ?? [];
      if (new Set(spare).size !== spare.length || spare.some((v) => g.xs.includes(v)))
        fail(`${at}: every spare customer carries another number`);
      if ((g.spare ?? []).length < 3) fail(`${at}: three spare customers at least, for the misses`);
    }
    if (g.kind === 'build') {
      if (g.board.length < 2) fail(`${at}: a board of two rows at least`);
      if (!g.board.every((x) => g.crowd.includes(x))) fail(`${at}: the crowd carries every number of the board`);
      if (M.mods.some((mm) => !['times', 'plus', 'minus'].includes(mm.k) || mm.n > SLOT_RANGE[1]))
        fail(`${at}: a machine he can build from the tray`);
    }
    if (g.kind === 'fill' && !g.board.every((x) => inputsOf(g.range).some((v) => same(v, x))))
      fail(`${at}: every line of the board is a number he can set`);
    if (g.kind === 'reverse')
      g.targets.forEach((y) => {
        if (antecedentsOf(M.mods, y, g.range).length !== 1) fail(`${at}: ${y} has exactly one antecedent in range`);
      });
    if (g.kind === 'once') {
      if (!['image', 'antecedent'].includes(g.mode)) fail(`${at}: mode image or antecedent`);
      if (!Array.isArray(g.pool) || g.pool.length < 3) fail(`${at}: three one-launch goals at least, dealt anew`);
      g.pool.forEach((v) => {
        if (g.mode === 'image') {
          if (!unguessable(M.f(v), { min: g.min ?? 50 })) fail(`${at}: ${M.name}(${v}) = ${M.f(v)} could be guessed`);
        } else {
          if (antecedentsOf(M.mods, v, g.range).length !== 1) fail(`${at}: ${v} has exactly one antecedent in range`);
          const x = antecedentsOf(M.mods, v, g.range)[0];
          if (!unguessable(x, { min: g.min ?? 12 })) fail(`${at}: the antecedent ${x} of ${v} could be guessed`);
        }
      });
    }
  });
  return { ...spec, machine: M };
}
