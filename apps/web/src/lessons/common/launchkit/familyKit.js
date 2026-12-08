/**
 * « L’échauffement » — the small pieces every question family draws with (`families.js`, `familiesAlgebra.js`,
 * `familiesFunctions.js`), PURE: a seeded `rand` in, numbers and tokens out.
 */
export const gcdOf = (x, y) => (y === 0 ? x : gcdOf(y, x % y));
/** A whole number from lo to hi, both included. */
export const int = (rand, lo, hi) => lo + Math.floor(rand() * (hi - lo + 1));
export const pick = (rand, list) => list[Math.floor(rand() * list.length)];
export const shuffle = (rand, list) => {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
/** A box of a « write » question: its slot, its label (read by a screen reader, shown under the box), its width. */
export const S = (slot, label, w) => ({ slot, label, w });
/** « 2, 3 et 5 » (a list said in French). */
export const andList = (xs) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} et ${xs.at(-1)}`);
/** Draw again (at most `tries` times) while `bad(value)` holds — the last draw is returned whatever it is. */
export const drawUntil = (make, ok, tries = 200) => {
  let v = make();
  for (let i = 0; i < tries && !ok(v); i += 1) v = make();
  return v;
};
/** The two boxes of a sort, « yes » first. */
export const bins = (yes, no) => [
  { id: 'yes', label: yes },
  { id: 'no', label: no },
];
const num = (x) => (x === '' || x == null ? NaN : Number(x));
/**
 * Right or not for a « write » question whose operation is `op` (`familiesAlgebra.js › ALGEBRA_OPS`,
 * `familiesFunctions.js › FUNCTION_OPS`): every box is re-computed by `op.slots(calc)`; the two boxes of ONE fraction
 * (`op.frac`) are right when the fraction is EQUAL to the value; when every box is filled and the answer is wrong,
 * `op.slip` names the mistake it shows (or null).
 */
export function gradeOp(op, c, answer) {
  const want = op.slots(c);
  const a = Object.fromEntries(Object.keys(want).map((k) => [k, num(answer?.[k])]));
  if (op.frac) {
    const [t, b] = op.frac;
    const rest = Object.keys(want).filter((k) => k !== t && k !== b);
    if (a[b] > 0 && a[t] * want[b] === a[b] * want[t] && rest.every((k) => a[k] === want[k]))
      return { correct: true, mistake: null };
  } else if (Object.keys(want).every((k) => a[k] === want[k])) return { correct: true, mistake: null };
  if (!Object.values(a).every(Number.isFinite)) return { correct: false, mistake: null };
  return { correct: false, mistake: op.slip?.(c, a) ?? null };
}
/** A shape of three cards with at least one to accept and one to refuse, cards drawn by `make(kind, id)`, all different. */
export function cardsOf(rand, shapes, make) {
  const kinds = shuffle(rand, pick(rand, shapes));
  const cards = [];
  for (const kind of kinds) {
    const id = `c${cards.length + 1}`;
    const card = drawUntil(
      () => make(kind, id),
      (c) => !cards.some((o) => o.text === c.text),
      60,
    );
    cards.push(card);
  }
  return cards;
}
