import { describe, expect, it } from 'vitest';
import {
  answerOf,
  askedOf,
  askTex,
  boardTex,
  calcOf,
  calcTex,
  checkRate,
  findUnits,
  gaugeAt,
  handlesOf,
  holdTex,
  measureOf,
  mustChoose,
  numTex,
  numText,
  opOf,
  outcomeOf,
  playOf,
  rangeOf,
  rateOf,
  resultUnit,
  rightUnit,
  rowTex,
  runWords,
  setHandle,
  startHis,
  stepChoice,
  unitsOf,
  unitText,
  winOf,
  workOf,
} from './rate';

const S = { host: 'Le maître-nageur' };
const FIND = { kind: 'find' };
const USE = { kind: 'use' };
const CHECK = { kind: 'check' };
const U = (tops, bottoms = []) => [tops, bottoms];
const river = { q: 'speed', uA: 'm', uB: 'min', a: 90, b: 3 };
const pump = { q: 'flow', uA: 'L', uB: 'min', a: 240, b: 8 };
const foam = { q: 'dens', uA: 'g', uB: 'L', a: 180, b: 6, look: 'foam' };
const far = { q: 'speed', uA: 'm', uB: 'min', r: 30, known: 'B', val: 7 };
const long = { q: 'flow', uA: 'L', uB: 'min', r: 30, known: 'A', val: 360 };
const board = {
  x: { v: 240, u: U(['L']) },
  op: '÷',
  y: { v: 30, u: U(['L'], ['min']) },
  opts: [U(['L'], ['min']), U(['L', 'L'], ['min']), U(['min']), U(['L'])],
};
const wrongBoard = {
  x: { v: 360, u: U(['L']) },
  op: '×',
  y: { v: 30, u: U(['L'], ['min']) },
  opts: [U(['min']), U(['L', 'L'], ['min']), U(['L'], ['min'])],
};

describe('rate — units are worked like numbers', () => {
  it('a unit is written the way it is said', () => {
    expect(unitText(U(['m'], ['s']))).toBe('m/s');
    expect(unitText(U(['L']))).toBe('L');
    expect(unitText(U(['m', 's']))).toBe('m·s');
    expect(unitText(U(['L', 'L'], ['min']))).toBe('L²/min');
    expect(unitText(U(['m'], ['s', 's']))).toBe('m/s²');
    expect(unitText(U([], ['min']))).toBe('1/min');
    expect(unitText(U([]))).toBe('sans unité');
  });
  it('a unit names what it measures, when it measures something of these places', () => {
    expect(measureOf(U(['m'], ['s']))).toBe('une vitesse');
    expect(measureOf(U(['km'], ['h']))).toBe('une vitesse');
    expect(measureOf(U(['L'], ['min']))).toBe('un débit');
    expect(measureOf(U(['m³'], ['h']))).toBe('un débit');
    expect(measureOf(U(['g'], ['L']))).toBe('une masse volumique');
    expect(measureOf(U(['min']))).toBe('une durée');
    expect(measureOf(U(['L']))).toBe('un volume');
    expect(measureOf(U(['kg']))).toBe('une masse');
    expect(measureOf(U(['m']))).toBe('une distance');
    expect(measureOf(U(['L', 'L'], ['min']))).toBeNull();
    expect(measureOf(U(['s'], ['m']))).toBeNull();
  });
  it('a division turns its second unit over; what is on top and below cancels', () => {
    const w = workOf(U(['L']), '÷', U(['L'], ['min']));
    expect(w.left).toEqual(U(['L']));
    expect(w.right).toEqual(U(['min'], ['L']));
    expect(w.struck).toEqual([[true], [], [false], [true]]);
    expect(w.unit).toEqual(U(['min']));
    expect(workOf(U(['m'], ['s']), '×', U(['s'])).unit).toEqual(U(['m']));
    expect(workOf(U(['L']), '×', U(['L'], ['min'])).unit).toEqual(U(['L', 'L'], ['min']));
    expect(workOf(U(['L']), '÷', U(['min'])).unit).toEqual(U(['L'], ['min']));
    expect(workOf(U(['kg']), '÷', U(['kg'], ['L'])).unit).toEqual(U(['L']));
  });
  it('the board shows the units as fractions, turns a division over, then strikes', () => {
    expect(boardTex(board, 0)).toBe('\\text{L} \\;\\div\\; \\dfrac{\\text{L}}{\\text{min}}');
    expect(boardTex(board, 1)).toBe('\\text{L} \\times \\dfrac{\\text{min}}{\\text{L}}');
    expect(boardTex(board, 2)).toBe(
      '\\cancel{\\text{L}} \\times \\dfrac{\\text{min}}{\\cancel{\\text{L}}} = \\text{min}',
    );
    expect(boardTex(wrongBoard, 2)).toBe('\\text{L} \\times \\dfrac{\\text{L}}{\\text{min}} = \\text{L²/min}');
    expect(calcTex(board)).toBe('240\\,\\text{L} \\div 30\\,\\text{L/min}');
  });
  it('a number is written the French way, its thousands apart', () => {
    expect(numTex(10800)).toBe('10\\,800');
    expect(numTex(2.5)).toBe('2{,}5');
    expect(numText(10800)).toBe('10\u202f800');
    expect(numText(0.75)).toBe('0,75');
  });
});

