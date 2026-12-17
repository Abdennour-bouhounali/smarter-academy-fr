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

/** A chapter's lessons in playing order. */
export const lessonsOfUnit = (unit) => unit?.lessons ?? [];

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

/* ---------- states ---------- */
/**
 * The state of a chapter from the states of its lessons (`states[i].kind`: `soon` | `todo` | `now` | `done`).
 * @returns {{ pips: string[], done: number, total: number, open: boolean, started: boolean, frac: number }}
 *   `pips`: one dot per lesson for the map (`hubArt › pip`); `open`: at least one lesson can be played.
 */
export function unitSummary(lessons, states) {
  const pips = lessons.map((_, i) => states[i]?.kind ?? 'soon');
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
