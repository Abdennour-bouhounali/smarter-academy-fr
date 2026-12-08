/**
 * Lesson 5 of « Statistiques et probabilités » (3e) — « Simuler le hasard : fréquences et probabilité », played in
 * « Le monde réglable » (`tunable-world`) as ONE story, « La fête du collège » (`world/places.js`): the maths club's
 * spreadsheet that simulates the games of the fair, the automatic thrower whose counter never stops, the mystery
 * dice of a stand. This file is the lesson's YARD: what the platform reads of any lesson (its keys and their rules,
 * the warm-up questions, the written answers, the brevet challenge, the fiche). Every number the student reads or
 * must find is COMPUTED here from the experiment or the seeded series it belongs to. No money, no bet: a die, a
 * wheel, a coin are experiments.
 * Learning points: P1 simulating an experiment with a spreadsheet or a programme (🗝 simuler); P2 the frequency
 * settles when the throws are many (🗝 stabiliser); P3 observed frequencies against the model's probabilities
 * (🗝 juger).
 */
import { written, brevet, fiche, numbersOf } from '../../../../../../common/gameworld/numberGallery';
import { coin, die, hitsOf, LONG, wheel } from '../../../../../../common/gameworld/tunable/trials/trials';

const K = { simuler: 'simuler', stabiliser: 'stabiliser', juger: 'juger' };

/** French typography outside the formulas: U+00A0 before « : » and inside « », U+202F before « ; ? ! ». */
const fr = (s) =>
  s
    .split(/(\$[^$]*\$)/)
    .map((p, i) =>
      i % 2
        ? p
        : p
            .replace(/ :/g, ' :')
            .replace(/ ([;?!])/g, ' $1')
            .replace(/« /g, '« ')
            .replace(/ »/g, ' »'),
    )
    .join('');
/** Every sentence of a piece of content, typeset (functions and numbers are left as they are). */
const typeset = (v) =>
  typeof v === 'string'
    ? fr(v)
    : Array.isArray(v)
      ? v.map(typeset)
      : v && typeof v === 'object' && Object.getPrototypeOf(v) === Object.prototype
        ? Object.fromEntries(Object.entries(v).map(([k, w]) => [k, typeset(w)]))
        : v;

/** A whole number inside a formula, grouped by thousands. */
const nb = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '\\,');
const pct = (f) => `${f}\\,\\%`;
const sum = (s) => s.reduce((t, v) => t + v, 0);

// —— the experiments of the story: DATA only ——
/** The wheel of the first lesson window: ten equal parts, three of them red. */
export const ROUE = wheel(10, 3, 0);
export const DE = die();
/** The coin of the automatic thrower and the seed of its running series (`trials.js › hitsOf`). */
export const PIECE = coin();
export const SERIE = 18429;
const DEBUT = 10;
/** The dice of the third lesson window: 600 throws of a die whose face 4 comes far too often. */
export const TRUQUE = [84, 91, 88, 163, 86, 88];

const early = hitsOf(PIECE, SERIE, LONG)[DEBUT];
const late = hitsOf(PIECE, SERIE, LONG)[LONG];
const thrown = sum(TRUQUE);
const expected = thrown / TRUQUE.length;
const heavy = Math.max(...TRUQUE);
const heavyFace = TRUQUE.indexOf(heavy) + 1;

// —— the written answers ——
/** P1: a wheel of eight equal parts, three of them green. */
export const W1 = { parts: 8, green: 3 };
/** P2: a bag of twenty tokens, seven of them red; the draws of a simulation. */
export const W2 = { tokens: 20, red: 7, draws: 200, hits: 64 };
/** P3: a die thrown 600 times whose 6 comes 180 times. */
export const W3 = { throws: 600, faces: 6, six: 180 };

