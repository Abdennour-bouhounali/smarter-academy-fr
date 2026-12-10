/**
 * « Révision » of lesson `fonction-lineaire` — its OWN deck (features/revision/deck.js; REVISION_PAGE.md §4): four
 * stops, one per idea of the lesson, each in the same rhythm — the rule, a subject as on the brevet, a trap, « à toi ».
 * Hand-written: contexts and numbers of its own (none is the world's, none a textbook's). Every number is re-computed
 * by `deck.test.js` of this folder.
 */

// the candle's line h(x) = 1,5x on an orthonormal grid (one unit = 30 px on both axes), drawn in the brand blue
const U = 30;
const OX = 44;
const OY = 300;
const px = (x) => OX + x * U;
const py = (y) => OY - y * U;
const grid = () => {
  let out = '';
  for (let x = 0; x <= 6; x++) out += `<path d="M${px(x)} ${py(0)}V${py(9)}" stroke="#dfe6ff" stroke-width="2"/>`;
  for (let y = 0; y <= 9; y++) out += `<path d="M${px(0)} ${py(y)}H${px(6)}" stroke="#dfe6ff" stroke-width="2"/>`;
  for (const x of [2, 4, 6]) out += `<text x="${px(x)}" y="${py(0) + 20}" text-anchor="middle">${x}</text>`;
  for (const y of [3, 6, 9]) out += `<text x="${px(0) - 10}" y="${py(y) + 5}" text-anchor="end">${y}</text>`;
  return out;
};
const dot = (x, y, fill) => `<circle cx="${px(x)}" cy="${py(y)}" r="7" fill="${fill}" stroke="#16203d" stroke-width="3"/>`;
const CANDLE_LINE =
  `<svg viewBox="0 0 250 330" width="250" height="330" role="img" aria-label="Une droite qui passe par l’origine et par le point (4 ; 6)" font-family="inherit" font-size="15" font-weight="700" fill="#16203d">` +
  grid() +
  `<path d="M${px(0)} ${py(0)}H${px(6) + 14}M${px(0)} ${py(0)}V${py(9) - 14}" stroke="#16203d" stroke-width="3" stroke-linecap="round" fill="none"/>` +
  `<text x="${px(0) - 10}" y="${py(0) + 20}" text-anchor="end">0</text>` +
  `<path d="M${px(0)} ${py(0)}L${px(6)} ${py(9)}" stroke="#3b6cf6" stroke-width="5" stroke-linecap="round"/>` +
  `<path d="M${px(4)} ${py(0)}V${py(6)}H${px(0)}" stroke="#ff5c9a" stroke-width="2.5" stroke-dasharray="5 5" fill="none"/>` +
  dot(0, 0, '#ffd166') +
  dot(4, 6, '#ff5c9a') +
  `</svg>`;

