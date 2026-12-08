/**
 * THE EXERCISE FAMILIES of lesson `probabilite-deux-epreuves` — compiled into the 50 sheets of
 * `content/practice/3e/probabilite-deux-epreuves/` by `npm run lesson:build -- probabilite-deux-epreuves --only bank`.
 * Every answer is COMPUTED from the case. Everyday experiments with no money and no bet: a coin, a die, bags of
 * tokens, an urn, a playlist, clothes — none of the lesson's game (the stands of the school fair). No tree: the
 * double-entry table only.
 */
const INT = 'Un nombre entier';
const FRAC = 'Une fraction irréductible, écrite a/b, ou un nombre entier';
const IRR = { requiredForm: 'irreducible' };
const gcd = (a, b) => (b ? gcd(b, a % b) : a);
/** A fraction as it is typed: irreducible. */
const ans = (a, n) => (n / gcd(a, n) === 1 ? String(a / gcd(a, n)) : `${a / gcd(a, n)}/${n / gcd(a, n)}`);
const tex = (a, n) => `\\dfrac{${a}}{${n}}`;
/** A fraction and, when it simplifies, its irreducible writing. */
const chain = (a, n) => (gcd(a, n) > 1 ? `${tex(a, n)} = ${tex(a / gcd(a, n), n / gcd(a, n))}` : tex(a, n));
const q = (o) => ({ type: 'rational', format: INT, seconds: 60, ...o });
const pq = (o) => ({ type: 'rational', format: FRAC, policy: IRR, seconds: 90, ...o });
const range = (n) => Array.from({ length: n }, (_, i) => i + 1);
/** The cells (x, y) of the table of two draws among 1 … a and 1 … b that a test keeps. */
const cells = (a, b, test) =>
  range(a)
    .flatMap((x) => range(b).map((y) => [x, y]))
    .filter(([x, y]) => test(x, y));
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
/** A count of cells of the table. */
const countQ = (ask, value, more) =>
  q({
    ask,
    answer: value,
    result: String(value),
    wrong: 'Reprends le tableau : une case croise un résultat de la première épreuve et un résultat de la seconde.',
    ...more,
  });
/** The probability of an event read in the table: `have` favourable cells among `total`. */
const probaQ = (ask, have, total, more = {}) =>
  pq({
    ask,
    answer: ans(have, total),
    look: 'Les cases du tableau sont équiprobables : la probabilité se calcule en les comptant.',
    direction: 'Divise le nombre de cases favorables par le nombre de cases du tableau, puis simplifie.',
    right: `$${chain(have, total)}$.`,
    wrong: 'Le dénominateur compte toutes les cases du tableau, et la fraction doit être irréductible.',
    lines: [`cases favorables : $${have}$ ; cases en tout : $${total}$`, `$p = ${chain(have, total)}$`],
    ...more,
  });
/** The probability of the contrary event of an event of probability a/n. */
const contraryQ = (ask, a, n, more = {}) =>
  pq({
    ask,
    answer: ans(n - a, n),
    look: 'Cet événement et le précédent sont contraires : ils se partagent toutes les cases.',
    direction: `Retire $${tex(a, n)}$ à $1$, écrit avec le même dénominateur.`,
    right: `$1 - ${tex(a, n)} = ${chain(n - a, n)}$.`,
    wrong: 'Seul le numérateur change : le dénominateur reste le nombre de cases du tableau.',
    lines: [`$1 - ${tex(a, n)} = ${tex(n, n)} - ${tex(a, n)}$`, `$p = ${chain(n - a, n)}$`],
    ...more,
  });

