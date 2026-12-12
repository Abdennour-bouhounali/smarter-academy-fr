// « Les carreaux de ciment »: its maths exact (the moves of a motif, the verdict on HIS tracing told by HIS tracing, the
// rosace's click and fold, the stamps), every drawing inside its scene, the benches of its windows proved.
import { describe, expect, it } from 'vitest';
import { proveBench } from '../../../../test/benchProof';
import { STORY } from '../../../college/3e/espace_geometrie/rotations-et-homotheties/frises-pavages-rosaces/world/story';
import {
  ARM,
  FLAG,
  FLAG_SHORT,
  H,
  W,
  backOn,
  coincide,
  flagLook,
  floorNode,
  foldsOn,
  hookSvg,
  inTile,
  move,
  panelOf,
  panelSvg,
  petal,
  reflectAll,
  rosaceOf,
  rosaceSvg,
  rot,
  rotAll,
  scaleAll,
  stampPoly,
  stampsOf,
  tracingVerdict,
  wallPx,
} from './field';
import { axesOf, benchOf, lands, stripOf } from './labs';
import { face, hook, hookBox } from './art';
import { motifsOf, moved } from './places/mur';
import mur from './places/mur';
import rosace from './places/rosace';
import sol from './places/sol';

const set = (id) => STORY.places.find((p) => p.id === id).set;
const inside = ([x, y]) => x >= 0 && x <= W && y >= 0 && y <= H;

describe('the maths of the tiles', () => {
  it('a quarter turn and a half turn are exact', () => {
    expect(rot([3, 1], 90)).toEqual([-1, 3]);
    expect(rot([3, 1], 180)).toEqual([-3, -1]);
    expect(rot([2, 5], -90, [1, 1])).toEqual([5, 0]);
  });
  it('HIS tracing: on the motif, too big, elsewhere, pointing elsewhere, its pennant on the other side', () => {
    const target = inTile(FLAG, 1, 0);
    expect(tracingVerdict(move(FLAG, [20, 0]), target)).toBe('ok');
    expect(tracingVerdict(scaleAll(FLAG, 2, [10, 10]), target)).toMatchObject({ why: 'size', his: 28, want: 14 });
    expect(tracingVerdict(FLAG, target)).toEqual({ why: 'far', d: 20 });
    expect(tracingVerdict(rotAll(target, 180, [30, 10]), target)).toMatchObject({
      why: 'points',
      his: 'vers la gauche',
      want: 'vers la droite',
    });
    const flipped = reflectAll(target, [0, 10], [40, 10]);
    expect(tracingVerdict(flipped, target)).toEqual({ why: 'sits', his: 'en bas', want: 'en haut' });
  });
  it('the short flag is never an image of the flag', () => {
    expect(flagLook(FLAG_SHORT).pole).toBe(flagLook(FLAG).pole);
    for (const deg of [0, 90, 180, 270]) expect(coincide(rotAll(FLAG, deg, [10, 10]), FLAG_SHORT)).toBe(false);
    expect(coincide(reflectAll(FLAG, [10, 0], [10, 20]), FLAG_SHORT)).toBe(false);
  });
  it('every sample of the wall: motif 2 inside its panel, its move played by the place', () => {
    const M = set('mur');
    for (const c of [...M.samples, ...M.predict, M.reverse]) {
      const { m1, m2 } = motifsOf(c);
      expect(coincide(moved(c.move, m1), m2)).toBe(true);
      for (const [x, y] of [...m1, ...m2]) {
        expect(x).toBeGreaterThanOrEqual(0);
        expect(x).toBeLessThanOrEqual(c.w);
        expect(y).toBeGreaterThanOrEqual(0);
        expect(y).toBeLessThanOrEqual(c.h);
      }
    }
  });
  it('the rosace clicks back every 360° ÷ n, folds on n axes; the pinwheel clicks and never folds', () => {
    for (const n of [5, 6, 8, 12, 18]) {
      const R = rosaceOf(n);
      expect(backOn(R, 360 / n)).toBe(true);
      expect(backOn(R, 360 / n / 2)).toBe(false);
      let axes = 0;
      for (let k = 0; k < 2 * n; k += 1) if (foldsOn(R, 90 + (90 * k) / n)) axes += 1;
      expect(axes).toBe(n);
    }
    const mill = rosaceOf(4, ARM);
    expect(backOn(mill, 90)).toBe(true);
    for (let d = 0; d < 180; d += 7.5) expect(foldsOn(mill, d)).toBe(false);
  });
  it('the stamps: 22,5° closes with 16, 65° passes the turn after 6 steps, 18° closes with 20', () => {
    expect(stampsOf(22.5)).toEqual({ n: 16, closes: true, over: null });
    expect(stampsOf(65)).toEqual({ n: 6, closes: false, over: 390 });
    expect(stampsOf(18)).toEqual({ n: 20, closes: true, over: null });
    expect(stampsOf(40).n).toBe(9);
  });
});

