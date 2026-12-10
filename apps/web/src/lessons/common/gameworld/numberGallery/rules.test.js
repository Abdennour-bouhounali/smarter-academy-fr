// What is left of « La galerie des nombres »'s rules (the world is deleted, `rules.js`): the stars of a step, the four
// operations as plain arithmetic, and the numbers as a student reads them.
import { describe, it, expect } from 'vitest';
import { starsFor, applyOp, opTex, frTex, frText } from './rules';

describe('the stars', () => {
  it('counts stars from the misses', () => {
    expect([0, 1, 2, 3, 7].map(starsFor)).toEqual([3, 2, 2, 1, 1]);
  });
});

describe('the four operations', () => {
  it('compute as plain arithmetic', () => {
    expect(applyOp(['times', 4], 3)).toBe(12);
    expect(applyOp(['plus', 3], 12)).toBe(15);
    expect(applyOp(['minus', 3], 31)).toBe(28);
    expect(applyOp(['div', 4], 28)).toBe(7);
    expect(applyOp(['div', 4], 34)).toBe(8.5);
    expect(applyOp(['times', 3], 0.1)).toBe(0.3);
    expect(() => applyOp(['pow', 2], 3)).toThrow();
  });
  it('write as TeX', () => {
    expect(opTex(['times', 4])).toBe('\\times 4');
    expect(opTex(['plus', 3])).toBe('+ 3');
    expect(opTex(['minus', 3])).toBe('- 3');
    expect(opTex(['div', 4])).toBe('\\div 4');
    expect(opTex(['times', 2.5])).toBe('\\times 2{,}5');
    expect(() => opTex(['mod', 2])).toThrow();
  });
  it('read numbers the French way', () => {
    expect(frTex(1250)).toBe('1\\,250');
    expect(frTex(7.75)).toBe('7{,}75');
    expect(frTex(-4)).toBe('-4');
    expect(frText(8.5)).toBe('8,5');
    expect(frText(-3)).toBe('−3');
  });
});
