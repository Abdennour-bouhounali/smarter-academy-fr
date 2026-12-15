/**
 * THE EXERCISE FAMILIES of lesson `demontrer-en-geometrie` — compiled into the 50 sheets of
 * `content/practice/3e/demontrer-en-geometrie/` by `npm run lesson:build -- demontrer-en-geometrie --only bank`.
 * Every answer is COMPUTED from the case: a length kept by a rotation, two perpendiculars then Thalès, a point image by
 * a homothety, Pythagoras then a rotation, a hatch under a slope (two perpendiculars, Thalès, a rotation). Everyday
 * situations — a big wheel, a door, a gate, a garage, a loft, a stage, a bookcase — none of the lesson's game (the DIY
 * store's desk, the van's ramp, the attic's hatch). No money. Every length is named in the statement (« $RD = 60$ cm »):
 * its oracle reads them there. Its oracle: scripts/practice-oracle/demontrer-en-geometrie.mjs.
 */
const DEC = 'Un nombre décimal, avec une virgule si besoin';
/** A number in a formula: a decimal comma, thousands set apart. */
const t = (v) => {
  const [whole, frac] = String(Math.abs(v)).split('.');
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, '\\,');
  return `${v < 0 ? '-' : ''}${frac ? `${grouped}{,}${frac}` : grouped}`;
};
const q = (o) => ({ type: 'rational', format: DEC, seconds: 90, ...o });
/** A product or a quotient of the case's numbers, freed from the float's dust. */
const exact = (v) => Math.round(v * 1e9) / 1e9;
const frac = (a, b) => `\\dfrac{${a}}{${b}}`;

// —— level 1 ——
/** L1 — a rotation keeps the lengths: the useful datum is the length, not the angle. */
const garde = {
  title: 'Une longueur gardée par une rotation',
  tags: ['rotation', 'données utiles', 'longueurs conservées'],
  point: 'P1',
  points: '02',
  minutes: 3,
  cases: [
    ['La nacelle $A$ d’une grande roue', 70, 6.2, 2.7],
    ['Le coin $A$ d’une porte de garage', 35, 11.5, 4.6],
    ['Le bout $A$ d’une aiguille d’horloge', 120, 4.8, 3.9],
    ['Le coin $A$ d’un portail', 90, 9.6, 5.3],
    ['La pointe $A$ d’une éolienne', 25, 15.2, 6.4],
  ],
  build: ([what, angle, a, b]) => ({
    statement: `${what} tourne autour du point $O$ : $A'$ est l’image de $A$ par la rotation de centre $O$ et d’angle $${angle}^\\circ$, et $B'$ celle d’un point $B$. On sait que $OA = ${t(a)}$ cm et $AB = ${t(b)}$ cm.`,
    questions: [
      q({
        ask: "Calcule $OA'$, en cm.",
        answer: a,
        result: `$OA' = ${t(a)}$ cm`,
        look: 'Cherche la propriété de la rotation qui parle des longueurs.',
        direction: 'Une rotation conserve les longueurs : l’angle ne sert pas ici.',
        right: `On sait que $A'$ est l’image de $A$ par une rotation de centre $O$ ; or une rotation conserve les longueurs ; donc $OA' = OA = ${t(a)}$ cm.`,
        wrong: 'Une rotation ne change aucune longueur : l’angle ne se mélange pas aux longueurs.',
        lines: [`$OA' = OA = ${t(a)}$ cm`],
        seconds: 45,
      }),
      q({
        ask: "Calcule $A'B'$, en cm.",
        answer: b,
        result: `$A'B' = ${t(b)}$ cm`,
        look: 'Le segment $[A’B’]$ est l’image du segment $[AB]$.',
        direction: 'L’image d’un segment par une rotation a la même longueur.',
        right: `Une rotation conserve les longueurs : $A'B' = AB = ${t(b)}$ cm.`,
        wrong: 'L’image d’un segment par une rotation a la même longueur que lui.',
        lines: [`$A'B' = AB = ${t(b)}$ cm`],
        seconds: 45,
      }),
    ],
  }),
};

