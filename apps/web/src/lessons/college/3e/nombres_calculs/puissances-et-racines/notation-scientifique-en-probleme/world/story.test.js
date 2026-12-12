// The story of « Les coulisses de l’aquarium »: playable by kit2d, its numbers re-computed by an oracle of its own
// (BigInt: a decimal is its digits and a power of ten, never a float), its windows in order, its numbers apart from
// the chapter's other stories and from the bank, its voice clean.
import { describe, expect, it } from 'vitest';
import { collisions, readBank, storiesOf } from '../../../../../../common/gameworld/kit/authoring/test/bank';
import { holesOf } from '../../../../../../common/gameworld/kit2d/copy';
import { storyErrors } from '../../../../../../common/gameworld/kit2d/world2d';
import { CUISINE_SET, PANNEAUX_SET, POMPES_SET, STORY } from './story';
import { decimalSpoken, powersSpoken, spoken } from './voice';

// the opening question's numbers, as its text writes them (checked against it below)
const BIG = { volume: '2400000', rate: '400' };

const ID = 'notation-scientifique-en-probleme';
const place = (id) => STORY.places.find((p) => p.id === id);
const right = (list) => list.filter((c) => c.right).map((c) => c.text);

// ── the oracle: [digits, power] on BigInt ──
const D = (t) => {
  const s = String(t).replace(/[\s  ]/g, '');
  const [a, b = ''] = s.split(',');
  return [BigInt(a + b), -b.length];
};
const at = (x, n) => [x[0], x[1] + n];
const times = (x, y) => [x[0] * y[0], x[1] + y[1]];
const over = (x, y) => {
  for (let k = 0; k < 20; k += 1) {
    const top = x[0] * 10n ** BigInt(k);
    if (top % y[0] === 0n) return [top / y[0], x[1] - y[1] - k];
  }
  return null;
};
const eq = (x, y) => {
  const m = Math.min(x[1], y[1]);
  return x[0] * 10n ** BigInt(x[1] - m) === y[0] * 10n ** BigInt(y[1] - m);
};
/** Its scientific writing: [front as text, exponent]. */
const sci = (x) => {
  let [i, p] = x;
  while (i % 10n === 0n && i !== 0n) {
    i /= 10n;
    p += 1;
  }
  const s = String(i);
  const n = p + s.length - 1;
  return [s.length === 1 ? s : `${s[0]},${s.slice(1)}`, n];
};
const float = ([i, p]) => Number(i) * 10 ** p;

