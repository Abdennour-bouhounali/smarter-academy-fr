/**
 * THE EXERCISE FAMILIES of lesson `grandeurs-composees` — compiled into the 50 sheets of
 * `content/practice/3e/grandeurs-composees/` by `npm run lesson:build -- grandeurs-composees --only bank`.
 * Every answer is COMPUTED from the case: a quotient of two measures and the unit it carries, a product or a quotient
 * that gives a distance, a volume, a mass or a duration, the unit of a calculation worked like a fraction, and whether
 * that unit is the one of the quantity sought. Everyday situations — a cyclist, a tap, a jar of honey, a moving
 * walkway, a trip in two parts, an aquarium to fill, a plate of metal, a water meter — none of the lesson's game (the
 * pool, its river and its pumps). No money.
 */
const INT = 'Un nombre entier';
const DEC = 'Un nombre décimal';
const CODE3 = 'Un nombre : 1, 2 ou 3';
const CODE2 = 'Un nombre : 1 ou 2';
/** A number in a formula: a decimal comma, thousands set apart. */
const t = (v) => {
  const [whole, frac] = String(v).split('.');
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, '\\,');
  return frac ? `${grouped}{,}${frac}` : grouped;
};
const q = (o) => ({ type: 'rational', format: INT, seconds: 60, ...o });
/** A product or a quotient of the case's numbers, freed from the float's dust. */
const exact = (v) => Math.round(v * 1e6) / 1e6;
const whole = (v) => {
  const w = exact(v);
  if (!Number.isInteger(w)) throw new Error(`bank: ${v} is not a whole number`);
  return w;
};
const cap = (s) => s[0].toUpperCase() + s.slice(1);
/** Which unit stands at codes 1, 2, 3 — the right one is always `units[0]`. */
const ORDERS = [
  [0, 1, 2],
  [1, 0, 2],
  [2, 0, 1],
  [1, 2, 0],
  [0, 2, 1],
];
/** A unit, said for ONE of it. */
const ONE = {
  s: 'chaque seconde',
  min: 'chaque minute',
  h: 'chaque heure',
  L: 'chaque litre',
  'cm³': 'chaque centimètre cube',
};
const tex = (op) => (op === '÷' ? '\\div' : '\\times');

/** The question « which unit »: three units offered, one code typed. */
const unitQ = ({ ask, units, order, line, ...more }) => {
  const code = order.indexOf(0) + 1;
  return q({
    ask: `${ask} Écris ${order.map((k, i) => `$${i + 1}$ pour « ${units[k]} »`).join(', ')}.`,
    answer: code,
    result: `${code} (${units[0]})`,
    format: CODE3,
    lines: [line],
    seconds: 45,
    ...more,
  });
};

// —— level 1: two measures, their quotient and its unit ——
const KIND = {
  speed: { the: 'la vitesse moyenne', top: 'la distance', cut: 'divisée', bottom: 'la durée' },
  flow: { the: 'le débit', top: 'le volume écoulé', cut: 'divisé', bottom: 'la durée' },
  dens: { the: 'la masse volumique', top: 'la masse', cut: 'divisée', bottom: 'le volume' },
};
const quotient = ([statement, kind, a, uA, b, uB, order]) => {
  const K = KIND[kind];
  const v = whole(a / b);
  const unit = `${uA}/${uB}`;
  return {
    statement,
    questions: [
      unitQ({
        ask: `Avec ces deux mesures, dans quelle unité exprime-t-on ${K.the} ?`,
        units: [unit, `${uB}/${uA}`, `${uA}·${uB}`],
        order: ORDERS[order],
        look: 'L’unité d’une grandeur composée se construit comme son calcul : repère la mesure que l’on divise par l’autre.',
        direction: `${cap(K.top)} est en ${uA}, ${K.bottom} en ${uB} : on divise ${K.top} par ${K.bottom}.`,
        right: `Des ${uA} divisés par des ${uB} : ${K.the} s’exprime en ${unit}.`,
        wrong:
          'L’unité suit le calcul : d’abord celle de la mesure que l’on divise, puis la barre, qui se lit « par », puis celle de la mesure qui divise.',
        line: `${K.the} : des ${uA} divisés par des ${uB}, des ${unit}`,
      }),
      q({
        ask: `Calcule ${K.the}.`,
        answer: v,
        result: `$${t(v)}$ ${unit}`,
        look: `${cap(K.the)} est un quotient : ${K.top} ${K.cut} par ${K.bottom}.`,
        direction: `Divise $${t(a)}$ par $${t(b)}$.`,
        right: `$${t(a)} \\div ${t(b)} = ${t(v)}$ : $${t(v)}$ ${uA} pour ${ONE[uB]}.`,
        wrong:
          'Vérifie le sens de la division, puis le calcul posé : le résultat dit ce qui correspond à une seule unité.',
        lines: [`$${t(a)} \\div ${t(b)} = ${t(v)}$ ${unit}`],
        seconds: 60,
      }),
    ],
  };
};

