/**
 * THE SCENE KIND `recipe` — PURE (no React, no DOM): the planting slips of a shared garden's greenhouse. A SLIP is a
 * programme of calculation played on the bench: it starts from ONE closed tray — it holds x seedlings, nobody has
 * counted them — and each step acts on EVERYTHING the bench holds: « ajoute 3 pots », « retire 2 pots », « double
 * tout ». What the bench holds at the end is an expression a·x + b: a trays, b pots.
 *
 * Whatever he announces is played. When it is right the slip is played with the CLOSED tray (the bench shows why, for
 * any tray); when it is not, a tray is OPENED (x = X seedlings), the slip is played on the plants, and the count is
 * set against what HIS announcement gives — one tray is enough, and the right expression is never shown.
 *
 * Five kinds of goal; a step is `['plus' | 'minus' | 'times', n]`:
 *   `hold`     `[STEPS, X]`: what the bench holds after the slip — [ ] trays and [ ] pots.
 *   `twin`     `[STEPS_A, STEPS_B, X]`: two gardeners, two slips. What each bench holds, and his word: « toujours
 *              pareil » or « pas toujours ». The same reduced form PROVES it.
 *   `counter`  `[STEPS_A, STEPS_B]`: someone claims the two slips always give the same number — they do not. He
 *              chooses a tray (x) and computes both: a tray for which they differ is a COUNTER-EXAMPLE; a tray for
 *              which they agree proves nothing (the launch is spent, the question stays).
 *   `rows`     `[k, X]`: k rows that follow one another — n, n + 1, n + 2… seedlings. Their sum: [ ]n + [ ].
 *   `equal`    `[k, X]`, k odd: the same rows planted again as k EQUAL rows of n + [ ] — the sum is a multiple of k.
 * `checkRecipe(spec)` THROWS on data the scene cannot play.
 */
import { potsWord, traysWord } from '../nursery/nursery';
import { linT } from '../plot/plot';

const NB = ' ';
const NN = ' ';

export const HANDLES = {
  hold: ['a', 'b'],
  twin: ['a1', 'b1', 'a2', 'b2', 'v'],
  counter: ['x', 'l', 'r'],
  rows: ['a', 'b'],
  equal: ['c'],
};
/** What he can set. His word `v` (0 « toujours pareil », 1 « pas toujours ») starts unchosen (−1). */
export const RANGE = {
  a: [0, 12],
  b: [0, 60],
  a1: [0, 12],
  b1: [0, 60],
  a2: [0, 12],
  b2: [0, 60],
  v: [0, 1],
  x: [0, 9],
  l: [0, 200],
  r: [0, 200],
  c: [0, 9],
};
/** The two gardeners of a pair of slips. */
export const WHO = { A: 'Inès', B: 'Malik' };
const OF = { A: 'd’Inès', B: 'de Malik' };
/** The letter on a tray: x on a slip, n for rows of whole numbers. */
export const letterOf = (kind) => (kind === 'rows' || kind === 'equal' ? 'n' : 'x');

