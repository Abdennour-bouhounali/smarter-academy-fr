import { describe, it, expect } from 'vitest';
import {
  PHASES,
  doorKey,
  doorsOf,
  groupByUnit,
  hallCounts,
  lessonState,
  levelGrid,
  levelOfStone,
  levelWord,
  levels,
  pageOf,
  programmePage,
  resumeStone,
  sealColor,
  stoneLook,
  zeroLevel,
} from './spaceModel';
import { islandScene, islandSvg, placeArt, routeSvg, seaScene, skyScene } from './spaceArt';

const stone = (number, status = 'open', extra = {}) => ({ id: `c${number}`, number, summit: false, status, voiced: false, world: null, ...extra });
const problem = (id, unit, status = 'open') => ({ id, grade: '3e', unit, title: id, tagline: 't', status });

describe('the doors of the method', () => {
  it('reads S M A R T, and anything else is the eye', () => {
    expect(['s', 'M', ' a ', 'R', 'T'].map(doorKey)).toEqual(['S', 'M', 'A', 'R', 'T']);
    expect(doorKey('👁')).toBe('O');
    expect(doorKey('O')).toBe('O');
  });

  it('draws six doors, the missing lessons closed', () => {
    const doors = doorsOf([{ id: 'scan', letter: 'S', stage: 0, stages: 6, done: false }]);
    expect(doors.map((d) => d.key)).toEqual(PHASES);
    expect(doors[0].state).toBe('start');
    expect(doors.slice(1).every((d) => d.lesson === null && d.state === 'soon')).toBe(true);
  });

  it('says where he is in a lesson', () => {
    expect(lessonState(null)).toBe('soon');
    expect(lessonState({ stage: 0, done: false })).toBe('start');
    expect(lessonState({ stage: 2, done: false })).toBe('resume');
    expect(lessonState({ stage: 6, done: true })).toBe('done');
  });

  it('opens six doors when the six lessons exist', () => {
    const lessons = ['S', 'M', 'A', 'R', 'T', '👁'].map((letter, i) => ({ id: `l${i}`, letter, stage: i, stages: 6, done: i === 5 }));
    expect(doorsOf(lessons).map((d) => d.state)).toEqual(['start', 'resume', 'resume', 'resume', 'resume', 'done']);
  });
});

describe('the hall counts', () => {
  it('counts what is behind him, place by place', () => {
    const counts = hallCounts({
      lessons: [{ done: true }, { done: false }],
      trail: [stone(1, 'solved'), stone(2, 'learned'), stone(3, 'trying'), stone(4, 'locked')],
      programme: [problem('a', 'u', 'solved'), problem('b', 'u')],
    });
    expect(counts).toEqual({ lessons: { done: 1, total: 6 }, stones: { done: 2, total: 4 }, problems: { done: 1, total: 2 } });
  });

  it('holds with nothing at all', () => {
    expect(hallCounts({})).toEqual({ lessons: { done: 0, total: 6 }, stones: { done: 0, total: 0 }, problems: { done: 0, total: 0 } });
  });
});

describe('pages', () => {
  it('clamps the page and keeps one page for nothing', () => {
    expect(pageOf([], 3, 6)).toEqual({ page: 0, pages: 1, items: [] });
    expect(pageOf([1, 2, 3, 4, 5, 6, 7], 5, 6)).toEqual({ page: 1, pages: 2, items: [7] });
  });
});

