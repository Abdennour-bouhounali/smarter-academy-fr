/**
 * THE EXERCISE FAMILIES of lesson `modeliser-avec-une-fonction` — compiled into the 50 sheets of
 * `content/practice/3e/modeliser-avec-une-fonction/` by `npm run lesson:build -- modeliser-avec-une-fonction --only bank`.
 * Every answer is COMPUTED from the case. Everyday situations (rentals, clubs, tanks, a rectangle of fixed perimeter);
 * no tariff of the lesson's game (the two taxis, Léa's scale).
 */
import { lin } from '../../../../../../../../../scripts/lib/lessonBuild.mjs';

const INT = 'Un nombre entier';
const at = (a, b, x) => a * x + b;
/** A table of values as KaTeX. */
const tableTex = (name, xs, ys) =>
  `$\\begin{array}{|c|${'c|'.repeat(xs.length)}}\\hline x & ${xs.join(' & ')} \\\\ \\hline ${name}(x) & ${ys.join(
    ' & ',
  )} \\\\ \\hline\\end{array}$`;
const q = (o) => ({ type: 'rational', format: INT, seconds: 60, ...o });

/** L1 — a tariff in words: its two numbers, then a price. */
const tarif = {
  title: 'Du tarif à la formule',
  tags: ['fonction', 'modéliser', 'formule'],
  point: 'P1',
  points: '02',
  minutes: 3,
  cases: [
    ['Un loueur de trottinettes demande $B$ € pour le casque, puis $A$ € par heure.', 'heures', 5, 4, 3],
    ['Un parking demande $B$ € à l’entrée, puis $A$ € par heure.', 'heures', 2, 3, 6],
    ['Un photographe demande $B$ € de déplacement, puis $A$ € par photo imprimée.', 'photos', 3, 12, 8],
    ['Une patinoire demande $B$ € pour les patins, puis $A$ € par heure sur la glace.', 'heures', 6, 5, 2],
    ['Un livreur demande $B$ € par commande, puis $A$ € par kilomètre.', 'kilomètres', 2, 7, 9],
  ],
  build: ([text, unit, a, b, n]) => ({
    statement: `${text.replace('$B$', `$${b}$`).replace('$A$', `$${a}$`)} On note $p(x)$ le prix, en euros, pour $x$ ${unit}, et on l’écrit $p(x) = ax + b$.`,
    questions: [
      q({
        ask: 'Quel nombre multiplie $x$ dans la formule ?',
        answer: a,
        look: 'Cherche ce qui est payé à chaque fois, et ce qui est payé une seule fois.',
        direction: 'Le nombre qui multiplie $x$ est le prix payé à chaque unité.',
        right: `$${a}$ € sont payés à chaque fois : $p(x) = ${lin(a, b)}$.`,
        wrong: 'Ce qui est payé une seule fois ne multiplie pas $x$.',
        lines: [`À chaque fois : $${a}$ €. Une seule fois : $${b}$ €.`, `$p(x) = ${lin(a, b)}$`],
        seconds: 45,
      }),
      q({
        ask: `Combien paie-t-on, en euros, pour $${n}$ ${unit} ?`,
        answer: at(a, b, n),
        look: `On calcule l’image de $${n}$ par $p$.`,
        direction: `Remplace $x$ par $${n}$ dans $${lin(a, b)}$.`,
        right: `$p(${n}) = ${a} \\times ${n} + ${b} = ${at(a, b, n)}$.`,
        wrong: 'La multiplication d’abord, puis on ajoute ce qui est payé une seule fois.',
        lines: [`$p(${n}) = ${a} \\times ${n} + ${b}$`, `$p(${n}) = ${at(a, b, n)}$`],
        result: String(at(a, b, n)),
      }),
    ],
  }),
};

