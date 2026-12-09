// « La journée au verger »: the scene box, the pale decor (A2), the stacks on the crate axis's scale, the ribbon, the
// table's cells, the bench and the number line, the fiche's lab.
import { describe, expect, it } from 'vitest';
import {
  CH,
  GROUND,
  H,
  LINE,
  W,
  axisSvg,
  barnSvg,
  cellAt,
  lineX,
  medianOf,
  orchardSvg,
  outside,
  ribbonSvg,
  seatAt,
  stackSvg,
  tableSvg,
  teamSpan,
  teamX,
  yOf,
} from './field';
import { labLines } from './labs';

/** The lightness (0–100) of a #rrggbb colour. PURE. */
const lightness = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  return ((Math.max(r, g, b) + Math.min(r, g, b)) / 2) * 100;
};

describe('the scenes', () => {
  it('kit2d’s scene box: 960 × 712; the highest stack (14 crates) and its label stay inside', () => {
    expect([W, H]).toEqual([960, 712]);
    expect(yOf(14) - 30).toBeGreaterThan(100);
    expect(GROUND + 50).toBeLessThan(H);
  });
  it('the decor is PALE (A2): every fill of a shape at 60 % lightness or more', () => {
    for (const svg of [orchardSvg(), barnSvg()]) {
      const fills = [...svg.matchAll(/<(?:rect|path|ellipse|circle)[^>]*fill="(#[0-9a-f]{6})"/g)].map((m) => m[1]);
      expect(fills.length).toBeGreaterThan(2);
      for (const f of fills) expect(lightness(f), f).toBeGreaterThanOrEqual(60);
    }
  });
});

describe('the stacks and the ribbon', () => {
  it('a stack of n crates is n crates high on the axis’s own scale: its top is the tick n', () => {
    expect(yOf(0)).toBe(GROUND);
    expect(yOf(7) - yOf(8)).toBe(CH);
    const s = stackSvg(300, 7, { id: '2' });
    expect(s.match(/class="ov-crate/g)).toHaveLength(7);
    expect(s).toContain('data-ov-stack="2"');
    expect(s).toContain('>7</text>');
    expect(axisSvg(130, 12)).toContain(`y="${yOf(12) + 5}"`);
  });
  it('the ribbon spans its two levels whatever their order, and writes its length', () => {
    const r = ribbonSvg(180, 770, 11, 4);
    expect(r).toContain(`y="${yOf(11)}"`);
    expect(r).toContain(`height="${7 * CH}"`);
    expect(r).toContain('>7</text>');
  });
  it('a stack outside the ribbon is counted', () => {
    expect(outside([5, 9, 4, 11, 6], 5, 9)).toEqual([2, 3]);
    expect(outside([5, 9, 4, 11, 6], 4, 11)).toEqual([]);
  });
  it('the median of an even count is the number halfway between the two middle values', () => {
    expect(medianOf([5, 9, 4, 11, 6, 7])).toBe(6.5);
    expect(medianOf([5, 9, 4, 11, 6])).toBe(6);
  });
});

describe('the table, the bench, the number line, the teams', () => {
  it('each cell of the table is a handle; a marked cell is ringed', () => {
    const T = { values: [2, 3, 6, 10], counts: [4, 7, 5, 1] };
    const t = tableSvg(T, ['v0']);
    for (const id of ['v0', 'v3', 'c0', 'c3']) expect(t).toContain(`data-ov-cell="${id}"`);
    expect(t.match(/is-mark/g)).toHaveLength(1);
    expect(cellAt('c0')[1]).toBeGreaterThan(cellAt('v0')[1]);
  });
  it('the bench’s seats go left to right; the number line has one unit for every crate', () => {
    for (let i = 0; i < 4; i++) expect(seatAt(i + 1)[0]).toBeGreaterThan(seatAt(i)[0]);
    expect(lineX(1) - lineX(0)).toBe(LINE.unit);
    expect(lineX(LINE.max)).toBeLessThan(W - 60);
  });
  it('the two teams do not overlap, and the right one leaves room for Zéro', () => {
    expect(teamSpan('a')[1] + 40).toBeLessThan(teamSpan('b')[0]);
    expect(teamSpan('b')[1] + 50).toBeLessThan(880);
    expect(teamX('b', 0)).toBeGreaterThan(teamX('a', 4));
  });
});

describe('the fiche’s lab', () => {
  it('writes what its window names, for any whole number he types', () => {
    // a series is plain text (it may wrap), a formula is KaTeX (it never does)
    expect(labLines(2, 'range')).toEqual(['Les piles : 5 ; 9 ; 4 ; 11 ; 6 ; 2', 'Étendue : $11 - 2 = 9$']);
    expect(labLines(7, 'centre')).toEqual([
      'Moyenne : $\\frac{42}{6} = 7$',
      'Rangée : 4 ; 5 ; 6 ; 7 ; 9 ; 11',
      'Médiane : $6{,}5$, à égale distance des deux valeurs du milieu.',
    ]);
    expect(labLines(2, 'centre')[0]).toBe('Moyenne : $\\frac{37}{6} \\approx 6{,}17$');
    expect(labLines(10, 'compare')[2]).toBe('Les Reinettes restent les plus régulières.');
    expect(labLines(14, 'compare')[2]).toBe('Les deux équipes sont aussi régulières.');
    expect(labLines(15, 'compare')[2]).toBe('Les Golden sont maintenant les plus régulières.');
  });
});
