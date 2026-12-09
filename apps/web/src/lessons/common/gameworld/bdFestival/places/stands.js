/**
 * « Le festival de la BD » — place C, « Les trois stands » (P3: k(a + b) with k NEGATIVE). Yesterday three neighbour
 * stands each lent Mme Garnier 2 cartons and 5 albums; today she gives it all back: the stand loses 3 times (2x + 5),
 * −3(2x + 5). VIVRE: he lays a COPY of the loan slip in each stand's basket (the slip stays on the table: copies);
 * every basket fills with the slip's pieces in RED — they leave. What the stand loses is TYPED: the x's with their
 * sign (−6), then the number with its sign (−15). Then the SHORT WAY: the factor's CHIP (−3) carried onto each term of
 * the board — each drop writes its product (−3 × 2x = −6x, −3 × (+5) = −15). DIRE (the factor multiplies every term,
 * sign included), PRÉVOIR (other products with a negative term: the number typed before the chip travels — a miss is
 * told by HIS number, a new product comes), VARIER (Hugo's −3x − 6), ÉCRIRE (a brevet copy), the window
 * `facteur-negatif`.
 */
import {
  CHIP_HOME,
  LOOK,
  SLIP_HOME,
  basketAt,
  basketSvg,
  boardSvg,
  chipSvg,
  exprTex,
  fr,
  personSvg,
  piecesOf,
  slipSvg,
  tentSvg,
  termAt,
  timesOf,
  zeroSvg,
} from '../field';
import { askChoice, askNumber, beats, carry, clearVerdict, scene } from './common';

/** « 2x + 5 » as the slip writes it. */
const slipLabel = ({ a, b }) => `${a === 1 ? '' : a}x ${b < 0 ? '−' : '+'} ${Math.abs(b)}`;
/** A product written as a plate: « −3 × 2x = −6x », « −3 × (+5) = −15 » (LaTeX). */
const productTex = (k, e, j) =>
  j === 0 ? `${k} \\times ${e.a}x = ${k * e.a}x` : `${k} \\times (${e.b > 0 ? '+' : ''}${e.b}) = ${k * e.b}`;

