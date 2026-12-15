/**
 * THE QUICK QUESTIONS of lesson `demontrer-en-geometrie` — PURE. One generator per kind of bare question: a wave is
 * { type, key, q, o: [three answers], why, gates, good } (`vault/rules.js › makeWave`). The ladder of « Espace jeu »
 * (`world/practice.js`) draws from them. A wrong answer's `why` says what is wrong with IT, never which answer is
 * right. A generator that deals numbers whose three answers would not differ returns null (dealt again).
 *   propriete  a situation's data → the property that uses them
 *   rotation   a length turned → the same length
 *   role       a sentence of a proof → after « On sait que », « Or » or « Donc »
 *   cale       a ramp, its block placed → its height (Thalès after the two perpendiculars)
 *   trappe     a slope and a hinge → the room above the hinge
 */
import { int } from '../../../../../../common/gameworld/kit/random';
import { makeWave as rawWave, isRight } from '../../../../../../common/gameworld/vault';

export { isRight };
const NB = '\u00a0';
/** A decimal written in a formula: 2.5 → « 2{,}5 ». */
const dec = (v) => {
  const r = Math.round(v * 10) / 10;
  return String(r).replace('.', '{,}');
};
const cm = (s) => `$${s}$${NB}cm`;
/** French typography outside the formulas: U+00A0 before « : » and inside « », U+202F before « ; ? ! ». */
const fr = (s) =>
  s
    .split(/(\$[^$]*\$)/)
    .map((p, i) =>
      i % 2
        ? p
        : p
            .replace(/ :/g, '\u00a0:')
            .replace(/ ([;?!])/g, '\u202f$1')
            .replace(/« /g, '«\u00a0')
            .replace(/ »/g, '\u00a0»'),
    )
    .join('');
const makeWave = (rand, base, right, slips) =>
  new Set([right, ...slips.map((s) => s[0])]).size < 3
    ? null
    : rawWave(
        rand,
        { ...base, q: fr(base.q) },
        fr(right),
        slips.map(([t, why]) => [fr(t), fr(why)]),
      );

/** The situations of « propriete »: what is given, what is asked, the property, two that do not fit. */
const SITUATIONS = [
  {
    q: 'Deux angles droits sur le même montant ; on veut prouver que deux tablettes sont parallèles. La propriété :',
    right: 'deux perpendiculaires à une même droite sont parallèles',
    slips: [
      ['le théorème de Thalès', 'Thalès demande déjà deux droites parallèles : c’est ce qu’on cherche.'],
      ['une rotation conserve les longueurs', 'Aucun centre, aucun angle de rotation n’est donné.'],
    ],
  },
  {
    q: 'Un centre, un angle et une longueur ; on veut la longueur de l’image. La propriété :',
    right: 'une rotation conserve les longueurs',
    slips: [
      ['une homothétie multiplie les longueurs par $k$', 'Aucun rapport n’est donné.'],
      [
        'deux perpendiculaires à une même droite sont parallèles',
        'Cette propriété prouve un parallélisme, pas une longueur.',
      ],
    ],
  },
  {
    q: 'Un centre, un rapport et une longueur ; on veut la longueur de l’image. La propriété :',
    right: 'une homothétie multiplie les longueurs par $k$',
    slips: [
      ['une rotation conserve les longueurs', 'Avec un rapport, la longueur de l’image change.'],
      ['le théorème de Thalès', 'Aucune droite parallèle n’est donnée.'],
    ],
  },
  {
    q: 'Deux droites parallèles et des points alignés ; on veut une longueur. La propriété :',
    right: 'le théorème de Thalès',
    slips: [
      ['la réciproque du théorème de Thalès', 'La réciproque prouve un parallélisme : ici, il est donné.'],
      ['deux perpendiculaires à une même droite sont parallèles', 'Aucun angle droit n’est donné.'],
    ],
  },
];
/** The sentences of « role »: where each one goes in a step. */
const SENTENCES = [
  ['$(CD) \\perp (RF)$ et $(TF) \\perp (RF)$', 'data'],
  ["$OA = 7$ cm et $A'$ est l’image de $A$ par la rotation de centre $O$", 'data'],
  ['deux droites perpendiculaires à une même droite sont parallèles', 'prop'],
  ['une rotation conserve les longueurs', 'prop'],
  ['le théorème de Thalès', 'prop'],
  ['$(UV) \\parallel (XY)$, ce qu’on voulait prouver', 'conc'],
];
const WORD = { data: '« On sait que »', prop: '« Or »', conc: '« Donc »' };
const WHY = {
  data: 'Après « On sait que », on écrit les mesures de cette figure.',
  prop: 'Après « Or », on écrit une règle vraie pour toutes les figures.',
  conc: 'Après « Donc », on écrit ce que l’étape prouve.',
};

