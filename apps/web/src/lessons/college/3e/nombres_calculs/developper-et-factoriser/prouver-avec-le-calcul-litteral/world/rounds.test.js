// The lesson's OWN rounds (`hand.js`, `machine.js`, `twins.js`, `claim.js`), played here by hand on a RECORDING FAKE of the
// slab yard's engine (`vi.mock`): every number a round writes on its board or says through Zéro is checked against a value
// computed HERE, every refusal against the computed case it must show, every end against the one sentence it must say.
// The rounds are fed this test's own programmes and claims (fresh numbers): the lesson's data (`MACHINES`, `CLAIMS`,
// `BALANCE`) is checked by `yard.test.js`.
import { describe, it, expect, beforeEach, vi } from 'vitest';

const log = vi.hoisted(() => ({}));

vi.mock('../../../../../../common/gameworld/slabYard', () => {
  const node = (tag, attrs = {}) => {
    const n = {
      tag,
      attrs: { ...attrs },
      style: {},
      children: [],
      textContent: '',
      removed: false,
      setAttribute(k, v) {
        n.attrs[k] = v;
      },
      appendChild(c) {
        n.children.push(c);
        c.parentNode = n;
        return c;
      },
      remove() {
        n.removed = true;
      },
      get firstChild() {
        return n.children[0];
      },
    };
    log.nodes.push(n);
    return n;
  };
  return {
    el: (tag, attrs, parent) => {
      const n = node(tag, attrs);
      if (parent) parent.appendChild(n);
      return n;
    },
    text: (t, x, y, size, cls, parent) => {
      const n = node('text', { x, y });
      n.textContent = t;
      n.x = x;
      n.y = y;
      if (parent) parent.appendChild(n);
      return n;
    },
    drag: (n, handlers) => {
      n.handlers = handlers;
    },
    moveTo: (g, x, y) => {
      g.px = x;
      g.py = y;
    },
    inside: (p, r, pad = 0) =>
      p.x > r.px - pad && p.x < r.px + r.pw + pad && p.y > r.py - pad && p.y < r.py + r.ph + pad,
    num: (n) => String(n).replace('-', '−').replace('.', ','),
    wait: () => Promise.resolve(),
    anim: () => null,
    line: (t) => log.lines.push(t),
    zero: (msg, chest) => log.zero.push(chest === undefined ? msg : [msg, chest]),
    chest: (v) => log.chest.push(v),
    good: () => (log.good += 1),
    bad: (msg) => log.bad.push(msg),
    setSolver: (fn) => (log.solver = fn),
    done: (msg, opts) => log.done.push(opts ? [msg, opts] : msg),
    hint: () => {},
    burst: () => {},
    popOut: () => {},
    dropIn: () => {},
    SFX: { snap: () => {}, pop: () => {} },
  };
});

const { rnd, shuffle, zone, par, small, left, right, witness, roundEnd, token, card, movable, box } = await import(
  './hand'
);
const { machine } = await import('./machine');
const { twins, balance } = await import('./twins');
const { claim } = await import('./claim');

beforeEach(() => {
  Object.assign(log, { nodes: [], lines: [], zero: [], chest: [], good: 0, bad: [], done: [], solver: null });
});

/**
 * The thing the hand moves that wears this label, not yet used: a token's label is its text node; a card of a tray carries
 * its expression as `t` (the round's `Object.assign(card, { t, f, ok })`).
 */
const labelOf = (n) => (typeof n.t === 'string' ? n.t : n.t?.textContent);
const thing = (label) => log.nodes.find((n) => n.handlers && labelOf(n) === label && !n.used && !n.removed);
/** Let it go at a point (`moved`: it was dragged; a press without a move is a click). */
const drop = (label, point = { x: 0, y: 0 }, moved = true) => {
  const n = thing(label);
  if (!n) throw new Error(`nothing labelled « ${label} » to move`);
  n.handlers.end(point, moved);
  return n;
};
const click = (label) => drop(label, { x: 0, y: 0 }, false);
const texts = () => log.nodes.filter((n) => n.tag === 'text' && !n.removed);
const lastLine = () => log.lines.at(-1);

