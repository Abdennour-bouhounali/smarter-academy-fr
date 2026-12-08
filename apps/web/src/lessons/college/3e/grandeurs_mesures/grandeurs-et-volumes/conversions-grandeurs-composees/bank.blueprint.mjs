/**
 * THE EXERCISE FAMILIES of lesson `conversions-grandeurs-composees` — compiled into the 50 sheets of
 * `content/practice/3e/conversions-grandeurs-composees/` by
 * `npm run lesson:build -- conversions-grandeurs-composees --only bank`.
 * Every answer is COMPUTED from the case: a speed said in m/s or in km/h, a flow whose duration or whose volume
 * changes of unit, the power of ten between two units of area or of volume, a measure converted with it. Everyday
 * situations — a car, a cheetah, a garden tap, a tablecloth, a tank filled with a hose, a leaking tap, a terrace to
 * pave — none of the lesson's game (the pool, its slide and its pumps). No money.
 */
const INT = 'Un nombre entier';
const DEC = 'Un nombre décimal';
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
const format = (v) => (Number.isInteger(v) ? INT : DEC);
const HOUR = 3600;
const SEC = { s: 1, min: 60, h: 3600 };
const NAME = { s: 'seconde', min: 'minute', h: 'heure' };

// —— level 1 ——
/** L1 — a speed in km/h: the metres of one hour, then the speed in m/s. */
const kmh = {
  title: 'Des km/h aux m/s',
  tags: ['vitesse', 'conversion', 'km/h', 'm/s'],
  point: 'P1',
  points: '02',
  minutes: 3,
  cases: [
    ['Une voiture roule à $72$ km/h.', 'elle', 72],
    ['Un cycliste roule à $18$ km/h.', 'il', 18],
    ['Un autobus roule à $54$ km/h.', 'il', 54],
    ['Un train roule à $108$ km/h.', 'il', 108],
    ['Un scooter roule à $36$ km/h.', 'il', 36],
  ],
  build: ([statement, who, v]) => {
    const metres = v * 1000;
    const ms = whole(metres / HOUR);
    return {
      statement,
      questions: [
        q({
          ask: `Combien de mètres parcourt-${who} en une heure ?`,
          answer: metres,
          result: `$${t(metres)}$ m`,
          look: 'Lis l’unité de la vitesse : des kilomètres, pour une heure de trajet.',
          direction: `Convertis $${v}$ km en mètres : un kilomètre compte $1\\,000$ mètres.`,
          right: `$${v} \\times 1\\,000 = ${t(metres)}$ : $${t(metres)}$ m en une heure.`,
          wrong: 'Vers une unité plus petite, le nombre grandit : multiplie les kilomètres par $1\\,000$.',
          lines: [`$${v}$ km $= ${t(metres)}$ m en $1$ h`],
          seconds: 45,
        }),
        q({
          ask: 'Convertis cette vitesse en m/s.',
          answer: ms,
          result: `$${ms}$ m/s`,
          look: 'Des mètres par seconde : il faut la distance en mètres et la durée en secondes.',
          direction: `Une heure dure $3\\,600$ secondes : divise $${t(metres)}$ par $3\\,600$.`,
          right: `$${t(metres)} \\div 3\\,600 = ${ms}$ : $${ms}$ mètres à chaque seconde.`,
          wrong: 'La durée aussi change d’unité : une heure, ce sont $60 \\times 60$ secondes.',
          lines: [`$${t(metres)}$ m en $3\\,600$ s : $${t(metres)} \\div 3\\,600 = ${ms}$ m/s`],
          seconds: 75,
        }),
      ],
    };
  },
};

