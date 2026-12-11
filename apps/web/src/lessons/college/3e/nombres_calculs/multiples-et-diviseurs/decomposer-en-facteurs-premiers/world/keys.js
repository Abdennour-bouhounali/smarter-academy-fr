/**
 * THE KEYS of lesson `decomposer-en-facteurs-premiers` — PURE, shared by its world (`story.js`, the kit2d story of « La
 * récolte du rucher »), its practice ladder, its trainer, its road (`journey.js`) and the platform's pages (the tablets
 * are `lesson.rules`: the practice space and the lesson's tools read them). Moved here, unchanged, from the 3D story the
 * flat world replaced (2026-12-11): the ids, their order and the modules they complete are DATA the save, the knowledge
 * sheets, the board, the coach and the revision page read.
 */
import { fr, nb, powTex, powersOf, productTex, tx } from './math';

/** The four keys, in the order of the story (one per place: l’atelier, l’étiqueteuse, l’étal, le bureau). */
export const K = { ladder: 'plus-petit-premier', powers: 'puissances', stop: 'arret', tool: 'tableur' };

/**
 * The lesson's modules (its config keeps them as DATA: progress, the reports and the compass read their numbers) and the
 * keys their learning points need — P1 ← keys 1 and 3, P2 ← key 2, P3 ← keys 3 and 4. `journey.test.js` checks this
 * table against the config. Modules 0 and 6 teach no learning point; module 5 is the last round's problem (the opening
 * question proved as a brevet copy). The flat world marks modules 1–4 as their places end (`story.places[i].module`)
 * and the story's end marks them all.
 */
export const MODULE_KEYS = {
  1: [K.ladder],
  2: [K.ladder, K.powers],
  3: [K.ladder, K.stop],
  4: [K.stop, K.tool],
  5: [K.ladder, K.powers],
};

/**
 * The tablet of each rule (`lesson.rules`): { icon, title, lines, math, notes }. `lines` go through MathText; `math` are
 * formulas whose equality `story.test.js` re-computes (products, not powers: the powers stand in the lines); `notes` are
 * plain text (no `$`).
 */
const tablet = (t) => ({ ...t, lines: t.lines.map(fr), notes: (t.notes ?? []).map(fr) });
export const TABLETS = {
  [K.ladder]: tablet({
    icon: '🪜',
    title: 'Décomposer en facteurs premiers',
    lines: [
      'On divise par le plus petit nombre premier qui divise le nombre, de nouveau tant qu’il le divise, puis par le nombre premier suivant, jusqu’au quotient 1.',
      'Les diviseurs obtenus sont les facteurs premiers du nombre : leur produit redonne le nombre.',
    ],
    math: [`${tx(60)} = ${productTex([2, 2, 3, 5])}`, `${tx(495)} = ${productTex([3, 3, 5, 11])}`],
    notes: ['72 : on divise par 2 trois fois (36, 18, 9), puis par 3 deux fois (3, 1)'],
  }),
  [K.powers]: tablet({
    icon: '🔢',
    title: 'Écrire avec des puissances',
    lines: [
      'Un facteur premier qui revient plusieurs fois s’écrit une seule fois, avec en exposant le nombre de fois : $2 \\times 2 \\times 2 = 2^3$.',
      `On range les facteurs du plus petit au plus grand : $72 = ${powTex(powersOf(72))}$ et $${tx(1400)} = ${powTex(powersOf(1400))}$.`,
    ],
    math: [`${productTex([2, 2, 2, 3, 3])} = 72`, `${productTex([2, 2, 2, 5, 5, 7])} = ${tx(1400)}`],
    notes: ['2³ = 2 × 2 × 2 = 8, et non 2 × 3 = 6'],
  }),
  [K.stop]: tablet({
    icon: '🛑',
    title: 'Savoir où s’arrêter',
    lines: [
      'Pour savoir si $n$ est premier, on essaie les divisions par 2, 3, 5, 7… tant que le carré du diviseur ne dépasse pas $n$.',
      'Si aucune ne tombe juste, $n$ est premier : un diviseur plus grand aurait un partenaire plus petit, déjà essayé.',
    ],
    math: ['91 = 7 \\times 13', '11 \\times 11 = 121'],
    notes: ['97 est premier : ni 2, ni 3, ni 5, ni 7 ne le divisent, et 11 × 11 = 121 dépasse 97'],
  }),
  [K.tool]: tablet({
    icon: '📊',
    title: 'Un outil pour les grands nombres',
    lines: [
      'Pour un grand nombre, un tableur ou un programme calcule les restes de ses divisions par 2, 3, 5, 7, 11… : on lit la première ligne où le reste est 0.',
      'On divise, puis on recommence sur le quotient ; quand aucun reste n’est 0 jusqu’au carré, le quotient est premier.',
    ],
    math: [`${tx(2431)} = ${productTex([11, 13, 17])}`, `${tx(4641)} = ${productTex([3, 7, 13, 17])}`],
    notes: [`${nb(3127)} = 53 × 59 : la ligne de 53 montre le reste 0`],
  }),
};
