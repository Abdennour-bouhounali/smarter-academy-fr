// « La savonnerie »: the scene box, the pale decors (A2), the pieces that tile the gabarits exactly (an oracle of the
// test's own: a grid of millimetre squares, each square counted under exactly one piece), the bricks that fill the
// mould, the measures of the software, the scales of the drawings and the benches of the fiche.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  BIG_SLOTS,
  ET,
  H,
  LABEL,
  LID,
  MID_SLOTS,
  PIECES,
  TRAY,
  W,
  angleAt,
  areaOf,
  cav,
  cellsOf,
  epx,
  etiquetteDecor,
  hookSvg,
  lidSlots,
  mouldDecor,
  rectPts,
  scaleBox,
  scalePoly,
  screenDecor,
  sideOf,
  volumeOf,
} from './field';
import { benchOf } from './labs';
import { proveBench } from '../../../../test/benchProof';

/** The lightness (0–100) of a #rrggbb colour. PURE. */
const lightness = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  return ((Math.max(r, g, b) + Math.min(r, g, b)) / 2) * 100;
};
/** Is the point inside the polygon (ray casting)? */
const inside = ([x, y], pts) => {
  let c = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i, i += 1) {
    const [xi, yi] = pts[i];
    const [xj, yj] = pts[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
};
/** The oracle: every centre of a 0,05 cm grid inside `outline` lies under exactly one piece. */
const tiles = (outline, pieces) => {
  const xs = outline.map((p) => p[0]);
  const ys = outline.map((p) => p[1]);
  let bad = 0;
  let n = 0;
  for (let x = Math.min(...xs) + 0.025; x < Math.max(...xs); x += 0.05)
    for (let y = Math.min(...ys) + 0.025; y < Math.max(...ys); y += 0.05) {
      const under = pieces.filter((p) => inside([x, y], p)).length;
      if (inside([x, y], outline)) {
        n += 1;
        if (under !== 1) bad += 1;
      } else if (under) bad += 1;
    }
  return { n, bad };
};

/** Are the sides i of two polygons parallel? (this test's own) */
const parallel = (p, q, i) => {
  const d = (s) => [s[(i + 1) % s.length][0] - s[i][0], s[(i + 1) % s.length][1] - s[i][1]];
  const [u, v] = [d(p), d(q)];
  return Math.abs(u[0] * v[1] - u[1] * v[0]) < 1e-6 * Math.hypot(...u) * Math.hypot(...v);
};

describe('soap-workshop: the scene box and the decors', () => {
  it('one box for every place, pale decors (A2)', () => {
    expect([W, H]).toEqual([960, 712]);
    for (const decor of [etiquetteDecor(), mouldDecor(), screenDecor()]) {
      const fill = decor.match(/<rect width="960" height="712" fill="(#[0-9a-f]{6})"/)[1];
      expect(lightness(fill), fill).toBeGreaterThan(90);
    }
    const hook = hookSvg().match(/fill="(#[0-9a-f]{6})"/)[1];
    expect(lightness(hook)).toBeGreaterThan(90);
  });
  it('no text under 13 px: the drawings’ classes', () => {
    const css = readFileSync(new URL('./soapWorkshop.css', import.meta.url), 'utf8');
    for (const m of css.matchAll(/font-size:\s*(\d+)px/g)) expect(Number(m[1])).toBeGreaterThanOrEqual(13);
  });
});

describe('soap-workshop: the packing table', () => {
  it('four labels tile the gabarit × 2', () => {
    const out = rectPts(0, 0, 2 * LABEL.a, 2 * LABEL.b);
    const pieces = BIG_SLOTS.map((s) => rectPts(s.x, s.y, LABEL.a, LABEL.b));
    const t = tiles(out, pieces);
    expect(t.n).toBeGreaterThan(1000);
    expect(t.bad).toBe(0);
    expect(areaOf(out)).toBe(42.24);
  });
  it('a label, two halves and a quarter tile the gabarit × 1,5 — each piece at its place', () => {
    const out = rectPts(0, 0, 1.5 * LABEL.a, 1.5 * LABEL.b);
    const pieces = MID_SLOTS.map((s) => rectPts(s.x, s.y, PIECES[s.kind].w, PIECES[s.kind].h));
    expect(tiles(out, pieces).bad).toBe(0);
    expect(areaOf(out)).toBe(23.76);
    expect(MID_SLOTS.map((s) => PIECES[s.kind].word)).toEqual(['1', '½', '½', '¼']);
    // the pieces are cut from the label: halves and a quarter of it
    expect(PIECES.demiLarge.w * PIECES.demiLarge.h).toBeCloseTo((LABEL.a * LABEL.b) / 2, 9);
    expect(PIECES.quart.w * PIECES.quart.h).toBeCloseTo((LABEL.a * LABEL.b) / 4, 9);
  });
  it('four triangles, one upside down, tile the lid × 2', () => {
    const out = LID.map(([x, y]) => [2 * x, 2 * y]);
    const t = tiles(
      out,
      lidSlots().map((s) => s.pts),
    );
    expect(t.bad).toBe(0);
    expect(areaOf(LID)).toBe(3.9);
    expect(areaOf(out)).toBe(15.6);
    // the « point down » triangle is the small one turned half a turn
    const down = lidSlots()[3].pts;
    expect(areaOf(down)).toBe(3.9);
  });
  it('the gabarits, the pieces and the largest prediction stay on the table', () => {
    for (const [w, h] of [
      [2 * LABEL.a, 2 * LABEL.b],
      [11, 6],
      [6.875, 5],
      [8.8, 2.4],
    ]) {
      const [x, y] = epx([w, h]);
      expect(x).toBeLessThan(940);
      expect(y).toBeLessThan(476);
    }
    for (const [id, [x, y]] of Object.entries(TRAY)) {
      expect(x + ET.s * PIECES[id].w, id).toBeLessThan(340);
      expect(y + ET.s * PIECES[id].h, id).toBeLessThan(360);
    }
  });
});

describe('soap-workshop: the moulding room', () => {
  it('eight bricks fill the mould × 2 exactly, in the painter’s order (back first)', () => {
    const brick = [7, 4.5, 2.5];
    const m = scaleBox(brick, 2);
    const cells = cellsOf(brick, [2, 2, 2]);
    expect(cells).toHaveLength(8);
    expect(cells.reduce((s) => s + volumeOf(brick), 0)).toBe(volumeOf(m));
    for (const c of cells) for (let i = 0; i < 3; i += 1) expect(c.at[i] + brick[i]).toBeLessThanOrEqual(m[i] + 1e-9);
    expect(cells[0].j).toBe(1);
    expect(cells.at(-1).j).toBe(0);
    expect(volumeOf(scaleBox(brick, 1.5))).toBe(265.78125);
  });
  it('the cavalier view: depth at 45°, halved; the largest mould stays above the bench and in the scene', () => {
    expect(cav([0, 0], [1, 0, 0])).toEqual([20, 0]);
    expect(cav([0, 0], [0, 0, 1])).toEqual([0, -20]);
    const [dx, dy] = cav([0, 0], [0, 1, 0]);
    expect(dx).toBeCloseTo(-dy, 6);
    expect(Math.hypot(dx, dy)).toBeCloseTo(10, 3);
    for (const dims of [
      [14, 9, 5],
      [10.5, 6, 6],
      [7.5, 5, 7.5],
      [6, 3.9, 7.5],
      [14, 9, 2.5],
    ]) {
      const [x, y] = cav([430, 470], dims);
      expect(x).toBeLessThan(940);
      expect(y).toBeGreaterThan(60);
    }
  });
});

describe('soap-workshop: the sign’s software', () => {
  it('the rhombus at −2,4: angles kept, sides parallel, side 9,12', () => {
    const a = (64 * Math.PI) / 180;
    const R = [
      [-6, 1.6],
      [-2.2, 1.6],
      [-2.2 + 3.8 * Math.cos(a), 1.6 + 3.8 * Math.sin(a)],
      [-6 + 3.8 * Math.cos(a), 1.6 + 3.8 * Math.sin(a)],
    ];
    const img = scalePoly(R, -2.4);
    expect([0, 1, 2, 3].map((i) => Math.round(angleAt(img, i)))).toEqual([64, 116, 64, 116]);
    for (let i = 0; i < 4; i += 1) expect(parallel(R, img, i)).toBe(true);
    expect(sideOf(img, 0)).toBeCloseTo(9.12, 9);
    // the image stays on the canvas (O at (300, 200), 20 px a cm, the canvas 30–700 × 86–522)
    for (const [x, y] of img) {
      expect(300 + 20 * x).toBeGreaterThan(30);
      expect(300 + 20 * x).toBeLessThan(700);
      expect(200 - 20 * y).toBeLessThan(466);
    }
    // the logo stays under the canvas's title bar, clear of O
    for (const [x, y] of R) {
      expect(200 - 20 * y).toBeGreaterThan(86);
      expect(Math.hypot(20 * x, 20 * y)).toBeGreaterThan(50);
    }
  });
  it('the trapezoid at 1,5: right angles kept, area 6,8 → 15,3', () => {
    const T = [
      [1, 4.5],
      [5.2, 4.5],
      [3.6, 6.5],
      [1, 6.5],
    ];
    const img = scalePoly(T, 1.5);
    expect(areaOf(T)).toBe(6.8);
    expect(areaOf(img)).toBe(15.3);
    expect(Math.round(angleAt(img, 0))).toBe(90);
    expect(Math.round(angleAt(img, 3))).toBe(90);
  });
});

describe('soap-workshop: the benches of the fiche', () => {
  it('etiquette: the label and its copies, × k²', () => {
    const spec = benchOf({ kind: 'etiquette', first: 1.5 });
    expect(spec.draw(spec.first).formula).toContain('23{,}76');
    proveBench(spec, [{ k: 1.41 }], [{ k: 0.5 }, { k: 3 }, { tri: 1, k: 3 }]);
    expect(spec.press.tri({ tri: 0 })).toEqual({ tri: 1 });
    for (const k of [0.5, 3])
      for (const tri of [0, 1]) {
        const svg = spec.draw({ ...spec.first, k, tri }).svg;
        for (const m of svg.matchAll(/<path d="M([^"]+)z"/g))
          for (const [x, y] of m[1].split('L').map((p) => p.trim().split(' ').map(Number))) {
            expect(x).toBeGreaterThanOrEqual(0);
            expect(x).toBeLessThanOrEqual(720);
            expect(y).toBeGreaterThanOrEqual(0);
            expect(y).toBeLessThanOrEqual(370);
          }
      }
  });
  it('moule: the brick and the mould, × k³; the flat tray is no homothety', () => {
    const spec = benchOf({ kind: 'moule', first: 2 });
    expect(spec.draw(spec.first).formula).toContain('630');
    proveBench(spec, [{ k: 3 }], [{ k: 0.5 }, { flat: 1, k: 3 }]);
    expect(spec.draw({ ...spec.first, flat: 1 }).tone).toBe('no');
    for (const k of [0.5, 3]) {
      const svg = spec.draw({ ...spec.first, k }).svg;
      for (const m of svg.matchAll(/<path d="M([^"]+)z"/g))
        for (const [x, y] of m[1].split('L').map((p) => p.trim().split(' ').map(Number))) {
          expect(x).toBeGreaterThanOrEqual(0);
          expect(x).toBeLessThanOrEqual(720);
          expect(y).toBeGreaterThanOrEqual(0);
          expect(y).toBeLessThanOrEqual(370);
        }
    }
  });
  it('logiciel: the angles kept for any k, the stretch changes them', () => {
    const spec = benchOf({ kind: 'logiciel', first: -2 });
    proveBench(spec, [{ k: -1 }], [{ k: 0 }, { k: 3, cx: 4, cy: 3 }, { k: -3, cx: -2, cy: 1 }, { stretch: 1 }]);
    expect(spec.draw({ ...spec.first, k: 0 }).tone).toBe('no');
    expect(spec.draw({ ...spec.first, stretch: 1 }).tone).toBe('no');
    expect(spec.draw({ ...spec.first, k: 1.5 }).lines.join(' ')).toContain('2,25');
  });
});