/** L1 — a flow whose duration changes: multiply or divide, then the flow. */
const autre = {
  title: 'D’un débit à l’autre',
  tags: ['débit', 'conversion', 'durée'],
  point: 'P2',
  points: '02',
  minutes: 3,
  cases: [
    ['Un robinet de jardin a un débit de $2$ L/s.', 2, 'L', 's', 'min'],
    ['Une fontaine a un débit de $300$ L/min.', 300, 'L', 'min', 's'],
    ['Un goutte-à-goutte a un débit de $4$ L/min.', 4, 'L', 'min', 'h'],
    ['Une source a un débit de $480$ L/h.', 480, 'L', 'h', 'min'],
    ['Une douche a un débit de $0{,}5$ L/s.', 0.5, 'L', 's', 'min'],
  ],
  build: ([statement, v, u, from, to]) => {
    const longer = SEC[to] > SEC[from];
    const f = longer ? SEC[to] / SEC[from] : SEC[from] / SEC[to];
    const out = whole(longer ? v * f : v / f);
    const unit = `${u}/${to}`;
    const [big, small] = longer ? [to, from] : [from, to];
    return {
      statement,
      questions: [
        q({
          ask: `Pour exprimer ce débit en ${unit}, que fait-on ? Écris $1$ pour « multiplier par $${f}$ », $2$ pour « diviser par $${f}$ ».`,
          answer: longer ? 1 : 2,
          result: longer ? `1 (multiplier par $${f}$)` : `2 (diviser par $${f}$)`,
          format: CODE2,
          look: `Compare les deux durées : une ${NAME[to]} est-elle plus longue ou plus courte qu’une ${NAME[from]} ?`,
          direction: `Une ${NAME[big]} dure $${f}$ ${NAME[small]}s.`,
          right: longer
            ? `En une ${NAME[to]}, il s’écoule $${f}$ fois plus qu’en une ${NAME[from]} : on multiplie.`
            : `En une ${NAME[to]}, il s’écoule $${f}$ fois moins qu’en une ${NAME[from]} : on divise.`,
          wrong: 'Demande-toi si, pendant la nouvelle durée, il s’écoule plus d’eau ou moins d’eau.',
          lines: [`$1$ ${big} $= ${f}$ ${small} : on ${longer ? 'multiplie' : 'divise'} par $${f}$`],
          seconds: 45,
        }),
        q({
          ask: `Calcule ce débit en ${unit}.`,
          answer: out,
          result: `$${t(out)}$ ${unit}`,
          look: 'Le volume garde son unité : seule la durée change.',
          direction: `${longer ? 'Multiplie' : 'Divise'} $${t(v)}$ par $${f}$.`,
          right: `$${t(v)} ${longer ? '\\times' : '\\div'} ${f} = ${t(out)}$ : $${t(out)}$ ${unit}.`,
          wrong: 'Reprends le calcul avec le nombre de la première question.',
          lines: [`$${t(v)} ${longer ? '\\times' : '\\div'} ${f} = ${t(out)}$ ${unit}`],
          seconds: 60,
        }),
      ],
    };
  },
};

// —— level 2 ——
/** L2 — a speed in m/s: the metres of one hour, then the speed in km/h. */
const ms = {
  title: 'Des m/s aux km/h',
  tags: ['vitesse', 'conversion', 'm/s', 'km/h'],
  point: 'P1',
  points: '03',
  minutes: 4,
  cases: [
    ['Un guépard court à $30$ m/s.', 'il', 30],
    ['Une sprinteuse court à $10$ m/s.', 'elle', 10],
    ['Un faucon vole à $25$ m/s.', 'il', 25],
    ['Un dauphin nage à $15$ m/s.', 'il', 15],
    ['Le vent souffle à $20$ m/s.', 'il', 20],
  ],
  build: ([statement, who, v]) => {
    const metres = v * HOUR;
    const out = whole(metres / 1000);
    return {
      statement,
      questions: [
        q({
          ask: `À cette vitesse, combien de mètres parcourt-${who} en une heure ?`,
          answer: metres,
          result: `$${t(metres)}$ m`,
          look: 'Une vitesse en m/s donne les mètres parcourus à chaque seconde.',
          direction: `Une heure dure $3\\,600$ secondes : multiplie $${v}$ par $3\\,600$.`,
          right: `$${v} \\times 3\\,600 = ${t(metres)}$ : $${t(metres)}$ m en une heure.`,
          wrong: 'Une heure, ce sont $60$ minutes de $60$ secondes : $3\\,600$ secondes.',
          lines: [`en $1$ h : $${v} \\times 3\\,600 = ${t(metres)}$ m`],
          seconds: 75,
        }),
        q({
          ask: 'Convertis cette vitesse en km/h.',
          answer: out,
          result: `$${out}$ km/h`,
          look: 'Des kilomètres par heure : écris en kilomètres la distance parcourue en une heure.',
          direction: 'Convertis en kilomètres la distance trouvée à la première question.',
          right: `$${t(metres)}$ m $= ${out}$ km : la vitesse est de $${out}$ km/h.`,
          wrong: 'Vers une unité plus grande, le nombre diminue : divise les mètres par $1\\,000$.',
          lines: [`$${t(metres)}$ m $= ${out}$ km : $${out}$ km/h`],
          seconds: 60,
        }),
      ],
    };
  },
};

