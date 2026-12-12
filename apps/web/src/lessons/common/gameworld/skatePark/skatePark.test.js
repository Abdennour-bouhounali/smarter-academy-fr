// « L’ouverture du skatepark »: the scene box, the pale decors (A2), the geometry of the places — the bowl's wall on an
// ORTHONORMAL lattice, the laser and the plots, the saw's cuts, the four triangles of the 2 m² deck, the stick swung
// about O, the street's true scale — and the benches of the fiche, re-computed by an oracle of the test's own.
import { describe, expect, it } from 'vitest';
import {
  BOWL,
  DECK,
  DIAMOND,
  FLOOR_Y,
  GRID_Y,
  H,
  LASER,
  PLAN,
  PLOT_XS,
  SEATS,
  SHIFT,
  W,
  ZONE,
  ZOOM,
  atelierDecor,
  bigBowlSvg,
  bowlDecor,
  bowlSvg,
  bringBack,
  bx,
  by,
  countedSquareSvg,
  cutAt,
  deckSvg,
  diagonalOf,
  halvesOf,
  laserAt,
  planSvg,
  plotAt,
  scaleOf,
  shiftLaserAt,
  SHIFT_XS,
  axisHits,
  shiftSvg,
  shiftedOf,
  solutionsOf,
  stickAngle,
  stickEnd,
  sx,
  sy,
  touchesOf,
  triPoints,
  trueFloorSvg,
  turnCorner,
  xOfPx,
  yOfPx,
} from './field';
import { benchOf, solveLines } from './labs';
import { proveBench } from '../../../../test/benchProof';

/** The lightness (0–100) of a #rrggbb colour. PURE. */
const lightness = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  return ((Math.max(r, g, b) + Math.min(r, g, b)) / 2) * 100;
};
/** The oracle's own solutions of x² = a: by trying every hundredth from −10 to 10. */
const oracle = (a) => {
  const out = [];
  for (let i = -1000; i <= 1000; i += 1) if (Math.abs((i / 100) ** 2 - a) < 1e-9) out.push(i / 100);
  return out;
};
const close = (a, b, eps = 1e-6) => Math.abs(a - b) < eps;

describe('skate-park: the scene box and the decors', () => {
  it('one box for every place, pale decors (A2)', () => {
    expect([W, H]).toEqual([960, 712]);
    for (const decor of [bowlDecor(), atelierDecor()]) {
      const fill = decor.match(/<rect width="960" height="712" fill="(#[0-9a-f]{6})"/)[1];
      expect(lightness(fill), fill).toBeGreaterThan(90);
    }
  });
});

