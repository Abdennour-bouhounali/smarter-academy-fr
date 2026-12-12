/**
 * « Révision » of lesson `volume-boule-et-assemblages` — its OWN deck (features/revision/deck.js; REVISION_PAGE.md §4):
 * four stops, one per idea of the lesson, each in the same rhythm — the rule, a subject as on the brevet, a trap,
 * « à toi ». Hand-written: contexts and numbers of its own (a glass marble, a rainwater tank, a cardboard rocket, a
 * candle holder — none is the world's chocolate workshop, none the bank's, none a textbook's). Every number is
 * re-computed by `deck.test.js` of this folder.
 */
export const DECK = {
  stops: [
    {
      id: 'boule',
      name: 'La boule',
      title: 'Le volume d’une boule',
      cards: [
        {
          kind: 'rule',
          ask: 'Quel est le volume d’une boule de rayon $r$ ?',
          body: [
            'Le rayon est élevé au cube : un volume se mesure avec trois longueurs.',
            'Si l’on donne le diamètre, on le divise d’abord par $2$.',
          ],
          formula: '$V = \\frac{4}{3} \\times \\pi \\times r^3$',
        },
        {
          kind: 'brevet',
          ask: [
            'Une bille de verre a un diamètre de $4{,}2$ cm.',
            '1) Quel est son rayon ?',
            '2) Calcule son volume exact.',
            '3) Donne son volume arrondi au cm³.',
          ],
          lines: [
            '1) $r = 4{,}2 \\div 2 = 2{,}1$ cm',
            '2) $V = \\frac{4}{3} \\times \\pi \\times 2{,}1^3 = 12{,}348\\pi$ cm³',
            '3) $12{,}348\\pi \\approx 39$ cm³',
            'La bille a un volume d’environ 39 cm³.',
          ],
        },
        {
          kind: 'trap',
          ask: '« Une boule de rayon $5$ cm : $V = \\frac{4}{3} \\times \\pi \\times 5^2$. »',
          why: [
            'Non : le rayon est au carré, comme pour une aire.',
            'Un volume demande le cube : $\\frac{4}{3} \\times \\pi \\times 5^3$.',
          ],
        },
        {
          kind: 'pick',
          ask: 'Une boule a un diamètre de $8$ cm. Son volume exact est…',
          options: [
            '$\\frac{256}{3}\\pi$ cm³',
            '$\\frac{2\\,048}{3}\\pi$ cm³',
            '$\\frac{64}{3}\\pi$ cm³',
            '$64\\pi$ cm³',
          ],
          correct: 0,
          wrong: {
            1: 'Tu as pris le diamètre pour le rayon.',
            2: 'Tu as mis le rayon au carré, pas au cube.',
            3: 'Tu as oublié de multiplier par quatre tiers.',
          },
          ok: 'Le rayon vaut 4 cm, et $\\frac{4}{3} \\times 4^3 = \\frac{256}{3}$.',
        },
      ],
    },
    {
      id: 'exacte',
      name: 'Exacte',
      title: 'Valeur exacte, valeur approchée',
      cards: [
        {
          kind: 'rule',
          ask: 'Comment donner un volume rond, exact puis approché ?',
          body: [
            'La valeur exacte garde $\\pi$ : on calcule le reste et on l’écrit devant $\\pi$.',
            'On arrondit une seule fois, à la fin, avec la touche $\\pi$.',
          ],
          formula: '$28\\pi \\approx 87{,}96$',
        },
        {
          kind: 'brevet',
          ask: [
            'Une cuve d’eau de pluie est un cylindre de rayon $2$ m et de hauteur $7$ m.',
            '1) Calcule son volume exact.',
            '2) Donne son volume arrondi au m³.',
            '3) Lucas remplace $\\pi$ par $3$. Trouve-t-il le même arrondi ?',
          ],
          lines: [
            '1) $V = \\pi \\times 2^2 \\times 7 = 28\\pi$ m³',
            '2) $28\\pi = 87{,}96\\ldots$, soit environ $88$ m³',
            '3) $28 \\times 3 = 84$ : non, il a arrondi $\\pi$ trop tôt.',
            'La cuve contient environ 88 m³.',
          ],
        },
        {
          kind: 'trap',
          ask: '« La calculatrice affiche $12\\pi = 37{,}699\\ldots$, donc au m³, $37$. »',
          why: [
            'Non : le chiffre des dixièmes, $6$, n’a pas été regardé.',
            'Arrondir n’est pas couper : $12\\pi \\approx 38$.',
          ],
        },
        {
          kind: 'pick',
          ask: '$17\\pi$ arrondi au dixième, c’est…',
          options: ['$53{,}4$', '$53{,}5$', '$53$', '$51$'],
          correct: 0,
          wrong: {
            1: 'Le chiffre des centièmes est $0$ : on n’arrondit pas au-dessus.',
            2: 'C’est l’arrondi à l’unité, pas au dixième.',
            3: 'Tu as remplacé $\\pi$ par $3$.',
          },
          ok: '$17\\pi = 53{,}407\\ldots$ : au dixième, $53{,}4$.',
        },
      ],
    },
    {
      id: 'decomposer',
      name: 'Décomposer',
      title: 'Décomposer en solides connus',
      cards: [
        {
          kind: 'rule',
          ask: 'Comment calculer le volume d’un objet fait de plusieurs formes ?',
          body: [
            'On le coupe aux jonctions, là où la forme du côté change.',
            'Chaque morceau se reconnaît à ses faces : deux disques face à face, un disque et une pointe…',
          ],
          formula: '$\\text{objet} = \\text{solide} + \\text{solide} + \\ldots$',
        },
        {
          kind: 'brevet',
          ask: [
            'Une fusée en carton : un tube dont les deux bouts sont des disques de rayon $4$ cm, et une pointe posée sur le disque du haut.',
            '1) En combien de solides se décompose-t-elle ?',
            '2) Nomme chaque solide.',
            '3) Quel est le rayon de la pointe ? Justifie.',
          ],
          lines: [
            '1) Deux solides.',
            '2) Le tube est un cylindre, la pointe un cône.',
            '3) La pointe est posée sur le disque du haut : son rayon est $4$ cm.',
            'La fusée est un cylindre surmonté d’un cône de même rayon.',
          ],
        },
        {
          kind: 'trap',
          ask: '« Un abat-jour a deux disques et un côté droit : c’est un cylindre. »',
          why: ['Non : ses deux disques n’ont pas le même rayon.', 'C’est un cône dont on a coupé la pointe.'],
        },
        {
          kind: 'pick',
          ask: 'Un crayon bien taillé : un cylindre, et au bout…',
          options: ['un cône', 'une pyramide', 'une demi-boule', 'un cylindre'],
          correct: 0,
          wrong: {
            1: 'Une pyramide a une base polygonale, pas un disque.',
            2: 'Une demi-boule est arrondie : la mine finit en pointe.',
            3: 'Un cylindre a deux disques : la mine n’en a qu’un.',
          },
          ok: 'Un disque et une pointe : un cône.',
        },
      ],
    },
    {
      id: 'assemblage',
      name: 'Plus ou moins',
      title: 'Assembler, évider',
      cards: [
        {
          kind: 'rule',
          ask: 'Faut-il ajouter ou retrancher les volumes ?',
          body: [
            'Des parties pleines assemblées : on ajoute leurs volumes.',
            'Un creux : on retranche son volume du solide plein.',
          ],
          formula: '$V_{\\text{évidé}} = V_{\\text{plein}} - V_{\\text{creux}}$',
        },
        {
          kind: 'brevet',
          ask: [
            'Un bougeoir est un cylindre de rayon $5$ cm et de hauteur $6$ cm, creusé d’un cylindre de rayon $2$ cm et de hauteur $3$ cm.',
            '1) Faut-il ajouter ou retrancher ? Justifie.',
            '2) Calcule le volume exact de cire.',
            '3) Arrondis-le au cm³.',
          ],
          lines: [
            '1) Le creux n’est pas en cire : on retranche.',
            '2) $\\pi \\times 5^2 \\times 6 - \\pi \\times 2^2 \\times 3 = 150\\pi - 12\\pi = 138\\pi$ cm³',
            '3) $138\\pi \\approx 434$ cm³',
            'Le bougeoir contient environ 434 cm³ de cire.',
          ],
        },
        {
          kind: 'trap',
          ask: '« Une boîte de $1\\,000$ cm³ contient une boule de $\\frac{500}{3}\\pi$ cm³. L’air : $1\\,000 + \\frac{500}{3}\\pi$. »',
          why: ['Non : l’air, c’est la boîte sans la boule.', 'On retranche : $1\\,000 - \\frac{500}{3}\\pi$.'],
        },
        {
          kind: 'pick',
          ask: 'Un cône de $20\\pi$ cm³ posé sur un cylindre de $60\\pi$ cm³. Le volume de l’objet ?',
          options: ['$80\\pi$ cm³', '$40\\pi$ cm³', '$1\\,200\\pi$ cm³', '$60\\pi$ cm³'],
          correct: 0,
          wrong: {
            1: 'Le cône est plein : on l’ajoute, on ne le retranche pas.',
            2: 'On ne multiplie pas deux volumes.',
            3: 'Tu as oublié le cône posé dessus.',
          },
          ok: 'Deux parties pleines : $60\\pi + 20\\pi$.',
        },
      ],
    },
  ],
};