/** L2 — a flow in m³/h: the litres of one hour, then the flow in L/min. */
const cube = {
  title: 'Des m³/h aux L/min',
  tags: ['débit', 'conversion', 'm³/h', 'L/min'],
  point: 'P2',
  points: '03',
  minutes: 4,
  cases: [
    ['Une pompe de jardin a un débit de $3$ m³/h.', 3],
    ['Une pompe de cave a un débit de $6$ m³/h.', 6],
    ['Une pompe d’arrosage a un débit de $12$ m³/h.', 12],
    ['Un forage a un débit de $9$ m³/h.', 9],
    ['Un petit ruisseau a un débit de $1{,}5$ m³/h.', 1.5],
  ],
  build: ([statement, v]) => {
    const litres = whole(v * 1000);
    const out = whole(litres / 60);
    return {
      statement,
      questions: [
        q({
          ask: 'Combien de litres s’écoulent en une heure ?',
          answer: litres,
          result: `$${t(litres)}$ L`,
          look: 'Un débit en m³/h donne les mètres cubes écoulés en une heure.',
          direction: `Un mètre cube contient $1\\,000$ litres : convertis $${t(v)}$ m³ en litres.`,
          right: `$${t(v)} \\times 1\\,000 = ${t(litres)}$ : $${t(litres)}$ L en une heure.`,
          wrong: 'Le litre est plus petit que le mètre cube : il en faut $1\\,000$ fois plus.',
          lines: [`$${t(v)}$ m³ $= ${t(litres)}$ L en $1$ h`],
          seconds: 60,
        }),
        q({
          ask: 'Convertis ce débit en L/min.',
          answer: out,
          result: `$${out}$ L/min`,
          look: 'Des litres par minute : il faut le volume en litres et la durée en minutes.',
          direction: 'Une heure dure $60$ minutes : partage en $60$ le nombre de litres trouvé.',
          right: `$${t(litres)} \\div 60 = ${out}$ : $${out}$ litres à chaque minute.`,
          wrong: 'En une minute, il s’écoule moins qu’en une heure : on divise par $60$.',
          lines: [`$${t(litres)}$ L en $60$ min : $${t(litres)} \\div 60 = ${out}$ L/min`],
          seconds: 75,
        }),
      ],
    };
  },
};

// —— level 3 ——
/** A length unit's power of ten against the metre. */
const SIDE = { km: 3, m: 0, dm: -1, cm: -2, mm: -3 };
const SUP = { 2: '²', 3: '³' };
const WORDS = {
  2: { what: 'aire', shape: 'Une aire a deux directions', count: 'deux' },
  3: { what: 'volume', shape: 'Un volume a trois directions', count: 'trois' },
};
/** The small unit as it is written: the dm³ may be named L. */
const smallOf = (small, dim, litre) => (litre ? 'L' : `${small}${SUP[dim]}`);