/** L1 — a proportional situation: x ↦ ax, both ways. */
const proportionnel = {
  title: 'Un prix proportionnel',
  tags: ['fonction', 'modéliser', 'proportionnalité'],
  point: 'P1',
  points: '02',
  minutes: 3,
  cases: [
    ['Des cerises coûtent $A$ € le kilo.', 'kg', 6, 4, 42],
    ['Une imprimerie demande $A$ € par affiche.', 'affiches', 3, 15, 72],
    ['Un pompiste vend le litre de carburant $A$ €.', 'litres', 2, 35, 90],
    ['Un fromager vend sa tomme $A$ € les cent grammes.', 'portions de cent grammes', 4, 6, 52],
    ['Un forain vend le tour de manège $A$ €.', 'tours', 5, 7, 60],
  ],
  build: ([text, unit, a, n, total]) => ({
    statement: `${text.replace('$A$', `$${a}$`)} On note $p(x)$ le prix, en euros, de $x$ ${unit} : $p(x) = ${a}x$.`,
    questions: [
      q({
        ask: `Combien paie-t-on, en euros, pour $${n}$ ${unit} ?`,
        answer: a * n,
        look: 'Rien n’est payé une seule fois : le prix est proportionnel.',
        direction: `Multiplie $${n}$ par $${a}$.`,
        right: `$p(${n}) = ${a} \\times ${n} = ${a * n}$.`,
        wrong: 'Dans $ax$, le nombre $a$ multiplie $x$.',
        lines: [`$p(${n}) = ${a} \\times ${n} = ${a * n}$`],
        seconds: 45,
      }),
      q({
        ask: `On a payé $${total}$ €. Pour combien de ${unit} ?`,
        answer: total / a,
        look: `On cherche l’antécédent de $${total}$ : on résout $${a}x = ${total}$.`,
        direction: `Divise $${total}$ par $${a}$.`,
        right: `$x = ${total} \\div ${a} = ${total / a}$.`,
        wrong: 'Vérifie en recalculant le prix avec ta réponse.',
        lines: [`$${a}x = ${total}$`, `$x = ${total / a}$`],
        result: String(total / a),
      }),
    ],
  }),
};

/** L2 — an affine tariff: two images. */
const images = {
  title: 'Calculer avec la formule',
  tags: ['fonction', 'affine', 'image'],
  point: 'P1',
  points: '02',
  minutes: 3,
  cases: [
    ['c', 'le coût, en euros, de $x$ heures de cours de guitare', 18, 25, 4, 10],
    ['m', 'la masse, en grammes, d’un pot rempli de $x$ cuillères de confiture', 20, 180, 6, 15],
    ['h', 'la hauteur, en centimètres, d’une pile de $x$ chaises', 8, 90, 5, 12],
    ['d', 'la durée, en minutes, d’un trajet avec $x$ arrêts', 3, 14, 7, 11],
    ['v', 'le volume, en litres, d’un bassin au bout de $x$ minutes', 12, 60, 5, 20],
  ],
  build: ([f, what, a, b, n, m]) => ({
    statement: `La fonction $${f}$ donne ${what} : $${f}(x) = ${lin(a, b)}$.`,
    questions: [n, m].map((x) =>
      q({
        ask: `Calcule $${f}(${x})$.`,
        answer: at(a, b, x),
        look: `On remplace $x$ par $${x}$.`,
        direction: 'La multiplication d’abord, puis l’addition.',
        right: `$${f}(${x}) = ${a} \\times ${x} + ${b} = ${at(a, b, x)}$.`,
        wrong: `Dans $${lin(a, b)}$, seul $x$ est multiplié par $${a}$.`,
        lines: [`$${f}(${x}) = ${a} \\times ${x} + ${b}$`, `$${f}(${x}) = ${at(a, b, x)}$`],
        result: String(at(a, b, x)),
      }),
    ),
  }),
};

