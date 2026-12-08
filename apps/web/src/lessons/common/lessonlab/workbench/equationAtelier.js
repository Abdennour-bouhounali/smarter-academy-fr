/**
 * « L’atelier des équations » (`tools/EquationAtelier.jsx`, its lesson in `tools.js`) — THE PURE PART,
 * tested by `equationAtelier.test.js`. Every situation is a true problem of a 14-year-old's week (prices of France
 * today) that two members written with x make equal: ax + b = cx + d. Here: the situations and their statements cut in
 * pieces (the unknown, each datum, what does not serve), the members they build, the equation, its solution (exact:
 * the vault's `solve`, the island's world), the balance (its gestures, its pans, its tilt), the tries, the two lines,
 * the bars, and every sentence the atelier writes. Nothing here draws.
 */
import { fracT, solve as solveExact } from '../../gameworld/vault/math';
import { nTex } from '../../gameworld/numberGallery/functions';

const NB = ' ';
const r9 = (n) => Math.round(n * 1e9) / 1e9 + 0;
const same = (a, b) => Math.abs(a - b) < 1e-6;
const euro = (v) => `$${nTex(r9(Math.round(v * 100) / 100))}$${NB}€`;

// ───────────────────────── writing an equation ─────────────────────────

/** ax + b in TeX, French decimals: lin(1.5, 7) → « 1{,}5x + 7 », lin(1, 0) → « x », lin(0, 54) → « 54 ». */
export function linTex(a, b) {
  const ax = a === 0 ? '' : a === 1 ? 'x' : a === -1 ? '-x' : `${nTex(a)}x`;
  if (!ax) return nTex(b);
  return b === 0 ? ax : `${ax} ${b < 0 ? '-' : '+'} ${nTex(Math.abs(b))}`;
}
/** The equation { a, b, c, d } in TeX, `rel` its sign (=, \neq, <, >). */
export const eqTex = (e, rel = '=') => `${linTex(e.a, e.b)} ${rel} ${linTex(e.c, e.d)}`;
/** The value of a member for x. */
export const sideAt = (a, b, x) => r9(a * x + b);
/** How the two members compare for x: '=', '<' or '>'. */
export function relAt(e, x) {
  const l = sideAt(e.a, e.b, x);
  const r = sideAt(e.c, e.d, x);
  return same(l, r) ? '=' : l < r ? '<' : '>';
}
/** A member with x replaced by a number: 6 \times 4 + 20, 4 + 40, 54; a negative number in parentheses. */
export function exprAt(a, b, x) {
  const px = x < 0 ? `(${nTex(x)})` : nTex(x);
  const ax = a === 0 ? '' : a === 1 ? px : `${nTex(a)} \\times ${px}`;
  if (!ax) return nTex(b);
  return b === 0 ? ax : `${ax} ${b < 0 ? '-' : '+'} ${nTex(Math.abs(b))}`;
}

/**
 * The solution of ax + b = cx + d, exact: { kind: 'one', x, tex } (tex a decimal, or a fraction and its value),
 * { kind: 'none' } (a = c, b ≠ d), { kind: 'all' } (the same member twice). The coefficients have at most two
 * decimals: in hundredths they are whole, and the vault's `solve` gives the fraction.
 */
export function solutionOf(e) {
  const [a, b, c, d] = [e.a, e.b, e.c, e.d].map((v) => Math.round(v * 100));
  if (a === c) return { kind: b === d ? 'all' : 'none' };
  const f = solveExact(a, b, c, d);
  const x = f[0] / f[1];
  const finite = same(x * 1000, Math.round(x * 1000));
  return { kind: 'one', x, tex: finite ? nTex(r9(x)) : `${fracT(f)} \\approx ${nTex(x)}` };
}

// ───────────────────────── the situations ─────────────────────────

/**
 * The wall. Each: `text` the statement — strings and pieces { id, t, v } (a datum: `v` fills the slot `{id}` of a
 * member, a number or a piece of TeX in x), { id, t, who: true } (what is asked: the unknown), { id, t, who: false,
 * why } (a quantity that is not asked), { id, t, useless } (a datum the equation does not use, and why);
 * `L` and `R` the two members: `name`, `tpl` (TeX with slots), `words`; `eq` the reduced equation; `xName` what x is;
 * `unit` the word after a value of x (one, many); `whole` when x counts things; `range` [lo, hi, step] of the tries,
 * the graph and the bars; `x0` the first try; `money` when the members are in euros; `answer(x)` the sentence of the
 * solution.
 */
