/**
 * Lesson 3 of « Vitesses, débits et volumes » (3e) — « Convertir des vitesses, des débits et des volumes », played in
 * « Le monde réglable » (`tunable-world`) as the chapter's story, « Le centre aquatique » (`world/places.js`): the
 * opening day — the slide's radar, the pump room, the tiling and the tank. This file is the lesson's YARD: what the
 * platform reads of any lesson (its keys and their rules, the warm-up questions, the written answers, the brevet
 * challenge, the fiche). Every number the student reads or must find is COMPUTED here from its data. No money.
 * Learning points: P1 a speed between km/h and m/s (🗝 vitesse); P2 a flow in another unit (🗝 debit); P3 an area or
 * a volume changed of unit with a power of ten (🗝 puissance).
 */
import { written, brevet, fiche, numbersOf } from '../../../../../../common/gameworld/numberGallery';

const K = { vitesse: 'vitesse', debit: 'debit', puissance: 'puissance' };

/** French typography outside the formulas: U+00A0 before « : » and inside « », U+202F before « ; ? ! ». */
const fr = (s) =>
  s
    .split(/(\$[^$]*\$)/)
    .map((p, i) =>
      i % 2
        ? p
        : p
            .replace(/ :/g, ' :')
            .replace(/ ([;?!])/g, ' $1')
            .replace(/« /g, '« ')
            .replace(/ »/g, ' »'),
    )
    .join('');
/** Every sentence of a piece of content, typeset (functions and numbers are left as they are). */
const typeset = (v) =>
  typeof v === 'string'
    ? fr(v)
    : Array.isArray(v)
      ? v.map(typeset)
      : v && typeof v === 'object' && Object.getPrototypeOf(v) === Object.prototype
        ? Object.fromEntries(Object.entries(v).map(([k, w]) => [k, typeset(w)]))
        : v;
/** A whole number in a formula, its thousands set apart. */
const t = (v) => String(v).replace(/\B(?=(\d{3})+(?!\d))/g, '\\,');

// —— the measures of the story: DATA only ——
/** The radar of the first lesson window: the speed it shows, in km/h. */
export const RADAR = { v: 54 };
/** The pump of the second lesson window: its flow, in m³/h. */
export const POMPE = { D: 9 };
/** The tiling of the third lesson window: the floor, in m². */
export const SOL = { A: 3 };
const HOUR = 3600;
const radarMs = (RADAR.v * 1000) / HOUR;
const pompeMin = (POMPE.D * 1000) / 60;

// —— the written answers ——
/** P1: a speed in km/h to say in m/s, a speed in m/s to say in km/h. */
export const W1 = { kmh: 90, ms: 20 };
const w1 = [(W1.kmh * 1000) / HOUR, (W1.ms * HOUR) / 1000];
/** P2: a flow in m³/h to say in L/min, a flow in L/s to say in m³/h. */
export const W2 = { m3h: 12, ls: 5 };
const w2 = [(W2.m3h * 1000) / 60, (W2.ls * HOUR) / 1000];
/** P3: the exponents of 10 — 1 m² in cm², 1 m³ in cm³, 1 m³ in L. */
export const W3 = [2 * 2, 2 * 3, 1 * 3];

