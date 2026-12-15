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
  it('holds every planned lesson once, the anchor grade in the order of the units of its year', () => {
    const planned = LESSONS.filter((l) => l.status === 'planned');
    expect(queue.map((q) => q.code).sort()).toEqual(planned.map((l) => l.code).sort());
    const anchor = GRADES.at(-1).id;
    const unitRank = new Map(UNITS.filter((u) => u.grade === anchor).map((u) => [u.code, u.order]));
    const ranks = queue.filter((q) => q.grade === anchor).map((q) => unitRank.get(q.unit));
    // every planned lesson of the anchor grade is in the queue — none since 2026-12-15, when 3e's last four were built
    expect(ranks.length).toBe(planned.filter((l) => l.grade === anchor).length);
    expect(ranks).toEqual([...ranks].sort((a, b) => a - b));
  });

  it('is written in French, never in Arabic', () => {
    const md = readFileSync(join(ROOT, 'docs/curriculum/GENERATION_QUEUE.md'), 'utf8');
    expect(md).not.toMatch(/[؀-ۿ]/);
    expect(JSON.stringify(queue)).not.toMatch(/[؀-ۿ]/);
  });
});
