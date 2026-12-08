/**
 * « La leçon au tableau » of this lesson — the STEPS the class goes through together (CLASS_SESSION.md §5ter). The kinds
 * of step and what the board does with each: `features/classSession/lessonScripts.js`. Reached only through the lesson's
 * pack (`lesson.pack.js › board.script`).
 *
 * The lesson's three keys (`world/yard.js › K`), in the order of the student's island, each PROVED on the board before
 * its name:
 *   1 `bouteille`, `verres` — the words of a statement say the operation: « les deux tiers DE » a bottle is a product,
 *     « combien de verres DANS » a jug is a quotient (`operation`);
 *   2 `caisse`, `rouleau` — a fraction, then a fraction OF WHAT IS LEFT: the second part is cut in the rest, never in the
 *     whole (`reste`, the world's gold bar cut twice);
 *   3 `recette` — a calculation led by the priorities: the product first, even when it is written second (`priorites`).
 * Each question is an `ask` that CARRIES its figure: a tape diagram (« schéma en barre », `kind: 'tape'`, drawn by the
 * practice space's StatementFigure). WHY a figure on every station: the board draws a plank bridge under the cards of an
 * `ask` unless the station has a figure or its world says `boardAsk: 'none'` (`lessonScripts.js › askProof`), and the
 * island's content (`riddleIsle` › `vaultLesson`) says nothing — reported, not bent. A card agrees when it is in `answer`.
 * The cards are words or numbers (the board writes them as plain text: never a fraction on a card).
 *
 * The board OPENS on the island's own situation (`ISLAND`: 180 €, a third then a quarter of the rest), quoted on purpose.
 * Every other number is the board's own (`BOARD`) — never the island's, never a line of the lesson's exercise bank — and
 * `board.test.js` computes every one of them. Nothing the class reads before a name
 * holds that name's words (listed in the test). A `cue` is at most 70 characters.
 */
import { fr } from '../../../../../../common/gameworld/kit/authoring/numbers';
import { minus, over, plus, read, times, write } from '../../../../../../common/gameworld/kit/exact';

/** The three keys of the lesson (the tablets of the student's island), in the order of his road. */
export const KEYS = ['operation', 'reste', 'priorites'];
const [K1, K2, K3] = KEYS;

/** The board's numbers — ONE place: the script, the memo and the tests read them from here. */
export const BOARD = {
  /** 1 · a bottle of 9/10 L, the 2/3 of it poured into a jug */
  bouteille: { volume: '9/10', part: '2/3' },
  /** 1 · a jug of 5/2 L, glasses of 1/8 L */
  verres: { jug: '5/2', glass: '1/8', options: [10, 20, 40] },
  /** 2 · a class's 245 € for an outing: 2/7 for the coach, then 3/5 of what is left for the tickets */
  caisse: { total: 245, first: '2/7', then: '3/5', options: [70, 105, 147, 175] },
  /** 2 · a roll of 72 m of cloth: 3/8 cut, then 1/3 of what is left */
  rouleau: { length: 72, first: '3/8', then: '1/3', options: [15, 21, 30, 45] },
  /** 3 · a club's party: a gift of 45 €, then 30 cakes sold at 3/2 € each */
  recette: { gift: 45, cakes: 30, price: '3/2', options: ['75', '90', '112,5'] },
};
const { bouteille: B, verres: V, caisse: C, rouleau: R, recette: P } = BOARD;

/**
 * The situation the board OPENS on: the island's own (`world/yard.js › BOX`, `BARS.club`, the lesson's story) — the
 * club's cash box of 180 €, a third for the jerseys, then a quarter of what is left for the snack. Quoted on purpose:
 * `board.test.js` checks these numbers ARE the island's; every other station keeps numbers of its own.
 */
export const ISLAND = { box: 180, first: '1/3', then: '1/4' };
const I1 = times(ISLAND.first, ISLAND.box);
const I_REST = minus(ISLAND.box, I1);
const I2 = times(ISLAND.then, I_REST);
const I_LEFT = minus(I_REST, I2);

/** A number in LaTeX, a fraction always as a fraction (`\dfrac`), never turned into a decimal. */
export const F = (x) => {
  const { n, d } = read(x);
  const a = n < 0n ? -n : n;
  return d === 1n ? `${n}` : `${n < 0n ? '-' : ''}\\dfrac{${a}}{${d}}`;
};
/** A whole or decimal number as the board writes it in LaTeX (« 112{,}5 »). */
const T = (x) => write(x).replace(',', '{,}');
/** « 60 € » — a sum of euros in a figure's label. */
const eur = (x) => `${write(x)} €`;
const m = (x) => `${write(x)} m`;