/** L1 — two experiments in a row: the cells of their table, the cells of one line. */
const casesDuTableau = {
  title: 'Les cases du tableau',
  tags: ['tableau à double entrée', 'issue'],
  point: 'P1',
  points: '02',
  minutes: 3,
  cases: [
    ['On lance une pièce, puis un dé dont les six faces sont numérotées de $1$ à $6$', 2, 6],
    [
      'Au petit-déjeuner, Inès prend au hasard une boisson parmi $3$, puis une tartine parmi $4$ tartines différentes',
      3,
      4,
    ],
    [
      'On tire une carte parmi $5$ cartes numérotées, puis une boule dans une urne qui contient $3$ boules de couleurs différentes',
      5,
      3,
    ],
    ['Un jeu vidéo tire au hasard un personnage parmi $4$, puis un décor parmi $6$', 4, 6],
    ['Une professeure tire au sort une rangée parmi $5$, puis un exercice parmi $7$', 5, 7],
  ],
  build: ([text, a, b]) => ({
    statement: `${text}. On range toutes les issues dans un tableau à double entrée : une ligne par résultat de la première épreuve, une colonne par résultat de la seconde.`,
    questions: [
      countQ('Combien de cases une ligne de ce tableau a-t-elle ?', b, {
        look: 'Sur une ligne, le résultat de la première épreuve est fixé.',
        direction: 'Compte les résultats possibles de la seconde épreuve : il y a une colonne pour chacun.',
        right: `La seconde épreuve a $${b}$ résultats possibles : une ligne a $${b}$ cases.`,
        lines: [`$${b}$ colonnes : $${b}$ cases par ligne`],
        seconds: 30,
      }),
      countQ('Combien d’issues cette expérience à deux épreuves a-t-elle ?', a * b, {
        look: 'Une issue est une case du tableau.',
        direction: 'Multiplie le nombre de lignes par le nombre de colonnes.',
        right: `$${a}$ lignes de $${b}$ cases : $${a} \\times ${b} = ${a * b}$ issues.`,
        wrong: 'Les lignes et les colonnes ne s’ajoutent pas : chaque ligne a autant de cases qu’il y a de colonnes.',
        lines: [`$${a} \\times ${b} = ${a * b}$`],
      }),
    ],
  }),
};

/** L1 — the same experiment twice: n × n cells, n doubles on the diagonal. */
const deuxFois = {
  title: 'Deux fois la même épreuve',
  tags: ['tableau à double entrée', 'issue'],
  point: 'P1',
  points: '02',
  minutes: 3,
  cases: [
    ['On lance deux fois de suite une pièce équilibrée', 2, 'le même côté'],
    [
      'Une urne contient quatre boules numérotées de $1$ à $4$. On tire une boule, on note son numéro, on la remet, puis on tire de nouveau',
      4,
      'le même numéro',
    ],
    [
      'On fait tourner deux fois de suite une roue partagée en cinq parts égales numérotées de $1$ à $5$',
      5,
      'le même numéro',
    ],
    ['On lance deux fois de suite un dé dont les six faces sont numérotées de $1$ à $6$', 6, 'le même numéro'],
    ['On lance deux fois de suite un dé à huit faces numérotées de $1$ à $8$', 8, 'le même numéro'],
  ],
  build: ([text, n, same]) => ({
    statement: `${text}. On range toutes les issues dans un tableau à double entrée.`,
    questions: [
      countQ('Combien de cases ce tableau a-t-il ?', n * n, {
        look: 'Chaque épreuve a le même nombre de résultats possibles.',
        direction: 'Le tableau a autant de lignes que de colonnes : multiplie.',
        right: `$${n}$ lignes de $${n}$ cases : $${n} \\times ${n} = ${n * n}$ cases.`,
        wrong: 'Le nombre de cases est un produit : celui des lignes par les colonnes.',
        lines: [`$${n} \\times ${n} = ${n * n}$`],
        seconds: 30,
      }),
      countQ(`Combien de cases montrent deux fois ${same} ?`, n, {
        look: 'Ces cases croisent une ligne et une colonne de même en-tête.',
        direction: 'Cherche-les ligne par ligne : chaque ligne en a une seule.',
        right: `Une case par ligne, sur la diagonale du tableau : $${n}$ cases.`,
        lines: [`une case par ligne : $${n}$ cases`],
      }),
    ],
  }),
};

