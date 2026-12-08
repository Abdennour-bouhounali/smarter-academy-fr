/**
 * « La leçon au tableau » of this lesson — the STEPS the class goes through together (CLASS_SESSION.md §5ter). The kinds
 * of step and what the board does with each: `features/classSession/lessonScripts.js`. Reached only through the lesson's
 * pack (`lesson.pack.js › board.script`).
 *
 * The lesson's three keys (`world/yard.js › K`), in the order of the student's island, each PROVED on the board before
 * its name — the island's own situations (a villager's problem, a balance, a price to check), with the board's numbers:
 *   1 `partage`, `rubans` — a letter for what is sought, then two quantities that are equal: a share between two
 *     brothers, three ribbons whose WHOLE length is tripled (the brackets) (`traduire`);
 *   2 `balance`, `livres` — the same gesture on both pans of a balance: cartons and kilos, then four books with a
 *     voucher each (brackets to develop first) (`resoudre`);
 *   3 `patinoire` — the value found is tested in the statement, and the answer is the one the question asks (`verifier`).
 * Each question is an `ask` that CARRIES its figure: a tape diagram (« schéma en barre », `kind: 'tape'`, drawn by the
 * practice space's StatementFigure): the parts on one side, the whole they equal. WHY a figure on every station: the
 * board draws a plank bridge under the cards of an `ask` unless the station has a figure or its world says
 * `boardAsk: 'none'` (`lessonScripts.js › askProof`), and the island's content (`riddleIsle` › `vaultLesson`) says
 * nothing — reported, not bent. A card agrees when it is in `answer`; the cards are whole numbers.
 *
 * The board OPENS on the island's own first problem (`ISLAND`: Awa's 3 baskets and 2 kg), quoted on purpose. Every
 * other number is the board's own (`BOARD`) — never the island's (Malo's 4 € and 12 €, Lina's nets, the cinema), never a line of the lesson's exercise bank — and `board.test.js` computes every one of them. Nothing
 * the class reads before a name holds that name's words (listed in the test). A `cue` is at most 70 characters.
 */
import { fr } from '../../../../../../common/gameworld/kit/authoring/numbers';

/** The three keys of the lesson (the tablets of the student's island), in the order of his road. */
export const KEYS = ['traduire', 'resoudre', 'verifier'];
const [K1, K2, K3] = KEYS;

/** The board's numbers — ONE place: the script, the memo and the tests read them from here. */
export const BOARD = {
  /** 1 · two brothers share 86 €, the elder has 18 € more: x + (x + 18) = 86 */
  partage: { total: 86, more: 18, options: [34, 43, 52, 68] },
  /** 1 · three ribbons, each 5 cm longer than the blue one, 39 cm end to end: 3(x + 5) = 39 */
  rubans: { k: 3, plus: 5, total: 39, options: [8, 13, 34] },
  /** 2 · 3 cartons and 12 kg weigh as much as 1 carton and 40 kg: 3x + 12 = x + 40 */
  balance: { a: 3, b: 12, c: 1, d: 40, options: [13, 14, 26, 28] },
  /** 2 · four books with a 3 € voucher each cost as much as one book and 21 €: 4(x − 3) = x + 21 */
  livres: { k: 4, minus: 3, c: 1, d: 21, options: [3, 8, 11, 33] },
  /** 3 · 3 tickets and 9 € of skates cost as much as 5 tickets with a 21 € voucher: 3x + 9 = 5x − 21 */
  patinoire: { a: 3, b: 9, c: 5, d: -21, options: [15, 30, 45, 54] },
};
const { partage: S, rubans: R, balance: B, livres: L, patinoire: P } = BOARD;

/** The solution of a·x + b = c·x + d (a ≠ c), exact here: every equation of the board has a whole solution. */
export const solve = (a, b, c, d) => (d - b) / (a - c);
/** « 3x + 12 » in LaTeX: a coefficient 1 is not written, a negative constant is subtracted. */
export const lin = (a, b) => `${a === 1 ? '' : a === -1 ? '-' : a}x${b === 0 ? '' : b < 0 ? ` - ${-b}` : ` + ${b}`}`;
/** A value of a member, computed. */
const at = (a, b, x) => a * x + b;