export const SITUATIONS = [
  {
    id: 'free',
    name: 'À moi',
    line: 'Ton équation, tes nombres',
  },
  {
    id: 'cinema',
    name: 'La carte cinéma',
    line: `10${NB}€ la place, ou une carte`,
    text: [
      'Sans carte, la place de cinéma coûte ',
      { id: 'p', t: `10${NB}€`, v: 10 },
      '. Avec la carte à ',
      { id: 'f', t: `20${NB}€`, v: 20 },
      ' par an, la place coûte ',
      { id: 'q', t: `6${NB}€`, v: 6 },
      '. Le cinéma ouvre à ',
      { id: 'h', t: `14${NB}h`, useless: 'L’heure d’ouverture ne change aucun prix.' },
      `. Chloé se demande pour `,
      { id: 'w', t: 'combien de séances', who: true },
      ' les deux tarifs coûtent pareil. Elle connaît déjà ',
      { id: 'k', t: 'le prix de la carte', who: false, why: `Le prix de la carte est écrit${NB}: 20${NB}€.` },
      '.',
    ],
    L: { name: 'Sans carte', tpl: '{p}x', words: `10${NB}€ par séance` },
    R: { name: 'Avec la carte', tpl: '{q}x + {f}', words: `6${NB}€ par séance, plus la carte` },
    eq: [10, 0, 6, 20],
    xName: 'le nombre de séances',
    unit: ['séance', 'séances'],
    whole: true,
    money: true,
    range: [0, 10, 1],
    x0: 3,
    answer: (x) => `Pour ${x} séances, les deux tarifs coûtent ${euro(10 * x)}. Au-delà, la carte coûte moins.`,
  },
  {
    id: 'phone',
    name: 'Deux forfaits',
    line: 'Le A ou le B, selon les Go',
    text: [
      'Le forfait A coûte ',
      { id: 'a', t: `8${NB}€`, v: 8 },
      ' par mois, plus ',
      { id: 'p', t: `2${NB}€`, v: 2 },
      ' par Go en plus. Le forfait B coûte ',
      { id: 'b', t: `15${NB}€`, v: 15 },
      ' par mois, plus ',
      { id: 'q', t: `1${NB}€`, v: 1 },
      ' par Go en plus. Le téléphone d’Emma a ',
      { id: 'm', t: `128${NB}Go`, useless: 'La mémoire du téléphone ne change pas le prix du forfait.' },
      ' de mémoire. Pour ',
      { id: 'w', t: 'combien de Go en plus', who: true },
      ' les deux forfaits coûtent-ils pareil ? Elle sait déjà ',
      { id: 'k', t: 'le prix du forfait B', who: false, why: `Le forfait B coûte 15${NB}€ par mois, plus les Go.` },
      '.',
    ],
    L: { name: 'Forfait A', tpl: '{p}x + {a}', words: `8${NB}€, plus 2${NB}€ par Go` },
    R: { name: 'Forfait B', tpl: '{q}x + {b}', words: `15${NB}€, plus 1${NB}€ par Go` },
    eq: [2, 8, 1, 15],
    xName: 'le nombre de Go en plus',
    unit: ['Go', 'Go'],
    whole: true,
    money: true,
    range: [0, 12, 1],
    x0: 3,
    answer: (x) => `Avec ${x}${NB}Go en plus, les deux forfaits coûtent ${euro(2 * x + 8)}.`,
  },
  {
    id: 'taxi',
    name: 'Deux taxis',
    line: 'Prise en charge et prix du km',
    text: [
      'Le taxi bleu prend ',
      { id: 'a', t: `4${NB}€`, v: 4 },
      ' au départ, puis ',
      { id: 'p', t: `2${NB}€`, v: 2 },
      ' par km. Le taxi vert prend ',
      { id: 'b', t: `7${NB}€`, v: 7 },
      ' au départ, puis ',
      { id: 'q', t: `1,50${NB}€`, v: 1.5 },
      ' par km. Il est ',
      { id: 'h', t: `23${NB}h`, useless: 'L’heure est la même pour les deux taxis.' },
      '. Pour ',
      { id: 'w', t: 'quelle distance', who: true },
      ' les deux courses coûtent-elles pareil ? On connaît ',
      { id: 'k', t: 'le prix du départ', who: false, why: `Les deux départs sont écrits${NB}: 4${NB}€ et 7${NB}€.` },
      '.',
    ],
    L: { name: 'Taxi bleu', tpl: '{p}x + {a}', words: `4${NB}€, plus 2${NB}€ le km` },
    R: { name: 'Taxi vert', tpl: '{q}x + {b}', words: `7${NB}€, plus 1,50${NB}€ le km` },
    eq: [2, 4, 1.5, 7],
    xName: 'la distance, en km',
    unit: ['km', 'km'],
    whole: false,
    money: true,
    range: [0, 12, 0.5],
    x0: 2,
    answer: (x) => `Pour ${x}${NB}km, les deux courses coûtent ${euro(2 * x + 4)}.`,
  },
  {
    id: 'gym',
    name: 'La salle de sport',
    line: 'À la séance ou abonné',
    text: [
      'Sans abonnement, la séance coûte ',
      { id: 'p', t: `8${NB}€`, v: 8 },
      '. L’abonnement coûte ',
      { id: 'f', t: `24${NB}€`, v: 24 },
      ' par mois, puis ',
      { id: 'q', t: `2${NB}€`, v: 2 },
      ' la séance. La salle a ',
      { id: 'm', t: '40 machines', useless: 'Le nombre de machines ne change aucun prix.' },
      '. Nathan cherche pour ',
      { id: 'w', t: 'combien de séances par mois', who: true },
      ' il paie pareil. Il connaît ',
      { id: 'k', t: 'le prix de l’abonnement', who: false, why: `L’abonnement coûte 24${NB}€ par mois.` },
      '.',
    ],
    L: { name: 'Sans abonnement', tpl: '{p}x', words: `8${NB}€ la séance` },
    R: { name: 'Abonné', tpl: '{q}x + {f}', words: `24${NB}€, plus 2${NB}€ la séance` },
    eq: [8, 0, 2, 24],
    xName: 'le nombre de séances du mois',
    unit: ['séance', 'séances'],
    whole: true,
    money: true,
    range: [0, 10, 1],
    x0: 2,
    answer: (x) => `Pour ${x} séances par mois, Nathan paie ${euro(8 * x)} dans les deux cas.`,
  },
  {
    id: 'ages',
    name: 'Dans quelques années',
    line: 'Jade, sa mère, et le double',
    text: [
      'Jade a ',
      { id: 'j', t: '12 ans', v: 12 },
      ' et sa mère ',
      { id: 'm', t: '40 ans', v: 40 },
      '. Son frère a ',
      { id: 'b', t: '9 ans', useless: 'L’âge du frère ne joue aucun rôle dans la question.' },
      '. Dans ',
      { id: 'w', t: 'combien d’années', who: true },
      ' sa mère aura-t-elle ',
      { id: 'k', t: 'le double', v: 2 },
      ' de l’âge de Jade ? On sait déjà ',
      { id: 'n', t: 'l’âge de sa mère', who: false, why: `L’âge de la mère est écrit${NB}: 40 ans.` },
      '.',
    ],
    L: { name: 'La mère', tpl: '{m} + x', words: 'son âge dans x années' },
    R: { name: 'Double de Jade', tpl: '{k}({j} + x)', words: 'le double de l’âge de Jade' },
    eq: [1, 40, 2, 24],
    xName: 'le nombre d’années à attendre',
    unit: ['an', 'ans'],
    whole: true,
    range: [0, 24, 1],
    x0: 4,
    answer: (x) => `Dans ${x} ans, Jade aura ${12 + x} ans et sa mère ${40 + x} ans, le double.`,
  },
  {
    id: 'garden',
    name: 'Le potager',
    line: `Un périmètre de 54${NB}m`,
    text: [
      'Un potager rectangulaire est ',
      { id: 'e', t: `7${NB}m`, v: 7 },
      ' plus long que large. Son périmètre mesure ',
      { id: 'p', t: `54${NB}m`, v: 54 },
      '. Le grillage coûte ',
      { id: 'g', t: `3${NB}€ le mètre`, useless: 'Le prix du grillage ne dit rien des longueurs.' },
      '. Quelle est ',
      { id: 'w', t: 'sa largeur', who: true },
      ' ? Le périmètre, c’est ',
      { id: 'k', t: 'le tour du potager', who: false, why: `Le tour est connu${NB}: 54${NB}m.` },
      '.',
    ],
    L: { name: 'Le tour', tpl: '2(x + x + {e})', words: 'deux largeurs, deux longueurs' },
    R: { name: 'Le périmètre', tpl: '{p}', words: 'ce que dit l’énoncé' },
    eq: [4, 14, 0, 54],
    xName: 'la largeur, en m',
    unit: ['m', 'm'],
    whole: false,
    range: [0, 15, 0.5],
    x0: 8,
    answer: (x) => `Le potager mesure ${x}${NB}m de large et ${x + 7}${NB}m de long.`,
  },
  {
    id: 'bill',
    name: 'L’addition',
    line: '6 amis, un pourboire',
    text: [
      'Au restaurant, ',
      { id: 'n', t: '6 amis', v: 6 },
      ' paient chacun la même part. Thomas ajoute ',
      { id: 't', t: `6${NB}€`, v: 6 },
      ' de pourboire. En tout, ils paient ',
      { id: 's', t: `78${NB}€`, v: 78 },
      '. Ils sont arrivés à ',
      { id: 'h', t: `20${NB}h`, useless: 'L’heure ne change pas l’addition.' },
      '. Combien vaut ',
      { id: 'w', t: 'la part de chacun', who: true },
      ' ? Le total, c’est ',
      { id: 'k', t: 'ce qu’ils paient en tout', who: false, why: `Le total est écrit${NB}: 78${NB}€.` },
      '.',
    ],
    L: { name: 'Les parts et le pourboire', tpl: '{n}x + {t}', words: 'six parts, puis le pourboire' },
    R: { name: 'Le total', tpl: '{s}', words: 'ce qu’ils paient en tout' },
    eq: [6, 6, 0, 78],
    xName: 'la part de chacun, en €',
    unit: ['€', '€'],
    whole: false,
    money: true,
    range: [0, 20, 1],
    x0: 10,
    answer: (x) => `Chacun paie ${euro(x)}, et Thomas ${euro(x + 6)} avec le pourboire.`,
  },
  {
    id: 'three',
    name: 'Trois qui se suivent',
    line: 'Leur somme vaut 72',
    text: [
      'On cherche ',
      { id: 's', t: 'trois nombres entiers qui se suivent', v: 'x + (x + 1) + (x + 2)' },
      '. Leur somme vaut ',
      { id: 't', t: '72', v: 72 },
      '. Quel est ',
      { id: 'w', t: 'le plus petit', who: true },
      ' ? On pourrait aussi appeler $x$ ',
      {
        id: 'k',
        t: 'le plus grand',
        who: false,
        why: `C’est possible${NB}: les trois s’écrivent alors x − 2, x − 1 et x. Mais la question porte sur le plus petit.`,
      },
      '.',
    ],
    L: { name: 'La somme des trois', tpl: '{s}', words: 'x, puis le suivant, puis encore le suivant' },
    R: { name: 'Ce qu’elle vaut', tpl: '{t}', words: 'le nombre de l’énoncé' },
    eq: [3, 3, 0, 72],
    xName: 'le plus petit des trois nombres',
    unit: ['', ''],
    whole: true,
    range: [16, 28, 1],
    x0: 20,
    answer: (x) => `Les trois nombres sont ${x}, ${x + 1} et ${x + 2}.`,
  },
  {
    id: 'films',
    name: 'Films à la demande',
    line: `4${NB}€ le film, ou un abonnement`,
    text: [
      'Sans abonnement, louer un film coûte ',
      { id: 'p', t: `4${NB}€`, v: 4 },
      '. Avec l’abonnement à ',
      { id: 'f', t: `9${NB}€`, v: 9 },
      ' par mois, un film coûte ',
      { id: 'q', t: `1${NB}€`, v: 1 },
      '. Un film dure ',
      { id: 'h', t: `2${NB}h`, useless: 'La durée d’un film ne change pas son prix.' },
      '. Pour ',
      { id: 'w', t: 'combien de films par mois', who: true },
      ' les deux coûtent-ils pareil ? On connaît ',
      { id: 'k', t: 'le prix d’un film', who: false, why: `Il est écrit${NB}: 4${NB}€ ou 1${NB}€.` },
      '.',
    ],
    L: { name: 'Sans abonnement', tpl: '{p}x', words: `4${NB}€ le film` },
    R: { name: 'Abonné', tpl: '{q}x + {f}', words: `9${NB}€, plus 1${NB}€ le film` },
    eq: [4, 0, 1, 9],
    xName: 'le nombre de films du mois',
    unit: ['film', 'films'],
    whole: true,
    money: true,
    range: [0, 8, 1],
    x0: 1,
    answer: (x) => `Pour ${x} films par mois, les deux coûtent ${euro(4 * x)}.`,
  },
  {
    id: 'savings',
    name: 'Deux tirelires',
    line: 'Inès et Hugo économisent',
    text: [
      'Inès a ',
      { id: 'a', t: `120${NB}€`, v: 120 },
      ' et met ',
      { id: 'p', t: `10${NB}€`, v: 10 },
      ' de côté chaque semaine. Hugo a ',
      { id: 'b', t: `60${NB}€`, v: 60 },
      ' et met ',
      { id: 'q', t: `25${NB}€`, v: 25 },
      ' de côté chaque semaine. Hugo a ',
      { id: 'g', t: '14 ans', useless: 'L’âge de Hugo ne change pas ses économies.' },
      '. Dans ',
      { id: 'w', t: 'combien de semaines', who: true },
      ' auront-ils la même somme ? On connaît ',
      { id: 'k', t: 'ce qu’ils ont déjà', who: false, why: `C’est écrit${NB}: 120${NB}€ et 60${NB}€.` },
      '.',
    ],
    L: { name: 'Inès', tpl: '{p}x + {a}', words: `120${NB}€, plus 10${NB}€ par semaine` },
    R: { name: 'Hugo', tpl: '{q}x + {b}', words: `60${NB}€, plus 25${NB}€ par semaine` },
    eq: [10, 120, 25, 60],
    xName: 'le nombre de semaines',
    unit: ['semaine', 'semaines'],
    whole: true,
    money: true,
    range: [0, 8, 1],
    x0: 2,
    answer: (x) => `Dans ${x} semaines, Inès et Hugo auront chacun ${euro(10 * x + 120)}.`,
  },
  {
    id: 'photos',
    name: 'Les tirages photo',
    line: 'En boutique ou en ligne',
    text: [
      'En boutique, un tirage coûte ',
      { id: 'p', t: `0,30${NB}€`, v: 0.3 },
      '. Sur un site, il coûte ',
      { id: 'q', t: `0,15${NB}€`, v: 0.15 },
      ', plus ',
      { id: 'f', t: `4,50${NB}€`, v: 4.5 },
      ' d’envoi. Les photos font ',
      { id: 'h', t: `10 × 15${NB}cm`, useless: 'Le format est le même dans les deux cas.' },
      '. Pour ',
      { id: 'w', t: 'combien de tirages', who: true },
      ' les deux coûtent-ils pareil ? On connaît ',
      { id: 'k', t: 'le prix de l’envoi', who: false, why: `L’envoi coûte 4,50${NB}€.` },
      '.',
    ],
    L: { name: 'En boutique', tpl: '{p}x', words: `0,30${NB}€ le tirage` },
    R: { name: 'Sur le site', tpl: '{q}x + {f}', words: `0,15${NB}€ le tirage, plus l’envoi` },
    eq: [0.3, 0, 0.15, 4.5],
    xName: 'le nombre de tirages',
    unit: ['tirage', 'tirages'],
    whole: true,
    money: true,
    range: [0, 60, 5],
    x0: 10,
    answer: (x) => `Pour ${x} tirages, les deux coûtent ${euro(0.3 * x)}.`,
  },
  {
    id: 'concert',
    name: 'Le budget concert',
    line: `Un billet, une navette, 200${NB}€`,
    text: [
      'Léo et ses amis vont à un concert. Le billet coûte ',
      { id: 'p', t: `38${NB}€`, v: 38 },
      ' et la navette ',
      { id: 'q', t: `7${NB}€`, v: 7 },
      ' par personne. Ils ont ',
      { id: 's', t: `200${NB}€`, v: 200 },
      ' à dépenser en tout. Le concert dure ',
      { id: 'h', t: `2${NB}h`, useless: 'La durée du concert ne change aucun prix.' },
      '. Pour ',
      { id: 'w', t: 'combien de personnes', who: true },
      ' le budget est-il dépensé juste ? On connaît ',
      { id: 'k', t: 'le prix d’un billet', who: false, why: `Il est écrit${NB}: 38${NB}€.` },
      '.',
    ],
    L: { name: 'Ce que coûte la sortie', tpl: '{p}x + {q}x', words: 'un billet et une navette par personne' },
    R: { name: 'Le budget', tpl: '{s}', words: 'ce qu’ils ont en tout' },
    eq: [45, 0, 0, 200],
    xName: 'le nombre de personnes',
    unit: ['personne', 'personnes'],
    whole: true,
    money: true,
    range: [0, 8, 1],
    x0: 3,
    answer: () =>
      `Ils peuvent partir à 4${NB}: la sortie coûte alors ${euro(180)}, et il reste ${euro(20)}. À 5, il faudrait ${euro(225)}.`,
  },
];

