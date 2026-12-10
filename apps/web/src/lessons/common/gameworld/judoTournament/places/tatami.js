/**
 * « Le tournoi de judo » — place A, « Le tatami » (P1: the product of a sum by a difference). The square tatami of
 * side x is in the jury's way: 3 m shorter on the right, 3 m longer at the bottom. VIVRE: he CARRIES the strip of 3
 * from the right side under the tatami — it turns and lies flat as it goes down; it is x long under a tatami now
 * x − 3 wide: a square of 3 by 3 STICKS OUT. He carries that square onto the trolley. He TYPES the mats that left
 * (9), then chooses the area of the rectangle. DIRE ((a + b)(a − b) = a² − b²), PRÉVOIR (other strips: the mats that
 * go back, typed before the strip moves; a new tatami after a miss), the big tatami of side 2x (4 squares x²), VARIER
 * (Hugo's x² − 6), ÉCRIRE (a brevet copy), the window `somme-difference`.
 */
import {
  LOOK,
  blocksSvg,
  diffOf,
  TROLLEY_DROP,
  gymSvg,
  isFlat,
  jurySvg,
  loadSvg,
  overAt,
  overSvg,
  personSvg,
  polyTex,
  stripHome,
  stripSlot,
  stripSvg,
  swapSvg,
  trolleySvg,
  zeroSvg,
} from '../field';
import { askChoice, askNumber, beats, carry, clearVerdict, scene, showGesture } from './common';

