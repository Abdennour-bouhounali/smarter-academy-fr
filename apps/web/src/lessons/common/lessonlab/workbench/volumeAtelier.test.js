// « L’atelier des volumes »: the numbers in French, the volume of each known solid computed by hand, an object's
// total (full parts added, a hollow taken away), its exact writing with π, a display rounded, the ball beside the cube
// of its radius and inside its cylinder, every situation's data — and the atelier drawn in each view, with its hooks
// and French typography.
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

vi.mock('katex/dist/katex.min.css', () => ({}));
const L = await import('./volumeAtelier');
const { VolumeAtelier } = await import('./tools/VolumeAtelier');
const { typographyErrors } = await import('../../gameworld/kit/authoring/test/suites');

const draw = (state) =>
  renderToString(
    createElement(VolumeAtelier, { state, setState: () => {}, lessonCode: 'volume-boule-et-assemblages' }),
  ).replaceAll('<!-- -->', '');
const PI = Math.PI;
const close = (a, b, eps = 1e-9) => expect(Math.abs(a - b)).toBeLessThan(eps);
const piece = (s, r, h, more = {}) => ({ s, r, h, hole: false, flip: false, ...more });

describe('the numbers in French', () => {
  it('a comma, the tenth by default, thousands set apart', () => {
    expect(L.numText(197.92)).toBe('197,9');
    expect(L.numTex(197.92)).toBe('197{,}9');
    expect(L.numTex(8)).toBe('8');
    expect(L.numTex(4.18879, 2)).toBe('4{,}19');
    expect(L.numText(7238.23, 0)).toBe('7 238');
    expect(L.numTex(2304, 0)).toBe('2\\,304');
  });
  it('an exact number is whole or a number of thirds', () => {
    expect(L.exactTex(36)).toBe('36');
    expect(L.exactTex(32 / 3)).toBe('\\dfrac{32}{3}');
    expect(L.exactTex(686 / 3)).toBe('\\dfrac{686}{3}');
    expect(L.exactVolumeTex({ pi: 36, plain: 0 })).toBe('36\\pi');
    expect(L.exactVolumeTex({ pi: 0, plain: 48 })).toBe('48');
    expect(L.exactVolumeTex({ pi: -18, plain: 144 })).toBe('144 - 18\\pi');
    expect(L.exactVolumeTex({ pi: 18, plain: 144 })).toBe('144 + 18\\pi');
  });
});

describe('the volume of each known solid', () => {
  it('a ball, half a ball, a cylinder, a cone, a box, a pyramid — by hand', () => {
    // 4/3 × 27 = 36 ; half of it ; 9 × 5 ; 9 × 6 ÷ 3 ; 6 × 6 × 4 ; 6 × 6 × 4 ÷ 3
    expect(L.volOf(piece('ball', 3, 6))).toEqual({ k: 36, pi: true });
    expect(L.volOf(piece('half', 3, 3))).toEqual({ k: 18, pi: true });
    expect(L.volOf(piece('cyl', 3, 5))).toEqual({ k: 45, pi: true });
    expect(L.volOf(piece('cone', 3, 6))).toEqual({ k: 18, pi: true });
    expect(L.volOf(piece('box', 3, 4))).toEqual({ k: 144, pi: false });
    expect(L.volOf(piece('pyr', 3, 4))).toEqual({ k: 48, pi: false });
    close(L.valueOf(piece('ball', 3, 6)), (4 / 3) * PI * 27);
    close(L.valueOf(piece('box', 3, 4)), 144);
    // a cone is the third of the cylinder of the same base and height; a half-ball the half of its ball
    for (const [r, h] of [
      [2, 9],
      [5, 6],
      [12, 1],
    ]) {
      close(3 * L.valueOf(piece('cone', r, h)), L.valueOf(piece('cyl', r, h)));
      close(2 * L.valueOf(piece('half', r, r)), L.valueOf(piece('ball', r, 2 * r)));
      close(3 * L.valueOf(piece('pyr', r, h)), L.valueOf(piece('box', r, h)));
    }
  });
  it('each formula is written with its numbers', () => {
    expect(L.formulaTex(piece('ball', 3, 6))).toBe('\\dfrac{4}{3} \\times \\pi \\times 3^3');
    expect(L.formulaTex(piece('cyl', 3, 5))).toBe('\\pi \\times 3^2 \\times 5');
    expect(L.formulaTex(piece('cone', 3, 6))).toBe('\\dfrac{1}{3} \\times \\pi \\times 3^2 \\times 6');
    expect(L.formulaTex(piece('box', 3, 4))).toBe('6 \\times 6 \\times 4');
    expect(Object.keys(L.LAW)).toEqual(['ball', 'half', 'cyl', 'cone', 'box', 'pyr']);
  });
});

