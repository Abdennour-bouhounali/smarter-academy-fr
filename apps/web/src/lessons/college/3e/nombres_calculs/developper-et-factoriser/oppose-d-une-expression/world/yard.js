/**
 * Lesson 1 of « Développer et factoriser » (3e) — « L’opposé d’une expression et les parenthèses », played in the flat
 * world « Le chantier des dalles » (`slab-yard`). Ported from the prototype `docs/reports/mockups/chantier/l1.js`: the
 * steps, their numbers and their French sentences are the prototype's; every number the student reads or must find is
 * COMPUTED here from the expression it belongs to (`world/yard.test.js` checks it).
 * Learning points: P1 the opposite of an expression changes the sign of EACH term; P2 remove a bracket that follows a
 * minus, then reduce; P3 expand k(a + b) with k negative.
 * Situation: a customer cancels or returns slabs; the return slip is the opposite of the order.
 */
import {
  el,
  text,
  sum,
  expand,
  person,
  zeroArt,
  backdrop,
  FILL,
  NEG,
  S,
  many,
  flipper,
  subtract,
  multiply,
  cancelTest,
  exprOf,
  reduce,
  story,
  quiz,
  arcade,
  arcadeBreak,
  poly,
  forge,
  written,
  brevet,
  fiche,
} from '../../../../../../common/gameworld/slabYard';
import { linearPlus, linearSigned } from './evidence';

const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pickOne = (a) => a[rnd(0, a.length - 1)];
const SIGNS = ['+', '−'];
/** a·x + b, written as the student reads it: « 4x − 5 », « −x + 8 ». */
const lin = (a, b) =>
  sum([
    [a, 'x'],
    [b, ''],
  ]);
/** The expanded linear form [c1, c0] of Σ k·Π(a·x + b). */
const linearOf = (terms) => expand(terms).slice(1);
/** The template of an answer « [c1]x [±] [c0] » for this expression: its holes hold the computed answer. */
const signedTemplate = (lead, terms) => {
  const [c1, c0] = linearOf(terms);
  return [lead, { a: c1 }, 'x ', { a: c0 < 0 ? '−' : '+', o: SIGNS }, ' ', { a: Math.abs(c0) }];
};
const flipAll = (list) => list.map((o) => S(o.k, !o.neg));

// —— the orders of the story and of key 1 ——
export const ORDER = [...many(2, 'strip'), ...many(3, 'unit')]; // 2x + 3
const STRIPS = ORDER.filter((o) => o.k === 'strip').length;
const SMALL = ORDER.filter((o) => o.k === 'unit').length;
const K1 = [
  { order: ORDER, lot: [false, false, false, false, false] },
  { order: [S('sq'), S('strip'), ...many(2, 'unit', true)], lot: [false, false, true, true] },
  { order: [...many(2, 'strip', true), ...many(3, 'unit')], lot: [true, false, false, true, false] },
];

/** −(6x − 11), written: the answer that proves P1 (numbers of no other screen of the lesson, nor of the forge's tests). */
const P1_TERMS = [{ k: -1, f: [[6, -11]] }];
const P1_SAY = '−(6x − 11)';

