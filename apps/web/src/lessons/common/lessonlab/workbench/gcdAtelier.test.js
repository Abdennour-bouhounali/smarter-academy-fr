// « L’atelier du PGCD »: every situation's data (true, consistent), the lists by pairs, the basket of prime factors,
// the divisions, the biggest squares, the formula line, the words of every view in French typography — and the atelier
// drawn in each view, with its hooks.
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

vi.mock('katex/dist/katex.min.css', () => ({}));
const L = await import('./gcdAtelier');
const { GcdAtelier } = await import('./tools/GcdAtelier');
const { typographyErrors } = await import('../../gameworld/kit/authoring/test/suites');
const { gcd } = await import('../../gameworld/kit/authoring/numbers');

const draw = (state) =>
  renderToString(createElement(GcdAtelier, { state, setState: () => {} })).replaceAll('<!-- -->', '');
const VIEWS = ['lists', 'primes', 'tiles', 'cut', 'share'];

describe('the situations', () => {
  it('« À moi » first, then at least ten real ones, each id once', () => {
    expect(L.SITUATIONS[0].id).toBe('free');
    expect(L.SITUATIONS.length).toBeGreaterThanOrEqual(11);
    expect(new Set(L.SITUATIONS.map((s) => s.id)).size).toBe(L.SITUATIONS.length);
    expect(L.situationOf('nope').id).toBe('free');
  });
  it('their numbers are the true ones, and their PGCD is what a real answer would be', () => {
    const want = {
      bouquets: 12, // 12 bouquets of 4 roses and 3 tulips
      teams: 6, // 6 teams of 4 girls and 3 boys: seven players, a handball team
      snacks: 15, // 15 bags of 3 biscuits and 2 juices
      goodies: 12, // 12 bags of 10 stickers and 7 badges
      macarons: 14, // 14 boxes of 3 + 2
      tiles: 120, // 120 cm tiles: 3 × 2 of them
      sheet: 12, // 12 cm squares: 7 × 5
      photos: 30, // 30 cm prints: 5 × 3
      ribbons: 20, // 7 and 5 pieces of 20 cm
      fence: 6, // a post every 6 m
      garden: 3, // 3 m plots: 4 × 3
    };
    for (const [id, g] of Object.entries(want)) {
      const s = L.situationOf(id);
      expect(s.id).toBe(id);
      expect(gcd(s.a, s.b), id).toBe(g);
    }
  });
  it('every situation is playable: numbers in range, a first try, its words, its colours, its view', () => {
    for (const s of L.SITUATIONS) {
      for (const n of [s.a, s.b]) expect(n >= 1 && n <= L.NUM_MAX && Number.isInteger(n), s.id).toBe(true);
      expect(s.d0 >= 1 && s.d0 <= Math.max(s.a, s.b), s.id).toBe(true);
      for (const forms of [s.lot, s.piece, s.lab, s.col]) expect(forms, s.id).toHaveLength(2);
      if (!s.unit) for (const forms of [s.A, s.B]) expect(forms, s.id).toHaveLength(2);
      expect(['share', 'rect', 'line', 'free']).toContain(s.kind);
      if (s.view) expect(VIEWS).toContain(s.view);
      const story = s.story(s.a, s.b);
      expect(story, s.id).toContain(`$${s.a}$`);
      expect(story, s.id).toContain(`$${s.b}$`);
      expect(L.modeOf(s)).toBe(s.kind === 'share' || s.kind === 'free' ? 'lots' : 'pieces');
    }
  });
  it('the pairs of « À moi » are in range', () => {
    for (const [a, b] of L.PAIRS) expect(L.clampNum(a) === a && L.clampNum(b) === b).toBe(true);
    expect(L.clampNum(0)).toBe(1);
    expect(L.clampNum(999)).toBe(L.NUM_MAX);
    expect(L.clampNum(12.4)).toBe(12);
  });
});