describe('rate — a quantity found from two measures', () => {
  it('the quantity is the quotient; three units are offered, the first is the quotient’s', () => {
    expect(rateOf(river)).toBe(30);
    expect(rateOf(pump)).toBe(30);
    expect(rateOf(foam)).toBe(30);
    expect(findUnits(river).map(unitText)).toEqual(['m/min', 'min/m', 'm·min']);
    expect(unitsOf(FIND, foam).map(unitText)).toEqual(['g/L', 'L/g', 'g·L']);
    expect(answerOf(FIND, river)).toEqual([30, 0]);
    expect(winOf(FIND, river)).toEqual({ v: 30, unit: 0 });
    expect(handlesOf(FIND)).toEqual(['v', 'unit']);
    expect(startHis(FIND)).toEqual({ v: 0, unit: -1 });
  });
  it('the right number with the right unit holds; the buoy is played, nothing else is drawn', () => {
    const o = outcomeOf(FIND, river, { v: 30, unit: 0 });
    expect(o).toMatchObject({ ok: true, why: null, values: [30, 0], reached: 90, target: 90, mark: null, count: 3 });
    expect(playOf(FIND, river, { v: 30, unit: 0 }, o)).toEqual([{ run: true }]);
    expect(runWords(S, FIND, river, o, { v: 30, unit: 0 })).toContain('$90 \\div 3 = 30$');
    expect(runWords(S, FIND, river, o, { v: 30, unit: 0 })).toContain('à chaque minute');
    expect(runWords(S, FIND, foam, outcomeOf(FIND, foam, { v: 30, unit: 0 }), { v: 30, unit: 0 })).toContain(
      'pour chaque litre',
    );
  });
  it('a wrong number is played: where HIS quantity would have led, more or less than the measure', () => {
    const his = { v: 27, unit: 0 };
    const o = outcomeOf(FIND, river, his);
    expect(o).toMatchObject({ ok: false, why: 'value', mark: 81, ref: 90 });
    expect(playOf(FIND, river, his, o)).toEqual([{ run: true }, { run: true, ghost: true }]);
    const words = runWords(S, FIND, river, o, his);
    expect(words).toContain('$81$');
    expect(words).toContain('moins que les $90$');
    expect(words).not.toContain('$30$');
    expect(holdTex(FIND, river, o, his)).toContain('<');
    const over = outcomeOf(FIND, river, { v: 270, unit: 0 });
    expect(runWords(S, FIND, river, over, { v: 270, unit: 0 })).toContain('plus que les $90$');
  });
  it('the right number with another unit is refused for its unit — and says what that unit would mean', () => {
    const flipped = outcomeOf(FIND, pump, { v: 30, unit: 1 });
    expect(flipped).toMatchObject({ ok: false, why: 'unit', mark: null });
    expect(runWords(S, FIND, pump, flipped, { v: 30, unit: 1 })).toContain('min/L');
    const product = outcomeOf(FIND, pump, { v: 30, unit: 2 });
    expect(runWords(S, FIND, pump, product, { v: 30, unit: 2 })).toContain('multiplication');
    expect(mustChoose(FIND, { v: 30, unit: -1 })).toContain('unité');
    expect(mustChoose(FIND, { v: 30, unit: 0 })).toBeNull();
  });
});

