/**
 * Lesson 2 of « Programmer : blocs, boucles et scripts » (3e) — « Boucles « jusqu’à » et conditions », played in its own
 * flat world « Le club de tennis » (`tennis-club`, kit2d; its story: `world/story.js`): a Saturday at the town's tennis
 * club with its ball machine and its scoreboard — court 4, the covered hall, the tournament, M. Benali's workshop. This
 * file is the lesson's YARD: what the platform reads of any lesson (its keys and their rules, the warm-up questions, the
 * written answers, the brevet challenge, the fiche). Every number the student reads or must find is COMPUTED here from
 * its data.
 * Learning points: P1 « répéter jusqu'à » (🗝 repeter-jusqu-a); P2 loops and « si » together (🗝 boucles-et-si); P3 a
 * simulation that counts (🗝 simuler-et-compter); P4 test and correct ONE instruction (🗝 tester-et-corriger).
 */
import { written, brevet, fiche, numbersOf } from '../../../../../../common/gameworld/numberGallery';
import { K } from './story';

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
/** A number in a formula, its decimal comma. */
const t = (v) => String(v).replace('.', '{,}');
/** A whole number in a sentence, its thousands apart (U+202F). */
const grouped = (v) => String(v).replace(/\B(?=(\d{3})+$)/g, ' ');
const exact = (v) => Math.round(v * 1e9) / 1e9;

/** « mettre v à a ; répéter jusqu'à v > L [ajouter d à v] »: the values tested, the turns, the last value. PURE. */
export function upTo(a, d, L) {
  const seen = [a];
  let v = a;
  while (!(v > L)) {
    v = exact(v + d);
    seen.push(v);
  }
  return { seen, turns: seen.length - 1, last: v };
}

// —— the written answers ——
/** P1: a counter climbing by 8 until it passes 50. */
export const W1 = { a: 11, d: 8, L: 50 };
const w1 = upTo(W1.a, W1.d, W1.L);
/** P2: « mettre x à 1 ; répéter 7 fois [ajouter 3 à x ; si x > 9 alors mettre x à 1] ». */
export const W2 = { x: 1, d: 3, top: 9, turns: 7 };
const w2 = (() => {
  let x = W2.x;
  let resets = 0;
  for (let i = 0; i < W2.turns; i += 1) {
    x += W2.d;
    if (x > W2.top) {
      x = W2.x;
      resets += 1;
    }
  }
  return [x, resets];
})();
/** P3: a die rolled 120 times, « ≤ 2 » counted; the counter read 42. */
export const W3 = { m: 6, k: 2, N: 120, seen: 42 };
const w3 = [exact((W3.N * W3.k) / W3.m), exact((100 * W3.seen) / W3.N)];
/** P4: « mettre b à 30 ; répéter jusqu'à b < 0 [lancer ; ajouter −3 à b] », a basket of 10. */
export const W4 = { b: 30, d: 3, basket: 10 };
const w4 = [W4.b / W4.d + 1, W4.b / W4.d];

