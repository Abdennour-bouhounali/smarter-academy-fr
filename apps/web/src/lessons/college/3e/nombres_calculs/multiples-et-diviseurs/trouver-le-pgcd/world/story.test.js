// The story of « L’atelier des nichoirs »: playable by kit2d, its numbers re-computed by an oracle of its own (divisors
// by trial, the PGCD as the greatest of them, Euclid's lines by its own loop), its windows in the order of the keys, its
// words born where the lesson names them, its cards short, its voice clean.
import { describe, expect, it } from 'vitest';
import { holesOf } from '../../../../../../common/gameworld/kit2d/copy';
import { storyErrors } from '../../../../../../common/gameworld/kit2d/world2d';
import { cutsOf, euclid as worldEuclid } from '../../../../../../common/gameworld/nestBoxes/field';
import { LAB_RANGE, labLines } from '../../../../../../common/gameworld/nestBoxes/labs';
import cartonsSrc from '../../../../../../common/gameworld/nestBoxes/places/cartons.js?raw';
import panneauSrc from '../../../../../../common/gameworld/nestBoxes/places/panneau.js?raw';
import sachetsSrc from '../../../../../../common/gameworld/nestBoxes/places/sachets.js?raw';
import scieSrc from '../../../../../../common/gameworld/nestBoxes/places/scie.js?raw';
import { KEYS } from './journey';
import { BAGS, CARTONS, HOOK_PANEL, PANELS, SAW, STORY } from './story';
import { spoken } from './voice';
import classTest from '../../../../../../../../../../content/class-tests/3e/trouver-le-pgcd.json';
import {
  bankPairs,
  linesWithBoth,
  pairLines,
  readBank,
  storiesOf,
} from '../../../../../../common/gameworld/kit/authoring/test/bank';

// ── AN ORACLE OF ITS OWN: nothing of the world's or the lesson's code ──
const divisors = (n) => {
  const out = [];
  for (let d = 1; d <= n; d += 1) if (n % d === 0) out.push(d);
  return out;
};
const common = (a, b) => divisors(a).filter((d) => b % d === 0);
/** The PGCD as its name says: the greatest of the common divisors. */
const pgcd = (a, b) => common(a, b).at(-1);
const factors = (n) => {
  const out = [];
  let m = n;
  for (let d = 2; m > 1; d += 1)
    while (m % d === 0) {
      out.push(d);
      m /= d;
    }
  return out;
};
const pow = (n) => {
  const out = {};
  for (const p of factors(n)) out[p] = (out[p] ?? 0) + 1;
  return out;
};
/** Euclid's lines [a, b, q, r] down to the remainder 0, by subtracting b as long as it fits. */
const lines = (a, b) => {
  const out = [];
  let [x, y] = [a, b];
  while (y > 0) {
    let q = 0;
    let r = x;
    while (r >= y) {
      r -= y;
      q += 1;
    }
    out.push([x, y, q, r]);
    [x, y] = [y, r];
  }
  return out;
};
const right = (list) => list.filter((c) => c.right).map((c) => c.text.replace(/[\u00a0\u202f]/g, ' '));
const place = (id) => STORY.places.find((p) => p.id === id);
/** Every text of a part of the story (a function is called on small plain numbers). */
const textsOf = (part) => {
  const out = [];
  const walk = (v) => {
    if (typeof v === 'string') out.push(v);
    else if (typeof v === 'function') out.push(String(v(12, 34, 5, 6)));
    else if (v && typeof v === 'object') Object.entries(v).forEach(([k, x]) => k !== 'formula' && walk(x));
  };
  walk(part);
  return out;
};
/** The talk of a place up to (not including) one of its keys, in the order it is written. */
const talkBefore = (id, key) => {
  const entries = Object.entries(STORY.talk[id]);
  return Object.fromEntries(
    entries.slice(
      0,
      entries.findIndex(([k]) => k === key),
    ),
  );
};

