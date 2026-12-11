// The story of « Le cadre extensible »: playable by kit2d, its numbers re-computed, its windows in order, its voice clean.
import { describe, expect, it } from 'vitest';
import { cakeParts, pieceText, polyAt, productOf } from '../../../../../../common/gameworld/cakeFrame/field';
import { labLines } from '../../../../../../common/gameworld/cakeFrame/labs';
import { holesOf } from '../../../../../../common/gameworld/kit2d/copy';
import { storyErrors } from '../../../../../../common/gameworld/kit2d/world2d';
import { CAKE, CASES, SHORT, STORY } from './story';
import { spoken } from './voice';

const place = (id) => STORY.places.find((p) => p.id === id);
// an oracle of its own: (x + p)(x + q) developed term by term, as [a2, a1, a0], without the world's functions
const dev = (p, q) => [1, q + p, p * q];
const at = ([a2, a1, a0], v) => a2 * v * v + a1 * v + a0;

describe('the story', () => {
  it('holds everything a kit2d world needs', () => {
    expect(storyErrors(STORY)).toEqual([]);
  });
  it('three places, four windows in the order of the pack’s coach (P1 to P4)', () => {
    expect(STORY.places.map((p) => p.id)).toEqual(['gateau', 'cadre', 'controle']);
    expect(STORY.places.map((p) => p.module)).toEqual([[1, 2], 3, 4]);
    expect(Object.keys(STORY.windows)).toEqual(['quatre-produits', 'preuve', 'signes', 'controle']);
    expect(STORY.places.map((p) => p.key)).toEqual(['quatre-produits', 'signes', 'controle']);
    for (const p of STORY.places) expect(p.name.length, p.name).toBeLessThanOrEqual(14);
  });
  it('the opening question: (x + 3)(x + 2) = x² + 5x + 6, so Léo (x² + 6) is wrong', () => {
    expect(dev(CAKE.p, CAKE.q)).toEqual([1, 5, 6]);
    expect(STORY.hook.right).toBe('no');
    expect(holesOf(STORY.hook.problem)).toEqual(['3', '6', '5', '156', '156', '156', '106', 'se trompe']);
    expect([13 * 12, 10 * 10 + 5 * 10 + 6, 10 * 10 + 6]).toEqual([156, 156, 106]);
  });
  it('the world’s cake: four pieces whose cards sum to the development; either cut gives two strips', () => {
    for (const [p, q] of [
      [3, 2],
      [4, 1],
      [2, 5],
      [3, 3],
    ]) {
      expect(productOf(p, q)).toEqual({ a2: 1, a1: dev(p, q)[1], a0: dev(p, q)[2] });
      const four = cakeParts(p, q, { v: true, h: true }).map((x) => x.id);
      expect(four.sort()).toEqual(['BL', 'BR', 'TL', 'TR']);
      expect(cakeParts(p, q, { v: true }).map((x) => x.id)).toEqual(['L', 'R']);
      expect(cakeParts(p, q, { h: true }).map((x) => x.id)).toEqual(['T', 'B']);
      expect(['TL', 'TR', 'BL', 'BR'].map((id) => pieceText(p, q, id))).toEqual(['x²', `${p}x`, `${q}x`, `${p * q}`]);
    }
  });
  it('the cake: the strips of each cut, the predicted x 5, 7, 6, Hugo’s x² + 6, the copy', () => {
    const S = place('gateau').set;
    expect(S.cake).toEqual(CAKE);
    expect(S.stripsV.filter((c) => c.right).map((c) => c.text)).toEqual(['$x(x + 2) + 3(x + 2)$']);
    expect(S.stripsH.filter((c) => c.right).map((c) => c.text)).toEqual(['$x(x + 3) + 2(x + 3)$']);
    expect(S.predict.map((c) => dev(c.p, c.q)[1])).toEqual([5, 7, 6]);
    // a prediction never asks a number that is also the frame's constant (the 'product' family must tell them apart)
    for (const c of S.predict) expect(dev(c.p, c.q)[1], JSON.stringify(c)).not.toBe(dev(c.p, c.q)[2]);
    expect(holesOf(S.copy)).toEqual(['5', 'distributivité simple', '4', '5', '20', '9', '210', '210']);
    expect(at(dev(5, 4), 10)).toBe(210);
    expect(dev(5, 4)).toEqual([1, 9, 20]);
  });
  it('the short frame: (x + 4)(x − 1) = x² + 3x − 4; the predicted numbers −10, −12, −6; the copy x² − 10', () => {
    const S = place('cadre').set;
    expect(S.cake).toEqual(SHORT);
    expect(dev(SHORT.p, -1)).toEqual([1, 3, -4]);
    expect(S.predict.map((c) => dev(c.p, c.q)[2])).toEqual([-10, -12, -6]);
    for (const c of S.predict) expect(c.q).toBeLessThan(0);
    const a = dev(5, -2);
    expect([a[0], a[1] - 3, a[2]]).toEqual([1, 0, -10]);
    expect(holesOf(S.copy)).toEqual(['retire', '− 2x', '− 10', '3', '10', '26', '26']);
    expect(at(dev(5, -2), 6) - 3 * 6).toBe(26);
  });
  it('the check: Léo’s first agrees at every x from 4 to 12, his second never; Hugo’s test at 0 agrees, at 10 not', () => {
    const S = place('controle').set;
    expect(S.cases).toEqual(CASES);
    const [one, two] = S.cases;
    for (let v = 4; v <= 12; v++) {
      expect(polyAt(one.leo, v)).toBe((v + one.p) * (v + one.q));
      expect(polyAt(two.leo, v)).not.toBe((v + two.p) * (v + two.q));
      expect((v + one.q) * (v + one.p)).toBeGreaterThan(0);
    }
    expect([at(dev(S.hugo.p, S.hugo.q), 0), polyAt(S.hugo.leo, 0)]).toEqual([6, 6]);
    expect([at(dev(S.hugo.p, S.hugo.q), 10), polyAt(S.hugo.leo, 10)]).toEqual([156, 106]);
    expect([at(dev(2, 3), 0), at([1, 0, 6], 0)]).toEqual([6, 6]);
    expect([at(dev(2, 3), 10), at([1, 0, 6], 10)]).toEqual([156, 106]);
    expect(holesOf(S.copy)).toEqual(['-6', '-6', 'égaux', 'ne prouve pas', '− 3x', 'a raison']);
    expect(dev(4, -3)).toEqual([1, 1, -12]);
    expect([at(dev(4, -3), 2), at([1, 1, -12], 2)]).toEqual([-6, -6]);
  });
  it('the windows’ examples are right; each lab writes what the window names', () => {
    expect(dev(7, 1)).toEqual([1, 8, 7]);
    expect(dev(4, 2)).toEqual([1, 6, 8]);
    expect(dev(-3, 5)).toEqual([1, 2, -15]);
    expect([at(dev(5, -1), 2), at([1, 4, 5], 2)]).toEqual([7, 17]);
    for (const w of Object.values(STORY.windows)) expect(labLines(3, w.lab.kind).length).toBe(2);
    expect(labLines(-2, 'signes')[1]).toContain('x^2 - 5x + 6');
    expect(labLines(5, 'controle')[0]).toContain('24');
  });
  it('the rush and the sort are right', () => {
    expect(dev(2, 6)).toEqual([1, 8, 12]);
    expect(dev(-3, 2)).toEqual([1, -1, -6]);
    expect(dev(-4, -1)).toEqual([1, -5, 4]);
    expect(at(dev(2, 3), 1)).toBe(12);
    expect(dev(6, -1)).toEqual([1, 5, -6]);
    expect(dev(-2, -5)).toEqual([1, -7, 10]);
    expect([at(dev(1, 1), 1), at([1, 0, 1], 1)]).toEqual([4, 2]);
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
    // brackets are read as a teacher says them, never named sign by sign (founder, 2026-12-11: his own sentence)
    expect(spoken('$(a + b)(c + d) = a(c + d) + b(c + d)$')).toBe(
      'a plus b, le tout multiplié par c plus d, est égal à a multiplié par c plus d, plus b multiplié par c plus d',
    );
    expect(spoken('$(x + 3)(x + 2) = x^2 + 5x + 6$')).toBe(
      'ixe plus 3, le tout multiplié par ixe plus 2, est égal à ixe au carré plus 5 ixe plus 6',
    );
    // a chain cut at « = » for the card reads as one calculation
    expect(spoken('Oui : $(x + 4)(x - 1)$ $= x^2 - x + 4x - 4$ $= x^2 + 3x - 4$.')).toBe(
      'Oui: ixe plus 4, le tout multiplié par ixe moins 1, est égal à ixe au carré moins ixe plus 4 ixe moins 4, est égal à ixe au carré plus 3 ixe moins 4.',
    );
    expect(spoken('$ac + ad + bc + bd$')).toBe('a c plus a d plus b c plus b d');
    expect(spoken('Avec $x = 1$, on teste.')).toBe('Avec ixe égal à 1, on teste.');
    for (const [id, l] of lines) expect(l.say, id).not.toMatch(/fin de parenthèse/);
    expect(spoken('$4 \\times (-1)$')).toBe('4 fois moins 1');
    expect(spoken('des x² et des 3x')).toBe('des ixe au carré et des 3x');
    expect(spoken('chez Mme Petit')).toBe('chez Madame Petit');
  });
});
