// « La course de caisses à savon »: the scene box and its pale decors (A2), the cart's geometry against an oracle of
// the test's own (the butterfly is parallel exactly when the ratios are equal AND the order is the same; the X chassis
// opened at any angle keeps it), the gauge, the ramp, the drawings' hooks, a quotient judged at his decimals, the
// proof the fiche writes, and the three benches of the windows (benchProof).
import { describe, expect, it } from 'vitest';
import {
  H,
  RAMP,
  W,
  cartFrom,
  cartOf,
  cartSvg,
  driftAt,
  gaugeAt,
  garageDecor,
  hookSvg,
  intoBales,
  meetOf,
  orderOf,
  poseAt,
  rampSvg,
  sketchSvg,
  startDecor,
  tentDecor,
  texN,
  turnOf,
} from './field';
import { benchOf, chassisOf, equalRatios, proofOf } from './labs';
import { quotientFits } from './places/controle';
import { proveBench } from '../../../../test/benchProof';

/** The lightness (0–100) of a #rrggbb colour. PURE. */
const lightness = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  return ((Math.max(r, g, b) + Math.min(r, g, b)) / 2) * 100;
};
/** The oracle: two lines through P1 P2 and P3 P4 parallel? by the cross product of their directions. */
const parallel = (P1, P2, P3, P4) => {
  const a = [P2[0] - P1[0], P2[1] - P1[1]];
  const b = [P4[0] - P3[0], P4[1] - P3[1]];
  return Math.abs(a[0] * b[1] - a[1] * b[0]) < 1e-7 * Math.hypot(...a) * Math.hypot(...b);
};

describe('soapbox-race: the scene box and the decors', () => {
  it('one box for every place, pale decors (A2)', () => {
    expect([W, H]).toEqual([960, 712]);
    for (const decor of [garageDecor(), tentDecor(), startDecor()]) {
      const fill = decor.match(/<rect width="960" height="712" fill="(#[0-9a-f]{6})"/)[1];
      expect(lightness(fill), fill).toBeGreaterThan(90);
      for (const m of decor.matchAll(/fill="(#[0-9a-f]{6})"/g)) expect(lightness(m[1]), m[1]).toBeGreaterThan(80);
    }
  });
  it('no text under 13 px in the drawings', () => {
    const all = [rampSvg(), hookSvg({ OM: 44, OB: 64, ON: 66, OC: 96, r: 52 })].join('');
    for (const m of all.matchAll(/font-size="(\d+)"/g)) expect(Number(m[1])).toBeGreaterThanOrEqual(13);
  });
  it('a number inside a formula', () => {
    expect(texN(3760.4)).toBe('3\\,760{,}4');
    expect(texN(0.625)).toBe('0{,}625');
  });
});

