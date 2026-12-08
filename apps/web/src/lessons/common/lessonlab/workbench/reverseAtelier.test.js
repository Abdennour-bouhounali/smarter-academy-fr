// « Le ticket à l’envers » (atelier `return-pipe`): every situation is a true machine whose ticket goes back to a real
// antecedent; HIS way back is checked forward (in the reverse order the ticket comes back, in another order it does
// not); a square forks; the equation, the zoom, the graph and the product say the same thing; the four views drawn.
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

vi.mock('katex/dist/katex.min.css', () => ({}));
const L = await import('./reverseAtelier');
const { ReverseAtelier } = await import('./tools/ReverseAtelier');
const { typographyErrors } = await import('../../gameworld/kit/authoring/test/suites');

const attrs = (vs) => vs.map(L.valAttr);
const sit = (id) => L.sitById(id);
const draw = (state) =>
  renderToString(createElement(ReverseAtelier, { state, setState: () => {}, play: () => {} })).replaceAll(
    '<!-- -->',
    '',
  );

describe('the wall of situations', () => {
  it('« À moi » first, then at least ten real machines, each with its story, its ticket and its antecedent', () => {
    expect(L.SITUATIONS[0].id).toBe('moi');
    const real = L.SITUATIONS.slice(1);
    expect(real.length).toBeGreaterThanOrEqual(10);
    expect(new Set(L.SITUATIONS.map((s) => s.id)).size).toBe(L.SITUATIONS.length);
    const expected = {
      moi: ['5'],
      menus: ['5'],
      taxi: ['8'],
      newyork: ['25'],
      soldes: ['60'],
      forfait: ['3'],
      sport: ['8'],
      tirelire: ['22/3'],
      jardin: ['-7', '7'],
      concert: ['4'],
      trottinette: ['20'],
      bille: ['-3', '3'],
      pizzas: ['6'],
      velo: ['16/3'],
    };
    for (const s of L.SITUATIONS) {
      expect(attrs(L.solve(s.mods, s.y)), s.id).toEqual(expected[s.id]);
      const [lo, hi, step] = s.yRange;
      expect(s.y >= lo && s.y <= hi && Number.isInteger(Math.round(((s.y - lo) / step) * 1e9) / 1e9), s.id).toBe(true);
      expect(s.mods.length).toBeGreaterThanOrEqual(1);
      expect(s.mods.length).toBeLessThanOrEqual(3);
      expect(s.labels.length === 0 || s.labels.length === s.mods.length, s.id).toBe(true);
      if (s.kind === 'count') expect(s.noun && s.whole, s.id).toBeTruthy();
      if (s.kind === 'measure') expect(s.unit && s.neg, s.id).toBeTruthy();
    }
  });
  it('the real numbers hold: a kiosk ticket, a taxi fare, °F, a sale, a phone bill, a pizza bill', () => {
    const at = (id, x) => L.valAttr(L.runForward(sit(id).mods, L.qOf(x)).at(-1));
    expect(at('menus', 5)).toBe('23');
    expect(at('newyork', 0)).toBe('32');
    expect(at('newyork', 100)).toBe('212');
    expect(at('soldes', 60)).toBe('42');
    expect(at('pizzas', 6)).toBe('13.5');
    expect(at('trottinette', 20)).toBe('6');
    expect(at('bille', 3)).toBe('45');
  });
  it('as many girls as boys in the stories', () => {
    const asks = L.SITUATIONS.map((s) => s.ask('1')).join(' ');
    const girls = ['Chloé', 'Jade', 'Emma', 'Inès', 'Zoé', 'Léa'].filter((n) => asks.includes(n));
    const boys = ['Nathan', 'Adam', 'Hugo', 'Lucas', 'Sami', 'Noah'].filter((n) => asks.includes(n));
    expect(girls.length).toBe(6);
    expect(boys.length).toBe(6);
  });
  it('the ticket is written as the situation writes it (euros to the cent)', () => {
    expect(L.yTexOf(sit('pizzas'), 13.5)).toBe('13{,}50');
    expect(L.yTexOf(sit('menus'), 23)).toBe('23');
    expect(L.yTexOf(sit('newyork'), -4)).toBe('-4');
  });
});

