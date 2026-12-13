/**
 * « BREVET BLANC » — WHICH EXERCISES MAKE A PAPER (owner's map, 2026-12-13: « Espace brevet: … Mock exams by April »).
 * PURE and DETERMINISTIC: the same seed, the same lessons, the same exercises already sat and the same bank give the same
 * paper. The bank is read through an injected `load(lesson, level, id)` (the page passes the practice space's loader,
 * the tests a synthetic bank or the real files): nothing here is generated, copied or rewritten.
 *
 * The real paper from the 2027 session (docs/FRANCE_REBUILD_PLAN.md §5, 2A — the official texts filed in
 * docs/curriculum/officiel/): 2 hours, part 1 AUTOMATISMS without a calculator (6 points, 20 min), part 2 PROBLEMS
 * (14 points), on 20. The bank's sheets are shorter than a brevet's exercise (1 to 12 minutes), so a whole paper would be
 * twenty sheets: it is not offered. What IS offered — honestly named « mini brevet blanc » on screen — keeps the real
 * paper's SHAPE and SCALE: part 1, up to four automatisms (the bank's level 1, tagged `brevet: 1`, no calculator); part 2,
 * up to four problems (levels 4 and 5, tagged `brevet: 2`); about 45 minutes; marked on 6 + 14 = 20.
 *
 * Balance (the unit test holds it on the real bank): never two exercises of the same lesson; the problems from different
 * chapters, spread over the themes (nombres et calculs, fonctions, géométrie…) before a theme comes twice; the automatisms
 * from chapters the problems did not take, while there are some; a time budget per part. An exercise he has already sat
 * (`used`) comes only when its lesson's level has nothing else (« never the same paper twice while the bank allows »).
 */
import { rng, shuffle } from '../../lessons/common/gameworld/kit/random';

/** The two parts of the paper. `levels`: the bank's level of each slot, in the order they are filled. */
export const PARTS = [
  { key: 'auto', brevet: 1, level: 1, max: 4, maxMinutes: 5, budget: 16, floor: 2, points: 6 },
  { key: 'prob', brevet: 2, level: 4, hard: 5, max: 4, maxMinutes: 12, budget: 34, floor: 4, points: 14 },
];
/** The scale of the paper: the brevet's own (6 + 14). */
export const SCALE = PARTS.reduce((t, p) => t + p.points, 0);
/** Below this many lessons with content no honest paper exists (two automatisms and two problems, all different lessons). */
const MIN_LESSONS = 4;

/** The answer types a sitting can draw (the lesson sittings' own list, `kit/bankSitting.js › SITTING_TYPES`). */
const SITTABLE = ['choice', 'rational', 'integerSet', 'selfCheck', 'factorization', 'affine'];

