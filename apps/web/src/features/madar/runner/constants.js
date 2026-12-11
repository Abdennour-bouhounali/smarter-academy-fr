/**
 * « Les rails de Zéro » (the server's game `odd`, MADAR_GAME.md §16ter) — the numbers of the run.
 *
 * Units: metres and seconds. The track runs along +z; the three lanes are x = −LANE_W, 0, +LANE_W; y is up.
 *
 * THE SERVER'S BOUND (config/madar.php › odd, OddScoring.php — unchanged): the score a run may claim grows by at least
 * 4 × 10 points a second (`min_puzzle_ms` 1 s, `max_multiplier` 4, `points_base` 10). The score sent is the DISTANCE in
 * metres, and the run never goes faster than `SPEED.max` (26 m/s): a whole run always fits the bound, whatever its
 * length (sim.test.js checks it against the mirror below). The in-game points (multiplier, coins) stay on the device.
 */
export const LANES = 3;
export const LANE_W = 2.2;
export const laneX = (lane) => (lane - 1) * LANE_W;

/** The maths gates: ON. The founder may switch them off later (the run is then pure play). */
export const MATHS_ON = true;

/**
 * The run starts calm and speeds up the longer Zéro lasts (founder, 2026-12-10: « the robot must speed up with time »):
 * a smooth curve with a cap, 10,5 m/s (38 km/h) at the start, about 18 after 1 500 m, 26 (94 km/h) at most. The time
 * between two patterns of the track shrinks with it (track.js › gapAt): the rails get busier as he goes faster.
 */
export const SPEED = Object.freeze({
  start: 10.5,
  max: 26,
  /** metres over which the speed climbs most of the way from `start` to `max` */
  ramp: 2400,
});
/** The speed (m/s) after `d` metres. */
export const speedAt = (d) => SPEED.start + (SPEED.max - SPEED.start) * (1 - Math.exp(-Math.max(0, d) / SPEED.ramp));

export const BODY = Object.freeze({
  /** half width of Zéro's body (m) */
  half: 0.34,
  /** height standing, rolling */
  tall: 1.55,
  low: 0.72,
  /** a lane change: the time (s) of the slide from one rail to the next */
  shift: 0.17,
  gravity: 34,
  /** the jump's first speed: apex ≈ v² / 2g ≈ 1.95 m, about 0.68 s in the air */
  jump: 11.5,
  /** with the springs on: apex ≈ 3.3 m, high enough to land on a train's roof (3.05 m) */
  springJump: 15,
  /** ↓ in the air: down at once */
  slam: -22,
  roll: 0.62,
});

export const TRAIN = Object.freeze({ half: 0.98, top: 3.05, car: 11.5, joint: 0.7 });
export const RAMP = Object.freeze({ length: 7.5 });
export const BARRIER = Object.freeze({
  /** a low barrier, to jump: its top */
  low: 1.0,
  /** a high barrier, to roll under: the bottom of its board, its top */
  bar: 1.02,
  barTop: 2.5,
  depth: 0.35,
});
export const GATE = Object.freeze({ cardBottom: 2.35, top: 3.35, signTop: 4.35 });

/**
 * The power-ups (seconds): the magnet, the jetpack (« L’envol », a SKY SECTION: up over the trains, a road of coins in
 * the air, then a glide back down to a cleared stretch of rails), the ×2, the springs (high jumps, onto a roof).
 */
export const POWER = Object.freeze({
  magnet: 10,
  jetpack: 10,
  double: 14,
  spring: 12,
  /** the height of the flight */
  flight: 7.2,
  /** the flight's last seconds: the glide down */
  descent: 1.6,
});

/**
 * Gaston, the line's guard, runs after Zéro (founder, 2026-12-10: « the guard is running after him »). `gap`: metres
 * behind Zéro. He starts close, falls back while Zéro runs clean (off the screen past `gone`); a stumble (a lane change
 * into a train's side) is one STEP closer: right back on his heels (`catch`), and a SECOND one while he is still there
 * catches Zéro (« Attrapé ! »). Once he is out of sight he forgets the stumble.
 * The gates use the same steps (sim.js › guardStep): a gate missed or ignored is one step that does NOT fade — he stays
 * `held[0]` metres behind, then `held[1]`, until a right gate sends him back one step (he loses `flee` m/s for `fleeFor`
 * seconds). `caught` steps in all and Zéro is caught. Three, not two, measured over 4 000 simulated runs: a student
 * right four times in five still runs after five minutes in 85 % of them (47 % with two), a rail picked blindly lasts
 * 51 s after the warm-up, every gate missed 29 s.
 * The camera is CAMERA_BACK (7 m) behind Zéro: under about 6 m the guard is on the screen.
 */
export const GUARD = Object.freeze({ start: 2.6, catch: 2.2, held: Object.freeze([3.5, 2.6]), close: 6, back: 0.55, gone: 9, revive: 5.5, rush: 7, flee: 3.5, fleeFor: 1.2, caught: 3 });
/** After a « Continuer », no hit for this long. */
export const GRACE = 2.2;
/** One free « Continuer » per run (no heart, no payment of any kind). */
export const CONTINUES = 1;
/** Tricks (jumps over, rolls under, near misses) chain into a combo inside this window. */
export const COMBO_WINDOW = 3.2;
/** The multiplier: ×1, then one more step for each right gate (×8 at most); a wrong gate takes ONE step off. */
export const MULT_MAX = 8;
/** A right gate: this many coins burst out. */
export const GATE_COINS = 10;
/** Three gates make a round: the level of the gates adapts after each (sniper/adapt.js, the server's positions). */
export const GATES_PER_ROUND = 3;

/**
 * EVERY GATE IS ANSWERED (founder, 2026-12-10: « currently the student could ignore totally the questions and keep
 * playing »). Seconds, unless said otherwise.
 */
export const GATES = Object.freeze({
  /** the first minute of a run: no gate moves Gaston */
  warmup: 60,
  /** the sign is up at least this long before its gate: a short question, a long one (rules.js › isLong) */
  read: 5,
  readLong: 7,
  /** …and never from less than this far (m): the slow start leaves more time */
  signMin: 100,
  /** from one gate to the next: in the first `calmUntil` metres, then for the rest of the run; a draw of 0 to `spread` more */
  calmUntil: 650,
  calmEvery: 18,
  every: 8.6,
  spread: 1.4,
  /** the clear rails before a gate (seconds, and metres at least) and after it (m) */
  clear: 3,
  clearMin: 34,
  after: 14,
  /** this many misses among the last `window` gates: easier questions at once */
  window: 3,
  misses: 2,
});

/** How far ahead the world is built, and how far it is drawn. */
export const AHEAD = 190;
export const DRAW_FAR = 165;