describe('the archipelago (owner, 2026-12-15)', () => {
  // today's ladder: level 1 = 124 (1000), 121 122 126 129 (1050); level 2 = 131 (1100), 123 127 128 132 133 (1150); level 3 = 130 (1200)
  const today = [
    stone(121, 'open', { level: 1, rank: 2 }),
    stone(122, 'open', { level: 1, rank: 3 }),
    stone(123, 'open', { level: 2, rank: 7, world: { country: 'sg', label: 'Singapour' } }),
    stone(124, 'solved', { level: 1, rank: 1, voiced: true }),
    stone(126, 'trying', { level: 1, rank: 4 }),
    stone(127, 'open', { level: 2, rank: 8, world: { country: 'jp', label: 'Japon' } }),
    stone(128, 'open', { level: 2, rank: 9 }),
    stone(129, 'open', { level: 1, rank: 5 }),
    stone(130, 'open', { level: 3, rank: 12, world: { country: 'cn', label: 'Chine' } }),
    stone(131, 'learned', { level: 2, rank: 6 }),
    stone(132, 'open', { level: 2, rank: 10 }),
    stone(133, 'open', { level: 2, rank: 11 }),
  ];

  it('makes one island a level, easiest level first, each one easiest challenge first', () => {
    const islands = levels(today);
    expect(islands.map((i) => i.level)).toEqual([1, 2, 3]);
    expect(islands.map((i) => i.stones.map((s) => s.number))).toEqual([
      [124, 121, 122, 126, 129],
      [131, 123, 127, 128, 132, 133],
      [130],
    ]);
    expect(islands.map((i) => [i.total, i.done])).toEqual([
      [5, 1],
      [6, 1],
      [1, 0],
    ]);
    expect(islands.map((i) => i.seals)).toEqual([[], ['sg', 'jp'], ['cn']]);
  });

  it('never shows an empty level, and ties go by number', () => {
    const islands = levels([stone(9, 'open', { level: 4 }), stone(3, 'open', { level: 4 }), stone(5, 'open', { level: 1 })]);
    expect(islands.map((i) => [i.level, i.stones.map((s) => s.number)])).toEqual([
      [1, [5]],
      [4, [3, 9]],
    ]);
    expect(levels([])).toEqual([]);
    expect(levelOfStone({})).toBe(1);
    expect(levelOfStone({ level: 0 })).toBe(1);
  });

  it('names a level, and puts Zéro on the easiest challenge not behind him', () => {
    expect([1, 2, 3, 4, 5, 9].map(levelWord)).toEqual(['easy', 'medium', 'hard', 'harder', 'expert', 'expert']);
    expect(zeroLevel(levels(today))).toBe(1);
    const allLevelOneDone = today.map((s) => (s.level === 1 ? { ...s, status: 'solved' } : s));
    expect(zeroLevel(levels(allLevelOneDone))).toBe(2);
    expect(zeroLevel(levels(today.map((s) => ({ ...s, status: 'learned' }))))).toBe(3);
    expect(zeroLevel([])).toBeNull();
  });

  it('resumes the easiest challenge in progress, if any', () => {
    expect(resumeStone(today)?.number).toBe(126);
    expect(resumeStone([stone(1, 'open')])).toBeNull();
  });

  it('draws every status, nothing locked', () => {
    expect(['solved', 'learned', 'trying', 'postponed', 'open', 'locked'].map(stoneLook)).toEqual(['done', 'learned', 'trying', 'postponed', 'open', 'open']);
  });

  it('lays a level out in one row up to four, then two rows', () => {
    expect([1, 4, 5, 6, 8].map(levelGrid)).toEqual([
      { cols: 1, rows: 1 },
      { cols: 4, rows: 1 },
      { cols: 3, rows: 2 },
      { cols: 3, rows: 2 },
      { cols: 4, rows: 2 },
    ]);
  });
});

describe('the seals', () => {
  it('gives each country a steady seal', () => {
    expect(sealColor('jp')).toBe('#19a3a8');
    expect(sealColor('kr')).toBe(sealColor('KR'));
    expect(sealColor('kr')).toMatch(/^#[0-9a-f]{6}$/);
  });
});

describe('the programme', () => {
  it('keeps one chapter together, chapters in their first order', () => {
    const groups = groupByUnit([problem('a', 'U1'), problem('b', 'U2'), problem('c', 'U1')]);
    expect(groups.map((g) => [g.unit, g.problems.map((p) => p.id)])).toEqual([
      ['U1', ['a', 'c']],
      ['U2', ['b']],
    ]);
  });

  it('with ONE problem: one card, « more to come » beside it', () => {
    const page = programmePage([problem('escalade', 'Fonctions linéaires et affines')], 0);
    expect(page.pages).toBe(1);
    expect(page.rows).toHaveLength(1);
    expect(page.rows[0].cards.map((c) => [c.id, c.col])).toEqual([['escalade', 0]]);
    expect(page.rows[0].runs).toEqual([{ grade: '3e', unit: 'Fonctions linéaires et affines', from: 0, to: 0 }]);
    expect(page.more).toEqual({ row: 0, col: 1 });
  });

  it('with many: eight a page, a label per run of one chapter in a row', () => {
    const many = [
      ...['a', 'b', 'c'].map((id) => problem(id, 'U1')),
      ...['d', 'e', 'f', 'g'].map((id) => problem(id, 'U2')),
      ...['h', 'i', 'j'].map((id) => problem(id, 'U3')),
    ];
    const first = programmePage(many, 0);
    expect(first.pages).toBe(2);
    expect(first.more).toBeNull();
    expect(first.rows.map((r) => r.runs.map((run) => [run.unit, run.from, run.to]))).toEqual([
      [
        ['U1', 0, 2],
        ['U2', 3, 3],
      ],
      [
        ['U2', 0, 2],
        ['U3', 3, 3],
      ],
    ]);
    const second = programmePage(many, 1);
    expect(second.rows[0].cards.map((c) => c.id)).toEqual(['i', 'j']);
    expect(second.more).toEqual({ row: 0, col: 2 });
  });

  it('with nothing: the place says more will come', () => {
    expect(programmePage([], 0)).toEqual({ page: 0, pages: 1, rows: [], more: { row: 0, col: 0 } });
  });
});

describe('the drawings', () => {
  it('are whole SVG strings', () => {
    for (const drawing of [
      skyScene(),
      seaScene(),
      islandScene(3),
      islandSvg(1),
      islandSvg(5),
      islandSvg(0, { ghost: true }),
      routeSvg(4, { x0: 310, step: 440, y: 300, width: 1940, height: 560 }),
      ...['methode', 'echelle', 'programme'].map(placeArt)]) {
      expect(drawing.length).toBeGreaterThan(100);
      expect(drawing).not.toMatch(/undefined|NaN/);
    }
  });
});
