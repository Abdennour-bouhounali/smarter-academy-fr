/**
 * « Le cadre extensible » — the STORY of `double-distributivite` in its flat world `cake-frame` (kit2d): everything the
 * engine plays, nothing it draws. Design: docs/reports/DESIGN_2D_DOUBLE_DISTRIBUTIVITE.md. A day at the pastry shop:
 * Zéro helps Mme Petit, whose cakes bake in an EXTENSIBLE FRAME — its sides are x plus a number of centimetres, x a
 * length nobody knows yet. A cake's area is a product of two sums; a cut along a joint of the frame is a simple
 * distributivity. The opening question — a cake (x + 3) by (x + 2); Léo says its area is x² + 6: is he right? (no,
 * x² + 5x + 6) — is proved at the end as a brevet copy.
 * THREE places, four learning points:
 *   A « Le gâteau »    (P2 then P1) the knife on one joint: two strips, each a simple distributivity; on the other: four
 *                       pieces, x², 3x, 2x, 6 — each term of the first times each term of the second;
 *   B « Le cadre »     (P3) a cake (x + 4) by (x − 1): a strip of 1 cut off and thrown — −x and −4 leave the cake;
 *   C « Le contrôle »  (P4) Léo's developments tested at a value of x he chooses on a measuring frame.
 * Every number is computed again by `story.test.js`. Rules: a wrong answer is told by HIS value, never followed by the
 * right one; no clock; choices dealt anew. French typography is set by `deep()` below.
 */
import { voiceOf } from './voice';

/** French punctuation outside the formulas (narrow no-break space before ? ! ;, no-break space in « » and before :). PURE. */
const frPunct = (s) =>
  s
    .split(/(\$[^$]*\$)/)
    .map((part, i) =>
      i % 2
        ? part
        : part
            .replace(/ ([?!;])/g, ' $1')
            .replace(/ :/g, ' :')
            .replace(/« /g, '« ')
            .replace(/ »/g, ' »'),
    )
    .join('');
const deep = (v) =>
  typeof v === 'string'
    ? frPunct(v)
    : typeof v === 'function'
      ? (...a) => deep(v(...a))
      : Array.isArray(v)
        ? v.map(deep)
        : v && typeof v === 'object'
          ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, deep(x)]))
          : v;

/** A number he typed, written back with a true minus. PURE. */
const num = (v) => String(v).replace('-', '−');
const r = (text) => ({ text, right: true });
const w = (text, why, family) => ({ text, why, ...(family ? { family } : {}) });

const BASE = '/courses/college';

/** The numbers of the story, re-computed by `story.test.js`. A frame (x + p) by (x + q) is `{ p, q }`. */
// place A: the cake of the opening question
export const CAKE = { p: 3, q: 2 };
// place B: the frame (x + 4) by x, the cake (x + 4)(x − 1)
export const SHORT = { p: 4 };
// place C: Léo's two developments, written a2·x² + a1·x + a0
export const CASES = [
  { p: 3, q: -2, leo: { a2: 1, a1: 1, a0: -6 } },
  { p: 5, q: -1, leo: { a2: 1, a1: 4, a0: 5 } },
];

