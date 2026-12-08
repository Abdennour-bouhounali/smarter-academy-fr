// The scene kind `flow` — its pure part: the machine and its path, the ranges, the till, building from slots, the board,
// dealing, the neutral words (never a verdict, never the right answer before the run), and the check of a place's data.
import { describe, it, expect } from 'vitest';
import { stringsIn, typographyErrors } from '../../kit/authoring/test/suites';
import {
  antecedentsOf,
  backDigit,
  boardRows,
  checkFlow,
  cycleKind,
  dealNext,
  inputsOf,
  machineOf,
  modsOfSlots,
  nudge,
  reverseWords,
  rowWords,
  slotsTex,
  againWords,
  tillWords,
  typeDigit,
} from './flow';

const G = machineOf({ name: 'g', mods: 'times:4|plus:3', unitX: 'menus', unitY: '€' });
const serve = { kind: 'serve', xs: [3, 5, 2], spare: [6, 4, 8], need: 3, battery: 5 };
const spec = (goals, mods = 'times:4|plus:3') => ({ kind: 'flow', machine: { name: 'g', mods }, goals });

describe('the machine', () => {
  it('reads the atelier’s modules', () => {
    expect(G.mods.map((m) => [m.k, m.n])).toEqual([
      ['times', 4],
      ['plus', 3],
    ]);
    expect(G.f(3)).toBe(15);
  });
  it('ranges, handles and the till', () => {
    expect(inputsOf([0.5, 2, 0.5])).toEqual([0.5, 1, 1.5, 2]);
    expect(nudge(1, -3, [0.5, 30, 0.5])).toBe(0.5);
    expect(nudge(29.5, 4, [0.5, 30, 0.5])).toBe(30);
    expect(nudge(1, 3, [0.5, 30, 0.5])).toBe(2.5);
    expect(antecedentsOf(machineOf({ name: 'p', mods: 'times:2|plus:1' }).mods, 6, [0.5, 30, 0.5])).toEqual([2.5]);
    expect(typeDigit(1, 5)).toBe(15);
    expect(typeDigit(151, 2)).toBe(2);
    expect(backDigit(151)).toBe(15);
    expect(backDigit(0)).toBe(0);
  });
});

describe('building a machine', () => {
  it('a slot cycles empty → × → + → − and keeps its number', () => {
    expect(cycleKind(null, 1)).toEqual({ k: 'times', n: 2 });
    expect(cycleKind({ k: 'times', n: 6 }, 1)).toEqual({ k: 'plus', n: 6 });
    expect(cycleKind({ k: 'minus', n: 6 }, 1)).toBe(null);
    expect(cycleKind(null, -1)).toEqual({ k: 'minus', n: 2 });
  });
  it('the board after HIS machine: what each row gets, beside what it wants', () => {
    const truth = machineOf({ name: 'h', mods: 'times:6|plus:2' }).mods;
    const his = [
      { k: 'times', n: 6 },
      { k: 'plus', n: 3 },
    ];
    expect(slotsTex(his)).toBe('6x + 3');
    expect(slotsTex([null, null])).toBe('x');
    expect(modsOfSlots([null, { k: 'plus', n: 2 }]).length).toBe(1);
    expect(boardRows([2, 5], truth, his)).toEqual([
      { x: 2, want: 14, got: 15, ok: false },
      { x: 5, want: 32, got: 33, ok: false },
    ]);
    expect(
      boardRows([2], truth, [
        { k: 'times', n: 6 },
        { k: 'plus', n: 2 },
      ])[0].ok,
    ).toBe(true);
  });
  it('dealing: never the same order twice', () => {
    expect(dealNext([37, 29, 46], [])).toBe(37);
    expect(dealNext([37, 29, 46], [37])).toBe(29);
    expect(dealNext([37, 29], [37, 29])).toBe(null);
  });
});

describe('the words of the world', () => {
  it('say what each showed — a miss never names the right answer before the run, never « faux »', () => {
    const lines = [
      tillWords(15, 15, '€'),
      tillWords(16, 15, '€'),
      rowWords({ x: 2, want: 14, got: 15 }, 'parties', '€'),
      rowWords({ x: 2, want: 14, got: 14 }, 'parties', '€'),
      reverseWords(4, 9, 9, 'heures', '€'),
      reverseWords(3, 7, 9, 'heures', '€'),
    ];
    expect(lines[1]).toContain('Ta caisse annonçait $16$');
    expect(lines[1]).toContain('La machine a compté $15$');
    expect(lines[5]).not.toContain('$4$');
    for (const s of stringsIn(lines)) {
      expect(typographyErrors(s), s).toEqual([]);
      expect(/\bfaux\b/i.test(s), s).toBe(false);
    }
  });
});

describe('checkFlow', () => {
  it('accepts a place the scene can play', () => {
    const s = checkFlow(spec([serve, { kind: 'once', mode: 'image', pool: [37, 29, 46] }]));
    expect(s.machine.f(37)).toBe(151);
  });
  it('refuses data the scene cannot play', () => {
    expect(() => checkFlow({ kind: 'flow', goals: [serve] })).toThrow(/machine/);
    expect(() => checkFlow(spec([]))).toThrow(/goals/);
    expect(() => checkFlow(spec([{ ...serve, battery: 0 }]))).toThrow(/battery/);
    expect(() => checkFlow(spec([{ ...serve, spare: [3, 4, 8] }]))).toThrow(/another number/);
    expect(() => checkFlow(spec([{ ...serve, spare: [6] }]))).toThrow(/spare/);
    expect(() => checkFlow(spec([{ kind: 'dance', battery: 2 }]))).toThrow(/unknown kind/);
    // a one-launch price a student could guess: g(3) = 15 is small, g(28) = 115 is a multiple of 5
    expect(() => checkFlow(spec([{ kind: 'once', mode: 'image', pool: [37, 29, 3] }]))).toThrow(/could be guessed/);
    expect(() => checkFlow(spec([{ kind: 'once', mode: 'image', pool: [37, 29, 28] }]))).toThrow(/could be guessed/);
    expect(() => checkFlow(spec([{ kind: 'once', mode: 'image', pool: [37, 29] }]))).toThrow(/three/);
    // a ticket with no hours, or with an hour count anyone would try
    const P = 'times:2|plus:1';
    const range = [0.5, 30, 0.5];
    expect(() => checkFlow(spec([{ kind: 'reverse', targets: [9, 100], range, battery: 6 }], P))).toThrow(/antecedent/);
    expect(() => checkFlow(spec([{ kind: 'once', mode: 'antecedent', pool: [39, 47, 21], range }], P))).toThrow(
      /could be guessed/,
    );
    expect(() =>
      checkFlow(spec([{ kind: 'build', board: [2, 5], crowd: [2, 1], battery: 4 }], 'times:6|plus:2')),
    ).toThrow(/crowd/);
    expect(() =>
      checkFlow(spec([{ kind: 'build', board: [2, 5], crowd: [2, 5], battery: 4 }], 'times:16|plus:2')),
    ).toThrow(/tray/);
    expect(() => checkFlow(spec([{ kind: 'fill', board: [1, 11], range: [1, 10, 1], battery: 5 }]))).toThrow(/set/);
  });
  it('a customer who asks for a number already served: the same number in, the same price out', () => {
    const w = againWords(3, 15, 'menus', '€');
    expect(w).toContain('$3$');
    expect(w).toContain('$15$');
    expect(w).toContain('le même nombre entre, le même prix sort');
    expect(typographyErrors(w)).toEqual([]);
  });
});
