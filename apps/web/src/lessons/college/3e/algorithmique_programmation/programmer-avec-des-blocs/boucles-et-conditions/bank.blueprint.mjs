/**
 * THE EXERCISE FAMILIES of lesson `boucles-et-conditions` — compiled into the 50 sheets of
 * `content/practice/3e/boucles-et-conditions/` by `npm run lesson:build -- boucles-et-conditions --only bank`.
 * Every answer is COMPUTED from the case by running the programme here: the turns of a « répéter jusqu’à » (its
 * condition tested BEFORE each turn), a loop in a loop, a « si » in a loop, the probability of a random condition and
 * the count a simulation expects, a count-down that makes one turn too many. Other places than the lesson's game (a
 * water tank, a lift, a library, a greenhouse, a bakery…), never its tennis club, never its numbers. No money, no bet.
 */
const INT = 'Un nombre entier';
const DEC = 'Un nombre décimal';
/** A number in a formula: a decimal comma. */
const t = (v) => {
  const [whole, frac] = String(v).split('.');
  return frac ? `${whole}{,}${frac}` : whole;
};
const exact = (v) => Math.round(v * 1e6) / 1e6;
const fmt = (v) => (Number.isInteger(v) ? INT : DEC);
/** A question; its shown result is the answer in French writing. */
const q = (o) => ({ type: 'rational', format: INT, seconds: 60, result: `$${t(o.answer)}$`, ...o });

/** « répéter jusqu’à » run here: the condition tested before each turn → { turns, values, end }. */
function until(start, step, stop, max = 60) {
  let n = start;
  const values = [n];
  let turns = 0;
  while (!stop(n)) {
    if (turns >= max) throw new Error(`bank: a loop from ${start} by ${step} never stops`);
    n = exact(n + step);
    values.push(n);
    turns += 1;
  }
  return { turns, values, end: n };
}

// —— level 1 ——
/** L1 — a « répéter jusqu’à n > L »: its turns, the value at the end. */
const jusqua = {
  title: 'Une boucle « répéter jusqu’à »',
  tags: ['boucle', 'répéter jusqu’à', 'condition'],
  point: 'P1',
  points: '02',
  minutes: 3,
  cases: [
    ['Le niveau d’une citerne', 4, 40, 7],
    ['Les étages d’un ascenseur', 10, 61, 9],
    ['Les livres rangés d’une étagère', 2, 33, 6],
    ['La hauteur d’une plante de la serre', 15, 70, 12],
    ['Les pains d’une fournée', 1, 23, 4],
  ],
  build: ([what, a, L, d]) => {
    const r = until(a, d, (n) => n > L);
    return {
      statement: `${what} : un programme exécute mettre $n$ à $${a}$ ; répéter jusqu’à $n > ${L}$ [ajouter $${d}$ à $n$].`,
      questions: [
        q({
          ask: 'Combien de tours la boucle fait-elle ?',
          answer: r.turns,
          look: 'La condition est testée avant chaque tour : tant qu’elle est fausse, un tour de plus.',
          direction: 'Écris les valeurs de $n$ et repère la première qui rend la condition vraie.',
          right: `$n$ prend les valeurs ${r.values.map((v) => `$${v}$`).join(', ')} : $${r.turns}$ tours.`,
          wrong: 'Écris les valeurs de $n$ une à une : la boucle s’arrête dès que la condition est vraie.',
          lines: [`${r.values.map((v) => `$${v}$`).join(', ')} : $${r.turns}$ tours.`],
          seconds: 60,
        }),
        q({
          ask: 'Que vaut $n$ à la fin du programme ?',
          answer: r.end,
          look: 'C’est la première valeur pour laquelle la condition est vraie.',
          direction: 'La dernière valeur de la liste.',
          right: `$${r.end} > ${L}$ : la boucle s’arrête, $n$ vaut $${r.end}$.`,
          wrong: 'La boucle s’arrête sur la première valeur qui rend la condition vraie.',
          lines: [`$${r.end} > ${L}$ : $n = ${r.end}$.`],
          seconds: 45,
        }),
      ],
    };
  },
};

