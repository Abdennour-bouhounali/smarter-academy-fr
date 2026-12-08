/**
 * « Vers le brevet — Puissances et racine carrée » — the lesson's content, drawn by `features/versLeBrevet`. A RAPID
 * REVISION of the unit (owner, 2026-11-26): for each of its three lessons the idea, the rule, the trap and the words,
 * and a twenty-second manipulation (`manips.jsx`); then two solved exercises where the student CHOOSES each next line;
 * then a quick quiz. The revision has no typed answer. `[d:…]` marks what is given, `[c:…]` a condition, `[g:…]` what
 * is asked; `$…$` is LaTeX (a solved line and an option are plain text). Own numbers, away from the three lessons'
 * yards; checked by `brevet.test.js`.
 */
import { fr } from '../../../../../../features/versLeBrevet/text';
import { CommaManip, LiftManip, SquareManip, StepsPicture } from './manips';

const lesson = (o) => ({
  ...o,
  idea: fr(o.idea),
  rule: fr(o.rule),
  example: fr(o.example),
  trap: fr(o.trap),
  manip: fr(o.manip),
  words: o.words.map(([w, d]) => ({ w, d: fr(d) })),
});
/**
 * A line of a solved copy the student CHOOSES: `ok` is the option that writes the line `t`, each one of `others` comes
 * with its reason; the right one stands at place `at` (fixed by the content, never always first).
 */
const line = ({ tag, t, why, ask, ok, others, at = 0 }) => {
  const options = others.map(([o, w]) => ({ t: o, ok: false, why: fr(w) }));
  options.splice(at, 0, { t: ok, ok: true });
  return { tag, t: fr(t), why: fr(why), ask: fr(ask), options };
};

