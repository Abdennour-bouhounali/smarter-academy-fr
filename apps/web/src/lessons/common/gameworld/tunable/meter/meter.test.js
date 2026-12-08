import { describe, expect, it } from 'vitest';
import {
  addRow,
  askedX,
  askTex,
  caseOf,
  bestOf,
  checkMeter,
  fourOf,
  HANDLES,
  handlesOf,
  holdTex,
  isTwo,
  layIn,
  limitsOf,
  onGrid,
  outcomeOf,
  pacedOf,
  priceOf,
  quotientOf,
  ratioTex,
  rangeOf,
  readyTwo,
  stageOf,
  towerOf,
  runWords,
  saidOf,
  setHandle,
  SETTINGS,
  signOf,
  startHis,
  tariffsOf,
  toolReady,
  topOf,
  winOf,
} from './meter';

const NB = ' ';
const NN = ' ';
const BLUE = [2, 5];
const GREEN = [3, 0];
const taxi = (goals, lines = 1) => ({
  kind: 'meter',
  setting: 'taxi',
  span: 20,
  lines: [
    { name: 'f', label: 'le taxi bleu', a: 2, b: 5 },
    { name: 'g', label: 'le taxi vert', a: 3, b: 0 },
  ].slice(0, lines),
  goals,
});

describe('the meter: its mathematics', () => {
  it('displays a·x + b', () => {
    expect(priceOf(BLUE, 0)).toBe(5);
    expect(priceOf(BLUE, 4)).toBe(13);
    expect(priceOf(GREEN, 4)).toBe(12);
  });
  it('says which of two lines is under the other', () => {
    expect(bestOf([BLUE, GREEN], 3)).toBe(2);
    expect(bestOf([BLUE, GREEN], 5)).toBe(3);
    expect(bestOf([BLUE, GREEN], 8)).toBe(1);
  });
  it('a goal plays the spec’s tariffs, or the ones its pool deals', () => {
    const S = taxi([], 2);
    expect(tariffsOf(S, { kind: 'price', pool: [[7]] }, [7])).toEqual([BLUE, GREEN]);
    expect(tariffsOf(S, { kind: 'write', line: 1, pool: [[4, 6]] }, [4, 6])).toEqual([BLUE, [4, 6]]);
    expect(tariffsOf(S, { kind: 'write' }, [])).toEqual([BLUE, GREEN]);
    expect(tariffsOf(S, { kind: 'meet', pool: [[2, 24, 4, 0]] }, [2, 24, 4, 0])).toEqual([
      [2, 24],
      [4, 0],
    ]);
  });
  it('the graph’s top is a round number over every value on the span', () => {
    expect(topOf([BLUE, GREEN], 20)).toBe(60);
    expect(topOf([BLUE], 20)).toBe(60);
    expect(topOf([[30, 250]], 12)).toBe(800);
  });
  it('keeps one row per x, in order, the last seven', () => {
    let rows = [];
    [5, 2, 9].forEach((x) => (rows = addRow(rows, x, [priceOf(BLUE, x)])));
    expect(rows.map((r) => r.x)).toEqual([2, 5, 9]);
    rows = addRow(rows, 5, [15]);
    expect(rows).toHaveLength(3);
    [1, 3, 4, 6, 7, 8].forEach((x) => (rows = addRow(rows, x, [0])));
    expect(rows).toHaveLength(7);
  });
});

describe('the meter: his handles', () => {
  it('start on nothing announced and stay in their limits', () => {
    expect(startHis('try')).toEqual({ x: 1 });
    expect(startHis('write')).toEqual({ a: 1, b: 0 });
    expect(startHis('best')).toEqual({ pick: 0 });
    const limits = limitsOf(20);
    expect(setHandle({ x: 3 }, 'x', 40, limits)).toEqual({ x: 20 });
    expect(setHandle({ x: 3 }, 'x', -2, limits)).toEqual({ x: 0 });
    const his = { pick: 3 };
    expect(setHandle(his, 'pick', 9, limits)).toBe(his);
    expect(setHandle(his, 'zz', 1, limits)).toBe(his);
    expect(Object.keys(HANDLES)).toEqual([
      'try',
      'write',
      'price',
      'reverse',
      'meet',
      'best',
      'signs',
      'ratio',
      'tool',
    ]);
  });
});

describe('the meter: the launch', () => {
  it('a ride displays every line at his x', () => {
    expect(outcomeOf('try', [BLUE, GREEN], [], { x: 4 })).toEqual({ ok: true, x: 4, ys: [13, 12] });
  });
  it('a formula is tested km after km: where it leaves the meter', () => {
    expect(outcomeOf('write', [BLUE], [], { a: 2, b: 5 })).toEqual({ ok: true, x: 4, ys: [13], part: null });
    expect(outcomeOf('write', [BLUE], [], { a: 2, b: 0 }).part).toEqual({ x: 0, his: 0, real: 5 });
    expect(outcomeOf('write', [BLUE], [], { a: 3, b: 5 }).part).toEqual({ x: 1, his: 8, real: 7 });
    expect(outcomeOf('write', [BLUE, GREEN], [], { a: 3, b: 0 }, { line: 1, until: 2 })).toMatchObject({
      ok: true,
      x: 2,
    });
  });
  it('a price, an x for a price, a meeting, the cheaper line', () => {
    expect(outcomeOf('price', [BLUE], [17], { y: 39 })).toEqual({ ok: true, x: 17, ys: [39] });
    expect(outcomeOf('price', [BLUE], [17], { y: 34 }).ok).toBe(false);
    expect(outcomeOf('reverse', [BLUE], [29], { x: 12 })).toEqual({ ok: true, x: 12, ys: [29] });
    expect(outcomeOf('reverse', [BLUE], [29], { x: 10 })).toEqual({ ok: false, x: 10, ys: [25] });
    expect(outcomeOf('meet', [BLUE, GREEN], [], { x: 5 })).toEqual({ ok: true, x: 5, ys: [15, 15] });
    expect(outcomeOf('meet', [BLUE, GREEN], [], { x: 4 }).ok).toBe(false);
    expect(outcomeOf('best', [BLUE, GREEN], [8], { pick: 1 }).ok).toBe(true);
    expect(outcomeOf('best', [BLUE, GREEN], [8], { pick: 2 }).ok).toBe(false);
  });
  it('« Démo ▸ » sets the handles that win', () => {
    expect(winOf('try', [BLUE], [], { tried: [1, 2] })).toEqual({ x: 3 });
    expect(winOf('write', [BLUE, GREEN], [], { line: 1 })).toEqual({ a: 3, b: 0 });
    expect(winOf('price', [BLUE], [17])).toEqual({ y: 39 });
    expect(winOf('reverse', [BLUE], [29])).toEqual({ x: 12 });
    expect(winOf('meet', [BLUE, GREEN], [])).toEqual({ x: 5 });
    expect(winOf('best', [BLUE, GREEN], [3])).toEqual({ pick: 2 });
    for (const [kind, nums] of [
      ['write', []],
      ['price', [17]],
      ['reverse', [29]],
    ])
      expect(outcomeOf(kind, [BLUE], nums, winOf(kind, [BLUE], nums)).ok).toBe(true);
  });
});

