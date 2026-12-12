/**
 * « Les jeunes sapeurs-pompiers » — place 2, « La citerne » (P2: a measure found by a product or a quotient). The drill
 * ground: the fourgon's tank in section (3 000 L, ten slices of 300 L), the pump with its timer dial and its plate
 * « 300 L/min », the bâche of 2 100 L on the same scale. Then the road to the station (the fourgon's minutes as
 * segments), a ruler for the other predictions.
 * VIVRE: the dial turned, a slice a minute leaves the tank for the bâche; after 6 min (his number first, a new number
 * after a miss); the minutes that fill 2 100 L. DIRE, PRÉVOIR (the flag on the road, the other cases on a ruler),
 * VARIER (the plate's débit that fills 2 100 L in 5 min; the trip in two parts and Théo's mean of two speeds; Théo's
 * 25 ÷ 1,6), ÉCRIRE, the window.
 */
import {
  DIAL,
  GROUND,
  dialAt,
  groundDecor,
  pumpSvg,
  road,
  roadAt,
  roadSvg,
  rulerSvg,
  snapTo,
  tankSvg,
  texN,
  txtN,
  who,
  zeroSvg,
} from '../field';
import { askChoice, askNumber, beats, scene, showGesture, slide } from './common';

const same = (a, b) => Math.abs(a - b) < 1e-9;