describe('the way back, his own', () => {
  const G = sit('menus').mods;
  it('pieces: the undoing module of each, ids and TeX', () => {
    expect(L.undoAuto(G)).toEqual([
      ['minus', 3],
      ['div', 4],
    ]);
    expect(L.inverseOf(['square', 2])).toEqual(['root', 2]);
    expect(L.pieceId(['times', 0.7])).toBe('times:0.7');
    expect(['times', 'div', 'plus', 'minus', 'square', 'root'].map((k) => L.pieceTex([k, 4]))).toEqual([
      '\\times 4',
      '\\div 4',
      '+ 4',
      '- 4',
      '(\\ldots)^2',
      '\\pm\\sqrt{\\ldots}',
    ]);
  });
  it('in the reverse order the ticket comes back; in another order it does not — a fact either way', () => {
    const good = L.checkRun(G, 23, L.undoAuto(G));
    expect(attrs(good.stages.map((s) => s[0]))).toEqual(['23', '20', '5']);
    expect([attrs(good.xs), attrs(good.outs), good.same]).toEqual([['5'], ['23'], true]);
    const swapped = L.checkRun(G, 23, [
      ['div', 4],
      ['minus', 3],
    ]);
    expect([attrs(swapped.xs), attrs(swapped.outs), swapped.same]).toEqual([['2.75'], ['14'], false]);
    const wrong = L.checkRun(G, 23, [
      ['plus', 3],
      ['times', 4],
    ]);
    expect(wrong.same).toBe(false);
    // every ticket of every situation goes back and forth exactly
    for (const s of L.SITUATIONS)
      for (let y = s.yRange[0]; y <= s.yRange[1]; y += s.yRange[2] * 7) {
        const r = L.checkRun(s.mods, y, L.undoAuto(s.mods));
        if (r.xs.length) expect(r.same, `${s.id} ${y}`).toBe(true);
      }
  });
  it('exact all the way: fractions, decimals of the modules (× 0,7, × 0,25)', () => {
    expect(attrs(L.solve(sit('soldes').mods, 43))).toEqual(['430/7']);
    expect(attrs(L.solve(sit('trottinette').mods, 6.5))).toEqual(['22']);
    expect(attrs(L.solve(sit('pizzas').mods, 13))).toEqual(['52/9']);
    expect(L.sameVal(L.qOf(0.5), { n: 1, d: 2 })).toBe(true);
  });
  it('a square forks: both ways back, an irrational one written exactly, none for a negative ticket', () => {
    const A = sit('jardin').mods;
    expect(attrs(L.checkRun(A, 49, L.undoAuto(A)).xs)).toEqual(['7', '-7']);
    const ten = L.solve(A, 10);
    expect(ten.map((v) => L.valTex(v))).toEqual(['-\\sqrt{10}', '\\sqrt{10}']);
    expect(L.checkRun(A, 10, L.undoAuto(A)).same).toBe(true);
    expect(L.solve(A, -4)).toEqual([]);
    expect(L.checkRun(A, -4, L.undoAuto(A)).same).toBe(false);
    const shifted = [
      ['minus', 2],
      ['square', 2],
    ];
    expect(attrs(L.solve(shifted, 9))).toEqual(['-1', '5']);
    expect(L.solve(shifted, 5).map((v) => L.valTex(v))).toEqual(['-\\sqrt{5} + 2', '\\sqrt{5} + 2']);
    expect(attrs(L.solve(sit('bille').mods, 20))).toEqual(['-2', '2']);
  });
  it('the tray: what undoes each module and the modules themselves, each once, dealt the same while he works', () => {
    const tray = L.trayOf(sit('newyork').mods);
    expect(tray.map(L.pieceId).sort()).toEqual(['div:5', 'div:9', 'minus:32', 'plus:32', 'times:5', 'times:9']);
    expect(L.trayOf(sit('newyork').mods)).toEqual(tray);
    expect(L.trayOf(sit('jardin').mods).map(L.pieceId).sort()).toEqual(['root:2', 'square:2']);
  });
  it('« À moi »: a module cycles × + − ÷ ², one square at most', () => {
    let m = [
      ['times', 3],
      ['minus', 5],
    ];
    m = L.nextKind(m, 0);
    expect(m[0]).toEqual(['plus', 3]);
    m = L.nextKind(L.nextKind(L.nextKind(m, 0), 0), 0);
    expect(m[0]).toEqual(['square', 2]);
    expect(L.nextKind(m, 1)[1]).toEqual(['div', 5]);
    expect(
      L.nextKind(
        [
          ['div', 5],
          ['square', 2],
        ],
        0,
      )[0],
    ).toEqual(['times', 5]);
    expect(L.nextKind(m, 0)[0]).toEqual(['times', 3]);
    expect(L.nextKind([['plus', 40]], 0)[0]).toEqual(['minus', 40]);
    expect(L.nextKind([['minus', 40]], 0)[0]).toEqual(['div', 12]);
    expect(L.MINE_KINDS).toEqual(['times', 'plus', 'minus', 'div', 'square']);
  });
});

