import { describe, expect, it } from 'vitest';
import units from 'virtual:site-programme';
import free from '../../i18n/locales/fr/free.json';
import { isRight } from './answer';
import { brevetMark, mathsNeeded, mentionOf } from './brevetMark';
import { FIGURES } from './content/figures';
import { FORMULAS } from './content/formulas';
import { SERIES_COUNT, seriesOf } from './content/automatismes';
import { EXAM } from './content/mockExam1';
import { MODELS } from './content/models';
import { PAGES } from './content/pages';
import { PROBLEMS } from './content/problems';
import { REFERENCES } from './content/reference';
import { WRITING } from './content/shape';
import { EXAMS, mondayOf, openSeries } from './content/papers';
import { SERIES } from './content/series1';
import { TESTS } from './content/tests';
import { THALES } from './content/thales';
import { CHAPTER_PAGES, EXAM_COUNT, EXAM_DAY, PATHS } from './links';
import { lineKey, lossesOf, markOf } from './marking';
import { mondays, planOf } from './weeks';

/** THE FREE CONTENT (docs/architecture/FREE_CONTENT.md): its points, its answers and its arithmetic, checked one by one. */
const sum = (list) => list.reduce((a, b) => a + b, 0);
const values = (node) =>
  typeof node === 'string' ? [node] : node && typeof node === 'object' ? Object.values(node).flatMap(values) : [];
const RIGHT = ['11/24', '210,15', '-2', '1+7/100 < 1,45 < 3/2 < 1,6', '8', '2x − 14', 'FBC', '12', '46'];
/** A question in bold is also marked on its French, as in the ministry's papers. */
const isBold = (q) => q.text.includes('**');
const codes = units.map((u) => u.code);
const ALL_SERIES = Array.from({ length: SERIES_COUNT }, (_, i) => seriesOf(i + 1));

describe('the mock exams', () => {
  it.each(EXAMS.map((e) => [e.number, e]))(
    'n° %i has the shape of the 2027 paper: 9 questions on 6, three exercises of 4, 2 points for the writing',
    (number, exam) => {
      expect(exam.auto).toHaveLength(9);
      expect(sum(exam.auto.map((q) => q.points))).toBe(6);
      expect(exam.exercises).toHaveLength(3);
      for (const e of exam.exercises) {
        expect(sum(e.questions.flatMap((q) => q.lines.map(([, points]) => points))), e.title).toBe(e.points);
        expect(e.points).toBe(4);
        expect(e.domain, e.title).toBeTruthy();
        expect(e.questions.some(isBold), e.title).toBe(true);
      }
      expect(sum(exam.writing.map(([, points]) => points))).toBe(2);
      expect(free.seo.papers[number].title).toContain(String(number));
    },
  );

  it('are as many as their addresses, and no question comes twice', () => {
    expect(EXAMS.map((e) => e.number)).toEqual(Array.from({ length: EXAM_COUNT }, (_, i) => i + 1));
    const asked = EXAMS.flatMap((e) => e.auto.map((q) => q.text));
    expect(new Set(asked).size).toBe(asked.length);
  });

  it('every question belongs to a chapter of the programme', () => {
    const used = [...EXAMS.flatMap((e) => [...e.auto, ...e.exercises]), ...ALL_SERIES.flat()].map((q) => q.chapter);
    for (const e of EXAMS.flatMap((x) => x.exercises)) for (const q of e.questions) if (q.chapter) used.push(q.chapter);
    expect(used.filter((c) => !codes.includes(c))).toEqual([]);
  });

  it('marks a whole copy on 20, and says what each chapter cost', () => {
    const lines = {};
    EXAM.exercises.forEach((e, i) =>
      e.questions.forEach((q, j) => q.lines.forEach((_, k) => (lines[lineKey(i, j, k)] = true))),
    );
    const copy = { kind: 'exam-1', answers: RIGHT, lines, writing: [true, true, true, true] };
    expect(markOf(copy)).toEqual({ one: 6, two: 14, mark: 20, max: 20 });
    expect(lossesOf(copy)).toEqual([]);
    const poor = { ...copy, answers: ['', ...RIGHT.slice(1)], lines: { ...lines, [lineKey(0, 0, 0)]: false } };
    expect(markOf(poor).mark).toBe(19);
    expect(sum(lossesOf(poor).map(([, points]) => points))).toBe(1);
    expect(markOf({ ...copy, short: true })).toEqual({ one: 6, two: 0, mark: 6, max: 6 });
  });
});

