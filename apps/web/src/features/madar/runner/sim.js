/**
 * « Les rails de Zéro » — THE RUN (pure: no DOM, no clock; the board calls `step(game, dt)` every frame).
 *
 * Zéro runs along +z on three rails. The student changes rail (one press = one rail: the steering never sticks), jumps,
 * rolls. Parked trains block a rail unless a ramp leads onto their roof; a train coming the other way runs at him; a
 * low barrier is jumped, a high board is rolled under. A bump on a train's SIDE (a lane change into it) is a stumble:
 * Gaston the guard catches up (constants.js › GUARD) — a stumble while he is close and Zéro is caught, as a hit from the
 * front stops him. EVERY GATE IS ANSWERED: a gate missed, or ignored, is a step for Gaston too, and that one only a
 * right gate takes back (`guardStep`). One free « Continuer » per run. The speed rises with the distance (constants.js › SPEED); the
 * jetpack is a SKY SECTION (up, coins in the air, a glide down onto rails cleared for the landing).
 *
 * Score sent to the server = the DISTANCE (metres): constants.js says why it always fits the server's bound. The
 * points (distance × multiplier, coins, tricks) and the coins are the run's own, kept on the device (store.js).
 *
 * The maths gates (rules.js): their level is the student's position in this game (the server's), adapted every three
 * gates by `sniper/adapt.js` exactly like the other maths games. Two misses among the last three gates close the round
 * at once and take a whole level off: one round, three positions at most, what the server allows for a round
 * (config/madar.php › odd.max_drop_per_round) — so its checks of `position`, `peak` and the rounds hold.
 */
import { createRng } from '../engine/rng';
import { adaptStep, warmStart } from '../sniper/adapt';
import { levelOfPos } from '../sniper/levels';
import {
  AHEAD, BARRIER, BODY, COMBO_WINDOW, CONTINUES, GATES, GATE_COINS, GATES_PER_ROUND, GRACE, LANES, LANE_W, MATHS_ON, MULT_MAX,
  GUARD, POWER, SPEED, TRAIN, laneX, speedAt,
} from './constants';
import { isLong, makeQuestion, whyNot } from './rules';
import { WAKE, clearObstacles, createTrack, cullTrack, dealGate, extendTrack } from './track';

const SUB = 1 / 120;
const CAM_BACK = 7;
/** How far ahead a gate's sign is shown: the time to read it, at the speed he will have there. */
const signAhead = (gate) => Math.max(GATES.signMin, speedAt(gate.z) * (gate.q && isLong(gate.q) ? GATES.readLong : GATES.read));

export function createRun(seed = 1, { start = 0, autopilot = false, bot = false, maths = MATHS_ON, warmup = true, grade = 3 } = {}) {
  const home = Math.max(0, Math.round(start));
  const pos = warmup && !autopilot ? warmStart(home) : home;
  const game = {
    seed,
    autopilot,
    /** the autopilot drives, but he can crash (the tests, the walk) */
    bot,
    maths,
    t: 0,
    z: 0,
    v: speedAt(0),
    lane: 1,
    fromLane: 1,
    x: 0,
    y: 0,
    vy: 0,
    air: false,
    airT: 0,
    rolling: 0,
    rollQueued: false,
    jumpBuffer: 0,
    phase: 0,
    status: 'run',
    downT: 0,
    stumbleT: 0,
    /**
     * Gaston the guard: metres behind Zéro, his own x and y (he follows with a lag), close or not. His steps: `alert`
     * (a stumble, it fades after `alertT` seconds of clean running) and `held` (gates, they never fade).
     */
    guard: { gap: GUARD.start, x: 0, y: 0, near: true, alert: false, alertT: 0, held: 0, fleeT: 0, cause: null },
    /** the speed's steps already announced (every 10 km/h) */
    kmh: Math.floor((speedAt(0) * 3.6) / 10),
    landingCleared: false,
    grace: 0,
    continuesLeft: CONTINUES,
    // what the run gathers
    coins: 0,
    points: 0,
    multStep: 0,
    combo: 0,
    comboT: -99,
    bestCombo: 0,
    tricks: 0,
    power: { magnet: 0, jetpack: 0, double: 0, spring: 0 },
    // the maths
    /** the student's grade (rules.js › GRADES): the gates ask 90 % below it, 10 % at it */
    grade,
    home,
    pos,
    peak: pos,
    rounds: 0,
    round: { n: 0, faults: 0 },
    prevBad: false,
    gatesRight: 0,
    gatesWrong: 0,
    gatesIgnored: 0,
    /** the last gates, 1 for a miss (the level drops at once on two among three) */
    recent: [],
    /** each gate missed, for the end screen: { q, lane, why } (lane and why null: he chose nothing) */
    misses: [],
    qIndex: 0,
    prevFamily: null,
    lastGate: null,
    lastChange: null,
    track: null,
    aiCool: 0,
    milestone: 0,
  };
  game.track = createTrack(createRng(seed));
  extend(game);
  return game;
}