export default {
  enter(ctx) {
    const T = ctx.story.talk.tatami;
    const S = ctx.place.set;
    const sc = scene(ctx, { id: ctx.place.id, art: gymSvg() });
    const { sh } = sc;
    const st = {
      b: S.swap.b,
      k: 1, // the tatami's side is k·x
      strip: false, // the strip answers the hand
      moved: false, // the strip lies under the tatami
      over: false, // the square that sticks out answers the hand
      gone: false, // the square is on the trolley
      known: false, // the result is written on the formula line
      onMoved: null,
      onGone: null,
    };
    // what the walk reads (apps/web/e2e/judo-tournament.mjs)
    sh.view.jdState = () => ({ b: st.b, k: st.k, strip: st.strip, moved: st.moved, over: st.over, gone: st.gone });

    const side = () => (st.k === 1 ? 'x' : `${st.k}x`);
    const paint = () => {
      const b = st.b;
      let things = jurySvg();
      things += swapSvg({ b, moved: st.moved, gone: true, side: side(), blocks: st.k });
      things += trolleySvg(st.gone ? loadSvg(b) : '');
      things += personSvg(610, 664, { name: 'Mme Marchand', ...LOOK['Mme Marchand'], s: 0.8 });
      things += zeroSvg(70, 690, 0.95);
      sc.set('things', things);
      let pieces = '';
      if (!st.moved) pieces += stripSvg(...stripHome(b), b, false, st.strip ? 'strip' : '');
      if (!st.moved && st.k === 2) pieces += blocksSvg();
      if (st.moved && !st.gone) pieces += overSvg(...overAt(b), b, st.over ? 'over' : '');
      sc.set('pieces', pieces);
      const kx = st.k === 1 ? 'x' : `${st.k}x`;
      const formula = !st.moved
        ? `$${kx} \\times ${kx}$`
        : st.known
          ? `$(${kx} + ${b})(${kx} - ${b}) = ${polyTex(diffOf(b, st.k))}$`
          : `$(${kx} + ${b})(${kx} - ${b})$`;
      sc.plate('formula', formula, 480, 26, 'jd-formula');
    };

    // ── the carry: the strip under the tatami (it turns), the square that sticks out onto the trolley ──
    carry(ctx, sc, {
      radius: 150,
      piece: (id) => {
        if (id === 'strip' && st.strip && !st.moved)
          return { at: stripHome(st.b), svg: (x, y) => stripSvg(x, y, st.b, isFlat(y)) };
        if (id === 'over' && st.over && !st.gone) return { at: overAt(st.b), svg: (x, y) => overSvg(x, y, st.b) };
        return null;
      },
      targets: (id) => (id === 'strip' ? [{ c: stripSlot(st.b) }] : [{ c: TROLLEY_DROP }]),
      drop: (id) => {
        ctx.touch?.();
        clearVerdict(ctx);
        ctx.sfx.tap?.();
        if (id === 'strip') {
          st.moved = true;
          st.strip = false;
          paint();
          ctx.later(() => st.onMoved?.(), 350);
          return true;
        }
        st.gone = true;
        st.over = false;
        paint();
        ctx.later(() => st.onGone?.(), 350);
        return true;
      },
    });

    const goals = (k) =>
      sh.goals(
        [
          { text: T.goalMove, done: k > 0 },
          { text: T.goalBack, done: k > 1 },
          { text: T.goalRead, done: k > 2 },
        ],
        'Le tatami',
      );

    // ── VIVRE: the strip changes side, the square that sticks out goes back ──
    const live = (next) => {
      sh.goals(null);
      ctx.say(T.hello);
      ctx.afterVoice(() => {
        goals(0);
        st.strip = true;
        paint();
        ctx.say(T.move);
        showGesture(ctx, sh, T.moveQ, T.moveHow);
        st.onMoved = () => {
          st.onMoved = null;
          goals(1);
          st.over = true;
          paint();
          ctx.say(T.over);
          showGesture(ctx, sh, T.backQ, T.backHow);
          st.onGone = () => {
            st.onGone = null;
            goals(2);
            ctx.say(T.backOk, 'good');
            ctx.afterVoice(next, 600);
          };
        };
      }, 300);
    };

    // ── the mats that left, typed; the rectangle's area, chosen ──
    const read = (next) => {
      const right = st.b * st.b;
      askNumber(
        ctx,
        sh,
        {
          q: T.countQ,
          small: T.countSmall,
          id: 'ta-count',
          ev: ['somme-difference', right],
          judge: (v) => (v === right ? true : { say: T.countNo(v), family: v === 2 * st.b ? 'double' : null }),
        },
        () =>
          askChoice(
            ctx,
            sh,
            { q: T.areaQ, id: 'ta-area', list: S.area, key: 'somme-difference', form: 'choose' },
            () => {
              goals(3);
              st.known = true;
              paint();
              ctx.say(T.readOk, 'good');
              ctx.afterVoice(next, 700);
            },
          ),
      );
    };

    // ── DIRE ──
    const dire = (next) => {
      sh.goals(null);
      ctx.say(T.dire);
      askChoice(ctx, sh, { q: T.direQ, id: 'ta-dire', list: S.dire, key: 'somme-difference', form: 'explain' }, () => {
        ctx.say(T.named, 'good');
        ctx.afterVoice(next, 700);
      });
    };

    // ── PRÉVOIR: other strips; the mats that go back typed BEFORE the strip moves ──
    const predict = (next) => {
      let k = 0;
      const deal = () => {
        const c = S.predict[k % S.predict.length];
        const right = c.b * c.b;
        Object.assign(st, { b: c.b, moved: false, gone: false, strip: false, over: false, known: false });
        paint();
        askNumber(
          ctx,
          sh,
          {
            q: T.predictQ(c.b),
            small: T.predictSmall,
            id: `ta-pred-${k}`,
            key: 'somme-difference',
            form: 'predict',
            ev: ['somme-difference', right],
            judge: (v) => {
              if (v === right) return true;
              ctx.later(() =>
                ctx.afterVoice(() => {
                  k += 1;
                  deal();
                }, 1200),
              );
              return { say: T.predMiss(v), next: true, family: v === 2 * c.b ? 'double' : null };
            },
          },
          () => {
            Object.assign(st, { moved: true, gone: true, known: true });
            paint();
            ctx.say(T.predOk(right), 'good');
            ctx.afterVoice(next, 900);
          },
        );
      };
      ctx.say(T.predict);
      ctx.afterVoice(deal, 300);
    };

    // ── the big tatami of side 2x: 4 squares x², the same square of 9 leaves ──
    const big = (next) => {
      Object.assign(st, { b: S.big.b, k: S.big.k, moved: false, gone: false, strip: false, known: false });
      paint();
      ctx.say(T.big);
      ctx.afterVoice(() => {
        const right = S.big.k * S.big.k;
        askNumber(
          ctx,
          sh,
          {
            q: T.bigQ,
            small: T.bigSmall,
            id: 'ta-big',
            key: 'somme-difference',
            form: 'vary',
            judge: (v) => (v === right ? true : { say: T.bigNo(v), family: v === S.big.k ? 'double' : null }),
          },
          () => {
            Object.assign(st, { moved: true, gone: true, known: true });
            paint();
            ctx.say(T.bigOk, 'good');
            ctx.afterVoice(next, 800);
          },
        );
      }, 300);
    };

    // ── VARIER: Hugo's x² − 6 ──
    const hugo = (next) => {
      Object.assign(st, { b: S.swap.b, k: 1, moved: true, gone: true, known: false });
      paint();
      sc.set('front', personSvg(720, 664, { name: 'Hugo', ...LOOK.Hugo, s: 0.78 }));
      ctx.say(T.hugo);
      ctx.afterVoice(() => {
        askChoice(
          ctx,
          sh,
          { q: T.hugoQ, id: 'ta-hugo', list: S.hugoWhy, key: 'somme-difference', form: 'decide' },
          () => {
            st.known = true;
            paint();
            ctx.say(T.hugoOk, 'good');
            ctx.afterVoice(() => {
              sc.set('front', '');
              next();
            }, 800);
          },
        );
      }, 400);
    };

    // ── ÉCRIRE ──
    const ecrire = () => {
      sh.setDock();
      ctx.say(T.copy);
      ctx.copyAfterVoice(sh.view, S.copy, (first) => {
        if (first) ctx.learn.ok('somme-difference', 'write');
        ctx.windowOf('somme-difference', () => ctx.finish());
      });
    };

    paint();
    beats([live, read, dire, predict, big, hugo, ecrire]).start();
  },
};
