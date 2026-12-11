/**
 * « Les rails de Zéro » — THE TRACK, built ahead of Zéro piece by piece (pure).
 *
 * A piece is a short PATTERN across the three rails: a line of coins, barriers to jump or roll under, parked trains
 * (sometimes with a ramp up to their roof, coins on top), a train that comes the other way, a power-up, a maths gate.
 * Every pattern leaves a way through (sim.test.js runs the autopilot over many seeds):
 *   - three rails blocked by trains only when one of them has a ramp;
 *   - a train that comes the other way runs on a rail kept empty in front of it, and one other rail stays free;
 *   - between two patterns, room for two lane changes at the speed of that moment (`gapAt`);
 *   - a gate stands on clear rails: nothing for 3 s before it, nothing 14 m after (constants.js › GATES) — so a right
 *     answer never runs him into anything. Only a statement's third rail, the one with no answer, is closed by a
 *     barrier standing IN the gate (`gate`: its gate's id): passing there is ignoring the question.
 *
 * Entities: { id, kind, lane, z0, z1, … } with kind
 *   train { look, moving (m/s toward Zéro, 0 parked), awake }   ramp (rises from y 0 at z0 to the roof at z1)
 *   low (a barrier to jump)   bar (a board to roll under)   coin { z, y }   power { z, y, type }   gate { z, q }
 */
import { BARRIER, GATES, LANES, RAMP, TRAIN, speedAt } from './constants';

const CAR = TRAIN.car + TRAIN.joint;

/** The room between two patterns at distance z: two lane changes and a breath, at the speed of that moment. */
const gapAt = (z) => 12 + speedAt(z) * 0.62;

/** A moving train starts when Zéro is this close to its front. */
export const WAKE = 78;

export function createTrack(rng) {
  return { rng, zGen: 46, nextId: 1, nextGate: 210, nextPower: 330, list: [] };
}

const lanesShuffled = (r) => {
  const l = [0, 1, 2];
  for (let k = 2; k > 0; k -= 1) {
    const j = Math.floor(r.next() * (k + 1));
    [l[k], l[j]] = [l[j], l[k]];
  }
  return l;
};

function add(track, e) {
  track.list.push({ id: track.nextId, ...e });
  track.nextId += 1;
}

function coinLine(track, lane, z, n, y = 0.95, step = 2.6) {
  for (let k = 0; k < n; k += 1) add(track, { kind: 'coin', lane, z0: z + k * step, z1: z + k * step, z: z + k * step, y });
}

/** Coins along a jump over a barrier at z (the arc Zéro draws). */
function coinArc(track, lane, z) {
  for (let k = -3; k <= 3; k += 1) {
    const zz = z + k * 1.7;
    const y = 0.95 + Math.max(0, 1.75 * (1 - (k / 3.6) ** 2));
    add(track, { kind: 'coin', lane, z0: zz, z1: zz, z: zz, y });
  }
}

function parked(track, lane, z, cars, look) {
  const len = cars * CAR - TRAIN.joint;
  add(track, { kind: 'train', lane, z0: z, z1: z + len, look, moving: 0, awake: false });
  return z + len;
}

const PATTERNS = {
  coins(track, z, r) {
    const lane = r.int(0, LANES - 1);
    const n = r.int(7, 12);
    coinLine(track, lane, z, n);
    return n * 2.6;
  },

  barriers(track, z, r, d) {
    const n = r.chance(0.25 + d * 0.5) ? 3 : r.chance(0.5) ? 2 : 1;
    const lanes = lanesShuffled(r).slice(0, n);
    lanes.forEach((lane) => {
      const kind = r.chance(0.5) ? 'low' : 'bar';
      add(track, { kind, lane, z0: z, z1: z + BARRIER.depth });
      if (kind === 'low' && r.chance(0.55)) coinArc(track, lane, z);
    });
    // a second row a little further, harder
    if (d > 0.35 && r.chance(0.45)) {
      const z2 = z + 13 + speedAt(z) * 0.3;
      lanesShuffled(r).slice(0, r.int(1, 2)).forEach((lane) => add(track, { kind: r.chance(0.5) ? 'low' : 'bar', lane, z0: z2, z1: z2 + BARRIER.depth }));
      return z2 - z + 2;
    }
    return 3;
  },

  trains(track, z, r, d) {
    const n = d > 0.3 && r.chance(0.3) ? 3 : r.chance(0.55) ? 2 : 1;
    const lanes = lanesShuffled(r).slice(0, n);
    // three rails: one of them gets a ramp; two: a ramp half the time
    const rampLane = n === 3 || r.chance(0.5) ? lanes[0] : -1;
    let end = z;
    lanes.forEach((lane, k) => {
      const cars = r.int(1, d > 0.4 ? 3 : 2);
      const zStart = z + (lane === rampLane ? RAMP.length : k * r.int(0, 2) * 4);
      if (lane === rampLane) {
        add(track, { kind: 'ramp', lane, z0: z, z1: z + RAMP.length });
        // the roof: coins all along
        const zEnd = parked(track, lane, zStart, Math.max(2, cars), r.int(0, 3));
        coinLine(track, lane, zStart + 2, Math.floor((zEnd - zStart - 3) / 2.6), TRAIN.top + 0.95);
        end = Math.max(end, zEnd);
      } else {
        end = Math.max(end, parked(track, lane, zStart, cars, r.int(0, 3)));
      }
    });
    // the free rail (if any) carries coins
    const free = [0, 1, 2].find((l) => !lanes.includes(l));
    if (free !== undefined && r.chance(0.6)) coinLine(track, free, z + 4, Math.floor((end - z - 6) / 2.6));
    return end - z;
  },

  oncoming(track, z, r, d) {
    const lanes = lanesShuffled(r);
    const lane = lanes[0];
    // its rail is empty for 46 m in front of it; it waits parked until Zéro comes near (WAKE), then runs at him
    const zTrain = z + 46;
    const cars = r.int(1, 2);
    const len = cars * CAR - TRAIN.joint;
    add(track, { kind: 'train', lane, z0: zTrain, z1: zTrain + len, look: 4, moving: 9 + d * 5 + r.next() * 2, awake: false });
    // one other rail may hold a parked train; the third stays free
    if (d > 0.45 && r.chance(0.5)) parked(track, lanes[1], z + 30, 1, r.int(0, 3));
    coinLine(track, lanes[2], z + 10, 10);
    return 46 + len;
  },

  mixed(track, z, r) {
    const [a, b, c] = lanesShuffled(r);
    const end = parked(track, a, z, r.int(1, 2), r.int(0, 3));
    add(track, { kind: r.chance(0.5) ? 'low' : 'bar', lane: b, z0: z + 6, z1: z + 6 + BARRIER.depth });
    coinLine(track, c, z, 8);
    return end - z;
  },

  power(track, z, r) {
    const type = r.pick(['magnet', 'jetpack', 'double', 'spring', 'jetpack']);
    if (r.chance(0.45)) {
      // the reward on a roof, up a ramp
      const lane = r.int(0, 2);
      add(track, { kind: 'ramp', lane, z0: z, z1: z + RAMP.length });
      const zEnd = parked(track, lane, z + RAMP.length, 2, r.int(0, 3));
      add(track, { kind: 'power', lane, z0: z + RAMP.length + 10, z1: z + RAMP.length + 10, z: z + RAMP.length + 10, y: TRAIN.top + 1.0, type });
      return zEnd - z;
    }
    const lane = r.int(0, 2);
    coinLine(track, lane, z, 5);
    add(track, { kind: 'power', lane, z0: z + 15, z1: z + 15, z: z + 15, y: 1.0, type });
    return 18;
  },
};

