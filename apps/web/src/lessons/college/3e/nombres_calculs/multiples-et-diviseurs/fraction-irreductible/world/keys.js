/**
 * THE KEYS of lesson `fraction-irreductible` — PURE, shared by its world (`story.js`, the kit2d story of « La fresque du
 * préau »), its practice ladder, its trainer, its road (`journey.js`) and the platform's pages (the tablets are
 * `lesson.rules`: the practice space, the lesson's tools and the teacher's board read them). Moved here from the 3D story
 * the flat world replaced (2026-12-11): the ids, their order and the modules they complete are DATA the save, the
 * knowledge sheets, the board, the coach and the revision page read, and they are kept; the tablets are written again
 * with the mural's numbers (the 3D road's bridges are gone).
 */
import { fr, fracTex as F } from './math';

/** The four keys, in the order of the story (one per place: le pochoir, le mur qui tient, le grand pochoir, les équipes). */
export const K = {
  strike: 'simplifier-facteurs',
  stays: 'irreductible',
  pgcd: 'diviser-par-le-pgcd',
  result: 'resultat-irreductible',
};

/**
 * The lesson's modules (its config keeps them as DATA: progress, the reports and the compass read their numbers) and
 * the keys their learning points need — P2 ← K1, P1 ← K2, P4 ← K3, P3 ← K4; module 5 is the last round's problem (the
 * opening question proved as a brevet copy). `journey.test.js` checks this table against the config. Modules 0 and 6
 * teach no learning point. The flat world marks modules 1–4 as their places end (`story.places[i].module`).
 */
export const MODULE_KEYS = {
  1: [K.strike],
  2: [K.stays],
  3: [K.pgcd],
  4: [K.result],
  5: [K.strike, K.stays, K.pgcd, K.result],
};

/**
 * The tablet of each rule (`lesson.rules`): { icon, title, lines, math, notes }. `lines` go through MathText; `math` are
 * formulas whose equality `keys.test.js` re-computes; `notes` are plain text (no `$`). The titles are the knowledge
 * map's (`knowledge.js`), and the board's « Qui s’en souvient ? » blanks words of the lines (`board/script.js › recall`).
 */
const tablet = (t) => ({ ...t, title: fr(t.title), lines: t.lines.map(fr), notes: (t.notes ?? []).map(fr) });
const dec = (n, d) => `\\dfrac{${n}}{${d}}`;
export const TABLETS = {
  [K.strike]: tablet({
    icon: '🪜',
    title: 'Simplifier avec les facteurs premiers',
    lines: [
      'On décompose le numérateur et le dénominateur en facteurs premiers, puis on barre chaque facteur premier commun, autant de fois qu’il est dans les deux.',
      'Ce qui reste écrit la même fraction avec des nombres plus petits : la part ne change pas.',
    ],
    math: [
      `${F(72, 120)} = ${dec('2 \\times 2 \\times 2 \\times 3 \\times 3', '2 \\times 2 \\times 2 \\times 3 \\times 5')}`,
      `${dec('2 \\times 2 \\times 2 \\times 3 \\times 3', '2 \\times 2 \\times 2 \\times 3 \\times 5')} = ${F(3, 5)}`,
    ],
    notes: ['Barrer un chiffre, ou retirer le même nombre en haut et en bas, change la part'],
  }),
  [K.stays]: tablet({
    icon: '🔒',
    title: 'La fraction irréductible',
    lines: [
      'Une fraction est irréductible quand son numérateur et son dénominateur n’ont aucun facteur premier commun, c’est-à-dire quand leur PGCD est 1.',
      'Elle ne se simplifie plus : $\\mathrm{PGCD}(9 ; 16) = 1$, car $9 = 3 \\times 3$ et $16 = 2^{4}$.',
    ],
    math: ['20 = 2 \\times 2 \\times 5', '33 = 3 \\times 11'],
    notes: ['Ni 20 ni 33 ne sont premiers, et pourtant 20 sur 33 est irréductible'],
  }),
  [K.pgcd]: tablet({
    icon: '🎯',
    title: 'Diviser par le PGCD',
    lines: [
      'On divise le numérateur et le dénominateur par leur PGCD : on obtient tout de suite la fraction irréductible.',
      `$\\mathrm{PGCD}(40 ; 72) = 8$, donc $${F(40, 72)} = ${dec('40 \\div 8', '72 \\div 8')} = ${F(5, 9)}$.`,
    ],
    math: ['40 = 8 \\times 5', '72 = 8 \\times 9'],
    notes: ['Diviser par 2 ou par 4 ne suffit pas : il reste un diviseur commun, une seule étape ne finit pas'],
  }),
  [K.result]: tablet({
    icon: '🧾',
    title: 'Le résultat d’un calcul',
    lines: [
      'Le résultat d’un calcul se donne sous forme irréductible : on cherche un facteur premier commun à ses deux termes et on simplifie.',
      'Dans un produit, on peut barrer avant de multiplier : les nombres restent petits.',
    ],
    math: [
      `${F(1, 4)} + ${F(5, 12)} = ${F(8, 12)} = ${F(2, 3)}`,
      `${F(3, 8)} \\times ${F(2, 3)} = ${F(6, 24)} = ${F(1, 4)}`,
    ],
    notes: ['Les fractions 1 sur 4 et 5 sur 12 sont irréductibles, mais leur somme se simplifie par 4'],
  }),
};