// 1 · the bottle and the glasses
const POURED = times(B.part, B.volume);
const SUMMED = plus(B.part, B.volume);
const GLASSES = over(V.jug, V.glass);
// 2 · the class's outing
const C1 = times(C.first, C.total);
const C_REST = minus(C.total, C1);
const C2 = times(C.then, C_REST);
const C2_OF_ALL = times(C.then, minus(1, C.first));
const C_TRAP = times(C.then, C.total);
// 2 · the roll of cloth
const R1 = times(R.first, R.length);
const R_REST = minus(R.length, R1);
const R2 = times(R.then, R_REST);
const R_LEFT = minus(R_REST, R2);
const R_TRAP = minus(minus(R.length, R1), times(R.then, R.length));
// 3 · the party
const P_CAKES = times(P.cakes, P.price);
const P_RIGHT = plus(P.gift, P_CAKES);
const P_LEFT_TO_RIGHT = times(plus(P.gift, P.cakes), P.price);
const P_NO_PRICE = plus(P.gift, P.cakes);

/**
 * The four operations a statement may ask for: the cards of the first station, as their signs — four long words in the
 * cards' type pushed the tape out of the board's card.
 */
const OPERATIONS = ['+', '−', '×', '÷'];
const PRODUCT = '×';

/** The figures of the stations: tape diagrams (`components/arcTape.js`), whole numbers and words only. */
export const FIGURES = {
  bouteille: {
    kind: 'tape',
    // the bottle in three equal thirds, two poured: the statement drawn, the operation still to name
    parts: [
      { label: 'versé', value: '0,3' },
      { label: 'versé', value: '0,3' },
      { label: 'reste', value: '0,3' },
    ],
    whole: { label: '0,9 L', value: '0,9' },
    ariaLabel: 'Une bouteille de 0,9 litre en trois tiers\u00a0: on en verse deux',
  },
  verres: {
    kind: 'tape',
    parts: [
      { label: '1 verre', value: '0,125' },
      { label: 'les autres verres', unknown: true },
    ],
    whole: { label: '2,5 L', value: '2,5' },
    ariaLabel: 'Une carafe de 2,5 litres\u00a0: un verre, puis les autres verres',
  },
  caisse: {
    kind: 'tape',
    parts: [
      { label: `car ${eur(C1)}`, value: Number(write(C1)) },
      { label: `reste ${eur(C_REST)}`, value: Number(write(C_REST)) },
    ],
    whole: { label: eur(C.total), value: C.total },
    ariaLabel: `La somme de ${C.total} euros\u00a0: le car, puis ce qui reste`,
  },
  rouleau: {
    kind: 'tape',
    parts: [{ label: 'premier morceau' }, { label: 'reste' }],
    whole: { label: m(R.length), value: R.length },
    ariaLabel: `Un rouleau de ${R.length} mètres\u00a0: un premier morceau, puis ce qui reste`,
  },
  rouleauAfter: {
    kind: 'tape',
    parts: [
      { label: m(R1), value: Number(write(R1)) },
      { label: m(R2), value: Number(write(R2)) },
      { label: m(R_LEFT), value: Number(write(R_LEFT)) },
    ],
    whole: { label: m(R.length), value: R.length },
    ariaLabel: `Le rouleau de ${R.length} mètres coupé deux fois, et ce qui reste`,
  },
  recette: {
    kind: 'tape',
    parts: [
      { label: `don ${eur(P.gift)}`, value: P.gift },
      { label: 'gâteaux', unknown: true },
    ],
    whole: { label: 'caisse', unknown: true },
    ariaLabel: `Le don de ${P.gift} euros et la vente des gâteaux, dans la caisse`,
  },
};

/** French typography laid on the sentences of a step (`kit/authoring/numbers.js › fr`); its figure is kept as it is. */
const TEXTS = ['title', 'text', 'question', 'after', 'cue'];
const french = (s) => ({
  ...s,
  ...Object.fromEntries(TEXTS.filter((k) => s[k]).map((k) => [k, fr(s[k])])),
  ...(s.facts ? { facts: s.facts.map(fr) } : {}),
});

