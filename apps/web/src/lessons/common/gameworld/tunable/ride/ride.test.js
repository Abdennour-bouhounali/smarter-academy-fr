// The scene kind `ride` of « Le monde réglable »: its ground (the atelier's curves), its readings, its words (French
// typography, never « faux », never the place of a crossing he did not find), the check of a place's data, and its
// director played without motion — a wrong announcement first, then the right one, a one-launch goal, the molette.
import { describe, it, expect } from 'vitest';
import { checkRide, flagWords, groundOf, hitsOf, imageWords, judgeFlags, readLine, snapTo, tuneWords } from './ride';
import { director } from './director';
import { typographyErrors } from '../../kit/authoring/test/suites';

const hill = {
  name: 'T',
  f: (x) => x * (10 - x),
  x: { lo: 0, hi: 8, tick: 1, step: 0.5 },
  y: { lo: 0, hi: 30, tick: 5, step: 1 },
  xUnit: 'h',
  yUnit: '°C',
  at: 'au bout de {x}',
};
const bike = {
  name: 'v',
  sit: 'bike',
  x: { lo: 0, hi: 10, tick: 1, step: 1 },
  y: { lo: 0, hi: 30, tick: 5, step: 1 },
  xUnit: 'min',
  yUnit: 'km/h',
  at: 'au bout de {x}',
};
const day = {
  name: 't',
  sit: 'day',
  x: { lo: 6, hi: 22, tick: 2, step: 1 },
  y: { lo: 0, hi: 30, tick: 5, step: 1 },
  xUnit: 'h',
  yUnit: '°C',
  clock: true,
  at: 'à {x}',
};
const ask = () => 'Une question.';

describe('the ground of a ride: the atelier’s curves', () => {
  it('a formula, measures joined smoothly, and a molette that lifts the whole day', () => {
    expect([0, 3, 5, 8].map(groundOf({ curve: hill }).f)).toEqual([0, 21, 25, 16]);
    expect([0, 1, 3, 6, 7, 10].map(groundOf({ curve: bike }).f)).toEqual([0, 14, 20, 22, 25, 0]);
    expect([6, 10, 14, 16].map(groundOf({ curve: day }).f)).toEqual([9, 15, 22, 23]);
    expect([6, 10, 14].map(groundOf({ curve: day }, 3).f)).toEqual([12, 18, 25]);
    expect(groundOf({ curve: day }, -2).base(10)).toBe(15);
  });
  it('every antecedent: on the curve, or on the posts only', () => {
    expect(hitsOf({ curve: hill }, 21)).toEqual([3, 7]);
    expect(hitsOf({ curve: hill }, 16)).toEqual([2, 8]);
    expect(hitsOf({ curve: hill }, 25)).toEqual([5]);
    expect(hitsOf({ curve: hill }, 9)).toEqual([1]);
    expect(hitsOf({ curve: hill, ground: 'posts', posts: [0, 2, 4, 6, 8] }, 24)).toEqual([4, 6]);
    // a table knows its posts only: 21 is between them
    expect(hitsOf({ curve: hill, ground: 'posts', posts: [0, 2, 4, 6, 8] }, 21)).toEqual([]);
  });
  it('his flags are judged one by one; a missing place is a count, never a place', () => {
    const S = { curve: hill };
    expect(judgeFlags(S, 21, [7, 3])).toEqual({ on: [3, 7], off: [], count: 2, served: true });
    expect(judgeFlags(S, 21, [3])).toEqual({ on: [3], off: [], count: 2, served: false });
    expect(judgeFlags(S, 21, [3, 5])).toEqual({ on: [3], off: [{ x: 5, h: 25 }], count: 2, served: false });
    const once = flagWords(hill, 21, judgeFlags(S, 21, [3]));
    expect(once).toContain('plus d’une fois');
    expect(once).not.toMatch(/\$7\$/);
    expect(flagWords(hill, 21, judgeFlags(S, 21, [3, 5]))).toContain('Zéro y passe à $25$ °C');
    expect(flagWords(hill, 21, judgeFlags(S, 21, [3, 7]))).toBe('$21$ a deux antécédents par $T$ : $3$ et $7$.');
  });
  it('the marks of a ruler, and the formula line', () => {
    expect(snapTo(21.4, 0, 30, 1)).toBe(21);
    expect(snapTo(40, 0, 30, 1)).toBe(30);
    expect(snapTo(2.3, 0, 8, 0.5)).toBe(2.5);
    expect(readLine('v', 3, { his: 21 })).toBe('$v(3) \\overset{?}{=} 21$');
    expect(readLine('v', 3, { real: 20 })).toBe('$v(3) = 20$');
    expect(readLine('T', 3, { real: 21, calc: '3 \\times (10 - 3)' })).toBe('$T(3) = 3 \\times (10 - 3) = 21$');
  });
  it('the words: what each showed, in French typography, never « faux »', () => {
    const all = [
      imageWords(bike, 3, 21, 20),
      imageWords(bike, 3, 20, 20),
      tuneWords(day, { x: 10, y: 18 }, 16, 'son thermomètre'),
      tuneWords(day, { x: 10, y: 18 }, 18, 'son thermomètre'),
      flagWords(hill, 24, judgeFlags({ curve: hill }, 24, [4])),
      flagWords(hill, 24, judgeFlags({ curve: hill }, 24, [4, 5, 6])),
      flagWords(hill, 21, judgeFlags({ curve: hill }, 21, [3, 7])),
    ];
    expect(all[0]).toBe('Ta marque annonçait $21$ km/h. Au bout de $3$ min, Zéro est à $20$ km/h.');
    expect(all[2]).toBe('Son thermomètre dit $18$ °C à $10$ h. Ta journée y passe à $16$ °C.');
    for (const s of all) {
      expect(typographyErrors(s), s).toEqual([]);
      expect(/\bfaux\b|\bfausse\b/i.test(s), s).toBe(false);
    }
  });
});

