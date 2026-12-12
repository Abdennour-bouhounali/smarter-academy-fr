// The story of « La nouvelle sonnerie »: playable by kit2d, its numbers re-computed by an oracle of its own (every table
// enumerated cell by cell), its windows in order, its numbers apart from the chapter's other stories and from the bank,
// 11 and 36 never on one line, its voice clean.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { collisions, readBank, storiesOf } from '../../../../../../common/gameworld/kit/authoring/test/bank';
import { holesOf } from '../../../../../../common/gameworld/kit2d/copy';
import { storyErrors } from '../../../../../../common/gameworld/kit2d/world2d';
import { CARILLON_SET, LOGE_SET, MENUET_SET, OPENING, STORY } from './story';
import { spoken } from './voice';

const ID = 'probabilite-deux-epreuves';
const place = (id) => STORY.places.find((p) => p.id === id);

// ── the oracle: every outcome listed, then counted (no formula) ──
/** Every ordered pair (first, second) of two lists. */
const pairs = (a, b) => a.flatMap((x) => b.map((y) => [x, y]));
const die = (n) => Array.from({ length: n }, (_, i) => i + 1);
/** A wheel's parts, flagged high or not; spun twice: the outcomes with none, at least one, exactly one high. */
const wheel = (parts, high) => {
  const flags = parts.map((_, i) => i >= parts.length - high);
  const all = pairs(flags, flags);
  return {
    all: all.length,
    none: all.filter(([a, b]) => !a && !b).length,
    least: all.filter(([a, b]) => a || b).length,
    exactly: all.filter(([a, b]) => a !== b).length,
  };
};
const gcd = (a, b) => (b ? gcd(b, a % b) : a);
const same = (p, q, r, s) => p * s === q * r;

