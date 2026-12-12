// The story of « La fête foraine »: playable by kit2d, its numbers re-computed by an oracle of its own, its windows in
// order, its words in their place, its numbers apart from the chapter's other stories and from the bank, its voice
// clean.
import { describe, expect, it } from 'vitest';
import { collisions, readBank, storiesOf } from '../../../../../../common/gameworld/kit/authoring/test/bank';
import { holesOf } from '../../../../../../common/gameworld/kit2d/copy';
import { storyErrors } from '../../../../../../common/gameworld/kit2d/world2d';
import { ARCHE, GRUE, ROUE, STORY } from './story';

/** The opening question's little wheel: six nacelles hooked 5,2 m from the hub. */
const HOOK = { r: 5.2, n: 6 };
import { spoken, unitsSpoken } from './voice';

const ID = 'rotation';
// a function of `talk` is called with a number that is also a case (its fields: a lamp, a stand, a sun)
const ARG = Object.assign(new Number(2), { r: 2, a: 3, v: 2, alpha: 4, sens: 'cw', early: true, n: 5, name: 'X' });
const place = (id) => STORY.places.find((p) => p.id === id);
const right = (list) => list.filter((c) => c.right).map((c) => c.text);
// an oracle of its own: a point turned by the matrix of cos / sin, in radians, rounded to the millimetre; angles read
// back with atan2; areas by the cross product; no helper of the world (field.js) is used here
const R3 = (x) => Math.round(x * 1000) / 1000 + 0;
const rad = (deg) => (deg * Math.PI) / 180;
const turn = ([x, y], deg, [cx, cy] = [0, 0]) => [
  R3(cx + (x - cx) * Math.cos(rad(deg)) - (y - cy) * Math.sin(rad(deg))),
  R3(cy + (x - cx) * Math.sin(rad(deg)) + (y - cy) * Math.cos(rad(deg))),
];
const at = (r, deg) => turn([r, 0], deg);
const sgn = (alpha, sens) => (sens === 'ccw' ? alpha : -alpha);
const mod = (a) => ((a % 360) + 360) % 360;
const len = ([x, y], [u, v] = [0, 0]) => Math.hypot(x - u, y - v);
const area = (P) =>
  Math.abs(P.reduce((s, p, i) => s + p[0] * P[(i + 1) % P.length][1] - P[(i + 1) % P.length][0] * p[1], 0)) / 2;