export default {
  enter(ctx) {
    const T = ctx.story.talk.stands;
    const S = ctx.place.set;
    const sc = scene(ctx, { id: ctx.place.id, art: tentSvg() });
    const { sh } = sc;
    const st = {
      mode: 'baskets', // 'baskets' | 'board'
      baskets: [false, false, false],
      slip: false, // the slip is out (copies)
      board: null, // { k, e, done: [j…] }
      chip: false,
    };
    // what the walk reads (apps/web/e2e/bd-festival.mjs)
    sh.view.bdState = () => ({
      mode: st.mode,
      baskets: st.baskets.filter(Boolean).length,
      board: st.board && { k: st.board.k, done: [...st.board.done] },
      chip: st.chip,
    });

    const paint = () => {
      let things = '';
      if (st.mode === 'baskets')
        things += [0, 1, 2]
          .map((i) =>
            basketSvg(i, {
              name: S.stands[i],
              full: st.baskets[i] ? piecesOf(-S.loan.a, -S.loan.b) : null,
            }),
          )
          .join('');
      if (st.board) things += boardSvg(st.board.k, st.board.e, st.board.done);
      things += personSvg(760, 650, { name: 'Mme Garnier', ...LOOK['Mme Garnier'], s: 0.8 });
      things += zeroSvg(880, 650);
      sc.set('things', things);
      let pieces = '';
      if (st.slip) pieces += slipSvg(...SLIP_HOME, slipLabel(S.loan), 'slip');
      if (st.chip && st.board) pieces += chipSvg(...CHIP_HOME, st.board.k, 'chip');
      sc.set('pieces', pieces);
    };
    const plates = () => {
      const b = st.board;
      for (const j of [0, 1]) {
        const [x] = termAt(j);
        sc.plate(`p${j}`, b && b.done.includes(j) ? `$${productTex(b.k, b.e, j)}$` : '', x, 330 + j * 56, 'bd-product');
      }
    };

    // ── the carry: a COPY of the slip into a basket; the chip onto a term ──
    let onChipDone = null;
    carry(ctx, sc, {
      radius: 120,
      copy: () => true,
      piece: (id) => {
        if (id === 'slip' && st.slip) return { at: SLIP_HOME, svg: (x, y) => slipSvg(x, y, slipLabel(S.loan)) };
        if (id === 'chip' && st.chip && st.board) return { at: CHIP_HOME, svg: (x, y) => chipSvg(x, y, st.board.k) };
        return null;
      },
      targets: (id) =>
        id === 'slip'
          ? [0, 1, 2].filter((i) => !st.baskets[i]).map((i) => ({ c: basketAt(i), i }))
          : [0, 1].filter((j) => !st.board.done.includes(j)).map((j) => ({ c: termAt(j), j })),
      drop: (id, slot) => {
        ctx.touch?.();
        clearVerdict(ctx);
        ctx.sfx.tap?.();
        if (id === 'slip') {
          st.baskets[slot.i] = true;
          if (st.baskets.every(Boolean)) st.slip = false;
          paint();
          if (!st.slip) ctx.later(() => onChipDone?.('baskets'), 400);
          return true;
        }
        st.board.done.push(slot.j);
        paint();
        plates();
        if (st.board.done.length === 2) {
          st.chip = false;
          paint();
          ctx.later(() => onChipDone?.('board'), 500);
        }
        return true;
      },
    });

    const goals = (k) =>
      sh.goals(
        [
          { text: T.goalBaskets, done: k > 0 },
          { text: T.goalBoard, done: k > 1 },
        ],
        'Les trois stands',
      );

    // ── VIVRE 1: three copies of the slip, the pieces leave in red ──
    const live = (next) => {
      sh.goals(null);
      st.slip = true;
      paint();
      ctx.say(T.hello);
      ctx.afterVoice(() => {
        goals(0);
        const card = ctx.el(
          `<div class="bd-q k2-q" data-bd-q><p>${ctx.tex(T.basketsQ)}</p><small>${ctx.tex(T.basketsHow)}</small></div>`,
        );
        sh.setDock(card);
        onChipDone = () => {
          onChipDone = null;
          ctx.say(T.basketsOk);
          ctx.afterVoice(() => {
            const lost = timesOf(S.k, S.loan);
            askNumber(
              ctx,
              sh,
              {
                q: T.xQ,
                small: T.xSmall,
                id: 'st-x',
                judge: (v) =>
                  v === lost.a ? true : { say: T.xNo(v), family: v === -lost.a ? 'sign' : v === S.k ? 'first' : null },
              },
              () =>
                askNumber(
                  ctx,
                  sh,
                  {
                    q: T.nQ,
                    small: T.nSmall,
                    id: 'st-n',
                    ev: ['facteur-negatif', lost.b],
                    judge: (v) =>
                      v === lost.b
                        ? true
                        : { say: T.nNo(v), family: v === S.loan.b ? 'first' : v === -lost.b ? 'sign' : null },
                  },
                  (_, first) => {
                    if (first) ctx.learn.ok('facteur-negatif', 'choose');
                    goals(1);
                    ctx.say(T.lostOk, 'good');
                    ctx.afterVoice(next, 700);
                  },
                ),
            );
          }, 300);
        };
        // a quick hand may have filled the three baskets while the sentence was said
        if (st.baskets.every(Boolean)) onChipDone();
      }, 300);
    };

    // ── VIVRE 2: the short way — the chip on each term ──
    const board = (next) => {
      st.mode = 'board';
      st.board = { k: S.k, e: S.loan, done: [] };
      st.chip = true;
      paint();
      plates();
      sh.setDock();
      ctx.say(T.board);
      ctx.afterVoice(() => {
        const card = ctx.el(
          `<div class="bd-q k2-q" data-bd-q><p>${ctx.tex(T.boardQ)}</p><small>${ctx.tex(T.boardHow)}</small></div>`,
        );
        sh.setDock(card);
        onChipDone = () => {
          onChipDone = null;
          goals(2);
          sc.plate('all', `$${S.k}(${exprTex(S.loan)}) = ${exprTex(timesOf(S.k, S.loan))}$`, 430, 462, 'bd-result');
          ctx.say(T.boardOk, 'good');
          ctx.afterVoice(next, 900);
        };
        // a quick hand may have carried the chip onto both terms while the sentence was said
        if (st.board.done.length === 2) onChipDone();
      }, 300);
    };

    // ── DIRE ──
    const dire = (next) => {
      sh.goals(null);
      sc.plate('all', '');
      ctx.say(T.dire);
      askChoice(ctx, sh, { q: T.direQ, id: 'st-dire', list: S.dire, key: 'facteur-negatif', form: 'explain' }, () => {
        ctx.say(T.named, 'good');
        ctx.afterVoice(next, 700);
      });
    };

    // ── PRÉVOIR: other products; the number announced before the chip travels ──
    const predict = (next) => {
      let k = 0;
      const ask = () => {
        const c = S.predict[k % S.predict.length];
        st.board = { k: c.k, e: c.e, done: [] };
        st.chip = false;
        paint();
        plates();
        const right = c.k * c.e.b;
        askNumber(
          ctx,
          sh,
          {
            q: T.predictQ(`${fr(c.k)}(${slipLabel(c.e)})`),
            small: T.predictSmall,
            id: `st-pred-${k}`,
            key: 'facteur-negatif',
            form: 'predict',
            ev: ['facteur-negatif', right],
            judge: (v) => {
              if (v === right) return true;
              // the next case waits for the end of HIS miss, said by the kit right after this verdict
              ctx.later(() =>
                ctx.afterVoice(() => {
                  k += 1;
                  ask();
                }, 1200),
              );
              return { say: T.predMiss(v), next: true, family: v === -right ? 'sign' : null };
            },
          },
          () => {
            st.board.done = [0, 1];
            paint();
            plates();
            ctx.say(T.predOk(right), 'good');
            ctx.afterVoice(next, 900);
          },
        );
      };
      ctx.say(T.predict);
      ctx.afterVoice(ask, 300);
    };

    // ── VARIER: Hugo's −3x − 6 ──
    const hugo = (next) => {
      st.board = null;
      paint();
      plates();
      sc.set('front', personSvg(560, 650, { name: 'Hugo', ...LOOK.Hugo, s: 0.78 }));
      ctx.say(T.hugo);
      ctx.afterVoice(() => {
        askChoice(
          ctx,
          sh,
          { q: T.hugoQ, id: 'st-hugo', list: S.hugoWhy, key: 'facteur-negatif', form: 'decide' },
          () => {
            ctx.say(T.hugoOk, 'good');
            ctx.afterVoice(() => {
              sc.set('front', '');
              next();
            }, 800);
          },
        );
      }, 400);
    };

    const ecrire = () => {
      sh.setDock();
      ctx.say(T.copy);
      ctx.copyAfterVoice(sh.view, S.copy, (first) => {
        if (first) ctx.learn.ok('facteur-negatif', 'write');
        ctx.windowOf('facteur-negatif', () => ctx.finish());
      });
    };

    paint();
    beats([live, board, dire, predict, hugo, ecrire]).start();
  },
};