describe('soapbox-race: the cart', () => {
  it('its wheels sit on their planks at the lengths asked', () => {
    const c = cartFrom({ OM: 55, OB: 88, ON: 60, OC: 96, r: 70 });
    expect(Math.hypot(...c.B)).toBeCloseTo(88, 9);
    expect(Math.hypot(...c.C)).toBeCloseTo(96, 9);
    expect(c.B[1]).toBeCloseTo(70, 9);
    expect(c.C[1]).toBeCloseTo(70, 9);
    expect(Math.hypot(...c.M)).toBeCloseTo(55, 9);
    expect(Math.hypot(...c.N)).toBeCloseTo(60, 9);
    // M on the line of its plank (the test's own cross product), and off it with the patte
    const onLine = (k) => Math.abs(k.uR[0] * k.M[1] - k.uR[1] * k.M[0]) < 1e-6;
    expect(onLine(c)).toBe(true);
    expect(onLine(cartFrom({ OM: 55, OB: 88, ON: 60, OC: 96, r: 70, off: 8 }))).toBe(false);
  });
  it('parallel axles exactly when the ratios are equal and the order the same — against the oracle', () => {
    const cases = [
      [55, 88, 60, 96, 70],
      [44, 64, 66, 96, 52],
      [42, 66, 49, 77, 52],
      [35, 60, 46, 81, 48],
      [37.7, 65, 43.3, 76, 52],
      [39.6, 48, 36.3, 44, 36],
      [58.5, 65, 63, 72, 50],
    ];
    for (const [OM, OB, ON, OC, r] of cases)
      for (const sideM of [1, -1])
        for (const sideN of [1, -1]) {
          const c = cartFrom({ OM, OB, ON, OC, r, sideM, sideN });
          const oracle = parallel(c.M, c.N, c.B, c.C);
          const expected = equalRatios(OM, OB, ON, OC) && sideM === sideN;
          expect(oracle, `${OM}/${OB} ${ON}/${OC} ${sideM} ${sideN}`).toBe(expected);
          expect(meetOf(c) === null, `${OM}/${OB} ${ON}/${OC} ${sideM} ${sideN}`).toBe(expected);
          expect(c.tM < 0 === c.tN < 0).toBe(sideM === sideN);
        }
  });
  it('where the axles meet: the design’s radii and drifts', () => {
    const r2 = (v) => Math.round(v * 100) / 100;
    const ilan = turnOf(cartOf({ r: 70, OB: 88, OC: 96, tM: -55, tN: 60 }));
    expect(r2(ilan.R)).toBe(0.37);
    expect(r2(turnOf(cartOf({ r: 70, OB: 88, OC: 96, tM: -55, tN: -52 })).far)).toBe(13.12);
    expect(r2(turnOf(cartOf({ r: 70, OB: 88, OC: 96, tM: -55, tN: -66 })).far)).toBe(20.75);
    const counter = cartFrom({ OM: 55, OB: 88, ON: 60, OC: 94, r: 70 });
    expect(Math.round(turnOf(counter).R)).toBe(90);
    expect(r2(driftAt(counter, 24))).toBe(3.18);
    const patte = cartFrom({ OM: 41, OB: 50, ON: 61.5, OC: 75, r: 40, off: 8 });
    expect(r2(turnOf(patte).R)).toBe(11.9);
    expect(r2(driftAt(patte, 24))).toBe(17.03);
    expect(r2(driftAt(cartFrom({ OM: 35, OB: 60, ON: 46, OC: 81, r: 48 }), 24))).toBe(4.78);
    expect(r2(driftAt(cartFrom({ OM: 37.7, OB: 65, ON: 43.3, OC: 76, r: 52 }), 24))).toBe(3.43);
    const tortue = cartFrom({ OM: 47.6, OB: 70, ON: 54.1, OC: 79, r: 56 });
    expect(Math.round(turnOf(tortue).R)).toBe(233);
    expect(r2(driftAt(tortue, 24))).toBe(1.23);
    // into the bales beyond 1,5 m: the Requin and the Hérisson, not the Tortue
    expect(intoBales(cartFrom({ OM: 35, OB: 60, ON: 46, OC: 81, r: 48 }))).toBe(true);
    expect(intoBales(tortue)).toBe(false);
    expect(driftAt(cartFrom({ OM: 55, OB: 88, ON: 60, OC: 96, r: 70 }), 24)).toBe(0);
  });
  it('the order of a plank read from its wheels', () => {
    expect(orderOf(-55, 88, ['M', 'B'])).toBe('M, O, B');
    expect(orderOf(30, 88, ['M', 'B'])).toBe('O, M, B');
    expect(orderOf(95, 88, ['M', 'B'])).toBe('O, B, M');
  });
  it('the chalk gauge: n parts of the rear half, the front wheel on a mark or between two', () => {
    expect(gaugeAt(42, 66, 11)).toEqual({ at: 7, on: true, mark: 7 });
    expect(gaugeAt(49, 77, 11).on).toBe(true);
    expect(gaugeAt(35, 60, 12)).toEqual({ at: 7, on: true, mark: 7 });
    const blue = gaugeAt(46, 81, 12);
    expect(blue.on).toBe(false);
    expect(Math.round(blue.at * 100) / 100).toBe(6.81);
  });
  it('a straight cart slides forward, a turning one rotates about the meeting point', () => {
    expect(poseAt(cartFrom({ OM: 55, OB: 88, ON: 60, OC: 96, r: 70 }), 30)).toEqual({
      dx: 0,
      dy: -30,
      deg: 0,
      P: null,
    });
    const p = poseAt(cartFrom({ OM: 35, OB: 60, ON: 46, OC: 81, r: 48 }), 30);
    expect(p.P).not.toBe(null);
    expect(Math.abs(p.deg)).toBeGreaterThan(0);
  });
  it('the drawing: hooks for the planks, the bolt and the lengths; nothing broken', () => {
    const c = cartFrom({ OM: 44, OB: 64, ON: 66, OC: 96, r: 52 });
    const svg = cartSvg(c, { ox: 300, oy: 300, k: 2.4 }, { axles: true, labels: [['red', -44, '44 cm']] });
    expect(svg).toContain('data-ks-plank="red"');
    expect(svg).toContain('data-ks-plank="blue"');
    expect(svg).not.toMatch(/NaN|undefined|Infinity/);
    const hook = hookSvg({ OM: 44, OB: 64, ON: 66, OC: 96, r: 52 });
    for (const n of ['44 cm', '64 cm', '66 cm', '96 cm']) expect(hook).toContain(n);
    expect(hook).not.toMatch(/NaN|undefined/);
    const sketch = sketchSvg(480, 300, { red: 'M, O, B', blue: 'O, N, C', lines: true });
    expect(sketch).toContain('sans respecter l’échelle');
    expect(sketch).not.toMatch(/NaN|undefined/);
    const ramp = rampSvg({ c: cartFrom({ OM: 35, OB: 60, ON: 46, OC: 81, r: 48 }), shown: RAMP.m });
    expect(ramp).toContain('ks-path');
    expect(ramp).not.toMatch(/NaN|undefined/);
  });
});

