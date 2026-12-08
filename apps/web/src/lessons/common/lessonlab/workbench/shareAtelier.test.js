// « L’atelier des parts »: the four operations as the bars, the square, the shares, the cups and the priorities show
// them; every situation's data (true, consistent, the numbers of its story); the French of every sentence — and the
// atelier drawn in each of its five views, with its hooks.
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

vi.mock('katex/dist/katex.min.css', () => ({}));
const L = await import('./shareAtelier');
const { ShareAtelier } = await import('./tools/ShareAtelier');
const { typographyErrors } = await import('../../gameworld/kit/authoring/test/suites');

const draw = (state) =>
  renderToString(createElement(ShareAtelier, { state, setState: () => {} })).replaceAll('<!-- -->', '');
const NB = ' ';
const fs = ([n, d]) => (d === 1 ? `${n}` : `${n}/${d}`);
const sit = (id) => L.situationOf(id);

describe('numbers and quantities', () => {
  it('French decimals, grouped thousands, exact or « environ »', () => {
    expect(L.numTex(1250.5)).toBe('1\\,250{,}5');
    expect(L.numTex(7.5, 2, true)).toBe('7{,}50');
    expect(L.numTex(-3)).toBe('-3');
    expect(L.numText(12500)).toBe('12 500');
    expect(L.numText(-0.25)).toBe('−0,25');
    expect(L.qty([1, 4], { q: 40, unit: '€', money: true })).toBe(`$10$${NB}€`);
    expect(L.qty([5, 8], { q: 128, unit: 'Go' })).toBe(`$80$${NB}Go`);
    expect(L.qty([1, 3], { q: 40, unit: '€', money: true })).toBe(`environ $13{,}33$${NB}€`);
    expect(L.qty([5, 12], { q: 1000, unit: 'm' })).toBe(`environ $417$${NB}m`);
    expect(L.qty([2, 3], null)).toBe('$\\dfrac{2}{3}$');
    expect(L.isDecimal([7, 8])).toBe(true);
    expect(L.isDecimal([1, 6])).toBe(false);
  });
  it('the names of the parts', () => {
    expect(L.partName(3)).toBe('tiers');
    expect(L.partName(15)).toBe('quinzièmes');
    expect(L.partName(24)).toBe('vingt-quatrièmes');
    expect(L.lcm(4, 6)).toBe(12);
  });
});

describe('même découpe: + and − need one cut', () => {
  it('different cuts cannot be counted together; the common cut can', () => {
    const s = L.sameOf({ a: 1, b: 3, c: 2, d: 5, op: '+' });
    expect([s.pa, s.pb, s.shared, s.common]).toEqual([3, 5, false, 15]);
    expect(L.sameTex(s)).toBe('\\dfrac{1}{3} + \\dfrac{2}{5} = \\;?');
    const t = L.sameOf({ a: 1, b: 3, c: 2, d: 5, op: '+', ka: 5, kb: 3 });
    expect([t.pa, t.pb, t.na, t.nb, t.shared]).toEqual([15, 15, 5, 6, true]);
    expect(fs(t.r)).toBe('11/15');
    expect(L.sameTex(t)).toBe('\\dfrac{1}{3} + \\dfrac{2}{5} = \\dfrac{5}{15} + \\dfrac{6}{15} = \\dfrac{11}{15}');
    expect(L.sameWords(t)[1]).toContain('$11$ quinzièmes');
  });
  it('a difference, and an irreducible result', () => {
    const s = L.sameOf({ a: 5, b: 6, c: 1, d: 4, op: '−', ka: 2, kb: 3 });
    expect(s.shared).toBe(true);
    expect(L.sameTex(s)).toBe('\\dfrac{5}{6} - \\dfrac{1}{4} = \\dfrac{10}{12} - \\dfrac{3}{12} = \\dfrac{7}{12}');
    const h = L.sameOf({ a: 1, b: 2, c: 1, d: 6, op: '+', ka: 3 });
    expect(L.sameTex(h)).toBe(
      '\\dfrac{1}{2} + \\dfrac{1}{6} = \\dfrac{3}{6} + \\dfrac{1}{6} = \\dfrac{4}{6} = \\dfrac{2}{3}',
    );
  });
  it('never more than 24 parts a bar, proper fractions only', () => {
    const s = L.fixSame({ a: 9, b: 5, c: 0, d: 40, ka: 9, kb: 9 });
    expect(s).toMatchObject({ a: 5, b: 5, c: 1, d: 12, ka: 4, kb: 2 });
    expect(L.sameOf({ a: 1, b: 7, c: 1, d: 11 }).reachable).toBe(false);
  });
});

