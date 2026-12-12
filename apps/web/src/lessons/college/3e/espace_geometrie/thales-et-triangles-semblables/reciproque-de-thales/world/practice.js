/**
 * WRITTEN BY HAND on the lesson compiler’s glue (scripts/lib/lessonGlue.mjs): the blueprint has no `flat` part (three keys, four learning points — lesson.blueprint.mjs).
 * « Espace d’entraînement » of lesson `reciproque-de-thales` — the CONTENT of its two practice spaces (PURE):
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
    id: 'meme-ordre',
    levels: [
      lvl(1, ['ordre', { key: 'meme-ordre' }]),
      lvl(1.1, ['ordre', { key: 'meme-ordre' }], ['milieu', { key: 'meme-ordre' }]),
    ],
  },
  {
    id: 'rapports-egaux',
    levels: [
      lvl(1.1, ['rapport', { key: 'rapports-egaux' }]),
      lvl(1.15, ['rapport', { key: 'rapports-egaux' }], ['croix', { key: 'rapports-egaux' }]),
    ],
  },
  { id: 'demonstration', levels: [lvl(1.1, ['preuve', { key: 'demonstration' }])] },
  {
    id: SUMMARY,
    levels: [
      lvl(
        1.15,
        ['ordre', { key: 'meme-ordre' }],
        ['rapport', { key: 'rapports-egaux' }],
        ['preuve', { key: 'demonstration' }],
      ),
      lvl(
        1.3,
        ['milieu', { key: 'meme-ordre' }],
        ['croix', { key: 'rapports-egaux' }],
        ['preuve', { key: 'demonstration' }],
      ),
    ],
  },
];
export const ladder = createLadder({ nodes: PRACTICE_NODES, generators: GENERATORS, isRight });

export const LEVEL_NAMES = {
  'meme-ordre': ['Course : l’ordre des roues', 'Course : le point du milieu'],
  'rapports-egaux': ['Course : deux quotients', 'Course : les produits en croix'],
  demonstration: ['Course : la fiche signée'],
  [SUMMARY]: ['Course : tout le Grand Prix', 'Course : au rythme du brevet'],
};
export const SUMMARY_NODE = {
  icon: '🏆',
  title: 'Défi du brevet',
  text: 'Les trois clés mêlées, plus vite : la révision avant le brevet.',
};
export const PRACTICE_MAP = {
  root: 'La course de caisses à savon',
  positions: {
    root: [50, 7],
    'meme-ordre': [16, 32],
    'rapports-egaux': [50, 54],
    demonstration: [84, 32],
    [SUMMARY]: [50, 82],
  },
  edges: [
    ['root', 'meme-ordre', 'L’ordre'],
    ['meme-ordre', 'rapports-egaux', 'Les rapports'],
    ['rapports-egaux', 'demonstration', 'La preuve'],
    ['demonstration', SUMMARY, 'Le Grand Prix'],
  ],
};
/** One sentence to keep per key (the tablet of the rule). */
export const NOTES = {
  'meme-ordre': 'Le point O entre les deux points, sur les deux droites : les points sont dans le même ordre.',
  'rapports-egaux': 'Chaque rapport sur sa droite, comparés exactement : égaux, les droites sont parallèles.',
  demonstration: 'On sait que… Or, d’après la réciproque du théorème de Thalès… Donc les droites sont parallèles.',
};

/** How many sheets each sitting of « Espace brevet » holds, level by level. */
const SHEETS = [4, 4, 4, 3, 3];
export const LEVELS = BANK_LEVELS.map((l, i) => ({ ...l, sheets: SHEETS[i] }));
export const sittings = createBankSittings({ lesson: 'reciproque-de-thales', levels: LEVELS });
export const makeJourney = (stages) =>
  createJourney({ keys: ['meme-ordre', 'rapports-egaux', 'demonstration'], ladder, levels: LEVELS, stages, cards: 0 });