describe('hand.js — what the rounds share', () => {
  it('par writes a negative number in brackets, with the minus sign and the decimal comma', () => {
    expect(par(-2)).toBe('(−2)');
    expect(par(-0.5)).toBe('(−0,5)');
    expect(par(0.5)).toBe('0,5');
    expect(par(0)).toBe('0');
    expect(par(7)).toBe('7');
  });

  it('witness: the first value where the two differ — the one he fed when it already separates them', () => {
    const f = (x) => x + 3;
    expect(witness(f, (x) => 3 * x, 5)).toBe(5); // 8 and 15
    // 2x + 1 and x + 3 agree at 2 (5 and 5): the next candidate, 5 (8 and 11)
    expect(witness(f, (x) => 2 * x + 1, 2)).toBe(5);
    // no value fed: 5 first
    expect(witness(f, () => 3, undefined)).toBe(5);
    // (x + 2)² and x² + 4 agree only at 0: 0 fed, 5 shown (49 and 29)
    expect(
      witness(
        (x) => (x + 2) ** 2,
        (x) => x * x + 4,
        0,
      ),
    ).toBe(5);
    // x(x + 1) and 2x agree at 0 and 1: from 1, the first candidate that separates them is 5 (30 and 10)
    expect(
      witness(
        (x) => x * (x + 1),
        (x) => 2 * x,
        1,
      ),
    ).toBe(5);
    // a gap smaller than 1e-9 is no gap
    expect(witness(f, (x) => x + 3 + 1e-12, 5)).toBeUndefined();
  });

  it('zone, small, left, right, box', () => {
    expect(zone(10, 20, 30, 40)).toEqual({ px: 10, py: 20, pw: 30, ph: 40 });
    expect(small('ajouter 3', 1.5)).toBe(
      '<span style="font-size:1.5rem;line-height:1.25;display:inline-block">ajouter 3</span>',
    );
    const t = { attrs: {}, setAttribute: (k, v) => (t.attrs[k] = v) };
    expect(left(t)).toBe(t);
    expect(t.attrs['text-anchor']).toBe('start');
    expect(right(t).attrs['text-anchor']).toBe('end');
    const b = box(1, 2, 3, 4);
    expect(b.attrs).toEqual({ x: 1, y: 2, width: 3, height: 4, rx: 12, fill: 'var(--bed)' });
  });

  it('rnd stays in its bounds and reaches both; shuffle keeps every element', () => {
    const seen = new Set();
    for (let i = 0; i < 400; i += 1) {
      const v = rnd(2, 5);
      expect(v).toBeGreaterThanOrEqual(2);
      expect(v).toBeLessThanOrEqual(5);
      seen.add(v);
    }
    expect([...seen].sort()).toEqual([2, 3, 4, 5]);
    const list = [1, 2, 3, 4, 5, 6];
    const s = shuffle(list);
    expect([...s].sort()).toEqual(list);
    expect(list).toEqual([1, 2, 3, 4, 5, 6]);
  });

  it('roundEnd: the engine’s done is called ONCE, then the round is over', () => {
    const st = roundEnd();
    expect(st.over).toBe(false);
    st.finish('fini', { chestText: '3' });
    st.finish('encore');
    expect(st.over).toBe(true);
    expect(log.done).toEqual([['fini', { chestText: '3' }]]);
  });

  it('token, card and movable: a drop refused goes home; a used thing no longer moves', () => {
    const t = token(95, 96, '5');
    expect([t.px, t.py, t.hx, t.hy]).toEqual([95, 96, 95, 96]);
    expect(t.t.textContent).toBe('5');
    const c = card(10, 20, 230, 56, 'x + 3');
    expect([c.pw, c.ph]).toEqual([230, 56]);
    const drops = [];
    movable(c, (q, moved) => (drops.push([q, moved]), q.x > 100));
    c.handlers.move({}, 40, 5);
    expect([c.px, c.py]).toEqual([50, 25]);
    c.handlers.end({ x: 50 }, true);
    expect([c.px, c.py]).toEqual([10, 20]); // refused: home
    c.handlers.move({}, 300, 0);
    c.handlers.end({ x: 310 }, true);
    expect([c.px, c.py]).toEqual([310, 20]); // kept where it was let go
    c.used = true;
    c.handlers.move({}, 1, 1);
    c.handlers.end({ x: 0 }, true);
    expect(drops).toHaveLength(2);
    expect([c.px, c.py]).toEqual([310, 20]);
  });
});