/** L1 — a distance and a duration: the unit of the speed, then the speed. */
const vitesse = {
  title: 'Une vitesse moyenne',
  tags: ['vitesse', 'quotient', 'unité composée'],
  point: 'P1',
  points: '02',
  minutes: 3,
  cases: [
    ['Une cycliste parcourt $45$ km en $3$ h.', 'speed', 45, 'km', 3, 'h', 0],
    ['Un sprinteur parcourt $200$ m en $25$ s.', 'speed', 200, 'm', 25, 's', 1],
    ['Un train parcourt $480$ km en $2$ h.', 'speed', 480, 'km', 2, 'h', 2],
    ['Un escargot parcourt $60$ cm en $4$ min.', 'speed', 60, 'cm', 4, 'min', 3],
    ['Un marcheur parcourt $600$ m en $8$ min.', 'speed', 600, 'm', 8, 'min', 4],
  ],
  build: quotient,
};

/** L1 — a volume and a duration, or a mass and a volume: the unit of the quantity, then the quantity. */
const debit = {
  title: 'Un débit, une masse volumique',
  tags: ['débit', 'masse volumique', 'quotient', 'unité composée'],
  point: 'P1',
  points: '02',
  minutes: 3,
  cases: [
    ['Un robinet laisse couler $60$ L en $5$ min.', 'flow', 60, 'L', 5, 'min', 1],
    ['Un pot contient $2$ L de miel ; ce miel a une masse de $2\\,800$ g.', 'dens', 2800, 'g', 2, 'L', 0],
    ['Une source donne $900$ L en $3$ h.', 'flow', 900, 'L', 3, 'h', 3],
    ['Un lingot de cuivre a un volume de $50$ cm³ et une masse de $450$ g.', 'dens', 450, 'g', 50, 'cm³', 4],
    ['Une pomme de douche laisse couler $72$ L en $8$ min.', 'flow', 72, 'L', 8, 'min', 2],
  ],
  build: quotient,
};

// —— level 2 ——
/** L2 — the quantity is known: what it gives for one duration, then for another (for one volume, then another). */
const prevoir = {
  title: 'Une distance, un volume, une masse',
  tags: ['grandeur composée', 'produit', 'distance', 'volume'],
  point: 'P2',
  points: '03',
  minutes: 4,
  cases: [
    ['Un tapis roulant avance à $2$ m/s.', 2, 'm/s', (v) => `Quelle distance parcourt-il en $${v}$ s ?`, 45, 90],
    ['Une randonneuse marche à $4$ km/h.', 4, 'km/h', (v) => `Quelle distance parcourt-elle en $${v}$ h ?`, 3, 5],
    [
      'Un tuyau d’arrosage a un débit de $15$ L/min.',
      15,
      'L/min',
      (v) => `Quel volume d’eau verse-t-il en $${v}$ min ?`,
      12,
      20,
    ],
    ['Une fontaine a un débit de $250$ L/h.', 250, 'L/h', (v) => `Quel volume d’eau verse-t-elle en $${v}$ h ?`, 6, 24],
    [
      'Le fer a une masse volumique de $8$ g/cm³.',
      8,
      'g/cm³',
      (v) => `Quelle est la masse d’un morceau de fer de $${v}$ cm³ ?`,
      50,
      125,
    ],
  ],
  build: ([statement, r, unit, ask, v1, v2]) => {
    const [top, bottom] = unit.split('/');
    const one = (v) => {
      const value = r * v;
      return q({
        ask: ask(v),
        answer: value,
        result: `$${t(value)}$ ${top}`,
        look: `L’unité ${unit} dit ce qui correspond à une seule unité : $${r}$ ${top} pour ${ONE[bottom]}.`,
        direction: `Pour $${v}$ ${bottom}, c’est $${v}$ fois ce qui correspond à $1$ ${bottom}.`,
        right: `$${r} \\times ${v} = ${t(value)}$ ${top}.`,
        wrong: `La mesure connue est en ${bottom}, comme le dénominateur de l’unité ${unit} : la grandeur composée se multiplie par elle.`,
        lines: [`$${r} \\times ${v} = ${t(value)}$ ${top}`],
        seconds: 50,
      });
    };
    return { statement, questions: [one(v1), one(v2)] };
  },
};

