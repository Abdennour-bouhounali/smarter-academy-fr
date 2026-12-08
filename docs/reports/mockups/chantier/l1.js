/**
 * Lesson 1 — « L’opposé d’une expression et les parenthèses » (3e, unit « Développer et factoriser »).
 * Learning points: P1 the opposite of an expression changes the sign of EACH term; P2 remove a bracket that follows a
 * minus, then reduce; P3 expand k(a + b) with k negative.
 * Situation: a customer cancels or returns slabs; the return slip is the opposite of the order.
 */
import { mount, el, text, sum, person, zeroArt, backdrop, FILL, NEG } from './core.js';
import { S, many, flipper, subtract, multiply, cancelTest, exprOf, reduce } from './gestures.js';
import { story, quiz, sprint, forge, written, brevet, fiche } from './panels.js';

const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pickOne = (a) => a[rnd(0, a.length - 1)];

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
    zeroArt(null, 760, 300, 1.9, '5');
    pile(390, 384, [
      ['strip', 2],
      ['unit', 3],
    ]);
    el('rect', { x: 330, y: 250, width: 300, height: 50, rx: 14, fill: '#0e1426', opacity: 0.85 });
    text('la commande : 2x + 3', 480, 283, 22).style.fill = '#fff';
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
    text('« J’annule tout ! »', 450, 172, 28).style.fill = '#16203d';
    pile(390, 384, [
      ['strip', 2],
      ['unit', 3],
    ]);
  },
  slip() {
    backdrop();
    zeroArt(null, 220, 290, 2.1, '?');
    el('rect', { x: 420, y: 90, width: 400, height: 290, rx: 14, fill: '#f4f6ff', transform: 'rotate(-3 620 235)' });
    text('BON DE RETOUR', 620, 150, 24).style.fill = '#16203d';
    text('−(2x + 3) = ?', 620, 240, 42).style.fill = '#16203d';
    el('rect', { x: 470, y: 290, width: 300, height: 34, rx: 6, fill: NEG, opacity: 0.85 });
  },
};

// —— the forge of key 1: his rule makes the return lot of x + 2 and of x − 2; the table says whether all cancels ——
const LOTS = {
  '−a − b': [S('strip', true), ...many(2, 'unit', true)],
  '−a + b': [S('strip', true), ...many(2, 'unit')],
  'a − b': [S('strip'), ...many(2, 'unit', true)],
  'a + b': [S('strip'), ...many(2, 'unit')],
};
function testOpposite(pickd) {
  const cases = [
    [[S('strip'), ...many(2, 'unit')], LOTS[pickd.p], 'x + 2'],
    [[S('strip'), ...many(2, 'unit', true)], LOTS[pickd.m], 'x − 2'],
  ];
  for (const [order, lot, name] of cases) {
    const left = cancelTest(order, lot, `la commande ${name} et ton lot de retour, ensemble`);
    if (left.length)
      return {
        ok: false,
        line: `−(${name}) = ${exprOf(lot)} ?`,
        msg: `Avec ta règle, le retour de ${name} est ${exprOf(lot)}. Sur la table il reste ${sum([
          [reduce(left)[1], 'x'],
          [reduce(left)[2], ''],
        ])} : la commande n’est pas annulée.`,
      };
  }
  return {
    ok: true,
    line: '−(a + b) = −a − b     −(a − b) = −a + b',
    msg: 'Sur les deux commandes, ton lot annule tout. Ta règle est scellée : prendre l’opposé, c’est changer le signe de CHAQUE terme.',
  };
}

// —— the sprint: three families of bare calculations, taken from the lesson's own computations ——
function gen() {
  const fam = rnd(0, 2),
    a = rnd(2, 6),
    b = pickOne([-9, -7, -5, -4, -3, -2, 2, 3, 4, 5, 7, 9]);
  const inner = sum([
    [a, 'x'],
    [b, ''],
  ]);
  if (fam === 0)
    return {
      q: `−(${inner})`,
      o: [
        sum([
          [-a, 'x'],
          [-b, ''],
        ]),
        sum([
          [-a, 'x'],
          [b, ''],
        ]),
        sum([
          [a, 'x'],
          [-b, ''],
        ]),
      ],
      a: 0,
    };
  if (fam === 1) {
    const c = a + rnd(1, 5);
    return {
      q: `${c}x − (${inner})`,
      o: [
        sum([
          [c - a, 'x'],
          [-b, ''],
        ]),
        sum([
          [c - a, 'x'],
          [b, ''],
        ]),
        sum([
          [c + a, 'x'],
          [-b, ''],
        ]),
      ],
      a: 0,
    };
  }
  const k = rnd(2, 5),
    inner2 = sum([
      [1, 'x'],
      [b, ''],
    ]);
  return {
    q: `−${k}(${inner2})`,
    o: [
      sum([
        [-k, 'x'],
        [-k * b, ''],
      ]),
      sum([
        [-k, 'x'],
        [k * b, ''],
      ]),
      sum([
        [-k, 'x'],
        [-b, ''],
      ]),
    ],
    a: 0,
  };
}