describe('the story', () => {
  it('holds everything a kit2d world needs', () => {
    expect(storyErrors(STORY)).toEqual([]);
  });
  it('four places, four windows in the order of the keys, the modules 1 to 4', () => {
    expect(STORY.places.map((p) => p.id)).toEqual(['scie', 'sachets', 'cartons', 'panneau']);
    expect(STORY.places.map((p) => p.key)).toEqual(KEYS);
    expect(Object.keys(STORY.windows)).toEqual(KEYS);
    expect(STORY.places.map((p) => p.module)).toEqual([1, 2, 3, 4]);
    for (const p of STORY.places) expect(p.name.length, p.name).toBeLessThanOrEqual(14);
  });
  it('the opening question: a panel of 105 by 75 cut into squares of 15 cm, 35 roofs; 25 and 5 are not it', () => {
    const [a, b] = HOOK_PANEL;
    expect(lines(a, b)).toEqual([
      [105, 75, 1, 30],
      [75, 30, 2, 15],
      [30, 15, 2, 0],
    ]);
    expect(pgcd(a, b)).toBe(15);
    expect((a / 15) * (b / 15)).toBe(35);
    expect([b % 25, a % 25]).toEqual([0, 5]); // 25 divides 75, leaves 5 cm on 105
    expect(common(a, b)).toEqual([1, 3, 5, 15]); // 5 divides both, not the greatest
    expect(STORY.hook.right).toBe('c15');
    expect(STORY.hook.answers.map(([, t]) => t)).toEqual(['5 cm', '15 cm', '25 cm']);
    expect(STORY.hook.panel).toEqual({ a, b });
    expect(holesOf(STORY.hook.problem)).toEqual(['30', '2', '0', '15', '35']);
  });
  it('la scie: 20 and 30, then 36 and 60; the predictions; 35 and 48, 24 and 72; Zoé’s 54 and 90', () => {
    const S = place('scie').set;
    expect(common(...SAW.first)).toEqual([1, 2, 5, 10]);
    expect([30 % 4, 20 % 4]).toEqual([2, 0]); // 4 works for 20 only: 2 cm of offcut on 30
    expect(common(...SAW.all)).toEqual([1, 2, 3, 4, 6, 12]);
    expect(STORY.talk.scie.longest).toContain('10 cm');
    expect(STORY.talk.scie.dire2Q).toContain('1, 2, 3, 4, 6, 12');
    for (const d of common(...SAW.all)) expect(12 % d).toBe(0); // each length of the board divides 12
    expect(SAW.predict.map(([a, b]) => pgcd(a, b))).toEqual([15, 14, 9, 8]);
    expect(pgcd(...SAW.coprime)).toBe(1);
    expect(common(...SAW.coprime)).toEqual([1]);
    expect(pgcd(...SAW.divides)).toBe(24);
    expect(SAW.divides[1] % SAW.divides[0]).toBe(0);
    // Maël's 6: a common divisor of 36 and 60, not the greatest; 60 = 6 × 10
    expect(common(36, 60)).toContain(SAW.mael);
    expect(pgcd(36, 60)).toBeGreaterThan(SAW.mael);
    expect(6 * 10).toBe(60);
    // the reasons: 5 divides 60 and leaves 1 cm on 36; 1 and 3 are on the board; 5 is not
    expect([60 % 5, 36 % 5]).toEqual([0, 1]);
    expect(common(36, 60)).toEqual(expect.arrayContaining([1, 3]));
    expect(common(36, 60)).not.toContain(5);
    expect(right(S.maelSays)).toEqual(['6 est un diviseur commun, mais pas le plus grand']);
    // the copy: 54 and 90
    expect(divisors(54)).toEqual([1, 2, 3, 6, 9, 18, 27, 54]);
    expect(common(...SAW.copy)).toEqual([1, 2, 3, 6, 9, 18]);
    expect([54 / 18, 90 / 18, 54 / 18 + 90 / 18]).toEqual([3, 5, 8]);
    expect(holesOf(S.copy)).toEqual(['9', '18', '18', '18', '8']);
  });
  it('les sachets: 30 and 18 into 6 bags, 45 and 30 into 15 of 3 + 2; the predictions; 35 and 24; 48 and 32', () => {
    const S = place('sachets').set;
    const [v, c] = BAGS.first;
    expect(common(v, c)).toEqual([1, 2, 3, 6]);
    expect([v / 6, c / 6]).toEqual([5, 3]);
    expect([c % 5, v % 9]).toEqual([3, 3]); // 5 bags leave 3 hooks, 9 leave 3 screws
    expect(pgcd(...BAGS.most)).toBe(15);
    expect([45 / 15, 30 / 15]).toEqual([3, 2]);
    expect(STORY.talk.sachets.holdOk).toContain('3 vis et 2 crochets');
    expect(BAGS.predict.map(([a, b]) => pgcd(a, b))).toEqual([10, 8, 9, 11]);
    expect(pgcd(...BAGS.coprime)).toBe(1);
    const g = pgcd(...BAGS.light);
    expect([g, 48 / g, 32 / g, (48 + 32) / g]).toEqual([16, 3, 2, 5]);
    // the reasons: 4 divides 48 = 30 + 18, but 30 screws in 4 bags leave 2; 30 in 18 leave 12; 30 in 12 leave 6
    expect([(v + c) % 4, v % 4, c % 5, v % 18, v % 12]).toEqual([0, 2, 3, 12, 6]);
    expect(right(S.mostIs)).toEqual(['le PGCD de 30 et 18']);
    expect(v % BAGS.mael).toBe(12);
    // the copy: 96 and 84
    const [a, b] = BAGS.copy;
    expect([a / 6, b / 6]).toEqual([16, 14]);
    expect(pgcd(a, b)).toBe(12);
    expect([a / 12, b / 12]).toEqual([8, 7]);
    expect(holesOf(S.copy)).toEqual(['16', '14', 'possible', '12', '8', '7']);
  });
  it('les cartons: 126 and 90 pair into 18; 504 and 540 level at 2² × 3² = 36; the predictions; the copy', () => {
    const S = place('cartons').set;
    const [a, b] = CARTONS.pairs;
    expect([factors(a), factors(b)]).toEqual([
      [2, 3, 3, 7],
      [2, 3, 3, 5],
    ]);
    expect(pgcd(a, b)).toBe(18);
    expect([a / 18, b / 18, pgcd(7, 5)]).toEqual([7, 5, 1]);
    const [x, y] = CARTONS.powers;
    expect([pow(x), pow(y)]).toEqual([
      { 2: 3, 3: 2, 7: 1 },
      { 2: 2, 3: 3, 5: 1 },
    ]);
    expect(pgcd(x, y)).toBe(2 ** 2 * 3 ** 2);
    // the reasons: 2³ = 8 does not divide 540; 2⁵ = 32 divides neither; 540 = 7 × 77 + 1; 5 does not divide 504
    expect([y % 8, x % 32, y % 32, 7 * 77 + 1, x % 5]).toEqual([4, 24, 28, 540, 4]);
    // Maël's 2³ × 3³ = 216: 504 = 216 × 2 + 72, and 216 does not divide 540
    expect([2 ** 3 * 3 ** 3, 216 * 2 + 72, y % 216 === 0]).toEqual([216, 504, false]);
    expect(right(S.exponent)).toEqual(['$2^2$ : le plus petit des deux exposants']);
    // the predictions: 300 = 2² × 3 × 5² and 90 = 2 × 3² × 5 → 30; 40, 100 → 20; 18, 84 → 6; 63, 231 → 21
    expect(CARTONS.predict.map(([p, q]) => [pow(p), pow(q)])).toEqual([
      [
        { 2: 2, 3: 1, 5: 2 },
        { 2: 1, 3: 2, 5: 1 },
      ],
      [
        { 2: 3, 5: 1 },
        { 2: 2, 5: 2 },
      ],
      [
        { 2: 1, 3: 2 },
        { 2: 2, 3: 1, 7: 1 },
      ],
      [
        { 3: 2, 7: 1 },
        { 3: 1, 7: 1, 11: 1 },
      ],
    ]);
    expect(CARTONS.predict.map(([p, q]) => pgcd(p, q))).toEqual([30, 20, 6, 21]);
    expect([pow(28), pow(15), pgcd(...CARTONS.coprime)]).toEqual([{ 2: 2, 7: 1 }, { 3: 1, 5: 1 }, 1]);
    expect(pgcd(...CARTONS.divides)).toBe(30);
    // the copy: 960 = 2⁶ × 3 × 5, 1 080 = 2³ × 3³ × 5 → 2³ × 3 × 5 = 120: 8 screws and 9 hooks
    const [m, n] = CARTONS.copy;
    expect([pow(m), pow(n)]).toEqual([
      { 2: 6, 3: 1, 5: 1 },
      { 2: 3, 3: 3, 5: 1 },
    ]);
    expect(pgcd(m, n)).toBe(2 ** 3 * 3 * 5);
    expect([m / 120, n / 120]).toEqual([8, 9]);
    expect(holesOf(S.copy)).toEqual(['3', '1', '1', '120', '8', '9']);
  });
  it('le panneau: Euclid’s lines of every panel; 15 squares of 8 cm; the predictions; 1 078 and 322; 49 and 20', () => {
    const S = place('panneau').set;
    expect(lines(...PANELS.first)).toEqual([
      [40, 24, 1, 16],
      [24, 16, 1, 8],
      [16, 8, 2, 0],
    ]);
    expect((40 / 8) * (24 / 8)).toBe(15);
    expect(STORY.talk.panneau.proof).toContain('15 carrés de 8 cm');
    expect(lines(...PANELS.typed)).toEqual([
      [72, 42, 1, 30],
      [42, 30, 1, 12],
      [30, 12, 2, 6],
      [12, 6, 2, 0],
    ]);
    expect([(72 / 6) * (42 / 6), 42 % 30]).toEqual([84, 12]);
    expect(PANELS.predict.map(([a, b]) => pgcd(a, b))).toEqual([7, 17, 9, 4]);
    expect(PANELS.predict.map(([a, b]) => lines(a, b).length)).toEqual([3, 2, 3, 4]);
    expect(lines(...PANELS.numbers)).toEqual([
      [1078, 322, 3, 112],
      [322, 112, 2, 98],
      [112, 98, 1, 14],
      [98, 14, 7, 0],
    ]);
    expect(pgcd(...PANELS.numbers)).toBe(14);
    expect(lines(...PANELS.coprime)).toEqual([
      [49, 20, 2, 9],
      [20, 9, 2, 2],
      [9, 2, 4, 1],
      [2, 1, 2, 0],
    ]);
    // the copy: 132 and 84 → 12, 11 × 7 = 77 squares
    expect(lines(...PANELS.copy)).toEqual([
      [132, 84, 1, 48],
      [84, 48, 1, 36],
      [48, 36, 1, 12],
      [36, 12, 3, 0],
    ]);
    expect([132 / 12, 84 / 12, (132 / 12) * (84 / 12)]).toEqual([11, 7, 77]);
    expect(holesOf(S.copy)).toEqual(['48', '36', '12', '3', '12', '77']);
    expect(right(S.which)).toEqual(['le dernier reste non nul : le côté du dernier carré']);
  });
  it('the world’s saw cuts what the oracle computes: one square per unit of each quotient, of the divisor’s side', () => {
    const all = [
      HOOK_PANEL,
      PANELS.first,
      PANELS.typed,
      ...PANELS.predict,
      PANELS.coprime,
      PANELS.numbers,
      PANELS.copy,
    ];
    for (const [a, b] of all) {
      const L = lines(a, b);
      expect(
        worldEuclid(a, b).map(({ a: x, b: y, q, r }) => [x, y, q, r]),
        `${a} × ${b}`,
      ).toEqual(L);
      if (a > 200) continue;
      const sq = cutsOf(a, b);
      expect(sq.length, `${a} × ${b}`).toBe(L.reduce((s, [, , q]) => s + q, 0));
      for (const s of sq) expect(s.s, `${a} × ${b}`).toBe(L[s.k][1]);
      // the squares fill the panel exactly
      expect(sq.reduce((s, x) => s + x.s * x.s, 0)).toBe(a * b);
    }
  });
  it('the check-up and the last round compute', () => {
    expect([42 / 6, divisors(13).length, 47 % 6, 47 - 6, 2 ** 3 * 3, 3 * 5 ** 2]).toEqual([7, 2, 5, 41, 24, 75]);
    expect(factors(45)).toEqual([3, 3, 5]);
    expect([pgcd(12, 20), 20 % 6]).toEqual([4, 2]);
    expect([2 ** 2 * 7, 2 * 7 ** 2, pgcd(28, 98), 98 % 28, 28 * 7]).toEqual([28, 98, 14, 14, 196]);
    expect([3 * 16 + 10, 1 * 10 + 6]).toEqual([58, 16]);
    expect(lines(58, 16).slice(0, 2)).toEqual([
      [58, 16, 3, 10],
      [16, 10, 1, 6],
    ]);
    expect([pgcd(40, 25), 25 % 8, pgcd(17, 51), 17 * 3]).toEqual([5, 1, 17, 51]);
    // the four notebooks
    expect([pgcd(33, 44), pgcd(48, 80), pgcd(36, 54), pgcd(28, 70)]).toEqual([11, 16, 18, 14]);
    expect([48 % 8, 80 % 8, 54 % 12]).toEqual([0, 0, 6]);
    expect(STORY.rush.sort.map((s) => right(s.choices)[0])).toEqual([
      'C’est bien le PGCD',
      'C’est un diviseur commun, mais pas le plus grand',
      'Il ne divise pas les deux nombres',
      'C’est bien le PGCD',
    ]);
  });
  it('no pair of the story stands in the bank, in another story of the platform, or in the lesson’s class test', () => {
    const { check, rush } = STORY;
    const story = {
      hook: [HOOK_PANEL],
      scie: [SAW.first, SAW.all, ...SAW.predict, SAW.coprime, SAW.divides, SAW.copy],
      sachets: [BAGS.first, BAGS.most, ...BAGS.predict, BAGS.coprime, BAGS.light, BAGS.copy],
      cartons: [CARTONS.pairs, CARTONS.powers, ...CARTONS.predict, CARTONS.coprime, CARTONS.divides, CARTONS.copy],
      panneau: [PANELS.first, PANELS.typed, ...PANELS.predict, PANELS.numbers, PANELS.coprime, PANELS.copy],
      // the windows' examples, the last round: their texts are checked below to hold these numbers
      windows: [
        [56, 72],
        [60, 45],
        [280, 100],
        [95, 57],
      ],
      rush: [
        [12, 20],
        [28, 98],
        [58, 16],
        [40, 25],
        [17, 51],
      ],
      sort: [
        [33, 44],
        [48, 80],
        [36, 54],
        [28, 70],
      ],
    };
    expect(check.questions).toHaveLength(5); // the check-up asks one number at a time: no pair
    expect(Object.keys(rush)).toContain('sort');
    const written = `${textsOf(STORY.windows).join(' ')} ${textsOf(rush).join(' ')}`.replace(/\D+/g, ' ');
    for (const [a, b] of [...story.windows.filter(([x]) => x !== 280), ...story.rush, ...story.sort])
      for (const x of [a, b]) expect(` ${written} `, `${a} ; ${b}`).toContain(` ${x} `);
    const bank = readBank('trouver-le-pgcd');
    const named = bankPairs(bank);
    const others = storiesOf({ exceptId: 'trouver-le-pgcd' });
    // a line of the bank that holds both numbers without pairing them (read one by one, 2026-12-11): two marks of one
    // axis, a length 1,50 m by 1,20 m, the division 52 = 20 × 2 + 12, the divisors of 51
    const readByHand = ['20;30', '20;50', '12;20', '17;51'];
    const valueIn = (x) => (Array.isArray(x) ? x.reduce((v, [p, e]) => v * p ** e, 1) : x);
    const inTest = new Set(
      ['start', 'end', 'pool']
        .flatMap((k) => classTest[k])
        .filter((q) => q.check.a && q.check.b)
        .map((q) => [valueIn(q.check.a), valueIn(q.check.b)].sort((x, y) => x - y).join(';')),
    );
    expect(inTest.size).toBeGreaterThan(12);
    const met = new Set();
    for (const [where, list] of Object.entries(story))
      for (const pair of list) {
        const [x, y] = [...pair].sort((p, q) => p - q);
        const key = `${x};${y}`;
        expect(met.has(key), `${where} ${key}: played twice`).toBe(false);
        met.add(key);
        expect(named.has(key), `${where} ${key}: a pair of the bank`).toBe(false);
        if (!readByHand.includes(key)) expect(linesWithBoth(bank, x, y), `${where} ${key}: the bank`).toEqual([]);
        expect(
          others.flatMap((o) => pairLines(o.text, x, y).map((l) => `${o.file}: ${l.trim().slice(0, 100)}`)),
          `${where} ${key}: another story`,
        ).toEqual([]);
        expect(inTest.has(key), `${where} ${key}: the class test`).toBe(false);
      }
  });
  it('the class test’s pairs compute: the PGCD, the lots and their traps, the number of common divisors', () => {
    const all = ['start', 'end', 'pool'].flatMap((k) => classTest[k]);
    const by = (id) => all.find((q) => q.id === id);
    for (const q of all) {
      const { type, a, b, value } = q.check;
      if (type === 'pgcd' || type === 'euclid') expect(q.answer, q.id).toBe(pgcd(a, b));
      if (type === 'pgcdEquals') expect(q.answer, q.id).toBe(pgcd(a, b) === value);
      if (type === 'commonCount') expect(q.answer, q.id).toBe(common(a, b).length);
      if (type === 'lots') expect(Number.parseInt(q.options[q.answer], 10), q.id).toBe(pgcd(a, b));
    }
    expect(by('e1')).toMatchObject({ check: { a: 48, b: 64 }, answer: 16 });
    expect(by('e2').options.map((o) => Number.parseInt(o, 10))).toEqual([4, 8, 56 - 32]);
    expect(by('p8')).toMatchObject({ check: { a: 19, b: 76 }, answer: true });
  });
  it('the windows compute: their formulas, their examples', () => {
    expect([pgcd(36, 60), 30 / 6, 18 / 6, pgcd(504, 540)]).toEqual([12, 5, 3, 36]);
    expect(common(56, 72)).toEqual([1, 2, 4, 8]);
    expect([pgcd(60, 45), 60 / 15, 45 / 15]).toEqual([15, 4, 3]);
    expect([pgcd(2 ** 3 * 5 * 7, 2 ** 2 * 5 ** 2), 2 ** 2 * 5]).toEqual([20, 20]);
    expect(lines(95, 57)).toEqual([
      [95, 57, 1, 38],
      [57, 38, 1, 19],
      [38, 19, 2, 0],
    ]);
  });
  it('the lab answers with the oracle’s PGCD, for every pair it is given', () => {
    const W = STORY.windows;
    for (const key of KEYS) expect(W[key].lab.first).toHaveLength(2);
    expect(LAB_RANGE).toEqual([1, 9999]);
    for (let a = 1; a <= 60; a += 1)
      for (let b = 1; b <= 60; b += 7) {
        const g = pgcd(a, b);
        expect(labLines(W[KEYS[0]].lab, a, b).at(-1), `${a} ; ${b}`).toMatch(new RegExp(`= ${g}\\$$`));
        expect(labLines(W[KEYS[2]].lab, a, b).at(-1), `${a} ; ${b}`).toMatch(new RegExp(`= ${g}\\$$`));
        expect(labLines(W[KEYS[3]].lab, a, b).at(-1), `${a} ; ${b}`).toBe(
          // one division only: there is no remainder but 0 to read
          Math.max(a, b) % Math.min(a, b) === 0
            ? `Reste 0 dès la première division : le PGCD est le diviseur, ${g}.`
            : `Dernier reste non nul : ${g}.`,
        );
        // one lot is said as such, never « au plus 1 lot »
        expect(labLines(W[KEYS[1]].lab, a, b)[0], `${a} ; ${b}`).toContain(
          g === 1 ? 'un seul lot' : `Au plus ${g} lot`,
        );
      }
  });
  it('every question has ONE right answer and two wrong ones, each with its reason', () => {
    for (const q of [...STORY.check.questions, ...STORY.rush.questions]) {
      expect(q.wrong, q.q).toHaveLength(2);
      for (const [t, why] of q.wrong) {
        expect(t, q.q).not.toBe(q.right);
        expect(why.length, q.q).toBeGreaterThan(10);
      }
    }
    const lists = [
      ...STORY.rush.sort.map((s) => [s.text, s.choices]),
      ...STORY.places.flatMap((p) =>
        Object.entries(p.set)
          .filter(([, v]) => Array.isArray(v) && v[0]?.text)
          .map(([k, v]) => [`${p.id}.${k}`, v]),
      ),
    ];
    expect(lists.length).toBeGreaterThanOrEqual(15);
    for (const [name, list] of lists) {
      expect(right(list), name).toHaveLength(1);
      for (const c of list.filter((x) => !x.right)) expect(c.why.length, `${name}: ${c.text}`).toBeGreaterThan(10);
    }
    for (const [name, list] of lists)
      for (const c of list) if (c.family) expect(Object.keys(STORY.families), name).toContain(c.family);
    // every family is met somewhere (« reste-trop-grand » is the panel's typed lines: its source names it)
    const met = new Set(lists.flatMap(([, list]) => list.map((c) => c.family)).filter(Boolean));
    for (const f of Object.keys(STORY.families)) if (f !== 'reste-trop-grand') expect(met, f).toContain(f);
    expect(panneauSrc).toContain("'reste-trop-grand'");
  });
  it('« diviseur commun » and « PGCD » are born at the end of the saw’s DIRE, « algorithme d’Euclide » on the panel', () => {
    const before = [STORY.hello, STORY.hook.ask, STORY.hook.after, ...textsOf(STORY.check)];
    const born1 = [
      ...before,
      ...textsOf(talkBefore('scie', 'named1')),
      ...textsOf(place('scie').set.board),
      ...textsOf(place('scie').set.notice),
    ];
    for (const t of born1) expect(t, t).not.toMatch(/diviseurs? communs?|PGCD/i);
    expect(STORY.talk.scie.named1).toMatch(/diviseur commun/);
    for (const t of textsOf(talkBefore('scie', 'named2'))) expect(t, t).not.toMatch(/PGCD/);
    expect(STORY.talk.scie.named2).toMatch(/s’appelle le PGCD/);
    const born2 = [
      ...born1,
      ...textsOf(STORY.talk.scie),
      ...textsOf(STORY.talk.sachets),
      ...textsOf(STORY.talk.cartons),
    ];
    for (const t of [...born2, ...textsOf(talkBefore('panneau', 'euclide'))]) expect(t, t).not.toMatch(/Euclide/);
    expect(STORY.talk.panneau.euclide).toMatch(/s’appellent l’algorithme d’Euclide/);
  });
  it('every sentence of a place’s talk is used by the place, and the place asks for none that is not written', () => {
    for (const [id, src] of [
      ['scie', scieSrc],
      ['sachets', sachetsSrc],
      ['cartons', cartonsSrc],
      ['panneau', panneauSrc],
    ]) {
      const used = new Set([...src.matchAll(/\bT\.([A-Za-z0-9]+)/g)].map((m) => m[1]));
      const written = Object.keys(STORY.talk[id]);
      expect(
        written.filter((k) => !used.has(k)),
        `${id}: written, never said`,
      ).toEqual([]);
      expect(
        [...used].filter((k) => !written.includes(k)),
        `${id}: said, never written`,
      ).toEqual([]);
    }
  });
  it('every formula of the story is KaTeX: no bare calculation outside the dollars', () => {
    for (const t of textsOf({ ...STORY, voice: null })) {
      const plain = t.split(/\$[^$]*\$/).join(' ');
      expect(plain, t).not.toMatch(/\d\s*[=×÷]\s*\d|\d\s+[-+]\s+\d|\\[a-z]+/);
      expect(t.split('$').length % 2, t).toBe(1);
    }
  });
  it('never the word « faux »', () => {
    expect(/\bfaux\b|\bfausse\b/i.test(JSON.stringify({ ...STORY, voice: null }))).toBe(false);
  });
  it('a card is four lines at most: ≤ 150 characters, and a formula of Zéro’s card is short and has one « = »', () => {
    for (const talk of Object.values(STORY.talk))
      for (const [k, v] of Object.entries(talk)) {
        // the console's questions (…Q) show a formula of the case in their own card: they are not Zéro's
        const t = typeof v === 'function' ? String(v(84, 12, 5, 6)) : v;
        expect(t.length, k).toBeLessThanOrEqual(150);
        if (/Q$/.test(k)) continue;
        // the card's text column is about 218 px: a chain is cut, one formula per « = »
        for (const [, f] of t.matchAll(/\$([^$]*)\$/g)) {
          const shown = f
            .replace(/\\times/g, '×')
            .replace(/\\,/g, '')
            .replace(/\s+/g, ' ')
            .replace(/[{}]/g, '');
          expect((f.match(/=/g) ?? []).length, `${k}: ${f}`).toBeLessThanOrEqual(1);
          expect(shown.length, `${k}: ${f}`).toBeLessThanOrEqual(18);
        }
      }
  });
  it('French typography: a no-break space before « : », « ? », « ! » outside the formulas', () => {
    for (const t of textsOf({ ...STORY, voice: null })) {
      const plain = t.split(/\$[^$]*\$/).join(' ');
      expect(plain, t).not.toMatch(/ [:?!;]/);
    }
  });
});