describe('the two lists, by pairs', () => {
  it('pairs every divisor with its partner, and stops at the square root', () => {
    expect(L.listOf(48)).toEqual({
      n: 48,
      last: 6,
      pairs: [
        [1, 48],
        [2, 24],
        [3, 16],
        [4, 12],
        [6, 8],
      ],
      done: true,
    });
    expect(L.listOf(36).pairs.at(-1)).toEqual([6, 6]);
    expect(L.listOf(48, 3)).toMatchObject({
      done: false,
      pairs: [
        [1, 48],
        [2, 24],
        [3, 16],
      ],
    });
    expect(L.listOf(48, 0).pairs).toEqual([]);
    expect(L.listOf(1)).toEqual({ n: 1, last: 1, pairs: [[1, 1]], done: true });
    expect(L.lastTry(48, 36)).toBe(6);
  });
  it('the common divisors end with the PGCD', () => {
    expect(L.commonOf(48, 36)).toEqual([1, 2, 3, 4, 6, 12]);
    expect(L.commonOf(17, 51)).toEqual([1, 17]);
    for (const [a, b] of L.PAIRS) expect(L.commonOf(a, b).at(-1)).toBe(gcd(a, b));
  });
});

describe('the basket of prime factors', () => {
  it('shares the factors one to one', () => {
    expect(L.basketOf(48, 36)).toEqual({
      fa: [2, 2, 2, 2, 3],
      fb: [2, 2, 3, 3],
      both: [2, 2, 3],
      onlyA: [2, 2],
      onlyB: [3],
    });
    expect(L.basketOf(1, 9)).toEqual({ fa: [], fb: [3, 3], both: [], onlyA: [], onlyB: [3, 3] });
    for (const [a, b] of L.PAIRS) expect(L.basketOf(a, b).both.reduce((p, x) => p * x, 1)).toBe(gcd(a, b));
  });
  it('writes powers', () => {
    expect(L.powTex([2, 2, 2, 2, 3])).toBe('2^{4} \\times 3');
    expect(L.powTex([])).toBe('1');
    expect(L.prodTex([2, 3])).toBe('2 \\times 3');
  });
  it('a divisor takes its balls, a ball touched changes the divisor', () => {
    const both = [2, 2, 3];
    expect(L.takenOf(12, both)).toEqual([true, true, true]);
    expect(L.takenOf(2, both)).toEqual([true, false, false]);
    expect(L.takenOf(1, both)).toEqual([false, false, false]);
    expect(L.takenOf(8, both)).toBeNull();
    expect(L.takenOf(5, both)).toBeNull();
    expect(L.toggleBall(1, both, 2)).toBe(3);
    expect(L.toggleBall(3, both, 0)).toBe(6);
    expect(L.toggleBall(6, both, 1)).toBe(12);
    expect(L.toggleBall(12, both, 0)).toBe(3);
    expect(L.toggleBall(12, both, 1)).toBe(6);
    expect(L.toggleBall(5, both, 2)).toBe(3);
  });
});

describe('the divisions and the squares', () => {
  it('divides both numbers by d', () => {
    expect(L.splitOf(48, 36, 5)).toEqual({ qa: 9, ra: 3, qb: 7, rb: 1, fits: false });
    expect(L.splitOf(360, 240, 120)).toEqual({ qa: 3, ra: 0, qb: 2, rb: 0, fits: true });
    expect(L.divTex(48, 5)).toBe('48 = 5 \\times 9 + 3');
    expect(L.divTex(36, 4)).toBe('36 = 4 \\times 9');
    expect(L.ntex(86400)).toBe('86\\,400');
    expect(L.pgcdTex(12, 18)).toBe('\\mathrm{PGCD}(12\\,;\\,18)');
  });
  it('cuts the biggest squares in turn, the last ones of side PGCD', () => {
    const c = L.squaresOf(60, 84);
    expect([c.W, c.H]).toEqual([84, 60]);
    expect(c.squares.map((q) => q.side)).toEqual([60, 24, 24, 12, 12]);
    expect(c.lines.map((l) => [l.a, l.b, l.q, l.r])).toEqual([
      [84, 60, 1, 24],
      [60, 24, 2, 12],
      [24, 12, 2, 0],
    ]);
    for (const [a, b] of L.PAIRS) {
      const s = L.squaresOf(a, b);
      expect(s.squares.at(-1).side).toBe(gcd(a, b));
      expect(s.squares.reduce((t, q) => t + q.side * q.side, 0)).toBe(a * b);
      for (const q of s.squares) expect(q.x + q.side <= s.W && q.y + q.side <= s.H).toBe(true);
    }
  });
});

