// « Le samedi des jeux »: the scene box, the pale decors (A2), the geometry of the dice — the cube's net folds onto six
// faces whose opposites never touch, the octahedron's net is a true net —, the sharings of faces, the tipping block,
// the rack and the ring's arithmetic, and the three benches proved.
import { describe, expect, it } from 'vitest';
import { proveBench } from '../../../../test/benchProof';
import {
  BLOCK_DIMS,
  CROSS,
  H,
  NET,
  RACK,
  RING,
  TRI,
  W,
  angleAt,
  angleOf,
  chanceOf,
  countsOf,
  decimalAt,
  evenOf,
  extremes,
  faceAreas,
  faceAt,
  facesOf,
  gapOf,
  gcd,
  lettersOf,
  octaNet,
  polar,
  range,
  roomSvg,
  librarySvg,
  sameFrac,
  shareAt,
  slotAt,
  edgeX,
  tipAngle,
  tokenSize,
  workshopSvg,
} from './field';
import { benchOf, etabliLines, rackLines, ringLines } from './labs';

/** The lightness (0–100) of a #rrggbb colour. PURE. */
const lightness = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  return ((Math.max(r, g, b) + Math.min(r, g, b)) / 2) * 100;
};
const close = (a, b, eps = 1e-6) => Math.abs(a - b) < eps;
const inside = ([x, y], m = 0) => x >= m && x <= W - m && y >= m && y <= H - m;
const OPPOSITE = { D: 'U', U: 'D', N: 'S', S: 'N', E: 'W', W: 'E' };
/**
 * THE FOLD, by the test's own hand: a cube ROLLED over the grid from the centre square (bottom 'D'); each square of a
 * true net lands on its own face. → the face each square becomes.
 */
const cubeFaces = (cells = CROSS) => {
  const key = ([c, r]) => `${c},${r}`;
  const at = new Map(cells.map((p, i) => [key(p), i]));
  const out = Array(cells.length).fill(null);
  const roll = (o, dir) => {
    const { D, U, N, S, E, Wst } = o;
    if (dir === 'E') return { D: E, U: Wst, N, S, E: U, Wst: D };
    if (dir === 'W') return { D: Wst, U: E, N, S, E: D, Wst: U };
    if (dir === 'N') return { D: N, U: S, N: U, S: D, E, Wst };
    return { D: S, U: N, N: D, S: U, E, Wst };
  };
  const seen = new Set([2]);
  const queue = [[2, { D: 'D', U: 'U', N: 'N', S: 'S', E: 'E', Wst: 'W' }]];
  out[2] = 'D';
  while (queue.length) {
    const [i, o] = queue.shift();
    const [c, r] = cells[i];
    for (const [dir, dc, dr] of [
      ['E', 1, 0],
      ['W', -1, 0],
      ['N', 0, -1],
      ['S', 0, 1],
    ]) {
      const j = at.get(key([c + dc, r + dr]));
      if (j === undefined || seen.has(j)) continue;
      const o2 = roll(o, dir);
      seen.add(j);
      out[j] = o2.D;
      queue.push([j, o2]);
    }
  }
  return out;
};
/** Every way of sharing n faces among m animals, each on one face at least, largest first (counted by hand). */
const sharings = (n, m, max = n) => {
  if (m === 0) return n === 0 ? [[]] : [];
  const out = [];
  for (let v = Math.min(max, n - (m - 1)); v >= 1; v -= 1)
    for (const rest of sharings(n - v, m - 1, v)) out.push([v, ...rest]);
  return out;
};
const overlapOf = (A, B) => A.filter((f) => B.includes(f));

describe('games-saturday: the scene box and the decors', () => {
  it('one box for every place, pale decors (A2)', () => {
    expect([W, H]).toEqual([960, 712]);
    for (const decor of [workshopSvg(), librarySvg(), roomSvg()]) {
      const fill = decor.match(/<rect width="960" height="712" fill="(#[0-9a-f]{6})"/)[1];
      expect(lightness(fill), fill).toBeGreaterThan(90);
    }
  });
});