const whole = (v, lo, hi) => Number.isInteger(v) && v >= lo && v <= hi;
const apply = ([a, b], [op, n]) => (op === 'plus' ? [a, b + n] : op === 'minus' ? [a, b - n] : [a * n, b * n]);
/** The bench after each step, from one closed tray: [[1, 0], …]. */
export const statesOf = (steps) => steps.reduce((all, s) => [...all, apply(all.at(-1), s)], [[1, 0]]);
/** What the bench holds at the end: [a, b] — a trays, b pots. */
export const formOf = (steps) => statesOf(steps).at(-1);
/** The plants on the bench after each step, when the tray holds `x`. */
export const numbersOf = (steps, x) => statesOf(steps).map(([a, b]) => a * x + b);
export const valueOf = (steps, x) => numbersOf(steps, x).at(-1);
/** The slip as an expression, step after step: « 2(x + 3) », « 2x + 3 », « 3(2x + 1) − 4 ». */
export function exprTex(steps) {
  let tex = 'x';
  let sum = false;
  for (const [op, n] of steps) {
    if (op === 'times') {
      tex = sum ? `${n}(${tex})` : tex === 'x' ? `${n}x` : `${n} \\times ${tex}`;
      sum = false;
    } else {
      tex = `${tex} ${op === 'plus' ? '+' : '-'} ${n}`;
      sum = true;
    }
  }
  return tex;
}
/** A step as the slip writes it. */
export function stepWords([op, n]) {
  if (op === 'times') return n === 2 ? 'Double tout.' : n === 3 ? 'Triple tout.' : `Multiplie tout par ${n}.`;
  return `${op === 'plus' ? 'Ajoute' : 'Retire'} ${potsWord(n)}.`;
}
/**
 * The slip as the TERMS of a claim `poly` (`kit/claims`): k·(a·x + b) and a constant — « 2(x + 3) − 1 » is
 * [{ k: 2, f: [[1, 3]] }, { k: −1, f: [] }]. With `at`, the same slip for the tray x = at (constant factors).
 */
export function termsOf(steps, at = null) {
  let f = [1, 0];
  let k = 1;
  let c = 0;
  for (const [op, n] of steps) {
    if (op === 'times') {
      if (c === 0) k *= n;
      else [f, k, c] = [[k * f[0], k * f[1] + c], n, 0];
    } else {
      const d = op === 'plus' ? n : -n;
      if (k === 1 && c === 0) f = [f[0], f[1] + d];
      else c += d;
    }
  }
  const factor = at === null ? f : [0, f[0] * at + f[1]];
  return [{ k, f: [factor] }, ...(c ? [{ k: c, f: [] }] : [])];
}
/** k rows that follow one another: their sum [k, 0 + 1 + … + (k − 1)], and the plants when n is `x`. */
export const rowsForm = (k) => [k, (k * (k - 1)) / 2];
export const rowsCount = (k, x) => k * x + (k * (k - 1)) / 2;
const lin = (letter, a, b) => linT(a, b).replace(/x/g, letter);
/** « n + (n + 1) + (n + 2) ». */
export const rowsTex = (k) => Array.from({ length: k }, (_, i) => (i ? `(n + ${i})` : 'n')).join(' + ');

/** The same on the formula line, where five rows do not fit: « n + (n + 1) + … + (n + 4) ». */
const rowsLine = (k) => (k < 5 ? rowsTex(k) : `n + (n + 1) + \\dots + (n + ${k - 1})`);

export function startHis(G) {
  if (G.kind === 'twin') return { a1: 0, b1: 0, a2: 0, b2: 0, v: -1 };
  if (G.kind === 'counter') return { x: 1, l: 0, r: 0 };
  if (G.kind === 'equal') return { c: 0 };
  return { a: 0, b: 0 };
}
export function setHandle(his, name, v) {
  const [lo, hi] = RANGE[name];
  const next = Math.max(lo, Math.min(hi, Math.round(v)));
  return next === his[name] ? his : { ...his, [name]: next };
}
/** A launch of two slips needs his word. */
export const mustChoose = (G, his) => G.kind === 'twin' && his.v < 0;

/** The first x from `X` on (three tries) that `shows` a wrong announcement. */
function firstX(X, shows) {
  for (let x = X; x < X + 3; x += 1) if (shows(x)) return x;
  return X;
}

/**
 * What a launch plays. `ok`; `X`: the tray opened when something does not hold (or his own x); `mine` / `count`:
 * what HIS announcement gives and what the bench counts, for that tray; `values`: what a claim reads.
 */
