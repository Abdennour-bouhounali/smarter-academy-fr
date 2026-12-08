// Lesson `notation-scientifique-en-probleme` in « Le Grand Zoom » (`grand-zoom`): every number the student reads or must
// find is COMPUTED — checked here against values computed independently, by plain arithmetic.
import { describe, it, expect } from 'vitest';
import { answerOf, beamOf, sciOf } from '../../../../../../common/gameworld/grandZoom';
import { layout } from '../../../../../../common/gameworld/grandZoom/rules';
import { BREVET, PRODUCTS, QUIZ, RATIOS, SKILLS, SUN, TARGETS, W1, W2, W3, WRITTEN, YARD } from './yard';
import { GENERATORS, isRight } from './waves';
import { lesson } from './index';
import { LESSON_CONFIG } from '../lesson.config';

const close = (x, y) => Math.abs(x - y) <= 1e-9 * Math.max(1, Math.abs(y));

describe('the beam and the calculator', () => {
  it('the three targets: 384 000 km, 0,000 002 m, 150 000 000 km', () => {
    expect(TARGETS.map((t) => beamOf(t).value)).toEqual([384000, 0.000002, 150000000]);
    for (const t of TARGETS) expect(beamOf(t).start).not.toBe(t.e);
  });
  it('the products: 6 × 10⁷, 20 × 10⁵ = 2 × 10⁶, 10 × 10⁴ = 1 × 10⁵', () => {
    expect(PRODUCTS.map((p) => [sciOf(p).c, sciOf(p).e])).toEqual([
      [6, 7],
      [2, 6],
      [1, 5],
    ]);
    for (const p of PRODUCTS)
      expect(close(sciOf(p).c * 10 ** sciOf(p).e, p.a * 10 ** p.m * p.b * 10 ** p.n)).toBe(true);
    expect(PRODUCTS.some((p) => sciOf(p).rawC !== sciOf(p).c)).toBe(true);
  });
  it('the situations: 4 × 10⁴ laps, 2 × 10² times Mars, 2 × 10³ bacteria', () => {
    expect(RATIOS.map((p) => [sciOf(p).c, sciOf(p).e])).toEqual([
      [4, 4],
      [2, 2],
      [2, 3],
    ]);
    for (const p of RATIOS)
      expect(close(sciOf(p).c * 10 ** sciOf(p).e, (p.a * 10 ** p.m) / (p.b * 10 ** p.n))).toBe(true);
  });
});

describe('the written answers and the exam sheet', () => {
  it('73 000 = 7,3 × 10⁴; 12 × 10³ = 1,2 × 10⁴; 6 × 10⁸ ÷ 3 × 10⁵ = 2 × 10³', () => {
    expect(answerOf(WRITTEN.ecrire.template)).toEqual([7, 3, 4]);
    expect(W1.a * 10 ** W1.e).toBe(73000);
    expect(answerOf(WRITTEN.calculer.template)).toEqual([1, 2, 4]);
    expect(W2.a * 10 ** W2.m * (W2.b * 10 ** W2.n)).toBeCloseTo(12000, 6);
    expect(answerOf(WRITTEN.ordre.template)).toEqual([2, 3]);
    expect((W3.a * 10 ** W3.m) / (W3.b * 10 ** W3.n)).toBeCloseTo(2000, 6);
  });
  it('the light of the Sun: 1,5 × 10⁸ km at 3 × 10⁵ km/s is 5 × 10² s, about 8 minutes', () => {
    expect(BREVET.parts.map((p) => answerOf(p.template))).toEqual([[1, 5, 8], [5, 2], [8]]);
    expect((SUN.a * 10 ** SUN.e) / (SUN.va * 10 ** SUN.ve)).toBeCloseTo(500, 6);
    expect(Math.floor(500 / 60)).toBe(8);
    expect(BREVET.parts.map((p) => p.key)).toEqual(['ecrire', 'calculer', 'ordre']);
  });
});

describe('the warm-up and the lanterns', () => {
  it('each warm-up question has three different answers and a known skill', () => {
    for (const q of QUIZ) {
      expect(new Set(q.o).size, q.q).toBe(3);
      expect(SKILLS[q.skill], q.skill).toBeTruthy();
    }
  });
  it('every generator gives fair waves: three different answers, one right', () => {
    let seed = 11;
    const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
    for (const [kind, gen] of Object.entries(GENERATORS)) {
      let made = 0;
      for (let i = 0; i < 200; i++) {
        const w = gen(rand, { key: 'k' });
        if (!w) continue;
        made++;
        expect(new Set(w.o).size, `${kind}: ${w.q}`).toBe(3);
        expect(
          w.o.filter((_, n) => isRight(w, n)),
          kind,
        ).toHaveLength(1);
      }
      expect(made, kind).toBeGreaterThan(60);
    }
    for (let i = 0; i < 40; i++) expect(YARD.volley.gen().o).toHaveLength(3);
  });
});

describe('the lesson the platform reads', () => {
  it('three keys, one per learning point, each on a machine; a place for each step', () => {
    const keys = YARD.steps.filter((s) => s.key);
    expect(keys.map((s) => s.key.id)).toEqual(['ecrire', 'calculer', 'ordre']);
    expect(keys.every((s) => s.machine)).toBe(true);
    expect(layout(YARD.steps, { volley: true }).steps).toHaveLength(YARD.steps.length);
    expect(lesson.yard).toBe(YARD);
    const modules = YARD.steps.map((s) => s.module).filter(Number.isInteger);
    expect(modules.every((n) => LESSON_CONFIG.modules.some((m) => m.number === n))).toBe(true);
  });
});
