/**
 * THE SCENE KIND `jug` — ITS PURE PART (tested by `jug.test.js`). THE JUICE BAR of a school fête (nothing is sold):
 * a big graduated tank of juice. A quantity is a LEVEL he sees; an operation on fractions is something done to the
 * juice — two quantities poured together, a part served, a fraction OF what is there, glasses filled.
 *
 * A place of kind `jug` (`place.scene`):   { kind: 'jug', host?, goals: [GOAL, …] }
 * GOALS, played in order (every pool item is an array of whole numbers and words; fractions are a, b → a/b):
 *   { kind: 'op', pool: [[type, a, b, c, d], …] }      an order read out by the host; he chooses the OPERATION
 *       (+ − × ÷) that tells it, the bar plays HIS calculation. `type`: 'sum' (a/b L and c/d L together), 'left'
 *       (a/b L, c/d L served), 'of' (the a/b OF c/d L), 'times' (how many glasses of c/d L in a/b L).
 *   { kind: 'serve', pool: [[a, b, c, d], …] }         the tank is full: he serves a/b of the tank, then c/d of WHAT
 *       IS LEFT — he cuts what is there in equal parts and takes some. A wrong part is no miss: he pours again.
 *   { kind: 'rest', pool: [[a, b, c, d], …] }          the same two servings, announced: which fraction of the tank
 *       is left? His flag is set on the tank, then the bar serves. The fraction must be irreducible.
 *   { kind: 'litres', pool: [[a, b, c, d, Q], …] }     the tank holds Q litres: how many litres are left?
 *   { kind: 'calc', pool: [[a, b, o1, c, d, o2, e, f, brackets?], …] }   a recipe: a/b o1 c/d o2 e/f litres (o: 0 +,
 *       1 −, 2 ×, 3 ÷; `brackets` 1 puts the first two in brackets). He TAPS, in the recipe's own written line, the
 *       sign he does first (`first`: 1 or 2); the bar does that operation and writes HIS next line under the recipe
 *       (`lineBy`). He then announces the result, irreducible; the pitcher is filled to HIS result, beside the
 *       recipe's mark.
 * `once: true`: ONE launch; `evidence(nums)` then builds the claim of that first try.
 * `checkJug(spec)` THROWS on data the scene cannot play.
 */
import { add, compute, div, eq, exprT, F, fracT, gcd, legal, mul, sub, valueOf } from '../../vault/math';

const NB = ' ';

export const HANDLES = {
  op: ['op'],
  serve: ['d', 'n'],
  rest: ['p', 'q'],
  litres: ['y'],
  calc: ['first', 'p', 'q'],
};
/** What he can set. `op` and `first` start unchosen (−1, 0): he must choose before a launch. */
export const RANGE = { op: [0, 3], d: [1, 12], n: [0, 12], p: [0, 99], q: [1, 99], y: [0, 999], first: [1, 2] };
/** The four operations, as he reads them and as TeX. */
export const SIGNS = ['+', '−', '×', '÷'];
export const SIGN_TEX = ['+', '-', '\\times', '\\div'];
const APPLY = [add, sub, mul, div];
/** The operation that tells each kind of order. */
export const TYPES = { sum: 0, left: 1, of: 2, times: 3 };
/** The pitcher of the orders and of the recipes holds 2 L; the tank of the servings is ONE whole. */
export const CAP = { op: 2, calc: 2, serve: 1, rest: 1, litres: 1 };
/** The most glasses the counter shows. */
export const GLASSES = 8;

const small = (f) => fracT(f, true);
const unchosen = (G, his) => (G.kind === 'op' && his.op < 0) || (G.kind === 'calc' && his.first === 0);
/** A launch needs a choice first: an operation, or which operation comes first. */
export const mustChoose = unchosen;

/** The two fractions of an order or of two servings. */
export function fractionsOf(G, nums) {
  const n = G.kind === 'op' ? nums.slice(1) : nums;
  return [F(n[0], n[1]), F(n[2], n[3])];
}
/** What is left of the tank after the first serving, and after both. */
export function leftOf(nums) {
  const [A, B] = [F(nums[0], nums[1]), F(nums[2], nums[3])];
  const first = sub(F(1), A);
  const second = mul(B, first); // the second serving, as a fraction of the WHOLE tank
  return { A, B, first, second, left: sub(first, second) };
}
/** A recipe as tokens (`vault/math.js`): fractions, signs, brackets. */
export function tokensOf(nums) {
  const [a, b, o1, c, d, o2, e, f, brackets] = nums;
  const t = [F(a, b), SIGNS[o1], F(c, d), SIGNS[o2], F(e, f)];
  return brackets ? ['(', t[0], t[1], t[2], ')', t[3], t[4]] : t;
}
/** Which of the recipe's two operations is done first: 1 or 2. */
export function firstOf(nums) {
  const t = tokensOf(nums);
  const signs = t.map((x, i) => (typeof x === 'string' && SIGNS.includes(x) ? i : -1)).filter((i) => i >= 0);
  return legal(t, signs[0]) ? 1 : 2;
}
/**
 * HIS NEXT LINE: the recipe once operation `first` (1 or 2) is done — the two fractions it joins replaced by their
 * result, irreducible, the other term untouched. Against the brackets (the second sign of « (a o b) o c », which
 * `legal` refuses as a first step, so it is judged a wrong order) the bracket it cuts through is gone: « a o r ».
 */
