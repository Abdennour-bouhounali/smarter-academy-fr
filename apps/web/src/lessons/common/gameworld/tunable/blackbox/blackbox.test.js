import { describe, expect, it } from 'vitest';
import {
  backCents,
  backRun,
  backWords,
  checkBlackbox,
  checkGate,
  checkReading,
  crowdWords,
  cyclePiece,
  factorMods,
  growLine,
  hisLines,
  machineOf,
  nudge,
  numOf,
  pairsOf,
  productMachine,
  noneWords,
  readWords,
  refusedWords,
  solvedWords,
  stagesOf,
  STAMP,
  stampWords,
  takes,
  trayOf,
  truthOf,
  typeCents,
} from './blackbox';

const P = machineOf({ name: 'p', mods: 'times:6|minus:4', unitX: 'parties', unitY: '€' });

describe('the machines', () => {
  it('reads a line of modules from text or pairs', () => {
    expect(pairsOf('times:6|minus:4')).toEqual([
      ['times', 6],
      ['minus', 4],
    ]);
    expect(pairsOf([['plus', '5']])).toEqual([['plus', 5]]);
  });
  it('walks a number through every stage', () => {
    expect(stagesOf(P.mods, 5)).toEqual([5, 30, 26]);
    expect(P.f(2.5)).toBe(11);
    expect(P.tex).toBe('6x - 4');
  });
  it('a factor ax + b becomes a line of arches; a product knows its two zeros', () => {
    expect(factorMods([2, -10])).toEqual([
      ['times', 2],
      ['minus', 10],
    ]);
    expect(factorMods([1, 2])).toEqual([['plus', 2]]);
    const H = productMachine({
      name: 'h',
      factors: [
        [1, -3],
        [2, 8],
      ],
    });
    expect(H.zeros).toEqual([-4, 3]);
    expect(H.f(3)).toBe(0);
    expect(H.at(1)).toEqual([-2, 10, -20]);
  });
});

describe('the handles', () => {
  it('a value moves on its grid and stays inside it', () => {
    expect(nudge(3, 1, [0, 12, 1])).toBe(4);
    expect(nudge(12, 1, [0, 12, 1])).toBe(12);
    expect(nudge(-12, -1, [-12, 12, 1])).toBe(-12);
  });
  it('the till types cents from the right, and takes them back', () => {
    let v = 0;
    for (const dg of [1, 7, 8, 0]) v = typeCents(v, dg);
    expect(v).toBe(17.8);
    expect(backCents(17.8)).toBe(1.78);
  });
  it('a slot of the way back cycles through the tray and the empty place', () => {
    const tray = trayOf(P.mods);
    expect(tray).toHaveLength(4);
    const first = cyclePiece(tray, null, 1);
    expect(first).toBe(tray[0]);
    expect(cyclePiece(tray, tray.at(-1), 1)).toBe(null);
  });
});

describe('the way back: HIS pieces, never the right ones', () => {
  const plus4 = ['plus', 4];
  const div6 = ['div', 6];
  it('in the right order the ticket finds the antecedent, and the machine gives the ticket back', () => {
    const run = backRun(P.mods, 50, [plus4, div6]);
    expect(numOf(run.x)).toBe(9);
    expect(run.same).toBe(true);
  });
  it('in the wrong order he gets a number the machine does not give back', () => {
    const run = backRun(P.mods, 50, [div6, plus4]);
    expect(run.same).toBe(false);
    expect(run.out).not.toBe(50);
  });
  it('the equation writes itself from HIS pieces: x alone only when he undid the machine in order', () => {
    expect(hisLines(P.mods, 50, [plus4, div6])).toEqual(['6x - 4 = 50', '6x = 54', 'x = 9']);
    const off = hisLines(P.mods, 50, [div6, plus4]);
    expect(off[1]).toBe('\\dfrac{6x - 4}{6} = \\dfrac{25}{3}');
    expect(off.at(-1).startsWith('x =')).toBe(false);
    expect(hisLines(P.mods, 50, [plus4, div6], 1)).toHaveLength(2);
  });
  it('the words say what his number gives, never the right number', () => {
    const run = backRun(P.mods, 50, [div6, plus4]);
    const w = backWords(P, 50, run);
    expect(w).not.toContain('$9$');
    expect(w).not.toMatch(/faux/i);
  });
});

