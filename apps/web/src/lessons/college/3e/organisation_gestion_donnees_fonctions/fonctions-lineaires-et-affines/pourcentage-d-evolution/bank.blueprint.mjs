/**
 * THE EXERCISE FAMILIES of lesson `pourcentage-d-evolution` — compiled into the 50 sheets of
 * `content/practice/3e/pourcentage-d-evolution/` by `npm run lesson:build -- pourcentage-d-evolution --only bank`.
 * Every answer is COMPUTED from the case, in hundredths (no rounding). Everyday situations with no money: members of
 * a club, visitors, a journey's duration, water used, trees — none of the lesson's game (the print workshop).
 */
const INT = 'Un nombre entier';
const REL = 'Un nombre entier, positif ou négatif';
const DEC = 'Un nombre décimal, avec une virgule si besoin';
/** A number written in a formula: a decimal comma. */
const d = (v) => String(v).replace('.', '{,}');
/** A decimal answer as the student types it: a decimal comma. */
const typed = (v) => String(v).replace('.', ',');
/** The multiplier of an evolution of t % (t signed). */
const coef = (t) => (100 + t) / 100;
/** What an evolution of t % makes of n. */
const after = (n, t) => (n * (100 + t)) / 100;
const pct = (t) => `$${Math.abs(t)}\\,\\%$`;
const signed = (t) => `${t > 0 ? '+' : '-'}${Math.abs(t)}\\,\\%`;
const q = (o) => ({
  type: 'rational',
  format: INT,
  seconds: 60,
  ...o,
  answer: o.format === DEC ? typed(o.answer) : o.answer,
});

/** L1 — the multiplier of an increase, then one multiplication. */
const hausse = {
  title: 'Le coefficient d’une augmentation',
  tags: ['pourcentage', 'coefficient multiplicateur', 'augmentation'],
  point: 'P1',
  points: '02',
  minutes: 3,
  cases: [
    [20, 150],
    [35, 80],
    [8, 250],
    [50, 64],
    [4, 300],
  ],
  build: ([t, n]) => ({
    statement: `On augmente le nombre $${n}$ de ${pct(t)}.`,
    questions: [
      q({
        ask: `Par quel nombre multiplie-t-on $${n}$ ?`,
        answer: coef(t),
        format: DEC,
        look: `On garde le nombre entier, et on lui ajoute ${pct(t)} de lui-même.`,
        direction: `Calcule $1 + \\dfrac{${t}}{100}$.`,
        right: `$1 + \\dfrac{${t}}{100} = ${d(coef(t))}$ : augmenter de ${pct(t)} revient à multiplier par $${d(coef(t))}$.`,
        wrong: `$\\dfrac{${t}}{100}$ s’écrit avec deux chiffres après la virgule : place-les bien.`,
        lines: [`$\\dfrac{${t}}{100} = ${d(t / 100)}$`, `$1 + ${d(t / 100)} = ${d(coef(t))}$`],
        result: d(coef(t)),
        seconds: 45,
      }),
      q({
        ask: 'Quel nombre obtient-on ?',
        answer: after(n, t),
        look: 'Une seule multiplication suffit.',
        direction: `Multiplie $${n}$ par le coefficient.`,
        right: `$${n} \\times ${d(coef(t))} = ${after(n, t)}$.`,
        wrong: 'Multiplie le nombre de départ par le coefficient que tu viens d’écrire.',
        lines: [`$${n} \\times ${d(coef(t))} = ${after(n, t)}$`],
        result: String(after(n, t)),
      }),
    ],
  }),
};