/** L3 — towards a smaller unit: the exponent of 10, then the measure. */
const puissance = {
  title: 'Une puissance de 10',
  tags: ['aire', 'volume', 'puissance de 10', 'conversion'],
  point: 'P3',
  points: '03',
  minutes: 5,
  cases: [
    ['Une nappe a une aire de $2$ m².', 2, 'm', 'cm', 2, false],
    ['Un aquarium a un volume de $3$ m³.', 3, 'm', 'dm', 3, true],
    ['Un carton a un volume de $5$ dm³.', 5, 'dm', 'cm', 3, false],
    ['Un champ a une aire de $4$ km².', 4, 'km', 'm', 2, false],
    ['Un timbre a une aire de $6$ cm².', 6, 'cm', 'mm', 2, false],
  ],
  build: ([statement, v, big, small, dim, litre]) => {
    const p = SIDE[big] - SIDE[small];
    const n = p * dim;
    const W = WORDS[dim];
    const bigU = `${big}${SUP[dim]}`;
    const smallU = smallOf(small, dim, litre);
    const out = v * 10 ** n;
    const side = `$1$ ${big} $= ${t(10 ** p)}$ ${small}`;
    return {
      statement,
      questions: [
        q({
          ask: `On sait que $1$ ${bigU} $= 10^{n}$ ${smallU}. Écris l’exposant $n$.`,
          answer: n,
          result: `${n}`,
          look: `Regarde d’abord la longueur : ${side}${litre ? ', et un litre est un décimètre cube' : ''}.`,
          direction: `${W.shape} : compte la puissance de $10$ du côté ${W.count} fois.`,
          right: `${side}, soit $10^{${p}}$ ${small}. ${W.shape} : $1$ ${bigU} $= 10^{${n}}$ ${smallU}.`,
          wrong: `Ne convertis pas comme une longueur : ${W.shape.toLowerCase()}.`,
          lines: [`$1$ ${bigU} $= 10^{${n}}$ ${smallU}`],
          seconds: 60,
        }),
        q({
          ask: `Convertis ce${dim === 2 ? 'tte aire' : ' volume'} en ${smallU}.`,
          answer: out,
          result: `$${t(out)}$ ${smallU}`,
          look: 'Vers une unité plus petite, il en faut davantage : on multiplie.',
          direction: `Multiplie $${v}$ par $10^{${n}}$.`,
          right: `$${v} \\times 10^{${n}} = ${t(out)}$ : $${t(out)}$ ${smallU}.`,
          wrong: `Multiplier par $10^{${n}}$, c’est décaler la virgule de $${n}$ rangs.`,
          lines: [`$${v} \\times 10^{${n}} = ${t(out)}$ ${smallU}`],
          seconds: 60,
        }),
      ],
    };
  },
};

/** L3 — towards a bigger unit: multiply or divide, then the measure. */
const grande = {
  title: 'Vers une unité plus grande',
  tags: ['aire', 'volume', 'puissance de 10', 'conversion'],
  point: 'P3',
  points: '03',
  minutes: 5,
  cases: [
    ['Une feuille a une aire de $600$ cm².', 600, 'm', 'cm', 2, false],
    ['Une cuve contient $2\\,500$ L.', 2500, 'm', 'dm', 3, true],
    ['Une boîte a un volume de $45\\,000$ cm³.', 45000, 'm', 'cm', 3, false],
    ['Une étiquette a une aire de $350$ mm².', 350, 'cm', 'mm', 2, false],
    ['Un parc a une aire de $250\\,000$ m².', 250000, 'km', 'm', 2, false],
  ],
  build: ([statement, v, big, small, dim, litre]) => {
    const n = (SIDE[big] - SIDE[small]) * dim;
    const bigU = `${big}${SUP[dim]}`;
    const smallU = smallOf(small, dim, litre);
    const out = exact(v / 10 ** n);
    return {
      statement,
      questions: [
        q({
          ask: `On sait que $1$ ${bigU} $= 10^{${n}}$ ${smallU}. Pour convertir en ${bigU}, que fait-on ? Écris $1$ pour « multiplier par $10^{${n}}$ », $2$ pour « diviser par $10^{${n}}$ ».`,
          answer: 2,
          result: `2 (diviser par $10^{${n}}$)`,
          format: CODE2,
          look: `Compare les deux unités : le ${bigU} est plus grand que le ${smallU}.`,
          direction: 'Avec une unité plus grande, il en faut moins pour mesurer la même chose.',
          right: `Le ${bigU} est la plus grande unité : le nombre diminue, on divise par $10^{${n}}$.`,
          wrong: 'Demande-toi si le nombre doit grandir ou diminuer quand l’unité devient plus grande.',
          lines: [`vers une unité plus grande : on divise par $10^{${n}}$`],
          seconds: 45,
        }),
        q({
          ask: `Convertis en ${bigU}.`,
          answer: out,
          result: `$${t(out)}$ ${bigU}`,
          format: format(out),
          look: `Diviser par $10^{${n}}$, c’est décaler la virgule de $${n}$ rangs vers la gauche.`,
          direction: `Divise $${t(v)}$ par $10^{${n}}$.`,
          right: `$${t(v)} \\div 10^{${n}} = ${t(out)}$ : $${t(out)}$ ${bigU}.`,
          wrong: `Compte bien les rangs : $${n}$, pas un de plus, pas un de moins.`,
          lines: [`$${t(v)} \\div 10^{${n}} = ${t(out)}$ ${bigU}`],
          seconds: 75,
        }),
      ],
    };
  },
};