/** L1 — a loop in a loop: how many times the inner block runs, the variable at the end. */
const imbriquees = {
  title: 'Une boucle dans une boucle',
  tags: ['boucle', 'boucles imbriquées', 'variable'],
  point: 'P2',
  points: '02',
  minutes: 3,
  cases: [
    ['Un robot de rangement empile des caisses', 0, 3, 6, 2],
    ['Un arrosage automatique remplit des bacs', 5, 4, 8, 3],
    ['Une imprimante numérote des étiquettes', 0, 6, 5, 1],
    ['Un distributeur de la cantine remplit des plateaux', 12, 2, 9, 4],
    ['Une machine de la bibliothèque tamponne des livres', 3, 5, 8, 2],
  ],
  build: ([what, n0, a, b, c]) => {
    const runs = a * b;
    const end = n0 + runs * c;
    return {
      statement: `${what}. Le programme : mettre $n$ à $${n0}$ ; répéter $${a}$ fois [répéter $${b}$ fois [ajouter $${c}$ à $n$]].`,
      questions: [
        q({
          ask: 'Combien de fois le bloc « ajouter » est-il exécuté ?',
          answer: runs,
          look: 'La boucle intérieure fait tous ses tours à chaque tour de la boucle extérieure.',
          direction: `$${a}$ tours dehors, $${b}$ tours dedans.`,
          right: `$${a} \\times ${b} = ${runs}$ fois.`,
          wrong: 'La boucle intérieure recommence tous ses tours à chaque tour de l’extérieure : on multiplie.',
          lines: [`$${a} \\times ${b} = ${runs}$`],
          seconds: 45,
        }),
        q({
          ask: 'Que vaut $n$ à la fin ?',
          answer: end,
          look: `$n$ part de $${n0}$ et augmente de $${c}$ à chaque exécution du bloc.`,
          direction: 'Le départ, plus le nombre d’exécutions fois l’ajout.',
          right: `$${n0} + ${runs} \\times ${c} = ${end}$.`,
          wrong: `$n$ ne part pas de $0$ partout : il part de $${n0}$, puis chaque exécution ajoute $${c}$.`,
          lines: [`$${n0} + ${runs} \\times ${c} = ${end}$`],
          seconds: 50,
        }),
      ],
    };
  },
};

// —— level 2 ——
/** L2 — « jusqu’à n = L » reached exactly, then the same loop with « > ». */
const egal = {
  title: 'Une condition « égal à »',
  tags: ['boucle', 'répéter jusqu’à', 'égal'],
  point: 'P1',
  points: '03',
  minutes: 4,
  cases: [
    ['Le compteur de visiteurs d’un musée', 6, 42, 4],
    ['La température d’un four de boulangerie', 20, 180, 16],
    ['Le niveau d’eau d’un aquarium', 3, 33, 5],
    ['Les pas d’un marcheur sur une piste', 0, 96, 8],
    ['Les graines semées dans un bac', 9, 51, 6],
  ],
  build: ([what, a, L, d]) => {
    const eq = until(a, d, (n) => Math.abs(n - L) < 1e-9);
    const gt = until(a, d, (n) => n > L);
    return {
      statement: `${what} : mettre $n$ à $${a}$ ; répéter jusqu’à $n = ${L}$ [ajouter $${d}$ à $n$].`,
      questions: [
        q({
          ask: 'Combien de tours la boucle fait-elle ?',
          answer: eq.turns,
          look: `$n$ augmente de $${d}$ à chaque tour : atteint-il $${L}$ exactement ?`,
          direction: `De $${a}$ à $${L}$, par pas de $${d}$.`,
          right: `$(${L} - ${a}) \\div ${d} = ${eq.turns}$ tours.`,
          wrong: 'Compte les pas de $n$ jusqu’à la valeur de la condition, pas un de plus.',
          lines: [`$(${L} - ${a}) \\div ${d} = ${eq.turns}$`],
          seconds: 60,
        }),
        q({
          ask: `On remplace la condition par « $n > ${L}$ ». Combien de tours la boucle fait-elle alors ?`,
          answer: gt.turns,
          look: `Quand $n$ vaut $${L}$, la condition « $n > ${L}$ » est encore fausse.`,
          direction: 'Un tour de plus que pour l’égalité.',
          right: `$${L} > ${L}$ est fausse : un tour de plus, $${gt.turns}$ tours.`,
          wrong: `Avec « $>$ », la valeur $${L}$ elle-même ne suffit pas à arrêter la boucle.`,
          lines: [`$${eq.turns} + 1 = ${gt.turns}$`],
          seconds: 50,
        }),
      ],
    };
  },
};

