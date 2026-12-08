/**
 * Lesson 1 of « Résoudre des équations » in « LE MONDE RÉGLABLE » (`tunable-world`, GAME_WORLD.md « Le monde réglable »):
 * the ROAD of places Zéro travels — ONE story (owner, 2026-12-04), « Le bar à jus »: at the school fête he helps at
 * the juice bar, where nothing is sold. Written by hand (the compiler's `world/index.js` reads `ROAD`). Every number
 * a person says or the world shows is DATA here; `places.test.js` computes each of them again independently.
 *   1 « Le pichet »   four kinds of order — in all, what is left, a fraction OF a quantity, how many glasses: he
 *                      chooses the operation that tells the order, the bar plays HIS calculation; one launch →
 *                      🗝 operation (P1).
 *   2 « La cuve »     he serves a fraction of the tank, then a fraction of WHAT IS LEFT, by cutting what is there;
 *                      then announces what is left, as a fraction and in litres; one launch → 🗝 reste (P2).
 *   3 « La recette »  a recipe is a calculation with two operations: he TAPS, in the recipe's written line, the sign
 *                      he does first — the bar does it and writes his next line —, then gives the result,
 *                      irreducible; one launch → 🗝 priorites (P3).
 * ONE UNKNOWN PER PLACE (2026-12-06): the pitcher asks WHICH OPERATION tells an order (a sign button of the bar), the
 * tank WHAT IS LEFT (cut, then announced), the recipe WHICH OPERATION COMES FIRST and its result (a sign tapped in
 * the recipe itself — until then a row of sign buttons on the bar, the pitcher's very gesture).
 *   4–6               the yard's written answers, the brevet challenge, the fiche (the kit's rounds).
 */
import { fractionOf, numbersOf, written } from '../../../../../../common/gameworld/riddleIsle';
import { leftOf, recipeBy, firstOf, tokensOf, TYPES } from '../../../../../../common/gameworld/tunable/jug/jug';
import { exprT, F, fracT, mul } from '../../../../../../common/gameworld/vault/math';
import { QUIZ, SKILLS, WRITTEN, YARD } from './yard';

const K = { operation: 'operation', reste: 'reste', priorites: 'priorites' };
const NB = ' '; // before : and units
const NN = ' '; // before ? ! ;
const stepOf = (id) => YARD.steps.find((s) => s.id === id);
/** A fraction inside a sentence. */
const T = (f) => `$${fracT(f, true)}$`;
/** French quotation marks keep their words: a no-break space inside. */
const quoted = (t) => t.replace(/« /g, `«${NB}`).replace(/ »/g, `${NB}»`);
const litres = (f) => `${T(f)}${NB}L`;
/** A recipe inside a sentence. */
const recipe = (n) => exprT(tokensOf(n)).replace(/\\dfrac/g, '\\frac');

