/**
 * « Le service des eaux » — the STORY of `conversions-grandeurs-composees` in its flat world `water-service` (kit2d):
 * everything the engine plays, nothing it draws. Design: docs/reports/DESIGN_2D_CONVERSIONS_GRANDEURS_COMPOSEES.md.
 * Saturday of the open day at the town's water service: Zéro and a group of collégiens visit the depot with Nadia, the
 * agent who guides them (Inès and Malik visit too; Bastien's mistakes are discussed), always forward, one key a place
 * (`yard.js › K`):
 *   1 « La piste »          (P1, vitesse) the GPS's « bande de l'heure » cut at its minute ticks, a minute cut at its
 *                           second ticks: the piece of one second, laid on the track's plan, IS the speed in m/s;
 *                           a piece of 3,5 m glued 60 times, then 60 times again: 12,6 km in an hour;
 *   2 « Le banc des pompes » (P2, debit) the depot's clock wound by hand: the water runs as long as he winds — one
 *                           second into the 10 L bucket (7,5 L), one hour into the 1 m³ cages (27 cages);
 *   3 « La réserve »        (P3, puissance) the demonstration cage of 1 m swept by one-litre bricks: a row, a floor,
 *                           a cube — 10², 10³; the loupe does the same inside one brick: 10⁴ cm² in a m², 10⁶ cm³ in a m³.
 * The opening question — does the cart at 6 m/s go over the yard's 20 km/h? — is proved at the end as a brevet copy
 * (6 × 3 600 = 21 600 m in an hour: 21,6 km/h > 20). Every number is computed again by `story.test.js` with its own
 * oracle. Rules: a wrong answer is told by HIS value, never followed by the right one; no clock; choices dealt anew.
 * French typography is set by `deep()` below.
 */
import { voiceOf } from './voice';

/** The three keys, their ids and their order (the yard's, `yard.js`: the save, the sheets, the coach read them). */
export const K = { vitesse: 'vitesse', debit: 'debit', puissance: 'puissance' };