/** L2 — a « si … alors … sinon » in a loop: the value at the end, the turns that went into « sinon ». */
const siSinon = {
  title: 'Un « si … sinon » dans une boucle',
  tags: ['boucle', 'si alors sinon', 'variable'],
  point: 'P2',
  points: '03',
  minutes: 4,
  cases: [
    ['Le score d’un jeu de fléchettes', 5, 12, 5, 1],
    ['La réserve d’eau d’une serre', 6, 23, 8, 2],
    ['Les points d’un concours de lecture', 4, 9, 4, 3],
    ['Le niveau d’un jeu vidéo du foyer', 7, 16, 6, 1],
    ['Le stock de cahiers de la coopérative', 5, 24, 9, 4],
  ],
  build: ([what, k, T, A, B]) => {
    let s = 0;
    let other = 0;
    const seen = [0];
    for (let i = 0; i < k; i += 1) {
      if (s < T) s += A;
      else {
        s += B;
        other += 1;
      }
      seen.push(s);
    }
    return {
      statement: `${what} : mettre $s$ à $0$ ; répéter $${k}$ fois [si $s < ${T}$ alors ajouter $${A}$ à $s$ sinon ajouter $${B}$ à $s$].`,
      questions: [
        q({
          ask: 'Que vaut $s$ à la fin ?',
          answer: s,
          look: 'Le « si » est testé à chaque tour, avec la valeur de $s$ de ce tour.',
          direction: 'Suis $s$ tour par tour.',
          right: `$s$ vaut ${seen.map((v) => `$${v}$`).join(', ')} : à la fin $${s}$.`,
          wrong: 'Le « si » est testé à chaque tour : dès que la condition devient fausse, c’est « sinon » qui ajoute.',
          lines: [`$${seen.join(' \\to ')}$`],
          seconds: 70,
        }),
        q({
          ask: 'Combien de tours passent par « sinon » ?',
          answer: other,
          look: `Ce sont les tours où $s$ vaut déjà $${T}$ ou plus au moment du test.`,
          direction: 'Compte les tours où la condition est fausse.',
          right: `$${other}$ tours passent par « sinon ».`,
          wrong: 'Compte seulement les tours où la condition est fausse au moment du test.',
          lines: [`$${other}$ tours`],
          seconds: 50,
        }),
      ],
    };
  },
};

// —— level 3 ——
/** L3 — the probability of a random condition, the count expected. */
const proba = {
  title: 'La probabilité d’une condition',
  tags: ['simulation', 'nombre aléatoire', 'probabilité'],
  point: 'P3',
  points: '03',
  minutes: 4,
  cases: [
    ['une urne de boules', 4, 1, 200],
    ['une roue de couleurs de la fête de l’école', 10, 3, 500],
    ['un dé à huit faces', 8, 2, 400],
    ['une pioche de cartes', 20, 5, 600],
    ['un sac de jetons', 25, 4, 300],
  ],
  build: ([what, m, k, N]) => {
    const p = exact(k / m);
    const expect = exact(N * p);
    return {
      statement: `Pour simuler ${what}, un programme tire un nombre aléatoire entre $1$ et $${m}$ ; l’issue est comptée quand ce nombre est $\\leqslant ${k}$. Il répète cela $${N}$ fois.`,
      questions: [
        q({
          ask: 'Quelle est la probabilité que l’issue soit comptée à un tour ? Donne-la en décimal.',
          answer: p,
          format: DEC,
          look: `Les nombres de $1$ à $${m}$ sont également probables.`,
          direction: `Compte ceux qui sont $\\leqslant ${k}$.`,
          right: `$${k}$ nombres sur $${m}$ : $${k} \\div ${m} = ${t(p)}$.`,
          wrong: `Les nombres qui conviennent sont $1$ à $${k}$, sur $${m}$ nombres possibles.`,
          lines: [`$${k} \\div ${m} = ${t(p)}$`],
          seconds: 60,
        }),
        q({
          ask: 'Combien d’issues comptées peut-on attendre, environ ?',
          answer: expect,
          format: fmt(expect),
          look: 'Sur beaucoup de tours, la fréquence est proche de la probabilité.',
          direction: 'Le nombre de tours fois la probabilité.',
          right: `$${N} \\times ${t(p)} = ${t(expect)}$ : environ $${t(expect)}$.`,
          wrong: 'Multiplie le nombre de tours par la probabilité d’un tour.',
          lines: [`$${N} \\times ${t(p)} = ${t(expect)}$`],
          seconds: 50,
        }),
      ],
    };
  },
};