/** L1 — two perpendiculars to one line, so parallel; then Thalès: the quotient, then the length. */
const perpThales = {
  title: 'Deux perpendiculaires, puis Thalès',
  tags: ['droites parallèles', 'théorème de Thalès', 'étapes'],
  point: 'P2',
  points: '03',
  minutes: 4,
  cases: [
    [36, 90, 25],
    [48, 80, 35],
    [27, 108, 64],
    [84, 120, 55],
    [33, 110, 90],
  ],
  build: ([RD, RF, TF]) => {
    const k = exact(RD / RF);
    const CD = exact((TF * RD) / RF);
    return {
      statement: `Les points $R, D, F$ sont alignés, ainsi que $R, C, T$. On sait que $(CD) \\perp (RF)$ et $(TF) \\perp (RF)$, avec $RD = ${t(RD)}$ cm, $RF = ${t(RF)}$ cm et $TF = ${t(TF)}$ cm.`,
      questions: [
        q({
          ask: 'Les droites $(CD)$ et $(TF)$ sont parallèles. Calcule le quotient $\\dfrac{RD}{RF}$.',
          answer: k,
          result: `$${t(k)}$`,
          look: 'Deux droites perpendiculaires à une même droite sont parallèles : c’est l’étape 1.',
          direction: `Divise $${t(RD)}$ par $${t(RF)}$.`,
          right: `$${frac(t(RD), t(RF))} = ${t(k)}$.`,
          wrong: 'Le quotient met la longueur du petit triangle sur celle du grand.',
          lines: [`$${frac('RD', 'RF')} = ${frac(t(RD), t(RF))} = ${t(k)}$`],
          seconds: 60,
        }),
        q({
          ask: 'Calcule $CD$, en cm.',
          answer: CD,
          result: `$CD = ${t(CD)}$ cm`,
          look: 'Avec $(CD) \\parallel (TF)$, le théorème de Thalès donne $\\dfrac{RD}{RF} = \\dfrac{CD}{TF}$.',
          direction: `Multiplie $${t(TF)}$ par le quotient $${t(k)}$.`,
          right: `D’après le théorème de Thalès, $${frac('RD', 'RF')} = ${frac('CD', 'TF')}$, donc $CD = ${t(TF)} \\times ${t(k)} = ${t(CD)}$ cm.`,
          wrong: 'Thalès : $\\dfrac{CD}{TF}$ est égal à $\\dfrac{RD}{RF}$ ; multiplie $TF$ par ce quotient.',
          lines: [`$CD = ${t(TF)} \\times ${frac(t(RD), t(RF))} = ${t(CD)}$ cm`],
        }),
      ],
    };
  },
};

