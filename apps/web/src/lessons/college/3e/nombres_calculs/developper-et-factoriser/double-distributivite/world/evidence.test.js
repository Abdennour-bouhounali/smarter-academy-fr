// The evidence of `double-distributivite`: for EVERY written answer that makes a claim, the claim is TRUE exactly when
// the round ACCEPTS the answer — enumerated over right, wrong, half-wrong and badly shaped answers (the rule of
// world/evidence.js). The verdict is the kit's (`kit/claims.js › verifyClaim`, kind `poly`), the server's rule.
import { describe, it, expect } from 'vitest';
import { verifyClaim } from '../../../../../../common/gameworld/kit/claims';
import { acceptHoles, answerOf } from '../../../../../../common/gameworld/slabYard';
import { WRITTEN, BREVET, YARD } from './yard';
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
  ['written · quatre produits (key 1)', WRITTEN.produits],
  ['written · la preuve (key 2)', WRITTEN.preuve],
  ['written · les signes (key 3)', WRITTEN.signes],
  ['written · termes isolés (key 3)', WRITTEN.isoles],
  ['written · le contrôle (key 4)', WRITTEN.controle],
  ...BREVET.parts.filter((p) => p.evidence).map((p, i) => [`brevet · question with evidence ${i + 1}`, p]),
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
  it('the check of key 4: the same number typed on both sides is needed, and a right product on one side is not enough', () => {
    const right = answerOf(WRITTEN.controle.template);
    expect(verifyClaim(WRITTEN.controle.evidence(right).claim)).toBe(true);
    expect(verifyClaim(WRITTEN.controle.evidence([right[0], right[1], right[2], right[3] + 16]).claim)).toBe(false);
    expect(verifyClaim(WRITTEN.controle.evidence([right[0], right[1], right[2] + 1, right[3] + 1]).claim)).toBe(false);
  });
  it('the claims are of the kind the server knows, within its bounds, and about the question', () => {
    for (const [, spec] of specs) {
      const ev = spec.evidence(answerOf(spec.template));
      expect(ev.claim.kind).toBe('poly');
      expect(lesson.keys).toContain(ev.key);
      expect(ev.claim.terms.length).toBeGreaterThanOrEqual(1);
      expect(ev.claim.terms.length).toBeLessThanOrEqual(6);
      for (const t of ev.claim.terms) {
        expect(t.f.length).toBeLessThanOrEqual(2);
        for (const n of [t.k, ...t.f.flat()]) expect(Number.isInteger(n) && Math.abs(n) <= 1000).toBe(true);
      }
    }
  });
});

describe('the keys and the learning points', () => {
  it('every key proves a learning point of the lesson, and only the lesson’s keys do', () => {
    for (const key of lesson.keys)
      expect(evidence.learningPointOf('double-distributivite', key)).toMatch(/^3e_double-distributivite_P[1234]$/);
    expect(evidence.learningPointOf('double-distributivite', 'other')).toBe(null);
  });
  it('every learning point has a written answer that counts, under the key of a step', () => {
    const proved = new Set();
    for (const step of YARD.steps.filter((s) => s.key))
      for (const spec of Object.values(WRITTEN)) {
        const ev = spec.evidence(answerOf(spec.template));
        if (ev.key === step.key.id) proved.add(evidence.learningPointOf('double-distributivite', ev.key));
      }
    expect([...proved].sort()).toEqual([1, 2, 3, 4].map((n) => `3e_double-distributivite_P${n}`));
  });
  it('a payload carries the learning point, the context and the claim', () => {
    const ev = WRITTEN.controle.evidence(answerOf(WRITTEN.controle.template));
    expect(evidence.payloadOf('double-distributivite', 'trainer', ev, 'a1')).toEqual({
      attemptId: 'a1',
      learningPoint: '3e_double-distributivite_P4',
      context: 'trainer',
      claim: ev.claim,
    });
  });
});
