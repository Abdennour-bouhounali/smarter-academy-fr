/**
 * « Le service des eaux » — place 2, « Le banc des pompes » (P2: a flow in another unit). The pumps' test bench: the
 * pump n° 3's plate (450 L/min), the depot's big clock whose hands he WINDS about their centre (6° a step: a second, a
 * minute) — the water runs as long as he winds, and what the bucket and the cages hold is always the flow times the
 * duration the hands show (turning back lowers the water); the goal is judged when he lets go. One second: 7,5 L in
 * the 10 L bucket; one hour: 27 cages of 1 m³. DIRE, PRÉVOIR (a flow typed in its new unit: HIS line on the gauge, the
 * water runs to the real one; a new pump after a miss), VARIER (the hydrant wound for an hour: 60 cages; the truck's
 * closed tank: a volume is not a flow; Bastien's 42 000 L/min run for a minute), ÉCRIRE, the window.
 */
import {
  CAGES,
  pompesDecor,
  CLOCK,
  bucketSvg,
  cagesSvg,
  clockAngle,
  clockSvg,
  gaugeSvg,
  label,
  nozzleSvg,
  plateSvg,
  pourFor,
  round,
  stepsOf,
  tankSvg,
  texN,
  unitTex,
  who,
  windHand,
  zeroSvg,
} from '../field';
import {
  askChoice,
  askEstimate,
  askNumber,
  beats,
  clearVerdict,
  glideValue,
  same,
  scene,
  showGesture,
  slide,
} from './common';