export const WRITTEN = typeset({
  vitesse: {
    intro: 'Sans le radar, comme sur ta copie : deux vitesses à convertir.',
    prompt: `Convertis $${W1.kmh}$ km/h en m/s, puis $${W1.ms}$ m/s en km/h.`,
    template: [`$${W1.kmh}$ km/h = `, { a: w1[0] }, ` m/s ; $${W1.ms}$ m/s = `, { a: w1[1] }, ' km/h'],
    help: 'Une vitesse en km/h : des kilomètres en une heure. Écris la distance en mètres et la durée en secondes, ou cherche la distance parcourue en une heure.',
    bravo: `$${W1.kmh}$ km en $1$ h, c’est $${t(W1.kmh * 1000)}$ m en $${t(HOUR)}$ s : $${w1[0]}$ m/s. $${W1.ms}$ m en $1$ s, c’est $${t(W1.ms * HOUR)}$ m en $1$ h : $${w1[1]}$ km/h.`,
    lineText: 'les deux vitesses',
    evidence: numbersOf(K.vitesse, w1),
  },
  debit: {
    intro: 'Deux débits à dire dans une autre unité.',
    prompt: `Convertis $${W2.m3h}$ m³/h en L/min, puis $${W2.ls}$ L/s en m³/h.`,
    template: [`$${W2.m3h}$ m³/h = `, { a: w2[0] }, ` L/min ; $${W2.ls}$ L/s = `, { a: w2[1] }, ' m³/h'],
    help: 'Un mètre cube contient $1\\,000$ litres. Une heure dure $60$ minutes, soit $3\\,600$ secondes.',
    bravo: `$${W2.m3h}$ m³ en $1$ h, c’est $${t(W2.m3h * 1000)}$ L en $60$ min : $${w2[0]}$ L/min. $${W2.ls}$ L en $1$ s, c’est $${t(W2.ls * HOUR)}$ L en $1$ h : $${w2[1]}$ m³/h.`,
    lineText: 'les deux débits',
    evidence: numbersOf(K.debit, w2),
  },
  puissance: {
    intro: 'Trois égalités : seul l’exposant de 10 est demandé.',
    prompt:
      'Écris l’exposant de $10$ qui convient. A : $1$ m² $= 10^{?}$ cm². B : $1$ m³ $= 10^{?}$ cm³. C : $1$ m³ $= 10^{?}$ L.',
    template: ['A : ', { a: W3[0] }, ' ; B : ', { a: W3[1] }, ' ; C : ', { a: W3[2] }],
    help: 'Un mètre, c’est $10^2$ centimètres. Une aire a deux directions, un volume en a trois. Un litre est un décimètre cube.',
    bravo:
      '$1$ m² $= 10^2 \\times 10^2 = 10^4$ cm². $1$ m³ $= 10^2 \\times 10^2 \\times 10^2 = 10^6$ cm³. $1$ m³ $= 10^3$ dm³ $= 10^3$ L.',
    lineText: 'les trois exposants',
    evidence: numbersOf(K.puissance, W3),
  },
});

// —— the exam sheet: the opening day ——
/** The slide: its length (m), the time of a descent (s). */
export const TOBOGGAN = { d: 40, t: 4 };
/** The pump of the tank: its flow, in m³/h. */
export const CUVE = { D: 36 };
/** The paddling pool's floor (m²) and one tile (cm²). */
export const FOND = { A: 12, tile: 400 };
const vMs = TOBOGGAN.d / TOBOGGAN.t;
const vKmh = (vMs * HOUR) / 1000;
const dMin = (CUVE.D * 1000) / 60;
const dSec = dMin / 60;
const tiles = (FOND.A * 10 ** 4) / FOND.tile;
export const BREVET = typeset({
  title: 'Le jour d’ouverture',
  statement: `Le centre aquatique ouvre. Le toboggan est long de $${TOBOGGAN.d}$ m : une descente dure $${TOBOGGAN.t}$ s. La pompe de la cuve a un débit de $${CUVE.D}$ m³/h. Le fond de la pataugeoire mesure $${FOND.A}$ m² : il est couvert de carreaux de $${FOND.tile}$ cm² chacun.`,
  parts: [
    {
      key: K.vitesse,
      q: 'Calcule la vitesse moyenne d’une descente en m/s, puis convertis-la en km/h.',
      template: ['vitesse : ', { a: vMs }, ' m/s, soit ', { a: vKmh }, ' km/h'],
      help: 'La vitesse : la distance divisée par la durée. Puis cherche la distance parcourue en une heure, à cette vitesse.',
      ok: `$${TOBOGGAN.d} \\div ${TOBOGGAN.t} = ${vMs}$ m/s. En $1$ h : $${vMs} \\times ${t(HOUR)} = ${t(vMs * HOUR)}$ m, soit $${vKmh}$ km : $${vKmh}$ km/h.`,
      evidence: numbersOf(K.vitesse, [vMs, vKmh]),
    },
    {
      key: K.debit,
      q: 'Convertis le débit de la pompe en L/min, puis en L/s.',
      template: ['débit : ', { a: dMin }, ' L/min, soit ', { a: dSec }, ' L/s'],
      help: 'Un mètre cube contient $1\\,000$ litres ; une heure dure $60$ minutes, une minute $60$ secondes.',
      ok: `$${CUVE.D}$ m³ $= ${t(CUVE.D * 1000)}$ L en $60$ min : $${dMin}$ L/min. $${dMin}$ L en $60$ s : $${dSec}$ L/s.`,
      evidence: numbersOf(K.debit, [dMin, dSec]),
    },
    {
      key: K.puissance,
      q: 'Écris l’exposant de $10$ qui convient : $1$ m³ $= 10^{?}$ L, puis $1$ m³ $= 10^{?}$ cm³.',
      template: ['en litres : ', { a: 3 }, ' ; en cm³ : ', { a: 6 }],
      help: 'Un litre est un décimètre cube. Dans un mètre, il y a $10$ dm, ou $10^2$ cm : un volume a trois directions.',
      ok: '$1$ m³ $= 10 \\times 10 \\times 10$ dm³ $= 10^3$ L. $1$ m³ $= 10^2 \\times 10^2 \\times 10^2$ cm³ $= 10^6$ cm³.',
      evidence: numbersOf(K.puissance, [3, 6]),
    },
    {
      key: K.puissance,
      q: `Écris l’exposant de $10$ qui convient : $1$ m² $= 10^{?}$ cm². Combien de carreaux couvrent le fond de la pataugeoire ?`,
      template: ['exposant : ', { a: 4 }, ' ; carreaux : ', { a: tiles }],
      help: 'Convertis l’aire du fond en cm², puis divise par l’aire d’un carreau.',
      ok: `$1$ m² $= 10^4$ cm² : le fond mesure $${t(FOND.A * 10 ** 4)}$ cm². $${t(FOND.A * 10 ** 4)} \\div ${FOND.tile} = ${tiles}$ carreaux.`,
      evidence: numbersOf(K.puissance, [4, tiles]),
    },
  ],
});