describe('the meter: a wrong announcement never tells the right one', () => {
  const S = taxi([{ kind: 'try' }], 2);
  it('the formula line asks, it does not answer', () => {
    expect(askTex('try', [BLUE], [], { x: 3 })).toBe('f(3) = {?}');
    expect(askTex('write', [BLUE], [], { a: 1, b: 0 })).toBe(`f(x) = x${NN}?`);
    expect(askTex('price', [BLUE], [17], { y: 0 })).toBe(`f(x) = 2x + 5 \\qquad f(17) = 0${NN}?`);
    expect(askTex('price', [BLUE], [17], { y: 0 }, { secret: true })).not.toContain('2x');
    for (let x = 0; x <= 20; x += 1) {
      const line = askTex('reverse', [BLUE], [29], { x });
      if (x !== 12) expect(line).not.toMatch(/x = 12\b/);
      const meet = askTex('meet', [BLUE, GREEN], [], { x });
      if (x !== 5) expect(meet).not.toMatch(/x = 5\b/);
    }
    expect(askTex('best', [BLUE, GREEN], [8], { pick: 0 })).toContain('g(x) = 3x');
  });
  it('after a ride that misses, Zéro says what the meter shows at HIS x only', () => {
    for (const x of [3, 9, 11, 13]) {
      const words = runWords('reverse', [BLUE], [29], { x }, S);
      expect(words).toContain('ce n’est pas');
      expect(words).not.toMatch(/\$12\$/);
      expect(words).not.toContain('faux');
    }
    expect(runWords('reverse', [BLUE], [29], { x: 12 }, S)).toContain('exactement');
    for (const x of [2, 4, 6, 9]) {
      const words = runWords('meet', [BLUE, GREEN], [], { x }, S);
      expect(words).toContain('Ce n’est pas la même chose');
      expect(words).not.toMatch(/\$5\$ km/);
    }
    expect(runWords('meet', [BLUE, GREEN], [], { x: 5 }, S)).toContain('se rejoignent');
  });
  it('a formula that leaves the meter: where, and what both give there — never the formula', () => {
    const words = runWords('write', [BLUE], [], { a: 2, b: 0 }, S);
    expect(words).toBe(`Pour $0$${NB}km, le compteur affiche $5$${NB}€${NN}; ta formule donne $0$${NB}€.`);
    expect(runWords('write', [BLUE], [], { a: 2, b: 5 }, S)).toContain('c’est la bonne');
  });
  it('the hold computes with the formula only when it is known', () => {
    const o = outcomeOf('price', [BLUE], [17], { y: 39 });
    expect(holdTex('price', [BLUE], o)).toBe('f(17) = 2 \\times 17 + 5 = 39');
    expect(holdTex('price', [BLUE], o, { secret: true })).toBe('f(17) = 39');
    expect(holdTex('try', [BLUE, GREEN], outcomeOf('try', [BLUE, GREEN], [], { x: 4 }))).toBe(
      'f(4) = 13 \\qquad g(4) = 12',
    );
    expect(holdTex('write', [BLUE], o)).toBeNull();
  });
  it('the kitchen speaks of ladles and grams', () => {
    const K = { setting: 'kitchen', lines: [{ name: 'p', label: 'la balance', a: 30, b: 250 }] };
    expect(runWords('try', [[30, 250]], [], { x: 1 }, K)).toBe(`Avec $1$${NB}louche, la balance affiche $280$${NB}g.`);
    expect(SETTINGS.kitchen.at(3)).toContain('louches');
  });
});

describe('the meter: the data it refuses', () => {
  const bad =
    (goal, lines = 1) =>
    () =>
      checkMeter(taxi([goal], lines));
  it('takes a playable meter and gives it its defaults', () => {
    const S = checkMeter({ ...taxi([{ kind: 'try', need: 3 }]), span: undefined });
    expect(S.span).toBe(20);
    expect(S.host).toBe('Le chauffeur');
  });
  it('refuses what cannot be played', () => {
    expect(() => checkMeter({ ...taxi([{ kind: 'try' }]), setting: 'boat' })).toThrow(/setting/);
    expect(() => checkMeter(taxi([]))).toThrow(/goals/);
    expect(() => checkMeter({ ...taxi([{ kind: 'try' }]), lines: [] })).toThrow(/lines/);
    expect(bad({ kind: 'guess' })).toThrow(/kind/);
    expect(bad({ kind: 'try', need: 40 })).toThrow(/rides/);
    expect(bad({ kind: 'price' })).toThrow(/pool/);
    expect(bad({ kind: 'price', pool: [[25]] })).toThrow(/span/);
    expect(bad({ kind: 'reverse', pool: [[30]] })).toThrow(/displays/);
    expect(bad({ kind: 'meet' })).toThrow(/two lines/);
    expect(bad({ kind: 'best', pool: [[4]] })).toThrow(/two lines/);
    expect(bad({ kind: 'meet', pool: [[2, 5, 2, 9]] }, 2)).toThrow(/meet/);
    expect(bad({ kind: 'write', pool: [[1, 0]] })).toThrow(/starts from/);
    expect(bad({ kind: 'write', line: 1 })).toThrow(/line/);
  });
  it('a one-launch goal has numbers nobody guesses, and others after a miss', () => {
    expect(bad({ kind: 'price', once: true, pool: [[17]] })).toThrow(/other numbers/);
    expect(bad({ kind: 'price', once: true, pool: [[17], [5]] })).toThrow(/guess/);
    expect(bad({ kind: 'price', once: true, pool: [[17], [13]] })).not.toThrow();
    expect(bad({ kind: 'reverse', once: true, pool: [[29], [25]] })).toThrow(/guess/);
    expect(bad({ kind: 'reverse', once: true, pool: [[29], [39]] })).not.toThrow();
    expect(
      bad(
        {
          kind: 'meet',
          once: true,
          pool: [
            [2, 5, 3, 0],
            [2, 24, 4, 0],
          ],
        },
        2,
      ),
    ).toThrow(/guess/);
    expect(
      bad(
        {
          kind: 'meet',
          once: true,
          pool: [
            [2, 24, 4, 0],
            [3, 26, 5, 0],
          ],
        },
        2,
      ),
    ).not.toThrow();
    expect(bad({ kind: 'try', once: true })).toThrow(/seals nothing/);
  });
});