const level = (game) => levelOfPos(game.pos);

function ask(game) {
  const q = makeQuestion(game.seed, game.qIndex, level(game), game.prevFamily, game.grade);
  game.qIndex += 1;
  game.prevFamily = q.family;
  return q;
}

function extend(game) {
  extendTrack(game.track, game.z + AHEAD, {
    // up in the sky there is no gate: the rules wait for the landing
    maths: game.maths && !isFlying(game),
    question: () => ask(game),
  });
}

export const multiplier = (game) => (1 + game.multStep) * (game.power.double > 0 ? 2 : 1);
export const isFlying = (game) => game.power.jetpack > 0;
/** The flight's height now: up, then the glide down in its last seconds. */
const flightHeight = (game) => POWER.flight * Math.min(1, game.power.jetpack / POWER.descent);
/** The rail Zéro is over (the nearest to his x). */
export const laneOf = (x) => Math.max(0, Math.min(LANES - 1, Math.round(x / LANE_W) + 1));

/** The next gate ahead (its sign is up when it is near enough). */
export function nextGate(game) {
  if (isFlying(game)) return null;
  let best = null;
  for (const e of game.track.list) if (e.kind === 'gate' && !e.passed && e.z >= game.z - 0.5 && (!best || e.z < best.z)) best = e;
  return best && best.z - game.z <= signAhead(best) ? best : null;
}

// ── the player's gestures ────────────────────────────────────────────────────

/** One rail left (−1) or right (+1). Bumping a train's side sends him back (sim step). */
export function steer(game, dir) {
  if (game.status !== 'run') return null;
  const to = Math.max(0, Math.min(LANES - 1, game.lane + dir));
  if (to === game.lane) return { type: 'edge', dir };
  game.fromLane = game.lane;
  game.lane = to;
  const events = [{ type: 'steer', dir }];
  // a near miss: the rail he leaves had something right in front of him
  if (!isFlying(game)) {
    const reach = game.v * 0.42;
    for (const e of game.track.list) {
      if (e.lane !== game.fromLane || !['train', 'low', 'bar'].includes(e.kind) || e.gate) continue;
      const dz = e.z0 - game.z;
      if (dz <= 0.4 || dz > reach) continue;
      if (e.kind === 'train' && game.y >= TRAIN.top - 0.4) continue;
      events.push(trick(game, 'near'));
      break;
    }
  }
  return events;
}

export function jump(game) {
  if (game.status !== 'run' || isFlying(game)) return null;
  if (game.air && game.airT > 0.1) {
    game.jumpBuffer = 0.14;
    return null;
  }
  const high = game.power.spring > 0;
  game.vy = high ? BODY.springJump : BODY.jump;
  game.air = true;
  game.airT = 0.11;
  game.rolling = 0;
  game.rollQueued = false;
  return { type: 'jump', high };
}

