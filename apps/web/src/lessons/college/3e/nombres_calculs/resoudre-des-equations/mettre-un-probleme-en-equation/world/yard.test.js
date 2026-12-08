// Lesson `mettre-un-probleme-en-equation` on the island (`riddle-isle`): every number the student reads or must find is
// COMPUTED — checked here against values computed independently (each equation tested with its solution, by plain
// arithmetic).
import { describe, it, expect } from 'vitest';
import { answerOf, stationOf } from '../../../../../../common/gameworld/riddleIsle';
import { verifyClaim } from '../../../../../../common/gameworld/kit/claims';
import { BREVET, CINE, QUIZ, SKILLS, STATIONS, W1, W2, W3, WRITTEN, YARD } from './yard';
import { GENERATORS, isRight } from './waves';
import { lesson } from './index';
import { LESSON_CONFIG } from '../lesson.config';

describe('the three villagers', () => {
  it('Awa: 3x + 2 = x + 8 for x = 3, 11 kg on both sides; Malo: 4x = x + 12 for x = 4, 16 €; Lina: 5x + 3 = 3x + 11 for x = 4, 23 fish', () => {
    const d = Object.values(STATIONS).map(stationOf);
    expect(d.map((s) => [s.eq.Lx, s.eq.Lc, s.eq.Rx, s.eq.Rc])).toEqual([
      [3, 2, 1, 8],
      [4, 0, 1, 12],
      [5, 3, 3, 11],
    ]);
    expect(d.map((s) => [s.x, s.value])).toEqual([
      [3, 11],
      [4, 16],
      [4, 23],
    ]);
    // by hand, and at no other whole number
    for (let x = 0; x <= 20; x++) {
      expect(3 * x + 2 === x + 8).toBe(x === 3);
      expect(4 * x === x + 12).toBe(x === 4);
      expect(5 * x + 3 === 3 * x + 11).toBe(x === 4);
    }
  });
  it('each statement holds one useless datum, one unknown to name and one known quantity that is not it', () => {
    for (const s of Object.values(STATIONS)) {
      const marked = s.text.filter((p) => typeof p === 'object');
      expect(
        marked.filter((p) => 'clue' in p && p.clue === null),
        s.who,
      ).toHaveLength(1);
      expect(
        marked.filter((p) => p.who === true),
        s.who,
      ).toHaveLength(1);
      expect(
        marked.filter((p) => p.who === false && p.why),
        s.who,
      ).toHaveLength(1);
      // the answer is a sentence that carries the solution
      expect(stationOf(s).answer).toContain(String(stationOf(s).x));
    }
  });
});

describe('the written answers', () => {
  it('translate: x + (x + 15) = 71', () => {
    expect(answerOf(WRITTEN.traduire.template)).toEqual([W1.more, W1.total]);
    expect((W1.total - W1.more) % 2).toBe(0);
  });
  it('solve: 7x − 4 = 3x + 20 gives 4x = 24, then x = 6', () => {
    const [a, b, c, d] = W2;
    expect(answerOf(WRITTEN.etapes.template)).toEqual([4, 4, 24]);
    expect(answerOf(WRITTEN.resoudre.template)).toEqual([6]);
    expect(a * 6 + b).toBe(c * 6 + d);
  });
  it('brackets: 3(x − 2) = x + 10 gives 3x − 6 = x + 10, 2x = 16, x = 8', () => {
    expect(answerOf(WRITTEN.parentheses.template)).toEqual([6, 16, 8]);
    expect(W3.k * (8 + W3.in)).toBe(W3.c * 8 + W3.d);
  });
  it('check: both members are 38 for x = 6', () => {
    expect(answerOf(WRITTEN.verifier.template)).toEqual([38, 38]);
  });
  it('a written answer that counts makes a TRUE claim on the right answer, and a false one beside it', () => {
    for (const w of [WRITTEN.traduire, WRITTEN.resoudre, WRITTEN.verifier]) {
      const right = answerOf(w.template);
      expect(verifyClaim(w.evidence(right).claim), w.prompt).toBe(true);
      expect(verifyClaim(w.evidence(right.map((v, i) => (i === 0 ? v + 1 : v))).claim), w.prompt).toBe(false);
    }
  });
});

describe('the exam sheet and the platform’s lesson', () => {
  it('the cinema: 8x = 5x + 30 for x = 10; 80 € on both sides; 12 € saved for 14 seats', () => {
    expect(BREVET.parts.map((p) => answerOf(p.template))).toEqual([[8, 5, 30], [10], [80, 80], [12]]);
    expect(CINE.a * 10).toBe(CINE.b * 10 + CINE.card);
    for (const p of BREVET.parts.filter((x) => x.evidence))
      expect(verifyClaim(p.evidence(answerOf(p.template)).claim), p.q).toBe(true);
  });
  it('the warm-up asks six questions over its three skills, the right option first in the data', () => {
    expect(QUIZ).toHaveLength(6);
    for (const q of QUIZ) {
      expect(SKILLS[q.skill], q.q).toBeTruthy();
      expect(q.a).toBe(0);
      expect(new Set(q.o).size).toBe(3);
    }
  });
  it('the steps name the config’s modules, the keys are the lesson’s three, and the place is the island', () => {
    expect(lesson.keys).toEqual(['traduire', 'resoudre', 'verifier']);
    const numbers = LESSON_CONFIG.modules.map((m) => m.number);
    for (const s of YARD.steps.filter((x) => Number.isInteger(x.module))) expect(numbers, s.id).toContain(s.module);
    expect(YARD.world).toBe('L’île aux énigmes');
    expect(YARD.skin).toBeUndefined();
    // a step is ONE thing: a station, the warm-up played on the island, or an arch of rounds; the three keys are won at
    // the three stations
    for (const s of YARD.steps) expect([s.station, s.quiz, s.rounds?.length].filter(Boolean), s.id).toHaveLength(1);
    expect(YARD.steps.find((s) => s.quiz).quiz.items).toBe(QUIZ);
    expect(YARD.steps.filter((s) => s.station).map((s) => s.key.id)).toEqual(['traduire', 'resoudre', 'verifier']);
    expect(YARD.steps.map((s) => s.id)).toEqual(['warm', 'k1', 'k2', 'k3', 'carnet', 'brevet', 'fiche']);
  });
  it('Coco’s volley asks fair questions: three different answers, one right, no reason given for the right one', () => {
    for (let n = 0; n < 30; n++) {
      const it = YARD.volley.gen();
      expect(new Set(it.o).size, it.q).toBe(3);
      expect(Number.isInteger(it.a) && it.a >= 0 && it.a < 3, it.q).toBe(true);
      expect(it.why[it.a], it.q).toBe(null);
    }
  });
  it('every generator gives fair waves: three different answers, one right', () => {
    let seed = 7;
    const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
    for (const kind of Object.keys(GENERATORS))
      for (let n = 0, made = 0; made < 25 && n < 400; n++) {
        const w = GENERATORS[kind](rand, { key: 'k' });
        if (!w) continue;
        made++;
        expect(new Set(w.o).size, kind).toBe(3);
        expect(w.o.filter((_, i) => isRight(w, i)).length, kind).toBe(1);
        expect(w.why[w.good], kind).toBe(null);
      }
  });
});