/** L2 — the x that gives a value, in two answers. */
const antecedent = {
  title: 'Retrouver la valeur de départ',
  tags: ['fonction', 'affine', 'antécédent', 'équation'],
  point: 'P3',
  points: '02',
  minutes: 4,
  cases: [
    ['Un loueur de barques demande $B$ € pour les gilets, puis $A$ € par heure.', 'heures', 9, 6, 7],
    ['Une salle d’escalade demande $B$ € pour les chaussons, puis $A$ € par heure.', 'heures', 7, 4, 6],
    ['Un taxi-vélo demande $B$ € de prise en charge, puis $A$ € par kilomètre.', 'kilomètres', 4, 3, 13],
    ['Un électricien demande $B$ € de déplacement, puis $A$ € par heure.', 'heures', 35, 20, 4],
    ['Un site demande $B$ € de livraison, puis $A$ € par livre.', 'livres', 8, 5, 9],
  ],
  build: ([text, unit, a, b, x]) => {
    const c = at(a, b, x);
    return {
      statement: `${text.replace('$B$', `$${b}$`).replace('$A$', `$${a}$`)} Le prix pour $x$ ${unit} est $p(x) = ${lin(a, b)}$. On a payé $${c}$ €.`,
      questions: [
        q({
          ask: `On résout $${lin(a, b)} = ${c}$. Combien vaut $${a}x$ ?`,
          answer: c - b,
          look: 'On défait d’abord la dernière opération : l’addition.',
          direction: `Retire $${b}$ aux deux membres.`,
          right: `$${a}x = ${c} - ${b} = ${c - b}$.`,
          wrong: 'Retire aux deux membres ce qui est payé une seule fois.',
          lines: [`$${lin(a, b)} = ${c}$`, `$${a}x = ${c - b}$`],
          result: String(c - b),
        }),
        q({
          ask: `Pour combien de ${unit} a-t-on payé $${c}$ € ?`,
          answer: x,
          look: `Il reste à défaire la multiplication par $${a}$.`,
          direction: `Divise $${c - b}$ par $${a}$.`,
          right: `$x = ${c - b} \\div ${a} = ${x}$, et $p(${x}) = ${c}$.`,
          wrong: 'Vérifie en calculant le prix avec ta réponse.',
          lines: [`$${a}x = ${c - b}$`, `$x = ${x}$`, `Vérification : $${a} \\times ${x} + ${b} = ${c}$.`],
          result: String(x),
        }),
      ],
    };
  },
};

/** L3 — a card or no card: where the two prices are equal. */
const memePrix = {
  title: 'Le même prix',
  tags: ['fonction', 'comparer', 'équation'],
  point: 'P2',
  points: '02',
  minutes: 4,
  cases: [
    ['Une piscine', 'entrées', 6, 2, 28],
    ['Un cinéma', 'séances', 9, 5, 32],
    ['Une salle de jeux', 'parties', 8, 3, 45],
    ['Un mur d’escalade', 'séances', 11, 6, 40],
    ['Un bowling', 'parties', 7, 4, 27],
  ],
  build: ([place, unit, a1, a2, card]) => {
    const x = card / (a1 - a2);
    return {
      statement: `${place} propose deux formules. Sans carte : $${a1}$ € à chaque fois. Avec la carte à $${card}$ € : $${a2}$ € à chaque fois. Pour $x$ ${unit}, on paie $f(x) = ${a1}x$ sans carte et $g(x) = ${lin(a2, card)}$ avec la carte.`,
      questions: [
        q({
          ask: `Pour combien de ${unit} les deux formules coûtent-elles le même prix ?`,
          answer: x,
          look: `Les deux prix sont égaux quand $${a1}x = ${lin(a2, card)}$.`,
          direction: `Retire $${a2}x$ aux deux membres, puis divise.`,
          right: `$${a1 - a2}x = ${card}$, donc $x = ${x}$.`,
          wrong: 'Teste ta valeur dans les deux formules : les deux prix doivent être égaux.',
          lines: [`$${a1}x = ${lin(a2, card)}$`, `$${a1 - a2}x = ${card}$`, `$x = ${x}$`],
          result: String(x),
          seconds: 90,
        }),
        q({
          ask: 'Quel est alors ce prix, en euros ?',
          answer: a1 * x,
          look: 'On calcule l’image de la valeur trouvée par l’une des deux fonctions.',
          direction: `Calcule $f(${x})$.`,
          right: `$f(${x}) = ${a1} \\times ${x} = ${a1 * x}$ et $g(${x}) = ${a2} \\times ${x} + ${card} = ${a1 * x}$.`,
          wrong: 'Les deux formules doivent donner le même résultat.',
          lines: [`$f(${x}) = ${a1 * x}$`, `$g(${x}) = ${at(a2, card, x)}$`],
          result: String(a1 * x),
        }),
      ],
    };
  },
};