/**
 * The situation the board OPENS on: the island's own first problem (`world/yard.js › STATIONS.awa`, « Le marché d’Awa »):
 * 3 baskets and 2 kg weigh as much as 1 basket and 8 kg — 3x + 2 = x + 8. Quoted on purpose: `board.test.js` checks these
 * numbers ARE the island's; every other station keeps numbers of its own.
 */
export const ISLAND = { a: 3, b: 2, c: 1, d: 8 };
const I_X = solve(ISLAND.a, ISLAND.b, ISLAND.c, ISLAND.d);
const I_VALUE = at(ISLAND.a, ISLAND.b, I_X);

// 1 · the share and the ribbons
const S_X = solve(2, S.more, 0, S.total);
const S_HALF = S.total / 2;
const R_X = solve(R.k, R.k * R.plus, 0, R.total);
const R_SUM = R.total / R.k;
// 2 · the balance and the books
const B_X = solve(B.a, B.b, B.c, B.d);
const B_SLIP = solve(B.a + B.c, 0, 0, B.d + B.b); // x and 12 moved across without changing their sign
const L_X = solve(L.k, -L.k * L.minus, L.c, L.d);
const L_FORGOT = solve(L.k, -L.minus, L.c, L.d); // the bracket forgotten: 4x − 3
const L_SIGN = (L.d - L.k * L.minus) / (L.k - L.c); // 12 taken away instead of added
// 3 · the skating rink
const P_X = solve(P.a, P.b, P.c, P.d);
const P_ASKED = 2 * P_X;
const P_VALUE = at(P.a, P.b, P_X);

/** The words of the cards of each station (A10): the board's own, never a plank's. */
const WORDS = {
  euros: { card: 'Euros', held: 'L’énoncé est respecté', fell: 'L’énoncé n’est pas respecté' },
  cm: { card: 'Centimètres', held: 'Les rubans font le compte', fell: 'Les rubans ne font pas le compte' },
  kg: { card: 'Kilos', held: 'La balance reste en équilibre', fell: 'La balance penche' },
  asked: { card: 'Euros', held: 'La réponse demandée', fell: 'Pas ce qu’on demande' },
};

