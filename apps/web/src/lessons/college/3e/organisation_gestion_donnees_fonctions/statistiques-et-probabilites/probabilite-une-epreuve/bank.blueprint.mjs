/**
 * THE EXERCISE FAMILIES of lesson `probabilite-une-epreuve` — compiled into the 50 sheets of
 * `content/practice/3e/probabilite-une-epreuve/` by `npm run lesson:build -- probabilite-une-epreuve --only bank`.
 * Every answer is COMPUTED from the case. Everyday experiments with no money and no bet: a die, an urn, numbered
 * tokens, a class, a club — none of the lesson's game (the stands of the school fair).
 */
const INT = 'Un nombre entier';
const FRAC = 'Une fraction irréductible, écrite a/b, ou un nombre entier';
const IRR = { requiredForm: 'irreducible' };
const gcd = (a, b) => (b ? gcd(b, a % b) : a);
const sum = (s) => s.reduce((t, v) => t + v, 0);
const plus = (s) => s.join(' + ');
const list = (s) => s.map((v) => `$${v}$`).join(', ');
/** A fraction as it is typed: irreducible. */
const ans = (a, n) => (n / gcd(a, n) === 1 ? String(a / gcd(a, n)) : `${a / gcd(a, n)}/${n / gcd(a, n)}`);
const tex = (a, n) => `\\dfrac{${a}}{${n}}`;
/** A fraction and, when it simplifies, its irreducible writing. */
const chain = (a, n) => (gcd(a, n) > 1 ? `${tex(a, n)} = ${tex(a / gcd(a, n), n / gcd(a, n))}` : tex(a, n));
const short = (a, n) => tex(a / gcd(a, n), n / gcd(a, n));
const q = (o) => ({ type: 'rational', format: INT, seconds: 60, ...o });
const pq = (o) => ({ type: 'rational', format: FRAC, policy: IRR, seconds: 90, ...o });
const range = (n) => Array.from({ length: n }, (_, i) => i + 1);
/** The numbers of 1 … n an event keeps: ['mult', k], ['gt', k], ['odd'], ['even']. */
const keep = (n, [how, k]) =>
  range(n).filter((v) =>
    how === 'mult' ? v % k === 0 : how === 'gt' ? v > k : how === 'odd' ? v % 2 === 1 : v % 2 === 0,
  );
const said = ([how, k]) =>
  how === 'mult'
    ? `un multiple de $${k}$`
    : how === 'gt'
      ? `un nombre plus grand que $${k}$`
      : how === 'odd'
        ? 'un nombre impair'
        : 'un nombre pair';
/** The probability of an event, by counting: `have` favourable outcomes among `total`. */
const probaQ = (ask, have, total, more = {}) =>
  pq({
    ask,
    answer: ans(have, total),
    look: 'Les issues sont équiprobables : la probabilité se calcule en comptant.',
    direction: 'Divise le nombre d’issues favorables par le nombre d’issues possibles, puis simplifie.',
    right: `$${chain(have, total)}$.`,
    wrong: 'Le dénominateur compte toutes les issues possibles, et la fraction doit être irréductible.',
    lines: [`issues favorables : $${have}$ ; issues possibles : $${total}$`, `$p = ${chain(have, total)}$`],
    ...more,
  });
/** The probability of the contrary event of an event of probability a/n. */
const contraryQ = (ask, a, n, more = {}) =>
  pq({
    ask,
    answer: ans(n - a, n),
    look: 'Un événement et son contraire se partagent toutes les issues.',
    direction: `Retire $${tex(a, n)}$ à $1$, écrit avec le même dénominateur.`,
    right: `$1 - ${tex(a, n)} = ${chain(n - a, n)}$.`,
    wrong: 'Seul le numérateur change : le dénominateur reste le nombre d’issues possibles.',
    lines: [`$1 - ${tex(a, n)} = ${tex(n, n)} - ${tex(a, n)}$`, `$p = ${chain(n - a, n)}$`],
    ...more,
  });