/** L2 — a calculation written with its units: the unit of its result, then the result. */
const unite = {
  title: 'L’unité d’un calcul',
  tags: ['unités', 'cohérence', 'simplifier'],
  point: 'P3',
  points: '03',
  minutes: 4,
  cases: [
    [12, 'm/s', '×', 5, 's', ['m', 'm/s²', 's'], 2, '\\dfrac{\\text{m}}{\\text{s}} \\times \\text{s} = \\text{m}'],
    [
      240,
      'L',
      '÷',
      30,
      'L/min',
      ['min', 'L/min', 'L²/min'],
      1,
      '\\text{L} \\div \\dfrac{\\text{L}}{\\text{min}} = \\text{L} \\times \\dfrac{\\text{min}}{\\text{L}} = \\text{min}',
    ],
    [
      150,
      'km',
      '÷',
      50,
      'km/h',
      ['h', 'km²/h', 'km/h'],
      3,
      '\\text{km} \\div \\dfrac{\\text{km}}{\\text{h}} = \\text{km} \\times \\dfrac{\\text{h}}{\\text{km}} = \\text{h}',
    ],
    [
      9,
      'g/cm³',
      '×',
      20,
      'cm³',
      ['g', 'cm³', 'g/cm³'],
      0,
      '\\dfrac{\\text{g}}{\\text{cm}^3} \\times \\text{cm}^3 = \\text{g}',
    ],
    [600, 'L', '÷', 4, 'h', ['L/h', 'h/L', 'L·h'], 4, '\\text{L} \\div \\text{h} = \\dfrac{\\text{L}}{\\text{h}}'],
  ],
  build: ([x, ux, op, y, uy, units, order, work]) => {
    const value = whole(op === '×' ? x * y : x / y);
    return {
      statement: `On effectue le calcul suivant : $${x}$ ${ux} $${tex(op)}$ $${y}$ ${uy}.`,
      questions: [
        unitQ({
          ask: 'Quelle est l’unité du résultat de ce calcul ?',
          units,
          order: ORDERS[order],
          look: 'Les unités se calculent comme des nombres : écris chacune d’elles comme une fraction.',
          direction:
            op === '÷'
              ? 'Diviser par une fraction, c’est multiplier par son inverse. Regarde ensuite ce qui se simplifie.'
              : 'Multiplie les deux unités, puis simplifie ce qui se trouve à la fois au numérateur et au dénominateur.',
          right: `$${work}$.`,
          wrong: 'Une unité présente au numérateur et au dénominateur se simplifie ; une unité seule reste.',
          line: `$${work}$`,
        }),
        q({
          ask: 'Calcule ce résultat.',
          answer: value,
          result: `$${t(value)}$ ${units[0]}`,
          look: 'Les nombres suivent l’opération écrite ; l’unité est celle que tu viens de trouver.',
          direction: `Calcule $${x} ${tex(op)} ${y}$.`,
          right: `$${x} ${tex(op)} ${y} = ${t(value)}$ ${units[0]}.`,
          wrong: 'Refais l’opération écrite sur les deux nombres, sans les échanger.',
          lines: [`$${x} ${tex(op)} ${y} = ${t(value)}$ ${units[0]}`],
          seconds: 50,
        }),
      ],
    };
  },
};

