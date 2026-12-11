/**
 * « La récolte du rucher » — place 4, « Le bureau » (P3: a tool for big numbers). The cooperative's computer: a
 * spreadsheet — B1 holds the number, column A the primes, column B the remainder (`=MOD(B$1;A3)` copied down). VIVRE: he
 * types 2 431 in B1, drags the fill handle down (a click on an empty cell of B fills down to it), clicks the first row
 * whose remainder is 0: the sheet divides, the quotient goes to B1 and the filled cells are computed again, as a real
 * sheet does (what he filled stays); again; 17 is prime: no 0 up to the square line. DIRE (what a remainder 0 says),
 * PRÉVOIR (the row of the first 0 for 3 553, typed; the column fills; a new lot after a miss), VARIER (the same work as
 * a program, step by step, on 4 641; Sacha read 3 127 to line 47 only), ÉCRIRE (a brevet copy with its table), the
 * window.
 */
import {
  DIVISORS,
  FX_AT,
  MOD_TEX,
  colAtX,
  firstZero,
  isPrime,
  officeSvg,
  productTex,
  programStep,
  programSvg,
  rowAt,
  sheetSvg,
  texN,
  txtN,
  who,
  zeroSvg,
} from '../field';
import { askChoice, askNumber, beats, clearVerdict, scene, showGesture, slide, tap } from './common';

/** How long the column takes per row when it fills by itself. */
const ROW_MS = 110;

