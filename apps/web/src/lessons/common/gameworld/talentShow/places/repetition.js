/**
 * « La soirée des talents » — place B, « La répétition » (P2: prove that two programmes always agree). Two friends
 * wrote two versions of Inès's trick: A = (x + 2)(x + 3) and B = x² + 5x + 6. VIVRE: he TYPES two numbers of his own;
 * both boards give the same result — which proves nothing (Inès). Then her ropes: he TIES a rope from each term of the
 * first bracket to each term of the second (a rope tied twice is told); each rope drops its product card; he GATHERS
 * the cards in three baskets (x², x, numbers — a card in the wrong basket glides back, told); he types the x of the
 * basket: A = x² + 5x + 6 = B for every number. DIRE (develop, reduce, compare), PRÉVOIR (other versions: the number
 * of x typed before the ropes fall), VARIER (Tom forgets two ropes), ÉCRIRE (a brevet copy), the window `preuve`.
 */
import {
  LEFT,
  LOOK,
  PILES,
  RIGHT,
  bracketSvg,
  knobAt,
  knobGhostSvg,
  knobSvg,
  personSvg,
  pileOf,
  pileSvg,
  polyTex,
  productAt,
  productOf,
  productSvg,
  ropeSvg,
  ropesOf,
  sumTex,
  termBoxSvg,
  termText,
  theatreSvg,
  valueAt,
  zeroSvg,
} from '../field';
import { askChoice, askNumber, beats, carry, clearVerdict, scene, showGesture } from './common';

/** Where the k-th card of a basket lies. */
const inPile = (pile, k) => [PILES[pile][0], PILES[pile][1] - 4 - k * 54];