/** The figures of the stations: tape diagrams (`components/arcTape.js`) — the parts, and the whole they equal. */
export const FIGURES = {
  partage: {
    kind: 'tape',
    parts: [{ label: 'le cadet' }, { label: 'l’aîné' }],
    whole: { label: `${S.total} €`, value: S.total },
    ariaLabel: `Deux parts, celle du cadet et celle de l’aîné, qui font ensemble ${S.total} euros`,
  },
  rubans: {
    kind: 'tape',
    parts: Array.from({ length: R.k }, () => ({ label: `x + ${R.plus}` })),
    whole: { label: `${R.total} cm`, value: R.total },
    ariaLabel: `Trois rubans de même longueur, mis bout à bout, qui font ${R.total} centimètres`,
  },
  balance: {
    kind: 'tape',
    parts: [{ label: `${B.a} cartons` }, { label: `${B.b} kg`, value: B.b }],
    whole: { label: `${B.c} carton et ${B.d} kg` },
    ariaLabel: 'Ce que porte chaque plateau de la balance',
  },
  livres: {
    kind: 'tape',
    parts: Array.from({ length: L.k }, () => ({ label: `x − ${L.minus}` })),
    whole: { label: `x + ${L.d}` },
    ariaLabel: 'Quatre livres payés avec un bon chacun, et ce qu’ils coûtent ensemble',
  },
  patinoire: {
    kind: 'tape',
    parts: [{ label: `${P.a} entrées` }, { label: `${P.b} €`, value: P.b }],
    whole: { label: `${P.c} entrées moins ${-P.d} €` },
    ariaLabel: 'Les deux façons de payer à la patinoire, qui coûtent la même somme',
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
  title: 'Mettre un problème en équation',
  steps: [
    // 0 · the island's own situation: Awa's balance at the market
    {
      id: 'situation',
      kind: 'situation',
      chapter: 'On découvre',
      title: 'Le marché d’Awa',
      text: `Sur la balance d’Awa, $${ISLAND.a}$ paniers de mangues et $${ISLAND.b}$ kg de dattes pèsent autant que $${ISLAND.c}$ panier de mangues et $${ISLAND.d}$ kg de dattes. Les paniers pèsent tous pareil.`,
      facts: [`$${ISLAND.a}$ paniers et $${ISLAND.b}$ kg`, `$${ISLAND.c}$ panier et $${ISLAND.d}$ kg`],
      question: 'Combien pèse un panier de mangues ?',
      after: `Si un panier pèse $x$ kg : $${lin(ISLAND.a, ISLAND.b)} = ${lin(ISLAND.c, ISLAND.d)}$. On retire $${ISLAND.c}$ panier et $${ISLAND.b}$ kg de chaque plateau : $${lin(ISLAND.a - ISLAND.c, 0)} = ${ISLAND.d - ISLAND.b}$, donc $x = ${I_X}$. Un panier pèse $${I_X}$ kg : chaque plateau porte $${I_VALUE}$ kg.`,
      cue: 'Que cherche Awa ? Que porte chaque plateau ?',
    },
    // 1 · a letter for what is sought, and two equal quantities
    {
      id: 'partage',
      kind: 'ask',
      chapter: 'On découvre',
      title: 'Un partage entre deux frères',
      text: `Deux frères ont ensemble $${S.total}$\u00a0€. L’aîné a $${S.more}$\u00a0€ de plus que le cadet.`,
      figure: FIGURES.partage,
      question: 'Combien d’euros a le cadet ?',
      options: S.options,
      answer: [S_X],
      words: WORDS.euros,
      after: `Si le cadet a $x$\u00a0€, l’aîné a $${lin(1, S.more)}$\u00a0€ et $x + (${lin(1, S.more)}) = ${S.total}$, donc $2x = ${S.total - S.more}$ et $x = ${S_X}$. L’aîné a $${S_X + S.more}$\u00a0€. La carte $${S_HALF}$ partage en deux parts égales.`,
      cue: 'Que désigne-t-on par une lettre ? Qui écrit l’égalité ?',
    },
    {
      id: 'rubans',
      kind: 'ask',
      chapter: 'On découvre',
      title: 'Trois rubans bout à bout',
      text: `Chacun de ces trois rubans mesure $${R.plus}$\u00a0cm de plus qu’un ruban bleu de $x$\u00a0cm. Mis bout à bout, ils mesurent $${R.total}$ cm.`,
      figure: FIGURES.rubans,
      question: 'Combien de centimètres mesure le ruban bleu ?',
      options: R.options,
      answer: [R_X],
      words: WORDS.cm,
      after: `Toute la longueur $${lin(1, R.plus)}$ est triplée : $${R.k}(${lin(1, R.plus)}) = ${R.total}$, donc $${lin(1, R.plus)} = ${R_SUM}$ et $x = ${R_X}$. La carte $${R_SUM}$ est la longueur d’un ruban, pas celle du ruban bleu.`,
      cue: 'Sans parenthèses, qu’aurait-on écrit ? Est-ce la même chose ?',
    },
    {
      id: 'name-1',
      kind: 'name',
      chapter: 'On nomme',
      tablet: K1,
      recall: ['cherche', 'égales'],
      cue: 'Le triple d’un nombre, augmenté de 7, vaut 40 : qui écrit l’égalité ?',
    },
    // 2 · the same gesture on both pans
    {
      id: 'balance',
      kind: 'ask',
      chapter: 'On découvre',
      title: 'Des cartons sur une balance',
      text: `Sur une balance, $${B.a}$ cartons identiques et $${B.b}$ kg pèsent autant que $${B.c}$ carton et $${B.d}$ kg. Un carton pèse $x$\u00a0kg : $${lin(B.a, B.b)} = ${lin(B.c, B.d)}$.`,
      figure: FIGURES.balance,
      question: 'Combien pèse un carton, en kilos ?',
      options: B.options,
      answer: [B_X],
      words: WORDS.kg,
      after: `On retire $1$ carton de chaque plateau : $${lin(B.a - B.c, B.b)} = ${B.d}$. On retire $${B.b}$ kg de chaque plateau : $${lin(B.a - B.c, 0)} = ${B.d - B.b}$, donc $x = ${B_X}$. La carte $${B_SLIP}$ fait passer $x$ et $${B.b}$ de l’autre côté sans changer leur signe ; la carte $${B.d - B.b}$ pèse deux cartons.`,
      cue: 'Que peut-on enlever des deux plateaux sans les déséquilibrer ?',
    },
    {
      id: 'livres',
      kind: 'ask',
      chapter: 'On découvre',
      title: 'Quatre livres et quatre bons',
      text: `Quatre amis achètent chacun le même livre à $x$\u00a0€ avec un bon de $${L.minus}$\u00a0€. Ensemble, ils paient autant qu’un livre et $${L.d}$\u00a0€ : $${L.k}(${lin(1, -L.minus)}) = ${lin(L.c, L.d)}$.`,
      figure: FIGURES.livres,
      question: 'Combien coûte un livre, en euros ?',
      options: L.options,
      answer: [L_X],
      words: WORDS.euros,
      after: `On développe : $${lin(L.k, -L.k * L.minus)} = ${lin(L.c, L.d)}$. On retire $x$ des deux côtés, puis on ajoute $${L.k * L.minus}$ : $${lin(L.k - L.c, 0)} = ${L.d + L.k * L.minus}$, donc $x = ${L_X}$. La carte $${L_FORGOT}$ oublie de multiplier $${L.minus}$ par $${L.k}$ ; la carte $${L_SIGN}$ retire $${L.k * L.minus}$ au lieu de l’ajouter.`,
      cue: 'Que fait-on d’abord des parenthèses ? Qui le montre sur le schéma ?',
    },
    {
      id: 'name-2',
      kind: 'name',
      chapter: 'On nomme',
      tablet: K2,
      recall: ['opération', 'membres'],
      cue: 'Qui résout $5x - 4 = 2x + 11$, une ligne après l’autre ?',
    },
    // 3 · the value tested, the question answered
    {
      id: 'patinoire',
      kind: 'ask',
      chapter: 'On découvre',
      title: 'Deux façons de payer',
      text: `À la patinoire, $${P.a}$ entrées et $${P.b}$\u00a0€ de patins coûtent autant que $${P.c}$ entrées payées avec un bon de $${-P.d}$\u00a0€. Une entrée coûte $x$\u00a0€ : $${lin(P.a, P.b)} = ${lin(P.c, P.d)}$, et l’on trouve $x = ${P_X}$.`,
      figure: FIGURES.patinoire,
      question: 'Combien coûtent deux entrées ?',
      options: P.options,
      answer: [P_ASKED],
      words: WORDS.asked,
      after: `On essaie $x = ${P_X}$ : $${P.a} \\times ${P_X} + ${P.b} = ${P_VALUE}$ et $${P.c} \\times ${P_X} - ${-P.d} = ${at(P.c, P.d, P_X)}$, les deux côtés sont égaux. Deux entrées coûtent donc $${P_ASKED}$\u00a0€. La carte $${P_X}$ est le prix d’une seule entrée ; la carte $${P_VALUE}$ est ce que coûte chaque façon de payer.`,
      cue: 'Que demande la question ? Qui répond par une réponse complète ?',
    },
    {
      id: 'name-3',
      kind: 'name',
      chapter: 'On nomme',
      tablet: K3,
      recall: ['teste', 'phrase'],
      cue: 'On trouve 2,5 cars pour une sortie : que répond-on ?',
    },
    // the copybook: the two keys that write and solve, then the key that checks
    {
      id: 'trace-1',
      kind: 'trace',
      chapter: 'On écrit',
      title: 'Dans le cahier : les clés 1 et 2',
      tablets: [K1, K2],
      cue: 'Après la copie : qui invente un partage pour son voisin ?',
    },
    {
      id: 'trace-2',
      kind: 'trace',
      chapter: 'On écrit',
      title: 'Dans le cahier : la clé 3',
      tablets: [K3],
      cue: 'Après la copie : quels sont les deux calculs du test ?',
    },
  ].map(french),
};

/** For the memo and the tests: what the board computes. */
export const FACTS = {
  situation: { x: I_X, value: I_VALUE },
  partage: { x: S_X, elder: S_X + S.more, half: S_HALF },
  rubans: { x: R_X, each: R_SUM },
  balance: { x: B_X, slip: B_SLIP, two: B.d - B.b },
  livres: { x: L_X, forgot: L_FORGOT, sign: L_SIGN },
  patinoire: { x: P_X, asked: P_ASKED, value: P_VALUE },
};
