import { describe, expect, it } from 'vitest';
import { answer, checkWarmup, current, deal, report, start } from './warmup';

const SKILLS = {
  a: {
    name: 'A',
    recall: 'rappel A',
    ex: 'ex A',
    more: [{ q: 'a2', o: ['1', '2', '3'], a: 0, why: 'w' }],
    lesson: { title: 'Leçon A', path: '/courses/college/5e/x/a' },
  },
  b: { name: 'B', recall: 'rappel B', more: [{ q: 'b2', o: ['1', '2', '3'], a: 2, why: 'w' }] },
};
const SPEC = {
  kind: 'warmup',
  skills: SKILLS,
  items: [
    { skill: 'a', q: 'a1', o: ['x', 'y', 'z'], a: 0, why: 'parce que', no: ['', 'pas y', 'pas z'] },
    { skill: 'b', q: 'b1', o: ['x', 'y', 'z'], a: 1, why: 'parce que' },
  ],
};

describe('the warm-up ride — rules', () => {
  it('refuses a list the ride cannot play', () => {
    expect(() => checkWarmup(SPEC)).not.toThrow();
    expect(() => checkWarmup({ ...SPEC, items: [SPEC.items[0]] })).toThrow(/two questions/);
    expect(() => checkWarmup({ ...SPEC, items: [{ ...SPEC.items[0], o: ['x', 'x', 'z'] }, SPEC.items[1]] })).toThrow(
      /three different/,
    );
    expect(() => checkWarmup({ ...SPEC, skills: { ...SKILLS, b: { ...SKILLS.b, more: [] } } })).toThrow(/second try/);
    expect(() =>
      checkWarmup({ ...SPEC, skills: { ...SKILLS, b: { ...SKILLS.b, lesson: { title: 'x', path: 'x' } } } }),
    ).toThrow(/link/);
  });

  it('deals the three answers anew, and knows which lane is right', () => {
    const seen = new Set();
    for (let n = 0; n < 60; n += 1) {
      const d = deal(SPEC.items[0]);
      expect(d.lanes.map((l) => l.t).sort()).toEqual(['x', 'y', 'z']);
      expect(d.lanes[d.right].src).toBe(0);
      seen.add(d.right);
    }
    expect(seen.size).toBe(3);
  });

  it('a right lane goes on; nothing is to revise', () => {
    let run = start(SPEC);
    let r = answer(SPEC, run, 0);
    expect(r.ok).toBe(true);
    expect(r.say).toBe('parce que');
    r = answer(SPEC, r.run, 1);
    run = r.run;
    expect(run.over).toBe(true);
    expect(run.miss).toBe(0);
    expect(report(SPEC, run).map((l) => l.ok)).toEqual([true, true]);
  });

  it('another lane says what is wrong with HIS choice, never the right answer, then ONE other question of the skill', () => {
    const r = answer(SPEC, start(SPEC), 1);
    expect(r.ok).toBe(false);
    expect(r.say).toBe('pas y');
    expect(r.say).not.toContain('x');
    expect(r.run.second).toBe(true);
    expect(current(SPEC, r.run).q).toBe('a2');
    // whatever he answers to the second question, the road goes on
    const again = answer(SPEC, r.run, 2);
    expect(again.run.i).toBe(1);
    expect(again.run.second).toBe(false);
    // with no line of its own, the world gives the skill's reminder
    expect(answer(SPEC, again.run, 0).say).toBe('rappel B');
  });

  it('the end card: each skill acquired or to revise, with its reminder and its lesson', () => {
    let run = answer(SPEC, start(SPEC), 2).run;
    run = answer(SPEC, run, 0).run;
    run = answer(SPEC, run, 1).run;
    expect(run.over).toBe(true);
    expect(report(SPEC, run)).toEqual([
      { id: 'a', name: 'A', ok: false, recall: 'rappel A', ex: 'ex A', lesson: SKILLS.a.lesson },
      { id: 'b', name: 'B', ok: true, recall: 'rappel B', ex: null, lesson: null },
    ]);
  });
});