export default {
  enter(ctx) {
    const T = ctx.story.talk.repetition;
    const S = ctx.place.set;
    const sc = scene(ctx, { id: ctx.place.id, art: theatreSvg() });
    const { sh } = sc;
    const st = {
      p: S.pair.p,
      q: S.pair.q,
      mode: '', // 'tie' | 'sort': what answers the hand
      tried: [], // the numbers he typed, shown on the boards
      ropes: [], // [k, j]: from the k-th term of the first bracket to the j-th of the second
      cards: [], // the product cards: { a2, a1, a0, pile }
      proved: false,
      onChange: null,
    };
    // what the walk reads (apps/web/e2e/talent-show.mjs)
    sh.view.tsState = () => ({
      mode: st.mode,
      p: st.p,
      q: st.q,
      ropes: st.ropes.map((r) => [...r]),
      cards: st.cards.map((c) => ({ ...c })),
    });

    const B = () => productOf(st.p, st.q);
    const left = () => [{ a1: 1 }, { a0: st.p }];
    const right = () => [{ a1: 1 }, { a0: st.q }];

    const paint = () => {
      let things = `<rect x="30" y="64" width="410" height="96" rx="14" class="ts-board"/>
        <rect x="520" y="64" width="410" height="96" rx="14" class="ts-board"/>`;
      things += bracketSvg(LEFT[0], LEFT[1]) + bracketSvg(RIGHT[0], RIGHT[1]);
      things += `<text x="430" y="${LEFT[0][1] + 12}" text-anchor="middle" class="ts-times">×</text>`;
      left().forEach((t, k) => (things += termBoxSvg(LEFT[k], termText(t, k > 0))));
      right().forEach((t, j) => (things += termBoxSvg(RIGHT[j], termText(t, j > 0))));
      st.ropes.forEach(([k, j], n) => (things += ropeSvg(k, j, n)));
      if (st.mode === 'sort' || st.cards.some((c) => c.pile)) things += pileSvg('x2') + pileSvg('x') + pileSvg('n');
      things += personSvg(900, 690, { name: 'Inès', ...LOOK.Inès, s: 0.72 });
      things += zeroSvg(56, 704, 1);
      sc.set('things', things);
      let pieces = '';
      if (st.mode === 'tie')
        for (const k of [0, 1]) if (st.ropes.filter((r) => r[0] === k).length < 2) pieces += knobSvg(k, `knob-${k}`);
      const counts = { x2: 0, x: 0, n: 0 };
      st.cards.forEach((c, r) => {
        const at = c.pile ? inPile(c.pile, counts[c.pile]++) : productAt(r);
        pieces += productSvg(...at, termText(c), st.mode === 'sort' && !c.pile ? `prod-${r}` : '');
      });
      sc.set('pieces', pieces);
      // each board: its expression, then (on a second line) the numbers he tried and their results
      const tried = (e) => st.tried.map((v) => `${v} \\mapsto ${valueAt(e, v)}`).join(' \\qquad ');
      const A = { a2: 1, a1: st.p + st.q, a0: st.p * st.q };
      const y = st.tried.length ? 92 : 112;
      sc.plate('boardA', `Programme A : $(${sumTex(st.p)})(${sumTex(st.q)})$`, 235, y, 'ts-boardtext');
      sc.plate('boardB', `Programme B : $${polyTex(B())}$`, 725, y, 'ts-boardtext');
      sc.plate('triedA', st.tried.length ? `$${tried(A)}$` : '', 235, 136, 'ts-boardtext');
      sc.plate('triedB', st.tried.length ? `$${tried(B())}$` : '', 725, 136, 'ts-boardtext');
      sc.plate(
        'formula',
        st.proved ? `$(${sumTex(st.p)})(${sumTex(st.q)}) = ${polyTex(B())}$` : '',
        480,
        26,
        'ts-formula',
      );
    };

    // ── the carry: a rope's knob onto a term of the second bracket; a product card into its basket ──
    carry(ctx, sc, {
      radius: 90,
      piece: (id) => {
        if (id.startsWith('knob') && st.mode === 'tie') {
          const k = Number(id.slice(5));
          return { at: knobAt(k), svg: (x, y) => knobGhostSvg(x, y) };
        }
        if (id.startsWith('prod') && st.mode === 'sort') {
          const r = Number(id.slice(5));
          const c = st.cards[r];
          if (!c || c.pile) return null;
          return { at: productAt(r), svg: (x, y) => productSvg(x, y, termText(c)) };
        }
        return null;
      },
      targets: (id) =>
        id.startsWith('knob') ? RIGHT.map((c, j) => ({ c, v: j })) : Object.entries(PILES).map(([v, c]) => ({ c, v })),
      drop: (id, slot) => {
        ctx.touch?.();
        clearVerdict(ctx);
        if (id.startsWith('knob')) {
          const k = Number(id.slice(5));
          if (st.ropes.some(([a, b]) => a === k && b === slot.v)) {
            ctx.sfx.bad();
            ctx.say(T.tieTwice, 'bad');
            return false;
          }
          ctx.sfx.tap?.();
          st.ropes.push([k, slot.v]);
          const c = ropesOf(st.p, st.q).find((r) => r.from === k && r.to === slot.v);
          st.cards.push({ a2: c.a2, a1: c.a1, a0: c.a0, pile: null });
          paint();
          ctx.later(() => st.onChange?.(), 300);
          return true;
        }
        const c = st.cards[Number(id.slice(5))];
        if (pileOf(c) !== slot.v) {
          ctx.sfx.bad();
          ctx.learn.miss('distrib', {});
          ctx.say(T.sortNo, 'bad');
          return false;
        }
        ctx.sfx.tap?.();
        c.pile = slot.v;
        paint();
        ctx.later(() => st.onChange?.(), 300);
        return true;
      },
    });

    const goals = (k) =>
      sh.goals(
        [
          { text: T.goalTry, done: k > 0 },
          { text: T.goalTie, done: k > 1 },
          { text: T.goalSort, done: k > 2 },
        ],
        'La répétition',
      );

    // ── VIVRE 1: two numbers of his own, the same results — which proves nothing ──
    const tryTwo = (next) => {
      sh.goals(null);
      paint();
      ctx.say(T.hello);
      ctx.afterVoice(() => {
        goals(0);
        ctx.say(T.try);
        const one = (k) =>
          askNumber(
            ctx,
            sh,
            {
              q: T.tryQ,
              small: T.trySmall,
              id: `re-try-${k}`,
              judge: (v) =>
                !Number.isInteger(v) || v < -9 || v > 9
                  ? { say: T.tryNo(v) }
                  : st.tried.includes(v)
                    ? { say: T.trySame(v) }
                    : true,
            },
            (v) => {
              st.tried.push(v);
              paint();
              if (k === 0) {
                ctx.say(T.tryOther, 'good');
                ctx.afterVoice(() => one(1), 300);
                return;
              }
              goals(1);
              ctx.say(T.enough);
              ctx.afterVoice(next, 500);
            },
          );
        one(0);
      }, 300);
    };

    // ── VIVRE 2: the ropes, then the cards gathered ──
    const tie = (next) => {
      st.mode = 'tie';
      paint();
      ctx.say(T.tie);
      showGesture(ctx, sh, T.tieQ, T.tieHow);
      st.onChange = () => {
        if (st.ropes.length < 4) return;
        st.onChange = null;
        st.mode = '';
        goals(2);
        paint();
        ctx.say(T.tieOk, 'good');
        ctx.afterVoice(next, 500);
      };
    };

    const sort = (next) => {
      st.mode = 'sort';
      paint();
      ctx.say(T.sort);
      showGesture(ctx, sh, T.sortQ, T.sortHow);
      st.onChange = () => {
        if (st.cards.some((c) => !c.pile)) return;
        st.onChange = null;
        st.mode = '';
        paint();
        const right = st.p + st.q;
        askNumber(
          ctx,
          sh,
          {
            q: T.sumQ,
            small: T.sumSmall,
            id: 're-sum',
            key: 'preuve',
            form: 'choose',
            ev: ['preuve', right],
            judge: (v) => (v === right ? true : { say: T.sumNo(v), family: v === st.p * st.q ? 'distrib' : null }),
          },
          () => {
            goals(3);
            st.proved = true;
            paint();
            ctx.say(T.proved, 'good');
            ctx.afterVoice(next, 800);
          },
        );
      };
    };

    // ── DIRE ──
    const dire = (next) => {
      sh.goals(null);
      ctx.say(T.dire);
      askChoice(ctx, sh, { q: T.direQ, id: 're-dire', list: S.dire, key: 'preuve', form: 'explain' }, () => {
        ctx.say(T.named, 'good');
        ctx.afterVoice(next, 700);
      });
    };

    /** A version (x + p)(x + q) laid out, its ropes tied and its cards in their baskets when `done`. */
    const lay = (p, q, done) => {
      Object.assign(st, { p, q, tried: [], proved: done, mode: '' });
      st.ropes = done ? ropesOf(p, q).map((r) => [r.from, r.to]) : [];
      st.cards = done ? ropesOf(p, q).map((r) => ({ a2: r.a2, a1: r.a1, a0: r.a0, pile: pileOf(r) })) : [];
      paint();
    };

    // ── PRÉVOIR: other versions; the number of x typed before the ropes fall ──
    const predict = (next) => {
      let k = 0;
      const deal = () => {
        const c = S.predict[k % S.predict.length];
        lay(c.p, c.q, false);
        const right = c.p + c.q;
        askNumber(
          ctx,
          sh,
          {
            q: T.predictQ(sumTex(c.p), sumTex(c.q)),
            small: T.predictSmall,
            id: `re-pred-${k}`,
            key: 'preuve',
            form: 'predict',
            ev: ['preuve', right],
            judge: (v) => {
              if (v === right) return true;
              ctx.later(() =>
                ctx.afterVoice(() => {
                  k += 1;
                  deal();
                }, 1200),
              );
              return { say: T.predMiss(v), next: true, family: v === c.p * c.q ? 'distrib' : 'sign' };
            },
          },
          () => {
            lay(c.p, c.q, true);
            ctx.sfx.whoosh?.();
            ctx.say(T.predOk(right), 'good');
            ctx.afterVoice(next, 900);
          },
        );
      };
      ctx.say(T.predict);
      ctx.afterVoice(deal, 300);
    };

    // ── VARIER: Tom forgets two ropes ──
    const tom = (next) => {
      lay(S.pair.p, S.pair.q, false);
      sc.set('front', personSvg(740, 690, { name: 'Tom', ...LOOK.Tom, s: 0.72 }));
      ctx.say(T.tom);
      ctx.afterVoice(() => {
        askChoice(ctx, sh, { q: T.tomQ, id: 're-tom', list: S.tom, key: 'preuve', form: 'decide' }, () => {
          lay(S.pair.p, S.pair.q, true);
          ctx.say(T.tomOk, 'good');
          ctx.afterVoice(() => {
            sc.set('front', '');
            next();
          }, 800);
        });
      }, 400);
    };

    // ── ÉCRIRE ──
    const ecrire = () => {
      sh.setDock();
      ctx.say(T.copy);
      ctx.copyAfterVoice(sh.view, S.copy, (first) => {
        if (first) ctx.learn.ok('preuve', 'write');
        ctx.windowOf('preuve', () => ctx.finish());
      });
    };

    paint();
    beats([tryTwo, tie, sort, dire, predict, tom, ecrire]).start();
  },
};
