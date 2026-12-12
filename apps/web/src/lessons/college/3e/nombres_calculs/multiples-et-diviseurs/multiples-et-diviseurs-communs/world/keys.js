/**
 * THE KEYS of lesson `multiples-et-diviseurs-communs` — PURE, shared by its world (`story.js`, the kit2d story of « Le
 * musée des automates »), its practice ladder, its trainer, its road (`journey.js`) and the platform's pages (the tablets
 * are `lesson.rules`: the practice space, the board and the lesson's tools read them). Moved here from the 3D story the
 * flat world replaced (2026-12-11): the ids, their order and the modules they complete are DATA the save, the knowledge
 * sheets, the board, the coach and the revision page read — unchanged. The tablets' examples are the museum's.
 */
import { fr } from './math';

/** The four keys, in the order of the story (one per place: la boîte à musique, la toile, les engrenages, le calendrier). */
export const K = {
  pilier: 'pilier-commun',
  facteurs: 'ppcm-facteurs',
  rendezvous: 'traduire-rendez-vous',
  equipes: 'cinq-equipes',
};

/**
 * The lesson's modules (its config keeps them as DATA: progress, the reports and the compass read their numbers) and the
 * keys their learning points need — P1 ← K1, P2 ← K2, P3 ← K3 and K4. `journey.test.js` checks this table against the
 * config. Module 0 teaches no learning point; module 4 is the lesson's problem (the opening question proved as a brevet
 * copy in the last round); module 5 is the evaluation. The flat world marks module 1 as the music box ends, 2 as the
 * canvas ends, 3 as the calendar ends (it needs the gears' key too); no place marks module 4 (the PGCD's world neither).
 */
export const MODULE_KEYS = {
  1: [K.pilier],
  2: [K.pilier, K.facteurs],
  3: [K.pilier, K.rendezvous, K.equipes],
  4: [K.pilier, K.facteurs, K.rendezvous, K.equipes],
};

/**
 * The tablet of each rule (`lesson.rules`): { icon, title, lines, math, notes }. `lines` go through MathText; `math` are
 * formulas whose equality `keys.test.js` re-computes; `notes` are plain text (no `$`). The board's « Qui s’en souvient ? »
 * blanks words of the lines (`board/script.js › recall`: « multiples communs », « plus grand exposant », « rythmes »,
 * « cycle »).
 */
const tablet = (t) => ({ ...t, lines: t.lines.map(fr), notes: (t.notes ?? []).map(fr) });
export const TABLETS = {
  [K.pilier]: tablet({
    icon: '🎵',
    title: 'Multiples communs',
    lines: [
      'Un tambour qui frappe tous les 12 crans et une cloche tous les 16 frappent ensemble aux multiples communs de 12 et 16 : 0, 48, 96…',
      'Le plus petit qui n’est pas 0 est leur plus petit multiple commun : 48.',
    ],
    math: ['48 = 12 \\times 4', '48 = 16 \\times 3'],
    notes: ['12 × 16 = 192 est aussi un multiple commun, mais pas le plus petit'],
  }),
  [K.facteurs]: tablet({
    icon: '🧵',
    title: 'Le plus petit multiple commun par les facteurs premiers',
    lines: [
      'On décompose, puis on prend tous les facteurs premiers, chacun avec son plus grand exposant.',
      '$40 = 2^{3} \\times 5$ et $48 = 2^{4} \\times 3$ : le plus petit multiple commun est $2^{4} \\times 3 \\times 5 = 240$.',
    ],
    math: ['240 = 40 \\times 6', '240 = 48 \\times 5'],
    notes: ['Sans facteur premier commun, c’est le produit des deux nombres'],
  }),
  [K.rendezvous]: tablet({
    icon: '⚙️',
    title: 'Rendez-vous : des tours, une durée',
    lines: [
      'Deux rythmes partis ensemble se retrouvent pour la première fois après leur plus petit multiple commun ; chacun a fait ce nombre divisé par sa propre période.',
      'Roues de 20 et 32 dents : $160 = 20 \\times 8$ et $160 = 32 \\times 5$, soit 8 tours et 5 tours.',
    ],
    math: ['160 = 20 \\times 8', '160 = 32 \\times 5'],
    notes: ['160 compte des dents, pas des tours'],
  }),
  [K.equipes]: tablet({
    icon: '⏳', // not 📅: its glyph prints « July 17 » — an English word on the hub (walk 2026-11-26)
    title: 'Plusieurs rythmes : compter depuis le jour 1',
    lines: [
      'Jouer 1 jour puis se reposer $x$ jours fait un cycle de $x + 1$ jours. Partis ensemble le jour 1, ils rejouent ensemble le jour 1 + le plus petit multiple commun des cycles.',
      'Cycles de 4 et 10 jours : le plus petit multiple commun est 20, donc le jour 21.',
    ],
    math: ['20 = 4 \\times 5', '20 = 10 \\times 2'],
    notes: ['Le jour 21 vient 20 jours après le jour 1'],
  }),
};
