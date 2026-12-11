import { describe, expect, it } from 'vitest';
import { bracketsSpoken, lettersSpoken } from './spokenMath';

// the reading of the other signs belongs to each lesson: here only what the brackets become
const tidy = (s) => s.replace(/\s+/g, ' ').replace(/ ,/g, ',').replace(/,+/g, ',').trim().replace(/,$/, '');
const read = (f, opts) => tidy(bracketsSpoken(f, opts));

describe('kit2d — a formula’s brackets read aloud', () => {
  it('reads a product of two brackets as « A, le tout multiplié par B »', () => {
    expect(read('(a + b)(c + d)')).toBe('a + b, le tout multiplié par c + d');
    expect(read('(x + 3)(x - 2)(x + 1)')).toBe('x + 3, le tout multiplié par x - 2, le tout multiplié par x + 1');
  });
  it('reads a factor in front of a bracket as « k multiplié par B »', () => {
    expect(read('a(c + d) + b(c + d)')).toBe('a multiplié par c + d, + b multiplié par c + d');
    expect(read('2(x + 4) =')).toBe('2 multiplié par x + 4, =');
    expect(read('3x(x - 1)')).toBe('3x multiplié par x - 1');
  });
  it('reads the founder’s formula with its pauses', () => {
    expect(read('(a + b)(c + d) = a(c + d) + b(c + d)')).toBe(
      'a + b, le tout multiplié par c + d, = a multiplié par c + d, + b multiplié par c + d',
    );
  });
  it('names a bracket that stands alone after a sign', () => {
    expect(read('5x - (x - 2)')).toBe('5x - la parenthèse x - 2');
    expect(read('(c + d)')).toBe('la parenthèse c + d');
    expect(read('2 \\times (x + 4)')).toBe('2 \\times la parenthèse x + 4');
    // … but a bracket that a sign of product follows is « A, le tout fois … »
    expect(read('(2 + 3) \\times 4 = 20')).toBe('2 + 3, le tout \\times 4 = 20');
  });
  it('keeps a bracketed number as that number', () => {
    expect(read('3 + (-4)')).toBe('3 + -4');
    expect(read('-4 \\times (−1)')).toBe('-4 \\times −1');
    expect(read('(-2)(x + 3)')).toBe('-2 multiplié par x + 3');
  });
  it('reads a squared bracket as « A, le tout au carré »', () => {
    expect(read('(x + 3)^2')).toBe('x + 3, le tout au carré');
    expect(read('(2x)^{2} - 9')).toBe('2x, le tout au carré, - 9');
  });
  it('reads a function the lesson names as « f de x », and only that letter', () => {
    expect(read('g(3) = 15', { functions: ['g'] })).toBe('g de 3 = 15');
    expect(read('h(t + 1)', { functions: ['h'] })).toBe('h de t + 1');
    expect(read('a(c + d)', { functions: ['g'] })).toBe('a multiplié par c + d');
  });
  it('reads brackets inside brackets, and leaves a bracket that never closes', () => {
    expect(read('2(x + (y - 1))')).toBe('2 multiplié par x + la parenthèse y - 1');
    expect(read('(x + 2')).toBe('(x + 2');
  });
  it('leaves the words of a formula alone', () => {
    expect(read('\\text{le tout} (x + 1)')).toBe('\\text{le tout} la parenthèse x + 1');
  });
});

describe('kit2d — a product of letters read letter by letter', () => {
  it('spells letters written side by side, but neither x, a word nor a command', () => {
    expect(lettersSpoken('ac + ad + bc + bd')).toBe('a c + a d + b c + b d');
    expect(lettersSpoken('2ab - x')).toBe('2a b - x');
    expect(lettersSpoken('\\text{et} ab \\times cd')).toBe('\\text{et} a b \\times c d');
    expect(lettersSpoken('3x + a')).toBe('3x + a');
  });
});