/** A programme of this test: « + 3 » then « × 2 » — 5 → 8 → 16, x → x + 3 → 2(x + 3) = 2x + 6. */
const PROG = {
  intro: 'Une machine à deux étapes.',
  nums: [5, 2],
  final: '2x + 6',
  steps: [
    {
      op: '+ 3',
      cards: [
        ['x + 3', (x) => x + 3],
        ['3x', (x) => 3 * x],
        ['3', () => 3],
      ],
    },
    {
      op: '× 2',
      cards: [
        ['2(x + 3)', (x) => 2 * (x + 3)],
        ['2x + 3', (x) => 2 * x + 3],
        ['x + 6', (x) => x + 6],
      ],
    },
  ],
};
// the machine's « avec x » column (XX = 556, XW = 320, rows from y = 140, 70 apart): a point inside the output of step i
const outputOf = (i) => ({ x: 700, y: 140 + i * 70 + 20 });
// the « avec un nombre » column: its text cells are at x = 392 + 140 / 2
const numberCells = () => texts().filter((n) => n.x === 462 && n.y > 44);
const xCells = () => texts().filter((n) => n.x === 716 && n.y > 44);

describe('machine.js — 🗝 1 « La machine »', () => {
  it('opens on the programme with « ? », one chest point per step and one for the number', () => {
    machine(PROG);
    expect(log.zero[0]).toEqual(['Une machine à deux étapes.', 3]);
    expect(lastLine()).toBe('un programme de calcul = ?');
    expect(log.chest.at(-1)).toBe(3);
  });

  it('x before a number is refused, and x goes home', () => {
    machine(PROG);
    const x = drop('x', { x: 290, y: 100 });
    expect(log.bad).toEqual(['D’abord un nombre : glisse 5, par exemple, pour voir le programme marcher.']);
    expect([x.px, x.py]).toEqual([95, 380]);
  });

  it('a number runs through every step: 5 → 8 → 16, each on its row', () => {
    machine(PROG);
    click('5');
    expect(numberCells().map((n) => n.textContent)).toEqual(['5', '8', '16']);
    expect(lastLine()).toBe('5 → 8 → 16');
    expect(log.chest.at(-1)).toBe(2);
    expect(log.zero.at(-1)).toEqual([
      '5 traverse chaque étape : chaque étape agit sur TOUT le résultat d’avant. Glisse maintenant x dans l’entrée.',
      null,
    ]);
    // another number redoes the column: 2 → 5 → 10
    click('2');
    expect(numberCells().map((n) => n.textContent)).toEqual(['2', '5', '10']);
    expect(lastLine()).toBe('2 → 5 → 10');
  });

  it('then x: a wrong card is refused by a case computed with the number he fed; the right ones write the expression', () => {
    machine(PROG);
    click('5');
    drop('x', { x: 290, y: 100 });
    expect(xCells().map((n) => n.textContent)).toEqual(['x', '?', '']);
    expect(lastLine()).toBe('x → ?');
    // step 1: 3x gives 15 with 5, the step gives 8; the card « 3 » gives 3
    drop('3x', outputOf(0));
    drop('3', outputOf(0));
    expect(log.bad).toEqual([
      'Avec 5, cette étape donne 8 ; ta carte donne 15.',
      'Avec 5, cette étape donne 8 ; ta carte donne 3.',
    ]);
    // a card let go OUTSIDE the output is no answer at all
    drop('x + 3', { x: 100, y: 600 });
    expect(log.bad).toHaveLength(2);
    expect(xCells()[1].textContent).toBe('?');
    drop('x + 3', outputOf(0));
    expect(xCells()[1].textContent).toBe('x + 3');
    expect(log.zero.at(-1)).toEqual(['Oui : x + 3. Étape suivante : × 2 agit sur x + 3 en entier.', null]);
    expect(lastLine()).toBe('x → x + 3 → ?');
    // step 2: 2x + 3 gives 13 with 5, the step gives 16; x + 6 gives 11
    drop('2x + 3', outputOf(1));
    drop('x + 6', outputOf(1));
    expect(log.bad.slice(2)).toEqual([
      'Avec 5, cette étape donne 16 ; ta carte donne 13.',
      'Avec 5, cette étape donne 16 ; ta carte donne 11.',
    ]);
    expect(log.done).toEqual([]);
    drop('2(x + 3)', outputOf(1));
    expect(xCells().map((n) => n.textContent)).toEqual(['x', 'x + 3', '2(x + 3)']);
    expect(lastLine()).toBe('x → x + 3 → 2(x + 3) = 2x + 6');
    expect(log.done).toEqual([
      'Le programme s’écrit 2(x + 3) = 2x + 6. Chaque étape a agi sur TOUT le résultat d’avant.',
    ]);
    // the round is over: a number fed now changes nothing
    click('2');
    expect(numberCells().map((n) => n.textContent)).toEqual(['5', '8', '16']);
  });

  it('the refusal shows a number where the two really differ, not the one he fed when they agree there', () => {
    // fed 2: « 2x + 1 » agrees with x + 3 at 2 (5 and 5) — the case shown is 5 (8 and 11)
    machine({
      ...PROG,
      steps: [
        {
          op: '+ 3',
          cards: [
            ['x + 3', (x) => x + 3],
            ['2x + 1', (x) => 2 * x + 1],
            ['3', () => 3],
          ],
        },
      ],
      final: '',
    });
    click('2');
    drop('x', { x: 290, y: 100 });
    drop('2x + 1', outputOf(0));
    expect(log.bad).toEqual(['Avec 5, cette étape donne 8 ; ta carte donne 11.']);
    drop('x + 3', outputOf(0));
    expect(log.done).toEqual(['Le programme s’écrit x + 3. Chaque étape a agi sur TOUT le résultat d’avant.']);
  });

  it('the « Démo » solves it: a number, x, then the right card of every step', async () => {
    machine(PROG);
    await log.solver();
    expect(numberCells().map((n) => n.textContent)).toEqual(['5', '8', '16']);
    expect(xCells().map((n) => n.textContent)).toEqual(['x', 'x + 3', '2(x + 3)']);
    expect(log.bad).toEqual([]);
    expect(log.done).toHaveLength(1);
  });
});

