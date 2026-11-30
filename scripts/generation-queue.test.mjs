import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { LESSONS, UNITS, GRADES } from '../packages/core/curriculum/fr/net/learningNet.js';

// The generation queue (written by learning-net-queue.mjs): the 3e year (the anchor grade), unit by unit, each 3e lesson
// preceded by the planned lessons of earlier grades it needs directly (4e, then 5e and 6e, which all got their lessons on
// 2026-11-30); then the rest of 4e, 5e and 6e.
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const { queue } = JSON.parse(readFileSync(join(ROOT, 'docs/curriculum/generation-queue.json'), 'utf8'));

describe('the generation queue', () => {
  it('holds every planned lesson once, the anchor grade in the order of the units of its year, each synthesis closing its unit', () => {
    const planned = LESSONS.filter((l) => l.status === 'planned');
    expect(queue.map((q) => q.code).sort()).toEqual(planned.map((l) => l.code).sort());
    const anchor = GRADES.at(-1).id;
    const unitRank = new Map(UNITS.filter((u) => u.grade === anchor).map((u) => [u.code, u.order]));
    const ranks = queue.filter((q) => q.grade === anchor).map((q) => unitRank.get(q.unit));
    expect(ranks.length).toBeGreaterThan(0);
    expect(ranks).toEqual([...ranks].sort((a, b) => a - b));
    for (const u of UNITS) {
      const ofUnit = queue.filter((q) => q.unit === u.code);
      // a unit whose synthesis is BUILT (the first one, 2026-11-26) has nothing left to close: it is out of the queue
      const synthesisPlanned = planned.some((l) => l.code === u.synthesisLessonCode);
      if (synthesisPlanned) expect(ofUnit.at(-1)?.code, u.code).toBe(u.synthesisLessonCode);
      else
        expect(
          ofUnit.map((q) => q.code),
          u.code,
        ).not.toContain(u.synthesisLessonCode);
    }
  });

  it('is written in French, never in Arabic', () => {
    const md = readFileSync(join(ROOT, 'docs/curriculum/GENERATION_QUEUE.md'), 'utf8');
    expect(md).not.toMatch(/[؀-ۿ]/);
    expect(JSON.stringify(queue)).not.toMatch(/[؀-ۿ]/);
  });
});
