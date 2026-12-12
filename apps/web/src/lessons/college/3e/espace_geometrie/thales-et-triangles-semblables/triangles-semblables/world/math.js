/**
 * THE MATHS of lesson `triangles-semblables` — PURE. The exact numbers (`kit/exact.js`: a length is TEXT « 21 »,
 * « 3/2 », read exactly; a float never decides) and French typography (`frAll`) are the kit's, RE-EXPORTED here, never
 * copied (defects.md D8). The numbers of the world « Le jeu géant » are its story's (`story.js`).
 *
 * What is this lesson's own: its two key ids, the numbers of the design (`docs/reports/UNIT_3E_THALES_DESIGN.md` §
 * « Lesson 1 », v4 — ONE place: the story, the forges, the tablets and the tests read them; every screen was run pair by
 * pair by the design's `ts-pairs.py`) and the figures of « Entraîne-toi » and of the knowledge map
 * (FIGURES, the platform's own: none of them is a figure of the story, and no two numbers of ten and more or with a
 * comma, of one figure, stand together on a sheet of a bank, an item of a class test or a line of another lesson —
 * `trainer.test.js` re-reads the rule).
 *
 * A length is text in metres (the story) or centimetres (the platform's figures). A triangle is the list of its three
 * sides, ASCENDING; its homologous triangle is the list of the sides it is paired with, ascending too.
 */
import { texFr } from '@smarter-academy/core';
import { tex, tryRead, write } from '../../../../../../common/gameworld/kit/exact';

export {
  compare,
  equal,
  isInteger,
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
 * The two keys, in the order of the docks (design). `journey.js › KEYS` writes the same ids as single-quoted literals
 * (the status script reads that line); `journey.test.js` checks the two agree.
 *   K1 `cotes-proportionnels` (dock 2, « Le chantier des bâtisseurs », P1 and P3) · K2 `angles-egaux` (dock 4,
 *   « Le pyramidion », P2 and P3)
 */
export const K = { cotes: 'cotes-proportionnels', angles: 'angles-egaux' };

/**
 * THE FIGURES OF « ENTRAÎNE-TOI » AND OF THE KNOWLEDGE MAP (the felucca's legs are bare calculations: `run.js`) — the platform's own (none is a figure
 * of the story). Checked pairwise against every bank, class test and French lesson file with the design's
 * `ts-pairs.py` and, in `trainer.test.js`, with the kit's `bank.js › collisions`.
 *   `sides`   two similar triangles: `a`, `b` their sides (cm) in the order of their sizes, `k` = b ÷ a;
 *   `unlike`  two triangles that do not have the same shape, every side an integer under ten (no number to collide);
 *   `angles`  the angle triples (whole degrees, sum 180, ascending) of similar triangles, and `other` pairs of triples
 *             sharing ONE angle (the same angle, another shape).
 */
export const FIGURES = {
  sides: [
    { a: ['4', '5', '6'], b: ['6', '7,5', '9'], k: '3/2' },
    { a: ['4', '6', '7'], b: ['6', '9', '10,5'], k: '3/2' },
    { a: ['4', '7', '9'], b: ['6', '10,5', '13,5'], k: '3/2' },
    { a: ['3', '5', '7'], b: ['3,75', '6,25', '8,75'], k: '5/4' },
    { a: ['4', '7', '8'], b: ['3', '5,25', '6'], k: '3/4' },
    { a: ['4', '5', '8'], b: ['3', '3,75', '6'], k: '3/4' },
  ],
  unlike: [
    { a: ['4', '5', '6'], b: ['6', '7', '8'], why: 'plus' },
    { a: ['5', '6', '7'], b: ['7', '8', '9'], why: 'plus' },
    { a: ['4', '6', '7'], b: ['6', '9', '9'], why: 'deux' },
  ],
  angles: {
    similar: [
      ['49', '58', '73'],
      ['50', '57', '73'],
      ['46', '64', '70'],
      ['42', '64', '74'],
      ['38', '61', '81'],
      ['52', '62', '66'],
    ],
    other: [
      [
        ['25', '53', '102'],
        ['25', '74', '81'],
      ],
      [
        ['32', '62', '86'],
        ['32', '71', '77'],
      ],
      [
        ['28', '71', '81'],
        ['28', '74', '78'],
      ],
      [
        ['34', '53', '93'],
        ['34', '62', '84'],
      ],
    ],
  },
};

/**
 * A number typed in a DECIMAL box (digits and at most one comma, « 21 »; a point typed is a comma) — exact text, or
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
