import { describe, expect, it } from 'vitest';
import { courseLevels } from '@smarter-academy/core';
import {
  chapterLayout,
  lessonIcon,
  lessonsOfUnit,
  mapLayout,
  nextLessonIndex,
  plain,
  stepLine,
  titleSize,
  unitIcon,
  unitSummary,
  unitsOfGrade,
  zeroBeside,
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

  it('gives a lesson its world’s medal, else its chapter’s', () => {
    const unit = unitsOfGrade(grades.find((g) => g.id === '3e'))[0];
    const lessons = lessonsOfUnit(unit);
    expect(lessonIcon(lessons[0], 'ligne-express', unit)).toBe('express');
    expect(ico(lessonIcon(lessons[0], 'a-world-with-no-picture', unit))).toMatch(/^<svg viewBox/);
    expect(() => ico('nothing')).toThrow();
  });
});

describe('the map of a class', () => {
  it('holds every class of the catalogue on the stage, no place on another', () => {
    for (const grade of grades) {
      const n = unitsOfGrade(grade).length;
      const { places, plate } = mapLayout(n);
      expect(places).toHaveLength(n);
      for (const p of places) {
        expect(p.x - plate / 2).toBeGreaterThanOrEqual(0);
        expect(p.x + plate / 2).toBeLessThanOrEqual(1366);
        expect(p.y).toBeGreaterThan(120);
        expect(p.y).toBeLessThan(640);
      }
      for (let a = 0; a < n; a++)
        for (let b = a + 1; b < n; b++)
          if (Math.abs(places[a].y - places[b].y) < 60) expect(Math.abs(places[a].x - places[b].x)).toBeGreaterThanOrEqual(plate);
    }
  });

  it('keeps Zéro and his button on the stage, under the hud, wherever the chapter is', () => {
    for (const place of mapLayout(16).places) {
      const { button, zero } = zeroBeside(place);
      expect(button.left).toBeGreaterThanOrEqual(-10);
      expect(button.top).toBeGreaterThanOrEqual(70);
      expect(zero.top).toBeGreaterThan(button.top);
    }
  });
});

describe('a chapter', () => {
  it('hangs up to seven levels on one garland, more on two, plates never overlapping', () => {
    for (let n = 1; n <= 12; n++) {
      const { levels, rows, plate } = chapterLayout(n, 0);
      expect(levels).toHaveLength(n);
      expect(rows).toHaveLength(n > 7 ? 2 : 1);
      const perRow = rows.map((hooks) => hooks.length);
      expect(1366 / Math.max(...perRow)).toBeGreaterThan(plate);
    }
  });

  it('in a calm look, the levels of a row are one size at one height, plates never overlapping (mockups 0,20 B C D)', () => {
    for (let n = 1; n <= 12; n++) {
      const { levels, rows, plate } = chapterLayout(n, 1, true);
      for (const row of [0, 1]) {
        const of = levels.filter((l) => l.row === row);
        expect(new Set(of.map((l) => l.y)).size).toBeLessThanOrEqual(1);
        expect(new Set(of.map((l) => l.r)).size).toBeLessThanOrEqual(1);
      }
      const perRow = rows.map((hooks) => hooks.length);
      expect(1366 / Math.max(...perRow)).toBeGreaterThan(plate);
    }
  });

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