/** L3 — two prices for one number: which is cheaper, and by how much. */
const ecart = {
  title: 'La formule la moins chère',
  tags: ['fonction', 'comparer', 'image'],
  point: 'P2',
  points: '02',
  minutes: 4,
  cases: [
    ['Un club de tennis', 'heures', 12, 7, 40, 5],
    ['Une ludothèque', 'jeux empruntés', 4, 1, 21, 10],
    ['Un parc de trampolines', 'séances', 10, 6, 30, 12],
    ['Une salle de musique', 'répétitions', 15, 9, 50, 6],
    ['Un loueur de kayaks', 'sorties', 14, 8, 45, 9],
  ],
  build: ([place, unit, a1, a2, card, n]) => {
    const [pa, pb] = [a1 * n, at(a2, card, n)];
    return {
      statement: `${place} propose deux formules. A : $${a1}$ € à chaque fois, soit $f(x) = ${a1}x$. B : $${card}$ € d’abonnement, puis $${a2}$ € à chaque fois, soit $g(x) = ${lin(a2, card)}$. On compare pour $${n}$ ${unit}.`,
      questions: [
        q({
          ask: `Combien coûte la formule B pour $${n}$ ${unit} ?`,
          answer: pb,
          look: `On calcule $g(${n})$.`,
          direction: `Remplace $x$ par $${n}$ dans $${lin(a2, card)}$.`,
          right: `$g(${n}) = ${a2} \\times ${n} + ${card} = ${pb}$.`,
          wrong: 'L’abonnement ne se paie qu’une fois.',
          lines: [`$g(${n}) = ${a2} \\times ${n} + ${card} = ${pb}$`],
          result: String(pb),
        }),
        q({
          ask: 'De combien d’euros la formule la moins chère est-elle en dessous de l’autre ?',
          answer: Math.abs(pa - pb),
          look: `On calcule aussi $f(${n})$, puis on compare.`,
          direction: 'Soustrais le plus petit prix du plus grand.',
          right: `$f(${n}) = ${pa}$ et $g(${n}) = ${pb}$ : l’écart est de $${Math.abs(pa - pb)}$ €, la formule ${pa < pb ? 'A' : 'B'} est la moins chère.`,
          wrong: 'Calcule les deux prix avant de comparer.',
          lines: [`$f(${n}) = ${a1} \\times ${n} = ${pa}$`, `$g(${n}) = ${pb}$`, `Écart : $${Math.abs(pa - pb)}$ €.`],
          result: String(Math.abs(pa - pb)),
          seconds: 75,
        }),
      ],
    };
  },
};

/** L4 — two affine tariffs, both with a fixed part. */
const deuxAffines = {
  title: 'Deux abonnements',
  tags: ['fonction', 'comparer', 'équation', 'affine'],
  point: 'P2',
  points: '03',
  minutes: 5,
  brevet: 2,
  cases: [
    ['Deux opérateurs louent des vélos', 'heures', 5, 6, 2, 30],
    ['Deux salles de sport', 'séances', 8, 10, 5, 34],
    ['Deux imprimeurs', 'affiches', 3, 20, 1, 44],
    ['Deux plombiers', 'heures', 45, 20, 40, 50],
    ['Deux loueurs de bateaux', 'heures', 12, 15, 9, 42],
  ],
  build: ([who, unit, a1, b1, a2, b2]) => {
    const x = (b2 - b1) / (a1 - a2);
    return {
      statement: `${who}. Le premier demande $f(x) = ${lin(a1, b1)}$ euros pour $x$ ${unit} ; le second, $g(x) = ${lin(a2, b2)}$ euros.`,
      questions: [
        q({
          ask: `Pour combien de ${unit} paie-t-on le même prix ?`,
          answer: x,
          look: `On résout $${lin(a1, b1)} = ${lin(a2, b2)}$.`,
          direction: `Retire $${a2}x$, puis $${b1}$, aux deux membres.`,
          right: `$${a1 - a2}x = ${b2 - b1}$, donc $x = ${x}$.`,
          wrong: 'La même opération sur les deux membres, à chaque ligne.',
          lines: [`$${lin(a1, b1)} = ${lin(a2, b2)}$`, `$${a1 - a2}x = ${b2 - b1}$`, `$x = ${x}$`],
          result: String(x),
          seconds: 120,
        }),
        q({
          ask: `Combien coûte le second pour $${x + 4}$ ${unit} ?`,
          answer: at(a2, b2, x + 4),
          look: `Au-delà de $${x}$ ${unit}, le second est le moins cher : sa droite est en dessous.`,
          direction: `Calcule $g(${x + 4})$.`,
          right: `$g(${x + 4}) = ${a2} \\times ${x + 4} + ${b2} = ${at(a2, b2, x + 4)}$, contre $${at(a1, b1, x + 4)}$ pour le premier.`,
          wrong: 'Remplace $x$ dans la formule du second.',
          lines: [`$g(${x + 4}) = ${at(a2, b2, x + 4)}$`, `$f(${x + 4}) = ${at(a1, b1, x + 4)}$`],
          result: String(at(a2, b2, x + 4)),
        }),
      ],
    };
  },
};

