import { describe, expect, it } from 'vitest';
import {
  ROUND, STARS, targetsFor, pointTargets, positionOf, entryOf, savedUnits, modeOf, deal, verdictOf, lineLayout,
  wrapLabel, shortTitle, nextChapters, journeyView, hasQuestionIn, readLength, unitsOf,
} from './journeyModel';

// A small net of its own: two units of 3e, three lessons, five items (one of 4e).
const UNITS = [
  { code: 'u-b', grade: '3e', order: 1, title: 'Unité B' },
  { code: 'u-a', grade: '3e', order: 0, title: 'Unité A' },
  { code: 'u-4', grade: '4e', order: 0, title: 'Unité 4e' },
];
const LESSONS = new Map([
  ['la1', { code: 'la1', unit: 'u-a', order: 0 }],
  ['la2', { code: 'la2', unit: 'u-a', order: 1 }],
  ['lb1', { code: 'lb1', unit: 'u-b', order: 2 }],
  ['l4', { code: 'l4', unit: 'u-4', order: 0 }],
]);
const HOME = { 'i.b1': 'lb1', 'i.a2': 'la2', 'i.a1': 'la1', 'i.a3': 'la1', 'i.4': 'l4' };
const ITEMS = [
  { id: 'i.b1', grade: '3e' },
  { id: 'i.a2', grade: '3e' },
  { id: 'i.a1', grade: '3e' },
  { id: 'i.a3', grade: '3e' },
  { id: 'i.4', grade: '4e' },
];
const net = { items: ITEMS, units: UNITS, lessons: LESSONS, home: (id) => (HOME[id] ? { code: HOME[id] } : null) };
const ALL = { 'i.b1': [1, 2], 'i.a2': [1], 'i.a1': [1, 2], 'i.a3': [], 'i.4': [1] };

describe('the targets of a check', () => {
  it('takes the items of the tapped units, in chapter order (unit, then lesson, then the net)', () => {
    expect(targetsFor({ units: ['u-b', 'u-a'], grade: '3e', availability: ALL, net })).toEqual(['i.a1', 'i.a2', 'i.b1']);
    expect(targetsFor({ units: ['u-b'], grade: '3e', availability: ALL, net })).toEqual(['i.b1']);
  });
  it('« Je ne sais plus » (null) takes every unit of his grade, never another grade', () => {
    expect(targetsFor({ units: null, grade: '3e', availability: ALL, net })).toEqual(['i.a1', 'i.a2', 'i.b1']);
  });
  it('leaves out an item with no question: its chapter is never asked', () => {
    expect(targetsFor({ units: ['u-a'], grade: '3e', availability: ALL, net })).not.toContain('i.a3');
    expect(targetsFor({ units: ['u-a'], grade: '3e', availability: {}, net })).toEqual([]);
  });
  it('is capped by the server’s max', () => {
    expect(targetsFor({ units: null, grade: '3e', availability: ALL, max: 2, net })).toEqual(['i.a1', 'i.a2']);
  });
  it('« Le point » takes one unit only', () => {
    expect(pointTargets({ unit: 'u-a', grade: '3e', availability: ALL, net })).toEqual(['i.a1', 'i.a2']);
  });
  it('lists the units of a grade in their order', () => {
    expect(unitsOf('3e', UNITS).map((u) => u.code)).toEqual(['u-a', 'u-b']);
  });
  it('the delivered net: 3e has 13 units and some targets', () => {
    expect(unitsOf('3e')).toHaveLength(13);
  });
});

describe('rounds, stops and where he resumes', () => {
  const a = (correct, unsure = false) => ({ itemId: 'x', level: 1, correct, unsure });
  it('a round is eight stops', () => expect(ROUND).toBe(8));
  it('starts at round 1, stop 0', () => {
    expect(positionOf([])).toEqual({ asked: 0, round: 1, stop: 0, petals: [], roundEnded: false });
  });
  it('resumes mid-round with the petals of this round only', () => {
    const answers = [...Array(8).fill(a(true)), a(false), a(false, true), a(true)];
    const p = positionOf(answers);
    expect(p).toMatchObject({ asked: 11, round: 2, stop: 3, roundEnded: false });
    expect(p.petals).toEqual(['wrong', 'unsure', 'right']);
  });
  it('after the eighth stop, the round has ended (he has not chosen yet) unless nothing is left', () => {
    const answers = Array(8).fill(a(true));
    expect(positionOf(answers)).toMatchObject({ round: 1, stop: 8, roundEnded: true });
    expect(positionOf(answers, { finished: true }).roundEnded).toBe(false);
  });
  it('the engine replayed in rounds of eight: the round ends at 8, not at 12', () => {
    const targets = Array.from({ length: 10 }, (_, i) => `t${i}`);
    const availability = Object.fromEntries(targets.map((t) => [t, [1, 2]]));
    const answers = targets.slice(0, 8).map((itemId) => ({ itemId, level: 1, correct: true, unsure: false }));
    const v = journeyView({ targets, answers }, availability, new Set(), { prereqs: () => [] });
    expect(v.roundEnded).toBe(true);
    expect(v.next).toEqual({ itemId: 't8', level: 1 });
  });
  it('a level the server has no more questions for is skipped', () => {
    const has = hasQuestionIn({ t: [1, 2] }, new Set(['t:1']));
    expect(has('t', 1)).toBe(false);
    expect(has('t', 2)).toBe(true);
  });
});

