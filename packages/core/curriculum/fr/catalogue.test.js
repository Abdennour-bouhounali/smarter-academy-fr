import { describe, it, expect } from 'vitest';
import lessons6e from './lessons_6e_2026_2027.json';
import lessons5e from './lessons_5e_2026_2027.json';
import lessons4e from './lessons_4e_2026_2027.json';
import lessons3e from './lessons_3e_2026_2027.json';
import units6e from './units_6e_2026_2027.json';
import units5e from './units_5e_2026_2027.json';
import units4e from './units_4e_2026_2027.json';
import units3e from './units_3e_2026_2027.json';
import { getItem } from './net/learningNet.js';

/**
 * The rules of the lesson files themselves — how a lesson, its learning points and its unit are written (the checks of
 * the 3e draft's validator, now on the live files of every grade).
 */
const GRADES = [
  [lessons6e, units6e],
  [lessons5e, units5e],
  [lessons4e, units4e],
  [lessons3e, units3e],
];

describe.each(GRADES.map(([l, u]) => [l.grade, l, u]))('lesson files (%s)', (grade, lessonFile, unitFile) => {
  const lessons = lessonFile.lessons;
  const byCode = new Map(lessons.map((l) => [l.code, l]));
  const unitCodes = unitFile.units.map((u) => u.code);

  it('gives lessons and units distinct codes, never the reserved `units`, never a grade suffix', () => {
    const codes = [...unitCodes, ...lessons.map((l) => l.code)];
    expect(new Set(codes).size).toBe(codes.length);
    for (const l of lessons) {
      expect(l.code).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
      expect(l.code).not.toBe('units');
      expect(l.code, l.code).not.toMatch(/-(3e|4e|5e|6e)$/);
    }
  });

  it('writes every lesson with the platform’s own title, a status, and none of the dropped fields', () => {
    for (const l of lessons) {
      expect(l.titleSource, l.code).toBe('editorial');
      expect(l.title?.trim().length, l.code).toBeGreaterThan(3);
      expect(['coming_soon', 'available'], l.code).toContain(l.status);
      for (const f of ['durationMinutes', 'difficulty', 'icon', 'textbookRef']) expect(f in l, `${l.code}: ${f}`).toBe(false);
    }
  });

  it('puts every lesson in a unit of its grade, under the unit’s thème', () => {
    for (const l of lessons) {
      const u = unitFile.units.find((x) => x.code === l.unitId);
      expect(u, `${l.code}: unit ${l.unitId}`).toBeDefined();
      expect(l.chapterId, l.code).toBe(u.chapterId);
    }
  });

  it('gives a lesson 2 to 5 learning points and at least one item of its grade; a synthesis one point and no item', () => {
    for (const l of lessons) {
      if (l.kind === 'synthesis') {
        expect(l.programmeItems, l.code).toEqual([]);
        expect(l.pointsToLearn, l.code).toHaveLength(1);
        continue;
      }
      expect(l.kind, l.code).toBe('lesson');
      expect(l.programmeItems.length, l.code).toBeGreaterThanOrEqual(1);
      for (const id of l.programmeItems) expect(getItem(id)?.grade, `${l.code} › ${id}`).toBe(grade);
      expect(l.pointsToLearn.length, l.code).toBeGreaterThanOrEqual(2);
      expect(l.pointsToLearn.length, l.code).toBeLessThanOrEqual(5);
    }
  });

  it('writes each learning point as a capability: an infinitive first, never « savoir que » or « comprendre »', () => {
    for (const l of lessons) {
      for (const p of l.pointsToLearn) {
        expect(p, l.code).not.toMatch(/savoir que|comprendre/i);
        expect(p, l.code).toMatch(/^(?:Se [a-zé]|[A-ZÉÈÀÂ])[a-zéèêàâîôûç’]*(er|ir|re)\b/);
      }
    }
  });

  it('declares only EARLIER lessons and points as prerequisites, and names at the lesson grain what a point needs', () => {
    for (const l of lessons) {
      for (const c of l.prerequisiteLessonCodes) {
        expect(byCode.has(c), `${l.code} ← ${c}`).toBe(true);
        expect(byCode.get(c).order, `${l.code} ← ${c}`).toBeLessThan(l.order);
      }
      for (const [key, ids] of Object.entries(l.pointPrerequisites ?? {})) {
        const n = Number(key.slice(1));
        expect(key, l.code).toMatch(/^P\d+$/);
        expect(n >= 1 && n <= l.pointsToLearn.length, `${l.code}.${key}`).toBe(true);
        for (const id of ids) {
          const m = new RegExp(`^${grade}_([a-z0-9-]+)_P(\\d+)$`).exec(id);
          const target = m && byCode.get(m[1]);
          expect(target, `${l.code}.${key} ← ${id}`).toBeTruthy();
          expect(Number(m[2]) >= 1 && Number(m[2]) <= target.pointsToLearn.length, `${l.code}.${key} ← ${id}`).toBe(true);
          const earlier = target.order < l.order || (target.code === l.code && Number(m[2]) < n);
          expect(earlier, `${l.code}.${key} ← ${id} is not earlier`).toBe(true);
          if (target.code !== l.code && l.kind !== 'synthesis') expect(l.prerequisiteLessonCodes, `${l.code} ← ${target.code}`).toContain(target.code);
        }
      }
    }
  });

  it('marks what goes beyond the official text (`beyondProgramme`) with its points, the owner’s decision and a note', () => {
    for (const l of lessons.filter((x) => 'beyondProgramme' in x)) {
      const b = l.beyondProgramme;
      expect(l.kind, l.code).toBe('lesson');
      expect(Object.keys(b).sort(), l.code).toEqual(['decidedBy', 'decidedOn', 'note', 'points']);
      expect(b.points.length, l.code).toBeGreaterThanOrEqual(1);
      expect(new Set(b.points).size, l.code).toBe(b.points.length);
      for (const p of b.points) {
        expect(p, l.code).toMatch(/^P\d+$/);
        expect(Number(p.slice(1)) <= l.pointsToLearn.length, `${l.code}.${p}`).toBe(true);
      }
      expect(b.decidedBy, l.code).toBe('owner');
      expect(b.decidedOn, l.code).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(b.note?.trim().length, l.code).toBeGreaterThan(20);
    }
  });

  it('ends every unit with exactly one synthesis, 3 to 6 lessons before it, contiguous in the year', () => {
    for (const u of unitFile.units) {
      const ls = lessons.filter((l) => l.unitId === u.code).sort((a, b) => a.order - b.order);
      expect(ls.filter((l) => l.kind === 'synthesis'), u.code).toHaveLength(1);
      expect(ls.at(-1)).toMatchObject({ kind: 'synthesis', code: u.synthesisLessonCode });
      expect(ls.length, u.code).toBeGreaterThanOrEqual(4);
      expect(ls.length, u.code).toBeLessThanOrEqual(7);
      expect(u.objectives.length, u.code).toBeGreaterThanOrEqual(3);
      expect(u.objectives.length, u.code).toBeLessThanOrEqual(5);
      expect(Boolean(u.title && u.subtitle), u.code).toBe(true);
      const orders = ls.map((l) => l.order);
      expect(orders, u.code).toEqual(orders.map((_, i) => orders[0] + i));
    }
  });

  it('runs the units in the order of the year: unit `order` 0..n-1 follows the lessons’ `order`', () => {
    const units = unitFile.units.slice().sort((a, b) => a.order - b.order);
    expect(units.map((u) => u.order)).toEqual(units.map((_, i) => i));
    const firstLesson = units.map((u) => Math.min(...lessons.filter((l) => l.unitId === u.code).map((l) => l.order)));
    expect(firstLesson).toEqual([...firstLesson].sort((a, b) => a - b));
  });

  it('numbers the lessons of the year 0..n-1', () => {
    const orders = lessons.map((l) => l.order).sort((a, b) => a - b);
    expect(orders).toEqual(orders.map((_, i) => i));
  });
});