describe('the meter: French typography', () => {
  it('no ordinary space before « : ; ? ! », never « faux »', () => {
    const S = taxi([{ kind: 'try' }], 2);
    const lines = [
      runWords('try', [BLUE], [], { x: 3 }, S),
      runWords('try', [BLUE, GREEN], [], { x: 3 }, S),
      runWords('write', [BLUE], [], { a: 2, b: 5 }, S),
      runWords('write', [BLUE], [], { a: 1, b: 5 }, S),
      runWords('price', [BLUE], [17], { y: 39 }, S),
      runWords('price', [BLUE], [17], { y: 30 }, S),
      runWords('reverse', [BLUE], [29], { x: 12 }, S),
      runWords('reverse', [BLUE], [29], { x: 2 }, S),
      runWords('meet', [BLUE, GREEN], [], { x: 5 }, S),
      runWords('meet', [BLUE, GREEN], [], { x: 2 }, S),
      runWords('best', [BLUE, GREEN], [8], { pick: 1 }, S),
      runWords('best', [BLUE, GREEN], [8], { pick: 2 }, S),
      askTex('reverse', [BLUE], [29], { x: 4 }),
    ];
    for (const line of lines) {
      expect(line).not.toMatch(/ [:;?!]/);
      expect(line).not.toContain('faux');
    }
    expect(runWords('price', [BLUE], [17], { y: 39 }, S)).toContain(`${NN}!`);
    expect(runWords('meet', [BLUE, GREEN], [], { x: 2 }, S)).toContain(`${NB}:`);
  });
});

describe('the meter on a hike: a trail, a fountain, a linear formula, a point on the graph', () => {
  const trail = (goals) => ({
    kind: 'meter',
    setting: 'trail',
    span: 15,
    lines: [{ name: 'd', label: 'ta marche', a: 60, b: 0 }],
    goals,
  });

  it('every setting says its units, its words and its layout', () => {
    for (const [name, W] of Object.entries(SETTINGS)) {
      expect(['road', 'bench', 'tower'], name).toContain(W.layout);
      for (const w of ['try', 'launch', 'prep', 'after', 'same']) expect(W.words[w], `${name}.${w}`).toBeTruthy();
      expect(W.unitOf(1), name).toBeTruthy();
      expect(W.empty.endsWith('ici.'), name).toBe(true);
      expect(W.at(3), name).toContain('$3$');
    }
    expect(SETTINGS.kitchen.unitOf(1)).toBe('louche');
    expect(SETTINGS.kitchen.unitOf(4)).toBe('louches');
    expect(SETTINGS.trail.at(5)).toBe(`En $5$${NB}min`);
  });

  it('a linear formula has ONE number to write', () => {
    expect(handlesOf({ kind: 'write', linear: true })).toEqual(['a']);
    expect(handlesOf({ kind: 'write' })).toEqual(['a', 'b']);
    expect(handlesOf({ kind: 'price' })).toEqual(HANDLES.price);
    expect(handlesOf(null)).toEqual([]);
    // the number he does not write stays 0: his formula is a·x
    expect(startHis('write').b).toBe(0);
    expect(askTex('write', [[60, 0]], [], { a: 45, b: 0 }, { names: ['d'] })).toBe(`d(x) = 45x${NN}?`);
    expect(outcomeOf('write', [[60, 0]], [], { a: 60, b: 0 }, { until: 6 }).ok).toBe(true);
    expect(outcomeOf('write', [[60, 0]], [], { a: 45, b: 0 }, { until: 6 }).part).toEqual({ x: 1, his: 45, real: 60 });
    // a LINEAR write: after one unit the meter would show the coefficient itself — the two values are compared at the
    // end of the test, where they do not tell the right number
    const far = outcomeOf('write', [[60, 0]], [], { a: 45, b: 0 }, { until: 6, linear: true });
    expect(far).toEqual({ ok: false, x: 6, ys: [360], part: { x: 6, his: 270, real: 360 } });
    expect(outcomeOf('write', [[60, 0]], [], { a: 60, b: 0 }, { until: 6, linear: true }).ok).toBe(true);
  });

  it('« ratio »: the person says one pair, the chips go into a = ☐ ÷ ☐, the walk runs at HIS pace', () => {
    const G = { kind: 'ratio', pool: [[80, 0]], at: () => 6, ask: () => 'en {x} min, je parcours {y} m' };
    const S = checkMeter(trail([G]));
    expect(handlesOf(G)).toEqual(['in', 'out']);
    expect(startHis('ratio')).toEqual({ in: null, out: null });
    const T = tariffsOf(S, G, [80, 0]);
    expect(T).toEqual([[80, 0]]);
    const said = saidOf(G, T, [80, 0])[0];
    expect(said).toEqual([6, 480]);
    // nothing to launch while a hole is empty
    expect(quotientOf({ in: 'y', out: null }, said)).toBeNull();
    expect(quotientOf({ in: 'y', out: 'x' }, said)).toBe(80);
    expect(quotientOf({ in: 'x', out: 'y' }, said)).toBe(0.0125);
    const right = outcomeOf('ratio', T, [80, 0], { in: 'y', out: 'x' }, { said });
    expect(right).toEqual({ ok: true, x: 6, ys: [480], q: 80 });
    // the numbers inverted: he walks at 0,0125 m a minute, and in 6 min goes 0,075 m
    const wrong = outcomeOf('ratio', T, [80, 0], { in: 'x', out: 'y' }, { said });
    expect(wrong).toEqual({ ok: false, x: 6, ys: [0.075], q: 0.0125 });
    expect(pacedOf({ in: 'x', out: 'y' }, said, 6)).toBe(0.075);
    expect(winOf('ratio', T, [80, 0])).toEqual({ in: 'y', out: 'x' });
    expect(outcomeOf('ratio', T, [80, 0], winOf('ratio', T, [80, 0]), { said }).ok).toBe(true);
  });

  it('« ratio »: his line shows the quotient HIS holes give, four decimals at most, « ≈ » when it is rounded', () => {
    const said = [4, 280];
    expect(ratioTex({ in: null, out: null }, said)).toBe('a = \\square \\div \\square');
    expect(ratioTex({ in: 'y', out: null }, said)).toBe('a = 280 \\div \\square');
    expect(ratioTex({ in: 'y', out: 'x' }, said)).toBe('a = 280 \\div 4 = 70');
    expect(ratioTex({ in: 'x', out: 'y' }, said)).toBe('a = 4 \\div 280 \\approx 0{,}014\\,3');
    expect(ratioTex({ in: 'x', out: 'y' }, [6, 480])).toBe('a = 6 \\div 480 = 0{,}012\\,5');
    expect(fourOf(4 / 280)).toEqual({ v: 0.0143, exact: false });
    expect(fourOf(0.075)).toEqual({ v: 0.075, exact: true });
    expect(askTex('ratio', [[70, 0]], [70, 0], { in: 'y', out: 'x' }, { names: ['d'], said })).toBe(
      `d(4) = 280 \\qquad a = 280 \\div 4 = 70${NN}?`,
    );
    const o = outcomeOf('ratio', [[70, 0]], [70, 0], { in: 'x', out: 'y' }, { said });
    expect(holdTex('ratio', [[70, 0]], o)).toBe('0{,}014\\,3 \\times 4 \\approx 0{,}057\\,1');
    const ok = outcomeOf('ratio', [[70, 0]], [70, 0], { in: 'y', out: 'x' }, { said });
    expect(holdTex('ratio', [[70, 0]], ok)).toBe('70 \\times 4 = 280');
  });

  it('« ratio »: after a walk, what HIS pace gave — never the right quotient', () => {
    const G = { kind: 'ratio', pool: [[80, 0]], at: () => 6 };
    const S = checkMeter(trail([G]));
    const run = (his, said, a) => runWords('ratio', [[a, 0]], [a, 0], his, S, { said });
    expect(run({ in: 'x', out: 'y' }, [6, 480], 80)).toBe(
      `À ce pas, en $6$${NB}min, tu parcours $0{,}075$${NB}m, pas $480$${NB}m.`,
    );
    expect(run({ in: 'x', out: 'y' }, [4, 280], 70)).toBe(
      `À ce pas, en $4$${NB}min, tu parcours environ $0{,}057\\,1$${NB}m, pas $280$${NB}m.`,
    );
    for (const [said, a] of [
      [[6, 480], 80],
      [[4, 280], 70],
      [[6, 270], 45],
    ]) {
      const words = run({ in: 'x', out: 'y' }, said, a);
      expect(words, words).not.toContain(`$${a}$`);
      expect(words).not.toMatch(/ [:;?!]/);
      expect(words).not.toContain('faux');
    }
    const right = run({ in: 'y', out: 'x' }, [6, 480], 80);
    expect(right).toBe(`À ce pas, en $6$${NB}min, tu parcours $480$${NB}m${NB}: exactement la distance annoncée${NN}!`);
  });

  it('« ratio »: refuses a pair it cannot play', () => {
    const ratio = (more) => () => checkMeter(trail([{ kind: 'ratio', pool: [[80, 0]], at: () => 6, ...more }]));
    expect(ratio({})).not.toThrow();
    expect(ratio({ pool: [] })).toThrow('pool');
    expect(ratio({ pool: undefined })).toThrow('pool');
    expect(ratio({ at: undefined })).toThrow('(at)');
    // 50 m in 4 min: 12,5 m a minute — the quotient is not exact
    expect(ratio({ pool: [[12.5, 0]], at: () => 4 })).toThrow('exact');
    // 1 m a minute: in 6 min, 6 m — the two numbers inverted give the same quotient
    expect(ratio({ pool: [[1, 0]] })).toThrow('differ');
    expect(ratio({ pool: [[80, 20]] })).toThrow('starts from 0');
    expect(ratio({ at: () => 30 })).toThrow('span');
    expect(ratio({ once: true })).toThrow('other numbers');
    expect(ratio({ ask: () => 'en 6 min, je parcours 480 m' })).toThrow('{x} {y}');
    expect(() => checkMeter(taxi([{ kind: 'ratio', pool: [[3, 0]], at: () => 4 }]))).toThrow('words');
  });

  it('refuses a linear formula for a meter that does not start from 0, and a drawn point that is not announced', () => {
    expect(() => checkMeter(trail([{ kind: 'write', linear: true }]))).not.toThrow();
    expect(() => checkMeter(trail([{ kind: 'write', linear: true, pool: [[70, 0]] }]))).not.toThrow();
    expect(() => checkMeter(trail([{ kind: 'write', linear: true, pool: [[70, 20]] }]))).toThrow('starts from 0');
    expect(() => checkMeter(taxi([{ kind: 'write', linear: true }]))).toThrow('starts from 0');
    expect(() => checkMeter(trail([{ kind: 'price', draw: true, pool: [[5]] }]))).not.toThrow();
    // since the lift (2026-12-04) a point is drawn on an affine meter too: the line then starts from (0 ; b)
    expect(() => checkMeter(taxi([{ kind: 'price', draw: true, pool: [[5]] }]))).not.toThrow();
    expect(() => checkMeter(trail([{ kind: 'reverse', draw: true, pool: [[300]] }]))).toThrow('draw');
  });

  it('at the start the pedometer displays 0: the origin is a point of the line', () => {
    const S = checkMeter(trail([{ kind: 'price', draw: true, pool: [[0]] }]));
    expect(outcomeOf('price', [[60, 0]], [0], { y: 0 })).toMatchObject({ ok: true, x: 0, ys: [0] });
    expect(runWords('price', [[60, 0]], [0], { y: 0 }, S)).toContain(`$0$${NB}m`);
    expect(runWords('try', [[60, 0]], [], { x: 4 }, S)).toBe(`En $4$${NB}min, le podomètre affiche $240$${NB}m.`);
  });
});

