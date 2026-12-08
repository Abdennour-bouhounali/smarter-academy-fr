// Lesson `racine-carree-en-probleme` in « Le Grand Zoom » (`grand-zoom`): every number the student reads or must find
// is COMPUTED — checked here against values computed independently, by plain arithmetic.
import { describe, it, expect } from 'vitest';
import { answerOf, cableOf, cutOf } from '../../../../../../common/gameworld/grandZoom';
import { layout } from '../../../../../../common/gameworld/grandZoom/rules';
import { BREVET, CABLES, ORDERS, PHONE, QUIZ, SKILLS, SQUARES, W1, W2, W3, WRITTEN, YARD } from './yard';
import { GENERATORS, isRight } from './waves';
import { lesson } from './index';
import { LESSON_CONFIG } from '../lesson.config';

describe('the squares, the cables, the orders', () => {
  it('the sides of the three squares, to the tenth: 5,5 — 3,5 — 7,4', () => {
    expect(SQUARES.map((q) => cutOf(cableOf(q), q.ask).right)).toEqual([5.5, 3.5, 7.4]);
    expect([5.5 ** 2 - 30, 3.5 ** 2 - 12, 7.4 ** 2 - 55].every((d) => Math.abs(d) < 0.3)).toBe(true);
    expect(Math.abs(5.5 - Math.sqrt(30))).toBeLessThan(Math.abs(5.4 - Math.sqrt(30)));
  });
  it('the three cables: their squares 20, 34, 61 and their lengths 4,5 — 5,8 — 7,8', () => {
    expect(CABLES.map((c) => cableOf(c).A2)).toEqual([16 + 4, 25 + 9, 36 + 25]);
    expect(CABLES.map((c) => cutOf(cableOf(c), c.ask).right)).toEqual([4.5, 5.8, 7.8]);
  });
  it('the three orders: √13 exact, 7 m to the unit, 6,32 m to the centimetre', () => {
    expect(ORDERS.map((o) => cutOf(cableOf(o), o.ask).right)).toEqual(['exact', 7, 6.32]);
    expect(cableOf(ORDERS[0]).A2).toBe(13);
    expect(Math.sqrt(50)).toBeGreaterThan(6.5);
    expect(Math.sqrt(50)).toBeLessThan(7.5);
    expect(6.315 ** 2).toBeLessThan(40);
    expect(6.325 ** 2).toBeGreaterThan(40);
  });
  it('every situation offers three different lengths, one right, and says what is wrong with the others', () => {
    for (const item of [...SQUARES, ...CABLES, ...ORDERS]) {
      const c = cutOf(cableOf(item), item.ask);
      expect(new Set(c.options).size).toBe(3);
      expect(c.options.filter((o) => c.kindOf(o) === 'right')).toEqual([c.right]);
      expect(typeof item.cap).toBe('string');
      expect(item.intro.length).toBeGreaterThan(20);
    }
  });
});

describe('the written answers and the exam sheet', () => {
  it('√45 ≈ 6,7; 7² + 4² = 65 and √65 ≈ 8,1; √90 ≈ 9 then 9,49', () => {
    expect(answerOf(WRITTEN.cote.template)).toEqual([45, 6, 7]);
    expect(W1.area).toBe(45);
    expect(Math.round(Math.sqrt(45) * 10)).toBe(67);
    expect(answerOf(WRITTEN.pythagore.template)).toEqual([65, 8, 1]);
    expect(W2.dx ** 2 + W2.dy ** 2).toBe(65);
    expect(Math.round(Math.sqrt(65) * 10)).toBe(81);
    expect(answerOf(WRITTEN.precision.template)).toEqual([9, 9, 49]);
    expect(W3.area).toBe(90);
    expect(Math.round(Math.sqrt(90) * 100)).toBe(949);
  });
  it('the screen of 7 cm by 15 cm: x² = 274, √274 ≈ 16,6 cm, 166 mm', () => {
    expect(BREVET.parts.map((p) => answerOf(p.template))).toEqual([[274], [274, 16, 6], [166]]);
    expect(PHONE.dx ** 2 + PHONE.dy ** 2).toBe(274);
    expect(Math.round(Math.sqrt(274) * 10)).toBe(166);
    expect(BREVET.parts.map((p) => p.key)).toEqual(['pythagore', 'cote', 'precision']);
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
  it('a display rounded to the tenth is the nearest tenth', () => {
    let seed = 5;
    const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
    for (let i = 0; i < 200; i++) {
      const w = GENERATORS.arrondir(rand, { key: 'k' });
      if (!w) continue;
      const right = w.o.find((_, n) => isRight(w, n));
      expect(right).toBe(`$${(Math.round(Math.sqrt(w.a) * 10) / 10).toString().replace('.', '{,}')}$`);
    }
  });
});

describe('the lesson the platform reads', () => {
  it('three keys, one per learning point, each on a machine; a place for each step', () => {
    const keys = YARD.steps.filter((s) => s.key);
    expect(keys.map((s) => s.key.id)).toEqual(['cote', 'pythagore', 'precision']);
    expect(keys.every((s) => s.machine)).toBe(true);
    expect(layout(YARD.steps, { volley: true }).steps).toHaveLength(YARD.steps.length);
    expect(lesson.yard).toBe(YARD);
    const modules = YARD.steps.map((s) => s.module).filter(Number.isInteger);
    expect(modules.every((n) => LESSON_CONFIG.modules.some((m) => m.number === n))).toBe(true);
  });
});
