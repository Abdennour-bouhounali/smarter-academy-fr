// « La galerie des nombres » — the mathematics of the three machines, PURE: each builder is right (checked against
// plain arithmetic), refuses what it cannot play, and NO sentence said after a wrong answer names the right one.
import { describe, it, expect } from 'vitest';
import {
  fnOf,
  ticketOf,
  orderOf,
  orderMiss,
  writeOf,
  writeMiss,
  wordsMiss,
  WORDS,
  curveOf,
  substTex,
  traceOf,
  traceMiss,
  imageMiss,
  antecedentsOf,
  flagsMiss,
  meaningOf,
  meaningMiss,
  pipeOf,
  pipeRun,
  pipeMiss,
  productOf,
  productMiss,
  checkOf,
  checkMiss,
  namesNumber,
  nTex,
  unitTex,
} from './functions';

const G = {
  name: 'g',
  ops: [
    ['times', 4],
    ['plus', 3],
  ],
  unit: '€',
  x: 'menus',
};
const K = {
  name: 'k',
  ops: [
    ['times', 3],
    ['minus', 2],
  ],
};
const BAT = {
  name: 'f',
  tex: '5x(8 - x)',
  f: (x) => 5 * x * (8 - x),
  xMax: 8,
  yMax: 90,
  yStep: 10,
  snap: 5,
  xUnit: 'h',
  yUnit: '%',
  xLabel: 'heures',
  yLabel: 'batterie (%)',
  what: 'la batterie',
};

describe('fnOf', () => {
  it('computes the two modules in order', () => {
    const g = fnOf(G);
    expect(g.f(3)).toBe(15);
    expect(g.run(3)).toEqual([3, 12, 15]);
    expect(g.f(7)).toBe(31);
    expect(g.f(-2)).toBe(-5);
  });
  it('writes the expression, the mapping, the call and the calculation', () => {
    const g = fnOf(G);
    expect(g.expr).toBe('4x + 3');
    expect(g.maps).toBe('g : x \\mapsto 4x + 3');
    expect(g.call(3)).toBe('g(3)');
    expect(g.calc(3)).toBe('g(3) = 4 \\times 3 + 3 = 15');
    expect(g.calc(-2)).toBe('g(-2) = 4 \\times (-2) + 3 = -5');
    expect(g.firstExpr).toBe('4x');
    expect(
      fnOf({
        name: 'h',
        ops: [
          ['plus', 3],
          ['times', 4],
        ],
      }).expr,
    ).toBe('4(x + 3)');
    expect(
      fnOf({
        name: 'h',
        ops: [
          ['plus', 3],
          ['times', 4],
        ],
      }).calc(2),
    ).toBe('h(2) = 4 \\times (2 + 3) = 20');
    expect(
      fnOf({
        name: 'h',
        ops: [
          ['minus', 1],
          ['plus', 3],
        ],
      }).expr,
    ).toBe('x + 2');
    expect(
      fnOf({
        name: 'h',
        ops: [
          ['div', 2],
          ['plus', 1],
        ],
      }).expr,
    ).toBe('\\dfrac{x}{2} + 1');
    expect(
      fnOf({
        name: 'h',
        ops: [
          ['plus', 1],
          ['div', 2],
        ],
      }).expr,
    ).toBe('\\dfrac{x + 1}{2}');
    expect(fnOf(K).expr).toBe('3x - 2');
  });
  it('undoes the last operation first', () => {
    const g = fnOf(G);
    expect(g.inverse).toEqual([
      ['minus', 3],
      ['div', 4],
    ]);
    expect(g.antecedent(31)).toBe(7);
    expect(g.steps(31)).toBe('4x + 3 = 31 \\qquad 4x = 28 \\qquad x = 7');
    expect(fnOf(K).antecedent(19)).toBe(7);
  });
  it('refuses what it cannot play', () => {
    expect(() => fnOf({ name: 'g', ops: [['times', 4]] })).toThrow();
    expect(() =>
      fnOf({
        name: 'g',
        ops: [
          ['times', 4],
          ['plus', 3],
          ['plus', 1],
        ],
      }),
    ).toThrow();
    expect(() =>
      fnOf({
        name: 'g',
        ops: [
          ['pow', 2],
          ['plus', 3],
        ],
      }),
    ).toThrow();
    expect(() =>
      fnOf({
        name: 'g',
        ops: [
          ['times', 0],
          ['plus', 3],
        ],
      }),
    ).toThrow();
    expect(() =>
      fnOf({
        name: 'g',
        ops: [
          ['times', 1],
          ['plus', 3],
        ],
      }),
    ).toThrow();
    expect(() =>
      fnOf({
        name: 'g',
        ops: [
          ['times', 2.5],
          ['plus', 3],
        ],
      }),
    ).toThrow();
    expect(() =>
      fnOf({
        ops: [
          ['times', 2],
          ['plus', 3],
        ],
      }),
    ).toThrow();
    expect(() => fnOf({ ...G, labels: ['un'] })).toThrow();
  });
});