// —— level 3 ——
/** L3 — a quantity and another measure: multiply or divide, then the answer. */
const choisir = {
  title: 'Multiplier ou diviser',
  tags: ['grandeur composée', 'durée', 'distance', 'volume', 'choisir l’opération'],
  point: 'P2',
  points: '03',
  minutes: 5,
  cases: [
    ['Un train roule à $120$ km/h. Combien de temps met-il pour parcourir $360$ km ?', 120, 'km/h', 360, false],
    ['Un robinet a un débit de $12$ L/min. Quel volume d’eau verse-t-il en $15$ min ?', 12, 'L/min', 15, true],
    [
      'Un escalier mécanique avance à $0{,}5$ m/s. Combien de temps faut-il pour parcourir ses $30$ m ?',
      0.5,
      'm/s',
      30,
      false,
    ],
    [
      'L’aluminium a une masse volumique de $2{,}7$ g/cm³. Quelle est la masse d’une pièce d’aluminium de $200$ cm³ ?',
      2.7,
      'g/cm³',
      200,
      true,
    ],
    [
      'Sous l’averse, une gouttière a un débit de $40$ L/min. En combien de temps remplit-elle une cuve de $600$ L ?',
      40,
      'L/min',
      600,
      false,
    ],
  ],
  build: ([statement, r, unit, val, times]) => {
    const [top, bottom] = unit.split('/');
    const value = whole(times ? r * val : val / r);
    const res = times ? top : bottom;
    const calc = times ? `${t(r)} \\times ${t(val)}` : `${t(val)} \\div ${t(r)}`;
    return {
      statement,
      questions: [
        q({
          ask: 'Pour répondre, faut-il multiplier ou diviser les deux nombres de l’énoncé ? Écris $1$ pour « multiplier », $2$ pour « diviser ».',
          answer: times ? 1 : 2,
          result: times ? '1 (multiplier)' : '2 (diviser)',
          format: CODE2,
          look: `Regarde l’unité de la grandeur composée, ${unit}, et l’unité de l’autre nombre.`,
          direction: times
            ? `L’autre nombre est en ${bottom}, comme le dénominateur de ${unit}.`
            : `L’autre nombre est en ${top}, comme le numérateur de ${unit}.`,
          right: times
            ? `Des ${unit} multipliés par des ${bottom} : les ${bottom} se simplifient, il reste des ${top}.`
            : `Des ${top} divisés par des ${unit} : les ${top} se simplifient, il reste des ${bottom}.`,
          wrong: 'Contrôle par les unités : l’opération choisie doit donner l’unité de ce que l’on cherche.',
          lines: [times ? `${unit} × ${bottom} : des ${top}` : `${top} ÷ ${unit} : des ${bottom}`],
          seconds: 45,
        }),
        q({
          ask: `Calcule la réponse, en ${res}.`,
          answer: value,
          result: `$${t(value)}$ ${res}`,
          look: 'L’opération est choisie : il reste à la poser avec les deux nombres de l’énoncé.',
          direction: times
            ? `Multiplie la grandeur composée par la mesure en ${bottom}.`
            : `Divise la mesure en ${top} par la grandeur composée.`,
          right: `$${calc} = ${t(value)}$ ${res}.`,
          wrong: 'Vérifie l’opération choisie, puis l’ordre des deux nombres si c’est une division.',
          lines: [`$${calc} = ${t(value)}$ ${res}`],
          seconds: 70,
        }),
      ],
    };
  },
};

