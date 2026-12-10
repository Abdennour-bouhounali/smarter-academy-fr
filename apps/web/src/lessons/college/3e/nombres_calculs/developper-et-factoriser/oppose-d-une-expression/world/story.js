/**
 * « Le festival de la BD » — the STORY of `oppose-d-une-expression` in its flat world `bd-festival` (kit2d): everything
 * the engine plays, nothing it draws. Design: docs/reports/DESIGN_2D_OPPOSE_D_UNE_EXPRESSION.md. A weekend of comics
 * festival: Zéro helps Mme Garnier at her bookshop's stand. Her stock is CARTONS (x albums each, a number nobody
 * knows) and LOOSE ALBUMS; what comes onto the table is blue, what leaves it is red, and a blue and a red piece of the
 * same kind leave the table together. The opening question — the stand had 12x + 30 albums, it sold 4x + 9 on
 * Saturday; Ilyès says 8x + 39 are left: is he right? (no, 8x + 21) — is proved at the end as a brevet copy.
 * THREE places, one learning point each:
 *   A « Le retour »    the OPPOSITE of an expression (P1): a delivery that is not hers, 3x + 5; he fills the return
 *                       note with COPIES of pieces until the table is empty: the note is −3x − 5;
 *   B « La commande »  a MINUS before a bracket (P2): the school's order leaves in a bag written −(2x + 3); every piece
 *                       of the bag is turned over, then the table read: 7x + 4 − (2x + 3) = 5x + 1;
 *   C « Les stands »   a NEGATIVE factor (P3): three neighbour stands are paid back their loan, 2x + 5 each:
 *                       −3(2x + 5) = −6x − 15, first in baskets, then by the factor's chip on each term.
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

/** The numbers of the story, re-computed by `story.test.js`. An expression ax + b is `{ a, b }`. */
// place A: the delivery that is not hers
export const DELIVERY = { a: 3, b: 5 };
// place B: the stand's stock, and the school's order in its bag −(2x + 3)
export const STOCK = { a: 7, b: 4 };
export const ORDER = { a: 2, b: 3 };
// place C: three stands, each lent 2 cartons and 5 albums
export const LOAN = { a: 2, b: 5 };
export const FACTOR = -3;

