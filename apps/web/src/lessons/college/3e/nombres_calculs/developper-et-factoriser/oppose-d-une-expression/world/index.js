/**
 * THE CONTENT of lesson `oppose-d-une-expression`: it plays in its own flat world `bd-festival` « Le festival de la BD » on kit2d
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
const base = storyLesson({
  story: STORY,
  yard: YARD,
  evidence,
  text: { title: 'L’opposé d’une expression et les parenthèses', subtitle: 'Le festival de la BD' },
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
