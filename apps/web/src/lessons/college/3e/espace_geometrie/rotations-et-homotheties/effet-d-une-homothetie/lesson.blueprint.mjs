/**
 * THE SPEC of lesson `effet-d-une-homothetie` — its rules written ONCE.
 * `npm run lesson:build -- effet-d-une-homothetie --only knowledge,revision,bank` compiles it into the knowledge sheets,
 * the revision page and the exercise bank (with `bank.blueprint.mjs`). It has NO `flat` part: the glue of the flat
 * lesson (index, routes, pack, config, world/index.js, world/evidence.js, world/practice.js) is written by hand, because
 * the lesson has THREE keys for FOUR learning points — P1 (the lengths × |k|) is a beat of the key « aires » and is
 * proved by its ANSWERS (`world/evidence.js › ANSWER_POINTS`), which the glue's one-point-per-key rule refuses (as
 * `reciproque-de-thales` does for its P4).
 * Written by hand beside it: `world/yard.js`, `world/story.js` (its own flat world « La savonnerie », `soap-workshop` —
 * the packing table, the moulding room, the office's sign software; design docs/reports/DESIGN_2D_EFFET_D_UNE_HOMOTHETIE.md),
 * `world/waves.js`. Own numbers; no money. The keys follow the STORY: 🗝 aires (P2, and P1 by its answers), 🗝 volumes
 * (P3), 🗝 nature (P4).
 */
