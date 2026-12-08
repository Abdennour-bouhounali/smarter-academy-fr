// The scene kind `chance` (a wheel spun once, a duck fished in a pond): what a launch plays, frame after frame, and what
// is said of it — a miss shows what the stand does with HIS number and never tells the right one.
import { describe, it, expect } from 'vitest';
import {
  askTex,
  checkChance,
  coloursOf,
  countOf,
  equalOf,
  eventLabel,
  eventWords,
  fairWord,
  handlesOf,
  holdTex,
  mustChoose,
  notLabel,
  outcomeOf,
  playOf,
  rowTex,
  runsOf,
  runWords,
  setHandle,
  startHis,
  STAR,
  talliesOf,
  winOf,
} from './chance';

// a wheel of six equal parts: three red, two blue, one green — three sectors
const WHEEL = [0, 0, 0, 1, 1, 2];
// a wheel whose three colours hold two parts each
const EVEN = [0, 0, 1, 1, 2, 2];
// a pond of eight ducks
const POND = [0, 3, 1, 0, 3, 3, 2, 0];
// a wheel of twelve parts, three of them with a star
const STARS = [7, 6, 6, 6, 7, 6, 6, 6, 7, 6, 6, 6];
const LIST = { kind: 'list' };
const FAIR = { kind: 'fair' };
const CHANCE = { kind: 'chance' };
const MERGED = { kind: 'chance', merged: true };
const CONTRARY = { kind: 'contrary' };
const wheel = (goals) => checkChance({ skin: 'wheel', goals });
const pond = (goals) => checkChance({ skin: 'pond', goals });
const play = (G, nums, his) => {
  const o = outcomeOf(G, nums, his);
  return { o, film: playOf(G, nums, his, o) };
};

describe('the scene kind `chance`: what is drawn', () => {
  it('the colours, the parts of each, the sectors of a wheel that is not cut', () => {
    expect(coloursOf(WHEEL)).toEqual([0, 1, 2]);
    expect(countOf(WHEEL, [0])).toBe(3);
    expect(countOf(WHEEL, [1, 2])).toBe(3);
    expect(talliesOf(WHEEL)).toEqual([
      [0, 3],
      [1, 2],
      [2, 1],
    ]);
    expect(equalOf(WHEEL)).toBe(false);
    expect(equalOf(EVEN)).toBe(true);
    expect(runsOf(WHEEL)).toEqual([
      { c: 0, from: 0, parts: 3 },
      { c: 1, from: 3, parts: 2 },
      { c: 2, from: 5, parts: 1 },
    ]);
    // neighbours of the same colour are one sector, even across the top of the wheel
    expect(runsOf([0, 1, 1, 0]).map((r) => [r.c, r.parts])).toEqual([
      [1, 2],
      [0, 2],
    ]);
    expect(runsOf(STARS)).toHaveLength(6);
  });

  it('his handles: a number of outcomes, his word on the chances, two numbers for a probability', () => {
    expect(handlesOf(LIST)).toEqual(['n']);
    expect(handlesOf(FAIR)).toEqual(['n', 'e']);
    expect(handlesOf(CHANCE)).toEqual(['a', 'n']);
    expect(handlesOf(CONTRARY)).toEqual(['a', 'n']);
    expect(startHis(FAIR)).toEqual({ n: 0, e: -1 });
    expect(startHis(CHANCE)).toEqual({ a: 0, n: 0 });
    expect(mustChoose(FAIR, startHis(FAIR))).toBe(true);
    expect(mustChoose(FAIR, { n: 3, e: 0 })).toBe(false);
    expect(mustChoose(CHANCE, startHis(CHANCE))).toBe(false);
    expect(setHandle({ n: 3, e: -1 }, 'e', 5)).toEqual({ n: 3, e: 1 });
    expect(setHandle({ a: 3, n: 5 }, 'n', 99).n).toBe(30);
    const same = { a: 3, n: 5 };
    expect(setHandle(same, 'a', 3)).toBe(same);
  });
});