/** L3 — someone's calculation for a quantity sought: its unit, then whether it can be that quantity. */
const controle = {
  title: 'Un calcul à contrôler',
  tags: ['unités', 'cohérence', 'contrôler un résultat'],
  point: 'P3',
  points: '03',
  minutes: 5,
  cases: [
    [
      'Un car roule à $80$ km/h et doit parcourir $240$ km.',
      'la durée du trajet',
      'Inès',
      [240, 'km', '×', 80, 'km/h'],
      ['km²/h', 'h', 'km/h'],
      false,
      1,
      '\\text{km} \\times \\dfrac{\\text{km}}{\\text{h}} = \\dfrac{\\text{km}^2}{\\text{h}}',
    ],
    [
      'Un robinet de $9$ L/min coule pendant $20$ min.',
      'le volume d’eau écoulé',
      'Sacha',
      [9, 'L/min', '×', 20, 'min'],
      ['L', 'L/min²', 'min'],
      true,
      3,
      '\\dfrac{\\text{L}}{\\text{min}} \\times \\text{min} = \\text{L}',
    ],
    [
      'Un ruisseau a un débit de $50$ L/s.',
      'la durée nécessaire au passage de $2\\,000$ L',
      'Malo',
      [2000, 'L', '÷', 50, 'L/s'],
      ['s', 'L²/s', 'L/s'],
      true,
      2,
      '\\text{L} \\div \\dfrac{\\text{L}}{\\text{s}} = \\text{L} \\times \\dfrac{\\text{s}}{\\text{L}} = \\text{s}',
    ],
    [
      'Un bidon contient $30$ L d’huile ; la masse volumique de cette huile est $0{,}9$ kg/L.',
      'la masse de l’huile',
      'Zoé',
      [30, 'L', '÷', 0.9, 'kg/L'],
      ['L²/kg', 'kg', 'kg/L'],
      false,
      4,
      '\\text{L} \\div \\dfrac{\\text{kg}}{\\text{L}} = \\text{L} \\times \\dfrac{\\text{L}}{\\text{kg}} = \\dfrac{\\text{L}^2}{\\text{kg}}',
    ],
    [
      'Une coureuse avance à $5$ m/s.',
      'la distance parcourue en $30$ s',
      'Noa',
      [5, 'm/s', '×', 30, 's'],
      ['m', 'm/s²', 's'],
      true,
      0,
      '\\dfrac{\\text{m}}{\\text{s}} \\times \\text{s} = \\text{m}',
    ],
  ],
  build: ([context, sought, name, [x, ux, op, y, uy], units, fits, order, work]) => ({
    statement: `${context} Pour calculer ${sought}, ${name} écrit : $${t(x)}$ ${ux} $${tex(op)}$ $${t(y)}$ ${uy}.`,
    questions: [
      unitQ({
        ask: `Quelle est l’unité du calcul écrit par ${name} ?`,
        units,
        order: ORDERS[order],
        look: 'Laisse les nombres de côté : écris seulement les unités, chacune comme une fraction.',
        direction:
          op === '÷'
            ? 'Diviser par une fraction, c’est multiplier par son inverse. Regarde ensuite ce qui se simplifie.'
            : 'Multiplie les deux unités, puis simplifie ce qui se trouve à la fois au numérateur et au dénominateur.',
        right: `$${work}$.`,
        wrong: 'Une unité se simplifie seulement si elle est présente au numérateur et au dénominateur.',
        line: `$${work}$`,
      }),
      q({
        ask: `Ce calcul peut-il donner ${sought.replace(/ (au passage|parcourue) .*/, '')} ? Écris $1$ pour « oui », $2$ pour « non ».`,
        answer: fits ? 1 : 2,
        result: fits ? '1 (oui)' : '2 (non)',
        format: CODE2,
        look: 'Demande-toi dans quelle unité se mesure la grandeur cherchée, puis compare avec l’unité du calcul.',
        direction: `L’unité du calcul est ${units[0]}.`,
        right: fits
          ? `L’unité du calcul, ${units[0]}, est bien celle de la grandeur cherchée : le calcul est cohérent.`
          : `L’unité du calcul, ${units[0]}, n’est pas celle de la grandeur cherchée : le résultat est incohérent, l’opération est à revoir.`,
        wrong: 'Un calcul convient seulement si son unité est celle de la grandeur cherchée.',
        lines: [
          fits
            ? `${units[0]} : l’unité cherchée, le calcul est cohérent`
            : `${units[0]} : ce n’est pas l’unité cherchée`,
        ],
        seconds: 40,
      }),
    ],
  }),
};

