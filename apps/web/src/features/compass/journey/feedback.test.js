import { describe, it, expect } from 'vitest';
import { cutAtSentence, fitPlan, FIT_SCALES, answerText, feedbackBlocks } from './feedback';

const LONG =
  'On partage d’abord la quantité en parts égales : $28 \\div 4 = 7$. Ensuite on prend autant de parts que le numérateur l’indique. ' +
  'Enfin on vérifie que le résultat est plus petit que la quantité de départ, puisque la fraction est plus petite que 1. ' +
  'Cette méthode marche pour toutes les fractions d’une quantité.';

describe('cutAtSentence', () => {
  it('leaves a short text whole', () => {
    expect(cutAtSentence('Divise, puis multiplie.', 80)).toBe('Divise, puis multiplie.');
  });
  it('cuts a long text at a sentence end, with « … »', () => {
    const out = cutAtSentence(LONG, 140);
    expect(out.length).toBeLessThanOrEqual(142);
    expect(out.endsWith('. …')).toBe(true);
    expect(LONG.startsWith(out.slice(0, -2))).toBe(true);
  });
  it('never cuts inside a formula', () => {
    const t = 'Regarde $\\dfrac{3}{4} \\times 28 = 3 \\times 7 = 21$ et compare avec ta réponse, puis recommence le calcul.';
    for (let max = 10; max < t.length; max += 7) {
      const out = cutAtSentence(t, max);
      const dollars = (out.match(/\$/g) ?? []).length;
      expect(dollars % 2).toBe(0);
    }
  });
  it('falls back to a word end when no sentence ends early enough', () => {
    const out = cutAtSentence('un deux trois quatre cinq six sept huit neuf dix onze douze', 25);
    expect(out.endsWith(' …')).toBe(true);
    expect(out.length).toBeLessThanOrEqual(27);
  });
});

describe('fitPlan', () => {
  it('first shrinks the font by steps, texts whole', () => {
    FIT_SCALES.forEach((scale, step) => {
      const p = fitPlan(step, { text: LONG, rule: 'Une règle.' });
      expect(p.scale).toBe(scale);
      expect(p.text).toBe(LONG);
    });
  });
  it('then cuts the texts, shorter at each try, until a last try', () => {
    let prev = LONG.length + 1;
    let step = FIT_SCALES.length;
    let p;
    for (; step < 30; step += 1) {
      p = fitPlan(step, { text: LONG, rule: null });
      expect(p.scale).toBe(FIT_SCALES.at(-1));
      expect(p.text.length).toBeLessThanOrEqual(prev);
      prev = p.text.length;
      if (p.last) break;
    }
    expect(p.last).toBe(true);
    expect(p.text.endsWith('…')).toBe(true);
  });
  it('cuts the bank\'s text before the rule, which is cut only when the text can be cut no more', () => {
    const rule = 'Pour prendre une fraction d’une quantité, on multiplie la quantité par la fraction. On peut aussi diviser puis multiplier.';
    const first = fitPlan(FIT_SCALES.length, { text: LONG, rule });
    expect(first.text.length).toBeLessThan(LONG.length);
    expect(first.rule).toBe(rule);
    let step = FIT_SCALES.length;
    let p = first;
    for (; step < 60 && !p.last; step += 1) p = fitPlan(step, { text: LONG, rule });
    expect(p.last).toBe(true);
    expect(p.rule.length).toBeLessThan(rule.length);
  });
});

describe('answerText', () => {
  const q = { choices: [{ id: 'a', content: '$6$' }, { id: 'b', content: '$3$' }] };
  it('shows a choice by its text, a typed number in its shape', () => {
    expect(answerText({ choiceId: 'b' }, q)).toBe('$3$');
    expect(answerText({ value: '20' }, null)).toBe('$20$');
    expect(answerText({ value: '3/4' }, null)).toBe('$\\dfrac{3}{4}$');
    expect(answerText({ value: '2.5' }, null)).toBe('$2{,}5$');
    expect(answerText(null, q)).toBeNull();
  });
});

describe('feedbackBlocks', () => {
  const fb = { text: 'Divise par le dénominateur, puis multiplie par le numérateur.', rule: 'Partage 28 en 4 parts égales.' };
  it('wrong: his answer, the remark, the rule', () => {
    expect(feedbackBlocks('wrong', fb, '$20$')).toEqual({ kind: 'wrong', yours: '$20$', method: null, text: fb.text, rule: fb.rule, fallback: false });
  });
  it('right: the worked correction as his method, no rule, never his answer', () => {
    const b = feedbackBlocks('right', { text: '$28 \\div 4 = 7$', rule: null }, '$21$');
    expect(b).toMatchObject({ method: '$28 \\div 4 = 7$', rule: null, yours: null, text: null, fallback: false });
  });
  it('unsure: the rule only', () => {
    expect(feedbackBlocks('unsure', fb)).toMatchObject({ rule: fb.rule, text: null, method: null, yours: null, fallback: false });
  });
  it('nothing from the server: the plain sentences', () => {
    expect(feedbackBlocks('wrong', { text: null, rule: null }).fallback).toBe(true);
    expect(feedbackBlocks('right', null).fallback).toBe(true);
    expect(feedbackBlocks('unsure', { text: 'x', rule: null }).fallback).toBe(true);
  });
});