describe('the scene kind `chance`: a launch', () => {
  it('`list`: the colours are flagged up to his number', () => {
    const right = play(LIST, [WHEEL], { n: 3 });
    expect(right.o).toMatchObject({ ok: true, have: 3, values: [3] });
    expect(right.film.map((f) => f.marked)).toEqual([1, 2, 3]);
    const few = play(LIST, [WHEEL], { n: 2 });
    expect(few.o).toMatchObject({ ok: false, side: -1 });
    expect(few.film.at(-1).marked).toBe(2);
    // counting the parts instead of the colours: every colour is flagged before his number
    const parts = play(LIST, [WHEEL], { n: 6 });
    expect(parts.o).toMatchObject({ ok: false, side: 1 });
    expect(parts.film.at(-1).marked).toBe(3);
    expect(play(LIST, [WHEEL], { n: 0 }).film).toHaveLength(1);
    expect(winOf(LIST, [WHEEL])).toEqual({ n: 3 });
  });

  it('`fair`: the wheel is cut in its equal parts and every colour gets its number of parts', () => {
    const right = play(FAIR, [WHEEL], { n: 3, e: 0 });
    expect(right.o).toMatchObject({ ok: true, why: null, equal: false, values: [3, 0] });
    expect(right.film.at(-1)).toMatchObject({ marked: 3, cut: true, tally: true });
    expect(right.film.at(-2)).toMatchObject({ cut: true, tally: false });
    // three colours are not three equal chances
    const wrong = play(FAIR, [WHEEL], { n: 3, e: 1 });
    expect(wrong.o).toMatchObject({ ok: false, why: 'fair' });
    expect(wrong.film.at(-1).tally).toBe(true);
    expect(play(FAIR, [EVEN], { n: 3, e: 1 }).o.ok).toBe(true);
    expect(play(FAIR, [EVEN], { n: 3, e: 0 }).o).toMatchObject({ ok: false, why: 'fair', equal: true });
    // a wrong number of outcomes stops the film before the wheel is cut
    const list = play(FAIR, [WHEEL], { n: 6, e: 0 });
    expect(list.o).toMatchObject({ ok: false, why: 'list', side: 1 });
    expect(list.film.every((f) => !f.cut && !f.tally)).toBe(true);
    expect(winOf(FAIR, [WHEEL])).toEqual({ n: 3, e: 0 });
    expect(winOf(FAIR, [EVEN])).toEqual({ n: 3, e: 1 });
  });

  it('`chance`: his favourable outcomes are ticked, then his possible outcomes are counted', () => {
    const right = play(CHANCE, [POND, [3]], { a: 3, n: 8 });
    expect(right.o).toMatchObject({ ok: true, fav: 3, total: 8, values: [3, 8] });
    expect(right.film.at(-1)).toMatchObject({ ticked: 3, counted: 8, cut: false });
    expect(right.film.map((f) => f.ticked)).toEqual([2, 3, 3, 3]);
    // too few favourable outcomes: the film stops there, nothing is numbered
    const few = play(CHANCE, [POND, [0]], { a: 2, n: 8 });
    expect(few.o).toMatchObject({ ok: false, why: 'fav', side: -1 });
    expect(few.film.at(-1)).toMatchObject({ ticked: 2, counted: 0 });
    const many = play(CHANCE, [POND, [0]], { a: 5, n: 8 });
    expect(many.o).toMatchObject({ ok: false, why: 'fav', side: 1 });
    expect(many.film.at(-1).ticked).toBe(3);
    // the right favourable outcomes, a wrong total
    const total = play(CHANCE, [POND, [0]], { a: 3, n: 4 });
    expect(total.o).toMatchObject({ ok: false, why: 'total', side: -1 });
    expect(total.film.at(-1)).toMatchObject({ ticked: 3, counted: 4 });
    expect(winOf(CHANCE, [POND, [0, 2]])).toEqual({ a: 4, n: 8 });
  });

  it('`chance` on a wheel of sectors: the wheel is cut first — one colour of three is not one chance in three', () => {
    const slip = play(MERGED, [WHEEL, [0]], { a: 1, n: 3 });
    expect(slip.o).toMatchObject({ ok: false, why: 'fav', side: -1 });
    expect(slip.film[0]).toMatchObject({ cut: true, ticked: 0 });
    expect(slip.film.at(-1)).toMatchObject({ cut: true, ticked: 1, counted: 0 });
    const right = play(MERGED, [WHEEL, [0]], { a: 3, n: 6 });
    expect(right.o.ok).toBe(true);
    expect(right.film.every((f) => f.cut)).toBe(true);
    expect(right.film.at(-1)).toMatchObject({ ticked: 3, counted: 6 });
  });

  it('`contrary`: the parts of the event then HIS parts are laid along one turn of the wheel', () => {
    const right = play(CONTRARY, [STARS, [STAR]], { a: 9, n: 12 });
    expect(right.o).toMatchObject({ ok: true, event: 3, total: 12, values: [9, 12] });
    expect(right.film).toEqual([
      expect.objectContaining({ bar: { total: 12, have: 3, his: 0 } }),
      expect.objectContaining({ bar: { total: 12, have: 3, his: 9 } }),
    ]);
    // the event's own probability given back
    const same = play(CONTRARY, [STARS, [STAR]], { a: 3, n: 12 });
    expect(same.o).toMatchObject({ ok: false, why: 'rest', side: -1 });
    expect(same.film.at(-1).bar).toEqual({ total: 12, have: 3, his: 3 });
    expect(play(CONTRARY, [STARS, [STAR]], { a: 10, n: 12 }).o).toMatchObject({ why: 'rest', side: 1 });
    // another denominator: the parts are numbered, the board stays empty
    const total = play(CONTRARY, [STARS, [STAR]], { a: 9, n: 9 });
    expect(total.o).toMatchObject({ ok: false, why: 'total' });
    expect(total.film.at(-1)).toMatchObject({ counted: 9, bar: null });
    expect(winOf(CONTRARY, [STARS, [STAR]])).toEqual({ a: 9, n: 12 });
  });
});