export default {
  enter(ctx) {
    const T = ctx.story.talk.pompes;
    const S = ctx.place.set;
    const KEY = ctx.place.key;
    const sc = scene(ctx, { id: ctx.place.id, art: pompesDecor() });
    const { sh } = sc;
    const st = {
      phase: 'intro',
      perMin: S.pump,
      hand: null, // the hand that answers his hand: 'sec' | 'min' | null
      sec: 0, // the second hand's steps
      min: null, // the minute hand's steps (null: not on the dial)
      acc: 0,
      last: 0,
      bucket: true, // the bucket under the nozzle
      showWater: true,
      plate: ['Pompe n° 3', '450 L/min'],
      gauge: null, // { real, his, unit, showReal }
      tank: false,
      note: '',
      formula: '$450 \\text{ L en } 1 \\text{ min}$',
      onHand: null,
    };
    const seconds = () => (st.min !== null ? st.min * 60 : 0) + st.sec;
    sh.view.wsState = () => ({
      phase: st.phase,
      hand: st.hand,
      sec: st.sec,
      min: st.min,
      litres: pourFor(st.perMin, seconds(), { bucket: st.bucket }).litres,
      cages: pourFor(st.perMin, seconds(), { bucket: st.bucket }).cages,
      gauge: st.gauge,
    });

    const paint = () => {
      const p = pourFor(st.perMin, seconds(), { bucket: st.bucket });
      let things = plateSvg(st.plate);
      things += clockSvg({ sec: st.sec, min: st.min, live: st.hand });
      things += nozzleSvg(st.showWater && st.hand !== null && seconds() > 0, !st.bucket || p.litres > 10);
      if (st.bucket) things += bucketSvg(p.bucket, p.litres > 10);
      if (st.gauge) things += gaugeSvg(st.gauge);
      else if (st.tank) things += tankSvg(560, 360);
      else if (st.showWater) things += cagesSvg(p.cages, p.part);
      if (st.note) things += label(CAGES.x + 252, CAGES.y - 16, st.note, 'ws-caption ws-caption--halo');
      things += who('Nadia', 60, 700, 0.62) + zeroSvg(150, 700, 0.76) + who('Malik', 250, 700, 0.6);
      things += who('Inès', 350, 700, 0.6);
      sc.set('things', things);
      sc.set('pieces', '');
      sc.plate('formula', st.formula, 480, 32, 'ws-formula');
    };

    // ── a hand of the clock, wound about its centre ──
    slide(ctx, sc, {
      live: (id) => id === st.hand,
      zone: (at) => (st.hand && Math.hypot(at[0] - CLOCK.cx, at[1] - CLOCK.cy) < CLOCK.r + 30 ? st.hand : null),
      start: (id, at) => {
        st.acc = (id === 'sec' ? st.sec : st.min) * 6;
        st.last = clockAngle(CLOCK.cx, CLOCK.cy, at[0], at[1]);
        // a press on the dial far from the hand's end starts from where the hand is: no jump
        const near = Math.abs(((st.last - st.acc + 540) % 360) - 180) < 30;
        if (!near) st.last = st.acc % 360;
      },
      move: (id, at) => {
        const r = windHand(st.acc, st.last, clockAngle(CLOCK.cx, CLOCK.cy, at[0], at[1]));
        st.acc = r.acc;
        st.last = r.last;
        const n = stepsOf(st.acc);
        if (id === 'sec' && n !== st.sec) {
          st.sec = n;
          ctx.sfx.tap?.();
          paint();
        } else if (id === 'min' && n !== st.min) {
          st.min = n;
          ctx.sfx.tap?.();
          paint();
        }
      },
      end: (id) => {
        clearVerdict(ctx);
        st.onHand?.(id === 'sec' ? st.sec : st.min);
      },
    });

    const goals = (k) =>
      sh.goals(
        [
          { text: T.goalSec, done: k > 0 },
          { text: T.goalHour, done: k > 1 },
        ],
        ctx.place.name,
      );

    // ── VIVRE 1: une seconde ──
    const live1 = (next) => {
      st.phase = 'second';
      paint();
      ctx.say(T.hello);
      ctx.afterVoice(() => {
        ctx.say(T.plate);
        ctx.afterVoice(() => {
          goals(0);
          ctx.say(T.second);
          st.hand = 'sec';
          paint();
          showGesture(ctx, sh, T.windQ, T.windHow);
          st.onHand = (t) => {
            if (t === 0) return;
            const l = round(st.perMin * (t / 60), 6);
            if (t === 1) {
              ctx.sfx.good();
              st.hand = null;
              st.plate = [...st.plate, '7,5 L/s'];
              st.formula = '$\\dfrac{450 \\text{ L}}{60 \\text{ s}} = 7{,}5 \\text{ L/s}$';
              sh.setDock();
              paint();
              ctx.say(T.secOk, 'good');
              ctx.afterVoice(() => {
                goals(1);
                next();
              }, 900);
              return;
            }
            ctx.sfx.bad();
            ctx.say(t === 60 ? T.minuteFull : T.over(t, l), 'bad');
          };
        }, 300);
      }, 300);
    };

    /** The minute hand wound for an hour at `perMin` → `done()`; `short(m)` says a turn not done. */
    const hourStep = (q, short, done) => {
      st.bucket = false;
      st.sec = 0;
      st.min = 0;
      st.hand = 'min';
      paint();
      showGesture(ctx, sh, q, T.windMinHow);
      st.onHand = (m) => {
        if (m === 0) return;
        if (m < 60) {
          ctx.sfx.bad();
          ctx.say(short(m), 'bad');
          return;
        }
        ctx.sfx.good();
        st.hand = null;
        sh.setDock();
        paint();
        done();
      };
    };

    // ── VIVRE 2: une heure ──
    const live2 = (next) => {
      st.phase = 'hour';
      st.formula = '$450 \\text{ L en } 1 \\text{ min}$';
      ctx.say(T.hour);
      paint();
      ctx.afterVoice(
        () =>
          hourStep(
            T.windMinQ,
            (m) => T.hourShort(m, st.perMin * m),
            () => {
              st.plate = [...st.plate, '27 m³/h'];
              st.formula = '$450 \\times 60 = 27\\,000 \\text{ L} = 27 \\text{ m}^3 \\text{ en } 1 \\text{ h}$';
              paint();
              ctx.say(T.hourOk, 'good');
              ctx.afterVoice(() => {
                goals(2);
                next();
              }, 900);
            },
          ),
        300,
      );
    };

    // ── DIRE ──
    const dire = (next) => {
      sh.goals(null);
      st.phase = 'dire';
      st.formula = '$450 \\text{ L/min}$';
      paint();
      askChoice(ctx, sh, { q: T.dire1Q, id: 'po-dire1', list: S.dire1, key: KEY, form: 'explain' }, () => {
        st.formula = '$450 \\div 60 = 7{,}5 \\text{ L/s}$';
        paint();
        ctx.say(T.named1, 'good');
        ctx.afterVoice(() => {
          st.formula = '$27\\,000 \\text{ L/h} = 27 \\text{ m}^3\\text{/h}$';
          paint();
          askChoice(ctx, sh, { q: T.dire2Q, id: 'po-dire2', list: S.dire2, key: KEY, form: 'explain' }, () => {
            ctx.say(T.named2, 'good');
            ctx.afterVoice(next, 700);
          });
        }, 500);
      });
    };

    // ── PRÉVOIR: a flow typed in its new unit; HIS line on the gauge, the water runs to the real one ──
    const predict = (next) => {
      st.phase = 'predict';
      st.min = null;
      st.sec = 0;
      st.showWater = false;
      let k = 0;
      const deal = () => {
        const c = S.predict[k % S.predict.length];
        st.gauge = null;
        st.sec = 0;
        st.min = null;
        st.formula = `$${texN(c.v)} ${unitTex(c.from)}$`;
        paint();
        askEstimate(
          ctx,
          sh,
          {
            q: T.estimateQ(c),
            choices: [
              ['grand', T.estBig(c.v)],
              ['petit', T.estSmall(c.v)],
            ],
            id: `po-est-${k}`,
          },
          () =>
            askNumber(
              ctx,
              sh,
              {
                q: T.predictQ(c),
                small: T.predictSmall,
                id: `po-pred-${k}`,
                unit: c.to,
                key: KEY,
                form: 'predict',
                ev: [KEY, c.right],
                judge: (v) => {
                  const ok = same(v, c.right);
                  st.gauge = { real: 0, his: v, unit: c.to, showReal: true, top: c.right };
                  st.formula = `$${texN(c.v)} ${unitTex(c.from)} \\to ${unitTex(c.to)}$`;
                  paint();
                  glideValue(
                    ctx,
                    0,
                    c.right,
                    (x) => {
                      st.gauge = { ...st.gauge, real: round(x, 4) };
                      st.sec = Math.round((x / c.right) * 60) % 61;
                      paint();
                    },
                    () => {
                      st.gauge = { ...st.gauge, real: c.right };
                      paint();
                    },
                    { n: 16, ms: 60 },
                  );
                  if (ok) {
                    ctx.later(() => ctx.afterVoice(next, 900), 1300);
                    return true;
                  }
                  ctx.later(
                    () =>
                      ctx.afterVoice(() => {
                        k += 1;
                        deal();
                      }, 1600),
                    1300,
                  );
                  // the volume converted and the duration forgotten; or the number gone the wrong way
                  const family =
                    same(v, c.v * 1000) || same(v, c.v / 1000)
                      ? 'duree'
                      : v > c.v !== c.right > c.v
                        ? 'sens'
                        : undefined;
                  return { say: T.predNo(v, c.to), next: true, ...(family ? { family } : {}) };
                },
              },
              () => ctx.say(T.predOk, 'good'),
            ),
        );
      };
      ctx.say(T.predict);
      ctx.afterVoice(deal, 300);
    };

    // ── VARIER: the hydrant, an hour wound: 60 cages ──
    const hydrant = (next) => {
      st.phase = 'hydrant';
      st.gauge = null;
      st.showWater = true;
      st.perMin = S.hydrant;
      st.plate = ['Poteau incendie', '1 000 L/min'];
      st.formula = '$1\\,000 \\text{ L en } 1 \\text{ min}$';
      ctx.say(T.hydrant);
      paint();
      ctx.afterVoice(
        () =>
          hourStep(
            T.hydrantQ,
            (m) => T.hourShort(m, st.perMin * m),
            () =>
              askNumber(
                ctx,
                sh,
                {
                  q: T.hydrantNumQ,
                  small: T.hydrantSmall,
                  id: 'po-hydrant',
                  unit: 'm³/h',
                  key: KEY,
                  form: 'reverse',
                  ev: [KEY, 60],
                  judge: (v) => {
                    if (same(v, 60)) return true;
                    if (same(v, 1000)) return { say: T.hydrantL, family: 'duree' };
                    if (same(v, 60000)) return { say: T.hydrantLH, family: 'volume' };
                    return { say: T.hydrantNo(v) };
                  },
                },
                () => {
                  st.formula = '$1\\,000 \\times 60 = 60\\,000 \\text{ L} = 60 \\text{ m}^3 \\text{ en } 1 \\text{ h}$';
                  paint();
                  ctx.say(T.hydrantOk, 'good');
                  ctx.afterVoice(next, 900);
                },
              ),
          ),
        300,
      );
    };

    // ── VARIER: the trap — the truck's closed tank pours nothing: a volume is not a flow ──
    const tank = (next) => {
      st.phase = 'tank';
      st.min = null;
      st.sec = 0;
      st.showWater = false;
      st.tank = true;
      st.plate = ['Le camion', '3,5 m³'];
      st.formula = '$3{,}5 \\text{ m}^3$';
      paint();
      ctx.say(T.tank);
      ctx.afterVoice(() => {
        ctx.say(T.tankRun);
        glideValue(
          ctx,
          0,
          60,
          (x) => {
            st.sec = Math.round(x);
            paint();
          },
          null,
          { n: 20, ms: 60 },
        );
        ctx.afterVoice(
          () =>
            askChoice(ctx, sh, { q: T.tankQ, id: 'po-tank', list: S.tankList, key: KEY, form: 'trap' }, () => {
              ctx.say(T.tankOk, 'good');
              ctx.afterVoice(
                () =>
                  askNumber(
                    ctx,
                    sh,
                    {
                      q: T.tankLQ,
                      small: T.tankLSmall,
                      id: 'po-tank-l',
                      unit: 'L',
                      key: KEY,
                      form: 'trap',
                      judge: (v) => (same(v, 3500) ? true : { say: T.tankLNo(v), family: 'volume' }),
                    },
                    () => {
                      st.formula = '$3{,}5 \\times 1\\,000 = 3\\,500 \\text{ L}$';
                      paint();
                      ctx.say(T.tankLOk, 'good');
                      ctx.afterVoice(next, 900);
                    },
                  ),
                400,
              );
            }),
          300,
        );
      }, 300);
    };

    // ── VARIER: Bastien's 42 000 L/min, run for one minute ──
    const bastien = (next) => {
      st.phase = 'bastien';
      st.tank = false;
      st.showWater = true;
      st.bucket = false;
      st.perMin = 42000;
      st.min = null;
      st.sec = 0;
      st.note = T.bastienRun;
      st.plate = ['Bastien', '42 000 L/min'];
      st.formula = '$42 \\text{ m}^3\\text{/h} = 42\\,000 \\text{ L/min} \\; ?$';
      paint();
      ctx.say(T.bastien);
      glideValue(
        ctx,
        0,
        60,
        (x) => {
          st.sec = Math.round(x);
          paint();
        },
        null,
        { n: 20, ms: 70 },
      );
      ctx.afterVoice(
        () =>
          askChoice(ctx, sh, { q: T.bastienQ, id: 'po-bastien', list: S.bastienList, key: KEY, form: 'decide' }, () => {
            ctx.say(T.bastienOk, 'good');
            ctx.afterVoice(
              () =>
                askNumber(
                  ctx,
                  sh,
                  {
                    q: T.fixQ,
                    small: T.fixSmall,
                    id: 'po-fix',
                    unit: 'L/min',
                    key: KEY,
                    form: 'decide',
                    judge: (v) => (same(v, 700) ? true : { say: T.fixNo(v), family: 'duree' }),
                  },
                  () => {
                    st.perMin = 700;
                    st.note = '';
                    st.plate = ['Bastien', '700 L/min'];
                    st.formula = '$42\\,000 \\div 60 = 700 \\text{ L/min}$';
                    paint();
                    ctx.say(T.fixOk, 'good');
                    ctx.afterVoice(next, 900);
                  },
                ),
              400,
            );
          }),
        300,
      );
    };

    // ── ÉCRIRE ──
    const ecrire = () => {
      st.phase = 'copy';
      sh.setDock();
      ctx.say(T.copy);
      ctx.copyAfterVoice(sh.view, S.copy, (first) => {
        if (first) ctx.learn.ok(KEY, 'write');
        ctx.windowOf(KEY, () => ctx.finish());
      });
    };

    paint();
    beats([live1, live2, dire, predict, hydrant, tank, bastien, ecrire]).start();
  },
};