describe('skate-park: the small bowl', () => {
  it('the lattice is orthonormal: one metre is the same on both axes', () => {
    expect(bx(1) - bx(0)).toBe(BOWL.k);
    expect(by(0) - by(1)).toBe(BOWL.k);
    expect(FLOOR_Y).toBe(by(0));
    expect(GRID_Y).toBe(by(-0.3));
    for (const x of [-1.6, -0.7, 0, 0.3, 1.2]) {
      expect(close(xOfPx(bx(x)), x)).toBe(true);
      expect(close(yOfPx(by(x * x)), x * x)).toBe(true);
    }
    // the whole bowl and its rim stay in the scene
    expect(bx(BOWL.x0)).toBeGreaterThanOrEqual(0);
    expect(bx(BOWL.x1)).toBeLessThanOrEqual(W);
    expect(by(BOWL.y1)).toBeGreaterThanOrEqual(0);
    expect(by(BOWL.y0)).toBeLessThanOrEqual(H);
  });
  it('the wall drawn is y = x²: every point of its polyline', () => {
    const svg = bowlSvg({});
    const pts = svg.match(/class="sp-wall" points="([^"]+)"/)[1].split(' ');
    expect(pts.length).toBeGreaterThan(100);
    for (const p of pts) {
      const [x, y] = p.split(',').map(Number);
      const m = xOfPx(x);
      expect(Math.abs(y - by(m * m)), p).toBeLessThan(0.2);
    }
  });
  it('solutions and touches agree with the oracle', () => {
    for (const a of [1, 1.69, 0, -0.3, 0.81, -0.2, 2.56, 0.49, 1.21, -0.25, 0.64, 9, 16, 6.25]) {
      expect(solutionsOf(a), `${a}`).toEqual(oracle(a));
    }
    expect(touchesOf(1)).toEqual([-1, 1]);
    expect(touchesOf(0)).toEqual([0]);
    expect(touchesOf(-0.3)).toEqual([]);
    expect(touchesOf(1.21, true)).toEqual([1.1]);
    // within the rim: 1,6² = 2,56 is the highest a plot can serve
    expect(touchesOf(2.56)).toEqual([-1.6, 1.6]);
  });
  it('the laser rides its post by hundredths, a magnet catches its height', () => {
    expect(laserAt(by(1))).toBe(1);
    expect(laserAt(by(1.69) + 3, [1.69])).toBe(1.69);
    expect(laserAt(by(5))).toBe(LASER[1]);
    expect(laserAt(by(-5))).toBe(LASER[0]);
    for (let py = by(LASER[1]); py <= by(LASER[0]); py += 7) {
      const h = laserAt(py);
      expect(close(h * 100, Math.round(h * 100)), `${py}`).toBe(true);
    }
  });
  it('a plot stands on a tenth of the axis, its 33 places from −1,6 to 1,6', () => {
    expect(PLOT_XS).toHaveLength(33);
    expect(PLOT_XS[0]).toBe(-1.6);
    expect(PLOT_XS.at(-1)).toBe(1.6);
    expect(plotAt(bx(-1.3) + 4)).toBe(-1.3);
    expect(plotAt(bx(9))).toBe(1.6);
  });
});

describe('skate-park: the workshop', () => {
  it('the deck: a plate of 8 m × 2 m, cut at 4 m, fills the outline of 4 m × 4 m (x² = 16)', () => {
    expect(DECK.len * DECK.wid).toBe(DECK.side * DECK.side);
    expect(cutAt(DECK.x + 4 * DECK.k + 10)).toBe(4);
    expect(cutAt(DECK.x + 4.5 * DECK.k)).toBe(null);
    expect(cutAt(DECK.x)).toBe(null);
    expect(cutAt(DECK.x + DECK.len * DECK.k)).toBe(null);
    expect(deckSvg({ cut: 4, at: 'square' })).toContain('4 m sur 2 m');
    expect(DECK.x + DECK.len * DECK.k).toBeLessThanOrEqual(W);
  });
  it('the 2 m² deck: four half-plates, right angles at the centre, a side of √2', () => {
    // each seat's triangle has its right angle at the diamond's centre and its other vertices on the diamond
    const corners = new Set();
    for (const s of SEATS) {
      const [right, p, q] = triPoints(s.box[0], s.box[1], s.corner);
      expect(right).toEqual(ZOOM.c);
      for (const v of [p, q]) expect(DIAMOND.some((d) => d[0] === v[0] && d[1] === v[1])).toBe(true);
      corners.add(s.corner);
    }
    expect(corners.size).toBe(4);
    const side = Math.hypot(DIAMOND[0][0] - DIAMOND[3][0], DIAMOND[0][1] - DIAMOND[3][1]) / ZOOM.k;
    expect(close(side, Math.SQRT2)).toBe(true);
    expect(close(side * side, 2)).toBe(true);
    // two triangles of 1/2 m² each per plate: the four make 2 m²
    expect(halvesOf('tlbr')).toEqual(['bl', 'tr']);
    expect(halvesOf('trbl')).toEqual(['tl', 'br']);
    let c = 'tl';
    for (let i = 0; i < 4; i += 1) c = turnCorner(c);
    expect(c).toBe('tl');
  });
  it('a saw stroke is a diagonal only from a corner to the opposite one', () => {
    const [x, y] = ZOOM.plates[0];
    const s = ZOOM.k;
    expect(diagonalOf([x, y], [x + s, y + s], [x, y])).toBe('tlbr');
    expect(diagonalOf([x + s, y + s], [x, y], [x, y])).toBe('tlbr');
    expect(diagonalOf([x + s, y], [x, y + s], [x, y])).toBe('trbl');
    expect(diagonalOf([x, y], [x + s, y], [x, y])).toBe(null);
    expect(diagonalOf([x, y], [x + 30, y + 30], [x, y])).toBe(null);
  });
  it('the stick: √2 long, swung about O, snapped to the floor within 20°', () => {
    const [ex, ey] = stickEnd(0);
    expect(close((ex - PLAN.o[0]) / PLAN.k, Math.SQRT2)).toBe(true);
    expect(ey).toBe(PLAN.o[1]);
    expect(stickAngle([PLAN.o[0] + 200, PLAN.o[1] - 40])).toBe(0);
    expect(stickAngle([PLAN.o[0] - 200, PLAN.o[1] - 40])).toBe(180);
    expect(stickAngle([PLAN.o[0], PLAN.o[1] - 200])).toBe(90);
    // under the wall at 2 m: the marks of √2 and −√2 glint at y = 2
    const svg = planSvg({ stick: null, marks: [Math.SQRT2, -Math.SQRT2], line2: true });
    expect((svg.match(/sp-glint/g) ?? []).length).toBe(2);
  });
  it('a square of 2,5 m counts 4 whole, 4 strips and a corner: 6,25', () => {
    const svg = countedSquareSvg(0, 0, 2.5, 100);
    expect((svg.match(/class="sp-unit"/g) ?? []).length).toBe(4);
    expect((svg.match(/sp-unit--strip/g) ?? []).length).toBe(4);
    expect((svg.match(/sp-unit--corner/g) ?? []).length).toBe(1);
    expect(4 * 1 + 4 * 0.5 + 0.25).toBe(6.25);
  });
});