// —— key 2: what is on the table, what comes back ——
const K2 = [
  { base: [...many(5, 'strip'), ...many(4, 'unit')], sub: [...many(2, 'strip'), S('unit')] },
  { base: [...many(6, 'strip'), ...many(2, 'unit')], sub: [S('strip'), ...many(3, 'unit', true)] },
  { base: [S('sq'), ...many(3, 'strip')], sub: [S('sq'), ...many(2, 'strip', true), S('unit')] },
];
/** Key 1's last round with the hands, slabs faded to their written terms: the order 3x − 4. */
const K1_GHOST = [...many(3, 'strip'), ...many(4, 'unit', true)];
/** The CONTRAST of key 2: a + before the bracket — 3x + 5 + (2x − 3): nothing changes. */
const K2_PLUS = {
  base: [...many(3, 'strip'), ...many(5, 'unit')],
  sub: [...many(2, 'strip'), ...many(3, 'unit', true)],
};
/** The forge of key 2 tests his rule on orders he has not seen: 4x + 6, and the brackets (x + 2), (x − 2). */
const TEST_PAREN = {
  base: [...many(4, 'strip'), ...many(6, 'unit')],
  p: [S('strip'), ...many(2, 'unit')],
  m: [S('strip'), ...many(2, 'unit', true)],
};
/** What « a ± (b ∘ c) = a [option] » makes of the bracket's slabs: b is its x term, c its units. */
const lotBy = (option, sub) => {
  const bNeg = option.trim().startsWith('−'),
    cNeg = /− c/.test(option);
  return sub.map((o) => S(o.k, o.k === 'unit' ? cNeg : bNeg));
};
const PAREN_PICKS = {
  p: { o: ['− b + c', '− b − c', '+ b − c'], a: '− b − c' },
  m: { o: ['− b − c', '+ b + c', '− b + c'], a: '− b + c' },
  k: { o: ['− b + c', '+ b − c', '− b − c'], a: '+ b − c' },
};
/** His rule against the table: each of the three sentences on an unseen order — what the slabs leave is the judge. */
function testParen(pick) {
  const { base, p, m } = TEST_PAREN;
  const cases = [
    ['p', p, -1],
    ['m', m, -1],
    ['k', m, 1],
  ];
  for (const [id, sub, sign] of cases) {
    const name = `${exprOf(base)} ${sign < 0 ? '−' : '+'} (${exprOf(sub)})`;
    const left = cancelTest(base, lotBy(pick[id], sub), `${name}, avec ta règle`);
    const got = reduce(left),
      want = reduce(base).map((v, i) => v + sign * reduce(sub)[i]);
    if (got.some((v, i) => v !== want[i]))
      return {
        ok: false,
        line: `${name} = ${poly(...got)} ?`,
        msg: `Avec ta règle, ${name} donnerait ${poly(...got)}. Mais quand le client ${sign < 0 ? 'rend' : 'ajoute'} (${exprOf(sub)}), il reste ${poly(...want)} sur la table.`,
      };
  }
  return {
    ok: true,
    line: 'a − (b + c) = a − b − c     a − (b − c) = a − b + c',
    msg: 'Sur les trois commandes, ta règle laisse exactement ce qui reste sur la table. Elle est scellée : un − devant la parenthèse change chaque signe, un + n’en change aucun.',
  };
}
/** The break of key 2: only brackets to remove — c·x − (a·x + b), with the three usual slips. */
function genParen() {
  const a = rnd(2, 5),
    b = pickOne([-7, -5, -4, -3, -2, 2, 3, 4, 5, 7]),
    c = a + rnd(1, 5);
  return {
    q: `${c}x − (${lin(a, b)})`,
    o: [lin(c - a, -b), lin(c - a, b), lin(c + a, -b)],
    a: 0,
    why: [
      null,
      'Le second terme de la parenthèse n’a pas changé de signe.',
      'Le premier terme de la parenthèse n’a pas changé de signe.',
    ],
  };
}
/** 8x − (5x − 4), written — the − 4 of the bracket comes out as + 4. */
const P2B_TERMS = [
  { k: 8, f: [[1, 0]] },
  { k: -1, f: [[5, -4]] },
];
const P2B_SAY = '8x − (5x − 4)';
/** 7x − (3x + 5), written. */
const P2_TERMS = [
  { k: 7, f: [[1, 0]] },
  { k: -1, f: [[3, 5]] },
];
const P2_SAY = '7x − (3x + 5)';

// —— key 3: the factor k and the lot ——
const K3 = [
  { k: -3, lot: [S('strip'), ...many(2, 'unit')] },
  { k: -2, lot: [S('strip'), ...many(4, 'unit', true)] },
  { k: -1, lot: [S('sq'), S('strip', true), S('unit')] },
];
/** −4(2x − 1). */
const P3_TERMS = [{ k: -4, f: [[2, -1]] }];
const P3_SAY = '−4(2x − 1)';

// —— the brevet: A = 9x − (4x + 7), B = −3(2x − 5) ——
const A_TERMS = [
  { k: 9, f: [[1, 0]] },
  { k: -1, f: [[4, 7]] },
];
const B_TERMS = [{ k: -3, f: [[2, -5]] }];
const AB_TERMS = [...A_TERMS, ...B_TERMS];
export const AT_X = 3;
const [A1, A0] = linearOf(A_TERMS);
const [B1, B0] = linearOf(B_TERMS);
const [AB1, AB0] = linearOf(AB_TERMS);

// —— drawings of the story ——
const pile = (x, y, list) =>
  list.forEach(([k, n], j) => {
    for (let i = 0; i < n; i++)
      el('rect', {
        x: x + j * 110,
        y: y - i * 20,
        width: k === 'strip' ? 96 : 40,
        height: 17,
        rx: 4,
        fill: FILL[k],
        stroke: '#0e1426',
        'stroke-width': 2,
      });
  });
const art = {
  order() {
    backdrop();
    person(null, 200, 222, { shirt: '#e07a3f', s: 1.35 });
    zeroArt(null, 760, 300, 1.9, String(ORDER.length));
    pile(390, 384, [
      ['strip', STRIPS],
      ['unit', SMALL],
    ]);
    el('rect', { x: 330, y: 250, width: 300, height: 50, rx: 14, fill: '#0e1426', opacity: 0.85 });
    text(`la commande : ${exprOf(ORDER)}`, 480, 283, 22).style.fill = '#fff';
  },
  cancel() {
    backdrop();
    person(null, 200, 222, { shirt: '#e07a3f', s: 1.35 });
    zeroArt(null, 760, 300, 1.9, '?');
    el('path', {
      d: 'M300 110h300a20 20 0 0 1 20 20v60a20 20 0 0 1-20 20h-230l-50 40 10-40h-30a20 20 0 0 1-20-20v-60a20 20 0 0 1 20-20z',
      fill: '#fff',
      stroke: '#e0524f',
      'stroke-width': 4,
    });
    text('« J’annule tout ! »', 450, 172, 28).style.fill = '#16203d';
    pile(390, 384, [
      ['strip', STRIPS],
      ['unit', SMALL],
    ]);
  },
  slip() {
    backdrop();
    zeroArt(null, 220, 290, 2.1, '?');
    el('rect', { x: 420, y: 90, width: 400, height: 290, rx: 14, fill: '#f4f6ff', transform: 'rotate(-3 620 235)' });
    text('BON DE RETOUR', 620, 150, 24).style.fill = '#16203d';
    text(`−(${exprOf(ORDER)}) = ?`, 620, 240, 42).style.fill = '#16203d';
    el('rect', { x: 470, y: 290, width: 300, height: 34, rx: 6, fill: NEG, opacity: 0.85 });
  },
};

