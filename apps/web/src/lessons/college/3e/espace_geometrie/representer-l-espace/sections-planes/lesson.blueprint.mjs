/**
 * THE SPEC of lesson `sections-planes` — its rules written ONCE.
 * `npm run lesson:build -- sections-planes` compiles it into the knowledge sheets, the revision page, the exercise bank
 * (with `bank.blueprint.mjs`) and the GLUE of the flat lesson (`flat` part → index, routes, pack, config,
 * world/index.js, world/evidence.js, world/practice.js — scripts/lib/lessonGlue.mjs). Written by hand beside it:
 * `world/yard.js`, `world/story.js` (its own flat world « Le totem au trempé » — the art room's tray of paint, the
 * ceramist's glaze, the totem's points, the poster), `world/waves.js` (the quick questions). Own numbers; no money.
 * The keys follow the STORY: 🗝 nature (P1), 🗝 boule (P2), 🗝 red (P3), 🗝 dessin (P4).
 */
export default {
  id: 'sections-planes',
  concept: {
    title: 'Couper un solide : les sections planes',
    subtitle: 'la figure qu’un plan découpe dans un solide',
    text: 'Couper un solide par un plan, c’est comme le tremper dans un bac de peinture : la surface de la peinture est le plan, et le trou que le solide y fait, vu de dessus, est la section. Sa forme dépend de la position du plan : parallèle à une face, à une arête, à l’axe, ou à la base d’une pyramide ou d’un cône.',
  },
  recall: {
    title: 'Les solides et Pythagore',
    subtitle: 'des faces, des arêtes, des angles droits',
    formula: 'BC^2 = AB^2 + AC^2',
    text: 'Un pavé droit a six faces rectangulaires, deux à deux égales et parallèles. Dans un triangle rectangle, le carré de l’hypoténuse est la somme des carrés des deux autres côtés.',
    rule: {
      tag: 'À savoir',
      lines: [
        'Le rayon d’une boule est la moitié de son diamètre.',
        'Réduire de coefficient $k$ : chaque longueur est multipliée par $k$.',
      ],
    },
    example:
      'Un triangle rectangle a des côtés de l’angle droit de $6$ cm et $8$ cm : $6^2 + 8^2 = 100$, l’hypoténuse mesure $10$ cm.',
    task: {
      ask: 'Un carré de $9$ cm de côté est réduit avec le coefficient $\\dfrac{2}{3}$. Quel est son nouveau côté ?',
      solution: ['Chaque longueur est multipliée par $\\dfrac{2}{3}$.', '$9 \\times \\dfrac{2}{3} = 6$ cm.'],
    },
  },
  keys: [
    {
      id: 'nature',
      point: 'P1',
      kind: 'method',
      type: 'methodes',
      link: 'D’abord',
      card: { title: 'Pavé et cylindre coupés', subtitle: 'parallèle à une face, à une arête, à l’axe' },
      sheet: {
        title: 'La section d’un pavé droit ou d’un cylindre par un plan parallèle à une face, à une arête ou à l’axe',
        summary:
          'La section d’un solide par un plan est la figure que le plan découpe dans le solide. Pavé droit coupé parallèlement à une face : un rectangle de mêmes dimensions que cette face. Coupé parallèlement à une arête : un rectangle dont un côté a la longueur de cette arête. Cylindre coupé perpendiculairement à son axe : un disque de même rayon que la base ; parallèlement à son axe : un rectangle dont un côté est la hauteur du cylindre.',
        rule: '\\parallel \\text{ une face : } {{\\text{la face}}} \\qquad \\parallel \\text{ une arête : un côté } = {{\\text{l’arête}}}',
        hook: 'À quoi le plan est-il parallèle ?',
        example:
          '\\text{pavé } 11 \\times 7 \\times 5, \\ \\parallel \\text{ face } 11 \\times 7 : \\text{ un rectangle } 11 \\times 7',
        trap: 'Croire qu’un pavé coupé parallèlement à une arête donne la face voisine',
        exam: 'Je dis à quoi le plan est parallèle, je nomme la section et je donne ses dimensions',
        chip: '\\text{cylindre} \\parallel \\text{axe} : {{\\text{un rectangle}}}',
      },
      mistake: {
        title: 'La face voisine',
        subtitle: 'un pavé de $11$ cm × $7$ cm × $5$ cm penché sur son arête de $7$ cm',
        wrongText: 'La section est la face de $7$ cm sur $5$ cm.',
        why: 'Le plan est parallèle à l’arête de $7$ cm, pas à une face : seul le côté de $7$ cm est sûr, l’autre dépend de l’inclinaison.',
        rightText: 'Un rectangle dont un côté mesure $7$ cm ; l’autre se calcule.',
      },
      example: {
        title: 'Le bac de peinture',
        subtitle: 'le pavé trempé à plat, à $2$ cm',
        formula: '11 \\text{ cm} \\times 7 \\text{ cm}',
        text: 'Le pavé est posé sur sa face de $11$ cm sur $7$ cm : la peinture lui est parallèle, le trou est un rectangle de $11$ cm sur $7$ cm, à toute profondeur.',
      },
      quiz: [
        {
          q: 'Un cylindre coupé perpendiculairement à son axe donne…',
          options: ['un disque', 'un rectangle', 'un triangle'],
          why: 'La coupe est parallèle à la base : un disque de même rayon.',
        },
        {
          q: 'Un pavé coupé parallèlement à une face donne…',
          options: ['un rectangle égal à cette face', 'un carré', 'un rectangle plus petit que cette face'],
          why: 'Une coupe parallèle à une face reproduit cette face.',
        },
      ],
    },
    {
      id: 'boule',
      point: 'P2',
      kind: 'relationship',
      type: 'formules',
      link: 'Ensuite',
      card: { title: 'Une boule coupée', subtitle: 'un cercle, et OHM rectangle en H' },
      sheet: {
        title: 'La section d’une sphère ou d’une boule par un plan',
        summary:
          'La section d’une sphère de centre O et de rayon $R$ par un plan est un cercle (pour une boule, un disque). Son centre est H, le pied de la perpendiculaire au plan passant par O. Si M est un point du cercle, le triangle OHM est rectangle en H et $OM = R$ : le rayon $r = HM$ vérifie $r^2 = R^2 - OH^2$. Si le plan passe par O, c’est un grand cercle, de rayon $R$.',
        rule: 'r^2 = {{R^2 - OH^2}}',
        hook: 'OH, puis Pythagore dans OHM',
        example: 'R = 10, \\ OH = 6 : \\ r^2 = 100 - 36 = 64, \\ r = 8',
        trap: 'Prendre la profondeur de la coupe pour la distance OH',
        exam: 'Je justifie que OHM est rectangle en H, j’écris Pythagore, je calcule le rayon et je conclus',
        chip: 'r^2 = {{R^2 - OH^2}}',
      },
      mistake: {
        title: 'La profondeur prise pour OH',
        subtitle: 'une boule de rayon $10$ cm trempée de $4$ cm',
        wrongText: '$r^2 = 10^2 - 4^2 = 84$, donc $r \\approx 9{,}2$ cm.',
        why: '$4$ cm, c’est la profondeur ; le centre O est à $10 - 4 = 6$ cm du plan.',
        rightText: '$r^2 = 10^2 - 6^2 = 64$, donc $r = 8$ cm.',
      },
      example: {
        title: 'L’émaillage',
        subtitle: 'la boule de $10$ cm trempée de $4$ cm',
        formula: 'r^2 = 10^2 - 6^2 = 64',
        text: 'Le plan de l’émail est à $6$ cm du centre : le cercle de la trace a un rayon de $8$ cm.',
      },
      quiz: [
        {
          q: 'Une sphère de rayon $13$ cm est coupée à $5$ cm de son centre. Le rayon du cercle ?',
          options: ['$12$ cm', '$8$ cm', '$18$ cm'],
          why: '$13^2 - 5^2 = 144$, donc $12$ cm.',
        },
        {
          q: 'Un plan passant par le centre d’une sphère la coupe selon…',
          options: ['un grand cercle', 'un point', 'un petit cercle'],
          why: '$OH = 0$ : le cercle a le rayon de la sphère.',
        },
      ],
    },
    {
      id: 'red',
      point: 'P3',
      kind: 'relationship',
      type: 'formules',
      link: 'Puis',
      card: { title: 'Pyramide et cône réduits', subtitle: 'la base en plus petit, de coefficient k' },
      sheet: {
        title: 'La section d’une pyramide ou d’un cône par un plan parallèle à la base est une réduction de la base',
        summary:
          'Coupée par un plan parallèle à sa base, une pyramide de sommet S et de hauteur $SH$ donne une section qui est une réduction de la base, de coefficient $k = \\dfrac{SH’}{SH}$, où H’ est le pied de la hauteur sur le plan. Pour un cône, la section est un disque dont le rayon est celui de la base multiplié par $k$. Les longueurs sont multipliées par $k$, les aires par $k^2$.',
        rule: 'k = {{\\dfrac{SH’}{SH}}}',
        hook: 'Depuis le sommet : la distance divisée par la hauteur',
        example: 'k = \\dfrac{6}{12} = \\dfrac{1}{2} : \\ 8 \\times \\dfrac{1}{2} = 4',
        trap: 'Soustraire au lieu de multiplier par $k$, ou croire qu’à mi-hauteur la section couvre la moitié de la base',
        exam: 'Je nomme la section (une réduction de la base), je calcule $k$, puis les longueurs demandées',
        chip: 'k = {{\\dfrac{SH’}{SH}}}',
      },
      mistake: {
        title: 'Une soustraction',
        subtitle: 'une pyramide de base $8$ cm et de hauteur $12$ cm, coupée à $6$ cm du sommet',
        wrongText: 'Le côté de la section : $8 - 6 = 2$ cm.',
        why: 'Une réduction multiplie les longueurs : on ne soustrait pas la distance au sommet.',
        rightText: '$k = \\dfrac{6}{12} = \\dfrac{1}{2}$, et $8 \\times \\dfrac{1}{2} = 4$ cm.',
      },
      example: {
        title: 'Les pointes du totem',
        subtitle: 'la pyramide de $8$ cm et $12$ cm trempée de $6$ cm',
        formula: '8 \\times \\dfrac{6}{12} = 4',
        text: 'La trace est un carré de $4$ cm : quatre traces couvrent la base.',
      },
      quiz: [
        {
          q: 'Un cône de rayon $6$ cm et de hauteur $9$ cm est coupé parallèlement à la base, à $3$ cm du sommet. Le rayon de la section ?',
          options: ['$2$ cm', '$3$ cm', '$4$ cm'],
          why: '$k = \\dfrac{3}{9} = \\dfrac{1}{3}$ et $6 \\times \\dfrac{1}{3} = 2$.',
        },
        {
          q: 'À mi-hauteur depuis le sommet, l’aire de la section est…',
          options: ['le quart de celle de la base', 'la moitié de celle de la base', 'celle de la base'],
          why: '$k = \\dfrac{1}{2}$ : l’aire est multipliée par $k^2 = \\dfrac{1}{4}$.',
        },
      ],
    },
    {
      id: 'dessin',
      point: 'P4',
      kind: 'method',
      type: 'methodes',
      link: 'Et pour finir',
      card: { title: 'Dessiner une section', subtitle: 'en perspective cavalière' },
      sheet: {
        title: 'Représenter une section plane sur un solide dessiné en perspective cavalière',
        summary:
          'Pour dessiner la section d’un pavé en perspective cavalière, on place ses sommets sur les arêtes ; sur une fuyante, une longueur se dessine réduite (souvent de moitié). Les côtés parallèles à une arête se dessinent parallèles à elle. Un côté posé sur une face cachée se dessine en pointillés. Les longueurs vraies se calculent sur une face dessinée en vraie grandeur, souvent avec Pythagore.',
        rule: '\\text{fuyante : dessinée} = {{0{,}5}} \\times \\text{vraie}',
        hook: 'Les sommets sur les arêtes, les côtés cachés en pointillés',
        example: 'AM = 8, \\ AN = 6 : \\ MN = \\sqrt{8^2 + 6^2} = 10',
        trap: 'Poser une longueur vraie sur une fuyante, ou mesurer sur le dessin une longueur qui y est réduite',
        exam: 'Je place les points, je trace les côtés parallèles, je mets en pointillés les côtés cachés, puis je calcule en vraie grandeur',
        chip: '\\text{fuyante} : {{\\times 0{,}5}}',
      },
      mistake: {
        title: 'Une longueur vraie sur la fuyante',
        subtitle: 'M sur [AD], à $8$ cm de A, dans un pavé dessiné avec un coefficient $0{,}5$',
        wrongText: 'M est placé à $8$ cm dessinés de A, le long de [AD].',
        why: 'Sur la fuyante, une longueur se dessine à moitié : M serait au-delà de D.',
        rightText: 'M est dessiné à $4$ cm de A sur [AD].',
      },
      example: {
        title: 'L’affiche du totem',
        subtitle: 'le pavé $14 \\times 10 \\times 8$, $AM = 8$, $AN = 6$',
        formula: 'MN^2 = 8^2 + 6^2 = 100',
        text: 'La section MNN’M’ est un rectangle de $14$ cm sur $10$ cm ; [MM’] et [MN] sont en pointillés.',
      },
      quiz: [
        {
          q: 'En perspective cavalière de coefficient $0{,}5$, une arête fuyante de $6$ cm se dessine…',
          options: ['$3$ cm', '$6$ cm', '$12$ cm'],
          why: 'Elle est réduite de moitié : $6 \\times 0{,}5 = 3$.',
        },
        {
          q: 'Un côté de la section posé sur une face cachée se dessine…',
          options: ['en pointillés', 'en trait plein', 'pas du tout'],
          why: 'Ce qui est caché se dessine en pointillés.',
        },
      ],
    },
  ],
  takeaway: {
    subtitle: 'à quoi le plan est parallèle ; OH et Pythagore ; le coefficient de réduction',
    text: 'Pour une section, je regarde d’abord à quoi le plan est parallèle. Pavé et cylindre : un rectangle ou un disque. Boule : un cercle de centre H, avec $r^2 = R^2 - OH^2$. Pyramide et cône coupés parallèlement à la base : une réduction de la base de coefficient $k$. Sur un dessin en perspective, les fuyantes sont réduites et les côtés cachés en pointillés.',
    note: 'À mi-hauteur depuis le sommet, la section a le quart de l’aire de la base.',
  },
  revision: {
    examples: [
      {
        tag: 'Un pavé',
        lines: [
          'Pavé $9 \\times 4 \\times 3$ coupé parallèlement à la face $9 \\times 4$.',
          'La section est un rectangle de $9$ cm sur $4$ cm.',
        ],
      },
      {
        tag: 'Une boule',
        lines: ['$R = 10$, $OH = 6$.', '$r^2 = 100 - 36 = 64$, $r = 8$ cm.'],
      },
      {
        tag: 'Une pyramide',
        lines: [
          'Base $10$ cm, hauteur $15$ cm, coupée à $6$ cm du sommet.',
          '$k = \\dfrac{6}{15} = 0{,}4$ : côté $10 \\times 0{,}4 = 4$ cm.',
        ],
      },
      {
        tag: 'Un dessin',
        lines: [
          'Sur une fuyante, la longueur dessinée est la moitié.',
          'Les côtés posés sur une face cachée : en pointillés.',
        ],
      },
    ],
    exercises: [
      {
        title: 'La boîte',
        level: 1,
        ask: 'Un coffret a la forme d’un pavé droit de $9$ cm sur $4$ cm sur $3$ cm. Un plan parallèle à sa face de $9$ cm sur $4$ cm le coupe. Nature et dimensions de la section ?',
        solution: ['Le plan est parallèle à une face.', 'Un rectangle de $9$ cm sur $4$ cm.'],
      },
      {
        title: 'Le tube',
        level: 1,
        ask: 'Un tube cylindrique de rayon $2{,}5$ cm et de longueur $12$ cm est coupé perpendiculairement à son axe. Nature de la section ?',
        solution: ['Perpendiculaire à l’axe : parallèle à la base.', 'Un disque de rayon $2{,}5$ cm.'],
      },
      {
        title: 'La bille',
        level: 2,
        ask: 'Une sphère de rayon $39$ cm est coupée par un plan à $15$ cm de son centre. Rayon du cercle de section ?',
        solution: ['OHM est rectangle en H : $r^2 = 39^2 - 15^2 = 1\\,296$.', '$r = 36$ cm.'],
      },
      {
        title: 'La lampe',
        level: 3,
        ask: 'Un abat-jour est un cône de rayon $15$ cm et de hauteur $20$ cm, coupé parallèlement à la base à $8$ cm du sommet. Rayon de la section ?',
        solution: ['$k = \\dfrac{8}{20} = 0{,}4$.', '$15 \\times 0{,}4 = 6$ cm.'],
      },
      {
        title: 'La pyramide de verre',
        level: 4,
        ask: 'Une pyramide à base carrée de $10$ cm de côté et de hauteur $15$ cm est coupée parallèlement à la base, à $6$ cm du sommet. Aire de la section ?',
        solution: ['$k = \\dfrac{6}{15} = 0{,}4$ : côté $10 \\times 0{,}4 = 4$ cm.', 'Aire : $4^2 = 16$ cm².'],
      },
      {
        title: 'La caisse',
        level: 5,
        ask: 'ABCDEFGH est un pavé droit avec $AB = 12$ cm, $AD = 5$ cm, $AE = 9$ cm. M est sur [AD] avec $AM = 4$ cm, N sur [AE] avec $AN = 3$ cm. Le plan passant par M et N parallèle à (AB) coupe le pavé. Dimensions de la section ?',
        solution: [
          'AMN est rectangle en A : $MN^2 = 4^2 + 3^2 = 25$, $MN = 5$ cm.',
          'Un rectangle de $12$ cm sur $5$ cm.',
        ],
      },
    ],
    brevet:
      'on dit à quoi le plan est parallèle, on nomme la nature de la section, puis on calcule ses dimensions en justifiant : un triangle rectangle et Pythagore pour une boule, le coefficient de réduction pour une pyramide ou un cône.',
    next: 'Pour revoir tout le chapitre : le « Résumé du chapitre », sur l’écran du chapitre.',
  },
  flat: {
    // its own flat world « Le totem au trempé » on kit2d (world/story.js — the art room's tray of paint, the
    // ceramist's glaze, the totem's points, the poster). He WALKS.
    world: 'dip-dye',
    worldName: 'Le totem au trempé',
    emoji: '🎨',
    minutes: 50,
    description:
      'La nature de la section d’un pavé droit, d’un cylindre, d’une boule ; la section d’une pyramide ou d’un cône parallèle à la base, une réduction ; dessiner une section en perspective cavalière.',
    exclude: [
      'Les sections d’un solide quelconque par un plan quelconque',
      'Les volumes d’une pyramide réduite (agrandissements, 4e)',
    ],
    modules: {
      warm: {
        desc: 'Six questions éclair : la forme d’une section, un rayon, un coefficient, un dessin.',
      },
      nature: {
        slug: 'le-bac-de-peinture',
        title: 'Le bac de peinture',
        desc: 'Le pavé et le cylindre trempés, à plat, debout, penchés : le trou dans la peinture est la section.',
        action: 'Je trouve la nature d’une section',
        minutes: 12,
      },
      boule: {
        slug: 'l-emaillage',
        title: 'L’émaillage',
        desc: 'La boule trempée dans l’émail : le triangle OHM donne le rayon du cercle.',
        action: 'Je calcule le rayon d’une section de boule',
        minutes: 12,
      },
      red: {
        slug: 'les-pointes',
        title: 'Les pointes',
        desc: 'Les pointes du totem trempées : la trace est la base réduite, des tampons pour le voir.',
        action: 'Je calcule une section réduite',
        minutes: 12,
      },
      dessin: {
        slug: 'l-affiche-du-totem',
        title: 'L’affiche du totem',
        desc: 'Le pavé de l’affiche : M et N placés, la section tracée, les côtés cachés en pointillés.',
        action: 'Je dessine une section',
        minutes: 10,
      },
      fiche: {
        desc: 'Les sections du pavé, du cylindre, de la boule, de la pyramide et du cône : un exemple, les pièges, les mots.',
      },
      problem: {
        desc: 'La pointe du totem trempée sur $10$ cm, comme au brevet : la nature, le coefficient, le côté.',
      },
    },
    practice: {
      nodes: [
        {
          key: 'nature',
          levels: [
            [1, 'forme'],
            [1.1, 'forme', 'cote'],
          ],
          names: ['Course : la forme d’une section', 'Course : ses dimensions'],
          edge: 'Pavés et cylindres',
        },
        {
          key: 'boule',
          levels: [
            [1.1, 'rayon'],
            [1.15, 'rayon', 'oh'],
          ],
          names: ['Course : le rayon du cercle', 'Course : OH ou la profondeur'],
          edge: 'Les boules',
        },
        {
          key: 'red',
          levels: [
            [1.1, 'reduit'],
            [1.15, 'reduit', 'aire'],
          ],
          names: ['Course : le côté réduit', 'Course : longueurs et aires'],
          edge: 'Pyramides et cônes',
        },
        {
          key: 'dessin',
          levels: [[1.1, 'fuyante', 'cache']],
          names: ['Course : le dessin en perspective'],
          edge: 'Le dessin',
        },
      ],
      summary: {
        levels: [
          [
            1.15,
            ['forme', { key: 'nature' }],
            ['rayon', { key: 'boule' }],
            ['reduit', { key: 'red' }],
            ['fuyante', { key: 'dessin' }],
          ],
          [
            1.3,
            ['cote', { key: 'nature' }],
            ['oh', { key: 'boule' }],
            ['aire', { key: 'red' }],
            ['cache', { key: 'dessin' }],
          ],
        ],
        names: ['Course : tout le totem', 'Course : au rythme du brevet'],
        title: 'Défi du brevet',
        text: 'Les quatre clés mêlées, plus vite : la révision avant le brevet.',
        edge: 'L’inauguration du totem',
      },
      notes: {
        nature:
          'Parallèle à une face : la face ; à une arête : un côté de cette longueur ; cylindre : disque ou rectangle.',
        boule: 'Un cercle de centre H : r² = R² − OH², OH n’est pas la profondeur.',
        red: 'Une réduction de la base : k = SH’ / SH ; longueurs × k, aires × k².',
        dessin: 'Sur une fuyante, la moitié de la longueur vraie ; les côtés cachés en pointillés.',
      },
    },
  },
};