describe('the meter in a tower: a lift, under the ground and downwards, the signs read on its line', () => {
  const lift = (goals) => ({
    kind: 'meter',
    setting: 'lift',
    span: 10,
    lines: [{ name: 'h', label: 'la cabine', a: 3, b: 12 }],
    goals,
  });
  const UP_UNDER = [3, -6];
  const DOWN_OVER = [-2, 24];

  it('a line that starts under the ground and one that goes down', () => {
    expect(priceOf(UP_UNDER, 0)).toBe(-6);
    expect(priceOf(UP_UNDER, 2)).toBe(0);
    expect(priceOf(DOWN_OVER, 5)).toBe(14);
    expect([signOf(3), signOf(-2), signOf(24), signOf(-6)]).toEqual([1, 2, 1, 2]);
  });

  it('« signs »: he announces where the cabin starts and which way it goes; both must hold', () => {
    const S = checkMeter(lift([{ kind: 'signs', pool: [UP_UNDER, DOWN_OVER], until: 6 }]));
    const G = S.goals[0];
    expect(handlesOf(G)).toEqual(['sb', 'sa']);
    expect(startHis('signs')).toEqual({ sa: 0, sb: 0 });
    expect(tariffsOf(S, G, UP_UNDER)).toEqual([UP_UNDER]);
    const run = (t, his) => outcomeOf('signs', [t], t, his, { until: 6 });
    expect(run(UP_UNDER, { sa: 1, sb: 2 })).toEqual({ ok: true, x: 6, ys: [12] });
    expect(run(UP_UNDER, { sa: 1, sb: 1 }).ok).toBe(false);
    expect(run(UP_UNDER, { sa: 2, sb: 2 }).ok).toBe(false);
    expect(run(DOWN_OVER, { sa: 2, sb: 1 })).toEqual({ ok: true, x: 6, ys: [12] });
    expect(winOf('signs', [DOWN_OVER], DOWN_OVER)).toEqual({ sa: 2, sb: 1 });
    expect(setHandle({ sa: 0, sb: 0 }, 'sa', 5, limitsOf(10))).toEqual({ sa: 2, sb: 0 });
  });

  it('the formula line says his two announcements as signs, and never the line’s numbers', () => {
    expect(askTex('signs', [UP_UNDER], UP_UNDER, { sa: 0, sb: 0 }, { names: ['h'] })).toBe(
      'h(x) = ax + b \\qquad a \\;{?}\\; 0 \\qquad b \\;{?}\\; 0',
    );
    expect(askTex('signs', [UP_UNDER], UP_UNDER, { sa: 1, sb: 2 }, { names: ['h'] })).toBe(
      'h(x) = ax + b \\qquad a > 0 \\qquad b < 0',
    );
    expect(holdTex('signs', [UP_UNDER], { x: 6, ys: [12] }, { names: ['h'] })).toBeNull();
  });

  it('a wrong announcement is run and tells neither the start nor the way', () => {
    const S = checkMeter(lift([{ kind: 'signs', pool: [UP_UNDER, DOWN_OVER], until: 6 }]));
    const off = runWords('signs', [UP_UNDER], UP_UNDER, { sa: 2, sb: 1 }, S, { until: 6 });
    expect(off).not.toMatch(/monte|descend|\d/);
    const ok = runWords('signs', [DOWN_OVER], DOWN_OVER, { sa: 2, sb: 1 }, S, { until: 6 });
    expect(ok).toContain(`$24$${NB}m`);
    expect(ok).toContain('descend');
    expect(runWords('try', [[3, 12]], [], { x: 4 }, S)).toBe(`Au bout de $4$${NB}s, l’altimètre affiche $24$${NB}m.`);
  });

  it('the graph’s axis goes under 0 when a line does: round steps, 0 among them, five at most', () => {
    expect(rangeOf([[3, 12]], 10)).toEqual({ lo: 0, top: 60, ticks: [15, 30, 45, 60] });
    expect(rangeOf([UP_UNDER], 10)).toEqual({ lo: -10, top: 30, ticks: [-10, 0, 10, 20, 30] });
    expect(rangeOf([DOWN_OVER], 10)).toEqual({ lo: 0, top: 40, ticks: [10, 20, 30, 40] });
    expect(rangeOf([[-3, -4]], 10)).toEqual({ lo: -40, top: 10, ticks: [-40, -30, -20, -10, 0, 10] });
    for (const t of [UP_UNDER, DOWN_OVER, [-3, -4], [4, -18], [-5, 45]]) {
      const { lo, top, ticks } = rangeOf([t], 10);
      for (const x of [0, 10]) {
        expect(priceOf(t, x), `${t}`).toBeGreaterThanOrEqual(lo);
        expect(priceOf(t, x), `${t}`).toBeLessThanOrEqual(top);
      }
      expect(ticks.length, `${t}`).toBeLessThanOrEqual(6);
    }
  });

  it('the tower shows the line’s heights and keeps the street on screen: the ground among its marks', () => {
    expect(towerOf(rangeOf([[3, 12]], 10))).toEqual({ lo: 0, top: 60, marks: [0, 15, 30, 45, 60] });
    expect(towerOf(rangeOf([UP_UNDER], 10))).toEqual({ lo: -10, top: 30, marks: [-10, 0, 10, 20, 30] });
    // mostly under the ground: half as much again stays above it
    expect(towerOf(rangeOf([[-3, -4]], 10))).toEqual({
      lo: -40,
      top: 60,
      marks: [-40, -30, -20, -10, 0, 10, 20, 30, 40, 50, 60],
    });
  });

  it('refuses a « signs » goal without a pool, with a zero, or run on less than 2 units', () => {
    expect(() => checkMeter(lift([{ kind: 'signs', pool: [UP_UNDER] }]))).not.toThrow();
    expect(() => checkMeter(lift([{ kind: 'signs' }]))).toThrow('pool');
    expect(() => checkMeter(lift([{ kind: 'signs', pool: [[3, 0]] }]))).toThrow('a ≠ 0 and b ≠ 0');
    expect(() => checkMeter(lift([{ kind: 'signs', pool: [[0, 5]] }]))).toThrow('a ≠ 0 and b ≠ 0');
    expect(() => checkMeter(lift([{ kind: 'signs', pool: [UP_UNDER], until: 1 }]))).toThrow('2 units');
    expect(() => checkMeter(lift([{ kind: 'signs', pool: [UP_UNDER], once: true }]))).toThrow('one-launch');
  });
});

