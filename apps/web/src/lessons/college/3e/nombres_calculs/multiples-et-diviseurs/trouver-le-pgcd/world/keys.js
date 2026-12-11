/**
 * THE KEYS of lesson `trouver-le-pgcd` — PURE, shared by its world (`story.js`, the kit2d story of « L’atelier des
 * nichoirs »), its practice ladder, its trainer, its road (`journey.js`) and the platform's pages (the tablets are
 * `lesson.rules`: the practice space, the board and the lesson's tools read them). Moved here from the 3D story the flat
 * world replaced (2026-12-11): the ids, their order and the modules they complete are DATA the save, the knowledge
 * sheets, the board, the coach and the revision page read — unchanged. The tablets' examples are the workshop's.
 */
import { fr } from './math';

/** The four keys, in the order of the story (one per place: la scie, les sachets, les cartons, le panneau). */
export const K = {
  common: 'diviseurs-communs',
  lots: 'lots-identiques',
  factors: 'pgcd-facteurs',
  euclide: 'euclide',
};

/**
 * The lesson's modules (its config keeps them as DATA: progress, the reports and the compass read their numbers) and the
 * keys their learning points need — P1 ← K1, P4 ← K2, P2 ← K3, P3 ← K4. `journey.test.js` checks this table against the
 * config. Modules 0 and 6 teach no learning point; module 5 is the last round's problem (the opening question proved
 * as a brevet copy). The flat world marks modules 1–4 as their places end (`story.places[i].module`) and the story's
 * end marks them all.
 */
export const MODULE_KEYS = {
  1: [K.common],
  2: [K.common, K.lots],
  3: [K.common, K.factors],
  4: [K.common, K.euclide],
  5: [K.common, K.factors, K.euclide],
};

const P = (a, b) => `\\mathrm{PGCD}(${a} ; ${b})`;
/**
 * The tablet of each rule (`lesson.rules`): { icon, title, lines, math, notes }. `lines` go through MathText; `math` are
 * formulas whose equality `keys.test.js` re-computes (a PGCD written in `math` would put a plain space before its « ; »:
 * it stands in the lines); `notes` are plain text (no `$`). The board's « Qui s’en souvient ? » blanks words of the
 * lines (`board/script.js › recall`: « PGCD », « identiques », « facteurs premiers », « dernier reste »).
 */
const tablet = (t) => ({ ...t, lines: t.lines.map(fr), notes: (t.notes ?? []).map(fr) });
export const TABLETS = {
  [K.common]: tablet({
    icon: '🪚',
    title: 'Diviseurs communs et PGCD',
    lines: [
      'Un diviseur commun de $a$ et $b$ divise $a$ et divise $b$. Le plus grand d’entre eux est leur PGCD, noté $\\mathrm{PGCD}(a ; b)$.',
      `Les longueurs qui coupent deux tasseaux de 36 cm et 60 cm sans chute sont 1, 2, 3, 4, 6 et 12 : $${P(36, 60)} = 12$.`,
    ],
    math: ['36 = 12 \\times 3', '60 = 12 \\times 5'],
    notes: ['6 divise aussi 36 et 60 : c’est un diviseur commun, mais pas le plus grand'],
  }),
  [K.lots]: tablet({
    icon: '🛍️',
    title: 'Partager en lots identiques',
    lines: [
      'Partager tout $a$ et tout $b$ en lots identiques, sans reste : le nombre de lots est un diviseur commun de $a$ et $b$.',
      `Le plus grand nombre de lots possible est $\\mathrm{PGCD}(a ; b)$ : 30 vis et 18 crochets donnent $${P(30, 18)} = 6$ sachets.`,
    ],
    math: ['30 = 6 \\times 5', '18 = 6 \\times 3'],
    notes: ['6 sachets au plus : 5 vis et 3 crochets dans chacun'],
  }),
  [K.factors]: tablet({
    icon: '📦',
    title: 'Le PGCD par les facteurs premiers',
    lines: [
      'On décompose $a$ et $b$ en facteurs premiers. Le PGCD est le produit des facteurs premiers communs, chacun avec son plus petit exposant.',
      `$504 = 2^{3} \\times 3^{2} \\times 7$ et $540 = 2^{2} \\times 3^{3} \\times 5$, donc $${P(504, 540)} = 2^{2} \\times 3^{2} = 36$.`,
    ],
    math: ['504 = 36 \\times 14', '540 = 36 \\times 15'],
    notes: ['2³ et 2² : on garde 2² ; 5 et 7 ne sont que dans un des deux nombres'],
  }),
  [K.euclide]: tablet({
    icon: '🔁',
    title: 'L’algorithme d’Euclide',
    lines: [
      // four lines on the board's card (owner: a card is four lines at most)
      'On divise le plus grand par le plus petit, puis le plus petit par le reste, et ainsi de suite jusqu’au reste 0.',
      'Le PGCD est le dernier reste qui n’est pas 0, car si $a = b \\times q + r$, alors $\\mathrm{PGCD}(a ; b) = \\mathrm{PGCD}(b ; r)$.',
    ],
    // the last two divisions of the panel of 72 cm by 42 cm
    math: [`30 = 2 \\times 12 + 6`, `12 = 2 \\times 6 + 0`],
    notes: ['Panneau de 72 cm sur 42 cm : quatre divisions, le dernier reste non nul est 6'],
  }),
};
