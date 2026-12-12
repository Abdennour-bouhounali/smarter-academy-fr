// « Une journée sur l’île »: the world's pure maths and drawings (field.js) and its benches (labs.js). The story's own
// numbers are re-computed by the lesson's story.test.js; here, what the world does with any numbers.
import { describe, expect, it } from 'vitest';
import {
  BOARD,
  DECKBOX,
  F,
  GAUGE,
  W,
  bracketed,
  breadSvg,
  cardTex,
  deckCells,
  deckShares,
  deckSvg,
  fracOf,
  fuse,
  fusable,
  gaugeSvg,
  levelAt,
  runCard,
  ticksOf,
  tilesOf,
  toolPlays,
} from './field';
import { proveBench } from '../../../../test/benchProof';
import { benchOf } from './labs';

describe('the fractions', () => {
  it('two boxes make a fraction he means: a signed top, a bottom above 0, an integer alone', () => {
    expect(fracOf(3, 4)).toEqual([3, 4]);
    expect(fracOf(-7, 12)).toEqual([-7, 12]);
    expect(fracOf(5, null)).toEqual([5, 1]);
    expect(fracOf(3, -4)).toBeNull();
    expect(fracOf(3, 0)).toBeNull();
    expect(fracOf(1.5, 2)).toBeNull();
  });
  it('a tool plays its operation; the peigne takes the parts OF the piece, the gabarit counts', () => {
    expect(toolPlays('pince', F(1, 2), F(1, 3)).value).toEqual(F(5, 6));
    expect(toolPlays('couteau', F(1, 2), F(1, 3)).value).toEqual(F(1, 6));
    expect(toolPlays('peigne', F(1, 2), F(1, 3)).value).toEqual(F(1, 6));
    const g = toolPlays('gabarit', F(3, 2), F(1, 4));
    expect([g.value, g.count]).toEqual([F(6), true]);
  });
  it('the ruler’s ticks keep 20 px apart', () => {
    for (const fs of [
      [F(5, 6), F(2, 3)],
      [F(5, 3), F(3, 4)],
      [F(9, 4), F(3, 8)],
      [F(11, 6), F(1, 4)],
    ]) {
      const d = ticksOf(...fs);
      expect(BOARD.px / d, String(fs)).toBeGreaterThanOrEqual(20);
    }
  });
  it('a piece of bread is drawn to scale', () => {
    expect(breadSvg(F(1, 2), 100)).toContain(`width="${BOARD.px / 2}"`);
  });
});

describe('the deck', () => {
  it('counts its cells: cars, campers, a clash when the lines run over the cars', () => {
    const loaded = deckCells({ b: 3, car: 0, d: 5, from: 1, to: 2, rows: [0, 1] });
    expect([loaded.cars, loaded.campers, loaded.clash, loaded.free]).toEqual([1, 4, 0, 6]);
    const clash = deckCells({ b: 3, car: 0, d: 5, from: 0, to: 2, rows: [0, 1] });
    expect(clash.clash).toBe(2);
    const proof = deckCells({ b: 3, car: 0, d: 5, from: 0, to: 2, rows: [0, 1], over: false });
    expect([proof.cars, proof.campers, proof.clash, proof.free]).toEqual([5, 4, 0, 6]);
    expect(deckShares(F(1, 3), F(2, 5))).toEqual({ left: F(2, 3), campers: F(4, 15), used: F(3, 5), free: F(2, 5) });
    expect(deckSvg({ b: 3, car: 0, d: 5, from: 1, to: 2 })).toContain('data-iy-cell="2-4"');
    expect(DECKBOX.x + DECKBOX.w).toBeLessThanOrEqual(W);
  });
});

