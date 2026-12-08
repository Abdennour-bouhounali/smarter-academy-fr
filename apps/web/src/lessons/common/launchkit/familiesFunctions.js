/**
 * « L’échauffement » — the question families of QUANTITIES THAT DEPEND ON ANOTHER the 3e chapter « La notion de fonction »
 * stands on (2026-12-03), PURE: a formula for a quantity, the value of an expression, the words image and antécédent, the
 * points of a graph, a graph read. Same contract as `familiesAlgebra.js`: a « write » question carries its operation
 * (`FUNCTION_OPS`), typed values are whole numbers from 0 to 999, a plain string holds no formula.
 *
 * A question may carry a GRAPH (`q.graph`, drawn by `gestures.jsx › Graph` above its gesture): points [x, y] joined by
 * segments on a grid whose squares are worth `xStep` and `yStep`, every point on a node of the grid. Only `4e.m2.r12`
 * (« lire un graphique ») shows one: a graph read is asked about a graph on the screen.
 */
import { int, pick, S, bins, cardsOf, drawUntil, andList } from './familyKit.js';

export const FUNCTION_MISTAKES = {
  'perimeter-sides': 'Attention : le périmètre fait tout le tour — chaque côté compte, autant de fois qu’il apparaît.',
  'fixed-once':
    'Attention : ce qu’on paie une seule fois s’ajoute une seule fois — il ne se multiplie pas par le nombre d’heures.',
  juxtapose:
    'Attention : un nombre écrit devant la lettre la multiplie — on calcule un produit, on ne colle pas les chiffres.',
  'brackets-first': 'Attention : on calcule d’abord ce qui est entre parenthèses, puis on multiplie.',
  'square-first': 'Attention : seul le nombre sous l’exposant est au carré — on calcule le carré, puis on multiplie.',
  'image-antecedent':
    'Attention : l’image est le nombre que la fonction donne ; le nombre de départ est un antécédent — on ne les échange pas.',
  'coords-swapped':
    'Attention : on écrit d’abord l’abscisse, lue sur l’axe horizontal, puis l’ordonnée, lue sur l’axe vertical.',
  'pair-mixed': 'Attention : un point garde les deux nombres d’une même colonne du tableau.',
  'axes-swapped':
    'Attention : le temps se lit sur l’axe horizontal, la grandeur sur l’axe vertical — on n’échange pas les deux axes.',
  'grid-step': 'Attention : un carreau ne vaut pas toujours 1 — lis la valeur sur l’axe, avec les nombres écrits.',
};

const plural = (n, [one, many]) => (n < 2 ? one : many);

/** The value of an expression of x (a « kind » with its numbers a, b), and its two writings. */
const EXPR = {
  lin: { v: (c) => c.a * c.x + c.b, plain: (c) => `${c.a}x + ${c.b}`, tex: (c) => `${c.a}x + ${c.b}` },
  linm: { v: (c) => c.a * c.x - c.b, plain: (c) => `${c.a}x − ${c.b}`, tex: (c) => `${c.a}x - ${c.b}` },
  br: { v: (c) => c.a * (c.x + c.b), plain: (c) => `${c.a}(x + ${c.b})`, tex: (c) => `${c.a}(x + ${c.b})` },
  sq: { v: (c) => c.x * c.x + c.b, plain: (c) => `x² + ${c.b}`, tex: (c) => `x^2 + ${c.b}` },
  sq2: { v: (c) => c.a * c.x * c.x, plain: (c) => `${c.a}x²`, tex: (c) => `${c.a}x^2` },
  mix: { v: (c) => c.x * c.x + c.a * c.x, plain: (c) => `x² + ${c.a}x`, tex: (c) => `x^2 + ${c.a}x` },
};
/** The slips an answer to « the value for x » may show, by kind: [the wrong value, its mistake]. */
const exprSlips = (c) => {
  const glued = Number(`${c.a}${c.x}`);
  return {
    lin: [[glued + c.b, 'juxtapose']],
    linm: [[glued - c.b, 'juxtapose']],
    br: [[c.a * c.x + c.b, 'brackets-first']],
    sq: [[2 * c.x + c.b, 'power-times']],
    sq2: [
      [(c.a * c.x) ** 2, 'square-first'],
      [c.a * 2 * c.x, 'power-times'],
    ],
    mix: [
      [2 * c.x + c.a * c.x, 'power-times'],
      [c.x * c.x + glued, 'juxtapose'],
    ],
  }[c.kind].filter(([w]) => w !== EXPR[c.kind].v(c));
};