export const UNIT = {
  id: 'puissances-et-racines',
  title: 'Puissances et racine carrée',

  // ── the map: three lessons and how one feeds the next
  lessons: [
    lesson({
      id: 'negatif',
      Manip: LiftManip,
      title: 'Les puissances d’exposant négatif',
      short: 'sous $1$, jamais négatif',
      idea: 'Un exposant compte des facteurs. Diviser par $a$ retire un facteur : en continuant sous $a^{0} = 1$, on arrive aux exposants négatifs.',
      rule: '$a^{-n} = \\dfrac{1}{a^{n}}$ : l’inverse de $a^{n}$. Et l’on compte les facteurs : $a^{m} \\times a^{n} = a^{m+n}$, $\\dfrac{a^{m}}{a^{n}} = a^{m-n}$, $(a^{m})^{n} = a^{m \\times n}$.',
      example: '$2^{-3} = \\dfrac{1}{2^{3}} = \\dfrac{1}{8}$ et $10^{-2} = 0{,}01$',
      trap: 'Croire qu’un exposant négatif donne un nombre négatif ; multiplier les exposants dans un produit.',
      manip: 'Tourne les roues : chaque $\\div$ fait descendre la cabine d’un étage, même sous $1$.',
      words: [
        ['exposant', 'Le petit nombre en haut : il compte les facteurs.'],
        ['inverse', 'Le nombre qui, multiplié par a, donne 1 : c’est 1/a.'],
        ['puissance', 'Un produit de facteurs égaux, comme 2 × 2 × 2.'],
      ],
    }),
    lesson({
      id: 'scientifique',
      Manip: CommaManip,
      title: 'La notation scientifique',
      short: 'un chiffre, une puissance de dix',
      idea: 'Un nombre très grand ou très petit s’écrit avec un nombre entre 1 et 10 et une puissance de dix. L’exposant dit sa taille d’un coup d’œil.',
      rule: '$a \\times 10^{n}$ avec $1 \\leqslant a < 10$. Pour calculer : les nombres placés devant ensemble, les puissances de dix ensemble, puis un seul chiffre devant.',
      example: '$(5 \\times 10^{3}) \\times (4 \\times 10^{2}) = 20 \\times 10^{5} = 2 \\times 10^{6}$',
      trap: 'Compter les zéros au lieu des rangs ; s’arrêter à $20 \\times 10^{5}$ ; soustraire pour dire « combien de fois ».',
      manip: 'Déplace la virgule : l’exposant de dix suit. Arrête-toi quand il ne reste qu’un chiffre non nul devant.',
      words: [
        ['notation scientifique', 'Un seul chiffre non nul avant la virgule, fois une puissance de dix.'],
        ['ordre de grandeur', 'La puissance de dix la plus proche du nombre.'],
        ['rang', 'La place d’un chiffre : chaque rang vaut dix fois le suivant.'],
      ],
    }),
    lesson({
      id: 'racine',
      Manip: SquareManip,
      title: 'La racine carrée pour une longueur',
      short: 'le carré, la racine, la précision',
      idea: 'Quand on connaît le carré d’une longueur, la racine carrée donne cette longueur. Sa valeur exacte garde le symbole ; pour mesurer, on l’arrondit.',
      rule: 'Le côté d’un carré d’aire $a$ mesure $\\sqrt{a}$. Dans un triangle rectangle, Pythagore donne le carré de la longueur ; sa racine carrée donne la longueur.',
      example: '$x^{2} = 5^{2} + 3^{2} = 34$, donc $x = \\sqrt{34} \\approx 5{,}8$',
      trap: 'Diviser l’aire par 2 ; ajouter les longueurs au lieu de leurs carrés ; couper les chiffres sans regarder le suivant.',
      manip:
        'Fais grandir le côté : son carré s’affiche. Approche l’aire demandée, puis dis quel côté convient au dixième près.',
      words: [
        ['valeur exacte', 'L’écriture avec le symbole √, sans arrondi.'],
        ['valeur approchée', 'Un nombre à virgule proche, annoncé par le signe ≈.'],
        ['hypoténuse', 'Le plus long côté d’un triangle rectangle, en face de l’angle droit.'],
      ],
    }),
  ],
  // what one lesson gives the next, written on the lines of the map
  links: {
    'negatif-scientifique': 'les puissances de dix',
    'negatif-racine': 'le carré, exposant 2',
  },
  // the map on one screen: where each tile stands, each line runs (a 1000 × 400 box) and its words sit
  map: {
    tiles: {
      negatif: { left: '0%', top: '27%' },
      scientifique: { left: '37%', top: '0%' },
      racine: { left: '37%', top: '54%' },
    },
    links: [
      { id: 'negatif-scientifique', d: 'M260 200C315 200 315 92 370 92', left: '26.6%', top: '21%' },
      { id: 'negatif-racine', d: 'M260 200C315 200 315 308 370 308', left: '26.6%', top: '70%' },
    ],
    then: { left: '74%', top: '27%' },
  },

  // ── two solved exercises: at each line the student chooses the next one
  solved: [
    {
      id: 'pollen',
      text: fr(
        'Un grain de pollen mesure [d:2 × 10⁻⁵ m]. On aligne des grains sur [d:1 cm, soit 10⁻² m]. [g:Combien de grains faut-il ?] [c:Réponds en notation scientifique.]',
      ),
      picture: {
        draw: StepsPicture,
        steps: ['Je choisis l’opération', 'Les nombres, puis les puissances', 'Un seul chiffre devant', 'Je réponds'],
      },
      lines: [
        line({
          tag: 'L’opération',
          t: 'On divise la longueur par la taille d’un grain : 10⁻² ÷ (2 × 10⁻⁵).',
          ask: '« Combien de grains » : quelle opération ?',
          ok: '10⁻² ÷ (2 × 10⁻⁵)',
          at: 1,
          others: [
            ['10⁻² − 2 × 10⁻⁵', '« Combien de fois » une longueur tient dans une autre : c’est un quotient.'],
            ['10⁻² × 2 × 10⁻⁵', 'Multiplier donnerait un nombre encore plus petit, pas un nombre de grains.'],
          ],
          why: '« Combien de fois » se calcule par un quotient : la grande longueur divisée par la petite.',
        }),
        line({
          tag: 'Le calcul',
          t: '1 ÷ 2 = 0,5 et 10⁻² ÷ 10⁻⁵ = 10³ : on trouve 0,5 × 10³.',
          ask: 'Calcule les nombres placés devant, puis les puissances de dix.',
          ok: '0,5 × 10³',
          at: 2,
          others: [
            ['0,5 × 10⁻⁷', 'Dans un quotient on soustrait les exposants : −2 − (−5) = 3.'],
            ['2 × 10³', 'Devant, c’est 1 divisé par 2, pas 2 divisé par 1.'],
          ],
          why: 'Les nombres ensemble : 1 ÷ 2. Les puissances ensemble : −2 − (−5) = 3.',
        }),
        line({
          tag: 'La forme',
          t: '0,5 × 10³ = 5 × 10² : c’est la notation scientifique.',
          ask: '0,5 n’est pas entre 1 et 10. Remets en forme.',
          ok: '5 × 10²',
          at: 0,
          others: [
            ['5 × 10⁴', 'La virgule avance d’un rang : le nombre devant est multiplié par 10, l’exposant perd 1.'],
            ['0,5 × 10³', 'Le chiffre avant la virgule est un zéro : ce n’est pas une notation scientifique.'],
          ],
          why: '0,5 = 5 × 10⁻¹ : un facteur dix de moins dans la puissance.',
        }),
        line({
          tag: 'La réponse',
          t: 'Il faut 5 × 10² grains, soit 500 grains de pollen pour faire 1 cm.',
          ask: 'Réponds par une phrase.',
          ok: 'il faut 500 grains, soit 5 × 10²',
          at: 1,
          others: [
            ['il faut 5 × 10² m', 'On compte des grains : le résultat n’est pas une longueur.'],
            ['il faut 5 000 grains', '10² vaut 100 : 5 × 100 = 500.'],
          ],
          why: 'Une phrase, avec l’unité de ce que l’on compte.',
        }),
      ],
    },
    {
      id: 'tente',
      text: fr(
        'Le mât d’une tente mesure [d:2 m]. Une corde part de son sommet et rejoint un piquet planté à [d:5 m] du pied du mât. [g:Calcule la longueur de la corde], [c:au dixième près]. La calculatrice affiche √29 ≈ 5,385.',
      ),
      picture: {
        draw: StepsPicture,
        steps: ['J’écris l’égalité de Pythagore', 'Je calcule le carré', 'La valeur exacte', 'La valeur approchée'],
      },
      lines: [
        line({
          tag: 'Pythagore',
          t: 'Le mât est vertical, le sol horizontal : le triangle est rectangle, donc x² = 2² + 5².',
          ask: 'La corde est l’hypoténuse. Quelle égalité écris-tu ?',
          ok: 'x² = 2² + 5²',
          at: 2,
          others: [
            ['x = 2 + 5', 'Pythagore ajoute les carrés des longueurs, pas les longueurs.'],
            ['x² = 5² − 2²', 'On soustrait quand on cherche un côté de l’angle droit ; ici on cherche l’hypoténuse.'],
          ],
          why: 'Le carré de l’hypoténuse est la somme des carrés des deux autres côtés.',
        }),
        line({
          tag: 'Le carré',
          t: 'x² = 4 + 25 = 29',
          ask: 'Calcule x².',
          ok: 'x² = 29',
          at: 0,
          others: [
            ['x² = 14', '2² vaut 2 × 2 et 5² vaut 5 × 5 : ce ne sont pas des doubles.'],
            ['x² = 49', 'On élève chaque longueur au carré avant d’ajouter : 4 + 25.'],
          ],
          why: '2² = 4 et 5² = 25.',
        }),
        line({
          tag: 'La valeur exacte',
          t: 'x = √29 m : c’est la valeur exacte.',
          ask: 'x est une longueur dont le carré vaut 29. Donc…',
          ok: 'x = √29',
          at: 1,
          others: [
            ['x = 14,5', 'La racine carrée n’est pas la moitié : 14,5² dépasse largement 29.'],
            ['x = 29²', 'On cherche le nombre dont le carré est 29, pas le carré de 29.'],
          ],
          why: 'La longueur est le nombre positif dont le carré est 29.',
        }),
        line({
          tag: 'La valeur approchée',
          t: '√29 ≈ 5,4 : la corde mesure environ 5,4 m.',
          ask: 'La calculatrice affiche 5,385. Au dixième près ?',
          ok: 'environ 5,4 m',
          at: 2,
          others: [
            ['environ 5,3 m', 'Le chiffre des centièmes est 8 : on arrondit au-dessus.'],
            ['environ 5,39 m', 'Deux chiffres après la virgule : c’est une valeur au centième.'],
          ],
          why: 'Au dixième près : un chiffre après la virgule, arrondi au plus proche.',
        }),
      ],
    },
  ],

  // ── the quick quiz: one tap each, the reason right after
  quiz: [
    {
      lesson: 'negatif',
      q: '$5^{-2}$ est égal à…',
      choices: [['−25'], ['1/25', 1], ['−10']],
      why: '$5^{-2}$ est l’inverse de $5^{2}$ : un nombre petit, mais positif.',
    },
    {
      lesson: 'negatif',
      q: '$10^{4} \\times 10^{-6}$ est égal à…',
      choices: [['10⁻²', 1], ['10⁻²⁴'], ['10¹⁰']],
      why: 'On compte les facteurs : $4 + (-6) = -2$.',
    },
    {
      lesson: 'negatif',
      q: '$\\dfrac{3^{2}}{3^{5}}$ est égal à…',
      choices: [['3³'], ['3⁷'], ['3⁻³', 1]],
      why: 'Deux facteurs en haut, cinq en bas : il en reste trois en bas.',
    },
    {
      lesson: 'scientifique',
      q: 'La notation scientifique de $0{,}000\\,36$ est…',
      choices: [['3,6 × 10⁻⁴', 1], ['36 × 10⁻⁵'], ['3,6 × 10⁴']],
      why: 'La virgule avance de quatre rangs pour arriver après le 3.',
    },
    {
      lesson: 'scientifique',
      q: '$(4 \\times 10^{5}) \\times (5 \\times 10^{2})$ en notation scientifique…',
      choices: [['20 × 10⁷'], ['2 × 10⁸', 1], ['9 × 10⁷']],
      why: '$4 \\times 5 = 20$ et $10^{5} \\times 10^{2} = 10^{7}$ ; puis $20 = 2 \\times 10$.',
    },
    {
      lesson: 'scientifique',
      q: 'Le plus grand des trois est…',
      choices: [['9 × 10⁴'], ['8 × 10⁻⁷'], ['2 × 10⁵', 1]],
      why: 'On compare d’abord les exposants : 5 est le plus grand.',
    },
    {
      lesson: 'racine',
      q: 'Un carré a pour aire 80 m². Son côté mesure exactement…',
      choices: [['40 m'], ['√80 m', 1], ['8,9 m']],
      why: 'Le côté est le nombre dont le carré est 80 ; 8,9 n’en est qu’une valeur approchée.',
    },
    {
      lesson: 'racine',
      q: 'Un triangle rectangle a des côtés de l’angle droit de 3 cm et 7 cm. Son hypoténuse mesure…',
      choices: [['√58 cm', 1], ['10 cm'], ['58 cm']],
      why: '$3^{2} + 7^{2} = 58$ : c’est le carré de l’hypoténuse.',
    },
    {
      lesson: 'racine',
      q: 'La calculatrice affiche 6,164. Au dixième près, on écrit…',
      choices: [['6,1'], ['6,16'], ['6,2', 1]],
      why: 'Le chiffre des centièmes est 6 : on arrondit au-dessus.',
    },
  ].map((q) => ({ ...q, q: fr(q.q), why: fr(q.why), choices: q.choices.map(([t, ok]) => ({ t, ok: Boolean(ok) })) })),
};
