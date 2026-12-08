/**
 * Lesson 4 of « Fonctions linéaires et affines » in « LE MONDE RÉGLABLE » (`tunable-world`, GAME_WORLD.md « Le monde
 * réglable »): the ROAD of places Zéro travels — ONE story (owner, 2026-12-04), « En route pour la fête »: Léa waits
 * for him to bake the party's cake. Written by hand (the compiler's `world/index.js` reads `ROAD`). Every number a
 * person says or the world shows is DATA here or in `yard.js`; `places.test.js` computes each of them again.
 * ONE UNKNOWN PER PLACE (the owner's rule, 2026-12-06: « all the manipulations are the same, just the subject is
 * different »): each place asks its own unknown with its own gesture (GAME_WORLD.md « Lesson E »).
 *   1 « Le taxi bleu »        THE FORMULA. From A to B: a pick-up charge, then so much a kilometre. He rides, reads the
 *                              meter, fills his table, then WRITES the price f(x); one launch on another tariff, from
 *                              the driver's words → 🗝 formule (P1).
 *   2 « Le taxi vert »        THE DISTANCE a sum pays for. From B to C: the driver SAYS her tariff (so much a kilometre,
 *                              nothing else), the formula line shows g(x); he types how far each sum takes him. No key.
 *   3 « Quel taxi choisir ? » THE COMPARISON. The two taxis side by side: each ride puts two points on one graph, the
 *                              two lines draw themselves; where they cost the same, which one is cheaper before and
 *                              after; one launch by the equation → 🗝 comparer (P2).
 *   4 « La cuisine de Léa »   THE TOOL. Léa says her scale's formula; her table and her graph are given. For each recipe
 *                              he answers through the table (a row), the graph (the reading point, exact only on a
 *                              graduation) or the calculation (typed); one launch on a value only the calculation
 *                              gives exactly → 🗝 choisir (P3).
 *   5–7                        the yard's written answers, the brevet challenge, the fiche (the kit's rounds).
 */
import { numbersOf } from '../../../../../../common/gameworld/numberGallery';
import { BLEU, BOL, QUIZ, SKILLS, VERT, YARD } from './yard';

const K = { formule: 'formule', comparer: 'comparer', choisir: 'choisir' };
const NB = ' '; // before : and units
const NN = ' '; // before ? ! ;
const stepOf = (id) => YARD.steps.find((s) => s.id === id);
const eur = (n) => `$${n}$${NB}€`;
const km = (n) => `$${n}$${NB}km`;
const g = (n) => `$${n}$${NB}g`;
const lin = (a, b) => (b ? `${a}x + ${b}` : `${a}x`);

// —— the numbers of each place: DATA only ——
/** The blue taxi: `[a, b]` the other tariffs he writes from the driver's words; the ride of the lesson's example. */
export const TAXI = {
  posters: [
    [3, 7],
    [4, 6],
    [6, 9],
  ],
  example: 8,
};
/** The green taxi: the sums whose ride he finds. */
export const RETOUR = { reverse: [[27], [42], [36]] };
/** The two taxis: the rides where he says which one is cheaper; `[a1, b1, a2, b2]` the tariffs of the one launch. */
export const DUEL = {
  best: [[3], [9], [14], [5]],
  once: [
    [2, 24, 4, 0],
    [3, 26, 5, 0],
    [2, 33, 5, 0],
  ],
};
/**
 * Léa's kitchen: the rows of her table (ladles), the graduation of her graph (grams), and the displays whose ladles he
 * finds, each `[y, case]`: 1 a row of the table, 2 a graduation of the graph (a multiple of 5 ladles, 50 g a gridline)
 * not in the table, 3 neither, only the calculation is exact. The one launch: values only the calculation gives.
 */
export const CUISINE = {
  table: [0, 2, 4, 6, 8],
  grid: 50,
  tool: [
    [550, 2],
    [460, 3],
    [370, 1],
    [700, 2],
    [520, 3],
    [430, 1],
  ],
  once: [
    [610, 3],
    [640, 3],
    [670, 3],
  ],
  example: 12,
};
/** The words of each tool in the lesson window's « Ton exemple ». */
const TOOL_WORDS = { 1: 'le tableau', 2: 'le graphique', 3: 'le calcul' };

const MEET = (VERT.b - BLEU.b) / (BLEU.a - VERT.a);
const tariffWords = ([a, b]) =>
  b ? `${eur(b)} de prise en charge, puis ${eur(a)} par kilomètre` : `${eur(a)} par kilomètre, sans prise en charge`;