export function outcomeOf(G, nums, his) {
  if (G.kind === 'hold') {
    const [steps, X0] = nums;
    const [a, b] = formOf(steps);
    const ok = his.a === a && his.b === b;
    const X = firstX(X0, (x) => ok || his.a * x + his.b !== valueOf(steps, x));
    return { ok, X, mine: his.a * X + his.b, count: valueOf(steps, X), values: [his.a, his.b] };
  }
  if (G.kind === 'twin') {
    const [A, B, X0] = nums;
    const fa = formOf(A);
    const fb = formOf(B);
    const right = [his.a1 === fa[0] && his.b1 === fa[1], his.a2 === fb[0] && his.b2 === fb[1]];
    const same = String(fa) === String(fb);
    const word = (his.v === 0) === same;
    const values = [his.a1, his.b1, his.a2, his.b2, his.v];
    if (!right[0] || !right[1]) {
      // the first slip his announcement does not fit: a tray shows it
      const card = right[0] ? 'B' : 'A';
      const [steps, ha, hb] = card === 'A' ? [A, his.a1, his.b1] : [B, his.a2, his.b2];
      const X = firstX(X0, (x) => ha * x + hb !== valueOf(steps, x));
      return { ok: false, why: 'form', card, right, same, X, mine: ha * X + hb, count: valueOf(steps, X), values };
    }
    if (word) return { ok: true, right, same, X: X0, values };
    // his two forms are right, his word is not
    const X = firstX(X0, (x) => same || valueOf(A, x) !== valueOf(B, x));
    return { ok: false, why: 'word', right, same, X, counts: [valueOf(A, X), valueOf(B, X)], values };
  }
  if (G.kind === 'counter') {
    const [A, B] = nums;
    const x = his.x;
    const L = valueOf(A, x);
    const R = valueOf(B, x);
    const right = [his.l === L, his.r === R];
    const refuted = L !== R;
    return {
      ok: right[0] && right[1] && refuted,
      open: right[0] && right[1] && !refuted,
      right,
      refuted,
      X: x,
      L,
      R,
      values: [x, his.l, his.r],
    };
  }
  const [k, X] = nums;
  if (G.kind === 'rows') {
    const [a, b] = rowsForm(k);
    const ok = his.a === a && his.b === b;
    const x = firstX(X, (v) => ok || his.a * v + his.b !== rowsCount(k, v));
    return { ok, X: x, mine: his.a * x + his.b, count: rowsCount(k, x), values: [his.a, his.b] };
  }
  const ok = his.c === (k - 1) / 2;
  return { ok, X, mine: k * (X + his.c), count: rowsCount(k, X), values: [his.c] };
}

/**
 * THE FILM of a launch: the frames the scene shows one after the other.
 *   { card: 'A' | 'B' | null, step: −1 (the start) | i, bench: [trays, pots] | null, lines: [[trays, pots], …] | null,
 *     opened: X | null, chip: { A?, B? } }
 */
export function playOf(G, nums, his, o) {
  const frames = [];
  const slip = (card, steps, x, chip) => {
    const states = statesOf(steps);
    states.forEach(([a, b], i) =>
      frames.push({
        card,
        step: i - 1,
        bench: x === null ? [a, b] : [0, a * x + b],
        lines: null,
        opened: x,
        chip: { ...chip },
      }),
    );
    const [a, b] = states.at(-1);
    return x === null ? linT(a, b) : String(a * x + b);
  };
  if (G.kind === 'hold') {
    slip('A', nums[0], o.ok ? null : o.X, {});
    return frames;
  }
  if (G.kind === 'twin' || G.kind === 'counter') {
    // closed trays when everything he announced holds, or when only his word is off for two equal forms
    const closed = G.kind === 'twin' && (o.ok || (o.why === 'word' && o.same));
    const x = closed ? null : o.X;
    const only = G.kind === 'twin' && o.why === 'form' ? o.card : null;
    const chip = {};
    for (const [card, steps] of [
      ['A', nums[0]],
      ['B', nums[1]],
    ]) {
      if (only && only !== card) continue;
      chip[card] = slip(card, steps, x, chip);
    }
    frames.push({ ...frames.at(-1), chip: { ...chip } });
    return frames;
  }
  const [k] = nums;
  const x = o.ok ? null : o.X;
  const follow = Array.from({ length: k }, (_, i) => (x === null ? [1, i] : [0, x + i]));
  // the rows come one after the other
  follow.forEach((_, i) =>
    frames.push({ card: null, step: i, bench: null, lines: follow.slice(0, i + 1), opened: x, chip: {} }),
  );
  if (G.kind === 'rows') {
    const [a, b] = rowsForm(k);
    frames.push({ card: null, step: k, bench: x === null ? [a, b] : [0, o.count], lines: null, opened: x, chip: {} });
    return frames;
  }
  // planted again as k equal rows of n + HIS c
  const even = Array.from({ length: k }, () => (x === null ? [1, his.c] : [0, x + his.c]));
  frames.push({ card: null, step: k, bench: null, lines: even, opened: x, chip: {} });
  return frames;
}

