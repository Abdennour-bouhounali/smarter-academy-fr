/**
 * « L’ouverture du skatepark » — place 1, « Le petit bowl » (P1: how many solutions x² = a has, by the sign of a). The
 * small bowl cut in half on its plan: its wall y = x² on an orthonormal lattice; a LASER LEVEL he slides up its post (or
 * types its height): its beam crosses the bowl and the wall glints where it touches; orange PLOTS he carries from the
 * stock onto the floor's axis (or clicks on the axis): under a plot the guide rises to the wall, Inès rolls to it.
 * VIVRE: two plots at 1 m (1 and −1), two at 1,69 m; one at the bottom (a second is refused); none under the floor (the
 * grid). DIRE (a positive height, a negative one), PRÉVOIR (how many points at a height, typed; the laser runs; a new
 * height after a miss), VARIER (the reverse: the height above −0,7; the quarter-pipe keeps one; Malik's x = −0,5),
 * ÉCRIRE, the window.
 */
import {
  FLOOR_Y,
  LASER,
  axisHits,
  BOWL,
  PLOT_XS,
  POST_X,
  STOCK,
  bowlDecor,
  bowlSvg,
  bx,
  by,
  guideSvg,
  laserAt,
  laserSvg,
  plotAt,
  plotSvg,
  round,
  sq,
  stockSvg,
  texN,
  touchesOf,
  txtN,
  who,
  zeroSvg,
} from '../field';
import {
  askChoice,
  askEstimate,
  askNumber,
  beats,
  carry,
  clearVerdict,
  glideValue,
  scene,
  showGesture,
  slide,
  tap,
} from './common';

const same = (a, b) => Math.abs(a - b) < 1e-9;