describe('the four catalogues together', () => {
  it('never reuses a lesson or unit code across the four grades', () => {
    const codes = GRADES.flatMap(([l, u]) => [...l.lessons.map((x) => x.code), ...u.units.map((x) => x.code)]);
    expect(codes.filter((c, i) => codes.indexOf(c) !== i)).toEqual([]);
  });
});

describe('the 3e catalogue', () => {
  it('holds 13 units and 60 lessons (47 + 13 syntheses), 170 learning points', () => {
    expect(units3e.units).toHaveLength(13);
    expect(lessons3e.lessons).toHaveLength(60);
    expect(lessons3e.lessons.filter((l) => l.kind === 'synthesis')).toHaveLength(13);
    expect(lessons3e.lessons.reduce((n, l) => n + l.pointsToLearn.length, 0)).toBe(170);
  });

  it('marks the PGCD as going beyond the 2020 programme, by the owner’s decision of 2026-11-23 (item 3e.m1.r07)', () => {
    const beyond = Object.fromEntries(lessons3e.lessons.filter((l) => l.beyondProgramme).map((l) => [l.code, l.beyondProgramme.points]));
    expect(beyond).toMatchObject({ 'trouver-le-pgcd': ['P1', 'P2', 'P3'], 'fraction-irreductible': ['P4'] });
    for (const code of ['trouver-le-pgcd', 'fraction-irreductible']) {
      expect(lessons3e.lessons.find((l) => l.code === code).beyondProgramme.decidedOn, code).toBe('2026-11-23');
    }
    expect(lessons3e.lessons.find((l) => l.code === 'trouver-le-pgcd').programmeItems).toEqual(['3e.m1.r07']);
  });

  it('marks the four « very common » / « common » extras of R3, by the owner’s decision of 2026-11-30, as the LAST point of their lesson (three of them built since, 2026-12-05)', () => {
    const beyond = Object.fromEntries(lessons3e.lessons.filter((l) => l.beyondProgramme).map((l) => [l.code, l.beyondProgramme.points]));
    expect(beyond).toEqual({
      'trouver-le-pgcd': ['P1', 'P2', 'P3'],
      'fraction-irreductible': ['P4'],
      'difference-de-deux-carres': ['P4'],
      'reciproque-de-thales': ['P4'],
      'puissances-d-exposant-negatif': ['P4'],
      'fonction-affine': ['P4'],
    });
    for (const code of ['difference-de-deux-carres', 'reciproque-de-thales', 'puissances-d-exposant-negatif', 'fonction-affine']) {
      const l = lessons3e.lessons.find((x) => x.code === code);
      // `reciproque-de-thales` is the only one of the four still to build
      expect(l.status, code).toBe(code === 'reciproque-de-thales' ? 'coming_soon' : 'available');
      expect(l.beyondProgramme.decidedOn, code).toBe('2026-11-30');
      expect(l.beyondProgramme.points, code).toEqual([`P${l.pointsToLearn.length}`]);
      expect(l.beyondProgramme.note, code).toMatch(/R3/);
    }
  });

  it('closes every unit with its « Vers le brevet », whose point needs the last point of each lesson of the unit', () => {
    for (const u of units3e.units) {
      const syn = lessons3e.lessons.find((l) => l.code === u.synthesisLessonCode);
      const own = lessons3e.lessons.filter((l) => l.unitId === u.code && l.kind === 'lesson');
      expect(syn.pointPrerequisites.P1, u.code).toEqual(own.map((l) => `3e_${l.code}_P${l.pointsToLearn.length}`));
    }
  });
});