describe('fraction de…: the area where columns and rows cross', () => {
  it('2/3 of 3/4 is 6 cells of 12', () => {
    const p = L.productOf({ a: 2, b: 3, c: 3, d: 4 });
    expect([p.cells, p.total, fs(p.r), p.squares]).toEqual([6, 12, '1/2', 1]);
    expect(L.productTex(p)).toBe(
      '\\dfrac{2}{3} \\times \\dfrac{3}{4} = \\dfrac{2 \\times 3}{3 \\times 4} = \\dfrac{6}{12} = \\dfrac{1}{2}',
    );
  });
  it('3/2 of 1/2: two squares, a part bigger than the one he started from', () => {
    const p = L.productOf({ a: 3, b: 2, c: 1, d: 2 });
    expect([p.squares, fs(p.r)]).toEqual([2, '3/4']);
    expect(L.productWords(p)[2]).toContain('plus grand');
    expect(L.fixProduct({ a: 30, b: 9, c: 9, d: 2 })).toEqual({ a: 12, b: 6, c: 2, d: 2 });
  });
});

describe('du reste: the rest becomes the new whole', () => {
  it('a quarter, then a third of what is left', () => {
    const t = L.restTrail(sit('pocket').set.shares);
    expect(t.map((x) => fs(x.part))).toEqual(['1/4', '1/4']);
    expect(t.map((x) => fs(x.after))).toEqual(['3/4', '1/2']);
    expect(fs(t[1].ghost)).toBe('1/3'); // « du tout », it would have been a third
    expect(L.restTex(sit('pocket').set.shares, 2)).toBe(
      '\\dfrac{1}{3} \\times \\dfrac{3}{4} = \\dfrac{1}{4} \\qquad \\text{il reste } \\dfrac{1}{2}',
    );
  });
  it('the lesson’s tank and a share that asks more than is left', () => {
    const t = L.restTrail(sit('tank').set.shares);
    expect(fs(t.at(-1).after)).toBe('2/5');
    expect(L.qty(t.at(-1).after, sit('tank').whole)).toBe(`$24$${NB}L`);
    const o = L.restTrail([
      { n: 2, d: 3, of: 'whole' },
      { n: 1, d: 2, of: 'whole' },
    ]);
    expect(o[1].over).toBe(true);
    expect(fs(o[1].after)).toBe('0');
  });
  it('shares are kept playable: proper, at most three, the first of the whole', () => {
    expect(L.fixShares([{ n: 9, d: 1, of: 'rest' }, ...Array(5).fill({ n: 1, d: 2, of: 'x' })])).toEqual([
      { n: 1, d: 2, of: 'whole' },
      { n: 1, d: 2, of: 'rest' },
      { n: 1, d: 2, of: 'rest' },
    ]);
  });
});

describe('combien de fois: dividing is multiplying by the inverse', () => {
  it('6 L in bottles of 3/4 L: 8', () => {
    const d = L.divideOf(sit('bottles').set);
    expect([fs(d.q), d.whole, fs(d.left), fs(d.inv)]).toEqual(['8', 8, '0', '4/3']);
    expect(L.divideTex(d)).toBe(
      '6 \\div \\dfrac{3}{4} = 6 \\times \\dfrac{4}{3} = \\dfrac{6 \\times 4}{1 \\times 3} = 8',
    );
  });
  it('a cup that does not fit a whole number of times', () => {
    const d = L.divideOf({ a: 2, b: 1, c: 3, d: 4 });
    expect([fs(d.q), d.whole, fs(d.left), fs(d.leftQty)]).toEqual(['8/3', 2, '2/3', '1/2']);
    expect(L.divideWords(d, 2).join(' ')).toContain('de verre');
    expect(L.fixDivide({ a: 99, b: 1, c: 9, d: 99 })).toEqual({ a: 6, b: 1, c: 8, d: 8 });
  });
});

