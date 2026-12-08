/**
 * « LE MONDE RÉGLABLE » — THE FRAME'S RULES (GAME_WORLD.md « Le monde réglable »). PURE, tested by `rules.test.js`.
 * What every place of the road shares, whatever its scene kind: the battery of launches, the stars, the ghost (his
 * announcement played beside the real run), the save, the road (which place opens, what « going back » replays), the
 * map, the instruments he has earned, and the test a « one-launch » goal must pass (it cannot be won by guessing).
 * Names no lesson and no scene kind.
 */

// ───────────────────────── the stage ─────────────────────────

/**
 * FULL SCREEN (the owner's rule for a 2D lesson, the gallery's `fit`): the stage is 768 logical px high, scaled to
 * the window's height, and as WIDE as the window — never under 1366 (a narrow window scales by its width instead).
 * → { k (the scale), W (the logical width) }.
 */
export function fitOf(width, height, W0 = 1366, H0 = 768) {
  const k = height / H0;
  const W = width / k;
  if (W < W0) return { k: width / W0, W: W0 };
  return { k, W: Math.round(W) };
}

// ───────────────────────── the battery ─────────────────────────

/**
 * Zéro's BATTERY: a few launches per goal. `cells` the size of the goal's battery, `left` what is left, `recharges` how
 * many times Zéro recharged it in this place (each one costs a star — `starsOf`). Empty → Zéro recharges by himself:
 * it NEVER blocks the student.
 */
export const batteryOf = (cells) => {
  if (!Number.isInteger(cells) || cells < 1 || cells > 8)
    throw new Error(`tunable: a battery has 1 to 8 cells, not ${cells}`);
  return { cells, left: cells };
};
/** One launch: a cell spent; an empty battery is recharged FIRST (`recharged: true`), then the cell is spent. */
export function spend(b) {
  if (b.left > 0) return { battery: { ...b, left: b.left - 1 }, recharged: false };
  return { battery: { ...b, left: b.cells - 1 }, recharged: true };
}

// ───────────────────────── the stars ─────────────────────────

/** The stars of a place from its misses (none → 3, one or two → 2, more → 1), one less per recharge — never under 1. */
export function starsOf({ miss = 0, recharges = 0 } = {}) {
  const base = miss === 0 ? 3 : miss <= 2 ? 2 : 1;
  return Math.max(1, base - recharges);
}

// ───────────────────────── the ghost ─────────────────────────

const same = (a, b) => Math.abs(a - b) < 1e-7;
/**
 * The ghost and the real run, stage by stage. `ghost` and `real` are the numbers each carried at each stage of the
 * scene (what entered, after each module, what came out); a stage the ghost does not know is `null` (he announced
 * only the end). Returns { same, part } — `part` the first stage where both are known and differ (-1: they never part):
 * the scene pauses a beat THERE, and shows both, with no verdict.
 */
export function ghostOutcome(ghost, real) {
  if (!Array.isArray(ghost) || !Array.isArray(real) || ghost.length !== real.length)
    throw new Error('tunable: a ghost and its run have the same stages');
  const part = real.findIndex((v, i) => ghost[i] != null && v != null && !same(ghost[i], v));
  return { same: part < 0, part };
}

// ───────────────────────── the one-launch goal ─────────────────────────

/**
 * A « ONE-LAUNCH » goal (a key is sealed there) must not be winnable by guessing: the answer is far from what he has
 * seen (> `min`) and not a « nice » value a student would try first (a multiple of 5, or of 10 for a decimal one).
 * `seen` the values he has already met in the place. True when the goal is fit to seal a key.
 */
export function unguessable(value, { min = 50, seen = [] } = {}) {
  if (!Number.isFinite(value)) return false;
  const nice = Number.isInteger(value) ? value % 5 === 0 : Number.isInteger(value * 10) && (value * 10) % 50 === 0;
  return value > min && !nice && !seen.some((s) => same(s, value));
}

// ───────────────────────── the road ─────────────────────────

/** A place is done when it has a star. */
export const doneAll = (places, stars) => places.map((p) => (stars[p.id] ?? 0) > 0);
/** Where the student starts: the first place he has not done (-1: every place is done — the map opens). */
export const startOf = (done) => done.findIndex((d) => !d);
/**
 * After place i, the next place: always the one after it, whether he plays it for the first time or REPLAYS the road
 * from a place he went back to (GOING BACK REPLAYS THE ROAD from there on, each place again, in order). -1 at the end.
 */
export const nextOf = (i, count) => (i + 1 < count ? i + 1 : -1);
/**
 * Which places the map lets him open: a place done, the first place not done (the next one, glowing), and all of them
 * in a teacher's preview. The others are shut.
 */