describe.each([
  ['6e', lessons6e, units6e, { units: 16, lessons: 82, points: 227, items: 107 }, /R2/],
  ['5e', lessons5e, units5e, { units: 13, lessons: 77, points: 226, items: 99 }, /R2/],
])('the %s catalogue', (grade, lessonFile, unitFile, n, research) => {
  const lessons = lessonFile.lessons;

  it(`holds ${n.units} units and ${n.lessons} lessons (${n.lessons - n.units} + ${n.units} syntheses), ${n.points} learning points`, () => {
    expect(unitFile.units).toHaveLength(n.units);
    expect(lessons).toHaveLength(n.lessons);
    expect(lessons.filter((l) => l.kind === 'synthesis')).toHaveLength(n.units);
    expect(lessons.reduce((k, l) => k + l.pointsToLearn.length, 0)).toBe(n.points);
  });

  it('closes every unit with its « Bilan », a rapid revision whose point needs the last point of each lesson of the unit', () => {
    for (const u of unitFile.units) {
      const syn = lessons.find((l) => l.code === u.synthesisLessonCode);
      expect(syn.code, u.code).toBe(`bilan-${u.code}`);
      expect(syn.title, u.code).toBe(`Bilan — ${u.title}`);
      expect(syn.description, u.code).toBe(
        'Une révision rapide de tout le chapitre : les idées, les règles, les pièges et les mots de ses leçons, une manipulation pour chacune, deux exercices résolus et un quiz.',
      );
      expect(syn.pointsToLearn, u.code).toEqual([`Résoudre un problème qui mobilise les capacités de l’unité « ${u.title} »`]);
      const own = lessons.filter((l) => l.unitId === u.code && l.kind === 'lesson');
      expect(syn.pointPrerequisites.P1, u.code).toEqual(own.map((l) => `${grade}_${l.code}_P${l.pointsToLearn.length}`));
    }
  });

  it(`declares every ${grade} item of the programme in at least one lesson, every lesson still to build`, () => {
    const declared = new Set(lessons.flatMap((l) => l.programmeItems));
    expect(declared.size).toBe(n.items);
    for (const l of lessons) {
      expect(l.status, l.code).toBe('coming_soon');
      expect(l.decisionStatus, l.code).toBe('draft');
    }
  });

  it('marks the points beyond its text, by the owner’s decision of 2026-11-30, always as the LAST points of their lesson', () => {
    const beyond = lessons.filter((l) => l.beyondProgramme);
    expect(beyond.length).toBeGreaterThan(0);
    for (const l of beyond) {
      const pts = l.beyondProgramme.points;
      expect(l.beyondProgramme.decidedOn, l.code).toBe('2026-11-30');
      expect(pts, l.code).toEqual(pts.map((_, k) => `P${l.pointsToLearn.length - pts.length + 1 + k}`));
      expect(l.beyondProgramme.note, l.code).toMatch(research);
    }
  });
});