describe('skate-park: the street zone', () => {
  it('bring back: the strip out, the rest shared', () => {
    expect(bringBack(6, 10, 64)).toEqual({ kx2: 54, a: 9 });
    expect(bringBack(4, 7, 23)).toEqual({ kx2: 16, a: 4 });
    expect(bringBack(4, 30, 26)).toEqual({ kx2: -4, a: -1 });
    expect(bringBack(2, 3, 15.5)).toEqual({ kx2: 12.5, a: 6.25 });
  });
  it('the true scale: a multiple of 10 px a metre, the floor inside the zone', () => {
    expect(scaleOf(6, 9, [5, 2])).toEqual({ k: 60, side: 3 });
    for (const [k, a, strip] of [
      [6, 9, [5, 2]],
      [4, 4, [3.5, 2]],
      [5, 16, [3, 2]],
      [7, 4, [2, 1]],
      [8, 9, [4, 1]],
      [3, 1, [5.5, 2]],
      [7, 9, [2, 2]],
    ]) {
      const sc = scaleOf(k, a, strip);
      expect(sc.k % 10).toBe(0);
      const cols = k <= 3 ? k : Math.ceil(k / 2);
      const rows = Math.ceil(k / cols);
      expect(Math.max(cols * sc.side, strip[0]) * sc.k).toBeLessThanOrEqual(ZONE.w);
      expect((rows * sc.side + 1 + strip[1]) * sc.k).toBeLessThanOrEqual(ZONE.h);
      // each frame holds its a tiles
      const svg = trueFloorSvg(k, a, strip);
      expect((svg.match(/class="sp-tile"/g) ?? []).length).toBe(k * a);
    }
  });
  it('the park’s plan: the bowl’s centre at 5 m, its wall y = (x − 5)²', () => {
    expect(shiftedOf(0.81)).toEqual([4.1, 5.9]);
    expect(sx(SHIFT.x1) - sx(SHIFT.x0)).toBe((SHIFT.x1 - SHIFT.x0) * SHIFT.k);
    expect(sy(0) - sy(1)).toBe(SHIFT.k);
    // a click on the plan names its x by its strip: one strip every 0,1 m, centred on its mark, side by side
    for (const [xs, px, k] of [
      [SHIFT_XS, sx, SHIFT.k],
      [PLOT_XS, bx, BOWL.k],
    ]) {
      const rects = [
        ...axisHits(xs, px, 300, k / 10, true).matchAll(
          /x="([\d.]+)" y="\d+" width="([\d.]+)"[^>]*data-sp-axis="(-?[\d.]+)"/g,
        ),
      ];
      expect(rects.map((m) => Number(m[3]))).toEqual(xs);
      for (const m of rects) expect(Number(m[1]) + Number(m[2]) / 2).toBeCloseTo(px(Number(m[3])), 6);
    }
    expect(SHIFT_XS).toContain(4.1);
    expect(SHIFT_XS).toContain(5.9);
    expect(shiftLaserAt(sy(0.81), [0.81])).toBe(0.81);
    expect((shiftSvg({ h: 0.81 }).match(/sp-glint/g) ?? []).length).toBe(2);
    expect(sx(SHIFT.x1)).toBeLessThanOrEqual(W);
    expect(sy(SHIFT.y0)).toBeLessThanOrEqual(H);
  });
  it('the opening question’s bowl: 0,2 × 3,5² = 2,45 m deep, the line of 1,8 m', () => {
    expect(close(0.2 * 3.5 * 3.5, 2.45)).toBe(true);
    expect(bigBowlSvg()).toContain('1,8 m');
  });
});

