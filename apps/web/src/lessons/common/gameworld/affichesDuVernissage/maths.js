/**
 * « Les affiches du vernissage » — the PURE arithmetic of an evolution in percent, in WHOLE numbers: a multiplier is
 * counted in hundredths (× 1,2 → 120), a chain of two in ten-thousandths, a width in tenths of a millimetre when a
 * chain needs it. No float ever decides a verdict (GAME_WORLD.md §0: the maths exact). Tested in
 * `affichesDuVernissage.test.js`.
 */

/** The multiplier of an evolution of t % (t signed), in hundredths: +20 → 120, −30 → 70. */
export const coefOf = (t) => 100 + t;
/** What an evolution of t % makes of n (exact when n × (100 + t) is a multiple of 100; else a decimal). */
export const afterOf = (n, t) => (n * (100 + t)) / 100;
/** Two evolutions in a row → their single multiplier, in TEN-THOUSANDTHS: (+20, −20) → 9600. */
export const chainOf = (t1, t2) => (100 + t1) * (100 + t2);
/** A multiplier in hundredths → its evolution in percent, signed: 135 → +35, 70 → −30. */
export const rateOf = (c100) => c100 - 100;
/** A typed multiplier (1,2) → hundredths (120), or null when it is not a whole number of hundredths. */
export const hundredthsOf = (v) => {
  if (v === null || !Number.isFinite(v)) return null;
  const n = Math.round(v * 100);
  return Math.abs(v * 100 - n) < 1e-6 ? n : null;
};
/** The same in ten-thousandths (1,035 → 10350; 0,96 → 9600), or null. */
export const tenThousandthsOf = (v) => {
  if (v === null || !Number.isFinite(v)) return null;
  const n = Math.round(v * 10000);
  return Math.abs(v * 10000 - n) < 1e-6 ? n : null;
};
/** A whole number of 10⁻ᵖ written in French: dec(9600, 4) → « 0,96 », dec(120, 2) → « 1,2 », dec(5625, 2) → « 56,25 ». */
export function dec(n, p) {
  const s = String(Math.abs(Math.round(n))).padStart(p + 1, '0');
  const int = s.slice(0, s.length - p);
  const frac = p ? s.slice(-p).replace(/0+$/, '') : '';
  return `${n < 0 ? '−' : ''}${int}${frac ? `,${frac}` : ''}`;
}
/** The same inside a formula (« 0{,}96 »). */
export const decTex = (n, p) => dec(n, p).replace(',', '{,}').replace('−', '-');
/** A percentage with its sign, in a formula: +20 → « +20\,\% », −4 → « -4\,\% ». */
export const signedTex = (t) => `${t < 0 ? '-' : '+'}${String(Math.abs(t)).replace('.', '{,}')}\\,\\%`;

/**
 * THE GABARIT of the copy room: a copy of the whole photo (100 %) and `bands` bands of 10 % more → its width in
 * percent of the photo, or 0 while the whole is not laid. PURE.
 */
export const gabaritOf = (whole, bands) => (whole ? 100 + 10 * bands : 0);
/** What is wrong with a gabarit against an order of +t %: 'empty' | 'ok' | 'bands'. PURE. */
export const gabaritVerdict = (whole, bands, t) => (!whole ? 'empty' : 10 * bands === t ? 'ok' : 'bands');

/**
 * THE COUNTER of the stationer's: a price laid as ten equal pieces; `left` stay on the counter after a discount of
 * t % → 'ok' | 'part' (he left the discount and took the rest) | 'other'. PURE.
 */
export function counterVerdict(left, t) {
  if (left * 10 === 100 - t) return 'ok';
  if (left * 10 === t) return 'part';
  return 'other';
}

/** The deck of zoom cards of the print shop (percent, signed). Its only pair whose product is 1: +25 and −20. */
export const DECK = [10, 20, 25, 50, -20, -25, -50];
/** Does a pair of cards bring the poster back to its width exactly? */
export const backToStart = (a, b) => chainOf(a, b) === 10000;

/**
 * A typed photo width (cm, at most one decimal) printed at +t %: its poster against a frame of `frame` cm →
 * { cm (the poster's width), verdict: 'fits' | 'short' | 'long' }. PURE: compared in whole thousandths of a cm.
 */
export function printOf(photoCm, t, frame) {
  const out = Math.round(photoCm * 10) * (100 + t);
  const f = frame * 1000;
  return { cm: out / 1000, verdict: out === f ? 'fits' : out < f ? 'short' : 'long' };
}