describe('the story', () => {
  it('holds everything a kit2d world needs', () => {
    expect(storyErrors(STORY)).toEqual([]);
  });
  it('three places, three windows in the order of the pack’s coach', () => {
    expect(STORY.places.map((p) => p.id)).toEqual(['carillon', 'menuet', 'loge']);
    expect(STORY.places.map((p) => p.module)).toEqual([1, 2, 3]);
    expect(Object.keys(STORY.windows)).toEqual(['tableau', 'cases', 'aumoins']);
    expect(STORY.places.map((p) => p.key)).toEqual(['tableau', 'cases', 'aumoins']);
    for (const p of STORY.places) expect(p.name.length, p.name).toBeLessThanOrEqual(18);
  });
  it('the opening question: a wheel of 7, one la, twice → 13 of 49; 2/7 is 14 of 49, the la twice 1 of 49', () => {
    const w = wheel(OPENING.parts, OPENING.high);
    expect(OPENING.parts[OPENING.parts.length - 1]).toBe('si');
    // the la is ONE part of seven: the event « at least one la »
    const la = OPENING.parts.map((n) => n === 'la');
    const all = pairs(la, la);
    expect(all.length).toBe(49);
    expect(all.filter(([a, b]) => !a && !b).length).toBe(36);
    expect(all.filter(([a, b]) => a || b).length).toBe(13);
    expect(all.filter(([a, b]) => a && b).length).toBe(1);
    expect(same(2, 7, 14, 49)).toBe(true);
    expect(w.all).toBe(49);
    expect(STORY.hook.right).toBe('treize');
    expect(holesOf(STORY.hook.problem)).toEqual([
      '49',
      '6',
      '6',
      '36',
      '36',
      '49',
      '13',
      '49',
      '14',
      '49',
      'deux fois',
    ]);
  });
  it('le carillon: 2 × 3, 3 × 5, the predictions, 14 with 2 bars, one rack twice, Théo, the copy', () => {
    const S = place('carillon').set;
    expect(S.live1).toEqual(CARILLON_SET.live1);
    expect(pairs(S.live1.bars, S.live1.bells)).toHaveLength(6);
    expect(pairs(S.live2.bars, S.live2.bells)).toHaveLength(15);
    // the wrong 8 adds the notes, the wrong 16 is one more cell
    expect(S.live2.bars.length + S.live2.bells.length).toBe(8);
    // the racks are capped by the instruments: 5 bars, 7 bells
    for (const [a, b] of S.predict) {
      expect(a).toBeLessThanOrEqual(5);
      expect(b).toBeLessThanOrEqual(7);
    }
    expect(S.predict.map(([a, b]) => pairs(die(a), die(b)).length)).toEqual([28, 30, 18, 35]);
    expect(pairs(die(4), die(7)).length).toBeGreaterThan(20);
    expect(die(12).filter((b) => pairs(die(S.reverse.bars), die(b)).length === S.reverse.want)).toEqual([7]);
    const twice = pairs(S.twice, S.twice);
    expect(twice).toHaveLength(9);
    expect(twice.filter(([a, b]) => a !== b)).toHaveLength(6);
    expect(new Set(twice.filter(([a, b]) => a !== b).map((p) => [...p].sort().join())).size).toBe(3);
    expect(S.theo[0] + S.theo[1]).toBe(8);
    expect(pairs(die(S.theo[0]), die(S.theo[1]))).toHaveLength(12);
    expect(pairs(die(CARILLON_SET.copy[0]), die(CARILLON_SET.copy[1]))).toHaveLength(21);
    expect(holesOf(S.copy)).toEqual(['lame', '3', '7', '21', 'équiprobables', '21']);
  });
  it('le menuet: the sums of two dice, 7 → 6, the predictions, the stand as often as 5, Théo’s 4, the copy', () => {
    const S = place('menuet').set;
    const cells = pairs(die(6), die(6));
    const sum = (s) => cells.filter(([r, b]) => r + b === s).length;
    expect(cells).toHaveLength(36);
    expect(die(11).map((i) => sum(i + 1))).toEqual([1, 2, 3, 4, 5, 6, 5, 4, 3, 2, 1]);
    expect(sum(S.first)).toBe(6);
    expect(S.ends.map(sum)).toEqual([1, 1]);
    expect(S.demo[0] + S.demo[1]).toBe(7);
    const event = (e) => cells.filter(([r, b]) => (e.same ? r === b : e.sums.includes(r + b))).length;
    expect(S.predict.map(event)).toEqual([3, 6, 4, 6]);
    expect(die(12).filter((s) => s !== S.reverse && sum(s) === sum(S.reverse))).toEqual([9]);
    expect(S.wheel.to - S.wheel.from + 1).toBe(11);
    expect(sum(S.theo)).toBe(3);
    expect(sum(MENUET_SET.copy)).toBe(5);
    expect(sum(MENUET_SET.copy)).toBeLessThan(sum(S.first));
    expect(sum(7)).toBe(cells.filter(([r, b]) => (r === 2 && b === 5) || (r === 5 && b === 2)).length + 4);
    expect(holesOf(S.copy)).toEqual(['6', '6', '36', '5', '5', '36', 'moins souvent']);
    expect(MENUET_SET.faces).toBe(6);
  });
  it('la loge: 4 and 1, 6 and 3, the predictions, 25 of 64, exactly one, Théo, the copy', () => {
    const S = place('loge').set;
    const four = wheel(S.four.parts, S.four.high);
    expect([four.all, four.none, four.least, four.exactly]).toEqual([16, 9, 7, 6]);
    // the films: 4 + 4 takes the corner twice
    expect(2 * S.four.parts.length).toBe(four.least + 1);
    const six = wheel(S.six.parts, S.six.high);
    expect([six.all, six.none, six.least]).toEqual([36, 9, 27]);
    expect(same(27, 36, 3, 4)).toBe(true);
    expect(S.predict.map((c) => wheel(c.parts, c.high)).map((w) => [w.none, w.least, w.all])).toEqual([
      [4, 5, 9],
      [1, 8, 9],
      [16, 33, 49],
      [16, 20, 36],
    ]);
    // 5 of 9 is more than one chance in two
    expect(2 * 5).toBeGreaterThan(9);
    // every wheel: the low notes first, the high ones (la, si, do aigu) last
    const HIGH = ['la', 'si', 'do aigu'];
    for (const w of [S.four, S.six, S.theo, ...S.predict])
      w.parts.forEach((n, i) => expect(HIGH.includes(n), `${w.parts.join()}: ${n}`).toBe(i >= w.parts.length - w.high));
    expect(die(8).filter((low) => low * low === S.reverse.none)).toEqual([5]);
    expect(S.reverse.n * S.reverse.n).toBe(64);
    const two = wheel(S.theo.parts, S.theo.high);
    expect([two.all, two.least]).toEqual([4, 3]);
    const copy = wheel(['do', 'ré', 'mi', 'fa', 'sol', 'la', 'si', 'do aigu'], LOGE_SET.copy.high);
    expect([copy.all, copy.none, copy.least]).toEqual([64, 49, 15]);
    expect(holesOf(S.copy)).toEqual(['64', '7', '7', '49', 'aucun do aigu', '15', '64']);
  });
  it('the windows’ examples, the tests’ questions and the sort are right', () => {
    const W = STORY.windows;
    expect(W.tableau.formula).toBe('3 \\times 5 = 15');
    expect(W.tableau.exam.answer.join(' ')).toContain('21');
    expect(W.cases.exam.answer.join(' ')).toContain('\\dfrac{5}{36}');
    expect(W.aumoins.exam.answer.join(' ')).toContain('\\dfrac{15}{64}');
    // the check-up
    const [q1, q2, q3, q4, q5] = STORY.check.questions;
    expect(q1.right).toBe(`$${4 + 5}$`);
    expect(q2.right).toBe(`$${5 * 3}$`);
    expect(q3.right).toBe('$\\dfrac{3}{8}$');
    expect(15 - 4).toBe(11);
    expect(q4.right).toBe('$\\dfrac{11}{15}$');
    expect(q5.right).toBe('$0{,}45$');
    // the last round
    const [r1, r2, r3, r4, r5] = STORY.rush.questions;
    expect(r1.right).toBe(`$${pairs(die(4), die(5)).length}$`);
    expect(pairs(die(6), die(6)).filter(([a, b]) => a + b === 6)).toHaveLength(5);
    expect(r2.right).toBe('$\\dfrac{5}{36}$');
    const coin = pairs(['pile', 'face'], ['pile', 'face']);
    expect(coin.filter((p) => p.includes('pile'))).toHaveLength(3);
    expect(r3.right).toBe('$\\dfrac{3}{4}$');
    const nine = wheel(die(9), 1);
    expect([nine.none, nine.least, nine.all]).toEqual([64, 17, 81]);
    expect(r4.right).toBe('$\\dfrac{17}{81}$');
    expect(pairs(die(4), die(4)).filter(([a, b]) => a === b)).toHaveLength(4);
    expect(r5.right).toBe('$\\dfrac{4}{16}$');
    expect(gcd(4, 16)).toBe(4);
    expect(STORY.rush.sort).toHaveLength(4);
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
    for (const s of STORY.rush.sort) expect(s.choices.filter((c) => c.right)).toHaveLength(1);
  });
  it('every formula of the story is KaTeX: no bare calculation outside the dollars', () => {
    const texts = [];
    const walk = (v) => {
      if (typeof v === 'string') texts.push(v);
      else if (typeof v === 'function') texts.push(String(v('2', '3', 4, 5)));
      else if (v && typeof v === 'object') Object.entries(v).forEach(([k, x]) => k !== 'formula' && walk(x));
    };
    walk({ ...STORY, voice: null });
    for (const t of texts) {
      const plain = t.split(/\$[^$]*\$/).join(' ');
      expect(plain, t).not.toMatch(/\d\s*[=×÷]\s*\d|\d\s+[-+−]\s+\d|\\[a-z]+/);
      expect(t.split('$').length % 2, t).toBe(1);
    }
  });
  it('never the word « faux », never a bet', () => {
    const all = JSON.stringify({ ...STORY, voice: null });
    expect(/\bfaux\b|\bfausse\b|pari/i.test(all)).toBe(false);
  });
  it('11 and 36 never stand on one line of story.js (the bank writes their fraction)', () => {
    const src = readFileSync(fileURLToPath(new URL('./story.js', import.meta.url)), 'utf8').split('\n');
    const both = src.filter((l) => /(^|\D)11(\D|$)/.test(l) && /(^|\D)36(\D|$)/.test(l));
    expect(both).toEqual([]);
  });
});