describe('every drawing inside its scene', () => {
  it('the panels of the wall', () => {
    for (const c of set('mur').samples) {
      const P = panelOf(c.w, c.h);
      const { m1, m2 } = motifsOf(c);
      for (const p of [...m1, ...m2]) expect(inside(wallPx(P, p))).toBe(true);
      expect(panelSvg(P, [m1, m2], { circled: [0, 1] })).toContain('data-tw-motif="1"');
    }
  });
  it('the rosaces and the stamps', () => {
    for (const n of [8, 12, 18]) expect(rosaceSvg(rosaceOf(n)).match(/data-tw-petal/g)).toHaveLength(n);
    const pin = floorNode([480, 356]);
    for (let i = 0; i < 16; i += 1) for (const p of stampPoly(pin, 90 + 22.5 * i)) expect(inside(p)).toBe(true);
    expect(petal(30)[1][1]).toBeLessThan(40);
  });
  it('the opening question and Zéro’s face draw', () => {
    expect(hook()).toBe(hookSvg());
    expect(hookBox).toBe('0 0 480 500');
    expect(face()).toContain('<rect');
  });
  it('the three places are modules the engine can enter', () => {
    for (const p of [mur, rosace, sol]) expect(typeof p.enter).toBe('function');
  });
});

describe('the benches of the windows', () => {
  it('the tracing: a strip played by its move', () => {
    expect(coincide(stripOf('flip', 3)[2], move(FLAG, [40, 0]))).toBe(true);
    expect(coincide(stripOf('half', 3)[2], move(FLAG, [40, 0]))).toBe(true);
    expect(coincide(stripOf('quarter', 3)[2], move(FLAG, [40, 0]))).toBe(false);
    expect(coincide(stripOf('slide', 5)[4], move(FLAG, [80, 0]))).toBe(true);
    proveBench(
      benchOf({ kind: 'calque' }),
      [{ n: 3 }, { op: 'slide', n: 5 }],
      [
        { op: 'grow', n: 2 },
        { op: 'quarter', n: 5 },
      ],
    );
  });
  it('the rosace: n petals, the tracing turned, the axes', () => {
    expect(lands(9, 40)).toBe(true);
    expect(lands(9, 30)).toBe(false);
    expect(lands(24, 15)).toBe(true);
    expect(axesOf(4, false)).toBe(0);
    proveBench(
      benchOf({ kind: 'rosace' }),
      [{ sym: false }, { n: 9, theta: 80 }],
      [
        { n: 3, theta: 0 },
        { n: 24, theta: 360 },
        { n: 7, theta: 51 },
      ],
    );
  });
  it('the stamp: the angle typed, the pin moved', () => {
    proveBench(
      benchOf({ kind: 'tampon' }),
      [{ alpha: 9 }, { alpha: 150 }],
      [{ alpha: 1 }, { alpha: 180 }, { alpha: 7.5, dx: 2 }, { alpha: 65, dx: -2 }],
    );
  });
});
