/**
 * THE EXERCISE FAMILIES of lesson `mettre-un-probleme-en-equation` — compiled into the 50 sheets of
 * `content/practice/3e/mettre-un-probleme-en-equation/` by `npm run lesson:build -- mettre-un-probleme-en-equation
 * --only bank`. Every answer is COMPUTED from the case. An equation itself cannot be typed (no answer type takes « = »):
 * it is asked through its numbers, then its solution, then the answer to the problem's question.
 * No number of the lesson's game.
 */
import { affineAnswer, lin, num } from '../../../../../../../../../scripts/lib/lessonBuild.mjs';

const INT = 'Un nombre entier';
const REL = 'Un nombre entier, positif ou négatif';
const AFFINE = 'Une expression réduite, de la forme ax + b';
const NAME = { 2: 'le double', 3: 'le triple', 4: 'le quadruple', 5: 'cinq fois', 6: 'six fois' };
const of = (k) => (k < 5 ? 'de ' : '');
const par = (v) => (v < 0 ? `(${num(v)})` : String(v));

/** L1 — a phrase written with x, with and without brackets. */
const phrases = {
  title: 'Des mots aux lettres',
  tags: ['traduire', 'expression littérale'],
  point: 'P1',
  points: '03',
  minutes: 4,
  cases: [
    [3, 4],
    [2, 9],
    [5, 2],
    [4, 6],
    [6, 3],
  ],
  build: ([k, b]) => ({
    statement: 'Dans chaque question, $x$ désigne un nombre. On écrit la phrase avec $x$, puis on réduit.',
    questions: [
      {
        ask: `Écris : « ${NAME[k]} ${of(k)}$x$, augmenté de ${b} ».`,
        type: 'affine',
        answer: affineAnswer(k, b),
        format: AFFINE,
        look: 'Seul le nombre est multiplié ; on ajoute ensuite.',
        direction: `Multiplie $x$ par ${k}, puis ajoute ${b} au résultat.`,
        right: `C’est $${lin(k, b)}$ : pas de parenthèses, seul $x$ est multiplié.`,
        wrong: 'Lis la phrase dans l’ordre : on multiplie d’abord le nombre, on ajoute après.',
        lines: [`${NAME[k]} ${of(k)}$x$ : $${k}x$.`, `Augmenté de ${b} : $${lin(k, b)}$.`],
        result: lin(k, b),
        seconds: 45,
      },
      {
        ask: `Écris, puis développe : « ${NAME[k]} ${of(k)}la somme de $x$ et de ${b} ».`,
        type: 'affine',
        answer: affineAnswer(k, k * b),
        format: AFFINE,
        look: 'Toute la somme est multipliée : il faut des parenthèses.',
        direction: `Écris $${k}(x + ${b})$, puis distribue ${k} sur chaque terme.`,
        right: `$${k}(x + ${b}) = ${lin(k, k * b)}$.`,
        wrong: 'La somme entière est multipliée : place des parenthèses, puis développe.',
        lines: [`La somme de $x$ et de ${b} : $x + ${b}$.`, `$${k}(x + ${b}) = ${lin(k, k * b)}$.`],
        result: lin(k, k * b),
        seconds: 75,
      },
    ],
  }),
};

/** L1 — one operation on both members. */
const uneEtape = {
  title: 'Une seule opération',
  tags: ['résoudre', 'équation'],
  point: 'P2',
  points: '03',
  minutes: 4,
  cases: [
    [14, 31, 6, 54],
    [9, 40, 7, 63],
    [25, 52, 4, 48],
    [17, 60, 8, 72],
    [38, 75, 3, 51],
  ],
  build: ([a, b, k, m]) => ({
    statement: 'On résout chaque équation en faisant UNE opération sur les deux membres.',
    questions: [
      {
        ask: `Quelle est la solution de $x + ${a} = ${b}$ ?`,
        type: 'rational',
        answer: b - a,
        format: INT,
        look: `Pour faire disparaître $+ ${a}$, on retire ${a} aux deux membres.`,
        direction: `Calcule $${b} − ${a}$.`,
        right: `$x = ${b - a}$, car $${b - a} + ${a} = ${b}$.`,
        wrong: 'Retire le même nombre aux deux membres : à gauche il ne reste que $x$.',
        lines: [`$x + ${a} − ${a} = ${b} − ${a}$.`, `$x = ${b - a}$.`],
        seconds: 45,
      },
      {
        ask: `Quelle est la solution de $${k}x = ${m}$ ?`,
        type: 'rational',
        answer: m / k,
        format: INT,
        look: `$${k}x$ est le produit de ${k} par $x$ : on divise les deux membres par ${k}.`,
        direction: `Calcule $${m} \\div ${k}$.`,
        right: `$x = ${m / k}$, car $${k} \\times ${m / k} = ${m}$.`,
        wrong: 'Divise les deux membres par le nombre qui multiplie $x$.',
        lines: [`$${k}x \\div ${k} = ${m} \\div ${k}$.`, `$x = ${m / k}$.`],
        seconds: 45,
      },
    ],
  }),
};