// —— level 4 ——
/** L4 — a trip in two parts: the first distance, the whole distance, the average speed of the whole. */
const trajet = {
  title: 'Un trajet en deux parties',
  tags: ['vitesse moyenne', 'distance', 'durée', 'problème'],
  point: 'P2',
  points: '04',
  minutes: 7,
  brevet: 2,
  cases: [
    ['Une cycliste roule $A$ h à $V$ km/h, puis $B$ h à $W$ km/h.', 2, 18, 1, 12],
    ['Une voiture roule $A$ h à $V$ km/h sur l’autoroute, puis $B$ h à $W$ km/h sur une route.', 2, 90, 1, 60],
    ['Un coureur de trail marche $A$ h à $V$ km/h dans la montée, puis court $B$ h à $W$ km/h.', 3, 4, 1, 8],
    ['Une péniche navigue $A$ h à $V$ km/h, puis $B$ h à $W$ km/h dans un canal étroit.', 4, 10, 1, 5],
    ['Un autocar roule $A$ h à $V$ km/h, puis $B$ h à $W$ km/h dans la montagne.', 3, 90, 2, 40],
  ],
  build: ([text, a, v, b, w]) => {
    const d1 = a * v;
    const d2 = b * w;
    const total = d1 + d2;
    const hours = a + b;
    const mean = whole(total / hours);
    if (mean * 2 === v + w) throw new Error('bank: the average speed is the mean of the two speeds');
    return {
      statement: text
        .replace('$A$', `$${a}$`)
        .replace('$V$', `$${v}$`)
        .replace('$B$', `$${b}$`)
        .replace('$W$', `$${w}$`),
      questions: [
        q({
          ask: 'Quelle distance est parcourue pendant la première partie du trajet, en kilomètres ?',
          answer: d1,
          result: `$${d1}$ km`,
          look: 'Pendant la première partie, la vitesse et la durée sont connues.',
          direction: `À $${v}$ km/h, $${v}$ km sont parcourus à chaque heure, pendant $${a}$ h.`,
          right: `$${v} \\times ${a} = ${d1}$ km.`,
          wrong: 'Une distance : la vitesse multipliée par la durée, avec les nombres de la première partie.',
          lines: [`$${v} \\times ${a} = ${d1}$ km`],
          seconds: 50,
        }),
        q({
          ask: 'Quelle est la distance totale du trajet, en kilomètres ?',
          answer: total,
          result: `$${total}$ km`,
          look: 'Il manque la distance de la seconde partie : elle se calcule comme la première.',
          direction: 'Calcule la distance de la seconde partie, puis ajoute les deux distances.',
          right: `Seconde partie : $${w} \\times ${b} = ${d2}$ km. En tout : $${d1} + ${d2} = ${total}$ km.`,
          wrong: 'Chaque partie a sa vitesse et sa durée : calcule les deux distances avant de les ajouter.',
          lines: [`$${w} \\times ${b} = ${d2}$ km`, `$${d1} + ${d2} = ${total}$ km`],
          seconds: 80,
        }),
        q({
          ask: 'Calcule la vitesse moyenne sur l’ensemble du trajet, en km/h.',
          answer: mean,
          result: `$${mean}$ km/h`,
          look: 'La vitesse moyenne du trajet : la distance totale divisée par la durée totale.',
          direction: `Le trajet dure $${a} + ${b} = ${hours}$ h en tout.`,
          right: `$${total} \\div ${hours} = ${mean}$ km/h.`,
          wrong:
            'La vitesse moyenne n’est pas la moyenne des deux vitesses : la partie qui dure le plus longtemps compte davantage.',
          lines: [`durée : $${a} + ${b} = ${hours}$ h`, `$${total} \\div ${hours} = ${mean}$ km/h`],
          points: ['P1'],
          seconds: 80,
        }),
      ],
    };
  },
};

/** L4 — a container shaped like a box and a tap: its volume in litres, then the duration of its filling. */
const remplir = {
  title: 'Remplir un récipient',
  tags: ['débit', 'durée', 'volume', 'pavé droit', 'problème'],
  point: 'P2',
  points: '04',
  minutes: 7,
  cases: [
    ['Un aquarium', 8, 4, 5, 8],
    ['Une baignoire', 15, 6, 4, 12],
    ['Un abreuvoir', 20, 5, 4, 16],
    ['Une cuve de jardin', 10, 10, 12, 40],
    ['Un évier', 5, 4, 2, 8],
  ],
  build: ([thing, L, l, h, D]) => {
    const volume = L * l * h;
    const minutes = whole(volume / D);
    return {
      statement: `${thing} a la forme d’un pavé droit long de $${L}$ dm, large de $${l}$ dm et haut de $${h}$ dm. Pour remplir ce récipient, on ouvre un robinet dont le débit est de $${D}$ L/min. On rappelle qu’un décimètre cube contient un litre.`,
      questions: [
        q({
          ask: 'Quel est le volume de ce récipient, en litres ?',
          answer: volume,
          result: `$${t(volume)}$ L`,
          look: 'Le volume d’un pavé droit : longueur × largeur × hauteur. Avec des décimètres, il est en dm³.',
          direction: 'Multiplie les trois dimensions ; chaque dm³ contient un litre.',
          right: `$${L} \\times ${l} \\times ${h} = ${t(volume)}$ dm³, soit $${t(volume)}$ L.`,
          wrong: 'Multiplie les trois dimensions, sans en oublier une et sans les ajouter.',
          lines: [`$${L} \\times ${l} \\times ${h} = ${t(volume)}$ dm³`, `$${t(volume)}$ L`],
          seconds: 70,
        }),
        q({
          ask: 'Combien de minutes faut-il pour le remplir entièrement ?',
          answer: minutes,
          result: `$${minutes}$ min`,
          look: `Le robinet verse $${D}$ litres à chaque minute : combien de fois $${D}$ litres dans le volume à remplir ?`,
          direction: 'Divise le volume du récipient par le débit du robinet.',
          right: `$${t(volume)} \\div ${D} = ${minutes}$ min. Les unités : des L divisés par des L/min donnent des min.`,
          wrong:
            'Une durée : le volume divisé par le débit. Contrôle par les unités : le résultat doit être en minutes.',
          lines: [`$${t(volume)} \\div ${D} = ${minutes}$ min`],
          seconds: 80,
        }),
      ],
    };
  },
};

