/**
 * « Révision » of lesson `effet-d-une-homothetie` — its OWN deck (features/revision/deck.js; REVISION_PAGE.md §4): three
 * stops, one per idea of the lesson, each in the same rhythm — the rule, a subject as on the brevet, a trap, « à toi ».
 * Hand-written: contexts and numbers of its own (a photo made a poster, a doll's-house rug, an aquarium and its model,
 * a ball of modelling clay, a stencil — none is the world's, none the bank's, none a textbook's). Every number is
 * re-computed by `deck.test.js` of this folder.
 */
export const DECK = {
  stops: [
    {
      id: 'aires',
      name: 'Les aires',
      title: 'Longueurs et aires après une homothétie',
      cards: [
        {
          kind: 'rule',
          ask: 'Que deviennent les longueurs et les aires par une homothétie de rapport $k$ ?',
          body: ['Les longueurs sont multipliées par $k$ sans son signe.', 'Les aires sont multipliées par $k^2$.'],
          formula: "$\\ell' = |k| \\times \\ell \\qquad \\mathcal{A}' = k^2 \\times \\mathcal{A}$",
        },
        {
          kind: 'brevet',
          ask: [
            'Une photo de $9$ cm sur $13$ cm est agrandie par une homothétie de rapport $3$ pour en faire une affiche.',
            '1) Calcule les dimensions de l’affiche.',
            '2) Calcule l’aire de la photo.',
            '3) Déduis-en l’aire de l’affiche avec le rapport.',
          ],
          lines: [
            '1) $3 \\times 9 = 27$ cm et $3 \\times 13 = 39$ cm',
            '2) $9 \\times 13 = 117$ cm²',
            "3) $\\mathcal{A}' = 3^2 \\times 117 = 1\\,053$ cm²",
            'L’affiche a une aire de 1 053 cm².',
          ],
        },
        {
          kind: 'trap',
          ask: '« Rapport $4$ : une aire de $5$ cm² devient $4 \\times 5 = 20$ cm². »',
          why: ['Non : une aire se multiplie par le carré du rapport.', '$4^2 \\times 5 = 16 \\times 5 = 80$ cm².'],
        },
        {
          kind: 'type',
          ask: [
            'Un tapis de $1{,}2$ m² est réduit par une homothétie de rapport $0{,}5$ pour une maison de poupée.',
            'Quelle est l’aire du petit tapis, en m² ?',
          ],
          before: 'aire :',
          answer: 0.3,
          wrong: [
            { is: 0.6, why: 'Tu as multiplié l’aire par le rapport : une aire se multiplie par son carré.' },
            { is: 2.4, why: 'Tu as divisé par le rapport : le tapis est réduit.' },
            { is: 0.7, why: 'Tu as retranché le rapport : une homothétie multiplie.' },
          ],
          miss: 'Pas encore. Par quel nombre une aire est-elle multipliée ?',
          ok: 'L’aire multipliée par le carré du rapport.',
          done: '$0{,}5^2 \\times 1{,}2 = 0{,}3$ m²',
        },
      ],
    },
    {
      id: 'volumes',
      name: 'Les volumes',
      title: 'Les volumes après une homothétie',
      cards: [
        {
          kind: 'rule',
          ask: 'Que devient un volume par une homothétie de rapport $k$ ?',
          body: [
            'La longueur, la largeur et la hauteur sont toutes multipliées par $k$ sans son signe.',
            'Le volume est donc multiplié par $|k|^3$.',
          ],
          formula: "$V' = |k|^3 \\times V$",
        },
        {
          kind: 'brevet',
          ask: [
            'Un aquarium est un pavé de $50$ cm sur $30$ cm sur $40$ cm. Sa maquette en est une réduction de rapport $0{,}1$.',
            '1) Calcule les dimensions de la maquette.',
            '2) Calcule le volume de l’aquarium.',
            '3) Déduis-en le volume de la maquette avec le rapport.',
          ],
          lines: [
            '1) $5$ cm sur $3$ cm sur $4$ cm',
            '2) $50 \\times 30 \\times 40 = 60\\,000$ cm³',
            "3) $V' = 0{,}1^3 \\times 60\\,000 = 60$ cm³",
            'La maquette a un volume de 60 cm³.',
          ],
        },
        {
          kind: 'trap',
          ask: '« Rapport $3$ : un volume de $2$ L devient $3^2 \\times 2 = 18$ L. »',
          why: ['Non : un volume se multiplie par le cube du rapport.', '$3^3 \\times 2 = 27 \\times 2 = 54$ L.'],
        },
        {
          kind: 'type',
          ask: [
            'Une boule de pâte à modeler de $36$ cm³ est agrandie avec le rapport $2$.',
            'Quel est son nouveau volume, en cm³ ?',
          ],
          before: 'volume :',
          answer: 288,
          wrong: [
            { is: 72, why: 'Tu as multiplié le volume par le rapport : un volume se multiplie par son cube.' },
            { is: 144, why: 'Tu as multiplié par le carré du rapport : c’est pour les aires.' },
            { is: 216, why: 'Tu as multiplié par $3 \\times 2$ : le cube, c’est $2 \\times 2 \\times 2$.' },
          ],
          miss: 'Pas encore. Par quel nombre un volume est-il multiplié ?',
          ok: 'Le volume multiplié par le cube du rapport.',
          done: '$2^3 \\times 36 = 8 \\times 36 = 288$ cm³',
        },
      ],
    },
    {
      id: 'nature',
      name: 'Ce qui est gardé',
      title: 'Ce que l’homothétie conserve',
      cards: [
        {
          kind: 'rule',
          ask: 'Qu’est-ce qu’une homothétie conserve ?',
          body: [
            'Les angles, le parallélisme, la perpendicularité et la nature de la figure.',
            'Elle multiplie les longueurs par $k$ sans son signe, même si $k < 0$.',
          ],
          formula: "$\\widehat{A'} = \\widehat{A} \\qquad A'B' = |k| \\times AB$",
        },
        {
          kind: 'brevet',
          ask: [
            'Un pochoir a la forme d’un triangle $ABC$ rectangle en $A$, avec $AB = 6$ cm et $\\widehat{B} = 35^\\circ$. On lui applique une homothétie de rapport $-2$.',
            "1) Quelle est la nature du triangle image $A'B'C'$ ?",
            "2) Combien mesure l’angle $\\widehat{B'}$ ?",
            "3) Calcule $A'B'$.",
          ],
          lines: [
            "1) un triangle rectangle en $A'$",
            "2) $\\widehat{B'} = 35^\\circ$",
            "3) $A'B' = 2 \\times 6 = 12$ cm",
            'L’image est un triangle rectangle de mêmes angles, deux fois plus grand.',
          ],
        },
        {
          kind: 'trap',
          ask: '« Rapport $2$ : un angle de $50^\\circ$ devient $100^\\circ$. »',
          why: ['Non : une homothétie ne change pas les angles.', 'L’angle image mesure toujours $50^\\circ$.'],
        },
        {
          kind: 'pick',
          ask: 'L’image d’un carré par une homothétie de rapport $-3$ est…',
          options: [
            'un carré',
            'un rectangle qui n’est pas un carré',
            'un losange qui n’est pas un carré',
            'un trapèze',
          ],
          correct: 0,
          wrong: {
            1: 'Ses côtés sont tous multipliés par $3$ : ils restent égaux.',
            2: 'Ses angles droits sont conservés.',
            3: 'Le parallélisme est conservé : ses côtés opposés restent parallèles deux à deux.',
          },
          ok: 'Mêmes angles droits, côtés égaux : un carré trois fois plus grand.',
        },
      ],
    },
  ],
};
