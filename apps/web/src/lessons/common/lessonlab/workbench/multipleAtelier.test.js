// « L’atelier des rendez-vous »: the rhythms on one clock, the meetings, the line on top, the bricks, the hundred-square,
// the twin benches, every situation's data and words (true, consistent, French typography) — and the atelier drawn in
// each of its six views, with its hooks.
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

vi.mock('katex/dist/katex.min.css', () => ({}));
const L = await import('./multipleAtelier');
const { MultipleAtelier } = await import('./tools/MultipleAtelier');
const { typographyErrors } = await import('../../gameworld/kit/authoring/test/suites');

const draw = (state) =>
  renderToString(createElement(MultipleAtelier, { state, setState: () => {}, lessonCode: 'x' })).replaceAll(
    '<!-- -->',
    '',
  );
const NBSP = ' ';
const PAIRS = [
  [12, 18],
  [6, 8],
  [3, 4],
  [7, 11],
  [7, 21],
  [60, 75],
  [90, 60],
  [2, 90],
  [89, 88],
  [16, 16],
];
const clean = (t) => expect(typographyErrors(t), t).toEqual([]);

describe('two rhythms on one clock', () => {
  it('meet at the common multiples, first at the smallest that is not 0', () => {
    expect(L.lcm(12, 18)).toBe(36);
    expect(L.gcd(12, 18)).toBe(6);
    expect(L.commonOf(12, 18, 108)).toEqual([36, 72, 108]);
    expect(L.multiplesOf(12, 50)).toEqual([12, 24, 36, 48]);
    expect(L.spanOf(12, 18)).toBe(108);
    for (const [a, b] of PAIRS) {
      const M = L.lcm(a, b);
      expect(M % a).toBe(0);
      expect(M % b).toBe(0);
      for (let n = 1; n < M; n += 1) expect(n % a === 0 && n % b === 0).toBe(false);
      expect(M * L.gcd(a, b)).toBe(a * b);
    }
  });
  it('a jumper lands on the multiples of its step, and flies between them', () => {
    expect(L.hopOf(12, 30)).toMatchObject({ i: 2, land: 24 });
    expect(L.hopOf(12, 30).f).toBeCloseTo(0.5);
    expect(L.hopOf(12, 30).up).toBeCloseTo(1);
    expect(L.hopOf(12, 36)).toMatchObject({ i: 3, land: 36, f: 0, up: 0 });
    expect(L.hopOf(12, 0)).toMatchObject({ i: 0, land: 0 });
  });
  it('the next meeting, the next landing of either', () => {
    expect(L.nextMeet(12, 18, 0)).toBe(36);
    expect(L.nextMeet(12, 18, 36)).toBe(72);
    expect(L.nextMeet(12, 18, 40)).toBe(72);
    expect(L.nextEvent(12, 18, 0)).toBe(12);
    expect(L.nextEvent(12, 18, 12)).toBe(18);
    expect(L.nextEvent(12, 18, 18)).toBe(24);
  });
  it('the line on top follows where they stand', () => {
    expect(L.liveTex(12, 18, 36)).toEqual({ together: true, tex: '36 = 12 \\times 3 = 18 \\times 2' });
    expect(L.liveTex(12, 18, 30)).toEqual({
      together: false,
      tex: '12 \\times 2 = 24 \\;\\neq\\; 18 \\times 1 = 18',
    });
    expect(L.liveTex(12, 18, 0).together).toBe(false);
    expect(L.firstTex(89, 88)).toBe('7\\,832 = 89 \\times 88 = 88 \\times 89');
  });
  it('the decompositions keep every prime, each with its larger exponent', () => {
    expect(L.factorsOf(12, 18)).toEqual({
      a: '2^{2} \\times 3',
      b: '2 \\times 3^{2}',
      lcm: '2^{2} \\times 3^{2}',
      M: 36,
    });
    expect(L.factorsOf(25, 36).lcm).toBe('2^{2} \\times 3^{2} \\times 5^{2}');
  });
  it('the product is a common multiple too: the PGCD-th', () => {
    expect(L.productRank(12, 18)).toBe(6);
    expect(L.productRank(3, 4)).toBe(1);
    const [, , w3] = L.meetWords(12, 18);
    expect(w3).toContain('le 6e');
    expect(L.meetWords(3, 4)[2]).toContain('c’est leur produit');
  });
});

