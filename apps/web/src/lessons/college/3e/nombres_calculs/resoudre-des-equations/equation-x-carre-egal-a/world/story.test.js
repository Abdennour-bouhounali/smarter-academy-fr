// The story of « L’ouverture du skatepark »: playable by kit2d, its numbers re-computed by an oracle of its own, its
// windows in order, its numbers apart from the chapter's other stories and from the bank, its voice clean.
import { describe, expect, it } from 'vitest';
import { collisions, readBank, storiesOf } from '../../../../../../common/gameworld/kit/authoring/test/bank';
import { holesOf } from '../../../../../../common/gameworld/kit2d/copy';
import { storyErrors } from '../../../../../../common/gameworld/kit2d/world2d';
import { ATELIER_SET, BIG, BOWL_SET, STORY, STREET_SET } from './story';
import { spoken } from './voice';

const ID = 'equation-x-carre-egal-a';
const place = (id) => STORY.places.find((p) => p.id === id);
const right = (list) => list.filter((c) => c.right).map((c) => c.text);
// an oracle of its own: the solutions of x² = a found by trying every thousandth from −10 to 10 (no square root)
const solve = (a) => {
  const out = [];
  for (let i = -10000; i <= 10000; i += 1) if (Math.abs((i / 1000) ** 2 - a) < 1e-9) out.push(i / 1000);
  return out;
};
const count = (a) => (a > 0 ? 2 : a === 0 ? 1 : 0);
const eq = (a, b) => Math.abs(a - b) < 1e-9;

