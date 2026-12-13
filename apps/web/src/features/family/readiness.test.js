import { describe, expect, it } from 'vitest';
import { FOLDED_STATES, STATE_CHIP, STATE_DOT, STATE_ORDER, groupUnits, hasMeasure, verdictOf } from './readiness';

describe('la préparation au brevet côté écran', () => {
  it('range les chapitres par ce qui demande l’attention du parent, sans groupe vide', () => {
    const units = [
      { code: 'a', state: 'ready' },
      { code: 'b', state: 'not_seen' },
      { code: 'c', state: 'to_work' },
      { code: 'd', state: 'ready' },
    ];
    const groups = groupUnits(units);
    expect(groups.map((g) => g.state)).toEqual(['to_work', 'ready', 'not_seen']);
    expect(groups[1].units.map((u) => u.code)).toEqual(['a', 'd']);
    expect(groupUnits()).toEqual([]);
  });

  it('donne une couleur à chaque état, et jamais de rouge', () => {
    for (const state of STATE_ORDER) {
      expect(STATE_DOT[state]).toBeTruthy();
      expect(STATE_CHIP[state]).toBeTruthy();
      expect(`${STATE_DOT[state]} ${STATE_CHIP[state]}`).not.toMatch(/red|rose/);
    }
    expect(FOLDED_STATES.every((s) => STATE_ORDER.includes(s))).toBe(true);
  });

  it('dit la semaine en mots : rien, un peu, bien', () => {
    expect(verdictOf(0)).toEqual({ key: 'none' });
    expect(verdictOf(undefined)).toEqual({ key: 'none' });
    expect(verdictOf(1)).toEqual({ key: 'some', count: 1 });
    expect(verdictOf(2)).toEqual({ key: 'some', count: 2 });
    expect(verdictOf(3)).toEqual({ key: 'good' });
    expect(verdictOf(6)).toEqual({ key: 'good' });
  });

  it('sait si quelque chose est mesuré', () => {
    expect(hasMeasure(null)).toBe(false);
    expect(hasMeasure({ ready: 0, almost: 0, to_work: 0, not_measured: 5 })).toBe(false);
    expect(hasMeasure({ ready: 0, almost: 1, to_work: 0 })).toBe(true);
  });
});
