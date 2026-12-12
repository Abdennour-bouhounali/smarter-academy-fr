/**
 * « Les jeunes sapeurs-pompiers » — the STORY of `grandeurs-composees` in its flat world `fire-cadets` (kit2d):
 * everything the engine plays, nothing it draws. Design: docs/reports/DESIGN_2D_GRANDEURS_COMPOSEES.md.
 * Saturday morning at the town's fire station: the section of jeunes sapeurs-pompiers trains for its yearly drill —
 * no fire, an exercise. Everything is MEASURED before it. Zéro, the section's new cadet, walks with Clara and Yanis;
 * Sergente Agathe Morel sets the goals; Théo's mistakes are discussed. One key a place (`yard.js › K`):
 *   1 « La grande échelle »   (P1, composee) the ladder timed, ONE second's piece stacked 16 times; the lance's
 *                              minute-slice in the bâche; a litre of sand on the spring balance: a quotient, its unit;
 *   2 « La citerne »          (P2, mesure) the pump's timer: a slice of 300 L a minute leaves the tank; the minutes
 *                              that fill 2 100 L; the fourgon on the road, the mean speed of a trip in two parts;
 *   3 « Le tableau aimanté »  (P3, unites) the units of a calculation as magnets: a card flipped for a division, two
 *                              equal units one up one down cancel, what remains says what the result measures.
 * The opening question — how long a lance that pours 1 200 L in 3 min empties a tank of 3 200 L — is proved at the
 * end as a brevet copy (400 L/min, then 8 min). Every number is computed again by `story.test.js` with its own
 * oracle. Rules: a wrong answer is told by HIS value, never followed by the right one; no clock; choices dealt anew.
 * French typography is set by `deep()` below.
 */
import { voiceOf } from './voice';

/** The three keys, their ids and their order (the yard's, `yard.js`: the save, the sheets, the coach read them). */
export const K = { composee: 'composee', mesure: 'mesure', unites: 'unites' };