describe('the same question, seen three ways', () => {
  it('the expression of the machine as it is built', () => {
    expect(L.exprTex(sit('menus').mods)).toBe('4x + 3');
    expect(L.exprTex(sit('newyork').mods)).toBe('\\dfrac{9x}{5} + 32');
    expect(L.exprTex(sit('soldes').mods)).toBe('0{,}7x');
    expect(L.exprTex(sit('bille').mods)).toBe('5x^2');
    expect(L.exprTex(sit('pizzas').mods)).toBe('\\dfrac{9x}{4}');
    expect(
      L.exprTex([
        ['minus', 2],
        ['square', 2],
      ]),
    ).toBe('\\left(x - 2\\right)^2');
    expect(
      L.exprTex([
        ['plus', 1],
        ['times', 3],
      ]),
    ).toBe('3\\left(x + 1\\right)');
  });
  it('the balance: one line per gesture, the last module undone first', () => {
    const lines = L.equationLines(sit('menus').mods, 23);
    expect(lines.map((l) => l.tex)).toEqual(['4x + 3 = 23', '4x = 20', 'x = 5']);
    expect(lines.map((l) => l.gesture && L.gestureWords(l.gesture))).toEqual([
      null,
      '$- 3$ des deux côtés',
      '$\\div 4$ des deux côtés',
    ]);
    expect(L.equationLines(sit('newyork').mods, 77).map((l) => l.tex)).toEqual([
      '\\dfrac{9x}{5} + 32 = 77',
      '\\dfrac{9x}{5} = 45',
      '9x = 225',
      'x = 25',
    ]);
    expect(L.equationLines(sit('tirelire').mods, 150).at(-1).tex).toBe('x = \\dfrac{22}{3}');
    const fork = L.equationLines(
      [
        ['minus', 2],
        ['square', 2],
      ],
      9,
    );
    expect(fork.map((l) => l.tex)).toEqual([
      '\\left(x - 2\\right)^2 = 9',
      'x - 2 = 3 \\quad\\text{ou}\\quad x - 2 = -3',
      'x = 5 \\quad\\text{ou}\\quad x = -1',
    ]);
    expect(L.gestureWords(['root', 2])).toBe('deux nombres ont ce carré : on garde les deux');
    const none = L.equationLines(sit('jardin').mods, -4);
    expect([none.length, none[1].tex, none[1].rights]).toEqual([2, null, []]);
    expect(L.chainTex(sit('menus').mods, L.qOf(5))).toBe('5 \\xrightarrow{\\times 4} 20 \\xrightarrow{+ 3} 23');
  });
  it('the graph: a window that shows the antecedents and the ticket; a reading checked by calculation', () => {
    for (const s of L.SITUATIONS) {
      const xs = L.solve(s.mods, s.y);
      const w = L.graphWindow(s.mods, s.y, xs);
      for (const x of xs) expect(L.numOf(x) > w.x0 && L.numOf(x) < w.x1, s.id).toBe(true);
      expect(s.y >= w.y0 && s.y <= w.y1, s.id).toBe(true);
      expect(w.x0).toBeLessThanOrEqual(0);
      for (let x = w.x0; x <= w.x1; x += (w.x1 - w.x0) / 7)
        expect(L.fNum(s.mods, x)).toBeCloseTo(
          L.numOf(L.runForward(s.mods, L.qOf(Math.round(x * 1e6) / 1e6)).at(-1)),
          4,
        );
    }
    expect(L.niceStep(10)).toBe(2);
    expect(L.niceStep(170)).toBe(50);
    expect(L.snap(7.36, 0.1, 0, 10)).toBe(7.4);
    expect(L.snap(12, 0.5, 0, 10)).toBe(10);
    const T = sit('tirelire').mods;
    expect(L.readCheck(T, 150, 7.3)).toMatchObject({ exact: false });
    expect(L.valAttr(L.readCheck(T, 150, 7.3).out)).toBe('149.5');
    expect(L.readCheck(sit('menus').mods, 23, 5).exact).toBe(true);
  });
});

