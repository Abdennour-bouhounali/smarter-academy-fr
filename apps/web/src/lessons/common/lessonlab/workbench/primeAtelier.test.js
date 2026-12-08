// « L’atelier des premiers »: the decomposition, the trees (any path, the same leaves), the ladder and its trials, the
// rectangles, the sieve, the divisor machine, every situation's data (true and consistent) and every sentence — and the
// atelier drawn in each of its five views, with its hooks and its French typography.
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

vi.mock('katex/dist/katex.min.css', () => ({}));
const L = await import('./primeAtelier');
const { PrimeAtelier } = await import('./tools/PrimeAtelier');
const { typographyErrors } = await import('../../gameworld/kit/authoring/test/suites');

const draw = (state) => {
  const html = renderToString(createElement(PrimeAtelier, { state, setState: () => {}, lessonCode: 'x' }));
  expect(html).not.toContain('katex-error'); // every formula is one KaTeX writes (the sieve's \cancel too)
  return html.replaceAll('<!-- -->', '');
};
/** What the screen reads, tags taken away (a formula and the Latin word it holds are one island of spans). */
const words = (html) => html.replace(/<[^>]+>/g, '');

describe('the decomposition and the divisors', () => {
  it('writes n with its powers', () => {
    expect(L.powersOf(360)).toEqual([
      { p: 2, e: 3 },
      { p: 3, e: 2 },
      { p: 5, e: 1 },
    ]);
    expect(L.powTex(L.powersOf(360))).toBe('2^{3} \\times 3^{2} \\times 5');
    expect(L.powTex(L.powersOf(8192))).toBe('2^{13}');
    expect(L.factorsKey(1200)).toBe('2^4.3.5^2');
    expect(L.productTex([2, 2, 1009])).toBe('2 \\times 2 \\times 1\\,009');
  });
  it('lists every divisor, and counts them on the exponents', () => {
    expect(L.divisorsOf(28)).toEqual([1, 2, 4, 7, 14, 28]);
    expect(L.divisorsOf(36)).toEqual([1, 2, 3, 4, 6, 9, 12, 18, 36]);
    expect(L.divisorsOf(13)).toEqual([1, 13]);
    for (const n of [2, 12, 97, 360, 1200, 3600, 7560, 8192, 9999]) {
      const fs = L.powersOf(n);
      const total = fs.reduce((c, { e }) => c * (e + 1), 1);
      expect(L.divisorsOf(n)).toHaveLength(total);
      expect(L.countTex(fs).endsWith(`= ${total}`)).toBe(true);
    }
    expect(L.countTex(L.powersOf(360))).toBe('(3 + 1)(2 + 1)(1 + 1) = 24');
    expect(L.countTex(L.powersOf(32))).toBe('5 + 1 = 6');
  });
  it('the machine builds each divisor once from its exponents', () => {
    const fs = L.powersOf(360);
    expect(L.divisorFrom(fs, [1, 2, 0])).toBe(18);
    expect(L.expsOf(fs, 18)).toEqual([1, 2, 0]);
    expect(L.divisorTex(fs, [1, 2, 0])).toBe('2^{1} \\times 3^{2} \\times 5^{0}');
    for (const d of L.divisorsOf(360)) expect(L.divisorFrom(fs, L.expsOf(fs, d))).toBe(d);
  });
  it('keeps the number he sets whole, from 2 to 9 999', () => {
    expect(L.clampN(1)).toBe(2);
    expect(L.clampN(12000)).toBe(9999);
    expect(L.clampN('84')).toBe(84);
    expect(L.clampN('')).toBe(2);
  });
});