const taxiBleu = {
  id: 'taxi-bleu',
  travel: 'walk', // he leaves his scooter: he walks to the taxi rank and gets in
  name: 'Le taxi bleu',
  art: 'taxi',
  modules: [0, 1],
  key: {
    id: K.formule,
    name: 'la clé de la formule',
    rule: `ce qui est fixe${NB}: le nombre seul\nce qui se répète à chaque kilomètre${NB}: le nombre devant $x$\n$f(x) = ${lin(BLEU.a, BLEU.b)}$`,
  },
  bravo: `Tu as écrit le prix avec $x$${NB}: la prise en charge une fois, le prix du kilomètre $x$ fois.`,
  lesson: {
    blocks: stepOf('k1').lesson.blocks,
    example: () =>
      `Le taxi bleu${NB}: ${tariffWords([BLEU.a, BLEU.b])}. Avec $x$ le nombre de kilomètres, $f(x) = ${lin(BLEU.a, BLEU.b)}$. Pour ${km(TAXI.example)}${NB}: $f(${TAXI.example}) = ${BLEU.a} \\times ${TAXI.example} + ${BLEU.b} = ${BLEU.a * TAXI.example + BLEU.b}$, soit ${eur(BLEU.a * TAXI.example + BLEU.b)}.`,
    x: TAXI.example,
  },
  scene: {
    kind: 'meter',
    setting: 'taxi',
    span: 20,
    host: 'Le chauffeur',
    lines: [{ name: 'f', label: 'le taxi bleu', tint: 'blue', ...BLEU }],
    goals: [
      {
        kind: 'try',
        need: 3,
        secret: true,
        battery: 6,
        intro: `Monte dans le taxi bleu. Choisis une distance, puis *Rouler ▸*${NB}: regarde bien le compteur. Essaie *trois* distances différentes.`,
        ask: () => `Monte${NN}! Jusqu’où va-t-on${NN}?`,
      },
      {
        kind: 'write',
        secret: true,
        battery: 5,
        intro: `Ton tableau en dit assez. Écris le prix $f(x)$ d’un trajet de $x$ km${NB}: règle les deux nombres, puis *Tester ▸*. Le taxi compare ta formule au compteur, kilomètre après kilomètre.`,
        ask: () => `Alors, comment est-ce que je calcule mon prix${NN}?`,
      },
      {
        kind: 'write',
        once: true,
        pool: TAXI.posters,
        intro: `Le tarif de nuit${NB}: *un seul essai*. Écoute le chauffeur et écris la formule du premier coup.`,
        ask: (n) => `La nuit, mon tarif change${NB}: ${tariffWords(n)}. Écris mon prix pour $x$ km.`,
        evidence: ([a, b]) => numbersOf(K.formule, [a, b]),
      },
    ],
  },
};

const taxiVert = {
  id: 'taxi-vert',
  travel: 'taxi', // the blue taxi drives him from A to B, where the green one waits
  car: 'blue',
  name: 'Le taxi vert',
  art: 'taxi',
  bravo: `$g(x) = ${lin(VERT.a, VERT.b)}$${NB}: pas de prise en charge, le prix est *proportionnel* à la distance.`,
  scene: {
    kind: 'meter',
    setting: 'taxi',
    span: 20,
    host: 'La conductrice',
    lines: [{ name: 'g', label: 'le taxi vert', tint: 'green', ...VERT }],
    goals: [
      {
        // the tariff is SAID (the formula line shows g(x)): the unknown here is the distance a sum pays for
        kind: 'reverse',
        pool: RETOUR.reverse,
        need: 2,
        battery: 4,
        intro: `De B à C, tu changes de taxi. La conductrice te dit son tarif${NB}: tu connais le prix, tu cherches la distance. Annonce-la, puis *Rouler ▸*.`,
        again: `Une autre somme. Jusqu’où vas-tu${NN}?`,
        ask: ([y]) =>
          `Mon tarif${NB}: ${tariffWords([VERT.a, VERT.b])}. Tu veux payer ${eur(y)}, pas un de plus. Jusqu’où est-ce que je t’emmène${NN}?`,
      },
    ],
  },
};