describe('the 6e and 5e catalogues — their beyond-programme points', () => {
  it('lists the 6e points beyond the 2025 text, the divisibility tests by 3 and 9 included (national test of 5e, R1)', () => {
    const beyond = Object.fromEntries(lessons6e.lessons.filter((l) => l.beyondProgramme).map((l) => [l.code, l.beyondProgramme.points]));
    expect(beyond).toEqual({
      'tracer-des-perpendiculaires-et-des-paralleles': ['P2', 'P3', 'P4'],
      'problemes-de-multiplication-et-priorites': ['P3', 'P4'],
      'poser-une-division-euclidienne': ['P5'],
      'poser-une-division-decimale': ['P4'],
      'construire-un-triangle-de-mesures-donnees': ['P5'],
      'mediatrices-concourantes-d-un-triangle': ['P3'],
      'quadrilateres-particuliers': ['P3', 'P4'],
      'lire-et-construire-des-diagrammes': ['P2', 'P3'],
      'trajets-a-vitesse-constante': ['P2', 'P3', 'P4'],
      'patron-et-perspective-du-pave': ['P1', 'P2', 'P3'],
    });
    const division = lessons6e.lessons.find((l) => l.code === 'poser-une-division-euclidienne');
    expect(division.pointsToLearn.at(-1)).toMatch(/par 3 ou par 9/);
    expect(division.beyondProgramme.note).toMatch(/R1/);
  });

  it('lists the 5e points beyond the 2026 text', () => {
    const beyond = Object.fromEntries(lessons5e.lessons.filter((l) => l.beyondProgramme).map((l) => [l.code, l.beyondProgramme.points]));
    expect(beyond).toEqual({
      'criteres-par-3-et-9-et-diviseurs': ['P4', 'P5'],
      'du-pliage-au-demi-tour': ['P4'],
      'ce-que-conserve-le-demi-tour': ['P4'],
      'comparer-des-fractions': ['P4'],
      'construire-un-triangle-avec-peu-de-donnees': ['P4'],
      'coefficient-de-proportionnalite': ['P4'],
      'vitesse-moyenne-et-durees': ['P3', 'P4'],
    });
  });
});


