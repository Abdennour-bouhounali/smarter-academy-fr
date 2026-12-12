// The story of « Ombres et lumière »: playable by kit2d, its numbers re-computed by an oracle of its own (each shadow
// from its LIGHT RAY — the line from the lamp through the point, followed to the table, the paper or the drap —,
// never from the rule k × d), its windows in order, its numbers apart from the chapter's other stories and from the
// bank, its voice clean, the words of the lesson never said before their window.
import { describe, expect, it } from 'vitest';
import { collisions, readBank, storiesOf } from '../../../../../../common/gameworld/kit/authoring/test/bank';
import { holesOf } from '../../../../../../common/gameworld/kit2d/copy';
import { storyErrors } from '../../../../../../common/gameworld/kit2d/world2d';
import { HOOK, LABO_SET, SHOW_SET, STORY, TABLE_SET } from './story';
import { spoken } from './voice';

const ID = 'homothetie';
const place = (id) => STORY.places.find((p) => p.id === id);
const right = (list) => list.filter((c) => c.right).map((c) => c.text);
const eq = (a, b) => Math.abs(a - b) < 1e-9;
const r6 = (x) => Math.round(x * 1e6) / 1e6;

// ── the oracle: light rays ──
/** A lamp at height L over the foot (0, 0); a point at (x, y) on a plate at height h: where its ray meets the table. */
const castOnTable = (L, h, [x, y]) => {
  // the ray (0, 0, L) + t × ((x, y, h) − (0, 0, L)) meets z = 0 when L + t (h − L) = 0
  const t = L / (L - h);
  return [r6(t * x), r6(t * y)];
};
/** The enlarger: the negative `above` cm over the lens, the paper `below` cm under it; a point (x, y) of the negative. */
const castThroughLens = (above, below, [x, y]) => {
  // the ray from (x, y, above) through the lens (0, 0, 0) meets z = −below when t = −below ÷ above
  const t = -below / above;
  return [r6(t * x), r6(t * y)];
};
/** The theatre, side view: the lamp at (0, 0), a puppet standing at distance d with height h, the drap at D. */
const castOnDrap = (D, d, h) => r6((h * D) / d);
const dist = ([x, y]) => r6(Math.hypot(x, y));
const polar = (d, a) => [d * Math.cos((a * Math.PI) / 180), d * Math.sin((a * Math.PI) / 180)];