/** L3 — a sweep: a variable that grows and is reset by a « si » in the loop. */
const balayage = {
  title: 'Un « si » qui remet à zéro',
  tags: ['boucle', 'si alors', 'variable'],
  point: 'P2',
  points: '03',
  minutes: 4,
  cases: [
    ['Un arroseur tourne sur la pelouse', 10, 3, 7],
    ['Un projecteur de la salle des fêtes change d’angle', 12, 4, 10],
    ['Un compteur de tours de manège', 9, 2, 5],
    ['Le curseur d’un métronome', 11, 5, 12],
    ['Un compteur de pas de danse', 14, 3, 8],
  ],
  build: ([what, N, d, T]) => {
    let x = 0;
    let resets = 0;
    for (let i = 0; i < N; i += 1) {
      x += d;
      if (x > T) {
        x = 0;
        resets += 1;
      }
    }
    return {
      statement: `${what} : mettre $x$ à $0$ ; répéter $${N}$ fois [ajouter $${d}$ à $x$ ; si $x > ${T}$ alors mettre $x$ à $0$].`,
      questions: [
        q({
          ask: 'Combien de fois $x$ est-il remis à $0$ ?',
          answer: resets,
          look: 'Le « si » est dans la boucle : il est testé à chacun des tours.',
          direction: 'Suis $x$ tour par tour.',
          right: `$x$ est remis à $0$ $${resets}$ fois.`,
          wrong: 'Le « si » est testé à chaque tour, juste après l’ajout.',
          lines: [`$${resets}$ remises à $0$`],
          seconds: 70,
        }),
        q({
          ask: 'Que vaut $x$ à la fin ?',
          answer: x,
          look: 'La dernière valeur après le dernier tour.',
          direction: 'Continue la suite des valeurs jusqu’au dernier tour.',
          right: `À la fin, $x$ vaut $${x}$.`,
          wrong: 'Après chaque remise à $0$, $x$ recommence à augmenter.',
          lines: [`$x = ${x}$`],
          seconds: 50,
        }),
      ],
    };
  },
};

// —— level 4 ——
/** L4 — a counter: placed before the loop, its expected count; reset inside, never more than 1; never reset, twice. */
const compteur = {
  title: 'Le compteur d’une simulation',
  tags: ['simulation', 'compteur', 'boucle'],
  point: 'P3',
  points: '04',
  minutes: 5,
  cases: [
    ['les six d’un dé', 6, 900],
    ['les piles d’une pièce', 2, 700],
    ['les boules rouges d’une urne de cinq boules', 5, 1000],
    ['les « 1 » d’un dé à quatre faces', 4, 800],
    ['les cartes gagnantes d’un paquet de dix', 10, 1500],
  ],
  build: ([what, m, N]) => {
    const expect = exact(N / m);
    return {
      statement: `Pour compter ${what}, un programme exécute : mettre $c$ à $0$ ; répéter $${N}$ fois [si nombre aléatoire entre $1$ et $${m}$ $= 1$ alors ajouter $1$ à $c$].`,
      questions: [
        q({
          ask: 'Quelle valeur de $c$ peut-on attendre, environ ?',
          answer: expect,
          format: fmt(expect),
          look: `À chaque tour, la condition est vraie avec la probabilité $\\dfrac{1}{${m}}$.`,
          direction: 'Le nombre de tours fois la probabilité.',
          right: `$${N} \\times \\dfrac{1}{${m}} = ${t(expect)}$ : environ $${t(expect)}$.`,
          wrong: 'Multiplie le nombre de tours par la probabilité d’un tour.',
          lines: [`$${N} \\div ${m} = ${t(expect)}$`],
          seconds: 50,
        }),
        q({
          ask: 'Un élève a placé « mettre $c$ à $0$ » DANS la boucle, au début. Quelle est la plus grande valeur que $c$ peut avoir à la fin ?',
          answer: 1,
          look: 'À chaque tour, le compteur repart de $0$.',
          direction: 'Seul le dernier tour compte encore.',
          right: 'Le compteur repart de $0$ à chaque tour : à la fin il vaut $0$ ou $1$.',
          wrong: 'Le compteur est remis à $0$ au début de chaque tour : il ne garde rien des tours d’avant.',
          lines: ['$0$ ou $1$ : au plus $1$'],
          seconds: 50,
        }),
        q({
          ask: 'Un autre élève lance deux fois le programme sans remettre $c$ à $0$ entre les deux essais (le bloc « mettre » est enlevé). Que peut valoir $c$ à la fin, environ ?',
          answer: exact(2 * expect),
          format: fmt(2 * expect),
          look: 'Le compteur garde les issues du premier essai.',
          direction: 'Deux essais de même taille.',
          right: `$2 \\times ${t(expect)} = ${t(exact(2 * expect))}$ : environ $${t(exact(2 * expect))}$.`,
          wrong: 'Sans remise à $0$, le second essai s’ajoute au premier.',
          lines: [`$2 \\times ${t(expect)} = ${t(exact(2 * expect))}$`],
          seconds: 60,
        }),
      ],
    };
  },
};