// —— level 2 ——
/** L2 — the point of a slope above H: the image of E by the homothety of centre A and ratio AH/AM. */
const homothetie = {
  title: 'Un point image par une homothétie',
  tags: ['homothétie', 'rapport', 'théorème de Thalès'],
  point: 'P3',
  points: '03',
  minutes: 4,
  cases: [
    [250, 100, 170],
    [320, 80, 150],
    [200, 130, 160],
    [140, 35, 128],
    [240, 156, 175],
  ],
  build: ([AM, AH, ME]) => {
    const k = exact(AH / AM);
    const HK = exact(k * ME);
    return {
      statement: `Sous un escalier, la marche la plus haute est à $ME = ${t(ME)}$ cm au-dessus du point $M$ du sol, avec $(ME) \\perp (AM)$ et $AM = ${t(AM)}$ cm. Le point $H$ du sol est sur $[AM]$, à $AH = ${t(AH)}$ cm de $A$ ; $K$ est le point de $[AE]$ à la verticale de $H$.`,
      questions: [
        q({
          ask: '$K$ est l’image de $E$ par l’homothétie de centre $A$ et de rapport $\\dfrac{AH}{AM}$. Calcule ce rapport.',
          answer: k,
          result: `$${t(k)}$`,
          look: 'Le rapport est un quotient de deux longueurs depuis le centre $A$.',
          direction: `Divise $${t(AH)}$ par $${t(AM)}$.`,
          right: `$${frac('AH', 'AM')} = ${frac(t(AH), t(AM))} = ${t(k)}$.`,
          wrong: 'Le rapport d’une réduction est plus petit que $1$ : $AH$ sur $AM$.',
          lines: [`$k = ${frac(t(AH), t(AM))} = ${t(k)}$`],
          seconds: 60,
        }),
        q({
          ask: 'Calcule $HK$, en cm.',
          answer: HK,
          result: `$HK = ${t(HK)}$ cm`,
          look: 'Une homothétie de rapport $k$ multiplie les longueurs par $k$.',
          direction: `Multiplie $${t(ME)}$ par $${t(k)}$.`,
          right: `L’homothétie envoie $[ME]$ sur $[HK]$ : $HK = ${t(k)} \\times ${t(ME)} = ${t(HK)}$ cm.`,
          wrong: 'Multiplie la longueur $ME$ par le rapport.',
          lines: [`$HK = ${t(k)} \\times ${t(ME)} = ${t(HK)}$ cm`],
        }),
      ],
    };
  },
};

/** L2 — Pythagoras gives the diagonal; a rotation about the corner keeps it: how high the far corner rises. */
const diagonale = {
  title: 'Pythagore, puis une rotation',
  tags: ['théorème de Pythagore', 'rotation', 'enchaîner'],
  point: 'P3',
  points: '03',
  minutes: 4,
  cases: [
    ['Une bibliothèque', 120, 50, 125],
    ['Un matelas', 80, 60, 96],
    ['Un panneau de décor', 160, 36, 158],
    ['Un buffet', 105, 100, 142],
    ['Une porte d’armoire', 175, 60, 181],
  ],
  build: ([what, PT, TC, h]) => {
    const PC = exact(Math.sqrt(PT * PT + TC * TC));
    const over = exact(PC - h);
    return {
      statement: `${what}, couché sur le côté, est le rectangle $PTCQ$ : $P$ et $T$ sont au sol, $PT = ${t(PT)}$ cm et $TC = ${t(TC)}$ cm. On le redresse en le faisant tourner autour de $P$, sous un plafond à $${t(h)}$ cm du sol.`,
      questions: [
        q({
          ask: 'Calcule $PC$, en cm.',
          answer: PC,
          result: `$PC = ${t(PC)}$ cm`,
          look: 'Le triangle $PTC$ est rectangle en $T$.',
          direction: `Calcule $${t(PT)}^2 + ${t(TC)}^2$, puis sa racine carrée.`,
          right: `D’après le théorème de Pythagore, $PC^2 = ${t(PT)}^2 + ${t(TC)}^2 = ${t(PC * PC)}$, donc $PC = ${t(PC)}$ cm.`,
          wrong: 'Pythagore ajoute les CARRÉS des deux côtés de l’angle droit.',
          lines: [`$PC^2 = ${t(PT)}^2 + ${t(TC)}^2 = ${t(PC * PC)}$`, `$PC = ${t(PC)}$ cm`],
        }),
        q({
          ask: 'Une rotation conserve les longueurs : au plus haut, le coin $C$ est à $PC$ du sol. De combien de centimètres dépasserait-il le plafond ?',
          answer: over,
          result: `$${t(over)}$ cm`,
          look: 'Quand $[PC]$ passe à la verticale, $C$ est à la hauteur $PC$.',
          direction: `Calcule $${t(PC)} - ${t(h)}$.`,
          right: `$${t(PC)} - ${t(h)} = ${t(over)}$ cm : il touchera le plafond.`,
          wrong: 'Compare la diagonale $PC$, et non le côté $PT$, à la hauteur du plafond.',
          lines: [`$${t(PC)} - ${t(h)} = ${t(over)}$ cm`],
          seconds: 60,
        }),
      ],
    };
  },
};