const STORY0 = {
  title: 'Le festival de la BD',
  subtitle: 'Un week-end au stand de la librairie',
  lead: '📚 Le festival de la BD',
  hello:
    'Ce week-end, c’est le festival de la BD ! J’aide Mme Garnier au stand de sa librairie. Les albums arrivent en cartons, et un carton contient x albums : personne ne sait encore combien.',
  // ── l’accroche: ONE real problem, answered by instinct, proved at the end ──
  hook: {
    ask: 'Le stand avait $12x + 30$ albums. Samedi, il en a vendu $4x + 9$. Ilyès dit : « Il en reste $8x + 39$. » A-t-il raison ?',
    answers: [
      ['yes', 'Oui, il a raison'],
      ['no', 'Non, il se trompe'],
      ['unsure', 'Je ne sais pas encore'],
    ],
    after: 'Réponse notée. On la vérifiera ensemble à la fin. En route pour le festival !',
    right: 'no',
    key: 'parenthese',
    closeSay: 'Dernière étape : le calcul d’Ilyès, comme au brevet. Tu as maintenant tout pour conclure.',
    problem: {
      ask: 'Le stand avait $12x + 30$ albums et il en a vendu $4x + 9$. 1) Écris le nombre d’albums restants sans parenthèses. 2) Réduis-le. 3) Ilyès dit qu’il en reste $8x + 39$ : a-t-il raison ?',
      lines: [
        '$12x + 30 - (4x + 9) = 12x + 30$ [[− 4x|+ 4x]] [[− 9|+ 9]]',
        'Il reste [[8]]$x +$ [[21]] albums.',
        'Ilyès [[se trompe|a raison]] : il n’a pas changé le signe de 9.',
      ],
    },
  },
  // ── the check-up: what the lesson stands on, the easy questions first; never evidence ──
  check: {
    title: 'Le check-up',
    intro:
      'Avant d’ouvrir le stand, on vérifie ce que tu sais déjà : les nombres relatifs, réduire, développer. On commence doucement.',
    topics: {
      relatifs: { name: 'Calculer avec les nombres relatifs', path: `${BASE}/4e/nombres_calculs/nombres-relatifs-4e` },
      reduire: { name: 'Réduire une expression', path: `${BASE}/5e/nombres_calculs/calcul-litteral-5e` },
      distrib: { name: 'Développer avec la distributivité', path: `${BASE}/4e/nombres_calculs/calcul-litteral-4e` },
    },
    questions: [
      {
        topic: 'relatifs',
        q: '$-4 + 9 =$',
        right: '$5$',
        wrong: [
          ['$-13$', 'On ajoute 9 à −4 : on remonte de 9 depuis −4.'],
          ['$13$', '13, c’est $4 + 9$ : le 4 est négatif.'],
        ],
      },
      {
        topic: 'reduire',
        q: '$5x + 2x =$',
        right: '$7x$',
        wrong: [
          ['$7x^2$', 'On additionne des x : 5 x et 2 x font des x, pas des x².'],
          ['$10x$', '10, c’est $5 \\times 2$ : ici on additionne.'],
        ],
      },
      {
        topic: 'relatifs',
        q: '$3 \\times (-2) =$',
        right: '$-6$',
        wrong: [
          ['$6$', 'Un positif fois un négatif : le produit est négatif.'],
          ['$1$', '1, c’est $3 + (-2)$ : ici on multiplie.'],
        ],
      },
      {
        topic: 'distrib',
        q: '$3(x + 2) =$',
        right: '$3x + 6$',
        wrong: [
          ['$3x + 2$', 'Le 3 multiplie aussi le 2.'],
          ['$5x$', '3x et 6 ne se réduisent pas : ce ne sont pas les mêmes termes.'],
        ],
      },
      {
        topic: 'relatifs',
        q: '$-(-6) =$',
        right: '$6$',
        wrong: [
          ['$-6$', 'L’opposé de −6 est le nombre qui, ajouté à −6, donne 0.'],
          ['$0$', '0, c’est $-6 + 6$ : on cherche l’opposé, pas la somme.'],
        ],
      },
      {
        topic: 'reduire',
        q: '$7x - 2x - 3 =$',
        right: '$5x - 3$',
        wrong: [
          ['$2x$', 'Le −3 n’est pas un terme en x : il reste à part.'],
          ['$9x - 3$', '9, c’est $7 + 2$ : ici on retire 2x.'],
        ],
      },
    ],
  },
  // ── the places, in order; `key`: the window each one opens; `module`: the pack's module it completes ──
  places: [
    {
      id: 'retour',
      name: 'Le retour',
      icon: '📦',
      key: 'oppose',
      module: 1,
      set: {
        delivery: DELIVERY,
        // other deliveries, some with albums owed (b < 0): the note picked BEFORE it is sent (a new one after a miss)
        predict: [
          { a: 4, b: -2 },
          { a: 2, b: -6 },
          { a: 5, b: -3 },
        ],
        dire: [
          r('L’opposé d’une expression change le signe de chaque terme'),
          w(
            'L’opposé d’une expression change le signe du premier terme',
            'Ton bon ne rendait que les cartons : les albums restaient sur la table.',
            'first',
          ),
          w(
            'L’opposé d’une expression change le signe du dernier terme',
            'Les cartons aussi doivent repartir : leur signe change aussi.',
            'last',
          ),
        ],
        write: [
          r('$-A = -3x - 5$'),
          w('$-A = -3x + 5$', 'Avec ce bon, les 5 albums ne repartent pas : il en arriverait 5 de plus.', 'first'),
          w('$-A = 3x - 5$', 'Avec ce bon, les cartons ne repartent pas : il en arriverait 3 de plus.', 'last'),
        ],
        hugoWhy: [
          r('Il n’a changé que le signe de 3x : l’opposé est −3x − 5'),
          w(
            'Rien : −3x + 5 est bien l’opposé',
            'Envoie son bon : les cartons partent, mais il reste 10 albums.',
            'first',
          ),
          w('Il fallait écrire 3x − 5', 'Là, ce sont les cartons qui resteraient sur la table.', 'last'),
        ],
        copy: {
          ask: 'Un livreur dépose par erreur 6 cartons de $x$ albums au stand ; il manque 2 albums dans l’un d’eux. On note $B = 6x - 2$ ce qui est arrivé sur la table. 1) Écrire sans parenthèses l’opposé de $B$, le bon de retour. 2) Justifier que la table est vide après le retour. 3) Un carton contient $x = 20$ albums : combien d’albums repartent ?',
          lines: [
            '$-B = -(6x - 2) =$ [[−6x|6x]] [[+ 2|− 2]]',
            '$B + (-B) = 6x - 2 - 6x + 2 =$ [[0]] : la somme d’une expression et de son opposé est [[nulle|positive|négative]].',
            'Pour $x = 20$ : $B = 6 \\times 20 - 2 =$ [[118]]. Il repart [[118]] albums.',
          ],
        },
      },
    },
    {
      id: 'commande',
      name: 'La commande',
      icon: '🎒',
      key: 'parenthese',
      module: 2,
      set: {
        stock: STOCK,
        order: ORDER,
        // other stocks and orders, some packed with albums owed: the albums left typed before the bag is poured
        predict: [
          { stock: { a: 6, b: 2 }, order: { a: 3, b: -4 } },
          { stock: { a: 5, b: 3 }, order: { a: 1, b: -2 } },
          { stock: { a: 6, b: 1 }, order: { a: 2, b: -6 } },
        ],
        dire: [
          r('Un signe − devant une parenthèse change le signe de chaque terme de la parenthèse'),
          w(
            'Un signe − devant une parenthèse change le signe du premier terme seulement',
            'Les 3 albums du sac partent aussi : leur signe change aussi.',
            'first',
          ),
          w(
            'Un signe − devant une parenthèse ne change aucun signe : on enlève la parenthèse',
            'Le sac PART du stand : rien de ce qu’il contient n’arrive sur la table.',
            'keep',
          ),
        ],
        hugoWhy: [
          r('Le − change aussi le signe de −7 : il reste 5x + 7'),
          w(
            'Rien : 5x − 7 est juste',
            'Le sac rend 7 albums dus : ils arrivent sur la table, ils ne partent pas.',
            'first',
          ),
          w(
            'Il fallait trouver 11x − 7',
            'Les 3 cartons du sac partent : on les retire, on ne les ajoute pas.',
            'keep',
          ),
        ],
        copy: {
          ask: 'Dimanche matin, le stand a $9x + 12$ albums. Le collège emporte sa commande : $4x + 5$ albums. On note $A$ le nombre d’albums qui restent. 1) Justifier que $A = 9x + 12 - (4x + 5)$. 2) Développer et réduire $A$. 3) Calculer $A$ pour $x = 20$.',
          lines: [
            'Les albums du collège [[partent|arrivent]] : on les soustrait, $A = 9x + 12 - (4x + 5)$.',
            '$A = 9x + 12$ [[− 4x|+ 4x]] [[− 5|+ 5]]',
            '$A =$ [[5]]$x +$ [[7]]',
            'Pour $x = 20$ : $A =$ [[107]]. Il reste [[107]] albums.',
          ],
        },
      },
    },
    {
      id: 'stands',
      name: 'Les stands',
      icon: '🤝',
      key: 'facteur-negatif',
      module: 3,
      set: {
        stands: ['Bulles', 'Manga', 'Polar'],
        loan: LOAN,
        k: FACTOR,
        // other products with a negative factor and a negative term: the number typed before the chip travels
        predict: [
          { k: -3, e: { a: 4, b: -5 } },
          { k: -2, e: { a: 3, b: -7 } },
          { k: -4, e: { a: 2, b: -3 } },
        ],
        dire: [
          r('Le facteur multiplie chaque terme de la parenthèse, signe compris'),
          w(
            'Le facteur multiplie seulement le premier terme',
            'Chaque panier a reçu les cartons ET les albums du bon : 3 fois 5 albums sont partis.',
            'first',
          ),
          w(
            'Le facteur multiplie chaque terme, mais le signe ne compte pas',
            'Ce que les paniers emportent PART du stand : c’est négatif.',
            'sign',
          ),
        ],
        hugoWhy: [
          r('−3 fois −2 donne +6 : on trouve −3x + 6'),
          w('Rien : −3x − 6 est juste', 'Le jeton −3 posé sur −2 écrit un produit de deux négatifs.', 'sign'),
          w('Il fallait écrire −3x − 2', 'Le jeton multiplie aussi le 2 : il passe sur chaque terme.', 'first'),
        ],
        copy: {
          ask: 'Le stand a $16x$ albums. Quatre stands voisins reprennent chacun leur prêt : 3 cartons où il manque 2 albums, soit $3x - 2$ albums. On note $A$ le nombre d’albums qui restent. 1) Justifier que $A = 16x - 4(3x - 2)$. 2) Développer et réduire $A$. 3) Calculer $A$ pour $x = 20$.',
          lines: [
            'Quatre prêts de $3x - 2$ albums [[partent|arrivent]] : $A = 16x - 4(3x - 2)$.',
            '$-4 \\times 3x =$ [[-12]]$x$ et $-4 \\times (-2) =$ [[8]]',
            '$A = 16x$ [[− 12x|+ 12x]] [[+ 8|− 8]]',
            '$A =$ [[4]]$x +$ [[8]]',
            'Pour $x = 20$ : $A =$ [[88]]. Il reste [[88]] albums.',
          ],
        },
      },
    },
  ],
  // ── the windows: what he has just lived, stated (A7) ──
  windows: {
    oppose: {
      icon: '📦',
      title: 'L’opposé d’une expression',
      idea: 'L’opposé d’une expression $A$ est l’expression $-A$ qui, ajoutée à $A$, donne $0$. Pour l’écrire sans parenthèses, on change le signe de chaque terme.',
      formula: '-(3x + 5) = -3x - 5',
      method: [
        'Je repère chaque terme de l’expression, avec son signe.',
        'Je change le signe de chaque terme : $+$ devient $-$, $-$ devient $+$.',
        'Je vérifie : $A + (-A)$ donne $0$.',
      ],
      trap: 'Ne changer que le signe du premier terme : $-(3x + 5)$ n’est pas $-3x + 5$.',
      exam: {
        ask: 'Écris sans parenthèses l’opposé de $4x - 7$.',
        answer: ['On change le signe de chaque terme.', '$-(4x - 7) = -4x + 7$.'],
      },
      short: 'changer le signe de chaque terme',
      lab: { kind: 'oppose' },
    },
    parenthese: {
      icon: '🎒',
      title: 'Un signe − devant une parenthèse',
      idea: 'Soustraire une expression, c’est ajouter son opposé. Quand une parenthèse est précédée d’un signe $-$, on la supprime en changeant le signe de chaque terme qu’elle contient ; précédée d’un signe $+$, on la supprime sans rien changer.',
      formula: '7x + 4 - (2x + 3) = 7x + 4 - 2x - 3 = 5x + 1',
      method: [
        'Je regarde le signe devant la parenthèse.',
        'Si c’est un $-$, je change le signe de chaque terme de la parenthèse ; si c’est un $+$, je ne change rien.',
        'Je réduis : les x avec les x, les nombres avec les nombres.',
      ],
      trap: 'Changer seulement le premier signe : $7x - (2x + 3)$ n’est pas $7x - 2x + 3$.',
      exam: {
        ask: 'Développe et réduis $9x - (4x - 6)$.',
        answer: ['$9x - (4x - 6) = 9x - 4x + 6$.', 'On réduit : $5x + 6$.'],
      },
      short: 'un − change chaque signe de la parenthèse',
      lab: { kind: 'parenthese' },
    },
    'facteur-negatif': {
      icon: '🤝',
      title: 'Développer avec un facteur négatif',
      idea: 'Pour développer $k(a + b)$, on multiplie chaque terme de la parenthèse par $k$ : $k(a + b) = ka + kb$. Quand $k$ est négatif, on applique la règle des signes à chaque produit.',
      formula: '-3(2x + 5) = -6x - 15',
      method: [
        'Je multiplie le facteur par le premier terme, signe compris.',
        'Je multiplie le facteur par le deuxième terme, signe compris.',
        'J’écris les deux produits l’un après l’autre.',
      ],
      trap: 'Oublier la règle des signes : $-3 \\times (-2)$ donne $6$, pas $-6$.',
      exam: {
        ask: 'Développe $-4(x - 3)$.',
        answer: ['$-4 \\times x = -4x$ et $-4 \\times (-3) = 12$.', 'Donc $-4(x - 3) = -4x + 12$.'],
      },
      short: 'le facteur multiplie chaque terme, signe compris',
      lab: { kind: 'facteur' },
    },
  },
  // ── the mistake families (A8) ──
  families: {
    first: { name: 'Le signe changé sur le premier terme seulement' },
    last: { name: 'Le signe changé sur le dernier terme seulement' },
    keep: { name: 'La parenthèse enlevée sans changer les signes après un −' },
    sign: { name: 'La règle des signes oubliée dans un produit' },
  },
  // ── the last round: on the road, the sort, the opening problem written ──
  rush: {
    title: 'La dernière épreuve',
    intro: 'Cinq questions sur la route, puis le tri des calculs, puis le calcul d’Ilyès du début.',
    questions: [
      {
        key: 'oppose',
        q: 'L’opposé de $2x - 9$ est…',
        right: '$-2x + 9$',
        wrong: [
          ['$-2x - 9$', 'Le −9 garde son signe : un seul terme a changé.'],
          ['$2x + 9$', 'Le 2x garde son signe : un seul terme a changé.'],
        ],
      },
      {
        key: 'parenthese',
        q: '$5x - (x + 4) =$',
        right: '$4x - 4$',
        wrong: [
          ['$4x + 4$', 'Le + 4 est dans la parenthèse : le − change aussi son signe.'],
          ['$6x + 4$', 'Le x de la parenthèse est retiré : on fait $5x - x$.'],
        ],
      },
      {
        key: 'parenthese',
        q: '$3x + (2x - 1) =$',
        right: '$5x - 1$',
        wrong: [
          ['$5x + 1$', 'Un + devant la parenthèse ne change aucun signe.'],
          ['$x - 1$', '$3x + 2x$ ne fait pas x : on ajoute.'],
        ],
      },
      {
        key: 'facteur-negatif',
        q: '$-2(3x + 4) =$',
        right: '$-6x - 8$',
        wrong: [
          ['$-6x + 4$', 'Le −2 multiplie aussi le 4.'],
          ['$-6x + 8$', '$-2 \\times 4$ est négatif.'],
        ],
      },
      {
        key: 'facteur-negatif',
        q: '$-5(x - 2) =$',
        right: '$-5x + 10$',
        wrong: [
          ['$-5x - 10$', '$-5 \\times (-2)$ : deux négatifs donnent un positif.'],
          ['$-5x - 2$', 'Le −5 multiplie aussi le −2.'],
        ],
      },
    ],
    // four calculations: a line, its verdict — each choice a reason (never « faux »)
    sort: [
      {
        key: 'oppose',
        text: '📦 Léo écrit : $-(x + 6) = -x + 6$. Il…',
        choices: [
          r('se trompe : le signe de 6 doit changer aussi'),
          w('a raison', 'Ajoute $x + 6$ et $-x + 6$ : on ne trouve pas 0.', 'first'),
        ],
      },
      {
        key: 'parenthese',
        text: '🎒 Nina écrit : $10x - (3x - 2) = 7x - 2$. Elle…',
        choices: [
          r('se trompe : on trouve $7x + 2$'),
          w('a raison', 'Le − devant la parenthèse change aussi le signe de −2.', 'first'),
        ],
      },
      {
        key: 'parenthese',
        text: '🎒 Sam écrit : $4x + (x - 3) = 5x - 3$. Il…',
        choices: [
          r('a raison : un signe $+$ ne change aucun signe'),
          w('se trompe : on trouve $5x + 3$', 'Devant la parenthèse, c’est un + : aucun signe ne change.', 'keep'),
        ],
      },
      {
        key: 'facteur-negatif',
        text: '🤝 Inès écrit : $-3(x - 5) = -3x - 15$. Elle…',
        choices: [
          r('se trompe : on trouve $-3x + 15$'),
          w('a raison', '$-3 \\times (-5)$ : deux négatifs donnent un positif.', 'sign'),
        ],
      },
    ],
  },
  // ── the places' fixed sentences (each one is a line of the voice) ──
  talk: {
    retour: {
      hello:
        'Un livreur pose sur la table de Mme Garnier trois cartons et cinq albums. Mais ce n’est pas sa commande ! La livraison s’écrit $A = 3x + 5$.',
      goalNote: 'Remplir le bon de retour',
      goalWrite: 'Écrire −A sans parenthèses',
      note: 'Il faut tout renvoyer. Sur le bon de retour, chaque pièce rouge fait partir une pièce bleue de la même sorte.',
      noteQ: 'Remplis le bon de retour pour que la table soit VIDE.',
      noteHow: 'Glisse des pièces du plateau sur le bon. Touche une pièce du bon pour l’enlever. Puis « Envoyer ».',
      sendBtn: 'Envoyer 📮',
      noteEmpty: 'Le bon est vide : glisse dessus des pièces du plateau.',
      noteFull: 'Le bon est plein : touche une pièce pour l’enlever.',
      noteOk:
        'La table est vide ! Ton bon rend trois cartons et cinq albums : il s’écrit $-3x - 5$. C’est l’opposé de A.',
      leftover: (e) =>
        `La table n’est pas vide : il y resterait ${e}. Ton bon ne rend pas toute la livraison : corrige-le.`,
      dire: 'Alors, comment écrit-on l’opposé de la livraison ?',
      direQ: 'L’opposé d’une expression…',
      named: 'Oui ! L’opposé change le signe de chaque terme. A plus son opposé, la table est vide : ça fait 0.',
      write: 'Mme Garnier écrit le bon au propre : l’opposé de A se note $-A$, ou $-(3x + 5)$.',
      writeQ: 'Comment s’écrit $-A$ sans parenthèses ?',
      writeOk: 'Oui : $-(3x + 5) = -3x - 5$. Chaque signe a changé.',
      predict:
        'D’autres livraisons arrivent par erreur, parfois avec des albums dus. Choisis le bon de retour AVANT de l’envoyer.',
      predictQ: (e) => `La livraison est ${e}. Quel bon de retour vide la table ?`,
      predictSmall: 'chaque pièce doit repartir',
      predOk: 'La table est vide : ton bon était l’opposé de la livraison !',
      predMiss: (e) => `Avec ce bon, il reste ${e} sur la table. Une autre livraison arrive.`,
      hugo: 'Hugo, du stand voisin, écrit : « L’opposé de $3x + 5$, c’est $-3x + 5$. »',
      hugoQ: 'Qu’a fait Hugo ?',
      hugoOk: 'Oui. Avec le bon de Hugo, les cinq albums ne repartent pas : on change le signe de chaque terme.',
      copy: 'Dernière étape du retour : un opposé, comme au brevet.',
    },
    commande: {
      hello:
        'Le stand de Mme Garnier a sept cartons et quatre albums : $7x + 4$. Une école vient chercher sa commande, préparée dans un sac.',
      goalBag: 'Vider le sac de la commande',
      goalRead: 'Lire ce qui reste au stand',
      bagQ: 'Le sac PART du stand. Pose-le sur la table, puis retourne chaque pièce du sac.',
      bagHow: 'Glisse le sac sur la table. Touche chaque pièce du sac pour la retourner. Puis « Ranger la table ».',
      tidyBtn: 'Ranger la table 🧹',
      bagFirst: 'Le sac est encore à côté : pose-le d’abord sur la table.',
      notBag: 'Cette pièce est au stand : retourne seulement les pièces du sac.',
      notAll: (n, total) =>
        `Tu as retourné ${n} pièce${n > 1 ? 's' : ''} sur ${total} : tout ce que contient le sac part du stand.`,
      poured: 'Le sac est sur la table : ses pièces sont entourées.',
      turnedOk: 'Toutes les pièces du sac sont retournées. Une bleue et une rouge de la même sorte s’en vont ensemble.',
      cartonsQ: 'Combien de cartons reste-t-il au stand ?',
      cartonsSmall: 'les x qui restent',
      albumsQ: 'Combien d’albums seuls reste-t-il ?',
      albumsSmall: 'les albums qui restent',
      countNo: (v) => `${num(v)} ? Compte de nouveau ce qui reste sur la table.`,
      readOk: 'Oui : il reste $5x + 1$. Et le calcul s’écrit $7x + 4 - (2x + 3) = 7x + 4 - 2x - 3 = 5x + 1$.',
      dire: 'Alors, que fait un signe $-$ devant une parenthèse ?',
      direQ: 'Un signe − devant une parenthèse…',
      named:
        'Oui ! Un signe $-$ devant une parenthèse change le signe de chaque terme qu’elle contient. Un signe $+$ ne change rien.',
      predict:
        'D’autres écoles passent commande, parfois en rendant des albums. Annonce les albums qui restent AVANT qu’on vide le sac.',
      predictQ: (label) => `Le sac s’écrit ${label}. Combien d’albums seuls restera-t-il ?`,
      predictSmall: 'tape le nombre, avec son signe',
      predOk: (v) => `On vide le sac : il reste ${num(v)} albums seuls. Bien vu !`,
      predMiss: (v) =>
        `Avec ${num(v)} albums, le compte n’y est pas : regarde le signe de chaque pièce du sac. Une autre école arrive.`,
      hugo: 'Hugo calcule le stock de son stand : « $8x - (3x - 7) = 5x - 7$. »',
      hugoQ: 'Qu’en penses-tu ?',
      hugoOk: 'Oui. Le signe $-$ change le signe de chaque terme : $8x - 3x + 7 = 5x + 7$.',
      copy: 'Dernière étape de la commande : développer et réduire, comme au brevet.',
    },
    stands: {
      hello:
        'Hier, trois stands voisins ont prêté chacun deux cartons et cinq albums à Mme Garnier. Aujourd’hui, elle les rend.',
      goalBaskets: 'Rendre le prêt aux trois stands',
      goalBoard: 'Développer avec le jeton',
      basketsQ: 'Pose une copie du bon de prêt dans le panier de chaque stand.',
      basketsHow: 'Glisse le bon sur chaque panier : le bon reste sur la table.',
      basketsOk: 'Les trois paniers sont pleins : tout ce qu’ils contiennent part du stand, trois fois $2x + 5$.',
      xQ: 'Le stand perd combien de x ? Tape le nombre avec son signe.',
      xSmall: 'ce qui part est négatif',
      xNo: (v) => `${num(v)} x ? Compte les cartons des trois paniers, et pense au signe de ce qui part.`,
      nQ: 'Et combien d’albums seuls ? Tape le nombre avec son signe.',
      nSmall: 'ce qui part est négatif',
      nNo: (v) => `${num(v)} albums ? Compte les albums des trois paniers, et pense au signe de ce qui part.`,
      lostOk: 'Oui : le stand perd $-6x - 15$. On l’écrit $-3(2x + 5) = -6x - 15$.',
      board: 'Mme Garnier connaît un chemin plus court : le jeton $-3$ passe sur chaque terme du bon.',
      boardQ: 'Pose le jeton −3 sur chaque terme de la parenthèse.',
      boardHow: 'Glisse le jeton sur un terme : le produit s’écrit.',
      boardOk: 'Les deux produits sont écrits : le jeton a multiplié chaque terme, signe compris.',
      dire: 'Alors, comment développe-t-on avec un facteur négatif ?',
      direQ: 'Pour développer $-3(2x + 5)$…',
      named:
        'Oui ! Le facteur multiplie chaque terme de la parenthèse, et la règle des signes s’applique à chaque produit.',
      predict: 'D’autres prêts se rendent. Annonce le nombre seul AVANT que le jeton ne passe.',
      predictQ: (p) => `Développe ${p} : quel est le nombre seul ?`,
      predictSmall: 'tape le nombre, avec son signe',
      predOk: (v) => `Le jeton passe : le nombre seul est ${num(v)}. Bien vu !`,
      predMiss: (v) => `${num(v)} ? Regarde le signe des deux nombres que le jeton multiplie. Un autre prêt arrive.`,
      hugo: 'Hugo développe : « $-3(x - 2) = -3x - 6$. »',
      hugoQ: 'Qu’en penses-tu ?',
      hugoOk: 'Oui. $-3 \\times (-2) = 6$ : $-3(x - 2) = -3x + 6$.',
      copy: 'Dernière étape des stands : développer avec un facteur négatif, comme au brevet.',
    },
  },
};

export const STORY = deep(STORY0);
STORY.voice = voiceOf(STORY);
