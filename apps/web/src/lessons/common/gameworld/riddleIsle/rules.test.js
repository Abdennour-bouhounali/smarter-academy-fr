// A statement read as an equation (what is left of the island's rules) — checked against values computed here by
// plain arithmetic.
import { describe, it, expect } from 'vitest';
import { stationOf } from './rules';

const station = (clues, extra = {}) => ({
  who: 'Awa',
  answer: (x) => `x = ${x}`,
  text: [
    ...clues.map(([clue, n]) => ({ clue, n, t: `${n}` })),
    { clue: null, t: '7 h' },
    { who: true, t: 'un panier' },
    { who: false, t: 'les dattes', why: 'connu' },
  ],
  ...extra,
});

describe('a statement read as an equation', () => {
  it('3 crates and 2 weights against 1 crate and 8 weights: x = 3, both members 11', () => {
    const d = stationOf(
      station([
        ['Lx', 3],
        ['Lc', 2],
        ['Rx', 1],
        ['Rc', 8],
      ]),
    );
    expect(d.eq).toEqual({ Lx: 3, Lc: 2, Rx: 1, Rc: 8 });
    expect(d.x).toBe(3);
    expect(d.value).toBe(11);
    expect(3 * 3 + 2).toBe(3 + 8);
    expect(d.answer).toBe('x = 3');
  });
  it('a pan with no weight is read as zero: 4x = x + 12 gives x = 4', () => {
    const d = stationOf(
      station([
        ['Lx', 4],
        ['Rc', 12],
        ['Rx', 1],
      ]),
    );
    expect([d.x, d.value]).toEqual([4, 16]);
  });
  it('refuses what the balance cannot play: no whole solution, a negative one, the same crates on both pans', () => {
    const bad = [
      [
        ['Lx', 3],
        ['Rx', 1],
        ['Rc', 7],
      ], // 2x = 7
      [
        ['Lx', 3],
        ['Lc', 9],
        ['Rx', 1],
        ['Rc', 1],
      ], // 2x = −8
      [
        ['Lx', 2],
        ['Rx', 2],
        ['Rc', 4],
      ], // 0x = 4
      [
        ['Lx', 2],
        ['Rc', 14],
      ], // more than 12 weights on a pan
    ];
    for (const clues of bad) expect(() => stationOf(station(clues)), JSON.stringify(clues)).toThrow();
  });
  it('refuses a statement with no unknown to name, or with two', () => {
    const s = station([
      ['Lx', 2],
      ['Rc', 6],
    ]);
    expect(() => stationOf({ ...s, text: s.text.filter((p) => p.who !== true) })).toThrow();
    expect(() => stationOf({ ...s, text: [...s.text, { who: true, t: 'autre' }] })).toThrow();
  });
});
