import { describe, expect, it } from 'vitest';
import { lessonCodeOfPoint, lessonsOfPoints, weekSessions } from './weekFacts';

describe('ce que les pages du parent lisent dans la semaine', () => {
  it('compte les séances comme le courriel, sinon comme le plan, et rien sans séance prévue', () => {
    expect(weekSessions({ sessions: { done: 1, total: 1 } }, { week: { done: 1, total: 3 } })).toEqual({ done: 1, total: 1 });
    expect(weekSessions({ sessions: { done: 0, total: 0 } }, { week: { done: 0, total: 3 } })).toBeNull();
    expect(weekSessions({}, { week: { done: 2, total: 3 } })).toEqual({ done: 2, total: 3 });
    expect(weekSessions({}, null)).toBeNull();
  });

  it('regroupe des savoir-faire par leçon, avec le titre de la leçon et un compte', () => {
    expect(lessonCodeOfPoint('3e_trouver-le-pgcd_P2')).toBe('trouver-le-pgcd');
    expect(lessonCodeOfPoint('x')).toBeNull();
    const progress = {
      lessons: [{ code: 'trouver-le-pgcd', title: 'Trouver le PGCD', learningPoints: [{}, {}, {}, {}] }],
    };
    const groups = lessonsOfPoints(
      [
        { code: '3e_trouver-le-pgcd_P1', title: 'Énoncé 1' },
        { code: '3e_autre-lecon_P3', title: 'Énoncé 3' },
        { code: '3e_trouver-le-pgcd_P4', title: 'Énoncé 4' },
      ],
      progress,
    );
    expect(groups.map(({ code, title, count, total }) => ({ code, title, count, total }))).toEqual([
      { code: 'trouver-le-pgcd', title: 'Trouver le PGCD', count: 2, total: 4 },
      { code: 'autre-lecon', title: null, count: 1, total: null },
    ]);
    expect(groups[0].points.map((p) => p.title)).toEqual(['Énoncé 1', 'Énoncé 4']);
  });
});