// —— the numbers of each place: DATA only ——
/** The pitcher: orders [type, a, b, c, d] — a/b and c/d, in litres (or the a/b OF c/d litres). */
export const PICHET = {
  orders: [
    ['sum', 3, 4, 1, 2],
    ['of', 2, 3, 3, 4],
    ['left', 3, 2, 3, 4],
    ['times', 3, 2, 1, 4],
    ['of', 1, 2, 3, 2],
    ['left', 5, 4, 1, 2],
  ],
  once: [
    ['of', 3, 4, 4, 3],
    ['times', 2, 1, 1, 3],
    ['sum', 2, 3, 5, 6],
    ['left', 7, 4, 3, 4],
    ['of', 2, 5, 5, 4],
    ['times', 3, 2, 3, 8],
  ],
};
/** The tank: a/b served, then c/d of what is left; `litres` adds the tank's capacity. */
export const CUVE = {
  serve: [
    [1, 3, 1, 4],
    [2, 5, 1, 3],
  ],
  rest: [
    [1, 4, 1, 3],
    [1, 5, 1, 2],
    [1, 2, 1, 3],
    [3, 5, 1, 4],
  ],
  litres: [
    [1, 5, 1, 2, 60],
    [1, 3, 1, 4, 120],
    [1, 4, 2, 3, 40],
    [2, 5, 1, 2, 50],
  ],
  once: [
    [1, 3, 1, 2],
    [1, 4, 1, 2],
    [1, 6, 2, 5],
    [3, 4, 1, 3],
  ],
};
/** The recipe: a/b o1 c/d o2 e/f (o: 0 +, 1 −, 2 ×, 3 ÷); a ninth 1 puts the first two in brackets. */
export const RECETTE = {
  calc: [
    [1, 4, 0, 3, 4, 2, 1, 3],
    [2, 3, 2, 3, 4, 0, 1, 4],
    [1, 2, 0, 1, 4, 2, 2, 3, 1],
    [3, 2, 1, 1, 2, 2, 2, 3],
    [1, 6, 0, 1, 3, 3, 2, 3],
  ],
  once: [
    [5, 6, 1, 1, 2, 2, 1, 3],
    [3, 4, 1, 1, 4, 2, 2, 3, 1],
    [1, 3, 0, 2, 3, 2, 1, 2],
    [3, 4, 2, 2, 3, 1, 1, 6],
  ],
};

/** An order as Inès says it. */
function order([type, a, b, c, d]) {
  const [A, B] = [F(a, b), F(c, d)];
  if (type === 'sum')
    return `${litres(A)} de jus d’orange et ${litres(B)} de jus de pomme dans le même pichet. Combien de litres en tout${NN}?`;
  if (type === 'left')
    return `Le pichet contient ${litres(A)}. On en sert ${litres(B)}. Combien de litres reste-t-il${NN}?`;
  if (type === 'of')
    return `Le pichet contient ${litres(B)}. On en boit ${A[0] === 1 ? '' : 'les '}${T(A)}. Combien de litres sont bus${NN}?`;
  return `Il y a ${litres(A)} de jus. Un verre contient ${litres(B)}. Combien de verres remplit-on${NN}?`;
}
const two = ([a, b, c, d]) => [T(F(a, b)), T(F(c, d))];

const OF = PICHET.orders[1];
const S0 = CUVE.serve[0];
const R0 = RECETTE.calc[0];

const pichet = {
  id: 'pichet',
  travel: 'walk', // the fête is in the school yard: he walks from one stand to the next
  name: 'Le pichet',
  art: 'pichet',
  modules: [0, 1],
  key: {
    ...stepOf('k1').key,
    rule: quoted(`${stepOf('k1').key.rule}\ncombien de fois${NB}: $\\div$`),
  },
  bravo: `En tout${NB}: on additionne. Il reste${NB}: on soustrait. Une fraction DE${NB}: on multiplie. Combien de fois${NB}: on divise.`,
  lesson: {
    blocks: stepOf('k1').lesson.blocks,
    example: () =>
      `Le pichet contient ${litres(F(OF[3], OF[4]))}, on en boit les ${T(F(OF[1], OF[2]))}${NB}: «${NB}les ${T(F(OF[1], OF[2]))} DE${NB}», c’est un produit. ${T(F(OF[1], OF[2]))} $\\times$ ${T(F(OF[3], OF[4]))} $=$ ${litres(mul(F(OF[1], OF[2]), F(OF[3], OF[4])))}, moins que le pichet.`,
    x: 0,
  },
  scene: {
    kind: 'jug',
    goals: [
      {
        kind: 'op',
        pool: PICHET.orders,
        need: 4,
        battery: 5,
        intro: `Bienvenue au bar à jus de la fête${NN}! Ici, rien ne se vend${NB}: on sert. Inès te lit une commande${NB}: choisis l’*opération* qui la raconte, puis *Calculer ▸*. Le pichet joue ton calcul.`,
        again: `Une autre commande. Quelle opération la raconte${NN}?`,
        ask: order,
      },
      {
        kind: 'op',
        once: true,
        pool: PICHET.once,
        intro: `La dernière commande${NB}: *un seul essai*. Lis bien ses mots avant de choisir.`,
        ask: order,
        evidence: (n) => numbersOf(K.operation, [TYPES[n[0]] + 1]),
      },
    ],
  },
};