/** L1 — the multiplier of a decrease, then one multiplication. */
const baisse = {
  title: 'Le coefficient d’une diminution',
  tags: ['pourcentage', 'coefficient multiplicateur', 'diminution'],
  point: 'P2',
  points: '02',
  minutes: 3,
  cases: [
    [20, 150],
    [35, 80],
    [8, 250],
    [50, 64],
    [4, 300],
  ],
  build: ([t, n]) => ({
    statement: `On diminue le nombre $${n}$ de ${pct(t)}.`,
    questions: [
      q({
        ask: `Par quel nombre multiplie-t-on $${n}$ ?`,
        answer: coef(-t),
        format: DEC,
        look: `Il reste $100\\,\\% - ${t}\\,\\%$ du nombre.`,
        direction: `Calcule $1 - \\dfrac{${t}}{100}$.`,
        right: `$1 - \\dfrac{${t}}{100} = ${d(coef(-t))}$ : diminuer de ${pct(t)} revient à multiplier par $${d(coef(-t))}$.`,
        wrong: 'On multiplie par la part qui reste, pas par celle qui part.',
        lines: [`$\\dfrac{${t}}{100} = ${d(t / 100)}$`, `$1 - ${d(t / 100)} = ${d(coef(-t))}$`],
        result: d(coef(-t)),
        seconds: 45,
      }),
      q({
        ask: 'Quel nombre obtient-on ?',
        answer: after(n, -t),
        look: 'Une seule multiplication suffit.',
        direction: `Multiplie $${n}$ par le coefficient.`,
        right: `$${n} \\times ${d(coef(-t))} = ${after(n, -t)}$.`,
        wrong: 'Le résultat doit être plus petit que le nombre de départ.',
        lines: [`$${n} \\times ${d(coef(-t))} = ${after(n, -t)}$`],
        result: String(after(n, -t)),
      }),
    ],
  }),
};

/** L2 / L2 — a situation in words: the multiplier, the new value. */
const situation = (title, tags, point, sign, cases) => ({
  title,
  tags,
  point,
  points: '02',
  minutes: 4,
  cases,
  build: ([text, things, n, t]) => {
    const s = sign * t;
    return {
      statement: text.replace('$N$', `$${n}$`).replace('$T$', pct(t)),
      questions: [
        q({
          ask: 'Par quel nombre multiplie-t-on la valeur de départ ?',
          answer: coef(s),
          format: DEC,
          look:
            sign > 0
              ? 'La valeur augmente : le coefficient est plus grand que 1.'
              : 'La valeur diminue : le coefficient est plus petit que 1.',
          direction: `Calcule $1 ${sign > 0 ? '+' : '-'} \\dfrac{${t}}{100}$.`,
          right: `$1 ${sign > 0 ? '+' : '-'} ${d(t / 100)} = ${d(coef(s))}$.`,
          wrong:
            sign > 0
              ? 'Le coefficient d’une augmentation dépasse 1.'
              : 'Le coefficient d’une diminution est la part qui reste.',
          lines: [`$1 ${sign > 0 ? '+' : '-'} \\dfrac{${t}}{100} = ${d(coef(s))}$`],
          result: d(coef(s)),
          seconds: 45,
        }),
        q({
          ask: 'Quelle est la nouvelle valeur ?',
          answer: after(n, s),
          look: 'On multiplie la valeur de départ par le coefficient.',
          direction: `Calcule $${n} \\times ${d(coef(s))}$.`,
          right: `$${n} \\times ${d(coef(s))} = ${after(n, s)}$ : ${after(n, s)} ${things}.`,
          wrong: 'Une seule multiplication : la valeur de départ par le coefficient.',
          lines: [`$${n} \\times ${d(coef(s))} = ${after(n, s)}$`],
          result: String(after(n, s)),
          seconds: 90,
        }),
      ],
    };
  },
});
const enHausse = situation('Une quantité qui augmente', ['pourcentage', 'augmentation', 'problème'], 'P1', 1, [
  ['Un club de sport compte $N$ adhérents. L’an prochain, leur nombre augmente de $T$.', 'adhérents', 240, 15],
  ['Un village compte $N$ habitants. En dix ans, sa population augmente de $T$.', 'habitants', 1800, 5],
  ['Une bibliothèque possède $N$ livres. Son fonds augmente de $T$.', 'livres', 3500, 12],
  ['Un parc compte $N$ arbres. Après les plantations, leur nombre augmente de $T$.', 'arbres', 450, 8],
  ['Une chaîne de vidéos compte $N$ abonnés. En un mois, leur nombre augmente de $T$.', 'abonnés', 1250, 40],
]);
const enBaisse = situation('Une quantité qui diminue', ['pourcentage', 'diminution', 'problème'], 'P2', -1, [
  [
    'Une famille utilise $N$ litres d’eau par jour. Avec de nouveaux gestes, elle en utilise $T$ de moins.',
    'litres',
    320,
    25,
  ],
  ['Un trajet dure $N$ minutes. Une nouvelle route réduit sa durée de $T$.', 'minutes', 80, 15],
  ['Un collège jette $N$ kg de déchets par mois. Grâce au tri, cette masse diminue de $T$.', 'kg', 650, 20],
  ['Un musée a reçu $N$ visiteurs en juillet. En septembre, il en reçoit $T$ de moins.', 'visiteurs', 1500, 6],
  [
    'Une imprimerie avait $N$ feuilles en réserve. Après une commande, sa réserve a diminué de $T$.',
    'feuilles',
    900,
    35,
  ],
]);