/** L2 — ax + b = c in two steps. */
const deuxEtapes = {
  title: 'Deux opérations',
  tags: ['résoudre', 'équation'],
  point: 'P2',
  points: '03',
  minutes: 5,
  cases: [
    [3, 7, 9],
    [5, -4, 6],
    [4, 11, -2],
    [7, -9, 5],
    [6, 13, 4],
  ],
  build: ([a, b, s]) => {
    const c = a * s + b;
    const undo = b < 0 ? `ajoute ${-b}` : `retire ${b}`;
    return {
      statement: `On veut résoudre l’équation $${lin(a, b)} = ${num(c)}$.`,
      questions: [
        {
          ask: `On ${undo} aux deux membres. L’équation devient $${a}x = k$. Quel est le nombre $k$ ?`,
          type: 'rational',
          answer: c - b,
          format: REL,
          look: 'La même opération se fait sur le membre de droite.',
          direction: `Calcule $${num(c)} ${b < 0 ? '+' : '−'} ${Math.abs(b)}$.`,
          right: `$${a}x = ${num(c - b)}$.`,
          wrong: 'Ce que tu fais à gauche, fais-le aussi à droite.',
          lines: [
            `$${lin(a, b)} ${b < 0 ? '+' : '−'} ${Math.abs(b)} = ${num(c)} ${b < 0 ? '+' : '−'} ${Math.abs(b)}$.`,
            `$${a}x = ${num(c - b)}$.`,
          ],
          result: num(c - b),
          seconds: 60,
        },
        {
          ask: 'Quelle est la solution de l’équation ?',
          type: 'rational',
          answer: s,
          format: REL,
          look: `Il reste à diviser les deux membres par ${a}.`,
          direction: `Calcule $${num(c - b)} \\div ${a}$.`,
          right: `$x = ${num(s)}$ : on vérifie, $${a} \\times ${par(s)} ${b < 0 ? '−' : '+'} ${Math.abs(b)} = ${num(c)}$.`,
          wrong: 'Divise les deux membres par le nombre qui multiplie $x$.',
          lines: [`$x = ${num(c - b)} \\div ${a} = ${num(s)}$.`],
          result: num(s),
          seconds: 60,
        },
      ],
    };
  },
};

