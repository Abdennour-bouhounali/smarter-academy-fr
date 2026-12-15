/**
 * KIT2D GESTURES — geom/chance.js: WHEELS, DICE, BAGS AND COINS (GESTURE_LIBRARY_DESIGN.md §5.4 « chance.spinPlan »,
 * §3.2 C1–C2). PURE: no DOM, no clock, and no chance of its own — every draw comes from the `rand` it is given (a place's
 * `ctx.rand`, seeded by the tape), so a replay draws the same outcomes in the same order.
 *
 *   pick(rand, weights) → index           ONE call of rand; the outcome by weight (weights ≥ 0, not all 0)
 *   layout(sectors, { start = 0 })        → [{ from, to, mid, size }] a wheel's sectors in degrees, counter-clockwise
 *                                           on screen from `start`; a sector's size is its `size` (degrees) if given,
 *                                           else its share of the weights
 *   spinPlan(rand, sectors, { minTurns = 3, extraTurns = 0, pointer = 90, from = 0, dir = -1, margin = 0.15,
 *            quantum = 1 })  → { index, sector, landing, turns, total, to, from }
 *       The outcome is drawn FIRST, by weight (one rand call); the landing angle inside its sector next (a second rand
 *       call), kept `margin` (share of the sector) away from its edges and snapped to a multiple of `quantum` degrees
 *       when one fits there. The wheel turns from `from` by `total` degrees (dir −1: clockwise on screen) through
 *       `turns` whole turns plus what brings the landing under the pointer (at `pointer` degrees: 90 = the top).
 *       sectors: [{ weight, size?, label? }]
 *   turnsOf(distance, { per = 240, min = 3, max = 8 })   whole turns from the DRAG's length (never its speed, C2)
 *   spinAt(plan, ms, { duration = 3200 })  → the wheel's angle at `ms` after the release: a CLOSED FORM (ease-out
 *       cubic), clamped at its end, so a replay in steps of 50 ms lands on the same angle (C1); `to` exactly at the end
 *   die(faces = 6, weights?) · coin() · bag(balls: [{ label, count }], { replace = true }) · weighted(outcomes)
 *       → a device { kind, outcomes: [{ label, weight }], replace }
 *   law(device) → [{ label, p }]           each outcome's probability, an EXACT fraction { n, d } (whole or decimal
 *                                           weights, read exactly: 0,3 / 0,7 → 3/10, 7/10)
 *   draw(rand, device, n = 1) → { results: [label…], counts: [k…], outcomes: [label…] }
 *       n draws, ONE rand call each, in order; a bag without replacement loses each ball drawn (n ≤ its balls)
 *
 * Choices (spec silent): degrees count counter-clockwise on screen, as support.circle; a sector's landing is snapped to
 * whole degrees by default so the motion's end and every value derived from it are whole; a die's labels are its
 * numbers 1…faces, a coin's « pile » and « face ».
 */
import { add as fadd, div, fracOf } from './exact';
import { wrap } from './vec';

/** The index drawn by weight, with ONE call of rand. */
export function pick(rand, weights) {
  const W = weights.reduce((s, w) => s + w, 0);
  if (!(W > 0) || weights.some((w) => !(w >= 0))) throw new Error('chance: des poids positifs attendus');
  const r = rand() * W;
  let acc = 0;
  for (let i = 0; i < weights.length; i += 1) {
    acc += weights[i];
    if (r < acc && weights[i] > 0) return i;
  }
  // r = W after rounding: the last outcome that can come out
  for (let i = weights.length - 1; i >= 0; i -= 1) if (weights[i] > 0) return i;
  return 0;
}

const weightOf = (s) => (s.weight !== undefined ? s.weight : s.size);

