/**
 * « LE GRAND ZOOM » — THE RULES of the flat world `grand-zoom` (GAME_WORLD.md « The great zoom »). PURE (tested by
 * `rules.test.js`): where each step stands on the climb, and the exact mathematics of the world's machines. The engine
 * (`engine.js`) draws and plays what is computed here; a lesson's yard names its machines with DATA only.
 *
 * The world is a tall column: the road is the ALTITUDE (px), 600 px = one power of ten on the ruler. Zéro climbs on a
 * jetpack — his head leads (owner, 2026-12-02: « the robot will be in the top, the first one who touched the answer »).
 */

export const DEC = 600; // one power of ten on the ruler
export const E0 = -4; // the exponent at altitude 0: a grain of pollen, 10⁻⁴ m
export const LANES = [-300, 0, 300]; // the three portals of a warm-up question, around the middle of the column
export const HEAD = 104; // Zéro's head is this far above his altitude: it is what reaches an answer first
const QSEG = 1120; // the warm-up's stretch for one question (room for its second question, halfway to the next)…
const QGATE = 620; // …and where its three portals stand in it
const QSECOND = 560; // …and, this far above them, the portals of its SECOND question (asked after a miss only)
const VPER = 2; // the lanterns between two steps: two quick questions…
const VSEG = 780; // …one stretch each…
const VOBJ = [300, 500, 700]; // …its three lanterns hung at these heights
const VSIDES = [
  [-300, 300, -300],
  [300, -300, 300],
];

/** The stars of a step from its misses: none → 3, one or two → 2, more → 1. */
export const starsFor = (miss) => (miss === 0 ? 3 : miss <= 2 ? 2 : 1);

/** The exponent of the ruler at an altitude. */
export const exponentAt = (h) => Math.floor(E0 + h / DEC);

/**
 * Where everything stands, from the lesson's steps — EVERY place is fixed here: in this world nothing moves but Zéro.
 *   steps[i] = { wall, quiz?: { from, gates: [h…], second: [h…] }, after?, volley?: [[{ h, x }…]…] }
 * `second`: where the portals of a question's second question hang (one other question on the same idea, after a miss):
 * above its own portals, below the next question's.
 * `wall`: the altitude where Zéro is stopped while the step is not done (a quiz has none of its own: its road ends
 * there); `after` (after a machine): where the lanterns of the way to the next step begin; `end`: the top.
 */
export function layout(steps, { volley = false } = {}) {
  const out = [];
  let c = 0;
  const lanterns = (i, lead) => {
    if (i >= steps.length - 1) return;
    out[i].after = c + lead;
    if (!volley) return;
    const from = c + lead + 60;
    out[i].volley = Array.from({ length: VPER }, (_, k) =>
      VOBJ.map((d, j) => ({ h: from + k * VSEG + d, x: VSIDES[(i + k) % 2][j] })),
    );
    c = from + VPER * VSEG;
  };
  steps.forEach((s, i) => {
    if (s.quiz) {
      const from = c + 260;
      const n = s.quiz.items.length;
      const gates = Array.from({ length: n }, (_, k) => from + k * QSEG + QGATE);
      // the road runs past the last question's second portals
      const top = gates.at(-1) + QSECOND + 180;
      out.push({ wall: top, quiz: { from, gates, second: gates.map((h) => h + QSECOND) } });
      c = top + 80;
      return;
    }
    out.push({ wall: c + 460 });
    c += 460 + 220;
    // the lanterns hang after a MACHINE only: the way to what he has just learnt to use
    if (s.machine) lanterns(i, 40);
  });
  return { steps: out, end: c + 420 };
}

// ───────────────────────── numbers as the student reads them ─────────────────────────

const round = (n, p = 9) => Math.round(n * 10 ** p) / 10 ** p;
const plainNum = (n) => {
  const s = Math.abs(round(n, 12)).toFixed(12);
  return s.replace(/0+$/, '').replace(/\.$/, '');
};
/** A number in TeX, the French way: a comma, thin spaces by groups of three. */
export function frTex(n) {
  const [a, b] = plainNum(n).split('.');
  const whole = a.replace(/\B(?=(\d{3})+$)/g, '\\,');
  return `${n < 0 ? '-' : ''}${whole}${b ? `{,}${b.replace(/(\d{3})(?=\d)/g, '$1\\,')}` : ''}`;
}
/** The same in plain text (a chest screen, an aria label). */
export const frText = (n) => `${n < 0 ? '−' : ''}${plainNum(n).replace('.', ',')}`;

// ───────────────────────── « Le treuil »: wheels × a and ÷ a ─────────────────────────

const prod = (a, k) => Array(k).fill(a).join(' \\times ');
/** What is on the two rows of wheels, as TeX: a quotient, an inverse, a product, or 1. */
export const wheelsTex = (a, top, bottom) =>
  top && bottom
    ? `\\dfrac{${prod(a, top)}}{${prod(a, bottom)}}`
    : bottom
      ? `\\dfrac{1}{${prod(a, bottom)}}`
      : top
        ? prod(a, top)
        : '1';
