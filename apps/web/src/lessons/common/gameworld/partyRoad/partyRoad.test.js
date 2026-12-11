// « En route pour la fête »: the pure parts of its four places, its graphs (orthonormal, near-square), its layouts.
import { describe, expect, it } from 'vitest';
import { graph } from '../kit2d/graph';
import { proveBench } from '../../../../test/benchProof';
import * as art from './art';
import { affineOf, benchOf, candleAt, floorOf, samePrice, ticketOf } from './labs';
import * as bougies from './places/bougies';
import * as invites from './places/invites';
import * as piste from './places/piste';
import * as taxi from './places/taxi';

const BLEU = { a: 2, b: 5 };
const ROUGE = { a: 0.5, b: 4 };
const VERT = { a: 1, b: 0 };
const JAUNE = { a: 0.5, b: 2 };
const CANDLE = { h0: 12, loss: 0.8 };

describe('le taxi bleu — the ticket built with copies of the plate’s pieces', () => {
  it('a ticket is its pieces laid end to end: one fee and a piece per kilometre is f(x) = 2x + 5', () => {
    for (const km of [0, 2, 4, 9, 10]) expect(taxi.ticketOf(['fee', ...Array(km).fill('km')], BLEU)).toBe(2 * km + 5);
    expect(taxi.ticketOf([], BLEU)).toBe(0);
  });
  it('the fee is laid once; a second copy is refused, and so is a piece past the end of the ruler', () => {
    expect(taxi.canLay([], 'fee', BLEU)).toBe('ok');
    expect(taxi.canLay(['km', 'fee'], 'fee', BLEU)).toBe('fee');
    expect(taxi.canLay(['fee', ...Array(10).fill('km')], 'km', BLEU)).toBe('full');
  });
  it('the ruler holds the longest ticket of the place (10 km: 25 €) and fits the scene', () => {
    expect(2 * 10 + 5).toBeLessThanOrEqual(taxi.RAIL_MAX);
    expect(taxi.RAIL_X + taxi.RAIL_MAX * taxi.EU).toBeLessThan(960);
  });
  it('a ticket is judged by its pieces, never by a price told', () => {
    expect(taxi.ticketVerdict([], 2)).toBe('empty');
    expect(taxi.ticketVerdict(['km', 'km'], 2)).toBe('noFee');
    expect(taxi.ticketVerdict(['fee', 'km'], 2)).toBe('km');
    expect(taxi.ticketVerdict(['km', 'fee', 'km'], 2)).toBe('ok');
  });
});

describe('la piste de danse — a garland of 10 m', () => {
  it('the length is 5 − x and the area x(5 − x): it rises, then falls', () => {
    expect([1, 2, 2.5, 3, 4].map((x) => piste.areaOf(x))).toEqual([4, 6, 6.25, 6, 4]);
    for (const x of [0.5, 1, 2.5, 4.5]) expect(2 * x + 2 * piste.lengthOf(x)).toBe(10);
  });
  it('the stake lies under its point of the graph: the lawn shares the graph’s x-axis and scale (A9)', () => {
    const G = graph({ gx: piste.GX, gy: piste.GY, unit: piste.U, xMax: piste.X_MAX, yMax: piste.Y_MAX, step: 1 });
    for (const x of [0.5, 2, 4.5]) {
      expect(piste.stakeAt(x)[0]).toBe(G.px(x));
      expect(piste.stakeAt(x)[1] - piste.LY).toBe(piste.lengthOf(x) * G.unit);
    }
    expect(piste.stakeAt(0.5)[1]).toBeLessThanOrEqual(712);
  });
  it('the pointer is read on the taut diagonal, by half metres, inside 0,5 … 4,5', () => {
    for (const x of [0.5, 1, 2.5, 4, 4.5]) expect(piste.widthAt(...piste.stakeAt(x))).toBe(x);
    expect(piste.widthAt(piste.GX - 400, piste.LY)).toBe(0.5);
    expect(piste.widthAt(piste.GX + 900, piste.LY)).toBe(4.5);
  });
  it('the wishes: a width, an area at least, the largest floor (a square)', () => {
    expect(piste.wishMet({ kind: 'width', x: 1 }, 1)).toBe('ok');
    expect(piste.wishMet({ kind: 'width', x: 1 }, 1.5)).toBe('no');
    expect([2, 2.5, 3].map((x) => piste.wishMet({ kind: 'atLeast', area: 6 }, x))).toEqual(['ok', 'ok', 'ok']);
    expect(piste.wishMet({ kind: 'atLeast', area: 6 }, 1.5)).toBe('no');
    expect([2, 2.5, 3, 4].map((x) => piste.wishMet({ kind: 'max' }, x))).toEqual(['near', 'ok', 'near', 'no']);
  });
});