describe('the answers typed', () => {
  it.each([
    ...RIGHT.map((s, i) => [s, i]),
    ['−2', 2],
    ['1,07 ; 1,45 ; 1,5 ; 1,6', 3],
    ['x = 8', 4],
    ['-14+2x', 5],
    ['cbf', 6],
    ['triangle BCF', 6],
    ['12 cm', 7],
    ['46 €', 8],
  ])('accepts « %s » to question %i', (s, i) => expect(isRight(EXAM.auto[i].answer, s)).toBe(true));

  it.each([
    ['22/48', 0],
    ['0,45', 0],
    ['2', 2],
    ['1,6 ; 1,5 ; 1,45 ; 1,07', 3],
    ['1,07 ; 1,45 ; 1,5', 3],
    ['2x+14', 5],
    ['5x-2-3x-12', 5],
    ['FCG', 6],
    ['', 4],
    ['abc', 1],
  ])('refuses « %s » to question %i', (s, i) => expect(isRight(EXAM.auto[i].answer, s)).toBe(false));

  it('reads the series the same way', () => {
    ['11/12', '480,3', '-11', '2+9/100 < 2,25 < 2,3 < 5/2', '7', '-2x-3', 'GCD', '13 cm', '65 €'].forEach((s, i) =>
      expect(isRight(SERIES[i].answer, s), `${i + 1}: ${s}`).toBe(true),
    );
  });

  it.each([
    [
      { factor: '(2x-7)(2x+7)' },
      ['(2x+7)(2x-7)', '(2x − 7) × (2x + 7)'],
      ['4x²-49', '(2x-7)²', '(4x-7)(x+7)', '2x-7(2x+7)'],
    ],
    [{ pi: 8 }, ['8π', '8 × π', 'π×8', '8pi', '8π cm'], ['25,1', '8', '16π']],
    [{ such: { digits: 4, by: 9, end: 5 } }, ['1215', '9 495'], ['1225', '215', '1216', '01215']],
    [{ set: [7, -7] }, ['7 et -7', '-7 ; 7'], ['7']],
    [{ primes: 84 }, ['2²×3×7', '2*2*3*7'], ['4×21', '2×3×7']],
  ])('reads %j', (answer, good, bad) => {
    for (const s of good) expect(isRight(answer, s), s).toBe(true);
    for (const s of bad) expect(isRight(answer, s), s).toBe(false);
  });
});

/** What the correction ends on, without its typography: « $AC^2 = 64$, donc $AC = 8$ cm » holds 8. */
const bare = (text) =>
  text
    .replace(/\\,|\{,\}|[\s\u00a0\u202f$]/g, (m) => (m === '{,}' ? '.' : ''))
    .replace(/(\d),(\d)/g, '$1.$2')
    .replace(/−/g, '-');
const holds = (answer, text) => {
  const t = bare(text);
  const number = (n) => new RegExp(`(^|[^\\d.])${String(n).replace('.', '\\.')}(?![\\d]|\\.\\d)`).test(t);
  if (answer.frac) return t.includes(`{${answer.frac[0]}}{${answer.frac[1]}}`);
  if (answer.expr) return t.includes(bare(answer.expr));
  if (answer.set) return answer.set.every(number);
  if (answer.order) return (t.match(/</g) ?? []).length === answer.order.length - 1;
  if (answer.factor) return t.includes(answer.factor);
  if (answer.pi) return t.includes(`${answer.pi}\\pi`);
  if (answer.name) return t.includes(answer.name);
  if (answer.such) {
    const example = /Parexemple(\d+)/.exec(t)[1];
    return isRight(answer, example);
  }
  if (answer.num === undefined) return true;
  // a third is written as a fraction
  return (
    number(answer.num) || [2, 3, 4, 5, 6, 8, 9, 10, 12].some((d) => t.includes(`{${Math.round(answer.num * d)}}{${d}}`))
  );
};

