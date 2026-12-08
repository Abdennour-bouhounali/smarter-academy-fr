// A written line that is a SENTENCE keeps its spaces and holds each box to the word before it (owner's report,
// 2026-12-03: « 25est l’image de », « parp », the line out of its card) — `isProseTemplate`, `proseParts`.
import { describe, it, expect } from 'vitest';
import { isProseTemplate, proseParts } from './holes';

const MOTS = ['$25$ est l’image de ', { a: 9 }, ' par $p$, et $9$ est un antécédent de ', { a: 25 }, ' par $p$.'];

describe('isProseTemplate — a word outside the formulas makes a sentence', () => {
  it('reads the two-box sentence of « notion-de-fonction » as a sentence', () => {
    expect(isProseTemplate(MOTS)).toBe(true);
    expect(isProseTemplate(['x = ', { a: 3 }, '   ou   ', 'x = ', { a: -3 }])).toBe(true);
  });
  it('keeps a formula template a formula, even with commands or words inside its $…$', () => {
    expect(isProseTemplate(['k(', { a: 4 }, ') = ', { a: 9 }])).toBe(false);
    expect(isProseTemplate(['$\\frac{2}{3} \\times \\frac{4}{5}$ $=$ ', { a: 8 }, ' / ', { a: 15 }])).toBe(false);
    expect(isProseTemplate(['$x^2 = 4$ : ', { a: 2 }, '   ;   $x^2 = 0$ : ', { a: 1 }])).toBe(false);
  });
});

describe('proseParts — the spaces around each piece, a no-break space before a box', () => {
  it('keeps every space of the sentence, and holds each box to its word', () => {
    expect(proseParts(MOTS)).toEqual([
      { lead: '', body: '$25$ est l’image de', trail: ' ' },
      { hole: 0 },
      { lead: ' ', body: 'par $p$, et $9$ est un antécédent de', trail: ' ' },
      { hole: 1 },
      { lead: ' ', body: 'par $p$.', trail: '' },
    ]);
  });
  it('a math piece before a box gets its space back; a piece glued to a box stays glued', () => {
    expect(proseParts(['x = ', { a: 3 }, '   ou   ', 'x = ', { a: -3 }])).toEqual([
      { lead: '', body: 'x =', trail: ' ' },
      { hole: 0 },
      { lead: ' ', body: 'ou', trail: ' ' },
      { lead: '', body: 'x =', trail: ' ' },
      { hole: 1 },
    ]);
    expect(proseParts(['le nombre (', { a: 2 }, ')'])).toEqual([
      { lead: '', body: 'le nombre (', trail: '' },
      { hole: 0 },
      { lead: '', body: ')', trail: '' },
    ]);
  });
});
