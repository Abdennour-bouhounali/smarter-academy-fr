import { describe, it, expect } from 'vitest';
import legacy from './legacy_lessons_2026_2027.json';
import lock from './learning_points.lock.json';
import lessons6e from './lessons_6e_2026_2027.json';
import lessons5e from './lessons_5e_2026_2027.json';
import lessons4e from './lessons_4e_2026_2027.json';
import lessons3e from './lessons_3e_2026_2027.json';
import units6e from './units_6e_2026_2027.json';
import units5e from './units_5e_2026_2027.json';
import units4e from './units_4e_2026_2027.json';
import units3e from './units_3e_2026_2027.json';
import { LESSONS as NET_LESSONS } from './net/learningNet.js';
import { allCourseLevels, getLessonById, getLessonPath, getUnitById } from '../coursesData.js';
import { legacyLessonPath } from '../legacyLessons.js';

/**
 * THE LEGACY LESSONS (docs/architecture/LEGACY_LESSONS.md; owner, 2026-11-30: « keep the old code of the lesson, when i
 * create a new version of the lesson as game v2 we replace it »). An old chapter of the old site sits in a unit of the
 * net and stands for some of its lessons (`covers`); it must GO the day all of them are published.
 */
const LESSON_FILES = { '6e': lessons6e, '5e': lessons5e, '4e': lessons4e, '3e': lessons3e };
const UNIT_FILES = { '6e': units6e, '5e': units5e, '4e': units4e, '3e': units3e };
const netLesson = (grade, code) => LESSON_FILES[grade]?.lessons.find((l) => l.code === code) ?? null;
const NET_CODES = new Set(Object.values(LESSON_FILES).flatMap((f) => f.lessons.map((l) => l.code)));

describe('the legacy catalogue — fr/legacy_lessons_2026_2027.json', () => {
  it('places every old chapter in a unit of its own grade', () => {
    const wrong = legacy.lessons
      .filter((l) => !UNIT_FILES[l.grade]?.units.some((u) => u.code === l.unitId))
      .map((l) => `${l.code} (${l.grade}) → unit « ${l.unitId} »`);
    expect(wrong).toEqual([]);
  });

  it('lets an old chapter stand only for LESSONS of its grade (never a synthesis, never another grade)', () => {
    const wrong = legacy.lessons.flatMap((l) =>
      (l.covers ?? [])
        .filter((code) => netLesson(l.grade, code)?.kind !== 'lesson')
        .map((code) => `${l.code} (${l.grade}) covers « ${code} »: ${netLesson(l.grade, code) ? `a ${netLesson(l.grade, code).kind}` : 'not a lesson of its grade'}`),
    );
    expect(wrong).toEqual([]);
  });

  it('gives each old chapter a code of its own: no net lesson, no other old chapter, no retired one', () => {
    const codes = [...legacy.lessons.map((l) => l.code), ...(legacy.retired ?? []).map((l) => l.code)];
    expect(codes.filter((c, i) => codes.indexOf(c) !== i)).toEqual([]);
    expect(codes.filter((c) => NET_CODES.has(c))).toEqual([]);
  });

  it('THE REPLACEMENT RULE: an old chapter whose covering lessons are ALL published must be deleted', () => {
    const due = legacy.lessons
      .filter((l) => (l.covers ?? []).length > 0 && l.covers.every((code) => netLesson(l.grade, code)?.status === 'available'))
      .map((l) => `${l.code}: ${l.covers.join(', ')} are all available — node scripts/legacy/retire-lesson.mjs ${l.code}`);
    expect(due, 'publishing the last v2 lesson an old chapter stands for retires that chapter').toEqual([]);
  });

  it('holds each of the 82 old collège chapters once, live (= ported, since 2026-11-30) or retired', () => {
    const codes = [...legacy.lessons.map((l) => l.code), ...(legacy.retired ?? []).map((l) => l.code)];
    expect(new Set(codes).size).toBe(codes.length);
    expect(codes).toHaveLength(82);
  });
});

describe('a ported legacy lesson in the catalogue (coursesData.js)', () => {
  // every LIVE entry is ported (the index generator refuses a live entry without its folder)
  const entries = legacy.lessons;

  it.each(entries.map((e) => [e.code, e]))('%s is an AVAILABLE lesson, FIRST in its unit, at its old address', (code, e) => {
    const lesson = getLessonById(code);
    expect(lesson).toMatchObject({ id: code, kind: 'legacy', legacy: true, status: 'available', unitId: e.unitId, gradeId: e.grade });
    expect(lesson.path).toBe(legacyLessonPath(e));
    expect(getLessonPath(code)).toBe(lesson.path);
    // its points keep the old ids — the ones its boss final sends as evidence
    expect(lesson.learningPoints.map((p) => p.id)).toEqual(e.pointsToLearn.map((_, i) => `${e.grade}_${code}_P${i + 1}`));
    const unit = getUnitById(e.unitId);
    const legacyFirst = unit.lessons.findIndex((l) => l.kind !== 'legacy');
    expect(unit.lessons.findIndex((l) => l.id === code)).toBeLessThan(legacyFirst === -1 ? Infinity : legacyFirst);
  });

  it('is never a lesson of the learning net, of the lock of learning points, nor a synthesis', () => {
    const codes = new Set(entries.map((e) => e.code));
    expect(NET_LESSONS.filter((l) => codes.has(l.code)).map((l) => l.code)).toEqual([]);
    expect(Object.keys(lock.lessons).filter((c) => codes.has(c))).toEqual([]);
    for (const grade of allCourseLevels.flatMap((l) => l.grades)) {
      for (const chapter of grade.chapters) for (const unit of chapter.units) expect(unit.synthesis?.kind).not.toBe('legacy');
    }
  });

  it('enters the catalogue while live, leaves it once retired', () => {
    const inCatalogue = allCourseLevels
      .flatMap((l) => l.grades.flatMap((g) => g.chapters.flatMap((c) => c.lessons)))
      .filter((l) => l.kind === 'legacy')
      .map((l) => l.id);
    expect(inCatalogue.sort()).toEqual(legacy.lessons.map((l) => l.code).sort());
    const retired = new Set((legacy.retired ?? []).map((l) => l.code));
    expect(inCatalogue.filter((c) => retired.has(c))).toEqual([]);
  });
});
