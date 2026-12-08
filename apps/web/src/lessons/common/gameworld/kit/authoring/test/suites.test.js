// `suites.js › bankAnswer`: the answer the bank's own key expects, in the shape the screen writes — and the core's
// evaluator, which the sitting marks with, accepts it as correct.
import { describe, it, expect } from 'vitest';
import * as practice from '@smarter-academy/core/practice/index.js';
import { bankAnswer } from './suites.js';

const step = (answerType, expectedAnswer, more = {}) => ({ id: 'q1', answerType, bank: { expectedAnswer }, ...more });

describe('suites.js › bankAnswer', () => {
  it('an affine step: the two boxes { a, b } of its expected expression, which the evaluator marks correct', () => {
    for (const [text, a, b] of [
      ['-10x+15', '-10', '15'],
      ['11x+24', '11', '24'],
      ['−3x + 5', '-3', '5'],
      ['x - 1', '1', '-1'],
      ['4x', '4', '0'],
    ]) {
      const v = bankAnswer(step('affine', text));
      expect(v, text).toEqual({ a, b });
      expect(practice.evaluateAnswer(v, { id: 'q1', answerType: 'affine', expectedAnswer: text }).outcome, text).toBe(
        practice.OUTCOMES.CORRECT,
      );
    }
  });

  it('an unreadable affine key is an error, never a blank answer that marks 0', () => {
    expect(() => bankAnswer(step('affine', 'x²'))).toThrow(/unreadable affine answer/);
  });

  it('a choice gives its right id, a typed step its value, a paper step nothing', () => {
    const choices = [
      { id: 'A', isCorrect: false },
      { id: 'B', isCorrect: true },
    ];
    expect(bankAnswer({ answerType: 'choice', bank: { choices } })).toEqual({ choiceId: 'B' });
    expect(bankAnswer(step('rational', '7,5'))).toEqual({ value: '7,5' });
    expect(bankAnswer(step('rational', 12))).toEqual({ value: '12' });
    expect(bankAnswer(step('rational', '3', { paper: true }))).toBeUndefined();
  });
});