/** L2 — two values tested in both members. */
const tester = {
  title: 'Tester une valeur',
  tags: ['vérifier', 'solution'],
  point: 'P3',
  points: '03',
  minutes: 5,
  cases: [
    [4, 3, 2, 5, 3],
    [5, -2, 3, 4, 6],
    [3, 8, 1, 7, 2],
    [6, -5, 4, 3, 1],
    [7, 1, 5, 2, 4],
  ],
  build: ([a, b, c, s, t]) => {
    const d = (a - c) * s + b;
    const L = (v) => a * v + b,
      R = (v) => c * v + d;
    return {
      statement: `On considère l’équation $${lin(a, b)} = ${lin(c, d)}$. Deux élèves proposent ${t} et ${s}.`,
      questions: [
        {
          ask: `Calcule le membre de gauche pour $x = ${t}$.`,
          type: 'rational',
          answer: L(t),
          format: REL,
          look: `Remplace $x$ par ${t} dans $${lin(a, b)}$.`,
          direction: `Calcule $${a} \\times ${t}$, puis ${b < 0 ? 'retire' : 'ajoute'} ${Math.abs(b)}.`,
          right: `À gauche : ${num(L(t))}.`,
          wrong: 'Le produit d’abord, puis l’addition ou la soustraction.',
          lines: [`$${a} \\times ${t} ${b < 0 ? '−' : '+'} ${Math.abs(b)} = ${num(L(t))}$.`],
          result: num(L(t)),
          seconds: 45,
        },
        {
          ask: `Calcule le membre de droite pour $x = ${t}$.`,
          type: 'rational',
          answer: R(t),
          format: REL,
          look: `Remplace $x$ par ${t} dans $${lin(c, d)}$.`,
          direction: `Calcule $${c} \\times ${t}$, puis ${d < 0 ? 'retire' : 'ajoute'} ${Math.abs(d)}.`,
          right: `À droite : ${num(R(t))}. Les deux membres sont différents : ${t} n’est pas la solution.`,
          wrong: 'Le produit d’abord, puis l’addition ou la soustraction.',
          lines: [
            `$${c} \\times ${t} ${d < 0 ? '−' : '+'} ${Math.abs(d)} = ${num(R(t))}$.`,
            `${num(L(t))} et ${num(R(t))} : l’égalité n’est pas vraie pour $x = ${t}$.`,
          ],
          result: num(R(t)),
          seconds: 45,
        },
        {
          ask: `Pour $x = ${s}$, les deux membres donnent le même nombre. Lequel ?`,
          type: 'rational',
          answer: L(s),
          format: REL,
          look: `Remplace $x$ par ${s} dans l’un des deux membres, puis contrôle avec l’autre.`,
          direction: `Calcule $${a} \\times ${s} ${b < 0 ? '−' : '+'} ${Math.abs(b)}$.`,
          right: `${num(L(s))} des deux côtés : ${s} est la solution.`,
          wrong: 'Calcule chaque membre pour cette valeur : ils doivent être égaux.',
          lines: [
            `À gauche : $${a} \\times ${s} ${b < 0 ? '−' : '+'} ${Math.abs(b)} = ${num(L(s))}$.`,
            `À droite : $${c} \\times ${s} ${d < 0 ? '−' : '+'} ${Math.abs(d)} = ${num(R(s))}$.`,
          ],
          result: num(L(s)),
          seconds: 60,
        },
      ],
    };
  },
};

/** L3 — the unknown in both members. */
const deuxCotes = {
  title: 'L’inconnue des deux côtés',
  tags: ['résoudre', 'équation'],
  point: 'P2',
  points: '03',
  minutes: 6,
  brevet: 2,
  heading: 'Exercice',
  cases: [
    [7, 4, 3, 5],
    [9, -6, 4, 3],
    [6, 15, 2, -3],
    [8, -1, 5, 7],
    [5, 20, 3, -4],
  ],
  build: ([a, b, c, s]) => {
    const d = (a - c) * s + b;
    return {
      statement: `On veut résoudre l’équation $${lin(a, b)} = ${lin(c, d)}$.`,
      questions: [
        {
          ask: `On retire $${c}x$ aux deux membres, puis on ${b < 0 ? `ajoute ${-b}` : `retire ${b}`} aux deux membres. L’équation devient $${a - c}x = k$. Quel est le nombre $k$ ?`,
          type: 'rational',
          answer: d - b,
          format: REL,
          look: 'Les $x$ sont rassemblés à gauche, les nombres à droite.',
          direction: `Calcule $${num(d)} ${b < 0 ? '+' : '−'} ${Math.abs(b)}$.`,
          right: `$${a - c}x = ${num(d - b)}$.`,
          wrong: 'Chaque opération se fait sur les deux membres : suis ce que devient le membre de droite.',
          lines: [`On retire $${c}x$ : $${lin(a - c, b)} = ${num(d)}$.`, `Puis : $${a - c}x = ${num(d - b)}$.`],
          result: num(d - b),
          seconds: 120,
        },
        {
          ask: 'Quelle est la solution de l’équation ?',
          type: 'rational',
          answer: s,
          format: REL,
          look: `Il reste à diviser les deux membres par ${a - c}.`,
          direction: `Calcule $${num(d - b)} \\div ${a - c}$.`,
          right: `$x = ${num(s)}$.`,
          wrong: 'Divise les deux membres par le nombre qui multiplie $x$.',
          lines: [
            `$x = ${num(d - b)} \\div ${a - c} = ${num(s)}$.`,
            `Vérification : $${a} \\times ${par(s)} ${b < 0 ? '−' : '+'} ${Math.abs(b)} = ${num(a * s + b)}$ et $${c} \\times ${par(s)} ${d < 0 ? '−' : '+'} ${Math.abs(d)} = ${num(c * s + d)}$.`,
          ],
          result: num(s),
          seconds: 75,
        },
      ],
    };
  },
};

