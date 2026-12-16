/**
 * « LIGNE EXPRESS » — THE RULES, PURE (GAME_WORLD.md « Ligne Express »): what the world answers to what he sets.
 * Every verdict on a wrong answer says what HIS number does, never the right one (owner, 2026-12-02: a wrong answer must
 * never reveal the right one; what he sets is what the world shows, and it stays). The answers that count are claims the
 * server re-computes: kit2d's runner sends them (`kit2d/world2d.js › evidence`, `vault/rules.js › numbersOf`).
 */

/**
 * The evening's stops, in the order he rides them: their names on the map, the rides' signs, the top bar, and the
 * administration's « Usage » of the lesson (pages/admin/usage/lessonStages.js).
 */
export const ROUTE = [
  { id: 'check', icon: '🩺', name: 'Check-up' },
  { id: 'borne', icon: '🔌', name: 'La borne' },
  { id: 'gps', icon: '🛰️', name: 'Le GPS' },
  { id: 'convoi', icon: '🤝', name: 'Le convoi' },
  { id: 'crepe', icon: '🥞', name: 'La crêperie' },
  { id: 'depot', icon: '🏭', name: 'Le dépôt' },
  { id: 'rush', icon: '🏁', name: 'La dernière tournée' },
];

/** The evening's segments; a save's `stage` is an index of this list. */
export const SEGMENTS = ROUTE.map((stop) => stop.id);

/**
 * The generic helpers live in kit2d (`kit2d/num.js`, 2026-12-08): the map's rule `reachable` (read by `kit2d/map.js`, owner, 2026-12-07: « the
 * teacher always could go to any stage he wants … the student also could go to any stage he already did »), `fr`,
 * `typed`, `shuffle`, `de`, `pick`, `gatesOf`, `checkReport`. Re-exported here: the evening's code reads them as before.
 */
import { checkReport, de, fr, gatesOf, pick, shuffle, typed } from '../kit2d/num';

export { checkReport, de, fr, gatesOf, pick, shuffle, typed };
/** Is `n` shown exactly by `fr(n, digits)`? (else the sentence says « ≈ ») */
const exact = (n, digits = 2) => Math.abs(Math.round(n * 10 ** digits) - n * 10 ** digits) < 1e-9;
const approx = (n) => `${exact(n) ? '' : '≈ '}${fr(n)}`;

// ───────────────────────── 0. the check-up ─────────────────────────

// (`gatesOf` and `checkReport`: kit2d, above)

// ───────────────────────── 1. the charging station ─────────────────────────

/** What a charger has given after `x` minutes: what it gives at the plug (`start`), then `rate` % a minute, ≤ 100. */
export const chargeOf = ({ rate, start = 0 }, x) => Math.min(100, start + rate * x);

/** The ticket keeps `max` rows: the oldest go first, never one of the `keep` charger's last `need` rows. */
export function trimRows(rows, max = 8, keep = 'A', need = 3) {
  const out = [...rows];
  while (out.length > max) {
    const kept = out.filter((r) => r.id === keep).length;
    const i = out.findIndex((r) => r.id !== keep || kept > need);
    if (i < 0) break;
    out.splice(i, 1);
  }
  return out;
}

/**
 * THE STATION'S CLIENTS (2026-12-07): the free play's goals are said by the teammates who come for a charged pack.
 * `hist`: every charge he has given, [minutes, % gained]. The next client's wish — a first charge, then a long one
 * (10 min or more), a duration not tried yet until he has three, the full pack, then an exact percentage he has not
 * given yet (a multiple of the rate), for as long as he likes.
 */
export function stationWish(hist, rate, rand = Math.random) {
  const tried = new Set(hist.map(([x]) => x));
  if (hist.length === 0) return { id: 'first' };
  if (!hist.some(([x]) => x >= 10)) return { id: 'long' };
  if (tried.size < 3) return { id: 'other' };
  if (!hist.some(([, y]) => y >= 100)) return { id: 'full' };
  const free = [];
  for (let k = 2; rate * k < 100; k += 1) if (!tried.has(k)) free.push(k);
  return free.length ? { id: 'exact', target: rate * pick(free, rand) } : { id: 'free' };
}
/** Does a charge of `x` minutes that gave `y` % answer the wish? `before`: the charges given before this one. */
export function wishMet(wish, x, y, before = []) {
  if (wish.id === 'long') return x >= 10;
  if (wish.id === 'other') return !before.some(([bx]) => bx === x);
  if (wish.id === 'full') return y >= 100;
  if (wish.id === 'exact') return y === wish.target;
  return x >= 1;
}

