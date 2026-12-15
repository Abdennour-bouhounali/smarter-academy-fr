// The story of « La savonnerie »: playable by kit2d, its numbers re-computed by an oracle of its own — areas by COUNTING
// the unit squares of a millimetre grid under the enlarged figure (never the rule k²), volumes by counting the
// millimetre cubes of the enlarged box (never k³), angles from the enlarged corners' coordinates —, its windows in
// order, its numbers apart from every other story and from the bank, its voice clean.
import { describe, expect, it } from 'vitest';
import { collisions, readBank, storiesOf } from '../../../../../../common/gameworld/kit/authoring/test/bank';
import { holesOf } from '../../../../../../common/gameworld/kit2d/copy';
import { storyErrors } from '../../../../../../common/gameworld/kit2d/world2d';
import { ENSEIGNE_SET, ETIQUETTE_SET, MOULES_SET, STORY } from './story';

/** The opening question's soap, as its problem writes it (this test's own reading). */
const HOOK = { a: 8, b: 7, c: 3, k: 0.5 };
import { spoken } from './voice';

const ID = 'effet-d-une-homothetie';
const place = (id) => STORY.places.find((p) => p.id === id);
const right = (list) => list.filter((c) => c.right).map((c) => c.text);
const r6 = (x) => Math.round(x * 1e6) / 1e6;

// ── the oracle: grids of millimetres ──
/** A length in cm → whole tenths of a millimetre (the story's lengths have at most three decimals in cm). */
const tmm = (cm) => Math.round(cm * 1000);
/** The area (cm²) of a rectangle w × h, enlarged by k from a corner: its corners moved, then its grid counted. */
const rectAreaAfter = (w, h, k) => {
  const [W, Hh] = [tmm(Math.abs(k) * w), tmm(Math.abs(k) * h)];
  return r6((W * Hh) / 1e6);
};
/** The volume (cm³) of a box a × b × c, enlarged by k: its edges moved, then its cubes of 1/100 cm counted. */
const boxVolumeAfter = ([a, b, c], k) => r6((tmm(Math.abs(k) * a) * tmm(Math.abs(k) * b) * tmm(Math.abs(k) * c)) / 1e9);
/** A triangle's area from its corners, by its bounding box minus the three right triangles around it. */
const triArea = ([[ax, ay], [bx, by], [cx, cy]]) => {
  const xs = [ax, bx, cx];
  const ys = [ay, by, cy];
  const box = (Math.max(...xs) - Math.min(...xs)) * (Math.max(...ys) - Math.min(...ys));
  const cut = (p, q) => (Math.abs(q[0] - p[0]) * Math.abs(q[1] - p[1])) / 2;
  const P = [
    [ax, ay],
    [bx, by],
    [cx, cy],
  ];
  return r6(box - cut(P[0], P[1]) - cut(P[1], P[2]) - cut(P[2], P[0]));
};
const deg = (u, v) =>
  r6((Math.acos((u[0] * v[0] + u[1] * v[1]) / (Math.hypot(...u) * Math.hypot(...v))) * 180) / Math.PI);

