/**
 * « Le service des eaux » — place 1, « La piste » (P1: a speed between km/h and m/s). Above the yard, « la bande de
 * l'heure » (the GPS's printed strip: 43 200 m over 1 h, a tick a minute) that he CUTS by sliding the cutter along its
 * ticks; a one-minute part laid on the table opens at full width (720 m over 1 min, a tick a second) and is cut again;
 * the one-second part laid on the track's plan (10 px a metre) shrinks to 12 m, and the truck runs one piece a second:
 * 84 m in 7 s. Then a piece of 3,5 m over 1 s REPEATED along the ticks (60 copies fuse into a minute, 60 minutes into
 * an hour: 12,6 km). DIRE, PRÉVOIR (the metres of a second typed: his piece on the plan, the truck runs one second; a
 * new speed after a miss), VARIER (the drone the other way; Inès's pace glued along the hour; Bastien's 720 m/s laid on
 * the plan), ÉCRIRE, the window.
 */
import {
  GROUND,
  pisteDecor,
  OPEN,
  PLAN,
  STRIP,
  boardSvg,
  cartSvg,
  cutStrip,
  cutterSvg,
  label,
  openZoneSvg,
  partSvg,
  planPx,
  planSvg,
  round,
  signSvg,
  stripSvg,
  stripX,
  texN,
  tickAt,
  truckSvg,
  txtN,
  who,
  zeroSvg,
  handleSvg,
} from '../field';
import {
  askChoice,
  askEstimate,
  askNumber,
  beats,
  carry,
  clearVerdict,
  glideValue,
  same,
  scene,
  showGesture,
  slide,
} from './common';

/** The strips the place shows: the hour of the truck, its minute. */
const HOUR = { id: 'hour', top: '43 200 m', dur: '1 h', tick: 'minute', part: 'min', sec: 60 };
const MINUTE = { id: 'minute', top: '720 m', dur: '1 min', tick: 'seconde', part: 's', sec: 1 };