/** L1 — an experiment: its outcomes, the outcomes of an event. */
const lister = {
  title: 'Lister les issues',
  tags: ['issue', 'événement'],
  point: 'P1',
  points: '02',
  minutes: 3,
  cases: [
    [
      'On lance un dé équilibré dont les six faces sont numérotées de $1$ à $6$',
      6,
      'obtenir un nombre impair',
      [1, 3, 5],
    ],
    [
      'On tire une boule dans une urne qui contient huit boules numérotées de $1$ à $8$',
      8,
      'tirer un nombre plus grand que $5$',
      [6, 7, 8],
    ],
    [
      'On choisit au hasard un jour de la semaine',
      7,
      'choisir un jour dont le nom commence par la lettre M',
      ['mardi', 'mercredi'],
    ],
    [
      'On fait tourner une roue partagée en dix parts égales numérotées de $1$ à $10$',
      10,
      'obtenir un multiple de $3$',
      [3, 6, 9],
    ],
    ['On tire au hasard une lettre du mot « NOMBRE »', 6, 'tirer une voyelle', ['O', 'E']],
  ],
  build: ([text, total, event, good]) => ({
    statement: `${text}.`,
    questions: [
      q({
        ask: 'Combien d’issues cette expérience a-t-elle ?',
        answer: total,
        look: 'Une issue est un résultat possible de l’expérience.',
        direction: 'Liste tous les résultats possibles, sans en oublier, puis compte-les.',
        right: `L’expérience a $${total}$ résultats possibles : $${total}$ issues.`,
        wrong: 'Une seule issue se réalise, mais toutes les issues possibles se comptent.',
        lines: [`$${total}$ issues`],
        result: String(total),
        seconds: 30,
      }),
      q({
        ask: `Combien d’issues réalisent l’événement « ${event} » ?`,
        answer: good.length,
        look: 'Un événement est réalisé par certaines issues seulement.',
        direction: 'Passe les issues en revue une à une et garde celles qui conviennent.',
        right: `Les issues qui conviennent : ${good.map((g) => (typeof g === 'number' ? `$${g}$` : g)).join(', ')}.`,
        wrong: 'Vérifie chaque issue : certaines ne réalisent pas l’événement.',
        lines: [`${good.map((g) => (typeof g === 'number' ? `$${g}$` : g)).join(', ')}`, `$${good.length}$ issues`],
        result: String(good.length),
      }),
    ],
  }),
};

/** L1 — a wheel of equal parts: the colours are outcomes, the equal parts are equally likely outcomes. */
const parts = {
  title: 'Couleurs ou parts égales',
  tags: ['issue', 'équiprobabilité'],
  point: 'P1',
  points: '02',
  minutes: 3,
  cases: [
    [
      ['rouges', 'bleues', 'vertes'],
      [3, 2, 1],
    ],
    [
      ['jaunes', 'vertes', 'roses'],
      [4, 2, 2],
    ],
    [
      ['bleues', 'blanches', 'noires'],
      [5, 3, 2],
    ],
    [
      ['rouges', 'jaunes', 'vertes', 'bleues'],
      [6, 3, 2, 1],
    ],
    [
      ['vertes', 'violettes'],
      [5, 3],
    ],
  ],
  build: ([names, counts]) => {
    const total = sum(counts);
    return {
      statement: `Une roue est partagée en parts égales : ${counts.map((c, i) => `$${c}$ ${names[i]}`).join(', ')}. On la fait tourner une fois.`,
      questions: [
        q({
          ask: 'Si on note seulement la couleur obtenue, combien d’issues l’expérience a-t-elle ?',
          answer: counts.length,
          look: 'Ici, une issue est une couleur.',
          direction: 'Compte les couleurs différentes de la roue.',
          right: `La roue a $${counts.length}$ couleurs : $${counts.length}$ issues. Elles ne sont pas équiprobables, car les couleurs n’occupent pas le même nombre de parts.`,
          wrong: 'Une couleur qui occupe plusieurs parts reste une seule issue.',
          lines: [`$${counts.length}$ couleurs : $${counts.length}$ issues`],
          result: String(counts.length),
          seconds: 30,
        }),
        q({
          ask: 'Si on note la part où la roue s’arrête, combien d’issues équiprobables l’expérience a-t-elle ?',
          answer: total,
          look: 'Des parts égales ont toutes autant de chances.',
          direction: 'Additionne les parts de toutes les couleurs.',
          right: `$${plus(counts)} = ${total}$ parts égales : $${total}$ issues équiprobables.`,
          wrong: 'Ce sont les parts qu’on compte ici, pas les couleurs.',
          lines: [`$${plus(counts)} = ${total}$`],
          result: String(total),
        }),
      ],
    };
  },
};