/** French punctuation outside the formulas (narrow no-break space before ? ! ;, no-break space in « », before :). PURE. */
const frPunct = (s) =>
  s
    .split(/(\$[^$]*\$)/)
    .map((part, i) =>
      i % 2
        ? part
        : part
            .replace(/(\d) (?=\d{3}(?!\d))/g, '$1\u202f')
            .replace(/ ([?!;])/g, ' $1')
            .replace(/ :/g, ' :')
            .replace(/« /g, '« ')
            .replace(/ »/g, ' »'),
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

const r = (text) => ({ text, right: true });
const w = (text, why, family) => ({ text, why, ...(family ? { family } : {}) });
/** HIS number as a sentence writes it (a comma, thousands apart, a minus sign « − »). */
const his = (v) => {
  const t = Math.round(v * 1000) / 1000;
  const [i, d] = String(Math.abs(t)).split('.');
  return `${t < 0 ? '−' : ''}${i.replace(/\B(?=(\d{3})+(?!\d))/g, ' ')}${d ? `,${d}` : ''}`;
};

// ── the numbers of the story, re-computed by `story.test.js` ──
// the opening question: a tank of 3 200 L, a lance that pours 1 200 L in 3 minutes
export const HOOK = { tank: 3200, poured: 1200, t: 3 };
const HOOK_SAYS = `Au début de l’exercice, la citerne du camion contient ${his(HOOK.tank)} L. Une lance branchée sur elle verse ${his(HOOK.poured)} L en ${HOOK.t} minutes.`;
// place 1: the ladder's test, the lance, the sandbag and the jerrycan, the predictions, the reverse, the trap, Théo
export const ECHELLE_SET = {
  climb: 1.5,
  test: { t: 16, h: 24 },
  hose: { t: 5, v: 750, cap: 1000 },
  sand: { v: 20, m: 32 },
  water: { v: 20, m: 20 },
  predict: [
    { id: 'nacelle', name: 'la nacelle', total: 18, n: 24, unit: 'm', per: 's', compound: 'm/s' },
    { id: 'pompe', name: 'la motopompe', total: 1750, n: 7, unit: 'L', per: 'min', compound: 'L/min' },
    { id: 'devidoir', name: 'le dévidoir', total: 75, n: 15, unit: 'm', per: 's', compound: 'm/s' },
    { id: 'beton', name: 'le seau de béton', total: 24, n: 10, unit: 'kg', per: 'L', compound: 'kg/L' },
  ],
  reverse: { rate: 140, t: 4, slips: [560, 140, 640] },
  trap: { a: [9, 6], b: [27, 18] },
  theo: { t: 5, v: 750 },
  copy: { v: 1400, t: 4, bucket: 25, m: 45, sand: 1.6 },
};
// place 2: the pump's 300 L a minute, its predictions, the bâche to fill, the road, the reverse, the trip, Théo
export const CITERNE_SET = {
  rate: 300,
  ask: [6, 4],
  fill: 2100,
  tank: 3000,
  predict: [
    { id: 'route', kind: 'road', speed: 700, t: 6 },
    { id: 'retour', kind: 'roadTime', speed: 700, d: 3500 },
    { id: 'beton', kind: 'mass', rho: 2.4, v: 15 },
    { id: 'fenetre', kind: 'ladder', speed: 1.5, h: 27 },
  ],
  reverse: { v: 2100, t: 5 },
  trip: {
    parts: [
      [750, 6],
      [1350, 2],
    ],
    station: 7200,
    km: 9,
  },
  theo: { v: 25, rho: 1.6 },
  copy: { dims: [30, 20, 6], rate: 400, t: 6 },
};
// place 3: the calculations on the board (a number and its unit, an operation, a number and its unit)
const calc = (a, ua, op, b, ub, value) => ({ a, ua, op, b, ub, value });
export const TABLEAU_SET = {
  ladder: calc(1.5, 'm/s', '×', 16, 's', 24),
  bache: calc(2100, 'L', '÷', 300, 'L/min', 7),
  theo: calc(2100, 'L', '×', 300, 'L/min', 630000),
  predict: [
    calc(48, 'kg', '÷', 2.4, 'kg/L', 20),
    calc(900, 'm/min', '×', 7, 'min', 6300),
    calc(4200, 'm', '÷', 6, 'min', 700),
    calc(1.6, 'kg/L', '×', 30, 'L', 48),
  ],
  reverse: { v: 1500, rate: 300 },
  hours: calc(300, 'L/min', '×', 2, 'h', 36000),
  theo2: calc(150, 'L/min', '÷', 1350, 'L', 9),
  copy: { d: 4500, speed: 750 },
};
/** The unit magnets of the tray (PRÉVOIR): every unit a calculation of the board may give. */
export const TRAY_UNITS = ['m', 's', 'min', 'L', 'kg', 'm/s', 'm/min', 'L/min', 'kg/L'];

const STORY0 = {
  title: 'Les jeunes sapeurs-pompiers',
  subtitle: 'Un samedi d’entraînement à la caserne',
  lead: '🚒 Les jeunes sapeurs-pompiers',
  hello:
    'Samedi matin, la section des jeunes sapeurs-pompiers s’entraîne à la caserne. Aujourd’hui, avant l’exercice, on mesure tout !',
  // ── l’accroche: ONE real problem, answered by instinct, proved at the end ──
  hook: {
    ask: `${HOOK_SAYS} Combien de temps la lance peut-elle arroser avant que la citerne soit vide ?`,
    answers: [
      ['huit', '8 minutes'],
      ['cinq', '5 minutes'],
      ['virgule', 'environ 2,7 minutes'],
    ],
    after: 'Réponse notée. On la prouvera ensemble à la fin de la matinée. En route pour la caserne !',
    right: 'huit',
    key: K.mesure,
    // the end card: what he proved, beside his first answer (kit2d/world2d.js › hookPair, `hook.proved`)
    proved: '$1\\,200 \\div 3 = 400$ L/min, puis $3\\,200 \\div 400 = 8$ min',
    closeSay: 'Dernière étape : la citerne et la lance du début, comme au brevet. Tu as tout pour conclure.',
    problem: {
      ask: `${HOOK_SAYS} 1) Calcule le débit de la lance. 2) Combien de temps la lance peut-elle arroser avant que la citerne soit vide ? 3) Vérifie la cohérence avec les unités et conclus.`,
      lines: [
        'Débit : $1\\,200 \\div 3 =$ [[400]] L/min',
        'Durée : $3\\,200 \\div$ [[400]] $=$ [[8]]',
        'Unités : $\\text{L} \\div \\text{L/min} =$ [[min|L|L²/min]] : la lance arrose [[8]] minutes.',
      ],
    },
  },
  // ── the check-up: what the lesson stands on, the easy questions first; never evidence. No lesson built: names only ──
  check: {
    title: 'Le check-up',
    intro: 'Avant la caserne, un check-up : durées, division, proportions, volume.',
    topics: {
      vitesses: { name: 'Vitesse, débit : des grandeurs composées (4e)' },
      propor: { name: 'Proportionnalité' },
      pave: { name: 'Volume du pavé droit' },
    },
    questions: [
      {
        topic: 'vitesses',
        q: '1 h, c’est…',
        right: '60 min',
        wrong: [
          ['100 min', 'Une heure compte 60 minutes, pas 100.'],
          ['30 min', '30 minutes, c’est une demi-heure.'],
        ],
      },
      {
        topic: 'propor',
        q: '$84 \\div 7$ vaut…',
        right: '$12$',
        wrong: [
          ['$11$', '$11 \\times 7 = 77$ : il manque 7.'],
          ['$91$', '$91$, c’est $84 + 7$.'],
        ],
      },
      {
        topic: 'propor',
        q: 'À débit constant, 6 L coulent en 3 min. En 9 min ?',
        right: '18 L',
        wrong: [
          ['12 L', 'En trois fois plus de temps, il coule trois fois plus.'],
          ['54 L', '$54$, c’est $6 \\times 9$ : 6 L, c’était pour 3 min, pas pour une.'],
        ],
      },
      {
        topic: 'pave',
        q: 'Le volume d’un pavé droit de 4 cm sur 3 cm sur 2 cm est…',
        right: '24 cm³',
        wrong: [
          ['9 cm³', '$9$, c’est $4 + 3 + 2$ : un volume se multiplie.'],
          ['24 cm²', 'Un volume s’écrit en cm³, pas en cm².'],
        ],
      },
      {
        topic: 'pave',
        q: '1 dm³, c’est…',
        right: '1 L',
        wrong: [
          ['10 L', 'Un litre, c’est le volume d’un cube de 1 dm de côté.'],
          ['1 mL', 'Un millilitre, c’est 1 cm³.'],
        ],
      },
    ],
  },
  // ── the places, in order; `key`: the window each one opens; `module`: the pack's module it completes ──
  places: [
    {
      id: 'echelle',
      name: 'La grande échelle',
      icon: '🪜',
      key: K.composee,
      module: 1,
      set: {
        ...ECHELLE_SET,
        dire1: [
          r('la hauteur divisée par la durée : $24 \\div 16$'),
          w(
            'la durée divisée par la hauteur : $16 \\div 24$',
            '$16 \\div 24 \\approx 0{,}67$ : ce sont des secondes pour un mètre, pas des mètres en une seconde.',
            'envers',
          ),
          w(
            'la hauteur moins la durée : $24 - 16$',
            'Des mètres moins des secondes : 8 ne mesure rien de l’échelle.',
            'plus-moins',
          ),
        ],
        dire2: [
          r('150 litres à chaque minute'),
          w(
            '150 minutes pour un litre',
            '150 minutes pour un litre : la lance a pourtant versé 750 L en 5 minutes.',
            'envers',
          ),
          w('150 litres en tout', 'La bâche a reçu 750 L en tout.', 'sans-unite'),
        ],
        why: [
          r('On partage la mesure en autant de parts égales que d’unités de durée ou de volume'),
          w('On retire la durée de la mesure', 'Des mètres moins des secondes ne mesurent rien.', 'plus-moins'),
          w('On multiplie les deux mesures', 'Le produit dépasserait la mesure elle-même.', 'multiplie-divise'),
        ],
        trapList: [
          r('Même vitesse : la hauteur et la durée ont été multipliées par 3 ensemble'),
          w(
            'Plus vite : 27 est plus grand que 9',
            '27 m, mais aussi trois fois plus de secondes : compare tes pièces d’une seconde.',
            'plus-long-plus-vite',
          ),
          w(
            'Moins vite : elle a mis plus longtemps',
            'Plus longtemps, mais aussi plus haut : compare tes pièces d’une seconde.',
            'plus-long-plus-vite',
          ),
        ],
        theoList: [
          r('Il a divisé la durée par le volume'),
          w('Il a oublié de multiplier', 'Un débit est un quotient : on divise.', 'multiplie-divise'),
          w('Rien : c’est juste', '0,007 L chaque minute : la bâche ne serait jamais remplie en 5 min.', 'envers'),
        ],
        copy: {
          ask: 'Au centre de secours, la motopompe remplit une bâche : en 4 minutes, son compteur avance de 1 400 L. Un seau de 25 L de gravier a une masse de 45 kg. 1) Calcule le débit de la motopompe. 2) Calcule la masse volumique du gravier. 3) Le sable des sacs a une masse volumique de 1,6 kg/L : litre pour litre, lequel est le plus lourd ?',
          lines: [
            'Débit : $1\\,400 \\div 4 =$ [[350]] [[L/min|min/L|L·min]]',
            'Masse volumique : $45 \\div 25 =$ [[1,8]] [[kg/L|L/kg|kg·L]]',
            'Un litre de gravier pèse [[1,8]] kg : le gravier est [[plus|moins]] lourd que le sable.',
          ],
        },
      },
    },
    {
      id: 'citerne',
      name: 'La citerne',
      icon: '🚒',
      key: K.mesure,
      module: 2,
      set: {
        ...CITERNE_SET,
        dire1: [
          r('multiplie le débit par la durée : $300 \\times 6$'),
          w(
            'divise : $300 \\div 6$',
            '50 L : moins que ce que la pompe verse en une seule minute.',
            'multiplie-divise',
          ),
          w('ajoute : $300 + 6$', 'Six minutes de pompe donneraient presque autant qu’une seule.', 'plus-moins'),
        ],
        dire2: [
          r('cherche combien de fois 300 L dans 2 100 L : $2\\,100 \\div 300$'),
          w(
            'multiplie : $2\\,100 \\times 300$',
            '630 000 minutes : plus d’une année de pompage pour une bâche.',
            'multiplie-divise',
          ),
          w(
            'divise $300 \\div 2\\,100$',
            'Moins d’une minute : en une minute, la pompe verse déjà 300 L, pas 2 100.',
            'envers',
          ),
        ],
        why: [
          r('La quantité pour une unité, répétée autant de fois qu’il y a d’unités'),
          w(
            'On ajoute les deux nombres',
            'Six minutes de pompe donneraient presque autant qu’une seule.',
            'plus-moins',
          ),
          w(
            'On divise toujours le plus grand par le plus petit',
            'Pour une distance, on répète la vitesse : on multiplie.',
            'multiplie-divise',
          ),
        ],
        meanList: [
          r('La vitesse moyenne, c’est la distance totale divisée par la durée totale'),
          w('Théo a raison', 'À 1 050 m/min pendant 8 min, le fourgon dépasse la caserne.', 'moyenne-des-vitesses'),
          w(
            'Il faut ajouter : 2 100 m/min',
            'Ce serait plus vite que chaque partie du trajet.',
            'moyenne-des-vitesses',
          ),
        ],
        theoList: [
          r('Chaque litre pèse 1,6 kg : il fallait multiplier'),
          w('Il fallait diviser 1,6 par 25', 'Un sac de 25 L pèserait moins qu’un seul litre.', 'multiplie-divise'),
          w('Rien', 'Le sac de 20 L pesait déjà 32 kg.', 'multiplie-divise'),
        ],
        copy: {
          ask: 'La grande bâche du terrain est un pavé droit de 30 dm sur 20 dm sur 6 dm (1 dm³ = 1 L). Une motopompe de 400 L/min la remplit. 1) Calcule le volume de la bâche en litres. 2) Combien de minutes faut-il pour la remplir ? 3) Après 6 minutes, la bâche est-elle pleine ?',
          lines: [
            'Volume : $30 \\times 20 \\times 6 =$ [[3600]] L',
            'Durée : [[3600]] $\\div 400 =$ [[9]] min',
            'En 6 min : $400 \\times 6 =$ [[2400]] L, la bâche [[n’est pas|est]] pleine.',
          ],
        },
      },
    },
    {
      id: 'tableau',
      name: 'Le tableau aimanté',
      icon: '🧲',
      key: K.unites,
      module: 3,
      set: {
        ...TABLEAU_SET,
        trayUnits: TRAY_UNITS,
        dire1: [
          r('Diviser par L/min, c’est multiplier par min/L : un L en haut, un L en bas'),
          w(
            'On enlève toujours la première unité',
            'Dans $1{,}5$ m/s $\\times$ $16$ s, ce sont les secondes qui sont parties.',
          ),
          w('Les litres sont écrits deux fois', 'Dans le calcul de Théo aussi, et ils restent : L².', 'envers'),
        ],
        dire2: [
          r('une unité de durée : s, min, h'),
          w(
            'n’importe quelle unité, si le nombre est juste',
            '630 000 L²/min n’est pas une durée, même calculé sans erreur.',
            'sans-unite',
          ),
          w(
            'la même unité que le premier nombre',
            '$2\\,100$ L $\\div$ $300$ L/min commence par des litres et donne des minutes.',
            'sans-unite',
          ),
        ],
        hoursList: [
          r('Il faut d’abord écrire 2 h en minutes'),
          w('C’est juste : 600 L', 'Les unités ne se sont pas annulées : 600 n’est pas en litres.', 'deux-unites'),
          w('Il faut diviser', 'Diviser ne fera pas partir les heures.', 'deux-unites'),
        ],
        theoList: [
          r('Son résultat serait « par minute », pas des minutes : il a divisé à l’envers'),
          w('Il fallait multiplier', 'Multiplier laisserait des L²/min.', 'multiplie-divise'),
          w('C’est juste', 'Le résultat n’est pas en minutes.', 'envers'),
        ],
        copy: {
          ask: 'Le fourgon doit parcourir 4 500 m à 750 m/min. Pour calculer la durée du trajet, Théo écrit $4\\,500 \\times 750$. 1) Quelle est l’unité de son résultat ? 2) Ce calcul peut-il donner une durée ? 3) Écris le bon calcul et conclus.',
          lines: [
            'Unité : $\\text{m} \\times \\text{m/min} =$ [[m²/min|min|m]]',
            'Ce n’est pas une durée : il faut [[diviser|multiplier|ajouter]].',
            '$4\\,500 \\div 750 =$ [[6]] : le trajet dure [[6]] min.',
          ],
        },
      },
    },
  ],
  // ── the windows: what he has just lived, stated (A7), in the order of the keys ──
  windows: {
    [K.composee]: {
      icon: '🪜',
      title: 'Une grandeur quotient',
      idea: 'Une vitesse, un débit, une masse volumique : on divise une mesure par une autre. C’est la quantité pour UNE unité, et son unité se lit « par ».',
      formula: 'v = \\dfrac{d}{t} \\quad D = \\dfrac{V}{t} \\quad \\rho = \\dfrac{m}{V}',
      method: [
        'Je repère les deux mesures et leurs unités.',
        'Je divise la mesure par la durée (ou le volume).',
        'J’écris l’unité comme le calcul : m/s, L/min, kg/L.',
      ],
      trap: 'Diviser à l’envers : $16 \\div 24 \\approx 0{,}67$ donne des secondes pour un mètre, en s/m, pas une vitesse.',
      exam: {
        ask: 'L’échelle monte de 24 m en 16 s. Calcule sa vitesse.',
        answer: ['$\\dfrac{24 \\text{ m}}{16 \\text{ s}} = 1{,}5$ m/s', '1,5 mètre à chaque seconde.'],
      },
      short: 'une mesure divisée par une autre',
      lab: { kind: 'composee', first: [24, 16] },
    },
    [K.mesure]: {
      icon: '⏱️',
      title: 'Retrouver une mesure',
      idea: 'Le débit est ce qui coule en UNE minute. Pour un volume, je répète le débit : je multiplie. Pour une durée, je cherche combien de fois il tient : je divise.',
      formula: 'V = D \\times t \\quad t = V \\div D',
      method: [
        'J’écris la relation entre les trois grandeurs.',
        'Volume ou distance : je multiplie par la durée.',
        'Durée : je divise par le débit ou la vitesse.',
      ],
      trap: 'Multiplier pour une durée. Et la moyenne de deux vitesses n’est pas la vitesse moyenne : distance totale divisée par durée totale.',
      exam: {
        ask: 'Une pompe de 300 L/min : le volume en 6 min ? La durée pour 2 100 L ?',
        answer: ['$300 \\times 6 = 1\\,800$ L.', '$2\\,100 \\div 300 = 7$ min.'],
      },
      short: 'multiplier ou diviser',
      lab: { kind: 'mesure', first: [300, 6] },
    },
    [K.unites]: {
      icon: '🧲',
      title: 'Les unités vérifient',
      idea: 'Les unités se multiplient, se divisent et se simplifient comme des nombres. Celle du résultat doit être celle de la grandeur cherchée.',
      formula:
        '\\text{L} \\div \\dfrac{\\text{L}}{\\text{min}} = \\text{L} \\times \\dfrac{\\text{min}}{\\text{L}} = \\text{min}',
      method: [
        'J’écris les unités en fraction.',
        'Diviser, c’est multiplier par la fraction retournée.',
        'Je simplifie, puis je lis l’unité qui reste.',
      ],
      trap: 'Un calcul fait sans erreur peut ne pas être cohérent : $2\\,100$ L $\\times$ $300$ L/min donne des L²/min, pas une durée.',
      exam: {
        ask: 'Quelle est l’unité de $1{,}5$ m/s $\\times$ $16$ s ?',
        answer: [
          '$\\dfrac{\\text{m}}{\\text{s}} \\times \\text{s} = \\text{m}$',
          'Le résultat, 24 m, est une distance.',
        ],
      },
      short: 'l’unité du résultat',
      lab: { kind: 'unites', first: 0 },
    },
  },
  // ── the mistake families (A8) ──
  families: {
    envers: { name: 'Un quotient à l’envers : s/m, min/L, 1/min' },
    'multiplie-divise': { name: 'Multiplier au lieu de diviser, ou l’inverse' },
    'plus-moins': { name: 'Ajouter ou retirer deux mesures' },
    'sans-unite': { name: 'Un résultat sans son unité, ou avec une autre' },
    'moyenne-des-vitesses': { name: 'La moyenne de deux vitesses prise pour la vitesse moyenne' },
    'deux-unites': { name: 'Des minutes et des heures dans le même calcul' },
    'plus-long-plus-vite': { name: 'Plus long pris pour plus vite' },
  },
  // ── the last round: on the road, the sort, the opening problem written ──
  rush: {
    title: 'La dernière épreuve',
    intro: 'Cinq questions sur la route, quatre carnets à trier, puis la citerne du début.',
    questions: [
      {
        key: K.composee,
        q: 'Un coureur fait 140 m en 20 s. Sa vitesse ?',
        right: '7 m/s',
        wrong: [
          ['0,14 m/s', 'Ce sont des secondes divisées par des mètres.'],
          ['2 800 m/s', 'Une vitesse est un quotient, pas un produit.'],
        ],
      },
      {
        key: K.mesure,
        q: 'Une pompe de 320 L/min tourne 5 min. Le volume ?',
        right: '1 600 L',
        wrong: [
          ['64 L', 'Moins qu’en une seule minute : il fallait répéter.'],
          ['325 L', 'Des litres par minute plus des minutes ne font rien.'],
        ],
      },
      {
        key: K.mesure,
        q: '3 900 L à 650 L/min : la durée ?',
        right: '6 min',
        wrong: [
          ['2 535 000 min', 'Ce produit donne des L²/min, pas une durée.'],
          ['3 250 min', 'Des litres moins des litres par minute ne font pas une durée.'],
        ],
      },
      {
        key: K.unites,
        q: 'L’unité de $0{,}8$ kg/L $\\times$ $15$ L ?',
        right: 'kg',
        wrong: [
          ['L', 'Les litres se simplifient : il ne reste pas des litres.'],
          ['kg/L', 'Le L du bas s’annule avec le L de 15 L.'],
        ],
      },
      {
        key: K.mesure,
        q: '3 min à 600 m/min, puis 1 min à 1 000 m/min : la vitesse moyenne ?',
        right: '700 m/min',
        wrong: [
          ['800 m/min', 'La moyenne des deux vitesses oublie que la première dure plus longtemps.'],
          ['1 600 m/min', 'Plus vite que chaque partie du trajet.'],
        ],
      },
    ],
    // four notebooks: multiply or divide — each choice a reason (never a bare verdict)
    sort: [
      {
        key: K.mesure,
        text: '📓 La distance parcourue en 9 min à 700 m/min : je…',
        choices: [
          r('multiplie'),
          w('divise', '700 m à chaque minute, pendant 9 minutes : on répète.', 'multiplie-divise'),
        ],
      },
      {
        key: K.mesure,
        text: '📓 La durée pour verser 1 050 L à 150 L/min : je…',
        choices: [r('divise'), w('multiplie', 'Le produit donnerait des L²/min, pas une durée.', 'multiplie-divise')],
      },
      {
        key: K.mesure,
        text: '📓 La masse de 30 L d’un liquide à 1,2 kg/L : je…',
        choices: [
          r('multiplie'),
          w('divise', '1,2 kg pour chaque litre, et 30 litres : on répète.', 'multiplie-divise'),
        ],
      },
      {
        key: K.mesure,
        text: '📓 Le volume de 56 kg de sable mouillé à 2 kg/L : je…',
        choices: [r('divise'), w('multiplie', 'Le produit donnerait des kg²/L, pas un volume.', 'multiplie-divise')],
      },
    ],
  },
  // ── the places' fixed sentences (each one is a line of the voice; a function is built on HIS numbers: text only) ──
  talk: {
    echelle: {
      hello: 'Voici la cour de la caserne. La grande échelle est repliée sur son camion.',
      goalLadder: 'L’échelle',
      goalHose: 'La lance',
      goalSand: 'Les sacs de sable',
      desk: 'La sergente Morel montre le pupitre : un levier et un chronomètre.',
      holdQ: 'Tiens le levier appuyé : l’échelle monte. Lâche-le : elle s’arrête.',
      holdHow: 'Appuie sur le levier et garde le bouton enfoncé.',
      foldQ: 'Quand tu veux, replie l’échelle pour le test officiel.',
      foldBtn: 'Replier l’échelle ⤓',
      top: 'L’échelle est en haut : 30 mètres.',
      test: 'La sergente Morel : « Test officiel : 16 secondes. »',
      testDone: 'L’échelle est montée de 24 mètres en 16 secondes.',
      pieceQ: 'De combien monte-t-elle en UNE seconde ? Règle la pièce « 1 s ».',
      pieceHow: 'Tire le haut de la pièce, ou tape sa hauteur, puis empile-la 16 fois.',
      pieceField: 'une seconde',
      pieceGo: 'Empiler 16 fois ▸',
      pieceOver: (p, n, sum) => `${n} morceaux de ${his(p)} m montent à ${his(sum)} m : plus haut que l’échelle.`,
      pieceUnder: (p, n, sum) =>
        `${n} morceaux de ${his(p)} m s’arrêtent à ${his(sum)} m : l’échelle est montée plus haut.`,
      pieceOk: '1,5 m à chaque seconde : les 16 pièces montent juste à 24 m.',
      tilesQ: 'Range les deux étiquettes : quelle unité pour 1,5 ?',
      tilesHow: 'Glisse chaque étiquette dans une case, ou clique dessus.',
      tilesNo: (top, bot) =>
        `Ton étiquette dit des ${top === 's' ? 'secondes' : top === 'min' ? 'minutes' : 'litres'} pour un ${bot === 'm' ? 'mètre' : bot === 'L' ? 'litre' : bot === 'kg' ? 'kilogramme' : 'pas'} : ce n’est pas ce que tu as mesuré.`,
      tilesOk: '1,5 m/s : un virgule cinq mètre par seconde.',
      hose: 'Clara : « Ma lance remplit la bâche, regarde le chrono. »',
      hoseDone: 'En 5 minutes, la bâche a reçu 750 L.',
      sliceQ: 'Combien de litres en UNE minute ? Règle la mesure d’une minute.',
      sliceHow: 'Tire le niveau de la mesure, ou tape-le, puis verse-la 5 fois.',
      sliceField: 'une minute',
      sliceGo: 'Verser 5 fois ▸',
      sliceUnder: (s, n, sum) =>
        `Tes ${n} tranches de ${his(s)} L s’arrêtent à ${his(sum)} L : la bâche en a reçu plus.`,
      sliceOver: (s, n, sum) =>
        `Tes ${n} tranches de ${his(s)} L montent à ${his(sum)} L, au-dessus de l’eau : la bâche en a reçu moins.`,
      sliceOk: 'Les 5 tranches de 150 L arrivent juste au niveau de l’eau.',
      hoseOk: 'Clara : « 150 L/min : c’est le débit de la lance. »',
      sand: 'Yanis : « Ce sac de 20 L de sable pèse 32 kg. Et ce bidon de 20 L d’eau, 20 kg. »',
      scoopQ: 'Combien pèse UN litre de sable ? Règle la mesure sur la balance à ressort.',
      scoopHow: 'Tire la mesure vers le bas, ou tape sa masse, puis verse-la 20 fois.',
      scoopField: 'un litre',
      scoopGo: 'Verser 20 fois ▸',
      scoopNo: (m, n, sum, real) =>
        `${n} litres de ton sable pèseraient ${his(sum)} kg : le vrai sac en pèse ${his(real)} kg.`,
      scoopOk: '1,6 kg pour chaque litre : les 20 mesures pèsent juste 32 kg.',
      waterQ: 'Et UN litre d’eau ? Règle la mesure pour le bidon.',
      waterOk: '1 kg pour chaque litre d’eau.',
      sandOk: 'Yanis : « Litre pour litre, le sable est plus lourd que l’eau. »',
      named: 'La sergente : « Une mesure divisée par une autre : une grandeur composée. »',
      dire1Q: 'Pour la vitesse de l’échelle, on a calculé…',
      named1: 'Oui : la hauteur divisée par la durée.',
      dire2Q: '150 L/min, cela veut dire…',
      named2: 'Oui : 150 litres à chaque minute.',
      predict: 'D’autres machines de la caserne. Annonce leur grandeur composée AVANT de la voir.',
      estimateQ: (name) => `Pour ${name} : plus ou moins de 1 pour chaque unité ?`,
      estimate: [
        ['moins', 'moins de 1'],
        ['plus', 'plus de 1'],
      ],
      predictQ: (c) =>
        `${c.name[0].toUpperCase()}${c.name.slice(1)} : ${his(c.total)} ${c.unit} en ${his(c.n)} ${c.per === 'L' ? 'L' : c.per}. Quelle est sa grandeur composée ?`,
      predictSmall: 'tape le nombre',
      predNo: (v, c) =>
        `${c.n} pièces de ${his(v)} ${c.unit} ne font pas ${his(c.total)} ${c.unit}. Regarde, puis une autre machine arrive.`,
      predOk: 'Bien vu : tes pièces tombent juste.',
      whyQ: 'Pourquoi ?',
      whyOk: 'Oui : la mesure partagée en parts égales, une part pour chaque unité.',
      reverse: 'Clara : « Ma petite lance débite 140 L/min. Quelles mesures le prouvent ? »',
      reverseQ: 'Porte sur l’étiquette la fiche qui prouve 140 L/min.',
      reverseHow: 'Glisse une fiche sur l’étiquette, ou clique dessus.',
      slipNo: (v) => `En 4 min, ${his(v)} L : ${his(v / 4)} litres chaque minute.`,
      slipOk: '560 L en 4 min : 140 litres chaque minute.',
      trap: 'Théo : « Hier 9 m en 6 s, ce matin 27 m en 18 s : trois fois plus vite ! »',
      trapRunQ: 'Lance les deux montées avec ta pièce d’une seconde.',
      trapRunBtn: 'Lancer les deux montées ▸',
      trapQ: 'Qu’en dis-tu ?',
      trapOk: 'Oui : chaque seconde, la même pièce de 1,5 m.',
      theo: 'Théo écrit : « Débit de la lance : $5 \\div 750 \\approx 0{,}007$ L/min. »',
      theoQ: 'Qu’a-t-il fait ?',
      theoOk: 'Oui : il a divisé à l’envers.',
      fixQ: 'Corrige : le débit de la lance ?',
      fixSmall: 'tape le nombre, en L/min',
      fixNo: (v) => `${his(v)} L chaque minute pendant 5 minutes ne font pas les 750 L de la bâche.`,
      fixOk: '$750 \\div 5 = 150$ : 150 L/min.',
      copy: 'Dernière étape de la cour : la motopompe et le gravier, comme au brevet.',
    },
    citerne: {
      hello: 'Voici le terrain de manœuvre. La citerne du fourgon est pleine : 3 000 litres.',
      goalFree: 'La minuterie',
      goalAsk: 'Après 6 minutes',
      goalFill: 'Remplir la bâche',
      pump: 'La pompe verse 300 L à chaque minute, une tranche de la citerne.',
      freeQ: 'Tourne la minuterie : la pompe verse tes minutes.',
      freeHow: 'Fais tourner la poignée du cadran, ou tape les minutes.',
      freeField: 'minuterie',
      ask: 'Clara : « Combien de litres dans la bâche après 6 minutes ? »',
      askQ: (m) => `Combien de litres dans la bâche après ${m} minutes ?`,
      askSmall: 'tape le nombre, en L',
      askGo: 'Lancer la pompe ▸',
      ask50: 'Ton nombre est sous ce que la pompe verse en une seule minute.',
      ask306: '306 L : six minutes donneraient à peine plus qu’une seule.',
      askLow: (v) => `Ton nombre, ${his(v)} L, est sous le niveau de l’eau. Un autre essai arrive.`,
      askHigh: (v) => `Ton nombre, ${his(v)} L, est au-dessus du niveau de l’eau. Un autre essai arrive.`,
      askAgain: 'Clara : « Et après 4 minutes ? »',
      askOk: (m) => `${m} tranches de 300 L : la pompe a versé ce que tu as annoncé.`,
      fill: 'La sergente : « La bâche est vidée. Elle contient 2 100 L. Règle la minuterie pour la remplir juste. »',
      fillQ: 'Règle la minuterie, puis lance la pompe.',
      fillField: 'minuterie',
      fillLow: (m) => `Après ${m} minute${m > 1 ? 's' : ''}, la bâche n’est pas pleine.`,
      fillHigh: (m) => `Après ${m} minutes, la bâche déborde.`,
      fillOk: 'Pleine juste au bord ! Combien de tranches de 300 L dans 2 100 L ?',
      dire1Q: 'Pour le volume versé en 6 minutes, on…',
      named1: 'Oui : le débit multiplié par la durée.',
      dire2Q: 'Pour la durée qui remplit 2 100 L, on…',
      named2: 'Oui : combien de fois 300 L dans 2 100 L.',
      predict: 'Le fourgon part refaire le plein à la caserne. Annonce AVANT qu’il roule.',
      flagQ: 'Le fourgon roule à 700 m chaque minute. Plante ton drapeau là où il sera après 6 minutes.',
      flagHow: 'Glisse le drapeau le long de la route.',
      flagBtn: 'Mon drapeau est planté ✓',
      predictQ: (c) =>
        c.kind === 'road'
          ? `À 700 m/min, quelle distance après ${c.t} minutes ?`
          : c.kind === 'roadTime'
            ? `À 700 m/min, combien de minutes pour ${his(c.d)} m ?`
            : c.kind === 'mass'
              ? `Un seau de ${his(c.v)} L de béton à ${his(c.rho)} kg/L : sa masse ?`
              : `L’échelle monte à ${his(c.speed)} m/s : combien de secondes jusqu’à une fenêtre à ${his(c.h)} m ?`,
      predictSmall: 'tape le nombre',
      predNo: (v) => `Tu as annoncé ${his(v)} : regarde où s’arrête la course, puis un autre essai arrive.`,
      predOk: 'Bien vu : la course s’arrête sur ton annonce.',
      whyQ: 'Pourquoi ?',
      whyOk: 'Oui : la quantité d’une unité, répétée.',
      reverse: 'Clara : « Je veux remplir la bâche de 2 100 L en 5 minutes. Quel débit faut-il régler ? »',
      reverseQ: 'Règle le débit de la pompe, puis lance-la 5 minutes.',
      reverseHow: 'Glisse la plaque de la pompe, ou tape le débit.',
      reverseField: 'débit',
      reverseLow: (v) => `Avec ${his(v)} L/min, en 5 minutes, la bâche n’est pas pleine.`,
      reverseHigh: (v) => `Avec ${his(v)} L/min, en 5 minutes, la bâche déborde.`,
      reverseOk: '$420 \\times 5 = 2\\,100$ : pleine juste au bord.',
      trip: 'Le retour : le fourgon roule 6 min à 750 m/min en ville, puis 2 min à 1 350 m/min sur la rocade.',
      part1Q: 'Quelle distance pour la partie en ville ?',
      part2Q: 'Et pour la partie sur la rocade ?',
      partSmall: 'tape le nombre, en m',
      partNo: (v) => `${his(v)} m : la course ne s’arrête pas sur ton nombre.`,
      tripDone: '7 200 m en 8 minutes : le fourgon arrive à la caserne.',
      theoMean: 'Théo : « Vitesse moyenne : la moyenne des deux vitesses, 1 050 m/min. »',
      meanQ: 'Qu’en dis-tu ?',
      meanOk: 'Oui : distance totale divisée par durée totale.',
      meanTypeQ: 'Calcule la vitesse moyenne du trajet.',
      meanSmall: 'tape le nombre, en m/min',
      meanNo: (v) => `À ${his(v)} m/min pendant 8 minutes, le fourgon ne s’arrête pas à la caserne.`,
      meanOk2: '$7\\,200 \\div 8 = 900$ : 900 m/min.',
      theo: 'Théo écrit : « Masse d’un sac de 25 L de sable à 1,6 kg/L : $25 \\div 1{,}6 \\approx 15{,}6$ kg. »',
      theoQ: 'Qu’a-t-il fait ?',
      theoOk: 'Oui : chaque litre pèse 1,6 kg.',
      fixQ: 'Corrige : la masse du sac ?',
      fixSmall: 'tape le nombre, en kg',
      fixNo: (v) => `La balance ne montre pas ${his(v)} kg pour 25 litres de sable.`,
      fixOk: '$25 \\times 1{,}6 = 40$ : 40 kg sur la balance.',
      copy: 'Dernière étape du terrain : la grande bâche, comme au brevet.',
    },
    tableau: {
      hello: 'Voici la salle de formation. La sergente écrit les calculs avec des aimants.',
      goalCancel: 'Les aimants qui s’annulent',
      goalTheo: 'Le calcul de Théo',
      first: 'La vitesse de l’échelle, pendant 16 secondes.',
      cancelQ: 'Pose un s du bas sur un s du haut : ils s’annulent.',
      cancelHow: 'Glisse une unité sur sa jumelle de l’autre étage.',
      notSame: (a, b) => `${a} et ${b} ne sont pas la même unité : ils ne s’annulent pas.`,
      sameRow: (u) => `Deux ${u} au même étage ne s’annulent pas : ils se multiplient.`,
      flipFirst: 'Dans une division, retourne d’abord l’aimant qui divise.',
      cancelled: 'Ils s’annulent !',
      restQ: 'Porte ce qui reste sur l’étiquette du résultat.',
      restHow: 'Glisse l’aimant sur l’étiquette, ou clique dessus.',
      restEarly: 'Il reste des unités jumelles à annuler.',
      restLadder: '24 m : une hauteur.',
      second: 'La bâche : 2 100 litres à 300 L/min.',
      flipQ: 'C’est une division : touche l’aimant qui divise pour le retourner.',
      flipHow: 'Touche la carte qui divise (« ↻ retourner ») : ses unités changent d’étage.',
      flipped: 'Retourné : on divise par L/min, on multiplie par min/L.',
      cancel2Q: 'Annule les litres : un en haut, un en bas.',
      restBache: '7 min : une durée.',
      theo: 'Théo a écrit, pour la même bâche : 2 100 L multipliés par 300 L/min.',
      theoQ: 'Essaie d’annuler les litres.',
      theoLeft: 'Ce qui reste : des litres au carré par minute.',
      theoNamed: 'La sergente : « Aucune durée ne s’écrit ainsi. Ce calcul n’est pas cohérent. »',
      dire1Q: 'Pourquoi les litres disparaissent-ils dans 2 100 L divisés par 300 L/min ?',
      named1: 'Oui : un L en haut, un L en bas.',
      dire2Q: 'On cherche une durée. Le calcul est cohérent si son résultat est en…',
      named2: 'Oui : une unité de durée.',
      predict: 'D’autres calculs au tableau. Annonce l’unité du résultat AVANT de simplifier.',
      estimateQ: 'À vue d’œil, ce calcul donne…',
      estimate: [
        ['duree', 'une durée'],
        ['masse', 'une masse'],
        ['distance', 'une distance'],
        ['volume', 'un volume'],
        ['vitesse', 'une vitesse'],
      ],
      pickQ: 'Pose sur le résultat l’aimant de son unité.',
      pickHow: 'Glisse un aimant du plateau sur l’étiquette, ou clique dessus.',
      pickNo: (u, right) => `Tu as posé ${u} : le tableau simplifie et il reste ${right}. Un autre calcul arrive.`,
      pickOk: 'Bien vu : il reste l’unité que tu as posée.',
      reverse: 'La sergente : « Avec 1 500 L et 300 L/min, compose un calcul en minutes. »',
      reverseQ: 'Pose deux aimants et une opération dans les cases.',
      reverseHow: 'Glisse les aimants dans les cases, ou clique dessus.',
      composeTimes: 'Il reste des L²/min : pas une durée.',
      composeEnvers: 'Il reste « par minute » : pas une durée.',
      composeOk: 'Il reste des minutes !',
      composeTypeQ: 'Que vaut ce calcul ?',
      composeSmall: 'tape le nombre, en min',
      composeNo: (v) => `${his(v)} minutes à 300 L/min ne font pas 1 500 L.`,
      composeDone: '$1\\,500 \\div 300 = 5$ : 5 minutes.',
      hours: 'Théo : « La motopompe, sur la rivière, tourne 2 h à 300 L/min : $300 \\times 2 = 600$ L. »',
      hoursTryQ: 'Essaie d’annuler les minutes.',
      hoursQ: 'Qu’en dis-tu ?',
      hoursOk: 'Oui : d’abord des minutes partout.',
      swapQ: 'Pose l’aimant « 120 min » sur l’aimant « 2 h ».',
      swapHow: 'Glisse l’aimant, ou clique dessus.',
      swapped: '2 h, c’est 120 min : les minutes s’annulent, il reste des litres.',
      hoursTypeQ: 'Que vaut ce calcul ?',
      hoursSmall: 'tape le nombre, en L',
      hoursNo: (v) => `${his(v)} L : ce n’est pas ce que la pompe verse en 120 minutes.`,
      hoursDone: '$300 \\times 120 = 36\\,000$ : 36 000 L.',
      theo2: 'Théo écrit : « Durée pour verser 1 350 L à 150 L/min : $150 \\div 1\\,350$. »',
      theo2Q: 'Construis son calcul : retourne l’aimant qui divise, puis annule.',
      theo2Left: 'Ce qui reste : « par minute ».',
      theo2ListQ: 'Qu’en dis-tu ?',
      theo2Ok: 'Oui : il a divisé à l’envers.',
      fixQ: 'Corrige : la durée pour verser 1 350 L ?',
      fixSmall: 'tape le nombre, en min',
      fixNo: (v) => `${his(v)} minutes à 150 L/min ne font pas 1 350 L.`,
      fixOk: '$1\\,350 \\div 150 = 9$ : 9 minutes.',
      copy: 'Dernière étape de la salle : le calcul de Théo pour le fourgon, comme au brevet.',
    },
  },
};

export const STORY = deep(STORY0);
STORY.voice = voiceOf(STORY);
