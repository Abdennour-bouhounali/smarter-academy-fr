// The evidence of `prouver-avec-le-calcul-litteral`: for EVERY written answer that makes a claim, the claim is TRUE
// exactly when the round ACCEPTS the answer — enumerated over right, wrong, half-wrong and badly shaped answers (the rule
// of world/evidence.js). The verdict is the kit's (`kit/claims.js › verifyClaim`, kind `poly`), the server's rule.
import { describe, it, expect } from 'vitest';
import { verifyClaim } from '../../../../../../common/gameworld/kit/claims';
import { acceptHoles, answerOf } from '../../../../../../common/gameworld/slabYard';
import { WRITTEN, BREVET, COUNTER } from './yard';
import { evidence } from './evidence';
import { lesson } from './index';

const ID = 'prouver-avec-le-calcul-litteral';

/**
 * Every answer near the right one: each number hole takes its answer, its opposite, ±1, 0, null, a decimal (and the
 * `extra` values given for it); each choice hole every option and « not chosen ».
 */
function answers(template, extra = []) {
  const holes = template.filter((p) => typeof p !== 'string');
  const right = answerOf(template);
  const choices = holes.map((p, i) =>
    p.o
      ? [...p.o, '']
      : [...new Set([right[i], -right[i], right[i] + 1, right[i] - 1, 0, null, right[i] + 0.5, ...(extra[i] ?? [])])],
  );
  const out = [[]];
  for (const c of choices) out.splice(0, out.length, ...out.flatMap((v) => c.map((x) => [...v, x])));
  return out;
}

// the counter-example: the values of both sides at EVERY option, so that « a number where they agree, both values
// right » is enumerated (the claim must then be false: that number contradicts nothing)
const sides = COUNTER.options.map((n) => [n * n + COUNTER.square, COUNTER.times * n]);
const specs = [
  ['written · le programme (P1)', WRITTEN.programme],
  ['written · la recette de Malik (P2)', WRITTEN.malik],
  ['written · le contre-exemple (P3)', WRITTEN.counter, [[], sides.map((s) => s[0]), sides.map((s) => s[1])]],
  ['written · les trois entiers (P4)', WRITTEN.entiers],
  ...BREVET.parts.filter((p) => p.evidence).map((p, i) => [`brevet · question avec preuve ${i + 1}`, p]),
];

describe('a claim is true exactly when the round accepts the answer', () => {
  for (const [name, spec, extra] of specs) {
    it(name, () => {
      const all = answers(spec.template, extra);
      expect(all.length).toBeGreaterThan(20);
      let accepted = 0;
      for (const values of all) {
        const ok = acceptHoles(spec.template, values);
        const ev = spec.evidence(values);
        expect(verifyClaim(ev.claim), `${name} ${JSON.stringify(values)}`).toBe(ok);
        if (ok) accepted += 1;
      }
      expect(accepted).toBe(1);
    });
  }
  it('the counter-example: a number where both sides agree, both values right, claims nothing true', () => {
    COUNTER.options.forEach((n, i) => {
      const [v1, v2] = sides[i];
      const ev = WRITTEN.counter.evidence([String(n), v1, v2]);
      expect(verifyClaim(ev.claim), `x = ${n}`).toBe(v1 !== v2);
    });
  });
  it('the claims are of the kind the server knows, and about the question (never the student’s expression)', () => {
    for (const [, spec] of specs) {
      const ev = spec.evidence(answerOf(spec.template));
      expect(ev.claim.kind).toBe('poly');
      expect(lesson.keys).toContain(ev.key);
    }
  });
});

describe('the keys and the learning points', () => {
  it('every key proves a learning point of the lesson, and only the lesson’s keys do', () => {
    for (const key of lesson.keys)
      expect(evidence.learningPointOf(ID, key)).toMatch(/^3e_prouver-avec-le-calcul-litteral_P[1-4]$/);
    expect(evidence.learningPointOf(ID, 'other')).toBe(null);
  });
  it('every learning point has a written answer that proves it', () => {
    const proved = new Set(
      specs.map(([, spec]) => evidence.learningPointOf(ID, spec.evidence(answerOf(spec.template)).key)),
    );
    expect([...proved].sort()).toEqual([1, 2, 3, 4].map((n) => `3e_${ID}_P${n}`));
  });
  it('a payload carries the learning point, the context and the claim', () => {
    const ev = WRITTEN.counter.evidence(answerOf(WRITTEN.counter.template));
    expect(evidence.payloadOf(ID, 'trainer', ev, 'a1')).toEqual({
      attemptId: 'a1',
      learningPoint: `3e_${ID}_P3`,
      context: 'trainer',
      claim: ev.claim,
    });
  });
});