describe('exact or approximate, and what it means', () => {
  it('a fraction, its decimal writing, the number line zoomed', () => {
    const x = L.solve(sit('tirelire').mods, 150)[0];
    expect([L.fracTex(x), L.decimalTex(x)]).toEqual(['\\dfrac{22}{3}', '\\approx 7{,}33']);
    expect(L.isWhole(x)).toBe(false);
    expect([0, 1, 2].map((k) => L.bracket(22 / 3, k))).toEqual([
      { lo: 7, hi: 8, step: 1, on: false },
      { lo: 7.3, hi: 7.4, step: 0.1, on: false },
      { lo: 7.33, hi: 7.34, step: 0.01, on: false },
    ]);
    expect(L.bracketWords(L.bracket(22 / 3, 0))).toBe('entre $7$ et $8$');
    expect(L.bracketWords(L.bracket(7.75, 2))).toBe('pile sur la graduation $7{,}75$');
    const q = L.solve(sit('menus').mods, 34)[0];
    expect([L.fracTex(q), L.decimalTex(q), L.valTex(q)]).toEqual(['\\dfrac{31}{4}', '= 7{,}75', '7{,}75']);
    expect(L.valTex(x)).toBe('\\tfrac{22}{3}');
    expect(L.valTex(x, true)).toBe('\\dfrac{22}{3}');
  });
  it('fed forward: the fraction gives the ticket exactly, the rounded value only nearly', () => {
    const T = sit('tirelire').mods;
    const x = L.solve(T, 150)[0];
    expect(L.valAttr(L.runForward(T, x).at(-1))).toBe('150');
    const r = L.roundedCheck(T, x);
    expect([L.valAttr(r.xr), L.valAttr(r.out)]).toEqual(['7.33', '149.95']);
    expect(L.roundedCheck(sit('menus').mods, L.qOf(7.75))).toBeNull();
    const root = L.solve(sit('jardin').mods, 10)[1];
    expect(L.valAttr(L.roundedCheck(sit('jardin').mods, root).out)).toBe('9.9856');
  });
  it('does it make sense? a remark about the situation', () => {
    const sense = (id, y) => L.senseOf(sit(id), L.solve(sit(id).mods, y));
    expect(sense('menus', 26)).toBe(
      '$5{,}75$ menus : la borne ne vend que des menus entiers. Aucun nombre entier de menus ne donne ce ticket.',
    );
    expect(sense('menus', 23)).toBe('$5$ menus : un nombre entier, la situation tient debout.');
    expect(sense('menus', 3)).toBe('$0$ menu : un nombre entier, la situation tient debout.');
    expect(sense('tirelire', 150)).toBe(
      '$7{,}33\\ldots$ semaines : Inès ne remplit sa tirelire qu’une fois par semaine. Au bout de $7$ semaines, elle a $145$ € ; il faut attendre $8$ semaines.',
    );
    expect(sense('jardin', 49)).toBe(
      '$-7$ m : une longueur n’est jamais négative. $7$ m : une mesure peut être entière ou à virgule, la situation tient debout.',
    );
    expect(sense('velo', 20)).toBe(
      '$5{,}33\\ldots$ h, soit environ $5$ h $20$ min : une durée peut tomber entre deux heures.',
    );
    expect(sense('soldes', 43)).toBe('$61{,}43\\ldots$ € : un prix se paie au centime, soit environ $61{,}43$ €.');
    expect(sense('soldes', 42)).toBe('$60$ € : un prix au centime près, la situation tient debout.');
    expect(sense('newyork', 14)).toBe('$-10$ °C : une température peut être négative ou à virgule.');
    expect(sense('jardin', -1)).toContain('Aucun nombre n’a un carré négatif');
    expect(sense('moi', 10)).toContain('Une machine sans histoire');
  });
  it('the sentences: the antecedent named, and the situation’s own', () => {
    expect(L.antecedentWords('g', '23', L.solve(sit('menus').mods, 23))).toBe('$5$ est l’antécédent de $23$ par $g$.');
    expect(L.antecedentWords('A', '49', L.solve(sit('jardin').mods, 49))).toBe(
      '$-7$ et $7$ sont les deux antécédents de $49$ par $A$.',
    );
    expect(L.antecedentWords('A', '-4', [])).toBe(
      '$-4$ n’a pas d’antécédent par $A$ : aucun nombre n’a un carré négatif.',
    );
    expect(L.situationWords(sit('menus'), '23', L.solve(sit('menus').mods, 23))).toBe(
      '$5$ menus, livraison comprise : $23$ €.',
    );
    expect(L.situationWords(sit('jardin'), '49', L.solve(sit('jardin').mods, 49))).toBe(
      'Un carré de $7$ m de côté a une aire de $49$ m².',
    );
    expect(L.situationWords(sit('moi'), '10', [L.qOf(5)])).toBeNull();
  });
  it('every sentence keeps French typography', () => {
    const said = [];
    for (const s of L.SITUATIONS) {
      said.push(s.line, s.ask(L.yTexOf(s, s.y)), ...s.labels);
      for (let y = s.yRange[0]; y <= s.yRange[1]; y += s.yRange[2] * 11) {
        const xs = L.solve(s.mods, y);
        const yT = L.yTexOf(s, y);
        said.push(L.senseOf(s, xs), L.antecedentWords(s.letter, yT, xs));
        const w = L.situationWords(s, yT, xs);
        if (w) said.push(w);
      }
    }
    for (const h of L.HOOKS) {
      said.push(h.line, L.zeroWords(h.f1, h.f2));
      for (let x = h.range[0]; x <= h.range[1]; x += 0.5) {
        said.push(L.productWords(h.f1, h.f2, x));
        if (h.say) said.push(h.say(x, ...L.productAt(h.f1, h.f2, x)));
      }
    }
    for (const p of ['plus', 'minus', 'times', 'div', 'root']) said.push(L.gestureWords([p, 3]));
    for (const t of said) expect(typographyErrors(t), t).toEqual([]);
  });
});