// —— the forge of key 1: his rule makes the return lot of x + 2 and of x − 2; the table says whether all cancels ——
export const LOTS = {
  '−a − b': [S('strip', true), ...many(2, 'unit', true)],
  '−a + b': [S('strip', true), ...many(2, 'unit')],
  'a − b': [S('strip'), ...many(2, 'unit', true)],
  'a + b': [S('strip'), ...many(2, 'unit')],
};
export const TEST_ORDERS = {
  p: [S('strip'), ...many(2, 'unit')], // x + 2
  m: [S('strip'), ...many(2, 'unit', true)], // x − 2
};
function testOpposite(pickd) {
  const cases = [
    [TEST_ORDERS.p, LOTS[pickd.p], exprOf(TEST_ORDERS.p)],
    [TEST_ORDERS.m, LOTS[pickd.m], exprOf(TEST_ORDERS.m)],
  ];
  for (const [order, lot, name] of cases) {
    const left = cancelTest(order, lot, `la commande ${name} et ton lot de retour, ensemble`);
    if (left.length)
      return {
        ok: false,
        line: `−(${name}) = ${exprOf(lot)} ?`,
        msg: `Avec ta règle, le retour de ${name} est ${exprOf(lot)}. Sur la table il reste ${sum([
          [reduce(left)[1], 'x'],
          [reduce(left)[2], ''],
        ])} : la commande n’est pas annulée.`,
      };
  }
  return {
    ok: true,
    line: '−(a + b) = −a − b     −(a − b) = −a + b',
    msg: 'Sur les deux commandes, ton lot annule tout. Ta règle est scellée : prendre l’opposé, c’est changer le signe de CHAQUE terme.',
  };
}

// —— the sprint: three families of bare calculations, taken from the lesson's own computations ——
export function gen() {
  const fam = rnd(0, 2),
    a = rnd(2, 6),
    b = pickOne([-9, -7, -5, -4, -3, -2, 2, 3, 4, 5, 7, 9]);
  const inner = lin(a, b);
  if (fam === 0) return { q: `−(${inner})`, o: [lin(-a, -b), lin(-a, b), lin(a, -b)], a: 0 };
  if (fam === 1) {
    const c = a + rnd(1, 5);
    return { q: `${c}x − (${inner})`, o: [lin(c - a, -b), lin(c - a, b), lin(c + a, -b)], a: 0 };
  }
  const k = rnd(2, 5),
    inner2 = lin(1, b);
  return { q: `−${k}(${inner2})`, o: [lin(-k, -k * b), lin(-k, k * b), lin(-k, -b)], a: 0 };
}

/**
 * THE BOSS, before the exam sheet: the lesson's three keys in ONE calculation — c·x − (a·x + b) − k(x + d). The slips
 * are the lesson's own: the bracket's second sign kept, the factor's second product forgotten, the bracket's first sign kept.
 */
function genBoss() {
  const a = rnd(2, 4),
    b = pickOne([-6, -5, -3, -2, 2, 3, 5, 6]),
    k = rnd(2, 3),
    d = rnd(1, 4),
    c = a + k + rnd(1, 4);
  const o = [
    lin(c - a - k, -b - k * d),
    lin(c - a - k, b - k * d),
    lin(c - a - k, -b - d),
    lin(c + a - k, -b - k * d),
  ].slice(0, 3);
  if (new Set(o).size < 3) return genBoss(); // two slips that write the same answer: draw again
  return {
    q: `${c}x − (${lin(a, b)}) − ${k}(x + ${d})`,
    o,
    a: 0,
    why: [
      null,
      'Dans la parenthèse, le second terme n’a pas changé de signe.',
      `Le facteur −${k} multiplie aussi le ${d} : −${k} × ${d}.`,
    ],
  };
}

