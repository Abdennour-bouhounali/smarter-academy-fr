import { describe, expect, it } from 'vitest';
import { typo } from './core.jsx';

const NB = ' ';

describe('typo — French spacing at display', () => {
  it('binds « ? », « ! », « : », « ; » and « » » to the word before', () => {
    expect(typo('Tu es sûr ? Oui ! Note : ceci ; « mot »')).toBe(`Tu es sûr${NB}? Oui${NB}! Note${NB}: ceci${NB}; «${NB}mot${NB}»`);
  });

  it('binds « € » and « % » to their number', () => {
    expect(typo('105 € contre 108 €, soit 20 %')).toBe(`105${NB}€ contre 108${NB}€, soit 20${NB}%`);
  });

  it('leaves a formula between dollars as written', () => {
    expect(typo('Si $x : 2 €$ alors 3 €')).toBe(`Si $x : 2 €$ alors 3${NB}€`);
  });
});
