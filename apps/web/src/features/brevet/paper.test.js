import { describe, expect, it } from 'vitest';
import { dealChoices, emptyExercises, exercisesOf, markOf, modelOf, paperView, resultOf, sharePoints, sheetsOf, writtenOf } from './paper';
import { countdownOf, howFar } from './countdown';

const q = (id, answerType, extra = {}) => ({
  id,
  step: id.slice(1),
  statement: `Question ${id}`,
  answerType,
  expectedAnswer: '12',
  solution: { lines: ['On calcule $3 \\times 4$.'], result: '12' },
  ...extra,
});
const ex = (id, points, questions, extra = {}) => ({
  id,
  brevet: 1,
  calculator: false,
  metadata: { title: id, estimatedMinutes: 4, exam: { points } },
  statement: { content: 'Un énoncé.' },
  questions,
  ...extra,
});
const paper = {
  seed: 's',
  minutes: 30,
  parts: [
    {
      key: 'auto',
      minutes: 8,
      items: [
        { lesson: 'l1', level: 1, id: 'a', minutes: 4, ex: ex('a', '02', [q('q1', 'rational'), q('q2', 'rational')]) },
        { lesson: 'l2', level: 1, id: 'b', minutes: 4, ex: ex('b', '03', [q('q1', 'rational')]) },
      ],
    },
    {
      key: 'prob',
      minutes: 22,
      items: [
        { lesson: 'l3', level: 4, id: 'c', minutes: 10, ex: ex('c', '03', [q('q1', 'rational'), q('q2', 'selfCheck')]) },
        { lesson: 'l4', level: 5, id: 'd', minutes: 12, ex: ex('d', '05', [q('q1', 'rational')]) },
      ],
    },
  ],
};
const info = (lesson) => ({ unit: `u-${lesson}`, unitTitle: `Chapitre ${lesson}`, lessonTitle: `Leçon ${lesson}` });

describe('the paper on the brevet’s scale', () => {
  it('shares points in quarters that add up exactly', () => {
    expect(sharePoints(14, [3, 5])).toEqual([5.25, 8.75]);
    expect(sharePoints(6, [1, 1, 1, 1])).toEqual([1.5, 1.5, 1.5, 1.5]);
    const s = sharePoints(14, [4, 3, 5]);
    expect(s.reduce((a, b) => a + b, 0)).toBe(14);
  });

  it('part 1 is on 6 (equal shares), part 2 on 14 (in proportion), a « Montrer que » step carries nothing', () => {
    const v = paperView(paper, info);
    expect(v.parts.map((p) => p.points)).toEqual([6, 14]);
    const e = exercisesOf(v);
    expect(e.map((x) => x.points)).toEqual([3, 3, 5.25, 8.75]);
    expect(e[0].questions.map((x) => x.points)).toEqual([1.5, 1.5]);
    expect(e[2].questions.map((x) => [x.paper, x.points])).toEqual([
      [false, 5.25],
      [true, 0],
    ]);
    expect(e.map((x) => x.id)).toEqual(['a1', 'a2', 'p1', 'p2']);
  });

  it('marks with the practice evaluator; the result is on 20 and sends back the chapters under half', () => {
    const v = paperView(paper, info);
    const answers = { a1q1: { value: '12' }, a1q2: { value: '12' }, a2q1: { value: '7' }, p1q1: { value: '12' } };
    expect(markOf(v.parts[0].exercises[0].questions[0], answers.a1q1)).toBe(1.5);
    const r = resultOf(v, answers);
    expect(r.scale).toBe(20);
    expect(r.total).toBe(3 + 5.25);
    expect(r.parts).toEqual([
      { key: 'auto', points: 6, got: 3 },
      { key: 'prob', points: 14, got: 5.25 },
    ]);
    expect(r.takeBack.map((c) => c.unit)).toEqual(['u-l4', 'u-l2']);
    expect(emptyExercises(v, answers)).toEqual([3]);
  });

  it('sends one practice copy per answered exercise, raw answers only, nothing blank, nothing on paper', () => {
    const v = paperView(paper, info);
    let n = 0;
    const id = () => `id-${(n += 1)}`;
    const sheets = sheetsOf(v, { a1q1: { value: '12' }, p1q1: { value: '9' } }, id);
    expect(sheets.map((s) => [s.lesson, s.level, s.exercises, s.items.map((it) => it.questionId)])).toEqual([
      ['l1', 1, ['a'], ['q1']],
      ['l3', 4, ['c'], ['q1']],
    ]);
    expect(sheets[1].items[0]).toMatchObject({ exerciseId: 'c', answer: { value: '9' }, outcome: expect.any(String) });
  });

  it('the correction: his answer and the model copy', () => {
    const v = paperView(paper, info);
    const step = v.parts[0].exercises[0].questions[0];
    expect(writtenOf(step, { value: '12' })).toBe('12');
    expect(writtenOf(step, undefined)).toBeNull();
    expect(modelOf(step)).toEqual(['On calcule $3 \\times 4$.', '$12$']);
  });

  it('deals a choice list anew without losing a choice', () => {
    const step = { shown: { choices: [1, 2, 3, 4, 5].map((i) => ({ id: `c${i}` })) } };
    let k = 0;
    const dealt = dealChoices(step, () => [0.1, 0.9, 0.5, 0.3][k++ % 4]);
    expect(dealt.shown.choices.map((c) => c.id).sort()).toEqual(['c1', 'c2', 'c3', 'c4', 'c5']);
    expect(dealt.shown.choices.map((c) => c.id)).not.toEqual(['c1', 'c2', 'c3', 'c4', 'c5']);
  });
});

describe('the countdown', () => {
  it('says the day by its name and how far, calmly', () => {
    expect(countdownOf({ date: '2027-06-28', daysLeft: 197 })).toEqual({
      title: 'Le brevet de maths',
      day: 'lundi 28 juin',
      far: 'dans 28 semaines',
      sheet: { month: 'juin', day: '28', weekday: 'lundi' },
    });
    expect(howFar(13)).toBe('dans 13 jours');
    expect(howFar(1)).toBe('demain');
    expect(howFar(0)).toBe('c’est aujourd’hui');
    expect(countdownOf(null)).toBeNull();
  });
});