// —— the written answers (data: the lesson's tests read them) ——
const [P1_1, P1_0] = linearOf(P1_TERMS);
const [P2_1, P2_0] = linearOf(P2_TERMS);
const [P3_1, P3_0] = linearOf(P3_TERMS);
export const WRITTEN = {
  oppose: {
    intro: 'Sans dalles, comme sur ta copie : écris l’opposé de l’expression.',
    prompt: 'Écris l’opposé, sans parenthèse.',
    template: signedTemplate(`${P1_SAY} = `, P1_TERMS),
    help: `L’opposé de 6x est ${lin(-6, 0)}. L’opposé de −11 est + ${11} : chaque terme change de signe.`,
    bravo: `${lin(P1_1, P1_0)} : les deux termes ont changé de signe.`,
    evidence: linearSigned('oppose', P1_TERMS),
  },
  parenthese: {
    intro: 'Sans dalles, comme sur ta copie : supprime la parenthèse, puis réduis.',
    prompt: 'Supprime la parenthèse et réduis.',
    template: signedTemplate(`${P2_SAY} = `, P2_TERMS),
    help: `${P2_SAY} = ${sum([
      [7, 'x'],
      [-3, 'x'],
      [-5, ''],
    ])} : chaque terme de la parenthèse change de signe.`,
    bravo: `${sum([
      [7, 'x'],
      [-3, 'x'],
      [-5, ''],
    ])} = ${lin(P2_1, P2_0)}. La parenthèse a disparu, les signes ont changé.`,
    evidence: linearSigned('parenthese', P2_TERMS),
  },
  parenthese2: {
    intro: 'Encore un, par écrit : cette fois la parenthèse contient un moins.',
    prompt: 'Supprime la parenthèse et réduis.',
    template: signedTemplate(`${P2B_SAY} = `, P2B_TERMS),
    help: `${P2B_SAY} = ${sum([
      [8, 'x'],
      [-5, 'x'],
      [4, ''],
    ])} : le − 4 de la parenthèse devient + 4.`,
    bravo: `${lin(...linearOf(P2B_TERMS))} : moins devant la parenthèse, et le − 4 est devenu + 4.`,
  },
  facteur: {
    intro: 'Par écrit : le facteur négatif multiplie chaque terme.',
    prompt: 'Développe.',
    template: signedTemplate(`${P3_SAY} = `, P3_TERMS),
    help: `−4 × 2x = ${lin(-4 * 2, 0)}, et −4 × (−1) = + ${-4 * -1} : moins par moins donne plus.`,
    bravo: `${lin(P3_1, P3_0)} : le −4 a multiplié les deux termes, signes compris.`,
    evidence: linearSigned('facteur-negatif', P3_TERMS),
  },
};

export const BREVET = {
  title: 'Deux expressions à simplifier',
  statement: 'On donne <b>A = 9x − (4x + 7)</b> et <b>B = −3(2x − 5)</b>.',
  parts: [
    {
      key: 'parenthese',
      q: 'Supprime la parenthèse et réduis A.',
      template: signedTemplate('A = ', A_TERMS),
      help: 'A = 9x − 4x − 7 : les deux termes de la parenthèse changent de signe.',
      ok: `A = ${lin(A1, A0)}`,
      evidence: linearSigned('parenthese', A_TERMS),
    },
    {
      key: 'facteur-negatif',
      q: 'Développe B.',
      template: signedTemplate('B = ', B_TERMS),
      help: `−3 × 2x = ${lin(-3 * 2, 0)} et −3 × (−5) = + ${-3 * -5}.`,
      ok: `B = ${lin(B1, B0)}`,
      evidence: linearSigned('facteur-negatif', B_TERMS),
    },
    {
      key: 'parenthese',
      q: 'Réduis A + B.',
      template: ['A + B = ', { a: AB1 }, 'x + ', { a: AB0 }],
      help: `${lin(A1, 0)} ${B1 < 0 ? '−' : '+'} ${lin(Math.abs(B1), 0)} = ${lin(AB1, 0)}, et ${A0} + ${B0} = ${AB0}.`.replace(
        /-/g,
        '−',
      ),
      ok: `A + B = ${lin(AB1, AB0)}`,
      evidence: linearPlus('parenthese', AB_TERMS),
    },
    {
      q: `Calcule A + B pour x = ${AT_X}.`,
      template: ['A + B = ', { a: AB1 * AT_X + AB0 }],
      help: `Remplace x par ${AT_X} dans ${lin(AB1, AB0)}.`,
      ok: `${lin(0, AB1 * AT_X)} + ${AB0} = ${AB1 * AT_X + AB0}`,
    },
  ],
};