/** L2 — two bags of numbered tokens, their sum. */
const somme = {
  title: 'La somme de deux jetons',
  tags: ['tableau à double entrée', 'probabilité'],
  point: 'P2',
  points: '02',
  minutes: 4,
  cases: [
    [3, 3, 3],
    [4, 4, 5],
    [3, 4, 5],
    [4, 4, 6],
    [5, 5, 6],
  ],
  build: ([a, b, s]) => {
    const good = cells(a, b, (x, y) => x + y === s);
    return {
      statement: `Un premier sac contient $${a}$ jetons numérotés de $1$ à $${a}$, un second sac $${b}$ jetons numérotés de $1$ à $${b}$. On tire au hasard un jeton dans chaque sac, puis on ajoute les deux nombres. Le tableau à double entrée des issues a $${a * b}$ cases.`,
      questions: [
        countQ(`Dans combien de cases la somme vaut-elle $${s}$ ?`, good.length, {
          look: 'Deux tirages différents peuvent donner la même somme.',
          direction: 'Pour chaque jeton du premier sac, cherche le jeton du second sac qui complète la somme.',
          right: `Les cases qui conviennent : ${good.map(([x, y]) => `$${x} + ${y}$`).join(', ')}.`,
          lines: [good.map(([x, y]) => `$${x} + ${y}$`).join(', '), `$${good.length}$ cases`],
        }),
        probaQ(`Quelle est la probabilité que la somme soit égale à $${s}$ ?`, good.length, a * b),
      ],
    };
  },
};

/** L2 — an urn of two colours, two draws with replacement. */
const couleurs = {
  title: 'Deux tirages avec remise',
  tags: ['tableau à double entrée', 'probabilité'],
  point: 'P2',
  points: '02',
  minutes: 4,
  cases: [
    [2, 1, 'rouges', 'bleue', 'rouges'],
    [3, 1, 'vertes', 'jaune', 'vertes'],
    [2, 3, 'noires', 'blanches', 'noires'],
    [1, 4, 'rose', 'vertes', 'roses'],
    [3, 3, 'bleues', 'rouges', 'bleues'],
  ],
  build: ([r, b, first, second, both]) => {
    const n = r + b;
    const plural = (k, name) => `$${k}$ boule${k > 1 ? 's' : ''} ${name}`;
    return {
      statement: `Une urne contient ${plural(r, first)} et ${plural(b, second)}, indiscernables au toucher. On tire une boule, on note sa couleur, on la remet, puis on tire de nouveau. Dans le tableau à double entrée, chaque boule a sa ligne et sa colonne : il a $${n * n}$ cases.`,
      questions: [
        countQ(`Dans combien de cases les deux boules tirées sont-elles ${both} ?`, r * r, {
          look: 'Ces cases croisent les lignes et les colonnes de cette couleur.',
          direction: 'Multiplie le nombre de lignes de cette couleur par le nombre de colonnes de cette couleur.',
          right: `$${r}$ lignes et $${r}$ colonnes de cette couleur : $${r} \\times ${r} = ${r * r}$ case${r * r > 1 ? 's' : ''}.`,
          lines: [`$${r} \\times ${r} = ${r * r}$`],
        }),
        probaQ('Quelle est la probabilité de tirer deux boules de la même couleur ?', r * r + b * b, n * n, {
          look: 'Deux boules de la même couleur : deux de la première couleur, ou deux de la seconde.',
          direction: 'Compte les cases de chaque couleur, ajoute-les, puis divise par le nombre de cases du tableau.',
          lines: [
            `cases favorables : $${r * r} + ${b * b} = ${r * r + b * b}$ ; cases en tout : $${n * n}$`,
            `$p = ${chain(r * r + b * b, n * n)}$`,
          ],
        }),
      ],
    };
  },
};