describe('the story', () => {
  it('holds everything a kit2d world needs', () => {
    expect(storyErrors(STORY)).toEqual([]);
  });
  it('three places, three windows in the order of the pack’s coach', () => {
    expect(STORY.places.map((p) => p.id)).toEqual(['table', 'labo', 'spectacle']);
    expect(STORY.places.map((p) => p.module)).toEqual([1, 2, 3]);
    expect(Object.keys(STORY.windows)).toEqual(['rapport-positif', 'rapport-negatif', 'rapport-longueurs']);
    expect(STORY.places.map((p) => p.key)).toEqual(['rapport-positif', 'rapport-negatif', 'rapport-longueurs']);
    for (const p of STORY.places) expect(p.name.length, p.name).toBeLessThanOrEqual(20);
  });
  it('the opening question: the puppet’s shadow, by its rays, is 92 cm; the wrong answers are the slips named', () => {
    const shadow = castOnDrap(HOOK.drap * 100, HOOK.puppet * 100, HOOK.h);
    expect(shadow).toBe(92);
    expect(r6(HOOK.drap / HOOK.puppet)).toBe(4);
    expect(HOOK.h + 4).toBe(27);
    expect(r6(HOOK.h * HOOK.drap)).toBe(147.2);
    expect(STORY.hook.answers.map((a) => a[1])).toEqual(['92 cm', '27 cm', '147,2 cm']);
    expect(STORY.hook.right).toBe('quatre');
    expect(holesOf(STORY.hook.problem)).toEqual(['4', '92', '92', '4']);
  });
  it('the light table: the ratios of the plate, the bird, the hedgehog, the predictions, the star — by the rays', () => {
    const S = place('table').set;
    const k = (h) => r6(castOnTable(S.lamp, h, [1, 0])[0]);
    expect(S.heights.map(k)).toEqual([1.5, 1.75, 2.4, 3]);
    // the bird's corners: their distances, their shadows at 28 cm, the farthest point of the shadow on the scene
    expect(S.bird.map(dist)).toEqual([41, 35, 29, 37]);
    expect(S.bird.map((p) => dist(castOnTable(S.lamp, 28, p)))).toEqual([61.5, 52.5, 43.5, 55.5]);
    expect(S.bird.map((p) => dist(castOnTable(S.lamp, 56, p)))).toEqual([123, 105, 87, 111]);
    // every shadow at 56 cm stays on the table of the scene (4 px a cm, the foot at (260, 520), 960 × 712)
    for (const p of S.bird) {
      const [x, y] = castOnTable(S.lamp, 56, p);
      expect(260 + 4 * x).toBeLessThan(960);
      expect(520 - 4 * y).toBeGreaterThan(0);
    }
    const nose = dist(castOnTable(S.lamp, S.hog.h, polar(S.hog.nose.d, S.hog.nose.a)));
    const tail = dist(castOnTable(S.lamp, S.hog.h, polar(S.hog.tail.d, S.hog.tail.a)));
    expect([nose, tail]).toEqual([27, 69]);
    // Hugo adds the nose's 9 cm to the tail
    expect(S.hog.tail.d + (nose - S.hog.nose.d)).toBe(S.hugo);
    expect(S.predict.map((c) => dist(castOnTable(S.lamp, c.h, polar(c.d, c.a))))).toEqual([36, 49, 51, 40.5]);
    // the reverse: the star's tip whose shadow is the painted one, found by trying every half-centimetre on the ray
    const tips = [];
    for (let d = 0.5; d <= 80; d += 0.5)
      if (eq(dist(castOnTable(S.lamp, S.star.h, polar(d, S.star.a))), S.star.shadow)) tips.push(d);
    expect(tips).toEqual([44]);
    expect(holesOf(S.copy)).toEqual(['$[OA)$', '45,5', '11,2']);
    expect(r6(TABLE_SET.copy.k * TABLE_SET.copy.OA)).toBe(45.5);
    expect(r6(TABLE_SET.copy.k * TABLE_SET.copy.side)).toBe(11.2);
    expect(right(S.dire1)).toHaveLength(1);
  });
  it('the darkroom: the cat’s eye and tail through the lens, the predictions, the print', () => {
    const S = place('labo').set;
    // the negative 4 cm above the lens, the paper 20 cm below: the ratio is −5
    const img = (p) => castThroughLens(4, 20, p);
    expect(img([1, 0])[0]).toBe(S.k);
    expect(img(S.eye)).toEqual([-60, -25]);
    expect(img(S.tail)).toEqual([40, 75]);
    expect([dist(S.eye), dist(img(S.eye)), dist(S.tail), dist(img(S.tail))]).toEqual([13, 65, 17, 85]);
    // on the scene (2 px a mm, the lens at (480, 384)): the eye's image at (360, 434), the tail's at (560, 234)
    const px = ([x, y]) => [480 + 2 * x, 384 - 2 * y];
    expect(px(img(S.eye))).toEqual([360, 434]);
    expect(px(img(S.tail))).toEqual([560, 234]);
    // Hugo's pin: 5 times as far, the same side
    expect(S.hugo).toEqual([-img(S.eye)[0], -img(S.eye)[1]]);
    expect(
      S.predict.map((c) => {
        const p = polar(c.d, c.a);
        // a dial « × n »: the paper n times as far below as the negative is above
        return dist(castThroughLens(4, -4 * c.k, p));
      }),
    ).toEqual([69, 55, 114]);
    // every point of a prediction stays inside the negative (± 18 mm), its image inside the photo (± 90 mm)
    for (const c of S.predict) {
      const [x, y] = polar(c.d, c.a);
      expect(Math.max(Math.abs(x), Math.abs(y))).toBeLessThan(18);
      expect(Math.max(Math.abs(x * c.k), Math.abs(y * c.k))).toBeLessThan(90);
    }
    expect(r6(S.reverse.print / 5)).toBe(14);
    expect(holesOf(S.copy)).toEqual(['de l’autre côté de $O$', '6,9', '5,1']);
    expect(r6(-LABO_SET.copy.k * LABO_SET.copy.OA)).toBe(6.9);
    expect(r6(-LABO_SET.copy.k * LABO_SET.copy.BC)).toBe(5.1);
  });
  it('the theatre: the dragon, the cat, the pinhole box, the predictions, Hugo — by the rays', () => {
    const S = place('spectacle').set;
    expect(castOnDrap(S.dragon.drap, S.dragon.d, S.dragon.h)).toBe(S.dragon.shadow);
    expect(r6(S.dragon.shadow / S.dragon.h)).toBe(3.5);
    expect(r6(S.dragon.drap / S.dragon.d)).toBe(3.5);
    expect(castOnDrap(S.cat.drap, S.cat.d, S.cat.h)).toBe(S.cat.shadow);
    expect(r6(S.cat.shadow / S.cat.h)).toBe(4.5);
    // on the scene: 2,2 px a cm then 2,1 px a cm
    expect(r6(2.2 * S.dragon.drap)).toBe(847);
    expect(r6(2.2 * S.dragon.shadow)).toBe(215.6);
    expect(r6(2.1 * S.cat.drap)).toBe(850.5);
    // the pinhole: the ray from the flame's top through the hole meets the screen behind it, upside down
    const P = S.pinhole;
    // the screen is BEHIND the hole (−9,5 cm): the image comes out negative, upside down
    expect(castOnDrap(-P.screen, P.d, P.candle)).toBe(-3.75);
    expect(r6(-P.screen / P.d)).toBe(-0.25);
    expect(S.predict.map((c) => (c.kind === 'drap' ? r6(c.s / c.h) : r6(-c.screen / c.d)))).toEqual([5.5, 3.25, -0.4]);
    expect(r6(S.reverse.k * S.reverse.h)).toBe(44.8);
    // Hugo measured from the drap: 3,85 − 1,1 = 2,75, then 2,75 ÷ 1,1 = 2,5
    expect(r6((S.hugo.drap - S.hugo.d) / S.hugo.d)).toBe(2.5);
    expect(r6(S.hugo.drap / S.hugo.d)).toBe(3.5);
    expect(holesOf(S.copy)).toEqual(['3', '57', 'Thalès']);
    expect(r6(SHOW_SET.copy.OA2 / SHOW_SET.copy.OA)).toBe(3);
    expect(r6(3 * SHOW_SET.copy.AB)).toBe(57);
  });
  it('the windows’ examples, the tests’ questions and the sort are right', () => {
    expect(r6(1.5 * 18)).toBe(27);
    expect(5 * 13).toBe(65);
    expect(r6(98 / 28)).toBe(3.5);
    // the check-up: 1,6 × 5,5 ; the fourth proportional 6 × 9,1 ÷ 3,5
    expect(r6(1.6 * 5.5)).toBe(8.8);
    expect(r6((6 * 9.1) / 3.5)).toBe(15.6);
    expect(r6(5.5 + 1.6)).toBe(7.1);
    expect(r6(6 + 9.1 - 3.5)).toBe(11.6);
    expect(Math.round(((3.5 * 9.1) / 6) * 10) / 10).toBe(5.3);
    // the last round
    expect(r6(2.5 * 6.2)).toBe(15.5);
    expect(r6(28 / 8)).toBe(3.5);
    expect(r6(-8.5 / 3.4)).toBe(-2.5);
    expect(STORY.rush.questions.map((q) => q.right)).toEqual([
      '15,5 cm',
      '3,5',
      'de l’autre côté de $O$',
      'une réduction',
      '−2,5',
    ]);
    expect(STORY.rush.sort.map((n) => right(n.choices)[0])).toEqual([
      'une homothétie',
      'pas une homothétie',
      'une homothétie',
      'pas une homothétie',
    ]);
    expect(STORY.windows['rapport-positif'].lab.kind).toBe('lampe');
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
      else if (typeof v === 'function')
        texts.push(String(v({ h: 28, d: 15, k: -3, s: 52, screen: 4, kind: 'drap' }, 1.5)));
      else if (v && typeof v === 'object') Object.entries(v).forEach(([k, x]) => k !== 'formula' && walk(x));
    };
    walk({ ...STORY, voice: null });
    for (const t of texts) {
      const plain = t.split(/\$[^$]*\$/).join(' ');
      expect(plain, t).not.toMatch(/\d\s*[=×÷]\s*\d|\\[a-z]+/);
      expect(t.split('$').length % 2, t).toBe(1);
      // a prime is the apostrophe of KaTeX inside a formula, never the typographic one
      for (const f of t.match(/\$[^$]*\$/g) ?? []) expect(f, t).not.toMatch(/’/);
    }
  });
  it('never the word « faux »', () => {
    expect(/\bfaux\b|\bfausse\b/i.test(JSON.stringify({ ...STORY, voice: null }))).toBe(false);
  });
  it('« homothétie » and « rapport » are never said in a place before its window names them', () => {
    // place 1 lives the rule before window 1: its sentences never name it (the copy comes after the window)
    const before = Object.entries(STORY.talk.table)
      .filter(([id]) => id !== 'copy')
      .map(([, t]) => (typeof t === 'function' ? t('du nez', 12) : t));
    for (const t of [
      STORY.hello,
      STORY.hook.ask,
      STORY.hook.after,
      ...before,
      ...STORY.check.questions.map((q) => q.q),
    ])
      expect(/homoth|rapport/i.test(t), t).toBe(false);
    for (const k of ['dire1', 'dire2', 'trapList', 'hugoList'])
      for (const c of place('table').set[k])
        expect(/homoth|rapport/i.test(`${c.text} ${c.why ?? ''}`), c.text).toBe(false);
  });
});