/** L3 — a sharing problem: x, k times x, a total. */
const partage = {
  title: 'Un partage inégal',
  tags: ['problème', 'mise en équation'],
  point: 'P1',
  points: '04',
  minutes: 7,
  brevet: 2,
  heading: 'Exercice',
  demand: 'transfer',
  cases: [
    ['Lou', 'Aya', 3, 13],
    ['Noé', 'Mia', 4, 17],
    ['Tim', 'Eva', 2, 26],
    ['Sam', 'Zoé', 5, 12],
    ['Léo', 'Ana', 3, 21],
  ],
  build: ([A, B, k, x0]) => {
    const total = (k + 1) * x0;
    return {
      statement: `${A} et ${B} se partagent ${total} cartes. ${B} en reçoit ${k} fois plus que ${A}. On appelle $x$ le nombre de cartes de ${A}.`,
      questions: [
        {
          ask: `Le nombre de cartes de ${B} s’écrit $kx$. Quel est le nombre $k$ ?`,
          type: 'rational',
          answer: k,
          format: INT,
          look: `${B} en a ${k} fois plus que ${A}.`,
          direction: `« ${k} fois plus » : on multiplie le nombre de cartes de ${A}.`,
          right: `${B} a $${k}x$ cartes.`,
          wrong: `Relis : combien de fois le nombre de cartes de ${A} ?`,
          lines: [`${A} : $x$ cartes. ${B} : $${k}x$ cartes.`],
          seconds: 45,
        },
        {
          ask: `L’équation du problème s’écrit $ax = ${total}$. Quel est le nombre $a$ ?`,
          type: 'rational',
          answer: k + 1,
          format: INT,
          look: 'À eux deux, ils ont toutes les cartes : on ajoute les deux parts.',
          direction: `Réduis $x + ${k}x$.`,
          right: `$x + ${k}x = ${k + 1}x$ : l’équation est $${k + 1}x = ${total}$.`,
          wrong: `N’oublie pas la part de ${A} : elle vaut une fois $x$.`,
          lines: [`$x + ${k}x = ${total}$.`, `$${k + 1}x = ${total}$.`],
          seconds: 90,
        },
        {
          ask: `Combien de cartes reçoit ${B} ?`,
          type: 'rational',
          answer: k * x0,
          format: 'Un nombre entier de cartes, sans unité',
          look: `Résous l’équation, puis reviens à la question : on demande la part de ${B}.`,
          direction: `Trouve $x$, puis multiplie-le par ${k}.`,
          right: `$x = ${x0}$ : ${A} a ${x0} cartes et ${B} en a ${k * x0}.`,
          wrong: `$x$ est la part de ${A} : la question porte sur celle de ${B}.`,
          lines: [
            `$x = ${total} \\div ${k + 1} = ${x0}$.`,
            `${B} : $${k} \\times ${x0} = ${k * x0}$ cartes.`,
            `Vérification : $${x0} + ${k * x0} = ${total}$.`,
          ],
          points: ['P3'],
          seconds: 120,
        },
      ],
    };
  },
};