export function roll(game) {
  if (game.status !== 'run' || isFlying(game)) return null;
  if (game.air) {
    game.vy = Math.min(game.vy, BODY.slam);
    game.rollQueued = true;
    game.jumpBuffer = 0;
    return { type: 'slam' };
  }
  game.rolling = BODY.roll;
  return { type: 'roll' };
}

/** « Continuer » after a crash: the rails ahead are cleared, a moment without hits. */
export function revive(game) {
  if (game.status !== 'crashed' || game.continuesLeft <= 0) return false;
  game.continuesLeft -= 1;
  clearObstacles(game.track, game.z - 6, game.z + 60);
  game.status = 'run';
  game.downT = 0;
  game.y = 0;
  game.vy = 0;
  game.air = false;
  game.rolling = 0;
  game.x = laneX(game.lane);
  game.fromLane = game.lane;
  game.grace = GRACE;
  game.combo = 0;
  // the guard is back on his heels, a little behind: he falls back again if the run is clean
  game.guard.gap = Math.max(game.guard.gap, GUARD.revive);
  game.guard.alert = false;
  game.guard.held = 0;
  return true;
}

/** The run is over (no « Continuer » left, or the student ends it). */
export function giveUp(game) {
  if (game.status === 'crashed' || game.status === 'down') game.status = 'over';
}

// ── the world ────────────────────────────────────────────────────────────────

function trick(game, kind) {
  game.combo = game.t - game.comboT <= COMBO_WINDOW ? game.combo + 1 : 1;
  game.comboT = game.t;
  game.bestCombo = Math.max(game.bestCombo, game.combo);
  game.tricks += 1;
  game.points += 20 * game.combo * multiplier(game);
  return { type: 'trick', kind, combo: game.combo };
}

/** The ground under Zéro: rails (0), a ramp, a roof he is above. */
export function groundAt(game) {
  let g = 0;
  const lane = laneOf(game.x);
  if (Math.abs(game.x - laneX(lane)) > TRAIN.half + 0.1) return 0;
  for (const e of game.track.list) {
    if (e.lane !== lane) continue;
    if (e.kind === 'ramp' && game.z >= e.z0 && game.z <= e.z1) {
      const h = (TRAIN.top * (game.z - e.z0)) / (e.z1 - e.z0);
      if (h <= game.y + 0.75) g = Math.max(g, h);
    } else if (e.kind === 'train' && game.z >= e.z0 - 0.2 && game.z <= e.z1 + 0.25) {
      if (TRAIN.top <= game.y + 0.75) g = Math.max(g, TRAIN.top);
    }
  }
  return g;
}

function crash(game, cause, events) {
  if (game.autopilot) return;
  game.status = 'down';
  game.downT = 0;
  game.cause = cause;
  game.rolling = 0;
  events.push({ type: 'crash', cause });
}

function stumble(game, events) {
  if (game.autopilot) return;
  // back to the rail he came from
  game.lane = game.fromLane;
  game.stumbleT = 0.6;
  if (guardStep(game, 1, 'stumble', events)) return;
  game.combo = 0;
  game.guard.gap = Math.min(game.guard.gap, GUARD.catch);
  events.push({ type: 'bump' });
}

/** How many steps Gaston has made toward him (constants.js › GUARD). */
export const guardSteps = (game) => game.guard.held + (game.guard.alert ? 1 : 0);

/**
 * THE ONE COUNTER: a stumble, a gate missed or ignored bring Gaston one step closer (+1); a right gate sends him back
 * one (−1, never below none: a right answer banks nothing for later). Returns true when Zéro is caught.
 *   cause: 'stumble' | 'wrong' | 'ignored' | 'right'
 */
