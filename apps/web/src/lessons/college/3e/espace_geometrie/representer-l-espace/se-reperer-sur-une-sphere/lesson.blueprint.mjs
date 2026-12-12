/**
 * THE SPEC of lesson `se-reperer-sur-une-sphere` — its rules written ONCE.
 * `npm run lesson:build -- se-reperer-sur-une-sphere` compiles it into the knowledge sheets, the revision page, the
 * exercise bank (with `bank.blueprint.mjs`) and the GLUE of the flat lesson (`flat` part → index, routes, pack,
 * config, world/index.js, world/evidence.js, world/practice.js — scripts/lib/lessonGlue.mjs). Written by hand beside
 * it: `world/yard.js`, `world/story.js` (its own flat world « Le globe des correspondants », `pen-pal-globe` — the CDI's
 * globe muet, the médiathèque's brass meridian, the exhibition's inflatable globe), `world/waves.js` (the quick
 * questions). Design: docs/reports/DESIGN_2D_SE_REPERER_SUR_UNE_SPHERE.md. No money.
 * The keys follow the STORY: 🗝 grand (P1), 🗝 coord (P2), 🗝 placer (P3) — the design had two keys; the compiler
 * proves every learning point by a key, so P3 has its own (the exhibition).
 */
export default {
  id: 'se-reperer-sur-une-sphere',
  concept: {
    title: 'Latitude et longitude',
    subtitle: 'deux angles pour repérer un point d’une sphère',
    text: 'Sur une sphère, les grands cercles ont le centre et le rayon de la sphère : l’équateur, les méridiens prolongés, le chemin d’un fil tendu. Un point de la Terre se repère par deux angles : sa latitude, au nord ou au sud de l’équateur, et sa longitude, à l’est ou à l’ouest du méridien de Greenwich. Pour placer un point, on prend le parallèle de sa latitude et le méridien de sa longitude : ils se croisent en ce point.',
  },
  recall: {
    title: 'Se repérer dans un pavé droit',
    subtitle: 'trois nombres, dans un ordre fixé',
    formula: 'G\\,(5 ; 3 ; 2)',
    text: 'Dans un pavé droit, un point se repère par trois nombres : son abscisse, son ordonnée et sa cote, toujours écrits dans cet ordre, à partir d’une origine. Sur une sphère, il suffit de deux nombres, mais ce sont des angles, et chacun a son origine.',
    rule: {
      tag: 'À savoir',
      lines: [
        'Un repère a une origine et un ordre : $(\\text{abscisse} ; \\text{ordonnée} ; \\text{cote})$.',
        'Échanger deux nombres, c’est désigner un autre point.',
      ],
    },
    example:
      'Dans le pavé $ABCDEFGH$ où $A(0 ; 0 ; 0)$, $B(5 ; 0 ; 0)$, $D(0 ; 3 ; 0)$ et $E(0 ; 0 ; 2)$, le sommet $G$ a pour coordonnées $(5 ; 3 ; 2)$.',
    task: {
      ask: 'Dans ce même pavé, quelles sont les coordonnées du sommet $F$ ?',
      solution: ['$F$ est au-dessus de $B$, à la hauteur de $E$.', '$F(5 ; 0 ; 2)$.'],
    },
  },
  keys: [
    {
      id: 'grand',
      point: 'P1',
      kind: 'definition',
      type: 'definitions',
      link: 'D’abord',
      card: { title: 'Les grands cercles', subtitle: 'le centre et le rayon de la sphère' },
      sheet: {
        title: 'Reconnaître un grand cercle d’une sphère',
        summary:
          'Un grand cercle d’une sphère est un cercle tracé sur elle qui a le même centre et le même rayon qu’elle. Sur la Terre, l’équateur est un grand cercle, et deux méridiens opposés forment un grand cercle passant par les pôles. Les autres parallèles sont des petits cercles : leur centre est sur l’axe des pôles, pas au centre de la Terre. Le plus court chemin entre deux points d’une sphère suit l’arc de grand cercle qui les relie.',
        rule: '\\text{grand cercle : centre } {{O}}, \\text{ rayon } {{R}}',
        hook: 'Un grand cercle a le centre de la sphère',
        example:
          '\\text{équateur, méridiens : grands cercles} \\qquad \\text{parallèle } 60^\\circ\\,\\text{N : petit cercle}',
        trap: 'Croire que tout cercle qui fait le tour de la sphère est un grand cercle, comme un parallèle',
        exam: 'Je cherche le centre du cercle : si c’est le centre de la sphère, c’est un grand cercle',
        chip: '\\text{centre } O \\Rightarrow {{\\text{grand cercle}}}',
      },
      mistake: {
        title: 'Un petit cercle pris pour grand',
        subtitle: 'le parallèle $60^\\circ$ N d’un globe de rayon $20$ cm',
        wrongText: 'Il fait le tour du globe : c’est un grand cercle.',
        why: 'Son centre est sur l’axe des pôles, au-dessus du centre du globe : son rayon n’est que de $10$ cm.',
        rightText: 'Son centre n’est pas celui du globe : c’est un petit cercle.',
      },
      example: {
        title: 'Le fil tendu',
        subtitle: 'deux punaises sur le parallèle $60^\\circ$ N d’un globe',
        formula: '17{,}9 \\text{ cm} < 20{,}9 \\text{ cm}',
        text: 'Un fil tendu entre les deux punaises mesure $17{,}9$ cm ; le chemin le long du parallèle, $20{,}9$ cm. Le fil suit un grand cercle : c’est le plus court chemin.',
      },
      quiz: [
        {
          q: 'Lequel de ces cercles de la Terre est un grand cercle ?',
          options: ['l’équateur', 'le parallèle $45^\\circ$ N', 'le cercle polaire'],
          why: 'L’équateur est le seul parallèle qui a le centre de la Terre.',
        },
        {
          q: 'Une sphère a un rayon de $8$ cm. Un grand cercle de cette sphère a un rayon de…',
          options: ['$8$ cm', '$4$ cm', '$16$ cm'],
          why: 'Un grand cercle a le rayon de la sphère.',
        },
      ],
    },
    {
      id: 'coord',
      point: 'P2',
      kind: 'definition',
      type: 'definitions',
      link: 'Ensuite',
      card: { title: 'Latitude et longitude', subtitle: 'deux angles, deux lettres' },
      sheet: {
        title: 'Repérer un point par sa latitude et sa longitude',
        summary:
          'La latitude d’un point est l’angle qui le sépare de l’équateur, le long de son méridien : de $0^\\circ$ à $90^\\circ$, suivie de N au nord de l’équateur, de S au sud. Sa longitude est l’angle qui sépare son méridien du méridien de Greenwich, lu sur l’équateur : de $0^\\circ$ à $180^\\circ$, suivie de E à l’est, de O à l’ouest. On écrit les coordonnées géographiques dans l’ordre (latitude ; longitude).',
        rule: '({{\\text{latitude}}} ; {{\\text{longitude}}})',
        hook: 'La latitude depuis l’équateur, la longitude depuis Greenwich',
        example: '(21^\\circ\\,\\text{S} ; 55^\\circ\\,\\text{E})',
        trap: 'Échanger les deux nombres, oublier la lettre, ou compter la latitude depuis le pôle',
        exam: 'J’écris la latitude avec N ou S, puis la longitude avec E ou O',
        chip: '(5^\\circ\\,\\text{N} ; 52^\\circ\\,\\text{O})',
      },
      mistake: {
        title: 'Deux nombres échangés',
        subtitle: 'un point à $13^\\circ$ au sud de l’équateur, son méridien à $45^\\circ$ à l’est de Greenwich',
        wrongText: 'Ses coordonnées : $(45^\\circ\\,\\text{S} ; 13^\\circ\\,\\text{E})$.',
        why: 'Ce couple désigne un point en pleine mer, loin au sud : la latitude se lit le long du méridien, pas sur l’équateur.',
        rightText: 'Ses coordonnées : $(13^\\circ\\,\\text{S} ; 45^\\circ\\,\\text{E})$.',
      },
      example: {
        title: 'Le méridien de laiton',
        subtitle: 'la ville de Cayenne sous l’anneau gradué',
        formula: '(5^\\circ\\,\\text{N} ; 52^\\circ\\,\\text{O})',
        text: 'L’anneau de laiton donne $5^\\circ$ au nord de l’équateur ; l’équateur, sous l’anneau, donne $52^\\circ$ à l’ouest de Greenwich.',
      },
      quiz: [
        {
          q: 'Quelle est la latitude d’un point de l’équateur ?',
          options: ['$0^\\circ$', '$90^\\circ$', '$180^\\circ$'],
          why: 'La latitude se compte depuis l’équateur.',
        },
        {
          q: 'Un point est à $30^\\circ$ au sud de l’équateur et son méridien à $70^\\circ$ à l’ouest de Greenwich. Ses coordonnées :',
          options: [
            '$(30^\\circ\\,\\text{S} ; 70^\\circ\\,\\text{O})$',
            '$(70^\\circ\\,\\text{O} ; 30^\\circ\\,\\text{S})$',
            '$(30^\\circ\\,\\text{N} ; 70^\\circ\\,\\text{E})$',
          ],
          why: 'La latitude d’abord, avec sa lettre, puis la longitude avec la sienne.',
        },
      ],
    },
    {
      id: 'placer',
      point: 'P3',
      kind: 'method',
      type: 'methodes',
      link: 'Et pour finir',
      card: { title: 'Placer un point', subtitle: 'un parallèle et un méridien se croisent' },
      sheet: {
        title: 'Placer un point de latitude et de longitude données',
        summary:
          'Pour placer un point dont on connaît les coordonnées, on repère le parallèle de sa latitude, au nord ou au sud de l’équateur, puis le méridien de sa longitude, à l’est ou à l’ouest de Greenwich. Le point est au croisement de ce parallèle et de ce méridien. Deux points de même latitude sont sur le même parallèle ; deux points de même longitude, sur le même méridien. Les longitudes E et O se rejoignent au méridien $180^\\circ$.',
        rule: 'M = {{\\text{parallèle}}} \\cap {{\\text{méridien}}}',
        hook: 'Le parallèle de la latitude, le méridien de la longitude : le croisement',
        example:
          '(22^\\circ\\,\\text{S} ; 166^\\circ\\,\\text{E}) : \\text{parallèle } 22^\\circ\\,\\text{S} \\cap \\text{méridien } 166^\\circ\\,\\text{E}',
        trap: 'Chercher un parallèle au-delà de $90^\\circ$, ou croire que $166^\\circ$ E et $166^\\circ$ O sont aux deux bouts du globe',
        exam: 'Je trace le parallèle, puis le méridien, et je nomme leur point commun',
        chip: '\\text{parallèle} \\cap \\text{méridien} = {{M}}',
      },
      mistake: {
        title: 'Deux longitudes mêlées',
        subtitle: 'deux villes à $166^\\circ$ E et à $150^\\circ$ O',
        wrongText: 'L’écart de longitude est $166 - 150 = 16^\\circ$.',
        why: 'L’une est E, l’autre O : elles sont de part et d’autre d’un méridien, on ne peut pas retrancher.',
        rightText: 'Par le méridien $180^\\circ$ : $(180 - 166) + (180 - 150) = 44^\\circ$.',
      },
      example: {
        title: 'L’expo',
        subtitle: 'la lettre de Nouméa épinglée sur le grand globe',
        formula: '(22^\\circ\\,\\text{S} ; 166^\\circ\\,\\text{E})',
        text: 'On glisse l’anneau jusqu’au parallèle $22^\\circ$ S, on tourne l’arche jusqu’au méridien $166^\\circ$ E : l’épingle va au croisement.',
      },
      quiz: [
        {
          q: 'Deux villes ont la même latitude. Elles sont sur…',
          options: ['le même parallèle', 'le même méridien', 'l’équateur'],
          why: 'Un parallèle réunit les points de même latitude.',
        },
        {
          q: 'Pour placer le point $(40^\\circ\\,\\text{N} ; 10^\\circ\\,\\text{E})$, on prend…',
          options: [
            'le parallèle $40^\\circ$ N et le méridien $10^\\circ$ E',
            'le parallèle $10^\\circ$ N et le méridien $40^\\circ$ E',
            'le méridien $40^\\circ$ E et l’équateur',
          ],
          why: 'La latitude donne le parallèle, la longitude le méridien.',
        },
      ],
    },
  ],
  takeaway: {
    subtitle: 'des grands cercles, deux angles, un croisement',
    text: 'Un grand cercle a le centre et le rayon de la sphère : l’équateur et les méridiens en sont, les autres parallèles non. Un point de la Terre se repère par sa latitude, depuis l’équateur, N ou S, et sa longitude, depuis Greenwich, E ou O. Pour le placer, je croise le parallèle de sa latitude et le méridien de sa longitude.',
    note: 'La latitude ne dépasse jamais $90^\\circ$, la longitude jamais $180^\\circ$.',
  },
  revision: {
    examples: [
      {
        tag: 'Un grand cercle',
        lines: [
          'Une sphère de centre $O$ et de rayon $R$.',
          'Un cercle de centre $O$ tracé sur elle : un grand cercle, de rayon $R$.',
          'Le parallèle $50^\\circ$ N de la Terre : un petit cercle.',
        ],
      },
      {
        tag: 'Lire des coordonnées',
        lines: [
          'Un point $14^\\circ$ au nord de l’équateur, son méridien à $17^\\circ$ à l’ouest de Greenwich.',
          'Latitude $14^\\circ$ N, longitude $17^\\circ$ O.',
          '$(14^\\circ\\,\\text{N} ; 17^\\circ\\,\\text{O})$.',
        ],
      },
      {
        tag: 'Placer un point',
        lines: [
          'Le point $(35^\\circ\\,\\text{S} ; 150^\\circ\\,\\text{E})$.',
          'Le parallèle $35^\\circ$ S, au sud de l’équateur.',
          'Le méridien $150^\\circ$ E, à l’est de Greenwich : le point est au croisement.',
        ],
      },
      {
        tag: 'Un écart de longitude',
        lines: [
          '$40^\\circ$ E et $25^\\circ$ O : de part et d’autre de Greenwich.',
          '$40 + 25 = 65^\\circ$.',
          '$170^\\circ$ E et $175^\\circ$ O : par $180^\\circ$, $10 + 5 = 15^\\circ$.',
        ],
      },
    ],
    exercises: [
      {
        title: 'Le ballon',
        level: 1,
        ask: 'Un ballon a un rayon de $11$ cm. Quel est le rayon d’un grand cercle de ce ballon ?',
        solution: ['Un grand cercle a le centre et le rayon de la sphère.', 'Son rayon est $11$ cm.'],
      },
      {
        title: 'L’équateur',
        level: 1,
        ask: 'Quelle est la latitude d’un point de l’équateur ? Celle du pôle Sud ?',
        solution: ['La latitude se compte depuis l’équateur : $0^\\circ$.', 'Le pôle Sud : $90^\\circ$ S.'],
      },
      {
        title: 'Le phare',
        level: 2,
        ask: 'Un phare est à $43^\\circ$ au nord de l’équateur, et son méridien coupe l’équateur à $9^\\circ$ à l’ouest de Greenwich. Écris ses coordonnées.',
        solution: [
          'Latitude $43^\\circ$ N, longitude $9^\\circ$ O.',
          '$(43^\\circ\\,\\text{N} ; 9^\\circ\\,\\text{O})$.',
        ],
      },
      {
        title: 'Le même parallèle',
        level: 3,
        ask: 'Les points $A(48^\\circ\\,\\text{N} ; 2^\\circ\\,\\text{E})$ et $B(48^\\circ\\,\\text{N} ; 123^\\circ\\,\\text{O})$ sont-ils sur le même parallèle ou le même méridien ? Quel est leur écart de longitude ?',
        solution: ['Même latitude : le même parallèle.', 'De part et d’autre de Greenwich : $2 + 123 = 125^\\circ$.'],
      },
      {
        title: 'Le vol de nuit',
        level: 4,
        ask: 'Deux villes sont sur le parallèle $40^\\circ$ N. Un avion peut suivre ce parallèle ou suivre un arc de grand cercle. Lequel des deux trajets est le plus court ? Pourquoi ?',
        solution: [
          'Le parallèle $40^\\circ$ N est un petit cercle.',
          'Le plus court chemin sur une sphère suit un grand cercle : l’arc de grand cercle.',
        ],
      },
      {
        title: 'Le point opposé',
        level: 5,
        ask: 'Un tunnel traverse la Terre par son centre depuis le point $(30^\\circ\\,\\text{N} ; 60^\\circ\\,\\text{E})$. Quelles sont les coordonnées du point où il ressort ?',
        solution: [
          'Aussi loin de l’équateur, de l’autre côté : $30^\\circ$ S.',
          'Le méridien opposé : $180 - 60 = 120$, de l’autre côté de Greenwich : $120^\\circ$ O.',
          '$(30^\\circ\\,\\text{S} ; 120^\\circ\\,\\text{O})$.',
        ],
      },
    ],
    brevet:
      'on écrit chaque coordonnée avec son nombre de degrés et sa lettre, la latitude d’abord ; pour placer un point, on nomme le parallèle et le méridien qui se croisent ; pour un plus court chemin, on cite le grand cercle.',
    next: 'La leçon suivante : « Patrons, perspective et vues d’un solide ».',
  },
  flat: {
    // its own flat world « Le globe des correspondants » on kit2d (world/story.js — the CDI's globe muet and its hoops,
    // the médiathèque's brass meridian, the exhibition's inflatable globe in its arch and ring)
    world: 'pen-pal-globe',
    worldName: 'Le globe des correspondants',
    emoji: '🌍',
    minutes: 45,
    description:
      'Reconnaître un grand cercle d’une sphère ; repérer un point de la Terre par sa latitude et sa longitude ; placer un point de coordonnées données au croisement d’un parallèle et d’un méridien.',
    exclude: ['Les distances sur la sphère calculées par la trigonométrie (lycée)', 'Les fuseaux horaires'],
    modules: {
      warm: {
        desc: 'Six questions éclair : un angle, un cercle et son rayon, des coordonnées dans le plan et dans un pavé.',
      },
      grand: {
        slug: 'le-fil-tendu',
        title: 'Le fil tendu',
        desc: 'Un fil tendu entre deux punaises du globe muet, deux cerceaux posés sur ses cercles : lesquels sont aussi grands que lui.',
        action: 'Je reconnais un grand cercle',
        minutes: 12,
      },
      coord: {
        slug: 'le-meridien-de-laiton',
        title: 'Le méridien de laiton',
        desc: 'Le globe tourné sous son anneau gradué : deux nombres lus pour chaque ville, N ou S, E ou O.',
        action: 'Je lis des coordonnées',
        minutes: 12,
      },
      placer: {
        slug: 'l-expo',
        title: 'L’expo',
        desc: 'Le grand globe de l’expo : l’arche tournée, l’anneau glissé, l’épingle au croisement.',
        action: 'Je place un point',
        minutes: 10,
      },
      fiche: {
        desc: 'Les grands cercles, la latitude et la longitude, le point au croisement : un exemple, les pièges, les mots.',
      },
      problem: {
        desc: 'La lettre d’Anouk du début, comme au brevet : un hémisphère, un côté de Greenwich, un croisement.',
      },
    },
    practice: {
      nodes: [
        {
          key: 'grand',
          levels: [
            [1, 'cercle'],
            [1.1, 'cercle', 'chemin'],
          ],
          names: ['Course : grand ou petit', 'Course : le plus court'],
          edge: 'Les grands cercles',
        },
        {
          key: 'coord',
          levels: [
            [1.1, 'lire'],
            [1.15, 'lire', 'lettre'],
          ],
          names: ['Course : les deux angles', 'Course : les lettres'],
          edge: 'Les coordonnées',
        },
        {
          key: 'placer',
          levels: [[1.1, 'croiser']],
          names: ['Course : le croisement'],
          edge: 'Le croisement',
        },
      ],
      summary: {
        levels: [
          [1.15, ['cercle', { key: 'grand' }], ['lire', { key: 'coord' }], ['croiser', { key: 'placer' }]],
          [1.3, ['chemin', { key: 'grand' }], ['lettre', { key: 'coord' }], ['croiser', { key: 'placer' }]],
        ],
        names: ['Course : tout le globe', 'Course : au rythme du brevet'],
        title: 'Défi du brevet',
        text: 'Les trois clés mêlées, plus vite : la révision avant le brevet.',
        edge: 'Le globe',
      },
      notes: {
        grand:
          'Un grand cercle a le centre et le rayon de la sphère : l’équateur, les méridiens, pas les autres parallèles.',
        coord: 'La latitude depuis l’équateur, N ou S ; la longitude depuis Greenwich, E ou O ; la latitude d’abord.',
        placer: 'Le parallèle de la latitude et le méridien de la longitude se croisent au point.',
      },
    },
  },
};