// —— level 3 ——
/** L3 — a block under a ramp, then a second block further on (the chain written twice). */
const cales = {
  title: 'Deux cales sous une rampe',
  tags: ['droites parallèles', 'théorème de Thalès', 'rédaction'],
  point: 'P2',
  points: '04',
  minutes: 5,
  cases: [
    [200, 60, 50, 150],
    [160, 72, 40, 120],
    [250, 80, 100, 175],
    [140, 49, 60, 100],
    [225, 90, 75, 180],
  ],
  build: ([RF, TF, RD, RD2]) => {
    const CD = exact((TF * RD) / RF);
    const CD2 = exact((TF * RD2) / RF);
    return {
      statement: `Une rampe droite monte du point $R$ du sol jusqu’au bord $T$ d’une estrade : $(TF) \\perp (RF)$, $TF = ${t(TF)}$ cm, $RF = ${t(RF)}$ cm, et les points $R, D, F$ sont alignés. Des cales verticales, perpendiculaires au sol, soutiennent la rampe.`,
      questions: [
        q({
          ask: `Une cale $[CD]$ est posée à $RD = ${t(RD)}$ cm du pied de la rampe. Calcule sa hauteur $CD$, en cm.`,
          answer: CD,
          result: `$CD = ${t(CD)}$ cm`,
          look: 'Étape 1 : $(CD)$ et $(TF)$ sont perpendiculaires au sol, donc parallèles.',
          direction: `Thalès : $CD = ${t(TF)} \\times ${t(RD)} \\div ${t(RF)}$.`,
          right: `$(CD) \\parallel (TF)$, donc d’après le théorème de Thalès $CD = ${t(TF)} \\times ${t(RD)} \\div ${t(RF)} = ${t(CD)}$ cm.`,
          wrong: 'Écris $\\dfrac{RD}{RF} = \\dfrac{CD}{TF}$ : le petit triangle en haut des deux quotients.',
          lines: [`$${frac(t(RD), t(RF))} = ${frac('CD', t(TF))}$`, `$CD = ${t(CD)}$ cm`],
        }),
        q({
          ask: `Une seconde cale est posée à $${t(RD2)}$ cm du pied. Calcule sa hauteur, en cm.`,
          answer: CD2,
          result: `$${t(CD2)}$ cm`,
          look: 'La même étape 1 vaut pour cette cale : elle aussi est perpendiculaire au sol.',
          direction: `Multiplie $${t(TF)}$ par $${frac(t(RD2), t(RF))}$.`,
          right: `De même, la hauteur est $${t(TF)} \\times ${t(RD2)} \\div ${t(RF)} = ${t(CD2)}$ cm.`,
          wrong: 'Plus loin du pied, la cale est plus haute, mais jamais plus haute que $TF$.',
          lines: [`$${t(TF)} \\times ${t(RD2)} \\div ${t(RF)} = ${t(CD2)}$ cm`],
        }),
      ],
    };
  },
};