// —— level 4 ——
/** L4 — two speeds in two units: one converted, the faster one, the gap. */
const comparer = {
  title: 'Comparer deux vitesses',
  tags: ['vitesse', 'conversion', 'comparaison'],
  point: 'P1',
  points: '04',
  minutes: 7,
  cases: [
    ['Un lièvre', 'le lièvre', 20, 'Un cheval', 'le cheval', 54],
    ['Un martinet', 'le martinet', 25, 'Une voiture', 'la voiture', 110],
    ['Un skieur', 'le skieur', 15, 'Un cycliste', 'le cycliste', 45],
    ['Un coureur', 'le coureur', 5, 'Une trottinette', 'la trottinette', 25],
    ['Un ballon', 'le ballon', 30, 'Une moto', 'la moto', 100],
  ],
  build: ([A, a, vA, B, b, vB]) => {
    const kmh = whole((vA * HOUR) / 1000);
    const first = kmh > vB;
    const gap = Math.abs(kmh - vB);
    return {
      statement: `${A} file à $${vA}$ m/s. ${B} roule à $${vB}$ km/h.`,
      questions: [
        q({
          ask: `Convertis la vitesse de $${vA}$ m/s en km/h.`,
          answer: kmh,
          result: `$${kmh}$ km/h`,
          look: 'Pour comparer deux vitesses, il faut les dire dans la même unité.',
          direction: `Cherche la distance parcourue en une heure à $${vA}$ m/s, puis écris-la en kilomètres.`,
          right: `$${vA} \\times 3\\,600 = ${t(vA * HOUR)}$ m en une heure, soit $${kmh}$ km : $${kmh}$ km/h.`,
          wrong: 'En une heure, il y a $3\\,600$ secondes ; puis $1\\,000$ mètres font un kilomètre.',
          lines: [`$${vA}$ m/s : $${t(vA * HOUR)}$ m en $1$ h, soit $${kmh}$ km/h`],
          seconds: 90,
        }),
        q({
          ask: `Qui est le plus rapide ? Écris $1$ pour « ${a} », $2$ pour « ${b} ».`,
          answer: first ? 1 : 2,
          result: `${first ? 1 : 2} (${first ? a : b})`,
          format: CODE2,
          look: 'Compare les deux vitesses en km/h.',
          direction: `Compare $${kmh}$ km/h et $${vB}$ km/h.`,
          right: `$${Math.max(kmh, vB)} > ${Math.min(kmh, vB)}$ : ${first ? a : b} est le plus rapide.`,
          wrong: 'Ne compare pas des m/s avec des km/h : utilise ta conversion.',
          lines: [`$${kmh}$ km/h et $${vB}$ km/h : ${first ? a : b} est le plus rapide`],
          seconds: 45,
        }),
        q({
          ask: 'Quel est l’écart entre les deux vitesses, en km/h ?',
          answer: gap,
          result: `$${gap}$ km/h`,
          look: 'Un écart est une différence.',
          direction: `Retranche la plus petite vitesse de la plus grande, en km/h.`,
          right: `$${Math.max(kmh, vB)} - ${Math.min(kmh, vB)} = ${gap}$ : l’écart est de $${gap}$ km/h.`,
          wrong: 'Les deux vitesses doivent être en km/h avant la soustraction.',
          lines: [`$${Math.max(kmh, vB)} - ${Math.min(kmh, vB)} = ${gap}$ km/h`],
          seconds: 45,
        }),
      ],
    };
  },
};