/** A wheel's sectors in degrees. */
export function layout(sectors, { start = 0 } = {}) {
  const W = sectors.reduce((s, x) => s + (weightOf(x) ?? 0), 0);
  const sizes = sectors.map((s) => (s.size !== undefined ? s.size : (360 * weightOf(s)) / W));
  const out = [];
  let a = start;
  sizes.forEach((size) => {
    out.push({ from: a, to: a + size, mid: a + size / 2, size });
    a += size;
  });
  return out;
}

/** The outcome first, then where in it the wheel stops, then how far it turns. */
export function spinPlan(
  rand,
  sectors,
  { minTurns = 3, extraTurns = 0, pointer = 90, from = 0, dir = -1, margin = 0.15, quantum = 1 } = {},
) {
  if (!sectors.length) throw new Error('spinPlan: une roue sans secteur');
  const index = pick(
    rand,
    sectors.map((s) => weightOf(s)),
  );
  const sec = layout(sectors)[index];
  const lo = sec.from + sec.size * margin;
  const hi = sec.to - sec.size * margin;
  const raw = lo + rand() * (hi - lo);
  let landing = raw;
  if (quantum > 0) {
    const first = Math.ceil(lo / quantum - 1e-9);
    const last = Math.floor(hi / quantum + 1e-9);
    landing = last >= first ? Math.min(last, Math.max(first, Math.round(raw / quantum))) * quantum : sec.mid;
  }
  const turns = Math.max(0, Math.round(minTurns + extraTurns));
  // at the end the landing (turned with the wheel) sits under the pointer: landing + to ≡ pointer (mod 360)
  const total =
    dir < 0
      ? -(turns * 360 + wrap(from + landing - pointer, [0, 360]))
      : turns * 360 + wrap(pointer - landing - from, [0, 360]);
  return { index, sector: sectors[index], landing, turns, total, from, to: from + total };
}

/** Whole turns from the drag's length. */
export function turnsOf(distance, { per = 240, min = 3, max = 8 } = {}) {
  return Math.max(min, Math.min(max, min + Math.floor(Math.max(0, distance) / per)));
}

/** The wheel's angle `ms` after the release: closed form, clamped. */
export function spinAt(plan, ms, { duration = 3200 } = {}) {
  if (ms >= duration) return plan.to;
  const u = Math.max(0, ms / duration);
  return plan.from + plan.total * (1 - (1 - u) ** 3);
}

export function die(faces = 6, weights) {
  return {
    kind: 'die',
    outcomes: Array.from({ length: faces }, (_, i) => ({ label: i + 1, weight: weights?.[i] ?? 1 })),
    replace: true,
  };
}

export const coin = () => ({
  kind: 'coin',
  outcomes: [
    { label: 'pile', weight: 1 },
    { label: 'face', weight: 1 },
  ],
  replace: true,
});

export const bag = (balls, { replace = true } = {}) => ({
  kind: 'bag',
  outcomes: balls.map((b) => ({ label: b.label, weight: b.count })),
  replace,
});

export const weighted = (outcomes) => ({ kind: 'weighted', outcomes: outcomes.map((o) => ({ ...o })), replace: true });

/** Each outcome's exact probability (whole or decimal weights: 0,3 and 0,7 give 3/10 and 7/10). */
export function law(device) {
  const ws = device.outcomes.map((o) => fracOf(o.weight));
  const W = ws.reduce((s, w) => fadd(s, w), fracOf(0));
  return device.outcomes.map((o, i) => ({ label: o.label, p: div(ws[i], W) }));
}

/** n draws, one rand call each. */
export function draw(rand, device, n = 1) {
  const w = device.outcomes.map((o) => o.weight);
  if (!device.replace && n > w.reduce((s, x) => s + x, 0)) throw new Error('draw: plus de tirages que de boules');
  const results = [];
  const counts = w.map(() => 0);
  for (let k = 0; k < n; k += 1) {
    const i = pick(rand, w);
    results.push(device.outcomes[i].label);
    counts[i] += 1;
    if (!device.replace) w[i] -= 1;
  }
  return { results, counts, outcomes: device.outcomes.map((o) => o.label) };
}
