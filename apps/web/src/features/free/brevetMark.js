/**
 * THE MARK OF THE BREVET, 2027 session: 40 % the year's own average (contrôle continu), 60 % the exams, each with its
 * coefficient out of 10. `ma` is maths.
 */
const EXAMS = { fr: 2, hg: 1.5, emc: 0.5, sc: 2, or: 2, ma: 2 };
export const TARGETS = [10, 12, 14, 16];
const YEAR = 0.4;
const WEIGHT = (k) => (0.6 * EXAMS[k]) / 10;

export const brevetMark = (marks) => Object.keys(EXAMS).reduce((sum, k) => sum + WEIGHT(k) * marks[k], YEAR * marks.cc);

/** The mark needed in maths to reach `target`, to the half point above; may be under 0 or over 20. */
export const mathsNeeded = (marks, target) =>
  Math.ceil(((target - brevetMark({ ...marks, ma: 0 })) / WEIGHT('ma')) * 2 - 1e-9) / 2;

/** What the mark gives: the key of its sentence. */
export const mentionOf = (mark) => {
  const m = mark + 1e-9;
  return m >= 18 ? 'jury' : m >= 16 ? 'tb' : m >= 14 ? 'b' : m >= 12 ? 'ab' : m >= 10 ? 'ok' : 'missing';
};
