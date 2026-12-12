// The story of « La place aux jets d’eau »: playable by kit2d, its numbers re-computed by an oracle of its own, its
// windows in order, its copies' holes, its numbers its own in the chapter, its voice clean.
import { describe, expect, it } from 'vitest';
import { readBank, storiesOf } from '../../../../../../common/gameworld/kit/authoring/test/bank';
import { holesOf } from '../../../../../../common/gameworld/kit2d/copy';
import { storyErrors } from '../../../../../../common/gameworld/kit2d/world2d';
import { ARCH, CARDS, CARPET, FEET, PREDICT3, STORY, UMB3 } from './story';
import { spoken } from './voice';

const ID = 'equation-produit-nul';
// the opening question, written once here: h = 9 − (x − 2)² = (5 − x)(x + 1), its top 9 m above 2
const HOOK = {
  f: [
    [-1, 5, 'n'],
    [1, 1, 'x'],
  ],
  top: { x: 2, h: 9 },
};
const place = (id) => STORY.places.find((p) => p.id === id);
const right = (list) => list.filter((c) => c.right).map((c) => c.text);

// ── an oracle of its own: polynomials as [c0, c1, c2], never the world's functions ──
const mul = (p, q) => {
  const out = Array(p.length + q.length - 1).fill(0);
  p.forEach((a, i) => q.forEach((b, j) => (out[i + j] += a * b)));
  return out;
};
const add = (p, q) => Array.from({ length: Math.max(p.length, q.length) }, (_, i) => (p[i] ?? 0) + (q[i] ?? 0));
const neg = (p) => p.map((c) => -c);
const at = (p, x) => p.reduce((s, c, i) => s + c * x ** i, 0);
/** A factor [a, b] → the polynomial b + a·x; a product of factors developed. */
const prodOf = (fs) => fs.reduce((p, [a, b]) => mul(p, [b, a]), [1]);
/** The values of x on a lattice of 0,05 from −20 to 20 where the polynomial is 0. */
const zerosOf = (p) => {
  const out = [];
  for (let i = -400; i <= 400; i++) if (Math.abs(at(p, i / 20)) < 1e-9) out.push(i / 20 + 0);
  return out;
};
/** The highest value over −8 … 8, sampled every centimetre. */
const topOf = (p) => {
  let best = -Infinity;
  for (let i = -800; i <= 800; i++) best = Math.max(best, at(p, i / 100));
  return Math.round(best * 1e6) / 1e6;
};
/** A card's terms [[sign, pieces, side]] → its polynomial (left − right). */
const cardPoly = (spec) =>
  spec.terms.reduce(
    (q, [sign, pieces, side = 'L']) => {
      const p = pieces.reduce(
        (m, x) => mul(m, typeof x === 'number' ? [x] : Array.isArray(x) ? [x[1], x[0]] : [0, 1]),
        [sign * (side === 'R' ? -1 : 1)],
      );
      return add(q, p);
    },
    [0],
  );
const close = (p, q) => add(p, neg(q)).every((c) => Math.abs(c) < 1e-9);