function guardStep(game, dir, cause, events) {
  const g = game.guard;
  if (game.autopilot) return false;
  g.cause = cause;
  if (dir < 0) {
    if (guardSteps(game) === 0) return false;
    // a gate's step first: a stumble's fades by itself
    if (g.held > 0) g.held -= 1;
    else g.alert = false;
    g.fleeT = GUARD.fleeFor;
    return false;
  }
  // the last step, or a second stumble while he is still on his heels
  const again = cause === 'stumble' && g.alert;
  if ((again || guardSteps(game) + 1 >= GUARD.caught) && game.grace <= 0) {
    crash(game, 'caught', events);
    return true;
  }
  g.fleeT = 0;
  if (cause === 'stumble') {
    g.alert = true;
    g.alertT = 0;
  } else g.held = Math.min(GUARD.caught - 1, g.held + 1);
  return false;
}

/** Gaston follows: closer after a step, farther while Zéro runs clean; he comes for Zéro when he falls. */
function moveGuard(game, dt, events) {
  const g = game.guard;
  if (game.status === 'down') g.gap = Math.max(1.5, g.gap - 9 * dt);
  else if (game.status === 'run') {
    // up in the sky Zéro leaves him far behind; on the rails he loses ground slowly (not while Zéro stumbles)
    const flying = isFlying(game);
    const back = flying ? 3 : game.stumbleT > 0 ? -2 : g.fleeT > 0 ? GUARD.flee : GUARD.back;
    if (g.fleeT > 0) g.fleeT -= dt;
    // a gate's step does not fade: he comes up to his heels and stays there
    const most = g.held > 0 && !flying ? GUARD.held[g.held - 1] : GUARD.gone + 2;
    g.gap = g.gap > most ? Math.max(most, g.gap - GUARD.rush * dt) : Math.max(GUARD.catch, Math.min(most, g.gap + back * dt));
    // a stumble is forgotten after the time he takes to fall out of sight
    if (g.alert && game.stumbleT <= 0) {
      g.alertT += dt;
      if (g.alertT > (GUARD.close - GUARD.catch) / GUARD.back) g.alert = false;
    }
  }
  g.x += (game.x - g.x) * (1 - Math.exp(-dt * 3.5));
  g.y += ((isFlying(game) ? 0 : game.y) - g.y) * (1 - Math.exp(-dt * 5));
  const near = g.gap < GUARD.close;
  if (near !== g.near) {
    g.near = near;
    // out of sight, he forgets the stumble
    if (!near) g.alert = false;
    events.push({ type: near ? 'guard' : 'guardLost', cause: g.cause });
  }
}

function judgeGate(game, gate, events) {
  gate.passed = true;
  if (!gate.q) return;
  // the track leaves no gate under a flight (pick): nothing to answer up there
  if (isFlying(game)) {
    gate.skipped = true;
    events.push({ type: 'gateSkip' });
    return;
  }
  const lane = laneOf(game.x);
  // over the gate, or by a statement's third rail (its barrier): he chose nothing, and that is a miss
  const ignored = game.y > TRAIN.top + 1.2 || Boolean(gate.q.values[lane].empty);
  const ok = !ignored && gate.q.values[lane].ok;
  gate.ok = ok;
  gate.ignored = ignored;
  if (!ignored) gate.lane = lane;
  if (ok) {
    game.gatesRight += 1;
    game.multStep = Math.min(MULT_MAX - 1, game.multStep + 1);
    game.coins += GATE_COINS;
    game.points += 100 * multiplier(game);
  } else {
    if (ignored) game.gatesIgnored += 1;
    else game.gatesWrong += 1;
    game.multStep = Math.max(0, game.multStep - 1);
    game.round.faults += 1;
  }
  game.round.n += 1;
  const why = ok || ignored ? null : whyNot(gate.q, lane);
  if (!ok) game.misses.push({ q: gate.q, lane: ignored ? null : lane, why });
  game.lastGate = { q: gate.q, lane: ignored ? null : lane, ok, ignored, why, at: game.t, id: gate.id };
  events.push({ type: 'gate', ok, ignored, lane, mult: multiplier(game) });
  adapt(game, ok, events);
  // the first minute is a warm-up: the gates pay, Gaston does not move
  if (game.t >= GATES.warmup) guardStep(game, ok ? -1 : 1, ok ? 'right' : ignored ? 'ignored' : 'wrong', events);
}