describe('namesNumber — the guard of every sentence', () => {
  it('finds a number as a whole token only', () => {
    expect(namesNumber('$g(3) = 15$', 15)).toBe(true);
    expect(namesNumber('$7{,}75$', 7)).toBe(false);
    expect(namesNumber('$7{,}75$', 7.75)).toBe(true);
    expect(namesNumber('$17$', 7)).toBe(false);
    expect(namesNumber('$-4$', 4)).toBe(false);
    expect(namesNumber('$-4$', -4)).toBe(true);
    expect(namesNumber('$8 - 3$', 3)).toBe(true);
    expect(namesNumber('$1\\,000$', 1000)).toBe(true);
  });
});

describe('the kiosk', () => {
  it('ticketOf: the right ticket and the two known mistakes, each with its own sentence', () => {
    for (const x of [3, 5, 2, 7]) {
      const t = ticketOf(G, x);
      expect(t.right).toBe(4 * x + 3);
      expect(t.wrongs.map((w) => w.v)).toEqual([4 * (x + 3), 4 * 10 + x + 3]);
      t.wrongs.forEach((w) => {
        expect(namesNumber(w.why, t.right)).toBe(false);
        expect(namesNumber(w.why, w.v)).toBe(true); // it speaks of HIS ticket
      });
    }
  });
  it('ticketOf: the « half » mistake when the multiplier is not first', () => {
    const t = ticketOf(
      {
        name: 'h',
        ops: [
          ['plus', 3],
          ['times', 2],
        ],
      },
      4,
    );
    expect(t.right).toBe(14);
    expect(t.wrongs.map((w) => w.kind)).toEqual(['order', 'half']);
    expect(t.wrongs[1].v).toBe(7);
    t.wrongs.forEach((w) => expect(namesNumber(w.why, 14)).toBe(false));
  });
  it('ticketOf: refuses two equal tickets', () => {
    // ×2 then ×3 and ×3 then ×2 give the same ticket
    expect(() =>
      ticketOf(
        {
          name: 'h',
          ops: [
            ['times', 2],
            ['times', 3],
          ],
        },
        1,
      ),
    ).toThrow();
  });
  it('orderOf: the one x that gives the price, refused when none', () => {
    expect(orderOf(G, 31).x).toBe(7);
    expect(() => orderOf(G, 30)).toThrow();
    expect(() => orderOf(G, 31, 0, 5)).toThrow();
  });
  it('orderMiss: his x and his price, never the right x', () => {
    for (let x = 0; x <= 12; x++) {
      if (x === 7) continue;
      const s = orderMiss(G, x, 31);
      // 7 may appear only as HIS price (1 menu → 7 €), the number his own setting shows on the bulb
      if (4 * x + 3 !== 7) expect(namesNumber(s, 7)).toBe(false);
      expect(namesNumber(s, 4 * x + 3)).toBe(true);
      expect(s).toMatch(/\?$/);
    }
    expect(orderMiss(G, 1, 31)).toContain('menu,');
    expect(orderMiss(G, 5, 31)).toBe(
      'Avec $5$ menus, la borne affiche $23$ €, pas $31$ €. Regarde l’historique : ton nombre doit-il être plus grand, ou plus petit ?',
    );
  });
  it('writeOf: the tokens of the two lines, refused when two look alike', () => {
    const w = writeOf(G, 3);
    expect(w.nums.map((t) => t.v)).toEqual([3, 15, 4]);
    expect(w.exprs.map((t) => t.tex)).toEqual(['4x + 3', '4(x + 3)', 'x + 43']);
    expect(writeOf(K, 2).exprs.map((t) => t.id)).toEqual(['expr', 'rev', 'const']);
    expect(() => writeOf(G, 4)).toThrow(); // x = 4 = the multiplier
  });
  it('writeMiss: says what HIS token is, never the right one', () => {
    const w = writeOf(G, 3);
    ['out', 'k'].forEach((tok) => expect(namesNumber(writeMiss(G, 3, 'in', tok), 3)).toBe(false));
    ['x', 'k'].forEach((tok) => expect(namesNumber(writeMiss(G, 3, 'out', tok), 15)).toBe(false));
    ['rev', 'glued'].forEach((tok) => expect(writeMiss(G, 3, 'expr', tok)).not.toContain(w.exprs[0].tex));
    expect(writeMiss(K, 2, 'expr', 'const')).not.toContain('3x - 2');
  });
  it('wordsMiss: what HIS word means, never the right word', () => {
    expect(wordsMiss(3, 15, 'img')).not.toContain(WORDS.ant);
    expect(wordsMiss(3, 15, 'ant')).not.toContain(WORDS.img);
    expect(wordsMiss(3, 15, 'img')).not.toContain('antécédent');
    expect(wordsMiss(3, 15, 'ant')).not.toContain('image');
  });
});