export const WRITTEN = typeset({
  [K.jusqua]: {
    intro: 'Sans la machine, comme sur ta copie : la suite des valeurs, puis le test.',
    prompt: `mettre n à ${W1.a} ; répéter jusqu’à n > ${W1.L} [ajouter ${W1.d} à n]. Combien de tours fait la boucle ? Combien vaut n à la fin ?`,
    template: ['tours : ', { a: w1.turns }, ' ; n à la fin : ', { a: w1.last }],
    help: 'Écris les valeurs de n l’une après l’autre ; la boucle s’arrête à la première qui dépasse 50.',
    bravo: `$${w1.seen.join(' ; ')}$ : $${w1.last} > ${W1.L}$ arrête la boucle après $${w1.turns}$ tours.`,
    lineText: 'les tours et la valeur finale',
    evidence: numbersOf(K.jusqua, [w1.turns, w1.last]),
  },
  [K.si]: {
    intro: 'Un « si » dans une boucle : il est testé à chaque tour.',
    prompt: `mettre x à ${W2.x} ; répéter ${W2.turns} fois [ajouter ${W2.d} à x ; si x > ${W2.top} alors mettre x à ${W2.x}]. Combien vaut x à la fin ? Combien de fois x a-t-il été remis à ${W2.x} ?`,
    template: ['x à la fin : ', { a: w2[0] }, ' ; remis à 1 : ', { a: w2[1] }, ' fois'],
    help: 'Suis x tour par tour : à chaque tour, ajoute 3, puis teste le « si ».',
    bravo: `$4 ; 7 ; 10 \\to 1 ; 4 ; 7 ; 10 \\to 1 ; 4$ : x vaut $${w2[0]}$, remis à $1$ deux fois.`,
    lineText: 'la valeur de x et les remises',
    evidence: numbersOf(K.si, w2),
  },
  [K.simul]: {
    intro: 'Une simulation qui compte : la probabilité, puis la fréquence.',
    prompt: `mettre c à 0 ; répéter ${W3.N} fois [si nombre aléatoire entre 1 et ${W3.m} ≤ ${W3.k} alors ajouter 1 à c]. Vers quelle valeur c tend-il à peu près ? Un essai donne c = ${W3.seen} : quelle est la fréquence observée, en pourcentage ?`,
    template: ['c vers ', { a: w3[0] }, ' ; fréquence : ', { a: w3[1] }, ' %'],
    help: 'La probabilité est le nombre d’issues favorables sur le nombre d’issues ; la fréquence, le compteur sur le nombre de tours, ici en pourcentage.',
    bravo: `$${W3.N} \\times \\dfrac{${W3.k}}{${W3.m}} = ${w3[0]}$ ; $${W3.seen} \\div ${W3.N} = ${t(exact(W3.seen / W3.N))}$, soit $${w3[1]}$ %.`,
    lineText: 'la valeur attendue et la fréquence',
    evidence: numbersOf(K.simul, w3),
  },
  [K.teste]: {
    intro: 'Tester sur un cas connu, puis corriger une seule instruction.',
    prompt: `Le panier contient ${W4.basket} balles. mettre b à ${W4.b} ; répéter jusqu’à b < 0 [lancer une balle ; ajouter −${W4.d} à b]. Combien de fois la machine lance-t-elle ? Avec « jusqu’à b = 0 », combien de fois ?`,
    template: ['avec b < 0 : ', { a: w4[0] }, ' ; avec b = 0 : ', { a: w4[1] }],
    help: 'Écris les valeurs de b : 30, 27, … Le tour où b vaut 0 lance-t-il encore ?',
    bravo: `Quand b vaut 0, « b < 0 » n’est pas vraie : $${w4[0]}$ lancers, le dernier à vide. Avec « b = 0 » : $${w4[1]}$.`,
    lineText: 'les deux conditions',
    evidence: numbersOf(K.teste, w4),
  },
});