/** The level of the questions: every three gates, or at once on two misses among the last three. */
function adapt(game, ok, events) {
  game.recent = [...game.recent, ok ? 0 : 1].slice(-GATES.window);
  const struggling = game.recent.filter(Boolean).length >= GATES.misses;
  if (!struggling && game.round.n < GATES_PER_ROUND) return;
  const faults = struggling ? GATES.misses : game.round.faults;
  const res = adaptStep(game.pos, { perfect: faults === 0, faults }, struggling || game.prevBad, game.home);
  game.pos = res.pos;
  game.prevBad = res.bad;
  game.peak = Math.max(game.peak, game.pos);
  game.rounds += 1;
  game.round = { n: 0, faults: 0 };
  if (res.change !== 'same') game.lastChange = { kind: res.change, id: game.rounds };
  events.push({ type: 'round', change: res.change });
  if (!struggling) return;
  game.recent = [];
  // the gates already built, whose sign he has not seen, ask an easier question
  for (const e of game.track.list.filter((x) => x.kind === 'gate' && !x.passed && x.z - game.z > signAhead(x))) dealGate(game.track, e, ask(game));
}

function pick(game, e, events) {
  e.taken = true;
  if (e.kind === 'coin') {
    game.coins += 1;
    game.points += 5 * multiplier(game);
    game.coinChain = game.t - (game.coinT ?? -9) < 0.5 ? (game.coinChain ?? 0) + 1 : 0;
    game.coinT = game.t;
    events.push({ type: 'coin', n: game.coinChain });
  } else {
    game.power[e.type] = POWER[e.type];
    if (e.type === 'jetpack') {
      game.rolling = 0;
      game.landingCleared = false;
      // a SKY SECTION: a road of coins in the air that changes rail (he steers up there), until the glide down
      const flightLen = (POWER.jetpack - POWER.descent) * game.v;
      const rng = game.track.rng;
      let lane = game.lane;
      let run = 0;
      for (let zz = game.z + 14; zz < game.z + flightLen - 6; zz += 2.4) {
        run += 1;
        if (run > 7 && rng.chance(0.16)) {
          lane = lane === 1 ? (rng.chance(0.5) ? 0 : 2) : 1;
          run = 0;
        }
        const wave = Math.sin(zz * 0.21) * 0.5;
        game.track.list.push({ id: `sky${zz}`, kind: 'coin', lane, z0: zz, z1: zz, z: zz, y: POWER.flight + 0.9 + wave, sky: true });
      }
      // no maths gate under the flight, nor so soon after the landing that its sign could not be read
      const fast = speedAt(game.z + POWER.jetpack * SPEED.max);
      const clearTo = game.z + POWER.jetpack * fast + Math.max(GATES.signMin, GATES.readLong * fast);
      game.track.list = game.track.list.filter((x) => !((x.kind === 'gate' || x.gate) && x.z0 < clearTo + 1));
    }
    events.push({ type: 'power', power: e.type });
  }
}

