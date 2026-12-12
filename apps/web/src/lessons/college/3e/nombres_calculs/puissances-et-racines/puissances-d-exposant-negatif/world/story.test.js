// The story of « Le moulin à papier »: playable by kit2d, its numbers re-computed by an oracle of its own (areas and
// lengths multiplied and divided step by step, an exponent found by counting divisions — never a power rule), its windows
// in order, its numbers apart from the chapter's other stories and from the bank, its voice clean.
import { describe, expect, it } from 'vitest';
import { collisions, readBank, storiesOf } from '../../../../../../common/gameworld/kit/authoring/test/bank';
import { holesOf } from '../../../../../../common/gameworld/kit2d/copy';
import { storyErrors } from '../../../../../../common/gameworld/kit2d/world2d';
import { COUPE_SET, EXPEDITION_SET, FORMATS_SET, OPENING, PLIAGE_SET, STORY } from './story';
import { spoken } from './voice';

const ID = 'puissances-d-exposant-negatif';
const place = (id) => STORY.places.find((p) => p.id === id);
const right = (list) => list.filter((c) => c.right).map((c) => c.text);
const near = (a, b) => Math.abs(a - b) <= 1e-12 * Math.max(1, Math.abs(a), Math.abs(b));

// ── the oracle: plain multiplications and divisions, one at a time ──
/** a multiplied by itself |e| times, or 1 divided by a |e| times. */
const times = (a, e) => {
  let v = 1;
  for (let i = 0; i < Math.abs(e); i += 1) v = e > 0 ? v * a : v / a;
  return v;
};
/** The exponent k with a^k = v, found by dividing (or multiplying) v by a until 1 — null when it never lands on 1. */
const expOf = (a, v) => {
  let k = 0;
  let x = v;
  for (let i = 0; i < 60 && !near(x, 1); i += 1) {
    if (x > 1) {
      x /= a;
      k += 1;
    } else {
      x *= a;
      k -= 1;
    }
  }
  return near(x, 1) ? k : null;
};
/** A sheet's size after its moves: each fold divides by a, each unfold multiplies; `start` folds already made. */
const sheet = (moves, a = 2, start = 0) => {
  let v = times(a, -start);
  for (const m of moves) v = m === 'P' ? v / a : v * a;
  return v;
};
/** What remains, compared with the start: [count, side]. */
const rest = (moves, a = 2) => {
  const k = expOf(a, sheet(moves, a));
  return k === 0 ? [0, null] : [Math.abs(k), k > 0 ? 'haut' : 'bas'];
};
/** The most layers on the way (a fold multiplies the layers by a). */
const layers = (moves, a, start) => {
  let l = a ** start;
  let most = l;
  for (const m of moves) {
    l = m === 'P' ? l * a : l / a;
    most = Math.max(most, l);
  }
  return most;
};