/** L3 — a multiplier: the percentage with its sign, then one multiplication. */
const lire = {
  title: 'Lire un coefficient multiplicateur',
  tags: ['pourcentage', 'coefficient multiplicateur', 'pourcentage d’évolution'],
  point: 'P3',
  points: '02',
  minutes: 4,
  cases: [
    [125, 60],
    [80, 45],
    [106, 150],
    [55, 200],
    [140, 35],
  ],
  build: ([c, n]) => {
    const t = c - 100;
    return {
      statement: `Une quantité est multipliée par $${d(c / 100)}$.`,
      questions: [
        q({
          ask: 'Quel est le pourcentage d’évolution ? Écris $+$ devant une augmentation et $-$ devant une diminution.',
          answer: t,
          format: REL,
          look: 'Compare le coefficient à 1.',
          direction: `Calcule l’écart entre $${d(c / 100)}$ et 1, puis écris-le en centièmes.`,
          right: `$${d(c / 100)} - 1 = ${d(t / 100)}$ : c’est ${t > 0 ? 'une augmentation' : 'une diminution'} de ${pct(t)}.`,
          wrong: 'Le pourcentage est l’écart avec 1, pas le coefficient lui-même.',
          lines: [`$${d(c / 100)} - 1 = ${d(t / 100)}$`, `$${signed(t)}$`],
          result: d(t),
        }),
        q({
          ask: `La quantité valait $${n}$. Combien vaut-elle maintenant ?`,
          answer: (n * c) / 100,
          look: 'Le coefficient fait tout le travail.',
          direction: `Calcule $${n} \\times ${d(c / 100)}$.`,
          right: `$${n} \\times ${d(c / 100)} = ${(n * c) / 100}$.`,
          wrong: 'Multiplie la valeur de départ par le coefficient.',
          lines: [`$${n} \\times ${d(c / 100)} = ${(n * c) / 100}$`],
          result: String((n * c) / 100),
        }),
      ],
    };
  },
};

/** L3 — two values: the multiplier by a quotient, then the percentage with its sign. */
const retrouver = {
  title: 'D’une valeur à l’autre',
  tags: ['pourcentage d’évolution', 'coefficient multiplicateur', 'quotient'],
  point: 'P3',
  points: '02',
  minutes: 5,
  cases: [
    ['La longueur d’une piste cyclable', 'km', 50, 60],
    ['Le nombre d’élèves d’un club', 'élèves', 80, 60],
    ['La masse de légumes récoltés dans un potager', 'kg', 200, 230],
    ['La durée d’un trajet en bus', 'minutes', 40, 34],
    ['Le nombre de places d’une salle', 'places', 250, 260],
  ],
  build: ([what, unit, a, b]) => {
    const c = (b * 100) / a;
    const t = c - 100;
    return {
      statement: `${what} passe de $${a}$ à $${b}$ ${unit}.`,
      questions: [
        q({
          ask: 'Par quel nombre la valeur de départ a-t-elle été multipliée ?',
          answer: c / 100,
          format: DEC,
          look: 'Le coefficient est la valeur d’arrivée divisée par la valeur de départ.',
          direction: `Calcule $${b} \\div ${a}$.`,
          right: `$${b} \\div ${a} = ${d(c / 100)}$.`,
          wrong: 'Divise la valeur d’arrivée par la valeur de départ, pas l’inverse.',
          lines: [`$${a} \\times k = ${b}$`, `$k = ${b} \\div ${a} = ${d(c / 100)}$`],
          result: d(c / 100),
          seconds: 90,
        }),
        q({
          ask: 'Quel est le pourcentage d’évolution ? Écris $+$ devant une augmentation et $-$ devant une diminution.',
          answer: t,
          format: REL,
          look: 'Compare le coefficient à 1.',
          direction: `Calcule l’écart entre $${d(c / 100)}$ et 1.`,
          right: `$${d(c / 100)} - 1 = ${d(t / 100)}$ : ${t > 0 ? 'une augmentation' : 'une diminution'} de ${pct(t)}.`,
          wrong: 'Le pourcentage est l’écart du coefficient avec 1.',
          lines: [`$${d(c / 100)} - 1 = ${d(t / 100)}$`, `$${signed(t)}$`],
          result: d(t),
        }),
      ],
    };
  },
};