describe('the story', () => {
  it('holds everything a kit2d world needs', () => {
    expect(storyErrors(STORY)).toEqual([]);
  });
  it('three places, three windows in the order of the pack’s coach', () => {
    expect(STORY.places.map((p) => p.id)).toEqual(['roue', 'grue', 'arche']);
    expect(STORY.places.map((p) => p.module)).toEqual([1, 2, 3]);
    expect(Object.keys(STORY.windows)).toEqual(['image-point', 'image-figure', 'conservation']);
    expect(STORY.places.map((p) => p.key)).toEqual(['image-point', 'image-figure', 'conservation']);
    expect(Object.values(STORY.windows).map((w) => w.lab.kind)).toEqual(['roue', 'plaque', 'soleil']);
    for (const p of STORY.places) expect(p.name.length, p.name).toBeLessThanOrEqual(18);
  });
  it('the opening question: 360 ÷ 6 = 60°, an equilateral triangle, the garland 5,2 m; the two wrong answers', () => {
    const N1 = at(HOOK.r, 90);
    const N2 = at(HOOK.r, 90 + 360 / HOOK.n);
    expect(STORY.hook.ask).toContain('six nacelles');
    expect(STORY.hook.ask).toContain('$5{,}2$ m du moyeu');
    expect(360 / HOOK.n).toBe(60);
    expect(R3(len(N1, N2))).toBe(5.2);
    expect(R3(2 * HOOK.r)).toBe(10.4); // the diameter
    expect(R3((2 * Math.PI * HOOK.r) / HOOK.n)).toBe(5.445); // the arc
    expect(STORY.hook.right).toBe('rayon');
    expect(holesOf(STORY.hook.problem)).toEqual(['60', 'la rotation garde les distances', 'équilatéral', '5,2']);
  });
  it('la grande roue: the green nacelle, lamps A and B, the predictions, the photo, the trails, Jules, the copy', () => {
    const S = place('roue').set;
    expect(mod(S.green.from + 2 * S.cran)).toBe(S.green.to);
    // A: 9 m at 60°, 90° ↺ → 150°, the scene (329,7 ; 299) at 18 px a metre about (470, 380)
    const A = at(S.lampA.r, S.lampA.a + sgn(S.lampA.alpha, S.lampA.sens));
    expect(A).toEqual([-7.794, 4.5]);
    expect([R3(470 + 18 * A[0]), R3(380 - 18 * A[1])]).toEqual([329.708, 299]);
    // B: 12 m at 150°, 95° ↻ → 55°, the scene (593,9 ; 203,1)
    expect(mod(S.lampB.a + sgn(S.lampB.alpha, S.lampB.sens))).toBe(55);
    const B = at(S.lampB.r, 55);
    expect([Math.round((470 + 18 * B[0]) * 10) / 10, Math.round((380 - 18 * B[1]) * 10) / 10]).toEqual([593.9, 203.1]);
    // every lamp stays on the wheel (17 m) and inside the scene
    for (const c of [S.lampA, S.lampB, ...S.predict, S.jules]) expect(c.r).toBeLessThan(S.R);
    // the predictions: where they stop, above or below the hub
    const stops = S.predict.map((c) => mod(c.a + sgn(c.alpha, c.sens)));
    expect(stops).toEqual([330, 15, 45, 285]);
    expect(stops.map((a) => (at(1, a)[1] > 0 ? 'haut' : 'bas'))).toEqual(['bas', 'haut', 'haut', 'bas']);
    // the photo: 20° → 315°, i.e. 65° ↻ or 295° ↺
    expect(mod(S.reverse.a - 65)).toBe(S.reverse.to);
    expect(mod(S.reverse.a + 295)).toBe(S.reverse.to);
    // the trap: the same 60°, trails of 13,61 m and 6,81 m (never written)
    expect(Math.round(rad(S.trap.turn) * S.trap.E * 100) / 100).toBe(13.61);
    expect(Math.round(rad(S.trap.turn) * S.trap.F * 100) / 100).toBe(6.81);
    // Jules: G at 180°, the wheel 90° ↺ → 270° (below); his basket at 90° (above)
    expect(mod(S.jules.a + 90)).toBe(270);
    expect(mod(S.jules.a - 90)).toBe(90);
    // the copy: A(12,5 ; 4,5) → A'(−4,5 ; 12,5), OA' = OA
    const Ai = turn(ROUE.copy.A, 90);
    expect(Ai).toEqual([-4.5, 12.5]);
    expect(R3(len(Ai))).toBe(R3(len(ROUE.copy.A)));
    expect(R3(len(ROUE.copy.A))).toBe(13.285);
    expect(holesOf(S.copy)).toEqual(['−4,5', '12,5', '$= OA$', '12,5', 'plus haut']);
  });
  it('le camion-grue: the crate, the stand, the booth, the predictions, the churros, the copy', () => {
    const S = place('grue').set;
    const img = (c) => c.poly.map((p) => turn(p, sgn(c.alpha, c.sens)));
    expect(img(S.crate)).toEqual([
      [1, -2],
      [1, -6],
      [4, -6],
      [6, -4],
      [4, -2],
    ]);
    expect(area(S.crate.poly)).toBe(16);
    expect(img(S.stand)).toEqual([
      [-1, -6],
      [-1, -3],
      [-3, -3],
      [-4, -5],
    ]);
    expect(area(S.stand.poly)).toBe(6.5);
    // the booth, off the nodes
    expect(img(S.booth).map(([x, y]) => [Math.round(x * 100) / 100, Math.round(y * 100) / 100])).toEqual([
      [-4.37, 5.56],
      [-2.87, 2.96],
      [-4.6, 1.96],
      [-6.1, 4.56],
    ]);
    // the counter's corner of the stand: 3,2 m from the turret
    expect(Math.round(len(S.stand.poly[S.stand.pin]) * 10) / 10).toBe(3.2);
    // the predictions: the image of each, inside the car park; the house comes back home
    for (const c of S.predict)
      for (const [x, y] of img(c)) {
        expect(x).toBeGreaterThanOrEqual(-9);
        expect(x).toBeLessThanOrEqual(13);
        expect(y).toBeGreaterThanOrEqual(-8.9);
        expect(y).toBeLessThanOrEqual(6.8);
      }
    expect(img(S.predict[3])).toEqual(S.crate.poly);
    expect(img(S.predict[1])).toEqual(S.predict[1].poly.map(([x, y]) => [-x + 0, -y + 0]));
    // a template laid beside the truck stays in the car park
    for (const c of [S.stand, S.booth, ...S.predict])
      for (const p of c.poly) {
        const q = [p[0] - c.poly[c.pin][0] + c.park[0], p[1] - c.poly[c.pin][1] + c.park[1]];
        expect(q[0], c.name ?? '').toBeLessThanOrEqual(13);
        expect(q[1]).toBeGreaterThanOrEqual(-8.9);
      }
    // the churros: 90° ↻ or 270° ↺, the same place
    expect(img(S.churros)).toEqual(S.churros.poly.map((p) => turn(p, 270)));
    // the copy: B'(2 ; −4), C'(5 ; −4); (AB) horizontal, (A'B') vertical
    const [Ai, Bi, Ci] = [GRUE.copy.A, GRUE.copy.B, GRUE.copy.C].map((p) => turn(p, -90));
    expect([Bi, Ci]).toEqual([
      [2, -4],
      [5, -4],
    ]);
    expect(Ai[0] - Bi[0]).toBe(0);
    expect(holesOf(S.copy)).toEqual(['2', '−4', '5', '−4', 'les images des trois sommets', '90']);
  });
  it('l’arche lumineuse: one ray, the order, the garland, the predictions, the 9 rays, the snack bar, the copy', () => {
    const S = place('arche').set;
    const half = S.base / 2;
    expect(R3(Math.hypot(S.height, half))).toBe(S.side);
    expect(R3(half * S.height)).toBe(S.area);
    expect(R3(S.mid + S.height)).toBe(S.tip);
    expect(Math.round(2 * Math.atan(half / S.height) * (180 / Math.PI))).toBe(S.tipAngle);
    expect(R3(2 * S.side + S.base)).toBe(4.8);
    expect(R3(6 * 4.8)).toBe(28.8);
    expect(R3(6 * S.area)).toBe(6.48);
    // the garland: two tips 60° apart, 2,9 m from O
    expect(R3(len(at(S.tip, 0), at(S.tip, 60)))).toBe(2.9);
    expect(R3(6 * 2.9)).toBe(17.4);
    // the gap between two neighbouring rays' base corners
    expect(R3(len(turn([S.mid, -half], 60), [S.mid, half]))).toBe(0.141);
    // the catalogue
    for (const c of S.predict) {
      expect(R3(Math.hypot(c.height, c.base / 2))).toBe(c.side);
      expect(R3((c.base / 2) * c.height)).toBe(c.area);
    }
    expect(S.predict.map((c) => [360 / c.n, R3(c.n * (2 * c.side + c.base)), R3(c.n * c.area)])).toEqual([
      [72, 12, 1.35],
      [45, 14.4, 1.2],
    ]);
    expect([R3(S.reverse.total / S.reverse.n), 360 / S.reverse.n]).toEqual([0.35, 40]);
    // the snack bar: its ray 4 has sides of 1,6 m, not 1,5 m
    expect(S.buvette.side).not.toBe(S.side);
    // the copy
    expect(holesOf(S.copy)).toEqual(['5,4', '2,4', '90', 'conserve les longueurs, les angles et les aires']);
    expect(R3((ARCHE.copy.AB * ARCHE.copy.BC) / 2)).toBe(5.4);
  });
  it('the check-up, the last round and the sort are right', () => {
    expect(2 * 5).toBe(10);
    expect(mod(-25)).toBe(335);
    expect(180 - 25).toBe(155);
    expect(17 / 2).toBe(8.5);
    expect(85 / 2).toBe(42.5);
    expect(R3(len(at(5, 0), at(5, 90)))).toBe(R3(5 * Math.SQRT2));
    // a square turned 90° about its centre lands on itself
    const sq = [
      [1, 1],
      [-1, 1],
      [-1, -1],
      [1, -1],
    ];
    expect(sq.map((p) => turn(p, 90))).toEqual([sq[1], sq[2], sq[3], sq[0]]);
    expect(right(STORY.rush.sort[0].choices)).toEqual(['image par la rotation']);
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
            expect(c.why.length).toBeGreaterThan(10);
          }
        }
  });
  it('no copy line prints the answer of another hole', () => {
    const copies = [STORY.hook.problem, ...STORY.places.map((p) => p.set.copy)];
    expect(copies).toHaveLength(4);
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
  it('« rotation » and « image » are named after place 1, « conserve » after place 3', () => {
    const texts = (...list) => {
      const out = [];
      const walk = (v) => {
        if (typeof v === 'string') out.push(v);
        else if (typeof v === 'function') out.push(String(v(ARG, 3, 4)));
        else if (v && typeof v === 'object') Object.values(v).forEach(walk);
      };
      list.forEach(walk);
      return out.join(' ').toLowerCase();
    };
    const noCopy = (set) => ({ ...set, copy: null });
    expect(texts(STORY.hello, STORY.hook.ask, STORY.talk.roue, noCopy(place('roue').set))).not.toMatch(
      /rotation|image/,
    );
    expect(
      texts(
        STORY.talk.roue,
        STORY.talk.grue,
        STORY.talk.arche,
        noCopy(place('roue').set),
        noCopy(place('grue').set),
        noCopy(place('arche').set),
      ),
    ).not.toMatch(/conserv/);
  });
  it('every formula of the story is KaTeX: no bare calculation outside the dollars', () => {
    const texts = [];
    const walk = (v) => {
      if (typeof v === 'string') texts.push(v);
      else if (typeof v === 'function') texts.push(String(v(ARG, 3, 4, 5)));
      else if (v && typeof v === 'object') Object.entries(v).forEach(([k, x]) => k !== 'formula' && walk(x));
    };
    walk({ ...STORY, voice: null });
    for (const t of texts) {
      const plain = t.split(/\$[^$]*\$/).join(' ');
      expect(plain, t).not.toMatch(/\d\s*[=×÷]\s*\d|\d\s+[-+]\s+\d|\\[a-z]+|undefined|NaN/);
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
    [12, 150],
    [12, 95],
    [95, 55],
    [13, 75],
    [10, 85],
    [10, 285],
    [11, 315],
    [65, 295],
    [13, 60],
    [12.5, 13.285],
    [17, 30],
    [28.8, 17.4],
    [14.4, 45],
    [12, 72],
    [16, 90],
    [72, 1.35],
    [40, 3.15],
  ].filter((p) => p.every((n) => Math.abs(n) >= 10));
  it('compares with the chapter’s other stories only', () => {
    for (const s of stories) expect(s.file).toMatch(/rotations-et-homotheties\//);
  });
  it('no pair of the world (both numbers ≥ 10) stands on one line of another story or of the bank', () => {
    expect(pairs.length).toBeGreaterThanOrEqual(12);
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
      expect(l.say, id).not.toMatch(/[$\\{}=<>+×÷−€&_;²³^/°↻↺']|TODO|undefined|\d-\d/);
      expect(l.say, id).not.toMatch(/\d\s?(km|m|cm|dm|mm)(?![\p{L}])/u);
      expect(l.screen, id).toBeTruthy();
    }
  });
  it('a unit, a sens and a formula are read the way they are said', () => {
    expect(unitsSpoken('5,2 m du moyeu')).toBe('5,2 mètres du moyeu');
    expect(unitsSpoken('1,08 m² et 1 m')).toBe('1,08 mètre carré et 1 mètre');
    expect(spoken("$\\widehat{MOM'} = 90^\\circ$")).toBe('l’angle M O M prime égale 90 degrés');
    expect(spoken('$65^\\circ$ ↻ ou $295^\\circ$ ↺')).toBe(
      '65 degrés dans le sens des aiguilles d’une montre ou 295 degrés dans le sens inverse des aiguilles d’une montre',
    );
    expect(spoken('de $90^\\circ$ dans le sens des aiguilles d’une montre ↻.')).toBe(
      'de 90 degrés dans le sens des aiguilles d’une montre.',
    );
    expect(spoken("L’angle $\\widehat{AOA'} = 90^\\circ$.")).toBe('L’angle A O A prime égale 90 degrés.');
    expect(spoken("$85^\\circ$. $\\widehat{AOA'}$ mesure…")).toBe('85 degrés. L’angle A O A prime mesure…');
    expect(spoken("$A \\mapsto A'$")).toBe('A a pour image A prime');
    expect(spoken("$\\mathcal{A}' = \\mathcal{A}$")).toBe('l’aire de l’image égale l’aire de la figure');
    expect(spoken("$OM' = OM = 9$ m")).toBe('O M prime égale O M égale 9 mètres');
    expect(spoken('$N_1N_2 = 5{,}2$ m')).toBe('N 1 N 2 égale 5,2 mètres');
    for (const l of Object.values(STORY.voice.lines)) expect(l.say).not.toMatch(/ètres?ètre|mètres? mètre/);
  });
});
