import { describe, expect, it } from 'vitest';
import { judge } from '../../../../../../features/revision/deck';
import { collisions, readBank, storiesOf } from '../../../../../common/gameworld/kit/authoring/test/bank';
import { STORY } from './world/story';
import { DECK } from './deck';

const ID = 'volume-boule-et-assemblages';
const card = (stop, k) => DECK.stops.find((s) => s.id === stop).cards[k];
const all = DECK.stops.flatMap((s) => s.cards);
const text = (c) => JSON.stringify(c);
// an oracle of its own: exact volumes as fractions of π (numerator, denominator), by whole numbers only
const ball = (num, den) => [4 * num ** 3, 3 * den ** 3]; // r = num / den
const cyl = (r, h) => r * r * h;
/** k × π rounded to `d` decimals, from a π of 15 digits written by hand. */
const PI15 = 3.14159265358979;
const rounded = (k, d) => Math.round(k * PI15 * 10 ** d) / 10 ** d;

describe('the deck of volume-boule-et-assemblages: every number re-computed', () => {
  it('four stops in the same rhythm: the rule, a brevet subject, a trap, « à toi »', () => {
    expect(DECK.stops.map((s) => s.id)).toEqual(['boule', 'exacte', 'decomposer', 'assemblage']);
    for (const s of DECK.stops) {
      expect(s.cards.map((c) => c.kind)).toEqual(['rule', 'brevet', 'trap', 'pick']);
      expect(s.cards[1].ask).toHaveLength(4); // a situation, then 1) 2) 3)
      expect(s.cards[1].lines.at(-1)).not.toMatch(/^\d\)/); // … and a sentence that concludes
    }
  });

  it('the marble, the tank, the rocket, the candle holder', () => {
    // the marble: diameter 4,2 → r = 21/10 ; 4/3 × (21/10)³ = 37 044 / 3 000 = 12,348
    const [n, d] = ball(21, 10);
    expect(n / d).toBeCloseTo(12.348, 12);
    expect(rounded(12.348, 0)).toBe(39);
    expect(text(card('boule', 1))).toContain('12{,}348\\\\pi');
    // the tank: 2² × 7 = 28 ; 28π ≈ 87,96 → 88 ; 28 × 3 = 84
    expect(cyl(2, 7)).toBe(28);
    expect(rounded(28, 2)).toBe(87.96);
    expect(rounded(28, 0)).toBe(88);
    expect(28 * 3).toBe(84);
    // the rocket: a tube of two discs (a cylinder) and a point on its top disc (a cone of the same radius, 4)
    expect(text(card('decomposer', 1))).toContain('rayon $4$ cm');
    // the candle holder: 5² × 6 − 2² × 3 = 150 − 12 = 138 ; 138π ≈ 433,5 → 434
    expect([cyl(5, 6), cyl(2, 3), cyl(5, 6) - cyl(2, 3)]).toEqual([150, 12, 138]);
    expect(rounded(138, 0)).toBe(434);
  });

  it('the traps’ proofs', () => {
    // 4/3 × 5² against 4/3 × 5³
    expect([(4 * 25) / 3, (4 * 125) / 3]).toEqual([100 / 3, 500 / 3]);
    // 12π = 37,699… : to the unit, 38
    expect(Math.floor(12 * PI15 * 1000) / 1000).toBe(37.699);
    expect(rounded(12, 0)).toBe(38);
    // the box of 10 cm and the ball of radius 5: 1 000 and 500/3 π
    expect(10 ** 3).toBe(1000);
    const [bn, bd] = ball(5, 1);
    expect(bn / bd).toBe(500 / 3);
  });

  it('« à toi »: the right choice computed again, each wrong one what it did', () => {
    const b = card('boule', 3);
    const [n, d] = ball(8 / 2, 1);
    expect(n / d).toBe(256 / 3);
    expect(b.options[b.correct]).toContain('\\frac{256}{3}');
    expect(ball(8, 1)[0] / 3).toBe(2048 / 3); // the diameter
    expect((4 * 4 ** 2) / 3).toBe(64 / 3); // the square
    expect(4 ** 3).toBe(64); // without 4/3
    const e = card('exacte', 3);
    expect(rounded(17, 1)).toBe(53.4);
    expect(Math.floor(17 * PI15 * 1000) / 1000).toBe(53.407);
    expect(e.options[e.correct]).toBe('$53{,}4$');
    expect([rounded(17, 0), 17 * 3]).toEqual([53, 51]);
    const a = card('assemblage', 3);
    expect(60 + 20).toBe(80);
    expect(a.options[a.correct]).toContain('80\\pi');
    expect([60 - 20, 60 * 20]).toEqual([40, 1200]);
    for (const c of all.filter((x) => x.kind === 'pick')) {
      expect(judge(c, c.correct).ok).toBe(true);
      for (const [k, why] of Object.entries(c.wrong)) expect(judge(c, Number(k)).why).toBe(why);
    }
  });

  it('none of its numbers is the world’s', () => {
    const world = JSON.stringify({ ...STORY, voice: null });
    for (const n of ['4{,}2', '12{,}348', '87{,}96', '53{,}4', '138', '434', '2\\,048'])
      expect(world, n).not.toContain(n);
    // the design's rule D12: no pair of numbers ≥ 10 on one line of the chapter's stories or of the bank
    const bank = readBank(ID);
    const stories = storiesOf({ unitOf: ID });
    for (const p of [
      [12.348, 39],
      [28, 88],
      [17, 53.4],
      [150, 12],
      [138, 434],
      [60, 20],
      [80, 60],
    ]) {
      const c = collisions(bank, p, { stories });
      expect([...c.storyLines, ...c.bankLines], p.join(' & ')).toEqual([]);
    }
  });

  it('every symbol is KaTeX: no bare formula outside dollars', () => {
    for (const c of all) {
      const outside = text(c).replace(/\$[^$]*\$/g, '');
      expect(outside, text(c).slice(0, 60)).not.toMatch(/\\times|\\div|\\pi|\\frac|\^|\d\s*[-+=×÷]\s*\d/);
    }
  });
});