/** L4 — the value AFTER the evolution is known: the multiplier, then the value before, by a division. */
const avant = {
  title: 'Retrouver la valeur de départ',
  tags: ['pourcentage', 'coefficient multiplicateur', 'équation'],
  point: 'P1',
  points: '02',
  minutes: 5,
  cases: [
    ['Après une augmentation de $T$, un club compte $B$ adhérents.', 'adhérents', 20, 96],
    ['Après une diminution de $T$, un trajet dure $B$ minutes.', 'minutes', -20, 120],
    ['Après une augmentation de $T$, un verger compte $B$ arbres.', 'arbres', 25, 150],
    ['Après une diminution de $T$, une réserve contient $B$ litres d’eau.', 'litres', -40, 90],
    ['Après une augmentation de $T$, une salle compte $B$ places.', 'places', 50, 240],
  ],
  build: ([text, things, t, b]) => {
    const a = (b * 100) / (100 + t);
    return {
      statement: text.replace('$T$', pct(t)).replace('$B$', `$${b}$`),
      questions: [
        q({
          ask: 'Par quel nombre la valeur de départ a-t-elle été multipliée ?',
          answer: coef(t),
          format: DEC,
          look:
            t > 0
              ? 'Une augmentation : le coefficient dépasse 1.'
              : 'Une diminution : le coefficient est la part qui reste.',
          direction: `Calcule $1 ${t > 0 ? '+' : '-'} \\dfrac{${Math.abs(t)}}{100}$.`,
          right: `Le coefficient est $${d(coef(t))}$.`,
          wrong: 'Écris d’abord le coefficient de cette évolution.',
          lines: [`$1 ${t > 0 ? '+' : '-'} ${d(Math.abs(t) / 100)} = ${d(coef(t))}$`],
          result: d(coef(t)),
          seconds: 45,
          points: [t > 0 ? 'P1' : 'P2'],
        }),
        q({
          ask: 'Quelle était la valeur de départ ?',
          answer: a,
          look: `La valeur de départ multipliée par $${d(coef(t))}$ donne $${b}$.`,
          direction: `Divise $${b}$ par $${d(coef(t))}$.`,
          right: `$${b} \\div ${d(coef(t))} = ${a}$ : ${a} ${things} au départ. Vérification : $${a} \\times ${d(coef(t))} = ${b}$.`,
          wrong: 'On ne retire pas le pourcentage à la valeur d’arrivée : on divise par le coefficient.',
          lines: [`$x \\times ${d(coef(t))} = ${b}$`, `$x = ${b} \\div ${d(coef(t))} = ${a}$`],
          result: String(a),
          seconds: 120,
          points: [t > 0 ? 'P1' : 'P2'],
        }),
      ],
    };
  },
};

