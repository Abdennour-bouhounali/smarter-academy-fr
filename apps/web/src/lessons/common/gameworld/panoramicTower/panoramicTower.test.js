// « La tour panoramique »: its frames are orthonormal and near-square, the shaft IS the axis of ordinates, its pure
// helpers (the line in a frame, the column's slots, the wire, the controls, the hooks) say what the places draw.
import { describe, expect, it } from 'vitest';
import { LAB_BOX, LAB_FRAME, labPoints } from './labs';
import { nodeAt, settingOf, stepSlots, wireOf } from './places/facade';
import { hookQuotients } from './places/monte';
import { plateAt, slotsOf } from './places/verre';
import { affineTex } from './places/common';
import {
  CAB,
  FRAMES,
  H,
  SHAFT,
  W,
  boundsOf,
  cabinSvg,
  clipLine,
  frameOf,
  gridSvg,
  lastSecond,
  shaftSvg,
} from './tower';

describe('the frames (A19: orthonormal, near-square)', () => {
  it('one unit for a second across and a level up, in every place and in the lab', () => {
    for (const F of [...Object.values(FRAMES), LAB_FRAME]) {
      expect(F.px(1) - F.px(0)).toBe(F.U);
      expect(F.py(0) - F.py(1)).toBe(F.U);
      expect(F.w / F.xMax).toBe(F.h / (F.yMax - F.yMin));
    }
  });
  it('no frame is a strip: the longer side is at most 1,3 times the other', () => {
    for (const [id, F] of Object.entries({ ...FRAMES, lab: LAB_FRAME })) {
      const ratio = Math.max(F.w, F.h) / Math.min(F.w, F.h);
      expect(ratio, id).toBeLessThanOrEqual(1.3);
    }
  });
  it('the frame, the shaft, the cabin above the top level and the labels stay inside the scene', () => {
    for (const [id, F] of Object.entries(FRAMES)) {
      const b = boundsOf(F);
      expect(b.x0, id).toBeGreaterThanOrEqual(0);
      expect(b.x1, id).toBeLessThanOrEqual(W);
      expect(b.y0, id).toBeGreaterThanOrEqual(0);
      expect(b.y1, id).toBeLessThanOrEqual(H);
      // the cabin, as tall as a person, at the highest level a trip reaches (yMax − 1)
      expect(F.py(F.yMax - 1) - CAB.h, id).toBeGreaterThanOrEqual(0);
    }
    expect(LAB_FRAME.px(LAB_FRAME.xMax) + 24).toBeLessThanOrEqual(LAB_BOX.w);
    expect(LAB_FRAME.py(LAB_FRAME.yMin) + 8).toBeLessThanOrEqual(LAB_BOX.h);
  });
  it('the shaft IS the axis of ordinates (A9): the cabin’s floor is at the level’s own ordinate, against the axis', () => {
    const F = FRAMES.facade;
    for (const lv of [-4, 0, 5, 13])
      expect(cabinSvg(F, lv)).toContain(`translate(${F.ox - SHAFT.left + 2} ${F.py(lv)})`);
    expect(shaftSvg(F)).toContain(`data-pt-ytick="-4"`);
    expect(shaftSvg(F)).toContain('>−4<'); // a true minus sign on the car park's levels
    expect(gridSvg(F)).toContain('data-pt-under'); // under the ground: under the axis of abscissas
    expect(gridSvg(FRAMES.verre)).not.toContain('data-pt-under');
  });
  it('a frame maps back: xAt(px(x)) = x, yAt(py(y)) = y', () => {
    const F = frameOf({ U: 30, ox: 100, oy: 400, xMax: 10, yMin: -2, yMax: 8 });
    expect(F.xAt(F.px(7))).toBe(7);
    expect(F.yAt(F.py(-2))).toBe(-2);
  });
});

describe('the pure helpers', () => {
  it('clipLine keeps a line inside its frame; lastSecond counts its whole seconds', () => {
    const F = FRAMES.facade;
    expect(clipLine(F, 2, -3)).toEqual([
      [0, -3],
      [8, 13],
    ]);
    expect(clipLine(F, -2, 8).at(-1)).toEqual([6, -4]);
    expect(clipLine(F, 1, 40)).toBe(null);
    expect(lastSecond(F, 2, -3)).toBe(8);
    expect(lastSecond(F, -1, -1)).toBe(3);
    expect(lastSecond(F, -1, 10, 10)).toBe(10);
  });
  it('the column at 4 s of 2x + 3: the start once, then four panels of 2 — 3 + 4 × 2 = 11', () => {
    const s = slotsOf(2, 3, 4);
    expect(s.map((x) => x.kind)).toEqual(['gold', 'blue', 'blue', 'blue', 'blue']);
    expect(s.at(-1).y1).toBe(11);
    expect(s.reduce((t, x) => t + (x.y1 - x.y0), 0)).toBe(plateAt(2, 3, 4));
    expect(plateAt(3, 2, 4)).toBe(14); // Clara's plate
  });
  it('the wire through two lights; two lights of one second make none', () => {
    expect(
      wireOf([
        [0, 4],
        [5, 9],
      ]),
    ).toEqual([1, 4]);
    expect(
      wireOf([
        [2, 1],
        [6, 9],
      ]),
    ).toEqual([2, -3]);
    expect(
      wireOf([
        [3, 1],
        [3, 9],
      ]),
    ).toBe(null);
    expect(wireOf([[0, 4]])).toBe(null);
  });
  it('a light snaps to the lattice, inside the frame', () => {
    const F = FRAMES.facade;
    expect(nodeAt(F.px(3) + 9, F.py(-2) - 11)).toEqual([3, -2]);
    expect(nodeAt(0, 0)).toEqual([0, F.yMax]);
    expect(nodeAt(5000, 5000)).toEqual([F.xMax, F.yMin]);
  });
  it('the two controls make the cabin: its sense, its start', () => {
    expect(settingOf(2, -3, true, false)).toEqual([2, -3]);
    expect(settingOf(2, -3, true, true)).toEqual([2, 3]);
    expect(settingOf(-1, 10, true, true)).toEqual([1, 10]);
  });
  it('the step copies follow the line second after second', () => {
    expect(stepSlots(2, 1)).toEqual([1, 2, 3, 4].map((x) => ({ x, y: 2 * x + 1 })));
  });
  it('the hooks: 36 ways to hook the tape and the stopwatch on a pair of readings', () => {
    expect(hookQuotients({ x1: 2, y1: 5, x2: 6, y2: 13 })).toHaveLength(36);
  });
  it('ax + b is written as on paper', () => {
    expect(affineTex(2, 3)).toBe('2x + 3');
    expect(affineTex(1, -4)).toBe('x - 4');
    expect(affineTex(-1, 8)).toBe('-x + 8');
    expect(affineTex(-2, 0)).toBe('-2x');
  });
  it('the lab draws the points of its line inside its frame', () => {
    expect(labPoints(2, 1).at(-1)).toEqual([4, 9]);
    expect(labPoints(-1, 8)[0]).toEqual([0, 8]);
  });
});