/** L3 — the ratio of a homothety read on two lengths, then another length of the image. */
const rapport = {
  title: 'Le rapport d’abord',
  tags: ['homothétie', 'rapport', 'remonter la question'],
  point: 'P3',
  points: '04',
  minutes: 5,
  cases: [
    ['Un projecteur agrandit une diapositive', 12, 54, 3.4],
    ['Un photocopieur réduit un plan', 40, 26, 15],
    ['Un logiciel agrandit un logo', 8, 30, 5.2],
    ['Une maquette réduit un hangar', 250, 6, 180],
    ['Un pantographe agrandit un dessin', 15, 42, 6.5],
  ],
  build: ([what, OA, OA2, AB]) => {
    const k = exact(OA2 / OA);
    const AB2 = exact(k * AB);
    return {
      statement: `${what} : c’est une homothétie de centre $O$ et de rapport positif. Le point $A$ a pour image $A'$, avec $OA = ${t(OA)}$ cm et $OA' = ${t(OA2)}$ cm. Sur la figure, $AB = ${t(AB)}$ cm.`,
      questions: [
        q({
          ask: 'Calcule le rapport de l’homothétie.',
          answer: k,
          result: `$k = ${t(k)}$`,
          look: 'Le rapport se lit sur un point et son image : $OA’$ et $OA$.',
          direction: `Divise $${t(OA2)}$ par $${t(OA)}$.`,
          right: `$k = ${frac("OA'", 'OA')} = ${frac(t(OA2), t(OA))} = ${t(k)}$.`,
          wrong: 'Le rapport est la distance de l’image au centre divisée par celle du point.',
          lines: [`$k = ${frac(t(OA2), t(OA))} = ${t(k)}$`],
          seconds: 60,
        }),
        q({
          ask: "Calcule $A'B'$, en cm.",
          answer: AB2,
          result: `$A'B' = ${t(AB2)}$ cm`,
          look: 'Il fallait d’abord le rapport : c’est lui qui donne toutes les longueurs.',
          direction: `Multiplie $${t(AB)}$ par $${t(k)}$.`,
          right: `$A'B' = ${t(k)} \\times ${t(AB)} = ${t(AB2)}$ cm.`,
          wrong: 'Une homothétie multiplie toutes les longueurs par son rapport.',
          lines: [`$A'B' = ${t(k)} \\times ${t(AB)} = ${t(AB2)}$ cm`],
        }),
      ],
    };
  },
};

// —— level 4 ——
/** L4 — a hatch under a straight slope: the room above its hinge, then how far back the hinge must go. */
const trappe = {
  title: 'La trappe sous la pente',
  tags: ['théorème de Thalès', 'rotation', 'remonter la question', 'problème'],
  point: 'P3',
  points: '04',
  minutes: 6,
  cases: [
    [180, 240, 100, 66],
    [210, 280, 120, 81],
    [150, 250, 90, 57],
    [240, 300, 85, 72],
    [160, 320, 110, 50],
  ],
  build: ([ME, AM, AH, L]) => {
    const HK = exact((ME * AH) / AM);
    const back = exact((L * AM) / ME);
    return {
      statement: `Dans un grenier, la pente $[AE]$ est droite : $(ME) \\perp (AM)$, $ME = ${t(ME)}$ cm, $AM = ${t(AM)}$ cm. Une trappe de $${t(L)}$ cm tourne autour de sa charnière $H$, posée sur $[AM]$ à $AH = ${t(AH)}$ cm de $A$ ; ouverte, elle est perpendiculaire au sol. $K$ est le point de la pente à la verticale de $H$.`,
      questions: [
        q({
          ask: 'Calcule $HK$, en cm.',
          answer: HK,
          result: `$HK = ${t(HK)}$ cm`,
          look: '$(HK)$ et $(ME)$ sont perpendiculaires à $(AM)$ : elles sont parallèles.',
          direction: `Thalès : $HK = ${t(ME)} \\times ${t(AH)} \\div ${t(AM)}$.`,
          right: `$(HK) \\parallel (ME)$ ; d’après le théorème de Thalès, $HK = ${t(ME)} \\times ${t(AH)} \\div ${t(AM)} = ${t(HK)}$ cm.`,
          wrong: 'Chaque quotient met le petit triangle sur le grand : $\\dfrac{HK}{ME} = \\dfrac{AH}{AM}$.',
          lines: [`$${frac('HK', t(ME))} = ${frac(t(AH), t(AM))}$`, `$HK = ${t(HK)}$ cm`],
        }),
        q({
          ask: `À quelle distance de $A$, au moins, faut-il poser la charnière pour que la trappe de $${t(L)}$ cm s’ouvre droite sans toucher ?`,
          answer: back,
          result: `$${t(back)}$ cm`,
          look: 'Remonte la question : il faut un point de la pente à $' + t(L) + '$ cm au-dessus du sol.',
          direction: `Thalès à l’envers : $AH = ${t(L)} \\times ${t(AM)} \\div ${t(ME)}$.`,
          right: `La trappe mesure toujours $${t(L)}$ cm (une rotation conserve les longueurs) ; il faut $${frac(t(L), t(ME))} = ${frac('AH', t(AM))}$, soit $AH = ${t(back)}$ cm.`,
          wrong: 'Cherche la position où la place sous la pente vaut exactement la longueur de la trappe.',
          lines: [`$${frac(t(L), t(ME))} = ${frac('AH', t(AM))}$`, `$AH = ${t(back)}$ cm`],
        }),
      ],
    };
  },
};