/** L4 — two evolutions in a row: the product of the two multipliers, then the percentage of the whole. */
const deux = {
  title: 'Deux évolutions à la suite',
  tags: ['pourcentage d’évolution', 'coefficient multiplicateur', 'produit'],
  point: 'P3',
  points: '03',
  minutes: 6,
  cases: [
    [20, -20],
    [10, 10],
    [50, -50],
    [-10, -10],
    [30, -10],
  ],
  build: ([t1, t2]) => {
    const c = ((100 + t1) * (100 + t2)) / 100;
    const t = c - 100;
    const word = (t0) => (t0 > 0 ? 'augmente' : 'diminue');
    return {
      statement: `Une quantité ${word(t1)} de ${pct(t1)}, puis ${word(t2)} de ${pct(t2)}.`,
      questions: [
        q({
          ask: 'Au total, par quel nombre a-t-elle été multipliée ?',
          answer: c / 100,
          format: DEC,
          look: 'Chaque évolution est une multiplication : deux évolutions, deux multiplications.',
          direction: `Multiplie $${d(coef(t1))}$ par $${d(coef(t2))}$.`,
          right: `$${d(coef(t1))} \\times ${d(coef(t2))} = ${d(c / 100)}$.`,
          wrong: 'Les pourcentages ne s’ajoutent pas : ce sont les coefficients qui se multiplient.',
          lines: [
            `première évolution : $\\times ${d(coef(t1))}$`,
            `seconde évolution : $\\times ${d(coef(t2))}$`,
            `$${d(coef(t1))} \\times ${d(coef(t2))} = ${d(c / 100)}$`,
          ],
          result: d(c / 100),
          seconds: 120,
          points: ['P1', 'P2'],
        }),
        q({
          ask: 'Quel est le pourcentage d’évolution au total ? Écris $+$ devant une augmentation et $-$ devant une diminution.',
          answer: t,
          format: REL,
          look: 'Compare le coefficient total à 1.',
          direction: `Calcule l’écart entre $${d(c / 100)}$ et 1.`,
          right: `$${d(c / 100)} - 1 = ${d(t / 100)}$ : au total, ${t > 0 ? 'une augmentation' : 'une diminution'} de ${pct(t)}.`,
          wrong: 'Lis le pourcentage dans le coefficient total, pas dans la somme des deux pourcentages.',
          lines: [`$${d(c / 100)} - 1 = ${d(t / 100)}$`, `$${signed(t)}$`],
          result: d(t),
          points: ['P3'],
        }),
      ],
    };
  },
};

/** L5 — the evolution as a linear function: its percentage, an image, an antecedent. */
const lineaire = {
  title: 'Une évolution, une fonction linéaire',
  tags: ['pourcentage d’évolution', 'fonction linéaire', 'coefficient multiplicateur'],
  point: 'P3',
  points: '03',
  minutes: 6,
  cases: [
    ['f', 115, 240, 345],
    ['g', 90, 150, 270],
    ['h', 125, 80, 150],
    ['k', 70, 60, 140],
    ['m', 108, 50, 270],
  ],
  build: ([f, c, n, y]) => {
    const t = c - 100;
    const x = (y * 100) / c;
    return {
      statement: `Une évolution en pourcentage est modélisée par la fonction linéaire $${f}(x) = ${d(c / 100)}x$, où $x$ est la valeur de départ.`,
      questions: [
        q({
          ask: 'Quel est le pourcentage d’évolution ? Écris $+$ devant une augmentation et $-$ devant une diminution.',
          answer: t,
          format: REL,
          look: 'Le coefficient de la fonction est le coefficient multiplicateur.',
          direction: `Compare $${d(c / 100)}$ à 1.`,
          right: `$${d(c / 100)} - 1 = ${d(t / 100)}$ : ${t > 0 ? 'une augmentation' : 'une diminution'} de ${pct(t)}.`,
          wrong: 'Le pourcentage est l’écart du coefficient avec 1.',
          lines: [`$${d(c / 100)} - 1 = ${d(t / 100)}$`, `$${signed(t)}$`],
          result: d(t),
          points: ['P3'],
        }),
        q({
          ask: `Calcule $${f}(${n})$.`,
          answer: (n * c) / 100,
          look: `C’est la valeur d’arrivée quand la valeur de départ est $${n}$.`,
          direction: `Multiplie $${n}$ par $${d(c / 100)}$.`,
          right: `$${f}(${n}) = ${d(c / 100)} \\times ${n} = ${(n * c) / 100}$.`,
          wrong: 'L’image se calcule par une multiplication.',
          lines: [`$${f}(${n}) = ${d(c / 100)} \\times ${n} = ${(n * c) / 100}$`],
          result: String((n * c) / 100),
          points: [t > 0 ? 'P1' : 'P2'],
        }),
        q({
          ask: `Quelle valeur de départ donne $${y}$ à l’arrivée ?`,
          answer: x,
          look: `On cherche $x$ tel que $${d(c / 100)}x = ${y}$.`,
          direction: `Divise $${y}$ par $${d(c / 100)}$.`,
          right: `$x = ${y} \\div ${d(c / 100)} = ${x}$.`,
          wrong: 'Pour revenir à la valeur de départ, on divise par le coefficient.',
          lines: [`$${d(c / 100)}x = ${y}$`, `$x = ${y} \\div ${d(c / 100)} = ${x}$`],
          result: String(x),
          seconds: 120,
          points: [t > 0 ? 'P1' : 'P2'],
        }),
      ],
    };
  },
};

