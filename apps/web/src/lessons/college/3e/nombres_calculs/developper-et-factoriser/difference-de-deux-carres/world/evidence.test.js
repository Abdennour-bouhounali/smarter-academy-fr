// The evidence of `difference-de-deux-carres`: for EVERY written answer that makes a claim, the claim is TRUE exactly
// when the round ACCEPTS the answer — enumerated over right, wrong, half-wrong and badly shaped answers, and over every
// small integer for the factorisations (where a sign changed in two places would give the same product). The verdict is
// the kit's (`kit/claims.js › verifyClaim`, kind `poly`), the server's rule.
import { describe, it, expect } from 'vitest';
import { verifyClaim } from '../../../../../../common/gameworld/kit/claims';
import { acceptHoles, answerOf } from '../../../../../../common/gameworld/slabYard';
import { WRITTEN, BREVET } from './yard';
import { evidence, K } from './evidence';
import { lesson } from './index';

const ID = 'difference-de-deux-carres';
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
/** Every answer whose number holes hold an integer from −12 to 12, or the right one (a sign hole: + or −). */
function grid(template) {
  const holes = template.filter((p) => typeof p !== 'string');
  const right = answerOf(template);
  const ints = Array.from({ length: 25 }, (_, i) => i - 12);
  let out = [[]];
  holes.forEach((p, i) => {
    const choices = p.o ? SIGNS : [...new Set([...ints, right[i]])];
    const next = [];
    for (const v of out) for (const x of choices) next.push([...v, x]);
    out = next;
  });
  return out;
}

const specs = [
  ['written · (x + 7)(x − 7)', WRITTEN.produit, K.produit],
  ['written · (2x + 3)(2x − 3)', WRITTEN.produit2, K.produit],
  ['written · 36x² − 121 = (6x)² − 11²', WRITTEN.nommer, K.factoriser],
  ['written · x² − 64', WRITTEN.factoriser, K.factoriser],
  ['written · 9x² − 25', WRITTEN.factoriser2, K.factoriser],
  ['written · (x + 5)²', WRITTEN.carre, K.carres],
  ['written · (x − 4)²', WRITTEN.carre2, K.carres],
  ['written · x² + 6x + 9', WRITTEN.carre3, K.carres],
  ...BREVET.parts
    .filter((p) => p.evidence)
    .map((p, i) => [`brevet · question ${i + 1}`, p, [K.carres, K.factoriser][i]]),
];

describe('a claim is true exactly when the round accepts the answer', () => {
  for (const [name, spec] of specs) {
    it(name, () => {
      for (const all of [
        answers(spec.template),
        spec.template.filter((p) => typeof p !== 'string').length <= 3 ? grid(spec.template) : [],
      ]) {
        let accepted = 0;
        for (const values of all) {
          const ok = acceptHoles(spec.template, values);
          const ev = spec.evidence(values);
          expect(verifyClaim(ev.claim), `${name} ${JSON.stringify(values)}`).toBe(ok);
          if (ok) accepted += 1;
        }
        if (all.length) expect(accepted).toBe(1);
      }
    });
  }
  it('the four-hole factorisation 9x² − 25 over every small integer', () => {
    const spec = WRITTEN.factoriser2;
    let accepted = 0;
    for (const values of grid(spec.template)) {
      const ok = acceptHoles(spec.template, values);
      expect(verifyClaim(spec.evidence(values).claim), JSON.stringify(values)).toBe(ok);
      if (ok) accepted += 1;
    }
    expect(accepted).toBe(1);
  });
  it('the claims are of the kind the server knows, of the right key, within its bounds', () => {
    for (const [name, spec, key] of specs) {
      const ev = spec.evidence(answerOf(spec.template));
      expect(ev.claim.kind, name).toBe('poly');
      expect(ev.key, name).toBe(key);
      expect(lesson.keys).toContain(ev.key);
      expect(verifyClaim(ev.claim), name).toBe(true);
      expect(ev.claim.terms.length).toBeLessThanOrEqual(6);
      for (const t of ev.claim.terms) expect(t.f.length).toBeLessThanOrEqual(2);
    }
  });
  it('a factorisation claims HIS factors against the question’s polynomial', () => {
    const ev = WRITTEN.factoriser.evidence([8, 8]);
    expect(ev.claim).toEqual({
      kind: 'poly',
      terms: [
        {
          k: 1,
          f: [
            [1, 8],
            [1, -8],
          ],
        },
      ],
      out: [1, 0, -64],
    });
    // (x + (−8))(x − (−8)) is the same product, but the round refuses it: the claim is false too
    expect(verifyClaim(WRITTEN.factoriser.evidence([-8, -8]).claim)).toBe(false);
    expect(verifyClaim(WRITTEN.nommer.evidence([-6, -11]).claim)).toBe(false);
  });
});

describe('the keys and the learning points', () => {
  it('every key proves a learning point of the lesson, P4 last', () => {
    expect(lesson.keys).toEqual([K.produit, K.factoriser, K.carres]);
    expect(lesson.keys.map((k) => evidence.learningPointOf(ID, k))).toEqual([
      `3e_${ID}_P1`,
      `3e_${ID}_P3`,
      `3e_${ID}_P4`,
    ]);
    expect(evidence.learningPointOf(ID, 'other')).toBe(null);
  });
  it('a payload carries the learning point, the context and the claim; naming a and b is sent as P2', () => {
    const ev = WRITTEN.factoriser.evidence(answerOf(WRITTEN.factoriser.template));
    expect(evidence.payloadOf(ID, 'trainer', ev, 'a1')).toEqual({
      attemptId: 'a1',
      learningPoint: `3e_${ID}_P3`,
      context: 'trainer',
      claim: ev.claim,
    });
    const named = WRITTEN.nommer.evidence(answerOf(WRITTEN.nommer.template));
    expect(named.point).toBe('P2');
    expect(evidence.payloadOf(ID, 'trainer', named, 'a2')).toEqual({
      attemptId: 'a2',
      learningPoint: `3e_${ID}_P2`,
      context: 'trainer',
      claim: named.claim,
    });
    expect(evidence.answerKeys).toEqual({ P2: K.factoriser });
  });
  it('every learning point P1–P4 has a written answer that proves it', () => {
    const points = new Set(
      specs.map(([, spec]) => {
        const ev = spec.evidence(answerOf(spec.template));
        return evidence.payloadOf(ID, 'trainer', ev, 'x').learningPoint;
      }),
    );
    expect([...points].sort()).toEqual(['P1', 'P2', 'P3', 'P4'].map((p) => `3e_${ID}_${p}`));
  });
});
