// « La fête foraine »: its maths exact (the quarter turns with no float dust, the verdicts on HIS basket and HIS
// template told by HIS numbers, a ray's measures), every drawing inside its scene, the benches of its windows proved.
import { describe, expect, it } from 'vitest';
import { proveBench } from '../../../../test/benchProof';
import { STORY } from '../../../college/3e/espace_geometrie/rotations-et-homotheties/rotation/world/story';
import {
  H,
  PARK,
  SUN,
  W,
  WHEEL,
  angleOf,
  basketVerdict,
  dist,
  hookSvg,
  parkPx,
  polar,
  rayMeasures,
  rayOf,
  reading,
  ropeSnap,
  rot,
  rotPoly,
  sunPx,
  templateOf,
  templateVerdict,
  txtN,
  wheelPx,
  wheelSvg,
} from './field';
import { benchOf, lampImage, plateImage, sunOf } from './labs';
import { face, hook, hookBox } from './art';
import arche from './places/arche';
import grue from './places/grue';
import roue from './places/roue';

/** The area of a polygon (the shoelace formula): the test's own. */
const area = (poly) =>
  Math.abs(
    poly.reduce((s, p, i) => s + p[0] * poly[(i + 1) % poly.length][1] - poly[(i + 1) % poly.length][0] * p[1], 0),
  ) / 2;
const set = (id) => STORY.places.find((p) => p.id === id).set;
const inside = ([x, y], m = 0) => x >= m && x <= W - m && y >= 56 && y <= H;

describe('the maths of the fair', () => {
  it('a quarter turn is exact; any turn keeps the distance to the centre', () => {
    expect(rot([3, 1], 90)).toEqual([-1, 3]);
    expect(rot([3, 1], -90)).toEqual([1, -3]);
    expect(rot([3, 1], 180)).toEqual([-3, -1]);
    expect(rot([2, 5], 90, [1, 1])).toEqual([-3, 2]);
    for (const a of [17, 60, 95, 233]) expect(dist(rot([4.5, -2], a))).toBeCloseTo(dist([4.5, -2]), 9);
    expect(area(rotPoly(set('grue').crate.poly, 37))).toBeCloseTo(16, 6);
  });
  it('the ring reads an angle with its sens, never a negative number', () => {
    expect(reading(90)).toEqual({ alpha: 90, sens: 'ccw' });
    expect(reading(-65)).toEqual({ alpha: 65, sens: 'cw' });
    expect(reading(295)).toEqual({ alpha: 65, sens: 'cw' });
  });
  it('the rope snaps to whole metres and 5°', () => {
    expect(ropeSnap(polar(9.3, 61.4))).toEqual({ r: 9, a: 60 });
    expect(ropeSnap(polar(30, 10))).toEqual({ r: WHEEL.R, a: 10 });
  });
  it('HIS basket: the distance, the angle or the sens told by HIS numbers', () => {
    const A = set('roue').lampA;
    const lamp = { r: A.r, a: A.a };
    const t = { alpha: A.alpha, sens: A.sens };
    expect(basketVerdict(lamp, t, { len: 9, ang: 150 })).toBe('ok');
    expect(basketVerdict(lamp, t, { len: 11, ang: 150 })).toEqual({ why: 'distance', len: 11, alpha: 90, sens: 'ccw' });
    expect(basketVerdict(lamp, t, { len: 9, ang: 120 })).toEqual({ why: 'angle', len: 9, alpha: 60, sens: 'ccw' });
    expect(basketVerdict(lamp, t, { len: 9, ang: 330 })).toEqual({ why: 'sens', len: 9, alpha: 90, sens: 'cw' });
    const B = set('roue').lampB;
    expect(basketVerdict({ r: B.r, a: B.a }, { alpha: B.alpha, sens: B.sens }, { len: 12, ang: 55 })).toBe('ok');
  });
  it('HIS template: slid, turned the other way, laid elsewhere, flipped — the design’s cases', () => {
    const c = set('grue').stand;
    const turn = { alpha: c.alpha, sens: c.sens };
    const pin = rot(c.poly[c.pin], 90);
    expect(pin).toEqual([-1, -3]);
    expect(templateVerdict(c.poly, c.pin, turn, { p: pin, a: 90, f: false })).toBe('ok');
    // slid: its counter's corner on the right spot, facing as on the pallet
    expect(templateOf(c.poly, c.pin, { p: pin, a: 0, f: false })).toEqual([
      [-4, -3],
      [-1, -3],
      [-1, -1],
      [-3, 0],
    ]);
    expect(templateVerdict(c.poly, c.pin, turn, { p: pin, a: 0, f: false }).why).toBe('slid');
    expect(templateVerdict(c.poly, c.pin, turn, { p: pin, a: -90, f: false }).why).toBe('sens');
    const far = templateVerdict(c.poly, c.pin, turn, { p: [1, -1], a: 90, f: false });
    expect(far.why).toBe('place');
    expect([Math.round(far.d * 10) / 10, Math.round(far.d0 * 10) / 10]).toEqual([1.4, 3.2]);
    expect(templateVerdict(c.poly, c.pin, turn, { p: pin, a: 90, f: true }).why).toBe('flip');
    expect(templateVerdict(c.poly, c.pin, turn, { p: pin, a: 45, f: false }).why).toBe('angle');
    // the booth: 60° ↻, off the nodes; the template's magnet takes its pin there
    const b = set('grue').booth;
    const bp = rot(b.poly[b.pin], -60);
    expect(templateVerdict(b.poly, b.pin, { alpha: 60, sens: 'cw' }, { p: bp, a: -60, f: false })).toBe('ok');
    // every case of the predictions can be won with the template's 15° snaps
    for (const k of set('grue').predict) {
      const d = k.sens === 'cw' ? -k.alpha : k.alpha;
      const a = ((((d + 180) % 360) + 360) % 360) - 180;
      expect(Math.abs(a) % 15).toBe(0);
      expect(templateVerdict(k.poly, k.pin, k, { p: rot(k.poly[k.pin], d), a: a === -180 ? 180 : a, f: false })).toBe(
        'ok',
      );
    }
  });
  it('one ray of the sun: 1,5 m, 1,8 m, 1,2 m, 1,08 m², about 74°', () => {
    const m = rayMeasures();
    expect([m.side, m.base, m.height, m.area]).toEqual([1.5, 1.8, 1.2, 1.08]);
    expect(Math.round(m.tipAngle)).toBe(74);
    // the tags and the labels of ray 1 are written from these measures
    expect([txtN(m.side), txtN(m.base), txtN(m.area)]).toEqual(['1,5', '1,8', '1,08']);
    const T = rayOf(3)[1];
    expect(angleOf(T)).toBe(90);
    // ray 1 turned 120° lies on ray 3
    rotPoly(rayOf(1), 120).forEach((p, i) => expect(dist(p, rayOf(3)[i])).toBeLessThan(1e-6));
  });
});

