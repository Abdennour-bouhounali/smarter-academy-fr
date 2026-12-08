// The island's rules: a statement read as an equation, the place of each step, the stars — checked against values
// computed here by plain arithmetic.
import { describe, it, expect } from 'vitest';
import { layout, member, spaced, starsFor, stationOf } from './rules';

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

describe('the words and the stars', () => {
  it('a member is written as on a copy', () => {
    expect([member(3, 2), member(1, 8), member(1, 0), member(0, 6), member(0, 0)]).toEqual([
      '3x + 2',
      'x + 8',
      'x',
      '6',
      '0',
    ]);
  });
  it('no miss gives three stars, one or two give two, more give one', () => {
    expect([0, 1, 2, 3, 9].map(starsFor)).toEqual([3, 2, 2, 1, 1]);
  });
});

describe('the warm-up is a road', () => {
  const items = Array.from({ length: 6 }, (_, k) => ({ q: `q${k}` }));
  const L = layout([
    { id: 'warm', quiz: { items } },
    { id: 'k1', station: {} },
  ]);
  const Q = L.steps[0].quiz;
  it('one stretch per question: its three boards, then its barrier, then the next stretch — and the door far after', () => {
    expect(Q.boards).toHaveLength(6);
    Q.boards.forEach((xs, k) => {
      expect(xs).toHaveLength(3);
      expect(Math.min(...xs)).toBeGreaterThan(k ? Q.gates[k - 1] : Q.from);
      expect(Math.max(...xs)).toBeLessThan(Q.gates[k]);
    });
    // the next step (a station's sea) comes only after the last barrier, and after Coco's perch
    expect(L.steps[1].wall).toBeGreaterThan(Q.gates[5] + 400);
    expect(L.steps[0].after).toBeGreaterThan(Q.gates[5]);
    expect(Q.gates[5] - Q.from).toBeGreaterThan(5000);
  });
});

describe('Coco’s road: every answer has its place, between a step and the next', () => {
  const steps = [
    { id: 'a', rounds: [] },
    { id: 'b', station: {} },
    { id: 'c', rounds: [] },
  ];
  const L = layout(steps, { volley: true });
  it('three questions of three answers after each step but the last, in order along the road', () => {
    expect(L.steps[2].volley).toBeUndefined();
    for (const i of [0, 1]) {
      const all = L.steps[i].volley.flat();
      expect(L.steps[i].volley.map((q) => q.length)).toEqual([3, 3, 3]);
      expect([...all].sort((u, v) => u - v)).toEqual(all);
      // 300 apart at least: a jump over a coconut never lands on the next answer
      for (let k = 1; k < all.length; k++) expect(all[k] - all[k - 1]).toBeGreaterThanOrEqual(300);
      expect(all[0]).toBeGreaterThan(L.steps[i].after + 300);
      // the door or the sea of the next step stands after the last answer
      expect(L.steps[i + 1].wall).toBeGreaterThan(all.at(-1) + 170);
      expect(L.lands.some(([a, b]) => a < all[0] && all.at(-1) + 170 < b)).toBe(true);
    }
  });
  it('a lesson without Coco’s questions keeps a short road', () => {
    expect(layout(steps).steps[0].volley).toBeUndefined();
    expect(layout(steps).end).toBeLessThan(L.end);
  });
});

describe('where each step stands', () => {
  const steps = [
    { id: 'a', rounds: [] },
    { id: 'b', station: {} },
    { id: 'c', station: {} },
    { id: 'd', rounds: [] },
  ];
  const L = layout(steps);
  it('one wall per step, from left to right, and the flag after the last', () => {
    const walls = L.steps.map((p) => p.wall);
    expect(walls).toHaveLength(4);
    expect([...walls].sort((u, v) => u - v)).toEqual(walls);
    expect(L.end).toBeGreaterThan(walls.at(-1));
  });
  it('a station ends its land with an arm of sea of 440, and Zéro is stopped on the land before it', () => {
    for (const p of L.steps.filter((x) => x.gap)) {
      expect(p.gap[1] - p.gap[0]).toBe(440);
      expect(p.wall).toBeLessThan(p.gap[0]);
      expect(L.lands.some(([a, b]) => a <= p.wall && p.wall <= b)).toBe(true);
      // the sea is between two pieces of land
      expect(L.lands.some(([, b]) => b === p.gap[0])).toBe(true);
      expect(L.lands.some(([a]) => a === p.gap[1])).toBe(true);
    }
    expect(L.lands).toHaveLength(3);
  });
  it('Coco’s perch stands between each step and the next, on the land', () => {
    L.steps.forEach((p, i) => {
      if (i === L.steps.length - 1) return expect(p.after).toBeUndefined();
      const from = p.gap ? p.gap[1] : p.wall + 70;
      expect(p.after, `step ${i}`).toBeGreaterThan(from);
      expect(p.after + 150, `step ${i}`).toBeLessThan(L.steps[i + 1].wall);
      expect(L.lands.some(([a, b]) => a < p.after && p.after + 150 < b)).toBe(true);
    });
  });
  it('an arch stands on the land, and every gem hangs over the land', () => {
    for (const p of L.steps.filter((x) => !x.gap))
      expect(L.lands.some(([a, b]) => a < p.wall && p.wall + 70 < b)).toBe(true);
    for (const g of L.gems) expect(L.lands.some(([a, b]) => a < g.x && g.x < b)).toBe(true);
  });
});

describe('French spacing at display', () => {
  it('a no-break space before « : » and inside « », a narrow one before « ; ? ! »', () => {
    expect(spaced('Attention : un piège ; lequel ? Celui-ci !')).toBe(
      'Attention\u00a0: un piège\u202f; lequel\u202f? Celui-ci\u202f!',
    );
    expect(spaced('« de » se lit « fois »')).toBe('«\u00a0de\u00a0» se lit «\u00a0fois\u00a0»');
    expect(spaced('*quelle grandeur cherche-t-on ?*')).toBe('*quelle grandeur cherche-t-on\u202f?*');
  });
  it('a formula and a tag are left as they are; what is already spaced stays', () => {
    expect(spaced('$a : b$ et <b class="x y">gras</b> : oui')).toBe('$a : b$ et <b class="x y">gras</b>\u00a0: oui');
    expect(spaced('Rappel\u00a0: déjà fait\u202f!')).toBe('Rappel\u00a0: déjà fait\u202f!');
    expect(spaced(null)).toBe('');
  });
});
