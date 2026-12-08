import { describe, expect, it } from 'vitest';
import {
  addTry,
  askTex,
  atTex,
  calcTex,
  checkLock,
  equationTex,
  exprTex,
  levelOf,
  meetOf,
  nudgeFlag,
  outcomeAt,
  PLATES,
  RANGE,
  runWords,
  setPlate,
  spanOf,
  startFlag,
  startPlates,
  topOf,
  triedWords,
  writeOutcome,
  writeWords,
} from './lock';

const NB = ' ';
const NN = ' ';

describe('the lock: its mathematics', () => {
  it('a level is a·t + b, and the gate opens where the two are equal', () => {
    expect(levelOf([3, 2], 4)).toBe(14);
    expect(meetOf([3, 2, 1, 10])).toBe(4);
    expect(meetOf([2, 0, -1, 36])).toBe(12);
    expect(meetOf([2, 1, 2, 9])).toBeNull();
  });

  it('writes an expression the way a student writes it', () => {
    expect(exprTex([3, 2])).toBe('3x + 2');
    expect(exprTex([1, 10])).toBe('x + 10');
    expect(exprTex([-1, 30])).toBe('-x + 30');
    expect(exprTex([-2, 30])).toBe('-2x + 30');
    expect(exprTex([4, 0])).toBe('4x');
    expect(exprTex([0, 12])).toBe('12');
    expect(equationTex([3, 2, 1, 10])).toBe('3x + 2 = x + 10');
  });

  it('computes each member at HIS minute', () => {
    expect(calcTex([3, 2], 4)).toBe('3 \\times 4 + 2 = 14');
    expect(calcTex([1, 10], 4)).toBe('4 + 10 = 14');
    expect(calcTex([-2, 30], 3)).toBe('-2 \\times 3 + 30 = 24');
    expect(atTex([3, 2, 1, 10], 3)).toBe('3 \\times 3 + 2 = 11 \\qquad 3 + 10 = 13');
  });

  it('what the world shows at a minute', () => {
    expect(outcomeAt([3, 2, 1, 10], 4)).toEqual({ left: 14, right: 14, same: true, gap: 0 });
    expect(outcomeAt([3, 2, 1, 10], 3)).toEqual({ left: 11, right: 13, same: false, gap: 2 });
  });
});

describe('the lock: a wrong minute never tells the right one', () => {
  const nums = [3, 2, 1, 10];
  it('the line he reads while he sets his flag asks, it does not answer', () => {
    for (let T = 0; T <= 8; T += 1) {
      const line = askTex(nums, T);
      expect(line).toContain(`x = ${T}`);
      if (T !== 4) expect(line).not.toMatch(/x = 4\b/);
      expect(line).not.toContain('14');
    }
  });
  it('after a run that is not the meeting, Zéro says the two levels of HIS minute only', () => {
    for (const T of [1, 2, 3, 5, 6]) {
      const words = runWords(nums, T);
      expect(words).toContain('la porte reste fermée');
      expect(words).not.toMatch(/\$4\$/);
      expect(words).not.toContain('faux');
    }
    expect(runWords(nums, 4)).toContain('La porte s’ouvre');
  });
  it('a plate that does not say its basin: where it leaves the water, never the plate that was right', () => {
    const out = writeOutcome([3, 12, 5, 0], [3, 10, 5, 0], 4);
    expect(out).toEqual({ ok: false, part: { side: 'left', t: 0, his: 10, real: 12 } });
    const words = writeWords(out);
    expect(words).toContain('À gauche, au départ');
    expect(words).not.toContain('faux');
    const late = writeOutcome([3, 12, 5, 0], [3, 12, 4, 0], 4);
    expect(late.part).toEqual({ side: 'right', t: 1, his: 4, real: 5 });
    expect(writeWords(late)).toContain(`à $1$${NB}min`);
    expect(writeOutcome([3, 12, 5, 0], [3, 12, 5, 0], 4)).toEqual({ ok: true, part: null });
  });
});

describe('the lock: his handles', () => {
  it('the flag never starts on the meeting, and stays on the clock line', () => {
    for (const nums of [
      [3, 2, 1, 10],
      [2, 0, 1, 3],
      [5, 0, 2, 9],
      [4, 1, 1, 13],
    ]) {
      const span = spanOf({ pool: [nums] });
      expect(startFlag(nums, span)).not.toBe(meetOf(nums));
    }
    expect(nudgeFlag(3, 1, 8)).toBe(4);
    expect(nudgeFlag(8, 1, 8)).toBe(8);
    expect(nudgeFlag(0, -1, 8)).toBe(0);
    expect(nudgeFlag(3.4, 0, 8)).toBe(3);
  });
  it('his plates start empty of the answer and stay in their range', () => {
    expect(startPlates()).toEqual([1, 0, 1, 0]);
    expect(PLATES).toEqual(['a1', 'b1', 'a2', 'b2']);
    expect(setPlate([1, 0, 1, 0], 'b1', 12)).toEqual([1, 12, 1, 0]);
    expect(setPlate([1, 0, 1, 0], 'a2', -40)).toEqual([1, 0, RANGE.a[0], 0]);
    expect(setPlate([1, 0, 1, 0], 'b2', 400)).toEqual([1, 0, 1, RANGE.b[1]]);
    expect(setPlate([1, 0, 1, 0], 'zz', 4)).toEqual([1, 0, 1, 0]);
  });
  it('the clock line and the rulers hold every lock of a goal', () => {
    const G = {
      kind: 'meet',
      pool: [
        [3, 2, 1, 10],
        [2, 0, 1, 7],
      ],
    };
    const span = spanOf(G);
    expect(span).toBeGreaterThanOrEqual(7);
    expect(topOf(G, span)).toBeGreaterThanOrEqual(levelOf([3, 2], span));
    expect(spanOf({ pool: [[1, 0, 0, 2]], span: 30 })).toBe(30);
    expect(spanOf({ kind: 'write', pool: [[2, 5, 1, 9]], until: 4 })).toBe(4);
  });
});

