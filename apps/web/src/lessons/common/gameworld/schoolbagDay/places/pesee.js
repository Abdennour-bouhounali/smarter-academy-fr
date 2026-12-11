/**
 * « La pesée des cartables » — place A, « La pesée » (P1: reading an histogram). The hall of his collège: Maëlle
 * weighs the bags of 3e B on a sliding-weight scale whose beam lies under the axis of masses. VIVRE: each bag weighed
 * gives a TOKEN he CARRIES above its column (a click on a column drops it there) — a column per band of 1 kg; a mass on
 * a bound stops under a LINE of the board (6 kg: which side?); the fourteen other tokens fall alone. He TYPES the
 * height of a column (its count), then the number of bags. DIRE (a band starts at its first number and stops before
 * the next; a height counts bags), PRÉVOIR (three grey tokens of 3e C: the height of ONE column announced — the dashed
 * lid he drags or types — BEFORE they fall; other pupils after a miss), VARIER (a smudged token: at least how many
 * kg; 4,96 kg; Hugo reads the axis for a height), ÉCRIRE (a brevet copy), the window `classes`. The words « classe »,
 * « borne », « histogramme » are born in that window: here it is « colonne » and « tranche ».
 */
import { fr } from '../../kit2d/num';
import {
  BOARD,
  TOKEN_HOME,
  barsSvg,
  boardOf,
  cellSvg,
  classOf,
  colAt,
  colSlots,
  colsSvg,
  guideSvg,
  hallSvg,
  kg,
  kg1,
  lidAt,
  lidSvg,
  litSvg,
  loOf,
  misfit,
  scaleSvg,
  sumOf,
  who,
  zeroSvg,
} from '../field';
import { askChoice, askNumber, beats, carry, clearVerdict, linkLid, scene, showGesture, slide, tap } from './common';

const G = boardOf(BOARD.pesee);