describe('games-saturday: the dice of the workshop', () => {
  it('the cross folds onto the six faces of a cube; two opposite faces never share an edge in the net', () => {
    const faces = cubeFaces();
    expect(new Set(faces).size).toBe(6);
    expect(faces.every(Boolean)).toBe(true);
    CROSS.forEach(([c, r], i) =>
      CROSS.forEach(([c2, r2], j) => {
        if (Math.abs(c - c2) + Math.abs(r - r2) === 1) expect(faces[j], `${i}–${j}`).not.toBe(OPPOSITE[faces[i]]);
      }),
    );
    // a row of five squares is no net: the roll gives one face twice
    expect(
      new Set(
        cubeFaces([
          [0, 0],
          [1, 0],
          [2, 0],
          [3, 0],
          [4, 0],
          [2, 1],
        ]),
      ).size,
    ).toBeLessThan(6);
    for (let k = 0; k < 6; k += 1) expect(inside(faceAt(k, 6), 40)).toBe(true);
  });

  it('the octahedron’s net: eight equilateral triangles, joined by seven edges, never more than four at a corner', () => {
    const tris = octaNet();
    expect(tris).toHaveLength(8);
    const pt = ([x, y]) => `${x.toFixed(3)},${y.toFixed(3)}`;
    for (const t of tris)
      for (let i = 0; i < 3; i += 1) {
        const [a, b] = [t[i], t[(i + 1) % 3]];
        expect(close(Math.hypot(a[0] - b[0], a[1] - b[1]), TRI, 1e-9)).toBe(true);
      }
    // shared edges: a tree of the eight faces (7 edges); an octahedron's corner holds four faces
    const edges = new Map();
    const corners = new Map();
    tris.forEach((t, i) => {
      for (let k = 0; k < 3; k += 1) {
        const e = [pt(t[k]), pt(t[(k + 1) % 3])].sort().join('|');
        edges.set(e, [...(edges.get(e) ?? []), i]);
        corners.set(pt(t[k]), (corners.get(pt(t[k])) ?? 0) + 1);
      }
    });
    expect([...edges.values()].filter((v) => v.length === 2)).toHaveLength(7);
    expect([...edges.values()].every((v) => v.length <= 2)).toBe(true);
    expect(Math.max(...corners.values())).toBeLessThanOrEqual(4);
    // no two triangles on one another, and the net in its box
    expect(
      new Set(tris.map((t) => pt([(t[0][0] + t[1][0] + t[2][0]) / 3, (t[0][1] + t[1][1] + t[2][1]) / 3]))).size,
    ).toBe(8);
    for (const t of tris)
      for (const [x, y] of t) {
        expect(x).toBeGreaterThanOrEqual(NET.x - 1e-9);
        expect(x).toBeLessThanOrEqual(NET.x + 4 * NET.u + 1e-9);
        expect(y).toBeGreaterThanOrEqual(NET.y - 1e-9);
        expect(y).toBeLessThanOrEqual(NET.y + 3 * NET.u + 1e-9);
      }
  });

  it('the sharings: six faces among three animals evenly only as 2 + 2 + 2; among four, never', () => {
    expect(sharings(6, 3)).toEqual([
      [4, 1, 1],
      [3, 2, 1],
      [2, 2, 2],
    ]);
    expect(sharings(6, 4)).toEqual([
      [3, 1, 1, 1],
      [2, 2, 1, 1],
    ]);
    expect(sharings(6, 4).some(evenOf)).toBe(false);
    expect(sharings(8, 4).filter(evenOf)).toEqual([[2, 2, 2, 2]]);
    expect(sharings(12, 4).filter(evenOf)).toEqual([[3, 3, 3, 3]]);
    const faces = facesOf([3, 2, 1]);
    expect(faces).toEqual(['lapin', 'lapin', 'lapin', 'tortue', 'tortue', 'renard']);
    expect(countsOf(faces, ['lapin', 'tortue', 'renard'])).toEqual([3, 2, 1]);
    expect(extremes([3, 2, 1])).toMatchObject({ most: 'lapin', many: 3, least: 'renard', few: 1 });
    expect(evenOf([0, 0, 0])).toBe(false);
  });

  it('the block 2 × 3 × 5 tips at 22° and 56°; a true die at 45°', () => {
    expect(BLOCK_DIMS).toEqual([2, 3, 5]);
    expect(faceAreas()).toEqual([6, 10, 15]);
    expect(Math.round(tipAngle(2, 5))).toBe(22);
    expect(Math.round(tipAngle(3, 2))).toBe(56);
    expect(close(tipAngle(1, 1), 45)).toBe(true);
  });

  it('what the bench says of a die: outcomes, equally likely or not, faces left or too many', () => {
    expect(etabliLines(6, [2, 2, 2, 0])[1]).toContain('Équiprobables');
    expect(etabliLines(6, [3, 2, 1, 0])[1]).toMatch(
      /^Pas équiprobables : le lapin est sur \$3\$ faces, le renard sur \$1\$/,
    );
    expect(etabliLines(6, [2, 2, 1, 0])[0]).toContain('$1$ face sans animal');
    expect(etabliLines(6, [3, 3, 1, 0])[0]).toContain('il y en a trop');
  });
});