describe('the lock: a `try` goal — free exploration', () => {
  const nums = [3, 2, 1, 10];
  it('each minute he runs is one row of his table: the two levels at HIS minute, sorted, never twice', () => {
    let rows = addTry([], nums, 6);
    rows = addTry(rows, nums, 1);
    expect(rows).toEqual([
      { T: 1, left: 5, right: 11 },
      { T: 6, left: 20, right: 16 },
    ]);
    expect(addTry(rows, nums, 6)).toBe(rows);
    // the meeting, if he lands on it, is a row like the others
    expect(addTry(rows, nums, 4)[1]).toEqual({ T: 4, left: 14, right: 14 });
  });
  it('a minute run again says so, in French typography, without naming any other minute', () => {
    expect(triedWords(6)).toBe(`Tu as déjà lancé la minute $6$${NB}: plante ton drapeau sur une autre.`);
    expect(triedWords(6)).not.toMatch(/\$4\$/);
  });
  it('checkLock: a « try » opens the place, explores ONE lock, seals nothing, has enough minutes', () => {
    const lock =
      (...goals) =>
      () =>
        checkLock({ kind: 'lock', goals });
    const TRY = { kind: 'try', pool: [nums], need: 3 };
    const WRITE = { kind: 'write', pool: [[2, 5, 1, 9]] };
    expect(lock(TRY, WRITE)).not.toThrow();
    expect(lock(WRITE, TRY)).toThrow(/goal 0/);
    expect(lock({ ...TRY, once: true })).toThrow(/seals nothing/);
    expect(lock({ ...TRY, evidence: () => null })).toThrow(/seals nothing/);
    expect(lock({ ...TRY, pool: [nums, [2, 3, 1, 8]] })).toThrow(/ONE lock/);
    expect(lock({ ...TRY, need: 10 })).toThrow(/different minutes/);
    // its lock must still be a lock: the levels meet on the clock line, no basin runs dry
    expect(lock({ ...TRY, pool: [[2, 1, 2, 9]] })).toThrow(/meet/);
    expect(lock({ ...TRY, pool: [[3, 2, -5, 26]], span: 8 })).toThrow(/dry/);
  });
});

describe('the lock: the data it refuses', () => {
  const ok = { kind: 'lock', goals: [{ kind: 'meet', pool: [[3, 2, 1, 10]] }] };
  it('takes a playable lock and gives it its defaults', () => {
    expect(checkLock(ok).unit).toBe('dm');
  });
  it('refuses what cannot be played', () => {
    const bad = (goal) => () => checkLock({ kind: 'lock', goals: [goal] });
    expect(() => checkLock({ kind: 'lock', goals: [] })).toThrow(/goals/);
    expect(bad({ kind: 'guess', pool: [[3, 2, 1, 10]] })).toThrow(/kind/);
    expect(bad({ kind: 'meet', pool: [[2, 1, 2, 9]] })).toThrow(/meet/);
    expect(bad({ kind: 'meet', pool: [[3, 10, 1, 2]] })).toThrow(/meet/);
    expect(bad({ kind: 'meet', pool: [[3, 2, 1, 9]] })).toThrow(/step/);
    expect(bad({ kind: 'meet', pool: [[3, 2, -5, 26]], span: 8 })).toThrow(/dry/);
    expect(bad({ kind: 'write', pool: [[12, 2, 1, 9]] })).toThrow(/rise/);
    expect(bad({ kind: 'write', pool: [[2, 2, 2, 2]] })).toThrow(/different/);
  });
  it('a one-launch lock has a meeting nobody guesses, and other numbers after a miss', () => {
    const once = (pool) => () => checkLock({ kind: 'lock', goals: [{ kind: 'meet', once: true, pool }] });
    expect(
      once([
        [3, 2, 1, 10],
        [5, 0, 2, 51],
      ]),
    ).toThrow(/guess/);
    expect(once([[5, 0, 2, 51]])).toThrow(/other numbers/);
    expect(
      once([
        [5, 0, 2, 51],
        [4, 3, 1, 42],
      ]),
    ).not.toThrow();
  });
});

describe('the lock: French typography', () => {
  it('no-break spaces before « : », « ! » and « ? », never an ordinary one', () => {
    const lines = [
      runWords([3, 2, 1, 10], 4),
      runWords([3, 2, 1, 10], 3),
      writeWords({ ok: true, part: null }),
      writeWords({ ok: false, part: { side: 'right', t: 2, his: 4, real: 5 } }),
      askTex([3, 2, 1, 10], 3),
    ];
    for (const line of lines) {
      expect(line).not.toMatch(/ [:;?!]/);
      expect(line).not.toContain('faux');
    }
    expect(runWords([3, 2, 1, 10], 4)).toContain(`${NN}!`);
    expect(runWords([3, 2, 1, 10], 3)).toContain(`${NB}:`);
  });
});