describe('the check of a ride place', () => {
  const ok = { kind: 'image', items: [3, 5], need: 2, battery: 3, ask };
  it('passes a playable place', () => {
    expect(() => checkRide({ curve: bike, goals: [ok] })).not.toThrow();
  });
  it('throws on what the scene cannot play', () => {
    const bad =
      (goals, more = {}) =>
      () =>
        checkRide({ curve: bike, ...more, goals });
    expect(bad([{ ...ok, items: [2.5], need: 1 }])).toThrow(/read exactly/); // between two measures
    expect(bad([{ ...ok, battery: 0 }])).toThrow(/battery/);
    expect(bad([{ kind: 'image', once: true, items: [7, 1], ask }])).toThrow(/could be guessed/); // v(7) = 25
    expect(bad([{ kind: 'post', items: [1], need: 1, battery: 2, ask }])).toThrow(/table ground/);
    expect(() => checkRide({ curve: hill, goals: [{ kind: 'flags', items: [20], need: 1, battery: 2, ask }] })).toThrow(
      /flag can stand/,
    );
    expect(() => checkRide({ curve: hill, goals: [{ kind: 'flags', once: true, items: [25, 21], ask }] })).toThrow(
      /two antecedents/,
    );
    expect(() =>
      checkRide({
        curve: day,
        molette: { lo: -6, hi: 6, step: 1, start: 0 },
        goals: [{ kind: 'tune', items: [{ x: 10, y: 15 }], need: 1, battery: 2, ask }],
      }),
    ).toThrow(/needs a turn/);
  });
});

/** A frame without motion: every wait is instant, every launch recorded. */
function fakeCtx() {
  const log = { say: [], records: [], evidence: [], served: 0, done: null, formula: '', lever: null };
  const ctx = {
    motion: false,
    say: (t) => log.say.push(t),
    formula: (t) => (log.formula = t),
    sound: () => {},
    wait: () => Promise.resolve(),
    later: (fn) => fn(),
    frame: () => () => {},
    battery: { set: () => {}, spend: async () => false },
    lever: { set: (o) => (log.lever = o) },
    ghost: (g, r) => ({ same: g.every((v, i) => Math.abs(v - r[i]) < 1e-7), part: -1 }),
    record: (r) => log.records.push(r),
    machine: () => {},
    onServed: () => (log.served += 1),
    evidence: (e) => log.evidence.push(e),
    onDone: (o) => (log.done = o),
    solving: () => false,
  };
  return { ctx, log };
}