describe('an object: its parts, its total', () => {
  it('full parts are added, a hollow is taken away', () => {
    // a cylinder of 45π under a dome of 18π ; the same dome carved out
    const full = [piece('cyl', 3, 5), piece('half', 3, 3)];
    expect(L.totalOf(full)).toMatchObject({ pi: 63, plain: 0 });
    close(L.totalOf(full).value, 63 * PI);
    const carved = [piece('cyl', 3, 5), piece('half', 3, 3, { hole: true })];
    expect(L.totalOf(carved)).toMatchObject({ pi: 27, plain: 0 });
    // a block of 144 carved by a dome of 18π
    const basin = [piece('box', 3, 4), piece('half', 3, 3, { hole: true })];
    expect(L.totalOf(basin)).toMatchObject({ pi: -18, plain: 144 });
    close(L.totalOf(basin).value, 144 - 18 * PI);
  });
  it('the ten situations: their volumes, computed by hand', () => {
    expect(L.SITUATIONS).toHaveLength(10);
    expect(L.SITUATIONS[0].id).toBe('free');
    // by hand, in the order of the wall
    const exact = {
      free: '63\\pi', // 9 × 5 + 18
      ball: '2\\,304\\pi', // 4/3 × 1 728
      bowl: '\\dfrac{686}{3}\\pi', // 2/3 × 343
      cone: '51\\pi', // 9 × 11 ÷ 3 + 18
      silo: '90\\pi', // 9 × 8 + 18
      tower: '176\\pi', // 16 × 9 + 16 × 6 ÷ 3
      house: '\\dfrac{176}{3}', // 4 × 4 × 3 + 4 × 4 × 2 ÷ 3
      capsule: '\\dfrac{140}{3}\\pi', // 4 × 9 + two domes of 16/3
      nut: '100\\pi', // 25 × 6 − 25 × 6 ÷ 3
      basin: '144 - 18\\pi', // 6 × 6 × 4 − 18π
    };
    for (const sit of L.SITUATIONS) {
      const O = L.objectOf(sit, { r: sit.r, h: sit.h });
      expect(L.exactVolumeTex(L.totalOf(O.pieces)), sit.id).toBe(exact[sit.id]);
      expect(L.totalOf(O.pieces).value, sit.id).toBeGreaterThan(0);
      expect(O.pieces.length).toBe(sit.parts.length);
      expect(L.lifeLines(sit, sit.r, sit.h).at(-1)).toContain(`${sit.unit}³`);
    }
    expect(L.SITUATIONS.filter((s) => s.parts.some((p) => p.hole)).map((s) => s.id)).toEqual(['nut', 'basin']);
  });
  it('the second part of a two-part object can be carved or filled; a carved dome is never deeper than its part', () => {
    const silo = L.situationOf('silo');
    expect(L.canCarve(silo)).toBe(true);
    expect(L.canCarve(L.situationOf('capsule'))).toBe(false);
    expect(L.canCarve(L.situationOf('ball'))).toBe(false);
    const carved = L.objectOf(silo, { r: 3, h: 8, hollow: true });
    expect(carved.carved).toBe(true);
    expect(L.totalOf(carved.pieces).pi).toBe(72 - 18);
    const filled = L.objectOf(L.situationOf('nut'), { r: 5, h: 6, hollow: false });
    expect(L.totalOf(filled.pieces).pi).toBe(150 + 50);
    // a radius of 10 for a height of 4: the dome carved is held back to a radius of 4, and matter is left
    const deep = L.objectOf(silo, { r: 10, h: 4, hollow: true });
    expect(deep.r).toBe(4);
    expect(L.totalOf(deep.pieces).value).toBeGreaterThan(0);
    // every radius and height the steppers allow leaves matter in the two carved objects
    for (const id of ['nut', 'basin'])
      for (let r = L.RADII[0]; r <= L.RADII[1]; r += 1)
        for (let h = L.HEIGHTS[0]; h <= L.HEIGHTS[1]; h += 1)
          expect(L.totalOf(L.objectOf(L.situationOf(id), { r, h }).pieces).value, `${id} ${r} ${h}`).toBeGreaterThan(0);
  });
  it('where a part is: below, above, in the middle, or the hollow', () => {
    const capsule = L.objectOf(L.situationOf('capsule'), { r: 2, h: 9 }).pieces;
    expect(capsule.map((_, i) => L.placeOf(capsule, i))).toEqual(['en bas', 'au milieu', 'en haut']);
    const nut = L.objectOf(L.situationOf('nut'), { r: 5, h: 6 }).pieces;
    expect(nut.map((_, i) => L.placeOf(nut, i))).toEqual(['le solide', 'le creux']);
  });
  it('the pieces are drawn from the ground up, inside the box; a hole opens at the top of the first piece', () => {
    const box = { w: 560, h: 270 };
    for (const sit of L.SITUATIONS) {
      const { spots } = L.placePieces(L.objectOf(sit, { r: sit.r, h: sit.h }).pieces, { ...box, gap: 36 });
      for (const s of spots) {
        expect(s.x - s.w / 2, sit.id).toBeGreaterThanOrEqual(0);
        expect(s.x + s.w / 2, sit.id).toBeLessThanOrEqual(box.w);
        if (!s.p.hole) expect(s.y - s.t, sit.id).toBeGreaterThanOrEqual(0);
        expect(s.y, sit.id).toBeLessThanOrEqual(box.h);
      }
    }
    const { spots } = L.placePieces(L.objectOf(L.situationOf('nut'), { r: 5, h: 6 }).pieces, box);
    close(spots[1].y, spots[0].y - spots[0].t);
  });
});