/** The weights of the patterns at difficulty d (0 at the start, 1 after about 4 km). */
function pickPattern(r, d) {
  const w = [
    ['coins', 1.3 - d * 0.6],
    ['barriers', 1.2],
    ['trains', 1.1 + d * 0.4],
    ['oncoming', d < 0.08 ? 0 : 0.35 + d * 0.7],
    ['mixed', 0.6 + d * 0.4],
  ];
  const total = w.reduce((s, [, x]) => s + Math.max(0, x), 0);
  let k = r.next() * total;
  for (const [id, x] of w) {
    k -= Math.max(0, x);
    if (k <= 0) return id;
  }
  return 'coins';
}

/** The clear rails before a gate placed from z on: 3 s at the speed of that moment. */
const clearBefore = (z) => Math.max(GATES.clearMin, speedAt(z + 80) * GATES.clear);

/** Give a gate its question; a statement's third rail gets its barrier (the one of a former question leaves). */
export function dealGate(track, gate, q) {
  gate.q = q;
  track.list = track.list.filter((e) => e.gate !== gate.id);
  const free = q ? q.values.findIndex((v) => v.empty) : -1;
  if (free < 0) return;
  const z0 = gate.z + 0.6;
  add(track, { kind: gate.id % 2 ? 'low' : 'bar', lane: free, z0, z1: z0 + BARRIER.depth, gate: gate.id });
}

/**
 * Build the track until `upTo`. `maths`: the gates are on. `question(z)` is asked for each new gate (the sim knows the
 * level); a gate takes the place of a pattern when its distance comes.
 */
export function extendTrack(track, upTo, { maths = true, question } = {}) {
  const r = track.rng;
  while (track.zGen < upTo) {
    const z = track.zGen;
    const d = Math.min(1, z / 4200);
    let len;
    if (maths && z >= track.nextGate - clearBefore(z)) {
      const clear = clearBefore(z);
      const gz = z + clear;
      add(track, { kind: 'gate', lane: -1, z0: gz, z1: gz, z: gz, q: null, passed: false });
      if (question) dealGate(track, track.list[track.list.length - 1], question(gz));
      len = clear + GATES.after;
      const every = (gz < GATES.calmUntil ? GATES.calmEvery : GATES.every) + r.next() * GATES.spread;
      track.nextGate = gz + every * speedAt(gz);
      track.zGen = z + len + gapAt(z) * 0.5;
      continue;
    }
    if (z >= track.nextPower) {
      len = PATTERNS.power(track, z, r, d);
      track.nextPower = z + 380 + r.int(0, 320);
    } else {
      len = PATTERNS[pickPattern(r, d)](track, z, r, d);
    }
    track.zGen = z + len + gapAt(z);
  }
}

/** Remove what is behind the camera, and what a « Continuer » clears (obstacles between z0 and z1). */
export function cullTrack(track, behind) {
  track.list = track.list.filter((e) => e.z1 >= behind);
}

export function clearObstacles(track, z0, z1) {
  track.list = track.list.filter((e) => !(['train', 'ramp', 'low', 'bar'].includes(e.kind) && e.z1 >= z0 && e.z0 <= z1));
}
