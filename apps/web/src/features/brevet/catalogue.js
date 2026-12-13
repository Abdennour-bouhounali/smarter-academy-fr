/**
 * The 3e lessons a brevet blanc may draw from: every lesson of the net (`learningNet › UNITS`) whose exercise bank is in
 * the practice index AND switched on for the practice engine (`content/practice/active.json` — the server refuses a copy
 * of a lesson that is not). Read from the files the practice space already ships: nothing is copied.
 */
import { UNITS, getLesson } from '@smarter-academy/core/curriculum/fr/net/learningNet.js';
import { exerciseIdsFor, loadExercise } from '../practice/practiceContent';

const ACTIVE = Object.values(
  import.meta.glob('../../../../../content/practice/active.json', { eager: true, import: 'default' }),
)[0];
const active = new Set(Array.isArray(ACTIVE) ? ACTIVE : []);


/** `[{ lesson, unit, unitTitle, unitNumber, theme, lessonTitle, ids: { 1, 4, 5 } }]`, in the order of the chapters. */
export function brevetCatalogue(grade = '3e') {
  return UNITS.filter((u) => u.grade === grade)
    .sort((a, b) => a.number - b.number)
    .flatMap((u) =>
      (u.lessonCodes ?? [])
        .filter((code) => active.has(code))
        .map((code) => ({
          lesson: code,
          unit: u.code,
          unitTitle: u.title,
          unitNumber: u.number,
          theme: u.chapterId,
          lessonTitle: getLesson(code)?.title ?? code,
          ids: { 1: exerciseIdsFor(code, 1), 4: exerciseIdsFor(code, 4), 5: exerciseIdsFor(code, 5) },
        }))
        .filter((l) => l.ids[1].length + l.ids[4].length + l.ids[5].length > 0),
    );
}

/** The chapters of the catalogue: `[{ code, title, number }]`. */
export function chaptersOf(catalogue) {
  const out = new Map();
  for (const l of catalogue) if (!out.has(l.unit)) out.set(l.unit, { code: l.unit, title: l.unitTitle, number: l.unitNumber });
  return [...out.values()];
}

/** The bank's loader (the practice space's own). */
export const loadSheet = (lesson, level, id) => loadExercise(lesson, level, id);
