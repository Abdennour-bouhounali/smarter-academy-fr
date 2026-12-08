/**
 * THE SCENE KIND `notate` — ITS PURE PART (tested by `notate.test.js`). « La borne »: the unknown is the WRITING
 * (GAME_WORLD.md « The kind `notate` »; the council of 2026-12-06). No arches, no queue: the ordering kiosk's big
 * screen, where HE writes a function's line — which number goes between the parentheses, which after the sign.
 *
 * A place of kind `notate` (`place.scene`):
 *   { kind: 'notate', sign?, machine: { name, mods, unitX, unitX1?, unitY }, goals: [GOAL, …] }
 * GOALS, played in order:
 *   { kind: 'write', xs: [x, …], battery, intro }   a customer's RECEIPT « x menus → y € »: he carries its two numbers
 *       into the two holes of the screen's line (g(☐) = ☐, then g : ☐ ⟼ ☐). The kiosk READS his line: it counts what
 *       he put in, and compares with what he put out.
 *   { kind: 'single', pairs: [{ x, wrong }, …], battery, intro }   TWO receipts for the same x with two prices: one
 *       cannot exist. He throws one away; the kiosk prints the receipt of x beside the one he kept.
 *   { kind: 'say', xs: [x, …], spare: [x, …], need, battery, intro, ask(x, i) }   a customer SPEAKS the notation
 *       (« g(6) ? »); the line is written, he types what comes after the sign.
 *   { kind: 'once', pool: [x, …], intro, ask(x), evidence?(x) }   the same in ONE launch.
 * `checkNotate(spec)` THROWS on data the scene cannot play.
 */
import { machineOf } from '../flow/flow';

const same = (a, b) => Math.abs(a - b) < 1e-7;

/** What HIS line says, for the receipt (x, y): the number he put in, the one he put out, what the kiosk counts. */
export function readLine(f, holes, x, y) {
  const pick = (h) => (h === 'x' ? x : h === 'y' ? y : null);
  const inVal = pick(holes.in);
  const outVal = pick(holes.out);
  const real = inVal == null ? null : f(inVal);
  return { inVal, outVal, real, ok: inVal != null && outVal != null && same(real, outVal) };
}
/** A number carried into a hole: the hole takes it; if it sat in the other hole, the two holes swap. */
export function dropIn(holes, hole, which) {
  const other = hole === 'in' ? 'out' : 'in';
  const next = { ...holes, [hole]: which };
  if (which && holes[other] === which) next[other] = holes[hole];
  return next;
}
/** The two receipts of a pair, the true one at the place `flip` says: [{ y, true }, { y, true }]. */
export const pairOf = (f, { x, wrong }, flip) => {
  const two = [
    { y: f(x), real: true },
    { y: wrong, real: false },
  ];
  return flip ? two.reverse() : two;
};
/** The line as TeX, a hole shown as `\square` or its number: form 'paren' g(a) = b, form 'arrow' g : a ⟼ b. */
export const lineTex = (name, form, a, b) =>
  form === 'arrow'
    ? `${name} : ${a ?? '\\square'} \\longmapsto ${b ?? '\\square'}`
    : `${name}(${a ?? '\\square'}) = ${b ?? '\\square'}`;

export function checkNotate(spec) {
  const machine = machineOf(spec.machine);
  if (!spec.goals?.length) throw new Error('notate: no goal');
  spec.goals.forEach((G) => {
    if (G.kind === 'write') {
      if (!G.xs?.length) throw new Error('notate: no receipt to write');
      if (G.xs.some((x) => same(machine.f(x), x))) throw new Error('notate: a receipt whose two numbers are equal');
    } else if (G.kind === 'single') {
      if (!G.pairs?.length) throw new Error('notate: no pair of receipts');
      if (G.pairs.some((p) => same(machine.f(p.x), p.wrong))) throw new Error('notate: the false receipt is true');
    } else if (G.kind === 'say') {
      if (!G.xs?.length || !(G.need >= 1)) throw new Error('notate: nothing said');
    } else if (G.kind === 'once') {
      if (!G.pool?.length) throw new Error('notate: an empty pool');
    } else throw new Error(`notate: unknown goal « ${G.kind} »`);
    if (G.kind !== 'once' && !(G.battery >= 1 && G.battery <= 8))
      throw new Error('notate: a battery of 1 to 8 launches');
  });
  return { ...spec, machine };
}