describe('the story', () => {
  it('holds everything a kit2d world needs', () => {
    expect(storyErrors(STORY)).toEqual([]);
  });
  it('three places, three windows in the order of the pack’s coach', () => {
    expect(STORY.places.map((p) => p.id)).toEqual(['tapis', 'arche', 'grandjet']);
    expect(STORY.places.map((p) => p.module)).toEqual([1, 2, 3]);
    expect(Object.keys(STORY.windows)).toEqual(['produit-nul', 'resoudre', 'factoriser']);
    expect(STORY.places.map((p) => p.key)).toEqual(['produit-nul', 'resoudre', 'factoriser']);
    for (const p of STORY.places) expect(p.name.length, p.name).toBeLessThanOrEqual(16);
    for (const w of Object.values(STORY.windows))
      expect(['produit-nul', 'resoudre', 'factoriser']).toContain(w.lab.kind);
  });

  it('the opening question: 9 − (x − 2)² = (5 − x)(x + 1); the bucket at 5 m; proved by the copy', () => {
    const p = add([9], neg(mul([-2, 1], [-2, 1])));
    expect(close(p, prodOf(HOOK.f))).toBe(true);
    expect(zerosOf(p)).toEqual([-1, 5]);
    expect(topOf(p)).toBe(9);
    expect(at(p, 2)).toBe(HOOK.top.h);
    expect(STORY.hook.right).toBe('5');
    expect(holesOf(STORY.hook.problem)).toEqual(['3', 'change les signes', '5', '-1', '5', '1', 'gauche']);
    // a = 3: 3² = 9; 3 − (x − 2) = 5 − x
    expect(close(add([3], neg([-2, 1])), [5, -1])).toBe(true);
  });

  it('the carpet: 12 jets from two pairs, the lid’s 5 rows, Hugo’s 6 jets; the copy', () => {
    const S = place('tapis').set;
    expect(S.carpet).toEqual(CARPET);
    // every way to make 12 on a 6 × 8 carpet: more than one, so 12 does not tell the rows
    const twelve = [];
    for (let r = 1; r <= 6; r++) for (let c = 1; c <= 8; c++) if (r * c === 12) twelve.push([r, c]);
    expect(twelve).toEqual([
      [2, 6],
      [3, 4],
      [4, 3],
      [6, 2],
    ]);
    // 6 jets with another number of rows than 6
    const six = [];
    for (let r = 1; r <= 6; r++) for (let c = 1; c <= 8; c++) if (r * c === 6 && r !== 6) six.push(r);
    expect(six.length).toBeGreaterThan(0);
    // the pause: 6 valves, fewer than 8 switches
    expect(Math.min(6, 8)).toBe(6);
    expect(6 * 8 * 0).toBe(0);
    expect(right(S.lidZero)).toEqual(['On ne peut pas savoir']);
    expect(holesOf(S.copy)).toEqual(['0', 'aucune', '0', '8', '0', '-8', '0', '0']);
    expect([7 - 7, 7 + 1, -1 - 7, -1 + 1]).toEqual([0, 8, -8, 0]);
  });

  it('the arches: feet and tops re-computed; every arch opens upward and fits the scene', () => {
    const feet = (f) => zerosOf(prodOf(f));
    expect(feet(ARCH.one)).toEqual([-1, 3]);
    expect(topOf(prodOf(ARCH.one))).toBe(4);
    expect(feet(ARCH.two)).toEqual([-4, 2]);
    expect(topOf(prodOf(ARCH.two))).toBe(9);
    expect(feet(ARCH.twoB)).toEqual([1, 6]);
    expect(topOf(prodOf(ARCH.twoB))).toBe(6.25);
    expect(feet(ARCH.three)).toEqual([1, 4]);
    expect(topOf(prodOf(ARCH.three))).toBe(4.5);
    expect(ARCH.more.map((m) => feet(m.f))).toEqual([
      [-1, 2.5],
      [-2, 1],
      [2, 5],
    ]);
    expect(
      feet([
        [1, 3],
        [-1, 2],
      ]),
    ).toEqual(ARCH.reverse.feet);
    expect(feet(ARCH.mate.f)).toEqual([-3, 1]);
    // Hugo's 3 copies the sign of + 3; his 1 is right
    expect(at(prodOf(ARCH.mate.f), 3)).not.toBe(0);
    expect(at(prodOf(ARCH.mate.f), 1)).toBe(0);
    // the trap: x + 1 = 5 and 3 − x = 5 give 4 and −2, where the arch is at −5; its top is 4 < 5
    for (const x of ARCH.trap.lamps) expect(at(prodOf(ARCH.one), x)).toBe(-5);
    expect(topOf(prodOf(ARCH.one))).toBeLessThan(ARCH.trap.level);
    for (const f of [ARCH.one, ARCH.two, ARCH.twoB, ARCH.three, ...ARCH.more.map((m) => m.f), ARCH.mate.f, HOOK.f]) {
      const p = prodOf(f);
      expect(p[2]).toBeLessThan(0); // opens upward between its feet
      for (const x of zerosOf(p)) expect(Number.isInteger(x * 2) && x >= -8 && x <= 8).toBe(true);
      expect(topOf(p)).toBeLessThanOrEqual(11.6);
    }
    const S = place('arche').set;
    expect(holesOf(S.copy)).toEqual(['l’un au moins de ses facteurs', '-1', '2', '3']);
    expect(
      zerosOf(
        prodOf([
          [3, 3],
          [-1, 2],
        ]),
      ),
    ).toEqual([-1, 2]);
  });

  it('the great jet: every card factorises to its feet; the predictions; the drop; the copy', () => {
    for (const [id, spec] of Object.entries(CARDS)) expect(zerosOf(cardPoly(spec)), id).toEqual(FEET[id]);
    // the factorised forms the place accepts
    expect(close(cardPoly(CARDS.five), mul([0, 1], [5, -1]))).toBe(true);
    expect(close(cardPoly(CARDS.six), mul([0, 2], [3, -2]))).toBe(true);
    expect(close(cardPoly(CARDS.umb), mul([2, -1], [2, 1]))).toBe(true);
    expect(close(cardPoly(CARDS.umb3), mul([UMB3[0], -1], [UMB3[1], 1]))).toBe(true);
    expect(close(cardPoly(CARDS.ten), mul([0, 2], [5, -2]))).toBe(true);
    expect(close(cardPoly(CARDS.nine), mul([3, -2], [3, 2]))).toBe(true);
    // x² = 2x: two solutions, 0 and 2 — divided by x, one is lost
    expect(zerosOf(cardPoly(CARDS.hugo))).toEqual([0, 2]);
    // the drop: 12t − 5t² is 0 at 0 and 2,4 s; its top 7,2 m at 1,2 s
    const drop = cardPoly(CARDS.drop);
    expect(zerosOf(drop)).toEqual([0, 2.4]);
    expect(Math.round(at(drop, 1.2) * 1000) / 1000).toBe(7.2);
    expect(topOf(drop)).toBe(7.2);
    // 10x − 4x² falls nearer than 5x − x²
    expect(FEET.ten[1]).toBeLessThan(FEET.five[1]);
    // the predictions: their label developed equals their product; their feet
    expect(PREDICT3.map((c) => zerosOf(prodOf(c.f)))).toEqual([
      [3, 5],
      [3.5, 6.5],
      [0, 1.5],
    ]);
    expect(close(prodOf(PREDICT3[0].f), add([1], neg(mul([-4, 1], [-4, 1]))))).toBe(true);
    expect(close(prodOf(PREDICT3[1].f), add([2.25], neg(mul([-5, 1], [-5, 1]))))).toBe(true);
    expect(close(prodOf(PREDICT3[2].f), [0, 6, -4])).toBe(true);
    expect(at(cardPoly(CARDS.ten), 6)).toBe(60 - 144);
    // every jet drawn fits the scene (Hugo's card is an equation: its water is 2x − x², checked here)
    expect(topOf([0, 2, -1])).toBe(1);
    for (const c of [
      ...Object.entries(CARDS)
        .filter(([id]) => id !== 'hugo')
        .map(([, c]) => c),
      ...PREDICT3.map((p) => ({ f: p.f })),
    ]) {
      const p = c.f ? prodOf(c.f) : cardPoly(c);
      expect(topOf(p)).toBeLessThanOrEqual(11.6);
    }
    const S = place('grandjet').set;
    expect(holesOf(S.copy)).toEqual(['9', '0', '4,5', '4,5']);
    expect(zerosOf([0, 9, -2])).toEqual([0, 4.5]);
  });

  it('the windows’ examples, the tests’ questions and the sort are right', () => {
    expect((7 - 7) * (7 + 1)).toBe(0);
    expect(
      zerosOf(
        prodOf([
          [1, 4],
          [-1, 2],
        ]),
      ),
    ).toEqual([-4, 2]);
    expect(
      zerosOf(
        prodOf([
          [2, -2],
          [-1, 4],
        ]),
      ),
    ).toEqual([1, 4]);
    expect(zerosOf([0, 5, -1])).toEqual([0, 5]);
    expect(zerosOf([-49, 0, 1])).toEqual([-7, 7]);
    // check-up
    expect([-5 + 5, 2 * 4 - 8, -3 * -2]).toEqual([0, 0, 6]);
    expect(close(mul([4], [3, 1]), [12, 4])).toBe(true);
    expect(close(mul([-5, 1], [5, 1]), [-25, 0, 1])).toBe(true);
    // the last round
    expect(
      zerosOf(
        prodOf([
          [1, -7],
          [1, 3],
        ]),
      ),
    ).toEqual([-3, 7]);
    expect(
      zerosOf(
        prodOf([
          [2, -9],
          [1, 4],
        ]),
      ),
    ).toEqual([-4, 4.5]);
    expect(zerosOf([0, -10, 1])).toEqual([0, 10]);
    expect(zerosOf([-36, 0, 1])).toEqual([-6, 6]);
    expect(zerosOf(add(mul([-1, 1], [-1, 1]), [-16]))).toEqual([-3, 5]);
    expect(36 ** 2 - 36).toBe(1260);
    expect(
      zerosOf(
        prodOf([
          [2, -6],
          [1, 4],
        ]),
      ),
    ).toEqual([-4, 3]);
    expect(zerosOf([0, -13, 1])).toEqual([0, 13]);
    expect(
      zerosOf(
        prodOf([
          [3, 0],
          [1, 7],
        ]),
      ),
    ).toEqual([-7, 0]);
    expect(zerosOf(add(mul([2, 1], [2, 1]), [-36]))).toEqual([-8, 4]);
  });

  it('every question has ONE right answer and two wrong ones, each with its reason; a reason never gives the answer', () => {
    for (const q of [...STORY.check.questions, ...STORY.rush.questions]) {
      expect(q.wrong, q.q).toHaveLength(2);
      for (const [t, why] of q.wrong) {
        expect(t, q.q).not.toBe(q.right);
        expect(why.length, q.q).toBeGreaterThan(10);
        expect(why, q.q).not.toContain(q.right);
      }
    }
    for (const p of STORY.places)
      for (const [k, v] of Object.entries(p.set))
        if (Array.isArray(v) && v[0]?.text) {
          expect(
            v.filter((c) => c.right),
            `${p.id}.${k}`,
          ).toHaveLength(1);
          for (const c of v.filter((x) => !x.right)) expect(c.why, `${p.id}.${k}`).toBeTruthy();
        }
    for (const s of STORY.rush.sort) expect(s.choices.filter((c) => c.right)).toHaveLength(1);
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

  it('its numbers are the chapter’s own: no program of the lesson written in the bank or in a story of the unit', () => {
    const bank = readBank(ID);
    const stories = storiesOf({ exceptId: ID });
    expect(stories.length).toBeGreaterThan(0);
    for (const st of stories) expect(st.file).toMatch(/resoudre-des-equations\//);
    // the feet are small numbers (−8 … 8) that stand together on many lines of any lesson: what must not repeat is a
    // PROGRAM — its product written the same way (« (x + 1)(3 - x) »), spaces and minus signs aside
    const norm = (t) => t.replace(/−/g, '-').replace(/\\left|\\right|\s/g, '');
    const texts = [...bank.sheets.map((b) => norm(b.text)), ...stories.map((st) => norm(st.text))];
    const fx = ([a, b, lead]) => {
      const ax = `${Math.abs(a) === 1 ? '' : Math.abs(a)}x`;
      if (lead === 'n') return `${b}${a < 0 ? '-' : '+'}${ax}`;
      return `${a < 0 ? '-' : ''}${ax}${b < 0 ? '-' : '+'}${Math.abs(b)}`;
    };
    const prods = [HOOK.f, ARCH.one, ARCH.two, ARCH.twoB, ARCH.three, ...ARCH.more.map((m) => m.f), ARCH.mate.f].map(
      (f) => f.map((g) => `(${fx(g)})`).join(''),
    );
    const labels = [
      '5x-x^2',
      '6x-4x^2',
      '4-(x+3)^2',
      '10x-4x^2',
      '12t-5t^2',
      '9-4x^2',
      '9x-2x^2',
      '(3x+3)(2-x)',
      '(x-7)(x+1)',
    ];
    expect(prods).toContain('(x+1)(3-x)');
    for (const p of [...prods, ...labels]) expect(texts.filter((t) => t.includes(p)).length, p).toBe(0);
    // no two arches of the lesson share their feet
    const feet = [HOOK.f, ARCH.one, ARCH.two, ARCH.twoB, ARCH.three, ...ARCH.more.map((m) => m.f), ARCH.mate.f]
      .map((f) => zerosOf(prodOf(f)).join(';'))
      .concat(['umb3', 'nine', 'drop', 'ten', 'six', 'five'].map((id) => FEET[id].join(';')));
    expect(new Set(feet).size).toBe(feet.length);
  });
});

describe('the voice', () => {
  const lines = Object.entries(STORY.voice.lines);
  it('every fixed sentence is voiced, read aloud without a formula sign', () => {
    expect(lines.length).toBeGreaterThan(60);
    for (const [id, l] of lines) {
      expect(l.say, id).toBeTruthy();
      expect(l.say, id).not.toMatch(/[$\\{}=<>+×÷−€&_;²^☐]|TODO|undefined|\d-\d|\bMme\b/);
      expect(l.screen, id).toBeTruthy();
    }
  });
  it('a formula is read the way it is said', () => {
    expect(spoken('$h = (x + 1)(3 - x)$')).toBe('h est égal à ixe plus 1, le tout multiplié par 3 moins ixe');
    for (const [id, l] of lines) expect(l.say, id).not.toMatch(/fin de parenthèse/);
    expect(spoken('$5x - x^2$')).toBe('5 ixe moins ixe au carré');
    expect(spoken('chez Mme Rocher')).toBe('chez Madame Rocher');
  });
});
