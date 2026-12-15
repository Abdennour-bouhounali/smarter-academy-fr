// « Le jour du déménagement »: the scene box, the pale decors (A2), the property cards that play HIS lit labels, the
// maths of the drawings (the plateau turned, the block under the ramp, the slope above a hinge, the broken roof, the
// hatch's knock) re-computed by an oracle of the test's own — points turned by cos/sin, lines intersected —, and the
// benches of the fiche.
import { describe, expect, it } from 'vitest';
import {
  H,
  W,
  apx,
  atticDecor,
  blockOf,
  brokenAt,
  hingeOf,
  hookSvg,
  knockOf,
  plateauTip,
  playCard,
  slopeAt,
  stallKey,
  storeDecor,
  streetDecor,
  thirdAngle,
} from './field';
import { benchOf, litCards } from './labs';
import { proveBench } from '../../../../test/benchProof';
import {
  CARDS,
  COMBLES_SET,
  MAGASIN_SET,
} from '../../../college/3e/espace_geometrie/rotations-et-homotheties/demontrer-en-geometrie/world/story';

/** The lightness (0–100) of a #rrggbb colour. PURE. */
const lightness = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  return ((Math.max(r, g, b) + Math.min(r, g, b)) / 2) * 100;
};
const r6 = (x) => Math.round(x * 1e6) / 1e6;
/** The test's own: where the vertical x = X cuts the line through p and q. */
const heightAt = ([px, py], [qx, qy], X) => py + ((qy - py) * (X - px)) / (qx - px);
const card = (id) => ({ ...CARDS[id], id });

describe('moving-day: the scene box and the decors', () => {
  it('one box for every place, pale decors (A2)', () => {
    expect([W, H]).toEqual([960, 712]);
    for (const decor of [storeDecor(), streetDecor(), atticDecor()]) {
      const fill = decor.match(/<rect width="960" height="712" fill="(#[0-9a-f]{6})"/)[1];
      expect(lightness(fill), fill).toBeGreaterThan(90);
    }
    expect(hookSvg()).toMatch(/^<svg|<g|<path|<rect/);
  });
});

describe('moving-day: the cards play HIS labels', () => {
  const desk = {
    labels: [
      { id: 'H', kind: 'centre' },
      { id: 'q90', kind: 'angle' },
      { id: 'p47', kind: 'longueur' },
      { id: 'h74', kind: 'longueur' },
      { id: 'kg13', kind: 'poids' },
    ],
    proof: { rot: ['H', 'q90', 'p47'] },
    other: { rot: (lit) => (lit.includes('h74') ? 'desk74' : 'desk83') },
  };
  const shelves = {
    labels: [
      { id: 'sq1', kind: 'droit' },
      { id: 'sq2', kind: 'droit' },
      { id: 't59', kind: 'longueur' },
    ],
    proof: { perp: ['sq1', 'sq2'] },
    asked: 'paralleles',
  };
  it('a socket left empty stops the card, and says which', () => {
    const s = playCard(card('rot'), ['q90', 'p47'], desk);
    expect(s).toEqual({ stall: 'centre', one: false, asked: false });
    expect(stallKey(s)).toBe('stallCentre');
    const one = playCard(card('perp'), ['sq1', 't59'], shelves);
    expect(stallKey(one)).toBe('stallDroitOne');
    // Thalès on the shelves needs the parallels Margaux asks about
    expect(stallKey(playCard(card('thales'), ['sq1', 'sq2'], shelves))).toBe('stallAsked');
  });
  it('the right labels prove; a full card on other labels proves something else', () => {
    expect(playCard(card('rot'), ['H', 'q90', 'p47', 'kg13'], desk)).toEqual({
      ok: true,
      used: ['H', 'q90', 'p47'],
    });
    expect(playCard(card('rot'), ['H', 'q90', 'h74'], desk)).toEqual({ other: 'desk74' });
    expect(playCard(card('perp'), ['sq1', 'sq2'], shelves)).toEqual({ ok: true, used: ['sq1', 'sq2'] });
    expect(playCard(card('homo'), ['H', 'q90', 'p47'], desk).stall).toBe('rapport');
  });
});