/** French punctuation outside the formulas (narrow no-break space before ? ! ;, no-break space in « », before :). PURE. */
const frPunct = (s) =>
  s
    .split(/(\$[^$]*\$)/)
    .map((part, i) =>
      i % 2
        ? part
        : part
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
/** HIS number as a sentence writes it (a comma, thousands apart by a narrow space). */
const his = (v) => {
  const t = Math.round(v * 10000) / 10000;
  const [i, d] = String(Math.abs(t)).split('.');
  return `${t < 0 ? '−' : ''}${i.replace(/\B(?=(\d{3})+(?!\d))/g, ' ')}${d ? `,${d}` : ''}`;
};
const s = (n) => (Math.abs(n) >= 2 ? 's' : '');

// ── the numbers of the story, re-computed by `story.test.js` ──
// the opening question: the yard's limit, the cart's speed
export const HOOK = { limit: 20, ms: 6 };
// place 1: the truck (km/h), the plan (m), Malik's bike (m/s), the predictions (km/h), the drone (m/s), Inès's pace
// (min a km), the copy (km/h, the street's metres)
export const PISTE = {
  truck: 43.2,
  plan: 84,
  bike: 3.5,
  predict: [63, 27, 81, 9],
  drone: 17,
  pace: 5,
  copy: { kmh: 64.8, street: 180 },
};
// place 2: the pump (L/min), the bucket (L), the predictions, the hydrant (L/min), the truck's tank (m³), Bastien's
// flow (m³/h), the copy (m³, L/min)
export const POMPES = {
  pump: 450,
  bucket: 10,
  predict: [
    { v: 42, from: 'm³/h', to: 'L/min', right: 700, run: 60, what: 'La motopompe vide une cave inondée à' },
    { v: 33, from: 'm³/h', to: 'L/min', right: 550, run: 60, what: 'La pompe du lavoir débite' },
    { v: 1.2, from: 'm³/min', to: 'L/s', right: 20, run: 1, what: 'La pompe d’essai débite' },
    { v: 13, from: 'L/s', to: 'm³/h', right: 46.8, run: 3600, what: 'La vanne du bassin laisse passer' },
  ],
  hydrant: 1000,
  tank: 3.5,
  bastien: 42,
  copy: { m3: 3.3, perMin: 660 },
};
// place 3: the cage (dm a side), the predictions, the tarpaulin (cm²), the hose (m), Bastien's floor (m²), the copy
export const RESERVE = {
  side: 10,
  predict: [
    { v: 0.5, from: 'm³', to: 'cm³', right: 500000, exp: 6 },
    { v: 7, from: 'm²', to: 'cm²', right: 70000, exp: 4 },
    { v: 3.2, from: 'dm³', to: 'cm³', right: 3200, exp: 3 },
    { v: 2, from: 'km²', to: 'm²', right: 2000000, exp: 6 },
  ],
  tarp: 35000,
  hose: 40,
  bastien: 4,
  copy: { m3: 175, m2: 70 },
};

const STORY0 = {
  title: 'Le service des eaux',
  subtitle: 'La journée portes ouvertes du dépôt',
  lead: '💧 Le service des eaux',
  hello:
    'Samedi, le service des eaux de la ville ouvre ses portes ! Nadia, une agente du dépôt, guide la visite des collégiens.',
  // ── l’accroche: ONE real problem, answered by instinct, proved at the end ──
  hook: {
    ask: `Dans la cour du dépôt, un panneau limite la vitesse à $${HOOK.limit}$ km/h. Le petit chariot électrique des agents roule à $${HOOK.ms}$ m/s. Dépasse-t-il la limite ?`,
    answers: [
      ['non', 'Non : 6 est bien plus petit que 20'],
      ['oui', 'Oui'],
      ['comparer', 'On ne peut pas comparer des m/s et des km/h'],
    ],
    after: 'Réponse notée. On la prouvera ensemble à la fin de la visite. En route pour le dépôt !',
    right: 'oui',
    key: K.vitesse,
    // the end card: what he proved, beside his first answer (kit2d/world2d.js › hookPair, `hook.proved`)
    proved: '$6 \\text{ m/s} = 21{,}6 \\text{ km/h} > 20 \\text{ km/h}$',
    closeSay: 'Dernière étape : le chariot de la cour, comme au brevet. Tu as tout pour conclure.',
    problem: {
      ask: `Dans la cour du dépôt, la vitesse est limitée à $${HOOK.limit}$ km/h. Le chariot électrique des agents roule à $${HOOK.ms}$ m/s. 1) Quelle distance parcourrait-il en une heure à cette vitesse ? 2) Exprime sa vitesse en km/h. 3) Dépasse-t-il la limite ?`,
      lines: [
        'En une heure : $6 \\times 3\\,600 =$ [[21600]] m.',
        'Sa vitesse est de [[21,6]] km/h.',
        'Il [[dépasse|ne dépasse pas]] la limite de $20$ km/h.',
      ],
    },
  },
  // ── the check-up: what the lesson stands on, the easy questions first; never evidence. The two 4e lessons are not
  //    built: their names alone ──
  check: {
    title: 'Le check-up',
    intro: 'Avant la visite, un check-up : des heures, des kilomètres, des litres.',
    topics: {
      unites: { name: 'Changer d’unité : km/h, m/s, L/min' },
      prefixes: { name: 'Puissances de 10 et préfixes' },
      composees: {
        name: 'Vitesse, débit, masse volumique',
        path: '/courses/college/3e/grandeurs_mesures/grandeurs-composees',
      },
    },
    questions: [
      {
        topic: 'unites',
        q: '$1$ h, c’est…',
        right: '$60$ min',
        wrong: [
          ['$100$ min', 'Une heure n’est pas coupée en centièmes.'],
          ['$24$ min', '$24$, ce sont les heures d’une journée.'],
        ],
      },
      {
        topic: 'unites',
        q: '$1$ h, c’est…',
        right: '$3\\,600$ s',
        wrong: [
          ['$360$ s', '$360$ s, ce sont $6$ minutes.'],
          ['$60$ s', '$60$ s, c’est une minute.'],
        ],
      },
      {
        topic: 'prefixes',
        q: '$7$ km, c’est…',
        right: '$7\\,000$ m',
        wrong: [
          ['$700$ m', '$700$ m, c’est moins d’un kilomètre.'],
          ['$70\\,000$ m', '$70\\,000$ m, ce sont $70$ km.'],
        ],
      },
      {
        topic: 'composees',
        q: '$1$ m³ d’eau, c’est…',
        right: '$1\\,000$ L',
        wrong: [
          ['$100$ L', '$100$ L tiennent dans une baignoire à moitié pleine.'],
          ['$10$ L', '$10$ L, c’est un seau.'],
        ],
      },
      {
        topic: 'prefixes',
        q: '$10^4$ vaut…',
        right: '$10\\,000$',
        wrong: [
          ['$40$', '$40$, c’est $10 \\times 4$.'],
          ['$1\\,000$', '$1\\,000$, c’est $10^3$.'],
        ],
      },
    ],
  },
  // ── the places, in order; `key`: the window each one opens; `module`: the pack's module it completes ──
  places: [
    {
      id: 'piste',
      name: 'La piste',
      icon: '🚚',
      key: K.vitesse,
      module: 1,
      set: {
        ...PISTE,
        dire1: [
          r('écrit la distance en mètres et la durée en secondes, puis divisé'),
          w(
            'divisé par $1\\,000$',
            '$43{,}2 \\div 1\\,000 = 0{,}0432$ : le camion n’avancerait que de $4{,}32$ cm par seconde.',
            'duree',
          ),
          w('divisé $43\\,200$ par $60$', '$720$ m, c’est la pièce d’une minute, pas d’une seconde.', 'soixante'),
        ],
        dire2: [
          r('$3\\,600$ m, soit $3{,}6$ km/h'),
          w('$60$ km/h', 'Une heure n’a pas $60$ secondes : la bande s’arrête à une minute.', 'soixante'),
          w('$3\\,600$ km/h', 'Ta pièce fait $1$ m, pas $1$ km : recollée, elle donne des mètres.'),
        ],
        bastienList: [
          r('Il a divisé une seule fois par $60$ : $720$ m, c’est une minute de trajet'),
          w(
            'Il fallait diviser par $1\\,000$',
            '$43\\,200 \\div 1\\,000 = 43{,}2$ : on revient aux kilomètres.',
            'duree',
          ),
          w('Rien', 'Regarde sa pièce sur le plan : en une seconde, son camion sortirait de la ville.', 'soixante'),
        ],
        copy: {
          ask: 'Sur la route de l’exercice, le GPS du camion indique une vitesse moyenne de $64{,}8$ km/h. La rue du dépôt mesure $180$ m. 1) Combien de mètres le camion parcourt-il en une heure ? 2) Convertis sa vitesse en m/s. 3) En combien de secondes parcourt-il la rue ?',
          lines: [
            'En une heure, il parcourt [[64800]] m.',
            'Une heure dure [[3600]] s, donc sa vitesse est de [[18]] m/s.',
            'Il parcourt la rue en [[10]] s : on [[divise|multiplie]] la distance par la vitesse.',
          ],
        },
      },
    },
    {
      id: 'pompes',
      name: 'Le banc des pompes',
      icon: '💧',
      key: K.debit,
      module: 2,
      set: {
        ...POMPES,
        dire1: [
          r('divise par $60$ : en une seconde, il coule $60$ fois moins'),
          w('multiplie par $60$', '$27\\,000$ L en une seconde : le seau déborderait $2\\,700$ fois.', 'sens'),
          w('divise par $100$', 'Une minute ne dure pas $100$ secondes.', 'soixante'),
        ],
        dire2: [
          r('Un mètre cube contient $1\\,000$ litres'),
          w('On a divisé par $60$', 'La durée n’a pas changé : c’est toujours une heure.', 'duree'),
          w('On a changé les heures en minutes', 'Un débit en m³/h compte encore les heures.', 'duree'),
        ],
        tankList: [
          r('On ne peut pas : c’est un volume'),
          w(
            '$3\\,500$ L/min',
            'L’horloge a tourné : la citerne fermée n’a rien versé. $3\\,500$ L, c’est ce qu’elle contient.',
            'volume',
          ),
          w('$58{,}3$ L/min', 'Aucune durée n’est donnée : la citerne fermée ne coule pas.', 'duree'),
        ],
        bastienList: [
          r('Il a converti le volume, pas la durée : $42\\,000$ L, c’est en une heure'),
          w('$1$ m³ ne fait pas $1\\,000$ L', 'Une cage de $1$ m³ contient bien $1\\,000$ L.', 'volume'),
          w('Rien', 'Avec son débit, $42$ cages en une minute : en une heure, $2\\,520$ cages.', 'duree'),
        ],
        copy: {
          ask: 'La citerne du camion contient $3{,}3$ m³ d’eau. La pompe n° 1 la vide à $660$ L/min. 1) Convertis le volume de la citerne en litres. 2) En combien de minutes la pompe vide-t-elle la citerne ? 3) Exprime le débit de la pompe en L/s.',
          lines: [
            '$1$ m³ $= 1\\,000$ L, donc la citerne contient [[3300]] L.',
            'Elle est vidée en [[5]] min.',
            'En une seconde, il coule $60$ fois [[moins|plus]] qu’en une minute : le débit est de [[11]] L/s.',
          ],
        },
      },
    },
    {
      id: 'reserve',
      name: 'La réserve',
      icon: '🧊',
      key: K.puissance,
      module: 3,
      set: {
        ...RESERVE,
        dire1: [
          r('$100$ cm dans un sens et $100$ cm dans l’autre : $100 \\times 100$'),
          w(
            'Parce que $1$ m $= 100$ cm',
            '$100$ cm², c’est une bande de $1$ m sur $1$ cm, posée sur le fond.',
            'ligne',
          ),
          w(
            'Parce qu’un carré a $4$ côtés',
            'Les côtés ne s’additionnent pas : l’aire compte deux directions.',
            'ligne',
          ),
        ],
        dire2: [
          r('$3$ : un litre est un décimètre cube, et il y a $10$ dm dans chaque direction'),
          w('$6$', '$10^6$, ce sont des cm³ : un litre est bien plus gros.', 'ligne'),
          w('$2$', '$10^2$ briques couvrent le fond : la cage n’est pas remplie.', 'ligne'),
        ],
        bastienList: [
          r('Il a converti l’aire comme une longueur : il faut $10^4$'),
          w('Il fallait $4 \\times 10^6$', '$10^6$, c’est pour un volume.', 'ligne'),
          w(
            'C’est juste',
            'Ses $400$ cm², c’est une bande de $4$ m sur $1$ cm : le sol de $4$ m² est bien plus grand.',
            'ligne',
          ),
        ],
        copy: {
          ask: 'Le réservoir du quartier contient $175$ m³ d’eau. Sa bâche de couverture a une aire de $70$ m². 1) Combien de litres contient la réserve ? 2) Exprime l’aire de la bâche en cm².',
          lines: [
            '$1$ m³ $= 10^n$ L avec $n =$ [[3]], donc la réserve contient [[175000]] L.',
            '$1$ m² $= 10^p$ cm² avec $p =$ [[4]] : vers une unité plus petite, on [[multiplie|divise]].',
            'La bâche mesure [[700000]] cm².',
          ],
        },
      },
    },
  ],
  // ── the windows: what he has just lived, stated (A7), in the order of the keys ──
  windows: {
    [K.vitesse]: {
      icon: '🚚',
      title: 'Des km/h aux m/s',
      idea: 'Une vitesse en km/h donne les kilomètres d’une heure. Pour la dire en m/s, j’écris la distance en mètres, la durée en secondes, et je refais le quotient. La vitesse ne change pas : seule son unité change.',
      formula: '43{,}2 \\text{ km/h} = \\dfrac{43\\,200 \\text{ m}}{3\\,600 \\text{ s}} = 12 \\text{ m/s}',
      method: [
        'Les mètres d’une heure : $\\times 1\\,000$.',
        'Une heure $= 3\\,600$ s : je divise.',
        'Dans l’autre sens : $\\times 3\\,600$, puis des kilomètres. Repère : $1$ m/s $= 3{,}6$ km/h.',
      ],
      trap: 'Convertir la distance et oublier la durée, ou croire qu’une heure dure $60$ secondes : $43\\,200 \\div 60$ donne les mètres d’une minute.',
      exam: {
        ask: 'Un camion roule à $64{,}8$ km/h. Convertis sa vitesse en m/s.',
        answer: ['En une heure : $64\\,800$ m en $3\\,600$ s.', '$64\\,800 \\div 3\\,600 = 18$ : $18$ m/s.'],
      },
      short: 'des mètres, des secondes, puis le quotient',
      lab: { kind: 'bande', first: 43.2 },
    },
    [K.debit]: {
      icon: '💧',
      title: 'Un débit, une autre unité',
      idea: 'Un débit se convertit comme une vitesse : je convertis le volume ($1$ m³ $= 1\\,000$ L), puis la durée ($1$ h $= 60$ min, $1$ min $= 60$ s), et je refais le quotient.',
      formula: '450 \\text{ L/min} = \\dfrac{450 \\text{ L}}{60 \\text{ s}} = 7{,}5 \\text{ L/s}',
      method: [
        'Le volume dans la nouvelle unité.',
        'Vers une durée plus courte, il coule moins : je divise ; plus longue, je multiplie.',
        'J’écris le résultat avec ses deux unités.',
      ],
      trap: '$42$ m³/h $= 42\\,000$ L/min : le volume est converti, la durée est oubliée.',
      exam: {
        ask: 'Une pompe vide une citerne à $660$ L/min. Exprime son débit en L/s.',
        answer: ['En une seconde, il coule $60$ fois moins.', '$660 \\div 60 = 11$ : $11$ L/s.'],
      },
      short: 'le volume, puis la durée',
      lab: { kind: 'horloge', first: 450 },
    },
    [K.puissance]: {
      icon: '🧊',
      title: 'Aires et volumes',
      idea: 'Dans $1$ m, il y a $10^2$ cm. Une aire a deux directions : $1$ m² $= 10^2 \\times 10^2 = 10^4$ cm². Un volume en a trois : $1$ m³ $= 10^6$ cm³. Le litre est le décimètre cube : $1$ m³ $= 10^3$ L.',
      formula: '1 \\text{ m}^3 = 10^3 \\text{ dm}^3 = 10^6 \\text{ cm}^3 \\qquad 1 \\text{ m}^2 = 10^4 \\text{ cm}^2',
      method: [
        'L’exposant de la longueur : $1$ m $= 10^2$ cm.',
        'Fois $2$ pour une aire, fois $3$ pour un volume.',
        'Vers une unité plus petite je multiplie, vers une plus grande je divise.',
      ],
      trap: '$4$ m² $= 400$ cm² : une aire convertie comme une longueur. Il faut $4 \\times 10^4 = 40\\,000$ cm².',
      exam: {
        ask: 'Le réservoir contient $175$ m³ d’eau. Combien de litres ?',
        answer: ['$1$ m³ $= 10^3$ L.', '$175 \\times 10^3 = 175\\,000$ L.'],
      },
      short: 'une puissance de 10 par direction',
      lab: { kind: 'cube', first: ['m', 'cm', 2] },
    },
  },
  // ── the mistake families (A8) ──
  families: {
    duree: { name: 'Le volume ou la distance converti, la durée oubliée' },
    soixante: { name: 'Une heure prise pour $60$ secondes, une minute pour $100$' },
    sens: { name: 'Multiplier vers une unité où le nombre doit diminuer' },
    volume: { name: 'Oublier que $1$ m³ $= 1\\,000$ L' },
    ligne: { name: 'Une aire ou un volume converti comme une longueur' },
    allure: { name: 'Une allure en min/km prise pour une vitesse' },
  },
  // ── the last round: on the road, the sort, the opening problem written ──
  rush: {
    title: 'La dernière épreuve',
    intro: 'Cinq questions sur la route, quatre carnets à trier, puis le chariot de la cour.',
    questions: [
      {
        key: K.vitesse,
        q: '$32{,}4$ km/h, c’est…',
        right: '$9$ m/s',
        wrong: [
          ['$540$ m/s', '$32\\,400 \\div 60$ : les mètres d’une minute.'],
          ['$116{,}64$ m/s', 'Une seconde est plus courte qu’une heure : le nombre ne peut pas grandir.'],
        ],
      },
      {
        key: K.vitesse,
        q: '$11$ m/s, c’est…',
        right: '$39{,}6$ km/h',
        wrong: [
          ['$660$ km/h', '$11 \\times 60$ : les mètres d’une minute.'],
          ['$39\\,600$ km/h', '$39\\,600$, ce sont des mètres.'],
        ],
      },
      {
        key: K.debit,
        q: '$390$ L/min, c’est…',
        right: '$6{,}5$ L/s',
        wrong: [
          ['$23\\,400$ L/s', 'Plus en une seconde qu’en une minute ?'],
          ['$3{,}9$ L/s', 'Une minute ne dure pas $100$ secondes.'],
        ],
      },
      {
        key: K.puissance,
        q: '$1$ m³ $=$ … cm³',
        right: '$10^6$',
        wrong: [
          ['$10^2$', '$10^2$ : les centimètres d’un seul côté.'],
          ['$10^3$', '$10^3$ cm³, c’est un litre.'],
        ],
      },
      {
        key: K.puissance,
        q: '$2{,}5$ m², c’est…',
        right: '$25\\,000$ cm²',
        wrong: [
          ['$250$ cm²', 'Une aire convertie comme une longueur.'],
          ['$2\\,500\\,000$ cm²', '$10^6$, c’est pour un volume.'],
        ],
      },
    ],
    // four notebooks, two trays: « on multiplie », « on divise » — the direction before the number (r05)
    sort: [
      {
        key: K.vitesse,
        text: '📓 $75{,}6$ km/h en m/s : on…',
        choices: [
          r('divise : $21$ m/s'),
          w('multiplie', 'En mètres, le nombre grandit-il ou diminue-t-il ? Compare les unités.', 'sens'),
        ],
      },
      {
        key: K.vitesse,
        text: '📓 $14$ m/s en km/h : on…',
        choices: [
          r('multiplie : $50{,}4$ km/h'),
          w('divise', 'En une heure, il passe bien plus de secondes : la distance grandit.', 'sens'),
        ],
      },
      {
        key: K.debit,
        text: '📓 $840$ L/min en L/s : on…',
        choices: [r('divise : $14$ L/s'), w('multiplie', 'En une seconde, il coule moins qu’en une minute.', 'sens')],
      },
      {
        key: K.puissance,
        text: '📓 $0{,}8$ m³ en L : on…',
        choices: [
          r('multiplie : $800$ L'),
          w('divise', 'Le litre est plus petit que le mètre cube : il en faut plus.', 'sens'),
        ],
      },
    ],
  },
  // ── the places' fixed sentences (each one is a line of the voice; a function is built on HIS numbers: text only) ──
  talk: {
    piste: {
      hello: 'Voici la cour du dépôt et sa piste. Nadia : « Bienvenue au service des eaux ! »',
      plan: 'En haut, l’heure du GPS, un trait par minute. Dessous, le plan de la piste.',
      goalCut: 'Couper l’heure',
      goalGlue: 'Recoller l’heure',
      truck: 'Nadia : « Le camion-citerne sort à $43{,}2$ km/h. Combien de mètres avance-t-il à chaque seconde ? »',
      cutQ: 'Coupe la bande : glisse le cutter le long des traits.',
      cutHow: 'Il coupe à chaque trait qu’il passe.',
      cutPartly: (c) =>
        `Tu as coupé ${his(c)} fois : ${his(c)} part${s(c)} d’une minute, et une longue part de ${his(60 - c)} min.`,
      pickQ: 'Pose une part d’une minute sur la table pour l’ouvrir.',
      pickHow: 'Glisse une part, ou clique dessus.',
      longNo: (m) => `Ta part dure ${his(m)} min : elle ne dit pas ce que fait le camion en une minute.`,
      minuteOnPlan: 'Ta pièce dure une minute : le camion met $60$ s à la parcourir.',
      opened: 'La part d’une minute, ouverte : $720$ m en $1$ min. Un trait par seconde, maintenant.',
      cutAgainQ: 'Coupe la minute à chaque seconde.',
      secQ: 'Pose une pièce d’une seconde sur le plan de la piste.',
      longSecNo: (n) => `Ta part dure ${his(n)} s : elle ne dit pas ce que fait le camion en une seconde.`,
      laid: 'Sur le plan, la pièce prend l’échelle de la piste : $12$ m. Le camion roule : une pièce à chaque seconde.',
      named1: '$43{,}2$ km/h, c’est $12$ m à chaque seconde : $12$ m/s.',
      bike: 'Malik arrive à vélo à $3{,}5$ m/s. Le tableau de la cour affiche des km/h.',
      glueQ: 'Recolle la pièce d’une seconde : glisse son bout le long des traits.',
      glueHow: 'Une copie se pose à chaque trait.',
      glueShort: (n) =>
        `Ta bande dure ${his(n)} s : il manque ${his(60 - n)} seconde${s(60 - n)} pour faire une minute.`,
      fused: '$60$ copies : $3{,}5 \\times 60 = 210$ m en une minute. La bande compte les minutes, maintenant.',
      glueMinQ: 'Recolle la minute le long des traits des minutes.',
      glueShortMin: (n) =>
        `Ta bande dure ${his(n)} min : il manque ${his(60 - n)} minute${s(60 - n)} pour faire une heure.`,
      glued: '$210 \\times 60 = 12\\,600$ m en une heure, soit $12{,}6$ km. Le tableau affiche $12{,}6$ km/h.',
      dire1Q: 'Pour passer de $43{,}2$ km/h aux m/s, on a…',
      named2: 'Oui : des mètres, des secondes, puis le quotient.',
      dire2Q: 'Une pièce de $1$ m par seconde, recollée sur une heure, fait…',
      named3: 'Oui : $1$ m/s $= 3{,}6$ km/h.',
      predict: 'Sur la route, le camion roule plus vite. Annonce les mètres d’une seconde AVANT qu’il roule.',
      estimateQ: (v) => `Le camion roule à ${his(v)} km/h. En m/s, le nombre sera…`,
      estBig: (v) => `plus grand que ${his(v)}`,
      estSmall: (v) => `plus petit que ${his(v)}`,
      predictQ: (v) => `À ${his(v)} km/h, combien de mètres le camion avance-t-il à chaque seconde ?`,
      predictSmall: 'tape le nombre, en m',
      predNo: (v) =>
        `Ta pièce fait ${his(v)} m ; en une seconde, le camion avance de la pièce bleue. Une autre vitesse arrive.`,
      predOk: 'Bien vu : le camion avance exactement de ta pièce en une seconde.',
      drone: 'Le drone qui inspecte le château d’eau vole à $17$ m/s. Le tableau de la cour compte en km/h.',
      droneQ: 'Quelle est la vitesse du drone en km/h ?',
      droneSmall: 'recolle une heure dans ta tête, ou utilise $3{,}6$',
      droneMin: '$1\\,020$, ce sont les mètres d’une minute.',
      droneM: '$61\\,200$ : ce sont des mètres en une heure, pas des kilomètres.',
      droneNo: (v) =>
        `Avec ${his(v)} km/h, le drone ferait ${his(Math.round((v / 3.6) * 100) / 100)} m à chaque seconde, pas 17.`,
      droneOk: '$17 \\times 3{,}6 = 61{,}2$ : le drone traverse le plan à $61{,}2$ km/h.',
      pace: 'La montre de course d’Inès affiche une allure : « $5$ min/km ».',
      paceBastien: 'Bastien : « Je fais $5 \\times 3{,}6 = 18$ km/h. »',
      paceGlueQ: 'Recolle la pièce « $1$ km en $5$ min » le long de l’heure.',
      paceShort: (n) => `Ta bande dure ${his(5 * n)} min : une heure, c’est $60$ min.`,
      paceGlued: '$12$ pièces d’un kilomètre dans l’heure.',
      paceQ: 'Que fait vraiment Inès en une heure ? Sa vitesse en km/h ?',
      paceSmall: 'tape le nombre, en km/h',
      pace18: '$18$ km/h, ce serait $1$ km toutes les $3$ min $20$ s.',
      paceNo: (v) => `Avec ${his(v)} km/h, Inès ferait ${his(v)} pièces d’un kilomètre dans l’heure. Compte-les.`,
      paceOk: 'Une allure n’est pas une vitesse : c’est une durée pour une distance.',
      bastien: 'Bastien écrit : « $43{,}2$ km/h $= 43\\,200 \\div 60 = 720$ m/s. »',
      bastienQ: 'Qu’a-t-il oublié ?',
      bastienPiece: 'La pièce de Bastien',
      bastienOk: 'Oui : il a divisé une seule fois par $60$.',
      fixQ: 'Corrige : $720$ m en une minute, c’est combien de mètres par seconde ?',
      fixSmall: 'tape le nombre, en m/s',
      fixNo: (v) => `Avec ${his(v)} m/s, en une minute, le camion ferait ${his(v * 60)} m, pas 720.`,
      fixOk: '$720 \\div 60 = 12$ : $12$ m/s, comme la pièce d’une seconde.',
      copy: 'Dernière étape de la piste : la rue du dépôt, comme au brevet.',
    },
    pompes: {
      hello: 'Voici le banc d’essai des pompes. Au-dessus, la grande horloge du dépôt.',
      plate: 'Sur la plaque de la pompe n° 3 : $450$ litres par minute.',
      goalSec: 'Une seconde',
      goalHour: 'Une heure',
      second: 'Nadia : « La fiche de la nouvelle pompe compte en litres par seconde. »',
      windQ: 'Remonte l’aiguille des secondes : l’eau coule tant que tu tournes.',
      windHow: 'Fais tourner son bout ; elle s’arrête à chaque seconde.',
      over: (t, l) => `En ${his(t)} s, il coule ${his(l)} L : le seau de $10$ L déborde.`,
      minuteFull: 'En une minute, il coule $450$ L : le seau ne suffit plus.',
      secOk:
        '$450 \\div 60 = 7{,}5$ : en une seconde, $7{,}5$ L tombent dans le seau. Il reste de la place pour $2{,}5$ L.',
      hour: 'Nadia : « La réserve se compte en mètres cubes par heure. »',
      windMinQ: 'Remonte l’aiguille des minutes : chaque minute verse $450$ L dans les cages.',
      windMinHow: 'Une cage pleine de $1\\,000$ L se ferme.',
      hourShort: (m, l) => `En ${his(m)} min, ${his(l)} L : l’aiguille n’a pas fait le tour d’une heure.`,
      hourOk: '$27\\,000$ L en une heure : $27$ cages de $1$ m³, soit $27$ m³/h.',
      dire1Q: 'De $450$ L/min aux L/s, on…',
      named1: 'Oui : en une seconde, il coule $60$ fois moins.',
      dire2Q: '$27\\,000$ L/h, c’est $27$ m³/h. Pourquoi ?',
      named2: 'Oui : on convertit le volume, la durée reste une heure.',
      predict: 'D’autres pompes. Annonce le débit dans la nouvelle unité AVANT que l’eau coule.',
      estimateQ: (c) => `${c.what} ${his(c.v)} ${c.from}. En ${c.to}, le nombre sera…`,
      estBig: (v) => `plus grand que ${his(v)}`,
      estSmall: (v) => `plus petit que ${his(v)}`,
      predictQ: (c) => `${c.what} ${his(c.v)} ${c.from}. Combien de ${c.to} ?`,
      predictSmall: 'tape le nombre',
      predNo: (v, to) => `Ton débit : ${his(v)} ${to}. Regarde ta ligne et l’eau qui a coulé. Une autre pompe arrive.`,
      predOk: 'Bien vu : l’eau s’arrête exactement sur ta ligne.',
      hydrant: 'Le poteau incendie de la rue débite $1\\,000$ L/min. Le règlement compte en m³/h.',
      hydrantQ: 'Remonte l’aiguille des minutes : une heure de poteau.',
      hydrantNumQ: 'Le débit du poteau en m³/h ?',
      hydrantSmall: 'tape le nombre',
      hydrantL: '$1\\,000$, ce sont les litres d’une minute.',
      hydrantLH: '$60\\,000$ : des litres en une heure, pas des m³.',
      hydrantNo: (v) => `${his(v)} cages en une heure ? Compte les cages remplies.`,
      hydrantOk: '$60$ cages en une heure : $60$ m³/h.',
      tank: 'Le camion emporte $3{,}5$ m³ d’eau. Bastien veut l’écrire en L/min.',
      tankRun: 'L’horloge tourne à côté de la citerne fermée : elle ne verse rien.',
      tankQ: 'Que peut-on écrire ?',
      tankOk: 'Oui : sans durée, pas de débit. $3{,}5$ m³ est un volume.',
      tankLQ: 'Écris ce volume en litres.',
      tankLSmall: 'tape le nombre, en L',
      tankLNo: (v) => `${his(v)} L, ce serait ${his(v / 1000)} m³, pas $3{,}5$.`,
      tankLOk: '$3{,}5 \\times 1\\,000 = 3\\,500$ L dans la citerne.',
      bastien: 'Bastien écrit : « $42$ m³/h $= 42\\,000$ L/min. »',
      bastienRun: 'Son débit, pendant une minute',
      bastienQ: 'Qu’a-t-il oublié ?',
      bastienOk: 'Oui : il a converti le volume, pas la durée.',
      fixQ: 'Corrige : $42$ m³/h, combien de L/min ?',
      fixSmall: 'tape le nombre, en L/min',
      fixNo: (v) => `Avec ${his(v)} L/min, en une heure il coulerait ${his(v * 60)} L, pas $42\\,000$.`,
      fixOk: '$42\\,000 \\div 60 = 700$ L/min.',
      copy: 'Dernière étape du banc : la citerne du camion, comme au brevet.',
    },
    reserve: {
      hello: 'Voici la salle des visiteurs. Pour la journée, les agents montent le mètre cube de démonstration.',
      goalFloor: 'Le fond',
      goalCube: 'Remplir la cage',
      floor: 'Malik : « D’abord le fond de la cage : combien de carrés d’un décimètre ? »',
      brickQ: 'Pose une première brique d’un litre dans le coin de la cage.',
      brickHow: 'Glisse-la, ou clique dessus.',
      rowQ: 'Tire le côté de la brique le long du bord : une brique à chaque décimètre.',
      rowHow: 'Glisse la poignée.',
      rowShort: (a) => `Ta rangée a ${his(a)} brique${s(a)} : le bord de la cage mesure $10$ dm.`,
      rowOk: 'Une rangée de $10$ briques : $\\times 10$.',
      depthQ: 'Tire la rangée vers le fond de la cage.',
      floorShort: (b) => `Le fond n’est pas couvert : il reste une bande de ${his(10 - b)} dm.`,
      floorOk: '$10 \\times 10 = 10^2$ : $1$ m² $= 10^2$ dm².',
      loupe: 'Sous la loupe, un carré du fond : $1$ dm, c’est $10$ cm.',
      loupeQ: 'Dans la loupe, tire une rangée de centimètres, puis vers le fond.',
      loupeOk: '$1$ dm² $= 10^2$ cm². Donc $1$ m² $= 10^2 \\times 10^2 = 10^4$ cm².',
      cube: 'Malik : « Maintenant, le mètre cube. »',
      upQ: 'Monte le fond, couche après couche.',
      upShort: (c) => `La cage n’est pas remplie : il manque ${his(10 - c)} couche${s(10 - c)}.`,
      cubeOk: '$10 \\times 10 \\times 10 = 10^3$ briques d’un litre : $1$ m³ $= 10^3$ dm³ $= 10^3$ L.',
      loupeUpQ: 'Dans la loupe, monte le fond de la brique.',
      loupeCubeOk: '$1$ dm³ $= 10^3$ cm³. Donc $1$ m³ $= 10^3 \\times 10^3 = 10^6$ cm³.',
      named: 'Trois balayages, trois facteurs : l’exposant compte les directions.',
      dire1Q: 'Pourquoi $1$ m² $= 10^4$ cm², et pas $10^2$ ?',
      named1: 'Oui : deux directions, deux fois $10^2$.',
      dire2Q: '$1$ m³ $= 10^n$ L : que vaut $n$ ?',
      named2: 'Oui : trois directions de $10$ dm.',
      predict: 'D’autres mesures pour la journée. Annonce le nombre AVANT que la cage le compte.',
      estimateQ: (c) => `${his(c.v)} ${c.from} en ${c.to} : le nombre sera…`,
      estBig: (v) => `plus grand que ${his(v)}`,
      estSmall: (v) => `plus petit que ${his(v)}`,
      predictQ: (c) => `${his(c.v)} ${c.from}, combien de ${c.to} ?`,
      predictSmall: 'tape le nombre',
      predNo: (v, to) => `Ton nombre : ${his(v)} ${to}. Regarde le compte de la cage. Une autre mesure arrive.`,
      predOk: 'Bien vu : la cage compte exactement ton nombre.',
      tarp: 'La bâche du camion mesure $35\\,000$ cm².',
      tarpQ: 'Son aire en m² ?',
      tarpSmall: 'tape le nombre, en m²',
      tarpLine: (v) => `${his(v)} m² : tu as divisé par $100$, comme pour une longueur.`,
      tarpBig: 'Vers une unité plus grande, le nombre devient plus petit.',
      tarpNo: (v) => `${his(v)} m², ce seraient ${his(v * 10000)} cm², pas $35\\,000$.`,
      tarpOk: 'Trois fonds et demi : $35\\,000 \\div 10^4 = 3{,}5$ m².',
      hose: 'Un tuyau d’arrosage mesure $40$ m.',
      hoseQ: 'Combien de centimètres ?',
      hoseSmall: 'tape le nombre, en cm',
      hoseFloor: 'Tu as balayé un fond : un tuyau n’a qu’une direction.',
      hoseNo: (v) => `${his(v)} cm, ce seraient ${his(v / 100)} m, pas $40$.`,
      hoseOk: 'Une seule direction : $40 \\times 10^2 = 4\\,000$ cm.',
      bastien: 'Bastien écrit : « $4$ m² $= 400$ cm². »',
      bastienQ: 'Qu’en dis-tu ?',
      bastienOk: 'Oui : une aire a deux directions.',
      fixQ: 'Corrige : $4$ m², combien de cm² ?',
      fixSmall: 'tape le nombre, en cm²',
      fixNo: (v) => `${his(v)} cm², ce seraient ${his(v / 10000)} m², pas $4$.`,
      fixOk: '$4 \\times 10^4 = 40\\,000$ cm².',
      copy: 'Dernière étape de la réserve : le réservoir du quartier, comme au brevet.',
    },
  },
};

export const STORY = deep(STORY0);
STORY.voice = voiceOf(STORY);