describe('« Le produit nul »', () => {
  it('its factors written the natural way, its value, its two zeros', () => {
    expect(L.factorTex([1, -3])).toBe('x - 3');
    expect(L.factorTex([5, 0], 't')).toBe('5t');
    expect(L.factorTex([-1, 4], 't')).toBe('4 - t');
    expect(L.factorTex([-10, 60])).toBe('60 - 10x');
    expect(L.factorTex([-2, -1])).toBe('-2x - 1');
    expect(L.productTex([1, -3], [1, 4])).toBe('(x - 3)(x + 4)');
    expect(L.productTex([5, 0], [-1, 4], 't')).toBe('5t(4 - t)');
    expect(L.productTex([1, -2], [3, 0])).toBe('(x - 2) \\times 3x');
    expect(L.productTex([2, 0], [-1, 0])).toBe('2x \\times (-x)');
    expect(L.productAt([1, -3], [1, 4], 1.5)).toEqual([-1.5, 5.5, -8.25]);
    expect(attrs(L.zerosOf([1, -3], [3, 4]))).toEqual(['3', '-4/3']);
    for (const h of L.HOOKS)
      for (const z of L.zerosOf(h.f1, h.f2)) expect(L.productAt(h.f1, h.f2, L.numOf(z))[2], h.id).toBe(0);
  });
  it('the slider is drawn to a zero when it passes close to it, and its range shows both zeros', () => {
    const zs = L.zerosOf([1, -3], [3, 4]);
    expect(L.magnet(-1.3, zs, 0.1)).toBeCloseTo(-4 / 3, 12);
    expect(L.magnet(-1.1, zs, 0.1)).toBe(-1.1);
    expect(L.productRange([-6, 6], L.zerosOf([1, 12], [1, 0]))).toEqual([-13, 6]);
    expect(L.productRange([0, 8], L.zerosOf([1, -2], [1, -3]))).toEqual([0, 8]);
  });
  it('says which factor is 0, and the hooks say what it means', () => {
    expect(L.productWords([1, -3], [1, 4], 3)).toBe(
      'Le premier facteur vaut $0$ : le produit vaut $0$, quel que soit l’autre facteur.',
    );
    expect(L.productWords([1, -3], [1, 4], 0)).toBe('Aucun facteur ne vaut $0$ : le produit vaut $-12$.');
    expect(L.productWords([1, -2], [1, -2], 2)).toContain('Les deux facteurs valent');
    expect(L.zeroWords([1, -3], [1, 4])).toBe('$-4$ et $3$ sont les deux antécédents de $0$ par $h$.');
    expect(L.zeroWords([1, -2], [2, -4])).toContain('le seul antécédent');
    const ball = L.hookById('p-ballon');
    expect(ball.say(0, ...L.productAt(ball.f1, ball.f2, 0))).toBe('À $t = 0$ s, le ballon quitte le sol.');
    expect(ball.say(2, ...L.productAt(ball.f1, ball.f2, 2))).toBe('Au bout de $2$ s, le ballon est à $20$ m de haut.');
    const crepes = L.hookById('p-crepes');
    expect(crepes.say(4, ...L.productAt(crepes.f1, crepes.f2, 4))).toBe(
      'À $4$ € la crêpe, on en vend $20$ : $40$ € de bénéfice.',
    );
    expect(L.hookById('nope').id).toBe('p-ballon');
    expect(L.HOOKS[0].id).toBe('p-moi');
  });
});