/** The operations of a « write » question (same contract as `ALGEBRA_OPS`). */
export const FUNCTION_OPS = {
  // P = ▢ × c (a square's perimeter)
  side4: { slots: () => ({ c: 4 }), slip: (c, a) => (a.c === 2 || a.c === 1 ? 'perimeter-sides' : null) },
  // P = 2 × L + ▢ (a rectangle's perimeter, its width w given)
  perim: { slots: (c) => ({ v: 2 * c.w }), slip: (c, a) => (a.v === c.w ? 'perimeter-sides' : null) },
  // V = ▢ − ▢ × t
  drain: {
    slots: (c) => ({ v: c.b, c: c.k }),
    slip: (c, a) => (a.v === c.k && a.c === c.b ? 'coef-swapped' : null),
  },
  // the value of an expression for x
  subst: {
    slots: (c) => ({ v: EXPR[c.kind].v(c) }),
    slip: (c, a) => exprSlips(c).find(([w]) => w === a.v)?.[1] ?? null,
  },
  // the point (x ; y)
  point: {
    slots: (c) => ({ x: c.x, y: c.y }),
    slip: (c, a) => (a.x === c.y && a.y === c.x ? 'coords-swapped' : null),
  },
  // the ordinate of the graph at x
  read: {
    slots: (c) => ({ v: c.points.find(([x]) => x === c.x)[1] }),
    slip: (c, a) => {
      const y = c.points.find(([x]) => x === c.x)[1];
      if (c.yStep > 1 && a.v * c.yStep === y) return 'grid-step';
      return c.points.some(([x, yy]) => yy === c.x && x === a.v) ? 'axes-swapped' : null;
    },
  },
  // the abscissa of the graph where it reaches y (the graph rises: one point)
  readX: {
    slots: (c) => ({ v: c.points.find(([, y]) => y === c.y)[0] }),
    slip: (c, a) => {
      const x = c.points.find(([, y]) => y === c.y)[0];
      if (c.xStep > 1 && a.v * c.xStep === x) return 'grid-step';
      return c.points.some(([xx, y]) => xx === c.y && y === a.v) ? 'axes-swapped' : null;
    },
  },
};

// ───────────────────────── 4e.m2.r10 — une formule pour une grandeur (4e) ─────────────────────────
// What « Qu’est-ce qu’une fonction ? » stands on from 4e: a quantity that depends on another, written as a formula — a
// price (a fixed part and a part per unit), a perimeter, a tank that empties. Never « fonction », « image »,
// « antécédent », « f(x) », « ↦ » (the lesson's keys, tested).

const RENT = [
  {
    intro: (k, b) => `Louer un vélo coûte ${b} €, plus ${k} € par heure.`,
    ask: 'Écris le prix $P$, en euros, pour $h$ heures.',
    letter: 'h',
    per: 'par heure',
  },
  {
    intro: (k, b) => `Un taxi demande ${b} € au départ, puis ${k} € par kilomètre.`,
    ask: 'Écris le prix $P$, en euros, pour $d$ kilomètres.',
    letter: 'd',
    per: 'par kilomètre',
  },
];
function formulaWrite(rand, level, first) {
  const k = first ? 2 : int(rand, 2, 9);
  const b = drawUntil(
    () => int(rand, first ? 3 : 2, 9),
    (x) => x !== k,
  );
  const scene = first ? RENT[0] : pick(rand, RENT);
  return {
    gesture: 'write',
    calc: { op: 'linear', k, b },
    prompt: `${scene.intro(k, b)} ${scene.ask}`,
    tokens: ['P =', S('c', scene.per, 1), `× ${scene.letter} +`, S('v', 'une fois', 1)],
  };
}
function perimeterWrite(rand) {
  if (rand() < 0.4)
    return {
      gesture: 'write',
      calc: { op: 'side4' },
      prompt: 'Un carré a des côtés de longueur $c$, en centimètres. Écris son périmètre $P$.',
      tokens: ['P =', S('c', 'nombre', 1), '× c'],
    };
  const w = int(rand, 3, 12);
  return {
    gesture: 'write',
    calc: { op: 'perim', w },
    prompt: `Un rectangle a une longueur $L$ et une largeur de ${w} cm. Écris son périmètre $P$, en centimètres.`,
    tokens: ['P = 2 × L +', S('v', 'nombre', String(2 * w).length)],
  };
}
function drainWrite(rand) {
  const k = int(rand, 2, 9);
  const b = int(rand, 4, 20) * 10;
  return {
    gesture: 'write',
    calc: { op: 'drain', k, b },
    prompt: `Une cuve contient ${b} litres. Elle se vide de ${k} litres par minute. Écris le volume $V$, en litres, qui reste au bout de $t$ minutes.`,
    tokens: ['V =', S('v', 'au départ', 3), '−', S('c', 'par minute', 1), '× t'],
  };
}
function formulaSort(rand) {
  const k = int(rand, 2, 9);
  const b = drawUntil(
    () => int(rand, 2, 9),
    (x) => x !== k,
  );
  const scene = pick(rand, RENT);
  const v = scene.letter;
  const CARDS = {
    right: [`P = ${k}${v} + ${b}`, null],
    turned: [`P = ${b} + ${k}${v}`, null],
    swap: [`P = ${b}${v} + ${k}`, 'coef-swapped'],
    all: [`P = ${k + b}${v}`, 'fixed-once'],
    bracket: [`P = ${k}(${v} + ${b})`, 'fixed-once'],
  };
  return {
    gesture: 'sort',
    scene: { k, b, letter: v },
    prompt: `${scene.intro(k, b)} Chaque formule donne-t-elle le prix $P$, en euros ?`,
    bins: bins('Elle donne le prix', 'Elle donne un autre prix'),
    cards: cardsOf(
      rand,
      [
        ['right', 'swap', 'all'],
        ['turned', 'bracket', 'swap'],
        ['all', 'right', 'bracket'],
        ['swap', 'turned', 'right'],
      ],
      (kind, id) => ({ id, text: `$${CARDS[kind][0]}$`, bin: CARDS[kind][1] ? 'no' : 'yes', trap: CARDS[kind][1] }),
    ),
  };
}
function formulaExample(rand, level, { mistake = null } = {}) {
  if (mistake === 'perimeter-sides') {
    const w = int(rand, 3, 9);
    return {
      title: 'Le périmètre d’un rectangle',
      steps: [
        'Le périmètre fait tout le tour du rectangle : deux longueurs et deux largeurs.',
        `Avec une longueur $L$ et une largeur de ${w} cm : $P = L + ${w} + L + ${w}$.`,
        `Donc $P = 2 \\times L + ${2 * w}$.`,
      ],
    };
  }
  const k = int(rand, 2, 9);
  const b = drawUntil(
    () => int(rand, 2, 9),
    (x) => x !== k,
  );
  const head =
    mistake === 'fixed-once' || mistake === 'coef-swapped'
      ? `Les ${b} € se paient une seule fois ; les ${k} € se paient à chaque heure.`
      : 'On calcule quelques prix, puis on remplace le nombre d’heures par une lettre.';
  return {
    title: `Louer un vélo : ${b} €, plus ${k} € par heure`,
    steps: [
      head,
      `Pour 1 heure : $${b} + ${k} \\times 1 = ${b + k}$ ; pour 2 heures : $${b} + ${k} \\times 2 = ${b + 2 * k}$.`,
      `Pour $h$ heures : $P = ${b} + ${k} \\times h$, soit $P = ${k}h + ${b}$.`,
    ],
  };
}
export const DEPENDENCY_FORMULA = {
  item: '4e.m2.r10',
  name: 'Une formule pour une grandeur',
  icon: '🧾',
  labTool: null,
  mistakes: ['coef-swapped', 'fixed-once', 'perimeter-sides'],
  forms: { 1: ['formula', 'perimeter'], 2: ['sort', 'drain'] },
  make: (rand, level, form, { first = false } = {}) =>
    form === 'sort'
      ? formulaSort(rand)
      : form === 'perimeter'
        ? perimeterWrite(rand)
        : form === 'drain'
          ? drainWrite(rand)
          : formulaWrite(rand, level, first),
  example: formulaExample,
  rules: [
    {
      id: 'formula',
      title: 'Une formule',
      text: 'Quand une grandeur dépend d’une autre, une formule dit comment la calculer : une lettre pour la grandeur dont elle dépend.',
      example: '$3$ €, plus $2$ € par heure : $P = 2h + 3$.',
      check: { k: 2, b: 3 },
    },
    {
      id: 'once',
      title: 'Une fois, ou à chaque fois',
      text: 'Le nombre payé à chaque heure multiplie la lettre ; le nombre payé une seule fois s’ajoute seul.',
      example: 'Pour 4 heures : $P = 2 \\times 4 + 3 = 11$ €.',
      check: { k: 2, b: 3, h: 4, v: 11 },
    },
  ],
  memo: [
    'Une lettre pour la grandeur dont l’autre dépend : $h$ pour le nombre d’heures.',
    'Ce qui revient à chaque heure multiplie $h$ ; ce qui se paie une fois s’ajoute.',
    'Exemple : $3$ €, plus $2$ € par heure : $P = 2h + 3$.',
    'Un carré de côté $c$ : $P = 4 \\times c$.',
  ],
};

