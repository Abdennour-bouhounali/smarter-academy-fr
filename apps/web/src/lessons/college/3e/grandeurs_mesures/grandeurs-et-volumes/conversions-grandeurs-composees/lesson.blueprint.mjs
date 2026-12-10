/**
 * THE SPEC of lesson `conversions-grandeurs-composees` — its rules written ONCE.
 * `npm run lesson:build -- conversions-grandeurs-composees` compiles it into the knowledge sheets, the revision page,
 * the exercise bank (with `bank.blueprint.mjs`) and the GLUE of the flat lesson (`flat` part → index, routes, pack,
 * config, world/index.js, world/evidence.js, world/practice.js — scripts/lib/lessonGlue.mjs). Written by hand beside
 * it: `world/yard.js`, `world/places.js` (the road: the chapter's story, « Le centre aquatique » — the slide's radar,
 * the pump room, the tiling and the tank), `world/waves.js` (the quick questions). Own numbers; no money.
 * The keys follow the STORY: 🗝 vitesse (P1), 🗝 debit (P2), 🗝 puissance (P3).
 */
export default {
  id: 'conversions-grandeurs-composees',
  concept: {
    title: 'Convertir des vitesses, des débits et des volumes',
    subtitle: 'la même grandeur, dite dans une autre unité',
    text: 'Convertir une vitesse ou un débit, c’est changer l’unité de la mesure du haut et celle de la durée, puis refaire le quotient : 54 km/h, ce sont 54 kilomètres en une heure, soit 15 mètres à chaque seconde. Pour une aire ou un volume, on convertit le côté, puis on compte dans chaque direction : deux fois pour une aire, trois fois pour un volume.',
  },
  recall: {
    title: 'Une vitesse, un débit',
    subtitle: 'des quotients, et leur unité qui se lit « par »',
    formula: 'v = \\dfrac{d}{t} \\qquad D = \\dfrac{V}{t}',
    text: 'Une vitesse est une distance divisée par une durée ; un débit, un volume divisé par une durée. Une vitesse de 54 km/h signifie 54 kilomètres parcourus en une heure.',
    rule: {
      tag: 'À savoir',
      lines: ['$1$ km $= 1\\,000$ m ; $1$ m³ $= 1\\,000$ L.', '$1$ h $= 60$ min $= 3\\,600$ s.'],
    },
    example:
      'Une pompe verse $120$ L en $4$ min : son débit est $120 \\div 4 = 30$ L/min. En une heure, elle verse $30 \\times 60 = 1\\,800$ L.',
    task: {
      ask: 'Une nageuse parcourt $100$ m en $80$ s. Quelle est sa vitesse moyenne, en m/s ?',
      solution: ['La vitesse est la distance divisée par la durée.', '$100 \\div 80 = 1{,}25$ m/s.'],
    },
  },
  keys: [
    {
      id: 'vitesse',
      point: 'P1',
      kind: 'method',
      type: 'methodes',
      link: 'D’abord',
      card: { title: 'Des km/h aux m/s', subtitle: 'la distance en mètres, la durée en secondes' },
      sheet: {
        title: 'Convertir une vitesse entre kilomètres par heure et mètres par seconde',
        summary:
          'Une vitesse en km/h donne les kilomètres parcourus en une heure. Pour la dire en m/s, on écrit la distance en mètres ($1$ km $= 1\\,000$ m) et la durée en secondes ($1$ h $= 3\\,600$ s), puis on divise. Dans l’autre sens, on cherche la distance parcourue en une heure, en multipliant par $3\\,600$, puis on l’écrit en kilomètres. La vitesse ne change pas : seule son unité change. Un repère : $1$ m/s $= 3{,}6$ km/h.',
        rule: '54 \\text{ km/h} = \\dfrac{54\\,000 \\text{ m}}{3\\,600 \\text{ s}} = {{15 \\text{ m/s}}}',
        hook: 'Des mètres, des secondes, puis le quotient',
        example:
          '\\text{en } 1 \\text{ h} : 20 \\times 3\\,600 = 72\\,000 \\text{ m} \\quad\\longrightarrow\\quad 72 \\text{ km/h}',
        trap: 'Convertir la distance et oublier la durée, ou croire qu’une heure dure 60 secondes',
        exam: 'J’écris ce que la vitesse signifie, je convertis la distance puis la durée, et je calcule',
        chip: '54 \\text{ km/h} = {{15 \\text{ m/s}}}',
      },
      mistake: {
        title: 'Une durée oubliée',
        subtitle: 'un vélo roule à $36$ km/h',
        wrongText: '$36$ km $= 36\\,000$ m, donc $36$ km/h $= 36\\,000$ m/s.',
        why: 'Ces $36\\,000$ mètres sont parcourus en une heure, pas en une seconde : la durée n’a pas été convertie.',
        rightText: '$36\\,000$ m en $3\\,600$ s : $36\\,000 \\div 3\\,600 = 10$ m/s.',
      },
      example: {
        title: 'Le radar du toboggan',
        subtitle: 'le radar affiche $54$ km/h',
        formula: '\\dfrac{54\\,000 \\text{ m}}{3\\,600 \\text{ s}} = 15 \\text{ m/s}',
        text: '$54$ kilomètres en une heure, ce sont $54\\,000$ mètres en $3\\,600$ secondes. À chaque seconde, la descente avance de $15$ mètres.',
      },
      quiz: [
        {
          q: 'Pour convertir $72$ km/h en m/s, on calcule…',
          options: ['$72\\,000 \\div 3\\,600$', '$72\\,000 \\div 60$', '$72 \\times 3\\,600$'],
          why: '$72\\,000$ mètres en $3\\,600$ secondes.',
        },
        {
          q: '$10$ m/s, c’est…',
          options: ['$36$ km/h', '$600$ km/h', '$10\\,000$ km/h'],
          why: 'En une heure : $10 \\times 3\\,600 = 36\\,000$ m, soit $36$ km.',
        },
      ],
    },
    {
      id: 'debit',
      point: 'P2',
      kind: 'method',
      type: 'methodes',
      link: 'Ensuite',
      card: { title: 'Un débit, une autre unité', subtitle: 'le volume, puis la durée' },
      sheet: {
        title: 'Convertir un débit, par exemple des mètres cubes par heure en litres par minute',
        summary:
          'Un débit se convertit comme une vitesse. On convertit le volume : $1$ m³ $= 1\\,000$ L. On convertit la durée : $1$ h $= 60$ min, $1$ min $= 60$ s. Puis on refait le quotient. Vers une durée plus longue, le volume écoulé est plus grand : on multiplie. Vers une durée plus courte, on divise. Ainsi $9$ m³/h, ce sont $9\\,000$ L en $60$ min, soit $150$ L/min ; et $0{,}002$ m³/s, ce sont $2$ L/s, soit $120$ L/min.',
        rule: '9 \\text{ m}^3\\text{/h} = \\dfrac{9\\,000 \\text{ L}}{60 \\text{ min}} = {{150 \\text{ L/min}}}',
        hook: 'Le volume en litres, la durée en minutes, puis le quotient',
        example:
          '\\text{en } 1 \\text{ h} : 5 \\times 3\\,600 = 18\\,000 \\text{ L} \\quad\\longrightarrow\\quad 18 \\text{ m}^3\\text{/h}',
        trap: 'Multiplier quand la durée devient plus courte, ou oublier de convertir le volume',
        exam: 'Je convertis le volume, puis la durée, et j’écris le quotient avec ses unités',
        chip: '9 \\text{ m}^3\\text{/h} = {{150 \\text{ L/min}}}',
      },
      mistake: {
        title: 'Un débit qui grossit',
        subtitle: 'une pompe a un débit de $600$ L/min',
        wrongText: 'En L/s : $600 \\times 60 = 36\\,000$ L/s.',
        why: 'En une seconde, il s’écoule moins qu’en une minute : le débit en L/s ne peut pas être plus grand.',
        rightText: '$600$ L en $60$ s : $600 \\div 60 = 10$ L/s.',
      },
      example: {
        title: 'La salle des pompes',
        subtitle: 'un cadran indique $9$ m³/h',
        formula: '\\dfrac{9\\,000 \\text{ L}}{60 \\text{ min}} = 150 \\text{ L/min}',
        text: '$9$ mètres cubes, ce sont $9\\,000$ litres ; une heure dure $60$ minutes. À chaque minute, la pompe verse $150$ litres.',
      },
      quiz: [
        {
          q: '$3$ L/s, c’est…',
          options: ['$180$ L/min', '$20$ L/min', '$300$ L/min'],
          why: 'En une minute : $3 \\times 60 = 180$ L.',
        },
        {
          q: '$12$ m³/h, c’est…',
          options: ['$200$ L/min', '$12\\,000$ L/min', '$720$ L/min'],
          why: '$12\\,000$ L en $60$ min : $12\\,000 \\div 60 = 200$.',
        },
      ],
    },
    {
      id: 'puissance',
      point: 'P3',
      kind: 'relationship',
      type: 'formules',
      link: 'Et pour finir',
      card: { title: 'Aires et volumes', subtitle: 'une puissance de 10 par direction' },
      sheet: {
        title: 'Convertir des unités d’aire et de volume à l’aide des puissances de 10',
        summary:
          'Dans un mètre, il y a $10^2$ centimètres. Un mètre carré est un carré d’un mètre de côté : il contient $10^2 \\times 10^2 = 10^4$ centimètres carrés. Un mètre cube contient $10^2 \\times 10^2 \\times 10^2 = 10^6$ centimètres cubes. Le litre est le décimètre cube : $1$ m³ $= 10^3$ L. Vers une unité plus petite, on multiplie par la puissance de $10$ ; vers une unité plus grande, on divise.',
        rule: '1 \\text{ m}^2 = {{10^4}} \\text{ cm}^2 \\qquad 1 \\text{ m}^3 = {{10^6}} \\text{ cm}^3 = {{10^3}} \\text{ L}',
        hook: 'Le côté d’abord, puis une fois par direction',
        example: '3 \\text{ m}^2 = 3 \\times 10^4 \\text{ cm}^2 = 30\\,000 \\text{ cm}^2',
        trap: 'Convertir une aire ou un volume comme une longueur',
        exam: 'J’écris l’égalité entre les deux unités avec une puissance de 10, puis je multiplie ou je divise',
        chip: '1 \\text{ m}^3 = {{10^6}} \\text{ cm}^3',
      },
      mistake: {
        title: 'Une aire prise pour une longueur',
        subtitle: 'un sol de $3$ m²',
        wrongText: '$1$ m $= 100$ cm, donc $3$ m² $= 300$ cm².',
        why: '$300$ cm², c’est une bande de $3$ m sur $1$ cm : le sol est bien plus grand.',
        rightText: '$1$ m² $= 100 \\times 100 = 10^4$ cm², donc $3$ m² $= 30\\,000$ cm².',
      },
      example: {
        title: 'Le carrelage et la cuve',
        subtitle: 'un sol de $3$ m², une cuve de $5$ m³',
        formula: '3 \\text{ m}^2 = 3 \\times 10^4 \\text{ cm}^2 \\qquad 5 \\text{ m}^3 = 5 \\times 10^3 \\text{ L}',
        text: 'Le carreleur compte $30\\,000$ cm² à couvrir. La cuve contient $5\\,000$ litres.',
      },
      quiz: [
        {
          q: '$1$ m³, c’est…',
          options: ['$10^6$ cm³', '$10^2$ cm³', '$10^3$ cm³'],
          why: 'Trois directions : $10^2 \\times 10^2 \\times 10^2$.',
        },
        {
          q: 'Pour convertir $400$ cm² en m², on…',
          options: ['divise par $10^4$', 'multiplie par $10^4$', 'divise par $10^2$'],
          why: 'Le m² est la plus grande unité : il en faut moins.',
        },
      ],
    },
  ],
  takeaway: {
    subtitle: 'la mesure du haut, la durée, le quotient ; une puissance de 10 par direction',
    text: 'Pour convertir une vitesse ou un débit, je convertis la distance ou le volume, puis la durée, et je refais le quotient. Pour une aire ou un volume, je regarde le côté et je compte une fois par direction : deux pour une aire, trois pour un volume.',
    note: 'Deux repères utiles : 1 m/s = 3,6 km/h, et 1 m³ = 1\u202f000 L.',
  },
  revision: {
    examples: [
      {
        tag: 'Des km/h aux m/s',
        lines: [
          '$90$ km/h : $90\\,000$ m en $3\\,600$ s.',
          '$90\\,000 \\div 3\\,600 = 25$ m/s.',
          'À chaque seconde, $25$ mètres.',
        ],
      },
      {
        tag: 'Des m/s aux km/h',
        lines: [
          '$5$ m/s : en $1$ h, $5 \\times 3\\,600 = 18\\,000$ m.',
          '$18\\,000$ m $= 18$ km.',
          '$5$ m/s $= 18$ km/h.',
        ],
      },
      {
        tag: 'Un débit',
        lines: ['$6$ m³/h : $6\\,000$ L en $60$ min.', '$6\\,000 \\div 60 = 100$ L/min.', 'Le volume, puis la durée.'],
      },
      {
        tag: 'Aires et volumes',
        lines: [
          '$1$ m² $= 10^4$ cm² : $2$ m² $= 20\\,000$ cm².',
          '$1$ m³ $= 10^6$ cm³ $= 10^3$ L.',
          '$500$ cm² $= 500 \\div 10^4 = 0{,}05$ m².',
        ],
      },
    ],
    exercises: [
      {
        title: 'Le scooter',
        level: 1,
        ask: 'Un scooter roule à $36$ km/h. Convertis cette vitesse en m/s.',
        solution: ['$36$ km $= 36\\,000$ m ; $1$ h $= 3\\,600$ s.', '$36\\,000 \\div 3\\,600 = 10$ m/s.'],
      },
      {
        title: 'Le sprinteur',
        level: 1,
        ask: 'Un sprinteur court à $10$ m/s. Convertis cette vitesse en km/h.',
        solution: ['En $1$ h : $10 \\times 3\\,600 = 36\\,000$ m.', '$36\\,000$ m $= 36$ km : $36$ km/h.'],
      },
      {
        title: 'Le robinet',
        level: 2,
        ask: 'Un robinet a un débit de $0{,}2$ L/s. Convertis ce débit en L/min.',
        solution: ['En $1$ min : $0{,}2 \\times 60$.', '$12$ L/min.'],
      },
      {
        title: 'La pompe',
        level: 3,
        ask: 'Une pompe a un débit de $24$ m³/h. Convertis ce débit en L/min.',
        solution: ['$24$ m³ $= 24\\,000$ L ; $1$ h $= 60$ min.', '$24\\,000 \\div 60 = 400$ L/min.'],
      },
      {
        title: 'L’aquarium',
        level: 4,
        ask: 'Un aquarium a un volume de $0{,}25$ m³. Combien de litres contient-il ? Combien de cm³ ?',
        solution: ['$1$ m³ $= 10^3$ L : $0{,}25 \\times 1\\,000 = 250$ L.', '$1$ m³ $= 10^6$ cm³ : $250\\,000$ cm³.'],
      },
      {
        title: 'La fuite',
        level: 5,
        ask: 'Une fuite laisse échapper $2$ cm³ d’eau par seconde. Quel volume, en litres, est perdu en une heure ?',
        solution: [
          'En $1$ h : $2 \\times 3\\,600 = 7\\,200$ cm³.',
          '$1$ L $= 1$ dm³ $= 10^3$ cm³ : $7\\,200 \\div 1\\,000 = 7{,}2$ L.',
        ],
      },
    ],
    brevet:
      'on écrit ce que la grandeur signifie (tant de kilomètres en une heure), on convertit chaque mesure en indiquant l’égalité utilisée, on calcule, puis on donne le résultat avec sa nouvelle unité.',
    next: 'Pour revoir tout le chapitre : le « Résumé du chapitre », sur l’écran du chapitre.',
  },
  flat: {
    // « Le monde réglable »: the chapter's story, « Le centre aquatique » — the opening day (its road:
    // world/places.js — the slide's radar, the pump room, the tiling and the tank). He WALKS.
    world: 'tunable-world',
    worldName: 'Le centre aquatique',
    emoji: '🏊',
    minutes: 45,
    description:
      'Convertir une vitesse entre km/h et m/s ; convertir un débit, par exemple des m³/h en L/min ; convertir une aire ou un volume à l’aide des puissances de 10.',
    exclude: [
      'Le calcul d’une vitesse ou d’un débit (leçon précédente)',
      'Les grandeurs produits comme l’énergie (4e)',
    ],
    modules: {
      warm: {
        desc: 'Six questions éclair : une durée, une longueur ou une contenance, une puissance de 10.',
      },
      vitesse: {
        slug: 'le-radar-du-toboggan',
        title: 'Le radar du toboggan',
        desc: 'Le radar affiche des km/h, le chronomètre des m/s : la distance, la durée, puis la vitesse.',
        action: 'Je convertis une vitesse',
        minutes: 12,
      },
      debit: {
        slug: 'la-salle-des-pompes',
        title: 'La salle des pompes',
        desc: 'Des L/s, des L/min, des m³/h : le volume, la durée, et le même débit dans une autre unité.',
        action: 'Je convertis un débit',
        minutes: 12,
      },
      puissance: {
        slug: 'le-carrelage-et-la-cuve',
        title: 'Le carrelage et la cuve',
        desc: 'Une aire en cm², un volume en litres : le côté, puis une puissance de 10 par direction.',
        action: 'Je convertis une aire ou un volume',
        minutes: 8,
      },
      fiche: {
        desc: 'Les vitesses, les débits, les aires et les volumes dans une autre unité : un exemple, les pièges, les mots.',
      },
      problem: {
        desc: 'Le jour d’ouverture, comme au brevet : une vitesse, un débit, un carrelage à convertir.',
      },
    },
    practice: {
      nodes: [
        {
          key: 'vitesse',
          levels: [
            [1, 'kmh'],
            [1.1, 'kmh', 'ms'],
          ],
          names: ['Course : des km/h aux m/s', 'Course : dans les deux sens'],
          edge: 'Les vitesses',
        },
        {
          key: 'debit',
          levels: [
            [1.1, 'minute'],
            [1.15, 'minute', 'cube'],
          ],
          names: ['Course : la durée change', 'Course : des m³/h aux L/min'],
          edge: 'Les débits',
        },
        {
          key: 'puissance',
          levels: [[1.1, 'aire', 'volume']],
          names: ['Course : les puissances de 10'],
          edge: 'Aires et volumes',
        },
      ],
      summary: {
        levels: [
          [1.15, ['kmh', { key: 'vitesse' }], ['minute', { key: 'debit' }], ['aire', { key: 'puissance' }]],
          [1.3, ['ms', { key: 'vitesse' }], ['cube', { key: 'debit' }], ['volume', { key: 'puissance' }]],
        ],
        names: ['Course : tout le centre', 'Course : au rythme du brevet'],
        title: 'Défi du brevet',
        text: 'Les trois clés mêlées, plus vite : la révision avant le brevet.',
        edge: 'Le jour d’ouverture',
      },
      notes: {
        vitesse: 'Des km/h aux m/s : des mètres, des secondes, puis le quotient. 1 m/s = 3,6 km/h.',
        debit: 'Le volume, puis la durée : 1 m³ = 1\u202f000 L, 1 h = 60 min = 3\u202f600 s.',
        puissance: 'Une puissance de 10 par direction : deux pour une aire, trois pour un volume.',
      },
    },
  },
};
