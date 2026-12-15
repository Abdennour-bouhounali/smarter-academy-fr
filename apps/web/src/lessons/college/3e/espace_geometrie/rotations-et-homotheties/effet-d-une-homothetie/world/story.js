/**
 * « La savonnerie » — the STORY of `effet-d-une-homothetie` in its flat world `soap-workshop` (kit2d): everything the
 * engine plays, nothing it draws. Design: docs/reports/DESIGN_2D_EFFET_D_UNE_HOMOTHETIE.md.
 * A Wednesday morning at the soap workshop of Mme Perrin, a savonnière of the old town. Inaya and Gabin, two pupils of
 * 3e, are there for a mini-stage; the mistakes of their friend Arthur are discussed. Zéro is with them, on foot,
 * indoors. One key a place (`yard.js › K`):
 *   1 « L’étiquette »  (P1 + P2, aires) the packing table: an enlarged label covered with copies of the small one and
 *                       pieces cut from it — the ribbon × k, the paper × k²;
 *   2 « Les moules »   (P3, volumes) the moulding room: a mould twice as large filled with brick soaps, one 1,5 times
 *                       as large filled by pouring the small mould — × k³;
 *   3 « L’enseigne »   (P4, nature) the office: the sign's drawing software applies a ratio; tags laid on the image
 *                       say what is kept — angles, parallel sides, the kind of the figure — and the lengths × |k|.
 * The opening question — the soap of 168 cm³ and its guest soap, half as large each way — is proved at the end as a
 * brevet copy (k = 0,5, then 21 cm³). Every number is computed again by `story.test.js` with its own oracle. Rules: a
 * wrong answer is told by HIS value, never followed by the right one; no clock; choices dealt anew. French typography
 * is set by `deep()` below.
 */
import { voiceOf } from './voice';

/** The three keys, their ids and their order (the yard's, `yard.js`: the save, the sheets, the coach read them). */
export const K = { aires: 'aires', volumes: 'volumes', nature: 'nature' };

const BASE = '/courses/college';

