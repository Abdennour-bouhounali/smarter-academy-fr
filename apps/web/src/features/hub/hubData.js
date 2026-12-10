/**
 * WHAT THE HUB READS AND WHERE IT PUTS THINGS (docs/architecture/STUDENT_HUB.md) — pure: no React, no storage. The
 * catalogue (`@smarter-academy/core`) says which chapters a class has and which lessons a chapter has; the callers give
 * the state of each lesson (`useLessonState`). Nothing here names a lesson: a picture is chosen by the CHAPTER (a unit of
 * the catalogue) or by the WORLD a lesson plays in.
 */

/** The chapters of a class (the catalogue's units), in the order of the year. `gradeData` = a grade of `courseLevels`. */
export const unitsOfGrade = (gradeData) =>
  (gradeData?.chapters ?? [])
    .flatMap((theme) => (theme.units ?? []).map((unit) => ({ ...unit, themeId: theme.id })))
    .sort((a, b) => (a.number ?? 0) - (b.number ?? 0));

/** A chapter's lessons in playing order, « Vers le brevet » last. */
export const lessonsOfUnit = (unit) => [...(unit?.lessons ?? []), ...(unit?.synthesis ? [unit.synthesis] : [])];

/* ---------- pictures ---------- */
// The medal of a chapter: its own picture where one was drawn (the validated mockup), else its theme's. A chapter is
// recognised by ONE WORD of its id, never by the whole id: two chapters' ids hold a lesson's id, and no shared code may
// write one (`lessons/lessonPack.test.js`). First word found wins, so the order matters (`lineaires` before `fonction`).
const UNIT_ICON = [
  ['multiples', 'gears'],
  ['developper', 'shop'],
  ['thales', 'pyramid'],
  ['equations', 'scale'],
  ['lineaires', 'city'],
  ['fonction', 'truck'],
  ['puissances', 'flask'],
  ['trigonometrie', 'trees'],
  ['statistiques', 'orchard'],
  ['volumes', 'pool'],
  ['rotations', 'wheel'],
  ['representer', 'cubes'],
];
const ownIcon = (id) => UNIT_ICON.find(([word]) => String(id ?? '').includes(word))?.[1];
const THEME_ICON = {
  nombres_calculs: 'gears',
  organisation_gestion_donnees_fonctions: 'city',
  grandeurs_mesures: 'pool',
  espace_geometrie: 'pyramid',
  algorithmique_programmation: 'cubes',
};
export const unitIcon = (unit) => ownIcon(unit?.id) ?? THEME_ICON[unit?.themeId ?? unit?.chapterId] ?? 'city';

// The medal of a lesson: its world's picture where one was drawn, else its chapter's; « Vers le brevet » has its flag.
const WORLD_ICON = {
  'ligne-express': 'express',
  'party-road': 'party',
  'panoramic-tower': 'tower',
  'affiches-du-vernissage': 'posters',
  'food-truck': 'truck',
  'orchard-day': 'orchard',
  'bd-festival': 'shop',
  'nile-pyramids': 'pyramid',
  'divisor-isles': 'gears',
};
export const lessonIcon = (lesson, worldId, unit) =>
  lesson?.kind === 'synthesis' ? 'brevet' : (WORLD_ICON[worldId] ?? unitIcon(unit));

/* ---------- states ---------- */
/**
 * The state of a chapter from the states of its lessons (`states[i].kind`: `soon` | `todo` | `now` | `done`, the last one
 * being « Vers le brevet » when the chapter has one).
 * @returns {{ pips: string[], done: number, total: number, open: boolean, started: boolean, frac: number }}
 *   `pips`: one dot per lesson for the map (`hubArt › pip`); `open`: at least one lesson can be played.
 */
export function unitSummary(lessons, states) {
  const pips = lessons.map((lesson, i) => {
    const kind = states[i]?.kind ?? 'soon';
    if (lesson.kind === 'synthesis') return kind === 'soon' ? 'brevetsoon' : kind === 'done' ? 'done' : 'brevet';
    return kind;
  });
  const playable = states.filter((s) => s && s.kind !== 'soon');
  const done = playable.filter((s) => s.kind === 'done').length;
  const started = playable.some((s) => s.kind === 'now' || s.kind === 'done');
  const part = playable.reduce((sum, s) => sum + (s.kind === 'done' ? 1 : s.kind === 'now' ? Math.max(0.15, s.percent / 100) : 0), 0);
  return { pips, done, total: lessons.length, open: playable.length > 0, started, frac: lessons.length ? part / lessons.length : 0 };
}

/** The lesson to open now in a chapter: the first one that can be played and is not finished (null: none). */
export const nextLessonIndex = (states) => {
  const i = states.findIndex((s) => s && s.kind !== 'soon' && s.kind !== 'done');
  return i === -1 ? null : i;
};

/* ---------- the map: the places of a class along one road ---------- */
const ROWS = [
  { y: 164, from: 190, to: 1080 },
  { y: 398, from: 1172, to: 372 },
  { y: 604, from: 190, to: 1000 },
];
/**
 * Where the `n` chapters of a class stand on the island (three rows, the road snakes: right, left, right) and the road
 * through them. Up to 18 places; a row of six narrows its plates (`plate`, px).
 * @returns {{ places: {x:number,y:number}[], road: number[][], plate: number }}
 */
