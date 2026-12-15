/**
 * WRITTEN BY HAND on the lesson compiler’s glue (scripts/lib/lessonGlue.mjs): the blueprint has no `flat` part (three keys, four learning points — lesson.blueprint.mjs).
 * « Espace d’entraînement » of lesson `effet-d-une-homothetie` — the CONTENT of its two practice spaces (PURE):
 *   « Espace jeu »     its practice LADDER (`kit/ladder.js`): one node per key and the summary node. A level is a run of
 *                      Zéro: one question, three answers on three pallets, one right — the waves are the lesson's own
 *                      (`world/waves.js › GENERATORS`).
 *   « Espace brevet »  the ladder of exam sittings served from the lesson's EXERCISE BANK, as it is (`kit/bankSitting.js`).
 */
import { createJourney } from '../../../../../../common/gameworld/kit/journey';
import { createLadder, SUMMARY } from '../../../../../../common/gameworld/kit/ladder';
import { BANK_LEVELS, createBankSittings } from '../../../../../../common/gameworld/kit/bankSitting';
import { GENERATORS, isRight } from './waves';

const lvl = (speed, ...kinds) => ({ speed, mix: kinds });
export const PRACTICE_NODES = [
  {
    id: 'aires',
    levels: [
      lvl(1, ['longueur', { key: 'aires' }]),
      lvl(1.1, ['longueur', { key: 'aires' }], ['aire', { key: 'aires' }]),
    ],
  },
  {
    id: 'volumes',
    levels: [
      lvl(1.1, ['volume', { key: 'volumes' }]),
      lvl(1.15, ['volume', { key: 'volumes' }], ['aire', { key: 'volumes' }]),
    ],
  },
  { id: 'nature', levels: [lvl(1.1, ['garde', { key: 'nature' }])] },
  {
    id: SUMMARY,
    levels: [
      lvl(1.15, ['longueur', { key: 'aires' }], ['volume', { key: 'volumes' }], ['garde', { key: 'nature' }]),
      lvl(1.3, ['aire', { key: 'aires' }], ['volume', { key: 'volumes' }], ['garde', { key: 'nature' }]),
    ],
  },
];
export const ladder = createLadder({ nodes: PRACTICE_NODES, generators: GENERATORS, isRight });

export const LEVEL_NAMES = {
  aires: ['Course : les longueurs', 'Course : les aires'],
  volumes: ['Course : les volumes', 'Course : aire ou volume'],
  nature: ['Course : ce qui reste'],
  [SUMMARY]: ['Course : toute la savonnerie', 'Course : au rythme du brevet'],
};
export const SUMMARY_NODE = {
  icon: '🏆',
  title: 'Défi du brevet',
  text: 'Les trois clés mêlées, plus vite : la révision avant le brevet.',
};
export const PRACTICE_MAP = {
  root: 'La savonnerie',
  positions: { root: [50, 7], aires: [16, 32], volumes: [50, 54], nature: [84, 32], [SUMMARY]: [50, 82] },
  edges: [
    ['root', 'aires', 'Les aires'],
    ['aires', 'volumes', 'Les volumes'],
    ['volumes', 'nature', 'L’enseigne'],
    ['nature', SUMMARY, 'La savonnerie'],
  ],
};
/** One sentence to keep per key (the tablet of the rule). */
export const NOTES = {
  aires: 'Les longueurs sont multipliées par $|k|$, les aires par $k^2$.',
  volumes: 'Les volumes sont multipliés par $|k|^3$.',
  nature: 'Une homothétie conserve les angles, le parallélisme et la nature de la figure.',
};

/** How many sheets each sitting of « Espace brevet » holds, level by level. */
const SHEETS = [4, 4, 4, 3, 3];
export const LEVELS = BANK_LEVELS.map((l, i) => ({ ...l, sheets: SHEETS[i] }));
export const sittings = createBankSittings({ lesson: 'effet-d-une-homothetie', levels: LEVELS });
export const makeJourney = (stages) =>
  createJourney({ keys: ['aires', 'volumes', 'nature'], ladder, levels: LEVELS, stages, cards: 0 });
