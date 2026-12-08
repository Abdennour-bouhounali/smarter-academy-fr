// The evidence of `oppose-d-une-expression`: for EVERY written answer that makes a claim, the claim is TRUE exactly when
// the round ACCEPTS the answer — enumerated over right, wrong, half-wrong and badly shaped answers (the rule of
// world/evidence.js). The verdict is the kit's (`kit/claims.js › verifyClaim`, kind `poly`), the server's rule.
import { describe, it, expect } from 'vitest';
import { verifyClaim } from '../../../../../../common/gameworld/kit/claims';
import { acceptHoles, answerOf } from '../../../../../../common/gameworld/slabYard';
import { WRITTEN, BREVET } from './yard';
import { evidence } from './evidence';
import { lesson } from './index';

const SIGNS = ['+', '−', ''];
/** Every answer near the right one: each number hole takes its answer, its opposite, ±1, 0, null, a decimal. */
function answers(template) {
  const holes = template.filter((p) => typeof p !== 'string');
  const right = answerOf(template);
  const choices = holes.map((p, i) =>
    p.o ? SIGNS : [...new Set([right[i], -right[i], right[i] + 1, right[i] - 1, 0, null, right[i] + 0.5])],
  );
  const out = [[]];
  for (const c of choices) out.splice(0, out.length, ...out.flatMap((v) => c.map((x) => [...v, x])));
  return out;
}

const specs = [
  ['written · opposé', WRITTEN.oppose],
  ['written · parenthèse', WRITTEN.parenthese],
  ['written · facteur négatif', WRITTEN.facteur],
  ...BREVET.parts.filter((p) => p.evidence).map((p, i) => [`brevet · question ${i + 1}`, p]),
];

describe('a claim is true exactly when the round accepts the answer', () => {
  for (const [name, spec] of specs) {
    it(name, () => {
      const all = answers(spec.template);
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
      expect(evidence.learningPointOf('oppose-d-une-expression', key)).toMatch(/^3e_oppose-d-une-expression_P[123]$/);
    expect(evidence.learningPointOf('oppose-d-une-expression', 'other')).toBe(null);
  });
  it('a payload carries the learning point, the context and the claim', () => {
    const ev = WRITTEN.parenthese.evidence(answerOf(WRITTEN.parenthese.template));
    expect(evidence.payloadOf('oppose-d-une-expression', 'trainer', ev, 'a1')).toEqual({
      attemptId: 'a1',
      learningPoint: '3e_oppose-d-une-expression_P2',
      context: 'trainer',
      claim: ev.claim,
    });
  });
});
