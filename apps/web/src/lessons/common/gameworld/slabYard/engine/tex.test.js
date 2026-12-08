import { describe, expect, it, vi } from 'vitest';

vi.mock('katex/dist/katex.min.css', () => ({}));
const { setText } = await import('./tex');

/** A node of the few DOM calls setText makes (the suite runs in node, with no DOM). */
const fakeNode = () => {
  const kids = [];
  let own = '';
  return {
    setAttribute() {},
    appendChild: (k) => kids.push(k),
    get textContent() {
      return own + kids.map((k) => k.textContent).join('');
    },
    set textContent(v) {
      own = v;
      kids.length = 0;
    },
  };
};
vi.stubGlobal('document', { createElementNS: () => fakeNode() });

/** What an SVG `<text>` shows once setText has written the sentence into it (every kind of space read as « »). */
const shown = (s) => setText(fakeNode(), s).textContent.replace(/\s/g, ' ');

/** tex.js › setText spaces a binary operator and glues a sign, including right after an exponent. */
describe('the spaces of an SVG formula', () => {
  it('an operator on the baseline after an exponent is binary: « 4,0² = 16 », never « 4,0²=16 »', () => {
    expect(shown('Aire : $4{,}0^2 = 16$ m²')).toBe('Aire : 4,02 = 16 m²');
    expect(shown('$SA^2 = 3^2 + 6^2$')).toBe('SA2 = 32 + 62');
  });
  it('a sign raised into the exponent stays glued: « x⁻² »', () => {
    expect(shown('$x^{-2} = 4$')).toBe('x−2 = 4');
  });
  it('a sign after a relation or a bracket stays glued', () => {
    expect(shown('$x = -4$')).toBe('x = −4');
    expect(shown('$(-3)$')).toBe('(−3)');
  });
});
