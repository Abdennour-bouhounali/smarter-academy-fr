/**
 * THE KEYS of lesson `thales-configuration-papillon` — PURE, shared by its world (`story.js`, the kit2d story of « La
 * course d'orientation »), its practice ladder, its trainer, its road (`journey.js`) and the platform's pages (the
 * tablets are `lesson.rules`: the practice space, the lesson's tools and the teacher's board read them). Moved here
 * from the 3D river the flat world replaced (2026-12-11): the ids, their order and the modules they complete are DATA
 * the save, the knowledge sheets, the board, the coach and the revision page read, and they are kept; the tablets are
 * written again with the park's numbers (the river, the pyramidion and the felucca are gone). The story's third window,
 * `partenaire` (P2), is a window of the story only: it is not a key (the pack's coach files P2 under `papillon`).
 */
import { K, frAll } from './math';

export { K };

/**
 * The lesson's modules (its config keeps them as DATA: progress, the reports and the compass read their numbers) and
 * the keys each needs: module 1 is the kiosk (K1), module 2 the old oak (the partners: P2, its config also lists P3),
 * module 3 the closed meadow (K2, the lesson's problem). The flat world marks module n when its n-th place ends
 * (`story.places[i].module`). `journey.test.js` checks this table against the config.
 */
export const MODULE_KEYS = {
  1: [K.papillon],
  2: [K.papillon, K.calcul],
  3: [K.papillon, K.calcul],
};

/**
 * THE TABLETS (`lesson.rules`; the screen `kit/Tablet.jsx`: `lines` through MathText, `math` as formulas, `notes` as
 * plain text): at most two lines, two formulas and one note. Every number is the story's (the kiosk; the closed
 * meadow), computed in `story.test.js`. K1 states the DIRECT theorem only: the converse is lesson 3's.
 */
export const TABLETS = frAll({
  [K.papillon]: {
    icon: '🦋',
    title: 'Le théorème de Thalès dans le papillon',
    lines: [
      'Si les droites $(AE)$ et $(BF)$ sont sécantes en $O$ et si $(AB) \\parallel (EF)$, alors $\\dfrac{OA}{OE} = \\dfrac{OB}{OF} = \\dfrac{AB}{EF}$ : chaque longueur va avec celle de la même droite, de l’autre côté de $O$.',
      'Un demi-tour autour du point d’intersection ramène le papillon aux triangles emboîtés.',
    ],
    math: ['\\dfrac{36}{90} = \\dfrac{48}{120}', '\\dfrac{48}{120} = \\dfrac{30}{75}'],
    notes: [
      'Au brevet : « Les points A, O, E sont alignés, ainsi que les points B, O, F ; les droites (AB) et (EF) sont parallèles. D’après le théorème de Thalès… »',
    ],
  },
  [K.calcul]: {
    icon: '📏',
    title: 'Calculer une longueur dans le papillon',
    lines: [
      'Chaque longueur part du sommet : je coupe une longueur qui traverse $O$ ou je recolle deux morceaux, puis je garde deux rapports avec l’inconnue.',
      'Une longueur depuis le sommet, jamais celle qui le traverse : $OE = AE - OA$, puis le produit en croix.',
    ],
    math: ['153 - 68 = 85', '\\dfrac{40 \\times 85}{68} = 50'],
    notes: [],
  },
});
