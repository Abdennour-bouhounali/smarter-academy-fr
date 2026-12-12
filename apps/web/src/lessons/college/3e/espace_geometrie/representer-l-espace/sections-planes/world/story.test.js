// The story of « Le totem au trempé »: playable by kit2d, its numbers re-computed by an oracle of its own, its windows
// in order, its words in their place, its numbers apart from the chapter's other stories and from the bank, its voice
// clean.
import { describe, expect, it } from 'vitest';
import { collisions, readBank, storiesOf } from '../../../../../../common/gameworld/kit/authoring/test/bank';
import { holesOf } from '../../../../../../common/gameworld/kit2d/copy';
import { storyErrors } from '../../../../../../common/gameworld/kit2d/world2d';
import { BAC, EMAIL, HOOK, POINTES, STORY, TOTEM } from './story';
import { pointsSpoken, spoken, unitsSpoken } from './voice';

const ID = 'sections-planes';
const place = (id) => STORY.places.find((p) => p.id === id);
const right = (list) => list.filter((c) => c.right).map((c) => c.text);
// an oracle of its own: Pythagoras by counting squares of whole numbers (tenths scaled to integers), a reduction by
// the cross product, the tilted pavé by its two marks — no function of the world's field below
const near = (a, b, e = 1e-9) => Math.abs(a - b) < e;
/** The whole (or tenth) root of a square, found by counting. */
const root = (v) => {
  for (let i = 0; i <= 100000; i += 1) if (near((i / 100) * (i / 100), v, 1e-6)) return i / 100;
  return null;
};
/** A ball of radius R dipped d: OH = R − d, r² = R² − OH². */
const circle = (R, d) => R * R - (R - d) * (R - d);
/** A point of base a and height h dipped t: the trace a·t / h, checked by a / side = h / t. */
const trace = (a, h, t) => (a * t) / h;

