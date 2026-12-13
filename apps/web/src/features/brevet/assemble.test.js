import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { advisedMinutes, assemblePaper, fits, paperFromRefs, PARTS, refsOf, SCALE, scopeOf, seedOf, sizeFor } from './assemble';
import { brevetCatalogue } from './catalogue';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../../../content/practice/3e');
const cache = new Map();
/** The REAL bank, read from the files the practice space serves. */
const loadReal = async (lesson, level, id) => {
  const key = `${lesson}/${level}/${id}`;
  if (!cache.has(key)) {
    const file = path.join(ROOT, lesson, `level-${level}`, `${id}.json`);
    cache.set(key, fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : null);
  }
  return cache.get(key);
};

const catalogue = brevetCatalogue('3e');
const byLesson = new Map(catalogue.map((l) => [l.lesson, l]));
const all = scopeOf(catalogue, null);
const items = (paper) => paper.parts.flatMap((p) => p.items.map((it) => ({ ...it, part: p.key })));

/** The balance every paper must hold. */
function expectBalanced(paper, lessons) {
  const its = items(paper);
  const lessonIds = its.map((it) => it.lesson);
  expect(new Set(lessonIds).size, 'never two exercises of the same lesson').toBe(lessonIds.length);
  for (const it of its) expect(lessons.some((l) => l.lesson === it.lesson), `${it.lesson} is in the scope`).toBe(true);
  const auto = paper.parts.find((p) => p.key === 'auto');
  const prob = paper.parts.find((p) => p.key === 'prob');
  expect(auto.items.every((it) => it.level === 1 && it.ex.brevet === 1 && it.ex.calculator === false)).toBe(true);
  expect(prob.items.every((it) => [4, 5].includes(it.level) && it.ex.brevet === 2)).toBe(true);
  // the problems: each from its own chapter while the scope has chapters enough; the themes spread before one comes twice
  const probUnits = prob.items.map((it) => byLesson.get(it.lesson).unit);
  const unitsInScope = new Set(lessons.map((l) => l.unit)).size;
  expect(new Set(probUnits).size).toBe(Math.min(probUnits.length, unitsInScope));
  const themesInScope = new Set(lessons.map((l) => l.theme)).size;
  const probThemes = new Set(prob.items.map((it) => byLesson.get(it.lesson).theme)).size;
  expect(probThemes).toBe(Math.min(prob.items.length, themesInScope));
  // the time: within each part's budget, about 45 minutes in all
  expect(auto.minutes).toBeLessThanOrEqual(PARTS[0].budget);
  expect(prob.minutes).toBeLessThanOrEqual(PARTS[1].budget);
  expect(paper.minutes).toBe(auto.minutes + prob.minutes);
  expect(advisedMinutes(paper)).toBeLessThanOrEqual(50);
  for (const it of its) expect(fits(it.ex, PARTS.find((p) => p.key === it.part))).toBe(true);
}

describe('the bank behind the brevet blanc', () => {
  it('every 3e lesson with a bank is in the catalogue, with automatisms and problems', () => {
    expect(catalogue.length).toBeGreaterThanOrEqual(40);
    for (const l of catalogue) {
      expect(l.ids[1].length, `${l.lesson} level 1`).toBeGreaterThan(0);
      expect(l.ids[4].length + l.ids[5].length, `${l.lesson} levels 4–5`).toBeGreaterThan(0);
    }
  });
});