export default {
  enter(ctx) {
    const T = ctx.story.talk.citerne;
    const S = ctx.place.set;
    const KEY = ctx.place.key;
    const sc = scene(ctx, { id: ctx.place.id, art: groundDecor() });
    const { sh } = sc;
    const R5 = road(5);
    const R9 = road(S.trip.km);
    const st = {
      view: 'tank',
      m: 0, // the dial (min)
      rate: S.rate,
      v: S.tank, // the tank
      w: 0, // the bâche
      mark: null,
      markText: '',
      counter: '',
      dial: false,
      plate: false,
      running: false,
      R: R5,
      roadAt: 0,
      seg: 0,
      shown: 0,
      from: 0,
      flag: null,
      flagLive: false,
      station: null,
      ghost: null,
      parts: [],
      ruler: null,
      who: ['Clara', 280],
      formula: '',
      field: null,
    };
    sh.view.fcState = () => ({
      view: st.view,
      m: st.m,
      rate: st.rate,
      tank: st.v,
      w: st.w,
      dial: st.dial,
      plate: st.plate,
      running: st.running,
      at: st.roadAt,
      flag: st.flag,
      flagLive: st.flagLive,
      shown: st.shown,
      ruler: st.ruler && { n: st.ruler.n, his: st.ruler.his },
    });

    const paint = () => {
      let things = '';
      if (st.view === 'tank') {
        things += tankSvg({ v: st.v, w: st.w, mark: st.mark, markText: st.markText });
        things += pumpSvg({ m: st.m, rate: st.rate, live: st.dial, knob: st.plate, counter: st.counter });
        const [name, px] = st.who;
        things += who(name, px, GROUND, 0.7) + zeroSvg(598, GROUND, 0.83);
      } else if (st.view === 'road') {
        things += roadSvg(st.R, {
          at: st.roadAt,
          seg: st.seg,
          shown: st.shown,
          from: st.from,
          flag: st.flag,
          flagLive: st.flagLive,
          station: st.station,
          ghost: st.ghost,
          parts: st.parts,
        });
      } else if (st.view === 'ruler' && st.ruler) {
        things += rulerSvg(st.ruler);
        const [name, px] = st.who;
        things += who(name, px, GROUND, 0.7) + zeroSvg(820, GROUND, 0.83);
      }
      sc.set('things', things);
      sc.plate('formula', st.formula, 480, 34, 'fc-formula');
    };
    const setField = (v) => {
      if (st.field?.input) st.field.input.value = txtN(v);
    };

    // ── the dial turned, the plate slid, the flag carried along the road ──
    slide(ctx, sc, {
      live: (id) =>
        (id === 'dial' && st.dial && !st.running) ||
        (id === 'plate' && st.plate && !st.running) ||
        (id === 'flag' && st.flagLive),
      zone: (at) => {
        if (st.view === 'tank' && st.dial && Math.hypot(at[0] - DIAL.cx, at[1] - DIAL.cy) < DIAL.r + 34) return 'dial';
        if (st.view === 'tank' && st.plate && at[0] > 330 && at[0] < 550 && at[1] > 330 && at[1] < 400) return 'plate';
        if (st.view === 'road' && st.flagLive && at[1] > st.R.y - 130 && at[1] < st.R.y + 40) return 'flag';
        return null;
      },
      move: (id, at, start) => {
        if (id === 'dial') {
          const m = dialAt(at);
          if (m === st.m) return;
          st.m = m;
          ctx.sfx.tap?.();
          setField(m);
        } else if (id === 'plate') {
          const r = snapTo(st.plateFrom + (at[0] - start[0]) * 2, 10, 50, 600);
          if (r === st.rate) return;
          st.rate = r;
          setField(r);
        } else {
          st.flag = roadAt(st.R, at[0]);
          setField(st.flag);
        }
        paint();
      },
      end: (id) => {
        if (id === 'plate') st.plateFrom = st.rate;
      },
    });
    st.plateFrom = st.rate;

    /** The pump run `m` minutes at `rate`: a slice a minute leaves the tank for the bâche; then `done()`. */
    const pour = (m, rate, done) => {
      st.running = true;
      st.v = S.tank;
      st.w = 0;
      st.counter = '';
      paint();
      ctx.sfx.whoosh?.();
      const n = Math.max(0, Math.min(10, Math.round(m)));
      for (let i = 1; i <= n; i += 1)
        ctx.later(() => {
          st.v = Math.max(0, S.tank - i * rate);
          st.w = Math.min(S.tank, i * rate);
          st.counter = `${i} × ${txtN(rate)} L`;
          ctx.sfx.tap?.();
          paint();
        }, i * 320);
      ctx.later(
        () => {
          st.running = false;
          paint();
          done?.();
        },
        n * 320 + 250,
      );
      return n * 320 + 250;
    };
    /** A number typed or set by hand on the dial (minutes); `judge` sees it after the run is started. */
    const dialAsk = (o, done) => {
      st.dial = true;
      paint();
      const box = askNumber(ctx, sh, { label: T.freeField, unit: 'min', go: T.askGo, key: KEY, ...o }, done);
      st.field = box.field;
      setField(st.m);
      return box;
    };
    const goals = (k) =>
      sh.goals(
        [
          { text: T.goalFree, done: k > 0 },
          { text: T.goalAsk, done: k > 1 },
          { text: T.goalFill, done: k > 2 },
        ],
        ctx.place.name,
      );

    // ── VIVRE 1: the dial played freely ──
    const live1 = (next) => {
      paint();
      ctx.say(T.hello);
      ctx.afterVoice(() => {
        goals(0);
        ctx.say(T.pump);
        ctx.afterVoice(
          () =>
            dialAsk(
              {
                q: T.freeQ,
                small: T.freeHow,
                id: 'ci-free',
                judge: (v) => {
                  if (!Number.isInteger(v) || v < 1 || v > 10) return { say: 'Une minuterie de 1 à 10 minutes.' };
                  st.m = v;
                  st.dial = false;
                  pour(v, S.rate, () => {});
                  return true;
                },
              },
              () =>
                ctx.later(
                  () =>
                    ctx.afterVoice(() => {
                      goals(1);
                      next();
                    }, 600),
                  st.m * 320 + 400,
                ),
            ),
          300,
        );
      }, 300);
    };

    // ── VIVRE 2: after 6 minutes, his number first (a new number after a miss) ──
    const ask = (next) => {
      let k = 0;
      const deal = () => {
        const m = S.ask[k % S.ask.length];
        const right = S.rate * m;
        st.v = S.tank;
        st.w = 0;
        st.m = m;
        st.mark = null;
        st.counter = '';
        st.dial = false;
        st.formula = `$${S.rate} \\text{ L/min pendant } ${m} \\text{ min}$`;
        paint();
        const box = askNumber(
          ctx,
          sh,
          {
            q: T.askQ(m),
            small: T.askSmall,
            id: `ci-ask-${k}`,
            unit: 'L',
            go: T.askGo,
            key: KEY,
            form: 'predict',
            ev: [KEY, right],
            judge: (v) => {
              st.mark = v;
              st.markText = `${txtN(v)} L`;
              const ms = pour(m, S.rate);
              if (same(v, right)) {
                ctx.later(
                  () =>
                    ctx.afterVoice(() => {
                      st.formula = `$${S.rate} \\times ${m} = ${texN(right)}$`;
                      paint();
                      ctx.say(T.askOk(m), 'good');
                      ctx.afterVoice(() => {
                        goals(2);
                        next();
                      }, 700);
                    }, 200),
                  ms,
                );
                return true;
              }
              ctx.later(
                () =>
                  ctx.afterVoice(() => {
                    k += 1;
                    ctx.say(T.askAgain);
                    ctx.afterVoice(deal, 300);
                  }, 1400),
                ms,
              );
              const say = same(v, S.rate / m)
                ? T.ask50
                : same(v, S.rate + m)
                  ? T.ask306
                  : v < right
                    ? T.askLow(v)
                    : T.askHigh(v);
              return {
                say,
                next: true,
                family: v < S.rate ? 'multiplie-divise' : v < right && same(v, S.rate + m) ? 'plus-moins' : undefined,
              };
            },
          },
          () => {},
        );
        st.field = box.field;
      };
      ctx.say(T.ask);
      ctx.afterVoice(deal, 300);
    };

    // ── VIVRE 3: the minutes that fill 2 100 L ──
    const fill = (next) => {
      st.v = S.tank;
      st.w = 0;
      st.m = 0;
      st.mark = S.fill;
      st.markText = '';
      st.counter = '';
      st.formula = `$${texN(S.fill)} \\text{ L à } ${S.rate} \\text{ L/min}$`;
      paint();
      ctx.say(T.fill);
      ctx.afterVoice(
        () =>
          dialAsk(
            {
              q: T.fillQ,
              small: T.freeHow,
              id: 'ci-fill',
              label: T.fillField,
              judge: (v) => {
                if (!Number.isInteger(v) || v < 1 || v > 10) return { say: 'Une minuterie de 1 à 10 minutes.' };
                st.m = v;
                pour(v, S.rate);
                const w = v * S.rate;
                if (w === S.fill) {
                  st.dial = false;
                  return true;
                }
                return { say: w < S.fill ? T.fillLow(v) : T.fillHigh(v), family: 'multiplie-divise' };
              },
            },
            () =>
              ctx.later(
                () =>
                  ctx.afterVoice(() => {
                    st.formula = `$${texN(S.fill)} \\div ${S.rate} = ${S.fill / S.rate}$`;
                    paint();
                    ctx.say(T.fillOk, 'good');
                    ctx.afterVoice(() => {
                      goals(3);
                      next();
                    }, 700);
                  }, 200),
                (S.fill / S.rate) * 320 + 300,
              ),
          ),
        300,
      );
    };

    // ── DIRE ──
    const dire = (next) => {
      sh.goals(null);
      st.mark = null;
      st.formula = `$300 \\text{ L/min} \\quad 6 \\text{ min}$`;
      paint();
      askChoice(ctx, sh, { q: T.dire1Q, id: 'ci-dire1', list: S.dire1, key: KEY, form: 'explain' }, () => {
        ctx.say(T.named1, 'good');
        ctx.afterVoice(() => {
          st.formula = `$${texN(S.fill)} \\text{ L à } 300 \\text{ L/min}$`;
          paint();
          askChoice(ctx, sh, { q: T.dire2Q, id: 'ci-dire2', list: S.dire2, key: KEY, form: 'explain' }, () => {
            ctx.say(T.named2, 'good');
            ctx.afterVoice(next, 700);
          });
        }, 500);
      });
    };

    // ── PRÉVOIR: the flag on the road first, then the other cases on a ruler; a new case after a miss ──
    const rightOf = (c) =>
      c.kind === 'road'
        ? c.speed * c.t
        : c.kind === 'roadTime'
          ? c.d / c.speed
          : c.kind === 'mass'
            ? c.rho * c.v
            : c.h / c.speed;
    const unitOfCase = (c) =>
      c.kind === 'road' ? 'm' : c.kind === 'roadTime' ? 'min' : c.kind === 'mass' ? 'kg' : 's';
    /** The world runs HIS answer: the fourgon's minutes, the bucket's litres, the ladder's seconds. → ms. */
    const runCase = (c, v) => {
      const n0 =
        c.kind === 'road'
          ? c.t
          : c.kind === 'roadTime'
            ? Math.min(7, Math.max(0, Math.round(v)))
            : c.kind === 'mass'
              ? c.v
              : Math.min(20, Math.max(0, Math.round(v)));
      const step = (i) => {
        if (c.view === 'road') {
          st.shown = i;
          st.roadAt = i * c.speed;
        } else st.ruler.n = i;
        paint();
      };
      ctx.sfx.whoosh?.();
      for (let i = 1; i <= n0; i += 1) ctx.later(() => step(i), i * 140);
      return n0 * 140 + 300;
    };
    const predict = (next) => {
      let k = 0;
      const deal = () => {
        const c = { ...S.predict[k % S.predict.length] };
        const right = rightOf(c);
        c.view = c.kind === 'road' || c.kind === 'roadTime' ? 'road' : 'ruler';
        st.view = c.view;
        st.formula = '';
        if (c.view === 'road') {
          Object.assign(st, { R: R5, roadAt: 0, seg: c.speed, shown: 0, from: 0, ghost: null, parts: [] });
          st.flag = c.kind === 'road' ? 0 : null;
          st.flagLive = c.kind === 'road';
          st.station = c.kind === 'roadTime' ? c.d : null;
          st.formula = `$${c.speed} \\text{ m/min}$`;
        } else if (c.kind === 'mass') {
          st.ruler = {
            max: 40,
            unit: 'kg',
            name: `${c.v} L de béton, ${txtN(c.rho)} kg chaque litre`,
            n: 0,
            p: c.rho,
            his: null,
          };
          st.formula = `$${texN(c.rho)} \\text{ kg/L}$`;
        } else {
          st.ruler = {
            max: 30,
            unit: 'm',
            name: `l’échelle, ${txtN(c.speed)} m chaque seconde`,
            n: 0,
            p: c.speed,
            target: c.h,
            his: null,
          };
          st.formula = `$${texN(c.speed)} \\text{ m/s}$`;
        }
        paint();
        if (c.kind === 'road') showGesture(ctx, sh, T.flagQ, T.flagHow);
        const box = askNumber(
          ctx,
          sh,
          {
            q: c.kind === 'road' ? T.flagQ : T.predictQ(c),
            small: c.kind === 'road' ? T.flagHow : T.predictSmall,
            id: `ci-pred-${k}`,
            unit: unitOfCase(c),
            go: c.kind === 'road' ? T.flagBtn : undefined,
            key: KEY,
            form: 'predict',
            ev: [KEY, right],
            judge: (v) => {
              st.flagLive = false;
              if (c.kind === 'road') st.flag = Math.max(0, Math.min(5000, v));
              if (c.view === 'ruler') st.ruler.his = v;
              const ms = runCase(c, v);
              if (same(v, right)) {
                ctx.later(() => ctx.afterVoice(why, 300), ms);
                return true;
              }
              ctx.later(
                () =>
                  ctx.afterVoice(() => {
                    k += 1;
                    deal();
                  }, 1400),
                ms,
              );
              return { say: T.predNo(v), next: true, family: 'multiplie-divise' };
            },
          },
          () => ctx.say(T.predOk, 'good'),
        );
        st.field = box.field;
        if (c.kind === 'road') setField(0);
      };
      const why = () =>
        askChoice(ctx, sh, { q: T.whyQ, id: 'ci-why', list: S.why, key: KEY, form: 'explain' }, () => {
          ctx.say(T.whyOk, 'good');
          ctx.afterVoice(next, 700);
        });
      ctx.say(T.predict);
      ctx.afterVoice(deal, 300);
    };

    // ── VARIER: the plate's débit that fills 2 100 L in 5 minutes ──
    const reverse = (next) => {
      st.view = 'tank';
      st.who = ['Clara', 280];
      st.v = S.tank;
      st.w = 0;
      st.m = S.reverse.t;
      st.rate = S.rate;
      st.plateFrom = S.rate;
      st.mark = S.reverse.v;
      st.markText = '';
      st.counter = '';
      st.formula = `$${texN(S.reverse.v)} \\text{ L en } ${S.reverse.t} \\text{ min}$`;
      paint();
      ctx.say(T.reverse);
      ctx.afterVoice(() => {
        st.plate = true;
        paint();
        const box = askNumber(
          ctx,
          sh,
          {
            q: T.reverseQ,
            small: T.reverseHow,
            id: 'ci-reverse',
            label: T.reverseField,
            unit: 'L/min',
            go: T.askGo,
            key: KEY,
            form: 'reverse',
            judge: (v) => {
              if (v < 50 || v > 600) return { say: 'La pompe débite de 50 à 600 L/min.' };
              st.rate = v;
              st.plateFrom = v;
              pour(S.reverse.t, v);
              const w = v * S.reverse.t;
              if (same(w, S.reverse.v)) {
                st.plate = false;
                return true;
              }
              return { say: w < S.reverse.v ? T.reverseLow(v) : T.reverseHigh(v), family: 'multiplie-divise' };
            },
          },
          () =>
            ctx.later(
              () =>
                ctx.afterVoice(() => {
                  st.formula = `$420 \\times 5 = 2\\,100$`;
                  paint();
                  ctx.say(T.reverseOk, 'good');
                  ctx.afterVoice(next, 700);
                }, 200),
              S.reverse.t * 320 + 300,
            ),
        );
        st.field = box.field;
        setField(st.rate);
      }, 300);
    };

    // ── VARIER: the trip in two parts, Théo's mean of two speeds ──
    const trip = (next) => {
      const [[s1, t1], [s2, t2]] = S.trip.parts;
      const d1 = s1 * t1;
      const d2 = s2 * t2;
      Object.assign(st, {
        view: 'road',
        R: R9,
        roadAt: 0,
        seg: s1,
        shown: 0,
        from: 0,
        flag: null,
        flagLive: false,
        station: S.trip.station,
        ghost: null,
        parts: [],
      });
      st.rate = S.rate;
      st.formula = `$${t1} \\text{ min à } ${s1} \\text{ m/min, puis } ${t2} \\text{ min à } ${texN(s2)} \\text{ m/min}$`;
      paint();
      const runFrom = (from, seg, n, done) => {
        st.from = from;
        st.seg = seg;
        st.shown = 0;
        ctx.sfx.whoosh?.();
        for (let i = 1; i <= n; i += 1)
          ctx.later(() => {
            st.shown = i;
            st.roadAt = from + i * seg;
            paint();
            if (i === n) done?.();
          }, i * 160);
      };
      const part = (q, id, right, from, seg, n, then) => {
        const box = askNumber(
          ctx,
          sh,
          {
            q,
            small: T.partSmall,
            id,
            unit: 'm',
            key: KEY,
            judge: (v) => (same(v, right) ? true : { say: T.partNo(v), family: 'multiplie-divise' }),
          },
          () =>
            runFrom(from, seg, n, () => {
              st.parts = [...st.parts, [from, from + right, `${txtN(right)} m`]];
              st.shown = 0;
              paint();
              then();
            }),
        );
        st.field = box.field;
      };
      ctx.say(T.trip);
      ctx.afterVoice(
        () =>
          part(T.part1Q, 'ci-part1', d1, 0, s1, t1, () =>
            part(T.part2Q, 'ci-part2', d2, d1, s2, t2, () => {
              st.formula = `$${texN(d1)} + ${texN(d2)} = ${texN(S.trip.station)} \\text{ m en } ${t1 + t2} \\text{ min}$`;
              paint();
              ctx.say(T.tripDone, 'good');
              ctx.afterVoice(() => {
                st.ghost = ((s1 + s2) / 2) * (t1 + t2);
                st.R = R9;
                paint();
                ctx.say(T.theoMean);
                ctx.afterVoice(
                  () =>
                    askChoice(ctx, sh, { q: T.meanQ, id: 'ci-mean', list: S.meanList, key: KEY, form: 'trap' }, () => {
                      ctx.say(T.meanOk, 'good');
                      ctx.afterVoice(() => {
                        const box = askNumber(
                          ctx,
                          sh,
                          {
                            q: T.meanTypeQ,
                            small: T.meanSmall,
                            id: 'ci-meantype',
                            unit: 'm/min',
                            key: KEY,
                            form: 'decide',
                            judge: (v) => {
                              const n = t1 + t2;
                              st.parts = [];
                              st.ghost = null;
                              runFrom(0, Math.min(v, 1100), n);
                              return same(v * n, S.trip.station)
                                ? true
                                : { say: T.meanNo(v), family: 'moyenne-des-vitesses' };
                            },
                          },
                          () =>
                            ctx.later(
                              () =>
                                ctx.afterVoice(() => {
                                  st.formula = `$7\\,200 \\div 8 = 900$`;
                                  paint();
                                  ctx.say(T.meanOk2, 'good');
                                  ctx.afterVoice(next, 700);
                                }, 200),
                              (t1 + t2) * 160 + 300,
                            ),
                        );
                        st.field = box.field;
                      }, 400);
                    }),
                  300,
                );
              }, 400);
            }),
          ),
        300,
      );
    };

    // ── VARIER: Théo's 25 ÷ 1,6 ──
    const theo = (next) => {
      st.view = 'ruler';
      st.who = ['Théo', 110];
      st.ruler = {
        max: 50,
        unit: 'kg',
        name: `un sac de ${S.theo.v} L de sable, ${txtN(S.theo.rho)} kg chaque litre`,
        n: 0,
        p: S.theo.rho,
        his: null,
      };
      st.formula = `$25 \\div 1{,}6 \\approx 15{,}6$`;
      paint();
      ctx.say(T.theo);
      ctx.afterVoice(
        () =>
          askChoice(ctx, sh, { q: T.theoQ, id: 'ci-theo', list: S.theoList, key: KEY, form: 'decide' }, () => {
            ctx.say(T.theoOk, 'good');
            ctx.afterVoice(() => {
              const right = S.theo.v * S.theo.rho;
              const box = askNumber(
                ctx,
                sh,
                {
                  q: T.fixQ,
                  small: T.fixSmall,
                  id: 'ci-fix',
                  unit: 'kg',
                  key: KEY,
                  form: 'decide',
                  judge: (v) => {
                    st.ruler.his = v;
                    st.ruler.n = 0;
                    for (let i = 1; i <= S.theo.v; i += 1)
                      ctx.later(() => {
                        st.ruler.n = i;
                        paint();
                      }, i * 60);
                    paint();
                    return same(v, right) ? true : { say: T.fixNo(v), family: 'multiplie-divise' };
                  },
                },
                () =>
                  ctx.later(
                    () =>
                      ctx.afterVoice(() => {
                        st.formula = `$25 \\times 1{,}6 = 40$`;
                        paint();
                        ctx.say(T.fixOk, 'good');
                        ctx.afterVoice(next, 700);
                      }, 200),
                    S.theo.v * 60 + 300,
                  ),
              );
              st.field = box.field;
            }, 400);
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
    beats([live1, ask, fill, dire, predict, reverse, trip, theo, ecrire]).start();
  },
};