describe('the meter: « ratio » on TWO readings — a from the differences, then b typed', () => {
  // a cabin from 8 m, 3 m a second, read at 2 s (14 m) and at 5 s (23 m)
  const T = [[3, 8]];
  const said = [2, 14, 5, 23];
  const RIGHT = { n1: 'y2', n2: 'y1', d1: 'x2', d2: 'x1' };
  const TURNED = { n1: 'y1', n2: 'y2', d1: 'x1', d2: 'x2' };
  const UPSIDE = { n1: 'x2', n2: 'x1', d1: 'y2', d2: 'y1' };
  const MIXED = { n1: 'y2', n2: 'x1', d1: 'y1', d2: 'x2' };
  const goal = (more = {}) => ({
    kind: 'ratio',
    pairs: 2,
    pool: [[3, 8]],
    at: () => [2, 5],
    ask: () => 'au bout de {x1} s, {y1} m ; au bout de {x2} s, {y2} m',
    ...more,
  });
  const lift = (goals) => ({
    kind: 'meter',
    setting: 'lift',
    span: 10,
    lines: [{ name: 'h', label: 'la cabine', a: 3, b: 8 }],
    goals,
  });
  const run = (his, stage) => outcomeOf('ratio', T, [3, 8], his, { said, stage });

  it('two readings are four chips; the stages are a then b, or both in one launch', () => {
    const G = goal();
    expect(isTwo(G)).toBe(true);
    expect(isTwo({ kind: 'ratio', pool: [[80, 0]] })).toBe(false);
    expect(stageOf(G)).toBe('a');
    expect(stageOf({ ...G, once: true })).toBe('both');
    expect(stageOf({ kind: 'write' })).toBeNull();
    expect(handlesOf(G)).toEqual(['n1', 'n2', 'd1', 'd2']);
    expect(handlesOf(G, 'b')).toEqual(['b']);
    expect(handlesOf(G, 'both')).toEqual(['n1', 'n2', 'd1', 'd2', 'b']);
    expect(startHis('ratio', G)).toEqual({ n1: null, n2: null, d1: null, d2: null, b: null });
    expect(saidOf(G, T, [3, 8])).toEqual([
      [2, 14],
      [5, 23],
    ]);
  });

  it('a chip laid where another sits: the two holes swap; ready only when the stage has all it asks', () => {
    let his = startHis('ratio', goal());
    his = layIn(his, 'n1', 'y2');
    his = layIn(his, 'n2', 'y2');
    expect(his).toMatchObject({ n1: null, n2: 'y2' });
    his = layIn({ ...his, n1: 'y1' }, 'n1', 'y2');
    expect(his).toMatchObject({ n1: 'y2', n2: 'y1' });
    expect(readyTwo(his, 'a')).toBe(false);
    expect(readyTwo({ ...his, ...RIGHT }, 'a')).toBe(true);
    expect(readyTwo({ ...his, ...RIGHT }, 'both')).toBe(false);
    expect(readyTwo({ ...his, ...RIGHT, b: 8 }, 'both')).toBe(true);
    expect(readyTwo({ b: 0 }, 'b')).toBe(true);
  });

  it('the quotient of his holes, both ways round the same; his line in TeX', () => {
    expect(quotientOf(RIGHT, said)).toBe(3);
    expect(quotientOf(TURNED, said)).toBe(3);
    expect(quotientOf(UPSIDE, said)).toBe(1 / 3);
    expect(quotientOf({ ...RIGHT, d2: null }, said)).toBeNull();
    expect(ratioTex(startHis('ratio', goal()), said)).toBe('a = (\\square - \\square) \\div (\\square - \\square)');
    expect(ratioTex(RIGHT, said)).toBe('a = (23 - 14) \\div (5 - 2) = 3');
    expect(ratioTex(UPSIDE, said)).toBe('a = (5 - 2) \\div (23 - 14) \\approx 0{,}333\\,3');
  });

  it('stage a: the cabin runs at HIS pace from the first reading to the second', () => {
    expect(run(RIGHT, 'a')).toEqual({ ok: true, x: 5, from: 2, base: 8, ys: [23], q: 3 });
    // the readings mixed up: (23 − 2) ÷ (14 − 5) = 7/3 — from 14 m, 3 s at that pace: 21 m
    const mixed = run(MIXED, 'a');
    expect(mixed.ok).toBe(false);
    expect(mixed.ys[0]).toBe(21);
    expect(mixed.from).toBe(2);
    expect(winOf('ratio', T, [3, 8], { stage: 'a' })).toEqual({ ...RIGHT, b: null });
    expect(run(winOf('ratio', T, [3, 8], { stage: 'a' }), 'a').ok).toBe(true);
  });

  it('stage b and one launch: the cabin starts from HIS b, at HIS pace', () => {
    expect(run({ ...RIGHT, b: 8 }, 'b')).toEqual({ ok: true, x: 5, from: 0, base: 8, ys: [23], q: 3, at1: 14 });
    expect(run({ ...RIGHT, b: 14 }, 'b')).toMatchObject({ ok: false, at1: 20, ys: [29] });
    expect(run({ ...RIGHT, b: 8 }, 'both').ok).toBe(true);
    expect(run({ ...UPSIDE, b: 8 }, 'both').ok).toBe(false);
    expect(run({ ...RIGHT, b: 9 }, 'both').ok).toBe(false);
    expect(winOf('ratio', T, [3, 8], { stage: 'both' })).toEqual({ ...RIGHT, b: 8 });
  });

  it('the formula line asks, the hold computes with HIS numbers', () => {
    const o = { names: ['h'], said };
    expect(askTex('ratio', T, [3, 8], RIGHT, { ...o, stage: 'a' })).toBe(
      `h(2) = 14 \\quad h(5) = 23 \\qquad a = (23 - 14) \\div (5 - 2) = 3${NN}?`,
    );
    expect(askTex('ratio', T, [3, 8], { ...RIGHT, b: null }, { ...o, stage: 'b' })).toBe(
      `h(2) = 14 \\quad h(5) = 23 \\qquad h(x) = 3x + \\square${NN}?`,
    );
    expect(askTex('ratio', T, [3, 8], { ...RIGHT, b: 8 }, { ...o, stage: 'both' })).toContain('\\quad b = 8');
    expect(holdTex('ratio', T, run(RIGHT, 'a'), { ...o, stage: 'a' })).toBe('14 + 3 \\times 3 = 23');
    expect(holdTex('ratio', T, run(UPSIDE, 'a'), { ...o, stage: 'a' })).toBe('14 + 0{,}333\\,3 \\times 3 \\approx 15');
    expect(holdTex('ratio', T, run({ ...RIGHT, b: 10 }, 'b'), { ...o, stage: 'b' })).toBe(
      'h(2) = 3 \\times 2 + 10 = 16 \\qquad h(5) = 3 \\times 5 + 10 = 25',
    );
  });

  it('after a launch, what HIS numbers gave — never the right a, never the right b', () => {
    const S = checkMeter(lift([goal()]));
    const words = (his, stage) => runWords('ratio', T, [3, 8], his, S, { said, stage });
    expect(words(RIGHT, 'a')).toBe(
      `À ce rythme, de $2$${NB}s à $5$${NB}s, l’altimètre passe de $14$${NB}m à $23$${NB}m${NB}: exactement la seconde mesure${NN}!`,
    );
    expect(words(UPSIDE, 'a')).toBe(
      `À ce rythme, de $2$${NB}s à $5$${NB}s, l’altimètre passe de $14$${NB}m à $15$${NB}m, pas $23$${NB}m.`,
    );
    expect(words(MIXED, 'a')).toContain('à $21$');
    expect(words({ ...RIGHT, b: 10 }, 'b')).toBe(
      `En partant de $10$${NB}m, au bout de $2$${NB}s, l’altimètre affiche $16$${NB}m, pas $14$${NB}m.`,
    );
    expect(words({ ...RIGHT, b: 8 }, 'b')).toContain('exactement les deux mesures');
    expect(words({ ...UPSIDE, b: 6 }, 'both')).toBe(
      `À ce rythme, en partant de $6$${NB}m, au bout de $2$${NB}s, l’altimètre affiche environ $6{,}666\\,7$${NB}m, pas $14$${NB}m${NN}; au bout de $5$${NB}s, environ $7{,}666\\,7$${NB}m, pas $23$${NB}m.`,
    );
    for (const his of [UPSIDE, MIXED, { n1: 'x2', n2: 'y1', d1: 'x1', d2: 'y2' }]) {
      for (const [stage, b] of [
        ['a', null],
        ['both', 5],
        ['both', 11],
      ]) {
        const w = words({ ...his, b }, stage);
        expect(w, w).not.toContain('$3$');
        expect(w, w).not.toContain('$8$');
        expect(w).not.toMatch(/ [:;?!]/);
        expect(w).not.toContain('faux');
      }
    }
    for (const b of [0, 5, 11]) expect(words({ ...RIGHT, b }, 'b')).not.toContain('$8$');
  });

  it('one-pair « ratio » is unchanged beside it', () => {
    expect(startHis('ratio')).toEqual({ in: null, out: null });
    expect(handlesOf({ kind: 'ratio', pool: [[80, 0]] })).toEqual(['in', 'out']);
    expect(quotientOf({ in: 'y', out: 'x' }, [6, 480])).toBe(80);
  });

  it('refuses two readings it cannot play', () => {
    const bad = (more) => () => checkMeter(lift([goal(more)]));
    expect(bad({})).not.toThrow();
    const two = [
      [3, 8],
      [5, 7],
    ];
    expect(bad({ once: true, pool: two, at: ([a]) => (a === 3 ? [2, 5] : [1, 3]) })).not.toThrow();
    expect(bad({ pool: [] })).toThrow('pool');
    expect(bad({ at: undefined })).toThrow('(at)');
    expect(bad({ once: true })).toThrow('other numbers');
    // the two readings at the same second: no difference to divide by
    expect(bad({ at: () => [3, 3] })).toThrow('0 < x1 < x2');
    // a reading at 0 s says b itself
    expect(bad({ at: () => [0, 4] })).toThrow('never at 0');
    expect(bad({ at: () => [2, 12] })).toThrow('span');
    expect(bad({ at: () => [5] })).toThrow('two readings');
    // a = 0, a decimal a, a start under the ground: not on this pool
    expect(bad({ pool: [[0, 8]] })).toThrow('a ≠ 0');
    expect(bad({ pool: [[1.5, 8]] })).toThrow('a ≠ 0');
    expect(bad({ pool: [[3, -8]] })).toThrow('start b');
    // from 1 m, 2 m a second, read at 2 s (5 m) and at 5 s: two chips would both be 5
    expect(bad({ pool: [[2, 1]], at: () => [2, 5] })).toThrow('four different');
    // from 11 m, 2 m a second, read at 1 s (13 m) and 4 s (19 m): another arrangement of the chips also gives 2
    expect(bad({ pool: [[2, 11]], at: () => [1, 4] })).toThrow('only the differences');
    expect(bad({ ask: () => 'au bout de 2 s, 14 m ; au bout de 5 s, 23 m' })).toThrow('{x1} {y1} {x2} {y2}');
    const trail = {
      kind: 'meter',
      setting: 'trail',
      span: 10,
      lines: [{ name: 'd', label: 'ta marche', a: 60, b: 0 }],
      goals: [goal({ pool: [[60, 5]] })],
    };
    expect(() => checkMeter(trail)).toThrow('words');
  });
});

