/**
 * THE FOUR OPERATIONS AND THE NUMBERS AS A STUDENT READS THEM — PURE (tested by `rules.test.js`): what a module of a
 * function applies (`applyOp`, `opTex`), French numbers (`frTex`, `frText`), the stars of a step. They were the rules
 * of the flat world `number-gallery` « La galerie des nombres », DELETED with its road, its gates and its machines
 * (founder, 2026-12-10: a lesson has ONE world). What is left is what the functions of `functions.js` — and through
 * them the yards of the lessons still on « Le monde réglable » — compute with; it goes with them.
 */

// ───────────────────────── the four operations ─────────────────────────

const round = (n, p = 9) => Math.round(n * 10 ** p) / 10 ** p;

/** Applies an operation to a number: applyOp(['times', 4], 3) → 12. Throws on an unknown operation. */
export function applyOp(op, x) {
  const [kind, n] = op;
  if (kind === 'times') return round(x * n);
  if (kind === 'plus') return round(x + n);
  if (kind === 'minus') return round(x - n);
  if (kind === 'div') {
    if (n === 0) throw new Error('number-gallery: a division by 0');
    return round(x / n);
  }
  throw new Error(`number-gallery: unknown operation ${JSON.stringify(op)}`);
}

/** An operation as TeX, as written on a gate or a module: '\\times 4', '+ 3', '- 3', '\\div 4'. */
export function opTex(op) {
  const [kind, n] = op;
  const v = frTex(n);
  if (kind === 'times') return `\\times ${v}`;
  if (kind === 'plus') return `+ ${v}`;
  if (kind === 'minus') return `- ${v}`;
  if (kind === 'div') return `\\div ${v}`;
  throw new Error(`number-gallery: unknown operation ${JSON.stringify(op)}`);
}

// ───────────────────────── numbers as the student reads them ─────────────────────────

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

// ───────────────────────── the road ─────────────────────────

/** The stars of a step from its misses: none → 3, one or two → 2, more → 1. */
export const starsFor = (miss) => (miss === 0 ? 3 : miss <= 2 ? 2 : 1);

// ───────────────────────── going back: the road replayed ─────────────────────────

// ───────────────────────── « Les portiques » ─────────────────────────