/** L4 — a desk on a knee wall under the slope: the room above the wall, then the margin over the closed desk. */
const muret = {
  title: 'Le bureau contre le muret',
  tags: ['théorème de Thalès', 'rotation', 'comparer', 'problème'],
  point: 'P3',
  points: '04',
  minutes: 6,
  cases: [
    [200, 250, 150, 70, 40],
    [240, 320, 140, 72, 30],
    [180, 300, 170, 75, 26],
    [225, 300, 160, 80, 35],
    [210, 350, 190, 78, 32],
  ],
  build: ([ME, AM, AP, h, L]) => {
    const room = exact((ME * AP) / AM);
    const top = h + L;
    const margin = exact(room - top);
    return {
      statement: `Sous une pente droite, $(ME) \\perp (AM)$, $ME = ${t(ME)}$ cm et $AM = ${t(AM)}$ cm. Un muret vertical est bâti en $P \\in [AM]$, à $AP = ${t(AP)}$ cm de $A$ ; son haut touche la pente. Un bureau rabattable y est fixé : sa charnière est à $${t(h)}$ cm du sol, son plateau mesure $${t(L)}$ cm et, fermé, il se dresse à la verticale au-dessus de la charnière.`,
      questions: [
        q({
          ask: 'Calcule la hauteur du muret, en cm.',
          answer: room,
          result: `$${t(room)}$ cm`,
          look: 'Le muret et $(ME)$ sont perpendiculaires au sol : ils sont parallèles.',
          direction: `Thalès : $${t(ME)} \\times ${t(AP)} \\div ${t(AM)}$.`,
          right: `D’après le théorème de Thalès, la hauteur du muret est $${t(ME)} \\times ${t(AP)} \\div ${t(AM)} = ${t(room)}$ cm.`,
          wrong: 'Le muret est plus bas que $ME$ : multiplie $ME$ par $\\dfrac{AP}{AM}$.',
          lines: [`$${t(ME)} \\times ${frac(t(AP), t(AM))} = ${t(room)}$ cm`],
        }),
        q({
          ask: 'Fermé, de combien de centimètres le plateau reste-t-il sous le haut du muret ?',
          answer: margin,
          result: `$${t(margin)}$ cm`,
          look: 'Une rotation conserve les longueurs : fermé, le plateau monte de sa longueur au-dessus de la charnière.',
          direction: `Le haut du plateau est à $${t(h)} + ${t(L)} = ${t(top)}$ cm ; compare avec le haut du muret.`,
          right: `$${t(room)} - ${t(top)} = ${t(margin)}$ cm de marge.`,
          wrong: 'Ajoute la hauteur de la charnière et la longueur du plateau, puis compare.',
          lines: [`$${t(h)} + ${t(L)} = ${t(top)}$ cm`, `$${t(room)} - ${t(top)} = ${t(margin)}$ cm`],
        }),
      ],
    };
  },
};