export function lineBy(nums, first) {
  const [a, b, o1, c, d, o2, e, f] = nums;
  const [A, B, C] = [F(a, b), F(c, d), F(e, f)];
  return first === 1 ? [APPLY[o1](A, B), SIGNS[o2], C] : [A, SIGNS[o1], APPLY[o2](B, C)];
}
/** The recipe computed with operation `first` done first — the right way or his. */
export function recipeBy(nums, first) {
  const [a, b, o1, c, d, o2, e, f] = nums;
  const [A, B, C] = [F(a, b), F(c, d), F(e, f)];
  return first === 1 ? APPLY[o2](APPLY[o1](A, B), C) : APPLY[o1](A, APPLY[o2](B, C));
}

export function startHis(G) {
  if (G.kind === 'op') return { op: -1 };
  if (G.kind === 'serve') return { d: 1, n: 0 };
  if (G.kind === 'rest') return { p: 1, q: 1 };
  if (G.kind === 'litres') return { y: 0 };
  return { first: 0, p: 1, q: 1 };
}
export function setHandle(his, name, v) {
  const [lo, hi] = RANGE[name];
  let next = Math.max(lo, Math.min(hi, Math.round(v)));
  if (name === 'n') next = Math.min(next, his.d);
  if (next === his[name]) return his;
  const out = { ...his, [name]: next };
  if (name === 'd' && out.n > next) out.n = next; // he cannot take more parts than he cut
  return out;
}

/** What a launch plays. `step`: which serving of a `serve` goal is being poured (0 or 1). */
export function outcomeOf(G, nums, his, step = 0) {
  if (G.kind === 'op') {
    const [A, B] = fractionsOf(G, nums);
    const r = APPLY[his.op](A, B);
    return { ok: his.op === TYPES[nums[0]], o: his.op, A, B, r, type: nums[0] };
  }
  if (G.kind === 'serve') {
    const t = leftOf(nums);
    const mine = F(his.n, his.d);
    const from = step === 0 ? F(1) : t.first; // what is in the tank before this serving
    const part = mul(mine, from);
    return { ok: eq(mine, step === 0 ? t.A : t.B), step, mine, from, part, after: sub(from, part), ...t };
  }
  if (G.kind === 'rest') {
    const t = leftOf(nums);
    const equal = eq([his.p, his.q], t.left);
    const reduced = gcd(his.p, his.q) === 1;
    return { ok: equal && reduced, equal, reduced, mine: [his.p, his.q], ...t };
  }
  if (G.kind === 'litres') {
    const t = leftOf(nums);
    const right = mul(t.left, F(nums[4]));
    return { ok: right[1] === 1 && his.y === right[0], Q: nums[4], ...t };
  }
  const first = firstOf(nums);
  const value = compute(tokensOf(nums));
  const equal = eq([his.p, his.q], value);
  const reduced = gcd(his.p, his.q) === 1;
  return {
    ok: his.first === first && equal && reduced,
    order: his.first === first,
    equal,
    reduced,
    mine: [his.p, his.q],
    hisWay: his.first === first ? null : recipeBy(nums, his.first),
    value,
  };
}

/** « Démo ▸ »: the handles that win the goal (or its next step). */
export function winOf(G, nums, step = 0) {
  if (G.kind === 'op') return { op: TYPES[nums[0]] };
  const t = G.kind === 'calc' ? null : leftOf(nums);
  if (G.kind === 'serve') return step === 0 ? { d: t.A[1], n: t.A[0] } : { d: t.B[1], n: t.B[0] };
  if (G.kind === 'rest') return { p: t.left[0], q: t.left[1] };
  if (G.kind === 'litres') return { y: mul(t.left, F(nums[4]))[0] };
  const value = compute(tokensOf(nums));
  return { first: firstOf(nums), p: value[0], q: value[1] };
}

