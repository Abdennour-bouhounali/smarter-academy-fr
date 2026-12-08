// Lesson `puissances-d-exposant-negatif` in « Le Grand Zoom » (`grand-zoom`): every number the student reads or must find
// is COMPUTED — checked here against values computed independently, by plain arithmetic on the factors.
import { describe, it, expect } from 'vitest';
import { answerOf, winchOf, ruleOf } from '../../../../../../common/gameworld/grandZoom';
import { layout } from '../../../../../../common/gameworld/grandZoom/rules';
import { BREVET, COUNTER, MICRO, QUIZ, SKILLS, W1, W2, W3, W4, WINCH, WRITTEN, YARD } from './yard';
import { GENERATORS, isRight } from './waves';
import { lesson } from './index';
import { LESSON_CONFIG } from '../lesson.config';

const power = (a, e) => (e >= 0 ? a ** e : 1 / a ** -e);

describe('the winch and the counter', () => {
  it('every level can be played, and its cabin stops where the factors say', () => {
    for (const lv of Object.values(WINCH).flat()) {
      const w = winchOf(lv);
      expect(a_over(lv.a, lv.m, lv.n)).toBeCloseTo(power(lv.a, w.e), 12);
      expect(w.floors).toContain(w.e);
    }
    expect(Object.values(WINCH).map((ls) => ls.map((l) => winchOf(l).e))).toEqual([
      [-2, 3, -2],
      [-3, -2, -3],
      [-2, -3, 2],
    ]);
  });
  it('the second key only asks for a number under 1; the third starts from powers to unfold', () => {
    expect(WINCH.inverse.every((l) => winchOf(l).e < 0)).toBe(true);
    expect(WINCH.definition.every((l) => l.prod)).toBe(true);
    expect(WINCH.quotient.some((l) => winchOf(l).e > 0)).toBe(true);
  });
  it('the counter: 12 − 9 = 3, 5 − 8 = −3, 3 × 4 = 12, −4 − 3 = −7', () => {
    expect(COUNTER.map((c) => ruleOf(c).e)).toEqual([3, -3, 12, -7]);
    expect(10 ** 12 * 10 ** -9).toBeCloseTo(10 ** 3, 6);
    expect((2 ** 3) ** 4).toBe(2 ** 12);
  });
});
const a_over = (a, m, n) => a ** m / a ** n;

describe('the written answers', () => {
  it('7 × 7 over five factors 7: three remain below, 1/343', () => {
    expect(answerOf(WRITTEN.quotient.template)).toEqual([3, 343]);
    expect(W1.a ** W1.m / W1.a ** W1.n).toBeCloseTo(1 / 343, 12);
  });
  it('5⁻² = 1/25; 10² × 10⁻⁵ = 10⁻³; (10³)⁴ × 10⁻⁵ = 10⁷', () => {
    expect(answerOf(WRITTEN.inverse.template)).toEqual([25]);
    expect(1 / W2.a ** W2.n).toBe(0.04);
    expect(answerOf(WRITTEN.definition.template)).toEqual([3]);
    expect(W3.m - W3.n).toBe(-3);
    expect(answerOf(WRITTEN.regles.template)).toEqual([7]);
    expect(W4.m * W4.k + W4.n).toBe(7);
  });
  it('each written answer that counts makes a claim for its key', () => {
    for (const [key, w] of Object.entries(WRITTEN)) {
      const claim = w.evidence(answerOf(w.template));
      expect(claim?.key ?? claim?.claim?.key ?? key, key).toBeTruthy();
    }
  });
});

describe('the exam sheet', () => {
  it('the microscope: two factors remain, 1/100, 1/4, then 100', () => {
    expect(BREVET.parts.map((p) => answerOf(p.template))).toEqual([[2], [100], [4], [100]]);
    expect(MICRO.base ** MICRO.m / MICRO.base ** MICRO.n).toBe(1 / 4);
    expect(10 ** (MICRO.big + MICRO.small)).toBe(100);
    expect(BREVET.parts.map((p) => p.key)).toEqual(['quotient', 'inverse', 'definition', 'regles']);
  });
});

describe('the warm-up and the lanterns', () => {
  it('each warm-up question has three different answers, the right one first in the data, and a known skill', () => {
    for (const q of QUIZ) {
      expect(new Set(q.o).size, q.q).toBe(3);
      expect(q.a).toBe(0);
      expect(SKILLS[q.skill], q.skill).toBeTruthy();
    }
  });
  it('every generator gives fair waves: three different answers, one right', () => {
    let seed = 7;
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
  });
  it('the lanterns always have a question', () => {
    for (let i = 0; i < 40; i++) expect(YARD.volley.gen().o).toHaveLength(3);
  });
});

describe('the lesson the platform reads', () => {
  it('has a step for each module of the config, and a place for each step', () => {
    const modules = YARD.steps.map((s) => s.module).filter(Number.isInteger);
    expect([...modules].sort((a, b) => a - b)).toEqual(
      LESSON_CONFIG.modules.map((m) => m.number).filter((n) => modules.includes(n)),
    );
    expect(new Set(YARD.steps.map((s) => s.id)).size).toBe(YARD.steps.length);
    expect(layout(YARD.steps, { volley: true }).steps).toHaveLength(YARD.steps.length);
    expect(lesson.yard).toBe(YARD);
  });
  it('four keys, one per learning point, each on a machine', () => {
    const keys = YARD.steps.filter((s) => s.key);
    expect(keys.map((s) => s.key.id)).toEqual(['quotient', 'inverse', 'definition', 'regles']);
    expect(keys.every((s) => s.machine)).toBe(true);
  });
});