describe('every answer is the one its correction ends on', () => {
  const asked = [
    ...EXAMS.flatMap((e) => e.auto.map((q) => [`exam ${e.number}`, q])),
    ...ALL_SERIES.flatMap((list, i) => list.map((q) => [`series ${i + 1}`, q])),
  ];
  it.each(asked.map(([where, q]) => [where, q.text, q]))('%s: %s', (where, text, q) =>
    expect(holds(q.answer, q.solution), `${JSON.stringify(q.answer)} in ${q.solution}`).toBe(true),
  );
  it.each(Object.entries(PAGES))('the six exercises of the page « %s »', (key, page) => {
    expect(page.exercises).toHaveLength(6);
    for (const e of page.exercises) {
      expect(holds(e.answer, e.lines.join(' ')), `${JSON.stringify(e.answer)} in ${e.lines.join(' ')}`).toBe(true);
      if (e.answer.pick) expect(e.answer.pick[e.answer.ok]).toBeTruthy();
    }
  });
});

describe('the weekly series', () => {
  it('nine questions each, and never the same series twice', () => {
    for (const list of ALL_SERIES) expect(list).toHaveLength(9);
    expect(new Set(ALL_SERIES.map((list) => list.map((q) => q.text).join('|'))).size).toBe(SERIES_COUNT);
  });
  it('one more every Monday, until the exam', () => {
    expect(openSeries(new Date(2026, 11, 1))).toBe(1);
    for (let n = 1; n <= SERIES_COUNT; n++) {
      expect(mondayOf(n).getDay()).toBe(1);
      expect(openSeries(mondayOf(n)), `series ${n}`).toBe(n);
      const sunday = new Date(mondayOf(n));
      sunday.setDate(sunday.getDate() + 6);
      expect(openSeries(sunday), `the Sunday of ${n}`).toBe(n);
    }
    expect(mondayOf(SERIES_COUNT) < EXAM_DAY).toBe(true);
    expect(openSeries(new Date(2027, 8, 1))).toBe(SERIES_COUNT);
  });
});

describe('the pages of the chapters', () => {
  it('a test on 20 and a model answer of five pieces for each chapter, and for Pythagoras', () => {
    const keys = [...codes, 'pythagore'].sort();
    expect(Object.keys(TESTS).sort()).toEqual(keys);
    expect(Object.keys(MODELS).sort()).toEqual(keys);
    for (const key of keys) {
      const { auto, exercises } = TESTS[key];
      expect(auto, key).toHaveLength(6);
      expect(
        exercises.map((e) => e.points),
        key,
      ).toEqual([6, 6]);
      expect(sum([...auto.map((q) => q.points), ...exercises.map((e) => e.points), ...WRITING.map(([, p]) => p)])).toBe(
        20,
      );
      for (const e of exercises) expect(e.questions.some(isBold), e.title).toBe(true);
      expect(MODELS[key].strips, key).toHaveLength(5);
      expect(MODELS[key].notYet, key).toHaveLength(5);
    }
  });
  it('one page for each address, its choices right', () => {
    expect(Object.keys(PAGES)).toEqual(Object.keys(CHAPTER_PAGES));
    for (const [key, page] of Object.entries(PAGES)) {
      expect(codes, key).toContain(page.code);
      expect(page.code).toBe(CHAPTER_PAGES[key].code);
      expect(TESTS[page.test], key).toBeTruthy();
      expect(free.scene[key] && free.seo.page[key], key).toBeTruthy();
      for (const q of page.sort) expect(page.names[q.right], `${key}: ${q.text}`).toBeTruthy();
    }
  });
});

