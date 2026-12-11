/**
 * « Les rails de Zéro » — the gates' tokens as LaTeX, for KaTeX (the sign, the cards, the reason of a miss).
 *
 * Tokens of `sniper/cards.js`: a string, `{ frac: [n, d] }`, `{ sup }`, `{ sqrt }`. In a string, the French words
 * (« la moitié de », « est une fonction linéaire ») go in `\text{…}` with the spaces around them; a lone letter (x, f,
 * a, b) stays a letter of mathematics; × ÷ − ≈ ≠ become their commands, the decimal comma `{,}`, the narrow space of
 * the thousands `\,`. Pure: tested with KaTeX in strict mode (`rules.test.js`).
 */

const WORD = /[A-Za-zÀ-ÖØ-öø-ÿŒœ’']+/y;
const SYMBOLS = { '×': '\\times ', '÷': '\\div ', '−': '-', '≈': '\\approx ', '≠': '\\neq ', '%': '\\%', '\u202f': '\\,', '\u00a0': '\\,', '{': '\\{', '}': '\\}', '#': '\\#', '&': '\\&', $: '\\$', _: '\\_', '~': '\\sim ' };

/** A lone ASCII letter is a variable (x, f, a, b); so is « ax » of « ax + b ». */
const isLetter = (w) => /^[A-Za-z]$/.test(w) || w === 'ax';

/** Split a string into words, spaces and the rest. */
function pieces(s) {
  const out = [];
  let k = 0;
  while (k < s.length) {
    WORD.lastIndex = k;
    const m = WORD.exec(s);
    if (m) {
      out.push({ kind: 'word', text: m[0] });
      k += m[0].length;
    } else if (s[k] === ' ') {
      out.push({ kind: 'space', text: ' ' });
      k += 1;
    } else {
      out.push({ kind: 'other', text: s[k] });
      k += 1;
    }
  }
  return out;
}

/** Mathematics in a string: digits, signs, the decimal comma. */
const mathOf = (s) => s.replace(/[×÷−≈≠%\u202f\u00a0{}#&$_~]/g, (c) => SYMBOLS[c]).replace(/(\d),(?=\d)/g, '$1{,}');

/** One string of tokens as LaTeX. */
function textToLatex(s) {
  const ps = pieces(s);
  // a word is French text, unless it is a lone letter that no other word touches (« a = 3 et b = 5 »: b stays a letter)
  const near = (k, dir) => {
    for (let j = k + dir; j >= 0 && j < ps.length; j += dir) if (ps[j].kind !== 'space') return ps[j];
    return null;
  };
  const isText = ps.map((p, k) => p.kind === 'word' && (!isLetter(p.text) || (near(k, -1)?.kind === 'word' && near(k, 1)?.kind === 'word')));
  let out = '';
  let math = '';
  const flush = () => {
    out += mathOf(math);
    math = '';
  };
  let k = 0;
  while (k < ps.length) {
    if (isText[k]) {
      // a run of words and the spaces between them; the spaces that touch it go inside (math mode drops spaces)
      let end = k;
      for (let j = k + 1; j < ps.length; j += 1) {
        if (isText[j]) end = j;
        else if (ps[j].kind !== 'space') break;
      }
      while (end + 1 < ps.length && ps[end + 1].kind === 'space') end += 1;
      const lead = k > 0 && ps[k - 1].kind === 'space' ? ' ' : '';
      flush();
      out += `\\text{${lead}${ps.slice(k, end + 1).map((p) => p.text).join('').replace(/[\\{}]/g, '')}}`;
      k = end + 1;
    } else {
      // mathematics gathers until the next words (a space just before them is written inside them)
      if (!(ps[k].kind === 'space' && isText[k + 1])) math += ps[k].text;
      k += 1;
    }
  }
  flush();
  return out;
}

/** Tokens → LaTeX. */
export function toLatex(tokens) {
  return (tokens ?? [])
    .map((t) => {
      if (typeof t === 'string') return textToLatex(t);
      if (t.frac) return `\\frac{${textToLatex(t.frac[0])}}{${textToLatex(t.frac[1])}}`;
      if (t.sqrt) return `\\sqrt{${textToLatex(t.sqrt)}}`;
      return `^{${textToLatex(String(t.sup))}}`;
    })
    .join('');
}