describe('the first screen', () => {
  it('arrival, ride, map, point, disabled', () => {
    expect(entryOf({ enabled: true })).toBe('intro');
    expect(entryOf({ enabled: true, active: { answers: [] } })).toBe('ride');
    expect(entryOf({ enabled: true, last: { answers: [] } })).toBe('map');
    expect(entryOf({ enabled: true, active: { kind: 'point' } })).toBe('point');
    expect(entryOf({ enabled: true, last: {} }, 'u-a')).toBe('point');
    expect(entryOf({ enabled: false, active: {} })).toBe('disabled');
  });
  it('reads the saved units, null for « Je ne sais plus » or nothing said', () => {
    expect(savedUnits({ profile: { units: ['u-a'] } })).toEqual(['u-a']);
    expect(savedUnits({ profile: { units: null } })).toBeNull();
    expect(savedUnits({ profile: null })).toBeNull();
  });
});

describe('how a question is met', () => {
  const choice = (contents, extra = {}) => ({
    statement: { content: '', ...extra },
    question: { answerType: 'choice', statement: 'La fraction $\\dfrac{34}{51}$ est-elle irréductible ?', choices: contents.map((content, i) => ({ id: 'ABCD'[i], content })) },
  });
  it('a typed answer goes to a shelter', () => {
    expect(modeOf({ statement: {}, question: { answerType: 'rational', statement: 'Calcule.' } })).toBe('typed');
  });
  it('a short choice goes on parcels', () => {
    expect(modeOf(choice(['Oui', 'Non']))).toBe('parcels');
    expect(modeOf(choice(['$3x+12$', '$3x+4$', '$x+12$']))).toBe('parcels');
  });
  it('a long label, a figure, a table or five choices go to a shelter as big keys', () => {
    expect(modeOf(choice(['Parce que le numérateur et le dénominateur sont pairs tous les deux', 'Non']))).toBe('buttons');
    expect(modeOf(choice(['Oui', 'Non'], { figure: { kind: 'chart' } }))).toBe('buttons');
    expect(modeOf(choice(['Oui', 'Non'], { table: { rows: [] } }))).toBe('buttons');
    expect(modeOf(choice(['1', '2', '3', '4', '5']))).toBe('buttons');
  });
  it('reads a formula by its symbols, not its LaTeX', () => {
    expect(readLength('$\\dfrac{34}{51}$')).toBe(5);
  });
  it('deals the choices anew, never twice in a row in the same order', () => {
    const cs = [{ id: 'A' }, { id: 'B' }, { id: 'C' }];
    let last = null;
    for (let k = 0; k < 200; k += 1) {
      const d = deal(cs, last);
      expect(d.map((c) => c.id).sort()).toEqual(['A', 'B', 'C']);
      if (last) expect(d.map((c) => c.id)).not.toEqual(last);
      last = d.map((c) => c.id);
    }
  });
  it('even a random that always says the same thing gives another order', () => {
    const cs = [{ id: 'A' }, { id: 'B' }];
    const d = deal(cs, ['B', 'A'], () => 0);
    expect(d.map((c) => c.id)).toEqual(['A', 'B']);
    expect(deal(cs, ['A', 'B'], () => 0.99).map((c) => c.id)).toEqual(['B', 'A']);
  });
  it('the feedback comes from the server’s verdict alone; « Pas sûr » earns more stars than a wrong guess', () => {
    expect(verdictOf({ correct: true, unsure: false })).toBe('right');
    expect(verdictOf({ correct: false, unsure: false })).toBe('wrong');
    expect(verdictOf({ correct: false, unsure: true })).toBe('unsure');
    expect(STARS.unsure).toBeGreaterThan(STARS.wrong);
  });
});

describe('the tram line', () => {
  it('lays 13 stops as the mockup: 7 on top, 6 below, one track', () => {
    const { stops, track } = lineLayout(13);
    expect(stops.filter((s) => s.up)).toHaveLength(7);
    expect(stops.filter((s) => !s.up)).toHaveLength(6);
    expect(track).toMatch(/^M150 300 H1190 A/);
    expect(stops[6].x).toBe(1190);
    expect(stops[7].x).toBe(1190);
  });
  it('works from 10 to 16 stops: in the stage, in order along the line, never two at one place', () => {
    for (let n = 10; n <= 16; n += 1) {
      const { stops, spacing } = lineLayout(n);
      expect(stops).toHaveLength(n);
      expect(spacing).toBeGreaterThan(120);
      stops.forEach((s, i) => {
        expect(s.x).toBeGreaterThanOrEqual(150);
        expect(s.x).toBeLessThanOrEqual(1190);
        if (i) expect(s.frac).toBeGreaterThan(stops[i - 1].frac);
      });
      expect(new Set(stops.map((s) => `${s.x},${s.y}`)).size).toBe(n);
    }
  });
  it('wraps a name in three lines at most', () => {
    expect(wrapLabel('Programmer : blocs, boucles et scripts', 15)).toEqual(['Programmer :', 'blocs, boucles', 'et scripts']);
    expect(wrapLabel('Trigonométrie', 15)).toEqual(['Trigonométrie']);
    expect(wrapLabel('a b c d e f g h', 1)).toHaveLength(3);
  });
  it('names a chapter short on a chip', () => {
    expect(shortTitle('Thalès et triangles semblables')).toBe('Thalès');
    expect(shortTitle('Programmer : blocs, boucles et scripts')).toBe('Programmer');
  });
  it('the next chapters: the server’s next first, then to work, not measured, almost', () => {
    const readiness = {
      next: { unitCode: 'c' },
      units: [
        { code: 'a', state: 'almost' },
        { code: 'b', state: 'not_measured' },
        { code: 'c', state: 'to_work' },
        { code: 'd', state: 'to_work' },
        { code: 'e', state: 'ready' },
      ],
    };
    expect(nextChapters(readiness).map((u) => u.code)).toEqual(['c', 'd', 'b']);
    expect(nextChapters(null)).toEqual([]);
  });
});