describe('the bricks', () => {
  it('one more on the shorter row reaches the first common end, then the next', () => {
    for (const [a, b] of PAIRS) {
      const M = L.lcm(a, b);
      expect(L.bricksToMeet({ ka: 1, kb: 1 }, a, b)).toEqual(a === b ? { ka: 2, kb: 2 } : { ka: M / a, kb: M / b });
      const k = { ka: M / a, kb: M / b };
      expect(L.rowsMeet(k, a, b)).toBe(true);
      expect(L.bricksToMeet(k, a, b)).toEqual({ ka: (2 * M) / a, kb: (2 * M) / b });
    }
    expect(L.addShorter({ ka: 1, kb: 1 }, 15, 20)).toEqual({ ka: 2, kb: 1 });
    expect(L.addShorter({ ka: 2, kb: 1 }, 15, 20)).toEqual({ ka: 2, kb: 2 });
  });
  it('say where each row ends', () => {
    const met = L.brickWords({ ka: 4, kb: 3 }, 15, 20);
    expect(met).toContain('finissent ensemble à 60');
    expect(met).toContain('4 \\times 15 = 3 \\times 20 = 60');
    expect(L.brickWords({ ka: 1, kb: 1 }, 15, 20)).toContain('la première est plus courte');
  });
});

describe('the hundred-square', () => {
  it('its pages and the kind of each cell', () => {
    expect(L.pageCells(0)[0]).toBe(1);
    expect(L.pageCells(2).at(-1)).toBe(300);
    expect(L.pageOf(36)).toBe(0);
    expect(L.pageOf(100)).toBe(0);
    expect(L.pageOf(101)).toBe(1);
    expect(L.cellKind(36, 12, 18)).toBe('both');
    expect(L.cellKind(24, 12, 18)).toBe('a');
    expect(L.cellKind(54, 12, 18)).toBe('b');
    expect(L.cellKind(35, 12, 18)).toBe('none');
  });
});

describe('the units of a situation', () => {
  it('a clock, a duration, a count', () => {
    expect(L.clockOf([8, 0], 36)).toBe(`8${NBSP}h${NBSP}36`);
    expect(L.clockOf([8, 0], 60)).toBe(`9${NBSP}h`);
    expect(L.clockOf([8, 0], 24 * 60)).toBe(`8${NBSP}h le lendemain`);
    expect(L.clockOf([8, 0], 48 * 60)).toBe(`8${NBSP}h, 2 jours plus tard`);
    expect(L.durationOf(45)).toBe(`45${NBSP}s`);
    expect(L.durationOf(300)).toBe(`5${NBSP}min`);
    expect(L.durationOf(150)).toBe(`2${NBSP}min 30${NBSP}s`);
    expect(L.whenOf(L.situationOf('tiles'), 60)).toBe(`60${NBSP}cm`);
    expect(L.whenOf(L.situationOf('meds'), 24)).toBe(`8${NBSP}h le lendemain`);
    expect(L.whenOf(L.situationOf('free'), 1200)).toBe('1 200');
  });
});