describe('games-saturday: the word table’s rack', () => {
  it('a bag’s tiles and its chances, counted', () => {
    expect(chanceOf('MEDIATHEQUE', 'consonne')).toEqual([5, 11]);
    expect(lettersOf('MEDIATHEQUE')).toBe(9);
    expect(chanceOf('JEUX DE SOCIETE', 'E')).toEqual([4, 13]);
    expect(chanceOf('JEUX DE SOCIETE', 'E|S')).toEqual([5, 13]);
    expect(chanceOf('JEUX DE SOCIETE', 'voyelle')).toEqual([7, 13]);
    expect([9 / gcd(9, 21), 21 / gcd(9, 21)]).toEqual([3, 7]);
    expect(sameFrac([9, 21], [3, 7])).toBe(true);
    expect(sameFrac([9, 14], [9, 23])).toBe(false);
  });

  it('the rack runs from 0 to 1: a tile is 1/n of it, its slots inside the box', () => {
    expect(shareAt(edgeX(5 / 11))).toBeCloseTo(5 / 11, 9);
    expect([shareAt(RACK.x - 50), shareAt(RACK.x + RACK.w + 50)]).toEqual([0, 1]);
    for (const n of [7, 11, 13, 21, 23])
      for (let k = 0; k < n; k += 1) {
        expect(inside(slotAt(k, n))).toBe(true);
        expect(slotAt(k, n)[0]).toBeCloseTo(edgeX((k + 0.5) / n), 9);
      }
    expect(rackLines(11, 5)).toEqual(['$5$ issues favorables sur $11$ issues possibles.', '$p = \\dfrac{5}{11}$']);
    expect(rackLines(21, 9)[1]).toBe('$p = \\dfrac{9}{21} = \\dfrac{3}{7}$');
    expect(rackLines(6, 0)[0]).toContain('impossible');
    expect(rackLines(6, 6)[0]).toContain('certain');
  });
});

describe('games-saturday: the ring of the role-play room', () => {
  it('the k first faces fill the arc 0 to k/n; a point is read back as its share', () => {
    for (const n of [17, 20, 29]) {
      expect(angleOf(0, n)).toBeCloseTo(180 / n, 9);
      expect(angleOf(n - 1, n)).toBeCloseTo(360 - 180 / n, 9);
      for (let i = 0; i < n; i += 1) expect(inside(polar(angleOf(i, n)))).toBe(true);
      // the tokens do not overlap on the circle
      expect(tokenSize(n)).toBeLessThanOrEqual((2 * Math.PI * RING.r) / n);
    }
    expect(angleAt(polar(126))).toBeCloseTo(126, 9);
    expect(decimalAt(polar(0.3 * 360))).toBe(0.3);
    expect(decimalAt(polar(0.7 * 360))).toBe(0.7);
  });

  it('an event and its contrary: no gap, no overlap — a wrong contrary leaves one or the other', () => {
    const A = range(7, 20);
    expect(gapOf(20, A, range(1, 6))).toEqual([]);
    expect(overlapOf(A, range(1, 6))).toEqual([]);
    // « plus de 10 »: « moins de 10 » forgets the face 10, « 10 ou moins » closes the ring
    expect(gapOf(20, range(11, 20), range(1, 9))).toEqual([10]);
    expect(gapOf(20, range(11, 20), range(1, 10))).toEqual([]);
    expect(overlapOf(range(11, 20), range(10, 20))).toHaveLength(10);
    expect(ringLines(20, 14)).toEqual([
      '$p(A) = \\dfrac{14}{20}$ et $p(\\text{non } A) = \\dfrac{6}{20}$.',
      '$\\dfrac{14}{20} + \\dfrac{6}{20} = \\dfrac{20}{20} = 1$',
    ]);
  });
});