describe('the battery', () => {
  it('curveOf: the points, the antecedents', () => {
    const c = curveOf(BAT);
    expect(c.pts).toEqual([0, 35, 60, 75, 80, 75, 60, 35, 0]);
    expect(c.antecedents(60)).toEqual([2, 6]);
    expect(c.antecedents(75)).toEqual([3, 5]);
    expect(c.antecedents(80)).toEqual([4]);
    expect(c.yTicks).toHaveLength(10);
  });
  it('curveOf: refuses a point off the snap or off the wall', () => {
    expect(() => curveOf({ ...BAT, snap: 10 })).toThrow(); // 35, 75 are not multiples of 10
    expect(() => curveOf({ ...BAT, yMax: 70 })).toThrow();
    expect(() => curveOf({ ...BAT, f: (x) => x - 1 })).toThrow();
    expect(() => curveOf({ ...BAT, xMax: 1 })).toThrow();
    expect(() => curveOf({ ...BAT, yMax: 95 })).toThrow();
  });
  it('substTex: the calculation with a number in place of x', () => {
    expect(substTex('5x(8 - x)', 3)).toBe('5 \\times 3 \\times (8 - 3)');
    expect(substTex('x^{2} + 1', -2)).toBe('(-2)^{2} + 1');
    expect(substTex('\\text{max}(x)', 2)).toBe('\\text{max}(2)');
  });
  it('traceOf: refuses an hour out of the wall', () => {
    expect(traceOf(BAT, [6, 1, 3]).ask).toEqual([1, 3, 6]);
    expect(() => traceOf(BAT, [9])).toThrow();
    expect(() => traceOf(BAT, [])).toThrow();
  });
  it('traceMiss / imageMiss: never the height of the point', () => {
    const c = curveOf(BAT);
    for (const x of [1, 2, 3, 4, 5, 6, 7])
      for (let h = 0; h <= 90; h += 5) {
        if (h === c.value(x)) continue;
        expect(namesNumber(traceMiss(BAT, x, h), c.value(x))).toBe(false);
        expect(namesNumber(imageMiss(BAT, x, h), c.value(x))).toBe(false);
      }
    expect(traceMiss(BAT, 3, 60)).toBe(
      '$5 \\times 3 \\times (8 - 3)$ ne fait pas $60$ : calcule d’abord la parenthèse, puis les multiplications.',
    );
    expect(imageMiss(BAT, 2, 45)).toContain('sous le');
    expect(imageMiss(BAT, 2, 70)).toContain('au-dessus du');
  });
  it('antecedentsOf: refuses a level with no antecedent, or met between two hours', () => {
    expect(antecedentsOf(BAT, 60)).toEqual([2, 6]);
    expect(() => antecedentsOf(BAT, 50)).toThrow();
    expect(() => antecedentsOf({ ...BAT, f: (x) => (x === 4 ? 40 : 5 * x * (8 - x)) }, 40)).toThrow();
  });
  it('flagsMiss: a wrong flag by ITS value, a missing one, none — never an antecedent', () => {
    expect(flagsMiss(BAT, 60, new Set([2, 6]))).toBeNull();
    expect(flagsMiss(BAT, 60, [6, 2])).toBeNull();
    for (let b = 0; b <= 8; b++) {
      if (b === 2 || b === 6) continue;
      const s = flagsMiss(BAT, 60, new Set([b]));
      expect(s).toContain('ce drapeau-là');
      [2, 6].forEach((a) => expect(namesNumber(s, a)).toBe(false));
    }
    const one = flagsMiss(BAT, 60, new Set([2]));
    expect(one).toContain('ailleurs aussi');
    expect(namesNumber(one, 6)).toBe(false);
    expect(flagsMiss(BAT, 60, new Set())).toContain('Plante');
  });
  it('meaningOf / meaningMiss: four tokens, and what HIS token is', () => {
    const r = meaningOf(BAT, { mode: 'meaning', x: 2 });
    expect(r.y).toBe(60);
    expect(r.sign).toBe('f(2) = 60');
    expect(r.toks.map((t) => t.tex)).toEqual(['2\\ \\text{h}', '60\\,\\%', '2\\,\\%', '60\\ \\text{h}']);
    expect(meaningOf(BAT, { mode: 'meaning', y: 75 }).x).toBe(3);
    expect(() => meaningOf(BAT, { mode: 'meaning', x: 9 })).toThrow();
    expect(() => meaningOf(BAT, { mode: 'meaning', x: 2, y: 70 })).toThrow();
    expect(() => meaningOf({ ...BAT, yUnit: 'h' }, { mode: 'meaning', x: 2 })).toThrow();
    const [xt, yt] = r.toks.map((t) => t.tex);
    ['y', 'xs', 'ys'].forEach((tok) => expect(meaningMiss(BAT, 2, 60, tok)).not.toContain(`$${xt}$`));
    ['x', 'xs', 'ys'].forEach((tok) => expect(meaningMiss(BAT, 2, 60, tok)).not.toContain(`$${yt}$`));
  });
});