describe('the scene kind `chance`: the words', () => {
  it('an event and its contrary, in a formula and in a sentence', () => {
    expect(eventLabel([0])).toBe('rouge');
    expect(eventLabel([0, 1])).toBe('rouge ou bleu');
    expect(notLabel([0])).toBe('pas rouge');
    expect(notLabel([0, 1])).toBe('ni rouge ni bleu');
    expect(notLabel([STAR])).toBe('pas d’étoile');
    expect(eventWords('wheel', [0, 2])).toBe('le rouge ou le vert');
    expect(eventWords('wheel', [STAR])).toBe('une étoile');
    expect(eventWords('pond', [3, 1])).toBe('un canard jaune ou bleu');
    expect(fairWord({}, 1)).toBe('autant de chances');
    expect(fairWord({ named: true }, 0)).toBe('pas équiprobables');
  });

  it('the formula line carries HIS numbers; a denominator not set yet is a question mark', () => {
    expect(askTex(LIST, [WHEEL], { n: 2 })).toBe('\\text{nombre d’issues} = 2\\;?');
    expect(askTex(FAIR, [WHEEL], { n: 3, e: -1 })).toContain('\\text{autant de chances ?}');
    expect(askTex({ kind: 'fair', named: true }, [WHEEL], { n: 3, e: 0 })).toContain('\\text{pas équiprobables}');
    expect(askTex(CHANCE, [POND, [3]], { a: 3, n: 0 })).toBe('p(\\text{jaune}) = \\dfrac{3}{?}');
    expect(askTex(CHANCE, [POND, [3]], { a: 3, n: 8 })).toBe('p(\\text{jaune}) = \\dfrac{3}{8}');
    expect(askTex(CONTRARY, [STARS, [STAR]], { a: 9, n: 12 })).toBe(
      'p(\\text{étoile}) = \\dfrac{3}{12} \\qquad p(\\text{pas d’étoile}) = \\dfrac{9}{12}',
    );
  });

  it('a launch that holds is written with its computation', () => {
    const S = wheel([{ kind: 'chance', pool: [[WHEEL, [0]]] }]);
    const P = pond([{ kind: 'chance', pool: [[POND, [3]]] }]);
    const win = (G, nums, his) => [G, nums, outcomeOf(G, nums, his), his];
    expect(holdTex(...win(LIST, [WHEEL], { n: 3 }))).toBe('3\\text{ issues}');
    expect(holdTex(...win(FAIR, [EVEN], { n: 3, e: 1 }))).toBe('2 = 2 = 2');
    expect(holdTex(...win(FAIR, [WHEEL], { n: 3, e: 0 }))).toBe('3 \\neq 1');
    expect(holdTex(...win(CHANCE, [POND, [3]], { a: 3, n: 8 }))).toBe('p(\\text{jaune}) = \\dfrac{3}{8}');
    // a fraction that simplifies is also written in its irreducible form
    expect(holdTex(...win(MERGED, [WHEEL, [0]], { a: 3, n: 6 }))).toBe(
      'p(\\text{rouge}) = \\dfrac{3}{6} = \\dfrac{1}{2}',
    );
    expect(holdTex(...win(CONTRARY, [STARS, [STAR]], { a: 9, n: 12 }))).toBe(
      'p(\\text{pas d’étoile}) = 1 - \\dfrac{3}{12} = \\dfrac{9}{12}',
    );
    expect(runWords(S, ...win(MERGED, [WHEEL, [0]], { a: 3, n: 6 }))).toContain('soit $\\dfrac{1}{2}$');
    expect(runWords(P, ...win(CHANCE, [POND, [3]], { a: 3, n: 8 }))).toMatch(/^\$3\$.issues favorables sur \$8\$/);
    expect(runWords(S, ...win(FAIR, [EVEN], { n: 3, e: 1 }))).toMatch(/\$2\$.parts pour chaque couleur/);
    expect(runWords(S, ...win({ kind: 'fair', named: true }, [WHEEL], { n: 3, e: 0 }))).toContain(
      'elles ne sont pas équiprobables',
    );
    expect(runWords(S, ...win(CONTRARY, [STARS, [STAR]], { a: 9, n: 12 }))).toContain(
      '$\\dfrac{3}{12} + \\dfrac{9}{12} = 1$',
    );
    expect(rowTex(...win(CHANCE, [POND, [3]], { a: 3, n: 8 }))).toBe('p(\\text{jaune}) = \\dfrac{3}{8}');
    expect(rowTex(...win(FAIR, [EVEN], { n: 3, e: 1 }))).toBe('3\\text{ issues, }\\text{autant de chances}');
  });

  it('a miss says what the stand does with HIS number — never the right one, never « faux »', () => {
    const S = wheel([{ kind: 'chance', pool: [[WHEEL, [0]]] }]);
    const P = pond([{ kind: 'chance', pool: [[POND, [0]]] }]);
    const FIVE = [0, 0, 1, 2, 3, 3, 4];
    const said = (W, G, nums, his) => {
      const o = outcomeOf(G, nums, his);
      expect(o.ok).toBe(false);
      return `${runWords(W, G, nums, o, his)} ${holdTex(G, nums, o, his)}`;
    };
    // [the words, the right numbers they must not hold]
    const misses = [
      [said(S, LIST, [FIVE], { n: 7 }), ['5']],
      [said(S, LIST, [FIVE], { n: 4 }), ['5']],
      [said(S, FAIR, [FIVE], { n: 4, e: 0 }), ['5']],
      [said(P, CHANCE, [POND, [0]], { a: 2, n: 8 }), ['3']],
      [said(P, CHANCE, [POND, [0]], { a: 4, n: 8 }), ['3']],
      [said(P, CHANCE, [POND, [0]], { a: 3, n: 6 }), ['8']],
      [said(P, CHANCE, [POND, [0]], { a: 3, n: 9 }), ['8']],
      [said(S, MERGED, [WHEEL, [0]], { a: 1, n: 3 }), ['6']],
      [said(S, CONTRARY, [STARS, [STAR]], { a: 3, n: 12 }), ['9']],
      [said(S, CONTRARY, [STARS, [STAR]], { a: 10, n: 12 }), ['9']],
      [said(S, CONTRARY, [STARS, [STAR]], { a: 9, n: 10 }), ['12']],
    ];
    for (const [text, hidden] of misses) {
      expect(text).not.toMatch(/faux/i);
      for (const n of hidden) expect(text, text).not.toMatch(new RegExp(`(^|[^0-9])${n}([^0-9]|$)`));
    }
    expect(said(P, CHANCE, [POND, [0]], { a: 2, n: 8 })).toContain('Chaque canard compte pour une issue');
    expect(said(S, MERGED, [WHEEL, [0]], { a: 1, n: 3 })).toContain('Chaque part égale compte pour une issue');
    expect(said(P, CHANCE, [POND, [0]], { a: 3, n: 9 })).toContain('tous les canards sont comptés');
    expect(said(S, CONTRARY, [STARS, [STAR]], { a: 3, n: 12 })).toContain('il reste de la place');
    expect(said(S, CONTRARY, [STARS, [STAR]], { a: 10, n: 12 })).toContain('dépassent le tour de la roue');
  });
});