describe('quel taxi pour mes invités ? — two tariffs on a square grid', () => {
  it('red 0,5x + 4 and green x meet at 8 km, 8 €; green is cheaper before, red after', () => {
    expect(invites.meetOf(ROUGE, VERT)).toBe(8);
    expect(invites.priceOf(ROUGE, 8)).toBe(8);
    expect([2, 6, 8, 10, 12].map((x) => invites.cheaperOf(ROUGE, VERT, x))).toEqual([
      'green',
      'green',
      'same',
      'red',
      'red',
    ]);
  });
  it('the yellow taxi is parallel to the red one: they never meet, 2 € apart', () => {
    expect(invites.meetOf(ROUGE, JAUNE)).toBeNull();
    for (const x of [0, 4, 8, 12]) expect(invites.priceOf(ROUGE, x) - invites.priceOf(JAUNE, x)).toBe(2);
  });
  it('the avenue IS the graph’s x-axis (A9): a taxi at k km is under its point', () => {
    const G = graph({ gx: invites.GX, gy: invites.GY, unit: invites.U, xMax: invites.MAX, yMax: invites.MAX, step: 1 });
    for (const km of [0, 2, 8, 12]) expect(invites.avenueX(km)).toBe(G.px(km));
    expect(invites.kmAt(G.px(8) + 9)).toBe(8);
    expect(invites.kmAt(0)).toBe(1);
    expect(invites.kmAt(2000)).toBe(12);
  });
  it('every price of the place stays inside the frame', () => {
    for (let x = 0; x <= 12; x += 1)
      for (const f of [ROUGE, VERT, JAUNE]) expect(invites.priceOf(f, x)).toBeLessThanOrEqual(invites.MAX);
  });
});

describe('les bougies du jardin — the tool that gives an exact answer', () => {
  it('h(x) = 12 − 0,8x, out at 15 h, never negative', () => {
    expect([0, 1, 2, 3, 5, 7, 8, 10, 12, 15, 20].map((x) => bougies.heightOf(x, CANDLE))).toEqual([
      12, 11.2, 10.4, 9.6, 8, 6.4, 5.6, 4, 2.4, 0, 0,
    ]);
  });
  it('the line meets a corner of the grid only at 0, 5, 10 and 15 h', () => {
    const corners = [];
    for (let x = 0; x <= 15; x += 1) if (bougies.onCorner(x, CANDLE)) corners.push(x);
    expect(corners).toEqual([0, 5, 10, 15]);
  });
  it('a reading of the graph is exact on a corner only; the note and the calculation always', () => {
    expect(bougies.exactBy('graph', 10, CANDLE)).toBe(true);
    expect(bougies.exactBy('graph', 7, CANDLE)).toBe(false);
    expect(bougies.exactBy('graph', 2, CANDLE)).toBe(false); // even when the hour is the right one
    expect(bougies.exactBy('note', 2, CANDLE)).toBe(true);
    expect(bougies.exactBy('calc', 7, CANDLE)).toBe(true);
  });
  it('the pointer is read by whole hours, 0 … 15', () => {
    expect(bougies.hourAt(bougies.GX + 7 * bougies.U + 10)).toBe(7);
    expect(bougies.hourAt(0)).toBe(0);
    expect(bougies.hourAt(5000)).toBe(15);
  });
});

describe('every graph is orthonormal and near-square (owner, 2026-12-08)', () => {
  const frames = {
    piste: { gx: piste.GX, gy: piste.GY, unit: piste.U, xMax: piste.X_MAX, yMax: piste.Y_MAX },
    invites: { gx: invites.GX, gy: invites.GY, unit: invites.U, xMax: invites.MAX, yMax: invites.MAX },
    bougies: { gx: bougies.GX, gy: bougies.GY, unit: bougies.U, xMax: bougies.X_MAX, yMax: bougies.Y_MAX },
  };
  for (const [name, f] of Object.entries(frames))
    it(`${name}: one unit on both axes, a frame between 3:4 and 4:3, its ink inside the scene`, () => {
      const G = graph({ ...f, step: 1, xLabel: 'x', yLabel: 'y' }); // throws on two scales
      expect(G.unit).toBe(f.unit);
      const ratio = f.xMax / f.yMax;
      expect(ratio).toBeGreaterThanOrEqual(0.75);
      expect(ratio).toBeLessThanOrEqual(4 / 3);
      expect(G.bounds.x0).toBeGreaterThanOrEqual(0);
      expect(G.bounds.y0).toBeGreaterThanOrEqual(0);
      expect(G.bounds.x1).toBeLessThanOrEqual(960);
      expect(G.bounds.y1).toBeLessThanOrEqual(712);
    });
  it('the models fit their frames: the floor’s largest area, the candle’s height and life', () => {
    expect(piste.areaOf(2.5)).toBeLessThanOrEqual(piste.Y_MAX);
    expect(5).toBeLessThanOrEqual(piste.X_MAX);
    expect(CANDLE.h0).toBeLessThanOrEqual(bougies.Y_MAX);
    expect(CANDLE.h0 / CANDLE.loss).toBeLessThanOrEqual(bougies.X_MAX);
  });
});

