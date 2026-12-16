/**
 * THE SHAPE OF THE TWO REFERENCE PAPERS of the ministry (2027), shared by the mock exams, the tests and the exercises: short
 * questions without a calculator, then exercises whose questions in bold are also marked on their French.
 */
const sum = (list) => list.reduce((a, b) => a + b, 0);

/**
 * One exercise of part 2. A question is `[text, line, line…, more]`: a line is a sentence the marker looks for, worth `unit`
 * points, or `[sentence, points]`; `more` (an object, optional) holds `hint`, `chapter`, `skills`, or `lead`: paragraphs
 * given between two questions, as the ministry's first paper does. In `intro`, `{ box, lines }` is a framed document. `annex`
 * on an exercise: its figure is printed again on a sheet to give with the copy.
 */
const exercise =
  (unit) =>
  (title, intro, questions, more = {}) => {
    const list = questions.map(([text, ...rest], i) => ({
      n: `${i + 1}.`,
      text,
      lines: rest
        .filter((v) => typeof v === 'string' || Array.isArray(v))
        .map((v) => (Array.isArray(v) ? v : [v, unit])),
      ...rest.find((v) => typeof v === 'object' && !Array.isArray(v)),
    }));
    return {
      title,
      intro: [intro].flat(),
      questions: list,
      points: sum(list.flatMap((q) => q.lines.map(([, points]) => points))),
      ...more,
    };
  };
/** An exercise of a paper, on 4 points: half a point a line. */
export const onFour = exercise(0.5);
/** An exercise of a test, on 6 points: one point a line. */
export const onSix = exercise(1);

/** The short questions of a test, one point each: `[text, solution, figure]`. */
export const shorts = (list) => list.map(([text, solution, figure]) => ({ points: 1, text, solution, figure }));

/** The two points of the writing, the same in every paper. */
export const WRITING = [
  ['J’ai cité le théorème, la définition ou la formule avant de calculer.', 0.5],
  ['Mes étapes sont écrites, pas seulement le résultat.', 0.5],
  ['Mes mots sont précis, et chaque résultat a son unité.', 0.5],
  ['Je réponds à chaque question par une phrase complète.', 0.5],
];