describe('the formula line', () => {
  it('follows the view and the number tried', () => {
    const st = { a: 48, b: 36, d: 5, cut: null };
    expect(L.formulaOf('lists', st)).toEqual([
      '\\mathrm{PGCD}(48\\,;\\,36) = 12',
      '48 = 5 \\times 9 + 3',
      '36 = 5 \\times 7 + 1',
    ]);
    expect(L.formulaOf('primes', st)).toEqual([
      '\\mathrm{PGCD}(48\\,;\\,36) = 2^{2} \\times 3 = 12',
      '48 = 2^{4} \\times 3',
      '36 = 2^{2} \\times 3^{2}',
    ]);
    expect(L.formulaOf('cut', st)[1]).toBe('36 = 12 \\times 3 + 0');
    expect(L.formulaOf('cut', { ...st, a: 84, b: 60, cut: 0 })).toHaveLength(1);
    expect(L.formulaOf('cut', { ...st, a: 84, b: 60, cut: 1 })[1]).toBe('84 = 60 \\times 1 + 24');
    expect(L.formulaOf('cut', { ...st, a: 84, b: 60, cut: 2 })[1]).toBe('84 = 60 \\times 1 + 24');
    expect(L.formulaOf('cut', { ...st, a: 84, b: 60, cut: 3 })[1]).toBe('60 = 24 \\times 2 + 12');
  });
});

