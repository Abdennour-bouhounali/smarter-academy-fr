// « Vers le brevet — Résoudre des équations »: the shape of the unit's content and the numbers of its manipulations.
import { describe, expect, it } from 'vitest';
import { UNIT } from './brevet';
import { DATA } from './manips';
import { LESSON_CONFIG } from './lesson.config';
import { V } from '../../../../../common/gameworld/vault';

describe('the revision of « Résoudre des équations »', () => {
  it('has the unit’s four lessons, each with its manipulation, and a map that places them', () => {
    expect(UNIT.id).toBe(LESSON_CONFIG.unit);
    expect(UNIT.lessons.map((l) => l.id)).toEqual(['fractions', 'equation', 'produit', 'carre']);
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
        places.push(l.options.findIndex((o) => o.ok));
      }
    }
    expect(new Set(places).size).toBeGreaterThan(1);
    for (const q of UNIT.quiz) {
      expect(q.choices.filter((c) => c.ok).length, q.q).toBe(1);
      expect(
        UNIT.lessons.some((l) => l.id === q.lesson),
        q.q,
      ).toBe(true);
    }
    expect(new Set(UNIT.quiz.map((q) => q.choices.findIndex((c) => c.ok))).size).toBe(3);
  });
  it('the manipulations’ numbers hold: the balances are level, the locks have their zeros', () => {
    for (const b of DATA.equation) expect(b.left.x * b.sol + b.left.u).toBe(b.right.x * b.sol + b.right.u);
    for (const l of DATA.produit) {
      const z = V.zeros(l.f1, l.f2).map(V.valueOf);
      expect(z.length).toBe(2);
      for (const v of z) expect(v >= l.range[0] && v <= l.range[1] && Number.isInteger(v)).toBe(true);
    }
    expect(DATA.carre.map(V.squareCount)).toEqual([2, 0]);
    for (const steps of DATA.fractions) expect(steps.map((s) => s.of)).toEqual(['whole', 'rest']);
  });
});