/** L3 — a coin, then a wheel of numbers: « pile and … », « face and … ». */
const pieceEtRoue = {
  title: 'Une pièce, puis une roue',
  tags: ['tableau à double entrée', 'probabilité'],
  point: 'P2',
  points: '02',
  minutes: 4,
  cases: [
    [6, ['even'], ['gt', 4]],
    [5, ['odd'], ['gt', 3]],
    [8, ['mult', 3], ['even']],
    [10, ['mult', 5], ['odd']],
    [4, ['gt', 1], ['even']],
  ],
  build: ([n, first, second]) => {
    const one = keep(n, first);
    const two = keep(n, second);
    const total = 2 * n;
    const more = (side, kept) => ({
      look: `Seule la ligne « ${side} » du tableau peut convenir.`,
      direction: `Sur cette ligne, compte les colonnes qui conviennent, puis divise par le nombre de cases du tableau.`,
      lines: [
        `sur la ligne « ${side} » : ${kept.map((v) => `$${v}$`).join(', ')}`,
        `cases favorables : $${kept.length}$ ; cases en tout : $2 \\times ${n} = ${total}$`,
        `$p = ${chain(kept.length, total)}$`,
      ],
    });
    return {
      statement: `On lance une pièce équilibrée, puis on fait tourner une roue partagée en $${n}$ parts égales numérotées de $1$ à $${n}$. Le tableau à double entrée a deux lignes, « pile » et « face », et $${n}$ colonnes.`,
      questions: [
        probaQ(`Quelle est la probabilité d’obtenir pile, puis ${said(first)} ?`, one.length, total, more('pile', one)),
        probaQ(
          `Quelle est la probabilité d’obtenir face, puis ${said(second)} ?`,
          two.length,
          total,
          more('face', two),
        ),
      ],
    };
  },
};

/** L3 — the same draw twice: never, then at least once. */
const aucun = {
  title: 'Aucune fois, au moins une fois',
  tags: ['événement contraire', 'probabilité'],
  point: 'P3',
  points: '02',
  minutes: 5,
  cases: [
    [
      3,
      1,
      'La liste de lecture de Maël contient $3$ titres, dont $1$ de rock. Deux fois de suite, son téléphone en joue un au hasard : le même titre peut revenir',
      'n’entendre aucun titre de rock',
      'entendre au moins un titre de rock',
    ],
    [
      5,
      1,
      'Une urne contient $5$ boules, dont $1$ verte. On tire une boule, on la remet, puis on tire de nouveau',
      'ne tirer aucune boule verte',
      'tirer au moins une boule verte',
    ],
    [
      6,
      1,
      'On lance deux fois de suite un dé équilibré dont les six faces sont numérotées de $1$ à $6$',
      'n’obtenir aucun $6$',
      'obtenir au moins un $6$',
    ],
    [
      4,
      3,
      'Un sachet contient $4$ étiquettes, dont $3$ portent une voyelle. On tire une étiquette, on la remet, puis on tire de nouveau',
      'ne tirer aucune voyelle',
      'tirer au moins une voyelle',
    ],
    [
      5,
      3,
      'Dans un jeu, une carte « météo » est tirée au hasard parmi $5$ cartes, dont $3$ cartes « pluie », puis remise. On tire ainsi deux cartes',
      'ne tirer aucune carte « pluie »',
      'tirer au moins une carte « pluie »',
    ],
  ],
  build: ([n, k, text, none, least]) => {
    const rest = n - k;
    return {
      statement: `${text}. Le tableau à double entrée des issues a $${n} \\times ${n} = ${n * n}$ cases.`,
      questions: [
        probaQ(`Quelle est la probabilité de ${none} ?`, rest * rest, n * n, {
          look: 'Les cases qui conviennent croisent les lignes et les colonnes des autres résultats.',
          direction:
            'Compte les résultats qui restent à chaque épreuve, multiplie, puis divise par le nombre de cases.',
          lines: [
            `cases favorables : $${rest} \\times ${rest} = ${rest * rest}$ ; cases en tout : $${n * n}$`,
            `$p = ${chain(rest * rest, n * n)}$`,
          ],
        }),
        contraryQ(`Quelle est la probabilité ${/^[eo]/.test(least) ? 'd’' : 'de '}${least} ?`, rest * rest, n * n, {
          look: '« Au moins une fois » est le contraire de « aucune fois ».',
        }),
      ],
    };
  },
};