describe('the mathematics of the solutions', () => {
  it('the mock exam 1', () => {
    const a = [32, 35, 38, 40, 41, 44, 46, 50, 62, 72];
    expect(sum(a) / 10).toBe(46);
    expect(a.filter((v) => v > 52)).toHaveLength(2);
    expect((sum(a) + 20 * 49) / 30).toBe(48);
    const N = (x) => 0.5 * x + 2;
    const P = (x) => Math.min(x, 6);
    expect(N(8)).toBe(P(8));
    expect([7, 8, 9].map((x) => P(x) < Math.min(N(x), 0.8 * x))).toEqual([false, false, true]);
    expect([0.6 * 6, 0.6 * 8].map((v) => v.toFixed(2))).toEqual(['3.60', '4.80']);
    expect((3.6 / 10) * 8).toBeCloseTo(2.88);
  });

  it('the Thalès page: six exercises, no more', () => {
    expect(THALES.exercises).toHaveLength(6);
    const typed = ['15', '5', '6', undefined, '9', '1,2'];
    THALES.exercises.forEach((e, i) =>
      expect(isRight(e.answer, e.answer.pick ? e.answer.ok : typed[i]), `exercise ${i + 1}`).toBe(true),
    );
    expect((10 * 6) / 4).toBe(15);
    expect((7.5 * 2) / 3).toBe(5);
    expect((9 * 4) / 6).toBe(6);
    expect(4 / 6).toBe(6 / 9);
    expect((12 * 1.5) / 2).toBe(9);
  });

  it('the mock exams 2 and 3', () => {
    expect((40 - 4 - 10) / 40).toBe(13 / 20);
    expect(10 / 50).toBe(1 / 5);
    const deg = Math.PI / 180;
    expect((10 * Math.cos(50 * deg)).toFixed(1)).toBe('6.4');
    expect((10 * Math.sin(50 * deg)).toFixed(1)).toBe('7.7');
    expect(Math.round((100 * Math.cos(50 * deg) * Math.sin(50 * deg)) / 2)).toBe(25);
    const f = (x) => x * (x - 6) + 8;
    expect([5, 2, 4, 3, 1].map(f)).toEqual([3, 0, 0, -1, 3]);
    expect([192 * Math.PI, 4 * Math.PI].map(Math.round)).toEqual([603, 13]);
    expect((192 - 36) / 16).toBe(9.75);
    expect([2 ** 2 * 3 ** 2 * 7, 2 ** 2 * 3 ** 2 * 5]).toEqual([252, 180]);
    expect(sum([1, 2, 3, 4, 5].map((n) => 10 * n + 10))).toBe(200);
  });

  it('the two reference papers of the ministry', () => {
    expect(sum([1500, 1530, 1550, 1600, 1650, 1700, 1800, 2000, 3000, 3500]) / 10).toBe(1983);
    expect(10 * 15 + 60).toBe(30 * 7);
    expect(((4 / 6) * Math.sqrt(12)).toFixed(1)).toBe('2.3');
    const deg = Math.PI / 180;
    expect([5 * Math.cos(35 * deg), 5 * Math.sin(35 * deg), 10 * Math.sin(35 * deg)].map((v) => v.toFixed(1))).toEqual([
      '4.1',
      '2.9',
      '5.7',
    ]);
    expect((25 * Math.sin(35 * deg) * Math.cos(35 * deg)).toFixed(1)).toBe('11.7');
  });

  it('the reference papers are sat like ours: 6 points, then 4 an exercise, a chapter everywhere', () => {
    expect(REFERENCES).toHaveLength(2);
    for (const { auto, exercises, writing } of REFERENCES) {
      expect(auto).toHaveLength(9);
      expect(sum(auto.map((q) => q.points))).toBe(6);
      expect(exercises.map((e) => e.points)).toEqual([4, 4, 4]);
      expect(sum(writing.map(([, points]) => points))).toBe(2);
      for (const q of [...auto, ...exercises, ...exercises.flatMap((e) => e.questions)])
        if (q.chapter || q.answer) expect(codes, q.text ?? q.title).toContain(q.chapter);
    }
  });

  it('the answers of the reference papers are read as a pupil types them', () => {
    const typed = [
      ['7/20', '260,21', '13', '1+3/100 < 1,25 < 1,3 < 7/4', 'x = 9', '−5a − 13', 'EFM', '30 cm', '18 €'],
      ['9', '4', '7', '10 017', '(3x+5)(3x-5)', '7', '6π', 'centre B, 120° et 240°', '6'],
    ];
    const wrong = [
      ['14/40', '260', '37', '1,25 < 1,3', '-9', '-5a+13', 'EBM', '18', '35'],
      ['-9', '6', '12', '10 007', '(3x-5)²', '3', '18,8', 'centre A, 120°', '12'],
    ];
    REFERENCES.forEach(({ auto }, p) =>
      auto.forEach(({ answer, text }, i) => {
        expect(isRight(answer, typed[p][i]), text).toBe(true);
        expect(isRight(answer, wrong[p][i]), text).toBe(false);
      }),
    );
    const { answer } = REFERENCES[1].auto[7];
    for (const said of [
      'B 120',
      'les deux rotations ont pour centre B et pour angle 120°',
      '2 rotations de centre B, d’angle 120° et −120°',
      'B ; 120 degrés, sens horaire puis anti-horaire',
    ])
      expect(isRight(answer, said), said).toBe(true);
    for (const said of ['B', '120°', 'centre B, 60°', 'centre B 120° et centre C 120°'])
      expect(isRight(answer, said), said).toBe(false);
  });

  it('every figure named exists', () => {
    const named = [
      ...EXAMS.flatMap((e) => [...e.auto, ...e.exercises]),
      ...ALL_SERIES.flat(),
      ...Object.values(TESTS).flatMap((x) => [...x.auto, ...x.exercises]),
      ...Object.values(PROBLEMS).flat(),
      ...Object.values(MODELS),
      ...Object.values(PAGES).flatMap((p) => [...p.exercises, ...p.sort, p.rule]),
    ];
    for (const { figure } of named) if (typeof figure === 'string') expect(FIGURES[figure], figure).toBeTruthy();
  });
});