// ───────────────────────── 5e.m1.r01 — la valeur d’une expression (5e) ─────────────────────────
// What « Qu’est-ce qu’une fonction ? » and « Lire une fonction » stand on from 5e: replacing the letter by a number and
// calculating, the product before the sum, the bracket first, the square of x alone. Never « fonction », « image »,
// « antécédent », « f(x) », « ↦ », « tableau », « courbe » (the lessons' keys, tested).

function exprOf(rand, kinds, xs = [2, 9]) {
  const kind = pick(rand, kinds);
  return drawUntil(
    () => ({ kind, a: int(rand, 2, 9), b: int(rand, 1, 9), x: int(rand, xs[0], xs[1]) }),
    (c) => {
      const v = EXPR[c.kind].v(c);
      return v > 0 && v <= 999 && c.a !== c.x && exprSlips(c).every(([w]) => w > 0);
    },
  );
}
function substWrite(rand, level, form, first) {
  const c = first
    ? { kind: 'lin', a: 2, b: int(rand, 1, 5), x: int(rand, 3, 5) }
    : exprOf(
        rand,
        level === 1 ? (form === 'square' ? ['sq', 'mix'] : ['lin', 'linm', 'br']) : ['sq2', 'mix', 'br'],
        level === 1 ? [2, 9] : [3, 9],
      );
  return {
    gesture: 'write',
    calc: { op: 'subst', ...c },
    prompt: `Calcule la valeur de cette expression pour $x = ${c.x}$ :`,
    tokens: [EXPR[c.kind].plain(c), '=', S('v', 'valeur', String(EXPR[c.kind].v(c)).length)],
  };
}
function substSort(rand) {
  const x = int(rand, 2, 6);
  const make = (kind, id) => {
    const c = drawUntil(
      () => ({ kind: pick(rand, ['lin', 'sq', 'sq2', 'br', 'mix']), a: int(rand, 2, 6), b: int(rand, 1, 9), x }),
      (o) => o.a !== x && exprSlips(o).length > 0 && exprSlips(o).every(([w]) => w > 0),
    );
    const [w, trap] = kind === 'right' ? [EXPR[c.kind].v(c), null] : pick(rand, exprSlips(c));
    return { id, text: `$${EXPR[c.kind].tex(c)} = ${w}$`, expr: c, bin: trap ? 'no' : 'yes', trap };
  };
  return {
    gesture: 'sort',
    x,
    prompt: `Pour $x = ${x}$, chaque égalité est-elle vraie ? Envoie-la dans sa boîte.`,
    bins: bins('Égalité vraie', 'Égalité fausse'),
    cards: cardsOf(
      rand,
      [
        ['right', 'slip', 'slip'],
        ['slip', 'right', 'right'],
        ['right', 'slip', 'right'],
      ],
      make,
    ),
  };
}
/** « 3 × 4 + 5 » — the expression with x replaced (a LaTeX product sign). */
const replaced = (c) =>
  ({
    lin: `${c.a} \\times ${c.x} + ${c.b}`,
    linm: `${c.a} \\times ${c.x} - ${c.b}`,
    br: `${c.a} \\times (${c.x} + ${c.b})`,
    sq: `${c.x} \\times ${c.x} + ${c.b}`,
    sq2: `${c.a} \\times ${c.x} \\times ${c.x}`,
    mix: `${c.x} \\times ${c.x} + ${c.a} \\times ${c.x}`,
  })[c.kind];
