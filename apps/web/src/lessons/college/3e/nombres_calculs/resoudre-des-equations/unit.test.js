// The three other lessons of « Résoudre des équations » in the vault (lesson 2 has its own `world/yard.test.js`): every
// number the student reads or must find is COMPUTED — checked here against values computed independently.
import { describe, it, expect } from 'vitest';
import { answerOf, V } from '../../../../common/gameworld/riddleIsle';
import { verifyClaim } from '../../../../common/gameworld/kit/claims';
import * as fractions from './calculer-avec-des-fractions/world/yard';
import * as produit from './equation-produit-nul/world/yard';
import * as carre from './equation-x-carre-egal-a/world/yard';
import { GENERATORS as G1 } from './calculer-avec-des-fractions/world/waves';
import { GENERATORS as G3 } from './equation-produit-nul/world/waves';
import { GENERATORS as G4 } from './equation-x-carre-egal-a/world/waves';

const answers = (parts) => parts.map((p) => answerOf(p.template));
/** The claim of each written answer that counts is TRUE on the right answer and false beside it. */
const claimsHold = (written) => {
  for (const w of Object.values(written).filter((x) => x.evidence)) {
    const right = answerOf(w.template);
    expect(verifyClaim(w.evidence(right).claim), w.prompt).toBe(true);
    expect(verifyClaim(w.evidence(right.map((v, i) => (i === 0 ? v + 1 : v))).claim), w.prompt).toBe(false);
  }
};
const yardHolds = (m, keys) => {
  // the island (owner, 2026-12-02: the same picture for every lesson of the chapter): no skin, no story, no run; a step
  // is the warm-up played on the island or an arch of rounds; Coco's questions between the steps are fair
  expect(m.YARD.world).toBe('L’île aux énigmes');
  expect(m.YARD.skin).toBeUndefined();
  for (const s of m.YARD.steps) expect([s.station, s.quiz, s.rounds?.length].filter(Boolean), s.id).toHaveLength(1);
  expect(m.YARD.steps.map((s) => s.id)).toEqual(['warm', 'k1', 'k2', 'k3', 'brevet', 'fiche']);
  for (let n = 0; n < 20; n++) {
    const it = m.YARD.volley.gen();
    expect(new Set(it.o).size).toBe(3);
    expect(it.why[it.a]).toBe(null);
  }
  expect(m.YARD.steps.filter((s) => s.key).map((s) => s.key.id)).toEqual(keys);
  expect(m.QUIZ).toHaveLength(6);
  for (const q of m.QUIZ) {
    expect(m.SKILLS[q.skill], q.q).toBeTruthy();
    expect(new Set(q.o).size, q.q).toBe(3);
    // the warm-up says what is wrong with HIS choice: a sentence per wrong answer, none for the right one — and that
    // sentence never carries the right answer; a missed idea has another question to deal and a lesson to revise
    expect(q.no, q.q).toHaveLength(3);
    q.no.forEach((s, n) => {
      if (n === q.a) return expect(s, q.q).toBe(null);
      expect(s.length, q.q).toBeGreaterThan(20);
      if (q.o[q.a].length > 3) expect(s.includes(q.o[q.a]), `${q.q} › ${s}`).toBe(false);
    });
    expect(m.SKILLS[q.skill].more.filter((x) => x.q !== q.q).length, q.q).toBeGreaterThanOrEqual(2);
    expect(m.SKILLS[q.skill].lesson.path, q.q).toMatch(/^\/courses\/college\//);
  }
  // each key is followed by its lesson window: what he has just lived, stated, with an example in the step's numbers
  for (const s of m.YARD.steps) {
    expect(Boolean(s.lesson), s.id).toBe(Boolean(s.key));
    if (!s.lesson) continue;
    expect(s.lesson.blocks.length, s.id).toBeGreaterThanOrEqual(1);
    expect(s.lesson.blocks.length, s.id).toBeLessThanOrEqual(3);
    for (const [label, text] of s.lesson.blocks) {
      expect(['Propriété', 'Méthode', 'Vocabulaire', 'Attention', 'À retenir'], s.id).toContain(label);
      expect(text.length, s.id).toBeGreaterThan(30);
    }
    expect(s.lesson.example, s.id).not.toMatch(/undefined|NaN|\[object/);
    if (process.env.SHOW_EXAMPLES) console.log(s.id, s.lesson.example);
  }
};
const fairWaves = (G) => {
  let seed = 11;
  const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  for (const kind of Object.keys(G))
    for (let n = 0, made = 0; made < 25 && n < 600; n++) {
      const w = G[kind](rand, { key: 'k' });
      if (!w) continue;
      made++;
      expect(new Set(w.o).size, kind).toBe(3);
      expect(w.why[w.good], kind).toBe(null);
    }
};

describe('lesson 1 — problems with fractions', () => {
  it('the club’s box: a third, then a quarter of what is left — a sixth of the whole, half is left', () => {
    expect(fractions.BOX.value).toBe(180);
    expect(fractions.BARS.club.map((s) => [s.frac, s.of])).toEqual([
      [[1, 3], 'whole'],
      [[1, 4], 'rest'],
    ]);
    // by hand: 180 − 60 = 120; a quarter of 120 is 30; 90 are left
    expect(180 / 3).toBe(60);
    expect((180 - 60) / 4).toBe(30);
  });
  it('the three calculations: 2/3, 1/3 and 0', () => {
    expect(Object.values(fractions.CALC).map(V.compute)).toEqual([
      [2, 3],
      [1, 3],
      [0, 1],
    ]);
  });
  it('the written answers: 1/2 kg; 1/5 then 1/5 of the tank; A = 1/2', () => {
    expect(answerOf(fractions.WRITTEN.operation.template)).toEqual([1, 2]);
    expect(answerOf(fractions.WRITTEN.second.template)).toEqual([1, 5]);
    expect(answerOf(fractions.WRITTEN.left.template)).toEqual([1, 5]);
    expect(answerOf(fractions.WRITTEN.priorites.template)).toEqual([1, 2]);
    expect(fractions.W1.a).toEqual([2, 3]);
    expect([fractions.W2.first, fractions.W3.length]).toEqual([[3, 5], 5]);
    claimsHold(fractions.WRITTEN);
  });
  it('the outing: 90 € for the coach, a quarter of the sum for the tickets, 90 € left', () => {
    expect(fractions.TRIP.total).toBe(240);
    expect(answers(fractions.BREVET.parts)).toEqual([[90], [1, 4], [90]]);
    expect(240 - 90 - 240 / 4).toBe(90);
  });
  it('its yard and its runs', () => {
    yardHolds(fractions, ['operation', 'reste', 'priorites']);
    fairWaves(G1);
  });
});

describe('lesson 3 — the zero-product equation', () => {
  it('the ball is on the ground at 0 s and at 2 s', () => {
    const h = (t) => produit.BALL.k * t * (produit.BALL.top - t);
    expect([h(0), h(1), h(2)]).toEqual([0, 5, 0]);
  });
  it('each lock has its two zeros inside its range, on its snap', () => {
    for (const [name, l] of Object.entries(produit.LOCKS)) {
      const z = V.zeros(l.f1, l.f2).map(V.valueOf);
      expect(z.length, name).toBe(2);
      for (const v of z) {
        expect(v >= l.range[0] && v <= l.range[1], name).toBe(true);
        expect(Number.isInteger(v / (l.snap ?? 1)), name).toBe(true);
        expect(Math.abs((l.f1[0] * v + l.f1[1]) * (l.f2[0] * v + l.f2[1])), name).toBe(0);
      }
    }
  });
  it('the written answers: 0 × 8 = 0; −9 and 6; −5 and 4; x(x − 5); −7 and 7', () => {
    expect(answerOf(produit.WRITTEN.nul.template)).toEqual([0, 8, 0]);
    expect(answerOf(produit.WRITTEN.deux.template)).toEqual([-9, 6]);
    expect(answerOf(produit.WRITTEN.coef.template)).toEqual([-5, 4]);
    expect(answerOf(produit.WRITTEN.commun.template)).toEqual([5]);
    expect(answerOf(produit.WRITTEN.carres.template)).toEqual([-7, 7]);
    expect([produit.W1.at, produit.W2.f1, produit.W3.f1, produit.W4.k, produit.W5.r]).toEqual([
      3,
      [1, -6],
      [3, -12],
      5,
      7,
    ]);
    claimsHold(produit.WRITTEN);
  });
  it('the exam sheet: E = (x + 6)(x − 6); −6 and 6; −2,5 and 6; the common solution 6', () => {
    expect(produit.EX.r).toBe(6);
    expect(answers(produit.BREVET.parts)).toEqual([[6, 6], [-6, 6], [-2.5, 6], [6]]);
    expect(Math.abs((2 * -2.5 + 5) * (-2.5 - 6))).toBe(0);
  });
  it('its yard and its runs', () => {
    yardHolds(produit, ['produit-nul', 'resoudre', 'factoriser']);
    fairWaves(G3);
  });
});

describe('lesson 4 — x² = a', () => {
  it('the terrace and the locks: two keys for 25 and 36, one for 0, none for −9, √7 for 7', () => {
    expect(Math.sqrt(carre.TERRACE)).toBe(7);
    expect(Object.values(carre.LOCKS).map(V.squareCount)).toEqual([2, 1, 0, 2, 2]);
    expect(V.wholeRoot(carre.LOCKS.exact)).toBe(null);
  });
  it('the written answers: 2, 1, 0 solutions; 8 and −8; x² = 25, then 5 and −5; x² = −9, no solution', () => {
    expect(answerOf(carre.WRITTEN.combien.template)).toEqual([2, 1, 0]);
    expect(answerOf(carre.WRITTEN.racines.template)).toEqual([8, -8]);
    expect(answerOf(carre.WRITTEN.isoler.template)).toEqual([25]);
    expect(answerOf(carre.WRITTEN.ramener.template)).toEqual([5, -5]);
    expect(answerOf(carre.WRITTEN.aucune.template)).toEqual([9, 0]);
    expect([carre.W1.two, carre.W2, carre.W3.c / carre.W3.k, carre.W4.c]).toEqual([81, 64, 25, 9]);
    claimsHold(carre.WRITTEN);
  });
  it('the exam sheet: 11 and −11; a side of 11 m; 7 and −7; no solution', () => {
    expect(carre.EX.area).toBe(121);
    expect(answers(carre.BREVET.parts)).toEqual([[11, -11], [11], [7, -7], [0]]);
    expect(3 * 7 * 7).toBe(147);
  });
  it('its yard and its runs', () => {
    yardHolds(carre, ['combien', 'racines', 'ramener']);
    fairWaves(G4);
  });
});
