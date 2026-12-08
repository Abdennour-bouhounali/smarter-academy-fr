// The scene kind `level` — its pure part: where a pennant may hang, the judgement of his rope and his pennants, the
// words of a miss (what HIS choice gave, a count, never where), and the data the scene refuses to play.
import { describe, it, expect } from 'vitest';
import { checkLevel, foundWords, gridOf, hitsOf, judge, missWords, snapPeg } from './level';

const f = (x) => 10 * x * (10 - x);
const SPEC = () => ({
  kind: 'level',
  fn: { name: 'h', f },
  x: { lo: 0, hi: 8, step: 0.5, tick: 1, unit: 'km' },
  y: { lo: 0, hi: 300, tick: 50, step: 10, unit: 'm' },
  posts: [0, 1, 2, 3, 4, 5, 6, 7, 8],
  goals: [
    { kind: 'find', ground: 'posts', items: [240], spare: [160], need: 1, battery: 3 },
    { kind: 'find', ground: 'path', items: [240, 250], spare: [90], need: 2, battery: 5 },
    { kind: 'once', ground: 'path', pool: [210, 160] },
  ],
});
const but = (change) => {
  const s = SPEC();
  change(s);
  return s;
};

describe('the kind `level`: the rope and its pennants', () => {
  it('a pennant hangs over a stake of the table, or on any mark of the path', () => {
    const S = SPEC();
    expect(gridOf(S, 'posts')).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8]);
    expect(gridOf(S, 'path')).toHaveLength(17);
    expect(snapPeg(S, 'posts', 3.4)).toBe(3);
    expect(snapPeg(S, 'path', 3.4)).toBe(3.5);
    expect(snapPeg(S, 'path', 99)).toBe(8);
  });

  it('the meetings of the ground and a height: one or several', () => {
    const S = SPEC();
    expect(hitsOf(S, 240, 'path')).toEqual([4, 6]);
    expect(hitsOf(S, 250, 'path')).toEqual([5]);
    expect(hitsOf(S, 240, 'posts')).toEqual([4, 6]);
    expect(hitsOf(S, 90, 'path')).toEqual([1]);
  });

  it('the answer needs the rope at the height asked AND every meeting pegged, nothing else', () => {
    const S = SPEC();
    expect(judge(S, 240, 'path', 240, [6, 4])).toMatchObject({ ok: true, on: [4, 6], off: [], count: 2 });
    expect(judge(S, 240, 'path', 240, [4]).ok).toBe(false);
    expect(judge(S, 240, 'path', 240, [4, 6, 5]).ok).toBe(false);
    // pennants that sit right on a rope stretched at ANOTHER height are not the answer
    expect(judge(S, 240, 'path', 210, [3, 7])).toMatchObject({ ok: false, ropeOk: false, on: [3, 7] });
  });
});

describe('the kind `level`: a miss says what HIS choice gave', () => {
  it('a rope at another height: its height, never the meetings', () => {
    const s = missWords(SPEC(), 240, 'path', 200, [4]);
    expect(s).toMatch(/Ta corde est tendue à \$200\$\sm/);
    expect(s).not.toMatch(/\$4\$|\$6\$/);
  });

  it('a pennant where the path is elsewhere: the path’s height under it', () => {
    const s = missWords(SPEC(), 240, 'path', 240, [3]);
    expect(s).toMatch(/Sous ton fanion de \$3\$\skm, le sentier est à \$210\$\sm/);
    expect(s).not.toMatch(/\$4\$|\$6\$/);
  });

  it('one pennant of two: a count, never the place of the other', () => {
    const s = missWords(SPEC(), 240, 'path', 240, [4]);
    expect(s).toContain('plus d’une fois');
    expect(s).not.toContain('$6$');
    expect(missWords(SPEC(), 240, 'posts', 240, [4])).toContain('un poteau');
  });

  it('the answer is said with the lesson’s words: one antecedent, or several', () => {
    expect(foundWords(SPEC(), 240, 'path', [4, 6])).toContain('les antécédents de $240$ par $h$ sont $4$ et $6$');
    expect(foundWords(SPEC(), 250, 'path', [5])).toContain('$250$ a un seul antécédent par $h$');
    expect(foundWords(SPEC(), 240, 'posts', [4, 6])).toMatch(/^Dans le tableau/);
  });
});

describe('the kind `level`: data the scene cannot play', () => {
  it('the lesson’s shape is playable', () => {
    expect(() => checkLevel(SPEC())).not.toThrow();
  });

  it.each([
    ['no function', (s) => delete s.fn.f],
    ['no stake', (s) => (s.posts = [])],
    ['a stake off the grid', (s) => s.posts.push(8.25)],
    ['a height that is not a mark of the pole', (s) => (s.goals[1].items = [245])],
    ['a height the ground never has', (s) => (s.goals[1].items = [260])],
    ['a height the table does not hold', (s) => (s.goals[0].items = [250, 187.5])],
    ['a path that crosses between two marks', (s) => ((s.x.step = 1), (s.goals[1].items = [200]))],
    ['fewer asks than needed', (s) => (s.goals[1].need = 9)],
    ['a one launch with a single meeting', (s) => (s.goals[2].pool = [250])],
    ['a goal with no ground', (s) => delete s.goals[0].ground],
    ['a battery of nine', (s) => (s.goals[0].battery = 9)],
    ['an unknown goal', (s) => s.goals.push({ kind: 'dance', ground: 'path', battery: 2 })],
  ])('%s throws', (_, change) => {
    expect(() => checkLevel(but(change))).toThrow(/^level:/);
  });
});