export default {
  enter(ctx) {
    const T = ctx.story.talk.bureau;
    const S = ctx.place.set;
    const KEY = ctx.place.key;
    const sc = scene(ctx, { id: ctx.place.id, art: officeSvg() });
    const { sh } = sc;
    const st = {
      N: null, // the number in B1
      N0: null, // the lot the decomposition started from
      chain: [], // the divisors found, in order
      filled: 0, // how many rows of divisors hold their remainder
      lit: null, // a divisor whose row is lit
      mode: null, // 'work' (fill and pick) | null
      run: null, // the program's state
      formula: '',
      extra: '',
      slidAt: -Infinity, // when a fill gesture last ended (its own click is not a pick)
      onFill: null,
      onPick: null,
    };
    // what the walk reads (apps/web/e2e/honey-harvest.mjs)
    sh.view.hhState = () => ({
      N: st.N,
      filled: st.filled,
      chain: [...st.chain],
      mode: st.mode,
      run: st.run ? { d: st.run.d, N: st.run.N, factors: [...st.run.factors], done: Boolean(st.run.done) } : null,
    });

    const chainTex = () =>
      st.N0 === null || !st.chain.length
        ? ''
        : `$${texN(st.N0)} = ${productTex(st.chain)}${st.N > 1 ? ` \\times ${texN(st.N)}` : ''}$`;
    const paint = () => {
      let things = sheetSvg(st.N, {
        filled: st.filled,
        lit: st.lit,
        square: st.N !== null && st.N > 1,
        live: st.mode === 'work',
      });
      if (st.run) things += programSvg(st.run);
      things += who('Mme Castel', 760, 704) + zeroSvg(860, 706, 0.82);
      if (st.extra) things += who(st.extra, 640, 704);
      sc.set('things', things);
      sc.plate('formula', st.formula, 480, 30, 'hh-formula');
      sc.plate('fx', MOD_TEX, ...FX_AT, 'hh-fx');
    };

    // ── the fill handle: dragged down, or a click on an empty cell of B ──
    slide(ctx, sc, {
      live: (id) => id === 'fill' && st.mode === 'work' && st.N !== null,
      zone: (at) => {
        if (st.mode !== 'work' || colAtX(at[0]) !== 'B') return null;
        const k = rowAt(at[1]);
        return k !== null && k >= 3 && k - 3 >= st.filled ? 'fill' : null;
      },
      move: (id, at) => {
        const k = rowAt(at[1]);
        if (k === null || k < 3) return;
        const f = Math.min(DIVISORS.length, k - 2);
        if (f <= st.filled) return;
        st.filled = f;
        paint();
      },
      end: () => {
        // the click this gesture's release may dispatch is not a pick — only it: it comes in the same input, a few ms
        // after; a guard held for 120 ms also ate his NEXT click when it came quickly (the walk's, 2026-12-11), and a
        // gesture whose cell was redrawn under the pointer dispatches no click at all to clear a flag
        st.slidAt = ctx.now();
        st.onFill?.();
      },
    });
    // ── a row clicked: is its remainder the first 0? ──
    const pick = (d) => {
      if (st.mode !== 'work' || st.N === null) return;
      ctx.touch?.();
      clearVerdict(ctx);
      const i = DIVISORS.indexOf(d);
      if (i >= st.filled) {
        ctx.sfx.bad();
        ctx.say(T.pickEmpty, 'bad');
        return;
      }
      const rest = st.N % d;
      if (rest) {
        ctx.sfx.bad();
        ctx.say(T.pickNot(d, rest), 'bad');
        return;
      }
      if (firstZero(st.N, DIVISORS) !== d) {
        ctx.sfx.bad();
        ctx.say(T.pickLater(d), 'bad');
        ctx.learn.miss('ordre', {});
        return;
      }
      const q = st.N / d;
      st.chain.push(d);
      st.N = q;
      st.lit = null;
      st.formula = chainTex();
      ctx.sfx.good();
      ctx.say(T.divided(d, q), 'good');
      paint();
      st.onPick?.(d, q);
    };
    tap(ctx, sc, 'cell', (id) => {
      if (ctx.now() - st.slidAt < 40) return;
      const k = Number(id.slice(1));
      if (k >= 3) pick(DIVISORS[k - 3]);
    });

    const goals = (k) =>
      sh.goals(
        [
          { text: T.goalFill, done: k > 0 },
          { text: T.goalRead, done: k > 1 },
        ],
        ctx.place.name,
      );
    /** The dock while he works: fill down to the first 0, then click it. */
    const prompt = () => {
      const z = firstZero(st.N, DIVISORS);
      if (z !== null && DIVISORS.indexOf(z) < st.filled) showGesture(ctx, sh, T.pickQ, T.pickHow);
      else showGesture(ctx, sh, T.fillQ, T.fillHow);
    };
    /**
     * The prime left in B1, concluded by the button. The column is filled past its square line already: what he filled
     * stays, he has just clicked the row of 13, and 13 × 13 is more than 17 (`story.test.js` checks it on the lot).
     */
    const primeLeft = (done) => {
      const btn = ctx.button(T.primeBtn, 'bu-prime', 'k2-btn--go');
      const q = ctx.el(`<div class="hh-q k2-q"><p>${ctx.tex(T.primeQ)}</p></div>`);
      sh.setDock(q, btn);
      btn.onclick = () => {
        ctx.touch?.();
        btn.disabled = true;
        st.chain.push(st.N);
        st.N = 1;
        done();
      };
    };

    // ── VIVRE: 2 431 typed in B1, the column filled, the first 0 read — again on the quotient ──
    const live = (next) => {
      sh.goals(null);
      paint();
      ctx.say(T.hello);
      ctx.afterVoice(() => {
        goals(0);
        ctx.say(T.first);
        askNumber(
          ctx,
          sh,
          {
            q: T.b1Q,
            small: T.b1Small,
            id: 'bu-b1',
            judge: (v) => (v === S.n ? true : { say: T.b1No }),
          },
          () => {
            st.N = S.n;
            st.N0 = S.n;
            st.chain = [];
            st.mode = 'work';
            paint();
            prompt();
            let filledOnce = false;
            const finish = () => {
              st.mode = null;
              st.onFill = null;
              st.onPick = null;
              sh.setDock();
              st.formula = `$${texN(st.N0)} = ${productTex(st.chain)}$`;
              paint();
              goals(2);
              ctx.say(T.primeOk, 'good');
              ctx.afterVoice(next, 900);
            };
            st.onFill = () => {
              if (!filledOnce) {
                filledOnce = true;
                goals(1);
              }
              if (st.N > 1 && !isPrime(st.N)) prompt();
            };
            st.onPick = (d, q) => {
              if (q === 1) return finish();
              if (isPrime(q)) return primeLeft(finish);
              return prompt();
            };
          },
        );
      }, 300);
    };

    // ── DIRE: what a remainder 0 says ──
    const dire = (next) => {
      sh.goals(null);
      st.N = S.n;
      st.filled = DIVISORS.length;
      st.lit = 11;
      paint();
      ctx.say(T.dire);
      askChoice(ctx, sh, { q: T.direQ, id: 'bu-dire', list: S.zero, key: KEY, form: 'explain' }, () => {
        ctx.say(T.named, 'good');
        ctx.afterVoice(next, 700);
      });
    };

    // ── PRÉVOIR: the row of the first 0, typed; then the column fills by itself ──
    const fillTo = (rows) => {
      for (let i = 1; i <= rows; i += 1)
        ctx.later(() => {
          st.filled = i;
          paint();
        }, i * ROW_MS);
      return rows * ROW_MS;
    };
    const predict = (next) => {
      let k = 0;
      const lotNow = () => S.predict[k % S.predict.length];
      /** The lot k in B1, its column empty: nothing of the lot before. */
      const bring = () => {
        st.N = lotNow();
        st.N0 = null;
        st.filled = 0;
        st.lit = null;
        st.formula = '';
        paint();
      };
      const deal = () => {
        const c = lotNow();
        const right = firstZero(c, DIVISORS);
        bring();
        askNumber(
          ctx,
          sh,
          {
            q: T.predictQ(txtN(c)),
            small: T.predictSmall,
            id: `bu-pred-${k}`,
            key: KEY,
            form: 'predict',
            ev: [KEY, right],
            judge: (v) => {
              const ms = fillTo(DIVISORS.indexOf(right) + 1);
              ctx.later(() => {
                st.lit = right;
                paint();
              }, ms + 100);
              if (v === right) {
                ctx.later(() => ctx.afterVoice(next, 700), ms + 400);
                return true;
              }
              ctx.later(
                () =>
                  ctx.afterVoice(() => {
                    k += 1;
                    deal();
                  }, 900),
                ms + 400,
              );
              if (!DIVISORS.includes(v))
                return { say: T.predNoLine(v), next: true, family: isPrime(v) ? undefined : 'compose' };
              if (c % v === 0) return { say: T.predLate(v), next: true, family: 'ordre' };
              return { say: T.predNot(v), next: true };
            },
          },
          () => ctx.say(T.predOk, 'good'),
        );
      };
      bring();
      ctx.say(T.predict);
      ctx.afterVoice(deal, 300);
    };

    // ── VARIER: the same work as a program, step by step ──
    const program = (next) => {
      st.N = null;
      st.filled = 0;
      st.lit = null;
      st.formula = '';
      st.run = { d: 2, N: S.program, factors: [], line: 0 };
      paint();
      ctx.say(T.program);
      const q = ctx.el(`<div class="hh-q k2-q"><p>${ctx.tex(T.programQ)}</p></div>`);
      const step = ctx.button(T.stepBtn, 'bu-step');
      const all = ctx.button(T.runBtn, 'bu-run', 'k2-btn--go');
      let over = false;
      const end = () => {
        if (over) return;
        over = true;
        step.disabled = true;
        all.disabled = true;
        st.formula = `$${texN(S.program)} = ${productTex(st.run.factors)}$`;
        paint();
        ctx.say(T.programOk, 'good');
        ctx.afterVoice(() => {
          st.run = null;
          paint();
          next();
        }, 1200);
      };
      const one = () => {
        st.run = programStep(st.run);
        paint();
        if (st.run.done) end();
      };
      step.onclick = () => {
        ctx.touch?.();
        ctx.sfx.tap?.();
        one();
      };
      all.onclick = () => {
        ctx.touch?.();
        step.disabled = true;
        all.disabled = true;
        const go = () => {
          if (over) return;
          one();
          if (!over) ctx.later(go, 140);
        };
        go();
      };
      ctx.afterVoice(() => sh.setDock(q, step, all), 300);
    };

    // ── VARIER: Sacha read 3 127 to line 47 only ──
    const sacha = (next) => {
      const { n, read } = S.sachaSheet;
      st.N = n;
      st.N0 = n;
      st.chain = [];
      st.filled = DIVISORS.indexOf(read) + 1;
      st.lit = null;
      st.formula = ''; // not the line of the program's number
      st.extra = 'Sacha';
      paint();
      ctx.say(T.sacha);
      ctx.afterVoice(() => {
        askChoice(ctx, sh, { q: T.sachaQ, id: 'bu-sacha', list: S.sacha, key: KEY, form: 'decide' }, () => {
          ctx.say(T.sachaOk, 'good');
          ctx.afterVoice(() => {
            st.mode = 'work';
            paint();
            showGesture(ctx, sh, T.fill53Q, T.fillHow);
            st.onFill = () => prompt();
            st.onPick = () => {
              st.mode = null;
              st.onFill = null;
              st.onPick = null;
              sh.setDock();
              st.formula = `$${texN(n)} = ${productTex([...st.chain, st.N])}$`;
              paint();
              ctx.say(T.found53, 'good');
              ctx.afterVoice(() => {
                st.extra = '';
                paint();
                next();
              }, 900);
            };
          }, 600);
        });
      }, 400);
    };

    // ── ÉCRIRE ──
    const ecrire = () => {
      sh.setDock();
      ctx.say(T.copy);
      ctx.copyAfterVoice(sh.view, S.copy, (first) => {
        if (first) ctx.learn.ok(KEY, 'write');
        ctx.windowOf(KEY, () => ctx.finish());
      });
    };

    paint();
    beats([live, dire, predict, program, sacha, ecrire]).start();
  },
};