export const GENERATORS = {
  /** The data of a situation → the property that uses them. */
  propriete(rand, { key }) {
    const s = SITUATIONS[int(rand, 0, SITUATIONS.length - 1)];
    return makeWave(rand, { type: 'propriete', key, q: s.q }, s.right, s.slips);
  },
  /** A length turned by a rotation → the same length. */
  rotation(rand, { key }) {
    const a = int(rand, 12, 96) / 2;
    const angle = 5 * int(rand, 4, 30);
    return makeWave(
      rand,
      {
        type: 'rotation',
        key,
        a,
        q: `Une rotation de centre $O$ et d’angle $${angle}^\\circ$ envoie $A$ sur $A'$ ; $OA = ${dec(a)}$ cm. $OA'$ mesure :`,
      },
      cm(dec(a)),
      [
        [cm(dec(2 * a)), 'La longueur a été doublée : une rotation la garde.'],
        [cm(dec(a / 2)), 'La longueur a été divisée par $2$ : une rotation la garde.'],
      ],
    );
  },
  /** A sentence of a proof → its place in the step. */
  role(rand, { key }) {
    const [text, role] = SENTENCES[int(rand, 0, SENTENCES.length - 1)];
    const others = ['data', 'prop', 'conc'].filter((r) => r !== role);
    return makeWave(
      rand,
      { type: 'role', key, role, q: `Dans une étape, « ${text} » va après :` },
      WORD[role],
      others.map((o) => [WORD[o], WHY[role]]),
    );
  },
  /** A ramp: TF, RF, the block at RD → its height CD = TF × RD ÷ RF (a whole number). */
  cale(rand, { key }) {
    const q = [4, 5, 8, 10][int(rand, 0, 3)];
    const p = int(rand, 1, q - 1);
    const m = int(rand, Math.ceil(50 / q), Math.floor(90 / q));
    const n = int(rand, Math.ceil(150 / q), Math.floor(240 / q));
    const [TF, RF, RD, CD] = [q * m, q * n, p * n, p * m];
    return makeWave(
      rand,
      {
        type: 'cale',
        key,
        TF,
        RF,
        RD,
        q: `Une rampe : $TF = ${TF}$ cm, $RF = ${RF}$ cm ; une cale perpendiculaire au sol à $RD = ${RD}$ cm du pied. Sa hauteur $CD$ :`,
      },
      cm(CD),
      [
        [cm(TF - CD), 'C’est la hauteur pour une cale posée à $DF$ du pied, pas à $RD$.'],
        [cm(dec((TF * RF) / RD)), 'Le quotient a été retourné : la cale est plus basse que le plancher.'],
      ],
    );
  },
  /** A straight slope ME over AM, a hinge at AH → the room HK above it. */
  trappe(rand, { key }) {
    const [ME, AM] = [
      [220, 275],
      [180, 240],
      [150, 200],
    ][int(rand, 0, 2)];
    const AH = 20 * int(rand, 2, 8);
    const HK = (ME * AH) / AM;
    return makeWave(
      rand,
      {
        type: 'trappe',
        key,
        ME,
        AM,
        AH,
        q: `Sous une pente droite : $ME = ${ME}$ cm, $AM = ${AM}$ cm. Au-dessus de la charnière, à $AH = ${AH}$ cm de $A$, la place $HK$ :`,
      },
      cm(dec(HK)),
      [
        [cm(dec((AH * AM) / ME)), 'Un des quotients a été retourné : la pente monte moins vite.'],
        [cm(dec(ME - HK)), 'C’est ce qui manque jusqu’au plafond plat, pas la place au-dessus de la charnière.'],
      ],
    );
  },
};