/** L4 — a count-down that makes one turn too many: its turns, the turns on an empty box, the fix. */
const decompte = {
  title: 'Un compte à rebours à tester',
  tags: ['tester', 'corriger', 'boucle', 'trace'],
  point: 'P4',
  points: '04',
  minutes: 5,
  cases: [
    ['Une boîte contient $18$ biscuits', 18],
    ['Un rouleau contient $24$ étiquettes', 24],
    ['Une boîte contient $15$ crayons', 15],
    ['Un sachet contient $32$ graines', 32],
    ['Une caisse contient $21$ pommes', 21],
  ],
  build: ([what, b]) => {
    const r = until(b, -1, (c) => c < 0);
    const ok = until(b, -1, (c) => c === 0);
    return {
      statement: `${what}. Le programme : mettre $c$ à $${b}$ ; répéter jusqu’à $c < 0$ [en prendre un ; ajouter $-1$ à $c$].`,
      questions: [
        q({
          ask: 'Combien de tours la boucle fait-elle ?',
          answer: r.turns,
          look: 'Quand $c$ vaut $0$, la condition $c < 0$ est encore fausse.',
          direction: `$c$ prend les valeurs $${b}$, $${b - 1}$, …, $0$, puis $-1$.`,
          right: `De $${b}$ à $0$ : $${r.turns}$ valeurs, donc $${r.turns}$ tours.`,
          wrong: 'Compte aussi le tour où $c$ vaut $0$ : la condition y est fausse.',
          lines: [`$${b} + 1 = ${r.turns}$ tours`],
          seconds: 60,
        }),
        q({
          ask: 'Combien de tours trouvent la boîte vide ?',
          answer: r.turns - b,
          look: `La boîte n’a que $${b}$ objets.`,
          direction: 'Les tours en trop.',
          right: `$${r.turns} - ${b} = ${r.turns - b}$ tour à vide.`,
          wrong: 'Compare le nombre de tours et le nombre d’objets.',
          lines: [`$${r.turns} - ${b} = ${r.turns - b}$`],
          seconds: 40,
        }),
        q({
          ask: 'On corrige UNE instruction : « répéter jusqu’à $c = 0$ ». Combien de tours fait la boucle ?',
          answer: ok.turns,
          look: 'La boucle s’arrête dès que $c$ vaut $0$, avant de prendre un objet de plus.',
          direction: `De $${b}$ jusqu’à $0$.`,
          right: `$${ok.turns}$ tours : un objet par tour, la boîte se vide juste.`,
          wrong: 'Avec « $c = 0$ », le tour où $c$ vaut $0$ n’a pas lieu.',
          lines: [`$${ok.turns}$ tours`],
          seconds: 50,
        }),
      ],
    };
  },
};

