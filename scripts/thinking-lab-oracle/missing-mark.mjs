// ORACLE of « La note qui manque » (#9004, a problem of the programme). The answer is re-computed by a path that does
// NOT read the content's formula: every mark from 0 to 20 is tried at the common test, the term's weighted mean is
// computed as a teacher would (each mark written as many times as its coefficient, then the plain mean of the list),
// and the first mark whose mean reaches the target is kept.
const MARKS = [14, 5, 7, 14];
const COEF = 2;

export const ORACLE = {
  'missing-mark': {
    answer: ({ t }) => {
      const target = Number(t);
      for (let mark = 0; mark <= 20; mark += 1) {
        const list = [...MARKS, ...Array.from({ length: COEF }, () => mark)];
        const total = list.reduce((sum, m) => sum + m, 0);
        // mean ≥ target, compared without division: the list's total against target × its length
        if (total >= target * list.length) return mark;
      }
      throw new Error('no mark out of 20 reaches the target');
    },
  },
};