/** The free equation's bounds, and its first values: 3x + 2 = x + 8. */
export const FREE = { a: [0, 9], b: [0, 40], c: [0, 9], d: [0, 40] };
export const FREE_FIRST = { a: 3, b: 2, c: 1, d: 8 };

/** « À moi » as a situation: his four numbers make the statement of a number guessed. */
export function freeSituation({ a, b, c, d }) {
  return {
    ...SITUATIONS[0],
    text: [
      'Je pense à ',
      { id: 'w', t: 'un nombre', who: true },
      '. Je le multiplie par ',
      { id: 'a', t: String(a), v: a },
      ' et j’ajoute ',
      { id: 'b', t: String(b), v: b },
      `${NB}: je trouve autant qu’en le multipliant par `,
      { id: 'c', t: String(c), v: c },
      ' et en ajoutant ',
      { id: 'd', t: String(d), v: d },
      '.',
    ],
    L: { name: 'Première façon', tpl: '{a}x + {b}', words: `fois ${a}, plus ${b}` },
    R: { name: 'Seconde façon', tpl: '{c}x + {d}', words: `fois ${c}, plus ${d}` },
    eq: [a, b, c, d],
    xName: 'le nombre pensé',
    unit: ['', ''],
    whole: false,
    range: [0, 12, 1],
    x0: 2,
    answer: (x) => `Le nombre pensé est $${nTex(x)}$.`,
  };
}
/** The situation of an id (« À moi » with his numbers). */
export const situationOf = (id, coef = FREE_FIRST) =>
  id === 'free' ? freeSituation(coef) : (SITUATIONS.find((s) => s.id === id) ?? freeSituation(coef));