describe('the story', () => {
  it('holds everything a kit2d world needs', () => {
    expect(storyErrors(STORY)).toEqual([]);
  });
  it('three places, three windows in the order of the pack’s coach', () => {
    expect(STORY.places.map((p) => p.id)).toEqual(['panneaux', 'cuisine', 'pompes']);
    expect(STORY.places.map((p) => p.module)).toEqual([1, 2, 3]);
    expect(Object.keys(STORY.windows)).toEqual(['ecrire', 'calculer', 'ordre']);
    expect(STORY.places.map((p) => p.key)).toEqual(['ecrire', 'calculer', 'ordre']);
    for (const p of STORY.places) expect(p.name.length, p.name).toBeLessThanOrEqual(16);
    for (const w of Object.values(STORY.windows)) expect(['ecrire', 'calculer', 'ordre']).toContain(w.lab.kind);
  });
  it('the opening question: 2,4 × 10⁶ ÷ 4 × 10² = 6 × 10³ min = 100 h, about 4 days', () => {
    expect(STORY.hook.ask).toContain('$2\\,400\\,000$ L');
    expect(STORY.hook.ask).toContain('$400$ L par minute');
    const min = over(D(BIG.volume), D(BIG.rate));
    expect(sci(D(BIG.volume))).toEqual(['2,4', 6]);
    expect(sci(min)).toEqual(['6', 3]);
    expect(float(min) / 60).toBe(100);
    expect(100 / 24).toBeGreaterThan(4);
    expect(100 / 24).toBeLessThan(4.5);
    // the wrong answers: 6 000 read as seconds (100 min, about 2 h) or as hours (250 days, about 8 months)
    expect(6000 / 60 / 60).toBeCloseTo(1.67, 2);
    expect(6000 / 24).toBe(250);
    expect(STORY.hook.right).toBe('jours');
    expect(holesOf(STORY.hook.problem)).toEqual(['2,4', '6', '6', '3', '100', 'environ 4 jours']);
  });
  it('the panels: each writing, the predictions, the reverse, the otter, Enzo, the copy', () => {
    const S = place('panneaux').set;
    expect(S.big.map((c) => c.v)).toEqual(PANNEAUX_SET.big);
    expect(PANNEAUX_SET.big.map((v) => sci(D(v)))).toEqual([
      ['2,4', 6],
      ['3,8', 5],
      ['7,2', 4],
    ]);
    expect(PANNEAUX_SET.small.map((v) => sci(D(v)))).toEqual([
      ['3,5', -3],
      ['2,5', -4],
      ['4', -5],
    ]);
    expect(PANNEAUX_SET.predict.map((v) => sci(D(v)))).toEqual([
      ['8,5', 4],
      ['1,5', -3],
      ['1,8', 6],
      ['8', -4],
    ]);
    // the estimates by eye: 85 000 < 10⁵, 0,001 5 < 10⁻², 1 800 000 > 10⁶, 0,000 8 < 10⁻³
    expect([85000 < 1e5, 0.0015 < 1e-2, 1800000 > 1e6, 0.0008 < 1e-3]).toEqual([true, true, true, true]);
    expect(eq(at(D('6,2'), 4), D('62000'))).toBe(true);
    expect(eq(at(D('3,2'), -5), D('0,000032'))).toBe(true);
    expect(sci(D(PANNEAUX_SET.otter))).toEqual(['1,1', 0]);
    // Enzo: 380 000 is 3,8 × 10⁵; his 3,8 × 10⁴ is 38 000; his clip after four zeros reads 38 × 10⁴
    expect(eq(at(D('3,8'), 4), D('38000'))).toBe(true);
    expect(eq(at(D('38'), PANNEAUX_SET.enzo.n), D(PANNEAUX_SET.enzo.v))).toBe(true);
    // 2 000 000 has one zero more than 2 400 000 and the same exponent
    expect(sci(D('2000000'))[1]).toBe(sci(D('2400000'))[1]);
    expect(PANNEAUX_SET.copy.map((v) => sci(D(v)))).toEqual([
      ['4,5', 5],
      ['2,2', -4],
    ]);
    expect(holesOf(S.copy)).toEqual(['4,5', '5', '−4', 'l’œuf', 'plus petit que 1']);
  });
  it('the kitchen: each product and quotient, raw then scientific; the reverse; the trap; the copy', () => {
    const raw = ({ a, m, b, n, op }) => (op === '×' ? times(at(D(a), m), at(D(b), n)) : over(at(D(a), m), at(D(b), n)));
    expect(CUISINE_SET.prod.map((c) => sci(raw(c)))).toEqual([
      ['6', 6],
      ['2', 8],
      ['2', 2],
    ]);
    // the fronts alone: 6, then 20 (split), then 20 (split): 200 g of artemias
    expect(CUISINE_SET.prod.map((c) => sci(times(D(c.a), D(c.b))))).toEqual([
      ['6', 0],
      ['2', 1],
      ['2', 1],
    ]);
    expect(eq(raw(CUISINE_SET.prod[2]), D('200'))).toBe(true);
    // the exponents multiplied (10¹⁰) is the family the message names: 5 × 2 ≠ 5 + 2
    expect(5 * 2).not.toBe(5 + 2);
    expect(CUISINE_SET.quot.map((c) => sci(raw(c)))).toEqual([
      ['3', 5],
      ['4', 4],
    ]);
    expect(over(D('2,8'), D('7'))).toEqual([4n, -1]);
    expect(CUISINE_SET.predict.map((c) => sci(raw(c)))).toEqual([
      ['3,4', 8],
      ['3,5', 2],
      ['6', 4],
      ['2,5', 2],
    ]);
    // the estimates: 3,4 × 10⁸ < 10⁹ ; 350 g < 1 000 g ; 6 × 10⁴ < 10⁵ ; 250 < 10³
    expect([3.4e8 < 1e9, 350 < 1000, 6e4 < 1e5, 250 < 1000]).toEqual([true, true, true, true]);
    const R = CUISINE_SET.reverse;
    expect(eq(times(at(D(R.a), R.n), at(D(R.b), R.bn)), D(R.total))).toBe(true);
    expect(sci(D(R.total))).toEqual(['1,2', 8]);
    const T = CUISINE_SET.trap;
    expect(sci(raw(T))).toEqual(['5', 2]);
    expect(T.m - T.n).toBe(3);
    expect(T.m + T.n).toBe(-5);
    expect(sci(raw(CUISINE_SET.enzo))).toEqual(['2', 8]);
    const C = CUISINE_SET.copy;
    const all = times(at(D(C.vol[0]), C.vol[1]), at(D(C.per[0]), C.per[1]));
    expect(sci(all)).toEqual(['1,5', 8]);
    expect(eq(times(D(C.vol[0]), D(C.per[0])), D('15'))).toBe(true);
    expect(eq(over(all, at(D(C.day[0]), C.day[1])), D('5'))).toBe(true);
    expect(holesOf(place('cuisine').set.copy)).toEqual(['15', '7', '1,5', '8', '5']);
  });
  it('the tunnel and the pumps: each « combien de fois », its order; the reverse; the product trap; the copy', () => {
    const q = ({ big, small }) => over(at(D(big.a), big.n), at(D(small.a), small.n));
    const S = POMPES_SET;
    expect(sci(q(S.shark))).toEqual(['2', 3]);
    // upside down: less than one copepod; 2 × 10² copepods cover 0,24 m, a tenth of the shark
    expect(sci(over(at(D('1,2'), -3), D('2,4')))).toEqual(['5', -4]);
    expect(eq(times(D('200'), at(D('1,2'), -3)), D('0,24'))).toBe(true);
    expect(sci(q(S.pump))).toEqual(['3', 3]);
    expect(float(q(S.pump)) / 60).toBe(50);
    expect(50 - 48).toBe(2); // two days and two hours
    expect(sci(q(S.predict[0]))).toEqual(['2', 3]);
    expect(Math.round(float(q(S.predict[0])) / 60)).toBe(33);
    expect(sci(q(S.predict[1]))).toEqual(['3', 1]);
    // the size: 9,6 × 10³ is about 10⁴ (its front ⩾ 6); 2, 3, 3 stay at their power (front ⩽ 3)
    expect(sci(q(S.rotifers))).toEqual(['9,6', 3]);
    for (const c of [S.shark, S.pump, S.predict[0], S.predict[1]])
      expect(Number(sci(q(c))[0].replace(',', '.'))).toBeLessThanOrEqual(3);
    // the reverse: 8,5 × 10⁴ L in 500 min → 170 L/min = 1,7 × 10²
    expect(eq(over(at(D(S.reverse.big.a), S.reverse.big.n), D(S.reverse.time)), D(S.reverse.rate))).toBe(true);
    expect(sci(D(S.reverse.rate))).toEqual(['1,7', 2]);
    // the product: 1,5 × 10² × 6 × 10³ = 9 × 10⁵ ; divided, 40
    const P = S.product;
    expect(sci(times(at(D(P.big.a), P.big.n), at(D(P.small.a), P.small.n)))).toEqual(['9', 5]);
    expect(over(at(D(P.big.a), P.big.n), at(D(P.small.a), P.small.n))).toEqual([4n, 1]);
    // the copy: 1,5 / 2,5 × 10⁻⁴ = 0,6 × 10⁴ = 6 × 10³, about 10⁴
    const c = over(D(S.copy.width), at(D(S.copy.rotifer[0]), S.copy.rotifer[1]));
    expect(sci(c)).toEqual(['6', 3]);
    expect(eq(over(D('1,5'), D('2,5')), D('0,6'))).toBe(true);
    expect(holesOf(place('pompes').set.copy)).toEqual(['un quotient', '6', '3', '4', 'dix mille']);
  });
  it('the windows’ examples, the tests’ questions and the sort are right', () => {
    expect(sci(D('93000'))).toEqual(['9,3', 4]);
    expect(sci(D('0,00061'))).toEqual(['6,1', -4]);
    expect(sci(times(at(D('8'), 4), at(D('5'), -7)))).toEqual(['4', -2]);
    expect(sci(over(D('0,27'), at(D('9'), -4)))).toEqual(['3', 2]);
    expect(sci(D('56000'))).toEqual(['5,6', 4]);
    expect(sci(D('0,007'))).toEqual(['7', -3]);
    expect(sci(times(at(D('5'), 3), at(D('6'), 2)))).toEqual(['3', 6]);
    expect(sci(over(at(D('6'), 5), at(D('3'), -2)))).toEqual(['2', 7]);
    expect(sci(over(D('1,2'), at(D('4'), -3)))).toEqual(['3', 2]);
    expect(sci(times(D('1,2'), at(D('4'), -3)))).toEqual(['4,8', -3]);
    // the notebooks
    expect(sci(times(at(D('4'), 5), at(D('3'), 2)))).toEqual(['1,2', 8]);
    expect(sci(over(D('3'), at(D('1,5'), -3)))).toEqual(['2', 3]);
    expect(sci(times(at(D('2'), 3), at(D('1,5'), 1)))).toEqual(['3', 4]);
    expect(sci(over(at(D('9'), 5), at(D('3'), 2)))).toEqual(['3', 3]);
    expect(STORY.rush.sort.map((n) => right(n.choices)[0])).toEqual([
      'on multiplie',
      'on divise',
      'on multiplie',
      'on divise',
    ]);
    // the check-up
    expect(10 ** 3).toBe(1000);
    expect(eq(times(D('4,5'), D('100')), D('450'))).toBe(true);
    expect(4 + 3).toBe(7);
    expect(5 - 2).toBe(3);
  });
  it('every question has ONE right answer and two wrong ones, each with its reason', () => {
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
      else if (typeof v === 'function') texts.push(String(v('$2$', '$3$', '$4$', '$5$')));
      // a formula's own KaTeX source (a case's `aT`, `bT`, `rateTex`…) is written between dollars where it is shown
      else if (v && typeof v === 'object')
        Object.entries(v).forEach(([k, x]) => k !== 'formula' && !/^[a-z]+T$|Tex$/.test(k) && walk(x));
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

describe('its numbers stand apart', () => {
  const stories = storiesOf({ exceptId: ID });
  const bank = readBank(ID);
  it('compares with the chapter’s other stories only', () => {
    expect(stories.length).toBeGreaterThan(0);
    for (const s of stories) expect(s.file).toMatch(/puissances-et-racines\//);
  });
  // the design's rule D12: every pair of operands, and every number ⩾ 100 alone
  it('no pair of the world stands on one line of another story or of the bank; no big number is theirs', () => {
    const v = (a, n = 0) => float(at(D(a), n));
    const C = CUISINE_SET;
    const S = POMPES_SET;
    const pairs = [
      [v(BIG.volume), v(BIG.rate)],
      ...[...C.prod, ...C.quot, ...C.predict, C.trap].map((c) => [v(c.a, c.m), v(c.b, c.n)]),
      [v(C.reverse.total), v(C.reverse.b, C.reverse.bn)],
      [v(C.copy.vol[0], C.copy.vol[1]), v(C.copy.per[0], C.copy.per[1])],
      ...[S.shark, S.pump, ...S.predict, S.rotifers, S.product].map((c) => [
        v(c.big.a, c.big.n),
        v(c.small.a, c.small.n),
      ]),
      [v(S.reverse.big.a, S.reverse.big.n), v(S.reverse.time)],
      [v(S.copy.width), v(S.copy.rotifer[0], S.copy.rotifer[1])],
    ];
    expect(pairs.length).toBeGreaterThanOrEqual(20);
    // a pair on one line of the bank or of another story, or named by the bank (a number alone in a pair is the
    // kit's reading: « 400 » stands in « 5 400 », so a single number is checked against the other STORIES only, below)
    const hit = pairs
      .map((p) => ({ p, c: collisions(bank, p, { stories }) }))
      .filter(({ c }) => c.storyLines.length || c.bankLines.length || c.named)
      .map(
        ({ p, c }) =>
          `${p.join(' & ')}: ${[...c.storyLines, ...c.bankLines].slice(0, 2).join(' | ')}${c.named ? ' (named)' : ''}`,
      );
    expect(hit).toEqual([]);
    // the panels' big numbers (and the opening's volume) are no other story's headline
    const alone = [...PANNEAUX_SET.big, ...PANNEAUX_SET.predict, ...PANNEAUX_SET.copy, BIG.volume]
      .map((t) => float(D(t)))
      .filter((n) => n >= 1000)
      .map((n) => ({ n, c: collisions(bank, [n], { stories }) }))
      .filter(({ c }) => c.numbers.some((r) => r.stories.length))
      .map(({ n, c }) => `${n}: ${c.numbers.flatMap((r) => r.stories).join(' | ')}`);
    expect(alone).toEqual([]);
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
  it('a power of ten, a decimal and a unit are read the way they are said', () => {
    expect(powersSpoken('10^{-3}')).toBe('10 puissance moins 3 ');
    expect(spoken('$2{,}4 \\times 10^{6}$')).toBe('2,4 fois 10 puissance 6');
    expect(spoken('$\\dfrac{10^{5}}{10^{2}}$')).toBe('10 puissance 5, le tout divisé par 10 puissance 2');
    expect(spoken('$2\\,400\\,000$ L')).toBe('2400000 litres');
    expect(spoken('$400$ L par minute et 160 L/min')).toBe('400 litres par minute et 160 litres par minute');
    expect(decimalSpoken('0,00025')).toBe('0 virgule zéro zéro zéro 25');
    expect(spoken('$0{,}000\\,22$ m')).toBe('0 virgule zéro zéro zéro 22 mètre');
    // a unit right after a power of ten is a word too (the formula leaves spaces before it)
    expect(spoken('$8 \\times 10^{-6}$ L.')).toBe('8 fois 10 puissance moins 6 litres.');
    expect(spoken('$4 \\times 10^{-3}$ m')).toBe('4 fois 10 puissance moins 3 mètres');
    expect(spoken('2,4 m, 1,1 m et 200 g')).toBe('2,4 mètres, 1,1 mètre et 200 grammes');
    expect(spoken('chez Mme Delaunay, en 3e')).toBe('chez Madame Delaunay, en troisième');
    // a unit replaced is never read again (« 4 mètresètres »), and « m » inside a word is no unit
    for (const l of Object.values(STORY.voice.lines)) expect(l.say).not.toMatch(/ètres?ètre|litres?itre/);
    expect(spoken('1 mot')).toBe('1 mot');
  });
});