describe('the story', () => {
  it('holds everything a kit2d world needs', () => {
    expect(storyErrors(STORY)).toEqual([]);
  });
  it('three places, three windows in the order of the pack’s coach', () => {
    expect(STORY.places.map((p) => p.id)).toEqual(['etiquette', 'moules', 'enseigne']);
    expect(STORY.places.map((p) => p.module)).toEqual([1, 2, 3]);
    expect(Object.keys(STORY.windows)).toEqual(['aires', 'volumes', 'nature']);
    expect(STORY.places.map((p) => p.key)).toEqual(['aires', 'volumes', 'nature']);
    for (const p of STORY.places) expect(p.name.length, p.name).toBeLessThanOrEqual(20);
  });
  it('the opening question: the guest soap holds 21 cm³; the wrong answers are the half and the quarter', () => {
    expect(STORY.hook.problem.ask).toContain('$4$ cm sur $3{,}5$ cm sur $1{,}5$ cm');
    expect(STORY.hook.problem.ask).toContain('$8$ cm sur $7$ cm sur $3$ cm');
    const V = boxVolumeAfter([HOOK.a, HOOK.b, HOOK.c], 1);
    expect(V).toBe(168);
    expect(boxVolumeAfter([HOOK.a, HOOK.b, HOOK.c], HOOK.k)).toBe(21);
    expect([HOOK.a * HOOK.k, HOOK.b * HOOK.k, HOOK.c * HOOK.k]).toEqual([4, 3.5, 1.5]);
    expect(STORY.hook.answers.map((a) => a[1])).toEqual(['21 cm³', '84 cm³', '42 cm³']);
    expect([V / 2, V / 4]).toEqual([84, 42]);
    expect(holesOf(STORY.hook.problem)).toEqual(['0,5', '168', '21']);
  });
  it('the label: four copies under × 2, 2,25 under × 1,5 (counted pieces), the ribbon, the lid, the predictions', () => {
    const S = place('etiquette').set;
    const { a, b } = S.label;
    expect(rectAreaAfter(a, b, 1)).toBe(10.56);
    expect(rectAreaAfter(a, b, S.k1)).toBe(42.24);
    // the gabarit × 1,5 is covered by a whole label, two halves and a quarter: their areas, counted
    const mid = rectAreaAfter(a, b, S.k2);
    expect(mid).toBe(23.76);
    expect(
      r6(
        rectAreaAfter(a, b, 1) +
          rectAreaAfter(a / 2, b, 1) +
          rectAreaAfter(a, b / 2, 1) +
          rectAreaAfter(a / 2, b / 2, 1),
      ),
    ).toBe(mid);
    expect(r6(mid / 10.56)).toBe(2.25);
    // Arthur's 15,84 is one and a half labels
    expect(r6(10.56 * 1.5)).toBe(S.arthur);
    expect(r6(S.arthur / 10.56)).toBe(1.5);
    // the ribbon: the perimeters
    expect([r6(2 * (a + b)), r6(2 * (2 * a + 2 * b)), r6(2 * (1.5 * a + 1.5 * b))]).toEqual([13.6, 27.2, 20.4]);
    // the lid's triangle and its image × 2
    const T = S.tri;
    const tri = [
      [0, T.h],
      [T.base, T.h],
      [T.apex, 0],
    ];
    expect(triArea(tri)).toBe(3.9);
    expect(triArea(tri.map(([x, y]) => [2 * x, 2 * y]))).toBe(15.6);
    // the predictions: a rectangle A/2 × 2 cm, enlarged
    expect(S.predict.map((c) => rectAreaAfter(c.A / 2, 2, c.k))).toEqual([34.375, 1.8, 4.896]);
    // the reverse: 66 ÷ 10,56 = 6,25 and the label × 2,5 has 66 cm²
    expect(r6(S.reverse.A2 / S.reverse.A)).toBe(6.25);
    expect(rectAreaAfter(a, b, 2.5)).toBe(66);
    // the stretched label: 8,8 × 2,4, not an enlargement (its height kept)
    expect([S.stretch.a, S.stretch.b]).toEqual([2 * a, b]);
    expect(rectAreaAfter(S.stretch.a, S.stretch.b, 1)).toBe(21.12);
    // the copy: a side 1,6 at k = 2,5; an area 3,2
    expect(holesOf(S.copy)).toEqual(['4', '6,25', '20']);
    expect(r6(2.5 * 1.6)).toBe(4);
    expect(r6(2.5 * 2.5 * 3.2)).toBe(20);
    expect(right(S.dire1)).toHaveLength(1);
  });
  it('the moulds: eight bricks in the mould × 2, 3,375 small moulds in the mould × 1,5, the predictions, the tray', () => {
    const S = place('moules').set;
    const brick = [S.brick.a, S.brick.b, S.brick.c];
    const V0 = boxVolumeAfter(brick, 1);
    expect(V0).toBe(78.75);
    expect(boxVolumeAfter(brick, S.k1)).toBe(630);
    expect(r6(630 / V0)).toBe(8);
    const mid = boxVolumeAfter(brick, S.k2);
    expect(mid).toBe(265.78125);
    expect(Math.round(mid * 10) / 10).toBe(265.8);
    // pouring the small mould: three full pourings, then a part of it
    let poured = 0;
    let n = 0;
    while (poured + V0 <= mid + 1e-9) {
      poured += V0;
      n += 1;
    }
    expect(n).toBe(3);
    expect(r6(n + (mid - poured) / V0)).toBe(3.375);
    // HIS « × 2,25 » fills two thirds
    expect(r6((V0 * 2.25) / mid)).toBe(r6(2 / 3));
    expect(S.predict.map((c) => boxVolumeAfter(c.dims, c.k))).toEqual([281.25, 9, 378]);
    expect(S.predict.map((c) => boxVolumeAfter(c.dims, 1))).toEqual(S.predict.map((c) => c.V));
    expect(boxVolumeAfter(S.reverse.dims, 1)).toBe(S.reverse.V);
    expect(boxVolumeAfter(S.reverse.dims, 1.5)).toBe(S.reverse.V2);
    expect(r6(S.reverse.V2 / S.reverse.V)).toBe(3.375);
    // the flat tray: × 2 in length and width only
    expect(boxVolumeAfter([S.tray.a, S.tray.b, S.tray.c], 1)).toBe(315);
    expect(S.arthur).toBe(315);
    expect(r6(315 / 630)).toBe(0.5);
    expect(holesOf(S.copy)).toEqual(['3,375', '209,25', '2,25']);
    expect(r6(3.375 * 62)).toBe(209.25);
    expect(r6(2.25 * 62)).toBe(139.5);
  });
  it('the sign: the rhombus at −2,4 keeps its angles, its side 9,12; the trapezoid at 1,5; the stretched sign', () => {
    const S = place('enseigne').set;
    const R = S.rhombus;
    const a = (R.angle * Math.PI) / 180;
    const pts = [
      [0, 0],
      [R.side, 0],
      [R.side + R.side * Math.cos(a), R.side * Math.sin(a)],
      [R.side * Math.cos(a), R.side * Math.sin(a)],
    ];
    const img = pts.map(([x, y]) => [R.k * x, R.k * y]);
    const sub = (p, q) => [q[0] - p[0], q[1] - p[1]];
    expect(Math.round(deg(sub(img[0], img[1]), sub(img[0], img[3])))).toBe(64);
    expect(Math.round(deg(sub(img[1], img[0]), sub(img[1], img[2])))).toBe(116);
    expect(r6(Math.hypot(...sub(img[0], img[1])))).toBe(9.12);
    const T = S.trapeze;
    const area = (big, small, h) => r6(((big + small) * h) / 2);
    expect(area(T.big, T.small, T.h)).toBe(6.8);
    expect([T.big * T.k, T.small * T.k, T.h * T.k].map(r6)).toEqual([6.3, 3.9, 3]);
    expect(area(6.3, 3.9, 3)).toBe(15.3);
    expect(r6(15.3 / 6.8)).toBe(2.25);
    // the stretched sign: the slanted corner's angle changes (50° → about 31°)
    const Z = S.stretch;
    const za = (Z.angle * Math.PI) / 180;
    const after = deg([1, 0], [Z.sx * Z.slant * Math.cos(za), Z.slant * Math.sin(za)]);
    expect(Math.round(after)).toBe(31);
    expect(r6(S.arthur.angle * S.arthur.k)).toBe(96);
    expect(holesOf(S.copy)).toEqual(['parallélogramme', '71', '7,8']);
    expect(r6(1.5 * 5.2)).toBe(7.8);
    expect(S.logoTags.filter((t) => t.right)).toHaveLength(4);
    expect(S.panelTags.filter((t) => t.right)).toHaveLength(3);
    for (const t of [...S.logoTags, ...S.panelTags].filter((x) => !x.right)) expect(t.why.length).toBeGreaterThan(20);
  });
  it('the windows’ examples, the tests’ questions and the sort are right', () => {
    expect(r6(4 * 10.56)).toBe(42.24);
    expect(r6(8 * 78.75)).toBe(630);
    expect(r6(2.4 * 3.8)).toBe(9.12);
    expect(r6(1.5 * 1.5)).toBe(2.25);
    expect(r6(6.5 * 3.2)).toBe(20.8);
    expect(r6(2 * (6.5 + 3.2))).toBe(19.4);
    expect(r6(4 * 2.5 * 1.2)).toBe(12);
    expect(r6(4 + 2.5 + 1.2)).toBe(7.7);
    expect([r6(3 * 4.5), r6(9 * 7), r6(2.5 * 2.5 * 6), r6(0.125 * 60)]).toEqual([13.5, 63, 37.5, 7.5]);
    expect(STORY.rush.questions.map((q) => q.right)).toEqual(['13,5 cm', '63 cm²', '37,5 cm²', '7,5 cm³', '40°']);
    expect(STORY.rush.sort.map((n) => right(n.choices)[0])).toEqual([
      'une homothétie',
      'pas une homothétie',
      'une homothétie',
      'pas une homothétie',
    ]);
    expect(Object.values(STORY.windows).map((w) => w.lab.kind)).toEqual(['etiquette', 'moule', 'logiciel']);
    expect(ETIQUETTE_SET.k2).toBe(MOULES_SET.k2);
    expect(ENSEIGNE_SET.rhombus.k).toBe(-2.4);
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
        if (Array.isArray(v) && v[0]?.text && !/Tags$/.test(k))
          expect(
            v.filter((c) => c.right),
            `${p.id}.${k}`,
          ).toHaveLength(1);
  });
  it('every formula of the story is KaTeX: no bare calculation outside the dollars', () => {
    const texts = [];
    const walk = (v) => {
      if (typeof v === 'string') texts.push(v);
      else if (typeof v === 'function') texts.push(String(v(12.5, '1,5')), String(v({ A: 5.5, k: 2.5, V: 18 })));
      else if (v && typeof v === 'object') Object.entries(v).forEach(([k, x]) => k !== 'formula' && walk(x));
    };
    walk({ ...STORY, voice: null });
    for (const t of texts) {
      const plain = t.split(/\$[^$]*\$/).join(' ');
      expect(plain, t).not.toMatch(/\d\s*[=÷]\s*\d|\d\s*×\s*\d|\\[a-z]+/);
      expect(t.split('$').length % 2, t).toBe(1);
      for (const f of t.match(/\$[^$]*\$/g) ?? []) expect(f, t).not.toMatch(/’/);
    }
  });
  it('never the word « faux », no money, no brand', () => {
    const all = JSON.stringify({ ...STORY, voice: null });
    expect(/\bfaux\b|\bfausse\b/i.test(all)).toBe(false);
    expect(/€|euro|prix|\bpay/i.test(all)).toBe(false);
  });
  it('« au carré » and « au cube » are not said in place 1 before window 1, nor « cube » before window 2', () => {
    const say = (talk) => Object.values(talk).filter((t) => typeof t === 'string');
    for (const t of say(STORY.talk.etiquette)) expect(/k\^2|k²|carré|cube/.test(t), t).toBe(false);
    for (const t of say(STORY.talk.moules)) expect(/k\^3|k³|cube/.test(t), t).toBe(false);
  });
});