const w2seen = (100 * W2.hits) / W2.draws;
const w2level = (100 * W2.red) / W2.tokens;
const w3each = W3.throws / W3.faces;
const w3seen = (100 * W3.six) / W3.throws;
export const WRITTEN = typeset({
  simuler: {
    intro: 'Sans le tableur, comme sur ta copie : une roue est décrite, à toi de régler sa simulation.',
    prompt: `Une roue est partagée en $${W1.parts}$ parts égales, dont $${W1.green}$ vertes. Pour la simuler, un programme tire un nombre entier au hasard entre $1$ et une borne, puis affiche « vert » quand le nombre tiré est inférieur ou égal à un seuil. Quelle borne et quel seuil donnent les mêmes chances que la roue ?`,
    template: ['borne : ', { a: W1.parts }, ' ; seuil : ', { a: W1.green }],
    help: 'Autant de nombres que de parts ; parmi eux, autant de nombres pour le vert que de parts vertes.',
    bravo: `Un nombre entre $1$ et $${W1.parts}$, « vert » jusqu’à $${W1.green}$ : $${W1.green}$ chances sur $${W1.parts}$, comme la roue.`,
    lineText: 'la roue simulée',
    evidence: numbersOf(K.simuler, [W1.parts, W1.green]),
  },
  stabiliser: {
    intro: 'Une fréquence observée, puis ce qu’elle devient quand les essais sont très nombreux.',
    prompt: `Un sac contient $${W2.tokens}$ jetons indiscernables au toucher, dont $${W2.red}$ rouges. On simule des tirages avec remise. Après $${W2.draws}$ tirages, le rouge est sorti $${W2.hits}$ fois. Quelle est la fréquence du rouge, en pourcentage ? Autour de quel pourcentage se stabilise-t-elle quand on continue très longtemps ?`,
    template: ['fréquence : ', { a: w2seen }, ' $\\%$ ; elle se stabilise vers : ', { a: w2level }, ' $\\%$'],
    help: 'La fréquence : les sorties du rouge divisées par le nombre de tirages. À la longue, elle se rapproche de la probabilité.',
    bravo: `$\\dfrac{${W2.hits}}{${W2.draws}} = ${pct(w2seen)}$ ; et la probabilité du rouge est $\\dfrac{${W2.red}}{${W2.tokens}} = ${pct(w2level)}$ : la fréquence se stabilise autour d’elle.`,
    lineText: 'le sac de jetons',
    evidence: numbersOf(K.stabiliser, [w2seen, w2level]),
  },
  juger: {
    intro: 'Un dé, beaucoup de lancers : ce que le modèle attend, puis ce qu’on observe.',
    prompt: `On lance $${W3.throws}$ fois un dé à six faces. Si le dé est équilibré, combien de fois chaque face devrait-elle sortir environ ? Le $6$ est sorti $${W3.six}$ fois : quelle est sa fréquence, en pourcentage ?`,
    template: ['effectif attendu : ', { a: w3each }, ' ; fréquence du six : ', { a: w3seen }, ' $\\%$'],
    help: 'Le modèle partage les lancers également entre les six faces. La fréquence : les sorties divisées par les lancers.',
    bravo: `Chaque face est attendue environ $${w3each}$ fois. Le $6$ a une fréquence de $${pct(w3seen)}$, loin de $\\dfrac{1}{6} \\approx 17\\,\\%$ : ce dé n’est sans doute pas équilibré.`,
    lineText: 'le dé lancé six cents fois',
    evidence: numbersOf(K.juger, [w3each, w3seen]),
  },
});