/** Two recipes of this test that always agree: x(x + 6) and (x + 3)² − 9. */
const A = {
  short: 'A',
  name: 'la recette A',
  color: 'var(--hot)',
  steps: ['choisir un nombre', 'ajouter 6', '× le nombre de départ'],
  chain: (v) => [v, v + 6, v * (v + 6)],
};
const B = {
  short: 'B',
  name: 'la recette B',
  color: 'var(--water)',
  steps: ['choisir un nombre', 'ajouter 3', 'élever au carré', 'soustraire 9'],
  chain: (v) => [v, v + 3, (v + 3) ** 2, (v + 3) ** 2 - 9],
};
/** Two that agree at 0 and 1 only: x(x + 1) and 2x. */
const C = { ...A, short: 'C', steps: ['choisir', 'ajouter 1', '×'], chain: (v) => [v, v + 1, v * (v + 1)] };
const D = { ...B, short: 'D', steps: ['choisir', '× 2'], chain: (v) => [v, 2 * v] };
const results = () => texts().filter((n) => n.textContent.startsWith('résultat'));
const table = () =>
  texts()
    .filter((n) => n.x === 605 && n.y > 188)
    .map((n) => n.textContent);

describe('twins.js — 🗝 2 « Toujours égaux ? »: trials', () => {
  it('each number goes into both recipes: every step’s value and both results, a row of the table, « = »', () => {
    twins({ intro: 'Essaie.', A, B, nums: [3, 10, 0, -3, 1] });
    expect(log.zero[0]).toEqual(['Essaie.', '0']);
    expect(lastLine()).toBe('A et B : toujours le même résultat ?');
    click('3');
    // 3 → 9 → 27 ; 3 → 6 → 36 → 27
    // the recipes' step values, right-aligned in their boxes (A at x = 30 + 270 − 16, B at x = 660 + 270 − 16)
    expect(
      texts()
        .filter((n) => n.x === 284)
        .map((n) => n.textContent),
    ).toEqual(['3', '9', '27']);
    expect(
      texts()
        .filter((n) => n.x === 914)
        .map((n) => n.textContent),
    ).toEqual(['3', '6', '36', '27']);
    expect(results().map((n) => n.textContent)).toEqual(['résultat : 27', 'résultat : 27']);
    expect(lastLine()).toBe('avec 3 :  A donne 27   ·   B donne 27');
    expect(table()).toEqual(['=']);
    expect(log.chest.at(-1)).toBe(1);
    expect(log.zero.at(-1)).toEqual(['Essai n° 1 : 27 et 27, égaux. Encore ?', null]);
    expect(log.done).toEqual([]);
  });

  it('enough trials is not enough: 0 and a negative are asked for, then « des essais ne prouvent pas »', () => {
    twins({ intro: 'Essaie.', A, B, nums: [3, 10, 0, -3, 1, 2] });
    for (const v of ['3', '10', '1', '2']) click(v);
    expect(log.zero.at(-1)).toEqual(['4 essais égaux. Essaie aussi 0 : on ne sait jamais.', null]);
    click('−3');
    // −3 → −9 ; −3 → 0 → 0 → −9
    expect(lastLine()).toBe('avec −3 :  A donne −9   ·   B donne −9');
    expect(log.zero.at(-1)).toEqual(['5 essais égaux. Essaie aussi 0 : on ne sait jamais.', null]);
    click('0');
    expect(table()).toEqual(['=', '=', '=', '=', '=', '=']);
    expect(log.done).toEqual([
      [
        '6 essais, 6 égalités. Mais il y a une infinité de nombres : des essais ne prouvent pas. Il faut une lettre.',
        { chestText: '6' },
      ],
    ]);
  });

  it('a negative but no 0 yet: 0 is asked for; 0 but no negative: a negative is asked for', () => {
    twins({ intro: 'Essaie.', A, B, nums: [0, 1, 2, 3, -1] });
    for (const v of ['0', '1', '2', '3']) click(v);
    expect(log.zero.at(-1)).toEqual(['4 essais égaux. Essaie aussi un nombre négatif : on ne sait jamais.', null]);
    click('−1');
    expect(log.done).toHaveLength(1);
  });

  it('a number tried once is not counted twice', () => {
    twins({ intro: 'Essaie.', A, B, nums: [3, 10] });
    const t = click('3');
    t.used = false; // even if it could be moved again
    t.handlers.end({ x: 0, y: 200 }, true);
    expect(table()).toEqual(['=']);
  });

  it('the « Démo » tries 0 and the negatives first', async () => {
    twins({ intro: 'Essaie.', A, B, nums: [3, 10, 0, -3, 1] });
    await log.solver();
    expect(log.lines.filter((l) => l.startsWith('avec')).map((l) => l.split(' :')[0])).toEqual([
      'avec 0',
      'avec −3',
      'avec 3',
      'avec 10',
    ]);
    expect(log.done).toHaveLength(1);
  });
});

