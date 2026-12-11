import { describe, expect, it } from 'vitest';
import { createRun, guardSteps, isFlying, jump, multiplier, nextGate, resultOf, revive, roll, steer, step } from './sim.js';
import { BARRIER, BODY, GATES, GATE_COINS, GUARD, POWER, SPEED, TRAIN, laneX, speedAt } from './constants.js';
import { createTrack, extendTrack } from './track.js';
import { isLong, makeQuestion } from './rules.js';
import { createRng } from '../engine/rng.js';

/** The server's bound for the game `odd`: MIRROR of config/madar.php › odd and OddScoring (no tolerance, no slack). */
const SERVER_BOUND = Object.freeze({ minPuzzleMs: 1000, perRound: 5, maxMultiplier: 4, bonusFactor: 3, pointsBase: 10 });
import { POSITIONS, posOf } from '../sniper/levels.js';
import { perHit } from '../sniper/constants.js';

const DT = 1 / 60;
const run = (game, seconds, onEvent = () => {}) => {
  for (let t = 0; t < seconds && ['run', 'down'].includes(game.status); t += DT) for (const e of step(game, DT)) onEvent(e);
};
/** An empty track ahead: the test lays its own obstacles. */
const bare = (opts = {}) => {
  const game = createRun(7, { warmup: false, maths: false, ...opts });
  game.track.list = [];
  game.track.zGen = 1e9;
  return game;
};
const put = (game, e) => game.track.list.push({ id: game.track.list.length + 100, ...e });

/** The server's bound for the game `odd` (OddScoring, without tolerance): a run of `seconds` from position `start`. */
function serverBound(seconds, start) {
  const n = Math.floor((seconds * 1000) / SERVER_BOUND.minPuzzleMs) + 1;
  let s = 0;
  for (let i = 0; i < n; i += 1) {
    const level = Math.floor(Math.min(POSITIONS - 1, start + Math.floor(i / SERVER_BOUND.perRound)) / 3) + 1;
    s += perHit(level) * SERVER_BOUND.maxMultiplier;
    if ((i + 1) % SERVER_BOUND.perRound === 0) s += SERVER_BOUND.bonusFactor * perHit(level);
  }
  return s;
}