/** L4 — two numbered wheels: a sum at least, a sum at most. */
const sommeMin = {
  title: 'Une somme au moins, une somme au plus',
  tags: ['tableau à double entrée', 'probabilité'],
  point: 'P2',
  points: '03',
  minutes: 6,
  cases: [
    [6, 10, 4],
    [4, 6, 3],
    [6, 9, 5],
    [5, 8, 4],
    [6, 11, 3],
  ],
  build: ([n, s, t]) => {
    const high = cells(n, n, (x, y) => x + y >= s);
    const low = cells(n, n, (x, y) => x + y <= t);
    const perRow = (kept) =>
      range(n)
        .map((x) => kept.filter(([row]) => row === x).length)
        .filter((v) => v > 0)
        .join(' + ');
    const more = (kept, side) => ({
      look: `Plusieurs sommes conviennent : toutes celles qui sont ${side}.`,
      direction: 'Parcours le tableau ligne par ligne et compte les cases qui conviennent.',
      lines: [
        `cases favorables : $${perRow(kept)}${kept.length === Number(perRow(kept)) ? '' : ` = ${kept.length}`}$ ; cases en tout : $${n * n}$`,
        `$p = ${chain(kept.length, n * n)}$`,
      ],
    });
    return {
      statement: `On fait tourner deux roues identiques, partagées en $${n}$ parts égales numérotées de $1$ à $${n}$, puis on ajoute les deux nombres obtenus. Le tableau à double entrée des sommes a $${n * n}$ cases.`,
      questions: [
        probaQ(
          `Quelle est la probabilité que la somme soit supérieure ou égale à $${s}$ ?`,
          high.length,
          n * n,
          more(high, `supérieures ou égales à $${s}$`),
        ),
        probaQ(
          `Quelle est la probabilité que la somme soit inférieure ou égale à $${t}$ ?`,
          low.length,
          n * n,
          more(low, `inférieures ou égales à $${t}$`),
        ),
      ],
    };
  },
};

/** L4 — two dice of n faces: the cells without a face, then « at least once » by the contrary. */
const auMoins = {
  title: 'Au moins une fois par le contraire',
  tags: ['événement contraire', 'tableau à double entrée'],
  point: 'P3',
  points: '03',
  minutes: 6,
  cases: [
    [4, 1, 'deux dés tétraédriques dont les quatre faces sont numérotées de $1$ à $4$'],
    [6, 5, 'deux dés dont les six faces sont numérotées de $1$ à $6$'],
    [10, 7, 'deux dés à dix faces numérotées de $1$ à $10$'],
    [3, 2, 'deux toupies dont les trois côtés égaux sont numérotés de $1$ à $3$'],
    [5, 3, 'deux toupies dont les cinq côtés égaux sont numérotés de $1$ à $5$'],
  ],
  build: ([n, f, text]) => {
    const none = (n - 1) * (n - 1);
    return {
      statement: `On lance ${text}. Le tableau à double entrée des issues a $${n * n}$ cases.`,
      questions: [
        countQ(`Dans combien de cases le nombre $${f}$ n’apparaît-il pas du tout ?`, none, {
          look: `Ces cases évitent la ligne du $${f}$ et la colonne du $${f}$.`,
          direction: 'Compte les lignes qui restent et les colonnes qui restent, puis multiplie.',
          right: `Il reste $${n - 1}$ lignes et $${n - 1}$ colonnes : $${n - 1} \\times ${n - 1} = ${none}$ cases.`,
          wrong: 'Retire une ligne ET une colonne du tableau avant de compter.',
          lines: [`$${n - 1} \\times ${n - 1} = ${none}$`],
        }),
        contraryQ(`Quelle est la probabilité d’obtenir au moins une fois le nombre $${f}$ ?`, none, n * n, {
          look: '« Au moins une fois » est le contraire de « aucune fois ».',
          direction: `Écris la probabilité de n’obtenir aucun $${f}$, puis retire-la à $1$.`,
          lines: [
            `$p(\\text{aucun } ${f}) = ${tex(none, n * n)}$`,
            `$1 - ${tex(none, n * n)} = ${chain(n * n - none, n * n)}$`,
          ],
        }),
      ],
    };
  },
};