const cuve = {
  id: 'cuve',
  travel: 'walk',
  name: 'La cuve',
  art: 'cuve',
  module: 2,
  key: {
    ...stepOf('k2').key,
    rule: `${stepOf('k2').key.rule}\n${T(leftOf(S0).B)} $\\times$ ${T(leftOf(S0).first)} $=$ ${T(leftOf(S0).second)}`,
  },
  bravo: `La deuxième part se prend dans CE QUI RESTE${NB}: on multiplie la fraction par ce reste.`,
  lesson: {
    blocks: stepOf('k2').lesson.blocks,
    example: () => {
      const t = leftOf(S0);
      return `On sert ${T(t.A)} de la cuve${NB}: il reste ${T(t.first)}. Puis ${T(t.B)} de ce qui reste${NB}: ${T(t.B)} $\\times$ ${T(t.first)} $=$ ${T(t.second)} de la cuve. Il reste ${T(t.first)} $-$ ${T(t.second)} $=$ ${T(t.left)} de la cuve.`;
    },
    x: 0,
  },
  scene: {
    kind: 'jug',
    goals: [
      {
        kind: 'serve',
        pool: CUVE.serve,
        need: 2,
        battery: 8,
        intro: `Voici la grande cuve, pleine. À toi de servir${NB}: *coupe* ce qu’elle contient en parts égales, choisis combien tu en sers, puis *Verser ▸*. Attention${NB}: le deuxième service se prend dans *ce qui reste*.`,
        again: `Une autre cuve pleine, deux autres services.`,
        ask: (n) => `Sers ${two(n)[0]} de la cuve, puis ${two(n)[1]} de ce qui RESTE.`,
      },
      {
        kind: 'rest',
        pool: CUVE.rest,
        need: 2,
        battery: 4,
        intro: `Maintenant, c’est le bar qui sert. *Annonce* la fraction de la cuve qui restera, sous forme irréductible${NB}: ton repère se place sur la cuve. Puis *Servir ▸*.`,
        again: `Une autre cuve. Quelle fraction restera${NN}?`,
        ask: (n) =>
          `On sert ${two(n)[0]} de la cuve, puis ${two(n)[1]} de ce qui reste. Quelle fraction de la cuve reste-t-il${NN}?`,
      },
      {
        kind: 'litres',
        pool: CUVE.litres,
        need: 2,
        battery: 4,
        intro: `Cette cuve a une contenance. Annonce cette fois ce qui restera *en litres*, puis *Servir ▸*.`,
        again: `Une autre cuve. Combien de litres resteront${NN}?`,
        ask: (n) =>
          `La cuve contient $${n[4]}$${NB}L. On en sert ${two(n)[0]}, puis ${two(n)[1]} de ce qui reste. Combien de litres reste-t-il${NN}?`,
      },
      {
        kind: 'rest',
        once: true,
        pool: CUVE.once,
        intro: `La dernière cuve${NB}: *un seul essai*. Calcule d’abord ce qui reste après le premier service.`,
        ask: (n) =>
          `On sert ${two(n)[0]} de la cuve, puis ${two(n)[1]} de ce qui reste. Quelle fraction de la cuve reste-t-il${NN}?`,
        evidence: (n) => fractionOf(K.reste, leftOf(n).left),
      },
    ],
  },
};