describe('the words of a crowd and of a reading', () => {
  it('a crowd names the pairs that differ, with their own tickets only', () => {
    expect(crowdWords(P, [{ x: 1, real: 2, his: 2 }])).toMatch(/volets se lèvent/);
    const w = crowdWords(P, [{ x: 3, real: 14, his: 15 }]);
    expect(w).toContain('14');
    expect(w).toContain('15');
  });
  it('a reading compares the till, the machine and the curve', () => {
    const V = machineOf({ name: 'v', mods: 'times:3|plus:4', unitX: 'h', unitY: '€' });
    expect(readWords(V, { read: 5, target: 19 }, 19, 19)).toMatch(/exacte/);
    expect(readWords(V, { read: 3.5, target: 14 }, 14, 14.5)).toMatch(/approchée/);
  });
  it('before the first arch the formula line shows no calculation', () => {
    expect(growLine(P, 9, 0)).toBe('$p(9) = \\ldots$');
    expect(growLine(P, 9, 2, 50)).toContain('= 50');
  });
});

describe('checkBlackbox refuses what the scene cannot play', () => {
  const machine = { name: 'p', mods: 'times:6|minus:4' };
  it('a one-launch ticket whose antecedent could be guessed', () => {
    expect(() => checkBlackbox({ machine, goals: [{ kind: 'back', once: true, pool: [26, 56, 116] }] })).toThrow(
      /guessed/,
    );
  });
  it('a product whose zeros are equal', () => {
    expect(() =>
      checkBlackbox({
        machine,
        goals: [
          {
            kind: 'zero',
            battery: 5,
            range: [-12, 12, 1],
            product: {
              factors: [
                [1, -3],
                [2, -6],
              ],
            },
          },
        ],
      }),
    ).toThrow(/two different/);
  });
  it('a stamp that is always the same, or on a machine that takes every number', () => {
    const whole = { ...machine, whole: true, unitX: 'parties', unitY: '€' };
    const stamped = (m, targets, spare) => ({
      machine: m,
      goals: [{ kind: 'back', judge: true, targets, spare, need: 2, battery: 6 }],
    });
    expect(() => checkBlackbox(stamped(whole, [44, 33], [38, 21]))).not.toThrow();
    expect(() => checkBlackbox(stamped(machine, [44, 33], [38, 21]))).toThrow(/whole machine/);
    expect(() => checkBlackbox(stamped(whole, [44, 38], [33, 21]))).toThrow(/one of each sort/);
    expect(() => checkBlackbox(stamped(whole, [44, 38], [50, 56]))).toThrow(/AND tickets with none/);
    expect(() => checkBlackbox(stamped(whole, [44, 33], [38]))).toThrow(/two spare/);
    const reading = (pool) => ({
      machine: { name: 'v', mods: 'times:3|plus:4' },
      goals: [{ kind: 'read', once: true, judge: true, pool }],
    });
    const near = [
      { read: 4.6, target: 18 },
      { read: 6.3, target: 23 },
      { read: 3.7, target: 15 },
    ];
    expect(() => checkBlackbox(reading(near))).toThrow(/exact readings AND approximate/);
    expect(() => checkBlackbox(reading([...near, { read: 5.4, target: 20.2 }]))).not.toThrow();
  });
  it('accepts a box goal and parses its machine', () => {
    const S = checkBlackbox({
      machine,
      goals: [{ kind: 'box', probe: [0, 12, 1], crowd: [1, 3, 5, 7], battery: 8 }],
    });
    expect(S.goals[0].machine.f(3)).toBe(14);
  });
});

