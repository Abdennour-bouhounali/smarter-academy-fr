/**
 * « La leçon au tableau » of this lesson — the STEPS the class goes through together (CLASS_SESSION.md §5ter). The kinds
 * of step and what the board does with each: `features/classSession/lessonScripts.js`. Reached only through the lesson's
 * pack (`lesson.pack.js › board.script`).
 *
 * Built from the lesson's own keys (`world/yard.js`, in the order of the student's gallery): 1 `image` (a number
 * replaces $x$, then one computes), 2 `notation` ($c(3) = 27$: what goes in, what comes out; one number out), 3 `mots`
 * (image and antecedent). The hour runs on the board's OWN kiosk — a pottery workshop, $7$ € an hour, then $6$ € of
 * clay, $c : x \mapsto 7x + 6$ — never the student's meal kiosk ($4x + 3$), never a function of the bank or the revision
 * page (`board.test.js` checks it):
 *   1 the workshop's ticket for 5 hours, then a « programme de calcul » (add 3, then multiply by 4) — the class picks
 *     the number that comes out; then the key's name (`image`);
 *   2 the screen of the workshop: which number goes where in $c(\ldots) = 27$; then, for 4 hours, which prices the
 *     kiosk can print — only one; then the name (`notation`);
 *   3 the price known, 62 €: how many hours? each card is computed forward; then the two words (`mots`).
 * The hour OPENS on the student's own situation (`situation`, on its plain card: the world `number-gallery` draws no
 * bridge, `lessonScripts.js › boardAskOf`): the gallery's first kiosk, the meal at 4 € a menu plus 3 € of delivery, and
 * its first ticket, 3 menus (`world/yard.js › G`, `TICKETS[0]`) — quoted from the world on purpose. Then EVERY `ask`
 * carries its figure: the tape diagram (« schéma en barre », `components/arcTape.js`) of the kiosk's computation — the
 * part per hour, the part paid once, the whole — drawn by the practice space's StatementFigure; a card then agrees when
 * it is in `answer`.
 * No `forge` / `bridges` step: the keys are forged by each student in his world. A `cue` is at most 70 characters;
 * nothing the class reads before a name holds that name (the words of each key are listed in the test).
 */
import { formatFr } from '@smarter-academy/core';
import { fnOf } from '../../../../../../common/gameworld/numberGallery';
import { G, TICKETS } from '../world/yard';

/** The gallery's opening (`world/yard.js`): the meal kiosk and its first ticket — the world's words and numbers. */
const MEAL = fnOf(G);
const MENUS = TICKETS[0].x;
export const OPENING = { menus: MENUS, perMenu: G.ops[0][1], delivery: G.ops[1][1], ticket: MEAL.f(MENUS) };

/** The three keys of the lesson (the tablets of the student's world), in the order of his road. */
export const KEYS = ['image', 'notation', 'mots'];

/** The board's numbers — ONE place: the script, the memo and the tests read them from here. */
export const BOARD = {
  /** The pottery workshop: 7 € an hour, then 6 € of clay. c(x) = 7x + 6. */
  atelier: { name: 'c', a: 7, b: 6 },
  /** 1 · the ticket for 5 hours, with the class's likely slips. */
  image: { x: 5, options: [18, 41, 77, 81] },
  /** 1 · a « programme de calcul »: choose 6, add 3, then multiply by 4. */
  programme: { start: 6, add: 3, times: 4, options: [13, 18, 27, 36] },
  /** 2 · the screen after 3 hours: which number goes between the brackets. */
  ecran: { x: 3, options: [3, 6, 7, 27] },
  /** 2 · 4 hours: the prices the kiosk could print. */
  unSeul: { x: 4, options: [28, 34, 70] },
  /** 3 · the price known: how many hours give 62 €? */
  prixConnu: { target: 62, options: [6, 7, 8, 9] },
};
const { atelier: A, image: I, programme: PR, ecran: EC, unSeul: U, prixConnu: PC } = BOARD;

/** The workshop's price for x hours. */
export const c = (x) => A.a * x + A.b;
/** The programme: add, then multiply. */
export const prog = (x) => (x + PR.add) * PR.times;
/** « c(5) = 7 × 5 + 6 = 41 », computed. */
const calc = (x) => `${A.name}(${x}) = ${A.a} \\times ${x} + ${A.b} = ${c(x)}`;
const expr = `${A.a}x + ${A.b}`;
const euros = (n) => `${formatFr(n)} €`;