describe('assemblePaper — the real bank', () => {
  it('is deterministic: the same seed gives the same paper', async () => {
    const a = await assemblePaper({ seed: 'graine-1', lessons: all, load: loadReal });
    const b = await assemblePaper({ seed: 'graine-1', lessons: [...all].reverse(), load: loadReal });
    expect(refsOf(a)).toEqual(refsOf(b));
    const c = await assemblePaper({ seed: 'graine-2', lessons: all, load: loadReal });
    expect(refsOf(c)).not.toEqual(refsOf(a));
  });

  it('makes a full mini paper on all chapters: 4 automatisms + 4 problems, balanced, for many seeds', async () => {
    for (let k = 0; k < 40; k += 1) {
      const paper = await assemblePaper({ seed: k * 7919, lessons: all, load: loadReal });
      expect(paper).not.toBeNull();
      expect(paper.parts.map((p) => [p.key, p.items.length])).toEqual([
        ['auto', 4],
        ['prob', 4],
      ]);
      expectBalanced(paper, all);
      expect(paper.minutes).toBeGreaterThanOrEqual(25);
    }
  });

  it('keeps to the chapters his class has seen', async () => {
    const seenUnits = ['multiples-et-diviseurs', 'developper-et-factoriser', 'thales-et-triangles-semblables'];
    const scope = scopeOf(catalogue, seenUnits);
    expect(scope.length).toBe(11);
    for (let k = 0; k < 20; k += 1) {
      const paper = await assemblePaper({ seed: `classe-${k}`, lessons: scope, load: loadReal });
      expect(paper).not.toBeNull();
      expectBalanced(paper, scope);
      for (const it of items(paper)) expect(seenUnits).toContain(byLesson.get(it.lesson).unit);
    }
  });

  it('shrinks honestly on a small scope, and refuses one too small', async () => {
    const one = scopeOf(catalogue, ['multiples-et-diviseurs']);
    const paper = await assemblePaper({ seed: 3, lessons: one, load: loadReal });
    expect(paper.parts.map((p) => p.items.length)).toEqual([2, 2]);
    expectBalanced(paper, one);
    const tiny = scopeOf(catalogue, ['programmer-avec-des-blocs']);
    expect(await assemblePaper({ seed: 3, lessons: tiny, load: loadReal })).toBeNull();
  });

  it('never the same exercise twice while the bank allows: ten papers in a row share nothing', async () => {
    const used = [];
    for (let k = 0; k < 10; k += 1) {
      const paper = await assemblePaper({ seed: `suite-${k}`, lessons: all, used, load: loadReal });
      const ids = refsOf(paper).map((r) => r.id);
      for (const id of ids) expect(used).not.toContain(id);
      used.push(...ids);
    }
  });

  it('is rebuilt from its references (resume, a correction read later)', async () => {
    const paper = await assemblePaper({ seed: 'reprise', lessons: all, load: loadReal });
    const again = await paperFromRefs(paper.seed, refsOf(paper), loadReal);
    expect(refsOf(again)).toEqual(refsOf(paper));
    expect(again.minutes).toBe(paper.minutes);
    expect(await paperFromRefs('x', [{ part: 'auto', lesson: 'trouver-le-pgcd', level: 1, id: 'nope' }], loadReal)).toBeNull();
  });
});

describe('assemblePaper — rules on a synthetic bank', () => {
  const sheet = (id, brevet, minutes, extra = {}) => ({
    id,
    brevet,
    calculator: brevet === 2,
    metadata: { estimatedMinutes: minutes, exam: { points: '03' } },
    questions: [{ id: 'q1', answerType: 'rational' }],
    ...extra,
  });
  const lesson = (code, unit, theme) => ({ lesson: code, unit, theme, ids: { 1: [`${code}-a1`, `${code}-a2`], 4: [`${code}-p1`], 5: [`${code}-p2`] } });
  const load = async (code, level, id) => (level === 1 ? sheet(id, 1, 3) : sheet(id, 2, 6));

  it('sizes the paper on the scope', () => {
    expect(sizeFor(3)).toBeNull();
    expect(sizeFor(4)).toEqual({ auto: 2, prob: 2 });
    expect(sizeFor(6)).toEqual({ auto: 3, prob: 3 });
    expect(sizeFor(8)).toEqual({ auto: 4, prob: 4 });
    expect(sizeFor(40)).toEqual({ auto: 4, prob: 4 });
  });

  it('spreads the problems over the themes before a theme comes twice', async () => {
    const lessons = [
      lesson('n1', 'u1', 'nombres'),
      lesson('n2', 'u2', 'nombres'),
      lesson('n3', 'u3', 'nombres'),
      lesson('g1', 'u4', 'geometrie'),
      lesson('f1', 'u5', 'fonctions'),
      lesson('n4', 'u6', 'nombres'),
      lesson('n5', 'u7', 'nombres'),
      lesson('n6', 'u8', 'nombres'),
    ];
    for (let k = 0; k < 30; k += 1) {
      const paper = await assemblePaper({ seed: k, lessons, load });
      const prob = paper.parts[1].items.map((it) => it.lesson);
      expect(prob).toEqual(expect.arrayContaining(['g1', 'f1']));
    }
  });

  it('refuses a sheet that is not of its part (no exam metadata, wrong tag, calculator in part 1, too long)', () => {
    expect(fits(sheet('x', 1, 3), PARTS[0])).toBe(true);
    expect(fits({ ...sheet('x', 1, 3), metadata: { estimatedMinutes: 3 } }, PARTS[0])).toBe(false);
    expect(fits(sheet('x', 2, 3), PARTS[0])).toBe(false);
    expect(fits({ ...sheet('x', 1, 3), calculator: true }, PARTS[0])).toBe(false);
    expect(fits(sheet('x', 1, 9), PARTS[0])).toBe(false);
    expect(fits(sheet('x', 2, 13), PARTS[1])).toBe(false);
    expect(fits({ ...sheet('x', 2, 6), questions: [{ id: 'q', answerType: 'point' }] }, PARTS[1])).toBe(false);
  });

  it('a seed of any kind is a number', () => {
    expect(seedOf('abc')).toBe(seedOf('abc'));
    expect(seedOf('abc')).not.toBe(seedOf('abd'));
    expect(seedOf(42)).toBe(42);
    expect(SCALE).toBe(20);
  });
});