describe('twins.js — 🗝 2: the number that separates', () => {
  it('0 and 1 separate nothing; 2 does: C gives 6, D gives 4', () => {
    twins({ intro: 'Sépare-les.', A: C, B: D, nums: [0, 1, 2, -1], mode: 'separate' });
    expect(log.zero[0]).toEqual(['Sépare-les.', '?']);
    click('0');
    expect(log.zero.at(-1)).toEqual(['Avec 0, les deux donnent 0. Ça ne sépare rien : cherche un autre nombre.', null]);
    click('1');
    expect(log.zero.at(-1)).toEqual(['Avec 1, les deux donnent 2. Ça ne sépare rien : cherche un autre nombre.', null]);
    expect(log.done).toEqual([]);
    click('2');
    expect(table()).toEqual(['=', '=', '≠']);
    expect(log.done).toEqual([
      [
        'Avec 2 : C donne 6, D donne 4. Les essais 0 et 1 t’auraient trompé ; un seul nombre suffit à les séparer.',
        { chestText: '2' },
      ],
    ]);
  });
  it('a negative separates them too: −1 gives 0 and −2', () => {
    twins({ intro: 'Sépare-les.', A: C, B: D, nums: [0, -1], mode: 'separate' });
    click('−1');
    expect(log.done[0][0]).toBe(
      'Avec −1 : C donne 0, D donne −2. Les essais 0 et 1 t’auraient trompé ; un seul nombre suffit à les séparer.',
    );
  });
});