describe('the ball', () => {
  it('its volume divided by the cube of its radius is always four thirds of π; it fills two thirds of its cylinder', () => {
    for (let r = 1; r <= 12; r += 1) {
      const B = L.ballFacts(r);
      close(B.ball, (4 / 3) * PI * r ** 3);
      close(B.quotient, (4 * PI) / 3);
      close(B.share, 2 / 3);
      expect(B.cube).toBe(r ** 3);
    }
  });
  it('a radius multiplied by 2, by 3: the volume by 8, by 27', () => {
    const one = L.ballFacts(3);
    expect(L.ballFacts(3, 2)).toMatchObject({ r: 6, k: 288, grown: 8 });
    expect(L.ballFacts(3, 3)).toMatchObject({ r: 9, k: 972, grown: 27 });
    close(L.ballFacts(3, 2).ball, 8 * one.ball);
    close(L.ballFacts(3, 3).ball, 27 * one.ball);
  });
});

describe('a display rounded', () => {
  it('the digit that follows decides', () => {
    // 63π = 197,9203…
    const v = 63 * PI;
    expect(L.roundSteps(v, 0)).toMatchObject({ cut: 197, next: 9, up: true, rounded: 198, lo: 197, hi: 198 });
    expect(L.roundSteps(v, 1)).toMatchObject({ cut: 197.9, next: 2, up: false, rounded: 197.9 });
    expect(L.roundSteps(v, 2)).toMatchObject({ cut: 197.92, next: 0, up: false, rounded: 197.92 });
    // 36π = 113,0973…
    expect(L.roundSteps(36 * PI, 0)).toMatchObject({ next: 0, up: false, rounded: 113 });
    expect(L.roundSteps(36 * PI, 2)).toMatchObject({ cut: 113.09, next: 7, up: true, rounded: 113.1 });
    expect(L.shownTex(36 * PI)).toBe('113{,}097335\\ldots');
    // the rounded value is the nearest one, for every situation and every precision
    for (const sit of L.SITUATIONS)
      for (const d of L.DIGITS) {
        const value = L.totalOf(L.objectOf(sit, { r: sit.r, h: sit.h }).pieces).value;
        expect(L.roundSteps(value, d.id).rounded, `${sit.id} ${d.id}`).toBe(L.round(value, d.id));
      }
  });
});

describe('the words', () => {
  it('no money, no betting; the sentences of the views are French', () => {
    const said = [
      ...L.SITUATIONS.flatMap((s) => [s.name, s.line, ...L.lifeLines(s, s.r, s.h)]),
      ...[1, 2, 3].map((k) => L.viewWords.ball(k)),
      L.viewWords.exact(true),
      L.viewWords.exact(false),
      L.viewWords.parts(1),
      L.viewWords.parts(2),
      L.viewWords.total(false, 1),
      L.viewWords.total(false, 2),
      L.viewWords.total(true, 2),
      ...L.DIGITS.map((d) => d.label),
      ...Object.values(L.SHAPE_NAME),
    ];
    for (const t of said) {
      expect(typographyErrors(t), t).toEqual([]);
      expect(t).not.toMatch(/€|euro|\bprix\b|\bpari\b|\bfaux\b/i);
    }
  });
});

