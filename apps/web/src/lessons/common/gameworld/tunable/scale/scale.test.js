import { describe, expect, it } from 'vitest';
import {
  askTex,
  checkScale,
  checkTex,
  HANDLES,
  limitsOf,
  loadOf,
  outcomeOf,
  pansOf,
  runWords,
  sackOf,
  setHandle,
  startHis,
  takenOf,
  winOf,
} from './scale';

const NB = ' ';
const NN = ' ';

describe('the scale: its mathematics', () => {
  it('a sack weighs what keeps the two pans equal', () => {
    expect(sackOf([3, 2, 1, 8])).toBe(3);
    expect(sackOf([5, 7, 2, 43])).toBe(12);
    expect(sackOf([3, 2, 1, 9])).toBeNull();
    expect(sackOf([2, 1, 2, 9])).toBeNull();
    expect(loadOf([3, 2], 3)).toBe(11);
  });
  it('his gesture is on both pans in a `solve` goal, on the right one in an `even` goal', () => {
    expect(pansOf('solve', [5, 7, 2, 43], { sacs: 2, kg: 7, x: 0 })).toEqual([
      [3, 0],
      [0, 36],
    ]);
    expect(takenOf('solve', [5, 7, 2, 43], { sacs: 2, kg: 7, x: 0 })).toEqual([
      [2, 7],
      [2, 7],
    ]);
    expect(pansOf('even', [3, 5, 2, 8, 1, 2], { sacs: 1, kg: 0 })).toEqual([
      [2, 3],
      [1, 8],
    ]);
    expect(takenOf('even', [3, 5, 2, 8, 1, 2], { sacs: 1, kg: 0 })).toEqual([
      [1, 2],
      [1, 0],
    ]);
    expect(pansOf('check', [4, 3, 2, 17, 7], { left: 0, right: 0 })).toEqual([
      [4, 3],
      [2, 17],
    ]);
  });
  it('he can never take more than a pan has', () => {
    expect(limitsOf('solve', [5, 7, 2, 43])).toEqual({ sacs: 2, kg: 7, x: 99 });
    expect(limitsOf('even', [3, 5, 2, 8, 1, 2])).toEqual({ sacs: 2, kg: 8 });
    const his = startHis('solve');
    expect(his).toEqual({ sacs: 0, kg: 0, x: 0 });
    expect(setHandle(his, 'sacs', 9, limitsOf('solve', [5, 7, 2, 43])).sacs).toBe(2);
    expect(setHandle(his, 'kg', -3, limitsOf('solve', [5, 7, 2, 43]))).toBe(his);
    expect(setHandle(his, 'zz', 3, {})).toBe(his);
    expect(Object.keys(HANDLES)).toEqual(['even', 'solve', 'check']);
  });
});

describe('the scale: the launch', () => {
  it('an `even` goal: the beam stays level when both pans lost the same weight, whatever the gesture', () => {
    const nums = [3, 5, 2, 8, 1, 2]; // x = 3
    expect(outcomeOf('even', nums, { sacs: 1, kg: 2 })).toMatchObject({ ok: true, lean: 0 });
    // one sack weighs 3 kg: 5 kg off the right pan weigh as much as a sack and 2 kg
    expect(outcomeOf('even', nums, { sacs: 0, kg: 5 })).toMatchObject({ ok: true, lean: 0 });
    expect(outcomeOf('even', nums, { sacs: 1, kg: 0 })).toMatchObject({ ok: false, lean: -1 });
    expect(outcomeOf('even', nums, { sacs: 2, kg: 2 })).toMatchObject({ ok: false, lean: 1 });
  });
  it('a `solve` goal weighs one sack against HIS kilograms', () => {
    const nums = [5, 7, 2, 43];
    expect(outcomeOf('solve', nums, { sacs: 2, kg: 7, x: 12 })).toEqual({ ok: true, lean: 0, left: 12, right: 12 });
    expect(outcomeOf('solve', nums, { sacs: 0, kg: 0, x: 12 }).ok).toBe(true);
    expect(outcomeOf('solve', nums, { sacs: 2, kg: 7, x: 9 })).toMatchObject({ ok: false, lean: 1 });
    expect(outcomeOf('solve', nums, { sacs: 2, kg: 7, x: 20 })).toMatchObject({ ok: false, lean: -1 });
  });
  it('a `check` goal: both members at the customer’s number, a solution or not', () => {
    const yes = [4, 3, 2, 17, 7];
    expect(outcomeOf('check', yes, { left: 31, right: 31 })).toMatchObject({ ok: true, same: true, lean: 0 });
    const no = [4, 3, 2, 17, 6];
    expect(outcomeOf('check', no, { left: 27, right: 29 })).toMatchObject({ ok: true, same: false, lean: -1 });
    expect(outcomeOf('check', no, { left: 27, right: 27 })).toMatchObject({ ok: false, part: 'right' });
    expect(outcomeOf('check', no, { left: 24, right: 29 })).toMatchObject({ ok: false, part: 'left' });
    expect(checkTex(no)).toBe('4 \\times 6 + 3 = 27 \\qquad 2 \\times 6 + 17 = 29');
  });
  it('« Démo ▸ » sets the handles that win', () => {
    expect(outcomeOf('even', [3, 5, 2, 8, 1, 2], winOf('even', [3, 5, 2, 8, 1, 2])).ok).toBe(true);
    expect(winOf('solve', [5, 7, 2, 43])).toEqual({ sacs: 2, kg: 7, x: 12 });
    expect(outcomeOf('check', [4, 3, 2, 17, 6], winOf('check', [4, 3, 2, 17, 6])).ok).toBe(true);
  });
});