const deuxTaxis = {
  id: 'deux-taxis',
  travel: 'taxi', // the green taxi drives him from B to C; he gets out and looks at the two from the pavement
  car: 'green',
  name: `Quel taxi choisir${NN}?`,
  art: 'taxis',
  module: 2,
  key: {
    id: K.comparer,
    name: 'la clé de la comparaison',
    rule: `la droite la plus basse${NB}: le tarif le moins cher\nmême prix${NB}: $${lin(BLEU.a, BLEU.b)} = ${lin(VERT.a, VERT.b)}$, pour $x = ${MEET}$`,
  },
  bravo: `Avant ${km(MEET)}, le taxi vert est le moins cher${NN}; après, c’est le taxi bleu. Tout dépend de la distance.`,
  lesson: {
    blocks: stepOf('k2').lesson.blocks,
    example: () =>
      `$f(x) = ${lin(BLEU.a, BLEU.b)}$ et $g(x) = ${lin(VERT.a, VERT.b)}$. Même prix quand $${lin(BLEU.a, BLEU.b)} = ${lin(VERT.a, VERT.b)}$${NB}: $x = ${MEET}$, soit ${eur(VERT.a * MEET)} pour ${km(MEET)}. Avant, la droite de $g$ est en dessous${NB}: le taxi vert est le moins cher. Après, c’est le taxi bleu.`,
    x: MEET,
  },
  scene: {
    kind: 'meter',
    setting: 'taxi',
    span: 20,
    host: 'Léa, au téléphone',
    lines: [
      { name: 'f', label: 'le taxi bleu', tint: 'blue', ...BLEU },
      { name: 'g', label: 'le taxi vert', tint: 'green', ...VERT },
    ],
    goals: [
      {
        kind: 'try',
        need: 4,
        battery: 7,
        intro: `Les deux taxis partent ensemble. Essaie *quatre* distances${NB}: chaque trajet pose deux points sur le graphique, et les deux droites se dessinent.`,
        ask: () => `Pour venir chez moi, quel taxi vaut-il mieux prendre${NN}? Essaie plusieurs distances.`,
      },
      {
        kind: 'meet',
        battery: 6,
        intro: `Regarde ton graphique${NB}: les deux droites se croisent. Pour quelle distance les deux taxis coûtent-ils *le même prix*${NN}? Annonce-la, puis *Rouler ▸*.`,
        ask: () => `Pour quelle distance les deux compteurs affichent-ils le même prix${NN}?`,
      },
      {
        kind: 'best',
        pool: DUEL.best,
        need: 3,
        battery: 5,
        intro: `Sous le graphique, une bande de couleur dit quelle droite est en dessous. Pour chaque trajet, choisis le taxi *le moins cher*, puis *Rouler ▸*.`,
        again: `Un autre trajet. Quel taxi est le moins cher${NN}?`,
        ask: ([x]) => `Mon cousin habite à ${km(x)}. Quel taxi lui conseilles-tu${NN}?`,
      },
      {
        kind: 'meet',
        once: true,
        pool: DUEL.once,
        intro: `D’autres tarifs, pas de graphique${NB}: *un seul essai*. Écris l’équation des deux prix et résous-la.`,
        ask: ([a1, b1, a2, b2]) =>
          `Dans ma ville, le taxi bleu demande ${tariffWords([a1, b1])}${NN}; le taxi vert, ${tariffWords([a2, b2])}. Pour quelle distance paie-t-on le même prix${NN}?`,
        evidence: ([a1, b1, a2, b2]) => numbersOf(K.comparer, [(b2 - b1) / (a1 - a2)]),
      },
    ],
  },
};

