/**
 * « Les affiches du vernissage » — the STORY of `pourcentage-d-evolution` in its flat world `affiches-du-vernissage`
 * (kit2d): everything the engine plays, nothing it draws. Design: docs/reports/DESIGN_2D_POURCENTAGE_D_EVOLUTION.md.
 * The day of the opening of the photo club's exhibition « Notre quartier »: Zéro gets the posters ready — the copy room
 * of the collège, the stationer's, the town's print shop. The opening question — a poster of 20 € whose price rises by
 * 20 % then falls by 20 %: 20 € again? (20 × 1,2 × 0,8 = 19,20 €: less) — is proved at the end as a brevet copy.
 * THREE places (GAME_WORLD.md §0 A4, rule « the number of stages fits the lesson »):
 *   A « La salle de repro » — the MULTIPLIER of an increase (P1): the copy's template is BUILT from a copy of the whole
 *     photo and copies of its bands of 10 %; then the wall of prints, an orthonormal graph cm → cm (x ↦ 1,2x);
 *   B « La papeterie » — what REMAINS after a decrease (P2): the coins of the discount go back to the club's cash box;
 *   C « Le grand traceur » — TWO evolutions in a row are ONE multiplication, and its percentage is read against 1 (P3);
 *     the starting value (a division by the multiplier) is a BEAT of this place, not a place of its own.
 * Every number is computed again by `story.test.js`, in whole numbers. Rules: GAME_WORLD.md §0 (a wrong answer is told
 * by HIS value, never followed by the right one; no clock; choices dealt anew). French typography (a narrow space
 * before ? ! ;, a no-break space before : and inside « », a number never leaves its unit) is set by `deep()` below.
 */
import { voiceOf } from './voice';

const BASE = '/courses/college';

/** French punctuation outside the formulas. PURE. */
const frPunct = (s) =>
  s
    .split(/(\$[^$]*\$)/)
    .map((part, i) =>
      i % 2
        ? part
        : part
            .replace(/ ([?!;])/g, ' $1')
            .replace(/ :/g, ' :')
            .replace(/(\d) (cm|€|minutes|adhérents|entrées)(?=[\s,.;:!?)»  ]|$)/g, '$1 $2')
            .replace(/« /g, '« ')
            .replace(/ »/g, ' »'),
    )
    .join('');
const deep = (v) =>
  typeof v === 'string'
    ? frPunct(v)
    : typeof v === 'function'
      ? (...a) => frPunct(v(...a))
      : Array.isArray(v)
        ? v.map(deep)
        : v && typeof v === 'object'
          ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, deep(x)]))
          : v;

const r = (text) => ({ text, right: true });
const w = (text, why, family) => ({ text, why, ...(family ? { family } : {}) });
/** « 20 % » in a formula; `sp`: with its sign (« +20 % », « −20 % »). */
const pc = (t) => `$${String(t).replace('.', '{,}')}\\,\\%$`;
const sp = (t) => `$${t < 0 ? '-' : '+'}${String(Math.abs(t)).replace('.', '{,}')}\\,\\%$`;

