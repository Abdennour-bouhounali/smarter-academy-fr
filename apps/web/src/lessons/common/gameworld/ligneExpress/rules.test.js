import { describe, expect, it } from 'vitest';
import { verifyClaim } from '../kit/claims';
import { seeded } from './art';
import * as R from './rules';

describe('Ligne Express — the rules', () => {
  it('the map opens what he did and where he is, never ahead; a teacher opens all', () => {
    // he is at the GPS (index 2): the check-up and the borne done
    expect([0, 1, 2, 3, 4, 5].map((i) => R.reachable(i, 2))).toEqual([true, true, true, false, false, false]);
    expect([0, 1, 2, 3, 4, 5].every((i) => R.reachable(i, 0, { preview: true }))).toBe(true);
    expect([0, 1, 2, 3, 4, 5].every((i) => R.reachable(i, 5, { finished: true }))).toBe(true);
    expect(R.reachable(1, 0)).toBe(false);
  });
  it('writes numbers the French way and reads what he typed', () => {
    expect(R.fr(1500)).toBe('1 500');
    expect(R.fr(17.5)).toBe('17,5');
    expect(R.fr(4.25, 1)).toBe('4,3');
    expect(R.typed(' 1 500 ')).toBe(1500);
    expect(R.typed('12,5')).toBe(12.5);
    expect(R.typed('abc')).toBe(null);
    expect(R.typed('')).toBe(null);
  });

  it('deals the three gates of a question, one right, in a new order', () => {
    const q = {
      topic: 't',
      q: '?',
      right: 'A',
      wrong: [
        ['B', 'b'],
        ['C', 'c'],
      ],
    };
    const g = R.gatesOf(q, () => 0.1);
    expect(g.map((x) => x.text).sort()).toEqual(['A', 'B', 'C']);
    expect(g.filter((x) => x.right)).toHaveLength(1);
    expect(g.find((x) => x.text === 'B').why).toBe('b');
  });

  it('the check-up names each missed topic once', () => {
    const qs = [{ topic: 'a' }, { topic: 'a' }, { topic: 'b' }, { topic: 'c' }];
    expect(R.checkReport(qs, [false, false, true, false])).toEqual({ right: 1, total: 4, missed: ['a', 'c'] });
  });

  it('a formula is tested on his ticket, line by line', () => {
    const rows = [
      [3, 12],
      [7, 28],
    ];
    expect(R.tileOnTicket({ f: (x) => 4 * x }, rows).ok).toBe(true);
    const wrong = R.tileOnTicket({ f: (x) => x + 4 }, rows);
    expect(wrong.ok).toBe(false);
    expect(wrong.lines.map((l) => l.ok)).toEqual([false, false]);
  });

  // 2026-12-07: the station's free play — its goals are the wishes of the teammates who come for a pack
  it('the station: each client asks for what he has not done yet, then for an exact charge', () => {
    expect(R.stationWish([], 4).id).toBe('first');
    expect(R.stationWish([[3, 12]], 4).id).toBe('long');
    expect(
      R.stationWish(
        [
          [3, 12],
          [12, 48],
        ],
        4,
      ).id,
    ).toBe('other');
    const three = [
      [3, 12],
      [12, 48],
      [7, 28],
    ];
    expect(R.stationWish(three, 4).id).toBe('full');
    const full = [...three, [25, 100]];
    for (let seed = 1; seed <= 20; seed += 1) {
      const wish = R.stationWish(full, 4, seeded(seed));
      expect(wish.id).toBe('exact');
      // a multiple of the rate under 100 %, of a duration he has not tried
      expect(wish.target % 4).toBe(0);
      expect(wish.target).toBeGreaterThanOrEqual(8);
      expect(wish.target).toBeLessThan(100);
      expect(full.map(([x]) => x)).not.toContain(wish.target / 4);
    }
    expect(R.wishMet({ id: 'first' }, 1, 4)).toBe(true);
    expect(R.wishMet({ id: 'long' }, 9, 36)).toBe(false);
    expect(R.wishMet({ id: 'long' }, 10, 40)).toBe(true);
    expect(R.wishMet({ id: 'other' }, 3, 12, three)).toBe(false);
    expect(R.wishMet({ id: 'other' }, 5, 20, three)).toBe(true);
    expect(R.wishMet({ id: 'full' }, 24, 96)).toBe(false);
    expect(R.wishMet({ id: 'full' }, 25, 100)).toBe(true);
    expect(R.wishMet({ id: 'exact', target: 36 }, 9, 36)).toBe(true);
    expect(R.wishMet({ id: 'exact', target: 36 }, 10, 40)).toBe(false);
  });

  // 2026-12-07, the plan's diagnosis: what he did to get a wrong number
  it('a wrong number has a family when a known slip explains it', () => {
    expect(R.familyOf('image', { a: 4, x: 17 }, 21)).toBe('additive');
    expect(R.familyOf('image', { a: 4, x: 17 }, 72)).toBe('count');
    expect(R.familyOf('image', { a: 4, x: 17 }, 64)).toBe('count');
    expect(R.familyOf('image', { a: 4, x: 20 }, 5)).toBe('inverse');
    expect(R.familyOf('image', { a: 4, x: 17 }, 70)).toBe(null);
    expect(R.familyOf('image', { a: 4, x: 17 }, null)).toBe(null);
    expect(R.familyOf('antecedent', { a: 4, c: 36 }, 32)).toBe('undo');
    expect(R.familyOf('antecedent', { a: 4, c: 36 }, 144)).toBe('undo');
    expect(R.familyOf('antecedent', { a: 4, c: 36 }, 9)).toBe(null);
    expect(R.familyOf('coefficient', { x: 36, y: 252 }, 216)).toBe('undo');
    expect(R.familyOf('coefficient', { x: 36, y: 252 }, 36 / 252)).toBe('inverse');
  });
  it('the station: a duration for an exact charge is told by what it gives', () => {
    expect(R.reverseVerdict(4, 36, 9).ok).toBe(true);
    const low = R.reverseVerdict(4, 36, 8);
    expect(low.ok).toBe(false);
    expect(low.msg).toContain('32 %');
    expect(low.msg).not.toMatch(/(^|[^\d])9([^\d]|$)/);
    expect(R.reverseVerdict(4, 36, 32).msg).toContain('c’est trop');
    expect(R.reverseVerdict(4, 36, null).ok).toBe(false);
  });

  // owner, 2026-12-02: a wrong answer never reveals the right one
  it('a wrong answer says what HIS number does, never the right one', () => {
    const cases = [
      [R.borneVerdict(4, 17, 70), '68'],
      [R.gpsVerdict(6, 85, 500), '510'],
      [R.convoyVerdict('Nova', 36, 252, 8), ' 7 '],
      [R.ladlesVerdict(40, 520, 12), '13 '],
    ];
    cases.forEach(([v, right]) => {
      expect(v.ok).toBe(false);
      expect(v.msg).not.toContain(right);
    });
    expect(R.borneVerdict(4, 17, 70).msg).toContain('17,5 min');
    expect(R.convoyVerdict('Nova', 36, 252, 8).msg).toContain('36 m devant Nova');
    expect(R.ladlesVerdict(40, 520, 12).msg).toContain('480 g');
  });

  it('the right answers are right', () => {
    expect(R.borneVerdict(4, 17, 68).ok).toBe(true);
    expect(R.gpsVerdict(6, 85, 510).ok).toBe(true);
    expect(R.convoyVerdict('Nova', 36, 252, 7).ok).toBe(true);
    expect(R.ladlesVerdict(40, 520, 13).ok).toBe(true);
    expect(R.bowlVerdict(250, false).ok).toBe(true);
    expect(R.bowlVerdict(250, true).ok).toBe(false);
    expect(
      R.modelVerdict(40, 40, [
        [0, 0],
        [1, 40],
      ]).ok,
    ).toBe(true);
    expect(
      R.modelVerdict(40, 30, [
        [0, 0],
        [1, 40],
      ]).msg,
    ).toContain('30 g');
  });

  it('the ruler fits only when every dot is on it', () => {
    const dots = [
      [10, 90],
      [20, 80],
      [30, 70],
    ];
    expect(R.rulerFits(dots, [0, 100], [100, 0])).toBe(true);
    expect(R.rulerFits(dots, [0, 100], [100, 60])).toBe(false);
    expect(R.distanceToLine([0, 0], [0, 10], [10, 10])).toBeCloseTo(10);
  });

  it('a first try is a claim the server checks: the right number holds, another does not', () => {
    expect(verifyClaim(R.evidenceOf('lineaire', 68, 68).claim)).toBe(true);
    expect(verifyClaim(R.evidenceOf('lineaire', 68, 70).claim)).toBe(false);
    expect(verifyClaim(R.evidenceOf('droite', 510, 510).claim)).toBe(true);
    expect(verifyClaim(R.evidenceOf('coefficient', 7, 7).claim)).toBe(true);
    expect(verifyClaim(R.evidenceOf('modeliser', 13, 12).claim)).toBe(false);
    expect(R.evidenceOf('modeliser', 13, 13).key).toBe('modeliser');
  });

  // round 2 (owner, 2026-12-06): free play on each place
  it('a charger: what it gives after x minutes, never over 100 %', () => {
    const chargers = [
      { id: 'A', name: 'Borne A', rate: 4, start: 0 },
      { id: 'B', name: 'Borne B', rate: 5, start: 0 },
      { id: 'C', name: 'Borne Turbo', rate: 2, start: 20 },
    ];
    expect(R.chargeOf(chargers[0], 7)).toBe(28);
    expect(R.chargeOf(chargers[2], 7)).toBe(34);
    expect(R.chargeOf(chargers[1], 30)).toBe(100);
  });

  it('the ticket keeps its last rows, never fewer than three of charger A', () => {
    const rows = [
      { id: 'A', x: 1 },
      { id: 'A', x: 2 },
      { id: 'A', x: 3 },
      { id: 'C', x: 1 },
      { id: 'B', x: 1 },
    ];
    expect(R.trimRows(rows, 4).map((r) => `${r.id}${r.x}`)).toEqual(['A1', 'A2', 'A3', 'B1']);
    expect(R.trimRows([...rows, { id: 'A', x: 4 }], 4).map((r) => `${r.id}${r.x}`)).toEqual(['A2', 'A3', 'B1', 'A4']);
  });

  it('the GPS: a steady ride is a·s, a ride in traffic adds its steps and is not on one line', () => {
    expect(R.rideDots({ a: 6 }, 45)).toEqual([
      [15, 90],
      [30, 180],
      [45, 270],
    ]);
    const jam = R.rideDots({ steps: [120, 30, 0, 90] }, 60);
    expect(jam).toEqual([
      [15, 120],
      [30, 150],
      [45, 150],
      [60, 240],
    ]);
    expect(R.rulerFits(jam, [15, 120], [60, 240])).toBe(false);
  });

  it('the scale: proportional only when 0 ladle shows 0 g', () => {
    const K = { per: 40, bowl: 250 };
    expect(R.scaleShows(K, 3, true, 0)).toBe(370);
    expect(R.scaleIsProportional(K, true, 0)).toBe(false);
    expect(R.scaleIsProportional(K, true, 250)).toBe(true);
    expect(R.scaleIsProportional(K, false, 0)).toBe(true);
    // a TARE with flour already in the bowl: 0 on the display, but not proportional to the ladles
    expect(R.scaleShows(K, 2, true, 330)).toBe(0);
    expect(R.scaleIsProportional(K, true, 330)).toBe(false);
  });

  it('the rush gives stars by right answers', () => {
    expect(R.rushStars(8, 8)).toBe(3);
    expect(R.rushStars(7, 8)).toBe(3);
    expect(R.rushStars(5, 8)).toBe(2);
    expect(R.rushStars(3, 8)).toBe(1);
    // owner, 2026-12-07 (decision 6): an evening finished never shows three empty stars
    expect(R.rushStars(2, 8)).toBe(1);
    expect(R.rushStars(0, 8)).toBe(1);
  });

  it('the rush multiplier only goes up, and a right answer after a miss is a « Rebond »', () => {
    expect(R.rushGain(1, false)).toEqual({ mult: 1, points: 100 });
    expect(R.rushGain(2, false)).toEqual({ mult: 1, points: 100 });
    expect(R.rushGain(3, false)).toEqual({ mult: 2, points: 200 });
    expect(R.rushGain(5, true)).toEqual({ mult: 3, points: 350 });
    expect(R.rushGain(8, false).mult).toBe(4);
    // a miss changes nothing of the count of right answers: the multiplier cannot come down
    const mults = [1, 2, 3, 4, 5, 6, 7, 8].map((n) => R.rushGain(n, false).mult);
    expect(mults).toEqual([...mults].sort((a, b) => a - b));
  });

  it('a calculation of the road is dealt from its spec, and a wrong result is told by HIS number', () => {
    const one = () => 0;
    const p = R.calcOf(['×', 4, [12, 15]], one);
    expect(p).toMatchObject({ tex: '4 \\times 12', r: 48 });
    const q = R.calcOf(['÷', 40, [480, 520]], one);
    expect(q).toMatchObject({ tex: '480 \\div 40', r: 12 });
    expect(R.calcVerdict(p, 48).ok).toBe(true);
    expect(R.calcVerdict(q, 12).ok).toBe(true);
    expect(R.calcVerdict(p, null).ok).toBe(false);
    [
      [p, 50, '48'],
      [p, 52, '48'],
      [q, 13, '12'],
    ].forEach(([c, v, right]) => {
      const out = R.calcVerdict(c, v);
      expect(out.ok).toBe(false);
      expect(out.msg).not.toMatch(new RegExp(`(^|[^\\d])${right}([^\\d]|$)`));
    });
    expect(R.calcVerdict(p, 52).msg).toContain('4 \\times 13');
    expect(R.calcVerdict(q, 13).msg).toContain('520');
  });
});