describe('every drawing inside its scene', () => {
  it('the wheel, its lamps and the basket', () => {
    expect(inside(wheelPx([0, WHEEL.R]))).toBe(true);
    expect(inside(wheelPx([0, -WHEEL.R]))).toBe(true);
    expect(inside(wheelPx([-WHEEL.R, 0]))).toBe(true);
    expect(inside(wheelPx([WHEEL.R, 0]))).toBe(true);
    expect(wheelSvg(0)).toContain('data-ff-nacelle="11"');
  });
  it('the car park: every footprint and its image', () => {
    const S = set('grue');
    for (const c of [S.crate, S.stand, S.booth, ...S.predict, S.churros]) {
      const d = c.sens === 'cw' ? -c.alpha : c.alpha;
      for (const p of [...c.poly, ...rotPoly(c.poly, d)]) expect(inside(parkPx(p)), JSON.stringify(p)).toBe(true);
    }
    expect(inside(parkPx([PARK.x0, PARK.y0]))).toBe(true);
    expect(inside(parkPx([PARK.x1, PARK.y1]))).toBe(true);
  });
  it('the sun: its tips', () => {
    for (let k = 1; k <= SUN.n; k += 1) expect(inside(sunPx(rayOf(k)[1]))).toBe(true);
  });
  it('the opening question and Zéro’s face draw', () => {
    expect(hook()).toBe(hookSvg());
    expect(hookBox).toBe('0 0 480 500');
    expect(face()).toContain('<rect');
  });
  it('the three places are modules the engine can enter', () => {
    for (const p of [roue, grue, arche]) expect(typeof p.enter).toBe('function');
  });
});

describe('the benches of the windows', () => {
  it('the wheel: the image of a lamp', () => {
    expect(lampImage({ r: 6, a: 30, alpha: 120, sens: 'cw' }).to).toBe(270);
    proveBench(
      benchOf({ kind: 'roue' }),
      [{ alpha: 120, sens: 'cw' }, { alpha: 360 }],
      [
        { r: 1, alpha: 0 },
        { r: 8, alpha: 360, sens: 'cw' },
      ],
    );
  });
  it('the car park: the image of a footprint', () => {
    expect(plateImage({ ox: 0, oy: 0, alpha: 90, sens: 'ccw' })[0]).toEqual([-1, 1]);
    proveBench(
      benchOf({ kind: 'plaque' }),
      [{ alpha: 90 }, { ox: 1, oy: 1 }],
      [{ alpha: 0 }, { alpha: 360, ox: 6, oy: -6 }, { alpha: 270, sens: 'cw' }],
    );
  });
  it('the sun: the angle, the strip, the plexiglas', () => {
    expect(sunOf({ n: 5, h: 0.6, half: 0.45 }).strip).toBe(12);
    expect(sunOf({ n: 6, h: 1.2, half: 0.9 }).garland).toBeCloseTo(sunOf({ n: 6, h: 1.2, half: 0.9 }).tip, 9);
    proveBench(
      benchOf({ kind: 'soleil' }),
      [{ n: 5, h: 0.6, half: 0.45 }, { n: 6 }],
      [
        { n: 3, h: 0.2, half: 0.1 },
        { n: 12, h: 1.6, half: 1 },
      ],
    );
  });
});