/** L4 — a tank in m³, a hose in L/min: the litres, the minutes, the flow in m³/h. */
const citerne = {
  title: 'Remplir une citerne',
  tags: ['débit', 'volume', 'conversion', 'durée'],
  point: 'P2',
  points: '04',
  minutes: 7,
  cases: [
    [3, 20],
    [2, 25],
    [6, 50],
    [1.5, 10],
    [4.5, 30],
  ],
  build: ([V, D]) => {
    const litres = whole(V * 1000);
    const minutes = whole(litres / D);
    const hourly = exact((D * 60) / 1000);
    return {
      statement: `Une citerne vide a un volume de $${t(V)}$ m³. On la remplit avec un tuyau dont le débit est de $${D}$ L/min.`,
      questions: [
        q({
          ask: 'Quel est le volume de la citerne, en litres ?',
          answer: litres,
          result: `$${t(litres)}$ L`,
          look: 'Le débit est en litres par minute : il faut le volume en litres.',
          direction: `Un mètre cube contient $1\\,000$ litres : convertis $${t(V)}$ m³.`,
          right: `$${t(V)} \\times 1\\,000 = ${t(litres)}$ : la citerne contient $${t(litres)}$ L.`,
          wrong: 'Le litre est plus petit que le mètre cube : le nombre grandit.',
          lines: [`$${t(V)}$ m³ $= ${t(litres)}$ L`],
          seconds: 45,
        }),
        q({
          ask: 'Combien de minutes faut-il pour la remplir ?',
          answer: minutes,
          result: `$${minutes}$ min`,
          look: 'La durée est le volume divisé par le débit, dans des unités qui s’accordent.',
          direction: 'Divise le volume, en litres, par le débit, en litres par minute.',
          right: `$${t(litres)} \\div ${D} = ${minutes}$ : il faut $${minutes}$ min.`,
          wrong: 'Des litres divisés par des litres par minute donnent des minutes : c’est une division.',
          lines: [`$${t(litres)} \\div ${D} = ${minutes}$ min`],
          seconds: 75,
        }),
        q({
          ask: 'Convertis le débit du tuyau en m³/h.',
          answer: hourly,
          result: `$${t(hourly)}$ m³/h`,
          format: format(hourly),
          look: 'Cherche le volume écoulé en une heure, puis écris-le en mètres cubes.',
          direction: `En une heure : $${D} \\times 60$ litres. Puis divise par $1\\,000$.`,
          right: `$${D} \\times 60 = ${t(D * 60)}$ L en une heure, soit $${t(hourly)}$ m³ : $${t(hourly)}$ m³/h.`,
          wrong: 'Deux conversions : la durée (une heure dure $60$ minutes), puis le volume.',
          lines: [`$${D} \\times 60 = ${t(D * 60)}$ L en $1$ h : $${t(hourly)}$ m³/h`],
          seconds: 90,
        }),
      ],
    };
  },
};

// —— level 5 ——
/** L5 — a leak in cm³ per second: the cm³ of an hour, the litres of an hour, the litres of a day. */
const fuite = {
  title: 'Une fuite d’eau',
  tags: ['débit', 'volume', 'puissance de 10', 'conversion'],
  point: 'P2',
  points: '05',
  minutes: 8,
  cases: [
    ['Un robinet', 2],
    ['Une chasse d’eau', 5],
    ['Un tuyau d’arrosage', 6],
    ['Un chauffe-eau', 3],
    ['Un joint de lavabo', 4],
  ],
  build: ([what, v]) => {
    const cubes = v * HOUR;
    const litres = exact(cubes / 1000);
    const day = exact(litres * 24);
    return {
      statement: `${what} fuit : il s’en échappe $${v}$ cm³ d’eau à chaque seconde.`,
      questions: [
        q({
          ask: 'Quel volume d’eau est perdu en une heure, en cm³ ?',
          answer: cubes,
          result: `$${t(cubes)}$ cm³`,
          look: 'Le débit de la fuite est en cm³ par seconde.',
          direction: `Une heure dure $3\\,600$ secondes : multiplie $${v}$ par $3\\,600$.`,
          right: `$${v} \\times 3\\,600 = ${t(cubes)}$ : $${t(cubes)}$ cm³ en une heure.`,
          wrong: 'Une heure, ce sont $60$ minutes de $60$ secondes.',
          lines: [`en $1$ h : $${v} \\times 3\\,600 = ${t(cubes)}$ cm³`],
          seconds: 75,
        }),
        q({
          ask: 'Convertis ce volume en litres.',
          answer: litres,
          result: `$${t(litres)}$ L`,
          format: format(litres),
          look: 'Un litre est un décimètre cube : $1$ L $= 10^3$ cm³.',
          direction: `Divise $${t(cubes)}$ par $1\\,000$.`,
          right: `$${t(cubes)} \\div 1\\,000 = ${t(litres)}$ : $${t(litres)}$ L perdus en une heure.`,
          wrong: 'Dans un décimètre, il y a $10$ centimètres ; un volume a trois directions : $10^3$.',
          lines: [`$1$ L $= 10^3$ cm³ : $${t(cubes)}$ cm³ $= ${t(litres)}$ L`],
          seconds: 75,
        }),
        q({
          ask: 'Quel volume d’eau est perdu en une journée de $24$ heures, en litres ?',
          answer: day,
          result: `$${t(day)}$ L`,
          format: format(day),
          look: 'La fuite perd le même volume à chaque heure.',
          direction: `Multiplie $${t(litres)}$ par $24$.`,
          right: `$${t(litres)} \\times 24 = ${t(day)}$ : $${t(day)}$ L perdus en une journée.`,
          wrong: 'Reprends le volume perdu en une heure, en litres, et multiplie-le par $24$.',
          lines: [`$${t(litres)} \\times 24 = ${t(day)}$ L`],
          seconds: 75,
        }),
      ],
    };
  },
};