describe('the meter: « tool » — the table, the graph or the calculation, whichever answers exactly', () => {
  const BOWL = [30, 250];
  const TABLE = [0, 2, 4, 6, 8];
  const GRID = 50;
  const T = [BOWL];
  const G = { table: TABLE, grid: GRID };
  const kitchen = (goal) => ({
    kind: 'meter',
    setting: 'kitchen',
    span: 16,
    lines: [{ name: 'p', label: 'la balance', a: 30, b: 250 }],
    goals: [goal],
  });
  const POOL = [
    [550, 2],
    [460, 3],
    [370, 1],
  ];
  const goal = (extra = {}) => ({ kind: 'tool', pool: POOL, table: TABLE, grid: GRID, ...extra });
  const K = checkMeter(kitchen(goal()));
  const words = (y, his) => runWords('tool', T, [y], his, K, G);
  const his = (tool, v = {}) => ({ tool, row: null, pt: 0, calc: null, ...v });

  it('the three cases: a row of the table, a graduation of the graph alone, the calculation alone', () => {
    expect(askedX(BOWL, 550)).toBe(10);
    expect(onGrid(BOWL, 10, GRID)).toBe(true);
    expect(onGrid(BOWL, 7, GRID)).toBe(false);
    expect(onGrid(BOWL, 7.5, GRID)).toBe(false);
    expect([370, 550, 460, 250].map((y) => caseOf(BOWL, y, G))).toEqual([1, 2, 3, 1]);
  });

  it('his handles: no tool at first; each tool is ready once it holds an answer', () => {
    expect(startHis('tool')).toEqual({ tool: 0, row: null, pt: 0, calc: null });
    expect(handlesOf({ kind: 'tool' })).toEqual(['tool']);
    expect(toolReady(his(0))).toBe(false);
    expect(toolReady(his(1))).toBe(false);
    expect(toolReady(his(1, { row: 4 }))).toBe(true);
    expect(toolReady(his(2))).toBe(true);
    expect(toolReady(his(3))).toBe(false);
    expect(toolReady(his(3, { calc: 7 }))).toBe(true);
  });

  it('the table: a row that shows the display is right; no such row pours nothing; another row is poured', () => {
    expect(outcomeOf('tool', T, [370], his(1, { row: 4 }), G)).toMatchObject({ ok: true, x: 4, ys: [370], answer: 4 });
    expect(outcomeOf('tool', T, [370], his(1, { row: 6 }), G)).toMatchObject({ ok: false, x: 6, ys: [430], answer: 6 });
    const none = outcomeOf('tool', T, [550], his(1, { row: 8 }), G);
    expect(none).toMatchObject({ ok: false, still: true, norow: true, answer: null });
  });

  it('the graph: exact only on a graduation — between two, « environ », nothing is poured, even at the right x', () => {
    expect(outcomeOf('tool', T, [550], his(2, { pt: 10 }), G)).toMatchObject({ ok: true, x: 10, ys: [550] });
    expect(outcomeOf('tool', T, [550], his(2, { pt: 5 }), G)).toMatchObject({ ok: false, x: 5, ys: [400] });
    expect(outcomeOf('tool', T, [460], his(2, { pt: 7 }), G)).toMatchObject({ ok: false, still: true, approx: 7 });
    expect(outcomeOf('tool', T, [460], his(2, { pt: 8 }), G)).toMatchObject({ ok: false, still: true, approx: 8 });
  });

  it('the calculation: always exact; a right answer by a slower tool is accepted', () => {
    expect(outcomeOf('tool', T, [460], his(3, { calc: 7 }), G)).toMatchObject({ ok: true, x: 7, ys: [460] });
    expect(outcomeOf('tool', T, [460], his(3, { calc: 5 }), G)).toMatchObject({ ok: false, x: 5, ys: [400] });
    expect(outcomeOf('tool', T, [460], his(3, { calc: 7.5 }), G)).toMatchObject({ ok: false, x: 7.5, ys: [475] });
    // the table's and the graph's cases, answered by the calculation
    expect(outcomeOf('tool', T, [370], his(3, { calc: 4 }), G).ok).toBe(true);
    expect(outcomeOf('tool', T, [550], his(3, { calc: 10 }), G).ok).toBe(true);
    // a table's case read on the graph at a graduation is right too (x = 0, 250 g)
    expect(outcomeOf('tool', T, [250], his(2, { pt: 0 }), G).ok).toBe(true);
  });

  it('« Démo ▸ » answers with the quickest exact tool', () => {
    expect(winOf('tool', T, [370], G)).toEqual({ tool: 1, row: 4, pt: 0, calc: null });
    expect(winOf('tool', T, [550], G)).toEqual({ tool: 2, row: null, pt: 10, calc: null });
    expect(winOf('tool', T, [460], G)).toEqual({ tool: 3, row: null, pt: 0, calc: 7 });
    for (const [y] of POOL) expect(outcomeOf('tool', T, [y], winOf('tool', T, [y], G), G).ok).toBe(true);
  });

  it('every miss says what HIS tool gave — never the right x, never which tool was right', () => {
    expect(words(550, his(1, { row: 8 }))).toBe(`Ton tableau n’a pas de ligne pour $550$${NB}g.`);
    expect(words(460, his(2, { pt: 8 }))).toBe(
      `Sur le graphique, ton point est entre deux graduations${NB}: tu lis environ $8$${NB}louches, pas une valeur exacte.`,
    );
    expect(words(460, his(2, { pt: 5 }))).toBe(
      `Sur le graphique, tu lis $5$${NB}louches${NB}: avec $5$${NB}louches, la balance affiche $400$${NB}g, pas $460$${NB}g.`,
    );
    expect(words(460, his(3, { calc: 5 }))).toBe(
      `Avec $5$${NB}louches, la balance affiche $400$${NB}g, pas $460$${NB}g.`,
    );
    expect(words(370, his(1, { row: 6 }))).toBe(
      `Avec $6$${NB}louches, la balance affiche $430$${NB}g, pas $370$${NB}g.`,
    );
    // every miss of every tool, on every question: the right x appears only when it is HIS own reading, and no miss
    // names another tool than his own
    const OTHER = { 1: /graphique|calcul/, 2: /tableau|calcul/, 3: /tableau|graphique/ };
    for (const [y] of [...POOL, [700], [520], [610], [640]]) {
      const right = askedX(BOWL, y);
      const tries = [
        ...TABLE.map((row) => his(1, { row })),
        ...Array.from({ length: 17 }, (_, pt) => his(2, { pt })),
        ...Array.from({ length: 17 }, (_, calc) => his(3, { calc })),
      ];
      for (const h of tries) {
        const o = outcomeOf('tool', T, [y], h, G);
        if (o.ok) continue;
        const w = words(y, h);
        const mine = h.tool === 1 ? h.row : h.tool === 2 ? h.pt : h.calc;
        if (mine !== right) expect(w, `${y} ${JSON.stringify(h)}`).not.toContain(`$${right}$`);
        expect(w, `${y} ${JSON.stringify(h)}`).not.toMatch(OTHER[h.tool]);
        expect(w).not.toContain('faux');
        expect(w).not.toMatch(/ [:;?!]/);
      }
    }
  });

  it('a right answer says which object answered, and the scale', () => {
    expect(words(370, his(1, { row: 4 }))).toBe(
      `Ton tableau le disait${NB}: avec $4$${NB}louches, la balance affiche $370$${NB}g${NN}!`,
    );
    expect(words(550, his(2, { pt: 10 }))).toContain('Ton point est sur une graduation');
    expect(words(460, his(3, { calc: 7 }))).toContain('Ton calcul tombe juste');
  });

  it('the formula line: the formula said, the question, his answer through his tool — exact or « ≈ »', () => {
    const ask = (h) => askTex('tool', T, [460], h, { names: ['p'], grid: GRID });
    expect(ask(his(0))).toBe(`p(x) = 30x + 250 \\qquad p(x) = 460 \\quad x = {?}`);
    expect(ask(his(1, { row: 4 }))).toContain('x = 4 \\;(\\text{tableau})');
    expect(ask(his(2, { pt: 7 }))).toContain('x \\approx 7');
    expect(ask(his(2, { pt: 5 }))).toContain('x = 5 \\;(\\text{graphique})');
    expect(ask(his(3, { calc: 12.5 }))).toContain('x = 12{,}5');
    const poured = outcomeOf('tool', T, [460], his(3, { calc: 5 }), G);
    expect(holdTex('tool', T, poured, { names: ['p'] })).toBe('p(5) = 30 \\times 5 + 250 = 400');
    expect(holdTex('tool', T, outcomeOf('tool', T, [460], his(2, { pt: 7 }), G), { names: ['p'] })).toBeNull();
  });

  it('refuses a pool without the three cases, a case that is not its own, a broken answer, a guessable one launch', () => {
    const bad = (extra) => () => checkMeter(kitchen(goal(extra)));
    expect(bad({})).not.toThrow();
    expect(bad({ pool: POOL.slice(0, 2) })).toThrow(/three cases/);
    expect(bad({ pool: [...POOL, [460, 1]] })).toThrow(/absent from the table/);
    expect(bad({ pool: [...POOL, [370, 2]] })).toThrow(/graduation of the graph alone/);
    expect(bad({ pool: [...POOL, [550, 3]] })).toThrow(/table or the graph holds/);
    expect(bad({ pool: [...POOL, [465, 3]] })).toThrow(/whole answer/);
    expect(bad({ pool: [...POOL, [790, 3]] })).toThrow(/whole answer/);
    expect(bad({ pool: [...POOL, [460]] })).toThrow(/case/);
    expect(bad({ pool: [] })).toThrow(/pool/);
    expect(bad({ table: [3] })).toThrow(/table/);
    expect(bad({ table: [0, 2, 2] })).toThrow(/table/);
    expect(bad({ table: [0, 2, 40] })).toThrow(/span/);
    expect(bad({ grid: 30 })).toThrow(/graduation/);
    expect(bad({ grid: 10 })).toThrow(/20 gridlines/);
    // 50 g a ladle on a 200 g bowl: every ladle falls on a 50 g gridline — the graph would always be exact
    expect(() =>
      checkMeter({ ...kitchen(goal()), lines: [{ name: 'p', label: 'la balance', a: 50, b: 200 }] }),
    ).toThrow(/every whole x/);
    expect(bad({ once: true, pool: [[610, 3]] })).toThrow(/other numbers/);
    expect(
      bad({
        once: true,
        pool: [
          [610, 3],
          [550, 2],
        ],
      }),
    ).toThrow(/neither the table nor the graph/);
    expect(
      bad({
        once: true,
        pool: [
          [610, 3],
          [520, 3],
        ],
      }),
    ).toThrow(/guess/);
    expect(
      bad({
        once: true,
        pool: [
          [610, 3],
          [640, 3],
        ],
      }),
    ).not.toThrow();
    const two = kitchen(goal());
    two.lines = [...two.lines, { name: 'q', label: 'une autre', a: 2, b: 0 }];
    expect(() => checkMeter(two)).toThrow(/one line/);
  });
});