describe('the 4e catalogue', () => {
  const lessons = lessons4e.lessons;

  it('holds 13 units and 71 lessons (58 + 13 syntheses), 208 learning points', () => {
    expect(units4e.units).toHaveLength(13);
    expect(lessons).toHaveLength(71);
    expect(lessons.filter((l) => l.kind === 'synthesis')).toHaveLength(13);
    expect(lessons.reduce((n, l) => n + l.pointsToLearn.length, 0)).toBe(208);
  });

  it('closes every unit with its « Bilan », a rapid revision whose point needs the last point of each lesson of the unit', () => {
    for (const u of units4e.units) {
      const syn = lessons.find((l) => l.code === u.synthesisLessonCode);
      expect(syn.code, u.code).toBe(`bilan-${u.code}`);
      expect(syn.title, u.code).toBe(`Bilan — ${u.title}`);
      expect(syn.description, u.code).toBe(
        'Une révision rapide de tout le chapitre : les idées, les règles, les pièges et les mots de ses leçons, une manipulation pour chacune, deux exercices résolus et un quiz.',
      );
      expect(syn.pointsToLearn, u.code).toEqual([`Résoudre un problème qui mobilise les capacités de l’unité « ${u.title} »`]);
      const own = lessons.filter((l) => l.unitId === u.code && l.kind === 'lesson');
      expect(syn.pointPrerequisites.P1, u.code).toEqual(own.map((l) => `4e_${l.code}_P${l.pointsToLearn.length}`));
    }
  });

  it('declares every 4e item of the programme in at least one lesson, every lesson still to build', () => {
    const declared = new Set(lessons.flatMap((l) => l.programmeItems));
    expect(declared.size).toBe(79);
    for (const l of lessons) {
      expect(l.status, l.code).toBe('coming_soon');
      expect(l.decisionStatus, l.code).toBe('draft');
    }
  });

  it('never reuses a 3e lesson or unit code', () => {
    const codes3e = new Set([...lessons3e.lessons.map((l) => l.code), ...units3e.units.map((u) => u.code)]);
    for (const c of [...lessons.map((l) => l.code), ...units4e.units.map((u) => u.code)]) expect(codes3e.has(c), c).toBe(false);
  });

  it('marks the points beyond the 4e text, by the owner’s decision of 2026-11-30, always as the LAST points of their lesson', () => {
    const beyond = Object.fromEntries(lessons.filter((l) => l.beyondProgramme).map((l) => [l.code, l.beyondProgramme.points]));
    expect(beyond).toEqual({
      'reciproque-de-pythagore': ['P4'],
      'developper-avec-la-distributivite': ['P3'],
      'puissances-d-un-nombre': ['P4'],
    });
    for (const l of lessons.filter((x) => x.beyondProgramme)) {
      expect(l.beyondProgramme.decidedOn, l.code).toBe('2026-11-30');
      expect(l.beyondProgramme.points.at(-1), l.code).toBe(`P${l.pointsToLearn.length}`);
      expect(l.beyondProgramme.note, l.code).toMatch(/R3/);
    }
  });
});