/** L4 — brackets to expand first. */
const parentheses = {
  title: 'Une équation avec des parenthèses',
  tags: ['résoudre', 'développer'],
  point: 'P2',
  points: '04',
  minutes: 8,
  calculator: true,
  cases: [
    [3, 4, 1, 6],
    [2, -5, 5, 4],
    [4, 3, 2, -2],
    [5, -2, 2, 8],
    [3, 7, 6, -1],
  ],
  build: ([k, p, c, s]) => {
    const d = (k - c) * s + k * p;
    const inside = `x ${p < 0 ? '−' : '+'} ${Math.abs(p)}`;
    return {
      statement: `On veut résoudre l’équation $${k}(${inside}) = ${lin(c, d)}$.`,
      questions: [
        {
          ask: `Développe le membre de gauche, $${k}(${inside})$.`,
          type: 'affine',
          answer: affineAnswer(k, k * p),
          format: AFFINE,
          look: `Le ${k} multiplie chaque terme de la parenthèse.`,
          direction: `Calcule $${k} \\times x$ et $${k} \\times ${par(p)}$.`,
          right: `$${k}(${inside}) = ${lin(k, k * p)}$.`,
          wrong: 'Distribue le facteur sur les deux termes de la parenthèse.',
          lines: [
            `$${k}(${inside}) = ${k} \\times x ${p < 0 ? '−' : '+'} ${k} \\times ${Math.abs(p)} = ${lin(k, k * p)}$.`,
          ],
          result: lin(k, k * p),
          seconds: 90,
        },
        {
          ask: 'Quelle est la solution de l’équation ?',
          type: 'rational',
          answer: s,
          format: REL,
          look: `L’équation est devenue $${lin(k, k * p)} = ${lin(c, d)}$.`,
          direction: 'Rassemble les $x$ dans un membre, les nombres dans l’autre, puis divise.',
          right: `$x = ${num(s)}$.`,
          wrong: 'Fais la même opération sur les deux membres, une ligne par opération.',
          lines: [`$${lin(k, k * p)} = ${lin(c, d)}$.`, `$${lin(k - c, 0)} = ${num(d - k * p)}$.`, `$x = ${num(s)}$.`],
          result: num(s),
          seconds: 180,
        },
      ],
    };
  },
};

/** L4 — a rectangle whose perimeter is known. */
const rectangle = {
  title: 'Un rectangle et son périmètre',
  tags: ['problème', 'périmètre', 'mise en équation'],
  point: 'P1',
  points: '04',
  minutes: 8,
  calculator: true,
  demand: 'transfer',
  cases: [
    [5, 9],
    [8, 12],
    [3, 16],
    [12, 7],
    [6, 21],
  ],
  build: ([e, x0]) => {
    const P = 4 * x0 + 2 * e;
    return {
      statement: `Un terrain rectangulaire a une longueur qui dépasse sa largeur de ${e} m. Son périmètre est ${P} m. On appelle $x$ sa largeur, en mètres.`,
      questions: [
        {
          ask: 'Écris le périmètre du terrain avec $x$, sous forme réduite.',
          type: 'affine',
          answer: affineAnswer(4, 2 * e),
          format: AFFINE,
          look: `La longueur s’écrit $x + ${e}$ ; le périmètre compte deux largeurs et deux longueurs.`,
          direction: `Réduis $2x + 2(x + ${e})$.`,
          right: `Le périmètre vaut $${lin(4, 2 * e)}$.`,
          wrong: 'Deux largeurs et deux longueurs : développe, puis regroupe les $x$.',
          lines: [`$2x + 2(x + ${e}) = 2x + 2x + ${2 * e} = ${lin(4, 2 * e)}$.`],
          result: lin(4, 2 * e),
          seconds: 120,
        },
        {
          ask: 'Quelle est la largeur du terrain, en mètres ?',
          type: 'rational',
          answer: x0,
          format: 'Un nombre entier, sans unité',
          look: `Le périmètre vaut ${P} : c’est l’équation.`,
          direction: `Résous $${lin(4, 2 * e)} = ${P}$.`,
          right: `$x = ${x0}$ : la largeur mesure ${x0} m.`,
          wrong: `Retire ${2 * e} aux deux membres, puis divise par 4.`,
          lines: [`$${lin(4, 2 * e)} = ${P}$.`, `$4x = ${P - 2 * e}$.`, `$x = ${x0}$.`],
          points: ['P2'],
          seconds: 120,
        },
        {
          ask: 'Quelle est l’aire du terrain, en mètres carrés ?',
          type: 'rational',
          answer: x0 * (x0 + e),
          format: 'Un nombre entier, sans unité',
          look: 'L’aire est le produit de la largeur par la longueur.',
          direction: `La longueur mesure $${x0} + ${e}$ mètres.`,
          right: `Le terrain mesure ${x0} m sur ${x0 + e} m : son aire est ${x0 * (x0 + e)} m².`,
          wrong: 'Calcule d’abord la longueur, puis multiplie par la largeur.',
          lines: [
            `Longueur : $${x0} + ${e} = ${x0 + e}$ m.`,
            `Aire : $${x0} \\times ${x0 + e} = ${x0 * (x0 + e)}$ m².`,
          ],
          points: ['P3'],
          seconds: 90,
        },
      ],
    };
  },
};

