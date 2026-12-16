/** THE MARK of a copy: what is right in part 1, what the pupil ticked in part 2, and what each chapter cost. */
import { paperOf } from './content/papers';
import { isRight } from './answer';

const sum = (list) => list.reduce((a, b) => a + b, 0);
export const lineKey = (exercise, question, line) => `${exercise}.${question}.${line}`;

/** The short questions: 6 points in a mock exam, one point each in a series. */
export const part1 = (copy) =>
  paperOf(copy.kind).questions.map((question, i) => ({
    question,
    points: question.points ?? 1,
    right: isRight(question.answer, copy.answers[i]),
  }));

/** The points ticked in each exercise of part 2, then those of the writing. */
export const part2 = (copy) => ({
  exercises: paperOf(copy.kind).exercises.map((e, i) =>
    sum(e.questions.flatMap((q, j) => q.lines.map(([, points], k) => (copy.lines[lineKey(i, j, k)] ? points : 0)))),
  ),
  writing: sum(paperOf(copy.kind).writing.map(([, points], i) => (copy.writing[i] ? points : 0))),
});

/** A copy without its second part: a series, or a pupil who stopped after twenty minutes. */
export const isShort = (copy) => !paperOf(copy.kind).exam || Boolean(copy.short);

export function markOf(copy) {
  const first = part1(copy);
  const one = sum(first.filter((r) => r.right).map((r) => r.points));
  const max = sum(first.map((r) => r.points));
  if (isShort(copy)) return { one, two: 0, mark: one, max };
  const second = part2(copy);
  const two = sum(second.exercises) + second.writing;
  return { one, two, mark: one + two, max: 20 };
}

/** [chapter, points lost], the dearest first. The writing belongs to no chapter. */
export function lossesOf(copy) {
  const lost = new Map();
  const add = (chapter, points) => lost.set(chapter, (lost.get(chapter) ?? 0) + points);
  for (const r of part1(copy)) if (!r.right) add(r.question.chapter, r.points);
  if (!isShort(copy))
    paperOf(copy.kind).exercises.forEach((e, i) =>
      e.questions.forEach((q, j) =>
        q.lines.forEach(([, points], k) => {
          if (!copy.lines[lineKey(i, j, k)]) add(q.chapter ?? e.chapter, points);
        }),
      ),
    );
  return [...lost].sort((a, b) => b[1] - a[1]);
}