describe('the stamp and the whole machine', () => {
  const W = machineOf({
    name: 'p',
    mods: 'times:6|minus:4',
    unitX: 'parties',
    unitX1: 'partie',
    unitY: '€',
    whole: true,
  });
  const V = machineOf({ name: 'v', mods: 'times:3|plus:4', unitX: 'heures', unitY: '€' });
  const undo = [
    ['plus', 4],
    ['div', 6],
  ];
  it('a whole machine takes 0, 1, 2… and nothing else; another machine takes every number', () => {
    expect([0, 1, 8].every((x) => takes(W, x))).toBe(true);
    expect([2.5, 31 / 6, -1].some((x) => takes(W, x))).toBe(false);
    expect(takes(P, 2.5)).toBe(true);
  });
  it('what the world will show: a ticket with or without an antecedent, a reading exact or not', () => {
    expect([44, 38, 56].map((y) => truthOf('back', W, y))).toEqual(['yes', 'yes', 'yes']);
    expect([27, 33, 21, 45].map((y) => truthOf('back', W, y))).toEqual(['none', 'none', 'none', 'none']);
    expect(truthOf('read', V, { read: 5, target: 19 })).toBe('exact');
    expect(truthOf('read', V, { read: 5.4, target: 20.2 })).toBe('exact');
    expect(truthOf('read', V, { read: 4.6, target: 18 })).toBe('near');
    expect(STAMP.back.map(([id]) => id)).toEqual(['yes', 'none']);
    expect(STAMP.read.map(([id]) => id)).toEqual(['exact', 'near']);
  });
  it('a number stopped at the entrance: the world says what it is, then what that means for the ticket', () => {
    const run = backRun(W.mods, 27, undo);
    expect(run.same).toBe(true);
    expect(takes(W, numOf(run.x))).toBe(false);
    expect(refusedWords(W, run)).toContain('\\dfrac{31}{6}');
    expect(refusedWords(W, run)).toContain('pas un nombre entier de parties');
    expect(noneWords(W, 27)).toContain('n’a *pas d’antécédent*');
    expect(noneWords(W, 27)).toContain('$27$\u00a0€');
  });
  it('a stamp that is not what the world showed: what is wrong with HIS choice, never the other button’s words', () => {
    const real = backRun(W.mods, 44, undo);
    const none = backRun(W.mods, 33, undo);
    const a = stampWords(W, 'back', 'none', { y: 44, run: real });
    expect(a).toContain('«\u00a0aucun antécédent\u00a0»');
    expect(a).toContain('$8$\u00a0parties');
    expect(a).not.toContain('«\u00a0un antécédent');
    const b = stampWords(W, 'back', 'yes', { y: 33, run: none });
    expect(b).toContain('«\u00a0un antécédent\u00a0»');
    expect(b).not.toContain('aucun antécédent');
    const item = { read: 4.6, target: 18 };
    const c = stampWords(V, 'read', 'exact', { item, real: 17.8 });
    expect(c).toContain('$17{,}80$\u00a0€');
    expect(c).not.toContain('approchée');
    expect(stampWords(V, 'read', 'near', { item: { read: 5, target: 19 }, real: 19 })).not.toContain('exacte');
  });
  it('a stamped reading: the world says « exacte / approchée » only once he has it right himself', () => {
    const item = { read: 4.6, target: 18 };
    expect(readWords(V, item, 17.8, 17.8, 'near')).toContain('n’est qu’approchée');
    expect(readWords(V, item, 17.8, 17.8, 'exact')).not.toMatch(/approchée/);
    expect(readWords(V, item, 18, 17.8, 'near')).not.toMatch(/exacte|qu’approchée/);
    // without a stamp the world still says it (the first readings, where the two words are met)
    expect(readWords(V, item, 17.8, 17.8)).toContain('n’est qu’approchée');
  });
});

describe('the kinds `gate` and `reading`: the blackbox’s own scenes, each under its own name', () => {
  const V = { name: 'v', mods: 'times:3|plus:4', unitX: 'heures', unitY: '€' };
  const zero = {
    kind: 'zero',
    product: {
      name: 'h',
      factors: [
        [1, -3],
        [2, 8],
      ],
    },
    range: [-6, 6, 1],
    battery: 6,
  };
  const read = {
    kind: 'read',
    reads: [
      { read: 5, target: 19 },
      { read: 3.5, target: 14 },
    ],
    spare: [
      { read: 2.5, target: 11 },
      { read: 7.5, target: 26 },
    ],
    need: 2,
    battery: 6,
  };
  const back = { kind: 'back', targets: [19], battery: 4 };
  it('`gate` plays two machines whose tickets multiply, and nothing else', () => {
    expect(() => checkGate({ machine: V, goals: [zero] })).not.toThrow();
    expect(() => checkGate({ machine: V, goals: [zero, read] })).toThrow(/^tunable\/gate: goal 1 \(read\)/);
    expect(() => checkGate({ machine: V, goals: [back] })).toThrow(/zero goals only/);
    // what the blackbox refuses, the gate refuses too
    expect(() => checkGate({ machine: V, goals: [{ ...zero, battery: 9 }] })).toThrow(/battery/);
  });
  it('`reading` plays readings checked on a till, and nothing else', () => {
    expect(() => checkReading({ machine: V, goals: [read] })).not.toThrow();
    expect(() => checkReading({ machine: V, goals: [read, back] })).toThrow(/^tunable\/reading: goal 1 \(back\)/);
    expect(() => checkReading({ machine: V, goals: [zero] })).toThrow(/read goals only/);
    expect(() => checkReading({ machine: V, goals: [{ ...read, spare: [] }] })).toThrow(/two spare/);
  });
});