/** The value of aᵉ as TeX: a whole number, or a fraction (and its decimal writing for a power of ten). */
export const powerTex = (a, e) =>
  e >= 0 ? frTex(a ** e) : `\\dfrac{1}{${frTex(a ** -e)}}${a === 10 ? ` = ${frTex(10 ** e)}` : ''}`;

/**
 * A level of the winch: `m` wheels « × a » and `n` wheels « ÷ a » (`prod`: shown first as the product aᵐ × a⁻ⁿ, to
 * unfold). Returns the level with its exponent `e`, the floors the cabin can reach and the expression he starts from.
 * Throws when the level cannot be played: the wheels must fit the plate and the cabin must stay on the floors.
 */
export function winchOf(level) {
  const { a, m, n } = level;
  const e = m - n;
  const ok = [a, m, n].every(Number.isInteger) && a >= 2 && m >= 0 && n >= 0 && m <= 6 && n <= 6 && m + n >= 2;
  if (!ok || Math.abs(e) > 3 || e === 0) throw new Error(`grand-zoom: the winch cannot play ${JSON.stringify(level)}`);
  // both sides of 1, as far as the arrival: the floor of the sign mistake is there too
  const high = Math.max(2, Math.abs(e));
  const low = -high;
  const floors = [];
  for (let k = high; k >= low; k--) floors.push(k);
  return {
    ...level,
    e,
    floors,
    first: level.prod ? `${a}^{${m}} \\times ${a}^{-${n}}` : wheelsTex(a, m, n),
  };
}

/**
 * A question of the rule counter: too many factors to draw, the exponents are counted. `op`: 'prod' aᵐ × aⁿ,
 * 'quot' aᵐ ÷ aⁿ, 'pow' (aᵐ)ⁿ. Returns it with its exponent `e`, its TeX and the reason in words.
 */
export function ruleOf(item) {
  const { a, m, n, op } = item;
  if (![a, m, n].every(Number.isInteger) || !['prod', 'quot', 'pow'].includes(op))
    throw new Error(`grand-zoom: the counter cannot play ${JSON.stringify(item)}`);
  const e = op === 'prod' ? m + n : op === 'quot' ? m - n : m * n;
  const p = (k) => `${a}^{${k}}`;
  const texOf =
    op === 'prod' ? `${p(m)} \\times ${p(n)}` : op === 'quot' ? `\\dfrac{${p(m)}}{${p(n)}}` : `(${p(m)})^{${n}}`;
  const sum = `${m} ${n < 0 ? '-' : '+'} ${Math.abs(n)}`;
  const dif = `${m} ${n < 0 ? '+' : '-'} ${Math.abs(n)}`;
  const why =
    op === 'prod'
      ? `On compte les facteurs : $${sum} = ${e}$.`
      : op === 'quot'
        ? `Les facteurs du bas défont ceux du haut : $${dif} = ${e}$.`
        : `$${n}$ paquets de $${m}$ facteurs : $${m} \\times ${n} = ${e}$.`;
  return { ...item, e, tex: texOf, why };
}

// ───────────────────────── « Le phare »: a beam of a × 10ⁿ ─────────────────────────

/**
 * A target of the beam: `a × 10ᵉ` in `unit`, with 1 ⩽ a < 10. Returns it with its value, and the track of powers of ten
 * (`lo` … `hi`) on which the beam is drawn. Throws when `a` is not a mantissa.
 */
export function beamOf(target) {
  const { a, e } = target;
  if (!(a >= 1 && a < 10) || !Number.isInteger(e)) throw new Error(`grand-zoom: ${a} × 10^${e} is not scientific`);
  return { ...target, value: round(a * 10 ** e, 12), lo: e - 3, hi: e + 3, start: e < 0 ? e + 3 : e - 3 };
}
/** What the beam is worth with exponent `n`. */
export const beamValue = (a, n) => round(a * 10 ** n, 12);

/**
 * A product or a quotient of two numbers in scientific notation: `(a × 10ᵐ) × (b × 10ⁿ)` or `… ÷ …` (`op`: 'prod' |
 * 'quot'). Returns the raw result `rawC × 10^rawE` (the mantissas and the powers treated apart) and the scientific one
 * `c × 10ᵉ` — they differ when the raw mantissa is not between 1 and 10. Throws on a mantissa that is not one, or on a
 * result that is not a short decimal.
 */