// —— the exam sheet: the badminton club's shuttle machine ——
/** The heights climb by 1,5 m from 2 m and go back to 2 m past 6,5 m; 12 shuttles. */
export const SHUTTLE = { n: 12, h: 2, dh: 1.5, top: 6.5, m: 4, many: 2000, odd: 1, odd2: 2 };
const heights = (() => {
  const out = [];
  let h = SHUTTLE.h;
  for (let i = 0; i < SHUTTLE.n; i += 1) {
    out.push(h);
    h = exact(h + SHUTTLE.dh);
    if (h > SHUTTLE.top) h = SHUTTLE.h;
  }
  return out;
})();
const firstBack = heights.indexOf(SHUTTLE.h, 1) + 1;
const atTop = heights.filter((h) => h === SHUTTLE.top).length;
const aboutHigh = SHUTTLE.many / SHUTTLE.m;
const oddRun = upTo(SHUTTLE.odd, SHUTTLE.odd2, SHUTTLE.n).turns;
export const BREVET = typeset({
  title: 'Le lance-volants du badminton',
  statement: `Le club de badminton programme son lance-volants : mettre n à 0 ; mettre h à 2 ; répéter jusqu’à n = ${SHUTTLE.n} [lancer un volant à la hauteur h ; ajouter 1 à n ; ajouter 1,5 à h ; si h > 6,5 alors mettre h à 2]. Les hauteurs sont en mètres.`,
  parts: [
    {
      key: K.jusqua,
      q: 'Combien de volants la machine lance-t-elle ?',
      template: ['volants : ', { a: SHUTTLE.n }],
      help: 'n compte les volants ; la boucle s’arrête dès que n vaut 12.',
      ok: `n vaut $1, 2, \\ldots, ${SHUTTLE.n}$ : la boucle s’arrête après $${SHUTTLE.n}$ volants.`,
      evidence: numbersOf(K.jusqua, [SHUTTLE.n]),
    },
    {
      key: K.si,
      q: 'Quel est le numéro du premier volant remis à 2 m ? Combien de volants partent à 6,5 m ?',
      template: ['volant n° ', { a: firstBack }, ' ; à 6,5 m : ', { a: atTop }],
      help: 'Écris les hauteurs : 2 ; 3,5 ; 5 ; 6,5 ; puis le « si » remet h à 2.',
      ok: `$2 ; 3{,}5 ; 5 ; 6{,}5$ puis de nouveau $2$ : le volant n° $${firstBack}$, et $${atTop}$ volants à $6{,}5$ m.`,
      evidence: numbersOf(K.si, [firstBack, atTop]),
    },
    {
      key: K.simul,
      q: `L’entraîneur veut des volants au hasard : si nombre aléatoire entre 1 et ${SHUTTLE.m} = 1, le volant part haut. Sur ${grouped(SHUTTLE.many)} volants, combien partent hauts, à peu près ?`,
      template: ['environ ', { a: aboutHigh }],
      help: 'Une issue sur quatre : la fréquence se rapproche de la probabilité.',
      ok: `$${String(SHUTTLE.many).replace(/\B(?=(\d{3})+$)/g, '\\,')} \\times \\dfrac{1}{${SHUTTLE.m}} = ${aboutHigh}$.`,
      evidence: numbersOf(K.simul, [aboutHigh]),
    },
    {
      key: K.teste,
      q: `Un élève écrit « mettre n à ${SHUTTLE.odd} » et « ajouter ${SHUTTLE.odd2} à n » : n vaut 1, 3, 5… et la boucle ne s’arrête plus. Il corrige la condition en « n > ${SHUTTLE.n} ». Combien de volants partent alors ?`,
      template: ['volants : ', { a: oddRun }],
      help: 'Écris les valeurs de n jusqu’à la première qui dépasse 12.',
      ok: `$1 ; 3 ; 5 ; 7 ; 9 ; 11$ font un tour, $13 > ${SHUTTLE.n}$ arrête : $${oddRun}$ volants.`,
      evidence: numbersOf(K.teste, [oddRun]),
    },
  ],
});