describe('the words of the screen', () => {
  it('say what is on screen', () => {
    const bq = L.situationOf('bouquets');
    expect(L.shareWords(bq, 48, 36, 12, 'lots')[0]).toBe('$12$ bouquets : chacun reçoit $4$ roses et $3$ tulipes.');
    expect(L.shareWords(bq, 48, 36, 5, 'lots')[1]).toBe('Il reste $3$ roses et $1$ tulipe.');
    expect(L.shareWords(L.situationOf('teams'), 24, 18, 6, 'lots')[0]).toContain('chacune reçoit');
    expect(L.tilesWords(L.situationOf('tiles'), 360, 240, 120).at(-1)).toContain('$3 \\times 2 = 6$ carreaux');
    expect(L.tilesWords(L.situationOf('tiles'), 360, 240, 300)[0]).toContain('ne rentre pas');
    expect(L.listsWords(48, 36, 8, null).at(-1)).toContain('il n’est que dans la liste de $48$');
    expect(L.listsWords(48, 36, 5, 5).join(' ')).toContain('On essaie');
    expect(L.primesWords(48, 36, 6).at(-1)).toContain('Tu as pris $2 \\times 3 = 6$');
    expect(L.primesWords(1, 9, 1)[1]).toContain('le panier est vide');
    expect(L.cutWords(84, 60, 0)[0]).toContain('Un rectangle de $84$ sur $60$');
    expect(L.cutWords(84, 60, 1)[1]).toBe('Il reste un rectangle de $60$ sur $24$.');
    expect(L.cutWords(84, 60, null)[1]).toContain('$12$ de côté');
  });
  it('every sentence keeps French typography, whatever he sets', () => {
    const texts = [];
    for (const s of L.SITUATIONS) {
      texts.push(s.name, s.line, s.story(s.a, s.b), s.story(1, 2));
      const g = gcd(s.a, s.b);
      for (const d of [1, 2, s.d0, g, g + 1, Math.max(s.a, s.b)]) {
        texts.push(...L.listsWords(s.a, s.b, d, null), ...L.listsWords(s.a, s.b, d, 2));
        texts.push(...L.primesWords(s.a, s.b, d), ...L.tilesWords(s, s.a, s.b, d));
        texts.push(...L.shareWords(s, s.a, s.b, d, 'lots'), ...L.shareWords(s, s.a, s.b, d, 'pieces'));
      }
      for (const k of [0, 1, 2, null]) texts.push(...L.cutWords(s.a, s.b, k));
    }
    for (const t of texts) {
      expect(typographyErrors(t), t).toEqual([]);
      expect(t, t).not.toMatch(/undefined|NaN|null|\[object/);
      expect(t, t).not.toMatch(/\d\$? (cm|m)\b/);
    }
  });
});

describe('the atelier drawn', () => {
  it('opens alive on the florist: the two lists written, the common ones lit, the crown on 12', () => {
    const html = draw(null);
    expect(html).toContain('data-lab-tool="gcd-atelier"');
    expect(html).toContain('data-lab-situation="bouquets"');
    expect(html).toContain('data-lab-a="48"');
    expect(html).toContain('data-lab-b="36"');
    expect(html).toContain('data-lab-pgcd="12"');
    expect(html).toContain('data-lab-d="4"');
    expect(html).toContain('data-lab-fits="yes"');
    expect(html).toContain('data-lab-view="lists"');
    expect(html).toContain('data-lab-tried="all"');
    expect(html).toContain('data-lab-common="1,2,3,4,6,12"');
    expect(html).toContain('data-lab-list-done="yes"');
    expect(html).toContain('data-lab-div="a:48"');
    expect(html).toContain('data-lab-shared="1,2,3,4,6,12"');
    expect(html).toContain('data-lab-common-chip="12"');
    expect(html).toContain('data-lab-go="try"');
    expect(html).toContain('ga-cell is-both is-top');
    for (const s of L.SITUATIONS) expect(html).toContain(`data-lab-situation="${s.id}"`);
    for (const v of VIEWS) expect(html).toContain(`data-lab-tab="${v}"`);
    for (const k of ['a-', 'a+', 'b-', 'b+']) expect(html).toContain(`data-lab-step="${k}"`);
    expect(html).toContain('Un fleuriste ');
    expect(html).not.toMatch(/\$[^<]*\$/); // every formula went through KaTeX
  });
  it('the lists written step by step', () => {
    const html = draw({ tried: 3, d: 3 });
    expect(html).toContain('data-lab-tried="3"');
    expect(html).toContain('data-lab-list-done="no"');
    expect(html).toContain('sur les deux nombres à la fois');
  });
  it('the basket of prime factors', () => {
    const html = draw({ view: 'primes', d: 6 });
    expect(html).toContain('data-lab-venn');
    expect(html).toContain('data-lab-zone="both"');
    expect(html).toContain('data-lab-ball="2"');
    expect(html).toContain('data-lab-taken="6"');
    expect(html).toContain('data-lab-go="take-all"');
    expect(html).not.toMatch(/\$[^<]*\$/);
  });
  it('the paved room, with its gap when the tile does not fit', () => {
    const html = draw({ sit: 'tiles', a: 360, b: 240, d: 50, view: 'tiles' });
    expect(html).toContain('data-lab-room="360x240:50"');
    expect(html).toContain('data-lab-gap="side"');
    expect(html).toContain('data-lab-gap="foot"');
    expect(html).toContain('data-lab-drag="tile"');
    expect(html).toContain('data-lab-tiles="gap"');
    const fit = draw({ sit: 'tiles', a: 360, b: 240, d: 120, view: 'tiles' });
    expect(fit).toContain('data-lab-tiles="6"');
    expect(fit).not.toContain('data-lab-gap=');
  });
  it('the biggest squares, cut one by one', () => {
    const html = draw({ sit: 'sheet', a: 84, b: 60, view: 'cut', cut: 2 });
    expect(html).toContain('data-lab-squares="2"');
    expect(html).toContain('data-lab-cut="2"');
    expect(html).toContain('data-lab-go="cut-one"');
    expect(draw({ sit: 'sheet', a: 84, b: 60, view: 'cut' })).toContain('data-lab-square="2:12"');
  });
  it('the sharing bench, by lots and by pieces', () => {
    const lots = draw({ view: 'share', d: 5, mode: 'lots' });
    expect(lots).toContain('data-lab-lots="5"');
    expect(lots).toContain('data-lab-rest="3:1"');
    expect(lots).toContain('data-lab-chip="mode:pieces"');
    const many = draw({ view: 'share', d: 30, mode: 'lots' });
    expect(many).toContain('de plus, tous pareils');
    const pieces = draw({ sit: 'ribbons', a: 140, b: 100, view: 'share', d: 30, mode: 'pieces' });
    expect(pieces).toContain('data-lab-mode="pieces"');
    expect(pieces).toContain('data-lab-bar="a"');
    expect(pieces).toContain('data-lab-rest="a:20"');
    expect(pieces).toContain('data-lab-rest="b:10"');
  });
  it('« À moi » offers another pair', () => {
    const html = draw({ sit: 'free', a: 12, b: 18 });
    expect(html).toContain('data-lab-go="pair"');
    expect(html).toContain('data-lab-pgcd="6"');
  });
});