describe('priorités', () => {
  it('the cake: the product first, braced « d’abord »', () => {
    const { lines, r } = L.chainTrail(sit('cake').set);
    expect(fs(r)).toBe('3/8');
    expect(lines[0].at).toBe(3);
    expect(L.lineTex(lines[0].tokens, lines[0].at)).toBe(
      '\\dfrac{1}{4} + \\underbrace{\\dfrac{1}{6} \\times \\dfrac{3}{4}}_{\\text{d’abord}}',
    );
    expect(fs(L.leftToRight(sit('cake').set))).toBe('5/16');
    expect(L.chainTex(sit('cake').set, 9)).toBe(
      '\\dfrac{1}{4} + \\dfrac{1}{6} \\times \\dfrac{3}{4} = \\dfrac{1}{4} + \\dfrac{1}{8} = \\dfrac{3}{8}',
    );
  });
  it('the download, the screen time, the parentheses', () => {
    expect(fs(L.chainTrail(sit('download').set).r)).toBe('7/8');
    expect(fs(L.chainTrail(sit('screen').set).r)).toBe('2/5');
    expect(L.tokensOf(sit('screen').set)[0]).toBe('(');
    expect(fs(L.leftToRight(sit('screen').set))).toBe('2/5');
  });
  it('an operation that must wait says what comes first', () => {
    const t = L.tokensOf(sit('cake').set);
    expect(L.waitWords(t, 1)).toContain('La multiplication et la division passent d’abord');
    expect(L.waitWords(t, 3)).toBeNull();
    const p = L.tokensOf(sit('screen').set);
    expect(L.waitWords(p, 5)).toContain('La parenthèse');
    const eq = L.tokensOf({
      fr: [
        [1, 2],
        [1, 3],
        [1, 4],
      ],
      ops: ['+', '−'],
      par: 'none',
    });
    expect(L.waitWords(eq, 3)).toContain('gauche à droite');
  });
  it('a division by 0 stops the calculation', () => {
    const z = L.chainTrail({
      fr: [
        [1, 2],
        [1, 2],
        [1, 2],
      ],
      ops: ['÷', '−'],
      par: 'right',
    });
    expect(z.zero).toBe(true);
    expect(
      L.leftToRight({
        fr: [
          [1, 2],
          [1, 2],
          [1, 2],
        ],
        ops: ['÷', '−'],
        par: 'right',
      }),
    ).toBeNull();
    expect(L.nextOp('÷')).toBe('+');
  });
});