describe('« Les rails de Zéro » — the run', () => {
  it('one press is one rail; the slide ends on the rail; the edges hold; the steering never sticks', () => {
    const game = bare();
    expect(steer(game, -1)[0].type).toBe('steer');
    expect(game.lane).toBe(0);
    expect(steer(game, -1).type).toBe('edge');
    run(game, 0.3);
    expect(game.x).toBeCloseTo(laneX(0), 2);
    steer(game, 1);
    steer(game, 1);
    expect(game.lane).toBe(2);
    run(game, 0.3);
    expect(game.x).toBeCloseTo(laneX(2), 2);
    // nothing held: without a press he stays on his rail
    run(game, 2);
    expect(game.lane).toBe(2);
  });

  it('a jump rises about two metres and lands within three quarters of a second; ↓ in the air comes down at once', () => {
    const game = bare();
    jump(game);
    let apex = 0;
    let t = 0;
    while (game.air && t < 2) {
      step(game, DT);
      t += DT;
      apex = Math.max(apex, game.y);
    }
    expect(apex).toBeGreaterThan(1.7);
    expect(apex).toBeLessThan(2.3);
    expect(t).toBeLessThan(0.8);
    jump(game);
    run(game, 0.15);
    const up = game.y;
    expect(roll(game).type).toBe('slam');
    run(game, 0.12);
    expect(game.y).toBeLessThan(up);
    run(game, 0.2);
    expect(game.air).toBe(false);
    expect(game.rolling).toBeGreaterThan(0);
  });

  it('a low barrier is jumped (a trick), a high board is rolled under; not doing so stops the run', () => {
    const ok = bare();
    put(ok, { kind: 'low', lane: 1, z0: 8, z1: 8 + BARRIER.depth });
    put(ok, { kind: 'bar', lane: 1, z0: 30, z1: 30 + BARRIER.depth });
    const tricks = [];
    run(ok, 0.45);
    jump(ok);
    run(ok, 1.2, (e) => e.type === 'trick' && tricks.push(e.kind));
    expect(ok.z).toBeLessThan(30);
    run(ok, (30 - ok.z - 1.2) / ok.v);
    roll(ok);
    run(ok, 0.5, (e) => e.type === 'trick' && tricks.push(e.kind));
    expect(ok.status).toBe('run');
    expect(tricks).toEqual(['jump', 'roll']);

    const hit = bare();
    put(hit, { kind: 'bar', lane: 1, z0: 8, z1: 8 + BARRIER.depth });
    run(hit, 1.5);
    expect(['down', 'crashed']).toContain(hit.status);
  });

  it('a train in front stops the run; a ramp leads onto its roof; its side is a stumble, two stumbles a crash', () => {
    const roof = bare();
    put(roof, { kind: 'ramp', lane: 1, z0: 10, z1: 17.5 });
    put(roof, { kind: 'train', lane: 1, z0: 17.5, z1: 40, look: 0, moving: 0, awake: false });
    run(roof, 2.2);
    expect(roof.status).toBe('run');
    expect(roof.z).toBeGreaterThan(20);
    expect(roof.y).toBeCloseTo(TRAIN.top, 1);

    const front = bare();
    put(front, { kind: 'train', lane: 1, z0: 12, z1: 30, look: 0, moving: 0, awake: false });
    const seen = [];
    run(front, 2.5, (e) => seen.push(e.type));
    expect(seen).toContain('crash');
    expect(front.status).toBe('crashed');

    const side = bare();
    put(side, { kind: 'train', lane: 0, z0: -5, z1: 60, look: 0, moving: 0, awake: false });
    const evs = [];
    steer(side, -1);
    run(side, 0.3, (e) => evs.push(e.type));
    expect(evs).toContain('bump');
    expect(side.lane).toBe(1);
    expect(side.status).toBe('run');
    // the stumble brought the guard right behind him; a second one while he is close: caught
    expect(side.guard.gap).toBeLessThan(GUARD.close);
    steer(side, -1);
    run(side, 0.5, (e) => evs.push(e.type));
    expect(evs).toContain('crash');
    expect(side.cause).toBe('caught');
  });

  it('Gaston the guard: close at the start, gone after a clean run, back after a stumble, forgets it out of sight', () => {
    const game = bare();
    expect(game.guard.gap).toBeLessThan(GUARD.close);
    // a first stumble at the very start is NOT a catch (he must have been alerted first)
    put(game, { kind: 'train', lane: 0, z0: -5, z1: 40, look: 0, moving: 0, awake: false });
    steer(game, -1);
    const evs = [];
    run(game, 0.3, (e) => evs.push(e.type));
    expect(game.status).toBe('run');
    expect(game.guard.alert).toBe(true);
    // a clean run: he falls back out of sight and forgets
    run(game, (GUARD.close - GUARD.catch) / GUARD.back + 1.5, (e) => evs.push(e.type));
    expect(evs).toContain('guardLost');
    expect(game.guard.gap).toBeGreaterThan(GUARD.close);
    expect(game.guard.alert).toBe(false);
    // a stumble now: he comes back, but does not catch
    put(game, { kind: 'train', lane: 0, z0: game.z - 5, z1: game.z + 40, look: 0, moving: 0, awake: false });
    steer(game, -1);
    run(game, 0.3, (e) => evs.push(e.type));
    expect(game.status).toBe('run');
    expect(evs.filter((t) => t === 'guard').length).toBeGreaterThanOrEqual(1);
    expect(game.guard.gap).toBeLessThan(GUARD.close);
  });

  it('one free « Continuer »: the rails ahead are cleared, then the next crash ends the run', () => {
    const game = bare();
    put(game, { kind: 'train', lane: 1, z0: 12, z1: 30, look: 0, moving: 0, awake: false });
    run(game, 2.5);
    expect(game.status).toBe('crashed');
    expect(revive(game)).toBe(true);
    expect(game.status).toBe('run');
    run(game, 3);
    expect(game.status).toBe('run');
    put(game, { kind: 'train', lane: 1, z0: game.z + 12, z1: game.z + 30, look: 0, moving: 0, awake: false });
    run(game, 3);
    expect(game.status).toBe('over');
    expect(revive(game)).toBe(false);
  });

  it('a gate that fits: coins and one more step of multiplier; another gate: one step less, never a life, never a stop', () => {
    const game = createRun(11, { start: posOf(20), warmup: false });
    /** Runs on rails kept clear of obstacles until the next gate's sign is up. */
    const toNextGate = () => {
      for (let k = 0; k < 4000; k += 1) {
        game.track.list = game.track.list.filter((e) => e.kind === 'gate' || e.kind === 'coin');
        step(game, DT);
        const g = nextGate(game);
        if (g && !g.passed) return g;
      }
      throw new Error('no gate');
    };
    const through = (gate, lane) => {
      game.lane = lane;
      game.x = laneX(lane);
      for (let k = 0; k < 4000 && !gate.passed; k += 1) {
        game.track.list = game.track.list.filter((e) => e.kind === 'gate' || e.kind === 'coin');
        step(game, DT);
      }
    };
    const gate = toNextGate();
    expect(gate.q.rule.length).toBeGreaterThan(0);
    const coins = game.coins;
    through(gate, gate.q.good);
    expect(game.lastGate.ok).toBe(true);
    expect(game.coins).toBeGreaterThanOrEqual(coins + GATE_COINS);
    expect(multiplier(game)).toBe(2);

    const next = toNextGate();
    through(next, (next.q.good + 1) % 3);
    expect(game.lastGate.ok).toBe(false);
    expect(game.status).toBe('run');
    expect(multiplier(game)).toBe(1);
    expect(game.lastGate.why.length).toBeGreaterThan(0);
  });

  it('three right gates make a round: the level climbs as the server allows (position within its bounds)', () => {
    const home = posOf(14);
    const game = createRun(5, { start: home, bot: true });
    run(game, 150);
    const r = resultOf(game);
    expect(r.round).toBeGreaterThanOrEqual(1);
    expect(r.position).toBeLessThanOrEqual(home + r.round);
    expect(r.position).toBeGreaterThanOrEqual(home - 6 - 3 * r.round);
    expect(r.peak).toBeGreaterThanOrEqual(r.position);
    expect(r.hits).toBe(r.gates);
  });

  it('the bot runs three minutes on many seeds without a crash: every pattern leaves a way through', () => {
    for (let seed = 1; seed <= 16; seed += 1) {
      const game = createRun(seed * 977, { start: posOf(19), bot: true });
      const crashes = [];
      run(game, 180, (e) => e.type === 'crash' && crashes.push(`${e.cause} at ${Math.round(game.z)} m`));
      expect(crashes, `seed ${seed * 977}`).toEqual([]);
      // never stuck: three minutes from the calm start (10,5 m/s) cover more than 2 800 m
      expect(game.z).toBeGreaterThan(2800);
    }
  });

  it('the score sent is the distance, and it always fits the server’s bound (OddScoring)', () => {
    expect(speedAt(1e9)).toBeLessThanOrEqual(SPEED.max);
    // the bound grows at least by 4 × 10 points a second; the run never by more than its top speed
    expect(SPEED.max).toBeLessThan(SERVER_BOUND.maxMultiplier * SERVER_BOUND.pointsBase);
    const game = createRun(3, { start: 0, bot: true });
    run(game, 120);
    const r = resultOf(game);
    expect(r.score).toBe(Math.floor(game.z));
    expect(r.score).toBeLessThanOrEqual(serverBound(120, 0));
  });

  it('the same seed builds the same rails', () => {
    const a = createRun(99);
    const b = createRun(99);
    expect(a.track.list.map((e) => `${e.kind}${e.lane}${e.z0.toFixed(2)}`)).toEqual(b.track.list.map((e) => `${e.kind}${e.lane}${e.z0.toFixed(2)}`));
  });

  it('the power-ups: the magnet pulls coins, ×2 doubles the multiplier', () => {
    const game = bare();
    game.power.double = 5;
    expect(multiplier(game)).toBe(2);
    const m = bare();
    m.power.magnet = 5;
    put(m, { kind: 'coin', lane: 0, z0: 8, z1: 8, z: 8, y: 0.95 });
    put(m, { kind: 'coin', lane: 2, z0: 9, z1: 9, z: 9, y: 0.95 });
    run(m, 1);
    expect(m.coins).toBe(2);
    expect(BODY.tall).toBeGreaterThan(BARRIER.bar);
  });

  it('the sky section: the jetpack lifts him over the trains, a road of coins in the air, no gate, a calm landing', () => {
    const game = createRun(11, { warmup: false });
    game.track.list = [];
    put(game, { kind: 'power', lane: 1, z0: 6, z1: 6, z: 6, y: 1, type: 'jetpack' });
    put(game, { kind: 'train', lane: 1, z0: 30, z1: 90, look: 0, moving: 0, awake: false });
    const evs = [];
    run(game, 3, (e) => evs.push(e));
    expect(evs.some((e) => e.type === 'power' && e.power === 'jetpack')).toBe(true);
    expect(isFlying(game)).toBe(true);
    expect(game.y).toBeGreaterThan(POWER.flight - 0.5);
    expect(game.status).toBe('run');
    expect(nextGate(game)).toBe(null);
    const sky = game.track.list.filter((e) => e.sky);
    expect(sky.length).toBeGreaterThan(20);
    expect(game.coins).toBeGreaterThan(3);
    // the flight lasts POWER.jetpack seconds (8 to 12, the founder's range), then he is back on the rails, unhurt
    expect(POWER.jetpack).toBeGreaterThanOrEqual(8);
    expect(POWER.jetpack).toBeLessThanOrEqual(12);
    run(game, POWER.jetpack + 1.5, (e) => evs.push(e));
    expect(isFlying(game)).toBe(false);
    expect(game.status).toBe('run');
    expect(game.y).toBeLessThan(0.2);
    expect(evs.some((e) => e.type === 'crash')).toBe(false);
    // no gate was left under the flight
    expect(evs.some((e) => e.type === 'gateSkip')).toBe(false);
  });

  it('the springs: a high jump lands on a train roof, where a normal jump hits its front', () => {
    const tryJump = (spring) => {
      const game = bare();
      game.power.spring = spring ? 5 : 0;
      put(game, { kind: 'train', lane: 1, z0: 20, z1: 70, look: 0, moving: 0, awake: false });
      const evs = [];
      while (game.status === 'run' && 20 - game.z > game.v * 0.4) for (const e of step(game, DT)) evs.push(e);
      const e = jump(game);
      run(game, 1.6, (x) => evs.push(x));
      return { game, e };
    };
    const high = tryJump(true);
    expect(high.e).toMatchObject({ type: 'jump', high: true });
    expect(high.game.status).toBe('run');
    expect(high.game.y).toBeCloseTo(TRAIN.top, 1);
    const low = tryJump(false);
    expect(low.game.status).not.toBe('run');
  });

  it('the speed rises with time, smoothly, to a cap; the rails get busier', () => {
    expect(speedAt(0)).toBeLessThan(11);
    let prev = speedAt(0);
    for (let d = 400; d <= 12000; d += 400) {
      expect(speedAt(d)).toBeGreaterThan(prev);
      expect(speedAt(d) - prev).toBeLessThan(5);
      prev = speedAt(d);
    }
    expect(speedAt(1e7)).toBeLessThanOrEqual(SPEED.max);
    // a bot run says each new 10 km/h
    const game = createRun(5, { start: 20, bot: true });
    const faster = [];
    run(game, 120, (e) => e.type === 'faster' && faster.push(e.kmh));
    expect(faster.length).toBeGreaterThanOrEqual(3);
    expect(faster).toEqual([...faster].sort((a, b) => a - b));
    // obstacles met per second: more at speed
    const track = createTrack(createRng(4));
    extendTrack(track, 6000, { maths: false });
    const perSecond = (z0, z1) => (track.list.filter((e) => ['train', 'low', 'bar'].includes(e.kind) && e.z0 >= z0 && e.z0 < z1).length * speedAt((z0 + z1) / 2)) / (z1 - z0);
    expect(perSecond(4000, 6000)).toBeGreaterThan(perSecond(0, 2000) * 1.15);
  });

  it('the gates of a 6e ask from the primary and the 6e, never above', () => {
    const asked = [];
    for (const seed of [3, 4, 5]) {
      const game = createRun(seed, { start: 20, bot: true, grade: 6 });
      run(game, 180, (e) => e.type === 'gate' && asked.push(game.lastGate.q.grade));
    }
    expect(asked.length).toBeGreaterThanOrEqual(12);
    expect(asked.every((g) => g === 0 || g === 6)).toBe(true);
  });
});