/** « 12 + 5 » — one step further (the products done), or null when the next step is the value. */
const halfway = (c) =>
  ({
    lin: `${c.a * c.x} + ${c.b}`,
    linm: `${c.a * c.x} - ${c.b}`,
    br: `${c.a} \\times ${c.x + c.b}`,
    sq: `${c.x * c.x} + ${c.b}`,
    sq2: `${c.a} \\times ${c.x * c.x}`,
    mix: `${c.x * c.x} + ${c.a * c.x}`,
  })[c.kind];
function substExample(rand, level, { mistake = null } = {}) {
  const kind =
    mistake === 'brackets-first'
      ? 'br'
      : mistake === 'square-first'
        ? 'sq2'
        : mistake === 'power-times'
          ? 'sq'
          : mistake === 'juxtapose'
            ? 'lin'
            : pick(rand, ['lin', 'br', 'sq']);
  const c = exprOf(rand, [kind], [3, 6]);
  const head = {
    juxtapose: `$${c.a}x$ veut dire $${c.a} \\times x$ : on remplace $x$ par ${c.x} et on multiplie.`,
    'brackets-first': 'On calcule d’abord ce qui est entre parenthèses.',
    'square-first': `Dans $${c.a}x^2$, seul $x$ est au carré : $x^2 = x \\times x$.`,
    'power-times': '$x^2$ veut dire $x \\times x$, et non $2 \\times x$.',
  }[mistake];
  return {
    title: `La valeur de ${EXPR[c.kind].plain(c)} pour x = ${c.x}`,
    steps: [
      head ?? `On remplace $x$ par ${c.x}, en écrivant les signes $\\times$ cachés.`,
      `$${replaced(c)} = ${halfway(c)}$.`,
      `$${halfway(c)} = ${EXPR[c.kind].v(c)}$.`,
    ],
  };
}
export const EXPRESSION_VALUE = {
  item: '5e.m1.r01',
  name: 'Remplacer la lettre par un nombre',
  icon: '🎰',
  labTool: null,
  mistakes: ['juxtapose', 'brackets-first', 'square-first', 'power-times'],
  forms: { 1: ['value', 'square'], 2: ['sort', 'value'] },
  make: (rand, level, form, { first = false } = {}) =>
    form === 'sort' ? substSort(rand) : substWrite(rand, level, form, first && level === 1),
  example: substExample,
  rules: [
    {
      id: 'replace',
      title: 'Remplacer la lettre',
      text: 'On remplace la lettre par le nombre, en écrivant les signes $\\times$ cachés : $3x$ devient $3 \\times x$.',
      example: 'Pour $x = 4$ : $3 \\times 4 + 5 = 17$.',
      check: { kind: 'lin', a: 3, b: 5, x: 4, v: 17 },
    },
    {
      id: 'order',
      title: 'Dans le bon ordre',
      text: 'Les parenthèses d’abord, puis les carrés, puis les produits, puis les sommes.',
      example: 'Pour $x = 3$ : $2 \\times 3 \\times 3 = 18$ et $4 \\times (3 + 2) = 20$.',
      check: { kind: 'sq2', a: 2, b: 0, x: 3, v: 18 },
    },
  ],
  memo: [
    '$3x$ veut dire $3 \\times x$ : pour $x = 4$, $3 \\times 4 + 5 = 17$.',
    '$x^2$ veut dire $x \\times x$ : pour $x = 5$, $5 \\times 5 + 2 = 27$.',
    'Les parenthèses d’abord : pour $x = 3$, $4 \\times (3 + 2) = 20$.',
    'Dans $2x^2$, seul $x$ est au carré : pour $x = 3$, $2 \\times 9 = 18$.',
  ],
};

// ───────────────────────── 3e.m2.r10 — les mots et les notations des fonctions (3e) ─────────────────────────
// What « Lire une fonction » and « Trouver un antécédent par le calcul » stand on from « Qu’est-ce qu’une fonction ? »:
// f(x), x ↦ …, an image calculated from an expression, and an equality f(a) = b said with « image » and « antécédent ».
// Never a graph or a table of values to read (the first lesson's), never an antecedent CALCULATED by an equation (the
// second's): the antecedent is only ever read in an equality written out (tested).