/** L5 — two prices, brevet style. */
const tarifs = {
  title: 'Deux formules de prix',
  tags: ['problème', 'tarifs', 'brevet'],
  point: 'P1',
  points: '05',
  minutes: 10,
  calculator: true,
  demand: 'transfer',
  cases: [
    ['une salle de sport', 'séance', 11, 45, 6, 15],
    ['une patinoire', 'entrée', 7, 36, 3, 12],
    ['un mur d’escalade', 'séance', 13, 56, 6, 5],
    ['un bowling', 'partie', 9, 42, 2, 10],
    ['une médiathèque', 'emprunt', 4, 27, 1, 14],
  ],
  build: ([place, unit, a, card, b, n]) => {
    const x0 = card / (a - b);
    const [pa, pb] = [a * n, b * n + card];
    return {
      statement: `Dans ${place}, on peut payer ${a} € par ${unit}. On peut aussi acheter une carte à ${card} €, puis payer ${b} € par ${unit}. On appelle $x$ le nombre de ${unit}s.`,
      questions: [
        {
          ask: 'Écris, avec $x$, le prix payé avec la carte.',
          type: 'affine',
          answer: affineAnswer(b, card),
          format: AFFINE,
          look: 'La carte est payée une seule fois.',
          direction: `Chaque ${unit} coûte ${b} € : ajoute le prix de la carte.`,
          right: `Avec la carte : $${lin(b, card)}$.`,
          wrong: `La carte ne se paie qu’une fois ; chaque ${unit} coûte ensuite ${b} €.`,
          lines: [`$x$ ${unit}s à ${b} € : $${b}x$.`, `Avec la carte : $${lin(b, card)}$.`],
          result: lin(b, card),
          seconds: 90,
        },
        {
          ask: `Pour combien de ${unit}s les deux formules coûtent-elles le même prix ?`,
          type: 'rational',
          answer: x0,
          format: INT,
          look: `Sans carte, le prix est $${a}x$ : écris que les deux prix sont égaux.`,
          direction: `Résous $${a}x = ${lin(b, card)}$.`,
          right: `$${a - b}x = ${card}$, donc $x = ${x0}$.`,
          wrong: `Retire $${b}x$ aux deux membres, puis divise.`,
          lines: [`$${a}x = ${lin(b, card)}$.`, `$${a - b}x = ${card}$.`, `$x = ${x0}$.`],
          points: ['P2'],
          seconds: 150,
        },
        {
          ask: `Quel est alors ce prix, en euros ?`,
          type: 'rational',
          answer: a * x0,
          format: 'Un nombre entier, sans unité',
          look: 'Remplace $x$ par la solution dans l’une des deux formules.',
          direction: `Calcule $${a} \\times ${x0}$, puis contrôle avec l’autre formule.`,
          right: `${a * x0} € avec chaque formule : la solution est vérifiée.`,
          wrong: 'Les deux formules doivent donner le même prix pour la solution trouvée.',
          lines: [`$${a} \\times ${x0} = ${a * x0}$.`, `$${b} \\times ${x0} + ${card} = ${b * x0 + card}$.`],
          points: ['P3'],
          seconds: 90,
        },
        {
          ask: `Pour ${n} ${unit}s, combien d’euros économise-t-on en choisissant la formule la moins chère ?`,
          type: 'rational',
          answer: Math.abs(pa - pb),
          format: 'Un nombre entier, sans unité',
          look: `Calcule le prix de ${n} ${unit}s avec chaque formule.`,
          direction: 'Compare les deux prix, puis calcule leur différence.',
          right: `${pa} € sans carte, ${pb} € avec : ${pa < pb ? 'sans la carte' : 'avec la carte'}, on économise ${Math.abs(pa - pb)} €.`,
          wrong: 'Calcule les deux prix séparément, puis soustrais le plus petit du plus grand.',
          lines: [
            `Sans carte : $${a} \\times ${n} = ${pa}$ €.`,
            `Avec la carte : $${b} \\times ${n} + ${card} = ${pb}$ €.`,
            `Différence : ${Math.abs(pa - pb)} €.`,
          ],
          points: ['P3'],
          seconds: 150,
        },
      ],
    };
  },
};