describe('its numbers stand apart', () => {
  const stories = storiesOf({ exceptId: ID });
  const bank = readBank(ID);
  // the rule D12: a pair of numbers both ≥ 10 of the world must not stand on one line of another story or of the bank
  it('no pair of the world (both numbers ≥ 10) stands on one line of another story or of the bank', () => {
    const pairs = [
      [168, 21],
      [168, 84],
      [168, 42],
      [10.56, 42.24],
      [13.6, 27.2],
      [13.6, 20.4],
      [10.56, 23.76],
      [10.56, 15.84],
      [10.56, 66],
      [10.56, 21.12],
      [78.75, 630],
      [78.75, 265.8],
      [18, 281.25],
      [14, 378],
      [52, 175.5],
      [315, 630],
      [78.75, 315],
      [78.75, 157.5],
      [62, 209.25],
      [62, 139.5],
      [64, 116],
      [64, 96],
      [40, 80],
      [19.4, 20.8],
    ].filter((p) => p.every((n) => Math.abs(n) >= 10));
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
  it('every fixed sentence is voiced, read aloud without a formula sign', () => {
    expect(lines.length).toBeGreaterThan(60);
    for (const [id, l] of lines) {
      expect(l.say, id).toBeTruthy();
      expect(l.say, id).not.toMatch(/[$\\{}=<>+×÷−€&_;²³°^/[\]]|TODO|undefined|\d-\d|\bMme\b/);
      expect(l.screen, id).toBeTruthy();
      expect(l.say.length, id).toBeLessThanOrEqual(400);
    }
  });
  it('a formula, a power and a unit are read the way they are said', () => {
    expect(spoken("$\\mathcal{A}' = k^2 \\times \\mathcal{A}$")).toBe(
      'l’aire de l’image est égal à k au carré fois l’aire',
    );
    expect(spoken("$V' = |k|^3 \\times V$")).toBe('le volume de l’image est égal à k au cube, sans son signe, fois V');
    expect(spoken('$0{,}5^3 \\times 168 = 21$ cm³')).toBe('0,5 au cube fois 168 est égal à 21 centimètres cubes');
    expect(spoken('une aire de 1,5 cm² et 10,56 cm²')).toBe(
      'une aire de 1,5 centimètre carré et 10,56 centimètres carrés',
    );
    expect(spoken('un angle de $64^\\circ$ et 40°')).toBe('un angle de 64 degrés et 40 degrés');
    // a unit letter never inside a word: « cmd », « cm³x »
    expect(spoken('Il a 2 cmd.')).toBe('Il a 2 cmd.');
    expect(spoken('Mme Perrin')).toBe('Madame Perrin');
  });
});