// —— the warm-up road ——
export const SKILLS = typeset({
  variable: {
    name: 'Suivre une variable',
    recall: 'Une variable garde un nombre : « ajouter 3 à x » remplace x par x + 3.',
    ex: 'mettre x à 5 ; ajouter 3 à x : x vaut 8.',
    more: [
      {
        q: 'mettre a à 9 ; ajouter −4 à a : a vaut',
        o: ['$5$', '$13$', '$-4$'],
        a: 0,
        why: '$9 - 4 = 5$.',
      },
      {
        q: 'mettre a à 2 ; répéter 3 fois [ajouter 5 à a] : a vaut',
        o: ['$17$', '$7$', '$15$'],
        a: 0,
        why: '$2 + 3 \\times 5 = 17$.',
      },
    ],
  },
  comparer: {
    name: 'Une comparaison vraie ou non',
    recall: '« 7 < 7 » n’est pas vraie ; « 7 ≤ 7 » l’est. « = » n’est vraie que pour la valeur exacte.',
    ex: 'Pour x = 4 : « x > 3 » est vraie, « x = 3 » ne l’est pas.',
    more: [
      {
        q: 'Pour b = 0, « b < 0 » est',
        o: ['pas vraie', 'vraie', 'impossible à dire'],
        a: 0,
        why: '$0$ n’est pas strictement inférieur à $0$.',
      },
      {
        q: 'Pour n = 6, « n ≤ 6 » est',
        o: ['vraie', 'pas vraie', 'impossible à dire'],
        a: 0,
        why: '« ≤ » accepte l’égalité.',
      },
    ],
  },
  frequence: {
    name: 'Fréquence et probabilité',
    recall: 'La fréquence est le nombre de fois où l’issue arrive, divisé par le nombre d’essais.',
    ex: '18 fois pile sur 40 lancers : $18 \\div 40 = 0{,}45$.',
    more: [
      {
        q: 'Un dé équilibré : la probabilité d’obtenir 5 est',
        o: ['$\\dfrac{1}{6}$', '$\\dfrac{5}{6}$', '$5$'],
        a: 0,
        why: 'Une issue favorable sur six.',
      },
      {
        q: '12 succès sur 60 essais : la fréquence est',
        o: ['$0{,}2$', '$5$', '$0{,}12$'],
        a: 0,
        why: '$12 \\div 60 = 0{,}2$.',
      },
    ],
  },
});
const QUESTIONS = [
  {
    skill: 'variable',
    q: 'mettre s à 14 ; ajouter 6 à s : s vaut…',
    o: ['$20$', '$6$', '$14$'],
    a: 0,
    why: '$14 + 6 = 20$.',
  },
  {
    skill: 'variable',
    q: 'mettre s à 1 ; répéter 4 fois [ajouter 2 à s] : s vaut…',
    o: ['$9$', '$7$', '$3$'],
    a: 0,
    why: '$1 + 4 \\times 2 = 9$.',
  },
  {
    skill: 'comparer',
    q: 'Pour v = 12, la condition « v > 12 » est…',
    o: ['pas vraie', 'vraie', 'impossible à dire'],
    a: 0,
    why: '$12$ n’est pas strictement supérieur à $12$.',
  },
  {
    skill: 'comparer',
    q: 'v vaut 3, puis 6, puis 9. La condition « v = 7 » est vraie…',
    o: ['jamais', 'au deuxième tour', 'au troisième tour'],
    a: 0,
    why: 'v saute de $6$ à $9$ : il ne vaut jamais $7$.',
  },
  {
    skill: 'frequence',
    q: 'Une urne a 3 boules rouges et 7 boules bleues. La probabilité de tirer une rouge est…',
    o: ['$\\dfrac{3}{10}$', '$\\dfrac{3}{7}$', '$3$'],
    a: 0,
    why: 'Trois boules rouges sur dix boules.',
  },
  {
    skill: 'frequence',
    q: '27 succès sur 90 essais : la fréquence est…',
    o: ['$0{,}3$', '$0{,}27$', '$3$'],
    a: 0,
    why: '$27 \\div 90 = 0{,}3$.',
  },
];
const NO = [
  [
    null,
    'Seul le nombre ajouté a été gardé : s valait déjà 14.',
    'La valeur de départ n’a pas changé : « ajouter » la change.',
  ],
  [null, 'Il manque un tour : la boucle en fait quatre.', 'Un seul tour a été compté.'],
  [null, '« > » demande strictement plus grand.', 'v vaut 12 : on peut tester.'],
  [null, 'v vaut 6 au deuxième tour, pas 7.', 'v vaut 9 au troisième tour, pas 7.'],
  [null, 'Il faut compter toutes les boules, pas seulement les bleues.', 'Une probabilité est entre 0 et 1.'],
  [null, 'Le nombre de succès a été lu comme une fréquence.', 'La division a été faite à l’envers.'],
];
export const QUIZ = typeset(QUESTIONS.map((q, k) => ({ ...q, no: NO[k] })));