/** L5 — two calculation programs that give the same result for one number. */
const programmes = {
  title: 'Deux programmes, un même résultat',
  tags: ['programme de calcul', 'équation', 'brevet'],
  point: 'P2',
  points: '05',
  minutes: 10,
  calculator: true,
  demand: 'transfer',
  cases: [
    [5, 3, 2, -4],
    [4, -7, 6, 3],
    [7, 2, 3, -5],
    [3, 8, 5, 6],
    [6, -1, 2, -3],
  ],
  build: ([a, p, c, s]) => {
    const q = (a * (s + p)) / 1 - c * s; // a(x + p) = cx + q
    return {
      statement: `Programme A : choisir un nombre ; lui ${p < 0 ? `soustraire ${-p}` : `ajouter ${p}`} ; multiplier le résultat par ${a}. Programme B : choisir un nombre ; le multiplier par ${c} ; ${q < 0 ? `soustraire ${-q}` : `ajouter ${q}`}.`,
      questions: [
        {
          ask: 'On choisit $x$. Écris le résultat du programme A, développé et réduit.',
          type: 'affine',
          answer: affineAnswer(a, a * p),
          format: AFFINE,
          look: 'La première opération porte sur $x$ ; son résultat entier est multiplié.',
          direction: `Écris $${a}(x ${p < 0 ? '−' : '+'} ${Math.abs(p)})$, puis développe.`,
          right: `Le programme A donne $${lin(a, a * p)}$.`,
          wrong: 'Place des parenthèses autour du premier résultat avant de multiplier.',
          lines: [`$${a}(x ${p < 0 ? '−' : '+'} ${Math.abs(p)}) = ${lin(a, a * p)}$.`],
          result: lin(a, a * p),
          points: ['P1'],
          seconds: 120,
        },
        {
          ask: 'Pour quel nombre de départ les deux programmes donnent-ils le même résultat ?',
          type: 'rational',
          answer: s,
          format: REL,
          look: `Le programme B donne $${lin(c, q)}$ : écris que les deux résultats sont égaux.`,
          direction: `Résous $${lin(a, a * p)} = ${lin(c, q)}$.`,
          right: `$x = ${num(s)}$.`,
          wrong: 'Rassemble les $x$ dans un membre et les nombres dans l’autre.',
          lines: [`$${lin(a, a * p)} = ${lin(c, q)}$.`, `$${lin(a - c, 0)} = ${num(q - a * p)}$.`, `$x = ${num(s)}$.`],
          result: num(s),
          seconds: 210,
        },
        {
          ask: 'Quel est ce résultat commun ?',
          type: 'rational',
          answer: c * s + q,
          format: REL,
          look: 'Remplace $x$ par la solution dans l’un des deux programmes.',
          direction: `Calcule $${c} \\times ${par(s)} ${q < 0 ? '−' : '+'} ${Math.abs(q)}$, puis contrôle avec le programme A.`,
          right: `Les deux programmes donnent ${num(c * s + q)}.`,
          wrong: 'Fais passer la solution dans chaque programme : les deux résultats doivent être égaux.',
          lines: [
            `Programme B : $${c} \\times ${par(s)} ${q < 0 ? '−' : '+'} ${Math.abs(q)} = ${num(c * s + q)}$.`,
            `Programme A : $${a} \\times ${par(s + p)} = ${num(a * (s + p))}$.`,
          ],
          result: num(c * s + q),
          points: ['P3'],
          seconds: 120,
        },
      ],
    };
  },
};

export default {
  levels: {
    1: [phrases, uneEtape],
    2: [deuxEtapes, tester],
    3: [deuxCotes, partage],
    4: [parentheses, rectangle],
    5: [tarifs, programmes],
  },
};