describe('the story', () => {
  it('holds everything a kit2d world needs', () => {
    expect(storyErrors(STORY)).toEqual([]);
  });
  it('three places, three windows in the order of the pack’s coach', () => {
    expect(STORY.places.map((p) => p.id)).toEqual(['bowl', 'atelier', 'street']);
    expect(STORY.places.map((p) => p.module)).toEqual([1, 2, 3]);
    expect(Object.keys(STORY.windows)).toEqual(['combien', 'racines', 'ramener']);
    expect(STORY.places.map((p) => p.key)).toEqual(['combien', 'racines', 'ramener']);
    for (const p of STORY.places) expect(p.name.length, p.name).toBeLessThanOrEqual(16);
  });
  it('the opening question: 0,2x² = 1,8 → x² = 9 → 3 m on each side', () => {
    expect(eq(BIG.h / BIG.k, 9)).toBe(true);
    expect(solve(BIG.h / BIG.k)).toEqual([-3, 3]);
    expect(eq(BIG.k * BIG.half ** 2, 2.45)).toBe(true);
    // the wrong answers come from the family of mistakes they name
    expect(eq(BIG.h / BIG.k, 9)).toBe(true); // « 9 m »: x² taken for x
    expect(Math.round(Math.sqrt(BIG.h) * 100) / 100).toBe(1.34); // « 1,34 m »: the coefficient forgotten
    expect(STORY.hook.right).toBe('deux');
    expect(holesOf(STORY.hook.problem)).toEqual(['9', '9', '3', '−3', '3', 'de chaque côté']);
  });
  it('the small bowl: 1 and 1,69 give two plots, 0 one, −0,3 none; the predictions; the copy', () => {
    const S = place('bowl').set;
    expect(S.marks).toEqual(BOWL_SET.marks);
    expect(solve(1)).toEqual([-1, 1]);
    expect(solve(1.69)).toEqual([-1.3, 1.3]);
    expect(solve(0)).toEqual([0]);
    expect(solve(-0.3)).toEqual([]);
    expect(S.predict.map((h) => solve(h).length)).toEqual([2, 0, 1, 2]);
    expect(S.predict.map(count)).toEqual([2, 0, 1, 2]);
    // within the rim (1,6 m): the highest prediction still touches the wall
    expect(solve(2.56)).toEqual([-1.6, 1.6]);
    expect(eq((-0.7) ** 2, 0.49)).toBe(true);
    expect(eq(S.reverse ** 2, 0.49)).toBe(true);
    expect(solve(S.quarter).filter((x) => x >= 0)).toEqual([1.1]);
    expect(solve(S.malik)).toEqual([]);
    expect(eq((-0.5) ** 2, 0.25)).toBe(true);
    expect(holesOf(S.copy)).toEqual(['positif', '2', '0,8', '−0,8', '0,8', '0', 'ne peut pas']);
    expect(solve(BOWL_SET.copy.h)).toEqual([-0.8, 0.8]);
    expect(solve(BOWL_SET.copy.low)).toEqual([]);
    expect(right(S.dire1)).toHaveLength(1);
  });
  it('the workshop: 8 × 2 = 4²; √2 between 1,41 and 1,42; the predicted decks; the copy', () => {
    const S = place('atelier').set;
    expect(S.plate).toEqual(ATELIER_SET.plate);
    expect(S.plate.len * S.plate.wid).toBe(16);
    expect(solve(16)).toEqual([-4, 4]);
    expect(1.41 ** 2).toBeLessThan(2);
    expect(1.42 ** 2).toBeGreaterThan(2);
    expect(Math.round(1.41 ** 2 * 10000) / 10000).toBe(1.9881);
    expect(Math.round(1.42 ** 2 * 10000) / 10000).toBe(2.0164);
    // each predicted deck: its side between two whole numbers that follow each other, and never a whole number
    const between = (a) => {
      let l = 0;
      while ((l + 1) ** 2 < a) l += 1;
      return [l, l + 1];
    };
    expect(S.predict.map(between)).toEqual([
      [2, 3],
      [4, 5],
      [5, 6],
      [0, 1],
    ]);
    for (const a of S.predict) expect(solve(a), `${a}`).toEqual([]);
    expect(S.reverse ** 2).toBe(6.25);
    expect((2 * 1) ** 2).toBe(4); // Hugo's doubled side: four plates of 1 m²
    expect(solve(S.malik)).toEqual([-4, 4]);
    expect(S.malik / 2).toBe(8);
    expect(holesOf(S.copy)).toEqual(['6', '$\\sqrt{6}$ et $-\\sqrt{6}$', '2,45']);
    expect(Math.round(Math.sqrt(6) * 100) / 100).toBe(2.45);
    expect(right(S.exactList(7))).toEqual(['$\\sqrt{7}$ et $-\\sqrt{7}$']);
  });
  it('the street zone: 6x² + 10 = 64 → 9; 4x² + 7 = 23 → 4; the predictions; the reverse 67; the trap −1', () => {
    const S = place('street').set;
    expect(S.six).toEqual(STREET_SET.six);
    const back = ({ k, b, c }) => (c - b) / k;
    expect(back(S.six)).toBe(9);
    expect(back(S.four)).toBe(4);
    for (const f of [S.six, S.four, ...S.predict, S.trap]) expect(f.strip[0] * f.strip[1], JSON.stringify(f)).toBe(f.b);
    expect(S.predict.map(back)).toEqual([16, 4, 9, 1]);
    for (const f of S.predict) expect(solve(back(f)).length).toBe(2);
    expect(S.reverse.k * S.reverse.side ** 2 + S.reverse.b).toBe(67);
    expect(back(S.trap)).toBe(-1);
    expect(S.trap.c - S.trap.b).toBe(-4);
    expect(solve(back(S.trap))).toEqual([]);
    // the park's plan: (x − 5)² = 0,81 → 4,1 and 5,9, read from the gate
    expect(solve(S.shift.h).map((d) => Math.round((S.shift.c + d) * 10) / 10)).toEqual([4.1, 5.9]);
    expect(S.malik.c / S.malik.k).toBe(9);
    expect(S.malik.c - S.malik.k).toBe(S.malik.wrong);
    expect(holesOf(S.copy)).toEqual(['12,5', '2', '6,25', '6,25', '2,5', '−2,5', '2,5']);
    expect(back(STREET_SET.copy)).toBe(6.25);
    expect(solve(6.25)).toEqual([-2.5, 2.5]);
  });
  it('the windows’ examples, the tests’ questions and the sort are right', () => {
    expect(solve(49)).toEqual([-7, 7]);
    expect(solve(36)).toEqual([-6, 6]);
    expect((91 + 9) / 4).toBe(25);
    expect(solve(25)).toEqual([-5, 5]);
    expect(solve(0.09)).toEqual([-0.3, 0.3]);
    expect((43 + 7) / 2).toBe(25);
    expect(solve(9).map((d) => 1 + d)).toEqual([-2, 4]);
    expect(6.5 ** 2).toBe(42.25);
    // the notebooks: 0,25 → two, x² + 5 = 5 → one, 3x² = −12 → none, 10 − x² = 1 → two
    expect([0.25, 5 - 5, -12 / 3, 10 - 1].map(count)).toEqual([2, 1, 0, 2]);
    expect(STORY.rush.sort.map((n) => right(n.choices)[0])).toEqual([
      'deux solutions',
      'une seule',
      'aucune',
      'deux solutions',
    ]);
    // the check-up
    expect((19 - 4) / 3).toBe(5);
    expect([2 - 2, -5 + 5]).toEqual([0, 0]);
    for (const w of Object.values(STORY.windows)) expect(['combien', 'racines', 'ramener']).toContain(w.lab.kind);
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

describe('its numbers stand apart', () => {
  const stories = storiesOf({ exceptId: ID });
  const bank = readBank(ID);
  it('compares with the chapter’s other stories only', () => {
    expect(stories.length).toBeGreaterThan(0);
    for (const s of stories) expect(s.file).toMatch(/resoudre-des-equations\//);
  });
  // the design's rule D12: a pair of numbers both ≥ 10 (under 10, the squares 4, 9, 16, 25 are every lesson's — the
  // bank's own pools hold all of them); a number ≥ 100 alone (none here)
  it('no pair of the world (both numbers ≥ 10) stands on one line of another story or of the bank', () => {
    const S = place('street').set;
    const pairs = [
      [S.six.b, S.six.c],
      [S.six.c, S.six.c - S.six.b],
      [S.four.c, S.four.c - S.four.b],
      ...S.predict.flatMap((f) => [
        [f.b, f.c],
        [f.c, f.c - f.b],
      ]),
      [S.reverse.k * S.reverse.side ** 2 + S.reverse.b, S.reverse.k * S.reverse.side ** 2],
      [S.trap.b, S.trap.c],
      [S.malik.c, S.malik.wrong],
      [STREET_SET.copy.c, STREET_SET.copy.c - STREET_SET.copy.b],
      [ATELIER_SET.predict[1], ATELIER_SET.predict[2]],
    ].filter((p) => p.every((n) => Math.abs(n) >= 10));
    expect(pairs.length).toBeGreaterThanOrEqual(10);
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
  it('a formula is read the way it is said', () => {
    expect(spoken('$x^2 = 16$')).toBe('ixe au carré est égal à 16');
    expect(spoken('$(-3)^2$')).toBe('moins 3, le tout au carré');
    expect(spoken('$x = \\sqrt{2}$ ou $x = -\\sqrt{2}$')).toBe(
      'ixe est égal à racine carrée de 2 ou ixe est égal à moins racine carrée de 2',
    );
    expect(spoken('chez Mme Ferrand')).toBe('chez Madame Ferrand');
    // the units, read once (a unit replaced must not be read again: « 4 mètresètres »)
    expect(spoken('4 m² et 1 m², 2,5 m, 1,1 m et 30 cm')).toBe(
      '4 mètres carrés et 1 mètre carré, 2,5 mètres, 1,1 mètre et 30 centimètres',
    );
    for (const l of Object.values(STORY.voice.lines)) expect(l.say).not.toMatch(/ètres?ètre/);
  });
});