/** L5 — a terrace in metres, square slabs in centimetres: the two areas, the number of slabs. */
const terrasse = {
  title: 'Paver une terrasse',
  tags: ['aire', 'puissance de 10', 'conversion', 'problème'],
  point: 'P3',
  points: '05',
  minutes: 8,
  cases: [
    [4, 3, 50],
    [5, 4, 20],
    [6, 2, 25],
    [8, 5, 40],
    [3, 2, 10],
  ],
  build: ([L, l, c]) => {
    const area = L * l;
    const slab = c * c;
    const count = whole((area * 10 ** 4) / slab);
    return {
      statement: `Une terrasse rectangulaire mesure $${L}$ m de long et $${l}$ m de large. On la couvre de dalles carrées de $${c}$ cm de côté.`,
      questions: [
        q({
          ask: 'Quelle est l’aire de la terrasse, en m² ?',
          answer: area,
          result: `$${area}$ m²`,
          look: 'L’aire d’un rectangle : la longueur multipliée par la largeur.',
          direction: `Multiplie $${L}$ par $${l}$.`,
          right: `$${L} \\times ${l} = ${area}$ : la terrasse mesure $${area}$ m².`,
          wrong: 'Une aire se calcule avec une multiplication, pas avec une addition.',
          lines: [`$${L} \\times ${l} = ${area}$ m²`],
          seconds: 45,
        }),
        q({
          ask: 'Quelle est l’aire d’une dalle, en cm² ?',
          answer: slab,
          result: `$${t(slab)}$ cm²`,
          look: 'Une dalle est un carré : son aire est le côté multiplié par le côté.',
          direction: `Multiplie $${c}$ par $${c}$.`,
          right: `$${c} \\times ${c} = ${t(slab)}$ : une dalle mesure $${t(slab)}$ cm².`,
          wrong: 'Le côté multiplié par lui-même, pas par $2$.',
          lines: [`$${c} \\times ${c} = ${t(slab)}$ cm²`],
          seconds: 45,
        }),
        q({
          ask: 'Combien de dalles faut-il pour couvrir toute la terrasse ?',
          answer: count,
          result: `$${t(count)}$ dalles`,
          look: 'Les deux aires doivent être dans la même unité : $1$ m² $= 10^4$ cm².',
          direction: `Convertis $${area}$ m² en cm², puis divise par $${t(slab)}$.`,
          right: `$${area}$ m² $= ${t(area * 10 ** 4)}$ cm². $${t(area * 10 ** 4)} \\div ${t(slab)} = ${t(count)}$ dalles.`,
          wrong: 'Un mètre carré ne vaut pas $100$ cm² : une aire a deux directions.',
          lines: [`$${area}$ m² $= ${t(area * 10 ** 4)}$ cm²`, `$${t(area * 10 ** 4)} \\div ${t(slab)} = ${t(count)}$`],
          seconds: 120,
        }),
      ],
    };
  },
};

export default {
  levels: {
    1: [kmh, autre],
    2: [ms, cube],
    3: [puissance, grande],
    4: [comparer, citerne],
    5: [fuite, terrasse],
  },
};
