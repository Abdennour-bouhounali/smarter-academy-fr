/**
 * THE AUTOMATISMES OF THE YEAR: one series a week, nine short questions without a calculator. Series 1 is written by hand
 * (series1.js); the others are made here. Each line of KINDS is a question that comes back with other numbers — that is what
 * an automatisme is —: `make` computes the answer and writes the solution from the same numbers, `with` lists the numbers,
 * chosen by hand so that everything is done in the head. A series takes one question in each of the nine families. The kinds
 * of the ministry's two reference papers come first in their family.
 */
import { SERIES } from './series1.js';

const r = String.raw;
const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
const round = (v) => Number(v.toFixed(8));
/** 12 000 and 2,5 in a sentence; 12\,000 and 2{,}5 in a formula. */
const grouped = (v, gap) => {
  const [whole, rest] = String(round(v)).split('.');
  return [whole.replace(/(?<=\d)(?=(\d{3})+$)/g, gap), rest];
};
const n = (v) => grouped(v, '\u202f').filter(Boolean).join(',').replace('-', '−');
const f = (v) => grouped(v, '\\,').filter(Boolean).join('{,}');
const inPar = (v) => (v < 0 ? `(${f(v)})` : f(v));
const frac = (a, b) => r`\dfrac{${f(a)}}{${f(b)}}`;
const plus = (v) => (v < 0 ? `- ${f(-v)}` : `+ ${f(v)}`);
const times = (a) => (a === 1 ? '' : a === -1 ? '-' : f(a));
const irreducible = (a, b) => [a / gcd(a, b), b / gcd(a, b)];
const poly = (a, b, c) =>
  `${times(a)}x^2${b ? ` ${b < 0 ? '-' : '+'} ${times(Math.abs(b))}x` : ''}${c ? ` ${plus(c)}` : ''}`;
const line = (a, b) => `${times(a)}x${b ? ` ${plus(b)}` : ''}`;
const bare = (s) => s.replace(/ /g, '');
const num = (v, after) => ({ answer: { num: round(v) }, after, show: after ? `${n(v)} ${after}` : `$${f(v)}$` });
const fraction = (a, b) => ({ answer: { frac: [a, b] }, show: `$${frac(a, b)}$` });
const letter = (a, b, c) => ({
  answer: { expr: bare(a === undefined ? line(b, c) : poly(a, b, c)) },
  show: `$${a === undefined ? line(b, c) : poly(a, b, c)}$`,
});
const ordered = (list) => [...list].sort((a, b) => a - b);
const total = (list) => list.reduce((a, b) => a + b, 0);
const listed = (list) => list.map(n).join(' ; ');
const factors = (value) => {
  const out = [];
  for (let d = 2, v = value; v > 1; d++) {
    let e = 0;
    for (; v % d === 0; v /= d) e++;
    if (e) out.push([d, e]);
  }
  return out;
};
const product = (value) =>
  factors(value)
    .map(([d, e]) => (e > 1 ? `${d}^${e}` : `${d}`))
    .join(r` \times `);
/** A regular polygon of `k` corners, A on the right, the letters turning like the hands of a clock run backwards. */
const polygon = (k) => {
  const names = [...'ABCDEFGHIJ'].slice(0, k);
  const at = (i) => [4 * Math.cos((2 * Math.PI * i) / k), 4 * Math.sin((2 * Math.PI * i) / k)];
  return {
    points: { ...Object.fromEntries(names.map((name, i) => [name, at(i)])), O: [0, 0] },
    sides: names.map((name, i) => [name, names[(i + 1) % k]]),
    center: 'O',
    names: { O: [-12, 14] },
  };
};
const right = (ab, ac, texts) => ({
  points: { A: [0, 0], B: [0, ab], C: [ac, 0] },
  sides: [
    ['A', 'B', texts[0]],
    ['A', 'C', texts[1]],
    ['B', 'C', texts[2]],
  ],
  rights: [['A', 'B', 'C']],
});

const NUMBERS = 'multiples-et-diviseurs';
const POWERS = 'puissances-et-racines';
const SIZES = 'grandeurs-et-volumes';
const EQUATIONS = 'resoudre-des-equations';
const LETTERS = 'developper-et-factoriser';
const DATA = 'statistiques-et-probabilites';
const TRIANGLE = 'trigonometrie';
const THALES = 'thales-et-triangles-semblables';
const SCALE = 'rotations-et-homotheties';
const FUNCTION = 'la-notion-de-fonction';
const AFFINE = 'fonctions-lineaires-et-affines';
const BLOCKS = 'programmer-avec-des-blocs';