const NAMES = ['f', 'g', 'h'];
function imageWrite(rand, level, first) {
  const name = pick(rand, NAMES);
  const c = first
    ? { kind: 'lin', a: 2, b: int(rand, 1, 5), x: int(rand, 3, 5) }
    : exprOf(rand, level === 1 ? ['lin', 'br'] : ['sq', 'sq2', 'mix'], level === 1 ? [2, 9] : [3, 9]);
  const def = level === 1 ? `$${name}(x) = ${EXPR[c.kind].tex(c)}$` : `$${name} : x \\mapsto ${EXPR[c.kind].tex(c)}$`;
  return {
    gesture: 'write',
    calc: { op: 'subst', ...c },
    prompt: `La fonction $${name}$ est définie par ${def}. Calcule l’image de ${c.x} :`,
    tokens: [`${name}(${c.x})`, '=', S('v', 'image', String(EXPR[c.kind].v(c)).length)],
  };
}
/** Sentences about « f(p) = q »: what it says (image, antécédent), or the two numbers swapped. */
function wordsSort(rand) {
  const [p, q] = drawUntil(
    () => [int(rand, 2, 15), int(rand, 2, 40)],
    ([x, y]) => x !== y,
  );
  const CARDS = {
    image: [`L’image de ${p} par f est ${q}.`, null],
    ante: [`${p} est un antécédent de ${q} par f.`, null],
    imageTrap: [`L’image de ${q} par f est ${p}.`, 'image-antecedent'],
    anteTrap: [`${q} est un antécédent de ${p} par f.`, 'image-antecedent'],
  };
  return {
    gesture: 'sort',
    pair: { p, q },
    prompt: `On sait que $f(${p}) = ${q}$. Chaque phrase dit-elle la même chose ?`,
    bins: bins('Elle dit la même chose', 'Elle dit autre chose'),
    cards: cardsOf(
      rand,
      [
        ['image', 'anteTrap', 'ante'],
        ['imageTrap', 'ante', 'anteTrap'],
        ['ante', 'imageTrap', 'image'],
        ['anteTrap', 'image', 'imageTrap'],
      ],
      (kind, id) => ({ id, text: CARDS[kind][0], say: true, bin: CARDS[kind][1] ? 'no' : 'yes', trap: CARDS[kind][1] }),
    ),
  };
}
/** A sentence « l’image de p par g est q » and four writings: g(p) = q, g : p ↦ q, or the two numbers swapped. */
function notationSort(rand) {
  const [p, q] = drawUntil(
    () => [int(rand, 2, 15), int(rand, 2, 40)],
    ([x, y]) => x !== y,
  );
  const CARDS = {
    eq: [`g(${p}) = ${q}`, null],
    map: [`g : ${p} \\mapsto ${q}`, null],
    eqTrap: [`g(${q}) = ${p}`, 'image-antecedent'],
    mapTrap: [`g : ${q} \\mapsto ${p}`, 'image-antecedent'],
  };
  return {
    gesture: 'sort',
    pair: { p, q },
    prompt: `L’image de ${p} par la fonction $g$ est ${q}. Chaque écriture dit-elle la même chose ?`,
    bins: bins('Elle dit la même chose', 'Elle dit autre chose'),
    cards: cardsOf(
      rand,
      [
        ['eq', 'mapTrap', 'map'],
        ['eqTrap', 'map', 'mapTrap'],
        ['map', 'eqTrap', 'eq'],
        ['mapTrap', 'eq', 'eqTrap'],
      ],
      (kind, id) => ({ id, text: `$${CARDS[kind][0]}$`, bin: CARDS[kind][1] ? 'no' : 'yes', trap: CARDS[kind][1] }),
    ),
  };
}
function vocabExample(rand, level, { mistake = null } = {}) {
  if (mistake === 'image-antecedent') {
    const [p, q] = drawUntil(
      () => [int(rand, 2, 15), int(rand, 2, 40)],
      ([x, y]) => x !== y,
    );
    return {
      title: `Lire l’égalité f(${p}) = ${q}`,
      steps: [
        `$f(${p}) = ${q}$ se lit « $f$ de ${p} égale ${q} » : la fonction $f$ donne ${q} à partir de ${p}.`,
        `${q} est l’image de ${p} par $f$ : c’est le nombre que la fonction donne.`,
        `${p} est un antécédent de ${q} par $f$ : c’est le nombre de départ.`,
      ],
    };
  }
  const c = exprOf(rand, ['lin', 'sq'], [2, 6]);
  return {
    title: `L’image de ${c.x} par une fonction`,
    steps: [
      `La fonction $f$ est définie par $f(x) = ${EXPR[c.kind].tex(c)}$ : on remplace $x$ par ${c.x}.`,
      `$${replaced(c)} = ${EXPR[c.kind].v(c)}$.`,
      `Donc $f(${c.x}) = ${EXPR[c.kind].v(c)}$ : ${EXPR[c.kind].v(c)} est l’image de ${c.x}, et ${c.x} est un antécédent de ${EXPR[c.kind].v(c)}.`,
    ],
  };
}
export const FUNCTION_WORDS = {
  item: '3e.m2.r10',
  name: 'Image et antécédent',
  icon: '🏷️',
  // its home lesson, « Qu’est-ce qu’une fonction ? », has no instrument in « Mon labo » yet
  labTool: null,
  mistakes: ['image-antecedent', 'juxtapose', 'brackets-first', 'square-first', 'power-times'],
  forms: { 1: ['image', 'words'], 2: ['sort', 'image'] },
  make: (rand, level, form, { first = false } = {}) =>
    form === 'words' ? wordsSort(rand) : form === 'sort' ? notationSort(rand) : imageWrite(rand, level, first),
  example: vocabExample,
  rules: [
    {
      id: 'notation',
      title: 'Les notations',
      text: 'Une fonction $f$ associe à chaque nombre $x$ un seul nombre, noté $f(x)$. On écrit aussi $f : x \\mapsto f(x)$.',
      example: '$f(x) = 3x + 2$, donc $f(4) = 3 \\times 4 + 2 = 14$.',
      check: { kind: 'lin', a: 3, b: 2, x: 4, v: 14 },
    },
    {
      id: 'words',
      title: 'Image et antécédent',
      text: 'Si $f(a) = b$, on dit que $b$ est l’image de $a$ par $f$, et que $a$ est un antécédent de $b$ par $f$.',
      example: '$f(4) = 14$ : 14 est l’image de 4, et 4 est un antécédent de 14.',
      check: { p: 4, q: 14 },
    },
  ],
  memo: [
    '$f(4) = 14$ se lit « $f$ de 4 égale 14 ».',
    '14 est l’image de 4 par $f$ : le nombre que $f$ donne.',
    '4 est un antécédent de 14 par $f$ : le nombre de départ.',
    '$f : 4 \\mapsto 14$ dit la même chose que $f(4) = 14$.',
  ],
};

