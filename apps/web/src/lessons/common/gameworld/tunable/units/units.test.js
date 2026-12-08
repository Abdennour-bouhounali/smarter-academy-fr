// The scene kind `units` — its pure part: what his two slots say, the needle sent where his sentence says, the words
// of a miss (HIS sentence, his number with HIS unit — never the reading), and the data the scene refuses to play.
import { describe, it, expect } from 'vitest';
import { answerOf, checkUnits, meaningOf, missAnswer, missSentence, readOf, sentenceOf, sheetOf } from './units';

// the day in May at Lyon, every 2 h (the atelier's « Une journée de mai »), written again
const MAY = { 6: 9, 8: 11, 10: 15, 12: 19, 14: 22, 16: 23, 18: 20, 20: 16, 22: 13 };
const SPEC = () => ({
  kind: 'units',
  curve: {
    name: 't',
    sit: 'day',
    x: { lo: 6, hi: 22, tick: 2, step: 1 },
    y: { lo: 0, hi: 30, tick: 5, step: 1 },
    xUnit: 'h',
    yUnit: '°C',
  },
  sentence: 'À {x} h, il faisait {y} °C.',
  rulers: {
    x: { what: 'une heure', where: 'sur la bande des heures' },
    y: { what: 'une température', where: 'sur le mât' },
  },
  goals: [
    { kind: 'tag', xs: [10, 12], battery: 4 },
    { kind: 'write', xs: [20, 6], battery: 4 },
    { kind: 'tell', items: [{ x: 18 }, { y: 11 }], spare: [{ x: 12 }, { y: 9 }], need: 2, battery: 4 },
    { kind: 'once', pool: [{ x: 16 }, { x: 14 }, { x: 22 }] },
  ],
});
const but = (change) => {
  const s = SPEC();
  change(s);
  return s;
};

describe('the kind `units`: a reading and its meaning', () => {
  it('the paper is the atelier’s day in May, exact at every measure', () => {
    const sheet = sheetOf(SPEC());
    Object.entries(MAY).forEach(([x, y]) => expect(sheet.f(Number(x)), x).toBe(y));
    expect([sheet.x.unit, sheet.y.unit]).toEqual(['h', '°C']);
  });

  it('his two slots say which number goes with which ruler — or nothing while one is empty', () => {
    expect(meaningOf({ in: 'x', out: 'y' }, 10, 15)).toEqual({ at: 10, value: 15 });
    expect(meaningOf({ in: 'y', out: 'x' }, 10, 15)).toEqual({ at: 15, value: 10 });
    expect(meaningOf({ in: 'x', out: null }, 10, 15)).toBeNull();
  });

  it('the needle goes where his sentence says: the paper agrees, or not, or the place is off the paper', () => {
    const sheet = sheetOf(SPEC());
    expect(readOf(sheet, 10, 15)).toMatchObject({ on: true, ok: true });
    expect(readOf(sheet, 15, 10)).toMatchObject({ on: true, ok: false });
    expect(readOf(sheet, 23, 16)).toMatchObject({ on: false, ok: false });
  });

  it('a question asks an image (read on the pole) or an antecedent (read on the band of hours)', () => {
    expect(answerOf(SPEC(), { x: 18 })).toEqual({ n: 20, unit: 'y' });
    expect(answerOf(SPEC(), { y: 11 })).toEqual({ n: 8, unit: 'x' });
    expect(answerOf(SPEC(), { y: 9 })).toEqual({ n: 6, unit: 'x' });
  });
});

describe('the kind `units`: a miss says what HIS choice gave', () => {
  it('a sentence the paper does not show: his sentence, where the needle went — never the reading', () => {
    const S = SPEC();
    expect(sentenceOf(S, 15, 10)).toBe('À $15$ h, il faisait $10$ °C.');
    const s = missSentence(S, sheetOf(S), 15, 10);
    expect(s).toContain('À $15$ h, il faisait $10$ °C.');
    expect(s).toMatch(/l’aiguille n’est pas à \$10\$\s°C/);
    expect(missSentence(S, sheetOf(S), 23, 16)).toContain('n’est pas sur la bande');
  });

  it('a number with the other ruler’s unit: what is asked, and where it is read', () => {
    const S = SPEC();
    const s = missAnswer(S, sheetOf(S), { x: 18 }, 20, 'x');
    expect(s).toMatch(/Tu réponds \$20\$\sh/);
    expect(s).toContain('une température');
    expect(s).toContain('sur le mât');
    expect(missAnswer(S, sheetOf(S), { y: 11 }, 8, 'y')).toContain('une heure');
  });

  it('a number that is not the reading: his number, never the reading', () => {
    const S = SPEC();
    const img = missAnswer(S, sheetOf(S), { x: 18 }, 22, 'y');
    expect(img).toMatch(/Tu réponds \$22\$\s°C/);
    expect(img).not.toContain('$20$');
    const ant = missAnswer(S, sheetOf(S), { y: 11 }, 10, 'x');
    expect(ant).toMatch(/À \$10\$\sh, l’aiguille n’est pas à \$11\$\s°C/);
    expect(ant).not.toContain('$8$');
  });
});

describe('the kind `units`: data the scene cannot play', () => {
  it('the lesson’s shape is playable', () => {
    expect(() => checkUnits(SPEC())).not.toThrow();
  });

  it.each([
    ['no curve', (s) => delete s.curve],
    ['one unit for both rulers', (s) => (s.curve.yUnit = 'h')],
    ['a sentence without its numbers', (s) => (s.sentence = 'Il faisait beau.')],
    ['no words for a ruler', (s) => delete s.rulers.y],
    ['a reading between two measures', (s) => (s.goals[0].xs = [11])],
    ['a temperature met twice', (s) => (s.goals[2].items = [{ x: 18 }, { y: 15 }])],
    ['questions that always take the same unit', (s) => (s.goals[2].items = [{ x: 18 }, { x: 12 }])],
    ['a question that asks nothing', (s) => (s.goals[3].pool = [{}])],
    ['fewer questions than needed', (s) => (s.goals[2].need = 9)],
    ['a battery of nine', (s) => (s.goals[0].battery = 9)],
    ['an unknown goal', (s) => s.goals.push({ kind: 'dance', battery: 2 })],
  ])('%s throws', (_, change) => {
    expect(() => checkUnits(but(change))).toThrow(/^units:/);
  });
});