describe('a RESULT found by a calculation (`solved: true` on a read goal)', () => {
  const J = machineOf({ name: 'j', mods: 'times:6|plus:1', unitX: 'litres', unitY: '€' });
  const read = {
    kind: 'read',
    reads: [{ read: 2.5, target: 16 }],
    spare: [
      { read: 3.4, target: 22 },
      { read: 4.5, target: 28 },
    ],
    need: 1,
    battery: 5,
    judge: true,
  };
  const NB = '\u00a0';
  // the sentences carry their numbers in TeX ($2{,}5$): read them plain
  const plain = (w) => w.replace(/\$/g, '').replace(/\{,\}/g, ',');
  const never = (w) => expect(w).not.toMatch(/courbe|lecture|environ/);
  it('checkBlackbox takes the flag on a read goal only, and only as a boolean', () => {
    expect(() => checkBlackbox({ machine: J, goals: [{ ...read, solved: true }] })).not.toThrow();
    expect(() => checkReading({ machine: J, goals: [{ ...read, solved: true }] })).not.toThrow();
    expect(() => checkBlackbox({ machine: J, goals: [{ ...read, solved: 'yes' }] })).toThrow(/solved/);
    expect(() =>
      checkBlackbox({ machine: J, goals: [{ kind: 'back', targets: [19], battery: 4, solved: true }] }),
    ).toThrow(/`read` goal only/);
  });
  it('the stamp says « exact » / « approché » (a result), with the same ids as a reading', () => {
    expect(STAMP.solved).toEqual([
      ['exact', 'exact'],
      ['near', 'approché'],
    ]);
    expect(STAMP.solved.map(([id]) => id)).toEqual(STAMP.read.map(([id]) => id));
  });
  it('the words after a launch name the machine and the result, never a curve or a reading', () => {
    const ok = plain(solvedWords(J, { read: 2.5, target: 16 }, 16, 16, 'exact'));
    expect(ok).toBe(
      `Ta caisse et la machine disent 16${NB}€${NB}: avec 2,5${NB}litres, on paie bien 16${NB}€. Le résultat est exact.`,
    );
    const wrong = plain(solvedWords(J, { read: 2.5, target: 16 }, 16, 16, 'near'));
    expect(wrong).toContain(
      `Tu annonçais «${NB}approché${NB}»${NB}: pourtant, avec 2,5${NB}litres, la machine imprime bien 16${NB}€.`,
    );
    const near = plain(solvedWords(J, { read: 3.4, target: 22 }, 21.4, 21.4, 'near'));
    expect(near).toContain(
      `Avec 3,4${NB}litres, la machine imprime 21,40${NB}€, pas 22${NB}€${NB}: ce résultat n’est qu’une valeur approchée.`,
    );
    [ok, wrong, near].forEach(never);
  });
  it('after a wrong till, only HIS till and the machine’s ticket: no verdict on the result', () => {
    const w = plain(solvedWords(J, { read: 3.4, target: 22 }, 21, 21.4, 'exact'));
    expect(w).toMatch(/Ta caisse annonçait 21/);
    expect(w).toContain('21,40');
    expect(w).not.toMatch(/exact|approch/);
    never(w);
  });
  it('without the flag a reading keeps its own words', () => {
    const V = machineOf({ name: 'v', mods: 'times:3|plus:4', unitX: 'h', unitY: '€' });
    expect(readWords(V, { read: 5, target: 19 }, 19, 19)).toMatch(/exacte/);
  });
});