describe('the atelier, drawn', () => {
  it('opens alive on « La boule »: a ball of radius 3 in its cylinder, its volume beside the cube of its radius', () => {
    const html = draw(null);
    expect(html).toContain('data-lab-tool="volume-atelier"');
    expect(html).toContain('data-lab-view="ball"');
    expect((html.match(/data-lab-situation=/g) ?? []).length).toBe(10);
    expect((html.match(/data-lab-tab=/g) ?? []).length).toBe(4);
    expect(html).toContain('data-lab-piece="ball"');
    expect(html).toContain('data-lab-holder');
    expect(html).toContain('data-lab-ball="113.1"');
    expect(html).toContain('data-lab-cube="27"');
    expect(html).toContain('data-lab-quotient="4.19"');
    expect(html).toContain('data-lab-share="0.667"');
    expect(html).toContain('data-lab-grown="1"');
    expect(html).toContain('data-lab-step="radius+"');
    expect(html).toContain('data-lab-chip="times:2"');
  });

  it('« La boule »: a radius doubled multiplies the volume by 8, and the quotient does not move', () => {
    const html = draw({ times: 2 });
    expect(html).toContain('data-lab-ball="904.8"');
    expect(html).toContain('data-lab-cube="216"');
    expect(html).toContain('data-lab-quotient="4.19"');
    expect(html).toContain('data-lab-grown="8"');
  });

  it('« Exact ou arrondi »: π kept, the display, the rounding he chooses', () => {
    const tenth = draw({ view: 'exact', sit: 'silo', r: 3, h: 8, digits: 1 });
    // 90π = 282,7433…
    expect(tenth).toContain('data-lab-screen="282.743339"');
    expect(tenth).toContain('data-lab-result="282.7" data-lab-next="4" data-lab-up="false"');
    const unit = draw({ view: 'exact', sit: 'silo', r: 3, h: 8, digits: 0 });
    expect(unit).toContain('data-lab-result="283" data-lab-next="7" data-lab-up="true"');
    expect(unit).toContain('data-lab-chip="digits:2"');
    expect(unit).toContain('data-lab-piece="cyl"');
    expect(unit).toContain('data-lab-piece="half"');
  });

  it('« Démonter »: one row per part, its name, its place, its volume', () => {
    const html = draw({ view: 'parts', sit: 'capsule', r: 2, h: 9, gap: 36 });
    expect((html.match(/data-lab-part=/g) ?? []).length).toBe(3);
    expect(html).toContain('data-lab-part="cyl" data-lab-place="au milieu" data-lab-value="113.097"');
    expect(html).toContain('data-lab-part="half" data-lab-place="en haut"');
    expect(html).toContain('data-lab-slider="gap"');
    expect(html).toContain('data-lab-gap="36"');
    const nut = draw({ view: 'parts', sit: 'nut', r: 5, h: 6 });
    expect(nut).toContain('data-lab-part="cone" data-lab-place="le creux"');
    expect(nut).toContain('data-lab-piece="cone" data-lab-hole="true"');
  });

  it('« Ajouter, retrancher »: a sum — then the second part turned into a hollow, a difference', () => {
    const sum = draw({ view: 'total', sit: 'silo', r: 3, h: 8 });
    expect(sum).toContain('data-lab-carved="false"');
    expect(sum).toContain('data-lab-result="282.7" data-lab-exact="90\\pi"');
    expect(sum).toContain('Une somme');
    const carved = draw({ view: 'total', sit: 'silo', r: 3, h: 8, hollow: true });
    expect(carved).toContain('data-lab-carved="true"');
    // 72π − 18π = 54π = 169,6…
    expect(carved).toContain('data-lab-result="169.6" data-lab-exact="54\\pi"');
    expect(carved).toContain('Une différence');
    expect(carved).toContain('data-lab-chip="hollow:full"');
    // an object of three parts or of one part offers no hollow
    expect(draw({ view: 'total', sit: 'capsule', r: 2, h: 9 })).not.toContain('data-lab-chip="hollow:');
    expect(draw({ view: 'total', sit: 'ball', r: 12, h: 12 })).toContain('Une seule pièce');
  });

  it('a ball or a bowl has no height to set', () => {
    expect(draw({ sit: 'ball', r: 12, h: 12, view: 'exact' })).not.toContain('data-lab-step="height+"');
    expect(draw({ sit: 'silo', r: 3, h: 8, view: 'exact' })).toContain('data-lab-step="height+"');
  });
});
