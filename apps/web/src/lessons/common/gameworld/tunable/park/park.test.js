import { describe, expect, it } from 'vitest';
import { answers, checkPark, countLines, tagged, tagsRight } from './park';

const machine = { name: 'p', mods: 'times:2|plus:1', unitX: 'heures', unitY: '€' };
const spec = {
  kind: 'park',
  machine,
  goals: [
    { kind: 'match', cars: [2, 4, 5, 7], tickets: [9, 15], battery: 5 },
    { kind: 'words', xs: [3, 6], battery: 4 },
    {
      kind: 'ask',
      items: [
        { word: 'image', xs: [8] },
        { word: 'antecedent', ys: [17] },
      ],
      battery: 4,
    },
    { kind: 'once', pool: [39] },
  ],
};

describe('the scene kind `park` (the price known, the hours looked for)', () => {
  const S = checkPark(spec);
  it('the terminal writes its count line by line', () => {
    expect(countLines(S.machine.mods, 4)).toEqual(['4 \\times 2 = 8', '8 + 1 = 9']);
  });
  it('the tags are right only with the image on what comes out', () => {
    expect(tagsRight({ image: 'y', antecedent: 'x' })).toBe(true);
    expect(tagsRight({ image: 'x', antecedent: 'y' })).toBe(false);
    expect(tagged({ image: 'x', antecedent: 'y' }, 'antecedent', 4, 9)).toBe(9);
    expect(tagged({ image: null, antecedent: 'x' }, 'image', 4, 9)).toBe(null);
  });
  it('an image is the price counted, an antecedent any hours that give the price', () => {
    expect(answers(S.machine.f, { word: 'image', x: 8 }, 17)).toBe(true);
    expect(answers(S.machine.f, { word: 'image', x: 8 }, 16)).toBe(false);
    expect(answers(S.machine.f, { word: 'antecedent', y: 17 }, 8)).toBe(true);
    expect(answers(S.machine.f, { word: 'antecedent', y: 17 }, 7)).toBe(false);
  });
  it('refuses a ticket that is the price of no parked car, or of two', () => {
    const bad =
      (tickets, cars = [2, 4, 5, 7]) =>
      () =>
        checkPark({ ...spec, goals: [{ kind: 'match', cars, tickets, battery: 5 }] });
    expect(bad([10])).toThrow(/exactly one/);
    expect(bad([9], [4, 4, 5])).toThrow(/same hours/);
  });
});