describe('the trees', () => {
  it('grow by the splits chosen, laid out by their leaves', () => {
    const t = L.treeOf(360, { '': 18, 0: 3, '01': 2 });
    expect(t.leaves.map((l) => l.v)).toEqual([3, 2, 3, 20]);
    expect(t.buds.map((b) => b.v)).toEqual([20]);
    expect(t.done).toBe(false);
    expect(t.depth).toBe(3);
    for (const nd of t.nodes) {
      expect(nd.x).toBeGreaterThan(0);
      expect(nd.x).toBeLessThan(1);
    }
    // a split that does not divide is not a split
    expect(L.treeOf(360, { '': 7 }).nodes).toHaveLength(1);
  });
  it('any two paths end on the same leaves', () => {
    for (const n of [12, 360, 1200, 2431, 8192, 7560, 9999]) {
      const a = L.treeOf(n, L.growAll(n, {}, 'even'));
      const b = L.treeOf(n, L.growAll(n, {}, 'small'));
      expect(a.done && b.done).toBe(true);
      expect(L.leafValues(a)).toEqual(L.leafValues(b));
      expect(L.leafValues(a).reduce((p, x) => p * x, 1)).toBe(n);
    }
  });
  it('open with A grown and B split once', () => {
    const t = L.startTrees(360);
    expect(L.treeOf(360, t.a).done).toBe(true);
    expect(L.treeOf(360, t.a).nodes[1].v).toBe(18);
    expect(t.b).toEqual({ '': 2 });
    expect(L.startTrees(97)).toEqual({ a: {}, b: {} });
  });
  it('offer at most ten splits, the first and the last kept', () => {
    expect(L.splitsOf(36)).toEqual([
      [2, 18],
      [3, 12],
      [4, 9],
      [6, 6],
    ]);
    const many = L.splitsOf(7560);
    expect(many).toHaveLength(10);
    expect(many[0]).toEqual([2, 3780]);
    expect(many.at(-1)).toEqual([84, 90]);
    expect(L.splitsOf(13)).toEqual([]);
  });
});

describe('the ladder', () => {
  it('lays primes that divide, ignores the others', () => {
    expect(L.ladderOf(360, [2, 2, 7, 2])).toEqual({
      rungs: [
        { m: 360, p: 2, q: 180 },
        { m: 180, p: 2, q: 90 },
        { m: 90, p: 2, q: 45 },
      ],
      left: 45,
    });
    expect(L.layOn(45, 7)).toEqual({ m: 45, p: 7, q: 6, r: 3 });
  });
  it('« Tout seul » tries 2, 3, 5 … until one divides, or lays a prime itself', () => {
    expect(L.trialsTo(45).map((t) => t.p)).toEqual([2, 3]);
    expect(L.trialsTo(97).map((t) => t.p)).toEqual([2, 3, 5, 7, 97]);
    expect(L.trialsTo(1)).toEqual([]);
    expect(L.trialsTo(2)).toEqual([{ m: 2, p: 2, q: 1, r: 0 }]);
    // the secret code: 23 divisions fall beside 8 633 before 89
    const code = L.trialsTo(8633);
    expect(code.at(-1)).toEqual({ m: 8633, p: 89, q: 97, r: 0 });
    expect(code.filter((t) => t.r > 0)).toHaveLength(23);
  });
  it('walks the primes', () => {
    expect(L.primesUpTo(30)).toEqual([2, 3, 5, 7, 11, 13, 17, 19, 23, 29]);
    expect(L.primeStep(29, 1, 100)).toBe(31);
    expect(L.primeStep(31, -1, 100)).toBe(29);
    expect(L.primeStep(2, -1, 100)).toBe(2);
    expect(L.primeStep(97, 1, 100)).toBe(97);
  });
});