/** The reduced equation of a situation. */
export const eqOf = (sit) => {
  const [a, b, c, d] = sit.eq;
  return { a, b, c, d };
};
/** A free coefficient brought back inside its bounds. */
export const freeClamp = (k, v) => Math.max(FREE[k][0], Math.min(FREE[k][1], Math.round(v)));

// ───────────────────────── the bench: the statement becomes an equation ─────────────────────────

/** The pieces of a statement (no plain string). */
export const piecesOf = (sit) => sit.text.filter((p) => typeof p === 'object');
/** The data that fill the members. */
export const dataOf = (sit) => piecesOf(sit).filter((p) => p.v != null);
const valueTex = (v) => (typeof v === 'number' ? nTex(v) : v);
/**
 * A member as TeX while it is being built: a slot filled by a datum he sent shows its value (in `color`, none when
 * null), an empty one is a square. `tpl` « {q}x + {f} », `used` the ids he sent.
 */
export function memberTex(tpl, sit, used, color = '#2a54a8') {
  return tpl.replace(/\{(\w+)\}/g, (_, id) => {
    const p = dataOf(sit).find((q) => q.id === id);
    if (!used.includes(id)) return '{\\square}';
    return color ? `\\color{${color}}{${valueTex(p.v)}}` : valueTex(p.v);
  });
}
/** Which member a datum fills: 'L' or 'R'. */
export const memberOfPiece = (sit, id) => (sit.L.tpl.includes(`{${id}}`) ? 'L' : 'R');
/** Is the equation written whole? */
export const benchDone = (sit, used) => dataOf(sit).every((p) => used.includes(p.id));
/** The written equation, every slot filled: 2(x + x + 7) = 54. */
export const writtenTex = (sit) => {
  const all = dataOf(sit).map((p) => p.id);
  return `${memberTex(sit.L.tpl, sit, all, null)} = ${memberTex(sit.R.tpl, sit, all, null)}`;
};