describe('rate — a measure found from the quantity', () => {
  it('a duration known: he multiplies; a distance or a volume known: he divides', () => {
    expect([opOf(far), askedOf(far)]).toEqual([0, 210]);
    expect([opOf(long), askedOf(long)]).toEqual([1, 12]);
    expect(answerOf(USE, far)).toEqual([0, 210]);
    expect(winOf(USE, long)).toEqual({ op: 1, v: 12 });
    expect(handlesOf(USE)).toEqual(['op', 'v']);
    expect(mustChoose(USE, { op: -1, v: 12 })).toContain('opération');
  });
  it('a distance announced is planted, then the buoy drifts: over or under, the measure is not said', () => {
    const his = { op: 0, v: 180 };
    const o = outcomeOf(USE, far, his);
    expect(o).toMatchObject({ ok: false, why: 'value', mark: 180, reached: 210, ref: 210, count: 7 });
    expect(playOf(USE, far, his, o)).toEqual([{ mark: true }, { mark: true, run: true }]);
    const words = runWords(S, USE, far, o, his);
    expect(words).toContain('la mesure en donne plus');
    expect(words).not.toContain('210');
    expect(holdTex(USE, far, o, his)).not.toContain('210');
    expect(runWords(S, USE, far, outcomeOf(USE, far, { op: 0, v: 300 }), { op: 0, v: 300 })).toContain('moins');
  });
  it('a duration announced is PLAYED: the pump runs for HIS duration', () => {
    const his = { op: 1, v: 10 };
    const o = outcomeOf(USE, long, his);
    expect(o).toMatchObject({ ok: false, why: 'value', reached: 300, target: 360, mark: null, count: 10 });
    expect(playOf(USE, long, his, o)).toEqual([{ run: true }]);
    const words = runWords(S, USE, long, o, his);
    expect(words).toContain('$300$');
    expect(words).toContain('moins que les $360$');
    expect(words).not.toContain('$12$');
  });
  it('the other operation is refused by its units, and nothing is played', () => {
    const his = { op: 0, v: 10800 };
    const o = outcomeOf(USE, long, his);
    expect(o).toMatchObject({ ok: false, why: 'op' });
    expect(playOf(USE, long, his, o)).toEqual([]);
    expect(runWords(S, USE, long, o, his)).toContain('ne serait pas en min');
    expect(runWords(S, USE, far, outcomeOf(USE, far, { op: 1, v: 4 }), { op: 1, v: 4 })).toContain(
      'ne serait pas en m',
    );
    expect(holdTex(USE, long, o, his)).toContain('\\ne');
  });
  it('a hit is confirmed by its units', () => {
    const his = { op: 1, v: 12 };
    const o = outcomeOf(USE, long, his);
    expect(o.ok).toBe(true);
    const words = runWords(S, USE, long, o, his);
    expect(words).toContain('$360 \\div 30 = 12$');
    expect(words).toContain('\\cancel{\\text{L}}');
    expect(rowTex(USE, long, o, his)).toContain('= 12');
  });
});

describe('rate — the unit of a calculation', () => {
  it('ONE of the units offered is the result’s', () => {
    expect(resultUnit(board)).toEqual(U(['min']));
    expect(rightUnit(board)).toBe(2);
    expect(rightUnit(wrongBoard)).toBe(1);
    expect(calcOf(board)).toBe(8);
    expect(calcOf(wrongBoard)).toBe(10800);
    expect(answerOf(CHECK, board)).toEqual([2]);
    expect(rangeOf(CHECK, 'unit', board)).toEqual([0, 1, 2, 3]);
    expect(askTex(CHECK, wrongBoard, { unit: -1 })).toContain('10\\,800');
  });
  it('a hit works the units on the board; a miss shows nothing and does not say the unit', () => {
    const hit = outcomeOf(CHECK, board, { unit: 2 });
    expect(hit).toMatchObject({ ok: true, values: [2] });
    expect(playOf(CHECK, board, { unit: 2 }, hit)).toEqual([{ step: 1 }, { step: 2 }]);
    expect(runWords(S, CHECK, board, hit, { unit: 2 })).toContain('c’est une durée');
    const miss = outcomeOf(CHECK, board, { unit: 0 });
    expect(miss).toMatchObject({ ok: false, why: 'unit' });
    expect(playOf(CHECK, board, { unit: 0 }, miss)).toEqual([]);
    const words = runWords(S, CHECK, board, miss, { unit: 0 });
    expect(words).toContain('L/min');
    expect(words).not.toMatch(/des min\b/);
    expect(holdTex(CHECK, board, miss, { unit: 0 })).toContain('\\text{L/min}');
    expect(holdTex(CHECK, board, miss, { unit: 0 })).not.toContain('\\text{min}');
  });
});