describe('the rectangles and the sieve', () => {
  it('n dots in rows: full rectangles, dots left over, a prime only a line', () => {
    expect(L.rectOf(360, 18)).toEqual({ w: 18, q: 20, r: 0 });
    expect(L.rectOf(360, 7)).toEqual({ w: 7, q: 51, r: 3 });
    expect(L.rectKey(L.rectOf(360, 7))).toBe('7x51+3');
    expect(L.rectanglesOf(28)).toEqual([
      [1, 28],
      [2, 14],
      [4, 7],
    ]);
    expect(L.rectanglesOf(13)).toEqual([[1, 13]]);
    expect(L.startWidth(360)).toBe(18);
    expect(L.startWidth(36)).toBe(6);
    expect(L.startWidth(13)).toBe(13);
  });
  it('the sieve run by hand leaves the 25 primes up to 100', () => {
    expect(L.sieveOf([])[0]).toEqual({ k: 1, by: null, sieved: false, one: true });
    expect(L.nextSieve([])).toBe(2);
    expect(L.nextSieve([2, 3])).toBe(5);
    expect(L.sieveOf([2, 3])[5]).toEqual({ k: 6, by: 2, sieved: false, one: false });
    expect(L.freshOf([2, 3], 3)).toBe(16); // 9, 15, 21 … 99
    expect(L.freshOf([2, 4], 4)).toBe(0);
    const all = [2, 3, 5, 7];
    expect(L.whitesOf(all).map((c) => c.k)).toEqual(L.primesUpTo(100));
    expect(L.whitesOf(all)).toHaveLength(25);
    expect(L.nextSieve(all)).toBe(11);
  });
});

describe('the situations', () => {
  it('« À moi » first, then at least ten real ones, each id once', () => {
    expect(L.SITUATIONS[0].id).toBe('free');
    expect(L.SITUATIONS.length).toBeGreaterThanOrEqual(11);
    expect(new Set(L.SITUATIONS.map((s) => s.id)).size).toBe(L.SITUATIONS.length);
  });
  it('each number in its range, its first divisor dividing it', () => {
    for (const s of L.SITUATIONS) {
      expect(s.n).toBeGreaterThanOrEqual(L.MIN_N);
      expect(s.n).toBeLessThanOrEqual(L.MAX_N);
      expect(s.n % s.d0, s.id).toBe(0);
      expect(L.startDivisor(s.n, s.d0)).toBe(s.d0);
    }
  });
  it('their facts are true', () => {
    const at = (id) => L.situationOf(id).n;
    expect(L.divisorsOf(at('eggs'))).toEqual(expect.arrayContaining([6, 12, 30]));
    expect(at('class') % 5).toBe(3);
    expect([4 * 6, 3 * 8, 2 * 12].every((x) => x === at('chocolate'))).toBe(true);
    expect(L.divisorsOf(at('concert'))).toHaveLength(30);
    expect([30 * 40, 24 * 50, 25 * 48].every((x) => x === at('concert'))).toBe(true);
    expect(at('playlist')).toBe(7 * 12);
    expect(at('code')).toBe(89 * 97);
    expect(at('cicadas')).toBe(13 * 17);
    expect(at('gears') % 11).not.toBe(0);
    expect(L.powersOf(at('calendar'))).toEqual([
      { p: 5, e: 1 },
      { p: 73, e: 1 },
    ]);
    expect(at('calendar')).toBe(52 * 7 + 1);
    expect(L.factorsKey(at('screen'))).toBe('2^7.3.5');
    expect([2, 3, 4, 5, 6, 8].every((d) => at('screen') % d === 0)).toBe(true);
    expect(L.divisorsOf(at('hour'))).toHaveLength(45);
    expect(L.divisorsOf(at('hour'))).toEqual(expect.arrayContaining([40, 60, 900]));
  });
  it('their sentences agree in number', () => {
    const eggs = L.situationOf('eggs');
    expect(L.groupWords(eggs, 30, 12)).toBe('$12$ boîtes de $30$ œufs');
    expect(L.groupWords(eggs, 360, 1)).toBe('$1$ boîte de $360$ œufs');
    expect(L.groupWords(eggs, 1, 360)).toBe('$360$ boîtes de $1$ œuf');
  });
});