/** L4 — a table that answers one question and not the other. */
const tableau = {
  title: 'Le tableau, puis le calcul',
  tags: ['fonction', 'tableau de valeurs', 'antécédent'],
  point: 'P3',
  points: '03',
  minutes: 5,
  cases: [
    ['v', 'le volume, en litres, d’une cuve au bout de $x$ minutes', 25, 150, 6, 16],
    ['m', 'la masse, en grammes, d’un colis contenant $x$ livres', 300, 200, 4, 11],
    ['t', 'la température, en °C, d’un four au bout de $x$ minutes', 15, 20, 8, 14],
    ['h', 'la hauteur, en centimètres, d’un plant au bout de $x$ semaines', 4, 12, 2, 17],
    ['d', 'la distance, en kilomètres, parcourue au bout de $x$ heures', 60, 30, 6, 9],
  ],
  build: ([f, what, a, b, read, far]) => {
    const xs = [0, 2, 4, 6, 8];
    return {
      statement: `La fonction $${f}$ donne ${what} : $${f}(x) = ${lin(a, b)}$. ${tableTex(
        f,
        xs,
        xs.map((x) => at(a, b, x)),
      )}`,
      questions: [
        q({
          ask: `Lis $${f}(${read})$ dans le tableau.`,
          answer: at(a, b, read),
          look: 'La valeur est déjà dans le tableau : inutile de calculer.',
          direction: `Cherche $${read}$ dans la première ligne, et lis en dessous.`,
          right: `$${f}(${read}) = ${at(a, b, read)}$.`,
          wrong: 'L’image s’écrit sous le nombre.',
          lines: [`Sous $${read}$, on lit $${at(a, b, read)}$.`],
          seconds: 30,
        }),
        q({
          ask: `Pour quelle valeur de $x$ a-t-on $${f}(x) = ${at(a, b, far)}$ ?`,
          answer: far,
          look: `$${at(a, b, far)}$ n’est pas dans le tableau : on passe au calcul.`,
          direction: `Résous $${lin(a, b)} = ${at(a, b, far)}$.`,
          right: `$${a}x = ${a * far}$, donc $x = ${far}$.`,
          wrong: 'Retire d’abord le nombre seul aux deux membres, puis divise.',
          lines: [`$${lin(a, b)} = ${at(a, b, far)}$`, `$${a}x = ${a * far}$`, `$x = ${far}$`],
          result: String(far),
          seconds: 90,
        }),
      ],
    };
  },
};

/** L5 — the rectangle of fixed perimeter (the programme's own example). */
const rectangle = {
  title: 'Un rectangle de périmètre fixé',
  tags: ['fonction', 'modéliser', 'aire'],
  point: 'P1',
  points: '03',
  minutes: 5,
  brevet: 2,
  cases: [
    [20, 3],
    [24, 5],
    [30, 6],
    [36, 7],
    [40, 8],
  ],
  build: ([p, n]) => {
    const half = p / 2;
    return {
      statement: `Un rectangle a pour périmètre $${p}$ cm. On note $x$ sa largeur, en centimètres, et $A(x)$ son aire, en cm².`,
      questions: [
        q({
          ask: `Quelle est sa longueur, en centimètres, quand $x = ${n}$ ?`,
          answer: half - n,
          look: `Largeur et longueur font ensemble la moitié du périmètre : $${half}$ cm.`,
          direction: `Retire $${n}$ à $${half}$.`,
          right: `La longueur mesure $${half} - ${n} = ${half - n}$ cm : en général, $${half} - x$.`,
          wrong: 'Le périmètre compte deux largeurs et deux longueurs.',
          lines: [`$2 \\times (\\text{largeur} + \\text{longueur}) = ${p}$`, `longueur $= ${half} - x$`],
          result: String(half - n),
        }),
        q({
          ask: `On a donc $A(x) = x(${half} - x)$. Calcule $A(${n})$.`,
          answer: n * (half - n),
          look: 'L’aire d’un rectangle est le produit de sa largeur par sa longueur.',
          direction: 'La parenthèse d’abord.',
          right: `$A(${n}) = ${n} \\times ${half - n} = ${n * (half - n)}$.`,
          wrong: 'Calcule d’abord la parenthèse, puis multiplie.',
          lines: [`$A(${n}) = ${n} \\times (${half} - ${n})$`, `$A(${n}) = ${n * (half - n)}$`],
          result: String(n * (half - n)),
        }),
      ],
    };
  },
};