describe('soapbox-race: his quotient', () => {
  it('the exact value, or rounded to the decimals he typed (two at least)', () => {
    expect(quotientFits(0.82, 53.3, 65)).toBe(true);
    expect(quotientFits(0.58, 37.7, 65)).toBe(true);
    expect(quotientFits(0.57, 43.3, 76)).toBe(true);
    expect(quotientFits(0.5697, 43.3, 76)).toBe(true);
    expect(quotientFits(0.6, 43.3, 76)).toBe(false);
    expect(quotientFits(0.56, 43.3, 76)).toBe(false);
    expect(quotientFits(1.22, 53.3, 65)).toBe(false);
  });
});

describe('soapbox-race: the X chassis opens without changing the verdict', () => {
  it('at every angle, the Boulonnée is parallel and Ilan’s cart is not', () => {
    for (let open = 25; open <= 155; open += 10) {
      const good = chassisOf({ open, tM: -55, tB: 88, tN: -60, tC: 96 });
      expect(parallel(good.M, good.N, good.B, good.C), `${open}°`).toBe(true);
      expect(meetOf(good)).toBe(null);
      const ilan = chassisOf({ open, tM: -55, tB: 88, tN: 60, tC: 96 });
      expect(parallel(ilan.M, ilan.N, ilan.B, ilan.C), `${open}°`).toBe(false);
    }
  });
});

describe('soapbox-race: the fiche writes the proof the figure allows', () => {
  it('the converse, the contrapositive (hors programme), the order, the patte', () => {
    const team = { OM: 55, OB: 88, ON: 60, OC: 96, sideM: 1, off: 0 };
    expect(proofOf(team).kind).toBe('reciproque');
    expect(proofOf(team).lines.join(' ')).toMatch(/réciproque du théorème de Thalès/);
    const her = proofOf({ OM: 37.7, OB: 65, ON: 43.3, OC: 76, sideM: 1, off: 0 });
    expect(her.kind).toBe('contraposee');
    expect(her.lines[0]).toMatch(/Hors programme en 2020/);
    expect(proofOf({ OM: 39.6, OB: 48, ON: 36.3, OC: 44, sideM: -1, off: 0 }).kind).toBe('ordre');
    expect(proofOf({ ...team, off: 8 }).kind).toBe('aligne');
    for (const p of [her, proofOf(team)]) expect(p.lines.length).toBeLessThanOrEqual(4);
  });
  it('equal ratios to the hundredth, on integers', () => {
    expect(equalRatios(42, 66, 49, 77)).toBe(true);
    expect(equalRatios(47.6, 70, 54.1, 79)).toBe(false);
    expect(equalRatios(35, 60, 47.25, 81)).toBe(true);
  });
});

describe('soapbox-race: the benches of the fiche', () => {
  it('chassis: the wheels through the bolt, the scissors, the patte', () => {
    const spec = benchOf({ kind: 'chassis' });
    expect(spec.draw(spec.first).tone).toBe('no');
    proveBench(
      spec,
      [{ tN: -60 }, { tN: -60, open: 130 }],
      [
        { tM: 100, tN: 100 },
        { tM: -100, tN: -100, open: 25 },
        { open: 155, off: 8 },
      ],
    );
    // the Boulonnée is parallel whatever the opening
    expect(spec.draw({ ...spec.first, tN: -60, open: 40 }).tone).toBe('ok');
    expect(spec.draw({ ...spec.first, tN: -60, open: 150 }).tone).toBe('ok');
    expect(spec.press.patte({ off: 0 })).toEqual({ off: 8 });
  });
  it('piste: the Requin set right at ON = 47,25 rolls straight', () => {
    const spec = benchOf({ kind: 'piste' });
    expect(spec.draw(spec.first).tone).toBe('no');
    proveBench(spec, [{ ON: 47.25 }], [{ OM: 1, ON: 1 }, { OM: 60, ON: 81, n: 2 }, { n: 12 }]);
    // 35 / 60 = 47,25 / 81: the oracle's cross products
    expect(35 * 81).toBe(60 * 47.25);
    expect(spec.draw({ ...spec.first, ON: 47.25 }).tone).toBe('ok');
    expect(spec.press.n({ n: 12 }, '1')).toEqual({ n: 12 });
    expect(spec.press.n({ n: 2 }, '-1')).toEqual({ n: 2 });
  });
  it('fiche: the Mini signed once its wheel M is back in front of the bolt', () => {
    const spec = benchOf({ kind: 'fiche' });
    expect(spec.draw(spec.first).tone).toBe('no');
    proveBench(spec, [{ sideM: 1 }], [{ OM: 1, ON: 1 }, { OM: 48, ON: 44 }, { off: 8 }]);
    expect(spec.draw({ ...spec.first, sideM: 1 }).formula).toContain('réciproque');
  });
});