// —— the exam sheet: the club's wheel, simulated then really spun ——
export const CLUB = { parts: 5, red: 2, draws: 2000, shown: 820, spins: 500, seen: 290 };
const clubP = (100 * CLUB.red) / CLUB.parts;
const clubF = (100 * CLUB.shown) / CLUB.draws;
const clubE = (CLUB.spins * CLUB.red) / CLUB.parts;
const clubS = (100 * CLUB.seen) / CLUB.spins;
export const BREVET = typeset({
  title: 'La roue du club',
  statement: `Pour la fête, le club de maths a fabriqué une roue partagée en $${CLUB.parts}$ parts égales, dont $${CLUB.red}$ rouges. Avant de l’installer, les élèves la simulent sur un tableur, puis ils font tourner la vraie roue un grand nombre de fois.`,
  parts: [
    {
      key: K.simuler,
      q: 'Une cellule du tableur tire un nombre entier au hasard entre $1$ et une borne, et affiche « rouge » quand ce nombre est inférieur ou égal à un seuil. Quelle borne et quel seuil faut-il choisir ?',
      template: ['borne : ', { a: CLUB.parts }, ' ; seuil : ', { a: CLUB.red }],
      help: 'Autant de nombres que de parts, et autant de nombres pour le rouge que de parts rouges.',
      ok: `Un nombre entre $1$ et $${CLUB.parts}$, « rouge » jusqu’à $${CLUB.red}$ : la cellule a $${CLUB.red}$ chances sur $${CLUB.parts}$ d’afficher « rouge », comme la roue.`,
      evidence: numbersOf(K.simuler, [CLUB.parts, CLUB.red]),
    },
    {
      key: K.stabiliser,
      q: `Sur $${nb(CLUB.draws)}$ tirages simulés, « rouge » s’affiche $${CLUB.shown}$ fois. Quelle est la fréquence observée, en pourcentage ? Autour de quel pourcentage se stabilise-t-elle si l’on continue ?`,
      template: ['fréquence : ', { a: clubF }, ' $\\%$ ; elle se stabilise vers : ', { a: clubP }, ' $\\%$'],
      help: 'La fréquence : les « rouge » divisés par le nombre de tirages. À la longue, elle se rapproche de la probabilité.',
      ok: `$\\dfrac{${CLUB.shown}}{${nb(CLUB.draws)}} = ${pct(clubF)}$, tout près de la probabilité $\\dfrac{${CLUB.red}}{${CLUB.parts}} = ${pct(clubP)}$.`,
      evidence: numbersOf(K.stabiliser, [clubF, clubP]),
    },
    {
      key: K.juger,
      q: `La vraie roue est lancée $${CLUB.spins}$ fois. Si elle est équilibrée, combien de fois le rouge est-il attendu environ ? Elle s’arrête $${CLUB.seen}$ fois sur le rouge : quelle est la fréquence observée, en pourcentage ?`,
      template: ['effectif attendu : ', { a: clubE }, ' ; fréquence observée : ', { a: clubS }, ' $\\%$'],
      help: 'L’effectif attendu : la probabilité du rouge multipliée par le nombre de lancers.',
      ok: `On attend environ $${clubE}$ fois le rouge. La fréquence observée, $${pct(clubS)}$, est loin de $${pct(clubP)}$ : sur $${CLUB.spins}$ lancers, le hasard seul n’explique pas cet écart. La roue n’est sans doute pas équilibrée.`,
      evidence: numbersOf(K.juger, [clubE, clubS]),
    },
  ],
});