describe('moving-day: the maths of the drawings', () => {
  it('the desk: the plateau turned a quarter turn about H goes out 47 cm at the hinge’s height', () => {
    const S = MAGASIN_SET.desk;
    const [hx, hy] = hingeOf(S);
    const [tx, ty] = plateauTip(S, 90);
    expect(r6(Math.hypot(tx - hx, ty - hy))).toBe(r6(5 * S.plateau));
    expect(r6(ty)).toBe(r6(hy));
    expect(r6((tx - hx) / 5)).toBe(47);
    // closed (0°), it stands up against the wall above the hinge: 74 + 47 = 121 cm from the floor
    const [lx, ly] = plateauTip(S, 0);
    expect([r6(lx), r6(hy - ly)]).toEqual([r6(hx), r6(5 * S.plateau)]);
    expect(r6((690 - ly) / 5)).toBe(121);
  });
  it('the corner shelves, the block, the slope, the broken roof', () => {
    expect([thirdAngle(37, 73), thirdAngle(37, 70)]).toEqual([70, 73]);
    expect(blockOf(74, 185, 135)).toBe(r6(heightAt([0, 0], [185, 74], 135)));
    expect(blockOf(74, 185, 135)).toBe(54);
    const S = COMBLES_SET;
    for (const x of [0, 77.5, 95, 96.25, 115, 135, 155, 172])
      expect(slopeAt(x, S.ME, S.AM), String(x)).toBe(r6(heightAt([0, 0], [S.AM, S.ME], x)));
    expect(brokenAt(95, S.ME, S.AM, [S.bend.x, S.bend.y])).toBe(85.5);
    expect(brokenAt(S.AM, S.ME, S.AM, [S.bend.x, S.bend.y])).toBe(S.ME);
    expect(apx([0, 0])).toEqual([150, 650]);
  });
  it('the hatch: 77 cm at 95 cm knocks just before standing; 88 cm at 115 cm stands free', () => {
    const S = COMBLES_SET;
    const slope = (x) => (x >= S.AM ? S.ME : slopeAt(x, S.ME, S.AM));
    const k = knockOf(S.AH, S.hatch, slope);
    expect(k).toBeGreaterThan(85);
    expect(k).toBeLessThan(90);
    // the oracle: at that angle the tip is on or above the slope, a hundredth before it is below
    const tip = (deg) => {
      const a = (deg * Math.PI) / 180;
      return [S.AH + S.hatch * Math.cos(a), S.hatch * Math.sin(a)];
    };
    const [x1, y1] = tip(k);
    expect(y1).toBeGreaterThanOrEqual(slope(x1) - 1e-9);
    const [x0, y0] = tip(k - 0.01);
    expect(y0).toBeLessThan(slope(x0));
    expect(knockOf(115, 88, slope)).toBeNull();
    expect(knockOf(77.5, 67, slope)).not.toBeNull();
  });
});

describe('moving-day: the benches of the fiche', () => {
  it('the workbench: three marks for the rotation, two cards at once', () => {
    const spec = benchOf({ kind: 'etabli', first: 0 });
    proveBench(
      spec,
      [
        { c: 1, a: 1, l: 1 },
        { d1: 1, d2: 1, c: 1, a: 1, l: 1 },
      ],
      [
        { par: 1, al: 1 },
        { k: 1, c: 1, l: 1 },
      ],
    );
    expect(litCards({ d1: 1, d2: 1 })).toEqual(['perp']);
    expect(litCards({ d1: 1 })).toEqual([]);
    expect(spec.press.m({ d1: 0 }, 'd1')).toEqual({ d1: 1 });
  });
  it('the ramp: a block of 40 cm at 100 cm from the foot', () => {
    const spec = benchOf({ kind: 'rampe', first: 135 });
    proveBench(spec, [{ RD: 100 }], [{ RD: 0 }, { TF: 50, RF: 240, RD: 77 }]);
    expect(r6((74 * 100) / 185)).toBe(40);
    expect(spec.draw(spec.first).lines.join(' ')).toContain('54');
  });
  it('the roof: a hatch of 90 cm grazes the slope at 112,5 cm; the broken roof greys Thalès', () => {
    const spec = benchOf({ kind: 'toit', first: 95 });
    proveBench(spec, [{ len: 90, AH: 112.5 }], [{ broken: 1 }, { AH: 200, len: 120 }, { AM: 320, ME: 150, AH: 300 }]);
    expect(r6((220 * 112.5) / 275)).toBe(90);
    expect(spec.draw({ ...spec.first, broken: 1 }).tone).toBe('no');
    expect(spec.press.broken({ broken: 0 })).toEqual({ broken: 1 });
  });
});