/** What the side says of the unknown he chose. */
export function unknownWords(sit, who) {
  const p = piecesOf(sit).find((q) => q.id === who);
  if (!p) return `Touche dans l’énoncé ce que l’on cherche${NB}: ce sera $x$.`;
  if (p.who) return `Soit $x$ ${sit.xName}.`;
  return `Tu as choisi «${NB}${p.t}${NB}». ${p.why}`;
}

// ───────────────────────── the balance ─────────────────────────

/** The amounts a gesture may carry: − and + walk this list. */
export const AMOUNTS = [
  0.05, 0.1, 0.15, 0.2, 0.25, 0.3, 0.5, 1, 1.5, 2, 3, 4, 4.5, 5, 6, 7, 8, 9, 10, 12, 14, 15, 20, 24, 25, 30, 40, 45, 50,
  54, 60, 72, 78, 100, 120, 200,
];
/** The next amount up (d = 1) or down (d = −1). */
export function amountStep(k, d) {
  const i = AMOUNTS.findIndex((v) => v >= k - 1e-9);
  if (i < 0) return AMOUNTS.at(-1);
  const j = same(AMOUNTS[i], k) ? i + d : d > 0 ? i : i - 1;
  return AMOUNTS[Math.max(0, Math.min(AMOUNTS.length - 1, j))];
}

