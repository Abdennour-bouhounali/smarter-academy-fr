/**
 * « La recyclerie du quartier » — place 3, « Le mur à vélos » (P3: check a solution, answer the question asked). The
 * warehouse's back wall: TWO wall racks side by side that always have the same number of rows, one handle between them
 * (a notch a row, 1 to 8; the number can be typed). Each rack is one way of hanging the same heap of bikes: n per row
 * and what is left on the floor, m per row and the hooks left empty. VIVRE: Nora's 5 rows — each member typed before
 * the filling (35 and 33: not the same bikes), Sami's 6 (41 and 41); « 6 quoi ? » — 41 vélos. DIRE, PRÉVOIR (helmets on
 * patères: a candidate judged by eye, both members typed, the boards filled; the true count tested; a new entrance after
 * a miss), VARIER (the reverse 9n + 2 = 47; the trap 3,5 rows; Enzo's one member), ÉCRIRE, the window.
 */
import { HANDLE_X, ROW0, fillOf, rackSvg, rowHandleSvg, rowY, rowsAt, warehouseSvg, who, zeroSvg } from '../field';
import { askChoice, askEstimate, askNumber, beats, clearVerdict, formulaLines, scene, slide } from './common';

const STEP = 900;
const TIMES = (a, n, b) => `${a} \\times ${n} ${b < 0 ? '-' : '+'} ${Math.abs(b)}`;

