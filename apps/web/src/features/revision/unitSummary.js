/**
 * « le résumé de l’unité » (REVISION_PAGE.md §5–§6): the rules of a unit's lessons, READ from the knowledge sheets each
 * lesson's pack already has — nothing is written for the summary. The unit's last lesson (the synthesis, « Vers le
 * brevet ») teaches no rule and is left out (owner, 2026-11-26). Since 2026-12-10 (owner: « show what exists ») a unit
 * has its summary as soon as ONE of its lessons is complete — its game world and its sheets; the lessons still to
 * come are a shop with its shutter down in the student's street (`street.js`) and are not in the teacher's tables.
 */
import { hasPackPart, loadPackPart } from '../../lessons/lessonPack';
import { lessonPackFlags } from '../../lessons/registry';

/** A lesson the summary can read: a v2 lesson with its game world and its knowledge sheets. */
export const hasSheets = (lesson) =>
  lesson?.kind !== 'legacy' && Boolean(lessonPackFlags(lesson.id).world) && hasPackPart(lesson.id, 'knowledge');

/**
 * The lessons of a unit whose rules the summary holds, in the unit's order. A legacy lesson (an old chapter,
 * docs/architecture/LEGACY_LESSONS.md) has no knowledge sheets of the v2 kind: it is not one of them. Empty: the unit
 * has no summary (no door to it).
 */
export const summaryLessons = (unit) => (unit?.lessons ?? []).filter(hasSheets);

export const unitSummaryPath = (unitId, space = 'espace') => `/${space}/revision/unite/${encodeURIComponent(unitId)}`;

/**
 * A sheet's formula, ONE statement per line (owner, 2026-11-26: « math statement will be in one line »): it is cut only
 * where a long formula holds two separate statements, set apart by a « \quad » gap.
 */
const formulaLines = (tex) => {
  const whole = String(tex ?? '').trim();
  const lines = whole.length > 60 ? whole.split(/(?:\\quad)+/) : [whole];
  return lines.filter(Boolean).map((line) => `$${line.trim()}$`);
};

/** A calculation typed in plain characters: « 42 = 22 + 20 », « a = b × q ». */
const PLAIN_CALCULATION = /[A-Za-z0-9](?:[A-Za-z0-9,]*\s*[×=+−]\s*)+[A-Za-z0-9,]*[A-Za-z0-9]/g;

/** A calculation typed in a sentence never breaks across two lines: its spaces become unbreakable. */
export const keepTogether = (text) => String(text ?? '').replace(PLAIN_CALCULATION, (run) => run.replace(/\s/g, ' '));

/** The rows of one lesson's sheets, in the order of its modules. A sheet without a short form (`memo.rule`) has no row. */
const summaryRows = (knowledge) =>
  Object.values(knowledge?.modules ?? {})
    .flat()
    .filter((item) => item.memo?.rule)
    .map((item) => ({
      id: item.id,
      title: item.title,
      text: keepTogether(item.summary),
      rule: formulaLines(item.memo.rule),
      example: formulaLines(item.memo.example),
      trap: keepTogether(item.memo.trap),
    }));

/** @returns {Promise<{id:string,title:string,rows:object[]}[]>} one entry per lesson that has rules. */
export async function loadUnitSummary(lessons) {
  const loaded = await Promise.all(
    lessons.map(async (l) => ({
      id: l.id,
      title: l.title,
      rows: summaryRows(await loadPackPart(l.id, 'knowledge')),
    })),
  );
  return loaded.filter((l) => l.rows.length);
}

/**
 * The ideas of each lesson, WHOLE, for the student's street: `{ id, ideas: [{ id, title, summary, rule, example, trap,
 * hook, exam, chip }] }` per lesson, in the order of its modules (only the items with a short form, `memo.rule`).
 */
export async function loadChapterIdeas(lessons) {
  return Promise.all(
    lessons.map(async (l) => {
      const knowledge = await loadPackPart(l.id, 'knowledge');
      const ideas = Object.values(knowledge?.modules ?? {})
        .flat()
        .filter((item) => item.memo?.rule)
        .map((item) => ({ id: item.id, title: item.title, summary: item.summary, ...item.memo }));
      return { id: l.id, ideas };
    }),
  );
}