export const YARD = typeset({
  title: 'Boucles « jusqu’à » et conditions',
  tagline: 'une boucle qui s’arrête, des « si », une simulation, un programme testé',
  world: 'Le club de tennis',
  hello:
    'Ce samedi, le club de programmation aide le club de tennis : sa machine lance-balles et son tableau des scores se programment avec des blocs.',
  method:
    'La méthode : j’écris la suite des valeurs d’une variable ; je teste la condition avant chaque tour ; je place le « si » là où il doit être testé ; je compte avec un compteur mis à 0 avant la boucle ; je teste sur un cas connu et je change une seule instruction.',
  goals: [
    'utiliser une boucle « répéter jusqu’à »',
    'combiner des boucles et des instructions « si »',
    'simuler une expérience aléatoire et compter ses issues',
    'tester un programme et corriger une instruction',
  ],
  steps: [
    {
      id: 'warm',
      name: 'L’échauffement',
      icon: '⚡',
      module: 0,
      text: 'Six questions rapides : une variable, une comparaison, une fréquence.',
      bravo: 'Tout est prêt. La machine lance-balles attend.',
      quiz: { items: QUIZ, skills: SKILLS },
    },
    {
      id: 'k1',
      name: 'Le court n° 4',
      icon: '🗝',
      module: 1,
      key: {
        id: K.jusqua,
        name: 'la clé de la boucle « jusqu’à »',
        rule: 'la condition est testée avant chaque tour ;\nla boucle s’arrête dès qu’elle est vraie',
      },
      lesson: {
        blocks: [
          [
            'Définition',
            'La boucle *répéter jusqu’à condition* teste la condition AVANT chaque tour et s’arrête dès qu’elle est vraie.',
          ],
          [
            'Méthode',
            'Écris la suite des valeurs ; repère la première qui rend la condition vraie ; les tours sont ceux d’avant.',
          ],
          [
            'Remarque',
            'Une condition vraie au départ : aucun tour. Une condition jamais vraie : la boucle ne s’arrête pas.',
          ],
        ],
        example: 'La rampe : $37 ; 44 ; \\ldots ; 79$, puis $86 > 79$ arrête la boucle : $7$ balles.',
      },
      bravo: 'Le test avant chaque tour ; l’arrêt dès que la condition est vraie.',
    },
    {
      id: 'k2',
      name: 'La halle couverte',
      icon: '🗝',
      module: 2,
      key: {
        id: K.si,
        name: 'la clé du « si » dans la boucle',
        rule: 'un « si » dans une boucle est testé à chaque tour ;\nune boucle intérieure fait tous ses tours à chaque tour',
      },
      lesson: {
        blocks: [
          [
            'Définition',
            'Une *instruction conditionnelle* « si … alors … sinon … » choisit ce qui se fait selon la condition.',
          ],
          [
            'Méthode',
            'Dis ce qui se fait à chaque tour ; place le « si » là où il doit être testé ; suis une variable sur quelques tours.',
          ],
          ['Remarque', 'Un « si » placé après la boucle n’est testé qu’une seule fois.'],
        ],
        example: 'Le tableau : $0 \\to 15 \\to 30 \\to 40 \\to \\text{Jeu}$.',
      },
      bravo: 'Le « si » dans la boucle, testé à chaque tour.',
    },
    {
      id: 'k3',
      name: 'Le tournoi',
      icon: '🗝',
      module: 3,
      key: {
        id: K.simul,
        name: 'la clé du compteur',
        rule: 'un nombre aléatoire choisit l’issue ;\nle compteur, mis à 0 avant la boucle, augmente dans le « si »',
      },
      lesson: {
        blocks: [
          [
            'Définition',
            'Une *simulation* remplace l’expérience par un nombre aléatoire ; un *compteur* compte les issues.',
          ],
          [
            'Méthode',
            'Écris la condition qui a la bonne probabilité ; mets le compteur à 0 avant la boucle ; ajoute 1 dans le « si ».',
          ],
          ['Remarque', 'Sur beaucoup de tours, la fréquence se rapproche de la probabilité.'],
        ],
        example: '« nombre aléatoire entre 1 et 5 ≤ 2 » : probabilité $\\dfrac{2}{5} = 0{,}4$.',
      },
      bravo: 'Le compteur au bon endroit ; la fréquence près de la probabilité.',
    },
    {
      id: 'k4',
      name: 'L’atelier',
      icon: '🗝',
      module: 4,
      key: {
        id: K.teste,
        name: 'la clé de la trace',
        rule: 'tester sur un cas connu, suivre la trace ;\nchanger une seule instruction, puis retester',
      },
      lesson: {
        blocks: [
          [
            'Définition',
            'La *trace* d’un programme écrit, tour par tour, la valeur des variables et ce que fait la machine.',
          ],
          [
            'Méthode',
            'Choisis un cas au résultat connu ; déroule-le pas à pas ; change l’instruction de la première ligne qui s’écarte.',
          ],
          ['Remarque', 'Changer plusieurs instructions à la fois peut cacher l’erreur au lieu de la corriger.'],
        ],
        example: 'Le panier de 65 : $b = 0$, « b < 0 » n’est pas vraie, la machine lance à vide.',
      },
      bravo: 'Un cas connu, la trace, une seule instruction changée.',
    },
    {
      id: 'carnet',
      name: 'Le carnet',
      icon: '✍️',
      text: 'Quatre réponses à écrire, comme sur ta copie.',
      bravo: 'Sur le court ou sur ta copie : des boucles, des « si », des compteurs, une trace.',
      rounds: [
        () => written(WRITTEN[K.jusqua]),
        () => written(WRITTEN[K.si]),
        () => written(WRITTEN[K.simul]),
        () => written(WRITTEN[K.teste]),
      ],
    },
    {
      id: 'brevet',
      name: 'Le défi brevet',
      icon: '🎓',
      module: 6,
      text: 'Un problème comme sur le sujet : quatre questions qui s’enchaînent.',
      bravo: 'Une boucle « jusqu’à », un « si », une simulation, une correction : toute la leçon.',
      rounds: [() => brevet(BREVET)],
    },
    {
      id: 'fiche',
      name: 'La fiche',
      icon: '📄',
      module: 5,
      text: 'Ta page de révision : la boucle « jusqu’à », le « si », le compteur, la trace.',
      bravo: 'La fiche reste ouverte depuis la carte.',
      rounds: [
        () =>
          fiche(
            typeset({
              rules: [
                {
                  rule: 'la condition est testée avant chaque tour ; la boucle s’arrête dès qu’elle est vraie',
                  name: 'répéter jusqu’à',
                  ex: '$37 ; 44 ; \\ldots ; 79$ puis $86 > 79$',
                },
                {
                  rule: 'un « si » dans une boucle est testé à chaque tour',
                  name: 'boucles et « si »',
                  ex: '$0 \\to 15 \\to 30 \\to 40 \\to \\text{Jeu}$',
                },
                {
                  rule: 'compteur à 0 avant la boucle, ajouter 1 dans le « si »',
                  name: 'simuler et compter',
                  ex: '$\\dfrac{2}{5} = 0{,}4$',
                },
                {
                  rule: 'un cas connu, la trace, une seule instruction changée',
                  name: 'tester et corriger',
                  ex: '$b = 0$ : « b < 0 » n’est pas vraie',
                },
              ],
              example: [
                'le lance-volants : n va de 0 à 12',
                'les hauteurs $2 ; 3{,}5 ; 5 ; 6{,}5$ puis de nouveau $2$',
                'le « si » est testé à chaque volant',
              ],
              traps: [
                'Une condition « = » sur une valeur que la variable saute.',
                'Un « si » placé après la boucle.',
                'Un compteur remis à 0 dans la boucle, ou jamais.',
                'Changer plusieurs blocs à la fois.',
              ],
              words: [
                ['condition', 'une phrase vraie ou non, testée par la machine'],
                ['compteur', 'une variable qui augmente de 1 quand une issue arrive'],
                ['trace', 'le tableau des valeurs, tour par tour'],
              ],
            }),
          ),
      ],
    },
  ],
});