export default {
  enter(ctx) {
    const T = ctx.story.talk.bowl;
    const S = ctx.place.set;
    const KEY = ctx.place.key;
    const sc = scene(ctx, { id: ctx.place.id, art: bowlDecor() });
    const { sh } = sc;
    const st = {
      h: null, // the laser's height, null: at rest
      laser: false, // the laser answers his hand
      plot: false, // a plot can be carried / the axis clicked
      plots: [], // [{ x, state: 'ok' | 'no' | 'fixed' }]
      ines: null,
      quarter: false,
      lit: true,
      magnets: [],
      ghost: null, // a point in the air beside the ramp
      count: null, // { his, seen } the prediction run
      formula: '',
      hugo: false,
      onLaser: null,
      onPlot: null,
      field: null,
    };
    // what the walk reads (apps/web/e2e/skate-park.mjs)
    sh.view.spState = () => ({
      h: st.h,
      laser: st.laser,
      plot: st.plot,
      plots: st.plots.map((p) => [p.x, p.state]),
      ines: st.ines,
      quarter: st.quarter,
      count: st.count,
    });

    const paint = () => {
      let things = bowlSvg({ h: st.h, plots: st.plots, ines: st.ines, quarter: st.quarter, lit: st.lit });
      things += axisHits(PLOT_XS, bx, FLOOR_Y, BOWL.k / 10, st.plot);
      if (st.ghost !== null)
        things += `<circle class="sp-ghost" cx="${bx(st.ghost)}" cy="${by(sq(st.ghost))}" r="13"/><text class="sp-caption is-no" x="${bx(st.ghost)}" y="${by(sq(st.ghost)) - 22}" text-anchor="middle">dans le vide</text>`;
      if (st.count && st.h !== null)
        things += `<text class="sp-count-line" x="${bx(1.6) - 6}" y="${by(st.h) - 14}" text-anchor="end" data-sp-touched="${st.count.seen}">touchés : ${st.count.seen}</text>`;
      things += who('Mme Ferrand', 850, by(2.56), 0.5) + zeroSvg(916, by(2.56), 0.66);
      if (st.hugo) things += who('Hugo', 48, by(2.56), 0.5);
      sc.set('things', things);
      sc.set('pieces', `${laserSvg(st.h, st.laser)}${st.plot ? stockSvg(true) : stockSvg(false)}`);
      sc.plate('formula', st.formula, 480, 34, 'sp-formula');
    };
    /** The laser glides to h (the world moves it), then `done`. */
    const laserTo = (h, done) => {
      const from = st.h ?? 0;
      glideValue(
        ctx,
        from,
        h,
        (v) => {
          st.h = round(v, 4);
          paint();
        },
        () => {
          st.h = h;
          paint();
          done?.();
        },
      );
    };
    /** Inès rolls along the wall to x. */
    const rollTo = (x, done) => {
      const from = st.ines ?? 0;
      ctx.sfx.whoosh?.();
      glideValue(
        ctx,
        from,
        x,
        (v) => {
          st.ines = v;
          paint();
        },
        () => {
          st.ines = x;
          paint();
          done?.();
        },
        { n: 14, ms: 45 },
      );
    };

    // ── the laser: slid up its post (or typed) ──
    slide(ctx, sc, {
      live: (id) => id === 'laser' && st.laser,
      zone: (at) =>
        st.laser && Math.abs(at[0] - POST_X) < 44 && at[1] > by(LASER[1]) - 20 && at[1] < by(LASER[0]) + 20
          ? 'laser'
          : null,
      move: (id, at) => {
        const h = laserAt(at[1], st.magnets);
        if (h === st.h) return;
        st.h = h;
        st.field?.input && (st.field.input.value = txtN(h));
        paint();
      },
      end: () => {
        if (!st.laser) return;
        clearVerdict(ctx);
        ctx.sfx.tap?.();
        st.onLaser?.(st.h, 'hand');
      },
    });
    /** The console asks for the laser at `h` (slid or typed) → then(). */
    const laserStep = (h, q, then) => {
      st.laser = true;
      st.plot = false;
      st.magnets = [h];
      paint();
      let over = false;
      const finish = () => {
        if (over) return;
        over = true;
        st.laser = false;
        st.field = null;
        paint();
        ctx.sfx.good();
        then();
      };
      const box = askNumber(
        ctx,
        sh,
        {
          q,
          small: T.laserHow,
          id: `bo-laser-${String(h).replace(/[-.]/g, 'm')}`,
          label: T.laserField,
          unit: 'm',
          judge: (v) => {
            if (v < LASER[0] || v > LASER[1])
              return { say: `Le poteau va de ${txtN(LASER[0])} m à ${txtN(LASER[1])} m.` };
            st.h = round(v, 4);
            paint();
            if (same(v, h)) {
              over = true;
              st.laser = false;
              st.field = null;
              paint();
              return true;
            }
            return { say: `Le laser est à ${txtN(v)} m.` };
          },
        },
        () => then(),
      );
      st.field = box.field;
      st.onLaser = (v) => {
        if (!same(v, h)) return;
        box.field.lock?.(true);
        box.go.disabled = true;
        finish();
      };
    };

    // ── the plots: carried from the stock onto the floor's axis, or the axis clicked ──
    carry(ctx, sc, {
      radius: 70,
      piece: (id) =>
        id === 'plot' && st.plot
          ? {
              at: [STOCK[0], STOCK[1] + 4],
              svg: (x, y) => {
                const near = x > bx(-1.7) && x < bx(1.7) && Math.abs(y - FLOOR_Y) < 120;
                return `${near ? guideSvg(plotAt(x)) : ''}${plotSvg(0, 'stock', [x, y])}`;
              },
            }
          : null,
      targets: () => PLOT_XS.map((x) => ({ c: [bx(x), FLOOR_Y - 14], x })),
      drop: (id, slot) => {
        ctx.touch?.();
        clearVerdict(ctx);
        st.onPlot?.(slot.x);
        return true;
      },
      click: () => showGesture(ctx, sh, T.plotQ, T.plotHow),
    });
    tap(ctx, sc, 'axis', (v) => {
      if (!st.plot) return;
      ctx.touch?.();
      clearVerdict(ctx);
      st.onPlot?.(Number(v));
    });

    const goals = (k) =>
      sh.goals(
        [
          { text: T.goalMarks, done: k > 0 },
          { text: T.goalFloor, done: k > 1 },
          { text: T.goalGrid, done: k > 2 },
        ],
        ctx.place.name,
      );
    /** Plots at the height h until both solutions are found. */
    const marks = (h, then) => {
      const sols = touchesOf(h);
      st.plot = true;
      showGesture(ctx, sh, T.plotQ, T.plotHow);
      paint();
      st.onPlot = (x) => {
        if (st.plots.some((p) => same(p.x, x) && p.state === 'ok')) {
          ctx.say(T.plotTaken, 'bad');
          return;
        }
        st.plots = st.plots.filter((p) => !same(p.x, x));
        if (sols.some((s) => same(s, x))) {
          st.plots.push({ x, state: 'ok' });
          st.formula = `$${x < 0 ? `(${texN(x)})` : texN(x)}^2 = ${texN(h)}$`;
          ctx.sfx.good();
          rollTo(x);
          const found = sols.filter((s) => st.plots.some((p) => same(p.x, s) && p.state === 'ok')).length;
          if (found === sols.length) {
            st.plot = false;
            paint();
            ctx.say(T.plotOk(x, h), 'good');
            ctx.afterVoice(then, 900);
            return;
          }
          paint();
          ctx.say(T.plotOk(x, h), 'good');
          if (found === 1 && !st.hugo) {
            st.hugo = true;
            paint();
            ctx.afterVoice(() => ctx.say(T.hugo), 300);
          }
          return;
        }
        st.plots.push({ x, state: 'no' });
        st.formula = `$x = ${texN(x)} \\quad x^2 = ${texN(sq(x))}$`;
        ctx.sfx.bad();
        rollTo(x);
        paint();
        ctx.say(T.plotNo(x, sq(x), h), 'bad');
      };
    };

    // ── VIVRE 1: les repères, at 1 m then 1,69 m ──
    const live1 = (next) => {
      sh.goals(null);
      paint();
      ctx.say(T.hello);
      ctx.afterVoice(() => {
        ctx.say(T.plan);
        ctx.afterVoice(() => {
          goals(0);
          ctx.say(T.marks);
          laserStep(S.marks[0], T.laserQ(S.marks[0]), () =>
            marks(S.marks[0], () => {
              st.plots = st.plots.filter((p) => p.state === 'ok').map((p) => ({ ...p, state: 'old' }));
              st.formula = '';
              ctx.say(T.second);
              laserStep(S.marks[1], T.laserQ(S.marks[1]), () =>
                marks(S.marks[1], () => {
                  goals(1);
                  next();
                }),
              );
            }),
          );
        }, 300);
      }, 300);
    };
    // ── VIVRE 2: le fond — one plot, a second refused ──
    const live2 = (next) => {
      st.plots = [];
      st.formula = '';
      ctx.say(T.floor);
      laserStep(S.floor, T.laserDownQ(S.floor), () => {
        st.plot = true;
        showGesture(ctx, sh, T.plotQ, T.plotHow);
        paint();
        let first = false;
        st.onPlot = (x) => {
          if (!first) {
            if (same(x, 0)) {
              first = true;
              st.plots.push({ x, state: 'ok' });
              st.formula = '$0^2 = 0$';
              ctx.sfx.good();
              rollTo(0);
              paint();
              ctx.say(T.floorOk, 'good');
              ctx.afterVoice(() => showGesture(ctx, sh, T.floorAgainQ, T.plotHow), 200);
              return;
            }
            st.plots = st.plots.filter((p) => !same(p.x, x));
            st.plots.push({ x, state: 'no' });
            ctx.sfx.bad();
            paint();
            ctx.say(T.plotNo(x, sq(x), 0), 'bad');
            return;
          }
          // a second plot is refused wherever he drops it: it goes back to the stock
          ctx.sfx.bad();
          st.plot = false;
          st.formula = `$x = ${texN(x)} \\quad x^2 = ${texN(sq(x))}$`;
          paint();
          ctx.say(T.floorNo(sq(x)), 'bad');
          ctx.afterVoice(() => {
            goals(2);
            next();
          }, 1200);
        };
      });
    };
    // ── VIVRE 3: la grille, 30 cm under the floor — the beam touches nothing ──
    const live3 = (next) => {
      st.plots = [];
      st.formula = '';
      ctx.say(T.grid);
      laserStep(S.grid, T.laserDownQ(S.grid), () => {
        st.plot = true;
        showGesture(ctx, sh, T.gridQ, T.plotHow);
        paint();
        st.onPlot = (x) => {
          st.plot = false;
          st.plots = [{ x, state: 'no' }];
          st.formula = `$x^2 = ${texN(sq(x))} \\geqslant 0$`;
          rollTo(x);
          paint();
          ctx.say(T.gridTry(x, sq(x)));
          ctx.afterVoice(() => {
            ctx.say(T.gridOk, 'good');
            goals(3);
            ctx.afterVoice(next, 900);
          }, 600);
        };
      });
    };

    // ── DIRE ──
    const dire = (next) => {
      sh.goals(null);
      st.plots = [
        { x: -1, state: 'old' },
        { x: 1, state: 'old' },
      ];
      st.h = 1;
      st.formula = '$(-1)^2 = 1^2 = 1$';
      paint();
      askChoice(ctx, sh, { q: T.dire1Q, id: 'bo-dire1', list: S.dire1, key: KEY, form: 'explain' }, () => {
        ctx.say(T.named1, 'good');
        ctx.afterVoice(() => {
          st.plots = [];
          st.h = S.grid;
          st.formula = '';
          paint();
          askChoice(ctx, sh, { q: T.dire2Q, id: 'bo-dire2', list: S.dire2, key: KEY, form: 'explain' }, () => {
            ctx.say(T.named2, 'good');
            ctx.afterVoice(next, 700);
          });
        }, 500);
      });
    };

    // ── PRÉVOIR: how many points at a height, typed; the laser runs; a new height after a miss ──
    const predict = (next) => {
      let k = 0;
      st.ines = null;
      const deal = () => {
        const h = S.predict[k % S.predict.length];
        const right = touchesOf(h).length;
        st.count = null;
        st.formula = '';
        paint();
        askEstimate(ctx, sh, { q: T.estimateQ(h), choices: T.estimate, id: `bo-est-${k}` }, () =>
          askNumber(
            ctx,
            sh,
            {
              q: T.predictQ(h),
              small: T.predictSmall,
              id: `bo-pred-${k}`,
              key: KEY,
              form: 'predict',
              ev: [KEY, right],
              judge: (v) => {
                st.lit = false;
                laserTo(h, () => {
                  st.lit = true;
                  st.count = { his: v, seen: right };
                  st.formula = `$\\text{ton annonce : } ${texN(v)}$`;
                  ctx.sfx.bonus?.();
                  paint();
                });
                if (v === right) {
                  ctx.later(() => ctx.afterVoice(why, 700), 900);
                  return true;
                }
                ctx.later(
                  () =>
                    ctx.afterVoice(() => {
                      k += 1;
                      deal();
                    }, 1400),
                  900,
                );
                return { say: T.predNo(v, h), next: true, family: v > right ? 'carre-negatif' : 'oubli-negatif' };
              },
            },
            () => ctx.say(T.predOk, 'good'),
          ),
        );
      };
      const why = () =>
        askChoice(ctx, sh, { q: T.whyQ, id: 'bo-why', list: S.why, key: KEY, form: 'explain' }, () => {
          ctx.say(T.whyOk, 'good');
          ctx.afterVoice(() => {
            st.count = null;
            next();
          }, 700);
        });
      ctx.say(T.predict);
      ctx.afterVoice(deal, 300);
    };

    // ── VARIER: the reverse (the height above −0,7) ──
    const reverse = (next) => {
      st.h = null;
      st.count = null;
      st.plots = [{ x: S.reverse, state: 'fixed' }];
      st.formula = `$x = ${texN(S.reverse)}$`;
      paint();
      ctx.say(T.reverse);
      ctx.afterVoice(
        () =>
          askNumber(
            ctx,
            sh,
            {
              q: T.reverseQ,
              small: T.reverseSmall,
              id: 'bo-reverse',
              unit: 'm',
              key: KEY,
              form: 'reverse',
              judge: (v) => {
                if (v < LASER[0] || v > LASER[1])
                  return { say: `Le poteau va de ${txtN(LASER[0])} m à ${txtN(LASER[1])} m.` };
                laserTo(round(v, 4));
                if (same(v, sq(S.reverse))) return true;
                return { say: T.reverseNo(v) };
              },
            },
            () => {
              rollTo(S.reverse);
              st.formula = `$${'('}${texN(S.reverse)})^2 = ${texN(sq(S.reverse))}$`;
              paint();
              ctx.say(T.reverseOk, 'good');
              ctx.afterVoice(next, 900);
            },
          ),
        300,
      );
    };

    // ── VARIER: the trap — the quarter-pipe keeps one point ──
    const quarter = (next) => {
      st.quarter = true;
      st.h = null;
      st.ines = null;
      st.plots = [];
      st.formula = '';
      paint();
      ctx.say(T.quarter);
      ctx.afterVoice(
        () =>
          askNumber(
            ctx,
            sh,
            {
              q: T.quarterQ,
              small: T.quarterSmall,
              id: 'bo-quarter',
              key: KEY,
              form: 'trap',
              ev: [KEY, 1],
              judge: (v) => {
                st.ghost = null;
                laserTo(S.quarter);
                if (v === 1) return true;
                if (v === 2) {
                  st.ghost = -Math.sqrt(S.quarter);
                  paint();
                  return { say: T.quarterTwo, family: 'situation' };
                }
                return { say: T.quarterNo(v) };
              },
            },
            () => {
              st.ghost = null;
              rollTo(Math.sqrt(S.quarter));
              st.formula = `$x^2 = ${texN(S.quarter)}$`;
              paint();
              ctx.say(T.quarterOk, 'good');
              ctx.afterVoice(next, 900);
            },
          ),
        300,
      );
    };

    // ── VARIER: Malik's x = −0,5 ──
    const malik = (next) => {
      st.quarter = false;
      st.h = null;
      st.ines = null;
      st.ghost = null;
      st.formula = `$x^2 = ${texN(S.malik)}$`;
      paint();
      ctx.say(T.malik);
      ctx.afterVoice(
        () =>
          askChoice(ctx, sh, { q: T.malikQ, id: 'bo-malik', list: S.malikList, key: KEY, form: 'decide' }, () => {
            laserTo(S.malik);
            ctx.say(T.malikOk, 'good');
            ctx.afterVoice(
              () =>
                askNumber(
                  ctx,
                  sh,
                  {
                    q: T.malikCountQ,
                    small: T.malikCountSmall,
                    id: 'bo-malik-count',
                    key: KEY,
                    form: 'decide',
                    judge: (v) => (v === 0 ? true : { say: T.malikCountNo(v), family: 'carre-negatif' }),
                  },
                  () => ctx.afterVoice(next, 600),
                ),
              400,
            );
          }),
        300,
      );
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
    beats([live1, live2, live3, dire, predict, reverse, quarter, malik, ecrire]).start();
  },
};