describe('the situations', () => {
  it('« À moi » first, then at least ten true rhythms, numbers in range', () => {
    expect(L.SITUATIONS[0].id).toBe('free');
    expect(L.SITUATIONS.length).toBeGreaterThanOrEqual(11);
    expect(new Set(L.SITUATIONS.map((s) => s.id)).size).toBe(L.SITUATIONS.length);
    for (const s of L.SITUATIONS) {
      expect(s.a).toBeGreaterThanOrEqual(L.MIN);
      expect(s.b).toBeLessThanOrEqual(L.MAX);
      expect(s.a).not.toBe(s.b);
      expect(s.name.length).toBeGreaterThan(2);
    }
  });
  it('their own numbers say their own meetings', () => {
    const say = (id) => {
      const s = L.situationOf(id);
      return s.say(s.a, s.b);
    };
    expect(say('bus')).toContain(`8${NBSP}h${NBSP}36`);
    expect(say('bus')).toContain(`3${NBSP}départs`);
    expect(say('track')).toContain(`5${NBSP}min`);
    expect(say('track')).toContain(`Lucas a fait 5${NBSP}tours, Jade 4${NBSP}tours`);
    expect(say('hotdog')).toContain(`30${NBSP}hot-dogs`);
    expect(say('meds')).toContain(`8${NBSP}h le lendemain`);
    expect(say('tiles')).toContain(`60${NBSP}cm`);
    expect(say('lights')).toContain(`3${NBSP}min`);
    expect(say('pool')).toContain(`2${NBSP}min`);
    expect(say('bike')).toContain(`80${NBSP}maillons`);
    expect(say('canteen')).toContain(`12${NBSP}jours`);
    expect(say('tram')).toContain(`8${NBSP}h`);
    expect(say('alarms')).toContain(`17${NBSP}h`);
    expect(say('drums')).toContain(`12${NBSP}temps`);
    expect(say('lighthouse')).toContain(`30${NBSP}s`);
  });
  it('the same two numbers share into PGCD bags, agreed in French', () => {
    const bus = L.situationOf('bus');
    expect(bus.share(12, 18)).toContain(
      `6${NBSP}sachets au plus, chacun avec 2${NBSP}croissants et 3${NBSP}pains au chocolat`,
    );
    expect(L.situationOf('drums').share(3, 4)).toContain(`1${NBSP}lot au plus, chacun avec 3${NBSP}baguettes`);
    expect(L.situationOf('tiles').share(15, 20)).toContain(`morceaux de 5${NBSP}cm`);
    expect(L.sharePlan(12, 18)).toEqual({ g: 6, pa: 2, pb: 3 });
  });
  it('every sentence keeps French typography, whatever the two numbers', () => {
    for (const s of L.SITUATIONS) {
      clean(s.line);
      for (const [a, b] of [[s.a, s.b], ...PAIRS]) {
        for (const t of [s.say(a, b), s.share(a, b), s.shareQ(a, b), s.meetQ(a, b)]) {
          clean(t);
          expect(t).not.toMatch(/\d [hs](?![\p{L}])|\d min/u);
        }
      }
    }
    for (const [a, b] of PAIRS) {
      for (const t of [
        ...L.meetWords(a, b),
        L.hopWords(a, b, L.lcm(a, b)),
        L.hopWords(a, b, 1),
        L.hopWords(a, b, 0),
        L.turnWords(a, b, L.lcm(a, b)),
        L.turnWords(a, b, 1),
        L.brickWords({ ka: 2, kb: 3 }, a, b),
        L.benchWords('share', a, b),
        L.benchWords('meet', a, b),
      ])
        clean(t);
    }
    for (const q of L.QUESTIONS) clean(q.text);
  });
  it('the questions of every day go to both benches', () => {
    expect(new Set(L.QUESTIONS.map((q) => q.side))).toEqual(new Set(['share', 'meet']));
    expect(L.benchWords('share', 12, 18)).toContain('\\mathrm{PGCD}(12 ; 18) = 6');
    expect(L.benchWords('meet', 12, 18)).toContain('le plus petit qui n’est pas 0. Ici 36');
  });
  it('the turns of the wheels and the jumps are counted in words', () => {
    expect(L.turnWords(12, 18, 36)).toContain(`3${NBSP}tours, celle de 18 2${NBSP}tours`);
    expect(L.hopWords(12, 18, 36)).toContain(`3${NBSP}sauts de 12 et 2${NBSP}sauts de 18`);
  });
});