describe('the tide', () => {
  it('a height on the gauge snaps to its ticks, within the gauge', () => {
    expect(levelAt(GAUGE.zero, 12)).toEqual(F(0));
    expect(levelAt(GAUGE.zero - GAUGE.px / 2, 4)).toEqual(F(1, 2));
    expect(levelAt(-500, 4)).toEqual(F(GAUGE.max));
    expect(gaugeSvg(8, { coarse: true })).toContain('is-faded');
  });
  it('a card runs in the order of the priorities; a fusion drops a bracket left around one number', () => {
    const card = [[-5, 6], '+', '(', [7, 6], '−', [-5, 6], ')', '×', [1, 4]];
    expect([fusable(card, 1), fusable(card, 4), fusable(card, 7)]).toEqual([false, true, false]);
    expect(fuse(card, 4, F(2))).toEqual([[-5, 6], '+', [2, 1], '×', [1, 4]]);
    const run = runCard(card);
    expect(run.value).toEqual(F(-1, 3));
    expect(run.steps.map((s) => s.op)).toEqual(['−', '×', '+']);
    expect(bracketed([[-5, 6], '+', [7, 6], '+', [5, 6], '×', [1, 4]], 1, 2)).toEqual([
      [-5, 6],
      '+',
      '(',
      [7, 6],
      '+',
      [5, 6],
      ')',
      '×',
      [1, 4],
    ]);
    expect(cardTex([[-1, 2], '+', [3, 4]])).toBe('-\\tfrac{1}{2} + \\tfrac{3}{4}');
    expect(cardTex([[1, 2], '−', [-3, 4]])).toBe('\\tfrac{1}{2} - \\left(-\\tfrac{3}{4}\\right)');
  });
  it('the longest card’s tiles fit the scene', () => {
    const t = tilesOf([[-5, 6], '+', '(', [7, 6], '−', [-5, 6], ')', '×', [1, 4]]);
    expect(t[0].x).toBeGreaterThan(0);
    expect(t.at(-1).x + t.at(-1).w).toBeLessThan(W);
  });
});

describe('the benches', () => {
  it('each kind is a bench of the island, its challenges never won at opening', () => {
    for (const lab of [{ kind: 'planche' }, { kind: 'pont' }, { kind: 'chaussee' }]) {
      const b = benchOf(lab);
      expect(b.prefix).toBe('iy');
      for (const q of b.quests) expect(q.ok(b.first), `${lab.kind}: ${q.ask}`).toBe(false);
      const d = b.draw({ ...b.first, ...b.settle(b.first) });
      expect(d.formula).toMatch(/^\$.*\$$/);
      expect(d.svg).toContain('data-drag');
    }
  });

  it('every bench holds its proof: readable at its ends, each challenge won by a real setting', () => {
    // planche: 1/3 + 2/3 with the pince is a baguette; 2/1 ÷ 2/3 with the gabarit is 3 sandwiches
    proveBench(
      benchOf({ kind: 'planche' }),
      [
        { an: 1, ad: 3, bn: 2, bd: 3, tool: 'pince' },
        { an: 2, ad: 1, bn: 2, bd: 3, tool: 'gabarit' },
      ],
      [
        { an: 24, ad: 12, bn: 24, bd: 12, tool: 'gabarit' },
        { an: 1, ad: 12, bn: 24, bd: 12, tool: 'couteau' },
      ],
    );
    // pont: 1/2 then 1/2 of the rest leaves 1/4; 1/2 then 2/2 of the rest fills the deck
    proveBench(
      benchOf({ kind: 'pont' }),
      [
        { fn: 1, fd: 2, tn: 1, td: 2 },
        { fn: 1, fd: 2, tn: 2, td: 2 },
      ],
      [
        { fn: 7, fd: 8, tn: 8, td: 8, over: 1 },
        { fn: 1, fd: 8, tn: 1, td: 8 },
      ],
    );
    // chaussée: −1 + 1/2 × 2 = 0; −1/2 + 1 × 1 = 1/2 over the road
    proveBench(
      benchOf({ kind: 'chaussee' }),
      [
        { hn: -1, hd: 1, rn: 1, rd: 2, tn: 2, td: 1 },
        { hn: -1, hd: 2, rn: 1, rd: 1, tn: 1, td: 1 },
      ],
      [
        { hn: -24, hd: 12, rn: 24, rd: 12, tn: 12, td: 1, order: 'left' },
        { hn: 12, hd: 1, rn: 0, rd: 12, tn: 1, td: 12 },
      ],
    );
  });
});
