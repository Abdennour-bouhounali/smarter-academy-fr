/**
 * THE KEYS of lesson `triangles-semblables` — PURE, shared by its world (`story.js`, the kit2d story of « Le jeu
 * géant »), its practice ladder, its trainer, its road (`journey.js`) and the platform's pages (the tablets are
 * `lesson.rules`: the practice space, the board and the lesson's tools read them). Moved here from the 3D story the flat
 * world replaced (2026-12-11): the ids, their order and the modules they complete are DATA the save, the knowledge
 * sheets, the board, the coach and the revision page read — unchanged. The tablets' examples are the giant game's.
 */
import { frAll, K } from './math';

export { K };

/**
 * The lesson's modules (its config keeps them as DATA) and the keys each needs: module 1 is « La table de jeu » (K1),
 * module 2 « La découpe » (K2, after K1), module 3 « La tuile cassée » (the lesson's problem: both). The flat world marks
 * modules 1–3 as their places end (`story.places[i].module`) and the story's end marks them all. `journey.test.js`
 * checks this table against the config.
 */
export const MODULE_KEYS = {
  1: [K.cotes],
  2: [K.cotes, K.angles],
  3: [K.cotes, K.angles],
};

/**
 * The tablet of each rule (`lesson.rules`): { icon, title, lines, math, notes }. The board's « Qui s’en souvient ? »
 * blanks words of the lines (`board/script.js › recall`: « proportionnelles », « trois quotients », « deux angles »,
 * « troisième angle »), never inside a formula. A tablet is at most two lines, two formulas and one note; every number
 * is the giant game's (tile A ×11, the model of the extension 46° and 76°), re-computed in `story.test.js`.
 */
export const TABLETS = frAll({
  [K.cotes]: {
    icon: '📏',
    title: 'Des triangles semblables : leurs côtés',
    lines: [
      'Deux triangles sont semblables quand leurs côtés, rangés du plus petit au plus grand, ont trois quotients égaux : leurs longueurs sont proportionnelles.',
      'Les côtés associés sont homologues ; leur quotient est le coefficient $k$ (un agrandissement si $k > 1$, une réduction si $k < 1$).',
    ],
    math: ['\\dfrac{66}{6} = \\dfrac{88}{8} = \\dfrac{99}{9} = 11'],
    notes: [],
  },
  [K.angles]: {
    icon: '📐',
    title: 'Des triangles semblables : leurs angles',
    lines: [
      'Si deux angles d’un triangle sont égaux à deux angles d’un autre triangle, alors ces deux triangles sont semblables.',
      'Le troisième angle est égal aussi : la somme des angles d’un triangle vaut $180^\\circ$.',
    ],
    math: ['180^\\circ - 46^\\circ - 76^\\circ = 58^\\circ'],
    notes: [],
  },
});