// —— the warm-up road ——
const POW4 = { title: 'Puissances (4e)', path: '/courses/college/4e/nombres_calculs/puissances-4e' };
export const SKILLS = typeset({
  duree: {
    name: 'Convertir une durée',
    recall: 'Une heure compte $60$ minutes, une minute compte $60$ secondes : une heure dure $3\\,600$ secondes.',
    ex: '$2$ h $= 2 \\times 60 = 120$ min ; $1$ h $= 60 \\times 60 = 3\\,600$ s.',
    more: [
      { q: '$5$ min, c’est', o: ['$300$ s', '$500$ s', '$65$ s'], a: 0, why: '$5 \\times 60 = 300$.' },
      { q: '$180$ min, c’est', o: ['$3$ h', '$18$ h', '$1{,}8$ h'], a: 0, why: '$180 \\div 60 = 3$.' },
    ],
  },
  longueur: {
    name: 'Convertir une longueur ou une contenance',
    recall:
      'Un kilomètre compte $1\\,000$ mètres, un mètre compte $100$ centimètres. Un mètre cube contient $1\\,000$ litres.',
    ex: '$3$ km $= 3\\,000$ m ; $2$ m³ $= 2\\,000$ L.',
    more: [
      { q: '$7$ km, c’est', o: ['$7\\,000$ m', '$700$ m', '$70$ m'], a: 0, why: '$7 \\times 1\\,000 = 7\\,000$.' },
      {
        q: '$4\\,000$ L, c’est',
        o: ['$4$ m³', '$40$ m³', '$400$ m³'],
        a: 0,
        why: '$4\\,000 \\div 1\\,000 = 4$.',
      },
    ],
  },
  dix: {
    name: 'Utiliser les puissances de 10',
    recall:
      'L’exposant d’une puissance de $10$ compte ses zéros : $10^3 = 1\\,000$. Pour multiplier, j’ajoute les exposants.',
    ex: '$10^2 \\times 10^2 = 10^4 = 10\\,000$.',
    lesson: POW4,
    more: [
      { q: '$10^5$, c’est', o: ['$100\\,000$', '$50$', '$10\\,000$'], a: 0, why: 'Un $1$ suivi de cinq zéros.' },
      { q: '$10^3 \\times 10^3 =$', o: ['$10^6$', '$10^9$', '$20^3$'], a: 0, why: '$3 + 3 = 6$.' },
    ],
  },
});
const QUESTIONS = [
  {
    skill: 'dix',
    q: '$10^4$, c’est…',
    o: ['$10\\,000$', '$40$', '$1\\,000$'],
    a: 0,
    why: 'Un $1$ suivi de quatre zéros.',
  },
  { skill: 'dix', q: '$10^2 \\times 10^2 =$ …', o: ['$10^4$', '$10^2$', '$20^2$'], a: 0, why: '$2 + 2 = 4$.' },
  {
    skill: 'duree',
    q: '$1$ h, c’est…',
    o: ['$3\\,600$ s', '$60$ s', '$100$ s'],
    a: 0,
    why: '$60 \\times 60 = 3\\,600$.',
  },
  { skill: 'duree', q: '$120$ s, c’est…', o: ['$2$ min', '$12$ min', '$1{,}2$ min'], a: 0, why: '$120 \\div 60 = 2$.' },
  {
    skill: 'longueur',
    q: '$54$ km, c’est…',
    o: ['$54\\,000$ m', '$5\\,400$ m', '$0{,}054$ m'],
    a: 0,
    why: '$54 \\times 1\\,000 = 54\\,000$.',
  },
  {
    skill: 'longueur',
    q: '$9$ m³, c’est…',
    o: ['$9\\,000$ L', '$900$ L', '$90$ L'],
    a: 0,
    why: '$9 \\times 1\\,000 = 9\\,000$.',
  },
];
const NO = [
  [null, 'L’exposant n’est pas un facteur : il compte les zéros.', 'Ce nombre n’a que trois zéros.'],
  [
    null,
    'Multiplier par $10^2$ change le nombre : les exposants s’ajoutent.',
    'Ce sont les exposants qui s’ajoutent, le nombre $10$ reste.',
  ],
  [null, '$60$ secondes font une minute, pas une heure.', 'Une heure ne compte pas $100$ secondes.'],
  [null, 'Une minute ne compte pas $10$ secondes.', 'Une minute ne compte pas $100$ secondes.'],
  [
    null,
    'Un kilomètre ne compte pas $100$ mètres.',
    'Le nombre a été divisé : il y aurait moins de mètres que de kilomètres.',
  ],
  [null, 'Un mètre cube ne contient pas $100$ litres.', 'Un mètre cube ne contient pas $10$ litres.'],
];
export const QUIZ = typeset(QUESTIONS.map((q, k) => ({ ...q, no: NO[k] })));

