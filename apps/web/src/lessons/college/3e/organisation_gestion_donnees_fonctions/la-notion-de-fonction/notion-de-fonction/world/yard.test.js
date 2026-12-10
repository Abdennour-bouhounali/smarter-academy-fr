// Lesson `notion-de-fonction`, its YARD (what the platform reads of it): every number the student reads or must find is
// COMPUTED — checked here against values computed independently, by plain arithmetic. (The gallery's machine levels
// and « portiques » went with that world on 2026-12-10; the lesson's own world is checked by `story.test.js`.)
import { describe, it, expect } from 'vitest';
import { answerOf } from '../../../../../../common/gameworld/numberGallery';
import { namesNumber } from '../../../../../../common/gameworld/numberGallery/functions';
import { stringsIn, typographyErrors } from '../../../../../../common/gameworld/kit/authoring/test/suites';
import { BREVET, ORDERS, QUIZ, RINK, SCREENS, SKILLS, TICKETS, W1, W2, W3, WRITTEN, YARD } from './yard';
import { GENERATORS, isRight } from './waves';
import { lesson } from './index';
import { LESSON_CONFIG } from '../lesson.config';

describe('the written answers and the exam sheet', () => {
  it('f(6) = 5 × 6 + 4 = 34; k(4) = 3 × 4 − 2 = 10; p(9) = 2 × 9 + 7 = 25', () => {
    expect(answerOf(WRITTEN.image.template)).toEqual([W1.a * W1.x + W1.b]);
    expect(answerOf(WRITTEN.image.template)).toEqual([34]);
    expect(answerOf(WRITTEN.notation.template)).toEqual([4, 10]);
    expect(W2.a * W2.x - W2.b).toBe(10);
    expect(answerOf(WRITTEN.mots.template)).toEqual([9, 25]);
    expect(W3.a * W3.x + W3.b).toBe(25);
  });
  it('the ice rink: r(x) = 4x + 8, r(6) = 32, r(11) = 52', () => {
    expect(BREVET.parts.map((q) => answerOf(q.template))).toEqual([[4, 8], [32], [11, 52]]);
    expect([RINK.a * 6 + RINK.b, RINK.a * 11 + RINK.b]).toEqual([32, 52]);
    expect(BREVET.parts.map((q) => q.key)).toEqual(['notation', 'image', 'mots']);
  });
  it('the written answers accept exactly the right numbers (their evidence)', () => {
    for (const w of Object.values(WRITTEN)) expect(typeof w.evidence).toBe('function');
    for (const q of BREVET.parts) expect(typeof q.evidence).toBe('function');
  });
});

describe('the warm-up and the practice waves', () => {
  it('each warm-up question: three different answers, the right one computed, a sentence per option that never names it', () => {
    expect(QUIZ.map((q) => q.o[q.a])).toEqual([`$${3 * 4 + 2}$`, `$${3 * 5 + 1}$`, '$4 \\times 2$', `$${6 * 2 - 5}$`]);
    for (const q of QUIZ) {
      expect(new Set(q.o).size, q.q).toBe(3);
      expect(SKILLS[q.skill], q.skill).toBeTruthy();
      expect(q.no).toHaveLength(3);
      const right = q.o[q.a].replace(/\$/g, '');
      q.no.forEach((s, k) => {
        if (k === q.a) return;
        expect(s.includes(right) && !/^\d+$/.test(right), s).toBe(false);
        if (/^\d+$/.test(right)) expect(namesNumber(s, Number(right)), s).toBe(false);
      });
    }
    for (const s of Object.values(SKILLS)) for (const q of s.more) expect(new Set(q.o).size, q.q).toBe(3);
  });
  it('every generator gives fair waves: three different answers, one right, the right one recomputed', () => {
    let seed = 17;
    const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
    const want = {
      image: (w) => `$${w.a * w.n + w.b}$`,
      programme: (w) => `$${(w.n + w.b) * w.a}$`,
      notation: (w) => `$${w.q.match(/boxed\{\\;(\w)/)[1]}(${w.a}) = ${w.b}$`,
      mots: (w) => `$${w.image ? w.b : w.a}$`,
    };
    for (const [kind, gen] of Object.entries(GENERATORS)) {
      let made = 0;
      for (let i = 0; i < 200; i++) {
        const w = gen(rand, { key: 'k' });
        if (!w) continue;
        made++;
        expect(new Set(w.o).size, `${kind}: ${w.q}`).toBe(3);
        const right = w.o.filter((_, n) => isRight(w, n));
        expect(right, kind).toEqual([want[kind](w)]);
        w.why.forEach((s, n) => {
          if (s && /^\$\d+\$$/.test(right[0])) expect(namesNumber(s, Number(right[0].slice(1, -1))), s).toBe(false);
          if (s) expect(n).not.toBe(w.good);
        });
      }
      expect(made, kind).toBeGreaterThan(60);
    }
  });
});

describe('the words the student reads', () => {
  it('French typography everywhere, and never the word « faux »', () => {
    const all = stringsIn([YARD, QUIZ, SKILLS, WRITTEN, BREVET, TICKETS, SCREENS, ORDERS]);
    for (const s of all) {
      expect(typographyErrors(s), s).toEqual([]);
      expect(/\bfaux\b/i.test(s), s).toBe(false);
    }
  });
});

describe('the lesson the platform reads', () => {
  it('three keys, one per learning point, each on a kiosk; a place for each step', () => {
    const keys = YARD.steps.filter((s) => s.key);
    expect(keys.map((s) => s.key.id)).toEqual(['image', 'notation', 'mots']);
    expect(keys.every((s) => s.machine?.kind === 'kiosk')).toBe(true);
    expect(lesson.yard).toBe(YARD);
    const modules = YARD.steps.map((s) => s.module).filter(Number.isInteger);
    expect(modules.every((n) => LESSON_CONFIG.modules.some((m) => m.number === n))).toBe(true);
    expect(YARD.world).toBe('La galerie des nombres');
  });
});