// —— the warm-up road ——
const STAT4 = { title: 'Statistiques (4e)', path: '/courses/college/4e/donnees_probabilites/statistiques-4e' };
const PROBA4 = { title: 'Probabilités (4e)', path: '/courses/college/4e/donnees_probabilites/probabilites-4e' };
const RAT5 = { title: 'Nombres rationnels (5e)', path: '/courses/college/5e/nombres_calculs/nombres-rationnels-5e' };
export const SKILLS = typeset({
  frequence: {
    name: 'Calculer une fréquence',
    recall:
      'La fréquence d’une valeur est son effectif divisé par l’effectif total. Elle s’écrit aussi en pourcentage.',
    ex: 'Sur $50$ élèves, $12$ portent des lunettes : la fréquence est $\\dfrac{12}{50} = 24\\,\\%$.',
    lesson: STAT4,
    more: [
      {
        q: 'Sur $20$ lancers d’une pièce, « face » est sorti $9$ fois. La fréquence de « face »',
        o: ['$45\\,\\%$', '$9\\,\\%$', '$55\\,\\%$'],
        a: 0,
        why: '$\\dfrac{9}{20} = \\dfrac{45}{100}$.',
      },
      {
        q: 'Sur $200$ tirages, une boule verte est sortie $30$ fois. La fréquence du vert',
        o: ['$15\\,\\%$', '$30\\,\\%$', '$85\\,\\%$'],
        a: 0,
        why: '$\\dfrac{30}{200} = \\dfrac{15}{100}$.',
      },
    ],
  },
  compter: {
    name: 'Calculer une probabilité en comptant',
    recall:
      'Quand les issues sont équiprobables, la probabilité est le nombre d’issues favorables divisé par le nombre d’issues possibles.',
    ex: 'Une roue de $8$ parts égales, dont $3$ vertes : la probabilité du vert est $\\dfrac{3}{8}$.',
    lesson: PROBA4,
    more: [
      {
        q: 'Un sac contient $4$ jetons bleus et $6$ jetons noirs. La probabilité de tirer un jeton bleu',
        o: ['$\\dfrac{4}{10}$', '$\\dfrac{4}{6}$', '$\\dfrac{6}{10}$'],
        a: 0,
        why: '$4$ jetons bleus sur $10$ jetons.',
      },
      {
        q: 'On lance un dé équilibré à six faces. La probabilité d’obtenir un multiple de $3$',
        o: ['$\\dfrac{2}{6}$', '$\\dfrac{1}{6}$', '$\\dfrac{3}{6}$'],
        a: 0,
        why: 'Deux faces conviennent : $3$ et $6$.',
      },
    ],
  },
  partager: {
    name: 'Prendre une fraction d’un nombre, l’écrire en pourcentage',
    recall: 'Prendre $\\dfrac{1}{6}$ d’un nombre, c’est le diviser par $6$. Une fraction se lit aussi en pourcentage.',
    ex: '$\\dfrac{1}{6}$ de $600$ : $600 \\div 6 = 100$. Et $\\dfrac{1}{5} = \\dfrac{20}{100} = 20\\,\\%$.',
    lesson: RAT5,
    more: [
      {
        q: '$\\dfrac{1}{4}$ de $800$',
        o: ['$200$', '$400$', '$796$'],
        a: 0,
        why: '$800 \\div 4 = 200$.',
      },
      {
        q: '$\\dfrac{3}{10}$ s’écrit aussi',
        o: ['$30\\,\\%$', '$3\\,\\%$', '$13\\,\\%$'],
        a: 0,
        why: '$\\dfrac{3}{10} = \\dfrac{30}{100}$.',
      },
    ],
  },
});
const QUESTIONS = [
  {
    skill: 'frequence',
    q: 'Sur $50$ lancers d’une pièce, « pile » est sorti $20$ fois. La fréquence de « pile » est…',
    o: ['$40\\,\\%$', '$20\\,\\%$', '$30\\,\\%$'],
    a: 0,
    why: '$\\dfrac{20}{50} = \\dfrac{40}{100}$.',
  },
  {
    skill: 'frequence',
    q: 'Dans une classe de $25$ élèves, $8$ viennent à vélo. La fréquence des élèves qui viennent à vélo est…',
    o: ['$\\dfrac{8}{25}$', '$\\dfrac{8}{17}$', '$\\dfrac{25}{8}$'],
    a: 0,
    why: '$8$ élèves sur $25$.',
  },
  {
    skill: 'compter',
    q: 'Une roue a $10$ parts égales, dont $3$ jaunes. La probabilité de tomber sur le jaune est…',
    o: ['$\\dfrac{3}{10}$', '$\\dfrac{3}{7}$', '$\\dfrac{1}{3}$'],
    a: 0,
    why: '$3$ parts jaunes sur $10$ parts.',
  },
  {
    skill: 'compter',
    q: 'On lance un dé équilibré à six faces. La probabilité d’obtenir un nombre pair est…',
    o: ['$\\dfrac{3}{6}$', '$\\dfrac{1}{6}$', '$\\dfrac{2}{6}$'],
    a: 0,
    why: 'Trois faces conviennent : $2$, $4$ et $6$.',
  },
  {
    skill: 'partager',
    q: '$\\dfrac{1}{6}$ de $300$, c’est…',
    o: ['$50$', '$60$', '$294$'],
    a: 0,
    why: '$300 \\div 6 = 50$.',
  },
  {
    skill: 'partager',
    q: 'La fraction $\\dfrac{1}{4}$ s’écrit aussi…',
    o: ['$25\\,\\%$', '$4\\,\\%$', '$40\\,\\%$'],
    a: 0,
    why: '$\\dfrac{1}{4} = \\dfrac{25}{100}$.',
  },
];
const NO = [
  [
    null,
    'Ce nombre est l’effectif : une fréquence le compare au nombre de lancers.',
    'Ce nombre compte les lancers qui n’ont pas donné « pile ».',
  ],
  [null, 'Le dénominateur compte tous les élèves, pas seulement les autres.', 'Une fréquence ne dépasse pas $1$.'],
  [
    null,
    'Le dénominateur compte toutes les parts, pas seulement les autres.',
    'Cette fraction ne compare pas les parts jaunes à toutes les parts.',
  ],
  [null, 'Plusieurs faces portent un nombre pair.', 'Le dé porte plus de deux nombres pairs.'],
  [null, 'Six fois ce nombre dépasse $300$.', 'Prendre un sixième, ce n’est pas retirer $6$.'],
  [
    null,
    'Un quart, c’est $1$ divisé par $4$ : ce n’est pas $4$ sur $100$.',
    'Quatre fois ce pourcentage dépasse $100\\,\\%$.',
  ],
];
export const QUIZ = typeset(QUESTIONS.map((q, k) => ({ ...q, no: NO[k] })));