const BAL = {
  intro: 'Pose la forme réduite.',
  A: { name: 'A', color: 'var(--hot)', expr: 'x(x + 6)', red: 'x² + 6x', f: (x) => x * (x + 6) },
  B: { name: 'B', color: 'var(--water)', expr: '(x + 3)² − 9', red: 'x² + 6x', f: (x) => (x + 3) ** 2 - 9 },
  cards: [
    { t: 'x² + 6x', f: (x) => x * x + 6 * x },
    { t: 'x² + 9', f: (x) => x * x + 9 },
    { t: 'x² + 6x', f: (x) => x * x + 6 * x },
    { t: 'x²', f: (x) => x * x },
  ],
};
const plateA = { x: 240, y: 210 };
const plateB = { x: 720, y: 210 };

describe('twins.js — 🗝 2 « la balance »', () => {
  it('a card that is not the reduced form is refused by its value at x = 3', () => {
    balance(BAL);
    expect(lastLine()).toBe('x(x + 6) = ?     (x + 3)² − 9 = ?');
    expect(log.chest.at(-1)).toBe(2);
    drop('x² + 9', plateA);
    drop('x²', plateB);
    expect(log.bad).toEqual([
      'Avec x = 3, x(x + 6) donne 27 ; ta carte donne 18.',
      'Avec x = 3, (x + 3)² − 9 donne 27 ; ta carte donne 9.',
    ]);
  });

  it('both plates reduced: the « = » locks, and only then', () => {
    balance(BAL);
    drop('x² + 6x', plateA);
    expect(log.zero.at(-1)).toEqual(['x(x + 6) = x² + 6x. Et l’autre recette ?', null]);
    expect(lastLine()).toBe('x(x + 6) = x² + 6x     (x + 3)² − 9 = ?');
    expect(log.chest.at(-1)).toBe(1);
    // a full plate takes no other card: the card dropped there stays in the tray
    const other = drop('x² + 6x', plateA);
    expect(other.used).toBeFalsy();
    expect(log.done).toEqual([]);
    drop('x² + 6x', plateB);
    expect(lastLine()).toBe('x(x + 6) = x² + 6x = (x + 3)² − 9');
    expect(log.done).toEqual([
      'Même expression réduite : x² + 6x. A et B donnent le même résultat pour TOUT nombre. Ça, c’est une preuve.',
    ]);
  });

  it('the « Démo » lays the reduced form on each plate', async () => {
    balance(BAL);
    await log.solver();
    expect(log.bad).toEqual([]);
    expect(log.done).toHaveLength(1);
  });
});

