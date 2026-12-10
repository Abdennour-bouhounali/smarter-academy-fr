/**
 * THE CONTENT of lesson `difference-de-deux-carres`. Since 2026-12-10 it OPENS in its own flat world `judo-tournament`
 * « Le tournoi de judo » on kit2d (GAME_WORLD.md « Le tournoi de judo »): its story is `story.js`. The story road of
 * « Le monde réglable », « Le jardin partagé » (`places.js`, GAME_WORLD.md « Lesson N »), stays playable at
 * `?monde=reglable`, and « Le chantier des dalles » (`slab-yard`) at `?monde=dalles`, with the same yard (`yard.js`,
 * its own rounds in `rounds.js`) and the same evidence (`evidence.js`). The kit's pages read the yard whatever world plays: `keys`, `rules`, the training space
 * (`practice.js`), the knowledge sheets. Named in the lesson's pack (`lesson.pack.js`).
 */
import { tunableLesson } from '../../../../../../common/gameworld/tunable';
import { evidence } from './evidence';
import { CARDS, KNOWLEDGE } from './knowledge';
import { ROAD } from './places';
import * as practice from './practice';
import { STORY } from './story';
import { YARD } from './yard';

/** What the kit's tablet of a rule adds to its lines: the yard's worked examples and its sentences to keep. */
const KEYS = YARD.steps.filter((s) => s.key).map((s) => s.key);
const base = tunableLesson({
  road: ROAD,
  keep: { reglable: 'tunable-world', dalles: 'slab-yard' },
  story: STORY,
  yard: YARD,
  evidence,
  text: { title: 'Factoriser une différence de deux carrés', subtitle: 'Le tournoi de judo' },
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