/** « Démo ▸ »: the handles that win the question. */
export function winOf(G, nums) {
  if (G.kind === 'hold') {
    const [a, b] = formOf(nums[0]);
    return { a, b };
  }
  if (G.kind === 'twin') {
    const [a1, b1] = formOf(nums[0]);
    const [a2, b2] = formOf(nums[1]);
    return { a1, b1, a2, b2, v: a1 === a2 && b1 === b2 ? 0 : 1 };
  }
  if (G.kind === 'counter') {
    for (let x = 0; x <= 9; x += 1) {
      const L = valueOf(nums[0], x);
      const R = valueOf(nums[1], x);
      if (L !== R) return { x, l: L, r: R };
    }
    return { x: 0, l: 0, r: 0 };
  }
  if (G.kind === 'rows') {
    const [a, b] = rowsForm(nums[0]);
    return { a, b };
  }
  return { c: (nums[0] - 1) / 2 };
}

/** The formula line, on top, with HIS numbers. */
export function askTex(G, nums, his) {
  if (G.kind === 'hold') return `\\text{la fiche donne}\\quad ${his.a}x + ${his.b}\\;?`;
  if (G.kind === 'twin')
    return `\\text{${WHO.A}${NB}:}\\; ${his.a1}x + ${his.b1} \\qquad \\text{${WHO.B}${NB}:}\\; ${his.a2}x + ${his.b2}`;
  if (G.kind === 'counter')
    return `x = ${his.x}\\text{${NB}:}\\quad \\text{${WHO.A}}\\; ${his.l} \\qquad \\text{${WHO.B}}\\; ${his.r}`;
  if (G.kind === 'rows') return `${rowsLine(nums[0])} = ${his.a}n + ${his.b}\\;?`;
  return `${rowsLine(nums[0])} = ${nums[0]}(n + ${his.c})\\;?`;
}
/** A slip and its reduced form: « 2(x + 3) = 2x + 6 » — or the form alone when the slip writes it already. */
const proved = (steps) => {
  const e = exprTex(steps);
  const f = linT(...formOf(steps));
  return e === f ? f : `${e} = ${f}`;
};
/** The formula line once the launch is played. */
export function holdTex(G, nums, o, his) {
  if (G.kind === 'counter')
    return `x = ${o.X}\\text{${NB}:}\\quad ${his.l} ${his.l === his.r ? '=' : '\\neq'} ${his.r}`;
  if (G.kind === 'twin') {
    if (o.ok || (o.why === 'word' && o.same)) return `${proved(nums[0])} \\qquad ${proved(nums[1])}`;
    if (o.why === 'word') return `x = ${o.X}\\text{${NB}:}\\quad ${o.counts[0]} \\neq ${o.counts[1]}`;
  }
  if (!o.ok) return `${letterOf(G.kind)} = ${o.X}\\text{${NB}:}\\quad ${o.mine} \\neq ${o.count}`;
  if (G.kind === 'hold') return proved(nums[0]);
  const [k] = nums;
  const [a, b] = rowsForm(k);
  return G.kind === 'rows'
    ? `${rowsLine(k)} = ${lin('n', a, b)}`
    : `${rowsLine(k)} = ${lin('n', a, b)} = ${k}(n + ${his.c})`;
}
/** A row of his table. */
export function rowTex(G, nums, o, his) {
  if (G.kind === 'counter' || !o.ok) return holdTex(G, nums, o, his);
  if (G.kind === 'twin') return `${linT(his.a1, his.b1)} ${o.same ? '=' : '\\neq'} ${linT(his.a2, his.b2)}`;
  if (G.kind === 'hold') return holdTex(G, nums, o, his);
  // the rows: the table is narrow, the sum is on the formula line
  const [a, b] = rowsForm(nums[0]);
  return G.kind === 'rows' ? lin('n', a, b) : `${lin('n', a, b)} = ${nums[0]}(n + ${his.c})`;
}

