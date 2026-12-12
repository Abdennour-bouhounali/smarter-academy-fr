// THE KEYS of multiples-et-diviseurs-communs (keys.js): the tablets the platform reads (`lesson.rules`) — true, short,
// French, the museum's own examples — and the modules each key completes. These checks were the 3D story's suite
// (`describeStory`), kept for the tablets when the story became the flat world's (2026-12-11).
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

// an oracle of its own: the first common multiple found by walking the multiples of a
const lcmApart = (a, b) => {
  let m = a;
  while (m % b !== 0) m += a;
  return m;
};
const flat = (s) => String(s).replace(/[  ]/g, ' ');

describe('multiples-et-diviseurs-communs — the keys and their tablets', () => {
  it('four keys, their ids and order kept', () => {
    expect(KEYS).toEqual(['pilier-commun', 'ppcm-facteurs', 'traduire-rendez-vous', 'cinq-equipes']);
    expect(KEYS).toEqual([K.pilier, K.facteurs, K.rendezvous, K.equipes]);
  });

  it('the tablets: true equalities, a method of two lines, two formulas, one plain note — no bidi control', () => {
    for (const key of KEYS) {
      const t = TABLETS[key];
      expect(t.title && t.lines.length && t.math.length, key).toBeTruthy();
      expect(t.lines.length, key).toBeLessThanOrEqual(2);
      expect(t.math.length, key).toBeLessThanOrEqual(2);
      expect((t.notes ?? []).length, key).toBeLessThanOrEqual(1);
      for (const m of t.math) expect(equalitiesHold(m), `${key}: « ${m} » has no equality of numbers`).toBe(1);
      for (const n of t.notes ?? []) {
        plain(n);
        trueEqualities(n);
        expect(n, `${key}: a bidi control`).not.toMatch(BIDI);
      }
      for (const l of [...t.lines, ...t.math]) said(l);
      for (const l of [...t.lines, ...(t.notes ?? [])]) expect(typographyErrors(l), l).toEqual([]);
    }
  });

  it('no rule’s icon is a glyph that prints words (📅 prints « July 17 » on the hub — walk 2026-11-26)', () => {
    for (const t of Object.values(TABLETS))
      expect(['📅', '📆', '🗓️', '🗓', '🆕', '🆗', '🆒', '🆓', '🔝']).not.toContain(t.icon);
  });

  it('the tablets hold the museum’s examples: 12 and 16 → 48, 40 and 48 → 240, 20 and 32 → 160, cycles 4 and 10 → day 21', () => {
    const t = TABLETS;
    expect([lcmApart(12, 16), lcmApart(40, 48), lcmApart(20, 32), lcmApart(4, 10) + 1]).toEqual([48, 240, 160, 21]);
    expect(t[K.pilier].math).toEqual(['48 = 12 \\times 4', '48 = 16 \\times 3']);
    expect(flat(t[K.pilier].lines.join(' '))).toMatch(/0, 48, 96/);
    expect(12 * 16).toBe(192);
    expect(flat(t[K.pilier].notes[0])).toContain('192');
    expect(t[K.facteurs].math).toEqual(['240 = 40 \\times 6', '240 = 48 \\times 5']);
    expect(t[K.facteurs].lines[1]).toContain('2^{4} \\times 3 \\times 5 = 240');
    expect([2 ** 3 * 5, 2 ** 4 * 3, 2 ** 4 * 3 * 5]).toEqual([40, 48, 240]);
    expect(t[K.rendezvous].math).toEqual(['160 = 20 \\times 8', '160 = 32 \\times 5']);
    expect(t[K.equipes].math).toEqual(['20 = 4 \\times 5', '20 = 10 \\times 2']);
    expect(flat(t[K.equipes].lines.join(' '))).toMatch(/jour 21/);
    // a tablet tells no later key's way: K1's holds no factors, K2's no turns or days, K3's no days
    expect(t[K.pilier].lines.join(' ')).not.toMatch(/facteur|exposant|tour|jour/);
    expect(t[K.facteurs].lines.join(' ') + t[K.facteurs].notes.join(' ')).not.toMatch(/tour|jour|cycle/);
    expect(t[K.rendezvous].lines.join(' ') + t[K.rendezvous].notes.join(' ')).not.toMatch(/cycle|jour/);
    // the abbreviation is never written
    // the abbreviation is never written (the key's id `ppcm-facteurs` is a locked id, never shown)
    expect(JSON.stringify(t).replaceAll(K.facteurs, '')).not.toMatch(/PPCM/i);
  });

  it('the modules: 1 to 4, each needing only the lesson’s keys', () => {
    expect(Object.keys(MODULE_KEYS)).toEqual(['1', '2', '3', '4']);
    for (const keys of Object.values(MODULE_KEYS)) for (const k of keys) expect(KEYS).toContain(k);
  });
});
