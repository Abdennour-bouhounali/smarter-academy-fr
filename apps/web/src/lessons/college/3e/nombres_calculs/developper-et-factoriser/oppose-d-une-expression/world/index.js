/**
 * THE CONTENT of lesson `oppose-d-une-expression`. Since 2026-12-05 it plays a STORY road of « Le monde réglable »
 * (`tunable-world`, GAME_WORLD.md « Lesson L »): « Le jardin partagé » — `places.js`, written by hand. The world it
 * played before, « Le chantier des dalles » (`slab-yard`), stays playable at `?monde=dalles` with the same yard
 * (`yard.js` — the steps, their rounds, their numbers and words) and the same evidence (`evidence.js`). The kit's
 * pages read the yard whatever world plays: `keys`, `rules`, the training space (`practice.js`), the knowledge sheets.
 * Named in the lesson's pack (`lesson.pack.js`).
 */
import { tunableLesson } from '../../../../../../common/gameworld/tunable';
import { evidence } from './evidence';
import { CARDS, KNOWLEDGE } from './knowledge';
import { ROAD } from './places';
import * as practice from './practice';
import { YARD } from './yard';

/**
 * What the kit's tablet of a rule adds to its lines: ONE worked example (`math`, pure LaTeX) and the sentence it says
 * (`notes`, plain text) — never the rule written again (its lines already say it; the class board's card draws all three).
 */
const MATH = {
  oppose: '-(4x + 1) = -4x - 1',
  parenthese: '7x - (2x - 3) = 7x - 2x + 3 = 5x + 3',
  'facteur-negatif': '-3(x - 2) = -3x + 6',
};
const NOTES = {
  oppose: 'Prendre l’opposé, c’est changer le signe de CHAQUE terme.',
  parenthese: 'Un − devant la parenthèse change chaque signe ; un + n’en change aucun.',
  'facteur-negatif': 'Le facteur multiplie chaque terme, signe compris.',
};
const base = tunableLesson({
  road: ROAD,
  keep: { dalles: 'slab-yard' },
  yard: YARD,
  evidence,
  text: { title: 'L’opposé d’une expression et les parenthèses', subtitle: 'Le jardin partagé' },
  practice,
  cards: CARDS,
  knowledge: KNOWLEDGE,
  notes: NOTES,
});
export const lesson = {
  ...base,
  rules: Object.fromEntries(
    Object.entries(base.rules).map(([key, r]) => [key, { ...r, math: MATH[key] ? [MATH[key]] : [] }]),
  ),
};