const STORY0 = {
  title: 'Les affiches du vernissage',
  subtitle: 'Le club photo expose ce soir',
  lead: '📸 Club photo',
  hello:
    'Ce soir, c’est le vernissage de l’expo du club photo : « Notre quartier ». Nour et Sacha comptent sur moi pour les affiches. Aujourd’hui, tout s’agrandit, tout se réduit… en pourcentage !',
  // ── l’accroche: ONE real problem, answered by instinct, proved at the end ──
  hook: {
    ask: `Le club vend ses affiches 20 €. Le tirage coûte plus cher cette année : le club augmente son prix de ${pc(20)}. Le soir du vernissage, il fait ${sp(-20)} sur tout. Ce soir-là, une affiche coûte…`,
    answers: [
      ['same', '20 €, comme avant'],
      ['less', 'Moins de 20 €'],
      ['more', 'Plus de 20 €'],
      ['unsure', 'Je ne sais pas encore'],
    ],
    after: 'Réponse notée. On la vérifiera ensemble à la fin. En route pour la salle de repro !',
    right: 'less',
    key: 'suite',
    closeSay: 'Dernière étape : le prix de l’affiche, comme au brevet. Tu as maintenant tout pour le prouver.',
    problem: {
      ask: `Le club vend ses affiches 20 €. Il augmente ce prix de ${pc(20)}, puis, le soir du vernissage, le baisse de ${pc(20)}. 1) Calcule le prix après l’augmentation. 2) Calcule le prix le soir du vernissage. 3) Compare-le au prix de départ : quel est le pourcentage d’évolution en tout ?`,
      lines: [
        `Augmenter de ${pc(20)}, c’est multiplier par [[1,2]] : $20 \\times 1{,}2 =$ [[24]] €.`,
        `Diminuer de ${pc(20)}, c’est multiplier par [[0,8]] : $24 \\times 0{,}8 =$ [[19,2]] €.`,
        'En tout, le prix a été multiplié par $1{,}2 \\times 0{,}8 =$ [[0,96]].',
        'Ce soir-là, l’affiche coûte [[moins de 20 €|20 €, comme avant|plus de 20 €]].',
        'C’est une baisse de [[4]] $\\%$.',
      ],
    },
  },
  // ── the check-up: what the lesson stands on, the easy questions first; never evidence ──
  check: {
    title: 'Le check-up',
    intro:
      'Avant la salle de repro, on vérifie ce que tu sais déjà : prendre un pourcentage, multiplier par un décimal, la proportionnalité. On commence doucement.',
    topics: {
      pourcent: {
        name: 'Proportions et pourcentages (5e)',
        path: `${BASE}/5e/organisation_gestion_donnees_fonctions/proportions-et-pourcentages`,
      },
      prop: {
        name: 'La quatrième proportionnelle (4e)',
        path: `${BASE}/4e/organisation_gestion_donnees_fonctions/quatrieme-proportionnelle`,
      },
      lineaire: {
        name: 'Fonction linéaire et proportionnalité (3e)',
        path: `${BASE}/3e/organisation_gestion_donnees_fonctions/fonction-lineaire`,
      },
    },
    questions: [
      {
        topic: 'pourcent',
        q: `${pc(10)} de 70, c’est :`,
        right: '7',
        wrong: [
          ['10', '10, c’est le pourcentage lui-même : il faut en prendre la part de 70.'],
          ['700', `700, c’est 70 multiplié par 10 : ${pc(10)}, c’est un dixième.`],
        ],
      },
      {
        topic: 'pourcent',
        q: `${pc(50)} de 80, c’est :`,
        right: '40',
        wrong: [
          ['50', '50, c’est le pourcentage lui-même : il faut en prendre la part de 80.'],
          ['30', `30, c’est $80 - 50$ : prendre ${pc(50)}, c’est prendre la moitié.`],
        ],
      },
      {
        topic: 'pourcent',
        q: `${pc(20)} de 50, c’est :`,
        right: '10',
        wrong: [
          ['20', '20, c’est le pourcentage lui-même : il faut en prendre la part de 50.'],
          ['30', `30, c’est $50 - 20$ : prendre ${pc(20)}, ce n’est pas retirer 20.`],
        ],
      },
      {
        topic: 'pourcent',
        q: '$\\dfrac{8}{100}$ s’écrit aussi :',
        right: '0,08',
        wrong: [
          ['0,8', '0,8, c’est 8 dixièmes : ici, ce sont des centièmes.'],
          ['0,008', '0,008, c’est 8 millièmes : ici, ce sont des centièmes.'],
        ],
      },
      {
        topic: 'pourcent',
        q: '$50 \\times 1{,}2 = ?$',
        right: '60',
        wrong: [
          ['51,2', '51,2, c’est $50 + 1{,}2$ : ici, on multiplie.'],
          ['70', '70, c’est $50 + 20$ : or $0{,}2$ fois 50 ne fait que 10.'],
        ],
      },
      {
        topic: 'pourcent',
        q: `${pc(25)} de 40, c’est :`,
        right: '10',
        wrong: [
          ['25', '25, c’est le pourcentage lui-même : il faut en prendre la part de 40.'],
          ['15', `15, c’est $40 - 25$ : prendre ${pc(25)}, c’est prendre le quart.`],
        ],
      },
      {
        topic: 'prop',
        q: '3 cahiers coûtent 6 €. 5 cahiers coûtent :',
        right: '10 €',
        wrong: [
          ['8 €', '8 €, c’est 6 € plus 2 € : or deux cahiers de plus coûtent 4 €.'],
          ['30 €', '30 €, c’est $6 \\times 5$ : mais 6 € est le prix de 3 cahiers, pas d’un seul.'],
        ],
      },
      {
        topic: 'lineaire',
        q: '$g$ est linéaire et $g(10) = 12$. Son coefficient est :',
        right: '1,2',
        wrong: [
          ['2', '2, c’est $12 - 10$ : le coefficient d’une fonction linéaire est un quotient.'],
          ['120', '120, c’est $12 \\times 10$ : on divise l’image par le nombre de départ.'],
        ],
      },
    ],
  },
  // ── the places, in order; `key`: the window each one opens; `module`: the pack's module it completes ──
  places: [
    {
      id: 'repro',
      name: 'La salle de repro',
      icon: '🖨️',
      key: 'hausse',
      module: 1,
      set: {
        orders: [
          { photo: 50, t: 20 },
          { photo: 40, t: 30 },
        ],
        // the wall of prints at +20 %: the first is the copy he has just made, the two others he computes
        wall: { t: 20, photos: [50, 30, 40] },
        // the orders a prediction is dealt from (the first one first)
        predict: [
          { photo: 50, t: 8 },
          { photo: 60, t: 35 },
          { photo: 40, t: 45 },
          { photo: 50, t: 12 },
        ],
        reverse: { photo: 50, copy: 63 },
        trap: { photos: [50, 100], plus: 20 },
        jade: { t: 5, wrote: 150 },
        dire: [
          r('$1{,}2$ : la photo entière, plus $0{,}2$ fois la photo'),
          w(
            '$0{,}2$ : les deux bandes ajoutées',
            '$0{,}2$ fois la photo, ce sont seulement les deux bandes ajoutées : la copie garde aussi la photo entière.',
            'part',
          ),
          w(
            '$1{,}02$',
            `$1{,}02$ n’ajouterait que 2 centièmes de la photo : une copie de 51 cm. Ici, la copie a gagné ${pc(20)}.`,
            'rank',
          ),
          w(
            '$20$',
            'Multiplier par 20 donnerait une copie de 10 mètres ! Le 20 de la commande est un pourcentage de la photo.',
            'points',
          ),
        ],
        line: [
          r('Ils sont alignés avec l’origine : la copie est proportionnelle à la photo'),
          w(
            'Ils sont sur la diagonale « copie = photo »',
            'Sur la diagonale, la copie aurait la largeur de la photo : ces points sont au-dessus.',
          ),
          w(
            'La copie gagne 20 cm à chaque fois',
            'De 36 à 48, puis de 48 à 60 : la copie gagne 12 cm quand la photo en gagne 10.',
            'points',
          ),
        ],
        trapList: [
          r(`Non : 20 cm, c’est ${pc(40)} de la petite photo, mais ${pc(20)} de la grande`),
          w(
            `Oui : ajouter 20 cm, c’est toujours ${sp(20)}`,
            `Regarde le tapis : la copie de la petite photo arrive à ${pc(140)}, pas à ${pc(120)}.`,
            'points',
          ),
          w(
            'Oui : les deux copies gagnent la même largeur',
            'La même largeur, oui ; mais chaque pourcentage se mesure sur SA photo : regarde les deux marques.',
            'points',
          ),
        ],
        jadeList: [
          r(`${pc(5)}, c’est $0{,}05$ : elle a écrit $0{,}5$`),
          w(
            'Aucune : $1 + 5$ donne $1{,}5$',
            `Regarde sa copie sur le tapis : elle arrive à ${pc(150)}, la moitié de la photo en plus.`,
            'rank',
          ),
          w(
            'Il fallait écrire $\\times 0{,}05$',
            '$\\times 0{,}05$ ne garderait que 5 centièmes de la photo : une copie minuscule.',
            'part',
          ),
        ],
        copy: {
          ask: `Un club compte 160 adhérents. Leur nombre augmente de ${pc(25)}. 1) Par quel nombre multiplie-t-on 160 ? 2) Combien d’adhérents le club compte-t-il maintenant ?`,
          lines: [
            `Augmenter de ${pc(25)} revient à multiplier par $1 + \\dfrac{25}{100} =$ [[1,25]].`,
            '$160 \\times 1{,}25 =$ [[200]] adhérents.',
            'Ce coefficient est plus [[grand|petit]] que 1 : le nombre d’adhérents augmente.',
          ],
        },
      },
    },
    {
      id: 'papeterie',
      name: 'La papeterie',
      icon: '🪙',
      key: 'baisse',
      module: 2,
      set: {
        // each price is laid as ten equal pieces: one piece is 10 % of the price
        orders: [
          { name: 'la rame de papier', price: 20, piece: 2, kind: 'coin', t: 30 },
          { name: 'le cadre', price: 50, piece: 5, kind: 'note', t: 20 },
        ],
        predict: [
          { name: 'un lot de punaises', price: 80, t: 25 },
          { name: 'un rouleau de kraft', price: 60, t: 5 },
          { name: 'une boîte de pinces', price: 50, t: 40 },
          { name: 'un carton à dessin', price: 60, t: 15 },
        ],
        reverse: { price: 20, paid: 17 },
        trap: { price: 10, n: 2, t: 50 },
        malik: { t: 20 },
        dire: [
          r('$0{,}7 \\times 20$ : les 7 dixièmes qui restent sur le comptoir'),
          w(
            '$0{,}3 \\times 20$',
            '$0{,}3 \\times 20 = 6$ : ce sont les pièces reparties dans la caisse, pas celles qui restent.',
            'part',
          ),
          w('$1{,}3 \\times 20$', '$1{,}3 \\times 20$ dépasse 20 € : ce serait payer plus cher, pas moins.', 'sign'),
          w(
            '$20 - 0{,}3$',
            `$20 - 0{,}3$ retire 30 centimes : la remise est ${pc(30)} du prix, soit trois pièces de 2 €.`,
            'points',
          ),
        ],
        trapList: [
          r(`Non : il paie 15 € au lieu de 20 €, les trois quarts : ${sp(-25)}`),
          w(
            `Oui : c’est écrit ${sp(-50)}`,
            'Compte les pièces : 5 reviennent dans la caisse, sur les 20 posées. Ce n’est pas la moitié.',
            'points',
          ),
          w(
            `Non : la remise est de ${pc(5)}`,
            `5, c’est le nombre d’euros qui reviennent ; sur 20 €, cela fait bien plus que ${pc(5)}.`,
            'points',
          ),
        ],
        malikList: [
          r('Il a multiplié par ce qui part : il faut multiplier par ce qui reste'),
          w(
            `Aucune : ${pc(20)}, c’est bien $0{,}2$`,
            `$0{,}2$ est bien ${pc(20)} ; mais multiplier par $0{,}2$ ne garde que la remise.`,
            'part',
          ),
          w(
            'Il fallait écrire $\\times 1{,}2$',
            '$\\times 1{,}2$ ferait payer plus cher : c’est une augmentation.',
            'sign',
          ),
        ],
        copy: {
          ask: `Une séance de sport dure 60 minutes. Sa durée est réduite de ${pc(35)}. 1) Par quel nombre multiplie-t-on 60 ? 2) Combien de minutes dure la nouvelle séance ?`,
          lines: [
            `Diminuer de ${pc(35)} revient à multiplier par $1 - \\dfrac{35}{100} =$ [[0,65]].`,
            '$60 \\times 0{,}65 =$ [[39]] minutes.',
            'Ce coefficient est plus [[petit|grand]] que 1 : la durée diminue.',
          ],
        },
      },
    },
    {
      id: 'traceur',
      name: 'Le grand traceur',
      icon: '🗞️',
      key: 'suite',
      // it also proves the reading of a percentage in a multiplier (P3): the second window after it
      module: 3,
      set: {
        photo: 50,
        job1: [20, -20],
        // the jobs a prediction is dealt from (the first one first)
        predict: [
          [10, 10],
          [20, 25],
          [-20, -25],
          [50, -50],
        ],
        frame: { width: 60, t: 25 },
        swap: [-20, 20],
        theo: { a: 15, b: -10 },
        dire: [
          r(`La baisse de ${pc(20)} est prise sur 60 cm, pas sur 50 cm`),
          w(
            '$+20 - 20 = 0$ : le traceur s’est déréglé',
            'Le traceur a bien fait les deux zooms. Les deux pourcentages ne portent pas sur la même largeur : ils ne s’ajoutent pas.',
            'add',
          ),
          w(
            'Une baisse retire toujours plus qu’une hausse',
            `Pas toujours : ${sp(25)} puis ${sp(-20)} ramenait pile au départ.`,
            'undo',
          ),
        ],
        trapList: [
          r('Non : $0{,}8 \\times 1{,}2$ fait aussi $0{,}96$ : encore 48 cm'),
          w(
            'Oui : cette fois, la hausse rattrape la baisse',
            `La hausse de ${pc(20)} porte sur l’affiche réduite, 40 cm : elle n’ajoute que 8 cm.`,
            'undo',
          ),
          w(
            'Non : elle finit à 52 cm',
            `52 cm, ce serait gagner 2 cm ; or la hausse de ${pc(20)} porte sur 40 cm et n’ajoute que 8 cm.`,
            'add',
          ),
        ],
        theoList: [
          r('Il a ajouté les pourcentages : ce sont les coefficients qui se multiplient'),
          w(
            'Aucune : $15 - 10 = 5$',
            `La baisse de ${pc(10)} porte sur l’affiche déjà agrandie, pas sur la photo de départ : $15 - 10$ ne marche pas.`,
            'add',
          ),
          w(`Il fallait écrire ${sp(-5)}`, 'L’affiche finit plus large que la photo : ce n’est pas une baisse.', 'add'),
        ],
        copy: {
          ask: `Une médiathèque compte 400 entrées par semaine. Ce nombre augmente de ${pc(15)}, puis diminue de ${pc(20)}. 1) Par quel nombre a-t-on multiplié 400 en tout ? 2) Combien d’entrées compte-t-elle à la fin ? 3) Quel est le pourcentage d’évolution en tout ?`,
          lines: [
            'On multiplie par $1{,}15$, puis par [[0,8]] : en tout, par $1{,}15 \\times 0{,}8 =$ [[0,92]].',
            '$400 \\times 0{,}92 =$ [[368]] entrées.',
            'Ce coefficient est plus petit que 1 : c’est une [[diminution|augmentation]] de [[8]] $\\%$.',
          ],
        },
      },
    },
  ],
  // ── the windows: what he has just lived, stated (A7); none uses a word of a later place ──
  windows: {
    hausse: {
      icon: '🖨️',
      title: 'Augmenter d’un pourcentage',
      idea: `Augmenter une grandeur de $t\\,\\%$, c’est garder la grandeur entière et lui ajouter $t\\,\\%$ d’elle-même : on la multiplie par $1 + \\dfrac{t}{100}$. Ce nombre s’appelle le coefficient multiplicateur.`,
      formula: '+\\,t\\,\\% \\;\\Longleftrightarrow\\; \\times \\left(1 + \\dfrac{t}{100}\\right)',
      method: [
        `On écrit le pourcentage en centièmes : ${pc(20)}, c’est $0{,}2$ ; ${pc(5)}, c’est $0{,}05$.`,
        `On ajoute 1, la grandeur entière : ${sp(20)} donne $1{,}2$ ; ${sp(5)} donne $1{,}05$.`,
        'On multiplie : $50 \\times 1{,}2 = 60$. L’évolution est la fonction linéaire $x \\mapsto 1{,}2x$.',
      ],
      trap: `${sp(5)}, ce n’est pas $\\times 1{,}5$ : $1{,}5$ ajouterait la moitié. Et ajouter 20 cm n’est pas ajouter ${pc(20)}.`,
      exam: {
        ask: `Un loyer de 600 € augmente de ${pc(4)}. Par quel nombre le multiplie-t-on ? Quel est le nouveau loyer ?`,
        answer: [
          `Augmenter de ${pc(4)} revient à multiplier par $1 + \\dfrac{4}{100} = 1{,}04$.`,
          '$600 \\times 1{,}04 = 624$ : le nouveau loyer est 624 €.',
        ],
      },
      short: '$+t\\,\\%$ : $\\times \\left(1 + \\dfrac{t}{100}\\right)$',
      lab: { kind: 'line', t: 20 },
    },
    baisse: {
      icon: '🪙',
      title: 'Diminuer d’un pourcentage',
      idea: `Diminuer une grandeur de $t\\,\\%$, c’est n’en garder que ce qui reste : on la multiplie par $1 - \\dfrac{t}{100}$. Ce coefficient multiplicateur est plus petit que 1.`,
      formula: '-\\,t\\,\\% \\;\\Longleftrightarrow\\; \\times \\left(1 - \\dfrac{t}{100}\\right)',
      method: [
        `On écrit le pourcentage en centièmes : ${pc(30)}, c’est $0{,}3$.`,
        `On le retire de 1 : ${sp(-30)} donne $0{,}7$, la part qui reste.`,
        'On multiplie : $20 \\times 0{,}7 = 14$. L’évolution est la fonction linéaire $x \\mapsto 0{,}7x$.',
      ],
      trap: `Multiplier par $0{,}3$ pour une baisse de ${pc(30)} : $0{,}3$ donne ce qui part, pas ce qui reste.`,
      exam: {
        ask: `Un trajet de 80 minutes est raccourci de ${pc(15)}. Par quel nombre multiplie-t-on 80 ? Combien dure le trajet ?`,
        answer: [
          `Diminuer de ${pc(15)} revient à multiplier par $1 - \\dfrac{15}{100} = 0{,}85$.`,
          '$80 \\times 0{,}85 = 68$ : le trajet dure 68 minutes.',
        ],
      },
      short: '$-t\\,\\%$ : $\\times \\left(1 - \\dfrac{t}{100}\\right)$',
      lab: { kind: 'line', t: -30 },
    },
    suite: {
      icon: '🗞️',
      title: 'Deux évolutions de suite',
      idea: 'Deux évolutions de suite, ce sont deux multiplications de suite : les coefficients se multiplient, les pourcentages ne s’ajoutent pas. La deuxième évolution porte sur la valeur déjà changée.',
      formula: '\\times\\, k_1 \\text{ puis } \\times\\, k_2 \\;\\Longleftrightarrow\\; \\times\\, (k_1 \\times k_2)',
      method: [
        `On écrit chaque coefficient : ${sp(20)} donne $1{,}2$ ; ${sp(-20)} donne $0{,}8$.`,
        'On les multiplie : $1{,}2 \\times 0{,}8 = 0{,}96$. L’ordre ne change rien.',
        'Pour revenir à la valeur de départ, on divise par le coefficient : $60 \\div 1{,}25 = 48$.',
      ],
      trap: `${sp(20)} puis ${sp(-20)} ne ramène pas au départ : la baisse porte sur une valeur plus grande. Et pour retrouver le départ, on ne retire pas le même pourcentage : on divise.`,
      exam: {
        ask: `Un prix augmente de ${pc(10)}, puis encore de ${pc(10)}. Par quel nombre a-t-il été multiplié en tout ?`,
        answer: [
          'Chaque hausse multiplie par $1{,}1$.',
          `En tout : $1{,}1 \\times 1{,}1 = 1{,}21$. Le prix a augmenté de ${pc(21)}, pas de ${pc(20)}.`,
        ],
      },
      short: 'Deux évolutions : les coefficients se multiplient',
      lab: { kind: 'chain' },
    },
    taux: {
      icon: '🔎',
      title: 'Lire le pourcentage dans un coefficient',
      idea: 'Le pourcentage d’évolution se lit en comparant le coefficient multiplicateur à 1 : au-dessus de 1, c’est une augmentation ; en dessous de 1, une diminution. L’écart avec 1 donne le pourcentage.',
      formula: '\\times\\, k \\;\\Longleftrightarrow\\; (k - 1) \\times 100\\,\\%',
      method: [
        `$1{,}35$ dépasse 1 de $0{,}35$ : une augmentation de ${pc(35)}.`,
        `$0{,}96$ est à $0{,}04$ sous 1 : une diminution de ${pc(4)}.`,
        'Avec deux valeurs, on calcule d’abord le coefficient : $44 \\div 50 = 0{,}88$.',
      ],
      trap: `Lire ${sp(-96)} dans le coefficient $0{,}96$ : ${pc(96)}, c’est ce qui reste. La baisse est de ${pc(4)}.`,
      exam: {
        ask: 'Une largeur passe de 200 cm à 230 cm. Quel est le pourcentage d’évolution ?',
        answer: [
          'Le coefficient multiplicateur est $230 \\div 200 = 1{,}15$.',
          `$1{,}15 - 1 = 0{,}15$ : c’est une augmentation de ${pc(15)}.`,
        ],
      },
      short: '$\\times k$ : on compare $k$ à 1',
      lab: { kind: 'read' },
    },
  },
  // ── the mistake families (A8) ──
  families: {
    part: { name: 'La part prise pour le tout' },
    rank: { name: 'Les centièmes mal placés' },
    points: { name: 'Un pourcentage pris pour une quantité' },
    sign: { name: 'Une baisse écrite comme une hausse' },
    add: { name: 'Les pourcentages ajoutés' },
    undo: { name: 'La même baisse pour annuler une hausse' },
    backpct: { name: 'Le pourcentage retiré de l’arrivée' },
    backmul: { name: 'Multiplier pour revenir au départ' },
    read: { name: 'Ce qui reste lu comme la baisse' },
  },
  // ── the last round: on the road, the sort, the opening problem written ──
  rush: {
    title: 'La dernière épreuve',
    intro: 'Cinq questions sur la route du collège, puis le tri des bons de zoom, puis le prix de l’affiche du début.',
    questions: [
      {
        key: 'hausse',
        q: `Augmenter de ${pc(35)}, c’est multiplier par :`,
        right: '1,35',
        wrong: [
          ['0,35', '0,35 ne donne que la part ajoutée : il manque la grandeur entière.'],
          ['1,035', `1,035, ce serait ${sp(3.5)} : 35 centièmes s’écrivent 0,35.`],
        ],
      },
      {
        key: 'baisse',
        q: `Diminuer de ${pc(15)}, c’est multiplier par :`,
        right: '0,85',
        wrong: [
          ['0,15', '0,15 donne ce qui part : on multiplie par ce qui reste.'],
          ['1,15', '1,15 est plus grand que 1 : c’est une augmentation.'],
        ],
      },
      {
        key: 'suite',
        q: `${sp(10)} puis ${sp(10)}, c’est multiplier en tout par :`,
        right: '1,21',
        wrong: [
          ['1,2', '1,2, c’est ajouter les deux pourcentages : la deuxième hausse porte sur une valeur déjà augmentée.'],
          ['1,1', '1,1, c’est une seule des deux hausses.'],
        ],
      },
      {
        key: 'suite',
        q: `Après une hausse de ${pc(25)}, un prix vaut 60 €. Avant, il valait :`,
        right: '48 €',
        wrong: [
          ['45 €', `45 €, c’est 60 € moins ${pc(25)} de 60 € : or les ${pc(25)} portaient sur le prix de départ.`],
          ['75 €', '75 €, c’est 60 € encore augmenté : le prix de départ est plus petit.'],
        ],
      },
      {
        key: 'taux',
        q: 'Multiplier par $0{,}88$, c’est :',
        right: `baisser de ${pc(12)}`,
        wrong: [
          [`baisser de ${pc(88)}`, `${pc(88)}, c’est ce qui reste, pas ce qui part.`],
          [`augmenter de ${pc(12)}`, 'Ce coefficient est plus petit que 1 : la valeur diminue.'],
        ],
      },
    ],
    sort: [
      {
        key: 'suite',
        text: `🗞️ Un bon de zoom : ${sp(20)} puis ${sp(-20)}. Au bout du compte, c’est…`,
        choices: [
          r('Une baisse'),
          w(
            'Un retour au départ',
            'La baisse porte sur l’affiche agrandie : elle retire plus que ce que la hausse a ajouté.',
            'undo',
          ),
          w('Une hausse', 'Multiplie les deux coefficients, $1{,}2$ et $0{,}8$, et compare le produit à 1.'),
        ],
      },
      {
        key: 'suite',
        text: `🗞️ Un bon de zoom : ${sp(25)} puis ${sp(-20)}. Au bout du compte, c’est…`,
        choices: [
          r('Un retour au départ'),
          w('Une hausse', '$25 - 20$ ne décide rien : multiplie les deux coefficients, $1{,}25$ et $0{,}8$.', 'add'),
          w('Une baisse', 'Multiplie les deux coefficients, $1{,}25$ et $0{,}8$, et compare le produit à 1.'),
        ],
      },
      {
        key: 'suite',
        text: `🗞️ Un bon de zoom : ${sp(-50)} puis ${sp(50)}. Au bout du compte, c’est…`,
        choices: [
          r('Une baisse'),
          w(
            'Un retour au départ',
            'La hausse porte sur une affiche deux fois plus petite : elle ne rend que la moitié de ce qui est parti.',
            'undo',
          ),
          w('Une hausse', 'Multiplie les deux coefficients, $0{,}5$ et $1{,}5$, et compare le produit à 1.'),
        ],
      },
      {
        key: 'taux',
        text: '🔎 Un traceur sans étiquette multiplie les largeurs par $1{,}05$. C’est…',
        choices: [
          r(`Une hausse de ${pc(5)}`),
          w(`Une hausse de ${pc(50)}`, `Une hausse de ${pc(50)}, ce serait multiplier par $1{,}5$.`, 'rank'),
          w(
            `Une hausse de ${pc(105)}`,
            `${pc(105)}, c’est toute la largeur d’arrivée : la hausse est l’écart avec ${pc(100)}.`,
            'read',
          ),
        ],
      },
    ],
  },
  // ── the places' fixed sentences (each one is a line of the voice) ──
  talk: {
    repro: {
      hello: `La salle de repro du collège ! Nour, la présidente du club, prépare les affiches. Sa photo de 50 cm est posée sur le tapis de découpe, partagée en dix bandes : une bande, c’est ${pc(10)} de la photo.`,
      goalWhole: 'Une copie de la photo entière',
      goalBands: 'Les bandes qu’il faut en plus',
      goalPrint: 'La copie imprimée',
      order1: `Nour : « Il me faut une copie ${pc(20)} plus large. Prépare son gabarit sur le plateau du bas. »`,
      orderQ: (t) => `Le gabarit de la copie : la photo, ${pc(t)} plus large.`,
      howWhole: 'Glisse la photo vers le plateau du bas : tu en emportes une copie, l’originale reste.',
      whole: `Une copie de la photo entière : ${pc(100)}. Il manque ce que la commande ajoute.`,
      howBand: `Glisse des bandes de la photo au bout de la copie : une bande ajoute ${pc(10)}. Clique une bande ajoutée pour la retirer.`,
      launch: 'Lancer la copie ▶',
      empty: 'Le plateau est vide : commence par une copie de la photo entière.',
      wrongBands: (have, want) =>
        `Ton gabarit fait ${pc(100 + have)} de la photo : la copie gagnerait ${pc(have)}. La commande demande ${pc(want)} de plus.`,
      printed: 'Le copieur étire la photo sur tout le gabarit : la photo entière, plus les bandes ajoutées.',
      cmQ: (photo) => `La photo mesure ${photo} cm. Sa copie mesure…`,
      cmAdd: (v, t) => `${v} cm, c’est la photo plus ${t} cm : la commande ajoute ${pc(t)} de la photo, pas ${t} cm.`,
      cmPart: (v) => `${v} cm, c’est seulement la partie ajoutée : la copie garde aussi la photo entière.`,
      cmOther: (v) => `${v} cm : lis le bord de la copie sur la règle du tapis.`,
      thanks1: 'Nour : « 60 cm, pile ce qu’il me fallait. Merci ! »',
      dire: 'Alors, qu’a fait le copieur à la largeur de la photo ?',
      direQ: 'Pour passer de 50 cm à 60 cm, le copieur a multiplié la largeur par…',
      named: `Oui ! $1{,}2$ s’appelle le coefficient multiplicateur : augmenter de ${pc(20)}, c’est multiplier par $1{,}2$.`,
      order2: `Nour change de photo : celle-ci mesure 40 cm, et il lui faut une copie ${pc(30)} plus large. Une bande vaut maintenant 4 cm.`,
      coefQ: (t) => `Pour agrandir de ${pc(t)}, par quel nombre le copieur multiplie-t-il la largeur ?`,
      coefPart: (v) => `$${v}$, c’est seulement la part ajoutée : la copie garde aussi la photo entière.`,
      coefBig: (v) => `Multiplier par $${v}$ donnerait une copie $${v}$ fois plus large que la photo !`,
      coefGain: (v, g, t) => `Multiplier par $${v}$ ferait gagner ${pc(g)} à la photo ; la commande dit ${pc(t)}.`,
      coefDown: (v) => `Multiplier par $${v}$ rétrécirait la photo : la commande demande de l’agrandir.`,
      coefOk2: 'Oui : $40 \\times 1{,}3 = 52$. La copie mesure 52 cm.',
      wall: `Nour punaise ses tirages à ${sp(20)} sur le mur. En bas, la largeur de la photo ; en hauteur, celle de sa copie. Les deux axes sont en centimètres.`,
      wallQ: (x) => `La photo de ${x} cm, copiée à ${sp(20)}. Sa copie mesure…`,
      wallAdd: (v, x, d) => `${v} cm, c’est ${x} cm plus ${d} cm : la copie gagne ${pc(20)} de SA photo.`,
      wallOther: (v, x) => `Une copie de ${v} cm pour une photo de ${x} cm : ce n’est pas $1{,}2$ fois la photo.`,
      wallNext: 'Un point de plus sur le mur. Encore un tirage !',
      lineSay: 'Trois tirages, trois points sur le mur.',
      lineQ: 'Que remarques-tu sur ces trois points ?',
      lineOk:
        'Oui : c’est la droite de la fonction linéaire $x \\mapsto 1{,}2x$. Elle passe au-dessus de la diagonale : c’est une augmentation.',
      predict: 'Nouvelle commande : cette fois, tu règles le copieur toi-même, avec son coefficient.',
      predictQ: (photo, t) => `Photo de ${photo} cm, commande : ${sp(t)}. Quel coefficient taper sur le copieur ?`,
      estimate: (lim) => `À l’œil : la copie fera plus ou moins de ${lim} cm ?`,
      estimateChoices: [
        ['moins', 'Moins'],
        ['plus', 'Plus'],
      ],
      estimated: 'Noté. Tape le coefficient : le copieur imprimera avec TON réglage.',
      runGain: (g, t) => `Ta copie a gagné ${pc(g)} de la photo ; la commande dit ${pc(t)}.`,
      runShrink: (p) =>
        `Ta copie ne fait plus que ${pc(p)} de la photo : elle a rétréci, alors qu’il fallait l’agrandir.`,
      runSame: 'Multiplier par 1 ne change rien : ta copie a la largeur de la photo.',
      runBig: 'Ta copie est si large qu’elle déborde du tapis !',
      newOrder: (photo, t) => `Nour passe une autre commande : photo de ${photo} cm, ${sp(t)}.`,
      predictOk: 'Pile sur la marque de la commande !',
      reverse: 'Dans l’autre sens : Nour veut une copie de 63 cm à partir de sa photo de 50 cm.',
      reverseQ: 'De combien de pour cent faut-il agrandir la photo de 50 cm pour obtenir 63 cm ?',
      revCm: 'Tu donnes le nombre de centimètres gagnés. En pourcentage de la photo de 50 cm, cela fait combien ?',
      revRun: (v, cm) => `Avec ${sp(v)}, la copie mesure ${cm} cm : ce n’est pas la largeur demandée.`,
      reverseOk: `Oui : 13 cm de plus sur 50 cm, c’est ${pc(26)} de la photo. Le coefficient est $1{,}26$.`,
      trap: 'Le frère de Nour veut « 20 cm de plus » sur deux photos : une de 50 cm et une de 100 cm.',
      trapQ: 'Ajouter 20 cm aux deux photos, est-ce la même augmentation en pourcentage ?',
      trapOk: 'Bien vu : un pourcentage se mesure toujours sur la valeur de départ.',
      jade: 'Jade a préparé un bon de commande pour le copieur.',
      jadeQ: `Sur le bon de Jade : « ${sp(5)} : $\\times 1{,}5$ ». Quelle erreur a-t-elle faite ?`,
      jadeFix: `Corrige son bon : le bon coefficient pour ${sp(5)}.`,
      jadeFixQ: `${sp(5)}, c’est multiplier par…`,
      jadeOk: `Bon corrigé : ${sp(5)}, c’est $\\times 1{,}05$.`,
      copy: 'Maintenant, écris-le comme au brevet.',
    },
    papeterie: {
      hello: `La papeterie ! Sacha, le trésorier du club, a posé le prix de la rame de papier sur le comptoir : 20 €, en dix pièces de 2 €. Une pièce, c’est ${pc(10)} du prix.`,
      goalBack: 'La remise retourne dans la caisse du club',
      goalPay: 'Ce qui reste est payé',
      order1: `Mme Leroy : « Pour les clubs du collège, c’est ${sp(-30)}. Reprenez votre remise ! »`,
      orderQ: (name, t) => `La remise sur ${name} : ${sp(-t)}.`,
      how: 'Glisse les pièces de la remise dans la caisse du club. Clique une pièce de la caisse pour la reposer.',
      pay: 'Payer ▶',
      payPart: (n) =>
        `Il reste ${n} dixièmes du prix sur le comptoir : ${pc(n * 10)}. Tu as laissé la remise, et repris ce que le club doit payer.`,
      payOther: (back, t) => `Tu as repris ${pc(back)} du prix ; la remise est de ${pc(t)}.`,
      paid: 'Mme Leroy encaisse ce qui reste sur le comptoir.',
      payQ: (price) => `Le prix affiché est ${price} €. Le club paie…`,
      payBack: (v) => `${v} €, c’est ce qui est retourné dans la caisse : la remise, pas ce que le club paie.`,
      payPoints: (v, t) => `${v} €, c’est le prix moins ${t} € : la remise est ${pc(t)} du prix, pas ${t} €.`,
      payOtherV: (v) => `${v} € : compte ce qui reste sur le comptoir.`,
      thanks1: 'Mme Leroy : « 14 €, merci ! »',
      order2: `Sacha achète aussi un cadre : 50 €, en dix billets de 5 €. Pour ce cadre, la remise est de ${pc(20)}.`,
      thanks2: 'Mme Leroy : « 40 €, c’est noté. »',
      dire: 'Comment trouver ce que le club paie en une seule multiplication ?',
      direQ: `Pour la rame à 20 € avec ${sp(-30)}, le club paie…`,
      named: `Oui ! Diminuer de ${pc(30)}, c’est multiplier par $0{,}7$ : ce coefficient multiplicateur dit la part qui reste.`,
      predict: 'Dernier achat : cette fois, c’est toi qui tapes le coefficient sur la caisse du magasin.',
      predictQ: (name, price, t) => `${name} : ${price} €, remise de ${pc(t)}. Quel coefficient taper sur la caisse ?`,
      estimate: 'À l’œil : le club paiera plus ou moins de la moitié du prix ?',
      estimateChoices: [
        ['moins', 'Moins de la moitié'],
        ['plus', 'Plus de la moitié'],
      ],
      estimated: 'Noté. Tape le coefficient : la caisse imprimera le ticket avec TON réglage.',
      tickPart: (pay) => `Ton ticket fait payer ${pay} € : c’est la part de la remise, pas ce qui reste.`,
      tickUp: (pay, price) =>
        `Ton ticket fait payer ${pay} € : plus cher que les ${price} € affichés, pour une remise !`,
      tickOther: (pay, d, t) => `Ton ticket fait payer ${pay} € : une remise de ${pc(d)} ; l’étiquette dit ${pc(t)}.`,
      tickSame: 'Multiplier par 1 ne change rien : ton ticket fait payer le prix entier.',
      newItem: (name, price, t) => `Sacha prend un autre article. ${name} : ${price} €, remise de ${pc(t)}.`,
      predictOk: 'Le ticket est juste : la caisse a gardé la part qui reste.',
      reverse: 'Dans l’autre sens : pour un carnet affiché 20 €, Sacha n’a payé que 17 €.',
      reverseQ: 'De combien de pour cent le prix du carnet a-t-il baissé ?',
      rev3: 'Tu donnes le nombre d’euros retirés. En pourcentage du prix de 20 €, cela fait combien ?',
      rev85: `${pc(85)}, c’est la part qui reste : 17 € sur 20 €. La remise, c’est l’autre part.`,
      revRun: (v, pay) => `Avec ${sp(-v)}, Sacha aurait payé ${pay} € : ce n’est pas son ticket.`,
      reverseOk: `Oui : 3 € de moins sur 20 €, c’est ${pc(15)}. Le coefficient est $0{,}85$.`,
      trap: `Une affichette sur le comptoir : « Colle : le 2e tube à ${sp(-50)} ». Sacha prend deux tubes à 10 €.`,
      trapQ: `Sur ses deux tubes, Sacha a-t-il une remise de ${pc(50)} ?`,
      trapOk: `Bien vu : les ${pc(50)} ne portent que sur le deuxième tube. Sur le total, c’est $\\times 0{,}75$.`,
      malik: 'Malik a noté un calcul au dos de son ticket.',
      malikQ: `Au dos du ticket de Malik : « ${sp(-20)} : $\\times 0{,}2$ ». Quelle erreur a-t-il faite ?`,
      malikFix: `Corrige son ticket : le bon coefficient pour ${sp(-20)}.`,
      malikFixQ: `${sp(-20)}, c’est multiplier par…`,
      malikOk: `Ticket corrigé : ${sp(-20)}, c’est $\\times 0{,}8$.`,
      fixPart: (v) => `$${v}$, c’est encore ce qui part : écris ce qui reste.`,
      fixUp: (v) => `$${v}$ est plus grand que 1 : ce serait une augmentation.`,
      fixOther: (v, d) => `Multiplier par $${v}$, ce serait une remise de ${pc(d)}.`,
      copy: 'À toi d’écrire, comme au brevet.',
    },
    traceur: {
      hello: `L’imprimerie du centre-ville ! Bastien règle son grand traceur avec des cartes de zoom. Sur sa table, la règle compte en pour cent de la photo de départ : 50 cm, c’est ${pc(100)}.`,
      goalCards: 'Les deux cartes du bon, dans l’ordre',
      goalRun: 'Le traceur lancé',
      goalCompare: 'La bande ajoutée et la bande retirée comparées',
      job1: `Nour a laissé un bon : « Agrandis de ${pc(20)}, puis réduis de ${pc(20)} pour les marges. » Pose les deux cartes sur le bon, dans cet ordre.`,
      job1Q: `Le bon de Nour : ${sp(20)}, puis ${sp(-20)}.`,
      how: 'Glisse une carte sur une case du bon. Clique une carte posée pour la reprendre.',
      launch: 'Lancer le traceur ▶',
      slots: 'Il faut une carte sur chaque case du bon.',
      job1Wrong: `Ce n’est pas le bon de Nour : d’abord ${sp(20)}, puis ${sp(-20)}.`,
      ran1: 'Étape 1 : la photo gagne deux de ses bandes de 5 cm. Étape 2 : l’affiche de 60 cm perd deux de SES bandes.',
      overlayQ: 'Compare la bande retirée et la bande ajoutée : glisse une copie de la rouge sur la verte.',
      overlayHow: 'Attrape la bande rouge de l’étape 2 : tu en emportes une copie.',
      overlayMiss: 'Lâche la copie rouge sur la bande verte de l’étape 1.',
      overlayDone: 'La bande retirée dépasse : elle est plus large que la bande ajoutée.',
      endQ: 'Après les deux étapes, l’affiche mesure…',
      end50: '50 cm, ce serait revenir pile au départ : regarde la bande rouge, elle dépasse la verte.',
      endOther: (v) => `${v} cm : lis le bord de l’affiche sur la règle de la table.`,
      ended: 'Elle a rétréci ! 48 cm : 2 cm de moins que la photo de départ.',
      job2: 'Bastien : « À toi ! Trouve deux cartes qui ramènent l’affiche pile à sa largeur de départ. »',
      job2Q: `Deux cartes pour finir pile à ${pc(100)}.`,
      job2Miss: (p) =>
        `Avec ces deux cartes, l’affiche finit à ${pc(p)} de la photo : pas pile au départ. Essaie une autre paire.`,
      job2Ok: `Pile ! $1{,}25 \\times 0{,}8 = 1$ : une hausse de ${pc(25)} et une baisse de ${pc(20)} s’annulent.`,
      dire: `Reviens au bon de Nour. Pourquoi ${sp(20)} puis ${sp(-20)} ne ramène-t-il pas à 50 cm ?`,
      direQ: 'L’affiche finit à 48 cm, pas à 50 cm, parce que…',
      direOk: 'Exactement : la deuxième évolution porte sur la largeur déjà changée.',
      oneQ: 'En une seule fois : par quel nombre le traceur a-t-il multiplié les 50 cm ?',
      oneSmall: '$1{,}2 \\times 0{,}8 = {?}$',
      one1: 'Multiplier par 1 laisserait l’affiche à 50 cm : regarde la table, elle s’arrête avant.',
      oneRun: (v, cm) =>
        `En une fois, $\\times ${v}$ donnerait une affiche de ${cm} cm : ce n’est pas là que la chaîne s’arrête.`,
      oneOk:
        'Oui : deux évolutions de suite, ce sont deux coefficients qui se multiplient. $1{,}2 \\times 0{,}8 = 0{,}96$.',
      pctQ: 'Multiplier par $0{,}96$, c’est une baisse de combien de pour cent ?',
      pct96: `${pc(96)}, c’est ce qui reste de la photo. La baisse, c’est ce qui manque pour faire ${pc(100)}.`,
      pctOther: (v) => `Une baisse de ${pc(v)} laisserait ${pc(100 - v)} de la photo ; le traceur en laisse ${pc(96)}.`,
      pctBig: 'Une baisse de plus de cent pour cent ? Il ne resterait rien de la photo !',
      named: `Oui : ${sp(-4)}. C’est le pourcentage d’évolution : l’écart entre le coefficient multiplicateur et 1.`,
      predict: 'Un bon pas encore lancé. Prévois le résultat avant le traceur.',
      predictQ: (a, b) => `Le bon : ${sp(a)}, puis ${sp(b)}. En une seule fois, le traceur multiplie par…`,
      estimate: 'À l’œil : l’affiche finira plus large ou moins large que la photo ?',
      estimateChoices: [
        ['plus', 'Plus large'],
        ['moins', 'Moins large'],
        ['pareil', 'Pareille'],
      ],
      estimated: 'Noté. Tape le coefficient unique : le traceur lancera la chaîne, puis TON zoom à côté.',
      predAdd: (v) =>
        `$\\times ${v}$, c’est ajouter les deux pourcentages ; le traceur, lui, enchaîne deux multiplications.`,
      predRun: (mine, chain) =>
        `Ton zoom unique s’arrête à ${pc(mine)} de la photo ; la chaîne, elle, s’arrête à ${pc(chain)}.`,
      newJob: (a, b) => `Bastien sort un autre bon : ${sp(a)}, puis ${sp(b)}.`,
      predictOk: 'Ton zoom unique et la chaîne s’arrêtent au même trait !',
      pct2Q: (c) => `Multiplier par $${c}$, c’est quelle évolution ?`,
      up: 'une augmentation',
      down: 'une diminution',
      pct2Pick: 'Choisis d’abord : une augmentation ou une diminution ?',
      pct2Up: 'Une augmentation donnerait un coefficient plus grand que 1.',
      pct2Down: 'Une diminution donnerait un coefficient plus petit que 1.',
      pct2Rest: (v) =>
        `${pc(v)}, c’est toute la largeur d’arrivée : le pourcentage d’évolution est l’écart avec ${pc(100)}.`,
      pct2Other: (kind, v, c) =>
        `${kind} de ${pc(v)}, ce serait multiplier par $${c}$ : pas le coefficient du traceur.`,
      pct2Ok: 'C’est ça : on compare le coefficient à 1.',
      reverse: `Bastien : « Ce cadre fait 60 cm de large, et mon traceur est réglé sur ${sp(25)}. Quelle largeur de photo dois-je lui donner pour que l’affiche remplisse le cadre ? »`,
      reverseQ: `La largeur de la photo, avant le zoom de ${sp(25)} :`,
      revShort: (v, out) =>
        `Le traceur agrandit ta photo de ${v} cm : l’affiche sort à ${out} cm. Trop courte pour le cadre.`,
      revLong: (v, out) =>
        `Le traceur agrandit ta photo de ${v} cm : l’affiche sort à ${out} cm. Elle déborde du cadre.`,
      rev45: `Tu as retiré ${pc(25)} du cadre ; or le traceur ajoute ${pc(25)} de la PHOTO, qui est plus petite.`,
      reverseOk:
        'Elle remplit le cadre ! Cinq bandes de 12 cm : quatre pour la photo, une ajoutée. $60 \\div 1{,}25 = 48$ : pour revenir au départ, on divise par le coefficient.',
      trap: `Et si on posait les cartes dans l’autre sens : ${sp(-20)} d’abord, puis ${sp(20)} ?`,
      trapQ: 'Dans cet ordre, l’affiche revient-elle à 50 cm ?',
      trapOk: 'Oui : l’ordre des cartes ne change pas le produit des coefficients. Le traceur le confirme.',
      theo: 'Théo a rempli la dernière case d’un bon.',
      theoQ: `Sur le bon de Théo : « ${sp(15)} puis ${sp(-10)}, en une fois : ${sp(5)} ». Quelle erreur a-t-il faite ?`,
      theoFix: 'Corrige son bon : le coefficient unique.',
      theoFixQ: 'En une fois, le traceur multiplie par…',
      theoSmall: '$1{,}15 \\times 0{,}9 = {?}$',
      theo105: `$1{,}05$, c’est encore ${sp(5)} : multiplie les deux coefficients.`,
      theoOther: (v) => `$\\times ${v}$ : pose la multiplication $1{,}15 \\times 0{,}9$.`,
      theoOk: `Bon corrigé : $\\times 1{,}035$, soit ${sp(3.5)}, pas ${sp(5)}.`,
      copy: 'À toi d’écrire, comme au brevet.',
    },
  },
};

export const STORY = deep(STORY0);
STORY.voice = voiceOf(STORY);