export default {
  enter(ctx) {
    const T = ctx.story.talk.pesee;
    const S = ctx.place.set;
    const A = S.axis;
    const sc = scene(ctx, { id: ctx.place.id, art: hallSvg() + G.svg });
    const { sh } = sc;
    const st = {
      cols: Array.from({ length: A.count }, () => []), // each column's tokens from the bottom: { t, grey }
      now: null, // the mass being weighed (tenths): its token waits on the tray
      at: null, // where the scale's weight stands (tenths)
      screen: '', // what the scale's screen prints when no bag hangs
      guide: null, // a dashed line through the board at a mass on a bound
      lit: null, // the column a question is about (its left bound)
      lid: null, // { lo, h, live }: the height he announces, where he set it
      line: null, // { lo, h }: the number he typed for a column, drawn on it
      wait: [], // the grey tokens of a try, on the tray
      mark: null, // a token shown (its mass)
      smudge: null, // a token whose label is smudged: [column, row]
      fresh: '', // the token that has just fallen
      formula: '',
      hugo: false,
      dropped: false, // a carry has just ended (its click is not a second drop)
      onPlaced: null,
      onLid: null,
    };
    // what the walk reads (apps/web/e2e/schoolbag-day.mjs)
    sh.view.sbState = () => ({
      now: st.now,
      counts: st.cols.map((c) => c.length),
      lid: st.lid ? { lo: st.lid.lo, h: st.lid.h } : null,
      wait: [...st.wait],
    });

    const paint = () => {
      let things = st.now !== null ? colsSvg(G, A) : '';
      if (st.lit !== null) things += litSvg(G, st.lit);
      things += barsSvg(
        G,
        A,
        st.cols.map((col, i) =>
          col.map((c, j) => ({
            label: st.smudge?.[0] === i && st.smudge[1] === j ? '?' : kg1(c.t),
            cls: `is-token${c.grey ? ' is-grey' : ''}${c.t === st.mark ? ' is-mark' : ''}${st.fresh === `${i}-${j}` ? ' is-new' : ''}${st.smudge?.[0] === i && st.smudge[1] === j ? ' is-smudge' : ''}`,
          })),
        ),
      );
      if (st.guide !== null) things += guideSvg(G, st.guide);
      if (st.line) things += lidSvg(G, st.line.lo, st.line.h, 'is-typed');
      if (st.lid) things += lidSvg(G, st.lid.lo, st.lid.h, st.lid.live ? 'is-live' : '');
      things += scaleSvg(G, {
        at: st.at,
        bag: st.now !== null,
        screen: st.now !== null ? `${kg1(st.now)} kg` : st.screen,
      });
      things += st.wait
        .map((t, k) =>
          cellSvg(TOKEN_HOME[0] + (k - (st.wait.length - 1) / 2) * 56, TOKEN_HOME[1], G.unit, {
            label: kg1(t),
            cls: 'is-token is-grey',
          }),
        )
        .join('');
      if (st.hugo) things += who('Hugo', 52, 700, 0.78);
      things += who('Maëlle', 150, 700, 0.85) + zeroSvg(258, 704, 0.95);
      sc.set('things', things);
      sc.set(
        'pieces',
        st.now === null
          ? ''
          : cellSvg(TOKEN_HOME[0], TOKEN_HOME[1], G.unit, { label: kg1(st.now), cls: 'is-token', piece: 'token' }),
      );
      sc.plate('formula', st.formula, 480, 26, 'sb-formula');
      sc.plate('rule', T.rule, 196, 163, 'sb-rule');
    };
    /** The scale's weight SLIDES to a mass (the node is moved, then the state: the next paint keeps it there). */
    const slideWeight = (t) => {
      st.at = t;
      const node = sc.$('.sb-scale__weight');
      if (node) node.style.transform = `translateX(${G.px((t ?? 0) / 10) - G.gx}px)`;
    };

    // ── the token dropped on a column: it stays where its mass belongs, else the column says why not ──
    const drop = (i) => {
      const t = st.now;
      if (t === null) return false;
      ctx.touch?.();
      clearVerdict(ctx);
      const lo = loOf(A, i);
      const why = misfit(A, t, i);
      if (why) {
        ctx.sfx.bad();
        ctx.say(
          why === 'pile' ? T.stops(kg(t), lo + 1) : why === 'low' ? T.lighter(kg(t), lo) : T.heavier(kg(t), lo + 1),
          'bad',
        );
        ctx.learn.miss(why === 'pile' ? 'droite' : undefined, {});
        return false;
      }
      st.cols[i].push({ t });
      st.fresh = `${i}-${st.cols[i].length - 1}`;
      st.now = null;
      st.guide = null;
      st.formula = `$${lo} \\leqslant ${kg1(t).replace(',', '{,}')} < ${lo + 1}$`;
      paint();
      slideWeight(t);
      ctx.sfx.tap?.();
      ctx.later(() => st.onPlaced?.(), 650);
      return true;
    };
    carry(ctx, sc, {
      radius: 120,
      piece: (id) =>
        id === 'token' && st.now !== null
          ? {
              at: TOKEN_HOME,
              svg: (x, y) => cellSvg(x, y, G.unit, { label: kg1(st.now), cls: 'is-token is-lifted' }),
            }
          : null,
      targets: () => colSlots(G, A),
      drop: (id, slot) => {
        st.dropped = true;
        ctx.later(() => {
          st.dropped = false;
        }, 80);
        return drop(slot.col);
      },
    });
    tap(ctx, sc, 'col', (i) => {
      if (!st.dropped) drop(Number(i));
    });
    // the dashed lid: dragged by its handle, or set by a click in its column; it writes his number in the field
    slide(ctx, sc, {
      live: (id) => id === 'lid' && Boolean(st.lid?.live),
      zone: (at) => (st.lid?.live && colAt(G, A, at) === st.lid.lo - A.start ? 'lid' : null),
      move: (id, at) => {
        const h = lidAt(G, at[1]);
        if (h === st.lid.h) return;
        st.lid.h = h;
        paint();
        st.onLid?.(h);
      },
    });

    const goals = (k) =>
      sh.goals(
        [
          { text: T.goalSort, done: k > 0 },
          { text: T.goalRead, done: k > 1 },
        ],
        ctx.place.name,
      );
    /** Tokens that fall ALONE, one after the other, each in the column of its mass. */
    const fall = (list, grey, done) => {
      let k = 0;
      const one = () => {
        if (k >= list.length) {
          st.fresh = '';
          done();
          return;
        }
        const t = list[k];
        k += 1;
        const i = classOf(A, t);
        st.cols[i].push({ t, grey });
        st.fresh = `${i}-${st.cols[i].length - 1}`;
        paint();
        ctx.sfx.tap?.();
        ctx.later(one, 190);
      };
      one();
    };

    // ── VIVRE: his six tokens, one bag after the other; then the fourteen others fall alone ──
    const live = (next) => {
      sh.goals(null);
      ctx.say(T.hello);
      const weigh = (k) => {
        if (k >= S.mine.length) {
          sh.setDock();
          st.formula = '';
          ctx.say(T.others);
          ctx.afterVoice(
            () =>
              fall(S.others, false, () => {
                goals(1);
                paint();
                ctx.say(T.touch);
                ctx.afterVoice(next, 700);
              }),
            300,
          );
          return;
        }
        const t = S.mine[k];
        const bound = t % 10 === 0;
        st.now = t;
        paint();
        // the scale WEIGHS the bag: its weight slides under the mass, on the board's own axis. Between two lines the
        // column is above it; ON a line (a bound) the weight tells nothing — which of the two columns is the question
        slideWeight(t);
        if (bound) {
          ctx.later(() => {
            if (st.now !== t) return;
            st.guide = t;
            paint();
          }, 450);
          if (k === S.mine.findIndex((m) => m % 10 === 0)) ctx.say(T.bound);
        }
        showGesture(ctx, sh, T.tokenQ(kg(t)), T.tokenHow);
        st.onPlaced = () => {
          st.onPlaced = null;
          weigh(k + 1);
        };
      };
      ctx.afterVoice(() => {
        goals(0);
        ctx.say(T.first);
        weigh(0);
      }, 300);
    };

    // ── the height of one column, typed (his number is drawn as a line on it); then all the bags ──
    const read = (next) => {
      const lo = S.read;
      const right = st.cols[lo - A.start].length;
      const total = sumOf(st.cols.map((c) => c.length));
      const tallest = Math.max(...st.cols.map((c) => c.length));
      st.lit = lo;
      st.formula = '';
      paint();
      askNumber(
        ctx,
        sh,
        {
          q: T.countQ,
          small: T.countSmall,
          id: 'pe-count',
          key: 'classes',
          form: 'read',
          ev: ['classes', right],
          judge: (v) => {
            st.line = Number.isInteger(v) && v >= 0 && v <= G.yMax ? { lo, h: v } : null;
            paint();
            if (v === right) return true;
            return v === lo || v === lo + 1 ? { say: T.countAxis(v), family: 'valeur' } : { say: T.countNo };
          },
        },
        () => {
          ctx.say(T.countOk, 'good');
          ctx.afterVoice(() => {
            st.lit = null;
            st.line = null;
            paint();
            askNumber(
              ctx,
              sh,
              {
                q: T.totalQ,
                small: T.totalSmall,
                id: 'pe-total',
                judge: (v) => {
                  if (v === total) return true;
                  if (v === tallest) return { say: T.totalOne, family: 'oubli' };
                  return v < total
                    ? { say: T.totalLow(fr(v)), family: 'oubli' }
                    : { say: T.totalHigh(fr(v)), family: 'deux-fois' };
                },
              },
              () => {
                goals(2);
                ctx.say(T.totalOk, 'good');
                ctx.afterVoice(next, 700);
              },
            );
          }, 500);
        },
      );
    };

    // ── DIRE: why 6 kg is in the column from 6 to 7; what a height is ──
    const dire = (next) => {
      sh.goals(null);
      st.mark = 10 * S.read;
      st.guide = 10 * S.read;
      paint();
      slideWeight(10 * S.read);
      ctx.say(T.dire);
      askChoice(ctx, sh, { q: T.dire1Q, id: 'pe-dire1', list: S.why6, key: 'classes', form: 'explain' }, () => {
        ctx.say(T.named1, 'good');
        ctx.afterVoice(() => {
          st.mark = null;
          st.guide = null;
          paint();
          askChoice(ctx, sh, { q: T.dire2Q, id: 'pe-dire2', list: S.height, key: 'classes', form: 'explain' }, () => {
            ctx.say(T.named2, 'good');
            ctx.afterVoice(next, 700);
          });
        }, 500);
      });
    };

    // ── PRÉVOIR: three grey tokens of 3e C; the height of ONE column announced BEFORE they fall ──
    const predict = (next) => {
      let k = 0;
      const clear = () => {
        st.cols = st.cols.map((col) => col.filter((c) => !c.grey));
      };
      const deal = () => {
        const c = S.predict[k % S.predict.length];
        const i = c.col - A.start;
        clear();
        const right = st.cols[i].length + c.masses.filter((t) => classOf(A, t) === i).length;
        st.wait = [...c.masses];
        st.lit = c.col;
        st.lid = { lo: c.col, h: st.cols[i].length, live: true };
        st.at = null;
        paint();
        const asked = askNumber(
          ctx,
          sh,
          {
            q: T.predictQ(c.col),
            small: T.lidHow,
            id: `pe-pred-${k}`,
            key: 'classes',
            form: 'predict',
            ev: ['classes', right],
            judge: (v) => {
              // HIS lid stays where he set it; the tokens fall and say what the column really is
              st.lid.live = false;
              st.onLid = null;
              if (Number.isInteger(v) && v >= 0 && v <= G.yMax) st.lid.h = v;
              st.wait = [];
              fall(c.masses, true, () => {});
              if (v === right) return true;
              ctx.later(() =>
                ctx.afterVoice(() => {
                  k += 1;
                  deal();
                }, 1800),
              );
              return {
                say: v > right ? T.predBig(fr(v), c.col) : T.predSmall(fr(v)),
                next: true,
                family: v > right ? 'deux-fois' : 'oubli',
              };
            },
          },
          () => {
            ctx.say(T.predOk, 'good');
            ctx.afterVoice(why, 900);
          },
        );
        st.onLid = linkLid(ctx, asked, () => st.lid, G.yMax, paint);
      };
      const why = () =>
        askChoice(ctx, sh, { q: T.whyQ, id: 'pe-why', list: S.predWhy, key: 'classes', form: 'explain' }, () => {
          ctx.say(T.back);
          clear();
          st.lid = null;
          st.lit = null;
          paint();
          ctx.afterVoice(next, 700);
        });
      ctx.say(T.predict);
      ctx.afterVoice(deal, 300);
    };

    // ── VARIER: a smudged token — at least how many kg ──
    const reverse = (next) => {
      const lo = S.reverse;
      const i = lo - A.start;
      st.smudge = [i, st.cols[i].length - 1];
      st.lit = lo;
      paint();
      ctx.say(T.reverse);
      askNumber(
        ctx,
        sh,
        {
          q: T.reverseQ,
          small: T.reverseSmall,
          unit: 'kg',
          id: 'pe-reverse',
          key: 'classes',
          form: 'reverse',
          judge: (v) => {
            if (v === lo) return true;
            if (v === st.cols[i].length) return { say: T.reverseHeight, family: 'valeur' };
            return v > lo && v < lo + 1
              ? { say: T.reverseInside(fr(v)), family: 'gauche' }
              : { say: T.reverseOther(fr(v)), family: v === lo + 1 ? 'droite' : undefined };
          },
        },
        () => {
          ctx.say(T.reverseOk, 'good');
          ctx.afterVoice(() => {
            st.smudge = null;
            st.lit = null;
            paint();
            next();
          }, 700);
        },
      );
    };

    // ── VARIER: the precise scale prints 4,96 kg for the token of 4,9 ──
    const trap = (next) => {
      st.mark = 49;
      st.screen = '4,96 kg';
      paint();
      slideWeight(49.6);
      ctx.say(T.trap);
      askChoice(ctx, sh, { q: T.trapQ, id: 'pe-trap', list: S.trap, key: 'classes', form: 'decide' }, () => {
        ctx.say(T.trapOk, 'good');
        ctx.afterVoice(() => {
          st.mark = null;
          st.screen = '';
          paint();
          next();
        }, 700);
      });
    };

    // ── VARIER: Hugo reads a number of the axis for a height ──
    const hugo = (next) => {
      st.hugo = true;
      st.lit = S.hugo.col;
      st.at = null;
      paint();
      ctx.say(T.hugo);
      ctx.afterVoice(() => {
        askChoice(ctx, sh, { q: T.hugoQ, id: 'pe-hugo', list: S.hugoWhy, key: 'classes', form: 'decide' }, () => {
          ctx.say(T.hugoOk, 'good');
          ctx.afterVoice(() => {
            st.hugo = false;
            st.lit = null;
            paint();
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
        if (first) ctx.learn.ok('classes', 'write');
        ctx.windowOf('classes', () => ctx.finish());
      });
    };

    paint();
    beats([live, read, dire, predict, reverse, trap, hugo, ecrire]).start();
  },
};