describe('the reverse', () => {
  it('pipeOf: the antecedent, the four tokens, the slot each undoing op belongs to', () => {
    const p = pipeOf(G, 31);
    expect(p.x).toBe(7);
    expect(p.toks.map((t) => t.id).sort()).toEqual(['div4', 'minus3', 'plus3', 'times4']);
    expect(p.slots).toEqual({ last: 'minus3', first: 'div4' });
  });
  it('pipeOf: refuses an antecedent with more than one decimal, or two equal tokens', () => {
    expect(() => pipeOf(G, 32)).toThrow(); // 29 / 4 = 7,25
    expect(pipeOf(G, 33).x).toBe(7.5);
    expect(() =>
      pipeOf(
        {
          name: 'h',
          ops: [
            ['plus', 3],
            ['minus', 3],
          ],
        },
        5,
      ),
    ).toThrow();
  });
  it('pipeRun: HIS modules, backwards then forward', () => {
    expect(pipeRun(G, 31, ['minus', 3], ['div', 4])).toEqual({ mid: 28, r: 7, out: 31, right: true });
    expect(pipeRun(G, 31, ['div', 4], ['minus', 3])).toEqual({ mid: 7.75, r: 4.75, out: 22, right: false });
  });
  it('pipeMiss: what the check shows with HIS result, never the antecedent', () => {
    const ops = [
      ['minus', 3],
      ['div', 4],
      ['plus', 3],
      ['times', 4],
    ];
    ops.forEach((a) =>
      ops.forEach((b) => {
        const r = pipeRun(G, 31, a, b);
        if (r.right) return;
        const s = pipeMiss(G, 31, r.r);
        expect(namesNumber(s, 7)).toBe(false);
        expect(s).toContain('en *dernier*');
      }),
    );
    expect(pipeMiss(G, 31, 4.75)).toBe(
      'Avec $4{,}75$, la borne affiche $22$ €, pas $31$ €. Quelle opération la borne a-t-elle faite en *dernier* ?',
    );
  });
  it('productOf: the two zeros, the factors at x, refused off the grid', () => {
    const p = productOf({
      name: 'h',
      factors: [
        [1, -3],
        [2, 8],
      ],
    });
    expect(p.zeros).toEqual([3, -4]);
    expect(p.tex).toBe('(x - 3)(2x + 8)');
    expect(p.at(2)).toEqual([-1, 12, -12]);
    expect(p.at(3)[2]).toBe(0);
    expect(
      productOf({
        factors: [
          [1, 0],
          [1, 2],
        ],
      }).tex,
    ).toBe('x(x + 2)');
    expect(() =>
      productOf({
        factors: [
          [1, -3],
          [1, -3],
        ],
      }),
    ).toThrow();
    expect(() =>
      productOf({
        factors: [
          [2, -3],
          [1, 1],
        ],
      }),
    ).toThrow(); // 1,5 is not on a grid of 1
    expect(
      productOf({
        factors: [
          [2, -3],
          [1, 1],
        ],
        step: 0.5,
      }).zeros,
    ).toEqual([1.5, -1]);
    expect(() =>
      productOf({
        factors: [
          [1, -9],
          [1, 1],
        ],
      }),
    ).toThrow(); // 9 > max
    expect(() =>
      productOf({
        factors: [
          [0, 1],
          [1, 1],
        ],
      }),
    ).toThrow();
  });
  it('productMiss: names only what HIS x shows on the bulbs', () => {
    const P = {
      name: 'h',
      factors: [
        [1, -3],
        [2, 8],
      ],
    };
    const p = productOf(P);
    for (let x = -6; x <= 6; x++) {
      if (p.zeros.includes(x)) continue;
      const s = productMiss(P, x);
      const shown = [x, ...p.at(x), 0];
      p.zeros.forEach((z) => {
        if (!shown.includes(z)) expect(namesNumber(s, z)).toBe(false);
      });
    }
    expect(productMiss(P, 2)).toBe('Avec $x = 2$ : $-1$ et $12$, leur produit vaut $-12$, pas $0$.');
  });
  it('checkOf / checkMiss: exact or not, and HIS verdict compared with what the kiosk shows', () => {
    expect(checkOf(G, 31, 7)).toEqual({ out: 31, exact: true, x: 7 });
    expect(checkOf(G, 18, 3.5)).toEqual({ out: 17, exact: false, x: 3.75 });
    expect(() => checkOf(G, 18, NaN)).toThrow();
    const s = checkMiss(G, 18, 3.5, 'exact');
    expect(namesNumber(s, 3.75)).toBe(false);
    expect(s).toContain('$17$');
    expect(namesNumber(checkMiss(G, 31, 7, 'approx'), 31)).toBe(true);
  });
});

describe('numbers', () => {
  it('nTex: French comma, long decimals cut', () => {
    expect(nTex(7.75)).toBe('7{,}75');
    expect(nTex(1 / 3)).toBe('0{,}33\\ldots');
    expect(nTex(-4)).toBe('-4');
    expect(unitTex('%')).toBe('\\,\\%');
    expect(unitTex('h')).toBe('\\ \\text{h}');
  });
});