const raw = ([p, q]) => `\\dfrac{${p}}{${q}}`;
/** The formula line, on top, with HIS numbers. */
export function askTex(G, nums, his, step = 0) {
  if (G.kind === 'op') {
    const [A, B] = fractionsOf(G, nums);
    return `${fracT(A)} \\;${his.op < 0 ? '\\square' : SIGN_TEX[his.op]}\\; ${fracT(B)} = \\;?`;
  }
  if (G.kind === 'serve') return `${raw([his.n, his.d])} \\text{ ${step === 0 ? 'de la cuve' : 'de ce qui reste'}}`;
  if (G.kind === 'rest') return `\\text{il reste } ${raw([his.p, his.q])} \\text{ de la cuve}\\;?`;
  if (G.kind === 'litres') return `\\text{il reste } ${his.y} \\text{ L}\\;?`;
  return `${exprT(tokensOf(nums))} = ${raw([his.p, his.q])}\\;?`;
}
/** The formula line once a launch has been played to its end (null: it stays as it was). */
export function holdTex(G, nums, o) {
  if (G.kind === 'op') return `${fracT(o.A)} ${SIGN_TEX[o.o]} ${fracT(o.B)} = ${fracT(o.r)}`;
  if (!o.ok) return null;
  if (G.kind === 'serve')
    return o.step === 0
      ? `1 - ${fracT(o.A)} = ${fracT(o.first)}`
      : `${fracT(o.first)} - ${fracT(o.B)} \\times ${fracT(o.first)} = ${fracT(o.left)}`;
  if (G.kind === 'rest') return `${fracT(o.first)} - ${fracT(o.B)} \\times ${fracT(o.first)} = ${fracT(o.left)}`;
  if (G.kind === 'litres') return `${fracT(o.left)} \\times ${o.Q} = ${valueOf(o.left) * o.Q}`;
  return `${exprT(tokensOf(nums))} = ${fracT(o.value)}`;
}

/** Why an order is told by its operation. */
const WHY = {
  sum: `On réunit deux quantités${NB}: on additionne.`,
  left: `On retire une quantité${NB}: on soustrait.`,
  of: `On prend une fraction D’UNE quantité${NB}: on multiplie.`,
  times: `On cherche combien de fois une quantité tient dans une autre${NB}: on divise.`,
};
const NAMES = ['l’addition', 'la soustraction', 'la multiplication', 'la division'];

/** What Zéro says after a launch: HIS numbers and what the bar did, never the answer he missed. */
export function runWords(G, nums, o, his) {
  if (G.kind === 'op') {
    const calc = `$${small(o.A)} ${SIGN_TEX[o.o]} ${small(o.B)} = ${small(o.r)}$`;
    if (o.ok) return `${calc}. ${WHY[o.type]}`;
    if (o.r[0] < 0) return `Tu calcules ${calc}${NB}: on ne peut pas retirer plus qu’il n’y a. Relis la commande.`;
    return `Tu calcules ${calc}. Relis la commande${NB}: ce n’est pas ce qu’elle raconte.`;
  }
  if (G.kind === 'serve') {
    if (!o.ok)
      return `Tu as préparé $${small([his.n, his.d])}$ ${o.step === 0 ? 'de la cuve' : 'de ce qui reste'}${NB}: ce n’est pas la part commandée. Règle les parts, puis verse.`;
    return o.step === 0
      ? `Tu sers $${small(o.A)}$ de la cuve${NB}: il en reste $${small(o.first)}$.`
      : `Tu sers $${small(o.B)}$ de CE QUI RESTE${NB}: $${small(o.B)} \\times ${small(o.first)} = ${small(o.second)}$ de la cuve entière. Il reste $${small(o.left)}$ de la cuve.`;
  }
  if (G.kind === 'rest') {
    if (o.ok)
      return `Il reste bien $${small(o.left)}$ de la cuve${NB}: la deuxième part était prise sur ce qui restait.`;
    if (o.equal)
      return `C’est le bon niveau, mais ta fraction $\\frac{${his.p}}{${his.q}}$ n’est pas irréductible. Simplifie avant d’annoncer.`;
    return `Ton repère est à $\\frac{${his.p}}{${his.q}}$ de la cuve${NB}: le jus ne s’arrête pas là.`;
  }
  if (G.kind === 'litres')
    return o.ok
      ? `Il reste $${his.y}$${NB}L${NB}: $${small(o.left)}$ de $${o.Q}$${NB}L.`
      : `Tu annonces $${his.y}$${NB}L${NB}: le jus ne s’arrête pas à ton repère.`;
  const rule = nums[8]
    ? 'les parenthèses passent d’abord'
    : 'la multiplication et la division passent avant l’addition et la soustraction';
  if (!o.order) {
    // what HIS order made of the recipe — never which sign was the right one, never the recipe's value
    const did = `Tu commences par ${NAMES[nums[his.first === 1 ? 2 : 5]]}${NB}: la recette devient $${exprT(lineBy(nums, his.first)).replace(/\\dfrac/g, '\\frac')}$, soit $${small(o.hisWay)}$${NB}L`;
    return o.equal
      ? `${did}, pas les $\\frac{${his.p}}{${his.q}}$${NB}L que tu annonces.`
      : `${did}. Le pichet ne s’arrête pas au repère de la recette.`;
  }
  if (o.ok)
    return `$${exprT(tokensOf(nums)).replace(/\\dfrac/g, '\\frac')} = ${small(o.value)}$${NB}: ${rule}, et le résultat est irréductible.`;
  if (o.equal)
    return `$\\frac{${his.p}}{${his.q}}$${NB}L${NB}: c’est le bon niveau, mais ta fraction n’est pas irréductible. Simplifie avant d’annoncer.`;
  return `Tu annonces $\\frac{${his.p}}{${his.q}}$${NB}L${NB}: le pichet ne s’arrête pas au repère de la recette.`;
}

