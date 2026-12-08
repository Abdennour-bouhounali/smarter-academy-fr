// « Le stand du club sciences »: the pure parts of its drawings, places, repairs and labs.
import { describe, expect, it } from 'vitest';
import { runner, hook } from './art';
import { FABRICS, fitOf, loupeAt, pairOf, sideAt } from './places/panneau';
import { areaOf, inside, perigalOf, piecesOf, setupOf, slotsOf, squareOn } from './places/hauban';
import { PRECISION_NAMES, verdictOf, windowOf } from './places/decoupe';
import { repair, textOf } from './repairs';
import { labGraphOf, latticeOf, rulerRead, squareRead, tilesRead } from './labs';

describe('art', () => {
  it('Zéro is on foot in the places, in every pose', () => {
    for (const m of ['ride', 'run', 'stand']) expect(runner(m)).toContain('ss-leg--a');
  });
  it('the opening question shows the situation, never its answer', () => {
    const svg = hook();
    expect(svg).toContain('6 m');
    expect(svg).toContain('3 m');
    expect(svg).toContain('6,5 m');
    expect(svg).not.toMatch(/6,7|√45|45/);
  });
});

describe('le panneau carré', () => {
  it('a frame fits its fabric only at the exact side; otherwise it says which way — « presque » under one pixel', () => {
    expect(fitOf(50, 25)).toBe('fits');
    expect(fitOf(50, 28)).toBe('over'); // 25 < 28: the fabric overflows the frame of 5 m
    expect(fitOf(60, 28)).toBe('short'); // 36 > 28
    expect(fitOf(52, 28, 500)).toBe('over'); // 27,04 < 28, seen in the loupe
    expect(fitOf(53, 28, 500)).toBe('short'); // 28,09 > 28: 4 px beyond the edge at 500 px per metre
    expect(fitOf(53, 28, 80)).toBe('almost'); // the same frame on the lattice: less than a pixel — no false verdict
    expect(fitOf(55, 30.25)).toBe('fits'); // Hugo's frame: no float decides
  });
  it('the corner snaps to whole metres on the lattice (1 to 6 m), to tenths in the loupe (5 to 6 m)', () => {
    expect(sideAt(56 + 400, 630 - 400)).toBe(50);
    expect(sideAt(0, 1000)).toBe(10);
    expect(sideAt(5000, 0)).toBe(60);
    expect(loupeAt(410 + 115, 64 + 530 - 115)).toBe(52); // 4,97 + 0,23 = 5,2
    expect(loupeAt(0, 1000)).toBe(50);
    expect(loupeAt(5000, 0)).toBe(60);
  });
  it('a typed pair is judged by squaring HIS numbers, never against a pair written somewhere', () => {
    expect(pairOf(5, 6, 28)).toBe('ok');
    expect(pairOf(6, 7, 28)).toBe('low'); // 36 > 28
    expect(pairOf(4, 5, 28)).toBe('high'); // 25 < 28
    expect(pairOf(4, 6, 28)).toBe('wide');
    expect(pairOf(52, 53, 28, 10)).toBe('ok');
    expect(pairOf(53, 54, 28, 10)).toBe('low');
    // every fabric dealt after a wrong prediction lies strictly between two whole squares
    for (const a of FABRICS) expect(Number.isInteger(Math.sqrt(a))).toBe(false);
    expect(FABRICS).toContain(41);
  });
});

describe('le hauban', () => {
  it('each square is built outward, away from the triangle', () => {
    const q = squareOn([0, 0], [3, 0], [0, 4]);
    expect(q[2][1]).toBeLessThan(0);
  });
  it('the cable’s square holds exactly the two others (the station: 9 + 36 = 45)', () => {
    const s = setupOf({ S: [0, 6], A: [3, 0] });
    expect([s.areaA, s.areaS, s.areaC]).toEqual([9, 36, 45]);
    const leaning = setupOf({ S: [-1.6, 5.78], A: [3, 0] });
    expect(leaning.areaA + leaning.areaS).not.toBeCloseTo(leaning.areaC, 1);
  });
});