describe('the voice', () => {
  const vl = Object.entries(STORY.voice.lines);
  it('every fixed sentence is voiced, read aloud without a formula sign, at most 150 characters on screen', () => {
    expect(vl.length).toBeGreaterThan(80);
    for (const [id, l] of vl) {
      expect(l.say, id).toBeTruthy();
      expect(l.say, id).not.toMatch(/[$\\{}=<>+×÷−€&_;²^[\]§]|TODO|undefined|\d-\d|\bM\.\s|%|PGCD\s*\(/);
      expect(l.screen, id).toBeTruthy();
    }
    for (const [id, l] of vl.filter(([i]) => /^(sc|sa|ca|pa)-/.test(i)))
      expect(l.screen.length, id).toBeLessThanOrEqual(150);
  });
  it('what the console only SHOWS has no line: a question, its how-to, a goal, a button, a label, the rule plate', () => {
    const ids = vl.map(([id]) => id);
    for (const id of ['sc-sawHow', 'sc-dire1Q', 'sc-goalCut', 'sc-sawLabel', 'sa-dealBtn', 'ca-rule', 'pa-lineHow'])
      expect(ids).not.toContain(id);
    expect(ids).toEqual(
      expect.arrayContaining([
        'sc-hello',
        'sc-named2',
        'sa-six',
        'ca-proof',
        'pa-euclide',
        'rush-copy',
        'hook',
        'win-euclide-trap',
      ]),
    );
  });
  it('a formula is read the way it is said: « le PGCD de », « est égal à », « divisé par », a colon is a pause', () => {
    expect(spoken('$\\text{PGCD}(36 ; 60) = 12$')).toBe('le PGCD de 36 et 60 est égal à 12');
    expect(spoken('Le plus grand est PGCD(84 ; 60).')).toBe('Le plus grand est le PGCD de 84 et 60.');
    expect(spoken('$40 = 1 \\times 24 + 16$')).toBe('40 est égal à 1 fois 24 plus 16');
    expect(spoken('$84 \\div 12 = 7$')).toBe('84 divisé par 12 est égal à 7');
    expect(spoken('$1\\,078 = 3 \\times 322 + 112$')).toBe('1078 est égal à 3 fois 322 plus 112');
    expect(spoken('$504 = 2^3 \\times 3^2 \\times 7$')).toBe('504 est égal à 2 au cube fois 3 au carré fois 7');
    expect(spoken('Le PGCD est 12 : 6 le divise.')).toBe('Le PGCD est 12. 6 le divise.');
    expect(spoken('M. Brunet scie. 1) Écris. 2) Calcule.')).toBe('Monsieur Brunet scie. Un: Écris. Deux: Calcule.');
    expect(spoken('Annonce-le AVANT 🪚 !')).toBe('Annonce-le avant!');
  });
});