export function openOf(done, preview = false) {
  const next = startOf(done);
  return done.map((d, i) => preview || d || i === next);
}
/**
 * The road map's model: one spot per place, in order — `state` 'done' (its stars), 'next' (glowing), 'open' (a
 * teacher's preview: every place drawn open, none done — owner, 2026-12-08), 'shut';
 * `here` the place he is at (Zéro's scooter), `open` whether a click goes there.
 */
export function mapOf({ places, stars, here = -1, preview = false }) {
  const done = doneAll(places, stars);
  const open = openOf(done, preview);
  const next = startOf(done);
  return places.map((p, i) => ({
    id: p.id,
    name: p.name,
    art: p.art ?? null,
    stars: stars[p.id] ?? 0,
    state: done[i] ? 'done' : i === next ? 'next' : open[i] ? 'open' : 'shut',
    open: open[i],
    here: i === here,
    key: Boolean(p.key),
    lesson: Boolean(p.lesson),
  }));
}

// ───────────────────────── the instruments ─────────────────────────

/** The instruments a frame knows, in the order they are drawn. */
export const INSTRUMENTS = ['roll', 'neon', 'tag', 'strip'];
/**
 * The instruments he holds at place i: every one earned by a place before i, and the one place i gives (it is drawn
 * from the start of the place that gives it, and stays for the rest of the lesson).
 */
export function instrumentsAt(places, i) {
  const held = new Set();
  places.slice(0, Math.max(0, i) + 1).forEach((p) => (p.earns ?? []).forEach((n) => held.add(n)));
  return INSTRUMENTS.filter((n) => held.has(n));
}

/**
 * THE BOOKS of the instruments: ONE per function (its name), holding the runs of that function made on the road — the
 * same function met again at a later place keeps its rows (g(2) = 11 stays true). Each run remembers the place it was
 * made at (`at`); going back to place i replays the road from there, so its rows from place i on are torn off:
 * the roll never shows a run of a place he has not played (again) yet. → the books as they stand at place i.
 */
export function booksBefore(books, i) {
  const out = { cur: null };
  for (const [k, b] of Object.entries(books)) {
    if (k === 'cur' || !b) continue;
    const runs = b.runs.filter((r) => (r.at ?? 0) < i);
    if (runs.length || (b.at ?? 0) < i) out[k] = { ...b, runs, words: null };
  }
  return out;
}

// ───────────────────────── the save ─────────────────────────

/**
 * The platform's save of a lesson on this world, written through the shell's `onSave` (which lays it over what is
 * there: the kit's parts and another world's own part, e.g. the gallery's `yard`, stay untouched):
 *   { v: 1, stage, keys, keysEver, finished, road: { v: 1, stars: { <place id>: 1–3 }, wallet } }
 * `keys` the key ids of the key places that have a star; `finished` every place has a star (kit/storyEnd.js reads it).
 */
export function toSave(road, places, ever = []) {
  const starred = (p) => (road.stars[p.id] ?? 0) > 0;
  const keys = places.filter((p) => p.key && starred(p)).map((p) => p.key.id);
  const held = new Set([...ever, ...keys]);
  return {
    v: 1,
    stage: places.filter(starred).length,
    keys,
    keysEver: places.filter((p) => p.key && held.has(p.key.id)).map((p) => p.key.id),
    finished: places.length > 0 && places.every(starred),
    road: { v: 1, stars: { ...road.stars }, wallet: road.wallet ?? 0 },
  };
}
/** The road's own part of a save — empty for no save, another version, or a place the lesson no longer has. */
export function fromSave(save, places) {
  const ids = new Set(places.map((p) => p.id));
  const r = save?.v === 1 && save.road && typeof save.road === 'object' && save.road.v === 1 ? save.road : null;
  if (!r) return { stars: {}, wallet: 0 };
  return {
    stars: Object.fromEntries(
      Object.entries(r.stars ?? {}).filter(([id, v]) => ids.has(id) && Number.isInteger(v) && v >= 1 && v <= 3),
    ),
    wallet: Number.isInteger(r.wallet) && r.wallet >= 0 ? Math.min(r.wallet, 999) : 0,
  };
}
/** Every key a save says was ever earned (the unit's recap reads it), in the order of the places. */
export const keysEverOf = (save, places) => {
  const held = new Set([...(save?.keysEver ?? []), ...(save?.keys ?? [])]);
  return places.filter((p) => p.key && held.has(p.key.id)).map((p) => p.key.id);
};
/** A place done improves its stars, never lowers them. */
export const better = (stars, id, n) => ({ ...stars, [id]: Math.max(stars[id] ?? 0, n) });

// ───────────────────────── what counts as evidence ─────────────────────────

/**
 * An answer of a scene counts toward a savoir-faire (the kit's rule, `kit/evidence.js`) only when it is a FIRST try,
 * never one « Démo ▸ » played, never in a teacher's preview, never in a place he already holds (a replay).
 */
export const countsHere = ({ first, solved, preview, replay }) => Boolean(first) && !solved && !preview && !replay;
