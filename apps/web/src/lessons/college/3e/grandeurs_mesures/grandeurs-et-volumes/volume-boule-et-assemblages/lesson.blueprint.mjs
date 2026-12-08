/**
 * THE SPEC of lesson `volume-boule-et-assemblages` — its rules written ONCE.
 * `npm run lesson:build -- volume-boule-et-assemblages` compiles it into the knowledge sheets, the revision page,
 * the exercise bank (with `bank.blueprint.mjs`) and the GLUE of the flat lesson (`flat` part → index, routes, pack,
 * config, world/index.js, world/evidence.js, world/practice.js — scripts/lib/lessonGlue.mjs). Written by hand beside
 * it: `world/yard.js`, `world/places.js` (the road: the chapter's story, « Le centre aquatique » — the ball tank, the
 * float store, the buoy workshop, the quay of the markers), `world/waves.js` (the quick questions). Own numbers; no
 * money. The keys follow the STORY: 🗝 boule (P1), 🗝 exacte (P2), 🗝 decomposer (P3), 🗝 assemblage (P4).
 */
export default {
  id: 'volume-boule-et-assemblages',
  concept: {
    title: 'Le volume d’une boule, puis des solides assemblés',
    subtitle: 'une formule nouvelle, des sommes et des différences de volumes',
    text: 'Le volume d’une boule de rayon $r$ est $\\dfrac{4}{3} \\times \\pi \\times r^3$. On le donne en valeur exacte, avec $\\pi$, puis en valeur approchée. Un solide plus compliqué se décompose en solides connus : on ajoute les volumes des parties pleines, on retranche celui d’un creux.',
  },
  recall: {
    title: 'Les volumes déjà connus',
    subtitle: 'pavé droit, cylindre, pyramide, cône',
    formula: 'V_{\\text{cylindre}} = \\pi \\times r^2 \\times h',
    text: 'Le volume d’un pavé droit ou d’un cylindre est l’aire de sa base multipliée par sa hauteur. Une pyramide ou un cône occupe le tiers du pavé ou du cylindre de même base et de même hauteur.',
    rule: {
      tag: 'À savoir',
      lines: [
        'Pavé droit : longueur × largeur × hauteur. Cylindre : $\\pi \\times r^2 \\times h$.',
        'Pyramide et cône : le tiers de l’aire de la base multipliée par la hauteur.',
      ],
    },
    example:
      'Un cylindre de rayon $2$ cm et de hauteur $5$ cm a pour volume $\\pi \\times 2^2 \\times 5 = 20\\pi$ cm³. Un cône de même base et de même hauteur a pour volume $\\dfrac{20\\pi}{3}$ cm³.',
    task: {
      ask: 'Calcule le volume exact d’un cône de rayon $3$ cm et de hauteur $7$ cm.',
      solution: [
        'Aire de la base : $\\pi \\times 3^2 = 9\\pi$ cm².',
        'Volume : $\\dfrac{1}{3} \\times 9\\pi \\times 7 = 21\\pi$ cm³.',
      ],
    },
  },
  keys: [
    {
      id: 'boule',
      point: 'P1',
      kind: 'relationship',
      type: 'formules',
      link: 'D’abord',
      card: { title: 'Le volume d’une boule', subtitle: 'quatre tiers de π fois le cube du rayon' },
      sheet: {
        title: 'Calculer le volume d’une boule de rayon donné',
        summary:
          'Le volume d’une boule ne dépend que de son rayon $r$ : il vaut $\\dfrac{4}{3} \\times \\pi \\times r^3$. Le rayon est élevé au cube, parce qu’un volume se mesure avec trois longueurs multipliées entre elles. Si l’énoncé donne le diamètre, on commence par le diviser par $2$. Le rayon et le volume vont ensemble : un rayon en centimètres donne un volume en centimètres cubes.',
        rule: 'V_{\\text{boule}} = {{\\dfrac{4}{3}}} \\times \\pi \\times r^{ {{3}} }',
        hook: 'Quatre tiers de π, fois le rayon au cube',
        example:
          'r = 3 \\text{ cm} \\quad\\longrightarrow\\quad V = \\dfrac{4}{3} \\times \\pi \\times 3^3 = 36\\pi \\text{ cm}^3',
        trap: 'Calculer avec le diamètre, ou élever le rayon au carré comme pour une aire',
        exam: 'J’écris la formule, puis je remplace $r$ par le rayon avant de calculer',
        chip: '\\dfrac{4}{3} \\times \\pi \\times r^{ {{3}} }',
      },
      mistake: {
        title: 'Le diamètre à la place du rayon',
        subtitle: 'un ballon de diamètre $6$ dm',
        wrongText: '$V = \\dfrac{4}{3} \\times \\pi \\times 6^3 = 288\\pi$ dm³.',
        why: 'Le nombre $6$ est le diamètre du ballon : la formule demande son rayon.',
        rightText:
          'Le rayon mesure $6 \\div 2 = 3$ dm, donc $V = \\dfrac{4}{3} \\times \\pi \\times 3^3 = 36\\pi$ dm³.',
      },
      example: {
        title: 'Le bac à ballons',
        subtitle: 'un ballon de rayon $2$ dm plongé dans un bac plein',
        formula: 'V = \\dfrac{4}{3} \\times \\pi \\times 2^3 = \\dfrac{32\\pi}{3} \\approx 33{,}5 \\text{ L}',
        text: 'Le ballon chasse du bac autant d’eau que son volume : environ $33{,}5$ litres, car $1$ dm³ contient $1$ litre. C’est ce que donne la formule, avec le rayon au cube.',
      },
      quiz: [
        {
          q: 'Le volume d’une boule de rayon $r$ est…',
          options: [
            '$\\dfrac{4}{3} \\times \\pi \\times r^3$',
            '$4 \\times \\pi \\times r^2$',
            '$\\dfrac{4}{3} \\times \\pi \\times r^2$',
          ],
          why: 'Un volume demande le cube du rayon ; le nombre devant $\\pi$ est $\\dfrac{4}{3}$.',
        },
        {
          q: 'Une boule a pour diamètre $10$ cm. Dans la formule de son volume, on remplace $r$ par…',
          options: ['$5$', '$10$', '$20$'],
          why: 'Le rayon est la moitié du diamètre.',
        },
      ],
    },
    {
      id: 'exacte',
      point: 'P2',
      kind: 'method',
      type: 'methodes',
      link: 'Ensuite',
      card: { title: 'Valeur exacte, valeur approchée', subtitle: 'garder π, puis arrondir' },
      sheet: {
        title: 'Donner un volume en valeur exacte avec π, puis en valeur approchée',
        summary:
          'La valeur exacte d’un volume rond garde le nombre $\\pi$ : on calcule tout le reste et l’on écrit le résultat devant $\\pi$, comme $36\\pi$. La valeur approchée s’obtient à la fin, avec la touche $\\pi$ de la calculatrice, et s’écrit avec le signe $\\approx$. On arrondit comme l’énoncé le demande, en regardant le chiffre qui suit celui que l’on garde. Tant que l’on n’a pas fini les calculs, on garde la valeur exacte.',
        rule: '{{36\\pi}} \\text{ : valeur exacte} \\qquad {{\\approx 113{,}1}} \\text{ : valeur approchée}',
        hook: 'Je garde π jusqu’au bout, j’arrondis à la fin',
        example: '\\dfrac{4}{3} \\times \\pi \\times 3^3 = 36\\pi \\approx 113{,}1',
        trap: 'Remplacer π par 3,14 dès le début, ou écrire « = » devant une valeur arrondie',
        exam: 'Je donne la valeur exacte avec $\\pi$, puis la valeur approchée avec le signe ≈ et l’unité',
        chip: '36\\pi {{\\approx}} 113{,}1',
      },
      mistake: {
        title: 'Un affichage coupé',
        subtitle: 'la calculatrice affiche $12\\pi = 37{,}699\\ldots$ ; on demande l’arrondi à l’unité',
        wrongText: 'Je garde ce qui est avant la virgule : $12\\pi \\approx 37$.',
        why: 'Le chiffre qui suit l’unité est $6$ : il n’a pas été regardé, le nombre a été coupé et non arrondi.',
        rightText:
          'Le chiffre des dixièmes est $6$, qui est au moins $5$ : on arrondit au-dessus, $12\\pi \\approx 38$.',
      },
      example: {
        title: 'La réserve des flotteurs',
        subtitle: 'une bouée ronde de rayon $3$ dm',
        formula: 'V = \\dfrac{4}{3} \\times \\pi \\times 3^3 = 36\\pi \\approx 113{,}1 \\text{ L}',
        text: 'On calcule $\\dfrac{4}{3} \\times 27 = 36$ et l’on garde $\\pi$ : la valeur exacte est $36\\pi$ litres. La calculatrice donne ensuite $113{,}097\\ldots$, soit $113{,}1$ litres au dixième.',
      },
      quiz: [
        {
          q: 'La valeur exacte du volume d’un cylindre de rayon $2$ cm et de hauteur $5$ cm est…',
          options: ['$20\\pi$ cm³', '$62{,}8$ cm³', '$10\\pi$ cm³'],
          why: '$\\pi \\times 2^2 \\times 5 = 20\\pi$ : la valeur exacte garde $\\pi$.',
        },
        {
          q: 'La calculatrice affiche $50{,}265\\ldots$ L’arrondi au dixième est…',
          options: ['$50{,}3$', '$50{,}2$', '$50{,}27$'],
          why: 'Le chiffre des centièmes est $6$ : le dixième passe de $2$ à $3$.',
        },
      ],
    },
    {
      id: 'decomposer',
      point: 'P3',
      kind: 'method',
      type: 'methodes',
      link: 'Puis',
      card: { title: 'Décomposer un solide', subtitle: 'retrouver les solides connus' },
      sheet: {
        title: 'Décomposer un solide en solides connus',
        summary:
          'Beaucoup d’objets sont faits de plusieurs solides connus, posés l’un sur l’autre ou creusés l’un dans l’autre : prisme, pavé droit, cylindre, pyramide, cône, boule, demi-boule. Pour chaque partie, on cherche ses faces : deux disques face à face pour un cylindre, un disque et une pointe pour un cône, un disque sous un dôme pour une demi-boule. On note aussi les longueurs de chaque partie, car deux parties accolées ont souvent le même rayon.',
        rule: '\\text{un solide} \\to {{\\text{des solides connus}}} \\text{, pleins ou en creux}',
        hook: 'Je nomme chaque partie avant de calculer',
        example: '\\text{une balise} \\quad\\longrightarrow\\quad \\text{un cylindre} + \\text{une demi-boule}',
        trap: 'Prendre une demi-boule pour une boule entière, ou un cône pour un cylindre',
        exam: 'Je nomme chaque partie du solide et j’écris ses dimensions avant tout calcul',
        chip: '\\text{balise} = {{\\text{cylindre}}} + {{\\text{demi-boule}}}',
      },
      mistake: {
        title: 'Une boule qui n’en est pas une',
        subtitle: 'un cylindre surmonté d’un dôme de même rayon',
        wrongText: 'La balise est faite d’un cylindre et d’une boule.',
        why: 'Une boule est ronde de tous les côtés : ce dôme a une face plane, un disque posé sur le cylindre.',
        rightText: 'La balise est faite d’un cylindre et d’une demi-boule : le dôme est la moitié d’une boule.',
      },
      example: {
        title: 'L’atelier des bouées',
        subtitle: 'une balise à démonter',
        formula: '\\text{balise} = \\text{cylindre } (r = 3,\\ h = 4) + \\text{demi-boule } (r = 3)',
        text: 'En bas, deux disques face à face : un cylindre. En haut, un dôme posé sur un disque : une demi-boule. Les deux parties ont le même rayon, $3$ dm.',
      },
      quiz: [
        {
          q: 'Un solide a un disque pour base et se termine par une pointe. C’est…',
          options: ['un cône', 'un cylindre', 'une demi-boule'],
          why: 'Un disque et une pointe : un cône.',
        },
        {
          q: 'Un silo est fait d’un cylindre surmonté d’un dôme de même rayon. Le dôme est…',
          options: ['une demi-boule', 'une boule', 'un cône'],
          why: 'Le dôme a une face plane posée sur le cylindre : c’est la moitié d’une boule.',
        },
      ],
    },
    {
      id: 'assemblage',
      point: 'P4',
      kind: 'method',
      type: 'methodes',
      link: 'Et pour finir',
      card: { title: 'Ajouter ou retrancher', subtitle: 'assemblage : +, solide évidé : −' },
      sheet: {
        title: 'Calculer le volume d’un assemblage ou d’un solide évidé',
        summary:
          'Quand un solide est fait de parties pleines accolées, son volume est la somme des volumes de ses parties. Quand un solide est creusé, on retranche le volume du creux du volume du solide plein. On calcule chaque volume en valeur exacte, on additionne ou l’on soustrait, et l’on n’arrondit qu’à la fin. Le volume d’une demi-boule est la moitié de celui de la boule : $\\dfrac{2}{3} \\times \\pi \\times r^3$.',
        rule: '\\text{parties pleines} : V_1 {{+}} V_2 \\qquad \\text{creux} : V_1 {{-}} V_2',
        hook: 'Plein sur plein : j’ajoute. Un creux : je retranche',
        example: '36\\pi + 18\\pi = 54\\pi \\qquad 36\\pi - 18\\pi = 18\\pi',
        trap: 'Ajouter le volume d’un creux, ou arrondir chaque partie avant de les ajouter',
        exam: 'Je calcule chaque volume, j’écris la somme ou la différence, puis j’arrondis une seule fois',
        chip: 'V_1 {{+}} V_2 \\quad V_1 {{-}} V_2',
      },
      mistake: {
        title: 'Un creux ajouté',
        subtitle: 'un cylindre de volume $36\\pi$ L, creusé d’une demi-boule de volume $18\\pi$ L',
        wrongText: '$V = 36\\pi + 18\\pi = 54\\pi$ L.',
        why: 'La demi-boule est un creux : à cet endroit, il n’y a pas de matière.',
        rightText: 'Le volume du creux se retranche : $V = 36\\pi - 18\\pi = 18\\pi$ L.',
      },
      example: {
        title: 'Le quai des balises',
        subtitle: 'un cylindre ($r = 3$ dm, $h = 4$ dm) surmonté d’une demi-boule',
        formula:
          'V = \\pi \\times 3^2 \\times 4 + \\dfrac{2}{3} \\times \\pi \\times 3^3 = 36\\pi + 18\\pi = 54\\pi \\approx 169{,}6 \\text{ L}',
        text: 'Les deux parties sont pleines : leurs volumes s’ajoutent. On garde $\\pi$ jusqu’à la somme, $54\\pi$ litres, puis on arrondit une seule fois.',
      },
      quiz: [
        {
          q: 'Un solide est fait d’un cylindre de volume $40\\pi$ cm³ surmonté d’un cône de volume $10\\pi$ cm³. Son volume est…',
          options: ['$50\\pi$ cm³', '$30\\pi$ cm³', '$400\\pi$ cm³'],
          why: 'Deux parties pleines : les volumes s’ajoutent.',
        },
        {
          q: 'Un cube de volume $64$ cm³ est creusé d’un trou de volume $14$ cm³. Le volume de matière est…',
          options: ['$50$ cm³', '$78$ cm³', '$14$ cm³'],
          why: 'Le volume du creux se retranche : $64 - 14 = 50$.',
        },
      ],
    },
  ],
  takeaway: {
    subtitle: 'la formule de la boule, π gardé, des parties nommées, une somme ou une différence',
    text: 'Le volume d’une boule de rayon r est quatre tiers de π fois r au cube. Je garde π pour la valeur exacte et j’arrondis à la fin pour la valeur approchée. Je décompose un solide en solides connus, puis j’ajoute les volumes des parties pleines et je retranche celui d’un creux.',
    note: 'Un repère utile : 1 dm³ contient 1 litre, et 1 m³ contient 1 000 litres.',
  },
  revision: {
    examples: [
      {
        tag: 'Une boule',
        lines: [
          'Une boule de rayon $6$ cm.',
          '$V = \\dfrac{4}{3} \\times \\pi \\times 6^3 = \\dfrac{4}{3} \\times \\pi \\times 216$.',
          '$V = 288\\pi$ cm³ : c’est la valeur exacte.',
        ],
      },
      {
        tag: 'Exacte, puis approchée',
        lines: [
          'Une boule de diamètre $6$ dm : son rayon mesure $3$ dm.',
          '$V = \\dfrac{4}{3} \\times \\pi \\times 3^3 = 36\\pi$ dm³.',
          '$V \\approx 113{,}1$ dm³, soit environ $113{,}1$ litres.',
        ],
      },
      {
        tag: 'Décomposer',
        lines: [
          'Un silo : un cylindre surmonté d’un dôme de même rayon.',
          'Le bas a deux disques face à face : c’est un cylindre.',
          'Le dôme a une seule face plane : c’est une demi-boule.',
        ],
      },
      {
        tag: 'Ajouter, retrancher',
        lines: [
          'Cylindre ($r = 3$, $h = 4$) et demi-boule ($r = 3$), en décimètres.',
          'Assemblés : $36\\pi + 18\\pi = 54\\pi \\approx 169{,}6$ dm³.',
          'Cylindre creusé de la demi-boule : $36\\pi - 18\\pi = 18\\pi \\approx 56{,}5$ dm³.',
        ],
      },
    ],
    exercises: [
      {
        title: 'La bille',
        level: 1,
        ask: 'Une bille est une boule de rayon $1$ cm. Donne la valeur exacte de son volume.',
        solution: ['$V = \\dfrac{4}{3} \\times \\pi \\times 1^3$.', '$V = \\dfrac{4\\pi}{3}$ cm³.'],
      },
      {
        title: 'Rayon ou diamètre',
        level: 1,
        ask: 'Une boule de pétanque a pour diamètre $8$ cm. Par quel nombre remplace-t-on $r$ dans la formule du volume ?',
        solution: ['Le rayon est la moitié du diamètre.', '$r = 8 \\div 2 = 4$ cm.'],
      },
      {
        title: 'Le ballon',
        level: 2,
        ask: 'Un ballon est une boule de rayon $12$ cm. Calcule son volume : valeur exacte, puis arrondi au cm³.',
        solution: ['$V = \\dfrac{4}{3} \\times \\pi \\times 12^3 = 2\\,304\\pi$ cm³.', '$V \\approx 7\\,238$ cm³.'],
      },
      {
        title: 'La demi-boule',
        level: 3,
        ask: 'Un bol a la forme d’une demi-boule de rayon $6$ cm. Calcule son volume, arrondi au cm³.',
        solution: [
          'Boule entière : $\\dfrac{4}{3} \\times \\pi \\times 6^3 = 288\\pi$ cm³.',
          'Demi-boule : $144\\pi \\approx 452$ cm³.',
        ],
      },
      {
        title: 'Le silo',
        level: 4,
        ask: 'Un silo est un cylindre de rayon $2$ m et de hauteur $6$ m, surmonté d’une demi-boule de rayon $2$ m. Calcule son volume, arrondi au m³.',
        solution: [
          'Cylindre : $\\pi \\times 2^2 \\times 6 = 24\\pi$ m³. Demi-boule : $\\dfrac{2}{3} \\times \\pi \\times 2^3 = \\dfrac{16\\pi}{3}$ m³.',
          '$V = 24\\pi + \\dfrac{16\\pi}{3} = \\dfrac{88\\pi}{3} \\approx 92$ m³.',
        ],
      },
      {
        title: 'Le cube percé',
        level: 5,
        ask: 'Un cube de bois d’arête $10$ cm est percé de part en part par un trou cylindrique de rayon $2$ cm. Calcule le volume de bois restant, arrondi au cm³.',
        solution: [
          'Cube : $10^3 = 1\\,000$ cm³. Trou : $\\pi \\times 2^2 \\times 10 = 40\\pi$ cm³.',
          '$V = 1\\,000 - 40\\pi \\approx 874$ cm³.',
        ],
      },
    ],
    brevet:
      'on écrit la formule utilisée, on remplace les lettres par les nombres, on donne la valeur exacte avec π, puis la valeur approchée avec le signe ≈, l’arrondi demandé et l’unité de volume.',
    next: 'La leçon suivante : « Vitesse, débit, masse volumique ».',
  },
  flat: {
    // « Le monde réglable »: the chapter's story, « Le centre aquatique » — the pool gets its equipment ready for the
    // season (its road: world/places.js — the ball tank, the float store, the buoy workshop, the quay). He WALKS.
    world: 'tunable-world',
    worldName: 'Le centre aquatique',
    emoji: '🏊',
    minutes: 50,
    description:
      'Calculer le volume d’une boule ; donner un volume en valeur exacte avec π, puis en valeur approchée ; décomposer un solide en solides connus ; calculer le volume d’un assemblage ou d’un solide évidé.',
    exclude: ['L’aire de la sphère (lycée)', 'Les sections de solides et les agrandissements (autres chapitres)'],
    modules: {
      warm: {
        desc: 'Six questions éclair : le cube d’un nombre, le volume d’un pavé et d’un cylindre, celui d’un cône.',
      },
      boule: {
        slug: 'le-bac-a-ballons',
        title: 'Le bac à ballons',
        desc: 'Des ballons plongés dans un bac plein : l’eau chassée donne leur volume, et la formule apparaît.',
        action: 'Je trouve la formule de la boule',
        minutes: 10,
      },
      exacte: {
        slug: 'la-reserve-des-flotteurs',
        title: 'La réserve des flotteurs',
        desc: 'Un volume écrit avec π, puis arrondi : la valeur exacte et la valeur approchée.',
        action: 'Je garde π, puis j’arrondis',
        minutes: 10,
      },
      decomposer: {
        slug: 'l-atelier-des-bouees',
        title: 'L’atelier des bouées',
        desc: 'Des bouées à démonter : chaque partie est un solide connu.',
        action: 'Je nomme chaque partie',
        minutes: 8,
      },
      assemblage: {
        slug: 'le-quai-des-balises',
        title: 'Le quai des balises',
        desc: 'Des balises assemblées ou creusées : ajouter les volumes, ou en retrancher un.',
        action: 'J’ajoute ou je retranche',
        minutes: 10,
      },
      fiche: {
        desc: 'La boule, la valeur exacte, les solides décomposés, assemblés ou évidés : un exemple, les pièges, les mots.',
      },
      problem: {
        desc: 'La grande bouée du bassin, comme au brevet : la nommer, calculer chaque partie, puis le tout.',
      },
    },
    practice: {
      nodes: [
        {
          key: 'boule',
          levels: [
            [1, 'formule'],
            [1.1, 'formule', 'rayon'],
          ],
          names: ['Course : la formule', 'Course : le bon rayon'],
          edge: 'La boule',
        },
        {
          key: 'exacte',
          levels: [
            [1.1, 'exact'],
            [1.15, 'exact', 'arrondi'],
          ],
          names: ['Course : avec π', 'Course : arrondir'],
          edge: 'Exacte',
        },
        {
          key: 'decomposer',
          levels: [[1.1, 'parties']],
          names: ['Course : les parties'],
          edge: 'Décomposer',
        },
        {
          key: 'assemblage',
          levels: [[1.15, 'somme']],
          names: ['Course : plus ou moins'],
          edge: 'Assembler',
        },
      ],
      summary: {
        levels: [
          [
            1.15,
            ['formule', { key: 'boule' }],
            ['exact', { key: 'exacte' }],
            ['parties', { key: 'decomposer' }],
            ['somme', { key: 'assemblage' }],
          ],
          [
            1.3,
            ['rayon', { key: 'boule' }],
            ['arrondi', { key: 'exacte' }],
            ['parties', { key: 'decomposer' }],
            ['somme', { key: 'assemblage' }],
          ],
        ],
        names: ['Course : tout le bassin', 'Course : au rythme du brevet'],
        title: 'Défi du brevet',
        text: 'Les quatre clés mêlées, plus vite : la révision avant le brevet.',
        edge: 'Le grand bassin',
      },
      notes: {
        boule: 'Le volume d’une boule : quatre tiers de π fois le rayon au cube. Le rayon, pas le diamètre.',
        exacte: 'La valeur exacte garde π ; la valeur approchée s’écrit avec ≈, arrondie à la fin.',
        decomposer: 'Je nomme chaque partie : cylindre, cône, boule, demi-boule, pavé droit, pyramide.',
        assemblage: 'Parties pleines : j’ajoute les volumes. Un creux : je retranche le sien.',
      },
    },
  },
};