const roueP = (100 * ROUE.k) / ROUE.n;
export const YARD = typeset({
  title: 'Simuler le hasard : fréquences et probabilité',
  tagline: 'beaucoup d’essais, une fréquence qui se pose',
  world: 'La fête du collège',
  hello:
    'Dernière tournée à la fête du collège. Le club de maths teste ses jeux avant de les installer : il les fait jouer des milliers de fois par une machine.',
  method:
    'La méthode : je simule l’expérience avec des nombres tirés au hasard, qui ont les mêmes chances ; je répète un très grand nombre de fois et je calcule la fréquence ; elle se stabilise autour de la probabilité ; pour juger un modèle, je compare les fréquences observées aux probabilités attendues.',
  goals: [
    'simuler une expérience aléatoire avec un tableur ou un programme',
    'observer que la fréquence d’une issue se stabilise quand les essais sont nombreux',
    'comparer des fréquences observées aux probabilités pour juger un modèle',
  ],
  steps: [
    {
      id: 'warm',
      name: 'L’échauffement',
      icon: '⚡',
      module: 0,
      text: 'Six questions rapides : une fréquence, une probabilité en comptant, une fraction d’un nombre.',
      bravo: 'Tout est prêt. Le club de maths t’attend devant son tableur.',
      quiz: { items: QUIZ, skills: SKILLS },
    },
    {
      id: 'k1',
      name: 'Le tableur du club',
      icon: '🗝',
      module: 1,
      key: {
        id: K.simuler,
        name: 'la clé de la simulation',
        rule: 'simuler une expérience :\ndes nombres au hasard, les mêmes chances',
      },
      lesson: {
        blocks: [
          [
            'Définition',
            '*Simuler* une expérience aléatoire, c’est la remplacer par des nombres qu’une machine tire au hasard, avec les mêmes chances.',
          ],
          [
            'Méthode',
            'Dans un tableur, la fonction ALEA.ENTRE.BORNES tire un nombre entier au hasard entre deux bornes. Dans un programme, c’est le bloc « nombre aléatoire entre … et … ».',
          ],
          [
            'Méthode',
            'Pour une roue de couleurs : on tire autant de nombres qu’elle a de parts, et l’on décide que les plus petits jouent la couleur — autant de nombres que de parts de cette couleur.',
          ],
        ],
        example: `Un dé à six faces : un nombre au hasard entre $1$ et $${DE.n}$. Une roue de $${ROUE.n}$ parts égales dont $${ROUE.k}$ rouges : un nombre entre $1$ et $${ROUE.n}$, « rouge » s’il est inférieur ou égal à $${ROUE.k}$.`,
      },
      bravo:
        'Autant de nombres que d’issues, et les mêmes chances : la machine peut maintenant jouer à ma place, des milliers de fois.',
    },
    {
      id: 'k2',
      name: 'Le lanceur automatique',
      icon: '🗝',
      module: 2,
      key: {
        id: K.stabiliser,
        name: 'la clé de la stabilisation',
        rule: 'beaucoup d’essais :\nla fréquence se stabilise vers la probabilité',
      },
      lesson: {
        blocks: [
          [
            'Définition',
            'La *fréquence* d’une issue est le nombre de fois où elle sort, divisé par le nombre d’essais.',
          ],
          [
            'Propriété',
            'Quand on répète une expérience un très grand nombre de fois, la fréquence d’une issue *se stabilise* autour de sa probabilité.',
          ],
          ['Remarque', 'Sur peu d’essais, la fréquence peut être loin de la probabilité : dix lancers ne disent rien.'],
        ],
        example: `La pièce du lanceur : « pile » $${early}$ fois sur $${DEBUT}$ lancers, soit $${pct((100 * early) / DEBUT)}$ ; puis $${late}$ fois sur $${nb(LONG)}$, soit $${pct((100 * late) / LONG)}$. La fréquence s’est rapprochée de $p(\\text{pile}) = \\dfrac{1}{2} = 50\\,\\%$.`,
      },
      bravo: `Dix lancers ne disent rien ; mille lancers en disent beaucoup : la fréquence s’installe près de la probabilité.`,
    },
    {
      id: 'k3',
      name: 'Le dé mystère',
      icon: '🗝',
      module: 3,
      key: {
        id: K.juger,
        name: 'la clé du modèle',
        rule: 'juger un modèle :\nfréquences observées contre probabilités',
      },
      lesson: {
        blocks: [
          [
            'Vocabulaire',
            'Un *modèle* dit quelles chances on attend. Pour un dé équilibré : chaque face a la probabilité $\\dfrac{1}{6}$.',
          ],
          [
            'Méthode',
            'On lance un grand nombre de fois, puis on compare les fréquences observées aux probabilités du modèle. Le modèle attend chaque face environ « lancers $\\div$ faces » fois.',
          ],
          [
            'Propriété',
            'De petits écarts sont dus au hasard. Un grand écart, sur beaucoup de lancers, met le modèle en doute.',
          ],
        ],
        example: `Un dé lancé $${thrown}$ fois : chaque face est attendue environ $${thrown} \\div ${TRUQUE.length} = ${expected}$ fois. Le $${heavyFace}$ sort $${heavy}$ fois : sa fréquence, $\\dfrac{${heavy}}{${thrown}} \\approx ${pct(Math.round((100 * heavy) / thrown))}$, est loin de $\\dfrac{1}{6} \\approx 17\\,\\%$. Ce dé n’est sans doute pas équilibré.`,
      },
      bravo:
        'Je compare ce que j’observe à ce que le modèle attend : de petits écarts, c’est le hasard ; un grand écart, c’est le modèle qui ne tient pas.',
    },
    {
      id: 'carnet',
      name: 'Le carnet',
      icon: '✍️',
      text: 'Trois réponses à écrire, comme sur ta copie.',
      bravo: 'Au stand ou sur ta copie : simuler, calculer la fréquence, la comparer à la probabilité.',
      rounds: [() => written(WRITTEN.simuler), () => written(WRITTEN.stabiliser), () => written(WRITTEN.juger)],
    },
    {
      id: 'brevet',
      name: 'Le défi brevet',
      icon: '🎓',
      module: 5,
      text: 'Un problème comme sur le sujet : trois questions qui s’enchaînent.',
      bravo: 'Une simulation réglée, une fréquence calculée, un modèle jugé : toute la leçon.',
      rounds: [() => brevet(BREVET)],
    },
    {
      id: 'fiche',
      name: 'La fiche',
      icon: '📄',
      module: 4,
      text: 'Ta page de révision : simuler, la fréquence qui se stabilise, juger un modèle.',
      bravo: 'La fiche reste ouverte depuis la carte.',
      rounds: [
        () =>
          fiche(
            typeset({
              rules: [
                {
                  rule: 'un nombre au hasard entre $1$ et le nombre d’issues',
                  name: 'simuler',
                  ex: `roue de $${ROUE.n}$ parts, $${ROUE.k}$ rouges : rouge si le nombre tiré est $\\leqslant ${ROUE.k}$`,
                },
                {
                  rule: '$\\text{fréquence} = \\dfrac{\\text{nombre de sorties}}{\\text{nombre d’essais}}$',
                  name: 'elle se stabilise vers la probabilité',
                  ex: `$\\dfrac{${late}}{${nb(LONG)}} = ${pct((100 * late) / LONG)}$, près de $50\\,\\%$`,
                },
                {
                  rule: '$\\text{effectif attendu} = \\text{probabilité} \\times \\text{nombre de lancers}$',
                  name: 'juger un modèle',
                  ex: `$\\dfrac{1}{6} \\times ${thrown} = ${expected}$ par face`,
                },
              ],
              example: [
                `roue de $${CLUB.parts}$ parts, $${CLUB.red}$ rouges : un nombre entre $1$ et $${CLUB.parts}$, rouge jusqu’à $${CLUB.red}$`,
                `simulation : $\\dfrac{${CLUB.shown}}{${nb(CLUB.draws)}} = ${pct(clubF)}$, près de $${pct(clubP)}$`,
                `vraie roue : $\\dfrac{${CLUB.seen}}{${CLUB.spins}} = ${pct(clubS)}$, loin de $${pct(clubP)}$ : modèle en doute`,
              ],
              traps: [
                'Croire qu’une fréquence sur dix lancers donne la probabilité.',
                'Attendre exactement l’effectif prévu : de petits écarts sont normaux.',
                'Confondre l’effectif (un nombre de fois) et la fréquence (une part du total).',
                `Régler la simulation sur les couleurs sans compter les parts : une roue rouge à $${pct(roueP)}$ demande $${ROUE.k}$ nombres sur $${ROUE.n}$.`,
              ],
              words: [
                ['simuler', 'remplacer l’expérience par des nombres tirés au hasard, avec les mêmes chances'],
                ['fréquence', 'le nombre de sorties divisé par le nombre d’essais'],
                ['modèle', 'les chances que l’on attend, par exemple un dé équilibré'],
              ],
            }),
          ),
      ],
    },
  ],
});