/** A claim of this test that one number breaks (« 3v > v » fails at 0 and for negatives), and one that holds. */
const TRIPLE = {
  intro: 'Teste-la.',
  say: 'Le triple d’un nombre est toujours plus grand que lui.',
  nums: [2, 5, 0, -1],
  test: (v) => ({ ok: 3 * v > v, detail: `3 × ${par(v)} = ${String(3 * v).replace('-', '−')}` }),
};
const EVEN = {
  intro: 'Teste-la.',
  say: 'n + n est toujours pair (n entier).',
  nums: [1, 2, 3, 4, 5],
  test: (v) => ({ ok: (2 * v) % 2 === 0, detail: `${v} + ${v} = ${2 * v}, pair` }),
};
const refuted = { x: 200, y: 450 };
const notRefuted = { x: 700, y: 450 };
const fileTo = (bin) => drop(`« ${log.say} »`, bin);

describe('claim.js — 🗝 3 « Le contre-exemple »', () => {
  it('nothing tried: no bin takes the claim', () => {
    claim(TRIPLE);
    log.say = TRIPLE.say;
    expect(lastLine()).toBe('vrai pour tous les nombres ?');
    fileTo(refuted);
    fileTo(notRefuted);
    expect(log.bad).toEqual([
      'Rien ne la casse encore : essaie d’abord des nombres.',
      'Tu as essayé 0 nombre sur 4 : essaie les autres avant de conclure.',
    ]);
  });

  it('a number that works goes to « marche »; « réfutée » is refused while that column is empty', () => {
    claim(TRIPLE);
    log.say = TRIPLE.say;
    click('2');
    expect(log.zero.at(-1)).toEqual(['3 × 2 = 6 : ça marche. Un essai de plus, ou ta conclusion ?', null]);
    expect(lastLine()).toBe('1 essai, tous marchent');
    expect(texts().find((n) => n.textContent === '3 × 2 = 6').x).toBe(260);
    click('5');
    expect(lastLine()).toBe('2 essais, tous marchent');
    fileTo(refuted);
    expect(log.bad).toEqual(['Ta colonne « ne marche pas » est vide : aucun nombre ne la casse encore.']);
  });

  it('ONE counter-example: it goes to « ne marche pas », « pas réfutée » is refused, « réfutée » ends the round', () => {
    claim(TRIPLE);
    log.say = TRIPLE.say;
    click('2');
    click('−1');
    expect(log.zero.at(-1)).toEqual(['3 × (−1) = −3 : la phrase ne marche pas pour −1.', null]);
    expect(lastLine()).toBe('contre-exemple : 3 × (−1) = −3');
    expect(texts().find((n) => n.textContent === '3 × (−1) = −3').x).toBe(700);
    fileTo(notRefuted);
    expect(log.bad).toEqual(['La colonne « ne marche pas » contient −1 : un seul contre-exemple suffit à la réfuter.']);
    fileTo(refuted);
    expect(lastLine()).toBe('réfutée : 3 × (−1) = −3');
    expect(log.done).toEqual(['Réfutée par UN seul nombre : −1. Peu importe combien d’autres marchent.']);
  });

  it('a claim no number breaks: too few trials are not a conclusion; four or more files it « pas réfutée »', () => {
    claim(EVEN);
    log.say = EVEN.say;
    click('1');
    click('2');
    fileTo(notRefuted);
    expect(log.zero.at(-1)).toEqual([
      'Seulement 2 essais. Essaie encore un peu, surtout les nombres « bizarres ».',
      null,
    ]);
    expect(log.done).toEqual([]);
    click('3');
    click('4');
    fileTo(notRefuted);
    expect(lastLine()).toBe('4 essais marchent… preuve à faire');
    expect(log.done).toEqual([
      'Aucun nombre ne la casse. Mais des essais ne prouvent rien : il faudra une preuve avec une lettre.',
    ]);
  });

  it('the « Démo » tries numbers until one breaks the claim, then files it', async () => {
    claim(TRIPLE);
    await log.solver();
    expect(log.lines).toContain('contre-exemple : 3 × 0 = 0');
    expect(log.done).toEqual(['Réfutée par UN seul nombre : 0. Peu importe combien d’autres marchent.']);
    claim(EVEN);
    log.done.length = 0;
    await log.solver();
    expect(log.done).toEqual([
      'Aucun nombre ne la casse. Mais des essais ne prouvent rien : il faudra une preuve avec une lettre.',
    ]);
  });
});
