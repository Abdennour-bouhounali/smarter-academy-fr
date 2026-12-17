import { describe, expect, it } from 'vitest';
import { courseLevels } from '@smarter-academy/core';
import {
  nextLessonIndex,
  plain,
  stepLine,
  titleSize,
  unitIcon,
  unitSummary,
  unitsOfGrade,
} from './hubData';
import { ico } from './hubArt';

const grades = courseLevels.flatMap((level) => level.grades);

describe('the hub reads the catalogue', () => {
  it('gives every class its chapters in the order of the year, each with a drawn picture', () => {
    for (const grade of grades) {
      const units = unitsOfGrade(grade);
      expect(units.length).toBeGreaterThan(0);
      expect(units.map((u) => u.number)).toEqual([...units.map((u) => u.number)].sort((a, b) => a - b));
      for (const unit of units) expect(ico(unitIcon(unit))).toMatch(/^<svg viewBox/);
    }
  });
});

describe('a chapter', () => {
  it('summarises its lessons: dots, what is done, what is next', () => {
    const lessons = [{ kind: 'lesson' }, { kind: 'lesson' }, { kind: 'lesson' }, { kind: 'lesson' }];
    const states = [
      { kind: 'done', percent: 100 },
      { kind: 'now', percent: 40 },
      { kind: 'soon', percent: 0 },
      { kind: 'todo', percent: 0 },
    ];
    const s = unitSummary(lessons, states);
    expect(s.pips).toEqual(['done', 'now', 'soon', 'todo']);
    expect(s.done).toBe(1);
    expect(s.open).toBe(true);
    expect(s.frac).toBeCloseTo(0.35);
    expect(nextLessonIndex(states)).toBe(1);
    expect(nextLessonIndex([{ kind: 'done' }, { kind: 'soon' }])).toBe(null);
    expect(unitSummary(lessons.slice(2), [{ kind: 'soon' }, { kind: 'soon' }])).toMatchObject({ open: false, pips: ['soon', 'soon'] });
  });
});

describe('words', () => {
  it('says where a lesson stands', () => {
    expect(stepLine(0, 6)).toBe('6 étapes');
    expect(stepLine(2, 6)).toBe('Étape 3 sur 6');
    expect(stepLine(6, 6)).toBe('Leçon finie');
    expect(stepLine(0, 0)).toBe('');
  });
  it('searches without accents', () => {
    expect(plain('Thalès et Équations')).toBe('thales et equations');
  });
  it('sizes a title to its box: big when short, two lines when long, never under the floor', () => {
    expect(titleSize('Ligne')).toBe(68);
    expect(titleSize('Ligne Express')).toBeLessThan(68);
    expect(titleSize('Fonction linéaire et proportionnalité')).toBeGreaterThanOrEqual(30);
    expect(titleSize('x'.repeat(200))).toBe(30);
  });
});