describe('the atelier drawn', () => {
  it('the pipe: the formula on top, the machine, the way back laid on arrival, the tray, the hooks', () => {
    const html = draw(null);
    expect(html).toContain('data-lab-tool="return-pipe"');
    for (const a of [
      'data-lab-view="pipe"',
      'data-lab-situation="menus"',
      'data-lab-mods="times:4|plus:3"',
      'data-lab-y="23"',
      'data-lab-undo="minus:3|div:4"',
      'data-lab-stage="idle"',
    ])
      expect(html).toContain(a);
    // another situation opens on empty slots that call for a piece
    const empty = draw({ sit: 'taxi', undo: [] });
    expect(empty).toContain('data-lab-undo="|"');
    expect(empty).toContain('pose ici');
    expect(html).not.toContain('data-lab-same');
    expect(html.indexOf('data-lab-formula')).toBeLessThan(html.indexOf('data-lab-go'));
    for (const hook of [
      'data-lab-undo-slot="0"',
      'data-lab-undo-slot="1"',
      'data-lab-undo-pick="minus:3"',
      'data-lab-undo-pick="div:4"',
      'data-lab-undo-pick="times:4"',
      'data-lab-auto',
      'data-lab-go',
      'data-lab-step="y+"',
      'data-lab-situation="moi"',
      'data-lab-tab="product"',
      'data-lab-receipt="ticket"',
    ])
      expect(html).toContain(hook);
    expect(html).toContain('class="katex"');
    expect(html).not.toMatch(/\$|\*/);
    // the slot under the last module (slot 0) is the last one on the way back's line, the closest to the ticket
    expect(html.indexOf('data-lab-undo-slot="1"')).toBeLessThan(html.indexOf('data-lab-undo-slot="0"'));
  });
  it('after a run: his modules, the number found, the ticket given back side by side', () => {
    const html = draw({
      sit: 'tirelire',
      undo: [
        ['minus', 40],
        ['div', 15],
      ],
      ran: true,
    });
    for (const a of [
      'data-lab-undo="minus:40|div:15"',
      'data-lab-x="22/3"',
      'data-lab-back="150"',
      'data-lab-same="yes"',
      'data-lab-stage="done"',
      'data-lab-zoom="in"',
      'data-lab-check-exact',
      'data-lab-check-round',
      'data-lab-receipt="again-0"',
    ])
      expect(html).toContain(a);
    expect(html).not.toMatch(/\$|\*/);
    const other = draw({
      sit: 'menus',
      undo: [
        ['div', 4],
        ['minus', 3],
      ],
      ran: true,
    });
    expect(other).toContain('data-lab-x="2.75"');
    expect(other).toContain('data-lab-back="14"');
    expect(other).toContain('data-lab-same="no"');
    const fork = draw({ sit: 'jardin', undo: [['root', 2]], ran: true });
    expect(fork).toContain('data-lab-x="7;-7"');
    expect(fork).toContain('data-lab-same="yes"');
    const mine = draw({ sit: 'moi' });
    for (const hook of ['data-lab-mod-add', 'data-lab-mod-remove', 'data-lab-mod-kind="0"', 'data-lab-step="m1+"'])
      expect(mine).toContain(hook);
  });
  it('the balance, the graph and the product', () => {
    const eq = draw({ view: 'equation' });
    expect(eq).toContain('data-lab-view="equation"');
    for (const hook of ['data-lab-eq-next', 'data-lab-eq-reset', 'data-lab-eq-shown="1"', 'data-lab-eq-line="0"'])
      expect(eq).toContain(hook);
    expect(eq).not.toMatch(/\$|\*/);
    const graph = draw({ view: 'graph', sit: 'tirelire' });
    for (const hook of [
      'data-lab-level',
      'data-lab-reader',
      'data-lab-read="7.3"',
      'data-lab-read-out="149.5"',
      'data-lab-read-exact="no"',
    ])
      expect(graph).toContain(hook);
    expect(graph).not.toMatch(/\$|\*/);
    const prod = draw({ view: 'product', hook: 'p-ballon', px: 4 });
    for (const a of [
      'data-lab-view="product"',
      'data-lab-hook="p-ballon"',
      'data-lab-p="0"',
      'data-lab-q="4"',
      'data-lab-px="4"',
      'data-lab-product="0"',
      'data-lab-zero="yes"',
      'data-lab-slider="px"',
      'data-lab-step="a+"',
      'data-lab-jump="1"',
      'data-lab-situation="p-crepes"',
      'data-lab-rect="zero"',
    ])
      expect(prod).toContain(a);
    expect(prod).not.toMatch(/\$|\*/);
    expect(draw({ view: 'product', hook: 'p-moi', px: 1 })).toContain('data-lab-zero="no"');
  });
});
