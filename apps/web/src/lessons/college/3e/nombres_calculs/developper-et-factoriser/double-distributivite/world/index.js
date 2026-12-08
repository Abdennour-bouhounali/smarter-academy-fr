/**
 * THE CONTENT of lesson `double-distributivite`. Since 2026-12-05 it plays a STORY road of « Le monde réglable »
 * (`tunable-world`, GAME_WORLD.md « Lesson M »): « Le jardin partagé », the plan of the plot — `places.js`, written
 * by hand. The world it played before, « Le chantier des dalles » (`slab-yard`), stays playable at `?monde=dalles`
 * with the same yard (`yard.js`, its own rounds in `rounds.js`) and the same evidence (`evidence.js`). The kit's
 * pages read the yard whatever world plays: `keys`, `rules`, the training space (`practice.js`), the knowledge
 * sheets. Named in the lesson's pack (`lesson.pack.js`).
 */
import { tunableLesson } from '../../../../../../common/gameworld/tunable';
import { evidence } from './evidence';
import { CARDS, KNOWLEDGE } from './knowledge';
import { ROAD } from './places';
import * as practice from './practice';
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
const base = tunableLesson({
  road: ROAD,
  keep: { dalles: 'slab-yard' },
  yard: YARD,
  evidence,
  text: { title: 'Développer un produit de deux sommes', subtitle: 'Le jardin partagé' },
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