// —— level 5 ——
/** L5 — a block of one matter: its mass per volume, then the mass of another piece, the volume of a third. */
const matiere = {
  title: 'La matière d’un objet',
  tags: ['masse volumique', 'masse', 'volume', 'problème'],
  point: 'P2',
  points: '05',
  minutes: 8,
  brevet: 2,
  calculator: true,
  cases: [
    ['Une plaque de fer', 10, 5, 2, 800, 30, 400],
    ['Un pavé de verre', 10, 4, 5, 500, 60, 100],
    ['Un lingot de cuivre', 5, 4, 3, 540, 20, 900],
    ['Un bloc de glace', 10, 10, 5, 450, 200, 90],
    ['Une cale en aluminium', 10, 5, 4, 540, 50, 270],
  ],
  build: ([thing, a, b, c, mass, v2, m3]) => {
    const volume = a * b * c;
    const rho = exact(mass / volume);
    const m2 = whole(rho * v2);
    const v3 = whole(m3 / rho);
    return {
      statement: `${thing} a la forme d’un pavé droit de $${a}$ cm sur $${b}$ cm sur $${c}$ cm. Sa masse est de $${mass}$ g.`,
      questions: [
        q({
          ask: 'Calcule la masse volumique de sa matière, en g/cm³.',
          answer: rho,
          result: `$${t(rho)}$ g/cm³`,
          format: Number.isInteger(rho) ? INT : DEC,
          look: 'La masse volumique est la masse divisée par le volume : il faut d’abord le volume du pavé droit.',
          direction: `Le volume : $${a} \\times ${b} \\times ${c} = ${volume}$ cm³. Divise ensuite la masse par ce volume.`,
          right: `$${mass} \\div ${volume} = ${t(rho)}$ g/cm³ : $${t(rho)}$ g pour chaque centimètre cube.`,
          wrong: 'Vérifie le volume du pavé droit, puis le sens de la division : des grammes divisés par des cm³.',
          lines: [
            `$V = ${a} \\times ${b} \\times ${c} = ${volume}$ cm³`,
            `$${mass} \\div ${volume} = ${t(rho)}$ g/cm³`,
          ],
          points: ['P1'],
          seconds: 120,
        }),
        q({
          ask: `Une autre pièce de la même matière a un volume de $${v2}$ cm³. Quelle est sa masse, en grammes ?`,
          answer: m2,
          result: `$${m2}$ g`,
          look: 'La même matière : la même masse volumique, que tu viens de calculer.',
          direction: 'Multiplie la masse volumique par le volume de cette pièce.',
          right: `$${t(rho)} \\times ${v2} = ${m2}$ g. Les unités : des g/cm³ multipliés par des cm³ donnent des g.`,
          wrong: 'Une masse : la masse volumique multipliée par le volume. Contrôle par les unités.',
          lines: [`$${t(rho)} \\times ${v2} = ${m2}$ g`],
          seconds: 80,
        }),
        q({
          ask: `Une troisième pièce de cette matière a une masse de $${m3}$ g. Quel est son volume, en cm³ ?`,
          answer: v3,
          result: `$${v3}$ cm³`,
          look: 'Cette fois la masse est connue : c’est le volume que l’on cherche.',
          direction: 'Divise la masse de cette pièce par la masse volumique.',
          right: `$${m3} \\div ${t(rho)} = ${v3}$ cm³. Les unités : des g divisés par des g/cm³ donnent des cm³.`,
          wrong: 'Un volume : la masse divisée par la masse volumique. Contrôle par les unités.',
          lines: [`$${m3} \\div ${t(rho)} = ${v3}$ cm³`],
          seconds: 90,
        }),
      ],
    };
  },
};