describe('rate — his handles, the gauge', () => {
  it('a number stays in its range; a word is one of its choices', () => {
    expect(setHandle(FIND, { v: 0, unit: -1 }, 'v', 12000)).toEqual({ v: 9999, unit: -1 });
    expect(setHandle(FIND, { v: 5, unit: -1 }, 'v', -3)).toEqual({ v: 0, unit: -1 });
    expect(setHandle(FIND, { v: 5, unit: -1 }, 'unit', 2)).toEqual({ v: 5, unit: 2 });
    const his = { v: 5, unit: 1 };
    expect(setHandle(FIND, his, 'unit', 7)).toBe(his);
    expect(setHandle(CHECK, { unit: -1 }, 'unit', 3, board)).toEqual({ unit: 3 });
    expect(setHandle(CHECK, { unit: 0 }, 'unit', 3, wrongBoard)).toEqual({ unit: 0 });
  });
  it('↑ ↓ walk the choices in the order the screen shows', () => {
    expect(stepChoice([2, 0, 1], -1, 1)).toBe(2);
    expect(stepChoice([2, 0, 1], -1, -1)).toBe(1);
    expect(stepChoice([2, 0, 1], 2, 1)).toBe(0);
    expect(stepChoice([2, 0, 1], 1, 1)).toBe(2);
  });
  it('the reference amount stands at 0.7 of the gauge; nothing leaves it', () => {
    expect(gaugeAt(90, 90)).toBeCloseTo(0.7, 9);
    expect(gaugeAt(45, 90)).toBeCloseTo(0.35, 9);
    expect(gaugeAt(900, 90)).toBe(0.95);
    expect(gaugeAt(0, 90)).toBe(0);
  });
});

describe('rate — a place the scene cannot play is refused', () => {
  const place = (goal) => ({ goals: [goal] });
  it('accepts the three kinds', () => {
    expect(() => checkRate(place({ kind: 'find', pool: [river, pump, foam] }))).not.toThrow();
    expect(() => checkRate(place({ kind: 'use', pool: [far, long] }))).not.toThrow();
    expect(() => checkRate(place({ kind: 'check', pool: [board, wrongBoard] }))).not.toThrow();
    expect(checkRate(place({ kind: 'find', pool: [river] })).host).toBe('Le maître-nageur');
  });
  it('refuses a quotient that is not whole, an answer that is not whole, a one-launch pool of one', () => {
    expect(() => checkRate(place({ kind: 'find', pool: [{ ...river, a: 100 }] }))).toThrow(/whole quantity/);
    expect(() => checkRate(place({ kind: 'use', pool: [{ ...long, val: 100 }] }))).toThrow(/whole answer/);
    expect(() => checkRate(place({ kind: 'find', once: true, pool: [river] }))).toThrow(/another question/);
    expect(() => checkRate(place({ kind: 'find', pool: [river, river] }))).toThrow(/dealt once/);
    expect(() => checkRate(place({ kind: 'find', pool: [{ ...river, uB: 'jour' }] }))).toThrow(/units/);
    expect(() => checkRate(place({ kind: 'speed', pool: [river] }))).toThrow(/kind/);
    expect(() => checkRate({ goals: [] })).toThrow(/goals/);
  });
  it('refuses a board whose result is offered twice, or not at all', () => {
    const none = { ...board, opts: [U(['L'], ['min']), U(['L']), U(['L', 'L'], ['min'])] };
    expect(() => checkRate(place({ kind: 'check', pool: [none] }))).toThrow(/ONE unit/);
    const twice = { ...board, opts: [U(['min']), U(['min']), U(['L'])] };
    expect(() => checkRate(place({ kind: 'check', pool: [twice] }))).toThrow(/ONE unit/);
    expect(() => checkRate(place({ kind: 'check', pool: [{ ...board, op: '+' }] }))).toThrow(/× or ÷/);
  });
});