/** A run on rails kept clear: only the gates decide. `choose(gate, rng)` gives the rail he takes at each gate. */
function gatesOnly(seed, choose, { seconds = 900, start = 20, from = 0, onEvent = () => {} } = {}) {
  const game = createRun(seed, { start, warmup: false });
  game.t = from;
  const rng = createRng(seed + 5);
  let seen = null;
  while (game.status === 'run' && game.t < from + seconds) {
    game.track.list = game.track.list.filter((e) => e.kind === 'gate');
    const gate = nextGate(game);
    if (gate && gate.id !== seen) {
      seen = gate.id;
      game.lane = choose(gate, rng);
      game.fromLane = game.lane;
    }
    for (const e of step(game, DT)) onEvent(e, game);
  }
  return game;
}
/** The rail of a miss: a statement's third rail (ignored), else a number that does not fit. */
const missRail = (gate) => {
  const free = gate.q.values.findIndex((v) => v.empty);
  return free >= 0 ? free : (gate.q.good + 1) % 3;
};
const SEEDS = Array.from({ length: 30 }, (_, k) => 100 + k * 37);
const median = (l) => [...l].sort((a, b) => a - b)[Math.floor(l.length / 2)];

describe('« Les rails de Zéro » — every gate is answered', () => {
  it('a runner who misses or ignores every gate is caught at the third gate after the warm-up, about half a minute', () => {
    const times = SEEDS.map((seed) => {
      const game = gatesOnly(seed, missRail);
      expect(game.status).not.toBe('run');
      expect(game.cause).toBe('caught');
      return game.t - GATES.warmup;
    });
    expect(Math.min(...times)).toBeGreaterThan(17);
    expect(Math.max(...times)).toBeLessThan(42);
    expect(median(times)).toBeGreaterThan(22);
    expect(median(times)).toBeLessThan(35);
  });

  it('a runner who picks a rail without reading is caught in about a minute', () => {
    const times = SEEDS.map((seed) => gatesOnly(seed, (_, rng) => rng.int(0, 2)).t - GATES.warmup);
    expect(median(times)).toBeGreaterThan(30);
    expect(median(times)).toBeLessThan(80);
    expect(times.filter((t) => t > 240).length).toBeLessThanOrEqual(2);
  });

  it('a runner right four times in five: after five minutes the maths alone have not stopped him, as a rule', () => {
    const careful = (gate, rng) => (rng.next() < 0.8 ? gate.q.good : missRail(gate));
    const runs = SEEDS.map((seed) => gatesOnly(seed, careful, { seconds: 300 }));
    const gates = runs.reduce((s, g) => s + resultOf(g).gates, 0);
    const right = runs.reduce((s, g) => s + g.gatesRight, 0);
    expect(right / gates).toBeGreaterThan(0.74);
    expect(runs.filter((g) => g.status === 'run').length).toBeGreaterThanOrEqual(22);
  });

  it('the steps: a miss brings Gaston close and that does not fade; a right gate sends him back; never below none', () => {
    const plan = ['good', 'good', 'miss', 'miss', 'good', 'miss'];
    const seen = [];
    let k = 0;
    const game = gatesOnly(41, (gate) => {
      const p = plan[k] ?? 'good';
      k += 1;
      return p === 'good' ? gate.q.good : missRail(gate);
    }, { from: GATES.warmup, seconds: 120, onEvent: (e, g) => e.type === 'gate' && seen.push([e.ok, guardSteps(g)]) });
    expect(game.status).toBe('run');
    // two right gates bank nothing: one miss is one step, whatever came before; a right one takes ONE back
    expect(seen.slice(0, 7)).toEqual([[true, 0], [true, 0], [false, 1], [false, 2], [true, 1], [false, 2], [true, 1]]);

    // one miss, then a long clean run with no gate at all: he is still there, in sight
    const one = createRun(8, { start: 20, warmup: false });
    one.t = GATES.warmup;
    while (one.gatesWrong + one.gatesIgnored === 0) {
      one.track.list = one.track.list.filter((e) => e.kind === 'gate');
      const g = nextGate(one);
      if (g) one.lane = missRail(g);
      step(one, DT);
    }
    for (let i = 0; i < 60 / DT; i += 1) {
      one.track.list = [];
      step(one, DT);
    }
    expect(guardSteps(one)).toBe(1);
    expect(one.guard.gap).toBeCloseTo(GUARD.held[0], 1);
    expect(one.guard.near).toBe(true);
    // a stumble is a second step on the same counter, and a second miss now is the third: caught
    one.track.list = [];
    const beside = one.lane === 0 ? 1 : one.lane - 1;
    put(one, { kind: 'train', lane: beside, z0: one.z - 5, z1: one.z + 25, look: 0, moving: 0, awake: false });
    steer(one, beside - one.lane);
    run(one, 0.5);
    expect(one.status).toBe('run');
    expect(guardSteps(one)).toBe(2);
    const q = makeQuestion(3, 1, 20, null, 3);
    const z = one.z + 45;
    one.lane = (q.good + 1) % 3;
    put(one, { kind: 'gate', lane: -1, z0: z, z1: z, z, q, passed: false });
    run(one, 4);
    expect(one.cause).toBe('caught');
  });

  it('the first minute is a warm-up: every gate missed, Gaston does not move; a right one still pays', () => {
    const lost = [];
    const game = gatesOnly(23, missRail, { seconds: GATES.warmup - 1, onEvent: (e) => e.type === 'gate' && lost.push(e) });
    expect(lost.length).toBeGreaterThanOrEqual(2);
    expect(game.status).toBe('run');
    expect(guardSteps(game)).toBe(0);
    let coins = null;
    gatesOnly(23, (gate) => gate.q.good, { seconds: 30, onEvent: (e, g) => e.type === 'gate' && (coins = g.coins) });
    expect(coins).toBe(GATE_COINS);
  });

  it('a statement’s third rail is closed by a barrier, and passing it is a miss without a choice', () => {
    let q = null;
    for (let i = 0; !q || q.form !== 'tf'; i += 1) q = makeQuestion(11, i, 20, null, 3);
    // on the track the game builds, every statement has its barrier in the gate, on its third rail, and no other has one
    const track = createTrack(createRng(3));
    let i = 0;
    extendTrack(track, 9000, { question: () => makeQuestion(5, (i += 1), 20, null, 3) });
    const gates = track.list.filter((e) => e.kind === 'gate');
    expect(gates.length).toBeGreaterThan(20);
    for (const g of gates) {
      const own = track.list.filter((e) => e.gate === g.id);
      expect(own.map((e) => e.lane)).toEqual(g.q.form === 'tf' ? [g.q.values.findIndex((v) => v.empty)] : []);
      expect(own.every((e) => ['low', 'bar'].includes(e.kind) && e.z0 > g.z && e.z0 < g.z + 1)).toBe(true);
    }
    // jumped or not, he chose nothing
    const free = q.values.findIndex((x) => x.empty);
    const game = bare();
    game.lane = free;
    game.fromLane = free;
    game.x = laneX(free);
    put(game, { kind: 'gate', lane: -1, z0: 12, z1: 12, z: 12, q, passed: false });
    put(game, { kind: 'low', lane: free, z0: 12.6, z1: 12.95, gate: 99 });
    const evs = [];
    while (game.z < 9) step(game, DT);
    jump(game);
    run(game, 1, (e) => evs.push(e));
    expect(game.status).toBe('run');
    expect(evs.find((e) => e.type === 'gate')).toMatchObject({ ok: false, ignored: true });
    // no trick is paid for jumping the question
    expect(evs.some((e) => e.type === 'trick')).toBe(false);
    const r = resultOf(game);
    expect([r.hits, r.wrong, r.ignored, r.gates]).toEqual([0, 0, 1, 1]);
    expect(r.misses).toEqual([{ q, lane: null, why: null }]);
  });

  it('time to read: the sign is up 5 s before its gate, 7 s for a long question, at every speed, one sign at a time', () => {
    const waits = { short: [], long: [] };
    for (const seed of [2, 9, 31, 77]) {
      let shown = null;
      const game = createRun(seed, { start: 20, bot: true });
      for (let k = 0; k < 400 / DT && game.status === 'run'; k += 1) {
        const flew = isFlying(game);
        for (const e of step(game, DT)) {
          if (e.type === 'gate' && shown) waits[shown.long ? 'long' : 'short'].push(game.t - shown.t);
        }
        const gate = nextGate(game);
        if (!gate) shown = null;
        else if (shown?.id !== gate.id) shown = { id: gate.id, t: game.t, long: isLong(gate.q), flew };
      }
      expect(game.v).toBeGreaterThan(SPEED.max * 0.9);
    }
    expect(waits.short.length).toBeGreaterThan(40);
    expect(waits.long.length).toBeGreaterThan(40);
    expect(Math.min(...waits.short)).toBeGreaterThanOrEqual(GATES.read - 0.05);
    expect(Math.min(...waits.long)).toBeGreaterThanOrEqual(GATES.readLong - 0.05);
  });

  it('a clear approach: for three seconds before a gate, no obstacle on any rail, trains that move included', () => {
    for (const seed of [2, 9, 31, 77, 140]) {
      const game = createRun(seed, { start: 20, bot: true });
      for (let k = 0; k < 300 / DT; k += 1) {
        step(game, DT);
        if (k % 6 !== 0) continue;
        const gate = nextGate(game);
        if (!gate || gate.z - game.z > game.v * (GATES.clear - 0.4)) continue;
        const inTheWay = game.track.list.filter((e) => ['train', 'ramp', 'low', 'bar'].includes(e.kind) && e.gate !== gate.id && e.z1 > game.z + 1 && e.z0 < gate.z);
        expect(inTheWay.map((e) => `${e.kind} ${Math.round(e.z0 - gate.z)} m`), `seed ${seed} at ${Math.round(game.z)} m`).toEqual([]);
      }
    }
  });

  it('two misses among the last three gates: easier questions at once, within what the server allows', () => {
    const home = posOf(20);
    const at = [];
    const game = createRun(19, { start: home, warmup: false });
    const plan = ['miss', 'good', 'miss'];
    while (at.length < 3) {
      game.track.list = game.track.list.filter((e) => e.kind === 'gate');
      const gate = nextGate(game);
      if (gate) game.lane = plan[at.length] === 'good' ? gate.q.good : missRail(gate);
      for (const e of step(game, DT)) if (e.type === 'gate') at.push(game.pos);
    }
    expect(at).toEqual([home, home, home - 3]);
    // the gates whose sign was not up yet already ask at the new level
    const later = game.track.list.filter((e) => e.kind === 'gate' && !e.passed && e !== nextGate(game));
    for (const g of later) expect(g.q.level).toBe(19);

    for (const seed of SEEDS.slice(0, 8)) {
      const r = resultOf(gatesOnly(seed, missRail, { start: home, seconds: 300 }));
      expect(r.position).toBeGreaterThanOrEqual(Math.max(0, home - 6 - 3 * r.round));
      expect(r.position).toBeLessThanOrEqual(r.peak);
      // the server counts at most one round for five seconds of game
      expect(r.round).toBeLessThanOrEqual(Math.floor((r.gates * 8) / 5));
    }
  });
});