describe('the problems of the chapters', () => {
  it('two for each chapter: four questions at least, one in bold, each with its hint and its solution', () => {
    expect(Object.keys(PROBLEMS).sort()).toEqual([...codes].sort());
    for (const [chapter, list] of Object.entries(PROBLEMS)) {
      expect(list, chapter).toHaveLength(2);
      for (const { title, questions } of list) {
        expect(questions.length, title).toBeGreaterThanOrEqual(4);
        expect(questions.some(isBold), title).toBe(true);
        for (const q of questions) {
          expect(q.text && q.hint, title).toBeTruthy();
          expect(q.lines.length, title).toBeGreaterThan(0);
        }
      }
    }
  });
});

describe('the mark of the brevet', () => {
  const flat = (v) => ({ cc: v, fr: v, hg: v, emc: v, sc: v, or: v, ma: v });
  it('40 % the year, 60 % the exams', () => {
    expect(brevetMark(flat(10))).toBeCloseTo(10);
    expect(brevetMark({ ...flat(0), cc: 20 })).toBeCloseTo(8);
    expect(brevetMark({ ...flat(10), ma: 11 })).toBeCloseTo(10.12);
    expect(mathsNeeded(flat(10), 10)).toBe(10);
  });
  it('12, 14, 16 and 18 change the mention', () => {
    expect([9.99, 10, 12, 14, 16, 18].map(mentionOf)).toEqual(['missing', 'ok', 'ab', 'b', 'tb', 'jury']);
  });
});

describe('the revision plan', () => {
  it('ends on the Monday of the exam, and holds every chapter once as new, from any day of the year', () => {
    expect(EXAM_DAY.getDay()).toBe(1);
    for (const day of [new Date(2026, 11, 16), new Date(2027, 2, 1), new Date(2027, 4, 3), new Date(2027, 5, 14)]) {
      const weeks = planOf(codes, day);
      expect(weeks).toHaveLength(mondays(day).length);
      expect(
        weeks.filter((w) => w.kind === 'new').flatMap((w) => w.chapters),
        String(day),
      ).toEqual(codes);
    }
    expect(planOf(codes, new Date(2027, 5, 27))).toEqual([]);
    expect(planOf([], new Date(2026, 11, 16)).some((w) => w.kind === 'new')).toBe(false);
  });
});

describe('the row of the free pages', () => {
  it('names every page, and the list of « Brevet 2027 » shows them all', () => {
    for (const key of Object.keys(PATHS)) expect(free.tabs[key], key).toBeTruthy();
    expect(['hub', ...free.hub.items.map((o) => o.to)].sort()).toEqual(Object.keys(PATHS).sort());
  });
});

describe('the words', () => {
  const all = [free, EXAMS, ALL_SERIES, TESTS, MODELS, PAGES, FORMULAS, PROBLEMS, REFERENCES, WRITING].flatMap(values);

  it('French typography, and nothing left to fill', () => {
    for (const s of all) {
      expect(s, s).not.toMatch(/undefined|\bBEM\b|wilaya|Terminale/);
      expect(s.replace(/\$[^$]*\$/g, ''), s).not.toContain("'");
    }
    // the content's own spaces are made unbreakable when it is drawn (words.js); the texts of the pages carry theirs
    for (const s of values(free)) expect(s, s).not.toMatch(/ [:;!?]/);
  });

  it('the numbers the pages give are the real ones', () => {
    const plain = values(free).join('\n').replace(/[  ]/g, ' ');
    for (const [, n] of plain.matchAll(/(\d+) chapitres/g)) expect(Number(n)).toBe(units.length);
    for (const [, n] of plain.matchAll(/(\d+) exercices par leçon/g)) expect(Number(n)).toBe(50);
  });
});