/** French punctuation outside the formulas (narrow no-break space before ? ! ;, no-break space in « », before :). PURE. */
const frPunct = (s) =>
  s
    .split(/(\$[^$]*\$)/)
    .map((part, i) =>
      i % 2
        ? part
        : part
            .replace(/(\d) (?=\d{3}(?!\d))/g, '$1 ')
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

const r = (text) => ({ text, right: true });
const w = (text, why, family) => ({ text, why, ...(family ? { family } : {}) });
/** HIS number as a sentence writes it (a comma, a minus sign « − »). */
const his = (v) => {
  const t = Math.round(v * 1000) / 1000;
  const [i, d] = String(Math.abs(t)).split('.');
  return `${t < 0 ? '−' : ''}${i}${d ? `,${d}` : ''}`;
};

// ── the numbers of the story, re-computed by `story.test.js` ──
// the opening question: the soap 8 × 7 × 3 cm (168 cm³), the guest soap half as large each way (written in `hook`)
// place 1: the label (cm), its enlargements, the lid's triangle, the predictions, the reverse, the stretched label
export const ETIQUETTE_SET = {
  label: { a: 4.4, b: 2.4 },
  k1: 2,
  k2: 1.5,
  tri: { base: 3, h: 2.6, apex: 1.2, k: 2 },
  arthur: 15.84,
  predict: [
    { A: 5.5, k: 2.5 },
    { A: 7.2, k: 0.5 },
    { A: 3.4, k: 1.2 },
  ],
  reverse: { A: 10.56, A2: 66 },
  stretch: { a: 8.8, b: 2.4 },
};
// place 2: the brick soap (cm), the moulds × 2 and × 1,5, the predictions, the reverse, the flat tray, Arthur's 315
export const MOULES_SET = {
  brick: { a: 7, b: 4.5, c: 2.5 },
  k1: 2,
  k2: 1.5,
  predict: [
    { V: 18, k: 2.5, dims: [3, 2, 3] },
    { V: 72, k: 0.5, dims: [6, 4, 3] },
    { V: 14, k: 3, dims: [3.5, 2, 2] },
  ],
  reverse: { V: 52, V2: 175.5, dims: [4, 2.6, 5] },
  tray: { a: 14, b: 9, c: 2.5 },
  arthur: 315,
};
// place 3: the logo's rhombus, the sign's right trapezoid, the predictions, Arthur's angle
export const ENSEIGNE_SET = {
  rhombus: { side: 3.8, angle: 64, k: -2.4 },
  trapeze: { big: 4.2, small: 2.6, h: 2, k: 1.5 },
  stretch: { side: 3, slant: 2, angle: 50, sx: 2 },
  predict: [
    { kind: 'rectangle', k: -1.5, a: 3.2, b: 1.4 },
    { kind: 'isocele', k: 0.5, base: 4.8, h: 3.4 },
    { kind: 'parallelogramme', k: 2, a: 2.6, b: 1.8, angle: 58 },
  ],
  arthur: { angle: 64, k: 1.5 },
};

const STORY0 = {
  title: 'La savonnerie',
  subtitle: 'Une matinée chez la savonnière',
  lead: '🧼 La savonnerie',
  hello:
    'Mercredi matin, mini-stage à la savonnerie de Mme Perrin, dans la vieille ville. Trois pièces nous attendent : on y va !',
  // ── l’accroche: ONE real problem, answered by instinct, proved at the end ──
  hook: {
    ask: 'Mme Perrin montre un savon de 168 cm³ et son petit savon d’invité : le même, deux fois plus petit dans chaque sens. Combien de pâte faut-il pour le petit savon ?',
    answers: [
      ['huitieme', '21 cm³'],
      ['moitie', '84 cm³'],
      ['quart', '42 cm³'],
    ],
    after: 'Réponse notée. On la prouvera ensemble à la fin de la matinée. En route pour l’atelier !',
    right: 'huitieme',
    key: K.volumes,
    // the end card: what he proved, beside his first answer (kit2d/world2d.js › hookPair, `hook.proved`)
    proved: '$0{,}5^3 \\times 168 = 21$ cm³',
    closeSay: 'Dernière étape : le petit savon du début, comme au brevet. Tu as tout pour conclure.',
    problem: {
      ask: 'Le petit savon, un pavé de $4$ cm sur $3{,}5$ cm sur $1{,}5$ cm, est une réduction du savon de $8$ cm sur $7$ cm sur $3$ cm. 1) Quel est le rapport de cette réduction ? 2) Calcule le volume du grand savon. 3) Déduis-en le volume du petit savon avec le rapport.',
      lines: [
        '$k = 4 \\div 8 =$ [[0,5]]',
        '$V = 8 \\times 7 \\times 3 =$ [[168]] cm³',
        "$V' = 0{,}5^3 \\times 168 =$ [[21]] cm³",
      ],
    },
  },
  // ── the check-up: what the lesson stands on, the easy questions first; never evidence ──
  check: {
    title: 'Le check-up',
    intro: 'Avant l’atelier, un check-up : un carré, une aire, un volume, des figures semblables.',
    topics: {
      carre: { name: 'Le carré d’un nombre décimal' },
      aire: { name: 'L’aire d’un rectangle' },
      volume: { name: 'Le volume d’un pavé droit' },
      semblables: {
        name: 'Les triangles semblables',
        path: `${BASE}/3e/espace_geometrie/triangles-semblables`,
      },
      homothetie: {
        name: 'L’homothétie',
        path: `${BASE}/3e/espace_geometrie/homothetie`,
      },
    },
    questions: [
      {
        topic: 'carre',
        q: 'Combien vaut $1{,}5^2$ ?',
        right: '$2{,}25$',
        wrong: [
          ['$3$', '$3$, c’est $1{,}5 \\times 2$ : le carré multiplie le nombre par lui-même.'],
          ['$1{,}25$', 'Ce nombre est plus petit que $1{,}5$ : le carré d’un nombre plus grand que 1 est plus grand.'],
        ],
      },
      {
        topic: 'aire',
        q: 'L’aire d’un rectangle de $6{,}5$ cm sur $3{,}2$ cm est…',
        right: '$20{,}8$ cm²',
        wrong: [
          ['$19{,}4$ cm²', '$19{,}4$, c’est le tour du rectangle : son périmètre, pas son aire.'],
          ['$9{,}7$ cm²', '$9{,}7$, c’est $6{,}5 + 3{,}2$ : l’aire est un produit.'],
        ],
      },
      {
        topic: 'volume',
        q: 'Le volume d’un pavé de $4$ cm sur $2{,}5$ cm sur $1{,}2$ cm est…',
        right: '$12$ cm³',
        wrong: [
          ['$7{,}7$ cm³', '$7{,}7$, c’est la somme des trois longueurs : le volume est un produit.'],
          ['$10$ cm³', '$10$, c’est $4 \\times 2{,}5$ : la hauteur manque.'],
        ],
      },
      {
        topic: 'semblables',
        q: 'Deux triangles sont semblables. Leurs longueurs sont…',
        right: 'proportionnelles',
        wrong: [
          ['égales', 'Des triangles semblables peuvent avoir des tailles différentes.'],
          ['augmentées du même nombre', 'Dans des triangles semblables, on multiplie les longueurs, on n’ajoute pas.'],
        ],
      },
      {
        topic: 'homothetie',
        q: 'Par une homothétie de rapport $3$, l’image d’un segment est…',
        right: '3 fois plus longue',
        wrong: [
          ['3 cm plus longue', 'Une homothétie multiplie les longueurs : elle n’ajoute pas de centimètres.'],
          ['de la même longueur', 'Seuls les rapports $1$ et $-1$ gardent les longueurs.'],
        ],
      },
    ],
  },
  // ── the places, in order; `key`: the window each one opens; `module`: the pack's module it completes ──
  places: [
    {
      id: 'etiquette',
      name: 'L’étiquette',
      icon: '🏷️',
      key: K.aires,
      module: 1,
      set: {
        ...ETIQUETTE_SET,
        dire1: [
          r('ses longueurs sont multipliées par $k$, son aire par $k \\times k$'),
          w(
            'ses longueurs et son aire sont multipliées par $k$',
            'Pour le grand pot : un ruban 2 fois plus long, mais 4 petites étiquettes.',
            'aire-k',
          ),
          w(
            'ses longueurs sont multipliées par $k$, son aire par $2 \\times k$',
            'Pour le pot moyen, cela ferait 3 étiquettes : il en a fallu 2,25.',
          ),
        ],
        trapList: [
          r('Non : seule la longueur a changé, la hauteur est restée la même'),
          w('Oui, de rapport 2', 'La hauteur mesure toujours 2,4 cm : elle n’a pas été multipliée par 2.'),
          w('Oui, de rapport 4', 'Mesure la longueur : 8,8 cm, c’est 2 fois 4,4, pas 4 fois.'),
        ],
        arthurList: [
          r('Il a multiplié l’aire par $1{,}5$ au lieu de $1{,}5 \\times 1{,}5$'),
          w(
            'Il s’est trompé dans la multiplication',
            'Son calcul est juste : c’est le nombre par lequel il multiplie qui ne va pas.',
          ),
          w(
            'Rien : 15,84 cm² est juste',
            'Avec 15,84 cm², l’étiquette moyenne garde un coin et une bande sans papier.',
            'aire-k',
          ),
        ],
        copy: {
          ask: 'Un triangle d’aire $3{,}2$ cm² est agrandi par une homothétie de rapport $2{,}5$. Un de ses côtés mesure $1{,}6$ cm. 1) Calcule la longueur de l’image de ce côté. 2) Par combien l’aire est-elle multipliée ? 3) Calcule l’aire de l’image.',
          lines: [
            'L’image du côté mesure $2{,}5 \\times 1{,}6 =$ [[4]] cm',
            'L’aire est multipliée par $2{,}5^2 =$ [[6,25]]',
            "$\\mathcal{A}' = 6{,}25 \\times 3{,}2 =$ [[20]] cm²",
          ],
        },
      },
    },
    {
      id: 'moules',
      name: 'Les moules',
      icon: '🧱',
      key: K.volumes,
      module: 2,
      set: {
        ...MOULES_SET,
        dire1: [
          r('ses volumes sont multipliés par $k \\times k \\times k$'),
          w('ses volumes sont multipliés par $k \\times k$', 'Le grand moule a pris 8 savons, pas 4.', 'volume-k2'),
          w(
            'ses volumes sont multipliés par $3 \\times k$',
            'Pour le grand moule, cela ferait 6 savons : il en a pris 8.',
          ),
        ],
        trapList: [
          r('Non : sa hauteur n’a pas doublé, seules la longueur et la largeur ont doublé'),
          w('Oui, de rapport 2', 'Mesure la hauteur : 2,5 cm, comme le petit moule.'),
          w('Oui, de rapport 4', 'Le plateau est 2 fois plus long, pas 4 fois.'),
        ],
        arthurList: [
          r('Il a multiplié le volume par $2 \\times 2$ au lieu de $2 \\times 2 \\times 2$'),
          w('Il a multiplié par 2 seulement', '$78{,}75 \\times 2 = 157{,}5$ : Arthur a écrit 315.'),
          w(
            'Rien : 315 cm³ est juste',
            'Avec 315 cm³ de pâte, le grand moule ne serait rempli qu’à moitié.',
            'volume-k2',
          ),
        ],
        copy: {
          ask: 'Un savon de $62$ cm³ est agrandi par une homothétie de rapport $1{,}5$. 1) Par combien son volume est-il multiplié ? 2) Calcule le volume du savon agrandi. 3) Arthur trouve $139{,}5$ cm³ : par quel nombre a-t-il multiplié ?',
          lines: [
            'Le volume est multiplié par $1{,}5^3 =$ [[3,375]]',
            "$V' = 3{,}375 \\times 62 =$ [[209,25]] cm³",
            'Arthur a multiplié par [[2,25|1,5|3]] au lieu de $3{,}375$.',
          ],
        },
      },
    },
    {
      id: 'enseigne',
      name: 'L’enseigne',
      icon: '🪧',
      key: K.nature,
      module: 3,
      set: {
        ...ENSEIGNE_SET,
        logoTags: [
          { id: 'angles', text: 'angles de 64° et 116°', right: true },
          { id: 'paralleles', text: 'côtés parallèles au logo', right: true },
          { id: 'cotes', text: 'côtés × 2,4', right: true },
          { id: 'losange', text: 'c’est un losange', right: true },
          {
            id: 'cotesNeg',
            text: 'côtés × (−2,4)',
            why: 'Le logiciel mesure le côté de l’image : une longueur n’est jamais négative.',
            family: 'k-negatif-aire',
          },
          {
            id: 'anglesK',
            text: 'angles × 2,4',
            why: 'Le rapporteur posé sur l’image lit le même angle que sur le logo.',
            family: 'angle-k',
          },
        ],
        panelTags: [
          { id: 'droits', text: 'angles droits gardés', right: true },
          { id: 'bases', text: 'bases × 1,5', right: true },
          { id: 'aire', text: 'aire × 2,25', right: true },
          {
            id: 'aire15',
            text: 'aire × 1,5',
            why: 'Le logiciel mesure l’aire de l’image : ce n’est pas 1,5 fois celle du panneau.',
            family: 'aire-k',
          },
          {
            id: 'plusDroit',
            text: 'plus d’angle droit',
            why: 'L’équerre du logiciel tient encore dans les coins de gauche.',
          },
        ],
        dire1: [
          r('les angles, le parallélisme et la nature de la figure ; elle multiplie les longueurs'),
          w('les longueurs', 'Le côté du losange est passé de 3,8 cm à 9,12 cm.'),
          w(
            'rien quand le rapport est négatif',
            'Le losange retourné a toujours ses angles de 64° et de 116°.',
            'k-negatif-aire',
          ),
        ],
        trapList: [
          r('Non : un angle a changé, l’enseigne a été déformée'),
          w('Oui, de rapport 2', 'Mesure l’angle du bas : il n’est plus de 50°.'),
          w('Oui, elle est juste plus large', 'Une homothétie agrandit dans tous les sens : la hauteur n’a pas bougé.'),
        ],
        arthurList: [
          r('Il a multiplié l’angle par le rapport'),
          w('Il a divisé l’angle par 1,5', '$64 \\div 1{,}5$ ne fait pas $96$ : Arthur a multiplié.', 'angle-k'),
          w(
            'Rien : 96° est juste',
            'Le rapporteur du logiciel mesure l’angle de l’image : il n’a pas changé.',
            'angle-k',
          ),
        ],
        copy: {
          ask: 'Un parallélogramme a un angle de $71^\\circ$ et un côté de $5{,}2$ cm. On lui applique une homothétie de rapport $-1{,}5$. 1) Quelle est la nature de l’image ? 2) Que devient cet angle ? 3) Calcule la longueur de l’image du côté.',
          lines: [
            'L’image est un [[parallélogramme|rectangle|trapèze]].',
            'Son angle mesure [[71]]°.',
            'L’image du côté mesure $1{,}5 \\times 5{,}2 =$ [[7,8]] cm',
          ],
        },
      },
    },
  ],
  // ── the windows: what he has just lived, stated (A7), in the order of the keys ──
  windows: {
    [K.aires]: {
      icon: '🏷️',
      title: 'Les aires agrandies',
      idea: 'Par une homothétie de rapport $k$, les longueurs sont multipliées par $k$ (sans son signe) et les aires par $k^2$. L’étiquette 1,5 fois plus grande a pris $1{,}5 \\times 1{,}5 = 2{,}25$ étiquettes de papier.',
      formula: "\\ell' = |k| \\times \\ell \\qquad \\mathcal{A}' = k^2 \\times \\mathcal{A}",
      method: [
        'Je repère le rapport $k$ de l’agrandissement ou de la réduction.',
        'Pour une longueur, je la multiplie par $k$ sans son signe.',
        'Pour une aire, je la multiplie par $k^2$.',
      ],
      trap: 'Multiplier l’aire par $k$ : $10{,}56 \\times 1{,}5 = 15{,}84$ laisse un coin et une bande sans papier, alors que $2{,}25 \\times 10{,}56 = 23{,}76$ cm².',
      exam: {
        ask: 'Une étiquette de $10{,}56$ cm² est agrandie avec le rapport $2$. Quelle est sa nouvelle aire ?',
        answer: ["$\\mathcal{A}' = 2^2 \\times 10{,}56$", "donc $\\mathcal{A}' = 42{,}24$ cm²"],
      },
      short: 'aire × k²',
      lab: { kind: 'etiquette', first: 1.5 },
    },
    [K.volumes]: {
      icon: '🧱',
      title: 'Les volumes agrandis',
      idea: 'Par une homothétie de rapport $k$, les volumes sont multipliés par $|k|^3$ : la longueur, la largeur et la hauteur sont toutes multipliées. Le moule 2 fois plus grand a pris $2 \\times 2 \\times 2 = 8$ savons.',
      formula: "V' = |k|^3 \\times V",
      method: [
        'Je repère le rapport $k$.',
        'Je calcule $k \\times k \\times k$, sans le signe de $k$.',
        'Je multiplie le volume par ce nombre.',
      ],
      trap: 'Multiplier le volume par $k^2$ : $4 \\times 78{,}75 = 315$ ne remplit que la moitié du grand moule, qui contient $8 \\times 78{,}75 = 630$ cm³.',
      exam: {
        ask: 'Un savon de $78{,}75$ cm³ est agrandi avec le rapport $2$. Quel est son nouveau volume ?',
        answer: ["$V' = 2^3 \\times 78{,}75$", "donc $V' = 630$ cm³"],
      },
      short: 'volume × k³',
      lab: { kind: 'moule', first: 2 },
    },
    [K.nature]: {
      icon: '🪧',
      title: 'Ce que l’homothétie conserve',
      idea: 'Une homothétie conserve les angles, le parallélisme, la perpendicularité et la nature de la figure : l’image d’un losange est un losange. Elle multiplie les longueurs par $k$ sans son signe, même quand $k$ est négatif.',
      formula: "\\widehat{A'} = \\widehat{A} \\qquad A'B' = |k| \\times AB",
      method: [
        'Je reporte chaque angle de la figure tel quel sur l’image.',
        'Je garde les côtés parallèles et les angles droits.',
        'Je multiplie chaque longueur par $k$ sans son signe.',
      ],
      trap: 'Multiplier un angle par le rapport : avec $k = 1{,}5$, l’angle de $64^\\circ$ reste $64^\\circ$, il ne devient pas $96^\\circ$.',
      exam: {
        ask: 'Un losange de côté $3{,}8$ cm a un angle de $64^\\circ$. Que devient-il par l’homothétie de rapport $-2{,}4$ ?',
        answer: ['un losange, avec un angle de $64^\\circ$,', 'de côté $2{,}4 \\times 3{,}8 = 9{,}12$ cm.'],
      },
      short: 'angles gardés',
      lab: { kind: 'logiciel', first: -2 },
    },
  },
  // ── the mistake families (A8) ──
  families: {
    'aire-k': { name: 'Une aire multipliée par le rapport au lieu de son carré' },
    'volume-k2': { name: 'Un volume multiplié par le carré du rapport au lieu de son cube' },
    'angle-k': { name: 'Un angle multiplié par le rapport' },
    'k-negatif-aire': { name: 'Un rapport négatif qui rendrait une longueur ou une aire négative' },
  },
  // ── the last round: on the road, the sort, the opening problem written ──
  rush: {
    title: 'La dernière épreuve',
    intro: 'Cinq questions sur la route, quatre objets à trier, puis le petit savon du début.',
    questions: [
      {
        key: K.aires,
        q: 'Rapport $3$ : un côté de $4{,}5$ cm devient…',
        right: '13,5 cm',
        wrong: [
          ['7,5 cm', '$7{,}5$, c’est $4{,}5 + 3$ : le rapport multiplie.'],
          ['40,5 cm', 'Ce côté a été multiplié par $3 \\times 3$ : c’est une longueur.'],
        ],
      },
      {
        key: K.aires,
        q: 'Rapport $3$ : une aire de $7$ cm² devient…',
        right: '63 cm²',
        wrong: [
          ['21 cm²', '$21$, c’est $7 \\times 3$ : une aire se multiplie par le carré.'],
          ['189 cm²', '$189$, c’est $7 \\times 27$ : le cube est pour les volumes.'],
        ],
      },
      {
        key: K.aires,
        q: 'Rapport $2{,}5$ : une aire de $6$ cm² devient…',
        right: '37,5 cm²',
        wrong: [
          ['15 cm²', '$15$, c’est $6 \\times 2{,}5$ : une aire se multiplie par le carré.'],
          ['30 cm²', '$30$, c’est $6 \\times 5$ : $2{,}5^2$ n’est pas $5$.'],
        ],
      },
      {
        key: K.volumes,
        q: 'Rapport $0{,}5$ : un volume de $60$ cm³ devient…',
        right: '7,5 cm³',
        wrong: [
          ['30 cm³', '$30$, c’est la moitié : le volume se multiplie par $0{,}5^3$.'],
          ['15 cm³', '$15$, c’est $60 \\times 0{,}25$ : le carré est pour les aires.'],
        ],
      },
      {
        key: K.nature,
        q: 'Rapport $-2$ : un angle de $40^\\circ$ devient…',
        right: '40°',
        wrong: [
          ['80°', 'Un angle n’est pas multiplié par le rapport.'],
          ['−80°', 'Un angle n’est jamais négatif, et il n’est pas multiplié.'],
        ],
      },
    ],
    // four objects: an enlargement or not — each choice a reason (never a bare verdict)
    sort: [
      {
        key: K.aires,
        text: '🏷️ L’étiquette 1,5 fois plus longue et 1,5 fois plus haute : c’est…',
        choices: [
          r('une homothétie'),
          w('pas une homothétie', 'La longueur et la hauteur sont multipliées par le même nombre.', 'aire-k'),
        ],
      },
      {
        key: K.aires,
        text: '↔️ L’étiquette étirée en longueur seulement : c’est…',
        choices: [
          r('pas une homothétie'),
          w('une homothétie', 'La hauteur n’a pas changé : la longueur seule a été multipliée.'),
        ],
      },
      {
        key: K.volumes,
        text: '🧱 Le moule 2 fois plus long, plus large et plus haut : c’est…',
        choices: [
          r('une homothétie'),
          w('pas une homothétie', 'Les trois longueurs sont multipliées par 2.', 'volume-k2'),
        ],
      },
      {
        key: K.volumes,
        text: '🍽️ Le plateau plat, 2 fois plus long et plus large, de même hauteur : c’est…',
        choices: [
          r('pas une homothétie'),
          w('une homothétie', 'Sa hauteur est restée la même : il n’est pas agrandi dans tous les sens.'),
        ],
      },
    ],
  },
  // ── the places' fixed sentences (each one is a line of the voice; a function is built on HIS numbers: text only) ──
  talk: {
    etiquette: {
      hello: 'Voici la table d’emballage. Chaque pot reçoit une étiquette de papier, découpée sur le gabarit.',
      goalBig: 'Le grand pot',
      goalMid: 'Le pot moyen',
      goalLid: 'Le couvercle',
      big: 'Le grand pot a une étiquette 2 fois plus longue et 2 fois plus haute.',
      bigQ: 'Pose des petites étiquettes sur le grand gabarit, jusqu’à le recouvrir.',
      bigHow: 'Tire une étiquette du rouleau jusqu’au gabarit.',
      bigDone: 'Quatre petites étiquettes recouvrent la grande : 4 fois plus de papier.',
      ribbonQ: 'Pose le ruban autour des deux étiquettes.',
      ribbonHow: 'Touche le rouleau de ruban.',
      ribbonBtn: 'Poser le ruban 🎀',
      ribbonDone: 'Le ruban est 2 fois plus long, le papier 4 fois plus grand.',
      mid: 'Le pot moyen a une étiquette 1,5 fois plus longue et 1,5 fois plus haute.',
      midQ: 'Recouvre l’étiquette moyenne : une étiquette entière, puis les morceaux coupés au cutter.',
      midHow: 'Tire chaque morceau jusqu’à sa place sur le gabarit.',
      pieceNo: 'Ce morceau n’a pas la forme de cette place : il revient sur la table.',
      midCovered: 'Le gabarit moyen est recouvert : une étiquette entière, deux moitiés et un quart.',
      midAreaQ: 'Quelle est l’aire de l’étiquette moyenne ?',
      areaSmall: 'tape le nombre, en cm²',
      midShort: (v, part) => `Ton papier de ${his(v)} cm² couvre ${part} étiquette : il reste un coin et une bande.`,
      midOver: (v) => `Ton papier de ${his(v)} cm² dépasse du gabarit moyen.`,
      midLess: (v) => `Ton papier de ${his(v)} cm² ne recouvre pas le gabarit moyen.`,
      midOk: 'Ton papier recouvre exactement l’étiquette moyenne.',
      midRibbon: 'Et le ruban : 1,5 fois plus long seulement.',
      lid: 'Inaya : « Et l’autocollant du couvercle, un triangle ? Le grand pot le veut 2 fois plus grand. »',
      lidQ: 'Recouvre le grand triangle avec des petits triangles.',
      lidHow: 'Tire un triangle, pointe en haut ou pointe en bas, jusqu’à sa place.',
      lidDone: 'Quatre petits triangles, l’un retourné au milieu : comme pour le rectangle.',
      dire1Q: 'Quand l’étiquette est agrandie avec le rapport $k$…',
      named1: 'Oui : les longueurs fois k, l’aire fois k fois k.',
      predict: 'Mme Perrin découpe d’autres étiquettes. Annonce l’aire AVANT de dérouler le papier.',
      estimateQ: 'À vue d’œil, l’aire de la nouvelle étiquette sera…',
      estimate: [
        ['plus', 'plus que le double de l’aire'],
        ['moins', 'moins que le double de l’aire'],
      ],
      predictQ: (c) =>
        `Une étiquette de ${his(c.A)} cm² est agrandie avec le rapport ${his(c.k)}. Quelle est l’aire de la nouvelle étiquette ?`,
      predictSmall: 'tape le nombre, en cm²',
      predNo: (v) => `Ton papier de ${his(v)} cm² ne recouvre pas l’étiquette exactement. Une autre étiquette arrive.`,
      predOk: 'Bien vu : ton papier recouvre l’étiquette.',
      reverse: 'Gabin a agrandi la petite étiquette de 10,56 cm². La nouvelle a une aire de 66 cm².',
      reverseQ: 'Avec quel rapport l’a-t-il agrandie ?',
      reverseSmall: 'tape le nombre',
      reverseSquare: 'Ton nombre multiplie l’aire : chaque longueur, elle, a été multipliée par un nombre plus petit.',
      reverseNo: (v, a) => `Avec le rapport ${his(v)}, l’étiquette aurait une aire de ${his(a)} cm².`,
      reverseOk: 'Rapport 2,5 : 2,5 fois 2,5, 6,25 fois plus de papier.',
      trap: 'Gabin tire sur l’étiquette dans un logiciel : elle devient 2 fois plus longue, mais pas plus haute.',
      trapQ: 'Est-ce un agrandissement de l’étiquette ?',
      trapOk: 'Exact : agrandir, c’est multiplier toutes les longueurs.',
      arthur: 'Arthur : « Le pot moyen, c’est fois 1,5. Donc 10,56 fois 1,5 : 15,84 cm² de papier. »',
      arthurQ: 'Qu’a fait Arthur ?',
      arthurOk: 'Oui : l’aire se multiplie par 1,5 fois 1,5.',
      copy: 'Dernière étape de la table : une aire agrandie, comme au brevet.',
    },
    moules: {
      hello: 'Voici la salle de moulage. Le savon brique sort de son moule : 7 cm, 4,5 cm et 2,5 cm.',
      goalBig: 'Le grand moule',
      goalMid: 'Le moule moyen',
      big: 'Le grand moule est 2 fois plus long, 2 fois plus large et 2 fois plus haut.',
      bigQ: 'Range des savons briques dans le grand moule, jusqu’à le remplir.',
      bigHow: 'Tire un savon du chariot jusqu’au moule.',
      bigDone: 'Huit savons remplissent le grand moule : deux couches de quatre.',
      mid: 'Le moule moyen est 1,5 fois plus grand en tout sens : les savons n’y rentrent pas entiers.',
      midQ: 'Verse le petit moule plein de pâte dans le moule moyen, jusqu’à le remplir.',
      midHow: 'Tire le petit moule plein jusqu’au moule moyen.',
      pourFull: 'Le moule moyen est plein : le petit moule n’a pas tout versé la dernière fois.',
      midVolQ: 'Quel est le volume du moule moyen, arrondi au dixième ?',
      volSmall: 'tape le nombre, en cm³',
      midTwoThirds: (v) => `Ton volume de ${his(v)} cm³ remplit le moule moyen jusqu’aux deux tiers.`,
      midOver: (v) => `Ton volume de ${his(v)} cm³ déborde du moule moyen.`,
      midLess: (v) => `Ton volume de ${his(v)} cm³ ne remplit pas le moule moyen.`,
      midOk: 'Ta pâte remplit le moule moyen jusqu’au bord.',
      midRound: 'Ton volume tombe juste : écris-le arrondi au dixième.',
      dire1Q: 'Quand un moule est agrandi avec le rapport $k$…',
      named1: 'Oui : k fois k fois k, pour la longueur, la largeur et la hauteur.',
      predict: 'Mme Perrin sort d’autres moules. Annonce le volume AVANT de verser.',
      estimateQ: 'À vue d’œil, le volume du nouveau moule sera…',
      estimate: [
        ['plus', 'plus que le triple du volume'],
        ['moins', 'moins que le triple du volume'],
      ],
      predictQ: (c) =>
        `Un moule de ${his(c.V)} cm³ est agrandi avec le rapport ${his(c.k)}. Quel est le volume du nouveau moule ?`,
      predictSmall: 'tape le nombre, en cm³',
      predNo: (v) => `Ta pâte de ${his(v)} cm³ ne remplit pas le moule exactement. Un autre moule arrive.`,
      predOk: 'Bien vu : ta pâte arrive au bord.',
      reverse: 'Inaya a un moule de 52 cm³ et son agrandissement de 175,5 cm³.',
      reverseQ: 'Avec quel rapport le moule a-t-il été agrandi ?',
      reverseSmall: 'tape le nombre',
      reverseCube: 'Ton nombre multiplie le volume : chaque longueur, elle, a été multipliée par un nombre plus petit.',
      reverseNo: (v, a) => `Avec le rapport ${his(v)}, le moule aurait un volume de ${his(a)} cm³.`,
      reverseOk: 'Rapport 1,5 : 1,5 fois 1,5 fois 1,5, soit 3,375.',
      trap: 'Gabin apporte un plateau : 2 fois plus long et 2 fois plus large que le petit moule, mais pas plus haut.',
      trapQ: 'Est-ce un agrandissement du moule ?',
      trapOk: 'Exact : sa hauteur n’a pas été multipliée.',
      arthur: 'Arthur : « Le grand moule, c’est fois 2, donc fois 4 pour la pâte : 315 cm³. »',
      arthurQ: 'Qu’a fait Arthur ?',
      arthurOk: 'Oui : il a oublié la hauteur.',
      fixQ: 'Corrige Arthur : quel volume de pâte faut-il pour le grand moule ?',
      fixSmall: 'tape le nombre, en cm³',
      fixHalf: (v) => `Avec ${his(v)} cm³, la pâte s’arrête à la moitié du grand moule.`,
      fixNo: (v) => `Avec ${his(v)} cm³, la pâte n’arrive pas au bord du grand moule.`,
      fixOk: 'La pâte arrive au bord du grand moule.',
      copy: 'Dernière étape du moulage : un volume agrandi, comme au brevet.',
    },
    enseigne: {
      hello: 'Voici le bureau. Sur l’ordinateur, le logiciel qui dessine l’enseigne de la savonnerie.',
      goalLogo: 'Le logo',
      goalPanel: 'Le panneau',
      goalStretch: 'L’enseigne étirée',
      logo: 'Mme Perrin : « Le logo est un losange. Le logiciel l’agrandit avec le rapport moins 2,4 pour la vitrine. »',
      applyQ: 'Lance le logiciel.',
      applyHow: 'Touche le bouton Appliquer.',
      applyBtn: 'Appliquer ▶',
      tagsQ: 'Pose sur l’image les étiquettes qui disent vrai.',
      tagsHow: 'Tire une étiquette jusqu’à l’image.',
      tagNo: (why) => why,
      tagOk: 'Le logiciel le confirme.',
      sideQ: 'Combien mesure le côté de l’image ?',
      sideSmall: 'tape le nombre, en cm',
      sideNeg: 'Une longueur n’est jamais négative : le logiciel mesure le côté de l’image.',
      sideNo: (v) => `Le logiciel ne mesure pas ${his(v)} cm sur le côté de l’image.`,
      sideOk: 'Le logiciel mesure 9,12 cm : 2,4 fois 3,8.',
      logoDone: 'Retourné de l’autre côté du centre, mais toujours un losange, avec les mêmes angles.',
      panel: 'Gabin : « Le panneau du nom est un trapèze rectangle. Avec le rapport 1,5, que devient-il ? »',
      panelDone: 'Les angles droits restent droits ; l’aire a été multipliée par 2,25.',
      stretch: 'Gabin a étiré l’enseigne en largeur seulement, pour qu’elle remplisse la vitrine.',
      stretchQ: 'Étire l’enseigne, puis regarde ses angles.',
      stretchHow: 'Touche le bouton Étirer.',
      stretchBtn: 'Étirer ↔',
      stretchSeen: 'Le rapporteur mesure l’angle du bas : il a changé.',
      trapQ: 'L’enseigne étirée est-elle l’image de l’enseigne par une homothétie ?',
      trapOk: 'Exact : une homothétie ne déforme pas.',
      dire1Q: 'Une homothétie conserve…',
      named1: 'Oui : les angles, les parallèles et la nature de la figure.',
      predict: 'D’autres figures pour la vitrine. Annonce la nature de l’image AVANT d’appliquer.',
      estimateQ: 'L’image sera…',
      predNo: 'Tu as annoncé une autre figure : regarde les angles et les côtés de l’image. Une autre figure arrive.',
      predOk: 'Bien vu : le logiciel dessine la figure annoncée.',
      arthur: 'Arthur : « Rapport 1,5, donc l’angle de 64° devient 1,5 fois 64 : 96°. »',
      arthurQ: 'Qu’a fait Arthur ?',
      arthurOk: 'Oui : un angle ne se multiplie pas.',
      fixQ: 'Corrige Arthur : combien mesure l’angle de l’image ?',
      fixSmall: 'tape le nombre, en degrés',
      fixField: 'angle',
      fixNo: (v) => `Le rapporteur posé sur l’image ne lit pas ${his(v)}°.`,
      fixOk: 'Le rapporteur lit 64°, comme sur le logo.',
      copy: 'Dernière étape du bureau : la nature d’une image, comme au brevet.',
    },
  },
};

export const STORY = deep(STORY0);
STORY.voice = voiceOf(STORY);
