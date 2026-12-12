// KIT2D GESTURES S3 — core/quant.js: the tape's points (§3.1, §3.2 C3, §5.1). The local copy of the thinning rule is
// checked against kit2d's REAL tape (resume.js createTape) on recorded samples.
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { seeded } from '../../resume';
import {
  BOX_ASPECT,
  TAPE_STEP,
  TAPE_UNITS,
  fromScene,
  q,
  round,
  tapeOf,
  thin,
  thinner,
  toScene,
  unitsOf,
} from '../core/quant';
import { densePath, installDom, stageRun, tokens } from './s3-tape-harness';

describe('quant — the pure formula', () => {
  it('the constants are the tape’s', () => {
    expect(TAPE_UNITS).toBe(3840);
    expect(TAPE_STEP).toBe(24);
    expect(TAPE_UNITS * BOX_ASPECT).toBe(2848);
  });
  it('units are measured against the box, 3840 across, at any size', () => {
    expect(unitsOf({ left: 10, top: 20, width: 960 }, 10 + 480, 20 + 356)).toEqual([1920, 1424]);
    expect(unitsOf({ left: 0, top: 0, width: 1920 }, 960, 712)).toEqual([1920, 1424]);
  });
  it('rounds as the tape does, −0 written as 0', () => {
    expect(round([2.5, -2.5])).toEqual([3, -2]);
    const [a, b] = round([-0.3, 0.2]);
    expect(Object.is(a, 0)).toBe(true);
    expect(Object.is(b, 0)).toBe(true);
  });
  it('the kit’s 960 × 712 viewBox maps a unit to a quarter, exactly', () => {
    expect(toScene([1920, 1424], [960, 712])).toEqual([480, 356]);
    expect(toScene([1, 3], [960, 712])).toEqual([0.25, 0.75]);
    expect(q([3839.6, 0.4], [960, 712])).toEqual([960, 0]);
  });
  it('« meet »: another viewBox shape is centred, a viewBox origin is kept', () => {
    // 960 × 768 in a 960 / 712 box: height decides (s = 2848 / 768), centred across
    const s = 2848 / 768;
    const off = (3840 - 960 * s) / 2;
    expect(toScene([off, 0], [960, 768])).toEqual([0, 0]);
    expect(toScene([3840 - off, 2848], [960, 768])[1]).toBe(768);
    expect(toScene([0, 0], [-100, 50, 960, 712])).toEqual([-100, 50]);
    expect(fromScene(toScene([1234, 567], [0, 0, 800, 600]), [0, 0, 800, 600])).toEqual([1234, 567]);
  });
  it('thin: dropped under 24 units from the last KEPT point, kept at 24', () => {
    expect(thin([0, 0], [23.99, 0])).toBe(false);
    expect(thin([0, 0], [24, 0])).toBe(true);
    expect(thin([0, 0], [14.4, 19.2])).toBe(true); // 24 exactly
    const th = thinner([0, 0]);
    expect(th.move([10, 0])).toBeNull();
    expect(th.move([20, 0])).toBeNull();
    expect(th.move([25, 0])).toEqual([25, 0]);
    expect(th.anchor()).toEqual([25, 0]);
    expect(th.move([30, 0])).toBeNull();
    expect(th.release()).toEqual([30, 0]);
    expect(th.release()).toBeNull();
  });
  it('tapeOf: the down, the kept moves, the tail, the release — rounded', () => {
    const t = tapeOf([
      { t: 'd', u: [0.4, 0.4] },
      { t: 'm', u: [10, 0] },
      { t: 'm', u: [24.6, 0.2] },
      { t: 'm', u: [30.2, 0] },
      { t: 'r', u: [31.7, 0] },
    ]);
    expect(t).toEqual([
      { t: 'd', n: [0, 0] },
      { t: 'm', n: [25, 0] },
      { t: 'm', n: [30, 0] },
      { t: 'r', n: [32, 0] },
    ]);
  });
});

describe('quant — the local copy agrees with resume.js on recorded samples', () => {
  let undo;
  beforeAll(() => {
    undo = installDom();
  });
  afterAll(() => undo());

  const rects = [
    { left: 0, top: 0, width: 960 },
    { left: 13.37, top: 41.2, width: 937.3 },
    { left: 200.5, top: 7, width: 1351.9 },
  ];
  const seeds = [1, 7, 42, 2026, 31337];
  for (const rect of rects)
    for (const seed of seeds)
      it(`box ${rect.width} px, seed ${seed}`, () => {
        const rand = seeded(seed);
        const run = stageRun({ rect, build: () => ({ state: () => null }) });
        const all = [];
        // three strokes: one ends on a release, one on a cancel, one goes outside the box (negative units)
        const strokes = [
          densePath(rand, { from: [1500.37, 900.81], moves: 90, stepMax: 11 }),
          densePath(rand, { from: [300.2, 2400.6], moves: 40, stepMax: 30, end: 'x' }),
          densePath(rand, { from: [40.5, 30.5], moves: 60, stepMax: 7 }).map((s, i) =>
            s.t === 'm' && i % 7 === 0 ? { ...s, u: [-s.u[0] / 3, -s.u[1] / 5] } : s,
          ),
        ];
        for (const path of strokes) {
          run.drive(path);
          all.push(...path);
        }
        // the units the tape measured: clientX back to units, exactly as resume.js does
        const r = run.dom.box.getBoundingClientRect();
        const measured = all.map((s) => {
          const [cx, cy] = run.clientOf(s.u);
          return { t: s.t, u: unitsOf(r, cx, cy) };
        });
        expect(tokens(run.tape)).toEqual(tapeOf(measured));
        expect(tokens(run.tape).length).toBeLessThan(all.length); // the samples did thin
      });
});