// ───────────────────────── 4e.m2.r11 — représenter une dépendance par un graphique (4e) ─────────────────────────
// What « Lire une fonction » stands on from 4e: each pair of values (a time, a quantity) becomes a point (abscissa ;
// ordinate), the abscissa on the horizontal axis. Read from a sentence or a table of values written out; never an
// expression turned into a table (the lesson's first point), never « image », « antécédent », « fonction », « courbe ».

const SCENES = {
  tank: {
    what: 'le volume d’eau dans une cuve',
    x: ['minute', 'minutes'],
    y: ['litre', 'litres'],
    say: (x, y) =>
      `Au bout de ${x} ${plural(x, ['minute', 'minutes'])}, la cuve contient ${y} ${plural(y, ['litre', 'litres'])}.`,
  },
  plant: {
    what: 'la hauteur d’une plante',
    x: ['semaine', 'semaines'],
    y: ['centimètre', 'centimètres'],
    say: (x, y) => `Au bout de ${x} ${plural(x, ['semaine', 'semaines'])}, la plante mesure ${y} cm.`,
  },
  walk: {
    what: 'la distance parcourue par une randonneuse',
    x: ['heure', 'heures'],
    y: ['kilomètre', 'kilomètres'],
    say: (x, y) => `Au bout de ${x} ${plural(x, ['heure', 'heures'])}, la randonneuse a parcouru ${y} km.`,
  },
};
const axesSay = (sc) => `Sur le graphique, les ${sc.x[1]} sont en abscisse et les ${sc.y[1]} en ordonnée.`;
/** A table of values that rises: n columns x = step, 2·step…, y never equal to an x of the table. */
function tableOf(rand, n, step, yFrom) {
  return drawUntil(
    () => {
      const y0 = int(rand, yFrom[0], yFrom[1]);
      const dy = int(rand, 2, 6);
      return Array.from({ length: n }, (_, i) => [(i + 1) * step, y0 + i * dy]);
    },
    (t) => t.every(([, y]) => !t.some(([x]) => x === y)) && t.every(([x, y]) => x !== y),
  );
}
function pointWrite(rand, level, first) {
  const sc = SCENES[first ? 'tank' : pick(rand, Object.keys(SCENES))];
  const [x, y] = first
    ? [2, int(rand, 5, 9)]
    : drawUntil(
        () => [int(rand, 2, level === 1 ? 9 : 30), int(rand, 10, level === 1 ? 60 : 300)],
        ([a, b]) => a !== b,
      );
  if (level === 2)
    return {
      gesture: 'write',
      calc: { op: 'point', x, y },
      prompt: `Le point $A(${x}\\,;\\,${y})$ est un point du graphique qui donne ${sc.what}. ${axesSay(sc)} Que dit ce point ?`,
      tokens: [
        'Au bout de',
        S('x', sc.x[1], String(x).length),
        sc.x[1],
        ':',
        S('y', sc.y[1], String(y).length),
        sc.y[1],
      ],
    };
  return {
    gesture: 'write',
    calc: { op: 'point', x, y },
    prompt: `${sc.say(x, y)} ${axesSay(sc)} Écris les coordonnées du point qui représente cette mesure.`,
    tokens: ['(', S('x', 'abscisse', String(x).length), ';', S('y', 'ordonnée', String(y).length), ')'],
  };
}
function tableSort(rand, level) {
  const sc = SCENES[pick(rand, Object.keys(SCENES))];
  const t = level === 1 ? tableOf(rand, 4, 1, [3, 12]) : tableOf(rand, 5, 2, [10, 40]);
  const xs = t.map(([x]) => x);
  const ys = t.map(([, y]) => y);
  const make = (kind, id) => {
    const i = int(rand, 0, t.length - 1);
    const [x, y] = t[i];
    if (kind === 'right') return { id, text: `$(${x}\\,;\\,${y})$`, bin: 'yes', trap: null };
    if (kind === 'swap') return { id, text: `$(${y}\\,;\\,${x})$`, bin: 'no', trap: 'coords-swapped' };
    const j = (i + int(rand, 1, t.length - 1)) % t.length;
    return { id, text: `$(${x}\\,;\\,${t[j][1]})$`, bin: 'no', trap: 'pair-mixed' };
  };
  return {
    gesture: 'sort',
    table: t,
    prompt: `Un tableau donne ${sc.what} : au bout de ${andList(xs)} ${sc.x[1]}, ${andList(ys)} ${sc.y[1]}. ${axesSay(sc)} Chaque point est-il un point de ce graphique ?`,
    bins: bins('Point du graphique', 'Pas sur le graphique'),
    cards: cardsOf(
      rand,
      [
        ['right', 'swap', 'mixed'],
        ['swap', 'right', 'right'],
        ['mixed', 'right', 'swap'],
      ],
      make,
    ),
  };
}
function pointsExample(rand, level, { mistake = null } = {}) {
  const t = tableOf(rand, 3, 1, [4, 9]);
  const head =
    mistake === 'pair-mixed'
      ? 'Chaque colonne du tableau donne un point : les deux nombres d’une même colonne vont ensemble.'
      : 'L’abscisse se lit sur l’axe horizontal, l’ordonnée sur l’axe vertical : on écrit d’abord l’abscisse.';
  return {
    title: 'Du tableau aux points du graphique',
    steps: [
      head,
      `Au bout de ${t[0][0]} minute, ${t[0][1]} litres : le point $(${t[0][0]}\\,;\\,${t[0][1]})$.`,
      `Les points du graphique : ${andList(t.map(([x, y]) => `$(${x}\\,;\\,${y})$`))}.`,
    ],
  };
}
export const GRAPH_POINTS = {
  item: '4e.m2.r11',
  name: 'Les points d’un graphique',
  icon: '📍',
  labTool: null,
  mistakes: ['coords-swapped', 'pair-mixed'],
  forms: { 1: ['point', 'table'], 2: ['sort', 'point'] },
  make: (rand, level, form, { first = false } = {}) =>
    form === 'point' ? pointWrite(rand, level, first && level === 1) : tableSort(rand, form === 'table' ? 1 : 2),
  example: pointsExample,
  rules: [
    {
      id: 'point',
      title: 'Un point pour chaque mesure',
      text: 'Chaque couple de valeurs devient un point : la première grandeur en abscisse, sur l’axe horizontal, la seconde en ordonnée, sur l’axe vertical.',
      example: 'Au bout de 3 minutes, 12 litres : le point $(3\\,;\\,12)$.',
      check: { x: 3, y: 12 },
    },
    {
      id: 'table',
      title: 'D’un tableau au graphique',
      text: 'Chaque colonne d’un tableau de valeurs donne un point du graphique.',
      example:
        'Au bout de 1, 2 et 3 minutes, 4, 8 et 12 litres : les points $(1\\,;\\,4)$, $(2\\,;\\,8)$ et $(3\\,;\\,12)$.',
      check: { xs: [1, 2, 3], ys: [4, 8, 12] },
    },
  ],
  memo: [
    'Un couple de valeurs devient un point $(\\text{abscisse}\\,;\\,\\text{ordonnée})$.',
    'L’abscisse se lit sur l’axe horizontal, l’ordonnée sur l’axe vertical.',
    'Au bout de 3 minutes, 12 litres : le point $(3\\,;\\,12)$, et non $(12\\,;\\,3)$.',
    'Chaque colonne d’un tableau de valeurs donne un point.',
  ],
};

