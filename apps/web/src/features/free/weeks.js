import { EXAM_DAY } from './links';

/** The Mondays from the next one to the exam (a Monday itself, not counted). */
export function mondays(today, until = EXAM_DAY) {
  const day = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  day.setDate(day.getDate() + ((8 - day.getDay()) % 7 || 7));
  const list = [];
  while (day < until) {
    list.push(new Date(day));
    day.setDate(day.getDate() + 7);
  }
  return list;
}

/**
 * The work of each week: the chapters still to learn, in the order of the year, then up to three weeks of whole papers.
 * A chapter with several weeks is learnt the first one, and practised the others; with too few weeks, some hold several.
 * @returns {Array<{ day: Date, kind: 'new'|'practice'|'last'|'keep', chapters?: string[], n?: number }>}
 */
export function planOf(chapters, today, until = EXAM_DAY) {
  const weeks = mondays(today, until);
  const last = Math.min(3, Math.max(0, weeks.length - chapters.length));
  const free = weeks.length - last;
  const count = chapters.length;
  return weeks.map((day, i) => {
    if (i >= free) return { day, kind: 'last', n: 3 - (weeks.length - i) };
    if (!count) return { day, kind: 'keep', n: i % 2 };
    const from = Math.floor((i * count) / free);
    if (count > free) {
      const to = Math.max(from + 1, Math.floor(((i + 1) * count) / free));
      return { day, kind: 'new', chapters: chapters.slice(from, to) };
    }
    const first = i === 0 || Math.floor(((i - 1) * count) / free) !== from;
    return { day, kind: first ? 'new' : 'practice', chapters: [chapters[from]] };
  });
}
