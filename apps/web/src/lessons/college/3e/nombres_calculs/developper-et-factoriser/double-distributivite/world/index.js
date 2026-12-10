/**
 * THE CONTENT of lesson `double-distributivite`: it plays in its own flat world `cake-frame` « Le cadre extensible » on kit2d
 * (since 2026-12-09); its story is `story.js`. The kit's pages read the lesson's yard (`yard.js`): `keys`, `rules`, the
 * training space (`practice.js`), the knowledge sheets; its evidence is `evidence.js`. ONE world: no former version is
 * kept (founder, 2026-12-10). Named in the lesson's pack (`lesson.pack.js`).
 */
import { storyLesson } from '../../../../../../common/gameworld/kit2d/lesson';
import { evidence } from './evidence';
import { CARDS, KNOWLEDGE } from './knowledge';
import * as practice from './practice';
import { STORY } from './story';
import { YARD } from './yard';

/**
 * What the kit's tablet of a rule adds to its lines: ONE worked example (`math`, pure LaTeX) — never the rule written
 * again (its lines already say it; the class board's card draws all three). Its sentence is `practice.NOTES`.
 */
const MATH = {
  'quatre-produits': '(x + 2)(x + 5) = x^{2} + 5x + 2x + 10 = x^{2} + 7x + 10',
  preuve: '(x + 2)(x + 5) = x(x + 5) + 2(x + 5)',
  signes: '(x - 3)(x - 4) = x^{2} - 4x - 3x + 12 = x^{2} - 7x + 12',
  controle: 'x = 1 :\\ (1 + 3)(1 + 1) = 8 \\neq 1^{2} + 3 = 4',
};
const base = storyLesson({
  story: STORY,
  yard: YARD,
  evidence,
  text: { title: 'Développer un produit de deux sommes', subtitle: 'Le cadre extensible' },
  practice,
  cards: CARDS,
  knowledge: KNOWLEDGE,
  notes: practice.NOTES,
});
export const lesson = {
  ...base,
  rules: Object.fromEntries(
    Object.entries(base.rules).map(([key, r]) => [key, { ...r, math: MATH[key] ? [MATH[key]] : [] }]),
  ),
};
