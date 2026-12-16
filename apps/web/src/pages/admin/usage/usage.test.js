import { describe, expect, it } from 'vitest';
import { findPages } from '../../../components/admin/adminSearch';
import { getBuiltLessons } from '../../../lessons/registry';
import { insightsOf, loadStops, rowsOf } from './lessonStages';
import { change, duration, share } from './usageFormat';

const part = (over) => ({ space: 'lesson', part: '', students: 1, seconds: 10, visits: 1, medianSeconds: 10, ...over });

describe('usageFormat', () => {
  it('writes a duration to be read, and a missing one as missing', () => {
    expect([0, 45, 60, 725, 3599, 3600, 11100].map(duration)).toEqual(['0 s', '45 s', '1 min', '12 min', '1 h', '1 h', '3 h 05']);
    expect(duration(null)).toBe('—');
  });
  it('compares only with something', () => {
    expect([change(12, 10), change(5, 10), change(5, 0), change(null, 5)]).toEqual([20, -50, null, null]);
    expect([share(1, 3), share(1, 0)]).toEqual([33, null]);
  });
});

describe('lessonStages', () => {
  const stops = [{ id: 'check', icon: 'a', name: 'Check-up' }, { id: 'borne', icon: 'b', name: 'La borne' }, { id: 'rush', icon: 'c', name: 'Fin' }];

  it('ranges the parts as the student meets them, an unreached stop at zero, an unknown part last', () => {
    const rows = rowsOf([
      part({ part: 'old-stage' }), part({ part: 'ride' }), part({ part: 'borne', students: 4 }), part({ part: 'check', students: 9 }),
      part({ part: 'accueil', students: 10 }), part({ space: 'practice', students: 3 }),
    ], stops);
    expect(rows.map((r) => [r.key, r.students])).toEqual([
      ['accueil', 10], ['check', 9], ['borne', 4], ['rush', 0], ['ride', 1], ['practice', 3], ['old-stage', 1],
    ]);
    expect(rows.find((r) => r.key === 'rush').medianSeconds).toBeNull();
  });

  it('says where they stay and where they stop, never on a handful of students', () => {
    const rows = rowsOf([part({ part: 'check', students: 9, medianSeconds: 60 }), part({ part: 'borne', students: 8, medianSeconds: 400 })], stops);
    const { longest, drop } = insightsOf(rows, 5);
    expect([longest.key, drop.from.key, drop.to.key]).toEqual(['borne', 'borne', 'rush']);
    expect(insightsOf(rows, 10)).toEqual({ longest: null, drop: null });
  });
});

describe('findPages', () => {
  const pages = [
    { space: 'Usage', title: 'Leçons', path: '/a' },
    { space: 'Contenu', title: 'Leçons', path: '/b' },
    { space: 'Livres', title: 'Commandes', path: '/c' },
  ];
  it('finds by space or title, accents ignored, the titles that start so first', () => {
    expect(findPages(pages, 'lecon').map((p) => p.path)).toEqual(['/a', '/b']);
    expect(findPages(pages, 'contenu leçons').map((p) => p.path)).toEqual(['/b']);
    expect(findPages(pages, 'livres').map((p) => p.path)).toEqual(['/c']);
    expect(findPages(pages, '  ')).toHaveLength(3);
    expect(findPages(pages, 'zzz')).toEqual([]);
  });
});

describe('every built lesson names its stops', () => {
  it('from the check-up to the last round, each with a code the server accepts', async () => {
    const lessons = getBuiltLessons().map((l) => l.id ?? l);
    expect(lessons.length).toBeGreaterThan(40);
    for (const id of lessons) {
      const stops = await loadStops(id);
      expect(stops.length, id).toBeGreaterThanOrEqual(3);
      expect([stops[0].id, stops.at(-1).id], id).toEqual(['check', 'rush']);
      for (const s of stops) {
        expect(s.id, id).toMatch(/^[A-Za-z0-9][A-Za-z0-9_-]{0,39}$/);
        expect(s.name, `${id}/${s.id}`).toBeTruthy();
      }
    }
  }, 60_000);
});