/** What Zéro says of a launch. A miss says what a tray counts against HIS number, never the answer. */
export function runWords(G, nums, o) {
  const opened = `On ouvre une barquette${NB}: $${letterOf(G.kind)} = ${o.X}$`;
  if (G.kind === 'counter') {
    if (o.ok)
      return `Pour $x = ${o.X}$, une fiche donne $${o.L}$ plants et l’autre $${o.R}$. Un seul contre-exemple suffit${NB}: «${NB}toujours pareil${NB}» ne tient pas.`;
    if (o.open)
      return `Pour $x = ${o.X}$, les deux fiches donnent $${o.L}$. Un exemple qui marche ne prouve rien${NB}: cherche une autre barquette.`;
    const which =
      !o.right[0] && !o.right[1]
        ? 'aucune des deux fiches ne donne ton nombre'
        : `la fiche ${OF[o.right[0] ? 'B' : 'A']} ne donne pas ton nombre`;
    return `Pour $x = ${o.X}$, ${which}. Fais chaque étape dans l’ordre, sur tout le résultat.`;
  }
  if (G.kind === 'twin') {
    if (o.ok)
      return o.same
        ? `Les deux fiches arrivent à la même écriture, $${linT(...formOf(nums[0]))}$${NB}: elles donnent le même nombre pour n’importe quelle barquette. C’est prouvé.`
        : `Les deux écritures sont différentes${NB}: $${linT(...formOf(nums[0]))}$ et $${linT(...formOf(nums[1]))}$. Les deux fiches ne donnent pas toujours le même nombre.`;
    if (o.why === 'form')
      return `${opened}. La fiche ${OF[o.card]} donne $${o.count}$ plants${NN}; ton annonce pour elle en compte $${o.mine}$.`;
    return o.same
      ? `Tes deux écritures sont les mêmes${NB}: pour n’importe quelle barquette, les deux fiches donnent le même nombre.`
      : `${opened}. Une fiche donne $${o.counts[0]}$ plants, l’autre $${o.counts[1]}$${NB}: elles ne donnent pas toujours le même nombre.`;
  }
  if (G.kind === 'hold') {
    if (!o.ok)
      return `${opened}. La fiche donne $${o.count}$ plants${NN}; ton annonce en compte $${o.mine}$. Une seule barquette suffit${NB}: ce n’est pas ce que porte l’établi.`;
    const [a, b] = formOf(nums[0]);
    const spread = nums[0].some(([op], i) => op === 'times' && i > 0);
    return `L’établi porte ${traysWord(a)} et ${potsWord(b)}, comme tu l’annonçais${NB}: $${proved(nums[0])}$. ${spread ? 'Multiplier agit sur tout l’établi, les pots aussi.' : 'Chaque étape agit sur tout ce qui est déjà là.'}`;
  }
  const [k] = nums;
  const [a, b] = rowsForm(k);
  if (G.kind === 'rows')
    return o.ok
      ? `Chaque rangée a sa barquette de $n$ plants${NB}: ${traysWord(a)} et ${potsWord(b)}. La somme vaut $${lin('n', a, b)}$ pour n’importe quel entier $n$.`
      : `${opened}. Les rangées comptent $${o.count}$ plants${NN}; ton annonce en compte $${o.mine}$.`;
  const c = (k - 1) / 2;
  return o.ok
    ? `Les rangées longues donnent leurs pots aux courtes${NB}: $${k}$ rangées égales de $n + ${c}$ plants. La somme vaut $${k}(n + ${c})$${NB}: toujours un multiple de $${k}$.`
    : `${opened}. Les rangées comptent $${o.count}$ plants${NN}; $${k}$ rangées égales comme tu les annonces en compteraient $${o.mine}$.`;
}

