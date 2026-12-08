/**
 * THE SCENE KIND `mystery` — ITS PURE PART (tested by `mystery.test.js`). « La machine cachée »: the unknown is the
 * MACHINE (GAME_WORLD.md « The kind `mystery` »; the council of 2026-12-06: « two places that ask for the same unknown
 * are the same place »). A bowling's ball return counts a price nobody sees how: he ROLLS numbered balls into it and
 * reads what comes out, BUILDS his own machine under it, then test balls roll through both — the lane's lamp says only
 * « pareil » or « différent »; the real price of a ball that differs is never shown.
 *
 * A place of kind `mystery` (`place.scene`):
 *   { kind: 'mystery', sign?, machine: { name, mods: 'times:6|plus:2', unitX, unitX1?, unitY },
 *     goals: [{ kind: 'find', balls: [x, …] (the rack he probes with), tests: [x, …] (the TEST balls, none of them on
 *               the rack: HE chooses which ones roll through both machines), need? (how many test balls must agree in
 *               one run before the machine opens — 3 by default: one ball that agrees proves nothing), battery, intro }] }
 * `checkMystery(spec)` THROWS on data the scene cannot play.
 */
import { applyMod } from '../../../lessonlab/workbench/machineAtelier';
import { machineOf } from '../flow/flow';

export const SLOT_KINDS = ['times', 'plus', 'minus'];
export const SLOT_N = [1, 12];
const same = (a, b) => Math.abs(a - b) < 1e-7;

/** What HIS slots do to x: [x, after slot 1, after slot 2]; an empty slot changes nothing. */
export const hisPath = (slots, x) => {
  const out = [x];
  slots.forEach((s) => out.push(s ? applyMod({ k: s.k, n: s.n }, out.at(-1)) : out.at(-1)));
  return out;
};
/** The verdict of the test balls, in order: [{ x, his, same }] — it STOPS at the first ball that differs. */
export function testRun(f, slots, tests) {
  const out = [];
  for (const x of tests) {
    const his = hisPath(slots, x).at(-1);
    const ok = same(his, f(x));
    out.push({ x, his, same: ok });
    if (!ok) break;
  }
  return out;
}
/** How many test balls must agree in ONE run before the machine opens. */
export const needOf = (G) => G.need ?? Math.min(3, G.tests.length);
/** The test balls he chose, in the tray's order. */
export const chosen = (tests, picked) => tests.filter((x) => picked.includes(x));
/** His machine is the hidden one when every test ball AND every ball of the rack agrees (any equal build counts). */
export const found = (f, slots, xs) => slots.some(Boolean) && xs.every((x) => same(hisPath(slots, x).at(-1), f(x)));
/** A slot's number typed: a digit appended while it stays in range, else the digit alone. */
export const typeN = (n, digit) => {
  const next = Number(`${n ?? ''}${digit}`);
  return next >= SLOT_N[0] && next <= SLOT_N[1] ? next : Math.max(SLOT_N[0], Math.min(SLOT_N[1], digit));
};

export function checkMystery(spec) {
  const machine = machineOf(spec.machine);
  if (machine.mods.length !== 2) throw new Error('mystery: a machine of two modules');
  if (!spec.goals?.length) throw new Error('mystery: no goal');
  spec.goals.forEach((G) => {
    if (G.kind !== 'find') throw new Error(`mystery: unknown goal « ${G.kind} »`);
    if ((G.balls?.length ?? 0) < 3 || (G.balls?.length ?? 0) > 6) throw new Error('mystery: 3 to 6 balls on the rack');
    if ((G.tests?.length ?? 0) < 2) throw new Error('mystery: two test balls at least');
    if (G.tests.some((x) => G.balls.includes(x))) throw new Error('mystery: a test ball is never one of the rack');
    if (G.tests.some((x) => !Number.isInteger(x) || x < 0 || x > 9)) throw new Error('mystery: a test ball is a digit');
    if (needOf(G) < 2 || needOf(G) > G.tests.length) throw new Error('mystery: as many test balls as it needs');
    if (!(G.battery >= 2 && G.battery <= 8)) throw new Error('mystery: a battery of 2 to 8 launches');
  });
  return { ...spec, machine };
}