/** L2 — an urn: the possible outcomes, the probability of one colour. */
const urne = {
  title: 'Une boule dans une urne',
  tags: ['probabilité', 'dénombrement'],
  point: 'P2',
  points: '02',
  minutes: 4,
  cases: [
    [['rouges', 'bleues', 'vertes'], [3, 5, 2], 0],
    [['noires', 'blanches'], [9, 6], 1],
    [['jaunes', 'vertes', 'bleues'], [4, 7, 5], 2],
    [['rouges', 'blanches', 'noires'], [6, 8, 4], 0],
    [['vertes', 'roses'], [10, 14], 0],
  ],
  build: ([names, counts, k]) => {
    const total = sum(counts);
    return {
      statement: `Une urne contient ${counts.map((c, i) => `$${c}$ boules ${names[i]}`).join(', ')}, indiscernables au toucher. On tire une boule au hasard.`,
      questions: [
        q({
          ask: 'Combien d’issues possibles ce tirage a-t-il ?',
          answer: total,
          look: 'Chaque boule a autant de chances d’être tirée : une issue est une boule.',
          direction: 'Compte toutes les boules de l’urne.',
          right: `$${plus(counts)} = ${total}$ boules : $${total}$ issues équiprobables.`,
          wrong: 'Une issue est une boule, pas une couleur.',
          lines: [`$${plus(counts)} = ${total}$`],
          result: String(total),
          seconds: 30,
        }),
        probaQ(`Quelle est la probabilité de tirer une boule parmi les ${names[k]} ?`, counts[k], total),
      ],
    };
  },
};

/** L2 — numbered tokens: the favourable outcomes of an event, its probability. */
const jetons = {
  title: 'Des jetons numérotés',
  tags: ['probabilité', 'événement'],
  point: 'P2',
  points: '02',
  minutes: 4,
  cases: [
    [12, ['mult', 4]],
    [10, ['gt', 7]],
    [8, ['odd']],
    [20, ['mult', 5]],
    [9, ['even']],
  ],
  build: ([n, event]) => {
    const good = keep(n, event);
    return {
      statement: `Un sac contient $${n}$ jetons numérotés de $1$ à $${n}$, indiscernables au toucher. On tire un jeton au hasard.`,
      questions: [
        q({
          ask: `Combien d’issues réalisent l’événement « tirer ${said(event)} » ?`,
          answer: good.length,
          look: 'Les issues favorables sont celles qui réalisent l’événement.',
          direction: `Liste les nombres de $1$ à $${n}$ qui conviennent.`,
          right: `Les issues favorables : ${list(good)}.`,
          wrong: 'Passe en revue tous les nombres du sac.',
          lines: [list(good), `$${good.length}$ issues favorables`],
          result: String(good.length),
        }),
        probaQ(`Quelle est la probabilité de tirer ${said(event)} ?`, good.length, n),
      ],
    };
  },
};

/** L3 — an event made of two colours. */
const deuxCouleurs = {
  title: 'Un événement, deux couleurs',
  tags: ['probabilité', 'dénombrement'],
  point: 'P2',
  points: '03',
  minutes: 5,
  cases: [
    ['Une trousse contient', 'feutres', ['rouges', 'bleus', 'verts'], [4, 3, 5], [0, 1]],
    ['Un sachet contient', 'perles', ['jaunes', 'roses', 'blanches'], [6, 5, 4], [0, 2]],
    ['Un panier contient', 'balles', ['vertes', 'orange', 'bleues'], [8, 6, 10], [1, 2]],
    ['Une boîte contient', 'cubes', ['rouges', 'jaunes', 'bleus'], [7, 9, 4], [0, 2]],
    ['Un bocal contient', 'billes', ['noires', 'blanches', 'vertes'], [5, 10, 6], [0, 1]],
  ],
  build: ([start, noun, names, counts, [i, j]]) => {
    const total = sum(counts);
    const have = counts[i] + counts[j];
    return {
      statement: `${start} ${counts.map((c, k) => `$${c}$ ${noun} ${names[k]}`).join(', ')}. On en prend un objet au hasard, sans regarder.`,
      questions: [
        q({
          ask: `Combien d’issues réalisent l’événement « prendre un objet parmi les ${names[i]} ou les ${names[j]} » ?`,
          answer: have,
          look: 'Toutes les issues de l’une ou de l’autre couleur sont favorables.',
          direction: 'Additionne les objets de ces deux couleurs.',
          right: `$${counts[i]} + ${counts[j]} = ${have}$ issues favorables.`,
          wrong: 'Les deux couleurs comptent : il faut les additionner.',
          lines: [`$${counts[i]} + ${counts[j]} = ${have}$`],
          result: String(have),
        }),
        probaQ('Quelle est la probabilité de cet événement ?', have, total, {
          lines: [`issues possibles : $${plus(counts)} = ${total}$`, `$p = ${chain(have, total)}$`],
        }),
      ],
    };
  },
};

