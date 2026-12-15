import { describe, expect, it } from 'vitest';
import { judge } from '../../../../../../features/revision/deck';
import { collisions, readBank, storiesOf } from '../../../../../common/gameworld/kit/authoring/test/bank';
import { STORY } from './world/story';
import { DECK } from './deck';

const card = (stop, k) => DECK.stops.find((s) => s.id === stop).cards[k];
const all = DECK.stops.flatMap((s) => s.cards);
const text = (c) => JSON.stringify(c);
// an oracle of its own: points of the plane — a length is a distance between two points, a point of a slanted line is
// found by intersecting it with a vertical, a turned point by cos and sin
const r6 = (x) => Math.round(x * 1e6) / 1e6;
const dist = ([ax, ay], [bx, by]) => r6(Math.hypot(bx - ax, by - ay));
const heightAt = ([px, py], [qx, qy], X) => r6(py + ((qy - py) * (X - px)) / (qx - px));
const turn = ([px, py], deg) => {
  const a = (deg * Math.PI) / 180;
  return [px * Math.cos(a) - py * Math.sin(a), px * Math.sin(a) + py * Math.cos(a)];
};

describe('the deck of demontrer-en-geometrie: every number re-computed', () => {
  it('three stops in the same rhythm: the rule, a brevet subject, a trap, « à toi »', () => {
    expect(DECK.stops.map((s) => s.id)).toEqual(['donnees', 'rediger', 'remonter']);
    for (const s of DECK.stops) {
      expect(s.cards.map((c) => c.kind).slice(0, 3)).toEqual(['rule', 'brevet', 'trap']);
      expect(['type', 'pick']).toContain(s.cards[3].kind);
      expect(s.cards[1].ask).toHaveLength(4);
      expect(s.cards[1].lines.at(-1)).not.toMatch(/^\d\)/);
    }
  });

  it('the gate: turned 105° about its hinge, its end stays 128 cm away', () => {
    const P2 = turn([128, 0], 105);
    expect(dist([0, 0], P2)).toBe(128);
    expect(text(card('donnees', 1))).toContain("OP' = OP = 128");
  });

  it('the tent and the shed: the arch by the slanted canvas met at Q', () => {
    // S at the origin, N on the ground at SN, M above N at MN: the canvas is SM
    expect(heightAt([0, 0], [3.2, 2.4], 1.2)).toBe(0.9);
    expect(text(card('rediger', 1))).toContain('0{,}9');
    const c = card('rediger', 3);
    expect(heightAt([0, 0], [2.5, 2], 1.5)).toBe(c.answer);
    // the wrong ones: a quotient upside down, QN for SQ, a product never divided
    expect(c.wrong.map((w) => w.is)).toEqual([r6((2.5 * 1.5) / 2), heightAt([0, 0], [2.5, 2], 2.5 - 1.5), 2 * 1.5]);
  });

  it('the roof truss: AC = 2,6 m by the distance of two points, AF = 1,95 m on the rafter', () => {
    const A = [0, 0];
    const C = [2.4, 1];
    expect(dist(A, C)).toBe(2.6);
    const F = [1.8, heightAt(A, C, 1.8)];
    expect(dist(A, F)).toBe(1.95);
    expect(text(card('remonter', 1))).toContain('1{,}95');
    expect(text(card('remonter', 1))).toContain('6{,}76');
  });

  it('« à toi »: the answers, and what each wrong answer did', () => {
    for (const c of all.filter((x) => x.kind === 'type')) {
      expect(judge(c, String(c.answer).replace('.', ',')).ok).toBe(true);
      for (const w of c.wrong) {
        expect(w.why, String(w.is)).not.toContain(String(c.answer).replace('.', ','));
        expect(judge(c, String(w.is)).why).toBe(w.why);
      }
    }
    for (const p of all.filter((x) => x.kind === 'pick')) {
      expect(p.correct).toBe(0);
      expect(Object.keys(p.wrong).map(Number)).toEqual([1, 2, 3]);
      expect(judge(p, 0).ok).toBe(true);
      for (const k of [1, 2, 3]) expect(judge(p, k).ok).toBe(false);
    }
  });

  it('none of its numbers is the world’s; no pair collides (D12)', () => {
    const world = JSON.stringify({ ...STORY, voice: null });
    for (const n of ['128', '165', '105', '3{,}2', '2{,}4', '1{,}95', '6{,}76', '1{,}875'])
      expect(world, n).not.toContain(n);
    const bank = readBank('demontrer-en-geometrie');
    const stories = storiesOf({ exceptId: 'demontrer-en-geometrie' });
    for (const p of [
      [128, 105],
      [128, 165],
      [165, 105],
    ]) {
      const c = collisions(bank, p, { stories });
      expect([...c.storyLines, ...c.bankLines], p.join(' & ')).toEqual([]);
    }
  });

  it('every symbol is KaTeX: no bare formula outside dollars', () => {
    for (const c of all) {
      const outside = text(c).replace(/\$[^$]*\$/g, '');
      expect(outside, text(c).slice(0, 60)).not.toMatch(/\\times|\\div|\\dfrac|\\perp|\\parallel|\^|\d\s*[=×÷]\s*\d/);
    }
  });
});
