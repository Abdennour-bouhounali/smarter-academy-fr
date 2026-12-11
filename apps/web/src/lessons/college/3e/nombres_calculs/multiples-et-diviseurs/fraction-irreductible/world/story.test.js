// The story of « La fresque du préau »: playable by kit2d, its numbers re-computed by an oracle of its own, its windows in
// the order of the keys, its words born where the lesson names them, its cards short, its voice clean, its number pairs
// its own in the chapter.
import { describe, expect, it } from 'vitest';
import { holesOf, parseCopyLine } from '../../../../../../common/gameworld/kit2d/copy';
import { storyErrors } from '../../../../../../common/gameworld/kit2d/world2d';
import { RACK } from '../../../../../../common/gameworld/muralWall/field';
import { LAB_RANGE, labLines } from '../../../../../../common/gameworld/muralWall/labs';
import commonSrc from '../../../../../../common/gameworld/muralWall/places/common.js?raw';
import equipesSrc from '../../../../../../common/gameworld/muralWall/places/equipes.js?raw';
import grandSrc from '../../../../../../common/gameworld/muralWall/places/grand.js?raw';
import pochoirSrc from '../../../../../../common/gameworld/muralWall/places/pochoir.js?raw';
import tientSrc from '../../../../../../common/gameworld/muralWall/places/tient.js?raw';
import { pairLines, readBank } from '../../../../../../common/gameworld/kit/authoring/test/bank';
import CLASS_TEST from '../../../../../../../../../../content/class-tests/3e/fraction-irreductible.json';
import { KEYS } from './journey';
import {
  CARDS_ONLY,
  CARDS_PRODUCT,
  CARDS_WALL,
  CLASS_A,
  CLASS_B,
  EASELS,
  EUCLID2,
  EUCLID_WALL,
  FREE_WALL,
  NEIGHBOURS,
  ONE_PREDICT,
  ONE_WALL,
  PGCD1,
  PREPARED,
  RAIN,
  RESULT_PREDICT,
  STAYS_PREDICT,
  STAYS_WALL,
  STORY,
  STRIKE_PREDICT,
  TEAMS,
  TIM_DIGIT,
  TIM_MINUS,
  TIM_SUM,
} from './story';
import { spoken } from './voice';

// ── AN ORACLE OF ITS OWN: trial division, the PGCD by listing every divisor, nothing of the world's or the lesson's code ──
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
const prime = (n) => n > 1 && factors(n).length === 1;
const pgcd = (a, b) => {
  let best = 1;
  for (let d = 1; d <= Math.min(a, b); d += 1) if (a % d === 0 && b % d === 0) best = d;
  return best;
};
const irr = ([a, b]) => [a / pgcd(a, b), b / pgcd(a, b)];
const add = ([p, q], [r, s]) => irr([p * s + r * q, q * s]);
const times = ([p, q], [r, s]) => irr([p * r, q * s]);
/** Euclid's remainders by repeated subtraction. */
const rests = (a, b) => {
  const out = [];
  let [x, y] = [Math.max(a, b), Math.min(a, b)];
  while (y) {
    let r = x;
    while (r >= y) r -= y;
    out.push(r);
    [x, y] = [y, r];
  }
  return out;
};
const right = (list) => list.filter((c) => c.right).map((c) => c.text);
const place = (id) => STORY.places.find((p) => p.id === id);
const flat = (t) => t.replace(/[  ]/g, ' ');
/** Every text of a part of the story (a function is called on plain numbers). */
const textsOf = (part) => {
  const out = [];
  const walk = (v) => {
    if (typeof v === 'string') out.push(v);
    else if (typeof v === 'function') out.push(String(v(2, 3, 4, 5)));
    else if (v && typeof v === 'object') Object.entries(v).forEach(([k, x]) => k !== 'formula' && walk(x));
  };
  walk(part);
  return out;
};
/** The talk of a place up to (not including) one of its keys, in the order it is written. */
const talkBefore = (id, key) => {
  const entries = Object.entries(STORY.talk[id]);
  const at = entries.findIndex(([k]) => k === key);
  expect(at, `${id}.${key}`).toBeGreaterThan(0);
  return Object.fromEntries(entries.slice(0, at));
};

