/**
 * « Révision » of lesson `conversions-grandeurs-composees` — its OWN deck (features/revision/deck.js; REVISION_PAGE.md
 * §4): three stops, one per idea of the lesson, each in the same rhythm — the rule, a subject as on the brevet, a trap,
 * « à toi ». Hand-written: contexts and numbers of its own (a tram, a cyclist, a garden's sprinkler, a fountain, an
 * aquarium — none is the world's, none the bank's, none a textbook's). Every number is re-computed by `deck.test.js`
 * of this folder.
 */
export const DECK = {
  stops: [
    {
      id: 'vitesse',
      name: 'km/h et m/s',
      title: 'Des km/h aux m/s',
      cards: [
        {
          kind: 'rule',
          ask: 'Comment écrire une vitesse en km/h en m/s ?',
          body: [
            'La vitesse en km/h donne les kilomètres d’une heure : je les écris en mètres.',
            'Une heure dure $3\\,600$ s : je divise par $3\\,600$. Dans l’autre sens, je multiplie par $3{,}6$.',
          ],
          formula: '$v \\text{ km/h} = \\dfrac{v \\times 1\\,000 \\text{ m}}{3\\,600 \\text{ s}}$',
        },
        {
          kind: 'brevet',
          ask: [
            'Un tramway roule à la vitesse constante de $25{,}2$ km/h.',
            '1) Quelle distance, en mètres, parcourt-il en une heure ?',
            '2) Combien de secondes une heure dure-t-elle ?',
            '3) Calcule sa vitesse en m/s.',
          ],
          lines: [
            '1) $25{,}2 \\text{ km} = 25\\,200 \\text{ m}$',
            '2) $1 \\text{ h} = 60 \\times 60 = 3\\,600 \\text{ s}$',
            '3) $25\\,200 \\div 3\\,600 = 7$',
            'Le tramway roule à $7$ m/s.',
          ],
        },
        {
          kind: 'trap',
          ask: '« $126$ km/h $= 126\\,000 \\div 60 = 2\\,100$ m/s. »',
          why: [
            'Non : une heure ne dure pas $60$ s, mais $3\\,600$ s.',
            '$126\\,000 \\div 3\\,600 = 35$ : la voiture roule à $35$ m/s.',
          ],
        },
        {
          kind: 'type',
          ask: ['Une cycliste roule à $5{,}5$ m/s.', 'Quelle est sa vitesse en km/h ?'],
          before: 'vitesse en km/h :',
          answer: 19.8,
          wrong: [
            { is: 19800, why: 'Ce sont les mètres d’une heure : il reste à les écrire en kilomètres.' },
            { is: 330, why: 'Tu as compté une minute : une heure dure $3\\,600$ s.' },
          ],
          miss: 'Pas encore. Compte les mètres d’une heure, puis écris-les en kilomètres.',
          ok: 'Des m/s vers les km/h : fois $3{,}6$.',
          done: '$5{,}5 \\times 3\\,600 = 19\\,800$ m en une heure, soit $19{,}8$ km/h',
        },
      ],
    },
    {
      id: 'debit',
      name: 'Un débit',
      title: 'Un débit dans une autre unité',
      cards: [
        {
          kind: 'rule',
          ask: 'Comment écrire un débit dans une autre unité ?',
          body: [
            'Je convertis le volume ($1$ m³ $= 1\\,000$ L), puis la durée ($1$ h $= 60$ min, $1$ min $= 60$ s).',
            'Vers une durée plus courte, il coule moins : je divise. Plus longue : je multiplie.',
          ],
          formula: '$1 \\text{ m}^3/\\text{h} = \\dfrac{1\\,000 \\text{ L}}{60 \\text{ min}}$',
        },
        {
          kind: 'brevet',
          ask: [
            'L’arrosage d’un jardin débite $1{,}8$ m³ d’eau par heure.',
            '1) Exprime ce débit en litres par heure.',
            '2) Exprime-le en litres par minute.',
            '3) Exprime-le en litres par seconde.',
          ],
          lines: [
            '1) $1{,}8 \\text{ m}^3 = 1\\,800 \\text{ L}$ : $1\\,800$ L/h',
            '2) $1\\,800 \\div 60 = 30$ : $30$ L/min',
            '3) $30 \\div 60 = 0{,}5$ : $0{,}5$ L/s',
            'L’arrosage débite un demi-litre par seconde.',
          ],
        },
        {
          kind: 'trap',
          ask: '« $2{,}4$ m³/h $= 2\\,400$ L/min. »',
          why: [
            'Non : le volume est converti, mais la durée est oubliée.',
            '$2\\,400$ L en une heure, soit $2\\,400 \\div 60 = 40$ L/min.',
          ],
        },
        {
          kind: 'type',
          ask: ['Une fontaine débite $0{,}25$ L/s.', 'Combien de litres coulent en une minute ?'],
          before: 'litres en une minute :',
          answer: 15,
          wrong: [
            { is: 25, why: 'Une minute dure $60$ s, pas $100$.' },
            { is: 250, why: 'Les litres restent des litres : seule la durée change.' },
          ],
          miss: 'Pas encore. Une minute, c’est soixante secondes de cette fontaine.',
          ok: 'Vers une durée plus longue, il coule plus : je multiplie.',
          done: '$0{,}25 \\times 60 = 15$ : $15$ L/min',
        },
      ],
    },
    {
      id: 'puissance',
      name: 'Aires et volumes',
      title: 'L’exposant d’une aire et d’un volume',
      cards: [
        {
          kind: 'rule',
          ask: 'Comment convertir une aire ou un volume ?',
          body: [
            'Je prends l’exposant de la longueur : $1$ m $= 10^2$ cm.',
            'Fois $2$ pour une aire, fois $3$ pour un volume. Et $1$ L $= 1$ dm³.',
          ],
          formula: '$1 \\text{ m}^2 = 10^4 \\text{ cm}^2 \\qquad 1 \\text{ m}^3 = 10^6 \\text{ cm}^3$',
        },
        {
          kind: 'brevet',
          ask: [
            'Un aquarium a un volume de $0{,}084$ m³.',
            '1) Exprime ce volume en dm³.',
            '2) Combien de litres d’eau peut-il contenir ?',
            '3) Exprime son volume en cm³.',
          ],
          lines: [
            '1) $1 \\text{ m}^3 = 10^3 \\text{ dm}^3$ : $0{,}084 \\times 1\\,000 = 84$ dm³',
            '2) $1 \\text{ dm}^3 = 1 \\text{ L}$ : $84$ L',
            '3) $1 \\text{ dm}^3 = 10^3 \\text{ cm}^3$ : $84 \\times 1\\,000 = 84\\,000$ cm³',
            'L’aquarium contient $84$ litres.',
          ],
        },
        {
          kind: 'trap',
          ask: '« $3$ m² $= 300$ cm². »',
          why: [
            'Non : c’est une longueur qu’on multiplie par $10^2$.',
            'Une aire a deux directions : $3 \\times 10^4 = 30\\,000$ cm².',
          ],
        },
        {
          kind: 'pick',
          ask: 'Combien de centimètres cubes dans un décimètre cube ?',
          options: ['$10$ cm³', '$100$ cm³', '$1\\,000$ cm³', '$10\\,000$ cm³'],
          correct: 2,
          wrong: {
            0: 'C’est le rapport des longueurs : un volume a trois directions.',
            1: 'C’est le rapport des aires : un volume a trois directions.',
            3: 'Un décimètre ne fait que $10$ cm : trois fois l’exposant $1$.',
          },
          ok: '$10 \\times 10 \\times 10$ : trois directions.',
        },
      ],
    },
  ],
};
