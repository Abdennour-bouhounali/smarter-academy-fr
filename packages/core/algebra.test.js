import { describe, it, expect } from 'vitest';
import { evaluateAffineFunction, isLinearAffine } from './algebra.js';

describe('evaluateAffineFunction', () => {
  it('calcule a·x + b', () => {
    expect(evaluateAffineFunction(2, 1, 3)).toBe(7);
    expect(evaluateAffineFunction(-1.5, 4, 2)).toBe(1);
  });
});

describe('isLinearAffine', () => {
  it('linéaire veut dire passant par l’origine', () => {
    expect(isLinearAffine({ a: 3, b: 0 })).toBe(true);
    expect(isLinearAffine({ a: 3, b: 0.4 })).toBe(false);
  });
});
