// « Vers le brevet — Puissances et racine carrée »: the shape of the unit's content and the numbers of its manipulations.
import { describe, expect, it } from 'vitest';
import { UNIT } from './brevet';
import { AREAS, COMMAS, LIFTS, nearestTenth, powerTex, sciFault, sideVerdict, writtenWith } from './manips';
import { LESSON_CONFIG } from './lesson.config';

describe('the revision of « Puissances et racine carrée »', () => {
  it('has the unit’s three lessons, each with its manipulation, and a map that places them', () => {
    expect(UNIT.id).toBe(LESSON_CONFIG.unit);
    expect(UNIT.lessons.map((l) => l.id)).toEqual(['negatif', 'scientifique', 'racine']);
    for (const l of UNIT.lessons) {
      expect(typeof l.Manip, l.id).toBe('function');
      expect(UNIT.map.tiles[l.id], l.id).toBeTruthy();
      expect(l.words.length, l.id).toBe(3);
    }
    for (const link of UNIT.map.links) expect(UNIT.links[link.id], link.id).toBeTruthy();
  });
  it('a solved line and a quiz question have ONE right option, never always at the same place', () => {
    const places = [];
    for (const ex of UNIT.solved) {
      expect(ex.picture.steps.length).toBe(ex.lines.length);
      for (const l of ex.lines) {
        expect(l.options.filter((o) => o.ok).length, l.tag).toBe(1);
        expect(new Set(l.options.map((o) => o.t)).size, l.tag).toBe(3);
        places.push(l.options.findIndex((o) => o.ok));
      }
    }
    expect(new Set(places).size).toBe(3);
    for (const q of UNIT.quiz) {
      expect(q.choices.filter((c) => c.ok).length, q.q).toBe(1);
      expect(
        UNIT.lessons.some((l) => l.id === q.lesson),
        q.q,
      ).toBe(true);
    }
    expect(new Set(UNIT.quiz.map((q) => q.choices.findIndex((c) => c.ok))).size).toBe(3);
    for (const l of UNIT.lessons) expect(UNIT.quiz.filter((q) => q.lesson === l.id).length, l.id).toBe(3);
  });
  it('the solved exercises’ numbers hold: 500 grains of pollen, a rope of √29 m', () => {
    expect(1e-2 / 2e-5).toBeCloseTo(500, 6);
    expect(0.5 * 10 ** 3).toBe(5 * 10 ** 2);
    expect(2 ** 2 + 5 ** 2).toBe(29);
    expect(Math.round(Math.sqrt(29) * 10) / 10).toBe(5.4);
    expect(Math.round(Math.sqrt(29) * 1000) / 1000).toBe(5.385);
  });
});

describe('the three manipulations', () => {
  it('the lift goes down to a negative exponent, and a power under 1 is a fraction', () => {
    for (const l of LIFTS) {
      expect(l.to).toBeLessThan(0);
      expect(l.from).toBeGreaterThan(l.to);
      expect(Math.abs(l.from) <= 3 && Math.abs(l.to) <= 3).toBe(true);
    }
    expect(powerTex(2, 3)).toBe('8');
    expect(powerTex(2, 0)).toBe('1');
    expect(powerTex(2, -3)).toBe('\\dfrac{1}{8}');
    expect(powerTex(10, -2)).toBe('\\dfrac{1}{100}');
  });
  it('the comma: the number never changes, only one writing is scientific', () => {
    const value = (tex) => Number(tex.replace(/\\,/g, '').replace('{,}', '.'));
    expect(writtenWith(COMMAS[0], 0)).toBe('62\\,500');
    expect(writtenWith(COMMAS[0], 4)).toBe('6{,}25');
    expect(writtenWith(COMMAS[1], 0)).toBe('0{,}000\\,48');
    expect(writtenWith(COMMAS[1], -4)).toBe('4{,}8');
    for (const item of COMMAS) {
      const whole = value(writtenWith(item, 0));
      for (let n = Math.min(0, item.e) - 1; n <= Math.max(0, item.e) + 1; n++) {
        const front = value(writtenWith(item, n));
        expect(front * 10 ** n).toBeCloseTo(whole, 9);
        expect(sciFault(item, n) === null).toBe(front >= 1 && front < 10);
        if (front >= 10) expect(sciFault(item, n)).toBe('many');
        if (front < 1) expect(sciFault(item, n)).toBe('zero');
      }
    }
  });
  it('the square: only the nearest tenth is right, and the root is never whole', () => {
    expect(AREAS.map(nearestTenth)).toEqual([8.4, 3.2]);
    for (const a of AREAS) {
      const x = nearestTenth(a);
      expect(Number.isInteger(Math.sqrt(a))).toBe(false);
      expect(sideVerdict(a, x)).toBe('right');
      const other = x > Math.sqrt(a) ? Math.round((x - 0.1) * 10) / 10 : Math.round((x + 0.1) * 10) / 10;
      expect(sideVerdict(a, other)).toBe('near');
      expect(Math.abs(x * x - a)).toBeLessThan(Math.abs(other * other - a));
      expect(sideVerdict(a, 1)).toBe('small');
      expect(sideVerdict(a, 10)).toBe('big');
    }
  });
});