/** L5 — three months of a count: an increase, a decrease, the evolution of the whole. */
const probleme = {
  title: 'Un bilan sur trois mois',
  tags: ['pourcentage d’évolution', 'coefficient multiplicateur', 'problème'],
  point: 'P3',
  points: '04',
  minutes: 8,
  brevet: 2,
  cases: [
    ['Une piscine a reçu $N$ nageurs en avril.', 'nageurs', 'mai', 'juin', 'avril', 1500, 20, -10],
    [
      'Un site de covoiturage a enregistré $N$ trajets en janvier.',
      'trajets',
      'février',
      'mars',
      'janvier',
      800,
      25,
      -40,
    ],
    ['Une cantine a servi $N$ repas en septembre.', 'repas', 'octobre', 'novembre', 'septembre', 5000, -10, 30],
    ['Un parc a compté $N$ promeneurs en mai.', 'promeneurs', 'juin', 'juillet', 'mai', 1200, 50, -30],
    ['Une ludothèque a prêté $N$ jeux en octobre.', 'jeux', 'novembre', 'décembre', 'octobre', 600, 15, -20],
  ],
  build: ([text, things, m2, m3, m1, n, t1, t2]) => {
    const v2 = after(n, t1);
    const v3 = after(v2, t2);
    const c = (v3 * 100) / n;
    const t = c - 100;
    const way = (t0) => (t0 > 0 ? 'augmente' : 'diminue');
    return {
      statement: `${text.replace('$N$', `$${n}$`)} En ${m2}, ce nombre ${way(t1)} de ${pct(t1)}. En ${m3}, il ${way(t2)} de ${pct(t2)} par rapport à ${m2}.`,
      questions: [
        q({
          ask: `Combien de ${things} en ${m2} ?`,
          answer: v2,
          look: `Écris d’abord le coefficient de la première évolution.`,
          direction: `Multiplie $${n}$ par $${d(coef(t1))}$.`,
          right: `$${n} \\times ${d(coef(t1))} = ${v2}$ ${things} en ${m2}.`,
          wrong: 'Une seule multiplication : la valeur de départ par le coefficient.',
          lines: [`coefficient : $${d(coef(t1))}$`, `$${n} \\times ${d(coef(t1))} = ${v2}$`],
          result: String(v2),
          seconds: 90,
          points: [t1 > 0 ? 'P1' : 'P2'],
        }),
        q({
          ask: `Combien de ${things} en ${m3} ?`,
          answer: v3,
          look: `La seconde évolution part de la valeur de ${m2}.`,
          direction: `Multiplie $${v2}$ par $${d(coef(t2))}$.`,
          right: `$${v2} \\times ${d(coef(t2))} = ${v3}$ ${things} en ${m3}.`,
          wrong: `Le pourcentage s’applique à la valeur de ${m2}, pas à celle de ${m1}.`,
          lines: [`coefficient : $${d(coef(t2))}$`, `$${v2} \\times ${d(coef(t2))} = ${v3}$`],
          result: String(v3),
          seconds: 90,
          points: [t2 > 0 ? 'P1' : 'P2'],
        }),
        q({
          ask: `Entre ${m1} et ${m3}, quel est le pourcentage d’évolution ? Écris $+$ devant une augmentation et $-$ devant une diminution.`,
          answer: t,
          format: REL,
          look: `De ${m1} à ${m3}, le nombre passe de $${n}$ à $${v3}$.`,
          direction: `Calcule $${v3} \\div ${n}$, puis compare à 1.`,
          right: `$${v3} \\div ${n} = ${d(c / 100)}$, et $${d(c / 100)} - 1 = ${d(t / 100)}$ : ${t > 0 ? 'une augmentation' : 'une diminution'} de ${pct(t)}.`,
          wrong: 'Les deux pourcentages ne s’ajoutent pas : cherche le coefficient du total.',
          lines: [`$${v3} \\div ${n} = ${d(c / 100)}$`, `$${d(c / 100)} - 1 = ${d(t / 100)}$`, `$${signed(t)}$`],
          result: d(t),
          seconds: 120,
          points: ['P3'],
        }),
      ],
    };
  },
};

export default {
  levels: {
    1: [hausse, baisse],
    2: [enHausse, enBaisse],
    3: [lire, retrouver],
    4: [avant, deux],
    5: [lineaire, probleme],
  },
};