export function mapLayout(n) {
  const count = Math.max(0, Math.min(n, 18));
  const base = Math.floor(count / 3);
  const extra = count % 3;
  const sizes = [0, 1, 2].map((r) => base + (r < extra ? 1 : 0));
  const places = [];
  const rows = sizes.map((size, r) => {
    const { y, from, to } = ROWS[r];
    const row = [];
    for (let k = 0; k < size; k++) {
      const t = size === 1 ? 0 : k / (size - 1);
      const p = { x: Math.round(from + (to - from) * t), y: y + (k % 2 ? 10 : -8) };
      row.push(p);
      places.push(p);
    }
    return row;
  });
  const pt = (p) => [p.x, p.y];
  const road = [[-40, 176], ...rows[0].map(pt)];
  if (rows[1].length) road.push([1190, 172], [1284, 246], [1264, 330], ...rows[1].map(pt));
  if (rows[2].length) road.push([230, 414], [92, 470], [70, 552], ...rows[2].map(pt));
  const widest = Math.max(...sizes, 1);
  return { places, road, plate: widest >= 6 ? 168 : 180 };
}
/**
 * Where Zéro waits beside the place of the chapter to continue, and his « Continuer » above him. On the first row the
 * button stays under the hud and Zéro steps down.
 */
export function zeroBeside(place) {
  const button = { left: place.x - 196, top: Math.max(72, place.y - 95) };
  return { button, zero: { left: place.x - 176, top: Math.max(place.y - 60, button.top + 36) } };
}
/** A few trees between the rows, away from the road (the mockup's). */
export const MAP_TREES = [
  [285, 262], [560, 268, 0.8], [820, 270], [1090, 280], [1060, 478], [770, 486, 0.9], [500, 492],
  [575, 686], [850, 690, 0.9], [60, 330, 0.9], [1300, 420, 0.8],
];

/* ---------- a chapter: its lessons hang from a garland ---------- */
/**
 * Where the `n` levels of a chapter hang. Up to seven on one garland; more hang on two (the second lower, smaller).
 * `now` (an index or null) is drawn bigger.
 * @returns {{ levels: {x:number,y:number,r:number,row:number,small:boolean}[], rows: number[][][], plate: number }}
 *   `rows`: for each garland, the hooks `[x, y]` of its cords.
 */
export function chapterLayout(n, now = null) {
  const count = Math.max(1, Math.min(n, 14));
  const two = count > 7;
  const first = two ? Math.ceil(count / 2) : count;
  const sizes = two ? [first, count - first] : [count];
  const levels = [];
  const rows = sizes.map((size, row) => {
    const gap = 1366 / size;
    const hooks = [];
    for (let k = 0; k < size; k++) {
      const i = levels.length;
      const small = two || size > 5;
      const r = i === now ? (small ? 56 : 84) : small ? 44 : 62;
      const x = Math.round(gap * (k + 0.5));
      const top = two ? (row === 0 ? 96 : 398) : 204;
      const y = top + (k % 2 ? 14 : 0) + r + 28;
      levels.push({ x, y, r, row, small });
      hooks.push([x, y - r - 28]);
    }
    return hooks;
  });
  const widest = Math.max(...sizes);
  return { levels, rows, plate: Math.min(224, Math.floor(1366 / widest) - 22) };
}

/* ---------- the islands of the classes ---------- */
// four berths on the sea (the mockup's); a class takes them in the order of the school years
const BERTHS = [
  { x: 200, y: 520, s: 1.05, b: '-.4s' },
  { x: 500, y: 400, s: 1.1, b: '-1.2s' },
  { x: 770, y: 535, s: 1.15, b: '-.8s' },
  { x: 1110, y: 395, s: 1.15, b: '0s' },
];
export const isleBerth = (k, mine) => ({ ...BERTHS[k % BERTHS.length], ...(mine ? { s: 1.35 } : {}) });

/* ---------- words ---------- */
const NO_ACCENT = /[̀-ͯ]/g;
/** For the map's search: lower case, no accent. */
export const plain = (text) =>
  String(text ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(NO_ACCENT, '');

/** « Étape 3 sur 6 » while a lesson is being played; how long it is before; « Leçon finie » after. */
export function stepLine(done, total) {
  if (!total) return '';
  if (done >= total) return 'Leçon finie';
  if (done <= 0) return `${total} étape${total > 1 ? 's' : ''}`;
  return `Étape ${Math.min(done + 1, total)} sur ${total}`;
}

export { titleSize } from './titleSize';

/* ---------- the player's level ---------- */
/**
 * The player's LEVEL, from his experience points alone (`getStudentActivity › totalXp`): level n starts at
 * 10 × n × (n − 1) points — 0, 20, 60, 120, 200… — so each level asks for 20 points more than the one before. The points
 * measure activity, never mastery, and so does the level.
 * @returns {{ level: number, from: number, next: number, frac: number }} `from` / `next`: where this level starts and
 *   where the next one does; `frac`: how far he is between the two, 0 to 1.
 */
export function levelOf(xp) {
  const points = Math.max(0, Math.floor(Number(xp) || 0));
  let level = 1;
  while (10 * (level + 1) * level <= points) level += 1;
  const from = 10 * level * (level - 1);
  const next = 10 * (level + 1) * level;
  return { level, from, next, frac: (points - from) / (next - from) };
}
