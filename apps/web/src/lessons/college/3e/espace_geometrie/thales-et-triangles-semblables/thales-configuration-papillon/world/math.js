/**
 * THE MATHS of lesson `thales-configuration-papillon` — PURE. The exact numbers (`kit/exact.js`: a length is TEXT
 * « 22,5 », « 5/6 », read exactly; a float never decides) and French typography (`frAll`) are the kit's; the stages'
 * numbers are the story's (`story.js`, the park of « La course d'orientation »).
 *
 * What is this lesson's own: its two key ids and the figures of « Entraîne-toi » and of the knowledge map (FIGURES, the
 * platform's own: no two of a figure's lengths stand on one line of the bank — `trainer.test.js` reads it).
 *
 * A figure is `{ VM, VB, VN, VC, MN, BC }` (V the vertex): in a BUTTERFLY M and B stand on both sides of V on one line,
 * N and C on the other, and (MN) ∥ (BC); in a NESTED figure M is on [VB] and N on [VC].
 */
import { texFr } from '@smarter-academy/core';
import { tex, tryRead, write } from '../../../../../../common/gameworld/kit/exact';

export {
  compare,
  equal,
  minus,
  over,
  plus,
  read,
  tex,
  times,
  write,
} from '../../../../../../common/gameworld/kit/exact';
export { frAll } from '../../../../../../common/gameworld/kit/authoring/numbers';

/**
 * The two keys, in the order of the docks (design § 2). `journey.js › KEYS` writes the same ids as single-quoted
 * literals (the status script reads that line); `journey.test.js` checks the two agree.
 *   K1 « De l’autre côté du sommet » (dock 3, P1 and P2) · K2 « Chaque longueur part du sommet » (dock 4, P2 and P3)
 */
export const K = { papillon: 'papillon', calcul: 'calcul-depuis-le-sommet' };

/**
 * THE FIGURES OF « ENTRAÎNE-TOI », OF THE FELUCCA'S LEGS' FACTS AND OF THE KNOWLEDGE MAP — the platform's own (none is a
 * figure of the story; every pair of a figure was checked pairwise against the bank and the other French lessons with
 * the kit's `bank.js › collisions`). In metres or centimetres, a few halves: the bank's small decimals (3,6 ; 4,8 …) are
 * avoided. `across` of a butterfly: VMB = VM + VB, VNC = VN + VC; `pieces` of a nested figure: MB = VB − VM, NC = VC − VN.
 */
export const FIGURES = {
  butterfly: [
    { VM: '26', VB: '45,5', VN: '32', VC: '56', MN: '24', BC: '42' }, // k = 4/7, across 71,5 and 88
    { VM: '30', VB: '40', VN: '21', VC: '28', MN: '19,5', BC: '26' }, // k = 3/4, across 70 and 49
    { VM: '17', VB: '42,5', VN: '19', VC: '47,5', MN: '15', BC: '37,5' }, // k = 2/5, across 59,5 and 66,5
    { VM: '23', VB: '34,5', VN: '29', VC: '43,5', MN: '24', BC: '36' }, // k = 2/3, across 57,5 and 72,5
  ],
  nested: [
    { VM: '19', VB: '47,5', VN: '24', VC: '60', MN: '23', BC: '57,5' }, // k = 2/5, pieces 28,5 and 36
    { VM: '31', VB: '46,5', VN: '29', VC: '43,5', MN: '18', BC: '27' }, // k = 2/3, pieces 15,5 and 14,5
    { VM: '13', VB: '32,5', VN: '16', VC: '40', MN: '21', BC: '52,5' }, // k = 2/5, pieces 19,5 and 24
  ],
};

/**
 * A number typed in a DECIMAL box (digits and at most one comma, « 22,5 »; a point typed is a comma) — exact text, or
 * null (an empty box, a word, a sign, NaN).
 */
export function typedNumber(x) {
  if (typeof x === 'number') return Number.isFinite(x) && x >= 0 ? typedNumber(String(x)) : null;
  const t = String(x ?? '').trim();
  if (!/^\d+([,.]\d+)?$/.test(t)) return null;
  const v = tryRead(t.replace('.', ','));
  return v ? write(v) : null;
}
/** A whole number typed in one box, or null. */
export function typedWhole(x) {
  if (typeof x === 'number') return Number.isInteger(x) && x >= 0 ? x : null;
  const t = String(x ?? '').trim();
  return /^\d+$/.test(t) ? Number(t) : null;
}
/** A fraction typed over a bar, as text « p/q » — or null (an empty box, a denominator 0). */
export function typedFrac(n, d) {
  const [p, q] = [typedWhole(n), typedWhole(d)];
  return p == null || !q ? null : `${p}/${q}`;
}
/** The same inside a formula: « 6\,561 » (`texFr`), « 22{,}5 », « \dfrac{5}{6} ». */
export const tx = (x) => {
  const t = write(x);
  return /^\d+$/.test(t) ? texFr(Number(t)) : tex(x);
};