describe('the situations', () => {
  it('« À moi » first, sixteen real ones, every view served, ids once, girls and boys', () => {
    expect(L.SITUATIONS[0].id).toBe('free');
    expect(L.SITUATIONS.length).toBeGreaterThanOrEqual(11);
    expect(new Set(L.SITUATIONS.map((s) => s.id)).size).toBe(L.SITUATIONS.length);
    for (const v of L.VIEWS) expect(L.SITUATIONS.filter((s) => s.view === v.id).length, v.id).toBeGreaterThanOrEqual(3);
    expect(L.situationOf('nope').id).toBe('free');
    const girls = ['Léa', 'Chloé', 'Inès', 'Emma', 'Zoé', 'Manon', 'Jade', 'Lina'];
    const boys = ['Yanis', 'Malik', 'Hugo', 'Nathan', 'Louis', 'Lucas', 'Tom', 'Adam'];
    const all = L.SITUATIONS.map((s) => s.story ?? '').join(' ');
    for (const n of [...girls, ...boys]) expect(all, n).toContain(n);
  });
  it('the numbers of each story are the numbers it opens with, and its result is true', () => {
    const res = (id) => {
      const s = sit(id);
      if (s.view === 'same') return L.sameOf(s.set).r;
      if (s.view === 'product') return L.productOf(s.set).r;
      if (s.view === 'rest') return L.restTrail(s.set.shares).at(-1).after;
      if (s.view === 'divide') return L.divideOf(s.set).q;
      return L.chainTrail(s.set).r;
    };
    const say = (id) => sit(id).say(res(id), (f) => L.qty(f, sit(id).whole));
    expect(say('hike')).toContain(`$11$${NB}km`); // 5 km + 6 km
    expect(say('storage')).toContain(`$80$${NB}Go`); // 48 Go + 32 Go
    expect(say('relay')).toContain(`environ $417$${NB}m`);
    expect(say('recipe')).toContain(`$0{,}75$${NB}L`);
    expect(say('pizza')).toContain('\\dfrac{1}{2}');
    expect(say('vote')).toContain(`$12$${NB}élèves`);
    expect(say('pocket')).toContain(`$20$${NB}€`);
    expect(say('battery')).toContain(`$30$${NB}%`);
    expect(say('tank')).toContain(`$24$${NB}L`);
    expect(say('playlist')).toContain(`$15$${NB}titres`);
    expect(say('bottles')).toContain('$8$');
    expect(say('paint')).toContain('$4$');
    expect(say('cup')).toContain('$6$');
    expect(say('cake')).toContain('\\dfrac{3}{8}');
    expect(say('download')).toContain(`$87{,}5$${NB}%`);
    expect(say('screen')).toContain(`$24$${NB}min`);
    for (const s of L.SITUATIONS.slice(1)) {
      const set = L.settingsOf(s.view, s.id);
      expect(set, s.id).toBeTruthy();
    }
  });
  it('« À moi » opens every view alive', () => {
    for (const v of L.VIEWS) expect(L.settingsOf(v.id, 'free'), v.id).toBeTruthy();
    expect(L.settingsOf('rest', 'free').taken).toBe(1);
    expect(L.settingsOf('divide', 'bottles').poured).toBe(8);
  });
  it('every sentence keeps French typography', () => {
    const texts = [];
    for (const s of L.SITUATIONS) {
      texts.push(s.name, s.line);
      if (s.story) texts.push(s.story);
    }
    texts.push(
      ...L.sameWords({ a: 1, b: 3, c: 2, d: 5 }),
      ...L.sameWords({ a: 1, b: 3, c: 2, d: 5, ka: 5, kb: 3, op: '−' }),
      ...L.sameWords({ a: 1, b: 7, c: 1, d: 11 }),
      ...L.productWords({ a: 3, b: 2, c: 1, d: 2 }),
      ...L.restWords(sit('playlist').set.shares, 1, sit('playlist').whole),
      ...L.restWords(sit('playlist').set.shares, 3, null),
      ...L.restWords(
        [
          { n: 2, d: 3 },
          { n: 1, d: 2, of: 'whole' },
        ],
        2,
        null,
      ),
      ...L.divideWords({ a: 2, b: 1, c: 3, d: 4 }, 1),
      ...L.chainWords(sit('cake').set, 0),
      ...L.chainWords(sit('cake').set, 2),
      ...L.chainWords(
        {
          fr: [
            [1, 2],
            [1, 2],
            [1, 2],
          ],
          ops: ['÷', '−'],
          par: 'right',
        },
        1,
      ),
      L.waitWords(L.tokensOf(sit('screen').set), 5),
    );
    for (const t of texts) {
      expect(typographyErrors(t), t).toEqual([]);
      expect(t, t).not.toMatch(/\d (€|%|km|min|L|Go|m)\b/);
      expect(t, t).not.toMatch(/faux/i);
    }
  });
});