describe('the drawings', () => {
  it('are SVG strings in pale colours: no dark fill behind a scene, no ride art of the world’s own', () => {
    for (const s of [
      art.face(),
      art.hook(),
      art.zeroSvg(0, 0),
      art.zeroSeated(0, 0),
      art.leaSvg(0, 0),
      art.taxiSvg('#e5484d'),
    ])
      expect(s).toMatch(/^</);
    expect(Object.keys(art)).not.toContain('rider');
    expect(Object.keys(art)).not.toContain('thing');
  });
});

describe('the benches of the fiche', () => {
  const read = (spec, v) => {
    const st = { ...spec.first, ...v };
    return spec.draw({ ...st, ...(spec.settle?.(st) ?? {}) });
  };
  const noChipWins = (spec) => {
    for (const c of spec.cases)
      for (const q of spec.quests) {
        const st = { ...spec.first, ...(typeof c.set === 'function' ? c.set(spec.first) : c.set) };
        expect(q.ok({ ...st, ...(spec.settle?.(st) ?? {}) }), `${c.label} · ${q.ask}`).toBe(false);
      }
  };
  it('the taxi: the fee once, a piece per kilometre; Jade’s 7x below', () => {
    const spec = benchOf({ kind: 'tarif', a: 2, b: 5 });
    proveBench(
      spec,
      [{ x: 5 }, { a: 3, b: 7, x: 7 }],
      [
        { a: 0, b: 0, x: 0 },
        { a: 5, b: 35, x: 0 },
        { a: 0, b: 35, x: 10 },
        { a: 0.5, b: 0, x: 10 },
        { trap: true, x: 10 },
      ],
    );
    expect(spec.settle({ a: 5, b: 30, x: 10, trap: false }).x).toBe(1); // the ticket stays on the ruler of 35 €
    expect(spec.settle({ a: 3, b: 5, x: 3, trap: true }).trap).toBe(false); // the trap belongs to its own tariff
    expect(read(spec, { trap: true }).lines.join(' ')).toMatch(/7 \\times 3 = 21/);
    noChipWins(spec);
  });
  it('the dance floor: L = 5 − x, the area climbs then falls', () => {
    const spec = benchOf({ kind: 'cote' });
    proveBench(spec, [{ x: 4 }, { x: 2.5 }], [{ x: 0 }, { x: 5 }, { x: 0.1 }, { wrong: true, x: 4.9 }]);
    expect(read(spec, { wrong: true }).lines.join(' ')).toMatch(/20/);
    noChipWins(spec);
  });
  it('two tariffs: the lower line, the crossing, the parallel line', () => {
    const spec = benchOf({ kind: 'deux', a: 0.5, b: 4 });
    proveBench(
      spec,
      [{ x: 8 }, { a: 1, b: 2 }],
      [{ x: 0, a: 0, b: 0 }, { x: 13, a: 2, b: 10 }, { a: 0.5, b: 2 }, { a: 0.5, b: 4 }, { x: 12 }],
    );
    expect(read(spec, { a: 0.5, b: 2 }).lines.join(' ')).toMatch(/parallèles/);
    expect(read(spec, { x: 12 }).lines.join(' ')).toMatch(/pas toujours moins cher/);
    noChipWins(spec);
  });
  it('the candle: the note, the graph, the calculation, and past 15 h', () => {
    const spec = benchOf({ kind: 'outil' });
    proveBench(spec, [{ x: 7 }, { x: 15 }], [{ x: 0 }, { x: 20 }, { x: 3 }, { x: 10 }, { x: 0.5 }]);
    expect(read(spec, { x: 20 }).lines.join(' ')).toMatch(/éteinte/);
    expect(read(spec, { x: 3 }).lines.join(' ')).toMatch(/approchée/);
    noChipWins(spec);
  });
  it('the mathematics of the benches, computed another way', () => {
    for (let x = 0; x <= 10; x += 1) {
      let laid = 5;
      for (let k = 0; k < x; k += 1) laid += 2;
      expect(ticketOf({ a: 2, b: 5 }, x)).toBe(laid);
    }
    for (const x of [0.5, 1, 2, 2.5, 3, 4]) {
      const { L, A } = floorOf(x);
      expect(2 * x + 2 * L).toBeCloseTo(10, 9);
      expect(A).toBeCloseTo(x * L, 9);
      expect(A).toBeLessThanOrEqual(6.25);
    }
    expect(samePrice({ a: 0.5, b: 4 }, { a: 1, b: 0 })).toBe(8);
    expect(samePrice({ a: 0.5, b: 4 }, { a: 0.5, b: 2 })).toBe(null);
    expect([0, 5, 10, 15].map(candleAt)).toEqual([12, 8, 4, 0]);
    expect(candleAt(7)).toBe(6.4);
    expect(affineOf(0.5, 4)).toBe('0{,}5x + 4');
    expect(affineOf(0, 35)).toBe('35');
  });
});