/** The autopilot (the lobby's world, and the walks): reads the rails ahead and acts like a careful student. */
function autopilot(game) {
  if (game.aiCool > 0 || game.status !== 'run') return;
  const look = Math.max(26, game.v * 1.7);
  const threats = [[], [], []];
  for (const e of game.track.list) {
    if (e.lane < 0 || e.taken) continue;
    const dz = e.z0 - game.z;
    if (e.z1 < game.z - 0.5 || dz > look) continue;
    if (['train', 'low', 'bar', 'ramp'].includes(e.kind)) threats[e.lane].push({ e, dz });
  }
  threats.forEach((l) => l.sort((a, b) => a.dz - b.dz));
  const blocked = (lane) => {
    for (const { e, dz } of threats[lane]) {
      if (e.kind === 'ramp') return false;
      if (e.kind === 'train' && game.y < TRAIN.top - 0.4) return Math.max(0.01, dz);
      if (e.kind === 'train' && e.moving) return dz;
    }
    return false;
  };
  const here = game.lane;
  // 1. what is right in front of him on his rail: jump it or roll under it
  for (const { e, dz } of threats[here]) {
    if (dz <= 0) continue;
    if (e.kind === 'low' && !game.air && dz < game.v * 0.3 + 0.8) {
      jump(game);
      game.aiCool = 0.2;
      return;
    }
    if (e.kind === 'bar' && !game.air && game.rolling <= 0.05 && dz < game.v * 0.28 + 0.6) {
      roll(game);
      game.aiCool = 0.2;
      return;
    }
    if (e.kind === 'low' || e.kind === 'bar') break;
  }
  // a rail is safe to step onto when nothing stands in its first metres
  const clearNow = (lane) => threats[lane].every(({ e, dz }) => e.kind === 'ramp' || dz > game.v * 0.55 + 2 || (e.kind === 'train' && game.y >= TRAIN.top - 0.4 && !e.moving));
  const gate = nextGate(game);
  if (gate && gate.q && gate.z - game.z < 60 && !isFlying(game)) {
    const want = gate.q.good;
    const to = here + Math.sign(want - here);
    // a train on that rail AFTER the gate does not matter yet: he leaves the rail once through the gate
    const b = blocked(to);
    if (want !== here && (b === false || b > gate.z - game.z + 3) && clearNow(to)) {
      steer(game, to - here);
      game.aiCool = 0.25;
      return;
    }
  }
  // on the gate's right rail with the block beyond the gate: through the gate first
  const holdForGate = gate?.q && gate.q.good === here && blocked(here) !== false && blocked(here) > gate.z - game.z + 3;
  if (blocked(here) !== false && !isFlying(game) && !holdForGate) {
    // the best rail (free, or blocked the furthest), reached one step at a time through a rail clear right now
    const score = (l) => (blocked(l) === false ? 1e3 : blocked(l));
    const best = [0, 1, 2].filter((l) => l !== here).sort((a, b) => score(b) - score(a) || Math.abs(a - here) - Math.abs(b - here))[0];
    const to = here + Math.sign(best - here);
    if (score(best) > score(here) && clearNow(to)) {
      steer(game, to - here);
      game.aiCool = 0.18;
    }
  }
}