/** L5 — a whole problem: the meeting, a budget, the saving. */
const probleme = {
  title: 'Un problème de tarifs',
  tags: ['fonction', 'comparer', 'problème'],
  point: 'P2',
  points: '04',
  minutes: 7,
  brevet: 2,
  cases: [
    ['Une médiathèque', 'emprunts', 3, 1, 18, 33],
    ['Un club de karting', 'courses', 16, 10, 48, 168],
    ['Une patinoire', 'entrées', 8, 5, 27, 87],
    ['Un parc de loisirs', 'journées', 22, 14, 56, 196],
    ['Un théâtre', 'spectacles', 13, 9, 32, 131],
  ],
  build: ([place, unit, a1, a2, card, budget]) => {
    const x = card / (a1 - a2);
    const n = (budget - card) / a2;
    return {
      statement: `${place} propose deux formules. A : $${a1}$ € à chaque fois. B : une carte à $${card}$ €, puis $${a2}$ € à chaque fois. On note $x$ le nombre de ${unit} dans l’année.`,
      questions: [
        q({
          ask: `Pour combien de ${unit} les deux formules coûtent-elles le même prix ?`,
          answer: x,
          look: `On écrit les deux prix : $${a1}x$ et $${lin(a2, card)}$.`,
          direction: `Résous $${a1}x = ${lin(a2, card)}$.`,
          right: `$${a1 - a2}x = ${card}$, donc $x = ${x}$.`,
          wrong: 'Teste ta valeur dans les deux formules.',
          lines: [`$${a1}x = ${lin(a2, card)}$`, `$${a1 - a2}x = ${card}$`, `$x = ${x}$`],
          result: String(x),
          seconds: 120,
          points: ['P1', 'P2'],
        }),
        q({
          ask: `Avec la formule B et un budget de $${budget}$ €, combien de ${unit} peut-on payer ?`,
          answer: n,
          look: 'Une valeur exacte : on choisit le calcul.',
          direction: `Résous $${lin(a2, card)} = ${budget}$.`,
          right: `$${a2}x = ${budget - card}$, donc $x = ${n}$.`,
          wrong: 'Retire d’abord le prix de la carte.',
          lines: [`$${lin(a2, card)} = ${budget}$`, `$${a2}x = ${budget - card}$`, `$x = ${n}$`],
          result: String(n),
          seconds: 120,
          points: ['P3'],
        }),
        q({
          ask: `Pour ce nombre de ${unit}, combien d’euros la formule B fait-elle économiser par rapport à la formule A ?`,
          answer: a1 * n - budget,
          look: `On calcule le prix de la formule A pour $${n}$ ${unit}.`,
          direction: `Calcule $${a1} \\times ${n}$, puis retire $${budget}$.`,
          right: `La formule A coûterait $${a1 * n}$ € : on économise $${a1 * n - budget}$ €.`,
          wrong: 'Compare les deux prix pour le même nombre.',
          lines: [`$${a1} \\times ${n} = ${a1 * n}$`, `$${a1 * n} - ${budget} = ${a1 * n - budget}$`],
          result: String(a1 * n - budget),
          seconds: 90,
          points: ['P2'],
        }),
      ],
    };
  },
};

export default {
  levels: {
    1: [tarif, proportionnel],
    2: [images, antecedent],
    3: [memePrix, ecart],
    4: [deuxAffines, tableau],
    5: [rectangle, probleme],
  },
};