// —— level 5 ——
/** L5 — a moving ramp, as on the brevet: the block (two steps), the ramp's length, the point of the block on it. */
const rampe = {
  title: 'La rampe de la camionnette',
  tags: ['droites parallèles', 'théorème de Thalès', 'théorème de Pythagore', 'problème'],
  point: 'P2',
  points: '06',
  minutes: 8,
  brevet: 2,
  cases: [
    [240, 70, 96],
    [150, 80, 60],
    [200, 45, 120],
    [175, 60, 105],
    [120, 50, 84],
  ],
  build: ([RF, TF, RD]) => {
    const CD = exact((TF * RD) / RF);
    const RT = exact(Math.sqrt(RF * RF + TF * TF));
    const RC = exact((RT * RD) / RF);
    return {
      statement: `Pour charger une camionnette, on pose une planche droite $[RT]$ du point $R$ du sol jusqu’au plancher : $(TF) \\perp (RF)$, $TF = ${t(TF)}$ cm, $RF = ${t(RF)}$ cm. Une cale $[CD]$ perpendiculaire au sol est glissée sous la planche, avec $RD = ${t(RD)}$ cm ; $R, D, F$ et $R, C, T$ sont alignés.`,
      questions: [
        q({
          ask: 'Démontre que $(CD) \\parallel (TF)$, puis calcule $CD$, en cm.',
          answer: CD,
          result: `$CD = ${t(CD)}$ cm`,
          look: 'Étape 1 : deux droites perpendiculaires à une même droite. Étape 2 : Thalès.',
          direction: `$CD = ${t(TF)} \\times ${t(RD)} \\div ${t(RF)}$.`,
          right: `On sait que $(CD) \\perp (RF)$ et $(TF) \\perp (RF)$ ; or deux droites perpendiculaires à une même droite sont parallèles ; donc $(CD) \\parallel (TF)$. D’après le théorème de Thalès, $CD = ${t(CD)}$ cm.`,
          wrong: 'Sans l’étape 1, Thalès n’a pas ses deux parallèles ; écris-la d’abord.',
          lines: [`$(CD) \\parallel (TF)$`, `$CD = ${t(TF)} \\times ${t(RD)} \\div ${t(RF)} = ${t(CD)}$ cm`],
          seconds: 120,
        }),
        q({
          ask: 'Calcule la longueur $RT$ de la planche, en cm.',
          answer: RT,
          result: `$RT = ${t(RT)}$ cm`,
          look: 'Le triangle $RFT$ est rectangle en $F$.',
          direction: `$RT^2 = ${t(RF)}^2 + ${t(TF)}^2$.`,
          right: `D’après le théorème de Pythagore, $RT^2 = ${t(RF)}^2 + ${t(TF)}^2 = ${t(RT * RT)}$, donc $RT = ${t(RT)}$ cm.`,
          wrong: 'Pythagore ajoute les carrés des deux côtés de l’angle droit.',
          lines: [`$RT^2 = ${t(RT * RT)}$`, `$RT = ${t(RT)}$ cm`],
        }),
        q({
          ask: 'Calcule $RC$, la longueur de planche entre le sol et la cale, en cm.',
          answer: RC,
          result: `$RC = ${t(RC)}$ cm`,
          look: 'Le théorème de Thalès donne aussi $\\dfrac{RC}{RT} = \\dfrac{RD}{RF}$.',
          direction: `Multiplie $${t(RT)}$ par $${frac(t(RD), t(RF))}$.`,
          right: `$RC = ${t(RT)} \\times ${t(RD)} \\div ${t(RF)} = ${t(RC)}$ cm.`,
          wrong: 'Utilise les trois quotients égaux de Thalès, avec $RT$ cette fois.',
          lines: [`$RC = ${t(RT)} \\times ${t(RD)} \\div ${t(RF)} = ${t(RC)}$ cm`],
        }),
      ],
    };
  },
};