const recette = {
  id: 'recette',
  travel: 'walk',
  name: 'La recette',
  art: 'recette',
  module: 3,
  key: stepOf('k3').key,
  bravo: `Les parenthèses, puis $\\times$ et $\\div$, puis $+$ et $-$${NB}: et le résultat se donne irréductible.`,
  lesson: {
    blocks: stepOf('k3').lesson.blocks,
    example: () => {
      const [A, B, C] = [F(R0[0], R0[1]), F(R0[3], R0[4]), F(R0[6], R0[7])];
      return `La recette dit $${recipe(R0)}$ litre. La multiplication d’abord${NB}: ${T(B)} $\\times$ ${T(C)} $=$ ${T(mul(B, C))}. Puis l’addition${NB}: ${T(A)} $+$ ${T(mul(B, C))} $=$ ${T(recipeBy(R0, firstOf(R0)))}. Le pichet reçoit ${litres(recipeBy(R0, firstOf(R0)))}.`;
    },
    x: 0,
  },
  scene: {
    kind: 'jug',
    goals: [
      {
        kind: 'calc',
        pool: RECETTE.calc,
        need: 3,
        battery: 5,
        intro: `Chaque cocktail a sa recette${NB}: un calcul, en litres, avec deux opérations. *Touche dans la recette le signe* de l’opération que tu fais d’abord${NB}: le bar la fait et écrit ta ligne suivante. Annonce le *résultat* irréductible, puis *Remplir ▸*${NB}: le pichet se remplit jusqu’à ton résultat.`,
        again: `Une autre recette. Quel signe touches-tu d’abord${NN}?`,
        ask: () =>
          `La recette donne ce calcul, en litres. Touche le signe que tu fais d’abord${NB}: quel résultat${NN}?`,
      },
      {
        kind: 'calc',
        once: true,
        pool: RECETTE.once,
        intro: `La dernière recette${NB}: *un seul essai*. Regarde les parenthèses et les signes avant d’en toucher un.`,
        ask: () => `La dernière recette, en litres. Touche le signe que tu fais d’abord${NB}: quel résultat${NN}?`,
        evidence: (n) => fractionOf(K.priorites, recipeBy(n, firstOf(n))),
      },
    ],
  },
};

/** « L’échauffement » — the prerequisite test, a ride on three lanes (`tunable/warmup`): the yard's questions and skills. */
const warmup = {
  id: 'echauffement',
  name: 'L’échauffement',
  art: 'warmup',
  bravo: 'Tu es prêt. Le bar à jus est au fond de la cour.',
  scene: { kind: 'warmup', items: QUIZ, skills: SKILLS },
};

/** « Le carnet »: the yard's written answers, one after the other (on the island they close each step). */
const carnet = {
  id: 'carnet',
  name: 'Le carnet',
  art: 'carnet',
  travel: 'walk',
  text: 'Quatre réponses à écrire, comme sur ta copie.',
  bravo: `Au bar ou sur ta copie, c’est la même méthode${NB}: les mots donnent l’opération, puis on calcule dans l’ordre.`,
  rounds: [
    () => written(WRITTEN.operation),
    () => written(WRITTEN.second),
    () => written(WRITTEN.left),
    () => written(WRITTEN.priorites),
  ],
};

/** The kit's rounds of the yard's last steps, unchanged: the brevet challenge, the fiche. */
const rounds = (id, name, art) => {
  const s = stepOf(id);
  return { id, name, art, travel: 'walk', module: s.module, text: s.text, bravo: s.bravo, rounds: s.rounds };
};

export const ROAD = {
  title: YARD.title,
  world: 'Le bar à jus',
  hello: `C’est la fête du collège, et tu aides au bar à jus. D’abord un échauffement${NB}: la question est en haut, les réponses arrivent sur trois voies.`,
  method: `La méthode${NB}: je lis les mots de l’énoncé pour choisir l’opération${NN}; une fraction du reste se multiplie par ce reste${NN}; je calcule dans l’ordre des priorités et je simplifie.`,
  next: YARD.next,
  places: [
    warmup,
    pichet,
    cuve,
    recette,
    carnet,
    rounds('brevet', 'Le défi brevet', 'brevet'),
    rounds('fiche', 'La fiche', 'fiche'),
  ],
};