/**
 * A gesture: { op: 'add' | 'sub' | 'mul' | 'div', k > 0, isX (add or sub k·x), where: 'both' | 'L' | 'R' }.
 * Applied to the equation, it changes one member or both.
 */
export function applyGesture(e, g) {
  const out = { ...e };
  const sides = g.where === 'both' ? ['L', 'R'] : [g.where];
  for (const s of sides) {
    const [p, q] = s === 'L' ? ['a', 'b'] : ['c', 'd'];
    if (g.op === 'add') out[g.isX ? p : q] = r9(out[g.isX ? p : q] + g.k);
    else if (g.op === 'sub') out[g.isX ? p : q] = r9(out[g.isX ? p : q] - g.k);
    else if (g.op === 'mul') [out[p], out[q]] = [r9(out[p] * g.k), r9(out[q] * g.k)];
    else [out[p], out[q]] = [r9(out[p] / g.k), r9(out[q] / g.k)];
  }
  return out;
}
const termTex = (k, isX) => (isX ? (k === 1 ? 'x' : `${nTex(k)}x`) : nTex(k));
/** The gesture as TeX: « - 6x », « + 5 », « \times 2 », « \div 4 ». */
export function gestureTex(g) {
  const sign = { add: '+', sub: '-', mul: '\\times', div: '\\div' }[g.op];
  return `${sign} ${termTex(g.k, g.op === 'add' || g.op === 'sub' ? g.isX : false)}`;
}
/** The gesture in words. */
export function gestureWords(g) {
  const t = `$${termTex(g.k, (g.op === 'add' || g.op === 'sub') && g.isX)}$`;
  const to = { both: 'aux deux membres', L: 'au membre de gauche seulement', R: 'au membre de droite seulement' };
  const who = { both: 'les deux membres', L: 'le membre de gauche seulement', R: 'le membre de droite seulement' };
  if (g.op === 'add') return `Tu ajoutes ${t} ${to[g.where]}.`;
  if (g.op === 'sub') return `Tu retires ${t} ${to[g.where]}.`;
  return `Tu ${g.op === 'mul' ? 'multiplies' : 'divises'} ${who[g.where]} par ${t}.`;
}
/** The other side of a gesture made on one side. */
export const mirrorOf = (g) => ({ ...g, where: g.where === 'L' ? 'R' : 'L' });

/**
 * The tilt of the beam, in degrees (the left pan goes DOWN when it is heavier: a negative angle), for crates that each
 * weigh `w` (the solution of the problem, which he does not see). 0 when level, between 4 and 12 otherwise.
 */
export function tiltOf(e, w) {
  const l = sideAt(e.a, e.b, w);
  const r = sideAt(e.c, e.d, w);
  if (same(l, r)) return 0;
  const m = Math.min(12, 4 + (8 * Math.abs(l - r)) / Math.max(1, Math.abs(l) + Math.abs(r)));
  return r9(l > r ? -m : m);
}
/** The weight of one crate: the solution of the situation's equation (1 when there is no single solution). */
export const crateOf = (e) => {
  const s = solutionOf(e);
  return s.kind === 'one' ? s.x : 1;
};

const COINS = [10000, 5000, 2000, 1000, 500, 200, 100, 50, 20, 10, 5, 1]; // in hundredths
/**
 * What a pan holds, drawn: crates of x (one each when the coefficient is a whole number up to 6, else ONE crate that
 * says « 45x »), and weights (one per unit up to 10, else the fewest weights of a set 100, 50, 20, 10, 5, 2, 1, 0,5…,
 * at most 9, else one weight that says the number). A negative amount is a balloon that pulls the pan up.
 * Each: { kind: 'x' | 'u', v (what taking it off removes), neg }.
 */