describe('the scene kind `chance`: `checkChance` refuses what the scene cannot play', () => {
  it('a stand that can be played', () => {
    expect(wheel([{ kind: 'list', pool: [[WHEEL]] }]).noun.many).toBe('parts');
    expect(pond([{ kind: 'chance', pool: [[POND, [0]]] }]).noun.many).toBe('canards');
    expect(() =>
      wheel([
        {
          kind: 'contrary',
          once: true,
          pool: [
            [STARS, [STAR]],
            [WHEEL, [0]],
          ],
        },
      ]),
    ).not.toThrow();
  });

  it('what it refuses', () => {
    expect(() => checkChance({ skin: 'wheel', goals: [] })).toThrow(/goals/);
    expect(() => checkChance({ skin: 'urn', goals: [{ kind: 'list', pool: [[WHEEL]] }] })).toThrow(/skin/);
    expect(() => wheel([{ kind: 'spin', pool: [[WHEEL]] }])).toThrow(/kind/);
    expect(() => pond([{ kind: 'list', pool: [[POND]] }])).toThrow(/pond plays/);
    expect(() => pond([{ kind: 'chance', merged: true, pool: [[POND, [0]]] }])).toThrow(/sectors/);
    expect(() => wheel([{ kind: 'list', pool: [] }])).toThrow(/pool/);
    expect(() => wheel([{ kind: 'list', once: true, pool: [[WHEEL]] }])).toThrow(/other numbers/);
    expect(() => wheel([{ kind: 'list', pool: [[WHEEL], [WHEEL]] }])).toThrow(/dealt once/);
    expect(() => wheel([{ kind: 'list', pool: [[[0, 1]]] }])).toThrow(/3 to 24/);
    expect(() => pond([{ kind: 'chance', pool: [[Array(21).fill(0), [0]]] }])).toThrow(/3 to 20/);
    expect(() => wheel([{ kind: 'list', pool: [[[0, 0, 0]]] }])).toThrow(/two to six colours/);
    expect(() => wheel([{ kind: 'list', pool: [[[0, 1, 9]]] }])).toThrow(/colours that exist/);
    // a wheel of sectors has one sector per colour, and its first sector starts at the top
    expect(() => wheel([{ kind: 'fair', pool: [[[0, 1, 0, 2]]] }])).toThrow(/one sector per colour/);
    expect(() => wheel([{ kind: 'fair', pool: [[[0, 1, 2, 0]]] }])).toThrow(/starts at the top/);
    expect(() => wheel([{ kind: 'list', pool: [[WHEEL, [0]]] }])).toThrow(/wheel alone/);
    expect(() => wheel([{ kind: 'chance', pool: [[WHEEL]] }])).toThrow(/event/);
    expect(() => wheel([{ kind: 'chance', pool: [[WHEEL, [4]]] }])).toThrow(/stand's colours/);
    expect(() => wheel([{ kind: 'chance', pool: [[WHEEL, [0, 1, 2]]] }])).toThrow(/one or two colours/);
    expect(() =>
      wheel([
        {
          kind: 'chance',
          pool: [
            [
              [0, 0, 1, 1],
              [0, 1],
            ],
          ],
        },
      ]),
    ).toThrow(/neither impossible nor certain/);
    expect(() => wheel([{ kind: 'chance', battery: 9, pool: [[WHEEL, [0]]] }])).toThrow(/battery/);
  });
});