export function sciOf(item) {
  const { a, m, b, n, op } = item;
  const mant = (v) => v >= 1 && v < 10;
  if (!mant(a) || !mant(b) || ![m, n].every(Number.isInteger) || !['prod', 'quot'].includes(op))
    throw new Error(`grand-zoom: not two numbers in scientific notation: ${JSON.stringify(item)}`);
  const rawC = round(op === 'prod' ? a * b : a / b, 6);
  const rawE = op === 'prod' ? m + n : m - n;
  const shift = rawC >= 10 ? 1 : rawC < 1 ? -1 : 0;
  const c = round(rawC / 10 ** shift, 6);
  if (String(c).replace('.', '').length > 3) throw new Error(`grand-zoom: ${c} is not a short mantissa`);
  const one = (v, k) => `${frTex(v)} \\times 10^{${k}}`;
  return {
    ...item,
    rawC,
    rawE,
    c,
    e: rawE + shift,
    tex: op === 'prod' ? `(${one(a, m)}) \\times (${one(b, n)})` : `\\dfrac{${one(a, m)}}{${one(b, n)}}`,
  };
}

// ───────────────────────── « Le câble »: the two squares, then the ruler that zooms ─────────────────────────

/**
 * A cable between two platforms `dx` across and `dy` up. Returns its square `A2`, its exact length `root`, the best
 * length to the tenth (`tenth`), the other neighbouring tenth (`other`) and a length to the hundredth (`hundredth`).
 * Throws when the square is a perfect square: the lesson is about a root that no decimal reaches.
 */
export function cableOf({ dx = 0, dy = 0, area = null }) {
  // `area`: no triangle — the side of a square whose area is given
  const A2 = area ?? dx * dx + dy * dy;
  const root = Math.sqrt(A2);
  if (Number.isInteger(root)) throw new Error(`grand-zoom: √${A2} is whole — the cable needs a root that is not`);
  const tenth = round(Math.round(root * 10) / 10, 1);
  const below = round(Math.floor(root * 10) / 10, 1);
  const above = round(Math.ceil(root * 10) / 10, 1);
  return {
    dx,
    dy,
    area,
    A2,
    root,
    tenth,
    other: tenth === below ? above : below,
    hundredth: round(Math.floor(root * 100) / 100, 2),
  };
}
/** The words of each precision a problem may ask for. */
export const ASKS = {
  exact: 'la valeur exacte',
  unit: 'la valeur approchée à l’unité près',
  tenth: 'la valeur approchée au dixième près',
  hundredth: 'la valeur approchée au centième près',
};
/**
 * WHAT A PROBLEM ASKS OF A ROOT (`cableOf`'s result `d`), and the three lengths offered: `ask` is 'exact' | 'unit' |
 * 'tenth' | 'hundredth'. Returns `{ ask, right, options, kindOf }` — an option is the string 'exact' (√A2 itself) or a
 * number; `kindOf(option)` says what is wrong with it: 'right' | 'exact' (the exact value where an approximation is
 * asked) | 'approx' (an approximation where the exact value is asked) | 'far' (the right precision, not the nearest) |
 * 'precision' (another precision). Throws when two of the three options are the same number.
 */
export function cutOf(d, ask = 'tenth') {
  if (!ASKS[ask]) throw new Error(`grand-zoom: unknown precision « ${ask} »`);
  const near = (p) => round(Math.round(d.root * 10 ** p) / 10 ** p, p);
  const far = (p) => {
    const lo = round(Math.floor(d.root * 10 ** p) / 10 ** p, p);
    return near(p) === lo ? round(Math.ceil(d.root * 10 ** p) / 10 ** p, p) : lo;
  };
  const P = { unit: 0, tenth: 1, hundredth: 2 };
  const [right, options] =
    ask === 'exact'
      ? ['exact', ['exact', near(1), near(2)]]
      : ask === 'tenth'
        ? [d.tenth, [d.tenth, d.other, d.hundredth]]
        : [near(P[ask]), [near(P[ask]), far(P[ask]), near(1)]];
  if (new Set(options).size !== 3) throw new Error(`grand-zoom: √${d.A2} « ${ask} » gives twice the same length`);
  const kindOf = (o) =>
    o === right
      ? 'right'
      : o === 'exact'
        ? 'exact'
        : ask === 'exact'
          ? 'approx'
          : ask !== 'tenth' && o === far(P[ask])
            ? 'far'
            : ask === 'tenth' && o === d.other
              ? 'far'
              : 'precision';
  return { ask, right, options, kindOf };
}
/** The eleven ticks of the zooming ruler from `lo`, by `step`. */
export const ticksOf = (lo, step) => Array.from({ length: 11 }, (_, i) => round(lo + i * step, 2));
/** A number's square, exact to four decimals (the ruler's lower row). */
export const squareOf = (t) => round(t * t, 4);
/** In which interval of the ruler does the square pass through `A2`? −1 when in none. */
export const intervalOf = (ticks, A2) =>
  ticks.findIndex((t, i) => i < 10 && squareOf(t) < A2 && A2 < squareOf(ticks[i + 1]));