export function panOf(coef, num) {
  const out = [];
  const ac = Math.abs(coef);
  if (ac > 0) {
    if (Number.isInteger(ac) && ac <= 6) for (let i = 0; i < ac; i += 1) out.push({ kind: 'x', v: 1, neg: coef < 0 });
    else out.push({ kind: 'x', v: ac, neg: coef < 0 });
  }
  const an = Math.abs(num);
  if (an > 0) {
    let ws = [];
    if (Number.isInteger(an) && an <= 10) ws = Array.from({ length: an }, () => 1);
    else {
      let left = Math.round(an * 100);
      for (const c of COINS)
        while (left >= c) {
          ws.push(c / 100);
          left -= c;
        }
      if (left > 0 || ws.length > 9) ws = [an];
    }
    for (const v of ws) out.push({ kind: 'u', v, neg: num < 0 });
  }
  return out;
}
/** Taking a piece off a pan, as a gesture on that side only. */
export const takeOff = (piece, where) => ({
  op: piece.neg ? 'add' : 'sub',
  k: piece.v,
  isX: piece.kind === 'x',
  where,
});
/** The terms on the balance, as gestures to try on both sides (− a positive term, + a negative one, ÷ a lone coefficient). */
export function termsOf(e) {
  const out = [];
  const push = (v, isX) => {
    if (same(v, 0)) return;
    const g = { op: v > 0 ? 'sub' : 'add', k: Math.abs(v), isX, where: 'both' };
    if (!out.some((h) => h.op === g.op && h.isX === isX && same(h.k, g.k))) out.push(g);
  };
  push(e.c, true);
  push(e.a, true);
  push(e.b, false);
  push(e.d, false);
  const lone = e.b === 0 && e.c === 0 && e.a !== 0 ? e.a : e.d === 0 && e.a === 0 && e.c !== 0 ? e.c : null;
  if (lone != null && !same(lone, 1) && lone > 0) out.push({ op: 'div', k: lone, isX: false, where: 'both' });
  return out;
}
/** x alone on one side, a number on the other: the value it reads, else null. */
export function readOff(e) {
  if (same(e.a, 1) && e.b === 0 && e.c === 0) return e.d;
  if (same(e.c, 1) && e.d === 0 && e.a === 0) return e.b;
  return null;
}
/** What the balance says now. `pending` the last gesture made on one side only. */
export function balanceWords(e, w, pending) {
  const t = tiltOf(e, w);
  if (t !== 0) {
    const heavy = t < 0 ? 'gauche' : 'droite';
    const one = pending ? ` ${gestureWords(pending)} Fais le même geste de l’autre côté, ou annule-le.` : '';
    return `La balance penche${NB}: le plateau de ${heavy} est plus lourd.${one}`;
  }
  const v = readOff(e);
  if (v != null) return `Une caisse seule pèse autant que $${nTex(v)}$${NB}: $x = ${nTex(v)}$.`;
  if (same(e.a, e.c) && same(e.b, e.d))
    return `Les deux plateaux portent la même chose${NB}: l’égalité est vraie pour tout nombre.`;
  if (e.b === 0 && e.c === 0 && e.a > 0)
    return `La balance est droite. Il reste $${eqTex(e)}$${NB}: $${nTex(e.a)}$ caisses pèsent autant que $${nTex(e.d)}$.`;
  if (e.d === 0 && e.a === 0 && e.c > 0)
    return `La balance est droite. Il reste $${eqTex(e)}$${NB}: $${nTex(e.b)}$ pèse autant que $${nTex(e.c)}$ caisses.`;
  return `La balance est droite${NB}: les deux membres pèsent autant.`;
}

// ───────────────────────── the tries ─────────────────────────

/** A value brought back inside [lo, hi], on the grid of `step` that starts at lo. */
export const onGrid = (v, [lo, hi, step]) =>
  Math.max(lo, Math.min(hi, r9(lo + Math.round((Number(v) - lo) / step) * step)));
export const MAX_TRIES = 8;
/** The tries, in increasing order, each once, 8 at most (the oldest… the farthest from the new one leaves). */
export function addTry(tries, x) {
  if (tries.some((t) => same(t, x))) return tries;
  let out = [...tries, x].sort((p, q) => p - q);
  while (out.length > MAX_TRIES) {
    const far = out.reduce((f, t) => (Math.abs(t - x) > Math.abs(f - x) ? t : f), out[0]);
    out = out.filter((t) => t !== far);
  }
  return out;
}
/** The tries a situation opens with: three numbers of its range, none the solution (he meets it himself). */
export function firstTries(sit) {
  const [lo, hi] = sit.range;
  const s = solutionOf(eqOf(sit));
  const cands = [lo, sit.x0, onGrid((sit.x0 + hi) / 2 + (hi - lo) / 4, sit.range), hi];
  const out = [];
  for (const v of cands) if (!(s.kind === 'one' && same(v, s.x)) && !out.some((t) => same(t, v))) out.push(v);
  return out.slice(0, 3).sort((p, q) => p - q);
}
/** The five numbers « 5 d’un coup » tries: spread over the range, on its grid. */
export const fiveOf = (range) => [
  ...new Set([0, 1, 2, 3, 4].map((k) => onGrid(range[0] + (k * (range[1] - range[0])) / 4, range))),
];