/** A formula tile tested on his ticket: each row, what the formula says against what the battery gained. */
export function tileOnTicket(tile, rows) {
  const lines = rows.map(([x, y]) => ({ x, y, said: tile.f(x), ok: tile.f(x) === y }));
  return { ok: lines.every((l) => l.ok), lines };
}
/** His prediction of the charge after `x` minutes: the battery reaches HIS percentage, the clock says when. */
export function borneVerdict(rate, x, p) {
  if (p === null) return { ok: false, msg: 'Tape un nombre de pourcents.' };
  if (p === rate * x) return { ok: true };
  if (p > 100) return { ok: false, msg: `${fr(p)} % : une batterie ne dépasse pas 100 %.` };
  if (p <= 0) return { ok: false, msg: `Avec ${fr(p)} %, la batterie n’a rien gagné : elle a pourtant été branchée.` };
  const at = p / rate;
  return {
    ok: false,
    at,
    msg: `La batterie atteint ${fr(p)} % au bout de ${approx(at)} min — pas au bout de ${x} min.`,
  };
}

// ───────────────────────── 2. the GPS ─────────────────────────

/** The distance from a point to the line through (x1, y1) and (x2, y2), in the same units (pixels). */
export function distanceToLine([px, py], [x1, y1], [x2, y2]) {
  const len = Math.hypot(x2 - x1, y2 - y1);
  if (len < 1e-9) return Math.hypot(px - x1, py - y1);
  return Math.abs((x2 - x1) * (y1 - py) - (x1 - px) * (y2 - y1)) / len;
}
/** Does his ruler pass through every dot (within `tol` pixels)? */
export const rulerFits = (dots, a, b, tol = 9) => dots.length > 0 && dots.every((d) => distanceToLine(d, a, b) <= tol);

/**
 * A ride the GPS records, as its dots [[s, metres], …] every `step` seconds up to `xMax`: a steady speed `a` gives a·s;
 * a ride in traffic (`steps`: the metres of each step) adds them up — its dots are NOT on one line.
 */
export function rideDots(speed, xMax = 120, step = 15) {
  const out = [];
  let m = 0;
  for (let s = step, k = 0; s <= xMax; s += step, k += 1) {
    m = speed.steps ? m + (speed.steps[k] ?? 0) : speed.a * s;
    out.push([s, m]);
  }
  return out;
}

/** The point he placed at abscissa x, ordinate y, on the line of d(x) = a·x. */
export function gpsVerdict(a, x, y) {
  if (y === null) return { ok: false, msg: 'Tape l’ordonnée du point : un nombre de mètres.' };
  if (y === a * x) return { ok: true };
  if (y <= 0)
    return { ok: false, msg: `Au bout de ${x} s de route, le vélo a forcément avancé : ${fr(y)} m, c’est trop peu.` };
  return {
    ok: false,
    msg: `Ton point $(${x}\\,;${fr(y)})$ : $${fr(y)} \\div ${x}$ ${exact(y / x) ? '=' : '≈'} ${fr(y / x)} m par seconde. Le vélo roule à ${a} m/s.`,
  };
}

// ───────────────────────── 3. the convoy ─────────────────────────

/** His speed `a` against a rival seen at `t` seconds, `d` metres: where he is when she passes her checkpoint. */
export function convoyVerdict(name, t, d, a) {
  if (a === null) return { ok: false, msg: 'Tape ta vitesse : un nombre de mètres par seconde.' };
  if (a * t === d) return { ok: true };
  if (a <= 0) return { ok: false, msg: `À ${fr(a)} m/s, tu ne quittes pas la ligne de départ.` };
  const mine = a * t;
  const gap = Math.abs(mine - d);
  return {
    ok: false,
    msg: `À ${fr(a)} m/s, en ${t} s tu fais ${fr(mine)} m : tu es ${fr(gap)} m ${mine > d ? 'devant' : 'derrière'} ${name}, le colis ne passe pas.`,
  };
}

// ───────────────────────── 4. the crêperie ─────────────────────────