describe('games-saturday: the benches of the windows', () => {
  const outside = (s) =>
    String(s)
      .split(/\$[^$]*\$/)
      .join('');
  const typeset = (spec) => {
    const d = spec.draw({ ...spec.first, ...(spec.settle?.(spec.first) ?? {}) });
    for (const s of [spec.tag, ...spec.quests.map((q) => q.ask), ...spec.cases.map((c) => c.label), ...d.lines])
      expect(outside(s), s).not.toMatch(/ [:;!?»]|« /);
  };
  const smallText = (spec, v) =>
    [...spec.draw(v).svg.matchAll(/font-size(?:=|:)"?(\d+(?:\.\d+)?)/g)].map((m) => Number(m[1])).filter((s) => s < 13);

  it('établi: a die built face by face; twelve faces for four animals, then 3 + 3 + 6', () => {
    const S = benchOf({ kind: 'etabli' });
    expect(S.cases.length).toBeGreaterThanOrEqual(2);
    expect(S.cases.length).toBeLessThanOrEqual(4);
    expect(S.cases.some((c) => /piège/.test(c.label))).toBe(true);
    proveBench(
      S,
      [
        { n: 12, a: 3, b: 3, c: 3, d: 3 },
        { n: 12, a: 6, b: 3, c: 3, d: 0 },
      ],
      [{ n: 8, a: 0, b: 0, c: 0, d: 0 }, { n: 12, a: 12, b: 12, c: 12, d: 12 }, { block: true }],
    );
    expect(S.press.add(S.first, 'd').d).toBe(1);
    expect(S.press.n(S.first, '8').n).toBe(8);
    expect(smallText(S, S.first)).toEqual([]);
    typeset(S);
  });

  it('chevalet: tiles on the rack; 1/2 with 14 tiles, 3/4 with fewer than 10', () => {
    const S = benchOf({ kind: 'chevalet' });
    expect(S.cases.some((c) => /piège/.test(c.label))).toBe(true);
    proveBench(
      S,
      [
        { n: 14, k: 7 },
        { n: 8, k: 6 },
      ],
      [
        { n: 2, k: 0 },
        { n: 30, k: 30 },
        { n: 6, k: 5, trap: true },
      ],
    );
    expect(S.settle({ n: 4, k: 9, trap: false }).k).toBe(4);
    expect(S.press.slot({ n: 11, k: 5 }, '7').k).toBe(8);
    expect(smallText(S, S.first)).toEqual([]);
    typeset(S);
  });

  it('anneau: A and its contrary share the ring; p(non A) = 1/4, then p(A) = p(non A)', () => {
    const S = benchOf({ kind: 'anneau' });
    expect(S.cases.some((c) => /piège/.test(c.label))).toBe(true);
    proveBench(
      S,
      [{ k: 15 }, { k: 10 }],
      [
        { n: 4, k: 0 },
        { n: 30, k: 30 },
        { mode: 'dec', p: 0 },
        { mode: 'dec', p: 1 },
        { n: 20, k: 10, trap: true },
      ],
    );
    // a tap on face f: A becomes the faces f to n
    expect(S.press.tok({ n: 20, k: 14 }, '7').k).toBe(14);
    expect(smallText(S, S.first)).toEqual([]);
    typeset(S);
  });
});