/** L5 — a water meter read twice: the flow, a duration with it, the unit of a calculation that does not fit. */
const compteur = {
  title: 'Le compteur d’eau',
  tags: ['débit', 'durée', 'unités', 'cohérence', 'problème'],
  point: 'P2',
  points: '05',
  minutes: 8,
  brevet: 2,
  cases: [
    ['Avant l’arrosage du potager', 'Après $T$ min d’arrosage', 1250, 12, 1430, 300, 2],
    ['Avant le remplissage d’une citerne', 'Après $T$ min de remplissage', 4800, 8, 6000, 900, 0],
    ['Avant une douche', 'Après $T$ min de douche', 2360, 6, 2432, 60, 3],
    ['Avant le nettoyage d’une terrasse', 'Après $T$ min de nettoyage', 730, 15, 850, 200, 1],
    ['Avant l’arrosage d’un terrain de sport', 'Après $T$ min d’arrosage', 15200, 30, 17600, 2000, 4],
  ],
  build: ([before, after, i1, minutes, i2, target, order]) => {
    const poured = i2 - i1;
    const flow = whole(poured / minutes);
    const duration = whole(target / flow);
    return {
      statement: `${before}, un compteur d’eau indique $${t(i1)}$ L. ${after.replace('$T$', `$${minutes}$`)}, il indique $${t(i2)}$ L.`,
      questions: [
        q({
          ask: 'Calcule le débit de l’eau, en L/min.',
          answer: flow,
          result: `$${flow}$ L/min`,
          look: 'Le débit est le volume écoulé divisé par la durée : quel volume a traversé le compteur ?',
          direction: `Le volume écoulé : $${t(i2)} - ${t(i1)} = ${t(poured)}$ L, en $${minutes}$ min.`,
          right: `$${t(poured)} \\div ${minutes} = ${flow}$ L/min.`,
          wrong: 'Le compteur ne part pas de zéro : le volume écoulé est la différence des deux relevés.',
          lines: [`$${t(i2)} - ${t(i1)} = ${t(poured)}$ L`, `$${t(poured)} \\div ${minutes} = ${flow}$ L/min`],
          points: ['P1'],
          seconds: 100,
        }),
        q({
          ask: `À ce débit, combien de minutes faut-il pour verser $${t(target)}$ L ?`,
          answer: duration,
          result: `$${duration}$ min`,
          look: 'Le débit dit combien de litres passent à chaque minute.',
          direction: 'Divise le volume à verser par le débit.',
          right: `$${t(target)} \\div ${flow} = ${duration}$ min.`,
          wrong: 'Une durée : le volume divisé par le débit. Le résultat doit être en minutes.',
          lines: [`$${t(target)} \\div ${flow} = ${duration}$ min`],
          seconds: 80,
        }),
        unitQ({
          ask: 'Pour cette durée, Tom propose de multiplier le volume à verser, en L, par le débit, en L/min. Quelle serait l’unité de son résultat ?',
          units: ['L²/min', 'min', 'L/min'],
          order: ORDERS[order],
          look: 'Écris les unités des deux nombres que Tom multiplie : quelque chose se simplifie-t-il ?',
          direction: 'Des litres multipliés par des litres par minute : les litres sont deux fois au numérateur.',
          right:
            '$\\text{L} \\times \\dfrac{\\text{L}}{\\text{min}} = \\dfrac{\\text{L}^2}{\\text{min}}$ : ce n’est pas une durée, le calcul de Tom est incohérent.',
          wrong: 'Une unité se simplifie seulement si elle est présente au numérateur et au dénominateur.',
          line: '$\\text{L} \\times \\dfrac{\\text{L}}{\\text{min}} = \\dfrac{\\text{L}^2}{\\text{min}}$',
          points: ['P3'],
          seconds: 60,
        }),
      ],
    };
  },
};

export default {
  levels: {
    1: [vitesse, debit],
    2: [prevoir, unite],
    3: [choisir, controle],
    4: [trajet, remplir],
    5: [matiere, compteur],
  },
};