describe('the director, played without motion', () => {
  it('digits typed into a mark on a pole marked every 10 m: the number he types, ⌫ removes a digit', async () => {
    const { ctx } = fakeCtx();
    const path = {
      name: 'h',
      f: (x) => 10 * x * (10 - x),
      tex: '10x(10 - x)',
      x: { lo: 0, hi: 8, tick: 1, step: 0.5 },
      y: { lo: 0, hi: 300, tick: 50, step: 10 },
    };
    const S = checkRide({ curve: path, goals: [{ kind: 'image', items: [3, 4], need: 1, battery: 3, ask }] });
    const d = director(S, ctx, () => {});
    d.start();
    ['back', 'back', 'back'].forEach((k) => d.onKey(k));
    [2, 1, 0].forEach((digit) => d.onKey('digit', { digit }));
    expect(d.state().mark).toBe(210);
    d.onKey('back');
    d.onKey('digit', { digit: 4 });
    expect(d.state().mark).toBe(210); // 214 is between two marks: the nearest
    d.onKey('back');
    d.onKey('back');
    d.onKey('digit', { digit: 5 });
    d.onKey('digit', { digit: 0 });
    expect(d.state().mark).toBe(250);
    d.onKey('up');
    expect(d.state().mark).toBe(260);
  });

  it('an image: a wrong mark is run (a miss, a NEW ask), then the right one; the one launch counts', async () => {
    const { ctx, log } = fakeCtx();
    const S = checkRide({
      curve: bike,
      goals: [
        { kind: 'image', items: [3, 5], spare: [9], need: 2, battery: 4, ask },
        { kind: 'image', once: true, items: [1, 4, 6], ask, evidence: (x) => () => ({ x }) },
      ],
    });
    const d = director(S, ctx, () => {});
    d.start();
    expect(d.state().item).toBe(3);
    expect(log.formula).toContain('\\overset{?}{=}');
    d.setMark(21);
    await d.pull();
    expect(d.state().miss).toBe(1);
    expect(log.say.at(-2)).toContain('Ta marque annonçait $21$');
    expect(log.say.at(-1)).toContain('Une nouvelle demande'); // the verdict does not stay under the new ask
    expect(d.state().item).toBe(5); // a new ask, never the one he missed
    await d.solve();
    expect(d.state().item).toBe(9);
    await d.solve();
    expect(d.state()).toMatchObject({ goal: 1, once: true, item: 1 });
    d.setMark(15);
    await d.pull();
    expect(d.state().item).toBe(4); // one launch: a NEW ask after a miss
    d.setMark(16);
    await d.pull();
    expect(log.done).toEqual({ miss: 2 });
    expect(log.evidence.map((e) => [e.first, e.ok])).toEqual([
      [true, false],
      [false, true],
    ]);
    expect(log.records.map((r) => [r.x, r.y])).toEqual([
      [3, 20],
      [5, 12],
      [9, 10],
      [1, 14],
      [4, 16],
    ]);
  });

  it('the posts: a post rises to what the calculation gives; the key won, the world computes the rest', async () => {
    const { ctx, log } = fakeCtx();
    const S = checkRide({
      curve: hill,
      ground: 'posts',
      posts: [0, 1, 2, 3, 4, 5, 6, 7, 8],
      known: [0],
      goals: [
        { kind: 'post', items: [1, 5], need: 2, battery: 4, ask },
        { kind: 'post', once: true, items: [2, 3], ask },
        { kind: 'flags', items: [24], need: 1, battery: 2, ask },
      ],
    });
    const d = director(S, ctx, () => {});
    d.start();
    expect(d.state().posts).toEqual([0, null, null, null, null, null, null, null, null]);
    d.setMark(9);
    await d.pull();
    d.setMark(25);
    await d.pull();
    d.setMark(16);
    await d.pull();
    expect(d.state().posts).toEqual([0, 9, 16, 21, 24, 25, 24, 21, 16]);
    expect(d.state().kind).toBe('flags');
    d.addFlag(4);
    await d.pull(); // one flag of two: a count, then a new ask… none left: the goal ends
    expect(log.say.some((s) => s.includes('Le tableau a cette valeur plus d’une fois'))).toBe(true);
    expect(log.done).toEqual({ miss: 1 });
  });

  it('flags on the curve: he chooses how many; → ← choose a flag, ↑ ↓ move it', async () => {
    const { ctx, log } = fakeCtx();
    const S = checkRide({ curve: hill, goals: [{ kind: 'flags', items: [21, 24], need: 1, battery: 3, ask }] });
    const d = director(S, ctx, () => {});
    d.start();
    expect(d.state().handles).toEqual(['count']);
    d.onKey('up'); // a flag, in the middle: it is now the chosen handle
    d.onKey('left'); // back to the count
    d.onKey('up'); // another, after it
    expect(d.state().flags).toEqual([4, 5]);
    expect(d.state().handle).toBe('f1');
    d.onKey('up', { shift: true });
    d.onKey('up');
    d.onKey('up');
    expect(d.state().flags).toEqual([4, 7]);
    d.onKey('left');
    d.onKey('down');
    d.onKey('down');
    expect(d.state().flags).toEqual([3, 7]);
    await d.pull();
    expect(log.done).toEqual({ miss: 0 });
    expect(log.say.at(-1)).toBe('$21$ a deux antécédents par $T$ : $3$ et $7$.');
  });

  it('the molette lifts the whole ground; Zéro meets the person’s thermometer', async () => {
    const { ctx, log } = fakeCtx();
    const S = checkRide({
      curve: day,
      molette: { lo: -6, hi: 6, step: 1, start: 0, label: 'Autre jour', unit: '°C' },
      goals: [
        {
          kind: 'tune',
          items: [{ x: 10, y: 18 }],
          spare: [{ x: 14, y: 19 }],
          need: 1,
          battery: 3,
          who: 'son thermomètre',
          ask,
        },
      ],
    });
    const d = director(S, ctx, () => {});
    d.start();
    expect(d.state().zy).toBe(9); // Zéro at 6 h on the day in May
    d.onKey('up');
    d.onKey('up');
    expect(d.state()).toMatchObject({ d: 2, zy: 11 }); // the ground lifted under him, in the same frame
    expect(log.formula).toBe('$t(6) = 11$');
    await d.pull();
    expect(log.say.at(-2)).toBe('Son thermomètre dit $18$ °C à $10$ h. Ta journée y passe à $17$ °C.');
    expect(log.say.at(-1)).toContain('Une nouvelle personne');
    expect(d.state().item).toEqual({ x: 14, y: 19 });
    await d.solve();
    expect(d.state().d).toBe(-3);
    expect(log.done).toEqual({ miss: 1 });
  });
});
