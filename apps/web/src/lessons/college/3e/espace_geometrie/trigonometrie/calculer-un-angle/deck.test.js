import { describe, expect, it } from 'vitest';
import { judge } from '../../../../../../features/revision/deck';
import { collisions, readBank, storiesOf } from '../../../../../common/gameworld/kit/authoring/test/bank';
import { STORY } from './world/story';
import { DECK } from './deck';

const card = (stop, k) => DECK.stops.find((s) => s.id === stop).cards[k];
const all = DECK.stops.flatMap((s) => s.cards);
const text = (c) => JSON.stringify(c);
const R = Math.PI / 180;
// an oracle of its own: an angle by BISECTION on the direct function (no arc function)
const arc = (f, q) => {
  const fn = { sin: (a) => Math.sin(a * R), cos: (a) => -Math.cos(a * R), tan: (a) => Math.tan(a * R) }[f];
  const want = f === 'cos' ? -q : q;
  let [lo, hi] = [0, 90 - 1e-9];
  for (let i = 0; i < 200; i += 1) {
    const mid = (lo + hi) / 2;
    if (fn(mid) < want) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
};
const shown = (v) => (Math.floor(v * 1e6 + 1e-7) / 1e6).toFixed(6).replace('.', '{,}');

describe('the deck of calculer-un-angle: every number re-computed', () => {
  it('three stops in the same rhythm: the rule, a brevet subject, a trap, « à toi »', () => {
    expect(DECK.stops.map((s) => s.id)).toEqual(['mesure', 'ligne', 'arrondir']);
    for (const s of DECK.stops) {
      expect(s.cards.map((c) => c.kind).slice(0, 3)).toEqual(['rule', 'brevet', 'trap']);
      expect(['type', 'pick']).toContain(s.cards[3].kind);
      expect(s.cards[1].ask).toHaveLength(4); // a situation, then 1) 2) 3)
      expect(s.cards[1].lines.at(-1)).not.toMatch(/^\d\)/); // … and a sentence that concludes
    }
  });

  it('the architect’s desk, the solar panel, the launch rail', () => {
    expect(24 / 75).toBe(0.32);
    const desk = arc('sin', 0.32);
    expect(Math.round(desk)).toBe(19);
    expect(desk > 16 && desk < 21).toBe(true);
    const panel = arc('tan', 0.5 / 1.2);
    expect(Math.round(panel)).toBe(23);
    expect(Math.round(90 - panel)).toBe(67);
    expect(90 - 23).toBe(67);
    const rail = arc('sin', 1.3 / 2.4);
    expect(shown(rail)).toBe('32{,}797168');
    expect(text(card('arrondir', 1))).toContain(shown(rail));
    expect(Math.round(rail * 10) / 10).toBe(32.8);
    expect(Math.round(rail)).toBe(33);
    expect(text(card('arrondir', 0))).toContain('32{,}797');
  });

  it('the traps’ proofs', () => {
    expect(Math.round(Math.cos(0.6 * R) * 1e4) / 1e4).toBe(0.9999);
    expect(Math.round(arc('cos', 0.6) * 10) / 10).toBe(53.1);
    expect(Math.round(52.96)).toBe(53);
  });

  it('« à toi »: the answers, and what each wrong answer did', () => {
    const m = card('mesure', 3);
    expect(Math.round(arc('tan', 1.5))).toBe(m.answer);
    expect(m.wrong.map((w) => w.is)).toEqual([
      1.5 * 90,
      Math.round(arc('tan', 1 / 1.5)),
      Math.round(Math.tan(1.5 * R) * 100) / 100,
    ]);
    const a = card('arrondir', 3);
    expect(Math.round(64.358 * 10) / 10).toBe(a.answer);
    expect(a.wrong.map((w) => w.is)).toEqual([Math.trunc(643.58) / 10, Math.round(64.358), Math.round(6435.8) / 100]);
    for (const c of all.filter((x) => x.kind === 'type')) {
      expect(judge(c, String(c.answer).replace('.', ',')).ok).toBe(true);
      for (const w of c.wrong) {
        expect(w.why, String(w.is)).not.toContain(`= ${String(c.answer).replace('.', ',')}`);
        expect(judge(c, String(w.is)).why).toBe(w.why);
      }
    }
  });

  it('the one quotient of the four that gives the angle at D', () => {
    const c = card('ligne', 3);
    // D E F right-angled at E: at D, EF is opposite and DF the hypotenuse; DE is not known
    const roles = { EF: 'opp', DE: 'adj', DF: 'hyp' };
    const known = ['DF', 'EF'];
    const ok = c.options.map((o) => {
      const [, f, n, d] = o.match(/\\(sin|cos|tan) .*dfrac\{(\w+)\}\{(\w+)\}/);
      const want = { sin: ['opp', 'hyp'], cos: ['adj', 'hyp'], tan: ['opp', 'adj'] }[f];
      return known.includes(n) && known.includes(d) && roles[n] === want[0] && roles[d] === want[1];
    });
    expect(ok.indexOf(true)).toBe(c.correct);
    expect(ok.filter(Boolean)).toHaveLength(1);
    expect(Object.keys(c.wrong).map(Number)).toEqual([1, 2, 3]);
  });

  it('none of its numbers is the world’s', () => {
    const world = JSON.stringify({ ...STORY, voice: null });
    for (const n of ['0{,}32', '1{,}3', '2{,}4', '64{,}358', '52{,}96', '32{,}797', '0,32', '64,358', '32,797'])
      expect(world, n).not.toContain(n);
    // the design's rule D12: no pair of numbers ≥ 10 on one line of the chapter's stories or of the bank
    const bank = readBank('calculer-un-angle');
    const stories = storiesOf({ exceptId: 'calculer-un-angle' });
    for (const p of [
      [24, 75],
      [16, 21],
    ]) {
      const c = collisions(bank, p, { stories });
      expect([...c.storyLines, ...c.bankLines], p.join(' & ')).toEqual([]);
    }
  });

  it('every symbol is KaTeX: no bare formula outside dollars', () => {
    for (const c of all) {
      const outside = text(c).replace(/\$[^$]*\$/g, '');
      expect(outside, text(c).slice(0, 60)).not.toMatch(/\\times|\\div|\\sqrt|\\sin|\\cos|\\tan|\^|[a-z]\s*=\s*\d/);
    }
  });
});