export const DECK = {
  stops: [
    {
      id: 'reconnaitre',
      name: 'Reconnaître',
      title: 'Reconnaître une fonction linéaire',
      cards: [
        {
          kind: 'rule',
          ask: 'Comment reconnaît-on une fonction linéaire ?',
          body: [
            'Elle multiplie $x$ par un nombre fixe $a$, et rien d’autre.',
            'Le nombre $a$ est son coefficient. L’image de 0 est toujours 0.',
          ],
          formula: '$f(x) = \\textcolor{#e11d48}{a} \\times x \\qquad f(0) = 0$',
        },
        {
          kind: 'brevet',
          ask: [
            'Une imprimante sort 12 pages chaque minute.',
            '1) Exprime le nombre de pages $p(x)$ sorties en $x$ minutes.',
            '2) La fonction $p$ est-elle linéaire ? Justifie.',
            '3) Combien de pages sort-elle en 15 minutes ?',
          ],
          lines: [
            '1) $p(x) = 12x$',
            '2) Oui : $p$ multiplie $x$ par 12, et rien d’autre.',
            '3) $p(15) = 12 \\times 15 = 180$',
            'L’imprimante sort 180 pages en 15 minutes.',
          ],
        },
        {
          kind: 'trap',
          ask: '« $g(x) = 5x + 3$ est linéaire, puisqu’on multiplie $x$ par 5. »',
          why: [
            'Non : $g$ multiplie $x$ par 5, puis elle ajoute 3.',
            'La preuve : $g(0) = 3$. Par une fonction linéaire, l’image de 0 est 0.',
          ],
        },
        {
          kind: 'pick',
          ask: 'Laquelle de ces fonctions est linéaire ?',
          options: ['$f(x) = 4x - 1$', '$f(x) = -2{,}5x$', '$f(x) = x^2$', '$f(x) = 6 \\div x$'],
          correct: 1,
          wrong: {
            0: 'Celle-ci multiplie $x$ par 4, puis elle retire 1 : ce n’est plus « rien d’autre ».',
            2: 'Celle-ci multiplie $x$ par lui-même, pas par un nombre fixe.',
            3: 'Celle-ci divise 6 par $x$ : elle ne multiplie pas $x$ par un nombre fixe.',
          },
          ok: 'Elle multiplie $x$ par $-2{,}5$, et rien d’autre : son coefficient est $-2{,}5$.',
        },
      ],
    },
    {
      id: 'representer',
      name: 'Représenter',
      title: 'Représenter une fonction linéaire',
      cards: [
        {
          kind: 'rule',
          ask: 'À quoi ressemble la représentation graphique d’une fonction linéaire ?',
          body: [
            'C’est une droite qui passe par l’origine du repère.',
            'Pour la tracer, un seul autre point suffit : on choisit $x$, on calcule $f(x)$.',
          ],
          formula: '$(0\\,;0) \\quad \\text{et} \\quad (x\\,;ax)$',
          fig: CANDLE_LINE,
        },
        {
          kind: 'brevet',
          ask: [
            'Une bougie fond de 1,5 cm par heure : $h(x) = 1{,}5x$ est la hauteur fondue, en cm, après $x$ heures.',
            '1) Calcule $h(4)$.',
            '2) Par quels points passe la droite qui représente $h$ ?',
            '3) Elle passe aussi par le point $(6\\,;9)$. Que dit ce point ?',
          ],
          lines: [
            '1) $h(4) = 1{,}5 \\times 4 = 6$',
            '2) Par l’origine et par le point $(4\\,;6)$.',
            '3) $h(6) = 9$ : en 6 heures,',
            '9 cm de bougie ont fondu.',
          ],
          fig: CANDLE_LINE,
        },
        {
          kind: 'trap',
          ask: '« Cette droite passe par $(0\\,;2)$ et $(1\\,;5)$ : c’est une droite, donc une fonction linéaire. »',
          why: [
            'Non : une droite ne suffit pas, elle doit passer par l’origine.',
            'Ici l’image de 0 est 2, pas 0 : la fonction n’est pas linéaire.',
          ],
        },
        {
          kind: 'type',
          ask: ['On a $f(x) = 2{,}5x$. Sa droite passe par un point d’abscisse 6.', 'Quelle est l’ordonnée de ce point ?'],
          before: '$f(6) =$',
          answer: 15,
          wrong: [
            { is: 8.5, why: 'Tu as ajouté 2,5 et 6. Une fonction linéaire multiplie.' },
            { is: 2.4, why: 'Tu as divisé 6 par 2,5. L’ordonnée est l’image de 6 : on multiplie.' },
          ],
          miss: 'Pas encore. L’ordonnée du point est l’image de son abscisse : calcule $f(6)$.',
          ok: 'L’ordonnée d’un point de la droite est l’image de son abscisse.',
          done: '$f(6) = 2{,}5 \\times 6 = 15$',
        },
      ],
    },
    {
      id: 'coefficient',
      name: 'Le coefficient',
      title: 'Déterminer le coefficient',
      cards: [
        {
          kind: 'rule',
          ask: 'On connaît un nombre et son image. Comment retrouve-t-on le coefficient ?',
          body: ['On divise l’image par le nombre.', 'Le nombre choisi ne doit pas être 0.'],
          formula: '$a = \\textcolor{#e11d48}{f(x)} \\div x \\qquad (x \\neq 0)$',
        },
        {
          kind: 'brevet',
          ask: [
            'Une fonction linéaire $f$ vérifie $f(8) = 28$.',
            '1) Détermine son coefficient.',
            '2) Écris l’expression de $f(x)$.',
            '3) Calcule l’image de 20.',
          ],
          lines: ['1) $a = 28 \\div 8 = 3{,}5$', '2) $f(x) = 3{,}5x$', '3) $f(20) = 3{,}5 \\times 20 = 70$', 'L’image de 20 est 70.'],
        },
        {
          kind: 'trap',
          ask: '« $f(4) = 10$, donc le coefficient est $4 \\div 10 = 0{,}4$. »',
          why: [
            'La division est à l’envers : c’est l’image que l’on divise par le nombre.',
            '$a = 10 \\div 4 = 2{,}5$. On vérifie : $2{,}5 \\times 4 = 10$.',
          ],
        },
        {
          kind: 'type',
          ask: ['Une fonction linéaire $g$ vérifie $g(5) = 32$.', 'Quel est son coefficient ?'],
          before: '$a =$',
          answer: 6.4,
          wrong: [
            { is: 0.15625, why: 'La division est à l’envers : c’est l’image que l’on divise par le nombre.' },
            { is: 27, why: 'Tu as soustrait. Cherche par combien il faut multiplier 5 pour obtenir 32.' },
            { is: 160, why: 'Tu as multiplié 32 par 5. Cherche par combien il faut multiplier 5 pour obtenir 32.' },
          ],
          miss: 'Pas encore. Le coefficient est le nombre qui, multiplié par 5, donne 32.',
          ok: 'On divise l’image par le nombre.',
          done: '$a = 32 \\div 5 = 6{,}4$',
        },
      ],
    },
    {
      id: 'modeliser',
      name: 'Modéliser',
      title: 'Modéliser une proportionnalité',
      cards: [
        {
          kind: 'rule',
          ask: 'Deux grandeurs sont proportionnelles. Quelle fonction fait passer de l’une à l’autre ?',
          body: [
            'Une fonction linéaire.',
            'Son coefficient est le coefficient de proportionnalité : ce qui correspond à 1 unité.',
          ],
          formula: '$\\text{pour 1 unité : } \\textcolor{#e11d48}{a} \\qquad \\text{pour } x \\text{ unités : } \\textcolor{#e11d48}{a}x$',
        },
        {
          kind: 'brevet',
          ask: [
            'Dans une fromagerie, le comté coûte 18 € le kilogramme.',
            '1) Exprime le prix $p(x)$, en euros, de $x$ kg de comté.',
            '2) Combien coûtent 0,4 kg ?',
            '3) Quelle masse a-t-on pour 27 € ?',
          ],
          lines: [
            '1) Prix proportionnel à la masse : $p(x) = 18x$',
            '2) $p(0{,}4) = 18 \\times 0{,}4 = 7{,}2$ : on paie 7,20 €.',
            '3) $18x = 27$, donc $x = 27 \\div 18 = 1{,}5$',
            'Pour 27 €, on a 1,5 kg de comté.',
          ],
        },
        {
          kind: 'trap',
          ask: '« Une carte coûte 10 €, puis chaque séance 2 € : le prix est une fonction linéaire du nombre de séances. »',
          why: [
            'Non : pour 0 séance, on a déjà payé 10 €. L’image de 0 n’est pas 0.',
            'Le prix n’est pas proportionnel : 1 séance, 12 € ; 2 séances, 14 € et non 24 €.',
          ],
        },
        {
          kind: 'type',
          ask: ['Un robinet remplit un bac à débit régulier : 45 L en 6 minutes.', 'Quel volume verse-t-il en 10 minutes ?'],
          answer: 75,
          unit: 'L',
          wrong: [
            { is: 49, why: 'Tu as ajouté 4 L pour 4 minutes de plus. Cherche d’abord le volume versé en 1 minute.' },
            { is: 450, why: '45 L, c’est pour 6 minutes, pas pour 1. Cherche d’abord le volume versé en 1 minute.' },
            { is: 7.5, why: 'C’est le volume versé en 1 minute : le coefficient. Il reste 10 minutes à compter.' },
          ],
          miss: 'Pas encore. Cherche d’abord le volume versé en 1 minute.',
          ok: 'Le coefficient, 7,5 L par minute, puis on multiplie par la durée.',
          done: '$45 \\div 6 = 7{,}5 \\qquad 7{,}5 \\times 10 = 75$',
        },
      ],
    },
  ],
};