function sub(game, dt, events) {
  game.t += dt;
  if (game.status === 'down') {
    moveGuard(game, dt, events);
    game.downT += dt;
    game.v = Math.max(0, game.v - 40 * dt);
    game.z += game.v * dt * 0.4;
    if (game.air || game.y > 0) {
      game.vy -= BODY.gravity * dt;
      game.y = Math.max(groundAt(game), game.y + game.vy * dt);
    }
    if (game.downT >= 1.05) {
      game.status = game.continuesLeft > 0 ? 'crashed' : 'over';
      events.push({ type: game.status });
    }
    return;
  }
  if (game.status !== 'run') return;

  if (game.autopilot || game.bot) {
    game.aiCool -= dt;
    autopilot(game);
  }

  const zPrev = game.z;
  const xPrev = game.x;
  const slow = game.stumbleT > 0 ? 0.78 : 1;
  game.v = speedAt(game.z) * slow;
  game.z += game.v * dt;
  // the run cycle of the drawing (no footstep sound: the founder found it « annoying », 2026-12-10)
  game.phase += (game.v * dt) / 1.7;
  // the speed, said every 10 km/h
  const kmh = Math.floor((speedAt(game.z) * 3.6) / 10);
  if (kmh > game.kmh) {
    game.kmh = kmh;
    events.push({ type: 'faster', kmh: kmh * 10 });
  }
  moveGuard(game, dt, events);
  if (game.stumbleT > 0) game.stumbleT -= dt;
  if (game.grace > 0) game.grace -= dt;

  // across: a quick, smooth slide to the rail
  const tx = laneX(game.lane);
  game.x += (tx - game.x) * (1 - Math.exp(-dt / (BODY.shift / 3.2)));
  if (Math.abs(tx - game.x) < 0.02) game.x = tx;

  // up and down
  if (isFlying(game)) {
    // the glide down: the rails under the landing are cleared once, so he lands on an empty stretch
    if (game.power.jetpack <= POWER.descent + 0.4 && !game.landingCleared) {
      game.landingCleared = true;
      clearObstacles(game.track, game.z - 2, game.z + game.v * (POWER.descent + 1.6) + 6);
    }
    game.y += (flightHeight(game) - game.y) * (1 - Math.exp(-dt * 3.2));
    game.vy = 0;
    game.air = true;
  } else {
    game.vy -= BODY.gravity * dt;
    game.y += game.vy * dt;
    const g = groundAt(game);
    if (game.y <= g) {
      const fell = game.air && game.vy < -6;
      game.y = g;
      game.vy = 0;
      if (game.air) {
        game.air = false;
        if (fell) events.push({ type: 'land', onRoof: g > 1 });
        if (game.rollQueued) {
          game.rolling = BODY.roll;
          game.rollQueued = false;
          events.push({ type: 'roll' });
        }
        if (game.jumpBuffer > 0) {
          game.jumpBuffer = 0;
          const e = jump(game);
          if (e) events.push(e);
        }
      }
    } else if (game.y > g + 0.05) {
      if (!game.air) game.airT = 0;
      game.air = true;
    }
  }
  if (game.air) game.airT += dt;
  if (game.jumpBuffer > 0) game.jumpBuffer -= dt;
  if (game.rolling > 0) game.rolling = Math.max(0, game.rolling - dt);

  // powers run out
  for (const k of ['magnet', 'jetpack', 'double', 'spring']) {
    if (game.power[k] > 0) {
      game.power[k] = Math.max(0, game.power[k] - dt);
      if (game.power[k] === 0) {
        events.push({ type: 'powerEnd', power: k });
        if (k === 'jetpack') game.grace = Math.max(game.grace, 1.4);
      }
    }
  }

  game.points += game.v * dt * multiplier(game);
  if (Math.floor(game.z / 500) > game.milestone) {
    game.milestone = Math.floor(game.z / 500);
    events.push({ type: 'milestone', m: game.milestone * 500 });
  }

  // what is around him
  const head = game.y + (game.rolling > 0 ? BODY.low : BODY.tall);
  const flying = isFlying(game);
  const magnet = game.power.magnet > 0;
  for (const e of game.track.list) {
    if (e.taken) continue;
    if (e.kind === 'train' && e.moving) {
      if (!e.awake && e.z0 - game.z < WAKE) {
        e.awake = true;
        events.push({ type: 'horn', lane: e.lane });
      }
      if (e.awake) {
        e.z0 -= e.moving * dt;
        e.z1 -= e.moving * dt;
      }
    }
    if (e.z0 - game.z > 30 || e.z1 < game.z - 2) continue;

    if (e.kind === 'coin' || e.kind === 'power') {
      const dx = Math.abs(laneX(e.lane) - game.x);
      const dy = Math.abs(e.y - (game.y + 0.9));
      const dz = e.z - game.z;
      if (magnet && e.kind === 'coin' && dz < 16 && dz > -1 && !e.pull) e.pull = true;
      if (e.pull) {
        // flies to him
        e.z += (game.z + 0.6 - e.z) * Math.min(1, dt * 9) + game.v * dt;
        e.z0 = e.z;
        e.z1 = e.z;
        e.pullX = (e.pullX ?? laneX(e.lane)) + (game.x - (e.pullX ?? laneX(e.lane))) * Math.min(1, dt * 9);
        e.y += (game.y + 0.9 - e.y) * Math.min(1, dt * 9);
        if (Math.abs(e.z - game.z) < 1.2 && Math.abs(e.pullX - game.x) < 0.6) pick(game, e, events);
      } else if (Math.abs(dz) < 0.9 && dx < 0.95 && dy < 1.25) pick(game, e, events);
      continue;
    }
    if (e.kind === 'gate') {
      if (!e.passed && zPrev < e.z && game.z >= e.z) judgeGate(game, e, events);
      // the step that catches him: nothing else happens in this instant
      if (game.status !== 'run') return;
      continue;
    }
    if (flying || e.kind === 'ramp') continue;

    const laneXe = laneX(e.lane);
    const halfW = e.kind === 'train' ? TRAIN.half : 0.95;
    const overX = Math.abs(game.x - laneXe) < halfW + BODY.half - 0.08;
    const overXPrev = Math.abs(xPrev - laneXe) < halfW + BODY.half - 0.08;
    const zFrontPrev = e.kind === 'train' && e.awake ? e.z0 + e.moving * dt : e.z0;
    const wasBefore = zPrev + 0.3 <= zFrontPrev;
    const overZ = game.z + 0.3 > e.z0 && game.z - 0.3 < e.z1;

    if (e.kind === 'train') {
      if (overZ && overX && game.y < TRAIN.top - 0.45 && game.grace <= 0) {
        if (wasBefore) {
          // into its front
          crash(game, e.moving ? 'oncoming' : 'train', events);
          return;
        }
        if (!overXPrev) {
          // stepped into its side: back to his rail, a stumble
          stumble(game, events);
          if (game.status !== 'run') return;
        }
      }
      // passed beside it: a near miss when he is right next to it
      if (!e.nearDone && e.lane !== laneOf(game.x) && zPrev < e.z0 + 0.3 && game.z >= e.z0 && Math.abs(game.x - laneXe) < TRAIN.half + BODY.half + 0.5 && e.moving) {
        e.nearDone = true;
        events.push(trick(game, 'near'));
      }
      continue;
    }
    // barriers: only from the front
    if (!overX) continue;
    if (e.kind === 'low') {
      if (overZ && game.y < BARRIER.low - 0.05 && wasBefore && game.grace <= 0) {
        crash(game, 'low', events);
        return;
      }
      if (!e.done && game.z > e.z1 && zPrev <= e.z1) {
        e.done = true;
        if (game.air && !e.gate) events.push(trick(game, 'jump'));
      }
    } else if (e.kind === 'bar') {
      if (overZ && head > BARRIER.bar + 0.02 && game.y < BARRIER.barTop && wasBefore && game.grace <= 0) {
        crash(game, 'bar', events);
        return;
      }
      if (!e.done && game.z > e.z1 && zPrev <= e.z1) {
        e.done = true;
        if (game.rolling > 0 && !e.gate) events.push(trick(game, 'roll'));
      }
    }
  }
}

/** Advance the run by `dt` seconds; returns what happened (for the sound, the screen). */
export function step(game, dt) {
  const events = [];
  let left = Math.min(0.1, Math.max(0, dt));
  while (left > 1e-6) {
    const h = Math.min(SUB, left);
    sub(game, h, events);
    left -= h;
  }
  game.track.list = game.track.list.filter((e) => !e.taken);
  cullTrack(game.track, game.z - CAM_BACK - 2);
  extend(game);
  return events;
}

/** What the page sends and shows at the end. `score` is the distance (constants.js: the server's bound). */
export function resultOf(game) {
  const gates = game.gatesRight + game.gatesWrong + game.gatesIgnored;
  return {
    score: Math.floor(game.z),
    distance: Math.floor(game.z),
    hits: game.gatesRight,
    wrong: game.gatesWrong,
    ignored: game.gatesIgnored,
    gates,
    misses: game.misses,
    round: game.rounds,
    start: game.home,
    position: game.pos,
    peak: game.peak,
    coins: game.coins,
    points: Math.floor(game.points),
    bestCombo: game.bestCombo,
    bestStreak: game.bestCombo,
    accuracy: gates > 0 ? game.gatesRight / gates : null,
  };
}

export const CAMERA_BACK = CAM_BACK;