const STORY0 = {
  title: 'Le cadre extensible',
  subtitle: 'Une journée à la pâtisserie',
  lead: '🎂 Le cadre extensible',
  hello:
    'Aujourd’hui, j’aide Mme Petit, la pâtissière du quartier. Elle cuit ses gâteaux dans un cadre extensible : chaque côté mesure x plus un nombre de centimètres, et personne ne connaît encore x.',
  // ── l’accroche: ONE real problem, answered by instinct, proved at the end ──
  hook: {
    ask: 'Mme Petit cuit un gâteau dans un cadre de $x + 3$ sur $x + 2$. Léo, son apprenti, dit : « Son aire, c’est $x^2 + 6$. » A-t-il raison ?',
    answers: [
      ['yes', 'Oui, il a raison'],
      ['no', 'Non, il se trompe'],
      ['unsure', 'Je ne sais pas encore'],
    ],
    after: 'Réponse notée. On la vérifiera ensemble à la fin. En route pour la pâtisserie !',
    right: 'no',
    key: 'quatre-produits',
    closeSay: 'Dernière étape : le calcul de Léo, comme au brevet. Tu as maintenant tout pour conclure.',
    problem: {
      ask: 'Mme Petit cuit un gâteau dans un cadre de $x + 3$ cm sur $x + 2$ cm. 1) Développer et réduire son aire $(x + 3)(x + 2)$. 2) Calculer cette aire pour $x = 10$ de deux façons. 3) Léo dit que l’aire est $x^2 + 6$ : a-t-il raison ?',
      lines: [
        '$(x + 3)(x + 2) = x^2 + 2x +$ [[3]]$x +$ [[6]] $= x^2 +$ [[5]]$x + 6$',
        'Pour $x = 10$ : $13 \\times 12 =$ [[156]] et $10^2 + 5 \\times 10 + 6 =$ [[156]] : l’aire est de [[156]] cm².',
        'Avec $x = 10$, la formule de Léo donne $10^2 + 6 =$ [[106]].',
        'Léo [[se trompe|a raison]] : il oublie les deux bandes $2x$ et $3x$.',
      ],
    },
  },
  // ── the check-up: what the lesson stands on, the easy questions first; never evidence ──
  check: {
    title: 'Le check-up',
    intro:
      'Avant d’ouvrir la pâtisserie, on vérifie ce que tu sais déjà : développer, réduire, les nombres relatifs. On commence doucement.',
    topics: {
      distrib: { name: 'Développer avec la distributivité', path: `${BASE}/4e/nombres_calculs/calcul-litteral-4e` },
      reduire: { name: 'Réduire une expression', path: `${BASE}/5e/nombres_calculs/calcul-litteral-5e` },
      relatifs: { name: 'Calculer avec les nombres relatifs', path: `${BASE}/4e/nombres_calculs/nombres-relatifs-4e` },
      oppose: {
        name: 'L’opposé d’une expression',
        path: `${BASE}/3e/nombres_calculs/developper-et-factoriser/oppose-d-une-expression`,
      },
    },
    questions: [
      {
        topic: 'distrib',
        q: '$2(x + 4) =$',
        right: '$2x + 8$',
        wrong: [
          ['$2x + 4$', 'Le 2 multiplie aussi le 4.'],
          ['$6x$', '2x et 8 ne se réduisent pas : ce ne sont pas les mêmes termes.'],
        ],
      },
      {
        topic: 'reduire',
        q: '$x \\times x =$',
        right: '$x^2$',
        wrong: [
          ['$2x$', '$2x$, c’est $x + x$ : ici on multiplie.'],
          ['$x$', 'x fois x ne donne pas x, sauf pour quelques valeurs.'],
        ],
      },
      {
        topic: 'relatifs',
        q: '$3 \\times (-4) =$',
        right: '$-12$',
        wrong: [
          ['$12$', 'Un positif fois un négatif : le produit est négatif.'],
          ['$-1$', '−1, c’est $3 + (-4)$ : ici on multiplie.'],
        ],
      },
      {
        topic: 'reduire',
        q: '$x^2 + 3x + 2x + 6 =$',
        right: '$x^2 + 5x + 6$',
        wrong: [
          ['$x^2 + 11x$', 'Le 6 n’est pas un terme en x : il reste à part.'],
          ['$6x^2 + 6$', '3x et 2x sont des x : ils ne deviennent pas des x².'],
        ],
      },
      {
        topic: 'oppose',
        q: '$5x - (x - 2) =$',
        right: '$4x + 2$',
        wrong: [
          ['$4x - 2$', 'Le − devant la parenthèse change aussi le signe de −2.'],
          ['$6x - 2$', 'Le x de la parenthèse est retiré : on fait $5x - x$.'],
        ],
      },
      {
        topic: 'relatifs',
        q: '$(-2) \\times (-5) =$',
        right: '$10$',
        wrong: [
          ['$-10$', 'Deux négatifs : le produit est positif.'],
          ['$-7$', '−7, c’est $-2 + (-5)$ : ici on multiplie.'],
        ],
      },
    ],
  },
  // ── the places, in order; `key`: the window each one opens; `module`: the pack's module(s) it completes ──
  places: [
    {
      id: 'gateau',
      name: 'Le gâteau',
      icon: '🎂',
      key: 'quatre-produits',
      module: [1, 2],
      set: {
        cake: CAKE,
        // his first cut: along the vertical joint (two strips side by side) or the horizontal one
        stripsV: [
          r('$x(x + 2) + 3(x + 2)$'),
          w(
            '$x \\times 2 + 3 \\times 2$',
            'Tes bandes mesurent $x + 2$ de long, pas 2 : chaque bande prend toute la longueur.',
            'cross',
          ),
          w('$x(x + 2) + 3$', 'La bande de droite mesure 3 sur $x + 2$ : son aire n’est pas 3.', 'cross'),
        ],
        stripsH: [
          r('$x(x + 3) + 2(x + 3)$'),
          w(
            '$x \\times 3 + 2 \\times 3$',
            'Tes bandes mesurent $x + 3$ de long, pas 3 : chaque bande prend toute la longueur.',
            'cross',
          ),
          w('$x(x + 3) + 2$', 'La bande du bas mesure 2 sur $x + 3$ : son aire n’est pas 2.', 'cross'),
        ],
        dire: [
          r('On multiplie chaque terme de la première parenthèse par chaque terme de la seconde'),
          w(
            'On multiplie les premiers termes entre eux, puis les derniers entre eux',
            'Avec ça, il n’y aurait que deux parts : x² et 6. Le gâteau en a quatre.',
            'cross',
          ),
          w(
            'On additionne les termes des deux parenthèses',
            'Chaque part est une aire : c’est un produit de ses deux côtés.',
            'product',
          ),
        ],
        // other frames: the number of x typed before the knife passes (a new frame after a miss)
        predict: [
          { p: 4, q: 1 },
          { p: 2, q: 5 },
          { p: 3, q: 3 },
        ],
        hugoWhy: [
          r('Il oublie deux parts : les bandes $3x$ et $2x$'),
          w('Il a raison : x fois x, puis 3 fois 2', 'Regarde le gâteau : deux parts n’ont pas d’étiquette.', 'cross'),
          w(
            'Il oublie seulement le nombre 5',
            'Les deux parts sans étiquette sont des bandes en x, pas des nombres seuls.',
            'product',
          ),
        ],
        copy: {
          ask: 'Mme Petit règle son cadre sur $x + 5$ cm par $x + 4$ cm. On note $A$ l’aire du gâteau. 1) Justifier que $A = x(x + 4) + 5(x + 4)$. 2) Développer et réduire $A$. 3) Calculer $A$ pour $x = 10$.',
          lines: [
            'Une coupe le long d’un joint donne deux bandes : $A = x(x + 4) +$ [[5]]$(x + 4)$.',
            'On a appliqué la [[distributivité simple|règle des signes|réduction]].',
            '$A = x^2 +$ [[4]]$x +$ [[5]]$x +$ [[20]] $= x^2 +$ [[9]]$x + 20$',
            'Pour $x = 10$ : $A = 10^2 + 9 \\times 10 + 20 =$ [[210]]. Le gâteau a une aire de [[210]] cm².',
          ],
        },
      },
    },
    {
      id: 'cadre',
      name: 'Le cadre',
      icon: '✂️',
      key: 'signes',
      module: 3,
      set: {
        cake: SHORT,
        dire: [
          r('garde son signe : chaque produit par −1 est négatif'),
          w(
            'perd son signe : on développe comme $(x + 4)(x + 1)$',
            'Ce serait une bande ajoutée : le gâteau grandirait au lieu de rétrécir.',
            'sign',
          ),
          w('ne multiplie que le x', 'Toute la bande part : sa part en x et sa part de 4.', 'cross'),
        ],
        // other cakes with a minus: the number alone typed before the knife passes
        predict: [
          { p: 5, q: -2 },
          { p: 3, q: -4 },
          { p: 6, q: -1 },
        ],
        hugoWhy: [
          r('Il se trompe : $4 \\times (-1)$ donne $-4$'),
          w('Il a raison', 'La bande rouge emporte aussi la part de 4 : elle ne peut pas s’ajouter.', 'sign'),
          w('Il se trompe : on trouve $x^2 + 5x + 4$', 'La bande retire une part en x : elle n’en ajoute pas.', 'sign'),
        ],
        copy: {
          ask: 'Un gâteau mesure $x + 5$ cm sur $x - 2$ cm. Mme Petit en garde une bande de $3x$ cm² pour la vitrine ; on note $A$ l’aire qui reste. 1) Justifier que $A = (x + 5)(x - 2) - 3x$. 2) Développer et réduire $A$. 3) Calculer $A$ pour $x = 6$.',
          lines: [
            'L’aire du gâteau est $(x + 5)(x - 2)$ et on [[retire|ajoute]] la bande : $A = (x + 5)(x - 2) - 3x$.',
            '$(x + 5)(x - 2) = x^2$ [[− 2x|+ 2x]] $+ 5x$ [[− 10|+ 10]] $= x^2 +$ [[3]]$x - 10$',
            '$A = x^2 + 3x - 10 - 3x = x^2 -$ [[10]]',
            'Pour $x = 6$ : $A = 6^2 - 10 =$ [[26]]. Il reste [[26]] cm² de gâteau.',
          ],
        },
      },
    },
    {
      id: 'controle',
      name: 'Le contrôle',
      icon: '🔍',
      key: 'controle',
      module: 4,
      set: {
        cases: CASES,
        start: 4,
        verdict: [
          r('Léo s’est trompé : les deux nombres devraient être égaux'),
          w(
            'Léo a raison : sa formule donne bien un nombre',
            'Pour la même valeur de x, le cadre et la formule devraient donner le même nombre.',
            'test',
          ),
          w(
            'On ne peut rien dire : il faut tester une autre valeur',
            'Une seule valeur qui diffère suffit : les deux expressions ne sont pas égales.',
            'test',
          ),
        ],
        dire: [
          r('le développement contient une erreur'),
          w(
            'le développement est peut-être juste quand même',
            'Deux expressions égales donnent le même nombre pour chaque valeur de x.',
            'test',
          ),
          w(
            'il faut refaire le test avec $x = 0$',
            'La valeur choisie ne change rien : des nombres différents montrent une erreur.',
            'test',
          ),
        ],
        // Hugo's test, (x + 2)(x + 3) = x² + 6, drawn on the same frame
        hugo: { p: 2, q: 3, leo: { a2: 1, a1: 0, a0: 6 } },
        hugoWhy: [
          r('Une valeur qui concorde ne prouve rien : avec $x = 10$, on trouve 156 et 106'),
          w(
            'Il a raison : les deux côtés donnent 6',
            'Essaie une autre valeur : les deux côtés ne concordent plus.',
            'test',
          ),
          w(
            'Il a raison : 0 est une bonne valeur de test',
            'Avec 0, les produits en x valent 0 : ils se cachent.',
            'test',
          ),
        ],
        copy: {
          ask: 'Léo écrit : $(x + 4)(x - 3) = x^2 + x - 12$. 1) Tester cette égalité pour $x = 2$. 2) Ce test suffit-il à prouver l’égalité ? 3) Développer $(x + 4)(x - 3)$ et conclure.',
          lines: [
            'Pour $x = 2$ : $(2 + 4)(2 - 3) =$ [[-6]] et $2^2 + 2 - 12 =$ [[-6]].',
            'Les deux nombres sont [[égaux|différents]] : le test réussit.',
            'Une valeur qui concorde [[ne prouve pas|prouve]] l’égalité : il faut développer.',
            '$(x + 4)(x - 3) = x^2$ [[− 3x|+ 3x]] $+ 4x - 12 = x^2 + x - 12$ : Léo [[a raison|se trompe]].',
          ],
        },
      },
    },
  ],
  // ── the windows: what he has just lived, stated (A7), in the order of the pack's coach (P1 to P4) ──
  windows: {
    'quatre-produits': {
      icon: '🎂',
      title: 'Développer un produit de deux sommes',
      idea: 'Pour développer $(a + b)(c + d)$, on multiplie chaque terme de la première parenthèse par chaque terme de la seconde : $(a + b)(c + d) = ac + ad + bc + bd$. Puis on réduit.',
      formula: '(x + 3)(x + 2) = x^2 + 2x + 3x + 6 = x^2 + 5x + 6',
      method: [
        'Je multiplie le premier terme de la première parenthèse par chaque terme de la seconde.',
        'Je multiplie le deuxième terme de la première parenthèse par chaque terme de la seconde.',
        'J’écris les quatre produits, puis je réduis.',
      ],
      trap: 'Oublier deux produits : $(x + 3)(x + 2)$ n’est pas $x^2 + 6$.',
      exam: {
        ask: 'Développe et réduis $(x + 7)(x + 1)$.',
        answer: ['$(x + 7)(x + 1) = x^2 + x + 7x + 7$.', 'On réduit : $x^2 + 8x + 7$.'],
      },
      short: 'chaque terme par chaque terme',
      lab: { kind: 'quatre-produits' },
    },
    preuve: {
      icon: '🔪',
      title: 'Pourquoi quatre produits',
      idea: 'On applique deux fois la distributivité simple. D’abord $(c + d)$ est un seul facteur : $(a + b)(c + d) = a(c + d) + b(c + d)$. Puis on développe chaque terme : $ac + ad + bc + bd$.',
      formula: '(x + 3)(x + 2) = x(x + 2) + 3(x + 2)',
      method: [
        'Je garde la seconde parenthèse entière et je distribue les termes de la première.',
        'Je développe chacun des deux produits obtenus.',
        'J’obtiens les quatre produits.',
      ],
      trap: 'Distribuer à moitié : dans $x(x + 2) + 3$, le 3 ne multiplie plus la parenthèse.',
      exam: {
        ask: 'Prouve que $(x + 4)(x + 2) = x^2 + 6x + 8$.',
        answer: ['$(x + 4)(x + 2) = x(x + 2) + 4(x + 2)$.', '$= x^2 + 2x + 4x + 8 = x^2 + 6x + 8$.'],
      },
      short: 'deux distributivités simples',
      lab: { kind: 'preuve' },
    },
    signes: {
      icon: '✂️',
      title: 'Développer avec des signes −',
      idea: 'Dans $(a + b)(c + d)$, chaque terme garde son signe : $x - 1$ s’écrit $x + (-1)$, et chaque produit suit la règle des signes. Puis on réduit.',
      formula: '(x + 4)(x - 1) = x^2 - x + 4x - 4 = x^2 + 3x - 4',
      method: [
        'Je repère chaque terme avec son signe.',
        'Je fais les quatre produits avec la règle des signes.',
        'Je réduis : les $x^2$, puis les x, puis les nombres.',
      ],
      trap: 'Perdre un signe : $4 \\times (-1)$ donne $-4$, pas $4$.',
      exam: {
        ask: 'Développe et réduis $A = (x - 3)(x + 5) - 2x$.',
        answer: ['$(x - 3)(x + 5) = x^2 + 5x - 3x - 15 = x^2 + 2x - 15$.', '$A = x^2 + 2x - 15 - 2x = x^2 - 15$.'],
      },
      short: 'chaque produit avec son signe',
      lab: { kind: 'signes' },
    },
    controle: {
      icon: '🔍',
      title: 'Contrôler un développement',
      idea: 'Pour contrôler un développement, on remplace x par une même valeur des deux côtés. Si les deux nombres sont différents, le développement contient une erreur. S’ils sont égaux, ce n’est qu’un indice : seul le calcul prouve.',
      formula: 'x = 10 :\\ (10 + 3)(10 - 2) = 104 = 10^2 + 10 - 6',
      method: [
        'Je choisis une valeur simple de x.',
        'Je calcule l’expression de départ et le développement avec cette valeur.',
        'S’ils diffèrent, il y a une erreur ; s’ils sont égaux, c’est seulement un indice.',
      ],
      trap: 'Croire qu’une valeur qui concorde prouve l’égalité : avec $x = 0$, $(x + 2)(x + 3)$ et $x^2 + 6$ valent tous deux 6.',
      exam: {
        ask: 'Léo écrit $(x + 5)(x - 1) = x^2 + 4x + 5$. Teste avec $x = 2$.',
        answer: [
          '$(2 + 5)(2 - 1) = 7$ et $2^2 + 4 \\times 2 + 5 = 17$.',
          'Les deux nombres diffèrent : Léo s’est trompé.',
        ],
      },
      short: 'une valeur qui diffère prouve une erreur',
      lab: { kind: 'controle' },
    },
  },
  // ── the mistake families (A8) ──
  families: {
    cross: { name: 'Un produit oublié : chaque terme ne multiplie pas chaque terme' },
    product: { name: 'Une somme à la place d’un produit' },
    sign: { name: 'Un signe perdu dans un produit' },
    test: { name: 'Un test par une valeur mal lu' },
  },
  // ── the last round: on the road, the sort, the opening problem written ──
  rush: {
    title: 'La dernière épreuve',
    intro: 'Cinq questions sur la route, puis le tri des calculs, puis le calcul de Léo du début.',
    questions: [
      {
        key: 'quatre-produits',
        q: '$(x + 2)(x + 6) =$',
        right: '$x^2 + 8x + 12$',
        wrong: [
          ['$x^2 + 12$', 'Il manque les deux produits en x.'],
          ['$x^2 + 8x + 8$', '2 et 6 se multiplient : la petite part n’est pas leur somme.'],
        ],
      },
      {
        key: 'preuve',
        q: 'Quelle écriture distribue $(x + 1)(x + 4)$ une première fois ?',
        right: '$x(x + 4) + 1(x + 4)$',
        wrong: [
          ['$x \\times 4 + 1 \\times 4$', 'Chaque terme multiplie toute la parenthèse $x + 4$.'],
          ['$x(x + 4) + 1$', 'Le 1 multiplie aussi toute la parenthèse $x + 4$.'],
        ],
      },
      {
        key: 'signes',
        q: '$(x - 3)(x + 2) =$',
        right: '$x^2 - x - 6$',
        wrong: [
          ['$x^2 - x + 6$', '$-3 \\times 2$ est négatif.'],
          ['$x^2 + 5x - 6$', 'Les deux termes en x n’ont pas le même signe.'],
        ],
      },
      {
        key: 'signes',
        q: '$(x - 4)(x - 1) =$',
        right: '$x^2 - 5x + 4$',
        wrong: [
          ['$x^2 - 5x - 4$', '$-4 \\times (-1)$ : deux négatifs donnent un positif.'],
          ['$x^2 - 3x + 4$', 'Les deux termes en x sont négatifs : ils s’ajoutent.'],
        ],
      },
      {
        key: 'controle',
        q: 'Avec $x = 1$, $(x + 2)(x + 3)$ vaut…',
        right: '$12$',
        wrong: [
          ['$7$', '7, c’est $1^2 + 6$ : ici on calcule $(1 + 2)(1 + 3)$.'],
          ['$6$', '6, c’est $2 \\times 3$ : x vaut 1, pas 0.'],
        ],
      },
    ],
    // four calculations: a line, its verdict — each choice a reason (never a bare verdict)
    sort: [
      {
        key: 'quatre-produits',
        text: '🎂 Nina écrit : $(x + 5)(x + 2) = x^2 + 10$. Elle…',
        choices: [
          r('se trompe : il manque $5x$ et $2x$'),
          w('a raison', 'Le cadre $x + 5$ sur $x + 2$ a quatre parts, pas deux.', 'cross'),
        ],
      },
      {
        key: 'signes',
        text: '✂️ Sam écrit : $(x + 6)(x - 1) = x^2 + 5x - 6$. Il…',
        choices: [
          r('a raison : $-x + 6x = 5x$ et $6 \\times (-1) = -6$'),
          w('se trompe : on trouve $x^2 + 5x + 6$', '$6 \\times (-1)$ est négatif.', 'sign'),
        ],
      },
      {
        key: 'signes',
        text: '✂️ Inès écrit : $(x - 2)(x - 5) = x^2 - 7x - 10$. Elle…',
        choices: [
          r('se trompe : $-2 \\times (-5) = 10$'),
          w('a raison', 'Deux négatifs multipliés donnent un positif.', 'sign'),
        ],
      },
      {
        key: 'controle',
        text: '🔍 Hugo teste $(x + 1)(x + 1) = x^2 + 1$ avec $x = 0$ : les deux côtés valent 1. Il…',
        choices: [
          r('ne prouve rien : avec $x = 1$, on trouve 4 et 2'),
          w('a prouvé l’égalité', 'Une valeur qui concorde ne prouve rien : essaie $x = 1$.', 'test'),
        ],
      },
    ],
  },
  // ── the places' fixed sentences (each one is a line of the voice) ──
  talk: {
    gateau: {
      hello:
        'Mme Petit a cuit un grand gâteau dans son cadre réglé sur $x + 3$ par $x + 2$. Il est pour deux tables : il faut le couper.',
      goalCut: 'Couper le long d’un joint',
      goalCards: 'Poser les quatre étiquettes',
      goalRead: 'Lire tout le gâteau',
      cut: 'Le cadre a deux joints en pointillés. Coupe le long de celui que tu veux.',
      cutQ: 'Pose le couteau sur un joint du cadre.',
      cutHow: 'Glisse le couteau sur une ligne en pointillés.',
      strips: 'Le gâteau est coupé en deux bandes. Chaque bande est un rectangle : son aire est un produit.',
      stripsQ: 'Comment s’écrivent tes deux bandes ?',
      stripsOk: (t) => `Oui : tes deux bandes font ${t}. Chaque bande, c’est une distributivité simple !`,
      cut2: 'Maintenant, coupe le long de l’autre joint.',
      cut2Q: 'Pose le couteau sur l’autre joint.',
      cards: 'Quatre parts ! Mme Petit a préparé une étiquette pour chacune.',
      cardsQ: 'Pose chaque étiquette sur sa part.',
      cardsHow: 'Glisse une étiquette sur la part qu’elle mesure.',
      cardsOk: 'Les quatre parts ont leur étiquette.',
      cardNo: (t, a, b) => `Cette part mesure ${a} sur ${b} : l’étiquette ${t} n’y va pas.`,
      read: 'Maintenant, lis tout le gâteau : les quatre parts ensemble.',
      a1Q: 'Combien de x en tout ? Tape le nombre.',
      a1Small: 'les parts en x, ensemble',
      a1No: (v) => `${num(v)}x ? Les parts en x n’en donnent pas autant : relis leurs étiquettes.`,
      a0Q: 'Et le nombre seul ? Tape-le.',
      a0Small: 'la petite part',
      a0No: (v) => `${num(v)} ? Regarde les deux côtés de la petite part.`,
      // a chain of equalities is cut at each « = » into its own formula: a formula never wraps, and one longer than
      // Zéro's card pushed the sentence and the voice keys out of it (seen by the founder, 2026-12-11)
      readOk: 'Oui : le gâteau fait $(x + 3)(x + 2)$ $= x^2 + 2x + 3x + 6$ $= x^2 + 5x + 6$.',
      dire: 'Alors, comment développe-t-on $(x + 3)(x + 2)$ ?',
      direQ: 'Pour développer $(a + b)(c + d)$…',
      named:
        'Oui ! Chaque terme de la première parenthèse multiplie chaque terme de la seconde : quatre produits, comme les quatre parts.',
      predict: 'Mme Petit règle d’autres cadres. Annonce le nombre de x AVANT que le couteau ne passe.',
      predictQ: (label) => `Le cadre mesure $${label}$. Combien de x aura le gâteau ?`,
      predictSmall: 'tape le nombre',
      predOk: (v) => `Le couteau passe : ${num(v)}x en tout. Bien vu !`,
      predMiss: (v) => `${num(v)}x ? Ce n’est pas ce que donnent les parts. Un autre cadre arrive.`,
      hugo: 'Hugo, le neveu de Mme Petit, regarde le gâteau : « $(x + 3)(x + 2) = x^2 + 6$, c’est simple ! »',
      hugoQ: 'Qu’en penses-tu ?',
      hugoOk: 'Oui. Hugo n’a multiplié que les premiers termes et les derniers : il oublie les bandes $3x$ et $2x$.',
      copy: 'Dernière étape du gâteau : développer, comme au brevet.',
    },
    cadre: {
      hello:
        'Une cliente commande un gâteau de $x + 4$ sur $x - 1$. Le cadre est réglé sur $x + 4$ par x : il est trop profond d’un centimètre.',
      goalCut: 'Couper la bande de 1',
      goalBin: 'Jeter la bande',
      goalRead: 'Lire le gâteau',
      cut: 'Il faut retirer une bande de 1 centimètre tout le long du gâteau.',
      cutQ: 'Pose le couteau sur la ligne en pointillés.',
      cutHow: 'Glisse le couteau sur la ligne.',
      strip:
        'La bande se soulève : elle mesure $x + 4$ sur 1. Ses deux parts quittent le gâteau : elles sont rouges, $-x$ et $-4$.',
      binQ: 'Jette la bande dans le bac des chutes.',
      binHow: 'Glisse la bande sur le bac.',
      binOk: 'La bande est partie. Il reste $x^2 + 4x - x - 4$ : les parts bleues, moins les parts rouges.',
      a1Q: 'Combien de x reste-t-il ? Tape le nombre.',
      a1Small: 'les x qui restent',
      a1No: (v) => `${num(v)}x ? La bande rouge a emporté une part en x : regarde ce qu’elle a retiré.`,
      a0Q: 'Et le nombre seul ? Tape-le avec son signe.',
      a0Small: 'il est parti avec la bande',
      a0No: (v) => `${num(v)} ? Ce nombre est parti avec la bande rouge : pense à son signe.`,
      readOk: 'Oui : $(x + 4)(x - 1)$ $= x^2 - x + 4x - 4$ $= x^2 + 3x - 4$.',
      dire: 'Alors, que devient un signe $-$ quand on développe ?',
      direQ: 'Dans $(x + 4)(x - 1)$, le terme $-1$…',
      named: 'Oui ! Chaque terme garde son signe, et chaque produit suit la règle des signes.',
      predict: 'D’autres commandes arrivent. Annonce le nombre seul AVANT que le couteau ne passe.',
      predictQ: (label) => `Le gâteau mesure $${label}$. Quel est le nombre seul ?`,
      predictSmall: 'tape le nombre, avec son signe',
      predOk: (v) => `Le couteau passe : le nombre seul est ${num(v)}. Bien vu !`,
      predMiss: (v) => `${num(v)} ? Regarde le signe des deux nombres multipliés. Une autre commande arrive.`,
      hugo: 'Hugo développe la commande : « $(x + 4)(x - 1)$ $= x^2 + 3x + 4$. »',
      hugoQ: 'Qu’en penses-tu ?',
      hugoOk: 'Oui. $4 \\times (-1) = -4$ : on trouve $x^2 + 3x - 4$.',
      copy: 'Dernière étape du cadre : développer et réduire, comme au brevet.',
    },
    controle: {
      hello:
        'Léo, l’apprenti de Mme Petit, a développé la commande $(x + 3)(x - 2)$ : il a écrit $x^2 + x - 6$. Mme Petit veut un contrôle avant de cuire.',
      goalFirst: 'Contrôler le premier calcul',
      goalSecond: 'Contrôler le second calcul',
      set: 'On teste avec une valeur de x. Règle le cadre de mesure sur la valeur que tu veux.',
      setQ: 'Règle le cadre sur une valeur de x, puis « C’est réglé ».',
      setHow: 'Glisse le coin du cadre : x va de 4 à 12.',
      setBtn: 'C’est réglé ✓',
      notSet: 'Le cadre n’a pas bougé : glisse son coin sur la valeur que tu choisis.',
      areaQ: (a, b) => `Le cadre mesure ${a} sur ${b} carreaux. Combien de carreaux en tout ?`,
      areaSmall: 'tape le nombre',
      areaNo: (n) => `${num(n)} carreaux ? Le cadre est un rectangle : compte de nouveau ses carreaux.`,
      formQ: (v, f) => `Et la formule de Léo, $${f}$, pour $x = ${v}$ ?`,
      formSmall: 'remplace x par ta valeur',
      formNo: (n) => `${num(n)} ? Remplace x par ta valeur dans chaque terme de la formule de Léo.`,
      agree: (v, n) => `Les deux donnent ${n} pour $x = ${v}$ : le calcul de Léo passe le contrôle.`,
      second: 'Léo a développé une deuxième commande, $(x + 5)(x - 1)$ : il a écrit $x^2 + 4x + 5$. On la teste aussi.',
      disagree: (a, f) => `Le cadre donne ${a} carreaux, la formule de Léo donne ${f}.`,
      verdictQ: 'Alors ?',
      verdictOk: 'Oui ! Une seule valeur suffit à prouver l’erreur. Léo corrige : $(x + 5)(x - 1)$ $= x^2 + 4x - 5$.',
      dire: 'Alors, que prouve un test avec une valeur ?',
      direQ: 'Si les deux côtés donnent des nombres différents pour une valeur, alors…',
      named: 'Oui ! Une valeur où les deux côtés diffèrent prouve une erreur.',
      hugo: 'Hugo teste son calcul $(x + 2)(x + 3) = x^2 + 6$ avec $x = 0$ : « $2 \\times 3 = 6$ et $0 + 6 = 6$. Ça marche, donc c’est juste ! »',
      hugoQ: 'Qu’en penses-tu ?',
      hugoOk:
        'Oui. Avec $x = 0$, les produits en x valent 0 : ils se cachent. Un test qui concorde n’est qu’un indice ; seul le calcul prouve.',
      copy: 'Dernière étape du contrôle : tester un développement, comme au brevet.',
    },
  },
};

export const STORY = deep(STORY0);
STORY.voice = voiceOf(STORY);
