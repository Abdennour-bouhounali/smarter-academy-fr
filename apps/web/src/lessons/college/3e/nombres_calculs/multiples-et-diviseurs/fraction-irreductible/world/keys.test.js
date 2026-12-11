// THE KEYS of fraction-irreductible (keys.js): the tablets the platform reads (`lesson.rules`) — true, short, French — and
// the modules each key completes. These checks were the 3D story's suite (`describeStory`), kept for the tablets when the
// story became the flat world's (2026-12-11).
import { describe, it, expect } from 'vitest';
import {
  BIDI,
  equalitiesHold,
  plain,
  said,
  trueEqualities,
  typographyErrors,
} from '../../../../../../common/gameworld/kit/authoring/test/suites.js';
import { K, MODULE_KEYS, TABLETS } from './keys';
import { KEYS } from './journey';

describe('fraction-irreductible — the keys and their tablets', () => {
  it('four keys, their ids and order kept', () => {
    expect(KEYS).toEqual(['simplifier-facteurs', 'irreductible', 'diviser-par-le-pgcd', 'resultat-irreductible']);
    expect(KEYS).toEqual([K.strike, K.stays, K.pgcd, K.result]);
  });

  it('the tablets: true equalities, a method of two lines, two formulas, one plain note — no bidi control', () => {
    for (const key of KEYS) {
      const t = TABLETS[key];
      expect(t.title && t.lines.length && t.math.length, key).toBeTruthy();
      expect(t.lines.length, key).toBeLessThanOrEqual(2);
      expect(t.math.length, key).toBeLessThanOrEqual(2);
      expect((t.notes ?? []).length, key).toBeLessThanOrEqual(1);
      for (const m of t.math)
        expect(equalitiesHold(m), `${key}: « ${m} » has no equality of numbers`).toBeGreaterThan(0);
      for (const n of t.notes ?? []) {
        plain(n);
        trueEqualities(n);
        expect(n, `${key}: a bidi control`).not.toMatch(BIDI);
      }
      for (const l of [...t.lines, ...t.math]) said(l);
      for (const l of [...t.lines, ...(t.notes ?? [])]) expect(typographyErrors(l), l).toEqual([]);
    }
  });

  it('the modules: 1 to 5, each needing only the lesson’s keys', () => {
    expect(Object.keys(MODULE_KEYS)).toEqual(['1', '2', '3', '4', '5']);
    for (const keys of Object.values(MODULE_KEYS)) for (const k of keys) expect(KEYS).toContain(k);
  });
});