describe('its numbers stand apart', () => {
  const stories = storiesOf({ exceptId: ID });
  const bank = readBank(ID);
  it('compares with the chapter’s other stories only', () => {
    for (const s of stories) expect(s.file).toMatch(/rotations-et-homotheties\//);
  });
  // the rule D12: a pair of numbers both ≥ 10 of the world must not stand on one line of another story or of the bank
  it('no pair of the world (both numbers ≥ 10) stands on one line of another story or of the bank', () => {
    const T = TABLE_SET;
    const L = LABO_SET;
    const S = SHOW_SET;
    const pairs = [
      [HOOK.h, 92],
      [T.lamp, 28],
      [T.lamp, 56],
      [41, 61.5],
      [41, 123],
      [T.hog.nose.d, 27],
      [T.hog.tail.d, 69],
      [T.hog.tail.d, T.hugo],
      [15, 36],
      [28, 49],
      [17, 51],
      [27, 40.5],
      [T.star.shadow, 44],
      [T.copy.OA, 45.5],
      [13, 65],
      [17, 85],
      [23, 69],
      [22, 55],
      [19, 114],
      [L.reverse.print, 14],
      [S.dragon.h, S.dragon.shadow],
      [S.dragon.drap, S.dragon.d],
      [S.cat.h, S.cat.shadow],
      [S.cat.drap, S.cat.d],
      [S.pinhole.d, S.pinhole.candle],
      [64, 352],
      [17, 55.25],
      [27, 10.8],
      [16, 44.8],
      [275, 110],
      [S.copy.AB, 57],
    ].filter((p) => p.every((n) => Math.abs(n) >= 10));
    expect(pairs.length).toBeGreaterThanOrEqual(25);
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
      expect(l.say, id).not.toMatch(/[$\\{}=<>+×÷−€&_;²^/[\]]|TODO|undefined|\d-\d|\bMme\b/);
      expect(l.screen, id).toBeTruthy();
      expect(l.say.length, id).toBeLessThanOrEqual(400);
    }
  });
  it('a formula, a point and a unit are read the way they are said', () => {
    expect(spoken("$OM' = 1{,}5 \\times 18 = 27$ cm")).toBe(
      'O M prime est égal à 1,5 fois 18, est égal à 27 centimètres',
    );
    expect(spoken('sur la demi-droite $[OM)$')).toBe('sur la demi-droite O M');
    expect(spoken("$M' \\in [OM)$")).toBe('M prime appartient à la demi-droite O M');
    expect(spoken('la droite $(OA)$, à 1,6 m')).toBe('la droite O A, à 1,6 mètre');
    expect(spoken("$k = \\dfrac{OA'}{OA}$")).toBe('k est égal à O A prime, divisé par O A');
    expect(spoken('un rapport de $-5$ et 13 mm')).toBe('un rapport de moins 5 et 13 millimètres');
    // a unit letter never inside a word or after an apostrophe: « m’a », « mm » of a word
    expect(spoken('Il m’a dit 2 m.')).toBe('Il m’a dit 2 mètres.');
    expect(spoken('Mme Lefort et M. Kessler')).toBe('Madame Lefort et Monsieur Kessler');
    // two lines the voice's ear refused (2026-12-12): « les droites la droite … », and « M. » read « Monsieur »
    expect(spoken("Ce sont les droites $(AA')$ et $(BB')$ qui se coupent en $O$.")).toBe(
      'Ce sont les droites A A prime et B B prime qui se coupent en O.',
    );
    expect(spoken('Je trace la demi-droite qui part du centre $O$ et passe par $M$.')).toBe(
      'Je trace la demi-droite qui part du centre O et passe par le point M.',
    );
    for (const l of Object.values(STORY.voice.lines)) expect(l.say).not.toMatch(/ètres?ètre|imètres?imètre/);
  });
});