/** The tape diagram of the kiosk for x hours: the part per hour, the clay, the whole (`?` until the class has checked). */
const ticketTape = (x, whole) => ({
  kind: 'tape',
  parts: [
    { label: x == null ? `${A.a} × ?` : `${A.a} × ${x}`, ...(x == null ? { unknown: true } : { value: A.a * x }) },
    { label: String(A.b), value: A.b },
  ],
  whole: whole == null ? { label: '?', unknown: true } : { label: String(whole), value: whole },
  ariaLabel: `Schéma en barre du ticket de l’atelier : ${A.a} euros par heure, puis ${A.b} euros d’argile.`,
});
/** The programme's tape: four equal parts « 6 + 3 », the whole unknown until the check. */
const programmeTape = (whole) => ({
  kind: 'tape',
  parts: Array.from({ length: PR.times }, () => ({
    label: `${PR.start} + ${PR.add}`,
    value: PR.start + PR.add,
  })),
  whole: whole == null ? { label: '?', unknown: true } : { label: String(whole), value: whole },
  ariaLabel: `Schéma en barre du programme : ${PR.times} fois la somme ${PR.start} plus ${PR.add}.`,
});

// the answers, computed
const IMAGE = c(I.x);
const PROG = prog(PR.start);
const SCREEN = c(EC.x);
const ONE = c(U.x);
const PC_X = PC.options.find((x) => c(x) === PC.target);

/** The words of the cards: the choices are prices and numbers, never planks (A10). */
const TICKET_WORDS = { card: 'Ticket', held: 'Il sort', fell: 'Il ne sort pas' };
const RESULT_WORDS = { card: 'Résultat', held: 'Il sort', fell: 'Il ne sort pas' };
const SCREEN_WORDS = { card: 'Nombre', held: 'À sa place', fell: 'Pas à cette place' };
const PRICE_WORDS = { card: 'Prix', held: 'Il peut sortir', fell: 'Il ne sort jamais' };
const HOURS_WORDS = { card: 'Heures', held: `Ticket de ${PC.target}`, fell: 'Un autre ticket' };