describe('the story', () => {
  it('holds everything a kit2d world needs', () => {
    expect(storyErrors(STORY)).toEqual([]);
  });
  it('four places, four windows in the order of the pack’s coach', () => {
    expect(STORY.places.map((p) => p.id)).toEqual(['bac', 'email', 'pointes', 'totem']);
    expect(STORY.places.map((p) => p.module)).toEqual([1, 2, 3, 4]);
    expect(Object.keys(STORY.windows)).toEqual(['nature', 'boule', 'red', 'dessin']);
    expect(STORY.places.map((p) => p.key)).toEqual(['nature', 'boule', 'red', 'dessin']);
    expect(Object.values(STORY.windows).map((w) => w.lab.kind)).toEqual(['bac', 'boule', 'pointe', 'affiche']);
    for (const p of STORY.places) expect(p.name.length, p.name).toBeLessThanOrEqual(18);
  });
  it('the opening question: 10 / 25 = 0,4 and 15 × 0,4 = 6; the slips 10 and 15 are what they say', () => {
    expect(trace(HOOK.a, HOOK.h, HOOK.t)).toBe(6);
    expect(HOOK.t / HOOK.h).toBe(0.4);
    expect(15 / 6).toBe(25 / 10);
    expect(STORY.hook.right).toBe('6');
    expect(STORY.hook.answers.map((a) => a[0])).toEqual(['6', '10', '15']);
    expect(holesOf(STORY.hook.problem)).toEqual(['carré', '0,4', '6']);
  });
  it('le bac: the pavé flat, tipped about its edge of 7, the square at tan = 3/4, the cylinder, the copy', () => {
    const S = place('bac').set;
    expect(S.pave).toEqual([11, 7, 5]);
    // the square: marks 5,6 (on the 11 side) and 4,2 (on the 5 side) at a depth 3,36: 5,6 × 0,8 + 4,2 × 0,6 = 7
    const [c, s] = [4 / 5, 3 / 5];
    expect(near(S.square.a * s, 3.36) && near(S.square.b * c, 3.36)).toBe(true);
    expect(near(S.square.a * c + S.square.b * s, S.square.side)).toBe(true);
    expect(S.square.a).toBeLessThanOrEqual(11);
    expect(S.square.b).toBeLessThanOrEqual(5);
    // the lying cylinder of radius 2 dipped 1: half chord √(4 − 1)
    expect(near(2 * Math.sqrt(S.cyl.r ** 2 - (S.cyl.r - 1) ** 2), Math.sqrt(12))).toBe(true);
    expect(Math.round(Math.sqrt(12) * 100) / 100).toBe(3.46);
    // the cube on an edge, dipped to its middle: 4 × 4√2 ; by a corner dipped 1: a triangle of side √6
    expect(near(2 * S.cube * Math.SQRT1_2 * Math.SQRT2, 2 * S.cube)).toBe(true);
    expect(S.predict.map((p) => p.shape)).toEqual(['rectangle', 'rectangle', 'disque']);
    expect(S.predict[0].sides).toEqual([11, 5]);
    expect(S.predict[2].sides).toEqual([2 * S.cyl.r]);
    expect(holesOf(S.copy)).toEqual(['rectangle', '7', '7', 'rectangle']);
  });
  it('l’émaillage: 10 dipped 4 → OH 6, r 8; the middle, 15, the predictions, the reverse, the trap, the copy', () => {
    const S = place('email').set;
    expect(S.R).toBe(EMAIL.R);
    expect(S.R).toBe(10);
    expect(S.first).toBe(4);
    expect(circle(10, 4)).toBe(64);
    expect(root(circle(10, 4))).toBe(8);
    expect(root(circle(10, 16))).toBe(8);
    expect(root(circle(10, 10))).toBe(10);
    expect(near(circle(10, S.deeper), 75)).toBe(true);
    for (const p of S.predict) expect(root(circle(p.R, p.d))).toBe(p.r);
    expect(S.trap).toBe(2 * S.first);
    expect(near(circle(10, S.trap), 96)).toBe(true);
    expect(Math.round(Math.sqrt(96) * 100) / 100).toBe(9.8);
    expect(Math.round(Math.sqrt(10 * 10 - 4 * 4) * 100) / 100).toBe(9.17);
    expect(EMAIL.copy.R ** 2 - EMAIL.copy.d ** 2).toBe(900);
    expect(root(900)).toBe(30);
    expect(holesOf(S.copy)).toEqual(['H', '34', '900', '30', '30']);
  });
  it('les pointes: 8 / 12 dipped 6, 3, 9 → 4, 2, 6; the cone 4,8 / 7,2 at 2,4 → 1,6; the predictions; the copy', () => {
    const S = place('pointes').set;
    expect(S.dips.map((t) => trace(S.pyr.a, S.pyr.h, t))).toEqual([4, 2, 6]);
    expect((S.pyr.a / 4) ** 2).toBe(4);
    expect((S.pyr.a / 2) ** 2).toBe(16);
    expect(near(trace(S.cone.r, S.cone.h, S.cone.t), 1.6)).toBe(true);
    for (const p of S.predict) expect(near(trace(p.a, p.h, p.t), p.right)).toBe(true);
    expect(trace(8, 12, 3)).toBe(S.want);
    expect(near(trace(POINTES.copy.a, POINTES.copy.h, POINTES.copy.t), 4)).toBe(true);
    expect(holesOf(S.copy)).toEqual(['carré', '1/3', '4']);
  });
  it('l’affiche: AM 8, AN 6 → MN 10; N at E √128, DCFE √164; drawn [MN] ≈ 4,2; the copy', () => {
    const S = place('totem').set;
    expect(TOTEM).toMatchObject({ AB: 14, AD: 10, AE: 8, am: 8, an: 6 });
    expect(root(S.am ** 2 + S.an ** 2)).toBe(10);
    expect(S.am ** 2 + S.an ** 2).toBe(100);
    expect(Math.round(Math.sqrt(8 ** 2 + 8 ** 2) * 10) / 10).toBe(11.3);
    expect(Math.round(Math.sqrt(10 ** 2 + 8 ** 2) * 10) / 10).toBe(12.8);
    // the drawn [MN]: M at 8 × 0,5 along 45°, N at 6 up
    const dx = 8 * 0.5 * Math.SQRT1_2;
    const dy = 6 - 8 * 0.5 * Math.SQRT1_2;
    expect(Math.round(Math.hypot(dx, dy) * 10) / 10).toBe(4.2);
    expect(holesOf(S.copy)).toEqual(['rectangle', '100', '10', '14']);
  });
  it('the windows, the check-up and the last round are right', () => {
    // the windows' exams
    expect(root(29 * 29 - 20 * 20)).toBe(21);
    expect(12 * (6 / 18)).toBe(4);
    // the check-up
    expect(18 / 2).toBe(9);
    expect(10 * 0.3).toBe(3);
    expect(root(9 * 9 + 12 * 12)).toBe(15);
    // the last round
    expect(root(26 * 26 - 10 * 10)).toBe(24);
    expect(16 * (3 / 4)).toBe(12);
    expect(7 * (2 / 7)).toBe(2);
    expect(STORY.rush.sort.map((n) => right(n.choices)[0])).toEqual([
      'un rectangle',
      'un rectangle',
      'un disque',
      'un carré, réduction de la base',
    ]);
    expect(BAC.cube).toBe(4);
    expect(POINTES.want).toBe(2);
  });
  it('every question has ONE right answer and two wrong ones, each with its reason, never the right one among them', () => {
    for (const q of [...STORY.check.questions, ...STORY.rush.questions]) {
      expect(q.wrong, q.q).toHaveLength(2);
      for (const [t, why] of q.wrong) {
        expect(t, q.q).not.toBe(q.right);
        expect(why.length, q.q).toBeGreaterThan(10);
      }
    }
    for (const p of STORY.places)
      for (const [k, v] of Object.entries(p.set))
        if (Array.isArray(v) && v[0]?.text) {
          expect(
            v.filter((c) => c.right),
            `${p.id}.${k}`,
          ).toHaveLength(1);
          const r = v.find((c) => c.right).text;
          for (const c of v.filter((x) => !x.right)) {
            expect(c.text).not.toBe(r);
            expect(c.why?.length ?? 0, `${p.id}.${k}: ${c.text}`).toBeGreaterThan(10);
          }
        }
  });
  it('no copy line prints the answer of another hole', () => {
    const copies = [STORY.hook.problem, ...STORY.places.map((p) => p.set.copy)];
    expect(copies).toHaveLength(5);
    for (const c of copies) {
      const holes = holesOf(c).filter((h) => /^[\d,−]+$/.test(h) && h.length > 1);
      for (const [i, l] of c.lines.entries()) {
        const printed = l.replace(/\[\[[^\]]*\]\]/g, ' ').replace(/\\,|\s|\{,\}/g, (m) => (m === '{,}' ? ',' : ''));
        for (const h of holes)
          if (!holesOf({ lines: [l] }).includes(h))
            expect(printed.includes(h), `line ${i} « ${l} » prints ${h}`).toBe(false);
      }
    }
  });
  it('« grand cercle » is said from place 2 on, « fuyante » from place 4 on', () => {
    const before = (key) => {
      const t = [STORY.hello, STORY.hook, STORY.check.intro, STORY.check.questions];
      const order = ['bac', 'email', 'pointes', 'totem'];
      for (const id of order.slice(0, order.indexOf(key))) t.push(place(id).set, STORY.talk[id]);
      const texts = [];
      const walk = (v) => {
        if (typeof v === 'string') texts.push(v);
        else if (typeof v === 'function') texts.push(String(v(2, 3, 4)));
        else if (v && typeof v === 'object') Object.values(v).forEach(walk);
      };
      walk(t);
      return texts.join(' ').toLowerCase();
    };
    expect(before('email')).not.toMatch(/grand cercle/);
    expect(before('totem')).not.toMatch(/fuyante/);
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
  // the design's rule D12: a pair of two numbers ≥ 10 the story plays never stands on one line of the bank or of the
  // chapter's other stories
  const pairs = [
    [15, 25],
    [25, 10],
    [10, 15],
    [10, 16],
    [100, 36],
    [100, 75],
    [100, 96],
    [12.5, 12],
    [34, 16],
    [34, 30],
    [900, 30],
    [1156, 256],
    [14, 10],
    [14, 12.8],
    [14, 11.3],
    [128, 11.3],
    [164, 12.8],
    [12, 18],
    [100, 10],
    [26, 24],
    [16, 12],
  ].filter((p) => p.every((n) => Math.abs(n) >= 10));
  it('compares with the chapter’s other stories only', () => {
    for (const s of stories) expect(s.file).toMatch(/representer-l-espace\//);
  });
  it('no pair of the world (both numbers ≥ 10) stands on one line of another story or of the bank', () => {
    expect(pairs.length).toBeGreaterThanOrEqual(20);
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
  it('every fixed sentence is voiced, read aloud without a formula sign or a written unit', () => {
    expect(lines.length).toBeGreaterThan(60);
    for (const [id, l] of lines) {
      expect(l.say, id).toBeTruthy();
      expect(l.say, id).not.toMatch(/[$\\{}=<>+×÷−€&_;²³^/[\]]|TODO|undefined|\d-\d/);
      expect(l.say, id).not.toMatch(/\d\s?(cm|m)(?![\p{L}])/u);
      expect(l.say, id).not.toMatch(/(?<![\p{L}])(OHM|OH|HM|OM|MN|AB|AD|AE|SH|DCFE|ADHE)(?![\p{L}])/u);
      expect(l.screen, id).toBeTruthy();
    }
  });
  it('a unit, a point and a formula are read the way they are said', () => {
    expect(unitsSpoken('2 cm et 7,5 cm')).toBe('2 centimètres et 7,5 centimètres');
    expect(unitsSpoken('1 cm de plus')).toBe('1 centimètre de plus');
    // never `\b` after a unit: « cm » before a letter with an accent is still a word's end
    expect(unitsSpoken('4 cm²')).toBe('4 centimètres carrés');
    expect(unitsSpoken('4 cmé')).toBe('4 cmé');
    expect(pointsSpoken('OHM est rectangle en H')).toBe('O H M est rectangle en H');
    expect(pointsSpoken('[MN] et [MM’]')).toBe('le segment M N et le segment M M prime');
    expect(pointsSpoken('la trace MNN’M’')).toBe('la trace M N N prime M prime');
    expect(pointsSpoken('AVANT, TA, Mme, C’est, Oui')).toBe('AVANT, TA, Mme, C’est, Oui');
    expect(spoken('$r^2 = R^2 - OH^2$')).toBe('r au carré égale R au carré moins O H au carré');
    expect(spoken('$k = \\dfrac{SH’}{SH}$')).toBe('k égale S H prime sur S H');
    expect(spoken('$15 \\times 0{,}4 = 6$ : un carré de $6$ cm')).toBe(
      '15 fois 0,4 égale 6: un carré de 6 centimètres',
    );
    expect(spoken('$\\sqrt{128}$, environ $11{,}3$ cm')).toBe('racine de 128, environ 11,3 centimètres');
  });
});