const LESSON = {
  id: 'l1',
  n: 1,
  title: 'L’opposé d’une expression',
  tagline: 'et le moins devant une parenthèse',
  world: 'Le chantier des dalles',
  hello:
    'Bienvenue sur le chantier ! Aujourd’hui, des clients annulent et rendent des dalles. Clique la première étape.',
  goals: [
    'écrire l’opposé d’une expression',
    'supprimer une parenthèse précédée d’un moins, puis réduire',
    'développer k(a + b) quand k est négatif',
  ],
  next: { title: 'Développer un produit de deux sommes', href: 'chantier-lecon-2.html' },
  steps: [
    {
      id: 'warm',
      name: 'Échauffement',
      icon: '⚡',
      gesture: 'toucher',
      text: 'Six calculs rapides sur ce que tu sais déjà : les opposés, réduire, distribuer.',
      bravo: 'Les outils de 4e sont là. La suite : des expressions entières à retourner.',
      rounds: [
        () =>
          quiz({
            intro: 'Six calculs éclair pour réveiller les outils dont on va se servir.',
            items: [
              {
                q: 'L’opposé de 7',
                o: ['−7', '7', '0'],
                a: 0,
                why: 'L’opposé de 7 est le nombre qui, ajouté à 7, donne 0.',
              },
              { q: 'L’opposé de −4', o: ['4', '−4', '0'], a: 0, why: '−4 + ? = 0 : il faut ajouter 4.' },
              { q: '6 + (−6)', o: ['0', '12', '−12'], a: 0, why: 'Un nombre et son opposé s’annulent.' },
              { q: '5x + 2x', o: ['7x', '10x', '7x²'], a: 0, why: 'Cinq bandes x et deux bandes x : sept bandes x.' },
              {
                q: '3x − 5x',
                o: ['−2x', '2x', '−8x'],
                a: 0,
                why: 'Trois bandes à poser, cinq à retirer : il en reste deux à retirer.',
              },
              {
                q: '3(x + 2)',
                o: ['3x + 6', '3x + 2', 'x + 6'],
                a: 0,
                why: 'Le 3 multiplie chaque terme : 3 × x et 3 × 2.',
              },
            ],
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
              say: 'Bonjour ! Pour ma terrasse, il me faut 2 bandes de longueur x et 3 petites dalles : 2x + 3.',
              zero: 'Commande notée : 2x + 3. Mon écran compte les dalles : 5.',
              chest: '5',
              line: 'la commande : 2x + 3',
            },
            {
              art: art.cancel,
              who: 'LE CLIENT',
              say: 'Allô ? Finalement j’annule TOUT. Vous pouvez tout reprendre ?',
              zero: 'Annuler, c’est faire disparaître la commande. Il me faut un bon de retour.',
              line: '2x + 3 … annulée',
            },
            {
              art: art.slip,
              who: 'ZÉRO',
              say: 'Sur le bon de retour, j’écris l’opposé de la commande : ce qui, ajouté à 2x + 3, ne laisse RIEN. Mais c’est quoi, l’opposé de 2x + 3 ?',
              line: '−(2x + 3) = ?',
            },
          ]),
      ],
    },
    {
      id: 'k1',
      name: 'L’opposé',
      icon: '🗝',
      gesture: 'cliquer · glisser · écrire sa règle',
      key: { name: 'la clé du retour', rule: '−(a + b) = −a − b\n−(a − b) = −a + b' },
      text: 'Clique une dalle du lot pour la retourner (hachurée = à retirer), puis glisse-la sur la table : elle doit y rencontrer son opposée.',
      bet: {
        q: 'Pour annuler la commande 2x + 3, que faut-il retourner ?',
        o: ['les 2 bandes', 'les 3 petites', 'les 5 dalles'],
        a: 2,
      },
      rounds: [
        () =>
          flipper(
            [...many(2, 'strip'), ...many(3, 'unit')],
            [false, false, false, false, false],
            'Le client annule 2x + 3. Prépare le lot de retour et vide la table.',
          ),
        () =>
          flipper(
            [S('sq'), S('strip'), ...many(2, 'unit', true)],
            [false, false, true, true],
            'Cette commande, x² + x − 2, contient déjà des dalles à retirer. Que deviennent-elles sur le bon de retour ?',
          ),
        () =>
          flipper(
            [...many(2, 'strip', true), ...many(3, 'unit')],
            [true, false, false, true, false],
            'Un apprenti a préparé le retour de −2x + 3… n’importe comment. Vérifie chaque dalle avant de la glisser.',
          ),
        () =>
          forge({
            intro:
              'Trois retours réussis. Écris maintenant TA règle ; je la teste sur deux commandes : x + 2 et x − 2.',
            evidence: {
              head: ['la commande', 'son opposé'],
              rows: [
                ['2x + 3', '−2x − 3'],
                ['x² + x − 2', '−x² − x + 2'],
                ['−2x + 3', '2x − 3'],
              ],
            },
            sentence: [
              'L’opposé de a + b est ',
              { id: 'p', o: ['−a + b', '−a − b', 'a − b'], a: '−a − b' },
              '. L’opposé de a − b est ',
              { id: 'm', o: ['−a − b', '−a + b', 'a + b'], a: '−a + b' },
              '.',
            ],
            idle: () => cancelTest([S('strip'), ...many(2, 'unit')], [], 'commande test n° 1 : x + 2 (puis x − 2)'),
            lineText: '−(a + b) = ?     −(a − b) = ?',
            test: testOpposite,
            seal: { name: 'l’opposé d’une expression', rule: 'on change le signe de CHAQUE terme' },
          }),
      ],
    },
    {
      id: 'k2',
      name: 'La parenthèse',
      icon: '🗝',
      gesture: 'cliquer · glisser',
      key: { name: 'la clé de la parenthèse', rule: 'a − (b + c) = a − b − c\na − (b − c) = a − b + c' },
      text: 'Le client ne rend qu’une partie. Chaque dalle rendue arrive sur la table comme son opposée : retourne-la, puis glisse-la.',
      bet: {
        q: '5x + 4 − (2x + 1) : que devient le « + 1 » de la parenthèse ?',
        o: ['+ 1', '− 1', 'il disparaît'],
        a: 1,
      },
      rounds: [
        () =>
          subtract(
            [...many(5, 'strip'), ...many(4, 'unit')],
            [...many(2, 'strip'), S('unit')],
            'Le client avait 5x + 4 dalles. Il en rend (2x + 1). Que reste-t-il sur la table ?',
          ),
        () =>
          subtract(
            [...many(6, 'strip'), ...many(2, 'unit')],
            [S('strip'), ...many(3, 'unit', true)],
            '6x + 2, moins (x − 3). Attention au − 3 de la parenthèse : que devient-il ?',
          ),
        () =>
          subtract(
            [S('sq'), ...many(3, 'strip')],
            [S('sq'), ...many(2, 'strip', true), S('unit')],
            'x² + 3x, moins (x² − 2x + 1). Trois termes dans la parenthèse : trois signes à changer.',
          ),
        () =>
          written({
            intro: 'Sans dalles, comme sur ta copie : supprime la parenthèse, puis réduis.',
            prompt: 'Supprime la parenthèse et réduis.',
            template: ['7x − (3x + 5) = ', { a: 4 }, 'x ', { a: '−', o: ['+', '−'] }, ' ', { a: 5 }],
            help: '7x − (3x + 5) = 7x − 3x − 5 : chaque terme de la parenthèse change de signe.',
            bravo: '7x − 3x − 5 = 4x − 5. La parenthèse a disparu, les signes ont changé.',
          }),
      ],
    },
    {
      id: 'k3',
      name: 'Le facteur négatif',
      icon: '🗝',
      gesture: 'tamponner · retourner · valider',
      key: { name: 'la clé du facteur négatif', rule: '−k(a + b) = −ka − kb\n−k(a − b) = −ka + kb' },
      text: 'Trois clients rendent le même lot. Tamponne le lot autant de fois qu’il faut, donne à chaque dalle son signe, puis valide.',
      bet: {
        q: '−3(x + 2) : combien de dalles 1, et de quelle sorte ?',
        o: ['6 à poser', '6 à retirer', '2 à retirer'],
        a: 1,
      },
      rounds: [
        () =>
          multiply(
            -3,
            [S('strip'), ...many(2, 'unit')],
            'Trois clients rendent chacun le lot (x + 2) : −3(x + 2). Construis la commande.',
          ),
        () =>
          multiply(
            -2,
            [S('strip'), ...many(4, 'unit', true)],
            '−2(x − 4) : deux retours d’un lot qui contient déjà des dalles à retirer.',
          ),
        () =>
          multiply(
            -1,
            [S('sq'), S('strip', true), S('unit')],
            '−(x² − x + 1) : un moins tout seul, c’est le facteur −1.',
          ),
        () =>
          written({
            intro: 'Par écrit : le facteur négatif multiplie chaque terme.',
            prompt: 'Développe.',
            template: ['−4(2x − 1) = ', { a: -8 }, 'x ', { a: '+', o: ['+', '−'] }, ' ', { a: 4 }],
            help: '−4 × 2x = −8x, et −4 × (−1) = + 4 : moins par moins donne plus.',
            bravo: '−8x + 4 : le −4 a multiplié les deux termes, signes compris.',
          }),
      ],
    },
    {
      id: 'sprint',
      name: 'Le sprint',
      icon: '🏁',
      gesture: 'toucher vite',
      text: 'Soixante secondes. Un calcul, trois réponses, tu touches la bonne.',
      bravo: 'Les signes ne te piègent plus, même à toute vitesse.',
      rounds: [
        () =>
          sprint({
            intro: 'Soixante secondes de signes : opposé, parenthèse, facteur négatif. Prêt ?',
            gen,
            goals: [6, 10, 14],
          }),
      ],
    },
    {
      id: 'brevet',
      name: 'Défi brevet',
      icon: '🎓',
      gesture: 'écrire',
      text: 'Un exercice comme sur le sujet : quatre questions qui s’enchaînent.',
      bravo: 'Quatre réponses justes : c’est exactement ce qu’on te demandera.',
      rounds: [
        () =>
          brevet({
            title: 'Deux expressions à simplifier',
            statement: 'On donne <b>A = 9x − (4x + 7)</b> et <b>B = −3(2x − 5)</b>.',
            parts: [
              {
                q: 'Supprime la parenthèse et réduis A.',
                template: ['A = ', { a: 5 }, 'x ', { a: '−', o: ['+', '−'] }, ' ', { a: 7 }],
                help: 'A = 9x − 4x − 7 : les deux termes de la parenthèse changent de signe.',
                ok: 'A = 5x − 7',
              },
              {
                q: 'Développe B.',
                template: ['B = ', { a: -6 }, 'x ', { a: '+', o: ['+', '−'] }, ' ', { a: 15 }],
                help: '−3 × 2x = −6x et −3 × (−5) = + 15.',
                ok: 'B = −6x + 15',
              },
              {
                q: 'Réduis A + B.',
                template: ['A + B = ', { a: -1 }, 'x + ', { a: 8 }],
                help: '5x − 6x = −x, et −7 + 15 = 8.',
                ok: 'A + B = −x + 8',
              },
              {
                q: 'Calcule A + B pour x = 3.',
                template: ['A + B = ', { a: 5 }],
                help: 'Remplace x par 3 dans −x + 8.',
                ok: '−3 + 8 = 5',
              },
            ],
          }),
      ],
    },
    {
      id: 'fiche',
      name: 'La fiche',
      icon: '📄',
      auto: true,
      text: 'Ta page de révision : les règles, un exemple, les pièges.',
      rounds: [
        () =>
          fiche({
            rules: [
              { rule: '−(a + b) = −a − b', name: 'l’opposé d’une somme', ex: '−(2x + 3) = −2x − 3' },
              { rule: '−(a − b) = −a + b', name: 'l’opposé d’une différence', ex: '−(x − 2) = −x + 2' },
              { rule: 'a − (b + c) = a − b − c', name: 'moins devant une parenthèse', ex: '7x − (3x + 5) = 4x − 5' },
              { rule: '−k(a − b) = −ka + kb', name: 'facteur négatif', ex: '−4(2x − 1) = −8x + 4' },
            ],
            example: ['A = 9x − (4x + 7) − 3(2x − 5)', '= 9x − 4x − 7 − 6x + 15', '= −x + 8'],
            traps: [
              'Changer le signe du premier terme seulement : −(a + b) n’est pas −a + b.',
              'Oublier que moins par moins donne plus : −3 × (−5) = + 15.',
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
mount(LESSON);