describe('the story', () => {
  it('holds everything a kit2d world needs', () => {
    expect(storyErrors(STORY)).toEqual([]);
  });

  it('four places, four windows in the order of the keys, the modules 1 to 4', () => {
    expect(STORY.places.map((p) => p.id)).toEqual(['pochoir', 'tient', 'grand', 'equipes']);
    expect(STORY.places.map((p) => p.key)).toEqual(KEYS);
    expect(Object.keys(STORY.windows)).toEqual(KEYS);
    expect(STORY.places.map((p) => p.module)).toEqual([1, 2, 3, 4]);
    for (const p of STORY.places) expect(p.name.length, p.name).toBeLessThanOrEqual(16);
  });

  it('the opening question: 132/198 and 154/231 are the same 2/3, by PGCD 66 and 77', () => {
    expect([pgcd(...CLASS_A), pgcd(...CLASS_B)]).toEqual([66, 77]);
    expect([irr(CLASS_A), irr(CLASS_B)]).toEqual([
      [2, 3],
      [2, 3],
    ]);
    expect(STORY.hook.right).toBe('meme');
    expect(STORY.hook.answers.map(([id]) => id)).toContain('meme');
    expect(flat(STORY.hook.proved)).toBe('La même part : 2 sur 3');
    expect(STORY.hook.walls.map((w) => [w.painted, w.tiles])).toEqual([CLASS_A, CLASS_B]);
    expect(holesOf(STORY.hook.problem)).toEqual(['66', '2', '3', '77', '2', '3', 'la même part']);
    // the second wall has more painted tiles: the first instinct is wrong, the numbers alone do not answer
    expect(CLASS_B[0]).toBeGreaterThan(CLASS_A[0]);
  });

  it('le pochoir: 24/42 by 2 and 3; 72/120 struck to 3/5; the predictions; 132/220; Tim’s digit and Tim’s minus', () => {
    const S = place('pochoir').set;
    expect([pgcd(...FREE_WALL), irr(FREE_WALL)]).toEqual([6, [4, 7]]);
    expect(STORY.talk.pochoir.end).toContain('4 grands carreaux peints sur 7');
    expect(right(S.regroup)).toHaveLength(1);
    expect(FREE_WALL.map((n) => n % 3)).toEqual([0, 0]); // « quand on regroupe les carreaux par 3 »
    expect(factors(CARDS_WALL[0])).toEqual([2, 2, 2, 3, 3]);
    expect(factors(CARDS_WALL[1])).toEqual([2, 2, 2, 3, 5]);
    expect(irr(CARDS_WALL)).toEqual([3, 5]);
    expect(STORY.talk.pochoir.struck).toContain('3 sur 5');
    // « 5 divise 120 mais pas 72 »
    expect([120 % 5, 72 % 5]).toEqual([0, 2]);
    expect((72 - 2) * 120).not.toBe((120 - 2) * 72);
    expect(STRIKE_PREDICT.map(irr)).toEqual([
      [5, 7],
      [3, 7],
      [2, 3],
      [2, 5],
    ]);
    expect(STRIKE_PREDICT.at(-1)).toEqual([36, 90]);
    // every common prime of a wall he regroups by hand is on the rack
    for (const w of [FREE_WALL, CARDS_WALL, ...STRIKE_PREDICT, CARDS_ONLY])
      for (const p of factors(pgcd(...w))) expect(RACK, `${w}`).toContain(p);
    expect(irr(CARDS_ONLY)).toEqual([3, 5]);
    // seven cards at most in a row
    for (const n of [...CARDS_WALL, ...CARDS_ONLY, ...STRIKE_PREDICT.flat()])
      expect(factors(n).length, `${n}`).toBeLessThanOrEqual(7);
    // Tim: 13/39 is 1/3, not 1/9 (a digit struck); 24 − 4 over 42 − 4 is not the same share
    expect(irr(TIM_DIGIT)).toEqual([1, 3]);
    expect(13 * 9).not.toBe(39 * 1);
    expect(39 % 9).not.toBe(0); // « un neuvième de 39 carreaux ne tombe pas juste »
    expect(TIM_MINUS.true).toEqual(FREE_WALL);
    expect([TIM_MINUS.true[0] - TIM_MINUS.his[0], TIM_MINUS.true[1] - TIM_MINUS.his[1]]).toEqual([4, 4]);
    expect(TIM_MINUS.his[0] * TIM_MINUS.true[1]).toBeLessThan(TIM_MINUS.true[0] * TIM_MINUS.his[1]);
    expect(flat(STORY.talk.pochoir.tim2)).toContain('24 sur 42, j’enlève 4 en haut et en bas : 20 sur 38');
    expect(flat(STORY.talk.pochoir.tim2Q)).toContain('20 carreaux peints');
    // the copy: 280 = 2³ × 5 × 7, 336 = 2⁴ × 3 × 7, 5/6
    expect(factors(280)).toEqual([2, 2, 2, 5, 7]);
    expect(factors(336)).toEqual([2, 2, 2, 2, 3, 7]);
    expect(irr([280, 336])).toEqual([5, 6]);
    expect(holesOf(S.copy)).toEqual(['5', '7', '7', '7', '5', '6']);
  });

  it('le mur qui tient: 9/16 holds; two easels hold, three do not (3… 7, 11, 17); the neighbours; 27/64', () => {
    const S = place('tient').set;
    expect(pgcd(...STAYS_WALL)).toBe(1);
    // some stencils regroup the painted tiles alone, others the wall alone: each list gets something
    expect(RACK.filter((p) => STAYS_WALL[0] % p === 0)).toEqual([3]);
    expect(RACK.filter((p) => STAYS_WALL[1] % p === 0)).toEqual([2]);
    expect(EASELS.map(([a, b]) => pgcd(a, b))).toEqual([1, 7, 1, 11, 17]);
    expect(flat(STORY.talk.tient.sorted)).toContain('20 sur 33 et 25 sur 36');
    // the walls that hold are not made of primes: the lesson's point
    for (const n of [20, 33, 25, 36]) expect(prime(n), `${n}`).toBe(false);
    expect(factors(20)).toEqual([2, 2, 5]);
    expect(factors(33)).toEqual([3, 11]);
    // the counter-examples of the wrong reasons: 7/14, 25/35, 6/15, 18/36 all regroup
    expect([pgcd(7, 14), pgcd(25, 35), pgcd(6, 15), pgcd(18, 36) % 2]).toEqual([7, 5, 3, 0]);
    expect([prime(7), 25 % 2, 35 % 2, 6 % 2, 15 % 2]).toEqual([true, 1, 1, 0, 1]);
    expect(STAYS_PREDICT.map(([a, b]) => pgcd(a, b))).toEqual([1, 13, 1, 11]);
    expect([pgcd(...NEIGHBOURS), factors(14), factors(15)]).toEqual([1, [2, 7], [3, 5]]);
    expect(S.timWall).toEqual([27, 64]);
    expect([factors(27), factors(64)]).toEqual([
      [3, 3, 3],
      [2, 2, 2, 2, 2, 2],
    ]);
    expect(3 * 21 + 1).toBe(64);
    // the copy: 27/50 and 16/45 hold, 44/77 = 4/7
    expect([pgcd(27, 50), pgcd(16, 45), pgcd(44, 77)]).toEqual([1, 1, 11]);
    expect([factors(27), factors(50), factors(44), factors(77), factors(16), factors(45)]).toEqual([
      [3, 3, 3],
      [2, 5, 5],
      [2, 2, 11],
      [7, 11],
      [2, 2, 2, 2],
      [3, 3, 5],
    ]);
    expect(irr([44, 77])).toEqual([4, 7]);
    // the six numbers are all decomposed, as the question asks, each in a line of its own pair
    const dec = (...ns) => ns.flatMap((n) => factors(n).map(String));
    expect(holesOf(S.copy)).toEqual([...dec(27, 50, 44, 77, 16, 45), 'n’est pas', '11', '4', '7']);
  });

  it('le grand pochoir: 8 for 40/72; Euclid 102, 17, 0 for 221/323; the predictions; 11; 1; Tim by 4', () => {
    const S = place('grand').set;
    const T = STORY.talk.grand;
    expect([pgcd(...ONE_WALL), irr(ONE_WALL)]).toEqual([8, [5, 9]]);
    expect(flat(T.done8)).toContain('5 sur 9');
    expect(flat(T.done8)).toContain('8 est le PGCD de 40 et 72');
    // 4 and 2 are common divisors that do not finish: 10/18, 20/36
    expect([40 / 4, 72 / 4, pgcd(10, 18)]).toEqual([10, 18, 2]);
    expect([40 / 2, 72 / 2, pgcd(20, 36)]).toEqual([20, 36, 4]);
    expect(rests(...EUCLID_WALL)).toEqual([102, 17, 0]);
    expect(irr(EUCLID_WALL)).toEqual([13, 19]);
    expect(flat(T.euclidDone)).toContain('13 sur 19');
    // no stencil of the rack regroups 221 of 323: 17 is not on it
    for (const p of RACK)
      expect(
        EUCLID_WALL.every((n) => n % p === 0),
        `${p}`,
      ).toBe(false);
    expect(ONE_PREDICT.map(([a, b]) => pgcd(a, b))).toEqual([8, 9, 12, 25]);
    expect(ONE_PREDICT.map(irr)).toEqual([
      [6, 11],
      [5, 9],
      [5, 8],
      [3, 5],
    ]);
    expect([pgcd(...EUCLID2), irr(EUCLID2)]).toEqual([11, [17, 23]]);
    expect(rests(...EUCLID2)).toEqual([66, 55, 11, 0]);
    expect(flat(T.euclid2Ok)).toContain('17 sur 23');
    expect(pgcd(...PGCD1)).toBe(1);
    // Tim: 48/108 = 12/27, divided by 4; the PGCD is 12
    expect(S.timBy).toEqual({ of: [48, 108], his: [48 / 4, 108 / 4] });
    expect([pgcd(12, 27), pgcd(48, 108)]).toEqual([3, 12]);
    expect(flat(T.timOk)).toContain('le PGCD est 12');
    // the copy: 570 and 342, remainders 228, 114, 0; 3/5
    expect(rests(570, 342)).toEqual([228, 114, 0]);
    expect(irr([342, 570])).toEqual([3, 5]);
    expect(holesOf(S.copy)).toEqual(['228', '228', '114', '228', '114', '114', '3', '5']);
  });

  it('les deux équipes: 1/4 + 5/12 = 2/3; 3/8 of 2/3 = 6/24 = 1/4; the predictions; the rain; 9/10 × 5/12; 6/16', () => {
    const S = place('equipes').set;
    const T = STORY.talk.equipes;
    expect(add(TEAMS.a, TEAMS.b)).toEqual([2, 3]);
    expect(flat(T.sumOk)).toContain('2 sur 3');
    // the walls that fit the two teams: the multiples of 12 up to 60
    const fits = Array.from({ length: 60 }, (_, i) => i + 1).filter((n) => n % 4 === 0 && (5 * n) % 12 === 0);
    expect(fits).toEqual([12, 24, 36, 48, 60]);
    expect([(PREPARED.n * 2) / 3, ((PREPARED.n * 2) / 3) * (3 / 8)]).toEqual([16, 6]);
    expect(times(PREPARED.of, PREPARED.wall)).toEqual([1, 4]);
    expect(flat(T.product)).toContain('6 carreaux peints sur 24');
    expect(RESULT_PREDICT.map((p) => (p.op === '+' ? add(p.x, p.y) : times(p.x, p.y)))).toEqual([
      [1, 2],
      [3, 4],
      [2, 5],
      [1, 4],
    ]);
    // the first writing of every prediction still simplifies: the reflex is needed
    for (const p of RESULT_PREDICT) {
      const raw =
        p.op === '+'
          ? [
              p.x[0] * (Math.max(p.x[1], p.y[1]) / p.x[1]) + p.y[0] * (Math.max(p.x[1], p.y[1]) / p.y[1]),
              Math.max(p.x[1], p.y[1]),
            ]
          : [p.x[0] * p.y[0], p.x[1] * p.y[1]];
      expect(pgcd(...raw), JSON.stringify(p)).toBeGreaterThan(1);
    }
    // the rain: 5 of 6 painted, 3 washed, 2 left = 1/3
    expect(add(RAIN.painted, [-RAIN.washed[0], RAIN.washed[1]])).toEqual([1, 3]);
    expect([(RAIN.n * 5) / 6, RAIN.n / 2, 5 - 3]).toEqual([5, 3, 2]);
    expect(flat(T.rainFell)).toContain('3 carreaux');
    expect(flat(T.rainOk)).toContain('2 carreaux peints sur 6');
    expect(times(CARDS_PRODUCT.x, CARDS_PRODUCT.y)).toEqual([3, 8]);
    expect(TIM_SUM).toEqual([1 + 5, 4 + 12]);
    expect([irr(TIM_SUM), 8 / 12 === 6 / 16]).toEqual([[3, 8], false]);
    // the copy: 3/4 − 5/8 × 2/5 = 3/4 − 10/40 = 3/4 − 1/4 = 1/2
    expect([5 * 2, 8 * 5]).toEqual([10, 40]);
    expect(irr([10, 40])).toEqual([1, 4]);
    expect(add([3, 4], [-1, 4])).toEqual([1, 2]);
    expect(holesOf(S.copy)).toEqual(['1', '4', '2', '4', '1', '2']);
  });

  it('the windows, the check-up, the last round and the labs are right', () => {
    const W = STORY.windows;
    expect(2 ** 3 * 3 ** 2).toBe(72);
    expect(2 ** 3 * 3 * 5).toBe(120);
    expect(W[KEYS[0]].formula).toBe(
      '\\dfrac{72}{120} = \\dfrac{2^3 \\times 3^2}{2^3 \\times 3 \\times 5} = \\dfrac{3}{5}',
    );
    // the exams: 84/126, 25/42, 108/156, 3/10 + 1/2
    expect([irr([84, 126]), pgcd(25, 42), pgcd(108, 156), irr([108, 156])]).toEqual([[2, 3], 1, 12, [9, 13]]);
    expect([factors(84), factors(126)]).toEqual([
      [2, 2, 3, 7],
      [2, 3, 3, 7],
    ]);
    expect(add([3, 10], [1, 2])).toEqual([4, 5]);
    // the check-up
    expect(irr([6, 8])).toEqual([3, 4]);
    expect([20 / 5, 35 / 5]).toEqual([4, 7]);
    expect([2 ** 2 * 3 * 5, 2 * 3 * 5, 6 * 10, pgcd(8, 12)]).toEqual([60, 30, 60, 4]);
    // the last round
    expect([irr([36, 45]), pgcd(9, 20), pgcd(24, 54)]).toEqual([[4, 5], 1, 6]);
    expect([24 / 2, 54 / 2, 24 / 3, 54 / 3]).toEqual([12, 27, 8, 18]);
    expect(add([1, 2], [1, 6])).toEqual([2, 3]);
    expect(irr([2 ** 2 * 5, 2 * 5 * 7])).toEqual([2, 7]);
    // the four notebooks, with their verdict
    expect(
      STORY.rush.sort.map((s) => {
        const [a, b, c, d] = s.text.match(/\d+/g).map(Number);
        const same = a * d === b * c;
        return same ? (pgcd(c, d) === 1 ? 'irréductible' : 'encore simplifiable') : 'pas la même part';
      }),
    ).toEqual(STORY.rush.sort.map((s) => right(s.choices)[0]));
    // the labs: his fraction through the window's method
    expect(LAB_RANGE).toEqual([1, 9999]);
    for (const k of KEYS) {
      expect(labLines(W[k].lab, W[k].lab.first).length, k).toBe(2);
      expect(
        W[k].lab.first.every((n) => n >= LAB_RANGE[0] && n <= LAB_RANGE[1]),
        k,
      ).toBe(true);
    }
    expect(labLines(W[KEYS[2]].lab, [40, 72]).map(flat)).toEqual([
      '$\\text{PGCD}(72 ; 40) = 8$',
      '$\\dfrac{40}{72} = \\dfrac{40 \\div 8}{72 \\div 8} = \\dfrac{5}{9}$',
    ]);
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
    expect(lists.length).toBeGreaterThanOrEqual(14);
    for (const [name, list] of lists) {
      expect(right(list), name).toHaveLength(1);
      expect(list, name).toHaveLength(3);
      for (const c of list.filter((x) => !x.right)) expect(c.why.length, `${name}: ${c.text}`).toBeGreaterThan(8);
      for (const c of list) if (c.family) expect(Object.keys(STORY.families), name).toContain(c.family);
    }
    // every family is met somewhere
    const met = new Set(lists.flatMap(([, list]) => list.map((c) => c.family)).filter(Boolean));
    for (const f of Object.keys(STORY.families)) expect(met, f).toContain(f);
  });

  it('« simplifier » is named in the first place’s DIRE, « irréductible » at the end of the second', () => {
    const before = [STORY.hello, STORY.hook.ask, STORY.hook.after, ...textsOf(STORY.check)];
    const born1 = [...before, ...textsOf(talkBefore('pochoir', 'named2'))];
    for (const t of born1) expect(t, t).not.toMatch(/simplifi/i);
    expect(STORY.talk.pochoir.named2).toMatch(/cela s’appelle simplifier/);
    const born2 = [...born1, ...textsOf(STORY.talk.pochoir), ...textsOf(talkBefore('tient', 'word'))];
    for (const t of born2) expect(t, t).not.toMatch(/irréductible/i);
    expect(STORY.talk.tient.word).toMatch(/est irréductible/);
  });

  it('every sentence of a place’s talk is used by the place, and the place asks for none that is not written', () => {
    const uses = (src) => new Set([...src.matchAll(/\bT\.([A-Za-z0-9]+)/g)].map((m) => m[1]));
    const shared = uses(commonSrc);
    // « if (T.pairOk) … »: a sentence the shared hand says only where the place wrote it
    const optional = new Set([...commonSrc.matchAll(/if \(T\.([A-Za-z0-9]+)\)/g)].map((m) => m[1]));
    for (const [id, src] of [
      ['pochoir', pochoirSrc],
      ['tient', tientSrc],
      ['grand', grandSrc],
      ['equipes', equipesSrc],
    ]) {
      // the cards' hand (common.js › cardsHand) says its own sentences with the place's talk
      const used = new Set([...uses(src), ...(src.includes('cardsHand') ? shared : [])]);
      const written = Object.keys(STORY.talk[id]);
      expect(
        written.filter((k) => !used.has(k)),
        `${id}: written, never said`,
      ).toEqual([]);
      expect(
        [...used].filter((k) => !written.includes(k) && !optional.has(k)),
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

  it('a wrong answer is never followed by the right number: the feedbacks of a typed number hold only HIS values', () => {
    const T = STORY.talk;
    const digits = (t) => (t.match(/\d+/g) ?? []).map(Number);
    // the size of the one stencil (8), the rest, the two PGCD read (11, 1), the product (1 sur 4), the predictions
    expect(digits(T.grand.notDone(10, 18))).toEqual([10, 18]);
    expect(digits(T.grand.predMore(4, 12, 22))).toEqual([4, 12, 22]);
    expect(digits(T.grand.predNo(7))).toEqual([7]);
    expect(digits(T.grand.restNo(100))).toEqual([100]);
    expect(digits(T.grand.euclid2No(55))).toEqual([55]);
    expect(digits(T.equipes.notSame(6, 16))).toEqual([6, 16]);
    expect(digits(T.equipes.notSimple(2, 8))).toEqual([2, 8]);
    expect(digits(T.pochoir.predNo(3, 5))).toEqual([3, 5]);
    expect(digits(T.pochoir.predMore(20, 28))).toEqual([20, 28]);
  });

  it('a card is four lines at most: ≤ 150 characters, and a formula of Zéro’s card is short and has one « = »', () => {
    for (const [id, talk] of Object.entries(STORY.talk))
      for (const [k, v] of Object.entries(talk)) {
        const t = typeof v === 'function' ? String(v(323, 323, 323)) : v;
        expect(t.length, `${id}.${k}`).toBeLessThanOrEqual(150);
        for (const [, f] of t.matchAll(/\$([^$]*)\$/g)) {
          const shown = f
            .replace(/\\dfrac\{(\d+)\}\{(\d+)\}/g, (_, a, b) => (a.length > b.length ? a : b))
            .replace(/\\times/g, '×')
            .replace(/\\,/g, '')
            .replace(/\s+/g, ' ')
            .replace(/[{}]/g, '');
          expect((f.match(/=/g) ?? []).length, `${id}.${k}: ${f}`).toBeLessThanOrEqual(1);
          expect(shown.length, `${id}.${k}: ${f}`).toBeLessThanOrEqual(20);
        }
      }
  });

  it('French typography: a no-break space before « : », « ? », « ! » outside the formulas', () => {
    for (const t of textsOf({ ...STORY, voice: null })) {
      const plain = t.split(/\$[^$]*\$/).join(' ');
      expect(plain, t).not.toMatch(/ [:?!;]/);
    }
  });

  it('no pair of two numbers ≥ 10 is in the exercise bank, the class test or another story of the chapter', () => {
    const pairs = new Map();
    const add2 = (x, y) => {
      const [a, b] = [Number(x), Number(y)].sort((m, n) => m - n);
      if (a >= 10 && a !== b) pairs.set(`${a};${b}`, [a, b]);
    };
    // every pair the story holds: a fraction, « a sur b », « PGCD(a ; b) », and the constants its places draw
    for (const t of textsOf({ ...STORY, voice: null })) {
      const plain = t.replace(/\\,/g, '').replace(/[[\]$]/g, '');
      for (const re of [/frac\{(\d+)\}\{(\d+)\}/g, /(\d+)\s+sur\s+(\d+)/g, /PGCD\}?\((\d+)\s*;\s*(\d+)\)/g])
        for (const m of plain.matchAll(re)) add2(m[1], m[2]);
    }
    const walls = [
      CLASS_A,
      CLASS_B,
      FREE_WALL,
      CARDS_WALL,
      ...STRIKE_PREDICT,
      CARDS_ONLY,
      TIM_DIGIT,
      TIM_MINUS.his,
      ...EASELS,
      ...STAYS_PREDICT,
      NEIGHBOURS,
      ONE_WALL,
      EUCLID_WALL,
      ...ONE_PREDICT,
      EUCLID2,
      PGCD1,
    ];
    walls.forEach(([a, b]) => add2(a, b));
    expect(pairs.size).toBeGreaterThan(40);
    // two numbers that only MEET on a line, never as one pair: 10/18 is what 4 leaves of 40/72, the bank's line adds
    // 7/18 and 3/10; 10/40 is a product of the copy, the class test's line compares 16/40 and 10/34
    const apart = new Set(['10;18', '10;40']);
    const bank = readBank('fraction-irreductible').sheets.map((s) => [s.file, s.body]);
    const others = import.meta.glob(
      ['../../*/world/story.js', '../../*/world/places.js', '!../../fraction-irreductible/**'],
      { eager: true, query: '?raw', import: 'default' },
    );
    expect(Object.keys(others).length).toBeGreaterThanOrEqual(3);
    const sources = [...bank, ['the class test', JSON.stringify(CLASS_TEST, null, 1)], ...Object.entries(others)];
    const met = [];
    for (const [file, src] of sources) {
      const text = src.replace(/(\d)\\+,(\d)/g, '$1$2');
      for (const [key, [a, b]] of pairs)
        for (const l of apart.has(key) ? [] : pairLines(text, a, b)) met.push(`${a}/${b} in ${file}: ${l.trim()}`);
    }
    expect(met).toEqual([]);
    // nor a calculation of two fractions
    const frac = ([a, b]) => `[dt]?frac\\{${a}\\}\\{${b}\\}`;
    const calcs = [
      [TEAMS.a, TEAMS.b],
      [PREPARED.of, PREPARED.wall],
      ...RESULT_PREDICT.map((p) => [p.x, p.y]),
      [RAIN.painted, RAIN.washed],
      [CARDS_PRODUCT.x, CARDS_PRODUCT.y],
      [
        [5, 8],
        [2, 5],
      ],
    ];
    for (const [x, y] of calcs) {
      const re = new RegExp(`${frac(x)}[^\\d]{1,14}${frac(y)}|${frac(y)}[^\\d]{1,14}${frac(x)}`);
      for (const [file, src] of sources) expect(re.test(src), `${x} and ${y} in ${file}`).toBe(false);
    }
  });
});

describe('the copies give nothing away', () => {
  it('no line of a copy prints, as plain text, the answer of a hole of the same copy', () => {
    const copies = [['the opening problem', STORY.hook.problem], ...STORY.places.map((p) => [p.id, p.set.copy])];
    expect(copies.length).toBe(5);
    const told = [];
    for (const [name, spec] of copies) {
      const parts = spec.lines.flatMap((l) => parseCopyLine(l));
      const plain = parts.filter((p) => p.kind === 'text').map((p) => p.text.replace(/(\d)\\,(\d)/g, '$1$2'));
      // the numbers printed (« 3eA » is a class, not a 3) and the words
      const numbers = plain.flatMap((t) => t.match(/(?<![\p{L}\d])\d+(?:,\d+)?(?![\p{L}\d])/gu) ?? []);
      for (const h of parts.filter((p) => p.kind !== 'text')) {
        const right = h.kind === 'pick' ? h.words[0] : h.value;
        if (h.kind === 'pick' ? plain.some((t) => t.includes(right)) : numbers.includes(right))
          told.push(`${name}: ${right}`);
      }
    }
    expect(told).toEqual([]);
  });
});

describe('the voice', () => {
  const lines = Object.entries(STORY.voice.lines);
  it('every fixed sentence is voiced, read aloud without a formula sign, at most 150 characters on screen', () => {
    expect(lines.length).toBeGreaterThan(80);
    for (const [id, l] of lines) {
      expect(l.say, id).toBeTruthy();
      expect(l.say, id).not.toMatch(/[$\\{}=<>+×÷−€&_;²^[\]§]|TODO|undefined|\d-\d|\bMme\b|%/);
      expect(l.screen, id).toBeTruthy();
    }
    for (const [id, l] of lines.filter(([i]) => /^(po|ti|gr|eq)-/.test(i)))
      expect(l.screen.length, id).toBeLessThanOrEqual(150);
  });
  it('what the console only SHOWS has no line: a question, its how-to, a goal, the rule plate', () => {
    const ids = lines.map(([id]) => id);
    for (const id of ['po-regroupHow', 'po-dire1Q', 'po-goalStrike', 'po-rule', 'ti-sortQ', 'gr-sizeSmall', 'eq-sizeQ'])
      expect(ids).not.toContain(id);
    expect(ids).toEqual(
      expect.arrayContaining(['po-hello', 'ti-word', 'gr-sheet', 'eq-rainFell', 'rush-copy', 'hook']),
    );
  });
  it('a fraction is read « a sur b », the classes « la troisième A »', () => {
    expect(spoken('$\\dfrac{40}{72}$')).toBe('40 sur 72');
    expect(spoken('$72 = 4 \\times 18$')).toBe('72 est égal à 4 fois 18');
    expect(spoken('La 3eA et Mme Roche')).toBe('La troisième A et Madame Roche');
    // the bar over a calculation is said to cover the whole of it
    expect(spoken('$\\dfrac{2^2 \\times 5}{2 \\times 5 \\times 7}$')).toBe(
      '2 au carré fois 5, le tout sur 2 fois 5 fois 7',
    );
  });
  it('two statements side by side are parted by a full stop: no « 7,15 » for the ear', () => {
    expect(spoken('14, c’est 2 fois 7 ; 15, c’est 3 fois 5')).toBe('14, c’est 2 fois 7. 15, c’est 3 fois 5');
    expect(spoken('$5 = 2 + 3$, $9 = 4 + 5$')).toBe('5 est égal à 2 plus 3. 9 est égal à 4 plus 5');
    expect(spoken('$\\text{PGCD}(8 ; 12) = 4$')).toBe('le PGCD de 8 et 12 est égal à 4');
    for (const [id, l] of lines) expect(l.say, id).not.toMatch(/\d,\s?\d+ (?:est égal|c’est)/);
    expect(spoken('Annonce-le AVANT, en UNE pose')).toBe('Annonce-le avant, en une pose');
  });
});