describe('the words', () => {
  it('describe what is on screen, never judge', () => {
    expect(L.primeWords(13)).toContain('il est premier');
    expect(L.primeWords(360)).toContain('$24$ diviseurs');
    const full = L.treeOf(360, L.growAll(360, {}, 'even'));
    const other = L.treeOf(360, L.growAll(360, {}, 'small'));
    expect(L.bothWords(full, other)).toContain('Deux chemins différents, les mêmes feuilles');
    expect(L.bothWords(full, full)).toContain('pareil');
    expect(L.treeWords('B', L.treeOf(360, { '': 2 }))).toContain('$1$ bourgeon');
    expect(L.ladderWords(360, L.ladderOf(360, [2, 2, 2, 3, 3, 5]), null).join(' ')).toContain('2^{3} \\times 3^{2}');
    expect(L.rectWords(13, L.rectOf(13, 13))[1]).toContain('une ligne');
    expect(L.sieveWords([2, 3, 5, 7]).join(' ')).toContain('= 121$');
  });
  it('every sentence keeps French typography', () => {
    const texts = [
      ...[2, 13, 360, 8633].map(L.primeWords),
      ...['A', 'B'].flatMap((x) => [
        L.treeWords(x, L.treeOf(360, {})),
        L.treeWords(x, L.treeOf(97, {})),
        L.treeWords(x, L.treeOf(360, { '': 2 })),
        L.treeWords(x, L.treeOf(360, L.growAll(360, {}, 'small'))),
      ]),
      L.bothWords(L.treeOf(360, {}), L.treeOf(360, {})),
      L.bothWords(L.treeOf(97, {}), L.treeOf(97, {})),
      ...L.ladderWords(8633, L.ladderOf(8633, []), L.layOn(8633, 7)),
      ...L.ladderWords(1200, L.ladderOf(1200, [2]), null),
      ...L.ladderWords(1200, L.ladderOf(1200, [2, 2, 2, 2, 3, 5, 5]), null),
      ...L.ladderWords(360, L.ladderOf(360, []), null),
      ...L.rectWords(1200, L.rectOf(1200, 7)),
      ...L.rectWords(1200, L.rectOf(1200, 40)),
      ...L.rectWords(13, L.rectOf(13, 1)),
      ...[[], [2], [2, 4], [2, 3, 5, 7], [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47]].flatMap(
        L.sieveWords,
      ),
      ...L.divisorWords(3600, 60),
    ];
    for (const s of L.SITUATIONS) {
      texts.push(s.name, s.line, s.fact, L.groupWords(s, s.d0, s.n / s.d0));
    }
    for (const t of texts) {
      expect(typographyErrors(t), t).toEqual([]);
      expect(t, t).not.toMatch(/faux/);
    }
  });
});