describe('its numbers stand apart', () => {
  const stories = storiesOf({ unitOf: ID }).filter((s) => !s.file.includes(`/${ID}/`));
  const bank = readBank(ID);
  it('compares with the chapter’s other stories only', () => {
    expect(stories.length).toBeGreaterThan(0);
    for (const s of stories) expect(s.file).toMatch(/statistiques-et-probabilites\//);
  });
  // the design's rule D12: a pair of numbers both ≥ 10 that sit together in this story
  it('no pair of the world (both numbers ≥ 10) stands on one line of another story or of the bank', () => {
    const list = [
      [13, 49],
      [36, 49],
      [14, 49],
      [27, 36],
      [16, 49],
      [33, 49],
      [16, 36],
      [20, 36],
      [25, 64],
      [39, 64],
      [49, 64],
      [15, 64],
      [64, 81],
      [17, 81],
      [18, 81],
      [14, 28],
      [18, 30],
      [18, 35],
      [30, 35],
      [28, 30],
    ];
    const hit = list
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
      expect(l.say, id).not.toMatch(/[$\\{}=<>+×÷−€&_;²^]|TODO|undefined|\d-\d|\bMme\b|\bCPE\b/);
      expect(l.screen, id).toBeTruthy();
    }
  });
  it('a formula, a pair, a die are read the way they are said', () => {
    expect(spoken('$\\dfrac{6}{36}$')).toBe('6 sur 36');
    expect(spoken('$1 - \\dfrac{9}{16}$ $= \\dfrac{7}{16}$')).toBe('1 moins 9 sur 16 est égal à 7 sur 16');
    expect(spoken('$3 \\times 5 = 15$')).toBe('3 fois 5 est égal à 15');
    expect(spoken('la case (do ; mi)')).toBe('la case do, puis mi');
    expect(spoken('(rouge 2 ; bleu 5)')).toBe('2 au dé rouge, 5 au dé bleu');
    expect(spoken('$p(\\text{mesure } 7) = \\dfrac{6}{36}$')).toBe('la probabilité de mesure 7 est égal à 6 sur 36');
    expect(spoken('M. Lemoine et Mme Arnaud')).toBe('Monsieur Lemoine et Madame Arnaud');
  });
  it('the ordinals are read once, never inside a word (no \\b after a word of French letters)', () => {
    expect(spoken('1re note, 2e note, la 2de')).toBe('première note, deuxième note, la seconde');
    expect(spoken('les 2es et 12e')).toBe('les 2es et 12e');
    expect(spoken('do aigu')).toBe('do aigu');
    for (const l of Object.values(STORY.voice.lines)) expect(l.say).not.toMatch(/premièree|deuxièmee|1re|2e\b/);
  });
});