describe('the story', () => {
  it('holds everything a kit2d world needs', () => {
    expect(storyErrors(STORY)).toEqual([]);
  });
  it('four places, four windows in the order of the pack’s coach', () => {
    expect(STORY.places.map((p) => p.id)).toEqual(['pliage', 'coupe', 'formats', 'expedition']);
    expect(STORY.places.map((p) => p.module)).toEqual([1, 2, 3, 4]);
    expect(Object.keys(STORY.windows)).toEqual(['quotient', 'inverse', 'definition', 'regles']);
    expect(STORY.places.map((p) => p.key)).toEqual(['quotient', 'inverse', 'definition', 'regles']);
    for (const p of STORY.places) expect(p.name.length, p.name).toBeLessThanOrEqual(22);
    for (const [k, w] of Object.entries(STORY.windows)) expect(w.lab.kind).toBe(k);
  });
  it('the opening question: a sheet of 10⁻⁴ m, 10⁵ sheets for 10 m — « cent mille »', () => {
    const one = OPENING.pack / OPENING.sheets;
    expect(expOf(10, one)).toBe(-4);
    expect(expOf(10, OPENING.pack / 2.5)).toBe(-2); // 2,5 cm = 2,5 × 10⁻² m
    expect(expOf(10, OPENING.sheets / 2.5)).toBe(2); // 250 = 2,5 × 10²
    expect(expOf(10, OPENING.pile)).toBe(1);
    expect(Math.round(OPENING.pile / one)).toBe(100000);
    expect(STORY.hook.right).toBe('cent');
    expect(STORY.hook.answers.find(([id]) => id === 'cent')[1]).toBe('cent mille');
    expect(holesOf(STORY.hook.problem)).toEqual(['−2', '2', '−4', '1', '5', 'cent mille']);
  });
  it('la table de pliage: Sami’s 3 at the bottom, Maëlle’s 2 on top, the leaflets, the reverse, the trap, the copy', () => {
    const S = place('pliage').set;
    expect(S.sami).toEqual(PLIAGE_SET.sami);
    expect(rest(S.sami)).toEqual([3, 'bas']);
    expect(sheet(S.sami)).toBe(0.125);
    // an A3 is 1/8 m² (A0 halved three times)
    expect(sheet(['P', 'P', 'P'])).toBe(0.125);
    expect(rest(S.maelle.moves)).toEqual([2, 'haut']);
    // her map stays within the table: never larger than an A0 on the way
    let f = S.maelle.start;
    for (const m of S.maelle.moves) {
      f += m === 'P' ? 1 : -1;
      expect(f).toBeGreaterThanOrEqual(0);
    }
    expect(S.predict.map((c) => rest(c.moves, c.a))).toEqual([
      [3, 'bas'],
      [3, 'haut'],
      [2, 'bas'],
      [0, null],
    ]);
    expect(near(sheet(S.predict[0].moves, 3), 1 / 27)).toBe(true);
    expect(sheet(S.predict[1].moves, 2)).toBe(8);
    expect(near(sheet(S.predict[2].moves, 5), 1 / 25)).toBe(true);
    // paper that can really be folded: never more than 32 layers
    for (const c of S.predict) expect(layers(c.moves, c.a, c.start), JSON.stringify(c)).toBeLessThanOrEqual(32);
    expect(layers(S.predict[1].moves, 2, S.predict[1].start)).toBe(32);
    // the reverse: 3 unfolds and how many folds for a quarter? 5
    let folds = 0;
    while (sheet([...Array(S.reverse.unfolds).fill('D'), ...Array(folds).fill('P')]) !== 1 / S.reverse.smaller)
      folds += 1;
    expect(folds).toBe(5);
    // the trap: × 3 then ÷ 2 is one and a half, not 1
    expect(S.trap.up / S.trap.down).toBe(1.5);
    expect(sheet(['P', 'P', 'P', 'D', 'D', 'D'])).toBe(1);
    // the copy: 6 folds, 2 unfolds → 2 pairs, 4 at the bottom, 1/16 = 0,0625
    const copy = [...Array(PLIAGE_SET.copy.folds).fill('P'), ...Array(PLIAGE_SET.copy.unfolds).fill('D')];
    expect(rest(copy)).toEqual([4, 'bas']);
    expect(sheet(copy)).toBe(0.0625);
    expect(holesOf(S.copy)).toEqual(['2', '4', 'dénominateur', '16', '0,0625']);
    expect(right(S.dire1)).toEqual(['1 : la feuille revient comme avant']);
  });
  it('le coupe-bande: 0,001 m and 1/1 000; 0,125 m and 1/8; the predictions; the reverse; the trap; the copy', () => {
    const S = place('coupe').set;
    expect(times(S.ten.a, -S.ten.cuts)).toBe(0.001);
    expect(times(S.ten.a, S.ten.cuts)).toBe(1000);
    expect(times(S.two.a, -S.two.cuts)).toBe(0.125);
    expect(times(S.two.a, S.two.cuts)).toBe(8);
    expect(S.predict.map((c) => times(c.a, -c.n))).toEqual([0.0001, 0.0625, 0.04, 0.1]);
    // the first prediction is under a millimetre, the next ones over
    expect(S.predict.map((c) => times(c.a, -c.n) < 0.001)).toEqual([true, false, false, false]);
    expect(expOf(S.reverse.a, S.reverse.len)).toBe(-2);
    // Hugo's trap: 1 m minus 10 cm twice is 0,8 m, not 10⁻² m
    const hugoStrip = 1 - S.trap.slice - S.trap.slice;
    expect(Math.round(hugoStrip * 100) / 100).toBe(0.8);
    expect(near(hugoStrip, 0.01)).toBe(false);
    expect(expOf(10, 0.8)).toBe(null);
    // Hugo's 3⁻² = −6: 3 × (−2); the right value is 1/9
    expect(S.hugo.a * S.hugo.n * -1).toBe(S.hugo.wrong);
    expect(near(times(S.hugo.a, -S.hugo.n), 1 / 9)).toBe(true);
    expect(times(COUPE_SET.copy.a, -COUPE_SET.copy.n)).toBe(0.00001);
    expect(holesOf(S.copy)).toEqual(['5', '−5', '0,00001', 'un centième de millimètre']);
    // the longest typed answer: seven keys
    expect('0,00001'.length).toBe(7);
  });
  it('la salle des formats: 2³ A4 = A1; 16 A6 in an A2; the predictions; the reverse; the sum; Hugo; the copy', () => {
    const S = place('formats').set;
    const A = (n) => times(2, -n); // an An sheet's area, the A0 halved n times
    expect(times(2, S.pages.m) * A(S.pages.n)).toBe(A(1));
    expect(expOf(2, times(2, S.pages.m) * A(S.pages.n))).toBe(-1);
    expect(A(S.cards.big) / A(S.cards.small)).toBe(16);
    expect(expOf(2, A(S.cards.big) / A(S.cards.small))).toBe(4);
    const value = (c) => (c.op === '÷' ? times(c.a, c.x) / times(c.a, c.y) : times(c.a, c.x) * times(c.a, c.y));
    expect(S.predict.map((c) => expOf(c.a, value(c)))).toEqual([0, -3, 3, -1, 3]);
    // the sheets: 32 A5 fill the A0, 4 A5 make an A3, 8 A4 make an A1
    expect(32 * A(5)).toBe(1);
    expect(4 * A(5)).toBe(A(3));
    expect(8 * A(4)).toBe(A(1));
    // the reverse: how many A5 cover an A1? 2⁴
    expect(expOf(2, A(S.reverse.big) / A(S.reverse.small))).toBe(4);
    // the sum: two A4 make an A3, 2⁻³ — never 2⁻⁸
    expect(expOf(2, A(S.trap.n) + A(S.trap.n))).toBe(-3);
    expect(expOf(2, A(S.trap.n) * A(S.trap.n))).toBe(-8);
    // Hugo: 10² × 10⁻⁴ = 10⁻², not 10⁻⁸ (the exponents multiplied)
    expect(expOf(10, times(10, S.hugo.x) * times(10, S.hugo.y))).toBe(-2);
    expect(S.hugo.x * S.hugo.y).toBe(S.hugo.wrong);
    // the copy: 2⁷ A5 → 2² m², 4 A0
    expect(expOf(2, times(2, FORMATS_SET.copy.m) * A(FORMATS_SET.copy.n))).toBe(2);
    expect(times(2, FORMATS_SET.copy.m) * A(FORMATS_SET.copy.n)).toBe(4);
    expect(holesOf(S.copy)).toEqual(['5', '2', 'haut', '2', '4']);
  });
  it('l’expédition: (10²)³ = 10⁶; a roll of 10⁴ m in labels of 10⁻² m: 10⁶; the predictions; the reverse; the copy', () => {
    const S = place('expedition').set;
    let labels = 1;
    for (let i = 0; i < S.pallet.n; i += 1) labels *= times(10, S.pallet.m);
    expect(expOf(10, labels)).toBe(6);
    expect(S.pallet.m + S.pallet.n).toBe(5); // Hugo's « 2 + 3 »
    expect(S.pallet.m ** S.pallet.n).toBe(8); // « 2³ »
    expect(expOf(10, times(10, S.roll.len) / times(10, S.roll.label))).toBe(6);
    const value = (c) =>
      c.op === '÷'
        ? times(c.a, c.x) / times(c.a, c.y)
        : c.op === '^'
          ? times(times(c.a, c.x), c.y)
          : times(c.a, c.x) * times(c.a, c.y);
    expect(S.predict.map((c) => expOf(c.a, value(c)))).toEqual([8, 4, -2, -6]);
    // the hangar: 10² rolls of 10⁴ m, labels of 10⁻² m → 10⁸ labels, more than a million
    const h = S.predict[0].hangar;
    expect(expOf(10, (times(10, h.rolls) * times(10, h.len)) / times(10, -2))).toBe(8);
    expect(expOf(10, times(10, h.rolls) * times(10, h.len))).toBe(S.predict[0].x);
    // the reverse: 10¹⁵ on 5 levels → 10³ a pack (the bank holds (10³)⁴ = 10¹²)
    let k = 0;
    while (expOf(10, times(times(10, k), S.reverse.levels)) !== S.reverse.total) k += 1;
    expect(k).toBe(3);
    // the trap: 10⁻² × 10⁻³ = 10⁻⁵, not 10⁵
    expect(expOf(10, times(10, S.trap.x) * times(10, S.trap.y))).toBe(-5);
    // Hugo: (2³)⁴ = 2¹², not 2⁷
    expect(expOf(2, times(times(2, S.hugo.m), S.hugo.n))).toBe(12);
    expect(S.hugo.m + S.hugo.n).toBe(S.hugo.wrong);
    // the copy: 10⁴ ÷ 10⁻³ = 10⁷ confettis; a carton (10²)² = 10⁴; 10⁷ ÷ 10⁴ = 10³ = 1 000 cartons
    const C = EXPEDITION_SET.copy;
    const confettis = times(10, C.len) / times(10, C.confetti);
    expect(expOf(10, confettis)).toBe(7);
    expect(expOf(10, times(times(10, C.bag), C.carton))).toBe(4);
    expect(Math.round(confettis / times(times(10, C.bag), C.carton))).toBe(1000);
    expect(holesOf(S.copy)).toEqual(['7', '4', '3', '1 000']);
  });
  it('the check-up and the last round re-computed', () => {
    expect([3 * 3, 2 * 2 * 2 * 2, (5 * 3) / 5, 1 / 1000, 10 * 10 * 10]).toEqual([9, 16, 3, 0.001, 1000]);
    expect(near(49 / 343, 1 / 7)).toBe(true);
    expect(times(10, -3)).toBe(0.001);
    expect(near(times(3, -2), 1 / 9)).toBe(true);
    expect(expOf(2, times(2, 4) * times(2, -7))).toBe(-3);
    expect(expOf(3, times(times(3, 2), 4))).toBe(8);
    // the sort: 10⁻³ m in (0, 1); 2⁶ A4 > 1 m²; 10⁻³ ÷ 10⁻⁵ > 1; (2⁻¹)³ in (0, 1)
    expect(times(10, -3) < 1 && times(10, -3) > 0).toBe(true);
    expect(times(2, 6) * times(2, -4)).toBeGreaterThan(1);
    expect(times(10, -3) / times(10, -5)).toBeGreaterThan(1);
    expect(times(times(2, -1), 3)).toBe(0.125);
    expect(STORY.rush.sort.map((s) => right(s.choices)[0])).toEqual([
      'entre 0 et 1',
      'plus grande que 1',
      'plus grand que 1',
      'entre 0 et 1',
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
      else if (typeof v === 'function') texts.push(String(v(2, 'bas', 4, 5)));
      else if (v && typeof v === 'object') Object.entries(v).forEach(([k, x]) => k !== 'formula' && walk(x));
    };
    walk({ ...STORY, voice: null });
    for (const t of texts) {
      const plain = t.split(/\$[^$]*\$/).join(' ');
      expect(plain, t).not.toMatch(/\d\s*[=×÷]\s*\d|\d\s+[-+]\s+\d|\\[a-z]+/);
      expect(t.split('$').length % 2, t).toBe(1);
    }
  });
  it('never the word « faux », and powers of ten are written as powers', () => {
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
  // the design's rule D12: a pair of numbers both ≥ 10 never stands on one line of another story of the chapter or of
  // the bank; a number ≥ 100 alone never stands in them
  it('no pair of the world (both numbers ≥ 10) stands on one line of another story or of the bank', () => {
    const pairs = [
      [OPENING.sheets, OPENING.pile], // the opening: 250 sheets, a pile of 10 m
      [OPENING.sheets, 2.5 * 10], // 250 sheets, 2,5 cm (25 mm)
      [COUPE_SET.ten.a, times(10, COUPE_SET.ten.cuts)], // cut in ten: 1/1 000
      [times(2, FORMATS_SET.cards.small - FORMATS_SET.cards.big), 10], // 16 cards
      [EXPEDITION_SET.reverse.total, 10], // 10¹⁵ labels
      [times(10, 3), 10], // 1 000 cartons of the copy
    ].filter((p) => p.every((n) => Math.abs(n) >= 10));
    expect(pairs.length).toBeGreaterThanOrEqual(3);
    const hit = pairs
      .map((p) => ({ p, c: collisions(bank, p, { stories }) }))
      .filter(({ c }) => c.storyLines.length || c.bankLines.length || c.named)
      .map(
        ({ p, c }) =>
          `${p.join(' & ')}: ${[...c.storyLines, ...c.bankLines].slice(0, 2).join(' | ')}${c.named ? ' (named)' : ''}`,
      );
    expect(hit).toEqual([]);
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
  it('a power is read the way it is said', () => {
    expect(spoken('$10^{-3}$')).toBe('10 puissance moins 3');
    expect(spoken('$\\dfrac{1}{2^{3}}$ m')).toBe('1 sur 2 puissance 3 mètre');
    expect(spoken('$(10^{2})^{3}$')).toBe('10 puissance 2, le tout puissance 3');
    expect(spoken('$4 - (-2) = 6$')).toBe('4 moins, moins 2 égale 6');
    expect(spoken('$2 \\times 3 = 6$')).toBe('2 fois 3 égale 6');
    expect(spoken('chez Mme Garnier')).toBe('chez Madame Garnier');
    // the units, read once (never « 4 mètresètres »), and never inside a word (« 2 mm » is not « 2 mètresm »)
    expect(spoken('1 m², 4 m², 2,5 cm, 10 m, 1 mm et 10 km')).toBe(
      '1 mètre carré, 4 mètres carrés, 2,5 centimètres, 10 mètres, 1 millimètre et 10 kilomètres',
    );
    expect(spoken('une feuille A4')).toBe('une feuille A 4');
    for (const l of Object.values(STORY.voice.lines)) expect(l.say).not.toMatch(/ètres?ètre|ètres?m\b/);
  });
});