/** L3 — the contrary event: its probability from the event's. */
const contraire = {
  title: 'L’événement contraire',
  tags: ['événement contraire', 'probabilité'],
  point: 'P3',
  points: '03',
  minutes: 4,
  cases: [
    [
      'qu’un élève choisi au hasard dans une classe vienne à vélo',
      7,
      25,
      'qu’un bus pris au hasard soit en retard',
      3,
      20,
    ],
    ['qu’une graine semée germe', 9, 10, 'qu’un jour choisi au hasard dans le mois soit pluvieux', 4, 15],
    [
      'qu’un membre d’un club choisi au hasard soit gaucher',
      3,
      16,
      'qu’un livre pris au hasard sur une étagère soit un roman',
      5,
      12,
    ],
    [
      'qu’un élève choisi au hasard porte des lunettes',
      8,
      27,
      'qu’une ampoule prise au hasard dans un lot soit défectueuse',
      1,
      50,
    ],
    [
      'qu’un appel pris au hasard dure plus de cinq minutes',
      2,
      9,
      'qu’un train pris au hasard arrive à l’heure',
      17,
      20,
    ],
  ],
  build: ([first, a, n, second, b, m]) => ({
    statement: `La probabilité ${first} est $${tex(a, n)}$. La probabilité ${second} est $${tex(b, m)}$.`,
    questions: [
      contraryQ('Quelle est la probabilité de l’événement contraire du premier événement ?', a, n),
      contraryQ('Quelle est la probabilité de l’événement contraire du second événement ?', b, m),
    ],
  }),
};

/** L4 — a wheel of equal parts: the probability of a colour, then of two colours. */
const roue = {
  title: 'Une roue de couleurs',
  tags: ['probabilité', 'équiprobabilité'],
  point: 'P2',
  points: '03',
  minutes: 5,
  cases: [
    [['rouge', 'bleu', 'vert'], [6, 4, 2], 0, [1, 2]],
    [['jaune', 'rose', 'blanc'], [5, 3, 2], 2, [0, 1]],
    [['vert', 'violet', 'noir'], [8, 4, 4], 1, [0, 2]],
    [['bleu', 'jaune', 'rouge'], [9, 6, 3], 2, [0, 1]],
    [['rose', 'vert', 'blanc'], [10, 6, 4], 1, [1, 2]],
  ],
  build: ([names, counts, k, [i, j]]) => {
    const total = sum(counts);
    const have = counts[i] + counts[j];
    return {
      statement: `Une roue est partagée en $${total}$ parts égales : ${counts.map((c, x) => `$${c}$ pour le ${names[x]}`).join(', ')}. On la fait tourner une fois.`,
      questions: [
        probaQ(`Quelle est la probabilité que la roue s’arrête sur le ${names[k]} ?`, counts[k], total, {
          look: 'Les couleurs ne sont pas équiprobables : ce sont les parts égales qui le sont.',
          wrong: 'Compte les parts égales, pas les couleurs, et rends la fraction irréductible.',
        }),
        probaQ(
          `Quelle est la probabilité que la roue s’arrête sur le ${names[i]} ou sur le ${names[j]} ?`,
          have,
          total,
          {
            lines: [`issues favorables : $${counts[i]} + ${counts[j]} = ${have}$`, `$p = ${chain(have, total)}$`],
          },
        ),
      ],
    };
  },
};

/** L4 — numbered faces: an event, then its contrary. */
const parContraire = {
  title: 'Passer par le contraire',
  tags: ['événement contraire', 'dénombrement'],
  point: 'P3',
  points: '03',
  minutes: 5,
  cases: [
    [20, ['mult', 5]],
    [12, ['mult', 6]],
    [10, ['gt', 7]],
    [30, ['mult', 10]],
    [16, ['mult', 4]],
  ],
  build: ([n, event]) => {
    const good = keep(n, event);
    return {
      statement: `On lance un dé équilibré dont les $${n}$ faces sont numérotées de $1$ à $${n}$.`,
      questions: [
        probaQ(`Quelle est la probabilité d’obtenir ${said(event)} ?`, good.length, n, {
          lines: [`issues favorables : ${list(good)}`, `$p = ${chain(good.length, n)}$`],
        }),
        contraryQ(`Quelle est la probabilité de ne pas obtenir ${said(event)} ?`, good.length, n, {
          look: 'Cet événement est le contraire du précédent.',
        }),
      ],
    };
  },
};

