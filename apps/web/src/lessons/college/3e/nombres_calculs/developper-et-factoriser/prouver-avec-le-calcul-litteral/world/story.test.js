// The story of « La soirée des talents »: playable by kit2d, its numbers re-computed, its windows in order, its voice
// clean.
import { describe, expect, it } from 'vitest';
import { holesOf } from '../../../../../../common/gameworld/kit2d/copy';
import { storyErrors } from '../../../../../../common/gameworld/kit2d/world2d';
import { labLines } from '../../../../../../common/gameworld/talentShow/labs';
import { LEA, PAIR, SEATED, STORY, TOM, TRICK, TRY } from './story';
import { spoken } from './voice';

const place = (id) => STORY.places.find((p) => p.id === id);
const right = (list) => list.filter((c) => c.right).map((c) => c.text);
// an oracle of its own: an expression as a function of x, never the world's functions
const ev =
  ({ a2 = 0, a1 = 0, a0 = 0 }) =>
  (x) =>
    a2 * x * x + a1 * x + a0;
const XS = [-7, -3, -1, 0, 1, 2, 3, 4, 5, 6, 9, 13, 2.5];
const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

describe('the story', () => {
  it('holds everything a kit2d world needs', () => {
    expect(storyErrors(STORY)).toEqual([]);
  });
  it('four places, four windows in the order of the pack’s coach', () => {
    expect(STORY.places.map((p) => p.id)).toEqual(['coulisses', 'repetition', 'defi', 'final']);
    expect(STORY.places.map((p) => p.module)).toEqual([1, 2, 3, 4]);
    expect(Object.keys(STORY.windows)).toEqual(['machine', 'preuve', 'contre-exemple', 'entiers']);
    expect(STORY.places.map((p) => p.key)).toEqual(['machine', 'preuve', 'contre-exemple', 'entiers']);
    for (const p of STORY.places) expect(p.name.length, p.name).toBeLessThanOrEqual(14);
  });
  it('the opening question: ((x + 4)x − x²) ÷ 4 = x for every number, so Inès is right', () => {
    for (const x of XS) expect(((x + 4) * x - x * x) / 4).toBeCloseTo(x, 9);
    expect(STORY.hook.right).toBe('yes');
    expect([(5 + 4) * 5, 45 - 25, 20 / 4]).toEqual([45, 20, 5]);
    expect(holesOf(STORY.hook.problem)).toEqual([
      '45',
      '20',
      '5',
      '4',
      '4',
      'le nombre choisi',
      'a raison',
      'pour tout nombre',
    ]);
  });
  it('the wings: the trick gives back every number; 7 → 12 → 24 → 14 → 7; Tom’s 20; the copy', () => {
    const { add, times, take, split, secret } = TRICK;
    for (const x of XS) expect(((x + add) * times - take) / split).toBeCloseTo(x, 9);
    const chain = [secret + add, (secret + add) * times, (secret + add) * times - take];
    chain.push(chain[2] / split);
    expect(chain).toEqual([12, 24, 14, 7]);
    expect(STORY.talk.coulisses.open).toContain(`: ${secret}.`);
    expect(STORY.talk.coulisses.open).toContain(chain.join(', puis '));
    const S = place('coulisses').set;
    // the four steps: x + 5, 2x + 10, 2x, x — each list one right reason
    expect(S.steps.map(right)).toEqual([
      ['$x + 5$'],
      ['$2(x + 5)$, soit $2x + 10$'],
      ['$2x$'],
      ['$x$ : le nombre choisi'],
    ]);
    for (const x of XS) expect(2 * (x + 5)).toBeCloseTo(2 * x + 10, 9);
    // the envelope copied alone is 2x + 5: never the programme's result
    for (const x of XS) expect(2 * x + 5).not.toBeCloseTo(2 * (x + 5), 9);
    expect((TRY.at + TRY.add) * TRY.times).toBe(20);
    expect(TRY.at + TRY.add * TRY.times).toBe(14);
    for (const c of S.predict) expect(right(c.list), c.ask).toHaveLength(1);
    expect(holesOf(S.copy)).toEqual(['8', '6', 'double']);
    expect((4 + 3) * 2 - 6).toBe(8);
    for (const x of XS) expect(2 * (x + 3) - 6).toBeCloseTo(2 * x, 9);
  });
  it('the rehearsal: (x + 2)(x + 3) = x² + 5x + 6 for every number; the predicted 3, 3, −5, 7; the copy', () => {
    const { p, q } = PAIR;
    const B = ev({ a2: 1, a1: 5, a0: 6 });
    for (const x of XS) expect((x + p) * (x + q)).toBeCloseTo(B(x), 9);
    // the four ropes: x·x, x·3, 2·x, 2·3
    expect([q, p, p * q]).toEqual([3, 2, 6]);
    const S = place('repetition').set;
    expect(S.predict.map((c) => c.p + c.q)).toEqual([3, 3, -5, 7]);
    // a prediction's right answer is never also the number alone (the 'distrib' family stays readable)
    for (const c of S.predict) expect(c.p + c.q).not.toBe(c.p * c.q);
    expect(right(S.tom)).toHaveLength(1);
    expect(holesOf(S.copy)).toEqual(['5', '6', '5', '6', 'égales', 'toujours']);
    for (const x of XS) expect((x + 1) * (x + 5)).toBeCloseTo(x * x + 6 * x + 5, 9);
  });
  it('Léa’s challenge: her machines agree on 2 and 5 only; Tom’s on 7 only; Nina’s on every card; the copy', () => {
    const agree = (c) => DIGITS.filter((v) => ev(c.a)(v) === ev(c.b)(v));
    expect(agree(LEA)).toEqual([2, 5]);
    expect(LEA.shown).toEqual([2, 5]);
    expect([ev(LEA.a)(2), ev(LEA.a)(5)]).toEqual([14, 35]);
    expect(agree(TOM)).toEqual([7]);
    expect(DIGITS.every((v) => 2 * (v + 3) === 2 * v + 6)).toBe(true);
    const S = place('defi').set;
    expect(holesOf(S.copy)).toEqual(['10', '10', '15', '15', '6', '0', 'se trompe', 'contre-exemple']);
    const tom = [(x) => x * x + 6, (x) => 5 * x];
    expect([2, 3, 0].map((x) => tom.map((f) => f(x)))).toEqual([
      [10, 10],
      [15, 15],
      [6, 0],
    ]);
  });
  it('the final: the cards 0, 1, 2 shared make three piles of one; the rows’ sums; n − 1, n, n + 1; the copy', () => {
    const total = SEATED.cards.reduce((s, c) => s + c, 0);
    expect(total).toBe(3);
    for (const n of [1, 7, 14, 30]) expect(n + (n + 1) + (n + 2)).toBe(3 * (n + 1));
    const S = place('final').set;
    expect(S.predict.map(({ a }) => a + (a + 1) + (a + 2))).toEqual([45, 84, 27, 123]);
    expect(SEATED.middle.reduce((s, c) => s + c, 0)).toBe(0);
    for (const n of [1, 7, 14]) expect(n - 1 + n + (n + 1)).toBe(3 * n);
    for (const n of [1, 7, 14]) expect((n + (n + 1)) % 2).toBe(1);
    expect(right(S.middleSum)).toEqual(['$3n$']);
    expect(holesOf(S.copy)).toEqual(['33', '11', '3', '1', 'toujours']);
    expect(10 + 11 + 12).toBe(3 * 11);
  });
  it('the windows’ formulas and worked answers hold', () => {
    for (const x of XS) {
      expect(2 * (x + 5) - 10).toBeCloseTo(2 * x, 9);
      expect((x + 4) * (x + 1)).toBeCloseTo(x * x + 5 * x + 4, 9);
      expect(4 * (x - 3)).toBeCloseTo(4 * x - 12, 9);
    }
    expect([0 * 0 + 10, 7 * 0]).toEqual([10, 0]);
    expect([3 * 0, 0 + 4]).toEqual([0, 4]);
  });
  it('the lab writes the window’s calculation for his number', () => {
    expect(labLines(4, 'machine')[0]).toBe('$4 \\to 9 \\to 18 \\to 8 \\to 4$');
    expect(labLines(2, 'preuve')[1]).toBe('$= x^2 + 5x + 6$');
    expect(labLines(2, 'contre-exemple')[1]).toMatch(/ne prouve rien/);
    expect(labLines(0, 'contre-exemple')[1]).toMatch(/contre-exemple/);
    expect(labLines(-3, 'contre-exemple')[0]).toBe('$(-3)^2 + 10 = 19$ et $7 \\times (-3) = -21$');
    expect(labLines(14, 'entiers')[0]).toBe('$14 + 15 + 16 = 45$');
  });
  it('a wrong answer never carries the right one; every list has one right reason', () => {
    for (const q of [...STORY.check.questions, ...STORY.rush.questions]) {
      expect(q.wrong, q.q).toHaveLength(2);
      for (const [t, why] of q.wrong) {
        expect(t, q.q).not.toBe(q.right);
        expect(why.length, q.q).toBeGreaterThan(10);
      }
    }
    for (const p of STORY.places)
      for (const [k, v] of Object.entries(p.set))
        if (Array.isArray(v) && v[0]?.text)
          expect(
            v.filter((c) => c.right),
            `${p.id}.${k}`,
          ).toHaveLength(1);
  });
  it('every formula of the story is KaTeX: no bare calculation outside the dollars', () => {
    const texts = [];
    const walk = (v) => {
      if (typeof v === 'string') texts.push(v);
      else if (typeof v === 'function') texts.push(String(v(2, 3, 4, 5)));
      else if (v && typeof v === 'object') Object.entries(v).forEach(([k, x]) => k !== 'formula' && walk(x));
    };
    walk({ ...STORY, voice: null });
    for (const t of texts) {
      const plain = t.split(/\$[^$]*\$/).join(' ');
      expect(plain, t).not.toMatch(/\d\s*[=×÷]\s*\d|\d\s+[-+]\s+\d|\\[a-z]+/);
      expect(t.split('$').length % 2, t).toBe(1);
    }
  });
  it('never the word « faux »', () => {
    expect(/\bfaux\b|\bfausse\b/i.test(JSON.stringify({ ...STORY, voice: null }))).toBe(false);
  });
});

describe('the voice', () => {
  const lines = Object.entries(STORY.voice.lines);
  it('every fixed sentence is voiced, read aloud without a formula sign', () => {
    expect(lines.length).toBeGreaterThan(60);
    for (const [id, l] of lines) {
      expect(l.say, id).toBeTruthy();
      expect(l.say, id).not.toMatch(/[$\\{}=<>+×÷−€&_;²^]|TODO|undefined|\d-\d|\bMme\b/);
      expect(l.screen, id).toBeTruthy();
    }
  });
  it('a formula is read the way it is said', () => {
    expect(spoken('$(x + 2)(x + 3) = x^2 + 5x + 6$')).toBe(
      'ixe plus 2, le tout multiplié par ixe plus 3, est égal à ixe au carré plus 5 ixe plus 6',
    );
    // brackets are read as a teacher says them, never named sign by sign (founder, 2026-12-11)
    expect(spoken('$3(n + 1)$')).toBe('3 multiplié par n plus 1');
    expect(spoken('$(2 + 3) \\times 4 = 20$')).toBe('2 plus 3, le tout fois 4 est égal à 20');
    for (const [id, l] of lines) expect(l.say, id).not.toMatch(/fin de parenthèse/);
  });
});