describe('the atelier drawn', () => {
  it('opens alive on the eggs: tree A grown, tree B split once with a bud chosen', () => {
    const html = draw(null);
    expect(html).toContain('data-lab-tool="prime-atelier"');
    expect(html).toContain('data-lab-situation="eggs"');
    expect(html).toContain('data-lab-n="360"');
    expect(html).toContain('data-lab-view="tree"');
    expect(html).toContain('data-lab-prime="no"');
    expect(html).toContain('data-lab-factors="2^3.3^2.5"');
    expect(html).toContain('data-lab-tree-a="2,2,2,3,3,5"');
    expect(html).toContain('data-lab-tree-b="2,180"');
    expect(html).toContain('data-lab-bud="b:1"');
    expect(html).toContain('data-lab-split="b:1:2"');
    expect(html).toContain('data-lab-grow="b"');
    expect(html).toContain('data-lab-replant="a"');
    expect(html).toContain('data-lab-same="open"');
    expect(html).toContain('data-lab-laid="2,2"');
    expect(html).toContain('data-lab-left="90"');
    expect(html).toContain('data-lab-rect="18x20"');
    expect(html).toContain('data-lab-sieved="2,3"');
    expect(html).toContain('data-lab-d="30"');
    expect(html).toContain('data-lab-divisors="24"');
    expect(html).toContain('data-lab-stage="idle"');
    for (const v of ['tree', 'ladder', 'dots', 'sieve', 'divisors']) expect(html).toContain(`data-lab-tab="${v}"`);
    for (const s of L.SITUATIONS) expect(html).toContain(`data-lab-situation="${s.id}"`);
    expect(html).toContain('data-lab-step="n+"');
    expect(html).toContain('data-lab-input');
    expect(html).toContain('data-lab-go="random"');
    expect(words(html)).toMatch(/boîtes de/);
    expect(html).not.toMatch(/\$[^<]*\$/); // every formula went through KaTeX
  });
  it('the two trees finished show the same leaves', () => {
    const trees = { a: L.growAll(360, {}, 'even'), b: L.growAll(360, {}, 'small') };
    const html = draw({ trees, bud: null });
    expect(html).toContain('data-lab-same="yes"');
    expect(html).toContain('data-lab-tree-b="2,2,2,3,3,5"');
    expect(html).toContain('Deux chemins différents');
  });
  it('the ladder: rungs, tokens to drag, the trail of the misses', () => {
    const html = draw({ view: 'ladder', tries: [L.layOn(90, 7)], miss: L.layOn(90, 7) });
    expect(html).toContain('data-lab-view="ladder"');
    expect(html).toContain('data-lab-drop');
    expect(html).toContain('data-lab-drag="p:2"');
    expect(html).toContain('data-lab-drag="p:29"');
    expect(html).toContain('data-lab-go="auto"');
    expect(html).toContain('data-lab-clear-ladder');
    expect(html).toContain('data-lab-trail="7r6"');
    expect(html).toContain('data-lab-lay=');
    expect(words(html)).toContain('ne divise pas');
    const code = draw({ sit: 'code', n: 8633, trees: L.startTrees(8633), laid: [], view: 'ladder' });
    expect(code).toContain('data-lab-left="8633"');
  });
  it('the rectangles, a prime as one line', () => {
    const html = draw({ view: 'dots', w: 7 });
    expect(html).toContain('data-lab-rect="7x51+3"');
    expect(html).toContain('data-lab-dots="7x51+3"');
    expect(html).toContain('data-lab-rect-chip="18x20"');
    expect(html).toContain('data-lab-step="w+"');
    expect(html).toContain('data-lab-turn');
    expect(html).toContain('de trop');
    const prime = draw({ sit: 'free', n: 13, trees: L.startTrees(13), w: 13, d: 1, view: 'dots' });
    expect(prime).toContain('data-lab-rects="1"');
    expect(prime).toContain('une ligne');
    expect(prime).toContain('data-lab-prime="yes"');
  });
  it('the sieve he runs', () => {
    const html = draw({ view: 'sieve' });
    expect(html).toContain('data-lab-go="sieve"');
    expect(html).toContain('data-lab-sieve-reset');
    expect(html).toContain('data-lab-cell="97"');
    expect(html).toContain('data-lab-cell-state="x2"');
    expect(html).toContain('data-lab-cell-state="sieved"');
    expect(html).toContain('data-lab-white="');
    const done = draw({ view: 'sieve', sieved: [2, 3, 5, 7] });
    expect(done).toContain('data-lab-white="25"');
    expect(done).toContain('121');
  });
  it('the divisor machine', () => {
    const html = draw({ view: 'divisors' });
    expect(html).toContain('data-lab-exp="2:1"');
    expect(html).toContain('data-lab-exp="5:0"');
    expect(html).toContain('data-lab-divisor="360"');
    expect(html).toContain('data-lab-pair="30x12"');
    expect(html).toContain('data-lab-tiles="24"');
    expect(words(html)).toMatch(/boîtes de/);
    const big = draw({ sit: 'free', n: 7560, trees: L.startTrees(7560), d: 84, view: 'divisors' });
    expect(big).toContain('data-lab-tiles="64"');
    expect(big).toContain('data-lab-divisor="7560"');
  });
});