/** A value of x with its unit: « 5 séances », « 6 km », « 23 ». */
export function withUnit(sit, x) {
  const [one, many] = sit.unit;
  const u = Math.abs(x) >= 2 ? many : one;
  return u ? `$${nTex(x)}$${NB}${u}` : `$${nTex(x)}$`;
}
/** The check of one number: both members computed, and what that says. */
export function checkWords(sit, x) {
  const e = eqOf(sit);
  const l = sideAt(e.a, e.b, x);
  const r = sideAt(e.c, e.d, x);
  const head = `Pour $x = ${nTex(x)}$${NB}: $${exprAt(e.a, e.b, x)} = ${nTex(l)}$ et $${exprAt(e.c, e.d, x)} = ${nTex(r)}$.`;
  if (same(l, r)) return `${head} Les deux membres sont égaux${NB}: $${nTex(x)}$ est solution.`;
  return `${head} Les deux membres ne sont pas égaux${NB}: $${nTex(x)}$ n’est pas solution.`;
}
/** Does a value of x make sense in the problem? A count is whole and positive; a length or a price is positive. */
export function senseWords(sit, x) {
  if (sit.id === 'free') return `Ici, $x$ peut être n’importe quel nombre.`;
  if (x < 0) return `${withUnit(sit, x)}${NB}: un nombre négatif n’a pas de sens ici.`;
  if (sit.whole && !Number.isInteger(r9(x)))
    return `${withUnit(sit, x)}${NB}: ce n’est pas un nombre entier, on ne peut pas s’arrêter là.`;
  return sit.whole
    ? `${withUnit(sit, x)}${NB}: un nombre entier, cela a du sens.`
    : `${withUnit(sit, x)}${NB}: un nombre positif, cela a du sens.`;
}

// ───────────────────────── the two lines ─────────────────────────

const lcFirst = (s) => (/^.\p{Ll}/u.test(s) ? s[0].toLowerCase() + s.slice(1) : s);
/** Both members at x, as the side reads them: « Pour 3 séances : sans carte 30 €, abonné 38 €. » */
export function offerWords(sit, x) {
  const e = eqOf(sit);
  const l = sideAt(e.a, e.b, x);
  const r = sideAt(e.c, e.d, x);
  const val = (v) => (sit.money ? euro(v) : `$${nTex(v)}$`);
  const head = `Pour ${withUnit(sit, x)}, ${lcFirst(sit.L.name)} ${val(l)} et ${lcFirst(sit.R.name)} ${val(r)}.`;
  if (same(l, r)) return `${head} Les deux sont égaux${NB}: les droites se croisent ici.`;
  const less = l < r ? sit.L.name : sit.R.name;
  return `${head} ${less}${NB}: ${val(Math.abs(l - r))} de moins.`;
}
/** Where the two lines cross, inside the range: { x, y } or null. */
export function crossOf(sit) {
  const e = eqOf(sit);
  const s = solutionOf(e);
  if (s.kind !== 'one' || s.x < sit.range[0] - 1e-9 || s.x > sit.range[1] + 1e-9) return null;
  return { x: s.x, y: sideAt(e.a, e.b, s.x) };
}

// ───────────────────────── the bars ─────────────────────────

/**
 * The two bars at x: each member cut in its pieces { kind: 'x' | 'n', v (its coefficient or number), common }.
 * With `common`, what both bars hold (the smaller x part, the smaller number) is marked and comes first.
 */
export function barsOf(e, common) {
  const mx = Math.min(e.a, e.c);
  const mn = Math.min(e.b, e.d);
  const bar = (p, q) => {
    const out = [];
    if (common && mx > 0) out.push({ kind: 'x', v: mx, common: true });
    if (p - (common ? mx : 0) > 1e-9) out.push({ kind: 'x', v: r9(p - (common ? mx : 0)), common: false });
    if (common && mn > 0) out.push({ kind: 'n', v: mn, common: true });
    if (q - (common ? mn : 0) > 1e-9) out.push({ kind: 'n', v: r9(q - (common ? mn : 0)), common: false });
    return out;
  };
  return { L: bar(e.a, e.b), R: bar(e.c, e.d) };
}
/** What is left when the common part is taken off both bars: the equation (a − c)x = d − b, or its mirror. */
export function restOf(e) {
  const mx = Math.min(e.a, e.c);
  const mn = Math.min(e.b, e.d);
  return { a: r9(e.a - mx), b: r9(e.b - mn), c: r9(e.c - mx), d: r9(e.d - mn) };
}
/** What the bars say at x. */
export function barsWords(sit, x, common) {
  const e = eqOf(sit);
  const rel = relAt(e, x);
  const head =
    rel === '='
      ? `Pour $x = ${nTex(x)}$, les deux barres ont la même longueur.`
      : `Pour $x = ${nTex(x)}$, la barre ${rel === '<' ? 'du haut' : 'du bas'} est plus courte.`;
  if (!common) return head;
  return `${head} Sans la partie commune, il reste $${eqTex(restOf(e))}$.`;
}
