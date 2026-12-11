// « Le stand du club sciences »: the pure parts of its drawings, places, repairs and labs.
import { describe, expect, it } from 'vitest';
import { runner, hook } from './art';
import { FABRICS, fitOf, loupeAt, pairOf, sideAt } from './places/panneau';
import { areaOf, inside, perigalOf, piecesOf, setupOf, slotsOf, squareOn } from './places/hauban';
import { repair, textOf } from './repairs';
import { proveBench } from '../../../../test/benchProof';
import { benchOf, latticeOf, nextDigit, placeOf, rulerRead, sideVs, squareRead, tilesRead, triangleOf } from './labs';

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
  it('the square bench: his side against the fabric, in whole ten-thousandths of m²', () => {
    expect(sideVs(529, 28)).toBe('<'); // 27,9841
    expect(sideVs(530, 28)).toBe('>'); // 28,09
    expect(sideVs(700, 49)).toBe('=');
    expect(sideVs(150, 2.25)).toBe('=');
    // another way: the floats agree away from the exact squares
    for (let c = 0; c <= 1500; c += 37)
      for (const a of [0.5, 2.5, 28, 41.3, 100])
        if (Math.abs((c / 100) ** 2 - a) > 1e-6) expect(sideVs(c, a)).toBe((c / 100) ** 2 < a ? '<' : '>');
    const S = benchOf({ kind: 'square' });
    proveBench(S, [{ c: 500 }, { c: 520 }], [{ a: 0.5, c: 0 }, { a: 100, c: 1500 }, { a: 49, c: 700 }, { a: 2.25 }]);
    // his corner on the lattice: the side read in tenths of a metre, never past the lattice he holds
    const v0 = { ...S.first, ...S.settle(S.first) };
    const u = 324 / v0.m;
    expect(S.drag.c([46 + 5.2 * u, 344 - 3 * u], v0, v0).c).toBe(520);
    expect(S.drag.c([2000, -2000], v0, v0).c).toBe(v0.m * 100);
    // his tries listed, forgotten when the fabric changes
    const t = S.settle({ ...v0, c: 520, side: v0.side });
    expect(t.tried).toEqual([400, 520]);
    expect(S.settle({ ...v0, ...t, a: 30 }).tried).toEqual([520]);
  });
  it('the tiles bench: the squares on the sides, the figure inside its room whatever the sides', () => {
    const T = triangleOf(3, 4);
    const area = (q) => Math.abs(q.reduce((s, [x, y], i) => s + x * q[(i + 1) % 4][1] - q[(i + 1) % 4][0] * y, 0)) / 2;
    expect([area(T.onA), area(T.onB), area(T.onC)]).toEqual([9, 16, 25]);
    for (const a of [1, 3, 6, 12])
      for (const b of [1, 4, 12]) {
        const { k, ox, oy } = placeOf(a, b);
        expect(ox - a * k).toBeGreaterThanOrEqual(3.99);
        expect(ox + (a + b) * k).toBeLessThanOrEqual(440.01);
        expect(oy - (a + b) * k).toBeGreaterThanOrEqual(7.99);
        expect(oy + b * k).toBeLessThanOrEqual(360.01);
      }
    const S = benchOf({ kind: 'tiles' });
    proveBench(
      S,
      [
        { a: 3, b: 4 },
        { a: 6, b: 8 },
      ],
      [
        { a: 1, b: 1 },
        { a: 12, b: 12 },
        { a: 12, b: 1, sum: true },
      ],
    );
    const v0 = S.first;
    const { k, ox, oy } = placeOf(v0.a, v0.b);
    expect(S.drag.a([0, oy - 4 * k], v0, v0).a).toBe(4);
    expect(S.drag.b([ox + 5 * k, 0], v0, v0).b).toBe(5);
    expect(S.drag.a([0, -5000], v0, v0).a).toBe(12); // never past what the fields take
  });
  it('the ruler bench: the digit after the precision decides, the blade only shows', () => {
    expect(nextDigit(45, 1)).toBe(0); // √45 = 6,708…
    expect(nextDigit(45, 2)).toBe(8);
    expect(nextDigit(60, 1)).toBe(4); // √60 = 7,745…
    // another way: the rounding of rulerRead is the floor moved up when the next digit is 5 or more
    for (let n = 2; n < 1000; n += 7)
      for (const p of [0, 1, 2]) {
        const r = rulerRead(n, p);
        if (!r.exact) expect(r.r).toBe(r.lo + (nextDigit(n, p) >= 5 ? 1 : 0));
      }
    const S = benchOf({ kind: 'ruler' });
    proveBench(
      S,
      [
        { p: 2, up: true },
        { n: 60, p: 1, up: false },
      ],
      [{ n: 1 }, { n: 999, p: 2, up: true }, { n: 49 }],
    );
    expect(S.draw({ n: 46, p: 1, up: false }).tone).toBe('no'); // the trap: cut
    expect(S.draw({ n: 46, p: 1, up: true }).tone).toBe('ok');
    expect(S.press.end({}, '1')).toEqual({ up: true });
  });
});

describe('the benches’ French typography', () => {
  const outside = (s) =>
    String(s)
      .split(/\$[^$]*\$/)
      .join('');
  it('a no-break space before « : ; ! ? » and inside « », in every sentence a bench writes', () => {
    for (const lab of [{ kind: 'square' }, { kind: 'tiles' }, { kind: 'ruler' }]) {
      const spec = benchOf(lab);
      const states = [spec.first, ...spec.cases.map((c) => (typeof c.set === 'function' ? c.set(spec.first) : c.set))];
      const said = states.flatMap((s) => {
        const v = { ...spec.first, ...s };
        return spec.draw({ ...v, ...(spec.settle?.(v) ?? {}) }).lines;
      });
      for (const s of [spec.tag, ...spec.quests.map((q) => q.ask), ...spec.cases.map((c) => c.label), ...said])
        expect(outside(s), s).not.toMatch(/ [:;!?»]|« /);
    }
  });
});