describe('the scale: a wrong announcement never tells the right one', () => {
  const nums = [5, 7, 2, 43]; // x = 12
  it('the formula line asks the equation that remains at HIS weight', () => {
    expect(askTex('solve', nums, { sacs: 0, kg: 0, x: 0 })).toContain('5x + 7 = 2x + 43');
    expect(askTex('solve', nums, { sacs: 2, kg: 7, x: 9 })).toBe(`3x = 36 \\quad \\text{pour } x = 9${NN}?`);
    for (let x = 0; x < 30; x += 1) {
      if (x !== 12) expect(askTex('solve', nums, { sacs: 0, kg: 0, x })).not.toMatch(/x = 12\b/);
    }
    expect(askTex('even', [3, 5, 2, 8, 1, 2], { sacs: 0, kg: 0 })).toBe('2x + 3 \\;\\overset{?}{=}\\; 2x + 8');
  });
  it('after a weighing that tips, Zéro says HIS kilograms only', () => {
    for (const x of [3, 9, 11, 13, 40]) {
      const words = runWords('solve', nums, { sacs: 0, kg: 0, x });
      expect(words).toContain('la balance penche');
      expect(words).not.toMatch(/\$12\$/);
      expect(words).not.toContain('faux');
    }
    expect(runWords('solve', nums, { sacs: 0, kg: 0, x: 12 })).toContain('en équilibre');
    expect(runWords('even', [3, 5, 2, 8, 1, 2], { sacs: 1, kg: 0 })).not.toMatch(/\$\d/);
  });
  it('a `check` run says what the pan carries beside what he announced', () => {
    const no = [4, 3, 2, 17, 6];
    expect(runWords('check', no, { left: 24, right: 29 })).toContain(`$27$${NB}kg${NN}; tu annonçais $24$${NB}kg`);
    expect(runWords('check', no, { left: 27, right: 29 })).toContain('n’est pas la solution');
    expect(runWords('check', [4, 3, 2, 17, 7], { left: 31, right: 31 })).toContain('est bien la solution');
  });
});

describe('the scale: the data it refuses', () => {
  const bad = (goal) => () => checkScale({ kind: 'scale', goals: [goal] });
  it('takes a playable scale and gives it its defaults', () => {
    const S = checkScale({ kind: 'scale', goals: [{ kind: 'solve', pool: [[3, 2, 1, 8]] }] });
    expect(S.unit).toBe('kg');
    expect(S.seller).toBe('Le marchand');
  });
  it('refuses what cannot be played', () => {
    expect(() => checkScale({ kind: 'scale', goals: [] })).toThrow(/goals/);
    expect(bad({ kind: 'guess', pool: [[3, 2, 1, 8]] })).toThrow(/kind/);
    expect(bad({ kind: 'solve', pool: [[3, 2, 1, 9]] })).toThrow(/whole number/);
    expect(bad({ kind: 'solve', pool: [[3, 2, 1]] })).toThrow(/integers/);
    expect(bad({ kind: 'solve', pool: [[12, 2, 1, 13]] })).toThrow(/ten sacks/);
    expect(bad({ kind: 'even', pool: [[3, 5, 2, 8, 0, 0]] })).toThrow(/takes something/);
    expect(bad({ kind: 'even', pool: [[3, 5, 2, 8, 3, 0]] })).toThrow(/both pans/);
    expect(bad({ kind: 'check', pool: [[9, 3, 2, 17, 200]] })).toThrow(/announce/);
  });
  it('a one-launch goal has numbers nobody guesses, and others after a miss', () => {
    const once = (kind, pool) => bad({ kind, once: true, pool });
    expect(
      once('solve', [
        [3, 2, 1, 8],
        [5, 7, 2, 43],
      ]),
    ).toThrow(/guess/);
    expect(once('solve', [[5, 7, 2, 43]])).toThrow(/other numbers/);
    expect(
      once('solve', [
        [5, 7, 2, 43],
        [4, 9, 1, 60],
      ]),
    ).not.toThrow();
    expect(
      once('check', [
        [4, 3, 2, 17, 3],
        [4, 3, 2, 17, 7],
      ]),
    ).toThrow(/guess/);
  });
});

describe('the scale: French typography', () => {
  it('no ordinary space before « : ; ? ! », never « faux »', () => {
    const lines = [
      runWords('even', [3, 5, 2, 8, 1, 2], { sacs: 1, kg: 2 }),
      runWords('even', [3, 5, 2, 8, 1, 2], { sacs: 1, kg: 0 }),
      runWords('solve', [5, 7, 2, 43], { sacs: 0, kg: 0, x: 12 }),
      runWords('solve', [5, 7, 2, 43], { sacs: 0, kg: 0, x: 4 }),
      runWords('check', [4, 3, 2, 17, 6], { left: 24, right: 29 }),
      runWords('check', [4, 3, 2, 17, 6], { left: 27, right: 29 }),
      runWords('check', [4, 3, 2, 17, 7], { left: 31, right: 31 }),
      askTex('solve', [5, 7, 2, 43], { sacs: 0, kg: 0, x: 4 }),
    ];
    for (const line of lines) {
      expect(line).not.toMatch(/ [:;?!]/);
      expect(line).not.toContain('faux');
    }
    expect(runWords('solve', [5, 7, 2, 43], { sacs: 0, kg: 0, x: 12 })).toContain(`${NN}!`);
    expect(runWords('even', [3, 5, 2, 8, 1, 2], { sacs: 1, kg: 0 })).toContain(`${NB}:`);
  });
});
