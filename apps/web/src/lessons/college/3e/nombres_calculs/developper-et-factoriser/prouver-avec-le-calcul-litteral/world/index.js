/**
 * THE CONTENT of lesson `prouver-avec-le-calcul-litteral`. Since 2026-12-05 it plays a STORY road of « Le monde
 * réglable » (`tunable-world`, GAME_WORLD.md « Lesson O »): « Le jardin partagé », the planting slips of its
 * greenhouse — `places.js`, written by hand. The world it played before, « Le chantier des dalles » (`slab-yard`),
 * stays playable at `?monde=dalles` with the same yard (`yard.js`, its own rounds in `machine.js`, `twins.js`,
 * `claim.js`, `integers.js`) and the same evidence (`evidence.js`). The kit's pages read the yard whatever world plays:
 * `keys`, `rules`, the training space (`practice.js`), the knowledge sheets. Named in the lesson's pack
 * (`lesson.pack.js`).
 */
import { tunableLesson } from '../../../../../../common/gameworld/tunable';
import { evidence } from './evidence';
import { CARDS, KNOWLEDGE } from './knowledge';
import { ROAD } from './places';
import * as practice from './practice';
import { YARD } from './yard';

/** What the kit's tablet of a rule adds to its lines: the yard's worked examples and its sentences to keep. */
const KEYS = YARD.steps.filter((s) => s.key).map((s) => s.key);
const base = tunableLesson({
  road: ROAD,
  keep: { dalles: 'slab-yard' },
  yard: YARD,
  evidence,
  text: { title: 'Prouver avec des lettres : programmes de calcul', subtitle: 'Le jardin partagé' },
  practice,
  cards: CARDS,
  knowledge: KNOWLEDGE,
});
export const lesson = {
  ...base,
  rules: Object.fromEntries(
    Object.entries(base.rules).map(([key, r]) => {
      const k = KEYS.find((q) => q.id === key);
      return [key, { ...r, math: k?.math ?? [], notes: k?.notes ?? r.notes }];
    }),
  ),
};