describe('le hauban: the cable’s square built from the two mats (owner, 2026-12-08)', () => {
  const su = setupOf({ S: [0, 6], A: [3, 0] });
  const slots = slotsOf(su);
  const pieces = piecesOf(su);
  const lens = (t) => t.slice(1).map((p) => Math.hypot(p[0] - t[0][0], p[1] - t[0][1]));
  const turn = (t) => Math.sign((t[1][0] - t[0][0]) * (t[2][1] - t[0][1]) - (t[1][1] - t[0][1]) * (t[2][0] - t[0][0]));
  it('the square on [SA] divides exactly: four right triangles of legs 3 and 6, a centre square of 3', () => {
    expect(slots.map((o) => o.kind)).toEqual(['tri', 'tri', 'tri', 'tri', 'sq']);
    for (const t of slots.slice(0, 4)) expect(lens(t.pts)).toEqual([3, 6]);
    expect(areaOf(slots[4].pts)).toBe(9);
    expect(slots.reduce((n, o) => n + areaOf(o.pts), 0)).toBe(45);
  });
  it('the 36 mat cuts into those four triangles, turned the same way (no flip); the 9 mat is the centre', () => {
    const tris = pieces.filter((o) => o.kind === 'tri');
    expect(tris).toHaveLength(4);
    for (const t of tris) {
      expect(lens(t.pts)).toEqual([3, 6]);
      expect(turn(t.pts)).toBe(turn(slots[0].pts));
    }
    expect(tris.reduce((n, o) => n + areaOf(o.pts), 0)).toBe(36);
    expect(areaOf(pieces.find((o) => o.kind === 'sq').pts)).toBe(9);
  });
  it('a piece is caught under the hand, triangles too (the owner could not move them: a hit test read 4 corners)', () => {
    for (const pc of pieces) {
      const c = [0, 1].map((k) => pc.pts.reduce((t, p) => t + p[k], 0) / pc.pts.length);
      expect(inside(pc.pts, c), pc.id).toBe(true);
      expect(inside(pc.pts, [c[0] + 50, c[1]]), pc.id).toBe(false);
    }
  });
});

describe('le hauban, the reverse: Perigal’s dissection of the 64 mat (owner, 2026-12-08)', () => {
  const su = setupOf({ S: [0, 8], A: [6, 0] });
  const g = perigalOf(su);
  it('the 64 mat cuts into four pieces of 16, through its centre, along and across the cable', () => {
    expect(g.pieces.map((o) => areaOf(o.pts))).toEqual([16, 16, 16, 16]);
    expect(g.pieces.reduce((n, o) => n + areaOf(o.pts), 0)).toBe(64);
  });
  it('each piece goes to its corner by a TRANSLATION alone (the same shape, every corner moved by one vector)', () => {
    g.pieces.forEach((pc, i) => {
      const d = g.t[i];
      g.slots[i].pts.forEach((q, j) => {
        expect(q[0]).toBeCloseTo(pc.pts[j][0] + d[0], 9);
        expect(q[1]).toBeCloseTo(pc.pts[j][1] + d[1], 9);
      });
    });
  });
  it('the four translated pieces and the 6 × 6 hole tile the cable’s square of 100, with no overlap and no gap', () => {
    expect(g.hole).toEqual([
      [4, 10],
      [10, 10],
      [10, 4],
      [4, 4],
    ]);
    expect(areaOf(g.hole)).toBe(36);
    let n = 0;
    for (let x = -2; x <= 16; x += 0.137)
      for (let y = -2; y <= 16; y += 0.141) {
        if (!inside(su.sqC, [x, y])) continue;
        n += 1;
        const k = g.slots.filter((o) => inside(o.pts, [x, y])).length + (inside(g.hole, [x, y]) ? 1 : 0);
        expect(k, `${x}, ${y}`).toBe(1);
      }
    expect(n).toBeGreaterThan(4000);
  });
});

describe('la découpe', () => {
  it('the ruler shows ten intervals around √r at each precision', () => {
    expect(windowOf(45, 0)).toBe(1); // 1 … 11 m
    expect(windowOf(45, 1)).toBe(60); // 6,0 … 7,0
    expect(windowOf(45, 2)).toBe(670); // 6,70 … 6,80
  });
  it('a cut is judged on HIS graduation: ok, truncated, too short or too long — never the graduation to choose', () => {
    const o = { r: 46, want: 1 }; // 6,7823… → 6,8
    expect(verdictOf(o, 68)).toBe('ok');
    expect(verdictOf(o, 67)).toBe('cut'); // truncated: too short for the anchor
    expect(verdictOf(o, 66)).toBe('short');
    expect(verdictOf(o, 69)).toBe('long');
    // the hauban's one cable, three orders: 7 m, 6,7 m, 6,71 m
    expect([0, 1, 2].map((want) => verdictOf({ r: 45, want }, [7, 67, 671][want]))).toEqual(['ok', 'ok', 'ok']);
    expect(verdictOf({ r: 45, want: 0 }, 6)).toBe('cut');
    expect(verdictOf({ r: 45, want: 2 }, 670)).toBe('cut');
    expect(PRECISION_NAMES).toEqual(['au mètre', 'au dixième', 'au centième']);
  });
});