export default {
  id: 'effet-d-une-homothetie',
  concept: {
    title: 'Longueurs, aires et volumes',
    subtitle: 'ce que devient une figure agrandie ou réduite',
    text: 'Une homothétie de rapport $k$ multiplie toutes les longueurs par $|k|$. Une aire n’est pas multipliée par $|k|$ mais par $k^2$ : chaque dimension est multipliée par $|k|$. Un volume est multiplié par $|k|^3$. Les angles, le parallélisme et la nature de la figure ne changent pas : une homothétie ne déforme pas.',
  },
  recall: {
    title: 'L’homothétie',
    subtitle: 'un centre, un rapport',
    formula: "OM' = |k| \\times OM",
    text: 'L’image d’un point $M$ par l’homothétie de centre $O$ et de rapport $k$ est sur la droite $(OM)$, à $|k|$ fois la distance $OM$ : du même côté si $k > 0$, de l’autre côté si $k < 0$.',
    rule: {
      tag: 'À savoir',
      lines: [
        'L’aire d’un rectangle est longueur fois largeur.',
        'Le volume d’un pavé droit est longueur fois largeur fois hauteur.',
      ],
    },
    example: 'Un carré de $3$ cm de côté a une aire de $9$ cm² ; un cube de $3$ cm d’arête, un volume de $27$ cm³.',
    task: {
      ask: 'Un pavé droit mesure $5$ cm sur $2$ cm sur $1{,}5$ cm. Quel est son volume ?',
      solution: ['$V = 5 \\times 2 \\times 1{,}5$.', '$V = 15$ cm³.'],
    },
  },
  keys: [
    {
      id: 'aires',
      point: 'P2',
      points: ['P1', 'P2'],
      kind: 'relationship',
      type: 'formules',
      link: 'D’abord',
      card: { title: 'Les aires : fois $k^2$', subtitle: 'les longueurs fois $|k|$, l’aire fois $k^2$' },
      sheet: {
        title: 'Calculer les longueurs et l’aire de l’image d’une figure',
        summary:
          'Par une homothétie de rapport $k$, chaque longueur de la figure est multipliée par $|k|$. L’aire est multipliée par $k^2$, car la figure est agrandie dans les deux sens : une figure deux fois plus grande se pave avec quatre copies de la petite. Si $k$ est négatif, $k^2$ reste positif.',
        rule: "\\ell' = {{|k|}} \\times \\ell \\qquad \\mathcal{A}' = {{k^2}} \\times \\mathcal{A}",
        hook: 'Deux fois plus grande : quatre fois plus de papier',
        example:
          "k = 3,\\ \\mathcal{A} = 4{,}5 \\text{ cm}^2 \\quad\\longrightarrow\\quad \\mathcal{A}' = 9 \\times 4{,}5 = 40{,}5 \\text{ cm}^2",
        trap: 'Multiplier l’aire par $k$, comme une longueur',
        exam: 'Je calcule $k^2$, puis je multiplie l’aire de départ par $k^2$',
        chip: "\\mathcal{A}' = {{k^2}} \\times \\mathcal{A}",
      },
      mistake: {
        title: 'L’aire multipliée par le rapport',
        subtitle: 'un disque de $7$ cm² agrandi, rapport $2$',
        wrongText: 'L’aire de l’image est $2 \\times 7 = 14$ cm².',
        why: 'Le disque est agrandi dans les deux sens : son aire est multipliée par $2 \\times 2 = 4$.',
        rightText: 'L’aire de l’image est $4 \\times 7 = 28$ cm².',
      },
      example: {
        title: 'L’étiquette des grands pots',
        subtitle: 'deux fois plus grande, pavée par quatre petites',
        formula: '4 \\times 10{,}56 = 42{,}24 \\text{ cm}^2',
        text: 'L’étiquette d’un petit pot mesure $4{,}4$ cm sur $2{,}4$ cm : $10{,}56$ cm². Celle d’un grand pot est deux fois plus grande dans chaque sens : quatre petites étiquettes la recouvrent exactement.',
      },
      quiz: [
        {
          q: 'Une figure d’aire $5$ cm² est agrandie par une homothétie de rapport $3$. Son aire devient…',
          options: ['$45$ cm²', '$15$ cm²', '$8$ cm²'],
          why: 'L’aire est multipliée par $3^2 = 9$ : $9 \\times 5 = 45$.',
        },
        {
          q: 'Par une homothétie de rapport $-2$, une longueur de $3{,}5$ cm devient…',
          options: ['$7$ cm', '$-7$ cm', '$14$ cm'],
          why: 'Une longueur est multipliée par $|k| = 2$ : elle n’est jamais négative.',
        },
      ],
    },
    {
      id: 'volumes',
      point: 'P3',
      kind: 'relationship',
      type: 'formules',
      link: 'Ensuite',
      card: { title: 'Les volumes : fois $|k|^3$', subtitle: 'trois dimensions multipliées par $|k|$' },
      sheet: {
        title: 'Calculer le volume d’un solide agrandi ou réduit',
        summary:
          'Quand un solide est agrandi ou réduit par une homothétie de rapport $k$, sa longueur, sa largeur et sa hauteur sont toutes multipliées par $|k|$ : son volume est multiplié par $|k| \\times |k| \\times |k| = |k|^3$. Un moule deux fois plus grand contient huit fois plus de pâte.',
        rule: "V' = {{|k|^3}} \\times V",
        hook: 'Deux fois plus grand : huit fois plus de pâte',
        example:
          "k = 0{,}5,\\ V = 40 \\text{ cm}^3 \\quad\\longrightarrow\\quad V' = 0{,}125 \\times 40 = 5 \\text{ cm}^3",
        trap: 'Multiplier un volume par $k^2$, comme une aire',
        exam: 'Je calcule $|k|^3$, puis je multiplie le volume de départ par ce nombre',
        chip: "V' = {{|k|^3}} \\times V",
      },
      mistake: {
        title: 'Un volume fois le carré du rapport',
        subtitle: 'une boîte de $11$ cm³ agrandie, rapport $3$',
        wrongText: 'Le volume devient $9 \\times 11 = 99$ cm³.',
        why: 'La boîte est agrandie dans les trois sens : son volume est multiplié par $3 \\times 3 \\times 3 = 27$.',
        rightText: 'Le volume devient $27 \\times 11 = 297$ cm³.',
      },
      example: {
        title: 'Le grand moule',
        subtitle: 'huit savons dans un moule deux fois plus grand',
        formula: '8 \\times 78{,}75 = 630 \\text{ cm}^3',
        text: 'Un savon mesure $7$ cm sur $4{,}5$ cm sur $2{,}5$ cm : $78{,}75$ cm³. Le grand moule est deux fois plus long, plus large et plus haut : deux couches de quatre savons le remplissent.',
      },
      quiz: [
        {
          q: 'Un solide de $6$ cm³ est agrandi par une homothétie de rapport $2$. Son volume devient…',
          options: ['$48$ cm³', '$24$ cm³', '$12$ cm³'],
          why: 'Le volume est multiplié par $2^3 = 8$ : $8 \\times 6 = 48$.',
        },
        {
          q: 'Un solide est réduit par une homothétie de rapport $0{,}5$. Son volume est…',
          options: ['divisé par $8$', 'divisé par $2$', 'divisé par $4$'],
          why: '$0{,}5^3 = 0{,}125$, c’est-à-dire un huitième.',
        },
      ],
    },
    {
      id: 'nature',
      point: 'P4',
      kind: 'definition',
      type: 'definitions',
      link: 'Et pour finir',
      card: { title: 'Ce que l’homothétie garde', subtitle: 'les angles, le parallélisme, la nature' },
      sheet: {
        title: 'Justifier la nature de l’image d’une figure',
        summary:
          'Une homothétie conserve les angles et le parallélisme : l’image d’un losange est un losange, celle d’un rectangle un rectangle, celle d’un triangle isocèle un triangle isocèle. Seules les longueurs changent, toutes multipliées par $|k|$. Une transformation qui étire dans un seul sens n’est pas une homothétie : elle change les angles.',
        rule: '\\text{angles et parallélisme } {{\\text{conservés}}}',
        hook: 'Agrandir sans déformer',
        example:
          '\\text{un losange d’angle } 50^\\circ \\quad\\longrightarrow\\quad \\text{un losange d’angle } 50^\\circ',
        trap: 'Multiplier un angle par le rapport',
        exam: 'J’écris : « une homothétie conserve les angles et le parallélisme, donc l’image est un … »',
        chip: '\\text{angles } {{\\text{conservés}}}',
      },
      mistake: {
        title: 'Un angle multiplié par k',
        subtitle: 'un triangle d’angle $40^\\circ$, rapport $2$',
        wrongText: 'Sur l’image, cet angle mesure $2 \\times 40 = 80^\\circ$.',
        why: 'Une homothétie conserve les angles : seules les longueurs sont multipliées.',
        rightText: 'Sur l’image, cet angle mesure encore $40^\\circ$.',
      },
      example: {
        title: 'Le logo retourné',
        subtitle: 'un losange agrandi de l’autre côté du centre',
        formula: '64^\\circ \\longrightarrow 64^\\circ',
        text: 'Le logiciel agrandit le losange du logo avec le rapport $-2{,}4$ : l’image est retournée, ses côtés sont parallèles à ceux du logo, ses angles mesurent encore $64^\\circ$ et $116^\\circ$. C’est un losange.',
      },
      quiz: [
        {
          q: 'L’image d’un rectangle par une homothétie de rapport $-3$ est…',
          options: ['un rectangle', 'un parallélogramme quelconque', 'un carré'],
          why: 'Les angles droits sont conservés : l’image est un rectangle.',
        },
        {
          q: 'Un triangle a un angle de $35^\\circ$. Par une homothétie de rapport $4$, cet angle devient…',
          options: ['$35^\\circ$', '$140^\\circ$', '$8{,}75^\\circ$'],
          why: 'Une homothétie conserve les angles.',
        },
      ],
    },
  ],
  takeaway: {
    subtitle: 'longueurs, aires et volumes agrandis',
    text: 'Par une homothétie de rapport $k$, les longueurs sont multipliées par $|k|$, les aires par $k^2$ et les volumes par $|k|^3$. Les angles, le parallélisme et la nature de la figure sont conservés : l’image a la même forme, en plus grand ou en plus petit.',
    note: 'Une figure étirée dans un seul sens n’est pas l’image par une homothétie : ses angles changent.',
  },
  revision: {
    examples: [
      {
        tag: 'Une aire',
        lines: [
          'Un triangle d’aire $6$ cm² est agrandi par une homothétie de rapport $1{,}5$.',
          '$k^2 = 1{,}5^2 = 2{,}25$.',
          'L’aire de l’image est $2{,}25 \\times 6 = 13{,}5$ cm².',
        ],
      },
      {
        tag: 'Un volume',
        lines: [
          'Une boîte de $250$ cm³ est réduite par une homothétie de rapport $0{,}4$.',
          '$0{,}4^3 = 0{,}064$.',
          'Le volume de la réduction est $0{,}064 \\times 250 = 16$ cm³.',
        ],
      },
      {
        tag: 'La maquette',
        lines: [
          'La maquette d’un hangar est une réduction de rapport $0{,}02$ ; son toit a une aire de $0{,}6$ m².',
          'Le hangar est l’agrandissement de rapport $50$ : son toit a une aire de $50^2 \\times 0{,}6 = 1\\,500$ m².',
          'Les angles du toit sont les mêmes que sur la maquette.',
        ],
      },
    ],
    traps: [
      {
        tag: 'Étirer n’est pas agrandir',
        lines: [
          'Une photo étirée seulement en largeur n’est pas l’image par une homothétie.',
          'Ses angles changent : un cercle devient une ellipse.',
        ],
      },
    ],
    exercises: [
      {
        title: 'Une longueur',
        level: 1,
        ask: 'Par une homothétie de rapport $-2{,}5$, un segment de $4{,}4$ cm a pour image un segment de quelle longueur ?',
        solution: ['$|k| = 2{,}5$.', 'L’image mesure $2{,}5 \\times 4{,}4 = 11$ cm.'],
      },
      {
        title: 'Une aire',
        level: 1,
        ask: 'Un rectangle d’aire $8$ cm² est agrandi par une homothétie de rapport $3$. Calcule l’aire de l’image.',
        solution: ['$k^2 = 9$.', '$9 \\times 8 = 72$ cm².'],
      },
      {
        title: 'Un volume',
        level: 2,
        ask: 'Un cube de $5$ cm³ est agrandi par une homothétie de rapport $2$. Calcule le volume de l’image.',
        solution: ['$2^3 = 8$.', '$8 \\times 5 = 40$ cm³.'],
      },
      {
        title: 'Une réduction',
        level: 3,
        ask: 'Un vase de $1\\,600$ cm³ est réduit par une homothétie de rapport $0{,}5$. Quel est le volume de la réduction ?',
        solution: ['$0{,}5^3 = 0{,}125$.', '$0{,}125 \\times 1\\,600 = 200$ cm³.'],
      },
      {
        title: 'Retrouver le rapport',
        level: 4,
        ask: 'L’aire d’une figure passe de $3$ cm² à $27$ cm² par un agrandissement. Quel est le rapport ?',
        solution: ['$27 \\div 3 = 9$, donc $k^2 = 9$.', 'Le rapport est $k = 3$ : les longueurs sont triplées.'],
      },
      {
        title: 'La nature de l’image',
        level: 5,
        ask: 'Un losange a un angle de $58^\\circ$ et un côté de $2{,}5$ cm. Il est transformé par une homothétie de rapport $-2$. Quelle est la nature de l’image ? Donne un de ses angles et son côté.',
        solution: [
          'Une homothétie conserve les angles et le parallélisme : l’image est un losange.',
          'Un de ses angles mesure $58^\\circ$ et son côté $2 \\times 2{,}5 = 5$ cm.',
        ],
      },
    ],
    brevet:
      'on donne le rapport ; on écrit que les longueurs sont multipliées par $|k|$, les aires par $k^2$, les volumes par $|k|^3$ ; on justifie la nature de l’image par la conservation des angles et du parallélisme.',
    next: 'La leçon suivante : « Frises, pavages et rosaces ».',
  },
};
