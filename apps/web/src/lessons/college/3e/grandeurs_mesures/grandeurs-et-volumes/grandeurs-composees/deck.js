/**
 * « Révision » of lesson `grandeurs-composees` — its OWN deck (features/revision/deck.js; REVISION_PAGE.md §4): three
 * stops, one per idea of the lesson, each in the same rhythm — the rule, a subject as on the brevet, a trap, « à
 * toi ». Hand-written: contexts and numbers of its own (a conveyor belt, a garden sprinkler, a hiker, a coach trip, a
 * honey jar — none is the world's, none the bank's, none a textbook's). Every number is re-computed by `deck.test.js`
 * of this folder.
 */
export const DECK = {
  stops: [
    {
      id: 'composee',
      name: 'Le quotient',
      title: 'Une grandeur composée : une mesure divisée par une autre',
      cards: [
        {
          kind: 'rule',
          ask: 'Comment calcule-t-on une vitesse, un débit, une masse volumique ?',
          body: [
            'On divise une mesure par une autre : c’est la quantité pour UNE unité.',
            'Son unité s’écrit comme le calcul et se lit « par » : m/s, L/min, kg/L.',
          ],
          formula: '$v = \\dfrac{d}{t} \\quad D = \\dfrac{V}{t} \\quad \\rho = \\dfrac{m}{V}$',
        },
        {
          kind: 'brevet',
          ask: [
            'Un tapis roulant d’entrepôt transporte un colis sur $42$ m en $35$ s. Un bocal de $3$ L de miel a une masse de $4{,}2$ kg.',
            '1) Calcule la vitesse du tapis.',
            '2) Calcule la masse volumique du miel.',
            '3) Un litre de miel est-il plus lourd qu’un litre d’eau ($1$ kg/L) ?',
          ],
          lines: [
            '1) $v = \\dfrac{42 \\text{ m}}{35 \\text{ s}} = 1{,}2$ m/s',
            '2) $\\rho = \\dfrac{4{,}2 \\text{ kg}}{3 \\text{ L}} = 1{,}4$ kg/L',
            '3) $1{,}4 > 1$ : oui, plus lourd',
            'Le tapis avance de 1,2 m chaque seconde ; un litre de miel pèse 1,4 kg.',
          ],
        },
        {
          kind: 'trap',
          ask: '« Le tapis : $35 \\div 42 \\approx 0{,}83$ m/s. »',
          why: [
            'Non : $35 \\div 42$, ce sont des secondes pour UN mètre, en s/m.',
            'Une vitesse divise la distance par la durée : $42 \\div 35 = 1{,}2$ m/s.',
          ],
        },
        {
          kind: 'type',
          ask: ['Une fontaine remplit un seau de $26$ L en $4$ min.', 'Quel est son débit, en L/min ?'],
          before: 'débit :',
          answer: 6.5,
          wrong: [
            { is: 104, why: 'Tu as multiplié : un débit est un quotient, des litres divisés par des minutes.' },
            { is: 22, why: 'Tu as retiré les minutes des litres : ces deux mesures ne se soustraient pas.' },
            { is: 30, why: 'Tu as ajouté des litres et des minutes : ces deux mesures ne s’ajoutent pas.' },
          ],
          miss: 'Pas encore. Partage les litres entre les minutes.',
          ok: 'Le volume divisé par la durée : des litres par minute.',
          done: '$D = \\dfrac{26 \\text{ L}}{4 \\text{ min}} = 6{,}5$ L/min',
        },
      ],
    },
    {
      id: 'mesure',
      name: 'La mesure',
      title: 'Retrouver une distance, un volume, une durée',
      cards: [
        {
          kind: 'rule',
          ask: 'Une vitesse ou un débit connu : comment retrouver une mesure ?',
          body: [
            'Pour une distance ou un volume : je répète la quantité d’une unité, je multiplie par la durée.',
            'Pour une durée : je cherche combien de fois elle tient, je divise.',
          ],
          formula: '$V = D \\times t \\quad t = \\dfrac{V}{D}$',
        },
        {
          kind: 'brevet',
          ask: [
            'Un arroseur de jardin a un débit de $14$ L/min.',
            '1) Quel volume verse-t-il en $25$ min ?',
            '2) Combien de minutes pour vider une cuve de $266$ L ?',
            '3) Une cuve de $300$ L suffit-elle pour arroser $25$ min ?',
          ],
          lines: [
            '1) $V = 14 \\times 25 = 350$ L',
            '2) $t = 266 \\div 14 = 19$ min',
            '3) $350 > 300$ : non',
            'La cuve de 300 L ne suffit pas : il manque 50 L.',
          ],
        },
        {
          kind: 'trap',
          ask: '« 2 h à $4$ km/h puis 1 h à $7$ km/h : la vitesse moyenne est $(4 + 7) \\div 2 = 5{,}5$ km/h. »',
          why: [
            'Non : la première partie dure plus longtemps que la seconde.',
            'Distance totale $8 + 7 = 15$ km, durée totale 3 h : $15 \\div 3 = 5$ km/h.',
          ],
        },
        {
          kind: 'type',
          ask: ['Un car roule à $64$ km/h pendant $2{,}5$ h.', 'Quelle distance parcourt-il, en km ?'],
          before: 'distance :',
          answer: 160,
          wrong: [
            { is: 25.6, why: 'Tu as divisé : pour une distance, on répète la vitesse.' },
            { is: 66.5, why: 'Tu as ajouté une vitesse et une durée : elles ne s’ajoutent pas.' },
            { is: 128, why: 'Tu as compté 2 h seulement : la demi-heure compte aussi.' },
          ],
          miss: 'Pas encore. Combien de kilomètres à chaque heure, et pendant combien d’heures ?',
          ok: 'La vitesse répétée autant de fois qu’il y a d’heures.',
          done: '$d = 64 \\times 2{,}5 = 160$ km',
        },
      ],
    },
    {
      id: 'unites',
      name: 'Les unités',
      title: 'Les unités vérifient le calcul',
      cards: [
        {
          kind: 'rule',
          ask: 'Comment savoir si un calcul est cohérent ?',
          body: [
            'Les unités se multiplient, se divisent et se simplifient comme des nombres.',
            'Celle qui reste doit être celle de la grandeur cherchée.',
          ],
          formula:
            '$\\text{km} \\div \\dfrac{\\text{km}}{\\text{h}} = \\text{km} \\times \\dfrac{\\text{h}}{\\text{km}} = \\text{h}$',
        },
        {
          kind: 'brevet',
          ask: [
            'Un car doit parcourir $540$ km à $90$ km/h. Pour la durée, Léo écrit $540 \\times 90$.',
            '1) Quelle est l’unité de son résultat ?',
            '2) Ce calcul peut-il donner une durée ?',
            '3) Écris le bon calcul et conclus.',
          ],
          lines: [
            '1) $\\text{km} \\times \\dfrac{\\text{km}}{\\text{h}} = \\dfrac{\\text{km}^2}{\\text{h}}$',
            '2) Non : une durée s’exprime en h, en min ou en s',
            '3) $540 \\div 90 = 6$ h',
            'Le trajet dure 6 heures.',
          ],
        },
        {
          kind: 'trap',
          ask: '« $3$ h $15$ min $= 3{,}15$ h. »',
          why: [
            'Non : une heure compte 60 minutes, pas 100.',
            '$15$ min, c’est un quart d’heure : $3$ h $15$ min $= 3{,}25$ h.',
          ],
        },
        {
          kind: 'pick',
          ask: 'Quelle est l’unité de $2{,}5$ kg/L $\\times$ $8$ L ?',
          options: ['kg', 'L', 'kg/L', 'kg·L'],
          correct: 0,
          wrong: {
            1: 'Le L de 8 L s’annule avec le L du bas : il ne reste pas des litres.',
            2: 'Le L du bas s’annule avec le L de 8 L : il ne reste que des kilogrammes.',
            3: 'Les litres sont un en haut, un en bas : ils s’annulent au lieu de se multiplier.',
          },
          ok: 'Les litres s’annulent : le résultat est une masse, $20$ kg.',
        },
      ],
    },
  ],
};