const KINDS = [
  // 1 — calculating with numbers
  [
    {
      chapter: NUMBERS,
      make: (a, b, c, d) => ({
        text: r`Calculer $${f(a)} - ${f(b)} + ${f(c)} \times ${f(d)}$.`,
        ...num(a - b + c * d),
        solution: r`La multiplication d’abord : $${f(a)} - ${f(b)} + ${f(c * d)} = ${f(a - b)} + ${f(c * d)} = ${f(a - b + c * d)}$.`,
      }),
      with: [
        [3.5, 6.5, 4, 5],
        [1.2, 3.2, 3, 6],
        [7.4, 9.4, 2, 8],
        [0.6, 4.6, 5, 3],
      ],
    },
    {
      chapter: NUMBERS,
      make: (...list) => {
        const said = ([a, b = 1, whole]) =>
          whole ? r`${whole} + ${frac(a, b)}` : b === 1 ? f(a) : a < 0 ? `-${frac(-a, b)}` : frac(a, b);
        const value = ([a, b = 1, whole = 0]) => round(whole + a / b);
        const sorted = [...list].sort((a, b) => value(a) - value(b));
        const chain = sorted.map(said).join(' < ');
        const decimals = list.filter(([, b]) => b > 1).map((one) => `$${said(one)} = ${f(value(one))}$`);
        return {
          text: `Classer par ordre croissant les nombres suivants : ${list.map((one) => `$${said(one)}$`).join(' ; ')}.`,
          answer: { order: sorted.map(value) },
          show: `$${chain}$`,
          solution: `${decimals.join(' et ')}, donc $${chain}$.`,
        };
      },
      with: [
        [[0.8], [3, 4], [77, 100], [0.72]],
        [[3.1], [7, 2], [4, 100, 3], [3.4]],
        [[-1.2], [-3, 2], [-1.05], [1, 2]],
        [[0.6], [5, 8], [0.61], [1, 2]],
      ],
    },
    {
      chapter: NUMBERS,
      make: (a, b, c) => ({
        text: r`Calculer $${f(a)} - ${f(b)} \times ${inPar(c)}$.`,
        ...num(a - b * c),
        solution: r`La multiplication d’abord : $${f(a)} ${plus(-b * c)} = ${f(a - b * c)}$.`,
      }),
      with: [
        [5, 4, 3],
        [10, 3, 6],
        [4, 5, -2],
        [2, 6, 4],
        [9, 7, 2],
        [1, 8, -3],
      ],
    },
    {
      chapter: NUMBERS,
      make: (a, b, c, d) => {
        const m = (b * d) / gcd(b, d);
        const top = (a * m) / b + (c * m) / d;
        const [x, y] = irreducible(top, m);
        return {
          text: r`Calculer $${frac(a, b)} ${c < 0 ? '-' : '+'} ${frac(Math.abs(c), d)}$. Donner une fraction irréductible.`,
          ...fraction(x, y),
          solution: r`$${frac((a * m) / b, m)} ${c < 0 ? '-' : '+'} ${frac((Math.abs(c) * m) / d, m)} = ${frac(top, m)}${x === top ? '' : ` = ${frac(x, y)}`}$`,
        };
      },
      with: [
        [1, 2, 1, 5],
        [3, 4, -1, 6],
        [2, 5, 3, 10],
        [5, 6, -1, 3],
        [1, 4, 3, 8],
        [7, 10, -1, 4],
      ],
    },
    {
      chapter: NUMBERS,
      make: (a, b, of) => ({
        text: r`Calculer les $${frac(a, b)}$ de ${of}.`,
        ...num((of / b) * a),
        solution: r`$${of} \div ${b} = ${of / b}$ et $${of / b} \times ${a} = ${(of / b) * a}$.`,
      }),
      with: [
        [2, 3, 45],
        [3, 5, 40],
        [5, 6, 42],
        [4, 7, 56],
        [3, 8, 72],
      ],
    },
    {
      chapter: NUMBERS,
      make: (a, b, c, d) => {
        const [x, y] = irreducible(a * c, b * d);
        return {
          text: r`Calculer $${frac(a, b)} \times ${frac(c, d)}$. Donner une fraction irréductible.`,
          ...fraction(x, y),
          solution: r`$${frac(a * c, b * d)} = ${frac(x, y)}$`,
        };
      },
      with: [
        [2, 3, 9, 4],
        [5, 8, 4, 15],
        [7, 9, 3, 14],
        [3, 10, 5, 6],
        [4, 5, 15, 16],
      ],
    },
    {
      chapter: NUMBERS,
      make: (a, b) => {
        const g = gcd(a, b);
        return {
          text: r`Rendre irréductible la fraction $${frac(a, b)}$.`,
          ...fraction(a / g, b / g),
          solution: r`$${a} = ${g} \times ${a / g}$ et $${b} = ${g} \times ${b / g}$, donc $${frac(a, b)} = ${frac(a / g, b / g)}$.`,
        };
      },
      with: [
        [42, 63],
        [36, 60],
        [45, 75],
        [28, 84],
        [56, 72],
      ],
    },
  ],
  // 2 — primes, powers, roots
  [
    {
      chapter: POWERS,
      make: (a, b, c, e) => ({
        text: r`Calculer $${f(a)} \times 10^2 - ${f(b)} \times 10 + ${f(c)} \times 10^{-${e}}$.`,
        ...num(a * 100 - b * 10 + c / 10 ** e),
        solution: r`$${f(a * 100)} - ${f(b * 10)} + ${f(c / 10 ** e)} = ${f(a * 100 - b * 10 + c / 10 ** e)}$`,
      }),
      with: [
        [1.6, 3, 2.5, 1],
        [4.3, 2, 7, 2],
        [2.8, 6, 4, 1],
        [6.5, 5, 9, 2],
      ],
    },
    {
      chapter: POWERS,
      make: (a, p, q) => ({
        text: r`Compléter l’exposant : $${f(10 ** a)}^${p} \times 10^{${q}} = 10^{\,?}$`,
        ...num(a * p + q),
        solution: r`$${f(10 ** a)}^${p} = (10^${a})^${p} = 10^{${a * p}}$, donc le produit est $10^{${a * p + q}}$ : l’exposant est ${n(a * p + q)}.`,
      }),
      with: [
        [2, 4, -3],
        [3, 3, -5],
        [2, 2, -7],
        [4, 2, 3],
      ],
    },
    {
      chapter: POWERS,
      make: (side) => ({
        text: `Un carré a une aire de ${side * side} cm². Quel est son périmètre ?`,
        ...num(4 * side, 'cm'),
        solution: r`Le côté mesure $\sqrt{${side * side}} = ${side}$ cm, donc le périmètre mesure $4 \times ${side} = ${4 * side}$ cm.`,
      }),
      with: [[9], [5], [11], [6]],
    },
    {
      chapter: NUMBERS,
      make: (digits, by, end, example) => ({
        text: `Donner un nombre entier à ${digits} chiffres divisible par ${by} et se terminant par ${end}.`,
        answer: { such: { digits, by, end } },
        show: `Par exemple ${n(example)}`,
        solution: r`La somme des chiffres doit être un multiple de ${by}. Par exemple ${n(example)} : $${[...String(example)].join(' + ')} = ${total([...String(example)].map(Number))}$.`,
      }),
      with: [
        [5, 9, 4, 10314],
        [4, 3, 8, 1218],
        [4, 9, 2, 3042],
        [5, 3, 1, 20121],
      ],
    },
    {
      chapter: NUMBERS,
      make: (v) => ({
        text: `Décomposer ${v} en produit de facteurs premiers.`,
        answer: { primes: v },
        show: `$${product(v)}$`,
        solution: r`On divise par 2, par 3, par 5, par 7… tant que c’est possible : $${v} = ${product(v)}$.`,
      }),
      with: [[60], [90], [126], [72], [150], [98]],
    },
    {
      chapter: POWERS,
      make: (a, e) => ({
        text: r`Compléter l’exposant : $${f(a * 10 ** e)} = ${f(a)} \times 10^{\,?}$`,
        ...num(e),
        solution: r`La virgule se déplace de ${Math.abs(e)} rangs : $${f(a * 10 ** e)} = ${f(a)} \times 10^{${e}}$.`,
      }),
      with: [
        [3.2, 4],
        [5.6, -3],
        [7.1, 5],
        [2.5, -2],
        [9.4, 6],
      ],
    },
    {
      chapter: POWERS,
      make: (a, p, b, q) => ({
        text: r`Calculer $${f(a)} \times 10^{${p}} \times ${f(b)} \times 10^{${q}}$. Donner l’écriture décimale du résultat.`,
        ...num(a * b * 10 ** (p + q)),
        solution: r`$${f(a)} \times ${f(b)} = ${f(a * b)}$ et $10^{${p}} \times 10^{${q}} = 10^{${p + q}}$ : le résultat est $${f(a * b * 10 ** (p + q))}$.`,
      }),
      with: [
        [4, 5, 2, -3],
        [3, -4, 7, 2],
        [1.5, 3, 4, -1],
        [8, -2, 5, 4],
      ],
    },
    {
      chapter: POWERS,
      make: (a, e) => ({
        text: r`Écrire $${a}^{-${e}}$ sous forme d’une fraction.`,
        ...fraction(1, a ** e),
        solution: r`$${a}^{-${e}} = ${r`\dfrac{1}{${a}^${e}}`} = ${frac(1, a ** e)}$`,
      }),
      with: [
        [5, 2],
        [2, 4],
        [3, 3],
        [7, 2],
      ],
    },
    {
      chapter: POWERS,
      make: (a, b) => ({
        text: r`Calculer $\sqrt{${a * a}} + \sqrt{${b * b}}$.`,
        ...num(a + b),
        solution: r`$${a}^2 = ${a * a}$ et $${b}^2 = ${b * b}$, donc $${a} + ${b} = ${a + b}$.`,
      }),
      with: [
        [9, 4],
        [6, 8],
        [11, 5],
        [12, 3],
      ],
    },
    {
      chapter: NUMBERS,
      make: (a, b) => ({
        text: `Déterminer le plus grand diviseur commun à ${a} et ${b}.`,
        ...num(gcd(a, b)),
        solution: r`$${a} = ${product(a)}$ et $${b} = ${product(b)}$ : le PGCD est ${gcd(a, b)}.`,
      }),
      with: [
        [24, 36],
        [45, 60],
        [48, 80],
        [54, 90],
      ],
    },
  ],
  // 3 — measures
  [
    {
      chapter: 'representer-l-espace',
      make: (radius, h) => ({
        text: `Le patron d’un cylindre de rayon ${radius} cm et de hauteur ${h} cm contient un rectangle dont un côté mesure ${h} cm. Quelle est la longueur exacte de l’autre côté ?`,
        answer: { pi: 2 * radius },
        after: 'cm',
        show: r`$${2 * radius}\pi$ cm`,
        solution: r`Ce côté fait le tour du disque de base : $2 \times \pi \times ${radius} = ${2 * radius}\pi$ cm.`,
      }),
      with: [
        [5, 8],
        [2, 9],
        [6, 4],
      ],
    },
    {
      chapter: SIZES,
      make: (h) => ({
        text: `Convertir ${n(h)} heures en minutes.`,
        ...num(h * 60, 'min'),
        solution: r`$${f(h)} \times 60 = ${f(h * 60)}$ min.`,
      }),
      with: [[1.5], [0.75], [3.5], [1.2]],
    },
    {
      chapter: SIZES,
      make: (m) => ({
        text: `Écrire ${m} minutes en heures, sous forme décimale.`,
        ...num(m / 60, 'h'),
        solution: r`$${m} \div 60 = ${f(m / 60)}$ h.`,
      }),
      with: [[45], [90], [24], [150]],
    },
    {
      chapter: SIZES,
      make: (v, from, to, by) => ({
        text: `Convertir ${n(v)} ${from} en ${to === 'L' ? 'litres' : to}.`,
        ...num(v * by, to),
        solution:
          by > 1
            ? r`1 ${from} est égal à ${n(by)} ${to} : $${f(v)} \times ${f(by)} = ${f(v * by)}$.`
            : r`${n(1 / by)} ${from} font 1 ${to} : $${f(v)} \div ${f(1 / by)} = ${f(v * by)}$.`,
      }),
      with: [
        [1.5, 'm³', 'L', 1000],
        [350, 'mL', 'L', 0.001],
        [4.2, 'm²', 'cm²', 10000],
        [0.6, 'm³', 'L', 1000],
      ],
    },
    {
      chapter: SIZES,
      make: (d, t, said) => ({
        text: `On parcourt ${d} km en ${said}. Quelle est la vitesse moyenne en km/h ?`,
        ...num(d / t, 'km/h'),
        solution: r`${said} font ${n(t)} h : $${d} \div ${f(t)} = ${f(d / t)}$ km/h.`,
      }),
      with: [
        [60, 0.75, '45 minutes'],
        [35, 0.5, '30 minutes'],
        [150, 2.5, '2 h 30 min'],
        [20, 0.25, '15 minutes'],
        [27, 1.5, '1 h 30 min'],
      ],
    },
    {
      chapter: SIZES,
      make: (v, t, said) => ({
        text: `On roule à ${v} km/h pendant ${said}. Quelle distance parcourt-on ?`,
        ...num(v * t, 'km'),
        solution: r`${said} font ${n(t)} h : $${v} \times ${f(t)} = ${f(v * t)}$ km.`,
      }),
      with: [
        [80, 0.75, '45 minutes'],
        [18, 1.5, '1 h 30 min'],
        [60, 0.2, '12 minutes'],
      ],
    },
    {
      chapter: SIZES,
      make: (a, b, c) => ({
        text: `Calculer le volume d’un pavé droit de dimensions ${n(a)} cm, ${n(b)} cm et ${n(c)} cm.`,
        ...num(a * b * c, 'cm³'),
        solution: r`$${f(a)} \times ${f(b)} \times ${f(c)} = ${f(a * b * c)}$ cm³.`,
      }),
      with: [
        [5, 4, 6],
        [2.5, 4, 7],
        [10, 3, 1.5],
      ],
    },
    {
      chapter: SIZES,
      make: (scale, cm) => ({
        text: `Sur une carte à l’échelle 1/${n(scale)}, deux villages sont à ${n(cm)} cm l’un de l’autre. Quelle est leur distance réelle, en kilomètres ?`,
        ...num((scale * cm) / 100000, 'km'),
        solution: r`$${f(cm)} \times ${f(scale)} = ${f(cm * scale)}$ cm, soit ${n((cm * scale) / 100000)} km.`,
      }),
      with: [
        [25000, 8],
        [50000, 5],
        [100000, 3.5],
        [20000, 6],
      ],
    },
  ],
  // 4 — equations
  [
    {
      chapter: EQUATIONS,
      make: (a, b, c) => ({
        text: r`Déterminer la solution de l’équation $${line(a, b)} = ${f(c)}$.`,
        ...num((c - b) / a),
        before: '$x =$',
        show: `$x = ${f((c - b) / a)}$`,
        solution: r`$${line(a, 0)} = ${f(c - b)}$, donc $x = ${f((c - b) / a)}$.`,
      }),
      with: [
        [6, -5, 43],
        [7, 4, -17],
        [2, -9, 6],
      ],
    },
    {
      chapter: EQUATIONS,
      make: (a, b, c, d) => ({
        text: r`Déterminer la solution de l’équation $${line(a, b)} = ${line(c, d)}$.`,
        ...num((d - b) / (a - c)),
        before: '$x =$',
        show: `$x = ${f((d - b) / (a - c))}$`,
        solution: r`$${line(a - c, 0)} = ${f(d - b)}$, donc $x = ${f((d - b) / (a - c))}$.`,
      }),
      with: [
        [4, -1, 2, 9],
        [6, 5, 3, -7],
        [9, -4, 4, 11],
        [5, 8, 2, 2],
        [7, -3, 5, 6],
        [8, 1, 3, 21],
        [3, 10, 1, 4],
      ],
    },
    {
      chapter: EQUATIONS,
      make: (v) => ({
        text: r`Donner les deux solutions de l’équation $x^2 = ${v * v}$.`,
        answer: { set: [v, -v] },
        show: `$${v}$ et $-${v}$`,
        solution: r`$${v}^2 = ${v * v}$ et $(-${v})^2 = ${v * v}$ : les solutions sont $${v}$ et $-${v}$.`,
      }),
      with: [[5], [9], [12], [4], [10], [6]],
    },
    {
      chapter: EQUATIONS,
      make: (p, q) => ({
        text: r`Donner les deux solutions de l’équation $(${line(1, -p)})(${line(1, -q)}) = 0$.`,
        answer: { set: [p, q] },
        show: `$${f(p)}$ et $${f(q)}$`,
        solution: r`Un produit est nul si l’un des facteurs est nul : $x = ${f(p)}$ ou $x = ${f(q)}$.`,
      }),
      with: [
        [2, -5],
        [-1, 7],
        [6, -4],
        [-3, -8],
        [9, -2],
        [4, 10],
        [-6, 5],
      ],
    },
    {
      chapter: LETTERS,
      make: (a, b, x) => ({
        text: r`Calculer $${times(a)}x^2 ${plus(b)}$ pour $x = ${f(x)}$.`,
        ...num(a * x * x + b),
        solution: r`$${a === 1 ? '' : r`${f(a)} \times `}${inPar(x)}^2 ${plus(b)} = ${f(a * x * x)} ${plus(b)} = ${f(a * x * x + b)}$`,
      }),
      with: [
        [2, -3, -4],
        [3, 1, -2],
        [1, -10, -5],
        [5, -8, 2],
        [4, 6, -1],
        [2, 5, -3],
        [3, -7, 3],
      ],
    },
  ],
  // 5 — letters
  [
    {
      chapter: LETTERS,
      make: (a, b, c) => ({
        text: r`Calculer $(${a} + ${times(b)}\sqrt{${c}})(${a} - ${times(b)}\sqrt{${c}})$.`,
        ...num(a * a - b * b * c),
        solution: r`On reconnaît $(a + b)(a - b) = a^2 - b^2$ : $${a}^2 - (${times(b)}\sqrt{${c}})^2 = ${a * a} - ${b * b * c} = ${f(a * a - b * b * c)}$.`,
      }),
      with: [
        [7, 2, 3],
        [5, 1, 6],
        [2, 3, 5],
        [6, 2, 7],
      ],
    },
    {
      chapter: LETTERS,
      make: (a, b) => ({
        text: r`Factoriser $${a * a === 1 ? '' : a * a}x^2 - ${b * b}$.`,
        answer: { factor: `(${times(a)}x-${b})(${times(a)}x+${b})` },
        show: `$(${times(a)}x - ${b})(${times(a)}x + ${b})$`,
        solution: r`$${a * a === 1 ? '' : a * a}x^2 - ${b * b} = ${a === 1 ? 'x^2' : `(${a}x)^2`} - ${b}^2 = (${times(a)}x - ${b})(${times(a)}x + ${b})$`,
      }),
      with: [
        [5, 4],
        [1, 12],
        [3, 10],
        [6, 1],
      ],
    },
    {
      chapter: LETTERS,
      make: (a, b, c, d, e) => ({
        text: r`Réduire l’expression $${line(a, b)} - ${c}(${line(d, e)})$.`,
        ...letter(undefined, a - c * d, b - c * e),
        solution: r`$${line(a, b)} - ${c * d}x ${plus(-c * e)} = ${line(a - c * d, b - c * e)}$. Le signe « moins » agit sur les deux termes de la parenthèse.`,
      }),
      with: [
        [2, -1, 3, 2, 5],
        [9, 4, 2, 3, -1],
        [1, 6, 5, 1, -2],
        [8, -3, 4, 1, 2],
      ],
    },
    {
      chapter: LETTERS,
      make: (a, b, c) => ({
        text: r`Développer et réduire $${times(a)}x - ${b === 1 ? '' : b}(x ${plus(-c)})$.`,
        ...letter(undefined, a - b, b * c),
        solution: r`$${line(a, 0)} - ${times(b)}x ${plus(b * c)} = ${line(a - b, b * c)}$. Le signe « moins » change les deux signes de la parenthèse.`,
      }),
      with: [
        [7, 3, 2],
        [4, 1, 6],
        [9, 5, -1],
        [6, 4, 3],
        [8, 2, 5],
        [5, 3, -4],
        [10, 7, 1],
      ],
    },
    {
      chapter: LETTERS,
      make: (a, b) => ({
        text: r`Développer et réduire $(x ${plus(a)})(x ${plus(b)})$.`,
        ...letter(1, a + b, a * b),
        solution: r`$x^2 ${b < 0 ? '-' : '+'} ${times(Math.abs(b))}x ${a < 0 ? '-' : '+'} ${times(Math.abs(a))}x ${plus(a * b)} = ${poly(1, a + b, a * b)}$`,
      }),
      with: [
        [2, 5],
        [3, -7],
        [-4, 6],
        [8, 2],
        [-2, -9],
        [5, -2],
        [7, 4],
      ],
    },
    {
      chapter: LETTERS,
      make: (a) => ({
        text: r`Développer et réduire $(x + ${a})(x - ${a})$.`,
        ...letter(1, 0, -a * a),
        solution: r`On reconnaît $(a + b)(a - b) = a^2 - b^2$, donc $x^2 - ${a * a}$.`,
      }),
      with: [[3], [8], [10], [5], [7], [11]],
    },
    {
      chapter: LETTERS,
      make: (a, b, c) => ({
        text: r`Développer et réduire $(${a}x ${plus(b)})(x ${plus(c)})$.`,
        ...letter(a, a * c + b, b * c),
        solution: r`$${a}x^2 ${c < 0 ? '-' : '+'} ${times(Math.abs(a * c))}x ${b < 0 ? '-' : '+'} ${times(Math.abs(b))}x ${plus(b * c)} = ${poly(a, a * c + b, b * c)}$`,
      }),
      with: [
        [2, 1, 5],
        [3, -2, 4],
        [2, 5, -3],
        [4, 3, 2],
        [3, 4, -1],
        [5, -1, 2],
        [2, -7, 1],
      ],
    },
  ],
  // 6 — data and chance
  [
    {
      chapter: DATA,
      make: (...list) => ({
        text: `Calculer la moyenne de ${listed(list)}.`,
        ...num(total(list) / list.length),
        solution: r`La somme est ${total(list)} et il y a ${list.length} valeurs : $${total(list)} \div ${list.length} = ${f(total(list) / list.length)}$.`,
      }),
      with: [
        [6, 9, 15],
        [12, 7, 10, 11],
        [4, 8, 13, 15],
        [20, 14, 11],
        [5, 9, 6, 8, 12],
      ],
    },
    {
      chapter: DATA,
      make: (...list) => ({
        text: `Déterminer la médiane de la série ${listed(list)}.`,
        ...num(ordered(list)[(list.length - 1) / 2]),
        solution: `Dans l’ordre : ${listed(ordered(list))}. La valeur du milieu est ${n(ordered(list)[(list.length - 1) / 2])}.`,
      }),
      with: [
        [8, 3, 12, 5, 10],
        [14, 9, 17, 11, 6],
        [2, 15, 7, 7, 1],
        [21, 18, 30, 25, 19],
      ],
    },
    {
      chapter: DATA,
      make: (...list) => ({
        text: `Calculer l’étendue de la série ${listed(list)}.`,
        ...num(Math.max(...list) - Math.min(...list)),
        solution: r`La plus grande valeur moins la plus petite : $${Math.max(...list)} - ${Math.min(...list)} = ${Math.max(...list) - Math.min(...list)}$.`,
      }),
      with: [
        [12, 7, 19, 4, 15],
        [31, 28, 45, 36],
        [8, 22, 13, 9],
        [50, 17, 38, 26],
      ],
    },
    {
      chapter: DATA,
      make: (red, other, name) => {
        const [x, y] = irreducible(red, red + other);
        return {
          text: `Un sac contient ${red} boules rouges et ${other} boules ${name}. On tire une boule au hasard. Quelle est la probabilité de tirer une rouge ? Donner une fraction irréductible.`,
          ...fraction(x, y),
          solution: r`${red} boules sur ${red + other} sont rouges : $${frac(red, red + other)} = ${frac(x, y)}$.`,
        };
      },
      with: [
        [4, 8, 'bleues'],
        [6, 9, 'vertes'],
        [3, 9, 'jaunes'],
        [10, 6, 'noires'],
        [8, 12, 'blanches'],
      ],
    },
    {
      chapter: DATA,
      make: (p, what, opposite) => ({
        text: `La probabilité ${what} est ${n(p)}. Quelle est la probabilité ${opposite} ?`,
        ...num(1 - p),
        solution: r`Les deux événements sont contraires : $1 - ${f(p)} = ${f(1 - p)}$.`,
      }),
      with: [
        [0.35, 'de gagner à un jeu', 'de perdre'],
        [0.08, 'qu’une ampoule ait un défaut', 'qu’elle n’en ait pas'],
        [0.6, 'qu’il pleuve demain', 'qu’il ne pleuve pas'],
        [0.15, 'de tirer un as dans ce jeu', 'de ne pas tirer un as'],
      ],
    },
    {
      chapter: DATA,
      make: (k, all, who) => ({
        text: `${k} élèves sur ${all} ${who}. Quelle est la fréquence, en pourcentage ?`,
        ...num((k / all) * 100, '%'),
        solution: r`$${frac(k, all)} = ${f(k / all)}$, soit ${n((k / all) * 100)} %.`,
      }),
      with: [
        [12, 40, 'viennent à vélo'],
        [9, 20, 'ont un chat'],
        [6, 25, 'jouent d’un instrument'],
        [21, 30, 'mangent à la cantine'],
        [8, 50, 'portent des lunettes'],
      ],
    },
  ],
  // 7 — geometry
  [
    {
      chapter: SCALE,
      make: (from, to, shape, image, said) => ({
        text: r`La figure est composée de 6 triangles rectangles isocèles superposables. Par la translation qui transforme le point $${from}$ en $${to}$, quel triangle est l’image du triangle $${shape}$ ?`,
        figure: 'frieze',
        answer: { name: image },
        show: `$${image}$`,
        solution: r`La translation avance ${said} : $${shape[0]}$ va en $${image[0]}$, $${shape[1]}$ va en $${image[1]}$ et $${shape[2]}$ va en $${image[2]}$. L’image est le triangle $${image}$.`,
      }),
      with: [
        ['B', 'C', 'EBF', 'FCG', 'd’un carré vers la droite'],
        ['D', 'C', 'GCD', 'FBC', 'd’un carré vers la gauche'],
        ['A', 'C', 'EBF', 'GDH', 'de deux carrés vers la droite'],
      ],
    },
    {
      chapter: SCALE,
      make: (k, to, name) => {
        const steps = 'ABCDEFGHIJ'.indexOf(to);
        return {
          text: r`$${'ABCDEFGHIJ'.slice(0, k)}$ est un ${name} régulier de centre $O$. Une rotation de centre $O$, dans le sens de $A$ vers $B$, transforme $A$ en $${to}$. Quel est son angle ?`,
          figure: polygon(k),
          ...num((steps * 360) / k, 'degrés'),
          solution: r`Deux sommets voisins sont séparés de $360 \div ${k} = ${360 / k}$ degrés. ${steps > 1 ? r`On avance de ${steps} sommets : $${steps} \times ${360 / k} = ${(steps * 360) / k}$ degrés.` : 'On avance d’un sommet.'}`,
        };
      },
      with: [
        [5, 'C', 'pentagone'],
        [8, 'D', 'octogone'],
        [6, 'B', 'hexagone'],
      ],
    },
    {
      chapter: TRIANGLE,
      make: (a, b, c) => ({
        text: r`Le triangle $ABC$ est rectangle en $A$, $AB = ${f(a)}$ cm et $AC = ${f(b)}$ cm. Calculer $BC$.`,
        figure: right(a, b, [`${n(a)} cm`, `${n(b)} cm`, '?']),
        ...num(c, 'cm'),
        solution: r`$BC^2 = ${f(a * a)} + ${f(b * b)} = ${f(c * c)}$, donc $BC = ${f(c)}$ cm.`,
      }),
      with: [
        [3, 4, 5],
        [9, 12, 15],
        [8, 15, 17],
        [6, 8, 10],
      ],
    },
    {
      chapter: TRIANGLE,
      make: (a, b, c) => ({
        text: r`Le triangle $ABC$ est rectangle en $A$, $BC = ${f(c)}$ cm et $AB = ${f(a)}$ cm. Calculer $AC$.`,
        figure: right(a, b, [`${n(a)} cm`, '?', `${n(c)} cm`]),
        ...num(b, 'cm'),
        solution: r`$AC^2 = ${f(c * c)} - ${f(a * a)} = ${f(b * b)}$, donc $AC = ${f(b)}$ cm.`,
      }),
      with: [
        [6, 8, 10],
        [5, 12, 13],
        [12, 16, 20],
        [3, 4, 5],
      ],
    },
    {
      chapter: THALES,
      make: (am, ab, mn) => {
        const k = am / ab;
        return {
          text: r`$M$ est sur $[AB]$, $N$ est sur $[AC]$, et $(MN)$ est parallèle à $(BC)$. On donne $AM = ${f(am)}$ cm, $AB = ${f(ab)}$ cm et $MN = ${f(mn)}$ cm. Calculer $BC$.`,
          figure: {
            points: {
              A: [0, 7],
              B: [-5, 0],
              C: [6.2, 0],
              M: [-5 * k, 7 - 7 * k],
              N: [6.2 * k, 7 - 7 * k],
            },
            sides: [
              ['A', 'B'],
              ['A', 'C'],
              ['B', 'C', '?'],
              ['M', 'N', `${n(mn)} cm`],
            ],
            lengths: [
              ['A', 'M', `${n(am)} cm`],
              ['A', 'B', `${n(ab)} cm`, 1],
            ],
            small: ['M', 'N', 'B', 'C'],
          },
          ...num((mn * ab) / am, 'cm'),
          solution: r`$${frac(am, ab)} = \dfrac{${f(mn)}}{BC}$. Le grand triangle est ${n(ab / am)} fois plus grand : $${f(mn)} \times ${f(ab / am)} = ${f((mn * ab) / am)}$ cm.`,
        };
      },
      with: [
        [4, 8, 5],
        [3, 6, 4.5],
        [4, 10, 6],
        [5, 15, 4],
      ],
    },
    {
      chapter: TRIANGLE,
      make: (k, c) => ({
        text: r`Le triangle $ABC$ est rectangle en $A$, $BC = ${c}$ cm et $\cos(\widehat{ABC}) = ${f(k)}$. Calculer $AB$.`,
        figure: right(k * c, Math.sqrt(1 - k * k) * c, ['?', '', `${c} cm`]),
        ...num(k * c, 'cm'),
        solution: r`$\cos(\widehat{ABC}) = \dfrac{AB}{BC}$, donc $AB = ${c} \times ${f(k)} = ${f(k * c)}$ cm.`,
      }),
      with: [
        [0.8, 10],
        [0.5, 14],
        [0.6, 15],
      ],
    },
    {
      chapter: THALES,
      make: (a, b) => ({
        text: `Deux angles d’un triangle mesurent ${a}° et ${b}°. Combien mesure le troisième ?`,
        ...num(180 - a - b, 'degrés'),
        solution: r`La somme des trois angles est 180° : $180 - ${a} - ${b} = ${180 - a - b}$.`,
      }),
      with: [
        [40, 75],
        [90, 35],
        [62, 58],
        [110, 25],
      ],
    },
    {
      chapter: SCALE,
      make: (k, a) => ({
        text: `Une figure a une aire de ${n(a)} cm². On l’agrandit par une homothétie de rapport ${n(k)}. Quelle est la nouvelle aire ?`,
        ...num(a * k * k, 'cm²'),
        solution: r`Les aires sont multipliées par $${f(k)}^2 = ${f(k * k)}$ : $${f(a)} \times ${f(k * k)} = ${f(a * k * k)}$ cm².`,
      }),
      with: [
        [2, 9],
        [3, 5],
        [10, 1.4],
        [4, 3],
      ],
    },
    {
      chapter: SCALE,
      make: (k, a) => ({
        text: `Une homothétie de rapport ${n(k)} transforme un segment de ${n(a)} cm. Quelle est la longueur du segment obtenu ?`,
        ...num(a * k, 'cm'),
        solution: r`Les longueurs sont multipliées par ${n(k)} : $${f(a)} \times ${f(k)} = ${f(a * k)}$ cm.`,
      }),
      with: [
        [1.5, 8],
        [0.5, 13],
        [2.5, 6],
        [3, 4.2],
      ],
    },
  ],
  // 8 — functions and percentages
  [
    {
      chapter: FUNCTION,
      make: (a, b, x) => ({
        text: r`On considère la fonction $f$ définie par $f(x) = ${line(a, b)}$. Calculer l’image de $${f(x)}$.`,
        ...num(a * x + b),
        solution: r`$f(${f(x)}) = ${f(a)} \times ${inPar(x)} ${plus(b)} = ${f(a * x + b)}$`,
      }),
      with: [
        [3, -5, 4],
        [2, 9, -3],
        [-4, 1, 2],
        [5, -2, -1],
      ],
    },
    {
      chapter: FUNCTION,
      make: (a, b, y) => ({
        text: r`On considère la fonction $f$ définie par $f(x) = ${line(a, b)}$. Déterminer l’antécédent de ${n(y)}.`,
        ...num((y - b) / a),
        solution: r`On résout $${line(a, b)} = ${f(y)}$ : $${line(a, 0)} = ${f(y - b)}$, donc $x = ${f((y - b) / a)}$.`,
      }),
      with: [
        [3, 4, 25],
        [5, -2, 33],
        [2, 11, 5],
        [-3, 7, 1],
      ],
    },
    {
      chapter: AFFINE,
      make: (p, q) => ({
        text: r`La fonction $f$ est linéaire et $f(${p}) = ${f(q)}$. Quel est son coefficient ?`,
        ...num(q / p),
        solution: r`$f(x) = ax$, donc $${p}a = ${f(q)}$ et $a = ${f(q / p)}$.`,
      }),
      with: [
        [5, 15],
        [2, 7],
        [4, 18],
      ],
    },
    {
      chapter: AFFINE,
      make: (price, t, what) => ({
        text: `${what} coûte ${price} €. Son prix ${t > 0 ? 'augmente' : 'baisse'} de ${Math.abs(t)} %. Quel est le nouveau prix ?`,
        ...num(price * (1 + t / 100), '€'),
        solution: r`On multiplie par $${f(1 + t / 100)}$ : $${price} \times ${f(1 + t / 100)} = ${f(price * (1 + t / 100))}$ €.`,
      }),
      with: [
        [60, 10, 'Un jeu'],
        [40, -25, 'Un pull'],
        [200, 5, 'Un vélo'],
        [90, -30, 'Une paire de baskets'],
        [50, 12, 'Un sac'],
        [120, -15, 'Un casque'],
      ],
    },
    {
      chapter: AFFINE,
      make: (t) => ({
        text: `Par quel nombre faut-il multiplier un prix pour ${t > 0 ? 'l’augmenter' : 'le baisser'} de ${n(Math.abs(t))} % ?`,
        ...num(1 + t / 100),
        solution: r`$1 ${plus(t / 100)} = ${f(1 + t / 100)}$`,
      }),
      with: [[8], [-35], [2.5], [-4], [60]],
    },
    {
      chapter: AFFINE,
      make: (a, b, what) => ({
        text: `${what} passe de ${a} à ${b}. Quel est le pourcentage ${b > a ? 'd’augmentation' : 'de baisse'} ?`,
        ...num(Math.abs(b / a - 1) * 100, '%'),
        solution: r`$${frac(b, a)} = ${f(b / a)}$ : ${b > a ? 'l’augmentation' : 'la baisse'} est de ${n(Math.abs(b / a - 1) * 100)} %.`,
      }),
      with: [
        [40, 50, 'Un prix'],
        [80, 60, 'Un prix'],
        [200, 230, 'Le nombre d’élèves'],
        [50, 46, 'Un prix'],
        [150, 180, 'Le nombre d’abonnés'],
      ],
    },
  ],
  // 9 — blocks, shares, formulas
  [
    {
      chapter: BLOCKS,
      make: (step, gap, long) => ({
        text: `Par quelle valeur doit-on remplacer les pointillés pour que ce script trace une ligne de tirets longue de ${n(long)} pas, espaces compris ?`,
        figure: {
          kind: 'script',
          blocks: [
            [
              'loop',
              'répéter ',
              '(….)',
              ' fois',
              [
                ['pen', 'stylo en position d’écriture'],
                ['move', 'avancer de ', `(${step})`, ' pas'],
                ['pen', 'relever le stylo'],
                ['move', 'avancer de ', `(${gap})`, ' pas'],
              ],
            ],
          ],
        },
        ...num(long / (step + gap)),
        solution: r`Un tiret et son espace font $${step} + ${gap} = ${step + gap}$ pas, et $${long} \div ${step + gap} = ${long / (step + gap)}$ : il faut ${long / (step + gap)} répétitions.`,
      }),
      with: [
        [15, 5, 160],
        [20, 10, 270],
        [8, 4, 132],
      ],
    },
    {
      chapter: BLOCKS,
      make: (k, name) => ({
        text: `De combien de degrés le lutin doit-il tourner pour que ce script trace ${name} ?`,
        figure: {
          kind: 'script',
          blocks: [
            ['pen', 'stylo en position d’écriture'],
            [
              'loop',
              'répéter ',
              `(${k})`,
              ' fois',
              [
                ['move', 'avancer de ', '(60)', ' pas'],
                ['move', 'tourner à droite de ', '(….)', ' degrés'],
              ],
            ],
          ],
        },
        ...num(360 / k, 'degrés'),
        solution: r`Il fait un tour complet en ${k} virages égaux : $360 \div ${k} = ${360 / k}$ degrés.`,
      }),
      with: [
        [6, 'un hexagone régulier'],
        [4, 'un carré'],
        [5, 'un pentagone régulier'],
        [8, 'un octogone régulier'],
        [10, 'un polygone régulier à 10 côtés'],
      ],
    },
    {
      chapter: BLOCKS,
      make: (from, add, k) => ({
        text: 'Que dit le lutin à la fin de ce script ?',
        figure: {
          kind: 'script',
          blocks: [
            ['data', 'mettre ', '[x]', ' à ', `(${from})`],
            ['loop', 'répéter ', `(${k})`, ' fois', [['data', 'ajouter ', `(${add})`, ' à ', '[x]']]],
            ['say', 'dire ', '[x]'],
          ],
        },
        ...num(from + add * k),
        solution: r`On ajoute ${k} fois ${n(add)} à ${n(from)} : $${from} + ${k} \times ${inPar(add)} = ${f(from + add * k)}$.`,
      }),
      with: [
        [3, 5, 4],
        [10, 2, 6],
        [20, -3, 5],
        [7, 4, 8],
        [1, 6, 3],
      ],
    },
    {
      chapter: BLOCKS,
      make: (a, b, x) => ({
        text: `Programme de calcul : choisir un nombre, ajouter ${a}, multiplier par ${b}. Quel résultat obtient-on avec ${n(x)} ?`,
        ...num((x + a) * b),
        solution: r`$(${f(x)} + ${a}) \times ${b} = ${f(x + a)} \times ${b} = ${f((x + a) * b)}$`,
      }),
      with: [
        [4, 3, 5],
        [7, 2, -3],
        [6, 5, -8],
        [1, 10, 2.5],
      ],
    },
    {
      chapter: AFFINE,
      make: (k, price, kg) => ({
        text: `${k} kg de fruits coûtent ${n(price)} €. Combien coûtent ${kg} kg ?`,
        ...num((price / k) * kg, '€'),
        solution: r`1 kg coûte $${f(price)} \div ${k} = ${f(price / k)}$ €, donc ${kg} kg coûtent $${kg} \times ${f(price / k)} = ${f((price / k) * kg)}$ €.`,
      }),
      with: [
        [3, 12, 5],
        [2, 7, 6],
        [4, 10, 3],
        [5, 15, 8],
      ],
    },
    {
      chapter: EQUATIONS,
      make: (a, b, sum) => {
        const part = sum / (a + b);
        return {
          text: `On partage ${sum} € en parts égales : Ana reçoit ${a} parts et Tom ${b} parts. Quelle somme reçoit Ana ?`,
          ...num(a * part, '€'),
          solution: r`Il y a ${a + b} parts de $${sum} \div ${a + b} = ${part}$ €. Ana reçoit $${a} \times ${part} = ${a * part}$ €.`,
        };
      },
      with: [
        [2, 3, 60],
        [5, 3, 72],
        [3, 4, 84],
        [7, 2, 45],
      ],
    },
    {
      chapter: SIZES,
      make: (base, h) => ({
        text: `L’aire d’un triangle est la moitié de base × hauteur. Calculer l’aire pour une base de ${n(base)} cm et une hauteur de ${n(h)} cm.`,
        ...num((base * h) / 2, 'cm²'),
        solution: r`$${f(base)} \times ${f(h)} \div 2 = ${f((base * h) / 2)}$ cm².`,
      }),
      with: [
        [8, 5],
        [12, 7],
        [9, 4],
        [2.5, 8],
        [15, 6],
      ],
    },
  ],
];

/** The questions of a family in the order of the weeks: never the same kind two weeks running. */
const turn = (family) => {
  const most = Math.max(...family.map((kind) => kind.with.length));
  const out = [];
  for (let i = 0; i < most; i++) for (const kind of family) if (kind.with[i]) out.push([kind, kind.with[i]]);
  return out;
};
const FAMILIES = KINDS.map(turn);

/** One series for each week from the first to the exam. */
export const SERIES_COUNT = Math.min(28, 1 + Math.min(...FAMILIES.map((f) => f.length)));

const made = new Map();
/** The nine questions of series `number`, from 1. */
export function seriesOf(number) {
  if (number === 1) return SERIES;
  if (!made.has(number))
    made.set(
      number,
      FAMILIES.map((family) => {
        const [{ chapter, make }, numbers] = family[number - 2];
        return { chapter, ...make(...numbers) };
      }),
    );
  return made.get(number);
}