export function addRow(rows, row) {
  const next = [...rows, row];
  return next.length > 7 ? next.slice(next.length - 7) : next;
}
export const nextIndex = (pool, i) => (i + 1) % pool.length;

const fail = (why) => {
  throw new Error(`recipe: ${why}`);
};
function checkSteps(steps, where) {
  if (!Array.isArray(steps) || steps.length < 1 || steps.length > 3) fail(`${where}: a slip has one to three steps`);
  for (const s of steps) {
    if (!['plus', 'minus', 'times'].includes(s?.[0])) fail(`${where}: a step is plus, minus or times (${s})`);
    if (!whole(s[1], s[0] === 'times' ? 2 : 1, s[0] === 'times' ? 5 : 9)) fail(`${where}: a step's number (${s})`);
  }
  for (const [a, b] of statesOf(steps))
    if (a > 6 || b < 0 || b > 30) fail(`${where}: the bench holds 6 trays and 0 to 30 pots at most (${a}, ${b})`);
}
export function checkRecipe(spec) {
  if (!spec?.goals?.length) fail('a greenhouse has goals');
  const S = { host: 'Chloé, à la serre', ...spec };
  S.goals.forEach((G, g) => {
    if (!HANDLES[G.kind]) fail(`goal ${g}: kind « ${G.kind} »`);
    if (G.battery !== undefined && !whole(G.battery, 1, 8))
      fail(`goal ${g}: a battery has 1 to 8 cells (${G.battery})`);
    if (!G.pool?.length) fail(`goal ${g}: a pool`);
    if (G.once && G.pool.length < 2) fail(`goal ${g}: a one-launch goal deals other numbers after a miss`);
    if (new Set(G.pool.map((n) => JSON.stringify(n))).size !== G.pool.length)
      fail(`goal ${g}: a question is dealt once`);
    G.pool.forEach((n, i) => {
      const where = `goal ${g}, question ${i}`;
      if (G.kind === 'hold') {
        if (n.length !== 2) fail(`${where}: [STEPS, X]`);
        checkSteps(n[0], where);
        if (!whole(n[1], 2, 6)) fail(`${where}: a tray of 2 to 6 seedlings (${n[1]})`);
        return;
      }
      if (G.kind === 'twin' || G.kind === 'counter') {
        if (n.length !== (G.kind === 'twin' ? 3 : 2)) fail(`${where}: two slips${G.kind === 'twin' ? ' and X' : ''}`);
        checkSteps(n[0], where);
        checkSteps(n[1], where);
        if (JSON.stringify(n[0]) === JSON.stringify(n[1])) fail(`${where}: two different slips`);
        if (G.kind === 'twin') {
          if (!whole(n[2], 2, 6)) fail(`${where}: a tray of 2 to 6 seedlings (${n[2]})`);
          return;
        }
        if (String(formOf(n[0])) === String(formOf(n[1])))
          fail(`${where}: the claim is wrong — two slips that always agree cannot be refuted`);
        const agree = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].filter((x) => valueOf(n[0], x) === valueOf(n[1], x));
        if (agree.length !== 1) fail(`${where}: the two slips agree for exactly one tray from 0 to 9 (${agree})`);
        if (valueOf(n[0], 9) > 200 || valueOf(n[1], 9) > 200) fail(`${where}: numbers he can announce`);
        return;
      }
      if (n.length !== 2 || !whole(n[0], 2, 5) || !whole(n[1], 2, 6)) fail(`${where}: [k, X], 2 to 5 rows (${n})`);
      if (G.kind === 'equal' && n[0] % 2 === 0) fail(`${where}: an odd number of rows shares equally (${n})`);
    });
  });
  return S;
}