describe('skate-park: the benches of the fiche', () => {
  it('solveLines: the count by the sign, the exact values', () => {
    expect(solveLines(-1)[0]).toContain('aucune');
    expect(solveLines(0)[0]).toContain('une seule');
    expect(solveLines(9)[1]).toContain('= 3');
    expect(solveLines(2)[1]).toContain('\\sqrt{2}');
  });
  it('combien: the laser and the points it touches', () => {
    const S = benchOf({ kind: 'combien', first: 1 });
    expect(S.prefix).toBe('sp');
    expect(S.draw(S.first).svg).toContain('touchés : 2');
    expect(S.draw({ a: 0 }).svg).toContain('touchés : 1');
    expect(S.draw({ a: -0.3 }).svg).toContain('touchés : 0');
    expect(S.drag.laser([0, 320 - 49], S.first).a).toBe(0.49);
    proveBench(S, [{ a: 0 }, { a: 0.49 }], [{ a: -0.4 }, { a: 2.56 }, { a: 0.01 }]);
  });
  it('racines: the deck resized, its side swung both ways', () => {
    const S = benchOf({ kind: 'racines', first: 2 });
    expect(S.draw(S.first).lines[1]).toContain('approchée');
    expect(S.draw({ a: 16 }).lines[1]).toContain('exactement 4 m');
    expect(S.draw({ a: 1.9881 }).formula).toContain('1{,}9881');
    proveBench(S, [{ a: 10 }, { a: 6.25 }], [{ a: 0.01 }, { a: 30 }, { a: 25 }]);
  });
  it('ramener: the strip out, then the pallet dealt', () => {
    const S = benchOf({ kind: 'ramener', first: [6, 10, 64] });
    expect(S.draw(S.first).formula).toBe('$6x^2 + 10 = 64$');
    const out = { ...S.first, ...S.press.out(S.first) };
    expect(S.draw(out).formula).toBe('$6x^2 = 54$');
    const dealt = { ...out, ...S.press.deal(out) };
    expect(S.draw(dealt).formula).toBe('$x^2 = 9$');
    expect(S.draw({ k: 4, b: 30, c: 26, step: 2 }).lines.join(' ')).toContain('aucune');
    proveBench(
      S,
      [{ k: 4, b: 10, c: 46 }, { c: 5 }],
      [
        { k: 1, b: 0, c: 0, step: 2 },
        { k: 8, b: 40, c: 99, step: 2 },
        { k: 2, b: 3, c: 15.5, step: 2 },
      ],
    );
  });
});