// ───────────────────────── 4e.m2.r12 — lire un graphique (4e) ─────────────────────────
// What « Lire une fonction » stands on from 4e: on the graph of a quantity against time, read a value on the axis of
// ordinates (from a time) or on the axis of abscissas (from a value), with the value of a square of the grid. The graph is
// on the screen (`q.graph`). Never « image », « antécédent », « fonction », « courbe » (the lesson's keys, tested).

const READ_SCENES = {
  plant: {
    x: ['semaine', 'semaines'],
    yUnit: 'cm',
    xLabel: 'semaines',
    yLabel: 'hauteur (cm)',
    rises: true,
    say: (x, y) => `Au bout de ${x} ${plural(x, ['semaine', 'semaines'])}, la plante mesure ${y} cm.`,
    askY: (x) => `Lis sur le graphique la hauteur de la plante au bout de ${x} ${plural(x, ['semaine', 'semaines'])}.`,
    askX: (y) => `Lis sur le graphique au bout de combien de semaines la plante mesure ${y} cm.`,
  },
  tank: {
    x: ['minute', 'minutes'],
    yUnit: 'L',
    xLabel: 'minutes',
    yLabel: 'volume (L)',
    rises: true,
    say: (x, y) =>
      `Au bout de ${x} ${plural(x, ['minute', 'minutes'])}, la cuve contient ${y} ${plural(y, ['litre', 'litres'])}.`,
    askY: (x) =>
      `Lis sur le graphique le volume d’eau dans la cuve au bout de ${x} ${plural(x, ['minute', 'minutes'])}.`,
    askX: (y) => `Lis sur le graphique au bout de combien de minutes la cuve contient ${y} litres.`,
  },
  temp: {
    x: ['heure', 'heures'],
    yUnit: '°C',
    xLabel: 'heures',
    yLabel: 'température (°C)',
    rises: false,
    say: (x, y) => `Au bout de ${x} ${plural(x, ['heure', 'heures'])}, il fait ${y} °C.`,
    askY: (x) => `Lis sur le graphique la température au bout de ${x} ${plural(x, ['heure', 'heures'])}.`,
  },
};
/** A graph of 7 points at x = 0, xStep, …, 6·xStep, every y a multiple of yStep: rising, or up then down. */
function graphOf(rand, scene, level) {
  const xStep = level === 1 ? 1 : 2;
  const yStep = level === 1 ? pick(rand, [1, 2]) : 5;
  const sc = READ_SCENES[scene];
  return drawUntil(
    () => {
      const ys = [int(rand, 0, 2)];
      for (let i = 1; i < 7; i += 1) {
        const up = sc.rises || i <= 3;
        ys.push(Math.max(0, ys[i - 1] + (up ? int(rand, 1, 2) : -int(rand, 1, 2))));
      }
      const points = ys.map((y, i) => [i * xStep, y * yStep]);
      const yMax = (Math.max(...ys) + 1) * yStep;
      return { points, xStep, yStep, xMax: 6 * xStep, yMax, xLabel: sc.xLabel, yLabel: sc.yLabel };
    },
    // never a value of x read as a value of y on the same graph (the slips stay apart), and a graph of a few rows
    (g) => g.yMax / g.yStep <= 14 && g.points.every(([x, y]) => x === 0 || y !== x),
  );
}
function readWrite(rand, level, form, first) {
  const scene =
    form === 'when' ? pick(rand, ['plant', 'tank']) : first ? 'plant' : pick(rand, Object.keys(READ_SCENES));
  const graph = graphOf(rand, scene, level);
  const sc = READ_SCENES[scene];
  const [x, y] = pick(rand, graph.points.slice(1));
  if (form === 'when')
    return {
      gesture: 'write',
      graph,
      calc: { op: 'readX', points: graph.points, y, xStep: graph.xStep },
      prompt: sc.askX(y),
      tokens: ['Au bout de', S('v', sc.x[1], String(x).length), sc.x[1]],
    };
  return {
    gesture: 'write',
    graph,
    calc: { op: 'read', points: graph.points, x, yStep: graph.yStep },
    prompt: sc.askY(x),
    tokens: [S('v', sc.yLabel, String(y).length), sc.yUnit],
  };
}
function readSort(rand) {
  const scene = pick(rand, Object.keys(READ_SCENES));
  const graph = graphOf(rand, scene, 2);
  const sc = READ_SCENES[scene];
  const make = (kind, id) => {
    const [x, y] = pick(rand, graph.points.slice(1));
    if (kind === 'right') return { id, text: sc.say(x, y), say: true, reading: [x, y], bin: 'yes', trap: null };
    if (kind === 'swap') return { id, text: sc.say(y, x), say: true, reading: [y, x], bin: 'no', trap: 'axes-swapped' };
    return {
      id,
      text: sc.say(x, y / graph.yStep),
      say: true,
      reading: [x, y / graph.yStep],
      bin: 'no',
      trap: 'grid-step',
    };
  };
  return {
    gesture: 'sort',
    graph,
    prompt: 'Chaque phrase dit-elle ce que montre le graphique ? Envoie-la dans sa boîte.',
    bins: bins('Le graphique le montre', 'Il montre autre chose'),
    cards: cardsOf(
      rand,
      [
        ['right', 'swap', 'grid'],
        ['grid', 'right', 'right'],
        ['swap', 'grid', 'right'],
      ],
      (kind, id) =>
        drawUntil(
          () => make(kind, id),
          // a slip that would land on the graph is no slip: drawn again
          (c) => c.bin === 'yes' || !graph.points.some(([x, y]) => x === c.reading[0] && y === c.reading[1]),
        ),
    ),
  };
}
function readExample(rand, level, { mistake = null } = {}) {
  const yStep = mistake === 'grid-step' || level === 2 ? 5 : 2;
  const [x, n] = [int(rand, 2, 6), int(rand, 3, 9)];
  const y = n * yStep;
  const head =
    mistake === 'axes-swapped'
      ? 'Le temps est sur l’axe horizontal : on part de lui, jamais de l’axe vertical.'
      : `Sur l’axe vertical, un carreau vaut ${yStep} : on lit avec les nombres écrits, on ne compte pas les carreaux.`;
  return {
    title: `Lire une valeur au bout de ${x} heures`,
    steps: [
      head,
      `On part de ${x} sur l’axe horizontal, on monte jusqu’au graphique, puis on va à l’horizontale jusqu’à l’axe vertical.`,
      `On y lit ${y} : ${n} carreaux de ${yStep}. Au bout de ${x} heures, il fait ${y} °C.`,
    ],
  };
}
export const GRAPH_READING = {
  item: '4e.m2.r12',
  name: 'Lire un graphique',
  icon: '📈',
  labTool: null,
  mistakes: ['grid-step', 'axes-swapped'],
  forms: { 1: ['read', 'when'], 2: ['sort', 'read'] },
  make: (rand, level, form, { first = false } = {}) =>
    form === 'sort' ? readSort(rand) : readWrite(rand, level, form, first && level === 1),
  example: readExample,
  rules: [
    {
      id: 'read',
      title: 'Lire une valeur',
      text: 'On part de la valeur sur l’axe des abscisses, on monte jusqu’au graphique, puis on lit sur l’axe des ordonnées.',
      example: 'Au bout de 4 heures, le graphique passe par le point $(4\\,;\\,18)$ : il fait 18 °C.',
      check: { x: 4, y: 18 },
    },
    {
      id: 'back',
      title: 'Lire dans l’autre sens',
      text: 'Pour savoir quand une valeur est atteinte, on part de l’axe des ordonnées et on lit sur l’axe des abscisses.',
      example: 'La plante mesure 12 cm au point $(5\\,;\\,12)$ : au bout de 5 semaines.',
      check: { x: 5, y: 12 },
    },
  ],
  memo: [
    'Le temps se lit sur l’axe horizontal (les abscisses), la grandeur sur l’axe vertical (les ordonnées).',
    'On part d’un axe, on va jusqu’au graphique, on lit sur l’autre axe.',
    'Un carreau ne vaut pas toujours 1 : on lit avec les nombres écrits sur l’axe.',
    'Le point $(4\\,;\\,18)$ : au bout de 4 heures, 18 °C.',
  ],
};