/** L5 — two bags of numbers, their product: odd, then even by the contrary. */
const produit = {
  title: 'Un produit pair ou impair',
  tags: ['tableau à double entrée', 'événement contraire'],
  point: 'P3',
  points: '04',
  minutes: 7,
  cases: [
    [3, 3],
    [4, 5],
    [5, 5],
    [3, 4],
    [3, 5],
  ],
  build: ([a, b]) => {
    const oa = keep(a, ['odd']).length;
    const ob = keep(b, ['odd']).length;
    const odd = oa * ob;
    return {
      statement: `Un premier sac contient $${a}$ jetons numérotés de $1$ à $${a}$, un second sac $${b}$ jetons numérotés de $1$ à $${b}$. On tire au hasard un jeton dans chaque sac, puis on multiplie les deux nombres.`,
      questions: [
        probaQ('Quelle est la probabilité que le produit soit impair ?', odd, a * b, {
          look: 'Un produit est impair seulement quand ses deux facteurs sont impairs.',
          direction:
            'Compte les jetons impairs de chaque sac, multiplie ces deux nombres, puis divise par le nombre de cases du tableau.',
          lines: [
            `cases favorables : $${oa} \\times ${ob} = ${odd}$ ; cases en tout : $${a} \\times ${b} = ${a * b}$`,
            `$p = ${chain(odd, a * b)}$`,
          ],
          seconds: 120,
        }),
        contraryQ('Quelle est la probabilité que le produit soit pair ?', odd, a * b, {
          look: 'Un produit est pair ou impair, jamais les deux.',
        }),
      ],
    };
  },
};

/** L5 — two things chosen at random: the pairs, the pairs of one colour. */
const tenues = {
  title: 'Deux choix au hasard',
  tags: ['tableau à double entrée', 'probabilité'],
  point: 'P2',
  points: '04',
  minutes: 7,
  cases: [
    ['Tom', 'il', 'un tee-shirt', 4, 2, 'bleus', 'une casquette', 3, 1, 'bleue', 'bleus'],
    ['Lou', 'elle', 'un pull', 5, 2, 'verts', 'une écharpe', 4, 3, 'vertes', 'verts'],
    ['Adam', 'il', 'un stylo', 6, 3, 'noirs', 'un cahier', 3, 2, 'noirs', 'noirs'],
    ['Nina', 'elle', 'un bonnet', 5, 3, 'rouges', 'une paire de gants', 2, 1, 'rouge', 'rouges'],
    ['Yanis', 'il', 'un maillot', 4, 1, 'jaune', 'un short', 5, 2, 'jaunes', 'jaunes'],
  ],
  build: ([name, he, one, n1, k1, c1, two, n2, k2, c2, both]) => {
    const good = k1 * k2;
    return {
      statement: `Sans regarder, ${name} prend ${one} parmi $${n1}$, dont $${k1}$ ${c1}, puis ${two} parmi $${n2}$, dont $${k2}$ ${c2}.`,
      questions: [
        countQ(`Combien de choix différents ${name} peut-${he} obtenir en tout ?`, n1 * n2, {
          look: 'Un choix est une case du tableau à double entrée.',
          direction: 'Une ligne par premier objet, une colonne par second objet : multiplie.',
          right: `$${n1}$ lignes de $${n2}$ cases : $${n1} \\times ${n2} = ${n1 * n2}$ choix.`,
          wrong: 'Les deux nombres d’objets ne s’ajoutent pas : chaque premier objet va avec chacun des seconds.',
          lines: [`$${n1} \\times ${n2} = ${n1 * n2}$`],
        }),
        probaQ(`Quelle est la probabilité que les deux objets pris soient ${both} ?`, good, n1 * n2, {
          look: 'Les cases qui conviennent croisent les lignes et les colonnes de cette couleur.',
          direction:
            'Multiplie le nombre de premiers objets de cette couleur par le nombre de seconds objets de cette couleur, puis divise par le nombre de cases.',
          lines: [
            `cases favorables : $${k1} \\times ${k2} = ${good}$ ; cases en tout : $${n1 * n2}$`,
            `$p = ${chain(good, n1 * n2)}$`,
          ],
          seconds: 120,
        }),
      ],
    };
  },
};

export default {
  levels: {
    1: [casesDuTableau, deuxFois],
    2: [somme, couleurs],
    3: [pieceEtRoue, aucun],
    4: [sommeMin, auMoins],
    5: [produit, tenues],
  },
};