export const YARD = typeset({
  title: 'Convertir des vitesses, des débits et des volumes',
  tagline: 'la même grandeur, dans une autre unité',
  world: 'Le centre aquatique',
  hello:
    'Le centre aquatique ouvre aujourd’hui. Le radar du toboggan affiche des km/h, les pompes des m³/h, le carreleur compte en cm² : il faut passer d’une unité à l’autre.',
  method:
    'La méthode : une vitesse ou un débit dit ce qui se passe pendant une durée ; je convertis la mesure du haut, puis la durée, et je refais le quotient. Pour une aire ou un volume, je convertis le côté, puis je compte dans chaque direction : deux pour une aire, trois pour un volume.',
  goals: [
    'convertir une vitesse entre km/h et m/s',
    'convertir un débit, par exemple des m³/h en L/min',
    'convertir une aire ou un volume avec une puissance de 10',
  ],
  steps: [
    {
      id: 'warm',
      name: 'L’échauffement',
      icon: '⚡',
      module: 0,
      text: 'Six questions rapides : les durées, les longueurs et les contenances, les puissances de 10.',
      bravo: 'Tout est prêt. Le toboggan t’attend.',
      quiz: { items: QUIZ, skills: SKILLS },
    },
    {
      id: 'k1',
      name: 'Le radar du toboggan',
      icon: '🗝',
      module: 1,
      key: {
        id: K.vitesse,
        name: 'la clé des vitesses',
        rule: 'km/h → m/s : des mètres, des secondes, un quotient\nm/s → km/h : la distance en une heure',
      },
      lesson: {
        blocks: [
          [
            'Méthode',
            'Pour convertir des km/h en m/s : j’écris la distance en *mètres*, la durée en *secondes* ($1$ h $= 3\\,600$ s), puis je divise.',
          ],
          [
            'Méthode',
            'Pour convertir des m/s en km/h : je cherche la distance parcourue en *une heure* (je multiplie par $3\\,600$), puis je l’écris en kilomètres.',
          ],
          ['Remarque', 'C’est la *même vitesse*, dite dans une autre unité : le mouvement ne change pas.'],
        ],
        example: `$${RADAR.v}$ km/h : $${t(RADAR.v * 1000)}$ m en $${t(HOUR)}$ s, soit $${t(RADAR.v * 1000)} \\div ${t(HOUR)} = ${radarMs}$ m/s.`,
      },
      bravo: 'La même vitesse : des mètres et des secondes, ou des kilomètres et des heures.',
    },
    {
      id: 'k2',
      name: 'La salle des pompes',
      icon: '🗝',
      module: 2,
      key: {
        id: K.debit,
        name: 'la clé des débits',
        rule: 'je convertis le volume, puis la durée :\n1 m³ = 1\u202f000 L, 1 h = 60 min = 3\u202f600 s',
      },
      lesson: {
        blocks: [
          [
            'Méthode',
            'Un débit se convertit comme une vitesse : je convertis le *volume* ($1$ m³ $= 1\\,000$ L), puis la *durée*, et je refais le quotient.',
          ],
          [
            'Méthode',
            'Vers une durée plus longue, je cherche le volume écoulé pendant cette durée : je *multiplie*. Vers une durée plus courte, je *divise*.',
          ],
          ['Remarque', 'Un débit de $1$ m³/h est faible : moins de $17$ L à chaque minute.'],
        ],
        example: `$${POMPE.D}$ m³/h : $${t(POMPE.D * 1000)}$ L en $60$ min, soit $${t(POMPE.D * 1000)} \\div 60 = ${pompeMin}$ L/min.`,
      },
      bravo: 'Le volume, puis la durée : le même débit dans une autre unité.',
    },
    {
      id: 'k3',
      name: 'Le carrelage et la cuve',
      icon: '🗝',
      module: 3,
      key: {
        id: K.puissance,
        name: 'la clé des puissances de 10',
        rule: 'une aire : deux directions, 1 m² = 10⁴ cm²\nun volume : trois directions, 1 m³ = 10⁶ cm³',
      },
      lesson: {
        blocks: [
          [
            'Propriété',
            '$1$ m $= 10^2$ cm, donc $1$ m² $= 10^2 \\times 10^2 = 10^4$ cm² et $1$ m³ $= 10^2 \\times 10^2 \\times 10^2 = 10^6$ cm³.',
          ],
          ['Propriété', 'Un litre est un décimètre cube : $1$ m³ $= 10^3$ dm³ $= 10^3$ L.'],
          [
            'Méthode',
            'Vers une unité plus *petite*, il en faut davantage : je multiplie par la puissance de $10$. Vers une unité plus *grande*, je divise.',
          ],
        ],
        example: `Un sol de $${SOL.A}$ m² : $${SOL.A} \\times 10^4 = ${t(SOL.A * 10 ** 4)}$ cm².`,
      },
      bravo: 'Le côté d’abord, puis une fois par direction : deux pour une aire, trois pour un volume.',
    },
    {
      id: 'carnet',
      name: 'Le carnet',
      icon: '✍️',
      text: 'Trois réponses à écrire, comme sur ta copie.',
      bravo: 'Au bassin ou sur ta copie : la même grandeur, dans l’unité demandée.',
      rounds: [() => written(WRITTEN.vitesse), () => written(WRITTEN.debit), () => written(WRITTEN.puissance)],
    },
    {
      id: 'brevet',
      name: 'Le défi brevet',
      icon: '🎓',
      module: 5,
      text: 'Un problème comme sur le sujet : quatre questions qui s’enchaînent.',
      bravo: 'Une vitesse, un débit, une aire et un volume changés d’unité : toute la leçon.',
      rounds: [() => brevet(BREVET)],
    },
    {
      id: 'fiche',
      name: 'La fiche',
      icon: '📄',
      module: 4,
      text: 'Ta page de révision : les vitesses, les débits, les aires et les volumes dans une autre unité.',
      bravo: 'La fiche reste ouverte depuis la carte.',
      rounds: [
        () =>
          fiche(
            typeset({
              rules: [
                {
                  rule: 'km/h → m/s : des mètres, des secondes, un quotient',
                  name: 'les vitesses',
                  ex: `$${RADAR.v}$ km/h $= ${radarMs}$ m/s`,
                },
                {
                  rule: 'le volume, puis la durée : 1 m³ = 1\u202f000 L, 1 h = 60 min',
                  name: 'les débits',
                  ex: `$${POMPE.D}$ m³/h $= ${pompeMin}$ L/min`,
                },
                {
                  rule: 'une fois par direction : deux pour une aire, trois pour un volume',
                  name: 'les puissances de 10',
                  ex: '$1$ m³ $= 10^6$ cm³ $= 10^3$ L',
                },
              ],
              example: [
                `le toboggan : $${TOBOGGAN.d}$ m en $${TOBOGGAN.t}$ s, soit $${vMs}$ m/s`,
                `en une heure : $${vMs} \\times ${t(HOUR)} = ${t(vMs * HOUR)}$ m`,
                `la vitesse : $${vKmh}$ km/h`,
              ],
              traps: [
                'Convertir la distance et oublier la durée.',
                'Croire qu’une heure dure $60$ ou $100$ secondes.',
                'Convertir une aire comme une longueur : $1$ m² n’est pas $100$ cm².',
                'Diviser alors que l’unité devient plus petite.',
              ],
              words: [
                ['convertir', 'dire la même grandeur dans une autre unité'],
                ['m/s', 'mètres par seconde : $1$ m/s $= 3{,}6$ km/h'],
                ['litre', 'un décimètre cube : $1$ m³ $= 1\\,000$ L'],
              ],
            }),
          ),
      ],
    },
  ],
});