export default {
  enter(ctx) {
    const T = ctx.story.talk.piste;
    const S = ctx.place.set;
    const KEY = ctx.place.key;
    const sc = scene(ctx, { id: ctx.place.id, art: pisteDecor() });
    const { sh } = sc;
    const st = {
      strip: null, // HOUR | MINUTE while cutting
      c: 0, // the cuts made
      at: 0, // where the cutter is
      cutting: false,
      pick: false, // a part answers the hand
      hint: false, // the dotted path of the first cut
      glue: null, // { m, word, step, n, max, unit } a piece repeated along the ticks
      plan: { at: 0, pieces: [], icon: 'truck' },
      board: { text: '— km/h', lit: false },
      run: null, // the seconds the truck has run
      formula: '',
      phase: 'intro',
      onPart: null,
      onGlue: null,
    };
    // what the walk reads (apps/web/e2e/water-service.mjs)
    sh.view.wsState = () => ({
      phase: st.phase,
      strip: st.strip?.id ?? null,
      c: st.c,
      cutting: st.cutting,
      pick: st.pick,
      glue: st.glue ? { n: st.glue.n, m: st.glue.m } : null,
      run: st.run,
      plan: st.plan.pieces.map((p) => [p.m, Boolean(p.his)]),
      at: st.plan.at,
      board: st.board.text,
    });

    const glueSvg = () => {
      const g = st.glue;
      if (!g) return '';
      let out = `<rect class="ws-rail" x="${STRIP.x0}" y="${STRIP.y}" width="${STRIP.len}" height="${STRIP.h}" rx="2"/>`;
      for (let i = 0; i <= STRIP.n; i += 1)
        out += `<line class="ws-tick" x1="${stripX(i)}" y1="${STRIP.y + STRIP.h}" x2="${stripX(i)}" y2="${STRIP.y + STRIP.h + (i % 10 ? 7 : 12)}"/>`;
      const w = g.step * STRIP.step;
      for (let k = 0; k < g.n; k += 1)
        out += `<rect class="ws-copy${k === 0 ? ' is-first' : ''}" x="${STRIP.x0 + k * w + 0.75}" y="${STRIP.y}" width="${w - 1.5}" height="${STRIP.h}" rx="2"/>`;
      const end = STRIP.x0 + g.n * w;
      out += label(STRIP.x0 + 4, STRIP.y - 10, g.word, 'ws-caption ws-caption--halo', 'start');
      out += label(STRIP.x0 + STRIP.len / 2, STRIP.y + STRIP.h + 28, `un trait par ${g.unit}`, 'ws-caption');
      out += label(STRIP.x0 + STRIP.len, STRIP.y - 10, `${g.n} × ${g.m}`, 'ws-count-line', 'end');
      if (g.live) out += handleSvg('glue', end, STRIP.y + STRIP.h / 2, true, 'x');
      return out;
    };

    const paint = () => {
      let things = planSvg({
        at: st.plan.at,
        pieces: st.plan.pieces,
        icon: st.plan.icon,
        extra:
          st.run !== null
            ? label(PLAN.x0 + planPx(Math.min(st.plan.at, PLAN.len)), PLAN.y - 44, `t = ${st.run} s`, 'ws-count-line')
            : '',
      });
      things += signSvg(900, GROUND - 96, 20);
      things += boardSvg(790, 392, st.board.text, st.board.lit);
      things += truckSvg(560, GROUND) + cartSvg(700, GROUND, 0.9);
      things += who('Nadia', 70, GROUND + 50, 0.7) + who('Inès', 860, GROUND + 56, 0.66);
      things += who('Malik', 610, GROUND + 56, 0.66) + zeroSvg(150, GROUND + 50, 0.86);
      sc.set('things', things);
      let pieces = '';
      if (st.strip)
        pieces += stripSvg({
          top: st.strip.top,
          dur: st.strip.dur,
          tickWord: st.strip.tick,
          c: st.c,
          live: st.pick,
        });
      if (st.strip && st.cutting) pieces += cutterSvg(st.at, true);
      if (st.hint)
        pieces += `<path class="ws-hint" d="M${stripX(0)} ${STRIP.y - 30}H${stripX(STRIP.n)}" marker-end="url(#ws-arrow)"/><path class="ws-hint-head" d="M${stripX(STRIP.n) - 2} ${STRIP.y - 38}l14 8l-14 8z"/>`;
      if (st.strip && st.strip.id === 'hour' && st.pick) pieces += openZoneSvg(true);
      pieces += glueSvg();
      sc.set('pieces', pieces);
      sc.plate('formula', st.formula, 480, 32, 'ws-formula');
    };

    // ── the cutter, slid along the strip's ticks ──
    slide(ctx, sc, {
      live: (id) => (id === 'cutter' && st.cutting) || (id === 'glue' && st.glue?.live),
      zone: (at) => {
        if (st.cutting && Math.abs(at[1] - (STRIP.y - 14)) < 30) return 'cutter';
        if (st.glue?.live && Math.abs(at[1] - (STRIP.y + STRIP.h / 2)) < 34) return 'glue';
        return null;
      },
      move: (id, at) => {
        if (id === 'cutter') {
          const t = tickAt(at[0], STRIP.x0, STRIP.step, STRIP.n);
          if (t === st.at) return;
          if (t > st.c) ctx.sfx.tap?.();
          st.at = t;
          st.c = Math.max(st.c, t);
          st.hint = false;
          paint();
          return;
        }
        const g = st.glue;
        const n = Math.max(1, Math.min(g.max, Math.round(tickAt(at[0], STRIP.x0, STRIP.step, STRIP.n) / g.step)));
        if (n === g.n) return;
        g.n = n;
        ctx.sfx.tap?.();
        paint();
      },
      end: (id) => {
        clearVerdict(ctx);
        if (id === 'cutter') {
          if (st.c === 0) return;
          st.pick = true;
          paint();
          if (st.c < STRIP.n) ctx.say(T.cutPartly(st.c));
          showGesture(ctx, sh, st.strip.id === 'hour' ? T.pickQ : T.secQ, T.pickHow);
          return;
        }
        st.onGlue?.(st.glue.n);
      },
    });

    // ── the parts, carried to the table (to open) or onto the plan (to lay) ──
    const partOf = (id) => {
      const i = Number(id.split('-')[1]);
      return cutStrip(1, STRIP.n, st.c).parts[i];
    };
    const TABLE = Array.from({ length: 13 }, (_, k) => ({
      c: [STRIP.x0 + 30 + k * 65, OPEN.y + OPEN.h / 2],
      to: 'table',
    }));
    const ONPLAN = Array.from({ length: 13 }, (_, k) => ({ c: [PLAN.x0 + 30 + k * 65, PLAN.y + 4], to: 'plan' }));
    carry(ctx, sc, {
      radius: 60,
      piece: (id) => {
        if (!st.pick || !id.startsWith('part-')) return null;
        const p = partOf(id);
        if (!p) return null;
        const x0 = stripX(p.from);
        const w = stripX(p.to) - x0;
        const words = `${p.steps} ${st.strip.part}`;
        return {
          at: [x0 + w / 2, STRIP.y + STRIP.h / 2],
          svg: (x, y) => partSvg(x, y, Math.min(w, 260), words),
        };
      },
      targets: () => (st.strip?.id === 'hour' ? [...TABLE, ...ONPLAN] : ONPLAN),
      drop: (id, slot) => {
        ctx.touch?.();
        clearVerdict(ctx);
        return st.onPart?.(partOf(id), slot.to) ?? false;
      },
      click: (id) => {
        if (!st.pick) return;
        clearVerdict(ctx);
        st.onPart?.(partOf(id), st.strip.id === 'hour' ? 'table' : 'plan');
      },
    });

    const goals = (k) =>
      sh.goals(
        [
          { text: T.goalCut, done: k > 0 },
          { text: T.goalGlue, done: k > 1 },
        ],
        ctx.place.name,
      );

    /** The truck drives `secs` seconds on the plan, a piece of `m` metres each second, then `done`. */
    const drive = (m, secs, done, { lay = true, ms = 650 } = {}) => {
      st.run = 0;
      st.plan.at = 0;
      ctx.sfx.whoosh?.();
      for (let k = 1; k <= secs; k += 1)
        ctx.later(() => {
          st.run = k;
          st.plan.at = round(m * k, 6);
          if (lay) st.plan.pieces.push({ from: round(m * (k - 1), 6), m, row: 0 });
          ctx.sfx.tap?.();
          paint();
          if (k === secs) done?.();
        }, k * ms);
    };

    // ── VIVRE 1: couper l'heure ──
    const live1 = (next) => {
      st.phase = 'cut';
      paint();
      ctx.say(T.hello);
      ctx.afterVoice(() => {
        ctx.say(T.plan);
        st.strip = HOUR;
        st.formula = '$43{,}2 \\text{ km/h}$';
        paint();
        ctx.afterVoice(() => {
          goals(0);
          ctx.say(T.truck);
          st.cutting = true;
          st.hint = true;
          paint();
          showGesture(ctx, sh, T.cutQ, T.cutHow);
          st.onPart = (p, to) => {
            if (st.strip.id === 'hour') {
              if (p.steps > 1) {
                ctx.sfx.bad();
                ctx.say(T.longNo(p.steps), 'bad');
                ctx.learn.miss('duree', {});
                return false;
              }
              if (to === 'plan') {
                ctx.sfx.bad();
                st.plan.pieces = [{ from: 0, m: 720, his: true, row: 0, label: '1 min' }];
                paint();
                ctx.say(T.minuteOnPlan, 'bad');
                ctx.later(() => {
                  st.plan.pieces = [];
                  paint();
                }, 2600);
                return false;
              }
              // the part of one minute, opened at full width: cut again, at each second
              ctx.sfx.good();
              st.strip = MINUTE;
              st.c = 0;
              st.at = 0;
              st.pick = false;
              st.formula = '$43\\,200 \\text{ m} \\div 60 = 720 \\text{ m en } 1 \\text{ min}$';
              paint();
              ctx.say(T.opened, 'good');
              ctx.afterVoice(() => showGesture(ctx, sh, T.cutAgainQ, T.cutHow), 200);
              return true;
            }
            if (p.steps > 1) {
              ctx.sfx.bad();
              ctx.say(T.longSecNo(p.steps), 'bad');
              return false;
            }
            // the piece of one second, laid on the plan: it shrinks to the plan's scale, the truck runs
            ctx.sfx.good();
            st.pick = false;
            st.cutting = false;
            sh.setDock();
            st.formula = '$720 \\text{ m} \\div 60 = 12 \\text{ m en } 1 \\text{ s}$';
            glideValue(
              ctx,
              1.4,
              12,
              (v) => {
                st.plan.pieces = [{ from: 0, m: round(v, 3), row: 0, label: '1 s' }];
                paint();
              },
              () => {
                st.plan.pieces = [{ from: 0, m: 12, row: 0, label: '12 m en 1 s' }];
                paint();
                ctx.say(T.laid);
                ctx.afterVoice(() => {
                  st.plan.pieces = [];
                  drive(12, 7, () => {
                    st.formula = '$\\dfrac{43\\,200 \\text{ m}}{3\\,600 \\text{ s}} = 12 \\text{ m/s}$';
                    paint();
                    ctx.say(T.named1, 'good');
                    ctx.afterVoice(() => {
                      goals(1);
                      next();
                    }, 900);
                  });
                }, 200);
              },
              { n: 10, ms: 45 },
            );
            return true;
          };
        }, 300);
      }, 300);
    };

    /** A piece repeated along the ticks: `g` { m, word, step, max, unit }; `onEnd(n)` decides. */
    const glueStep = (g, q, onEnd) => {
      st.glue = { ...g, n: 1, live: true };
      paint();
      showGesture(ctx, sh, q, T.glueHow);
      st.onGlue = (n) => onEnd(n);
    };

    // ── VIVRE 2: recoller l'heure ──
    const live2 = (next) => {
      st.phase = 'glue';
      st.strip = null;
      st.run = null;
      st.plan = { at: 0, pieces: [], icon: 'truck' };
      st.board = { text: '? km/h', lit: false };
      st.formula = '$3{,}5 \\text{ m en } 1 \\text{ s}$';
      paint();
      ctx.say(T.bike);
      ctx.afterVoice(
        () =>
          glueStep({ m: '3,5 m', word: '3,5 m en 1 s', step: 1, max: 60, unit: 'seconde' }, T.glueQ, (n) => {
            if (n < 60) {
              ctx.sfx.bad();
              ctx.say(T.glueShort(n), 'bad');
              return;
            }
            ctx.sfx.good();
            st.formula = '$3{,}5 \\times 60 = 210 \\text{ m en } 1 \\text{ min}$';
            st.glue = { m: '210 m', word: '210 m en 1 min', step: 1, max: 60, unit: 'minute', n: 1, live: false };
            paint();
            ctx.say(T.fused, 'good');
            ctx.afterVoice(
              () =>
                glueStep({ m: '210 m', word: '210 m en 1 min', step: 1, max: 60, unit: 'minute' }, T.glueMinQ, (k) => {
                  if (k < 60) {
                    ctx.sfx.bad();
                    ctx.say(T.glueShortMin(k), 'bad');
                    return;
                  }
                  ctx.sfx.good();
                  st.glue.live = false;
                  st.formula = '$210 \\times 60 = 12\\,600 \\text{ m} = 12{,}6 \\text{ km en } 1 \\text{ h}$';
                  st.board = { text: '12,6 km/h', lit: true };
                  sh.setDock();
                  paint();
                  ctx.say(T.glued, 'good');
                  ctx.afterVoice(() => {
                    goals(2);
                    next();
                  }, 900);
                }),
              300,
            );
          }),
        300,
      );
    };

    // ── DIRE ──
    const dire = (next) => {
      sh.goals(null);
      st.glue = null;
      st.strip = null;
      st.phase = 'dire';
      st.formula = '$\\dfrac{43\\,200 \\text{ m}}{3\\,600 \\text{ s}} = 12 \\text{ m/s}$';
      paint();
      askChoice(ctx, sh, { q: T.dire1Q, id: 'pi-dire1', list: S.dire1, key: KEY, form: 'explain' }, () => {
        ctx.say(T.named2, 'good');
        ctx.afterVoice(() => {
          st.formula = '$1 \\text{ m/s}$';
          paint();
          askChoice(ctx, sh, { q: T.dire2Q, id: 'pi-dire2', list: S.dire2, key: KEY, form: 'explain' }, () => {
            st.formula = '$1 \\times 3\\,600 = 3\\,600 \\text{ m en } 1 \\text{ h}$';
            paint();
            ctx.say(T.named3, 'good');
            ctx.afterVoice(next, 700);
          });
        }, 500);
      });
    };

    // ── PRÉVOIR: the metres of one second, typed; his piece laid, the truck runs one second; a new speed after a miss ──
    const predict = (next) => {
      st.phase = 'predict';
      let k = 0;
      const deal = () => {
        const v = S.predict[k % S.predict.length];
        const right = round(v / 3.6, 6);
        st.plan = { at: 0, pieces: [], icon: 'truck' };
        st.run = null;
        st.board = { text: `${txtN(v)} km/h`, lit: false };
        st.formula = `$${texN(v)} \\text{ km/h}$`;
        paint();
        askEstimate(
          ctx,
          sh,
          {
            q: T.estimateQ(v),
            choices: [
              ['grand', T.estBig(v)],
              ['petit', T.estSmall(v)],
            ],
            id: `pi-est-${k}`,
          },
          () =>
            askNumber(
              ctx,
              sh,
              {
                q: T.predictQ(v),
                small: T.predictSmall,
                id: `pi-pred-${k}`,
                unit: 'm',
                key: KEY,
                form: 'predict',
                ev: [KEY, right],
                judge: (h) => {
                  const ok = same(h, right);
                  st.plan.pieces = [
                    { from: 0, m: Math.max(0, h), his: true, row: 1, label: `ta pièce : ${txtN(h)} m` },
                  ];
                  paint();
                  ctx.later(
                    () =>
                      drive(right, 1, () => {
                        st.plan.pieces.push({ from: 0, m: right, row: 0 });
                        paint();
                      }),
                    300,
                  );
                  if (ok) {
                    ctx.later(() => ctx.afterVoice(next, 900), 1400);
                    return true;
                  }
                  ctx.later(
                    () =>
                      ctx.afterVoice(() => {
                        k += 1;
                        deal();
                      }, 1600),
                    1400,
                  );
                  const family = same(h, (v * 1000) / 60) ? 'soixante' : h > v ? 'sens' : undefined;
                  return { say: T.predNo(h), next: true, ...(family ? { family } : {}) };
                },
              },
              () => ctx.say(T.predOk, 'good'),
            ),
        );
      };
      ctx.say(T.predict);
      ctx.afterVoice(deal, 300);
    };

    // ── VARIER: the drone, the other way ──
    const drone = (next) => {
      st.phase = 'drone';
      st.plan = { at: 0, pieces: [], icon: 'drone' };
      st.run = null;
      st.board = { text: '? km/h', lit: false };
      st.formula = '$17 \\text{ m/s}$';
      paint();
      ctx.say(T.drone);
      ctx.afterVoice(
        () =>
          askNumber(
            ctx,
            sh,
            {
              q: T.droneQ,
              small: T.droneSmall,
              id: 'pi-drone',
              unit: 'km/h',
              key: KEY,
              form: 'reverse',
              ev: [KEY, 61.2],
              judge: (v) => {
                st.board = { text: `${txtN(v)} km/h`, lit: true };
                paint();
                if (same(v, 61.2)) return true;
                if (same(v, 1020)) return { say: T.droneMin, family: 'soixante' };
                if (same(v, 61200)) return { say: T.droneM };
                return { say: T.droneNo(v), ...(v < 17 ? { family: 'sens' } : {}) };
              },
            },
            () => {
              st.formula = '$17 \\times 3{,}6 = 61{,}2 \\text{ km/h}$';
              drive(
                17,
                4,
                () => {
                  ctx.say(T.droneOk, 'good');
                  ctx.afterVoice(next, 900);
                },
                { lay: false, ms: 500 },
              );
            },
          ),
        300,
      );
    };

    // ── VARIER: the trap — a pace is not a speed ──
    const pace = (next) => {
      st.phase = 'pace';
      st.plan = { at: 0, pieces: [], icon: 'truck' };
      st.run = null;
      st.board = { text: '? km/h', lit: false };
      st.formula = '$5 \\text{ min/km}$';
      paint();
      ctx.say(T.pace);
      ctx.afterVoice(() => {
        ctx.say(T.paceBastien);
        ctx.afterVoice(
          () =>
            glueStep({ m: '1 km', word: '1 km en 5 min', step: 5, max: 12, unit: 'minute' }, T.paceGlueQ, (n) => {
              if (n < 12) {
                ctx.sfx.bad();
                ctx.say(T.paceShort(n), 'bad');
                return;
              }
              ctx.sfx.good();
              st.glue.live = false;
              st.formula = '$12 \\times 5 \\text{ min} = 60 \\text{ min} = 1 \\text{ h}$';
              paint();
              ctx.say(T.paceGlued);
              ctx.afterVoice(
                () =>
                  askNumber(
                    ctx,
                    sh,
                    {
                      q: T.paceQ,
                      small: T.paceSmall,
                      id: 'pi-pace',
                      unit: 'km/h',
                      key: KEY,
                      form: 'trap',
                      ev: [KEY, 12],
                      judge: (v) => {
                        st.board = { text: `${txtN(v)} km/h`, lit: true };
                        paint();
                        if (same(v, 12)) return true;
                        if (same(v, 18)) return { say: T.pace18, family: 'allure' };
                        return { say: T.paceNo(v), family: 'allure' };
                      },
                    },
                    () => {
                      ctx.say(T.paceOk, 'good');
                      ctx.afterVoice(next, 900);
                    },
                  ),
                300,
              );
            }),
          300,
        );
      }, 300);
    };

    // ── VARIER: Bastien's 720 m/s, his piece laid on the plan ──
    const bastien = (next) => {
      st.phase = 'bastien';
      st.glue = null;
      st.board = { text: '— km/h', lit: false };
      st.plan = {
        at: 0,
        pieces: [
          { from: 0, m: 720, his: true, row: 0, label: `${T.bastienPiece} : 720 m en 1 s, ${txtN(720 / 84, 1)} plans` },
        ],
        icon: 'truck',
      };
      st.formula = '$43\\,200 \\div 60 = 720$';
      paint();
      ctx.say(T.bastien);
      ctx.afterVoice(
        () =>
          askChoice(ctx, sh, { q: T.bastienQ, id: 'pi-bastien', list: S.bastienList, key: KEY, form: 'decide' }, () => {
            ctx.say(T.bastienOk, 'good');
            ctx.afterVoice(
              () =>
                askNumber(
                  ctx,
                  sh,
                  {
                    q: T.fixQ,
                    small: T.fixSmall,
                    id: 'pi-fix',
                    unit: 'm/s',
                    key: KEY,
                    form: 'decide',
                    judge: (v) => (same(v, 12) ? true : { say: T.fixNo(v), family: 'soixante' }),
                  },
                  () => {
                    st.plan.pieces = [{ from: 0, m: 12, row: 0, label: '12 m en 1 s' }];
                    st.formula = '$720 \\div 60 = 12 \\text{ m/s}$';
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
    beats([live1, live2, dire, predict, drone, pace, bastien, ecrire]).start();
  },
};