export default {
  enter(ctx) {
    const T = ctx.story.talk.velos;
    const S = ctx.place.set;
    const KEY = ctx.place.key;
    const sc = scene(ctx, { id: ctx.place.id, art: warehouseSvg(640) });
    const { sh } = sc;
    const st = {
      n: 1,
      hooks: S.hooks,
      thing: 'bike',
      ways: null, // { l: [per, rest], r: [per, rest] } — the two ways of the case
      filled: false,
      single: false,
      titles: { l: 'Première façon', r: 'Deuxième façon' },
      mode: null, // 'rows' | null
      onRows: null,
      lines: [],
      plan: '',
      beat: '',
      asked: 0,
    };
    const hooksOf = (side) => (typeof st.hooks === 'object' ? st.hooks[side] : st.hooks);
    const fillOfSide = (side) => (st.ways?.[side] && st.filled ? fillOf(st.n, hooksOf(side), ...st.ways[side]) : null);
    // what the walk reads (apps/web/e2e/reuse-workshop.mjs)
    sh.view.rwState = () => ({
      beat: st.beat,
      mode: st.mode,
      n: st.n,
      filled: st.filled,
      totals: ['l', 'r'].map((s) => fillOfSide(s)?.total ?? null),
      lines: [...st.lines],
    });

    const paint = () => {
      let things = who('Yanis', 452, 706, 0.6) + zeroSvg(516, 708, 0.76);
      for (const side of st.single ? ['l'] : ['l', 'r']) {
        const fill = fillOfSide(side);
        const word = st.thing === 'bike' ? 'vélos' : 'casques';
        things += rackSvg(side, st.n, hooksOf(side), fill, {
          title: `${st.titles[side]}${fill ? ` : ${fill.total} ${word}` : ''}`,
          thing: st.thing,
        });
      }
      sc.set('things', things);
      sc.set('pieces', rowHandleSvg(st.n, st.mode === 'rows'));
      sc.plate('plan', st.plan, 480, 82, 'rw-plan');
      formulaLines(sc, st.lines);
    };
    const setRows = (n) => {
      if (n === st.n) return;
      st.n = n;
      ctx.sfx.tap?.();
      paint();
    };
    slide(ctx, sc, {
      live: (id) => id === 'rows' && st.mode === 'rows',
      zone: (at) =>
        st.mode === 'rows' && Math.abs(at[0] - HANDLE_X) < 34 && at[1] > ROW0 - 40 && at[1] < rowY(7) + 34
          ? 'rows'
          : null,
      move: (id, at) => setRows(rowsAt(at[1])),
      end: () => {
        clearVerdict(ctx);
        st.onRows?.(st.n);
      },
    });

    /** He sets the racks' rows (the handle, or typed): `check(n)` → true, or what is wrong with HIS number. */
    const askRows = (q, check, done) => {
      st.mode = 'rows';
      st.asked += 1;
      paint();
      const id = `ve-rows-${st.asked}`;
      const f = ctx.field('', 'rangées', id);
      const go = ctx.button('Régler ✓', `${id}-ok`, 'k2-btn--go');
      sh.setDock(
        ctx.el(`<div class="rw-q k2-q" data-rw-q><p>${ctx.tex(q)}</p><small>${ctx.tex(T.rowsHow)}</small></div>`),
        f.node,
        go,
      );
      const tryN = (n) => {
        const v = check(n);
        if (v === true) {
          st.mode = null;
          st.onRows = null;
          f.lock(true);
          go.disabled = true;
          ctx.sfx.good();
          paint();
          done(n);
          return;
        }
        ctx.sfx.bad();
        if (v) ctx.say(v, 'bad');
      };
      st.onRows = tryN;
      const typedIn = () => {
        ctx.touch?.();
        const v = f.value();
        if (!Number.isInteger(v) || v < 1 || v > 8) {
          ctx.sfx.bad();
          ctx.say(T.rowsHow, 'bad');
          return;
        }
        clearVerdict(ctx);
        st.n = v;
        paint();
        tryN(v);
      };
      go.onclick = typedIn;
      ctx.on(f.input, 'keydown', (e) => e.key === 'Enter' && typedIn());
    };
    /** A member typed: `$a × n + b =$` [[ ]] — `judge(v)` → true / { say, family }. */
    const askMember = (q, label, id, ev, judge, done) =>
      askNumber(
        ctx,
        sh,
        { q, before: label, small: st.thing === 'bike' ? T.memberSmall : T.pmSmall, id, ev, judge },
        done,
      );

    const goals = (k) =>
      sh.goals(
        [
          { text: T.goalTest, done: k > 0 },
          { text: T.goalAnswer, done: k > 1 },
        ],
        ctx.place.name,
      );
    const bikes = () => {
      st.thing = 'bike';
      st.hooks = { l: S.eq.a, r: S.eq.c };
      st.single = false;
      st.titles = { l: 'Première façon', r: 'Deuxième façon' };
      st.ways = { l: [S.eq.a, S.eq.b], r: [S.eq.c, S.eq.d] };
    };
    /** The world fills both racks, then `then()` once it is seen. */
    const fill = (then) => {
      st.filled = false;
      paint();
      ctx.say(T.fill);
      ctx.later(() => {
        st.filled = true;
        ctx.sfx.tap?.();
        paint();
        ctx.afterVoice(then, 200); // the sentence about the filling is never cut
      }, STEP);
    };

    // ── VIVRE 1: Nora's 5 rows, each member typed BEFORE the filling; Sami's 6 ──
    const live = (next) => {
      st.beat = 'test';
      bikes();
      sh.goals(null);
      paint();
      ctx.say(T.hello);
      ctx.afterVoice(() => {
        goals(0);
        ctx.say(T.yanis);
        ctx.afterVoice(() => {
          st.lines = ['6n + 5 = 8n - 7'];
          paint();
          ctx.say(T.sami);
          const n = S.nora;
          askRows(
            T.rowsQ(n),
            (v) => (v === n ? true : T.rowsNo(n)),
            () => {
              const m1 = S.eq.a * n + S.eq.b;
              const m2 = S.eq.c * n + S.eq.d;
              askMember(
                T.m1Q,
                `$${TIMES(S.eq.a, n, S.eq.b)} =$`,
                've-m1',
                [KEY, m1],
                (v) => (v === m1 ? true : v === S.eq.a * n ? { say: T.hung30, family: 'un-membre' } : { say: T.m1Off }),
                () =>
                  askMember(
                    T.m2Q,
                    `$${TIMES(S.eq.c, n, S.eq.d)} =$`,
                    've-m2',
                    [KEY, m2],
                    (v) => (v === m2 ? true : v === S.eq.c * n ? { say: T.all40 } : { say: T.m2Off }),
                    () => {
                      sh.setDock();
                      st.lines = [
                        ...st.lines,
                        `${TIMES(S.eq.a, n, S.eq.b)} = ${m1}`,
                        `${TIMES(S.eq.c, n, S.eq.d)} = ${m2}`,
                      ];
                      fill(() => {
                        ctx.say(T.notSol, 'bad');
                        ctx.afterVoice(next, 700);
                      });
                    },
                  ),
              );
            },
          );
        }, 300);
      }, 300);
    };
    const six = (next) => {
      st.filled = false;
      paint();
      ctx.say(T.six);
      const n = S.sami;
      askRows(
        T.rowsQ(n),
        (v) => (v === n ? true : T.rowsNo(n)),
        () => {
          const m = S.eq.a * n + S.eq.b;
          st.lines = [
            ...st.lines,
            `${TIMES(S.eq.a, n, S.eq.b)} = ${m}`,
            `${TIMES(S.eq.c, n, S.eq.d)} = ${S.eq.c * n + S.eq.d}`,
          ];
          fill(() => {
            ctx.say(T.sol, 'good');
            goals(1);
            ctx.afterVoice(next, 700);
          });
        },
      );
    };
    // ── VIVRE 2: « 6 quoi ? » ──
    const answer = (next) => {
      st.beat = 'answer';
      ctx.say(T.shout);
      const total = S.eq.a * S.sami + S.eq.b;
      askNumber(
        ctx,
        sh,
        {
          q: T.answerQ,
          small: T.answerSmall,
          id: 've-answer',
          key: KEY,
          form: 'write',
          ev: [KEY, total],
          judge: (v) =>
            v === total ? true : v === S.sami ? { say: T.answer6, family: 'inconnue-rendue' } : { say: T.answerOff },
        },
        () =>
          askChoice(ctx, sh, { q: T.unitQ, id: 've-unit', list: S.unit }, () => {
            ctx.say(T.answered, 'good');
            goals(2);
            ctx.afterVoice(next, 800);
          }),
      );
    };

    // ── DIRE ──
    const dire = (next) => {
      st.beat = 'dire';
      sh.goals(null);
      ctx.say(T.dire);
      askChoice(ctx, sh, { q: T.dire1Q, id: 've-dire1', list: S.whyCheck, key: KEY, form: 'explain' }, () => {
        ctx.say(T.named1, 'good');
        ctx.afterVoice(
          () =>
            askChoice(ctx, sh, { q: T.dire2Q, id: 've-dire2', list: S.whyAnswer, key: KEY, form: 'explain' }, () => {
              ctx.say(T.named2, 'good');
              ctx.afterVoice(next, 700);
            }),
          300,
        );
      });
    };

    // ── PRÉVOIR: helmets on patères — a candidate judged by eye, its two members typed, the boards filled ──
    const predict = (next) => {
      st.beat = 'predict';
      let k = 0;
      const deal = () => {
        const c = S.predict[k % S.predict.length];
        const { a, b, c: cc, d } = c.eq;
        const sol = (d - b) / (a - cc);
        st.thing = 'helmet';
        st.hooks = { l: a, r: cc };
        st.titles = { l: `${a} par patère`, r: `${cc} par patère` };
        st.ways = { l: [a, b], r: [cc, d] };
        st.filled = false;
        st.n = c.n;
        st.lines = [`${a}n + ${b} = ${cc}n - ${-d}`];
        st.plan = '';
        paint();
        ctx.say(T.helmets(k % S.predict.length));
        ctx.afterVoice(
          () =>
            askEstimate(
              ctx,
              sh,
              {
                q: T.estQ(c.who, c.n),
                choices: [
                  ['yes', 'Juste'],
                  ['no', 'Pas juste'],
                ],
                id: `ve-est-${k}`,
              },
              (pick) => {
                const m1 = a * c.n + b;
                const m2 = cc * c.n + d;
                askMember(
                  T.pm1Q(c.n),
                  `$${TIMES(a, c.n, b)} =$`,
                  `ve-pm1-${k}`,
                  [KEY, m1],
                  (v) => (v === m1 ? true : { say: T.pmOff(v), family: v === a * c.n ? 'un-membre' : undefined }),
                  () =>
                    askMember(
                      T.pm2Q(c.n),
                      `$${TIMES(cc, c.n, d)} =$`,
                      `ve-pm2-${k}`,
                      [KEY, m2],
                      (v) => (v === m2 ? true : { say: T.pmOff(v) }),
                      () => {
                        sh.setDock();
                        st.lines = [...st.lines, `${TIMES(a, c.n, b)} = ${m1}`, `${TIMES(cc, c.n, d)} = ${m2}`];
                        fill(() => {
                          const right = (pick === 'yes') === (c.n === sol);
                          const end = () => {
                            if (right && k === 0) ctx.learn.ok(KEY, 'predict');
                            ctx.say(right ? T.predOk : T.predNext, right ? 'good' : 'bad');
                            ctx.afterVoice(() => {
                              if (right) return next();
                              k += 1;
                              deal();
                            }, 900);
                          };
                          if (c.n === sol) {
                            ctx.say(T.pmSol(c.n, m1), 'good');
                            ctx.afterVoice(end, 600);
                            return;
                          }
                          ctx.say(T.pmNotSol(c.n), 'bad');
                          // the world tests the true count, notch by notch
                          ctx.afterVoice(() => {
                            st.n = sol;
                            st.lines = [...st.lines, `${TIMES(a, sol, b)} = ${a * sol + b}`];
                            paint();
                            ctx.sfx.tap?.();
                            ctx.say(T.pmTrue(sol, a * sol + b));
                            ctx.afterVoice(end, 600);
                          }, 500);
                        });
                      },
                    ),
                );
              },
            ),
          300,
        );
      };
      ctx.say(T.predict);
      ctx.afterVoice(deal, 300);
    };

    // ── VARIER 1: the reverse — 9 a row, 2 left on the floor: how many rows? ──
    const reverse = (next) => {
      st.beat = 'reverse';
      const R = S.reverse;
      st.thing = 'bike';
      st.single = true;
      st.hooks = R.hooks;
      st.titles = { l: `${R.per} vélos par rangée` };
      st.ways = { l: [R.per, R.rest] };
      st.n = 1;
      st.lines = [`${R.per}n + ${R.rest} = ${R.total}`];
      st.filled = true;
      // the heap is 47 bikes whatever the rows: per row as many as there are, the rest on the floor
      st.ways.l = [R.per, R.total - R.per * st.n];
      paint();
      ctx.say(T.reverse);
      ctx.afterVoice(() => {
        const follow = () => {
          st.ways.l = [R.per, R.total - R.per * st.n];
          paint();
        };
        const onRows = (n) => {
          follow();
          return n * R.per + R.rest === R.total ? true : T.reverseNo(n);
        };
        askRows(T.reverseQ, onRows, () => {
          ctx.say(T.reverseOk, 'good');
          ctx.afterVoice(next, 800);
        });
      }, 300);
    };

    // ── VARIER 2: the trap — 3,5 rows ──
    const trap = (next) => {
      st.beat = 'trap';
      const E = S.trap;
      st.single = false;
      st.thing = 'bike';
      st.hooks = { l: E.a, r: E.c };
      st.titles = { l: `${E.a} par rangée`, r: `${E.c} par rangée` };
      st.ways = { l: [E.a, E.b], r: [E.c, E.d] };
      st.filled = false;
      st.n = 3;
      st.lines = [`${E.a}n + ${E.b} = n + ${E.d}`];
      paint();
      ctx.say(T.trap);
      const x = (E.d - E.b) / (E.a - E.c);
      askNumber(
        ctx,
        sh,
        {
          q: T.trapQ,
          small: T.trapSmall,
          id: 've-trap',
          key: KEY,
          form: 'decide',
          judge: (v) => (v === x ? true : { say: T.trapOff(v) }),
        },
        () => {
          st.lines = [...st.lines, `n = ${String(x).replace('.', '{,}')}`];
          st.filled = true;
          paint();
          ctx.later(() => {
            st.n = 4;
            ctx.sfx.tap?.();
            paint();
          }, STEP);
          ctx.later(() => {
            ctx.say(T.trapRack, 'bad');
            ctx.afterVoice(
              () =>
                askChoice(
                  ctx,
                  sh,
                  { q: T.trapPickQ, id: 've-trap-pick', list: S.trapPick, key: KEY, form: 'decide' },
                  () => ctx.afterVoice(next, 600),
                ),
              300,
            );
          }, STEP * 2);
        },
      );
    };

    // ── VARIER 3: Enzo tests one member only ──
    const enzo = (next) => {
      st.beat = 'enzo';
      bikes();
      st.n = S.enzo;
      st.filled = false;
      st.lines = ['6n + 5 = 8n - 7', `${TIMES(S.eq.a, S.enzo, S.eq.b)} = ${S.eq.a * S.enzo + S.eq.b}`];
      paint();
      ctx.say(T.enzo);
      ctx.afterVoice(
        () =>
          askChoice(ctx, sh, { q: T.enzoQ, id: 've-enzo', list: S.enzoWhy, key: KEY, form: 'decide' }, () => {
            st.filled = true;
            paint();
            ctx.say(T.enzoOk, 'good');
            ctx.afterVoice(next, 800);
          }),
        300,
      );
    };

    // ── ÉCRIRE ──
    const ecrire = () => {
      st.beat = 'copy';
      sh.setDock();
      ctx.say(T.copy);
      ctx.copyAfterVoice(sh.view, S.copy, (first) => {
        if (first) ctx.learn.ok(KEY, 'write');
        ctx.windowOf(KEY, () => ctx.finish());
      });
    };

    paint();
    beats([live, six, answer, dire, predict, reverse, trap, enzo, ecrire]).start();
  },
};