/** His rows, the last 6 (a row with the same `id` is replaced). */
export function addRow(rows, row) {
  const next = [...rows.filter((r) => r.id !== row.id), row];
  return next.length > 6 ? next.slice(next.length - 6) : next;
}
export const nextIndex = (pool, i) => (i + 1) % pool.length;

const fail = (why) => {
  throw new Error(`jug: ${why}`);
};
const whole = (v, lo, hi) => Number.isInteger(v) && v >= lo && v <= hi;
const frac = (a, b) => whole(a, 1, 99) && whole(b, 1, 12);

/** THROWS on data the scene cannot play. Returns the spec with its defaults. */
export function checkJug(spec) {
  if (!spec?.goals?.length) fail('a juice bar has goals');
  const S = { host: 'Inès, au bar', ...spec };
  S.goals.forEach((G, g) => {
    if (!HANDLES[G.kind]) fail(`goal ${g}: kind « ${G.kind} »`);
    if (G.battery !== undefined && !whole(G.battery, 1, 8))
      fail(`goal ${g}: a battery has 1 to 8 cells (${G.battery})`);
    if (!G.pool?.length) fail(`goal ${g}: a pool`);
    if (G.once && G.pool.length < 2) fail(`goal ${g}: a one-launch goal deals other numbers after a miss`);
    if (G.once && G.kind === 'serve') fail(`goal ${g}: a serving is not one launch`);
    G.pool.forEach((n) => {
      if (G.kind === 'op') {
        const [type, a, b, c, d] = n;
        if (n.length !== 5 || !(type in TYPES) || !frac(a, b) || !frac(c, d))
          fail(`goal ${g}: [type, a, b, c, d] (${n})`);
        const [A, B] = [F(a, b), F(c, d)];
        const r = APPLY[TYPES[type]](A, B);
        if (type === 'times' ? r[1] !== 1 || r[0] > GLASSES : r[0] <= 0 || valueOf(r) > CAP.op)
          fail(`goal ${g}: an order the pitcher can show (${n})`);
        if (valueOf(type === 'of' ? B : A) > CAP.op) fail(`goal ${g}: a quantity of at most ${CAP.op} L (${n})`);
        if (type === 'of' && valueOf(A) >= 1) fail(`goal ${g}: « the a/b of » takes a fraction under 1 (${n})`);
        return;
      }
      if (G.kind === 'calc') {
        const [a, b, o1, c, d, o2, e, f] = n;
        if (n.length < 8 || !frac(a, b) || !frac(c, d) || !frac(e, f) || !whole(o1, 0, 3) || !whole(o2, 0, 3))
          fail(`goal ${g}: [a, b, o1, c, d, o2, e, f] (${n})`);
        const v = compute(tokensOf(n));
        if (v[0] <= 0 || valueOf(v) > CAP.calc || v[1] > RANGE.q[1])
          fail(`goal ${g}: a recipe between 0 and ${CAP.calc} L (${n})`);
        const other = recipeBy(n, firstOf(n) === 1 ? 2 : 1);
        if (eq(other, v)) fail(`goal ${g}: a recipe whose order changes the result (${n})`);
        return;
      }
      const [a, b, c, d, Q] = n;
      if (n.length !== (G.kind === 'litres' ? 5 : 4) || !frac(a, b) || !frac(c, d) || a >= b || c >= d)
        fail(`goal ${g}: two fractions under 1 (${n})`);
      const t = leftOf(n);
      if (t.left[1] > RANGE.q[1]) fail(`goal ${g}: what is left is a fraction he can write (${n})`);
      if (G.kind === 'litres' && (!whole(Q, 2, 600) || mul(t.left, F(Q))[1] !== 1 || mul(t.first, F(Q))[1] !== 1))
        fail(`goal ${g}: whole litres after each serving (${n})`);
    });
    if (G.kind === 'op' && G.once && new Set(G.pool.map((n) => n[0])).size < 4)
      fail(`goal ${g}: a one-launch pool holds the four kinds of order`);
  });
  return S;
}