export const SCRIPT = {
  title: 'Qu’est-ce qu’une fonction ? Image et antécédent',
  steps: [
    // 0 · the real situation the gallery opens with: the meal kiosk, 3 menus (`world/yard.js › G`, `TICKETS[0]`)
    {
      id: 'situation',
      kind: 'situation',
      chapter: 'On découvre',
      title: 'La borne de commande',
      text: `La galerie ouvre ses portes. La borne de commande compte $${OPENING.perMenu}$ € par menu, puis ajoute $${OPENING.delivery}$ € de livraison. Tu commandes $${OPENING.menus}$ menus.`,
      facts: [...G.labels, `$${OPENING.menus}$ menus`],
      question: 'Quel ticket va sortir ?',
      after: `$${OPENING.perMenu} \\times ${OPENING.menus} + ${OPENING.delivery} = ${OPENING.ticket}$ : le ticket affiche ${euros(OPENING.ticket)}.`,
      cue: 'Qui a un ticket ? Qui l’a calculé autrement ?',
    },
    // 1 · the number in, the number out
    {
      id: 'la-borne',
      kind: 'ask',
      chapter: 'On découvre',
      title: 'Le ticket de l’atelier',
      text: `À l’atelier de poterie, la borne compte $${A.a}$\u00a0€ par heure, puis $${A.b}$\u00a0€ pour l’argile. Pour $x$ heures, elle calcule $${expr}$. Clara reste $${I.x}$ heures.`,
      question: 'Quel ticket va sortir ?',
      a: IMAGE,
      options: I.options,
      answer: [IMAGE],
      figure: ticketTape(I.x, null),
      figureAfter: ticketTape(I.x, IMAGE),
      words: TICKET_WORDS,
      after: `On remplace $x$ par $${I.x}$ : $${calc(I.x)}$. Le ticket affiche ${euros(IMAGE)}.`,
      cue: 'Avant de vérifier : qui a collé le 7 au 5 ? Qui a ajouté d’abord ?',
    },
    {
      id: 'le-programme',
      kind: 'ask',
      chapter: 'On découvre',
      title: 'Un programme de calcul',
      text: `Une autre borne suit un programme : choisir un nombre, ajouter $${PR.add}$, puis multiplier par $${PR.times}$. On choisit $${PR.start}$.`,
      question: 'Quel résultat sort ?',
      a: PROG,
      options: PR.options,
      answer: [PROG],
      figure: programmeTape(null),
      figureAfter: programmeTape(PROG),
      words: RESULT_WORDS,
      after: `Les étapes dans l’ordre : $${PR.start} + ${PR.add} = ${PR.start + PR.add}$, puis $${PR.start + PR.add} \\times ${PR.times} = ${PROG}$. Le programme calcule $(x + ${PR.add}) \\times ${PR.times}$.`,
      cue: 'Qui a multiplié d’abord ? Le programme dit-il de le faire ?',
    },
    {
      id: 'name-1',
      kind: 'name',
      chapter: 'On nomme',
      tablet: KEYS[0],
      recall: ['remplace'],
      cue: 'Avec la borne de l’atelier : quel ticket pour 10 heures ?',
    },
    // 2 · what the screen writes
    {
      id: 'l-ecran',
      kind: 'ask',
      chapter: 'On découvre',
      title: 'L’écran de la borne',
      text: `La borne vient de compter $${EC.x}$ heures et affiche ${euros(SCREEN)}. Son écran l’écrit avec le nom de la fonction : $${A.name}(\\ldots) = \\ldots$.`,
      question: `Quel nombre l’écran écrit-il juste après le nom $${A.name}$ ?`,
      a: EC.x,
      options: EC.options,
      answer: [EC.x],
      figure: ticketTape(EC.x, SCREEN),
      words: SCREEN_WORDS,
      after: `L’écran écrit $${A.name}(${EC.x}) = ${SCREEN}$ : d’abord le nombre d’heures, qui entre dans la borne, puis le prix, qui en sort.`,
      cue: `Que voudrait dire $${A.name}(${SCREEN})$ ? Combien coûteraient ${SCREEN} heures ?`,
    },
    {
      id: 'un-seul-prix',
      kind: 'ask',
      chapter: 'On découvre',
      title: 'Quatre heures, combien de prix ?',
      text: `Mardi, Clara reste $${U.x}$ heures. Jeudi, Hugo reste aussi $${U.x}$ heures.`,
      question: `Quels prix la borne peut-elle afficher pour $${U.x}$ heures ?`,
      a: ONE,
      options: U.options,
      answer: [ONE],
      figure: ticketTape(U.x, null),
      figureAfter: ticketTape(U.x, ONE),
      words: PRICE_WORDS,
      after: `Mardi comme jeudi, la borne calcule $${calc(U.x)}$. Elle ne peut pas afficher deux prix pour $${U.x}$ heures.`,
      cue: 'Et si deux élèves trouvent deux prix pour 4 heures ?',
    },
    {
      id: 'name-2',
      kind: 'name',
      chapter: 'On nomme',
      tablet: KEYS[1],
      recall: ['ce qui entre'],
      cue: 'Écrivez avec la notation : la borne reçoit 2 et affiche 20.',
    },
    // 3 · the price known
    {
      id: 'le-prix-connu',
      kind: 'ask',
      chapter: 'On découvre',
      title: 'Le prix connu',
      text: `Un ticket de l’atelier affiche ${euros(PC.target)}. Combien d’heures sont entrées dans la borne ?`,
      question: `Quel nombre d’heures donne $${A.name}(x) = ${PC.target}$ ?`,
      a: PC.target,
      options: PC.options,
      answer: [PC_X],
      figure: ticketTape(null, PC.target),
      words: HOURS_WORDS,
      after: `${PC.options.map((x) => `$${calc(x)}$`).join(' ; ')}. Seul $${PC_X}$ fait sortir $${PC.target}$ : $${A.name}(${PC_X}) = ${PC.target}$.`,
      cue: 'Qui a essayé une carte de tête ? Laquelle essayer en premier ?',
    },
    {
      id: 'name-3',
      kind: 'name',
      chapter: 'On nomme',
      tablet: KEYS[2],
      recall: ['antécédent'],
      cue: `Dites $${A.name}(${PC_X}) = ${PC.target}$ avec les deux mots, dans les deux sens.`,
    },
    // the copybook
    {
      id: 'trace-1',
      kind: 'trace',
      chapter: 'On écrit',
      title: 'Dans le cahier : les clés 1 et 2',
      tablets: [KEYS[0], KEYS[1]],
      cue: 'Après la copie : qui calcule $c(2)$ sans regarder ?',
    },
    {
      id: 'trace-2',
      kind: 'trace',
      chapter: 'On écrit',
      title: 'Dans le cahier : la clé 3',
      tablets: [KEYS[2]],
      cue: 'Après la copie : dans $c(3) = 27$, qui est l’image ?',
    },
  ],
};

/** For the memo and the tests: what the board computes. */
export const FACTS = {
  expr,
  image: IMAGE,
  programme: PROG,
  screen: SCREEN,
  one: ONE,
  prixConnu: PC_X,
};