/** A seed of any kind (a number, a string) → a 32-bit integer (FNV-1a). */
export function seedOf(seed) {
  if (typeof seed === 'number' && Number.isFinite(seed)) return seed >>> 0;
  let h = 0x811c9dc5;
  for (const ch of String(seed ?? '')) {
    h ^= ch.codePointAt(0);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h >>> 0;
}

/**
 * How many automatisms and problems a scope of `n` lessons can carry (each exercise from a different lesson): 4 + 4 from
 * eight lessons on; fewer below, problems first; `null` under MIN_LESSONS.
 */
export function sizeFor(n) {
  if (n < MIN_LESSONS) return null;
  const prob = Math.min(4, Math.max(2, Math.ceil(n / 2)));
  const auto = Math.min(4, n - prob);
  return { auto, prob };
}

/** The bank's level of each problem slot: the first half at level 4, the rest at level 5 (« Problème »). */
const problemLevels = (k) => Array.from({ length: k }, (_, i) => (i < Math.ceil(k / 2) ? 4 : 5));

/** Can this exercise of the bank sit in this part? An exam sheet, of the part's tag, every step drawable, not too long. */
export function fits(ex, part) {
  if (!ex?.metadata?.exam || !ex.questions?.length) return false;
  if (!ex.questions.every((q) => SITTABLE.includes(q.answerType))) return false;
  if (!ex.questions.some((q) => q.answerType !== 'selfCheck')) return false;
  if (ex.brevet != null && ex.brevet !== part.brevet) return false;
  if (part.brevet === 1 && ex.calculator === true) return false;
  return minutesOf(ex) <= part.maxMinutes;
}
const minutesOf = (ex) => Number(ex?.metadata?.estimatedMinutes) || 5;

/**
 * The lessons a paper may draw from. `catalogue`: every lesson with an exercise bank —
 * `{ lesson, unit, theme, ids: { [level]: string[] } }`; `units`: the chapters to keep (null = all).
 */
export function scopeOf(catalogue, units) {
  const keep = units && units.length ? new Set(units) : null;
  return catalogue.filter((l) => (!keep || keep.has(l.unit)) && (l.ids?.[1]?.length || 0) + (l.ids?.[4]?.length || 0) > 0);
}

/**
 * The paper: `{ seed, parts: [{ key, items: [{ lesson, level, id, minutes, ex }] }], minutes }`, or `null` when the scope
 * cannot make one. Deterministic for a given (seed, lessons, used, bank).
 *   lessons  the scope (`scopeOf`), in any order (it is shuffled by the seed)
 *   used     ids of exercises already sat (they come last)
 *   load     async (lesson, level, id) → the bank's exercise or null
 */
export async function assemblePaper({ seed, lessons, used = [], load }) {
  const size = sizeFor(lessons.length);
  if (!size) return null;
  const rand = rng(seedOf(seed));
  const seen = new Set(used);
  // the seed's order of chapters, then of the lessons in each chapter: ties are broken by it
  const units = shuffle(rand, [...new Set(lessons.map((l) => l.unit))].sort());
  const rank = new Map();
  for (const u of units)
    for (const l of shuffle(
      rand,
      lessons.filter((x) => x.unit === u).sort((a, b) => (a.lesson < b.lesson ? -1 : 1)),
    ))
      rank.set(l.lesson, rank.size);
  const taken = new Set();
  const unitUse = new Map();
  const themeUse = new Map();
  const inc = (m, k) => m.set(k, (m.get(k) ?? 0) + 1);
  const fresh = (l, level) => (l.ids?.[level] ?? []).filter((id) => !seen.has(id)).length;

  const parts = [];
  // problems first: they carry 14 points out of 20 and must spread over the themes; the automatisms take what is left
  for (const part of [PARTS[1], PARTS[0]]) {
    const count = part.key === 'prob' ? size.prob : size.auto;
    const levels = part.key === 'prob' ? problemLevels(count) : Array(count).fill(part.level);
    const partUnits = new Set();
    const items = [];
    let minutes = 0;
    for (let s = 0; s < levels.length; s += 1) {
      const level = levels[s];
      const left = levels.length - s - 1;
      const room = part.budget - minutes - left * part.floor;
      const pool = lessons
        .filter((l) => !taken.has(l.lesson) && (l.ids?.[level]?.length ?? 0) > 0)
        .sort(
          (a, b) =>
            Number(partUnits.has(a.unit)) - Number(partUnits.has(b.unit)) ||
            (themeUse.get(a.theme) ?? 0) - (themeUse.get(b.theme) ?? 0) ||
            (unitUse.get(a.unit) ?? 0) - (unitUse.get(b.unit) ?? 0) ||
            Number(fresh(b, level) > 0) - Number(fresh(a, level) > 0) ||
            rank.get(a.lesson) - rank.get(b.lesson),
        );
      let got = null;
      for (const l of pool) {
        // the lesson's sheets of this level in the seed's order, those he has sat last
        const ids = shuffle(rand, [...l.ids[level]].sort());
        const order = [...ids.filter((id) => !seen.has(id)), ...ids.filter((id) => seen.has(id))];
        for (const id of order) {
          const ex = await load(l.lesson, level, id);
          if (fits(ex, part) && minutesOf(ex) <= room) {
            got = { lesson: l.lesson, level, id, minutes: minutesOf(ex), ex, l };
            break;
          }
        }
        if (got) break;
      }
      if (!got) break;
      taken.add(got.lesson);
      partUnits.add(got.l.unit);
      inc(unitUse, got.l.unit);
      inc(themeUse, got.l.theme);
      minutes += got.minutes;
      items.push({ lesson: got.lesson, level: got.level, id: got.id, minutes: got.minutes, ex: got.ex });
    }
    // a part that could not be filled to its floor (two exercises) makes no honest paper
    if (items.length < 2) return null;
    parts.push({ key: part.key, items, minutes });
  }
  parts.reverse(); // the paper's order: part 1, then part 2
  return { seed: String(seed), parts, minutes: parts.reduce((t, p) => t + p.minutes, 0) };
}

/** The advised time of a paper, in minutes: its sheets' minutes rounded up to five. */
export const advisedMinutes = (paper) => Math.max(5, Math.ceil((paper?.minutes ?? 0) / 5) * 5);

/** The references a paper is stored and rebuilt from (no exercise content). */
export const refsOf = (paper) =>
  paper.parts.flatMap((p) => p.items.map(({ lesson, level, id }) => ({ part: p.key, lesson, level, id })));

/** Rebuilds a paper from its stored references (resume, a correction read later). Null when one sheet is gone. */
export async function paperFromRefs(seed, refs, load) {
  const parts = PARTS.map((p) => ({ key: p.key, items: [], minutes: 0 }));
  for (const r of refs) {
    const ex = await load(r.lesson, r.level, r.id);
    if (!ex) return null;
    const part = parts.find((p) => p.key === r.part);
    if (!part) return null;
    part.items.push({ lesson: r.lesson, level: r.level, id: r.id, minutes: minutesOf(ex), ex });
    part.minutes += minutesOf(ex);
  }
  return { seed: String(seed), parts, minutes: parts.reduce((t, p) => t + p.minutes, 0) };
}