// —— level 5 ——
/** L5 — « jusqu’à n = L » on a value the variable jumps over, then corrected with « > ». */
const saute = {
  title: 'Une valeur sautée',
  tags: ['tester', 'corriger', 'répéter jusqu’à', 'égal'],
  point: 'P4',
  points: '05',
  minutes: 6,
  cases: [
    ['Une machine remplit des bouteilles de $3$ litres', 0, 3, 20],
    ['Un escalier monte de $4$ marches à chaque palier', 1, 4, 30],
    ['Un train de jouets avance de $6$ cases', 2, 6, 25],
    ['Un compteur de pas avance de $7$', 5, 7, 39],
    ['Un ascenseur de charge monte de $5$ étages', 0, 5, 23],
  ],
  build: ([what, a, d, L]) => {
    const past = until(a, d, (n) => n > L);
    const before = past.values[past.values.length - 2];
    return {
      statement: `${what}. Le programme : mettre $n$ à $${a}$ ; répéter jusqu’à $n = ${L}$ [ajouter $${d}$ à $n$]. Il ne s’arrête jamais.`,
      questions: [
        q({
          ask: `Quelle est la dernière valeur de $n$ avant de dépasser $${L}$ ?`,
          answer: before,
          look: `$n$ augmente de $${d}$ à chaque tour.`,
          direction: `Écris les valeurs de $n$ à partir de $${a}$.`,
          right: `$n$ passe de $${before}$ à $${past.end}$ : il saute $${L}$.`,
          wrong: `Écris les valeurs de $n$, de $${d}$ en $${d}$, jusqu’à dépasser $${L}$.`,
          lines: [`$${before} < ${L} < ${past.end}$`],
          seconds: 60,
        }),
        q({
          ask: `On corrige la condition : « répéter jusqu’à $n > ${L}$ ». Combien de tours la boucle fait-elle ?`,
          answer: past.turns,
          look: 'La boucle s’arrête à la première valeur qui dépasse.',
          direction: 'Compte les ajouts jusqu’à cette valeur.',
          right: `$${past.end} > ${L}$ : $${past.turns}$ tours.`,
          wrong: 'Compte les tours jusqu’à la première valeur qui dépasse la limite.',
          lines: [`$${past.turns}$ tours, $n = ${past.end}$`],
          seconds: 60,
        }),
      ],
    };
  },
};

/** L5 — a simulation's frequency against its probability. */
const frequence = {
  title: 'Fréquence et probabilité d’une simulation',
  tags: ['simulation', 'fréquence', 'probabilité'],
  point: 'P3',
  points: '05',
  minutes: 5,
  cases: [
    ['nombre aléatoire entre $1$ et $4$ $= 1$', 4, 1, 400, 97],
    ['nombre aléatoire entre $1$ et $5$ $\\leqslant 2$', 5, 2, 250, 104],
    ['nombre aléatoire entre $1$ et $10$ $\\leqslant 3$', 10, 3, 500, 154],
    ['nombre aléatoire entre $1$ et $8$ $\\leqslant 2$', 8, 2, 200, 47],
    ['nombre aléatoire entre $1$ et $20$ $\\leqslant 9$', 20, 9, 1000, 446],
  ],
  build: ([cond, m, k, N, c]) => {
    const f = exact(c / N);
    const p = exact(k / m);
    const expect = exact(N * p);
    return {
      statement: `Une simulation répète $${N}$ fois : si ${cond} alors ajouter $1$ à $c$. Au premier essai, $c$ vaut $${c}$ à la fin.`,
      questions: [
        q({
          ask: 'Quelle est la fréquence de l’issue dans cet essai ? Donne-la en décimal.',
          answer: f,
          format: DEC,
          look: 'Une fréquence est un quotient.',
          direction: 'Le compteur divisé par le nombre de tours.',
          right: `$${c} \\div ${N} = ${t(f)}$.`,
          wrong: 'Divise le compteur par le nombre de tours.',
          lines: [`$${c} \\div ${N} = ${t(f)}$`],
          seconds: 50,
        }),
        q({
          ask: 'Quelle est la probabilité de l’issue ? Donne-la en décimal.',
          answer: p,
          format: DEC,
          look: `Les nombres de $1$ à $${m}$ sont également probables.`,
          direction: 'Compte les nombres qui rendent la condition vraie.',
          right: `$${k} \\div ${m} = ${t(p)}$.`,
          wrong: 'La probabilité ne dépend pas de l’essai : elle se lit dans la condition.',
          lines: [`$${k} \\div ${m} = ${t(p)}$`],
          seconds: 50,
        }),
        q({
          ask: 'Combien d’issues attendait-on, environ ?',
          answer: expect,
          format: fmt(expect),
          look: 'Le nombre de tours fois la probabilité.',
          direction: 'Compare ensuite avec le compteur de l’essai.',
          right: `$${N} \\times ${t(p)} = ${t(expect)}$ ; l’essai a donné $${c}$, une valeur proche.`,
          wrong: 'Multiplie le nombre de tours par la probabilité.',
          lines: [`$${N} \\times ${t(p)} = ${t(expect)}$`],
          seconds: 50,
        }),
      ],
    };
  },
};

export default {
  levels: {
    1: [jusqua, imbriquees],
    2: [egal, siSinon],
    3: [proba, balayage],
    4: [compteur, decompte],
    5: [saute, frequence],
  },
};