/** L5 — a loft's hatch, as on the brevet: the room above the hinge, the margin, the least distance of the hinge. */
const grenier = {
  title: 'La trappe du grenier',
  tags: ['théorème de Thalès', 'rotation', 'remonter la question', 'problème'],
  point: 'P3',
  points: '06',
  minutes: 8,
  brevet: 2,
  cases: [
    [180, 240, 112, 81],
    [162, 270, 150, 87],
    [225, 250, 100, 81],
    [168, 280, 140, 78],
    [196, 245, 125, 94],
  ],
  build: ([ME, AM, AH, L]) => {
    const HK = exact((ME * AH) / AM);
    const margin = exact(HK - L);
    const least = exact((L * AM) / ME);
    return {
      statement: `Sous le toit d’un grenier, la pente $[AE]$ est droite : $(ME) \\perp (AM)$, $ME = ${t(ME)}$ cm, $AM = ${t(AM)}$ cm. Une trappe de $${t(L)}$ cm tourne autour de sa charnière $H \\in [AM]$, avec $AH = ${t(AH)}$ cm ; ouverte, elle est perpendiculaire au sol. $K$ est le point de la pente à la verticale de $H$.`,
      questions: [
        q({
          ask: 'Justifie que $(HK) \\parallel (ME)$, puis calcule $HK$, en cm.',
          answer: HK,
          result: `$HK = ${t(HK)}$ cm`,
          look: '$(HK)$ et $(ME)$ sont toutes deux perpendiculaires à $(AM)$.',
          direction: `Thalès : $HK = ${t(ME)} \\times ${t(AH)} \\div ${t(AM)}$.`,
          right: `$(HK) \\parallel (ME)$ (deux perpendiculaires à $(AM)$) ; d’après le théorème de Thalès, $HK = ${t(HK)}$ cm.`,
          wrong: 'Écris $\\dfrac{HK}{ME} = \\dfrac{AH}{AM}$, puis isole $HK$.',
          lines: [`$HK = ${t(ME)} \\times ${t(AH)} \\div ${t(AM)} = ${t(HK)}$ cm`],
          seconds: 120,
        }),
        q({
          ask: 'Ouverte, la trappe touche-t-elle la pente ? Donne la place qui reste au-dessus d’elle, en cm.',
          answer: margin,
          result: `$${t(margin)}$ cm`,
          look: 'Une rotation conserve les longueurs : ouverte, la trappe mesure toujours sa longueur.',
          direction: `Calcule $${t(HK)} - ${t(L)}$.`,
          right: `$${t(HK)} - ${t(L)} = ${t(margin)}$ cm : elle ne touche pas.`,
          wrong: 'Compare la longueur de la trappe à $HK$, la place au-dessus de la charnière.',
          lines: [`$${t(HK)} - ${t(L)} = ${t(margin)}$ cm`],
        }),
        q({
          ask: 'À quelle distance minimale de $A$ la charnière d’une trappe de cette longueur peut-elle être posée ?',
          answer: least,
          result: `$${t(least)}$ cm`,
          look: 'Là, la place au-dessus de la charnière vaut exactement la longueur de la trappe.',
          direction: `$AH = ${t(L)} \\times ${t(AM)} \\div ${t(ME)}$.`,
          right: `$${frac(t(L), t(ME))} = ${frac('AH', t(AM))}$, donc $AH = ${t(least)}$ cm.`,
          wrong: 'Pose $HK$ égal à la longueur de la trappe et remonte jusqu’à $AH$.',
          lines: [`$AH = ${t(L)} \\times ${t(AM)} \\div ${t(ME)} = ${t(least)}$ cm`],
        }),
      ],
    };
  },
};

export default {
  levels: {
    1: [garde, perpThales],
    2: [homothetie, diagonale],
    3: [cales, rapport],
    4: [trappe, muret],
    5: [rampe, grenier],
  },
};