export const YARD = {
  title: 'L’opposé d’une expression',
  tagline: 'et le moins devant une parenthèse',
  world: 'Le chantier des dalles',
  hello:
    'Bienvenue sur le chantier ! Aujourd’hui, des clients annulent et rendent des dalles. Clique la première étape.',
  goals: [
    'écrire l’opposé d’une expression',
    'supprimer une parenthèse précédée d’un moins, puis réduire',
    'développer k(a + b) quand k est négatif',
  ],
  next: {
    title: 'Développer un produit de deux sommes',
    path: '/courses/college/3e/nombres_calculs/double-distributivite',
  },
  steps: [
    {
      id: 'warm',
      name: 'Échauffement',
      icon: '⚡',
      module: 0,
      gesture: 'toucher',
      text: 'Six calculs rapides sur ce que tu sais déjà : les opposés, réduire, distribuer.',
      bravo: 'Les outils de 4e sont là. La suite : des expressions entières à retourner.',
      rounds: [
        () =>
          quiz({
            intro: 'Six calculs éclair pour réveiller les outils dont on va se servir.',
            items: QUIZ,
            skills: SKILLS,
          }),
      ],
    },
    {
      id: 'story',
      name: 'La commande',
      icon: '💬',
      auto: true,
      text: 'Un client, une commande… et un coup de fil.',
      rounds: [
        () =>
          story([
            {
              art: art.order,
              who: 'LE CLIENT',
              say: `Bonjour ! Pour ma terrasse, il me faut ${STRIPS} bandes de longueur x et ${SMALL} petites dalles : ${exprOf(ORDER)}.`,
              zero: `Commande notée : ${exprOf(ORDER)}. Mon écran compte les dalles : ${ORDER.length}.`,
              chest: String(ORDER.length),
              line: `la commande : ${exprOf(ORDER)}`,
            },
            {
              art: art.cancel,
              who: 'LE CLIENT',
              say: 'Allô ? Finalement j’annule TOUT. Vous pouvez tout reprendre ?',
              zero: 'Annuler, c’est faire disparaître la commande. Il me faut un bon de retour.',
              line: `${exprOf(ORDER)} … annulée`,
            },
            {
              art: art.slip,
              who: 'ZÉRO',
              say: `Sur le bon de retour, j’écris l’opposé de la commande : ce qui, ajouté à ${exprOf(ORDER)}, ne laisse RIEN. Mais c’est quoi, l’opposé de ${exprOf(ORDER)} ?`,
              line: `−(${exprOf(ORDER)}) = ?`,
            },
          ]),
      ],
    },
    {
      id: 'k1',
      name: 'L’opposé',
      icon: '🗝',
      module: 1,
      gesture: 'cliquer · glisser · écrire sa règle · écrire',
      key: { id: 'oppose', name: 'la clé du retour', rule: '$-(a + b) = -a - b$\n$-(a - b) = -a + b$' },
      // stated after the step, in the lesson window: what he has just lived
      lesson: {
        blocks: [
          ['Propriété', 'L’opposé d’une somme est la somme des opposés : $-(a + b) = -a - b$ et $-(a - b) = -a + b$.'],
          ['Vocabulaire', 'Deux expressions *opposées* ont une somme égale à 0.'],
        ],
        example: '$-(2x + 3) = -2x - 3$, car $(2x + 3) + (-2x - 3) = 0$.',
      },
      text: 'Clique une dalle du lot pour la retourner (hachurée = à retirer), puis glisse-la sur la table : elle doit y rencontrer son opposée.',
      bet: {
        q: `Pour annuler la commande ${exprOf(ORDER)}, que faut-il retourner ?`,
        o: [`les ${STRIPS} bandes`, `les ${SMALL} petites`, `les ${ORDER.length} dalles`],
        a: 2,
        show: ORDER,
        showLabel: `la commande : ${exprOf(ORDER)}`,
        pics: [ORDER.filter((o) => o.k === 'strip'), ORDER.filter((o) => o.k === 'unit'), ORDER],
      },
      rounds: [
        () =>
          flipper(
            K1[0].order,
            K1[0].lot,
            `Le client annule ${exprOf(K1[0].order)}. Prépare le lot de retour et vide la table.`,
          ),
        () =>
          flipper(
            K1[1].order,
            K1[1].lot,
            `Cette commande, ${exprOf(K1[1].order)}, contient déjà des dalles à retirer. Que deviennent-elles sur le bon de retour ?`,
          ),
        () =>
          flipper(
            K1[2].order,
            K1[2].lot,
            `J’ai préparé le retour de ${exprOf(K1[2].order)}… un peu vite. Trouve mes erreurs : ne retourne QUE les dalles fautives.`,
            { teach: true },
          ),
        // the slabs fade: outlines that carry their written term — the step before the copy
        () =>
          flipper(
            K1_GHOST,
            K1_GHOST.map((o) => o.neg),
            `Les dalles s’effacent : il ne reste que leur écriture. Le client annule ${exprOf(K1_GHOST)}.`,
            { ghost: true },
          ),
        () =>
          forge({
            intro: `Trois retours réussis. Écris maintenant TA règle ; je la teste sur deux commandes : ${exprOf(TEST_ORDERS.p)} et ${exprOf(TEST_ORDERS.m)}.`,
            evidence: {
              head: ['la commande', 'son opposé'],
              rows: K1.map(({ order }) => [exprOf(order), exprOf(flipAll(order))]),
            },
            sentence: [
              'L’opposé de a + b est ',
              { id: 'p', o: ['−a + b', '−a − b', 'a − b'], a: '−a − b' },
              '. L’opposé de a − b est ',
              { id: 'm', o: ['−a − b', '−a + b', 'a + b'], a: '−a + b' },
              '.',
            ],
            idle: () =>
              cancelTest(
                TEST_ORDERS.p,
                [],
                `commande test n° 1 : ${exprOf(TEST_ORDERS.p)} (puis ${exprOf(TEST_ORDERS.m)})`,
              ),
            lineText: '−(a + b) = ?     −(a − b) = ?',
            test: testOpposite,
            seal: { name: 'l’opposé d’une expression', rule: 'on change le signe de CHAQUE terme' },
          }),
        () => written(WRITTEN.oppose),
      ],
    },
    {
      id: 'k2',
      name: 'La parenthèse',
      icon: '🗝',
      module: 2,
      gesture: 'cliquer · glisser · courir · écrire',
      key: {
        id: 'parenthese',
        name: 'la clé de la parenthèse',
        rule: '$a - (b + c) = a - b - c$\n$a - (b - c) = a - b + c$\n$a + (b - c) = a + b - c$',
      },
      // stated after the step, in the lesson window: what he has just lived
      lesson: {
        blocks: [
          [
            'Méthode',
            'Pour supprimer une parenthèse précédée d’un moins, on change le signe de chaque terme qu’elle contient. Précédée d’un plus, les signes ne changent pas.',
          ],
        ],
        example: '$5x - (2x - 3) = 5x - 2x + 3 = 3x + 3$, alors que $5x + (2x - 3) = 5x + 2x - 3 = 7x - 3$.',
      },
      text: 'Le client ne rend qu’une partie. Chaque dalle rendue arrive sur la table comme son opposée : retourne-la, puis glisse-la.',
      bet: {
        q: `${exprOf(K2[0].base)} − (${exprOf(K2[0].sub)}) : que devient le « + 1 » de la parenthèse ?`,
        o: ['+ 1', '− 1', 'il disparaît'],
        a: 1,
        show: K2[0].sub,
        showLabel: `le client rend : (${exprOf(K2[0].sub)})`,
        pics: [[S('unit')], [S('unit', true)], []],
      },
      rounds: [
        () =>
          subtract(
            K2[0].base,
            K2[0].sub,
            `Le client avait ${exprOf(K2[0].base)} dalles. Il en rend (${exprOf(K2[0].sub)}). Que reste-t-il sur la table ?`,
          ),
        // the CONTRAST: a + before the bracket — nothing changes
        () =>
          subtract(
            K2_PLUS.base,
            K2_PLUS.sub,
            `Cette fois le client AJOUTE (${exprOf(K2_PLUS.sub)}) à ses ${exprOf(K2_PLUS.base)} dalles. Un + devant la parenthèse : que fais-tu des signes ?`,
            { plus: true },
          ),
        () =>
          subtract(
            K2[1].base,
            K2[1].sub,
            `${exprOf(K2[1].base)}, moins (${exprOf(K2[1].sub)}). Attention au − 3 de la parenthèse : que devient-il ?`,
          ),
        // a break, played: three brackets to remove on the run
        () =>
          arcadeBreak({
            intro: 'Pause sur le chantier ! Trois parenthèses à supprimer en courant.',
            gen: genParen,
          }),
        () =>
          subtract(
            K2[2].base,
            K2[2].sub,
            `${exprOf(K2[2].base)}, moins (${exprOf(K2[2].sub)}). Trois termes dans la parenthèse : trois signes à changer — et les dalles s’effacent.`,
            { ghost: true },
          ),
        () =>
          forge({
            intro: `Écris maintenant TA règle des parenthèses ; je la teste sur une commande que tu n’as pas vue : ${exprOf(TEST_PAREN.base)}.`,
            evidence: {
              head: ['le calcul', 'ce qui reste'],
              rows: [
                ...K2.slice(0, 2).map(({ base, sub }) => [
                  `${exprOf(base)} − (${exprOf(sub)})`,
                  poly(...reduce(base).map((v, i) => v - reduce(sub)[i])),
                ]),
                [
                  `${exprOf(K2_PLUS.base)} + (${exprOf(K2_PLUS.sub)})`,
                  poly(...reduce(K2_PLUS.base).map((v, i) => v + reduce(K2_PLUS.sub)[i])),
                ],
              ],
            },
            sentence: [
              'a − (b + c) = a ',
              { id: 'p', ...PAREN_PICKS.p },
              ' ; a − (b − c) = a ',
              { id: 'm', ...PAREN_PICKS.m },
              ' ; a + (b − c) = a ',
              { id: 'k', ...PAREN_PICKS.k },
              '.',
            ],
            idle: () => cancelTest(TEST_PAREN.base, [], `commande test : ${exprOf(TEST_PAREN.base)}`),
            lineText: 'a − (b + c) = ?     a − (b − c) = ?',
            test: testParen,
            seal: { name: 'supprimer une parenthèse', rule: '$-$ devant : chaque signe change · $+$ devant : aucun' },
          }),
        () => written(WRITTEN.parenthese),
        () => written(WRITTEN.parenthese2),
      ],
    },
    {
      id: 'k3',
      name: 'Le facteur négatif',
      icon: '🗝',
      module: 3,
      gesture: 'tamponner · retourner · valider',
      key: {
        id: 'facteur-negatif',
        name: 'la clé du facteur négatif',
        rule: '$-k(a + b) = -ka - kb$\n$-k(a - b) = -ka + kb$',
      },
      // stated after the step, in the lesson window: what he has just lived
      lesson: {
        blocks: [
          [
            'Méthode',
            'Un facteur négatif devant une parenthèse multiplie chaque terme, signe compris : $-k(a + b) = -ka - kb$ et $-k(a - b) = -ka + kb$.',
          ],
        ],
        example: '$-3(2x - 5) = -6x + 15$ : $-3$ fois $2x$, puis $-3$ fois $-5$.',
      },
      text: 'Trois clients rendent le même lot. Tamponne le lot autant de fois qu’il faut, donne à chaque dalle son signe, puis valide.',
      bet: {
        q: `−3(${exprOf(K3[0].lot)}) : combien de dalles 1, et de quelle sorte ?`,
        o: [`${3 * 2} à poser`, `${3 * 2} à retirer`, '2 à retirer'],
        a: 1,
        show: K3[0].lot,
        showLabel: `le lot : (${exprOf(K3[0].lot)}), rendu par trois clients`,
        pics: [many(6, 'unit'), many(6, 'unit', true), many(2, 'unit', true)],
      },
      rounds: [
        () =>
          multiply(
            K3[0].k,
            K3[0].lot,
            `Trois clients rendent chacun le lot (${exprOf(K3[0].lot)}) : −3(${exprOf(K3[0].lot)}). Construis la commande.`,
          ),
        () =>
          multiply(
            K3[1].k,
            K3[1].lot,
            `−2(${exprOf(K3[1].lot)}) : deux retours d’un lot qui contient déjà des dalles à retirer.`,
          ),
        () => multiply(K3[2].k, K3[2].lot, `−(${exprOf(K3[2].lot)}) : un moins tout seul, c’est le facteur −1.`),
        () => written(WRITTEN.facteur),
      ],
    },
    {
      id: 'sprint',
      name: 'La course de Zéro',
      icon: '🏁',
      gesture: 'flèches du clavier · sauter',
      text: 'Tu pilotes Zéro : cours, saute, et pose-le sur la palette qui porte la bonne réponse.',
      bravo: 'Les signes ne te piègent plus, même à toute vitesse.',
      rounds: [
        () =>
          arcade({
            intro: 'À toi de me piloter ! Flèches pour courir, espace pour sauter : pose-moi sur la bonne réponse.',
            gen,
            goals: [6, 10, 14],
          }),
      ],
    },
    {
      id: 'boss',
      name: 'Le grand mur',
      icon: '🧱',
      gesture: 'flèches du clavier · sauter',
      text: 'Le dernier mur avant le brevet : les trois clés de la leçon dans un seul calcul, et Zéro court plus vite.',
      bravo: 'Trois clés dans un seul calcul, en courant : tu es prêt pour le sujet.',
      rounds: [
        () =>
          arcade({
            title: 'Le grand mur',
            intro:
              'Le grand mur ! Chaque calcul mêle une parenthèse et un facteur négatif. Regarde chaque signe avant de sauter.',
            gen: genBoss,
            goals: [3, 5, 6],
            questions: 6,
            boss: true,
          }),
      ],
    },
    {
      id: 'brevet',
      name: 'Défi brevet',
      icon: '🎓',
      module: 5,
      gesture: 'écrire',
      text: 'Un exercice comme sur le sujet : quatre questions qui s’enchaînent.',
      bravo: 'Quatre réponses justes : c’est exactement ce qu’on te demandera.',
      rounds: [() => brevet(BREVET)],
    },
    {
      id: 'fiche',
      name: 'La fiche',
      icon: '📄',
      module: 4,
      auto: true,
      text: 'Ta page de révision : les règles, un exemple, les pièges.',
      rounds: [
        () =>
          fiche({
            rules: [
              {
                rule: '$-(a + b) = -a - b$',
                name: 'l’opposé d’une somme',
                ex: `−(${exprOf(ORDER)}) = ${exprOf(flipAll(ORDER))}`,
              },
              {
                rule: '$-(a - b) = -a + b$',
                name: 'l’opposé d’une différence',
                ex: `−(${exprOf(TEST_ORDERS.m)}) = ${exprOf(flipAll(TEST_ORDERS.m))}`,
              },
              {
                rule: '$a - (b + c) = a - b - c$',
                name: 'moins devant une parenthèse',
                ex: `${P2_SAY} = ${lin(P2_1, P2_0)}`,
              },
              { rule: '$-k(a - b) = -ka + kb$', name: 'facteur négatif', ex: `${P3_SAY} = ${lin(P3_1, P3_0)}` },
            ],
            example: [
              'A = 9x − (4x + 7) − 3(2x − 5)',
              `= ${sum([
                [9, 'x'],
                [-4, 'x'],
                [-7, ''],
                [-6, 'x'],
                [15, ''],
              ])}`,
              `= ${lin(AB1, AB0)}`,
            ],
            traps: [
              'Changer le signe du premier terme seulement : −(a + b) n’est pas −a + b.',
              'Oublier que moins par moins donne plus : −3 × (−5) = + 15.',
              'Réduire avant d’avoir supprimé la parenthèse.',
            ],
            words: [
              ['opposé', 'ce qui, ajouté à l’expression, donne 0'],
              ['développer', 'transformer un produit en somme'],
              ['réduire', 'regrouper les termes de même sorte'],
            ],
          }),
      ],
    },
  ],
};