describe('the repairs', () => {
  it('half and add have a gesture; the other families keep their sentence only', () => {
    expect(repair.can('half')).toBe(true);
    expect(repair.can('add')).toBe(true);
    expect(repair.can('cut')).toBe(false);
  });
  it('the question gives two WRITINGS, never a result', () => {
    for (const [family, p] of [
      ['half', { area: 28 }],
      ['half', { side: 5.5 }],
      ['half', { side: 7 }],
      ['add', { a: 6, b: 4 }],
      ['add', { a: 8, c: 10 }],
    ]) {
      const T = textOf(family, p);
      expect(T.right).not.toBe(T.wrong);
      expect(T.goal).toBeGreaterThan(1);
      expect(T.goal).toBeLessThanOrEqual(T.max);
      expect(T.right).not.toMatch(/= ?(49|52|6|36)$/);
    }
  });
});

describe('the fiche’s labs', () => {
  it('the square lab’s lattice follows the area: 0 … ⌈√a⌉ + 1 both ways, one px per metre across and up', () => {
    expect(latticeOf(28)).toMatchObject({ M: 7, n: 5 });
    expect(latticeOf(9)).toMatchObject({ M: 4, n: 3 }); // √9 = 3 exactly: one more metre around it
    expect(latticeOf(0.5)).toMatchObject({ M: 2, n: 0 });
    expect(latticeOf(100)).toMatchObject({ M: 11, n: 10 });
    expect(latticeOf(28).unit * 7).toBeCloseTo(200);
  });
  it('the square lab’s frame never clips a label: its ink stays inside the panel, left of the legend', () => {
    for (const a of [0.5, 1, 2.5, 9, 28, 41, 50, 99, 100]) {
      const { bounds: b } = labGraphOf(a);
      expect(b.x0, `a = ${a}`).toBeGreaterThanOrEqual(0);
      expect(b.y0, `a = ${a}`).toBeGreaterThanOrEqual(0);
      expect(b.x1, `a = ${a}`).toBeLessThanOrEqual(300);
      expect(b.y1, `a = ${a}`).toBeLessThan(288); // the legend starts at 288
    }
  });
  it('the square lab’s x numbers never touch: at least 24 px apart, whatever the area', () => {
    for (const a of [0.5, 9, 28, 50, 64, 99, 100]) {
      const G = labGraphOf(a);
      const xs = [...G.svg.matchAll(/<text x="([\d.]+)" y="258" class="k2-tick" text-anchor="middle">(\d+)</g)].map(
        (m) => Number(m[1]),
      );
      expect(xs.length, `a = ${a}`).toBeGreaterThan(0);
      xs.slice(1).forEach((x, k) => expect(x - xs[k], `a = ${a}`).toBeGreaterThanOrEqual(24));
    }
  });
  it('a square’s side: exact, or framed between two whole numbers', () => {
    expect(squareRead(49)).toMatchObject({ exact: true, side: 7 });
    expect(squareRead(30)).toMatchObject({ exact: false, low: 5, high: 6 });
    expect(squareRead(9).tex).toContain('\\sqrt{9} = 3');
    expect(squareRead(2.5)).toMatchObject({ exact: false, low: 1, high: 2 });
    expect(squareRead(2.5).tex).toContain('2{,}5');
  });
  it('the tiles of the two sides poured into the third', () => {
    expect(tilesRead(3, 4).sq).toBe(25);
    expect(tilesRead(3, 6).tex).toContain('\\sqrt{45}');
  });
  it('the ruler keeps √n at the precision asked, rounded, never cut', () => {
    expect(rulerRead(46, 1)).toMatchObject({ lo: 67, r: 68 });
    expect(rulerRead(49, 2)).toMatchObject({ exact: true });
  });
});
