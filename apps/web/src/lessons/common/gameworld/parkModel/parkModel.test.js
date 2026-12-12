// « La maquette du parc »: the world's geometry is exact, and its three rule windows' benches hold (benchProof.js).
import { describe, expect, it } from 'vitest';
import { proveBench } from '../../../../test/benchProof';
import {
  ABRI,
  PYR_FOLD,
  abriNet,
  abriSolid,
  allAt,
  buildsFor,
  bumps,
  cav,
  closes,
  cubeNet,
  faceView,
  folded,
  hiddenParts,
  leftView,
  pave,
  pyrNet,
  pyrSolid,
  sectorAngle,
  topView,
} from './field';
import { NETS, benchOf, gOf, netAt, rowsOf } from './labs';

const near = (a, b, e = 1e-6) => Math.abs(a - b) < e;
const deg = (r) => (r * 180) / Math.PI;

describe('the views of a build', () => {
  it('face, top and left views, read by hand', () => {
    const rows = [
      [2, 3, 1],
      [1, 1, 0],
    ];
    expect(faceView(rows)).toEqual([2, 3, 1]);
    expect(topView(rows)).toEqual([
      [1, 1, 1],
      [1, 1, 0],
    ]);
    // seen from the left, the back row is on the left, the front row on the right
    expect(leftView(rows)).toEqual([1, 3]);
  });
  it('the builds of a face view and a top view: counted one by one', () => {
    const all = buildsFor(
      [2, 3, 1],
      [
        [1, 1, 1],
        [1, 1, 0],
      ],
    );
    // front file a: (2,1) (2,2) (1,2) → 3; file b: 3 the same way → 5; file c: 1 → 1; 3 × 5 × 1 = 15
    expect(all).toHaveLength(15);
    const sizes = all.map((r) => r.flat().reduce((s, h) => s + h, 0));
    expect([Math.min(...sizes), Math.max(...sizes)]).toEqual([8, 11]);
  });
});

describe('the nets fold exactly', () => {
  it('the eleven nets of the cube close; the two bad cartons bump', () => {
    const cube = pave(1, 1, 1);
    const shapes = NETS.filter((n) => n.cells);
    expect(shapes).toHaveLength(13);
    for (const n of shapes) {
      const net = cubeNet(n.cells);
      const pts3 = folded(net, allAt(net, 90));
      if (n.bad) expect(bumps(pts3).length, n.name).toBeGreaterThan(0);
      else expect(bumps(pts3), JSON.stringify(n.cells)).toEqual([]);
    }
    // the eleven are different: no two the same up to turning and turning over
    const canon = (cells) => {
      const forms = [];
      let c = cells;
      for (let f = 0; f < 2; f += 1) {
        for (let r = 0; r < 4; r += 1) {
          c = c.map(([x, y]) => [-y, x]);
          const mx = Math.min(...c.map((p) => p[0]));
          const my = Math.min(...c.map((p) => p[1]));
          forms.push(JSON.stringify(c.map(([x, y]) => [x - mx, y - my]).sort((a, b) => a[0] - b[0] || a[1] - b[1])));
        }
        c = c.map(([x, y]) => [-x, y]);
      }
      return forms.sort()[0];
    };
    const good = shapes.filter((n) => !n.bad).map((n) => canon(n.cells));
    expect(new Set(good).size).toBe(11);
    expect(cube.F).toHaveLength(6);
  });

  it('the abri: its roof closes at 126,87° (two 5-cm slopes over a 6-cm span, 4 cm high)', () => {
    expect(ABRI.s ** 2).toBe((ABRI.b / 2) ** 2 + ABRI.h ** 2);
    const roof = 180 - deg(Math.atan2(ABRI.h, ABRI.b / 2));
    expect(near(roof, 126.8699, 1e-4)).toBe(true);
    const net = abriNet();
    const shut = folded(net, { toitG: roof, toitD: roof, pignonAv: 90, pignonAr: 90 });
    expect(closes(shut, abriSolid())).toBe(true);
    const ajar = folded(net, { toitG: roof, toitD: roof, pignonAv: 80, pignonAr: 90 });
    expect(closes(ajar, abriSolid())).toBe(false);
  });

  it('the pyramid: lateral faces at 114,44°, its four triangles close it', () => {
    // between the square and a triangle: 180° minus the angle of the apothem (√146) with the ground (half side 5)
    expect(near(PYR_FOLD.lat, 180 - deg(Math.atan2(11, 5)), 1e-4)).toBe(true);
    const net = pyrNet(['S', 'E', 'N', 'W']);
    expect(closes(folded(net, allAt(net, PYR_FOLD.lat)), pyrSolid())).toBe(true);
    const three = pyrNet(['S', 'E', 'N']);
    expect(closes(folded(three, allAt(three, PYR_FOLD.lat)), pyrSolid())).toBe(false);
  });

  it('a cone of radius 2 and slant 5 unrolls into a sector of 144°', () => {
    expect(sectorAngle(2, 5)).toBe(144);
  });
});

describe('cavalier perspective', () => {
  it('a receding edge of depth d is drawn d × k long, at the angle a', () => {
    const [x, y] = cav([0, 0, 4], 0.5, 45);
    expect(near(Math.hypot(x, y), 2)).toBe(true);
    expect(near(deg(Math.atan2(y, x)), 45)).toBe(true);
  });
  it('a box hides three edges; the abri’s left slope shows past 53,13°', () => {
    const box = hiddenParts(pave(6, 2, 4));
    expect(box.edges.filter(Boolean)).toHaveLength(3);
    // faces[1] is the left slope: hidden at 45°, seen at 55°
    expect(hiddenParts(abriSolid(), 0.5, 45).faces[1]).toBe(true);
    expect(hiddenParts(abriSolid(), 0.5, 55).faces[1]).toBe(false);
  });
});

describe('the three benches of the rule windows', () => {
  it('a build is nine digits, both ways', () => {
    const rows = [
      [2, 3, 1],
      [1, 1, 0],
      [0, 0, 0],
    ];
    expect(rowsOf(gOf(rows))).toEqual(rows);
  });
  it('« Les vues »: a square face of 5 blocks, the muret of 8', () => {
    proveBench(
      benchOf({ kind: 'vues' }),
      [{ g: '220100000' }, { g: '231110000' }],
      [{ g: '444444444' }, { g: '000000000' }],
    );
  });
  it('« Le patron »: a cube net that is not the cross, a bad carton', () => {
    const bad = NETS.findIndex((n) => n.bad);
    proveBench(
      benchOf({ kind: 'patron' }),
      [
        { i: 0, a: 100 },
        { i: bad, a: 100 },
      ],
      [
        { i: NETS.length - 2, a: 100 },
        { i: NETS.length - 1, a: 100 },
        { i: 10, a: 50 },
      ],
    );
    // the abri and the pyramid of the bench close at 100 %
    const ab = netAt(NETS.length - 2, 100);
    expect(closes(folded(ab.net, ab.angles), abriSolid())).toBe(true);
    const py = netAt(NETS.length - 1, 100);
    expect(closes(folded(py.net, py.angles), pyrSolid())).toBe(true);
  });
  it('« La perspective »: k = 0,75 on the estrade, the abri’s left slope shown', () => {
    proveBench(
      benchOf({ kind: 'cavaliere' }),
      [{ k: 0.75 }, { s: 'abri', a: 55 }],
      [
        { k: 0.3, a: 30 },
        { k: 1, a: 60 },
        { s: 'pyr', k: 1, a: 60 },
      ],
    );
  });
});