export const SCRIPT = {
  title: 'Résoudre des problèmes avec des fractions',
  steps: [
    // 0 · the island's own situation: the club's cash box, spent twice
    {
      id: 'situation',
      kind: 'situation',
      chapter: 'On découvre',
      title: 'La caisse du club',
      text: `La caisse du club contient $${ISLAND.box}$\u00a0€. Jade dépense $${F(ISLAND.first)}$ de la caisse pour les maillots, puis $${F(ISLAND.then)}$ de ce qui reste pour le goûter.`,
      facts: [
        `caisse : $${ISLAND.box}$\u00a0€`,
        `maillots : $${F(ISLAND.first)}$`,
        `goûter : $${F(ISLAND.then)}$ du reste`,
      ],
      question: 'Combien d’euros reste-t-il dans la caisse ?',
      after: `Maillots : $${F(ISLAND.first)} \\times ${ISLAND.box} = ${T(I1)}$\u00a0€, il reste $${T(I_REST)}$\u00a0€. Goûter : $${F(ISLAND.then)} \\times ${T(I_REST)} = ${T(I2)}$\u00a0€. Il reste $${T(I_LEFT)}$\u00a0€ dans la caisse.`,
      cue: 'Le quart du goûter : un quart de quoi ?',
    },
    // 1 · the words say the operation
    {
      id: 'bouteille',
      kind: 'ask',
      chapter: 'On découvre',
      title: 'Une bouteille et une carafe',
      text: `Une bouteille contient $${F(B.volume)}$ L de jus. On en verse les $${F(B.part)}$ dans une carafe.`,
      figure: FIGURES.bouteille,
      question: 'Quelle opération donne le volume versé dans la carafe ?',
      options: OPERATIONS,
      answer: [PRODUCT],
      words: { card: 'Opération', held: 'Elle traduit l’énoncé', fell: 'Elle ne le traduit pas' },
      after: `« Les deux tiers de » la bouteille : $${F(B.part)} \\times ${F(B.volume)} = ${F(POURED)}$ L, moins que la bouteille. La somme $${F(B.part)} + ${F(B.volume)} = ${F(SUMMED)}$ dépasserait $1$ L.`,
      cue: 'Qui souligne les mots qui disent l’opération ?',
    },
    {
      id: 'verres',
      kind: 'ask',
      chapter: 'On découvre',
      title: 'Des verres dans une carafe',
      text: `Une carafe contient $${F(V.jug)}$ L de jus. On remplit des verres de $${F(V.glass)}$ L.`,
      figure: FIGURES.verres,
      question: 'Combien de verres peut-on remplir ?',
      options: V.options,
      answer: [Number(write(GLASSES))],
      words: { card: 'Verres', held: 'Le compte tombe juste', fell: 'Le compte ne tombe pas juste' },
      after: `« Combien de fois $${F(V.glass)}$ L dans $${F(V.jug)}$ L » : $${F(V.jug)} \\div ${F(V.glass)} = ${F(V.jug)} \\times ${F(over(1, V.glass))} = ${F(GLASSES)}$ verres.`,
      cue: 'Et si les verres étaient deux fois plus grands ?',
    },
    {
      id: 'name-1',
      kind: 'name',
      chapter: 'On nomme',
      tablet: K1,
      recall: ['fois'],
      cue: 'Les trois quarts d’une heure : combien de minutes ? Quel calcul ?',
    },
    // 2 · a fraction, then a fraction of what is left
    {
      id: 'caisse',
      kind: 'ask',
      chapter: 'On découvre',
      title: 'Le budget d’une sortie',
      text: `Une classe a $${C.total}$\u00a0€ pour une sortie. Elle paie le car avec les $${F(C.first)}$ de cette somme, puis les entrées avec les $${F(C.then)}$ de ce qui reste.`,
      figure: FIGURES.caisse,
      question: 'Combien coûtent les entrées, en euros ?',
      options: C.options,
      answer: [Number(write(C2))],
      words: { card: 'Euros', held: 'C’est le prix des entrées', fell: 'Ce n’est pas le prix des entrées' },
      after: `Le car : $${F(C.first)} \\times ${C.total} = ${F(C1)}$\u00a0€, il reste $1 - ${F(C.first)} = ${F(minus(1, C.first))}$ de la somme, soit $${F(C_REST)}$\u00a0€. Les entrées : $${F(C.then)} \\times ${F(C_REST)} = ${F(C2)}$\u00a0€, c’est-à-dire $${F(C.then)} \\times ${F(minus(1, C.first))} = ${F(C2_OF_ALL)}$ de la somme. La carte $${F(C_TRAP)}$ prend les $${F(C.then)}$ de toute la somme.`,
      cue: 'Les trois cinquièmes de quoi ? Qui montre la part sur le schéma ?',
    },
    {
      id: 'rouleau',
      kind: 'ask',
      chapter: 'On découvre',
      title: 'Un rouleau de tissu',
      text: `Un rouleau porte $${R.length}$ m de tissu. On en coupe les $${F(R.first)}$, puis $${F(R.then)}$ de ce qui reste.`,
      figure: FIGURES.rouleau,
      figureAfter: FIGURES.rouleauAfter,
      question: 'Quelle longueur de tissu reste-t-il sur le rouleau, en mètres ?',
      options: R.options,
      answer: [Number(write(R_LEFT))],
      words: { card: 'Mètres', held: 'C’est ce qui reste', fell: 'Ce n’est pas ce qui reste' },
      after: `Premier morceau : $${F(R.first)} \\times ${R.length} = ${F(R1)}$ m, il reste $${F(R_REST)}$ m. Second morceau : $${F(R.then)} \\times ${F(R_REST)} = ${F(R2)}$ m. Il reste $${F(R_REST)} - ${F(R2)} = ${F(R_LEFT)}$ m, soit $${F(over(R_LEFT, R.length))}$ du rouleau. La carte $${F(R_TRAP)}$ coupe $${F(R.then)}$ de tout le rouleau.`,
      cue: 'Le second morceau se coupe dans quoi ?',
    },
    {
      id: 'name-2',
      kind: 'name',
      chapter: 'On nomme',
      tablet: K2,
      recall: ['multiplie'],
      cue: 'La moitié, puis la moitié du reste : quelle part du tout reste-t-il ?',
    },
    // 3 · the priorities
    {
      id: 'recette',
      kind: 'ask',
      chapter: 'On découvre',
      title: 'La recette d’une fête',
      text: `Pour une fête, un club reçoit un don de $${P.gift}$\u00a0€ et vend $${P.cakes}$ gâteaux à $${F(P.price)}$\u00a0€ pièce. Le trésorier écrit : $${P.gift} + ${P.cakes} \\times ${F(P.price)}$.`,
      figure: FIGURES.recette,
      question: 'Combien d’euros entrent dans la caisse ?',
      options: P.options,
      answer: [write(P_RIGHT)],
      words: { card: 'Euros', held: 'C’est la recette', fell: 'Ce n’est pas la recette' },
      after: `Le produit d’abord : $${P.cakes} \\times ${F(P.price)} = ${F(P_CAKES)}$, puis $${P.gift} + ${F(P_CAKES)} = ${F(P_RIGHT)}$\u00a0€. La carte $${T(P_LEFT_TO_RIGHT)}$ calcule de gauche à droite : $(${P.gift} + ${P.cakes}) \\times ${F(P.price)}$ ; la carte $${T(P_NO_PRICE)}$ oublie le prix d’un gâteau.`,
      cue: 'Quelle opération le trésorier fait-il en premier ? Pourquoi ?',
    },
    {
      id: 'name-3',
      kind: 'name',
      chapter: 'On nomme',
      tablet: K3,
      recall: ['parenthèses', 'irréductible'],
      cue: 'Avec une dette de 20\u00a0€, que devient la recette ? Qui l’écrit ?',
    },
    // the copybook: the two keys of the problems, then the key of the calculation
    {
      id: 'trace-1',
      kind: 'trace',
      chapter: 'On écrit',
      title: 'Dans le cahier : les clés 1 et 2',
      tablets: [K1, K2],
      cue: 'Après la copie : qui invente un énoncé « du reste » pour son voisin ?',
    },
    {
      id: 'trace-2',
      kind: 'trace',
      chapter: 'On écrit',
      title: 'Dans le cahier : la clé 3',
      tablets: [K3],
      cue: 'Après la copie : quelle opération en premier, et pourquoi ?',
    },
  ].map(french),
};

/** A number as the board writes it in a sentence: « 3/5 » (a fraction stays a fraction), « 70 ». */
const W = (x) => {
  const { n, d } = read(x);
  return d === 1n ? String(n) : `${n}/${d}`;
};

/** For the memo and the tests: what the board computes (as the board writes it: « 3/5 », « 112,5 »). */
export const FACTS = {
  situation: { first: W(I1), rest: W(I_REST), second: W(I2), left: W(I_LEFT) },
  bouteille: { poured: W(POURED), summed: W(SUMMED) },
  verres: { glasses: W(GLASSES) },
  caisse: { first: W(C1), rest: W(C_REST), second: W(C2), ofAll: W(C2_OF_ALL), trap: W(C_TRAP) },
  rouleau: { first: W(R1), rest: W(R_REST), second: W(R2), left: W(R_LEFT), trap: W(R_TRAP) },
  recette: { cakes: W(P_CAKES), right: W(P_RIGHT), leftToRight: write(P_LEFT_TO_RIGHT), noPrice: W(P_NO_PRICE) },
};