/** The warm-up: the tools of 4e it stands on (their answers are checked by `yard.test.js`). */
/**
 * WHAT THE WARM-UP MEASURES (the three things of earlier years this lesson rests on) — for its report: the rule in one
 * sentence and an example, three more questions (own numbers), and the lesson it comes from.
 */
export const SKILLS = {
  oppose: {
    name: 'L’opposé d’un nombre',
    recall: 'L’opposé d’un nombre est celui qui, ajouté à lui, donne 0. On change son signe.',
    ex: 'L’opposé de 9 est −9 ; l’opposé de −2 est 2 ; 9 + (−9) = 0.',
    lesson: { title: 'Nombres relatifs (5e)', path: '/courses/college/5e/nombres_calculs/nombres-relatifs-5e' },
    more: [
      { q: 'L’opposé de 12', o: ['−12', '12', '0'], a: 0, why: '12 + ? = 0 : il faut −12.' },
      { q: 'L’opposé de −9', o: ['9', '−9', '0'], a: 0, why: '−9 + ? = 0 : il faut 9.' },
      { q: '−5 + 5', o: ['0', '10', '−10'], a: 0, why: 'Un nombre et son opposé s’annulent.' },
    ],
  },
  reduire: {
    name: 'Réduire : regrouper les x',
    recall: 'On compte les x ensemble, signe compris : on ajoute ou on retire leurs nombres.',
    ex: '4x + 3x = 7x ; 2x − 6x = −4x.',
    lesson: { title: 'Calcul littéral (4e)', path: '/courses/college/4e/nombres_calculs/calcul-litteral-4e' },
    more: [
      { q: '6x + 3x', o: ['9x', '18x', '9x²'], a: 0, why: 'Six x et trois x : neuf x.' },
      { q: '2x − 7x', o: ['−5x', '5x', '−9x'], a: 0, why: 'Deux à poser, sept à retirer : cinq à retirer.' },
      { q: '−4x + 9x', o: ['5x', '−5x', '13x'], a: 0, why: 'Quatre à retirer, neuf à poser : cinq à poser.' },
    ],
  },
  distribuer: {
    name: 'La distributivité simple',
    recall: 'Le facteur devant la parenthèse multiplie CHAQUE terme de la parenthèse.',
    ex: '4(x + 3) = 4 × x + 4 × 3 = 4x + 12.',
    lesson: { title: 'Calcul littéral (4e)', path: '/courses/college/4e/nombres_calculs/calcul-litteral-4e' },
    more: [
      { q: '2(x + 5)', o: ['2x + 10', '2x + 5', 'x + 10'], a: 0, why: 'Le 2 multiplie x et aussi 5.' },
      { q: '5(x + 1)', o: ['5x + 5', '5x + 1', 'x + 5'], a: 0, why: 'Le 5 multiplie x et aussi 1.' },
      { q: '4(2x + 3)', o: ['8x + 12', '8x + 3', '2x + 12'], a: 0, why: '4 × 2x = 8x et 4 × 3 = 12.' },
    ],
  },
};
const QUESTIONS = [
  {
    skill: 'oppose',
    q: 'L’opposé de 7',
    o: ['−7', '7', '0'],
    a: 0,
    why: 'L’opposé de 7 est le nombre qui, ajouté à 7, donne 0.',
  },
  { skill: 'oppose', q: 'L’opposé de −4', o: ['4', '−4', '0'], a: 0, why: '−4 + ? = 0 : il faut ajouter 4.' },
  { skill: 'oppose', q: '6 + (−6)', o: ['0', '12', '−12'], a: 0, why: 'Un nombre et son opposé s’annulent.' },
  {
    skill: 'reduire',
    q: '5x + 2x',
    o: ['7x', '10x', '7x²'],
    a: 0,
    why: 'Cinq bandes x et deux bandes x : sept bandes x.',
  },
  {
    skill: 'reduire',
    q: '3x − 5x',
    o: ['−2x', '2x', '−8x'],
    a: 0,
    why: 'Trois bandes à poser, cinq à retirer : il en reste deux à retirer.',
  },
  {
    skill: 'distribuer',
    q: '3(x + 2)',
    o: ['3x + 6', '3x + 2', 'x + 6'],
    a: 0,
    why: 'Le 3 multiplie chaque terme : 3 × x et 3 × 2.',
  },
];
// after a wrong pallet the yard says what is wrong with HIS choice, one sentence per answer (`null`: the right
// one) — never the right answer (owner, 2026-12-02)
const NO = [
  [null, '7 + 7 ne donne pas 0 : l’opposé change le signe.', '7 + 0 donne 7, pas 0.'],
  [null, '−4 + (−4) ne donne pas 0 : l’opposé change le signe.', '−4 + 0 donne −4, pas 0.'],
  [null, 'Tu as ajouté 6 et 6 : le second est à retirer.', 'Tu as retiré deux fois 6 : le premier est à poser.'],
  [
    null,
    'Tu as multiplié 5 par 2 : on ajoute les nombres de x.',
    'Ajouter des x ne change pas leur sorte : on n’obtient pas de x².',
  ],
  [
    null,
    'Regarde le signe : on retire plus de bandes qu’on n’en pose.',
    'Tu as ajouté 3 et 5 : trois bandes sont à poser, cinq à retirer.',
  ],
  [
    null,
    'Dans ton choix, le 3 n’a multiplié que x : il multiplie chaque terme de la parenthèse.',
    'Dans ton choix, le 3 n’a multiplié que le 2 : il multiplie chaque terme de la parenthèse.',
  ],
];
export const QUIZ = QUESTIONS.map((it, k) => ({ ...it, no: NO[k] }));
