/**
 * HOW A FORMULA IS READ ALOUD — PURE (no DOM, no sound): the part of a lesson's `world/voice.js › spoken` that a voice
 * cannot guess from the signs. A lesson's `spoken` calls these on each formula BEFORE its own sign-by-sign reading.
 *
 * Brackets (founder, 2026-12-11, on « la clé de la preuve »): a bracket is never named sign by sign (« parenthèse, …,
 * fin de parenthèse »); it is read the way a teacher says it —
 *   (a + b)(c + d) = a(c + d) + b(c + d)
 *   « a plus b, le tout multiplié par c plus d, est égal à a multiplié par c plus d, plus b multiplié par c plus d ».
 * The rules, by what stands before the bracket:
 *   another bracket   (A)(B)      « A, le tout multiplié par B »
 *   a number, a letter  k(B)      « k multiplié par B »        — or « f de B » when the lesson says `f` is a function
 *   a sign, or nothing  − (B)     « moins la parenthèse B »
 * and by what stands after it: a square, (A)² « A, le tout au carré »; a sign of product, (A) × 4 « A, le tout fois 4 ». A bracket that only holds a signed number,
 * (−4), is that number. Every bracket read ends on a comma: the pause that tells where it closes.
 */

/** The index of the bracket that closes the one at `open`, −1 when none does. */
function closing(f, open) {
  let depth = 0;
  for (let i = open; i < f.length; i++) {
    if (f[i] === '(') depth += 1;
    else if (f[i] === ')' && --depth === 0) return i;
  }
  return -1;
}

const NUMBER = /^\s*[-−]?\s*\d+(?:(?:[.,]|\{,\})\d+)?\s*$/;
const SQUARE = /^\s*(?:\^2|\^\{2\}|²)/;
// a command that stands for a sign: what follows it is not a factor of what stands before
const SIGNS = /^\\(?:times|div|cdot|neq|leq|geq|le|ge|approx|pm|to|quad|qquad)\b/;

/**
 * The formula `f` (the lesson's LaTeX, without its `$`) with every bracket replaced by its reading; the other signs are
 * left to the lesson's reader. `functions`: the letters that name a function in this lesson (« g de 3 »).
 */
export function bracketsSpoken(f, { functions = [] } = {}) {
  let out = '';
  // what stands just before: 'sign' (a sign, or nothing), 'value' (a number, a letter), 'bracket' (a bracket just read)
  let before = 'sign';
  let i = 0;
  while (i < f.length) {
    const ch = f[i];
    if (ch === '(') {
      const end = closing(f, i);
      if (end < 0) {
        out += ch;
        i += 1;
        continue;
      }
      const inner = f.slice(i + 1, end);
      const rest = f.slice(end + 1);
      const name = before === 'value' && /[a-zA-Z]$/.test(f.slice(0, i)) ? f[i - 1] : null;
      const isFunction = name !== null && functions.includes(name) && !/[a-zA-Z\\]/.test(f[i - 2] ?? '');
      if (NUMBER.test(inner) && !isFunction) {
        out += ` ${inner.trim()} `;
        before = 'value';
        i = end + 1;
        continue;
      }
      const said = bracketsSpoken(inner, { functions }).trim();
      const square = SQUARE.exec(rest);
      if (isFunction) out += ` de ${said} `;
      else if (before === 'bracket') out += `, le tout multiplié par ${said}, `;
      else if (before === 'value') out += ` multiplié par ${said}, `;
      else if (/^\s*\(/.test(rest) || square) out += ` ${said}, `;
      else if (/^\s*\\(?:times|div|cdot)\b/.test(rest)) out += ` ${said}, le tout `;
      else out += ` la parenthèse ${said}, `;
      if (square && !isFunction) out += ' le tout au carré, ';
      before = isFunction ? 'value' : 'bracket';
      i = end + 1 + (square ? square[0].length : 0);
      continue;
    }
    if (ch === '\\') {
      const word = /^\\(?:[a-zA-Z]+|.)/.exec(f.slice(i))[0];
      const block = /^\\(?:text|mathbf|mathrm)\{[^{}]*\}/.exec(f.slice(i));
      if (block) {
        out += block[0];
        before = block[0].startsWith('\\text') ? 'sign' : 'value';
        i += block[0].length;
        continue;
      }
      out += word;
      if (SIGNS.test(word)) before = 'sign';
      i += word.length;
      continue;
    }
    if (/[0-9a-zA-Z}²]/.test(ch)) before = 'value';
    else if (!/\s/.test(ch)) before = 'sign';
    out += ch;
    i += 1;
  }
  return out;
}

/**
 * A product of letters written side by side is read letter by letter: « ac + bd » is « a c plus b d », never the word
 * « ac ». Words of a `\text{…}` and commands are left alone; the letter x keeps the lesson's own reading (« ixe »).
 */
export const lettersSpoken = (f) =>
  f.replace(/\\(?:text|mathbf|mathrm)\{[^{}]*\}|\\[a-zA-Z]+|[a-wyz]{2,}/g, (m) =>
    m.startsWith('\\') ? m : m.split('').join(' '),
  );
