// The story of « Le tournoi de judo »: playable by kit2d, its numbers re-computed, its windows in order, its voice clean.
import { describe, expect, it } from 'vitest';
import { diffOf, polyTex, rootOf, squareOf } from '../../../../../../common/gameworld/judoTournament/field';
import { labLines } from '../../../../../../common/gameworld/judoTournament/labs';
import { holesOf } from '../../../../../../common/gameworld/kit2d/copy';
import { storyErrors } from '../../../../../../common/gameworld/kit2d/world2d';
import { BIG, GROW, STORY, SWAP, ZONE } from './story';
import { spoken } from './voice';

const place = (id) => STORY.places.find((p) => p.id === id);
// an oracle of its own: (cx + p)(cx + q) developed term by term, as [a2, a1, a0], without the world's functions
const dev = (p, q, c = 1) => [c * c, c * q + c * p, p * q];
const at = ([a2, a1, a0], v) => a2 * v * v + a1 * v + a0;
const right = (list) => list.filter((c) => c.right).map((c) => c.text);

describe('the story', () => {
  it('holds everything a kit2d world needs', () => {
    expect(storyErrors(STORY)).toEqual([]);
  });
  it('three places, three windows in the order of the pack’s coach', () => {
    expect(STORY.places.map((p) => p.id)).toEqual(['tatami', 'echauffement', 'finale']);
    expect(STORY.places.map((p) => p.module)).toEqual([1, 2, 3]);
    expect(Object.keys(STORY.windows)).toEqual(['somme-difference', 'factoriser', 'carres']);
    expect(STORY.places.map((p) => p.key)).toEqual(['somme-difference', 'factoriser', 'carres']);
    for (const p of STORY.places) expect(p.name.length, p.name).toBeLessThanOrEqual(14);
  });
  it('the opening question: (x + 3)(x − 3) = x² − 9, so Hugo (as many mats) is wrong by 9', () => {
    expect(dev(3, -3)).toEqual([1, 0, -9]);
    expect(STORY.hook.right).toBe('no');
    expect(holesOf(STORY.hook.problem)).toEqual(['− 3x', '− 9', 's’annulent', '9', '64', '55', 'se trompe', '9']);
    expect([8 * 8, (8 + 3) * (8 - 3), 8 * 8 - 11 * 5]).toEqual([64, 55, 9]);
    // same perimeter, fewer mats: what Hugo's idea rests on
    expect(2 * (11 + 5)).toBe(4 * 8);
  });
  it('the tatami: 9 mats leave; the predicted 25, 16, 36, 4; the side 2x holds 4 squares; the copy', () => {
    const S = place('tatami').set;
    expect(S.swap).toEqual(SWAP);
    expect(diffOf(SWAP.b)).toEqual({ a2: 1, a1: 0, a0: -9 });
    expect(right(S.area)).toEqual(['$x^2 - 9$']);
    expect(S.predict.map((c) => -dev(c.b, -c.b)[2])).toEqual([25, 16, 36, 4]);
    // a prediction never asks a square that is also the double (2 × 2 = 2 + 2 hides the 'double' family: last)
    for (const c of S.predict.slice(0, 3)) expect(c.b * c.b).not.toBe(2 * c.b);
    expect(dev(S.big.b, -S.big.b, S.big.k)).toEqual([4, 0, -9]);
    expect(polyTex(diffOf(S.big.b, S.big.k))).toBe('4x^2 - 9');
    expect(holesOf(S.copy)).toEqual(['4', '16', 's’annulent', 'différence', '84', '16']);
    expect(at(dev(4, -4), 10)).toBe(84);
    expect(10 * 10 - 84).toBe(16);
  });
  it('the warm-up: the post of 16 m² has side 4; the predicted sides 7, 5, 9, 6; 4x² − 49; the copy', () => {
    const S = place('echauffement').set;
    expect(S.zone).toEqual(ZONE);
    expect(rootOf(ZONE.c * ZONE.c)).toBe(4);
    expect(ZONE.start).not.toBe(ZONE.c);
    expect(right(S.sides)).toEqual(['$x + 4$ sur $x - 4$']);
    expect(dev(4, -4)).toEqual([1, 0, -16]);
    expect(S.predict.map((c) => rootOf(c.c * c.c))).toEqual([7, 5, 9, 6]);
    expect(S.big).toEqual(BIG);
    expect(dev(BIG.c, -BIG.c, BIG.k)).toEqual([4, 0, -49]);
    expect(holesOf(S.copy)).toEqual(['25', '5', 'différence', '5', '5', '10', '200', '200']);
    expect([(15 + 5) * (15 - 5), 15 * 15 - 25]).toEqual([200, 200]);
    // Hugo's (x − 4)(x − 4) is not x² − 16
    expect(dev(-4, -4)).toEqual([1, -8, 16]);
  });
  it('the final: (x + 3)² = x² + 6x + 9, (x − 3)² = x² − 6x + 9; the predicted x 8, −10, 14, −4; the copy', () => {
    const S = place('finale').set;
    expect(S.grow).toEqual(GROW);
    expect(squareOf(GROW.b)).toEqual({ a2: 1, a1: 6, a0: 9 });
    expect(squareOf(-GROW.b)).toEqual({ a2: 1, a1: -6, a0: 9 });
    expect(dev(3, 3)).toEqual([1, 6, 9]);
    expect(dev(-3, -3)).toEqual([1, -6, 9]);
    expect(S.predict.map((c) => dev(c.b, c.b)[1])).toEqual([8, -10, 14, -4]);
    expect(dev(5, 5)).toEqual([1, 10, 25]);
    expect(holesOf(S.copy)).toEqual(['carré', '4', '4', '100', '36']);
    expect(at(dev(2, 2), 8)).toBe(100);
    expect(100 - 8 * 8).toBe(36);
  });
  it('the windows’ examples, the tests’ questions and the labs are right', () => {
    expect(dev(2, -2, 3)).toEqual([9, 0, -4]);
    expect(dev(7, -7, 2)).toEqual([4, 0, -49]);
    expect(dev(-5, -5)).toEqual([1, -10, 25]);
    expect(dev(6, -6)).toEqual([1, 0, -36]);
    expect(dev(9, -9)).toEqual([1, 0, -81]);
    expect(dev(4, 4)).toEqual([1, 8, 16]);
    expect(dev(-2, -2)).toEqual([1, -4, 4]);
    expect(dev(2, 5)).toEqual([1, 7, 10]);
    expect(dev(10, -10)).toEqual([1, 0, -100]);
    expect(dev(6, 6)).toEqual([1, 12, 36]);
    for (const w of Object.values(STORY.windows))
      expect(['somme-difference', 'factoriser', 'carres']).toContain(w.lab.kind);
    expect(labLines(5, 'somme-difference')[1]).toBe('$= x^2 - 25$');
    expect(labLines(5, 'factoriser')).toEqual(['$x^2 - 25 = x^2 - 5^2$', '$= (x + 5)(x - 5)$']);
    expect(labLines(5, 'carres')).toEqual(['$(x + 5)^2 = x^2 + 10x + 25$', '$(x - 5)^2 = x^2 - 10x + 25$']);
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
    expect(spoken('$(x + 3)(x - 3) = x^2 - 9$')).toBe(
      'ixe plus 3, le tout multiplié par ixe moins 3, est égal à ixe au carré moins 9',
    );
    // brackets are read as a teacher says them, never named sign by sign (founder, 2026-12-11)
    expect(spoken('$(x + 3)^2$')).toBe('ixe plus 3, le tout au carré');
    for (const [id, l] of lines) expect(l.say, id).not.toMatch(/fin de parenthèse/);
    expect(spoken('$4x^2 - 49$')).toBe('4 ixe au carré moins 49');
    expect(spoken('chez Mme Marchand')).toBe('chez Madame Marchand');
  });
});