describe('the atelier drawn', () => {
  it('opens alive on Emma’s pocket money: one share taken, the next cut drawn', () => {
    const html = draw(null);
    expect(html).toContain('data-lab-tool="share-atelier"');
    expect(html).toContain('data-lab-view="rest"');
    expect(html).toContain('data-lab-situation="pocket"');
    expect(html).toContain('data-lab-taken="1"');
    expect(html).toContain('data-lab-shares="1/4:whole|1/3:rest"');
    expect(html).toContain('data-lab-left="3/4"');
    expect(html).toContain('data-lab-seg="1:1/4"');
    expect(html).toContain('data-lab-next="1/4"');
    expect(html).toContain('data-lab-ghost="1/3"');
    expect(html).toContain('data-lab-go="take"');
    expect(html).toContain('data-lab-chip="of2:rest"');
    expect(html).toContain('data-lab-step="share1.n+"');
    for (const v of L.VIEWS) expect(html).toContain(`data-lab-tab="${v.id}"`);
    for (const s of L.SITUATIONS) expect(html).toContain(`data-lab-situation="${s.id}"`);
    expect(html).toContain('data-lab-word="rest"');
    expect(html).not.toMatch(/\$[^<]*\$/); // every formula went through KaTeX
  });
  it('même découpe: the bars, the re-cuts, the slide', () => {
    const html = draw({ view: 'same' });
    expect(html).toContain('data-lab-situation="hike"');
    expect(html).toContain('data-lab-parts="3:5"');
    expect(html).toContain('data-lab-shared="off"');
    expect(html).toContain('data-lab-drag="bar"');
    expect(html).toContain('data-lab-equiv="ka:5"');
    expect(html).toContain('data-lab-step="ka+"');
    expect(html).toContain('data-lab-go="same-cut"');
    const joined = draw({ view: 'same', same: { a: 1, b: 3, c: 2, d: 5, op: '+', ka: 5, kb: 3, joined: true } });
    expect(joined).toContain('data-lab-shared="on"');
    expect(joined).toContain('data-lab-joined="on"');
    expect(joined).toContain('data-lab-result="11/15"');
    expect(joined).toContain('data-lab-say');
    expect(joined).toContain('is-slid');
  });
  it('fraction de…: the square, its corner, its crossed cells', () => {
    const html = draw({ view: 'product' });
    expect(html).toContain('data-lab-situation="recipe"');
    expect(html).toContain('data-lab-square="2"');
    expect(html).toContain('data-lab-cells="3/4"');
    expect(html).toContain('data-lab-drag="corner"');
    expect(html).toContain('data-lab-chip="show:both"');
    expect(html.match(/data-lab-cell="both"/g)).toHaveLength(3);
  });
  it('combien de fois: the jumps, the cups, the inverse', () => {
    const html = draw({ view: 'divide' });
    expect(html).toContain('data-lab-situation="bottles"');
    expect(html).toContain('data-lab-poured="8"');
    expect(html).toContain('data-lab-fits="8"');
    expect(html).toContain('data-lab-result="8"');
    expect(html).toContain('data-lab-flip');
    expect(html).toContain('data-lab-drag="cup"');
    expect(html).toContain('data-lab-go="pour-all"');
    expect(html.match(/class="sh-jump"/g)).toHaveLength(8);
  });
  it('priorités: the operations he clicks, the two results', () => {
    const html = draw({ view: 'chain' });
    expect(html).toContain('data-lab-situation="cake"');
    expect(html).toContain('data-lab-expr="1/4 + 1/6 × 3/4"');
    expect(html).toContain('data-lab-done="0"');
    expect(html).toContain('data-lab-ltr="5/16"');
    expect(html).toContain('data-lab-op="1"');
    expect(html).toContain('data-lab-op="3"');
    expect(html).toContain('data-lab-op-cycle="2"');
    expect(html).toContain('data-lab-chip="par:left"');
    const end = draw({ view: 'chain', chain: { ...L.settingsOf('chain', 'cake'), done: 2 } });
    expect(end).toContain('data-lab-result="3/8"');
    expect(end).toContain('data-lab-say');
  });
  it('« À moi » keeps the view he is in', () => {
    const html = draw({ view: 'divide', sits: { divide: 'free' }, divide: L.settingsOf('divide', 'free') });
    expect(html).toContain('data-lab-situation="free"');
    expect(html).toContain('data-lab-result="3"');
  });
});