/** Is the mass shown proportional to the number of ladles? His yes / no, said of what the scale showed. */
export function bowlVerdict(bowl, saysYes) {
  if (!saysYes) return { ok: true };
  return {
    ok: false,
    msg: `Avec 0 louche, la balance affichait déjà ${fr(bowl)} g. Deux grandeurs proportionnelles valent 0 en même temps.`,
  };
}
/**
 * What the scale shows for `ladles`, the bowl on it or not, after a TARE of `tare` grams — and whether it is then
 * proportional to the ladles (it shows 0 with 0 ladle).
 */
export const scaleShows = ({ per, bowl }, ladles, bowlIn, tare) => (bowlIn ? bowl : 0) + ladles * per - tare;
export const scaleIsProportional = (K, bowlIn, tare) => scaleShows(K, 0, bowlIn, tare) === 0;

/** His coefficient `k` of m(x) = k·x, said of the ladles he poured (`rows` = [[ladles, grams], …]). */
export function modelVerdict(per, k, rows) {
  if (k === null) return { ok: false, msg: 'Tape le nombre qui multiplie $x$.' };
  if (k === per) return { ok: true };
  const [n, g] = rows.find(([x]) => x > 0) ?? [3, 3 * per];
  return {
    ok: false,
    msg: `Avec $m(x) = ${fr(k)}x$, ${n} louche${n > 1 ? 's' : ''} pèseraient ${fr(k * n)} g : ta balance en a affiché ${fr(g)}.`,
  };
}
/** His number of ladles for `need` grams: the scale shows what HIS ladles weigh. */
export function ladlesVerdict(per, need, n) {
  if (n === null) return { ok: false, msg: 'Tape un nombre de louches.' };
  if (!Number.isInteger(n) || n <= 0) return { ok: false, msg: 'Une louche se verse entière : tape un nombre entier.' };
  if (n > MAX_LADLES) return { ok: false, msg: `${n} louches : le bol déborde bien avant.` };
  if (n * per === need) return { ok: true };
  return { ok: false, msg: `${n} louches : la balance affiche ${fr(n * per)} g. Lou en veut ${fr(need)}.` };
}
/** The most ladles the crêperie lets him pour in one go (the bowl is not a lake). */
export const MAX_LADLES = 40;

// ───────────────────────── the answers that count ─────────────────────────

/**
 * What a right answer of the rush earns (owner, 2026-12-07, decision 6: no combo reset). The multiplier grows with
 * every right answer of the round — one step every two — and never comes down after a miss; a right answer just after
 * a miss is a « Rebond » (+50). `rights`: the right answers so far, this one included.
 */
export function rushGain(rights, rebound) {
  const mult = Math.min(4, 1 + Math.floor((rights - 1) / 2));
  return { mult, points: 100 * mult + (rebound ? 50 : 0) };
}

/**
 * THE FAMILY of a wrong number (owner, 2026-12-07, the plan's « diagnosis »): what he DID to get it, or null when
 * nothing known explains it. `kind`: `image` (a·x expected, from { a, x }), `antecedent` (the x of a·x = c, from
 * { a, c }), `coefficient` (y ÷ x expected, from { x, y }). The families are the lesson's (`express.families`):
 * `additive` he adds instead of multiplying, `count` one time too many or too few, `inverse` he divides upside down,
 * `undo` he does not undo a product by a division.
 */
export function familyOf(kind, p, v) {
  if (v === null || !Number.isFinite(v)) return null;
  if (kind === 'image') {
    if (v === p.a + p.x) return 'additive';
    if (v === p.a * p.x + p.a || v === p.a * p.x - p.a) return 'count';
    if (v * p.a === p.x || v * p.x === p.a) return 'inverse';
  } else if (kind === 'antecedent') {
    if (v === p.c - p.a || v === p.c * p.a) return 'undo';
    if (v * p.c === p.a) return 'inverse';
  } else if (kind === 'coefficient') {
    if (v * p.y === p.x) return 'inverse';
    if (v === p.y - p.x || v === p.y * p.x) return 'undo';
  }
  return null;
}

/**
 * The station's reverse question: `m` minutes typed for a pack that must gain `target` %. A wrong number is told by
 * what IT gives, never by the right one.
 */
export function reverseVerdict(rate, target, m) {
  if (m === null) return { ok: false, msg: 'Tape un nombre de minutes, puis branche.' };
  const y = rate * m;
  if (y === target) return { ok: true, msg: '' };
  return {
    ok: false,
    msg: `${fr(m)} min donnent ${fr(Math.min(100, y))} % : ${y > target ? 'c’est trop' : 'ce n’est pas assez'} pour ce client.`,
  };
}