const cuisine = {
  id: 'cuisine',
  travel: 'walk', // he walks in
  name: 'La cuisine de Léa',
  art: 'cuisine',
  module: 3,
  key: {
    id: K.choisir,
    name: 'la clé du bon outil',
    rule: `le tableau${NB}: la valeur y est déjà\nle graphique${NB}: une valeur approchée\nle calcul${NB}: $${lin(BOL.a, BOL.b)} = ${BOL.a * CUISINE.example + BOL.b}$ donne $x = ${CUISINE.example}$`,
  },
  bravo: `Le bol pèse toujours ${g(BOL.b)}${NB}: chaque louche ajoute ${g(BOL.a)}. Le tableau, le graphique ou le calcul${NB}: tu choisis l’outil qui répond.`,
  lesson: {
    blocks: stepOf('k3').lesson.blocks,
    // his last right answer there and the tool he answered with (`ctx.lived`); without one, the window's own example
    example: (v) => {
      const base = `La balance affiche $p(x) = ${lin(BOL.a, BOL.b)}$ avec $x$ louches.`;
      if (!v || typeof v !== 'object' || !TOOL_WORDS[v.tool])
        return `${base} Pour qu’elle affiche ${g(BOL.a * CUISINE.example + BOL.b)}, la valeur n’est pas dans le tableau${NB}: on calcule. $${lin(BOL.a, BOL.b)} = ${BOL.a * CUISINE.example + BOL.b}$, donc $${BOL.a}x = ${BOL.a * CUISINE.example}$ et $x = ${CUISINE.example}$.`;
      const { x, y, tool } = v;
      const said = `${base} Pour ${g(y)}, tu as choisi ${TOOL_WORDS[tool]}${NB}:`;
      if (tool === 1)
        return `${said} la ligne $x = ${x}$ de ton tableau donne $p(${x}) = ${y}$. Le tableau répond le plus vite quand la valeur y figure.`;
      if (tool === 2)
        return `${said} ton point est sur une graduation, à $x = ${x}$, et $p(${x}) = ${BOL.a} \\times ${x} + ${BOL.b} = ${y}$. Entre deux graduations, le graphique ne donne qu’une valeur approchée.`;
      return `${said} $${lin(BOL.a, BOL.b)} = ${y}$, donc $${BOL.a}x = ${y - BOL.b}$ et $x = ${x}$. Le calcul donne la valeur exacte, même loin du tableau.`;
    },
    x: CUISINE.example,
  },
  scene: {
    kind: 'meter',
    setting: 'kitchen',
    span: 16,
    host: 'Léa',
    lines: [{ name: 'p', label: 'la balance', tint: 'rose', ...BOL }],
    goals: [
      {
        // the unknown is THE TOOL: the table (a row), the graph (the reading point), the calculation (typed)
        kind: 'tool',
        pool: CUISINE.tool,
        table: CUISINE.table,
        grid: CUISINE.grid,
        need: 3,
        battery: 7,
        intro: `Tu es arrivé chez Léa. Son tableau et son graphique sont prêts. Pour chaque recette, réponds avec *le tableau*, *le graphique* ou *le calcul* (↑ ↓), puis *Verser ▸*. Ta réponse doit être exacte.`,
        again: `Une autre recette. Avec quel outil réponds-tu${NN}?`,
        ask: ([y]) =>
          `Ma balance affiche $p(x) = ${lin(BOL.a, BOL.b)}$ avec $x$ louches. Pour cette recette, elle doit afficher ${g(y)}. Combien de louches${NN}?`,
      },
      {
        kind: 'tool',
        once: true,
        pool: CUISINE.once,
        table: CUISINE.table,
        grid: CUISINE.grid,
        intro: `Le grand gâteau de la fête${NB}: *un seul essai*. Choisis l’outil qui donne la valeur exacte.`,
        ask: ([y]) =>
          `Pour le grand gâteau, ma balance $p(x) = ${lin(BOL.a, BOL.b)}$ doit afficher ${g(y)}. Combien de louches${NN}?`,
        evidence: ([y]) => numbersOf(K.choisir, [(y - BOL.b) / BOL.a]),
      },
    ],
  },
};

/** « L’échauffement » — the prerequisite test, a ride on three lanes (`tunable/warmup`): the yard's questions and skills. */
const warmup = {
  id: 'echauffement',
  name: 'L’échauffement',
  art: 'warmup',
  bravo: 'Tu es prêt. Le taxi bleu attend au coin de la rue.',
  scene: { kind: 'warmup', items: QUIZ, skills: SKILLS },
};

/** The kit's rounds of the yard's last steps, unchanged: the written answers, the brevet challenge, the fiche. */
const rounds = (id, name, art) => {
  const s = stepOf(id);
  return { id, name, art, travel: 'walk', module: s.module, text: s.text, bravo: s.bravo, rounds: s.rounds };
};

export const ROAD = {
  title: YARD.title,
  world: 'En route pour la fête',
  hello: `Léa prépare le gâteau de la fête et t’attend. D’abord un échauffement${NB}: la question est en haut, les réponses arrivent sur trois voies.`,
  method: YARD.method,
  places: [
    warmup,
    taxiBleu,
    taxiVert,
    deuxTaxis,
    cuisine,
    rounds('carnet', 'Le carnet', 'carnet'),
    rounds('brevet', 'Le défi brevet', 'brevet'),
    rounds('fiche', 'La fiche', 'fiche'),
  ],
};