describe('the atelier on screen', () => {
  it('opens alive: the two bus lines, met at 36, in the jumps', () => {
    const html = draw(null);
    expect(html).toContain('data-lab-tool="multiple-atelier"');
    expect(html).toContain('data-lab-situation="bus"');
    expect(html).toContain('data-lab-a="12"');
    expect(html).toContain('data-lab-b="18"');
    expect(html).toContain('data-lab-lcm="36"');
    expect(html).toContain('data-lab-gcd="6"');
    expect(html).toContain('data-lab-t="36"');
    expect(html).toContain('data-lab-together="yes"');
    expect(html).toContain('data-lab-view="hops"');
    expect(html).toContain('data-lab-hops');
    expect(html).toContain('data-lab-drag="a"');
    expect(html).toContain('data-lab-drag="b"');
    expect(html).toContain('data-lab-meet="36"');
    expect(html).toContain('ma-meet is-hit');
    for (const v of L.VIEWS) expect(html).toContain(`data-lab-tab="${v.id}"`);
    for (const s of L.SITUATIONS) expect(html).toContain(`data-lab-situation="${s.id}"`);
    for (const h of ['data-lab-step="a-"', 'data-lab-step="b+"', 'data-lab-slider="t"', 'data-lab-go="run"'])
      expect(html).toContain(h);
    expect(html).toContain('data-lab-go="step"');
    expect(html).toContain('data-lab-go="zero"');
    expect(html).toContain('data-lab-real');
    expect(html).toContain('data-lab-lists');
    expect(html).toContain('data-lab-first');
    expect(html).toContain('plus petit multiple commun de 12 et de 18');
    expect(html).not.toContain('PPCM');
    expect(html).not.toMatch(/\$[^<]*\$/); // every formula went through KaTeX
  });
  it('the wheels, the lamps and the grid run on the same clock', () => {
    const gears = draw({ view: 'gears' });
    expect(gears).toContain('data-lab-gears');
    expect(gears).toContain('data-lab-drag="crank"');
    expect(gears).toContain('data-lab-turns-a="3"');
    expect(gears).toContain('data-lab-turns-b="2"');
    expect(gears).toContain('marques sont de nouveau face à face');
    const lamps = draw({ view: 'lamps' });
    expect(lamps).toContain('data-lab-lamps');
    expect(lamps).toContain('data-lab-drag="cursor"');
    expect(lamps).toContain('ma-lamp ma-lamp--a is-on is-both');
    expect(lamps).toContain(`8${NBSP}h${NBSP}36`);
    const grid = draw({ view: 'grid' });
    expect(grid).toContain('data-lab-grid');
    expect(grid).toContain('data-lab-cell="36"');
    expect(grid).toContain('data-lab-cell-kind="both"');
    expect(grid).toContain('data-lab-page-step="+"');
    expect(draw({ view: 'grid', page: 3 })).toContain('data-lab-grid-page="3"');
  });
  it('the bricks and the twin benches, apart from the clock', () => {
    const bricks = draw({ view: 'bricks', sit: 'tiles', a: 15, b: 20, ka: 4, kb: 3 });
    expect(bricks).toContain('data-lab-bricks');
    expect(bricks).toContain('data-lab-bricks-meet="yes"');
    expect(bricks).toContain('data-lab-row="a"');
    expect(bricks).toContain('data-lab-step="ka+"');
    expect(bricks).toContain('data-lab-go="shorter"');
    expect(bricks).toContain('data-lab-go="finish"');
    expect(bricks).toContain('data-lab-go="reset-bricks"');
    expect(bricks).not.toContain('data-lab-slider="t"');
    expect(draw({ view: 'bricks', ka: 1, kb: 1 })).toContain('data-lab-bricks-meet="no"');
    const share = draw({ view: 'share', ask: 'ribbons' });
    expect(share).toContain('data-lab-bench="share"');
    expect(share).toContain('data-lab-bench="meet"');
    expect(share).toContain('data-lab-asked="share"');
    expect(share).toContain('data-lab-ask="stacks"');
    expect(share).toContain('data-lab-go="pack"');
    expect(share).toContain('data-lab-go="swap"');
    expect(share).toContain('croissants');
    expect(draw({ view: 'share', packed: false })).toContain('data-lab-packed="no"');
  });
  it('« À moi » with large numbers stays drawn', () => {
    const html = draw({ sit: 'free', a: 89, b: 88, t: 7832, ka: 1, kb: 1 });
    expect(html).toContain('data-lab-lcm="7832"');
    expect(html).not.toMatch(/\$[^<]*\$/);
  });
});