/** L5 — a probability known: the number of favourable outcomes it stands for. */
const retrouver = {
  title: 'Retrouver un effectif',
  tags: ['probabilité', 'dénombrement'],
  point: 'P2',
  points: '04',
  minutes: 5,
  cases: [
    [24, 3, 8, 'boules', 'rouges'],
    [30, 2, 5, 'jetons', 'verts'],
    [20, 3, 4, 'fiches', 'bleues'],
    [36, 5, 9, 'perles', 'blanches'],
    [40, 3, 10, 'billes', 'jaunes'],
  ],
  build: ([total, a, b, noun, colour]) => {
    const have = (total * a) / b;
    return {
      statement: `Un sac contient $${total}$ ${noun} indiscernables au toucher. On en tire un objet au hasard : la probabilité qu’il fasse partie des ${noun} ${colour} est $${tex(a, b)}$.`,
      questions: [
        q({
          ask: `Combien de ${noun} ${colour} le sac contient-il ?`,
          answer: have,
          look: 'La probabilité est le quotient des issues favorables par les issues possibles.',
          direction: `Cherche le nombre dont le quotient par $${total}$ est égal à $${tex(a, b)}$.`,
          right: `$${tex(a, b)} \\times ${total} = ${have}$ : le sac contient $${have}$ ${noun} ${colour}.`,
          wrong: 'Le numérateur de la probabilité n’est le nombre cherché que si son dénominateur est le nombre total.',
          lines: [`$${tex(a, b)} = ${tex(have, total)}$`, `$${have}$ ${noun} ${colour}`],
          result: String(have),
          seconds: 90,
        }),
        q({
          ask: `Combien de ${noun} du sac ne sont pas ${colour} ?`,
          answer: total - have,
          look: 'Ce sont les issues de l’événement contraire.',
          direction: 'Retire au total le nombre que tu viens de trouver.',
          right: `$${total} - ${have} = ${total - have}$.`,
          wrong: 'Les deux nombres, ensemble, donnent le total du sac.',
          lines: [`$${total} - ${have} = ${total - have}$`],
          result: String(total - have),
        }),
      ],
    };
  },
};

/** L5 — a club, one activity per member: two activities, then the contrary of one. */
const club = {
  title: 'Un membre choisi au hasard',
  tags: ['probabilité', 'événement contraire'],
  point: 'P3',
  points: '04',
  minutes: 6,
  cases: [
    ['Dans un club de sport', ['natation', 'judo', 'escalade'], [12, 9, 7]],
    ['Dans une école de musique', ['piano', 'guitare', 'flûte'], [14, 10, 6]],
    ['Dans un atelier', ['dessin', 'poterie', 'couture'], [9, 8, 7]],
    ['Dans une association', ['théâtre', 'danse', 'chant'], [15, 12, 9]],
    ['Dans un centre de loisirs', ['voile', 'kayak', 'aviron'], [18, 12, 10]],
  ],
  build: ([place, names, counts]) => {
    const total = sum(counts);
    const two = counts[0] + counts[1];
    return {
      statement: `${place}, chaque membre pratique une seule activité : $${counts[0]}$ font ${names[0]}, $${counts[1]}$ font ${names[1]}, $${counts[2]}$ font ${names[2]}. On choisit un membre au hasard.`,
      questions: [
        probaQ(`Quelle est la probabilité qu’il pratique ${names[0]} ou ${names[1]} ?`, two, total, {
          lines: [
            `issues possibles : $${plus(counts)} = ${total}$`,
            `issues favorables : $${counts[0]} + ${counts[1]} = ${two}$`,
            `$p = ${chain(two, total)}$`,
          ],
        }),
        pq({
          ask: `Quelle est la probabilité qu’il ne pratique pas ${names[0]} ?`,
          answer: ans(total - counts[0], total),
          look: 'Cet événement est le contraire de « il pratique cette activité ».',
          direction: `Calcule d’abord la probabilité qu’il la pratique, puis retire-la à $1$.`,
          right: `$1 - ${tex(counts[0], total)} = ${chain(total - counts[0], total)}$.`,
          wrong: 'Le dénominateur compte tous les membres, et la fraction doit être irréductible.',
          lines: [
            `$p(\\text{${names[0]}}) = ${tex(counts[0], total)}$`,
            `$1 - ${tex(counts[0], total)} = ${short(total - counts[0], total)}$`,
          ],
        }),
      ],
    };
  },
};

export default {
  levels: {
    1: [lister, parts],
    2: [urne, jetons],
    3: [deuxCouleurs, contraire],
    4: [roue, parContraire],
    5: [retrouver, club],
  },
};
