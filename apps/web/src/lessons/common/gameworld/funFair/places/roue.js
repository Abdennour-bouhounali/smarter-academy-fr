/**
 * « La fête foraine » — place 1, « La grande roue » (P1, image-point: where a point of the wheel arrives when the wheel
 * turns by an angle, in a sens, about its hub). VIVRE 1: he turns the wheel by its rim (its motor's sens only, two
 * crans of 30°) to bring Maëlle's green nacelle to the quai — every lamp travels on its own circle, its trail long at
 * the rim, short near the hub. VIVRE 2: the technician's rope, tied at the hub, laid on a burnt lamp (its length locks)
 * then swung — the ring reads the angle and the sens —; the boom lift's basket drives under its end; « Tourner la roue »
 * runs the asked rotation and the lamp stops where the wheel takes it: in his basket, or not (HIS distance, HIS angle,
 * HIS sens told). DIRE, PRÉVOIR (a lamp, an angle and a sens dealt; a miss: a new case), VARIER (the angle read back
 * from a photo, 65° ↻ or 295° ↺; the long trail of the rim's lamp; Jules's basket turned the other way), ÉCRIRE.
 * Design: docs/reports/DESIGN_2D_ROTATION.md « Place 1 ».
 */
import {
  ARROW,
  WHEEL,
  angleOf,
  arcSvg,
  label,
  lampSvg,
  liftSvg,
  norm180,
  norm360,
  polar,
  reading,
  ringSvg,
  ropeSnap,
  roueDecor,
  signed,
  trailSvg,
  basketVerdict,
  wheelM,
  wheelPx,
  wheelSvg,
  who,
  zeroSvg,
} from '../field';
import { askAngle, askChoice, askEstimate, beats, clearVerdict, dock, glideValue, handle, scene } from './common';

/** The basket's rest, at the top of the boom lift, before he places it. */
const REST = [842, 520];
/** The green nacelle (its spoke's index) and the turn the wheel starts from. */
const GREEN = 7;
const ROPE0 = { len: 4, ang: 300 };

export default {
  enter(ctx) {
    const T = ctx.story.talk.roue;
    const S = ctx.place.set;
    const KEY = ctx.place.key;
    const sc = scene(ctx, { id: ctx.place.id, art: roueDecor() });
    const { sh } = sc;
    const st = {
      phase: 'intro',
      turn: -60, // the wheel's angle (cumulative, ↺ positive)
      green: GREEN,
      lamps: [], // { id, r, a0, t0, burnt, lit, show }
      marks: [], // { id, r, a, cls }: a photo, his stop, Jules's basket — fixed to the ground, not to the wheel
      trails: [], // { r, from, d }
      ring: null, // { from, to }
      rope: null, // { len, ang, locked, live, on }
      basket: REST,
      his: false,
      rim: false,
      people: [],
      formula: '',
    };
    const lampAt = (l) => norm360(l.a0 + st.turn - l.t0);
    const lamp = (id) => st.lamps.find((l) => l.id === id);
    // what the walk reads (apps/web/e2e/fun-fair.mjs)
    sh.view.ffState = () => ({
      phase: st.phase,
      turn: norm360(st.turn),
      rope: st.rope ? { len: st.rope.len, ang: st.rope.ang, locked: st.rope.locked } : null,
      lamps: st.lamps.map((l) => ({ id: l.id, r: l.r, a: lampAt(l), burnt: l.burnt })),
      basket: st.basket,
      rim: st.rim,
    });

    const paint = () => {
      let things = wheelSvg(st.turn, { green: st.green });
      st.trails.forEach((t) => {
        things += trailSvg(t.r, t.from, t.d);
      });
      st.marks.forEach((m) => {
        const [x, y] = wheelPx(polar(m.r, m.a));
        things += `<g class="ff-mark ${m.cls ?? ''}" data-ff-mark="${m.id}"><circle cx="${x}" cy="${y}" r="13"/>${label(x, y - 19, m.text ?? '', 'ff-caption ff-caption--halo')}</g>`;
        if (m.arc) things += arcSvg(WHEEL.x, WHEEL.y, m.r * WHEEL.k, m.arc[0], m.arc[1], 'ff-his-arc', true);
      });
      st.lamps.forEach((l) => {
        things += lampSvg(l.id, l.r, lampAt(l), { lit: !l.burnt, burnt: l.burnt });
        if (l.name || l.show) {
          const [x, y] = wheelPx(polar(l.r, lampAt(l)));
          things += label(
            x + 16,
            y - 12,
            `${l.name ?? ''}${l.show ? ` ${l.r} m` : ''}`,
            'ff-caption ff-caption--halo',
            'start',
          );
        }
      });
      if (st.ring) things += ringSvg(st.ring.from, st.ring.to);
      things += liftSvg(st.basket[0], st.basket[1] - 18, st.his);
      things += zeroSvg(58, WHEEL.ground, 0.86) + who('Mme Roussel', 146, WHEEL.ground);
      st.people.forEach((p, i) => {
        things += who(p, 228 + i * 70, WHEEL.ground);
      });
      sc.set('things', things);
      sc.set('pieces', st.rope ? ropeView() : '');
      sc.plate('formula', st.formula, 480, 30, 'ff-formula');
      if (st.ring) {
        const { alpha, sens } = reading(st.ring.to - st.ring.from);
        sc.plate(
          'ring',
          alpha ? `$${alpha}^\\circ$ ${ARROW[sens]}` : '$0^\\circ$',
          WHEEL.x,
          WHEEL.y + 70,
          'ff-ring-read',
        );
      } else sc.plate('ring', '', 0, 0);
    };
    const ropeView = () => {
      const { len, ang, locked, live } = st.rope;
      const [px, py] = wheelPx(polar(len, ang));
      const [mx, my] = wheelPx(polar(len / 2, ang));
      return `<line x1="${WHEEL.x}" y1="${WHEEL.y}" x2="${px}" y2="${py}" class="ff-rope${locked ? ' is-locked' : ''}"/>
        <g transform="translate(${mx} ${my})"><rect x="-26" y="-14" width="52" height="26" rx="8" class="ff-tag${locked ? ' is-lit' : ''}"/>${label(0, 5, `${len} m`, 'ff-tag-t')}</g>
        <g class="ff-handle${live ? ' is-live' : ''}" data-ff-handle="rope" transform="translate(${px} ${py})"><circle r="28" class="ff-hit"/><circle r="20" class="ff-ring"/><circle r="7" class="ff-dot"/></g>`;
    };

    /** The wheel turns by `d` degrees (signed), the case's lamps leaving their trail; then `done`. */
    const spin = (d, done, { trail = [] } = {}) => {
      const from = st.turn;
      const starts = trail.map((l) => ({ r: l.r, from: lampAt(l) }));
      if (Math.abs(d) > 0.01) ctx.sfx.whoosh?.();
      glideValue(
        ctx,
        from,
        from + d,
        (v) => {
          st.turn = v;
          if (starts.length) st.trails = starts.map((t) => ({ ...t, d: v - from }));
          paint();
        },
        () => {
          st.turn = Math.round((from + d) * 1e6) / 1e6;
          paint();
          done?.();
        },
        { n: Math.max(6, Math.round(Math.abs(d) / 5)), ms: 36 },
      );
    };
    /** The wheel brought round so a spoke carries a lamp at angle `a` (Mme Roussel, between two cases). */
    const align = (a, done) => {
      let d = norm360(a - st.turn) % 30;
      if (d > 15) d -= 30;
      if (Math.abs(d) < 0.01) return done();
      spin(d, done);
    };
    const putLamp = (id, r, a, o = {}) => {
      st.lamps.push({ id, r, a0: a, t0: st.turn, burnt: true, ...o });
    };

    // ── the hand: the rim (goal 1), the rope's end, a lamp tapped ──
    let rimLast = null;
    let rimSaid = false;
    const rim = { base: 0, onDock: null };
    const ropeH = { on: null }; // the rope's case: { lamp, then(rope) }
    handle(ctx, sc, {
      live: (id) => (id === 'rim' && st.rim) || (id === 'rope' && st.rope?.live),
      zone: (at) => {
        if (st.rope?.live) {
          const end = wheelPx(polar(st.rope.len, st.rope.ang));
          if (Math.hypot(at[0] - end[0], at[1] - end[1]) < 34) return 'rope';
        }
        if (st.rim && Math.abs(Math.hypot(at[0] - WHEEL.x, at[1] - WHEEL.y) - WHEEL.R * WHEEL.k) < 40) return 'rim';
        return null;
      },
      start: (id, at) => {
        if (id === 'rim') rimLast = angleOf(wheelM(at));
      },
      move: (id, at) => {
        const m = wheelM(at);
        if (id === 'rim') {
          const a = angleOf(m);
          const d = norm180(a - rimLast);
          rimLast = a;
          const next = Math.max(rim.base, Math.min(rim.base + 60, st.turn + d));
          if (st.turn + d < rim.base - 2 && !rimSaid) {
            rimSaid = true;
            ctx.say(T.motor, 'bad');
          }
          if (Math.abs(next - st.turn) < 0.01) return;
          if (Math.floor((next - rim.base) / 30) !== Math.floor((st.turn - rim.base) / 30)) ctx.sfx.tap?.();
          st.turn = next;
          st.trails = st.trailOf.map((t) => ({ ...t, d: st.turn - rim.base }));
          st.ring = { from: 0, to: st.turn - rim.base };
          paint();
          return;
        }
        // the rope: a polar snap (whole metres, 5°); laid on a lamp, its length is locked and only its angle moves
        const s = ropeSnap(m);
        const rope = st.rope;
        if (rope.locked) {
          if (s.a === rope.ang) return;
          rope.ang = s.a;
        } else {
          if (s.r === rope.len && s.a === rope.ang) return;
          rope.len = s.r;
          rope.ang = s.a;
        }
        if (ropeH.on) st.ring = { from: lampAt(ropeH.on.lamp), to: rope.ang };
        paint();
      },
      end: (id, _at, moved) => {
        if (id === 'rim') {
          rimSaid = false;
          const snap = rim.base + 30 * Math.round((st.turn - rim.base) / 30);
          spin(snap - st.turn, () => {
            st.trails = st.trailOf.map((t) => ({ ...t, d: st.turn - rim.base }));
            st.ring = { from: 0, to: st.turn - rim.base };
            paint();
            if (snap - rim.base >= 60) rim.onDock?.();
          });
          return;
        }
        if (!moved || !ropeH.on) return;
        clearVerdict(ctx);
        const rope = st.rope;
        const L = ropeH.on.lamp;
        if (!rope.locked && rope.len === L.r && rope.ang === lampAt(L)) {
          rope.locked = true;
          rope.on = L.id;
          ctx.sfx.tap?.();
          ctx.say(T.locked);
        }
        if (ropeH.on.noBasket) return;
        // the basket drives under the rope's end
        const from = st.basket;
        const to = wheelPx(polar(rope.len, rope.ang));
        st.his = true;
        glideValue(
          ctx,
          0,
          1,
          (t) => {
            st.basket = [from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t];
            paint();
          },
          null,
          { n: 8, ms: 35 },
        );
      },
      tap: (_at, target) => {
        const id = target?.closest?.('[data-ff-lamp]')?.dataset.ffLamp;
        const l = id && lamp(id);
        if (!l) return;
        ctx.sfx.tap?.();
        l.show = !l.show;
        paint();
      },
    });

    const goals = (k) =>
      sh.goals(
        [
          { text: T.goalDock, done: k > 0 },
          { text: T.goalLamp, done: k > 1 },
        ],
        ctx.place.name,
      );

    /**
     * ONE ROPE CASE: the lamp `L` (in st.lamps), the turn { alpha, sens }; he lays the rope, the basket follows, he
     * runs the wheel; `ok()` when the lamp stops in his basket; `miss(v)` (v: the verdict) — the wheel stays where it
     * stopped until `back()` brings it round again.
     */
    const ropeCase = (L, turn, { q, how, ok, miss, fresh = true }) => {
      if (fresh) {
        st.rope = { ...ROPE0, locked: false, live: true, on: null };
        st.basket = REST;
        st.his = false;
      }
      st.rope.live = true;
      st.ring = null;
      st.trails = [];
      const run = ctx.button(T.runBtn, 'roue-run', 'k2-btn--go');
      let busy = false;
      run.onclick = () => {
        if (busy || st.basket === REST) return;
        busy = true;
        ctx.touch?.();
        clearVerdict(ctx);
        st.rope.live = false;
        run.disabled = true;
        const d = signed(turn.alpha, turn.sens);
        const v = basketVerdict({ r: L.r, a: lampAt(L) }, turn, { len: st.rope.len, ang: st.rope.ang });
        const back = (then) =>
          spin(-d, () => {
            st.trails = [];
            busy = false;
            st.rope.live = true;
            run.disabled = false;
            paint();
            then?.();
          });
        spin(
          d,
          () => {
            if (v === 'ok') {
              L.burnt = false;
              ctx.sfx.good();
              paint();
              ok();
              return;
            }
            ctx.sfx.bad();
            miss(v, back);
          },
          { trail: [L] },
        );
      };
      ropeH.on = { lamp: L };
      dock(ctx, sh, q, how, run);
      paint();
    };
    /** HIS verdict, said (what is wrong with HIS basket, never where the right place is). */
    const sayMiss = (v, L, turn) => {
      if (v.why === 'distance') {
        ctx.say(T.noDistance(v.len, L.r), 'bad');
        ctx.learn.miss('distance', {});
      } else if (v.why === 'sens') {
        ctx.say(T.noSens(v), 'bad');
        ctx.learn.miss('sens', {});
      } else ctx.say(T.noAngle(v.alpha, turn.alpha), 'bad');
    };

    // ── VIVRE 1: la nacelle de Maëlle ──
    const live1 = (next) => {
      st.phase = 'dock';
      putLamp('A', S.lampA.r, 0, { name: 'A' });
      putLamp('B', S.lampB.r, 0, { name: 'B', burnt: false });
      st.lamps[0].t0 = 0;
      st.lamps[1].t0 = 0;
      st.lamps.push({ id: 'D', r: 4, a0: 180, t0: 0, burnt: false });
      st.people = ['Maëlle'];
      paint();
      ctx.say(T.hello);
      ctx.afterVoice(() => {
        spin(60, () => {
          ctx.say(T.words);
          ctx.afterVoice(() => {
            goals(0);
            st.people = [];
            ctx.say(T.maelle);
            rim.base = st.turn;
            st.trailOf = [
              { r: WHEEL.R, from: GREEN * 30 + st.turn },
              ...st.lamps.map((l) => ({ r: l.r, from: lampAt(l) })),
            ];
            st.rim = true;
            st.ring = { from: 0, to: 0 };
            st.formula = '';
            paint();
            dock(ctx, sh, T.rimQ, T.rimHow);
            rim.onDock = () => {
              st.rim = false;
              rim.onDock = null;
              ctx.sfx.good();
              st.formula = '$2 \\times 30^\\circ = 60^\\circ$';
              st.people = ['Maëlle'];
              sh.setDock();
              paint();
              ctx.say(T.docked, 'good');
              ctx.afterVoice(() => {
                ctx.say(T.trails);
                ctx.afterVoice(() => {
                  goals(1);
                  next();
                }, 600);
              }, 400);
            };
          }, 300);
        });
      }, 300);
    };

    // ── VIVRE 2: les ampoules à changer (A: 90° ↺, then B: 95° ↻) ──
    const live2 = (next) => {
      st.phase = 'lampA';
      st.green = null;
      st.people = [];
      st.trails = [];
      st.ring = null;
      st.lamps = st.lamps.filter((l) => l.id !== 'D');
      st.formula = '';
      paint();
      const A = lamp('A');
      const B = lamp('B');
      const tA = { alpha: S.lampA.alpha, sens: S.lampA.sens };
      const tB = { alpha: S.lampB.alpha, sens: S.lampB.sens };
      const caseB = () => {
        st.phase = 'lampB';
        B.burnt = true;
        st.trails = [];
        st.ring = null;
        st.formula = '';
        paint();
        ctx.say(T.turnB);
        ctx.afterVoice(() => {
          const go = (fresh) =>
            ropeCase(B, tB, {
              q: T.ropeQ,
              how: T.ropeHow,
              fresh,
              ok: () => {
                st.formula = `$OB' = OB = ${S.lampB.r}$ m $\\quad \\widehat{BOB'} = ${S.lampB.alpha}^\\circ$ ↻`;
                sh.setDock();
                paint();
                ctx.say(T.brake);
                ctx.afterVoice(() => {
                  ctx.say(T.lampOk, 'good');
                  ctx.afterVoice(() => {
                    goals(2);
                    ctx.say(T.three);
                    ctx.afterVoice(next, 900);
                  }, 600);
                }, 200);
              },
              miss: (v, back) => {
                sayMiss(v, B, tB);
                ctx.afterVoice(() => back(), 1200);
              },
            });
          go(true);
        }, 300);
      };
      ctx.say(T.tech);
      ctx.afterVoice(() => {
        ctx.say(T.turnA);
        ctx.afterVoice(() => {
          ctx.say(T.rope);
          ropeCase(A, tA, {
            q: T.ropeQ,
            how: T.ropeHow,
            ok: () => {
              ctx.say(T.lampOk, 'good');
              st.formula = `$OA' = OA = ${S.lampA.r}$ m $\\quad \\widehat{AOA'} = ${S.lampA.alpha}^\\circ$ ↺`;
              sh.setDock();
              paint();
              ctx.afterVoice(caseB, 900);
            },
            miss: (v, back) => {
              sayMiss(v, A, tA);
              ctx.afterVoice(() => back(), 1200);
            },
          });
        }, 200);
      }, 300);
    };

    // ── DIRE ──
    const dire = (next) => {
      sh.goals(null);
      st.phase = 'dire';
      st.rope = null;
      st.ring = null;
      st.formula = "$OM' = OM$";
      paint();
      askChoice(ctx, sh, { q: T.dire1Q, id: 'ro-dire1', list: S.dire1, key: KEY, form: 'explain' }, () => {
        ctx.say(T.named1, 'good');
        ctx.afterVoice(() => {
          st.formula = "$OM' = OM \\quad \\widehat{MOM'} = \\alpha$";
          paint();
          askChoice(ctx, sh, { q: T.dire2Q, id: 'ro-dire2', list: S.dire2, key: KEY, form: 'explain' }, () => {
            ctx.say(T.named2, 'good');
            ctx.afterVoice(next, 700);
          });
        }, 500);
      });
    };

    // ── PRÉVOIR: a lamp, an angle and a sens dealt; by eye first, then the rope; a miss: a new case ──
    const predict = (next) => {
      st.phase = 'predict';
      let k = 0;
      let first = true;
      const deal = () => {
        const c = S.predict[k % S.predict.length];
        const turn = { alpha: c.alpha, sens: c.sens };
        st.lamps = [];
        st.rope = null;
        st.ring = null;
        st.trails = [];
        st.basket = REST;
        st.his = false;
        st.formula = `$${c.alpha}^\\circ$ ${ARROW[c.sens]}`;
        paint();
        align(c.a, () => {
          putLamp(`P${k}`, c.r, c.a, { name: 'P' });
          const L = st.lamps[0];
          paint();
          askEstimate(
            ctx,
            sh,
            {
              q: T.estimateQ(c),
              choices: [
                ['haut', T.estUp],
                ['bas', T.estDown],
              ],
              id: `ro-est-${k}`,
            },
            () =>
              ropeCase(L, turn, {
                q: T.predictQ(c),
                how: T.ropeHow,
                ok: () => {
                  if (first) ctx.learn.ok(KEY, 'predict');
                  ctx.say(T.predOk, 'good');
                  sh.setDock();
                  ctx.afterVoice(() => {
                    askChoice(ctx, sh, { q: T.whyQ, id: 'ro-why', list: S.whyList, key: KEY, form: 'explain' }, () => {
                      ctx.say(T.whyOk, 'good');
                      ctx.afterVoice(next, 700);
                    });
                  }, 900);
                },
                miss: (v) => {
                  first = false;
                  sayMiss(v, L, turn);
                  sh.setDock();
                  ctx.afterVoice(() => {
                    ctx.say(T.next);
                    ctx.afterVoice(() => {
                      k += 1;
                      deal();
                    }, 300);
                  }, 1600);
                },
              }),
          );
        });
      };
      ctx.say(T.predict);
      ctx.afterVoice(deal, 300);
    };

    // ── VARIER: the angle read back from Sofiane's photo ──
    const reverse = (next) => {
      st.phase = 'reverse';
      const R0 = S.reverse;
      st.lamps = [];
      st.marks = [];
      st.rope = null;
      st.ring = null;
      st.trails = [];
      st.basket = REST;
      st.his = false;
      st.formula = '';
      st.people = ['Sofiane'];
      paint();
      align(R0.a, () => {
        putLamp('C', R0.r, R0.a, { name: 'C', burnt: false });
        const C = st.lamps[0];
        st.marks = [{ id: 'photo', r: R0.r, a: R0.to, cls: 'is-photo', text: 'photo' }];
        st.rope = { ...ROPE0, locked: false, live: true, on: null };
        ropeH.on = { lamp: C, noBasket: true };
        paint();
        ctx.say(T.reverse);
        ctx.afterVoice(() => {
          askAngle(
            ctx,
            sh,
            {
              q: T.reverseQ,
              small: T.reverseSmall,
              id: 'ro-reverse',
              noSens: T.pickSens,
              unit: '°',
              key: KEY,
              form: 'reverse',
              judge: (v, sens) => {
                if ((v === 65 && sens === 'cw') || (v === 295 && sens === 'ccw')) return true;
                const d = signed(v, sens);
                const travel = sens === 'cw' ? 65 : 295;
                st.marks = [
                  st.marks[0],
                  { id: 'his', r: R0.r, a: norm360(R0.a + d), cls: 'is-his', text: 'toi', arc: [R0.a, d] },
                ];
                paint();
                return {
                  say: T.reverseNo({ v, sens, early: v < travel }),
                  family: v === 65 || v === 295 ? 'sens' : undefined,
                };
              },
            },
            () => {
              st.marks = [st.marks[0]];
              st.rope.live = false;
              st.formula = '$65^\\circ$ ↻ $\\;=\\;$ $295^\\circ$ ↺';
              spin(
                -65,
                () => {
                  ctx.say(T.reverseOk, 'good');
                  ctx.afterVoice(next, 900);
                },
                { trail: [C] },
              );
            },
          );
        }, 300);
      });
    };

    // ── VARIER: the trap — the long trail of the rim's lamp ──
    const trap = (next) => {
      st.phase = 'trap';
      const P = S.trap;
      st.lamps = [];
      st.marks = [];
      st.rope = null;
      st.ring = null;
      st.trails = [];
      st.people = ['Jules'];
      st.formula = '';
      paint();
      align(P.a, () => {
        putLamp('E', P.E, P.a, { name: 'E', burnt: false });
        putLamp('F', P.F, P.a, { name: 'F', burnt: false });
        paint();
        spin(
          P.turn,
          () => {
            ctx.say(T.trap);
            ctx.afterVoice(
              () =>
                askChoice(ctx, sh, { q: T.trapQ, id: 'ro-trap', list: S.trapList, key: KEY, form: 'decide' }, () => {
                  st.ring = { from: P.a, to: P.a + P.turn };
                  st.formula = "$\\widehat{EOE'} = \\widehat{FOF'} = 60^\\circ$";
                  paint();
                  ctx.say(T.trapOk, 'good');
                  ctx.afterVoice(next, 900);
                }),
              300,
            );
          },
          { trail: st.lamps.slice() },
        );
      });
    };

    // ── VARIER: Jules's basket, turned the other way; then his own rope ──
    const jules = (next) => {
      st.phase = 'jules';
      const J = S.jules;
      st.lamps = [];
      st.marks = [];
      st.rope = null;
      st.ring = null;
      st.trails = [];
      st.formula = `$${J.alpha}^\\circ$ ${ARROW[J.sens]}`;
      paint();
      align(J.a, () => {
        putLamp('G', J.r, J.a, { name: 'G' });
        const G = st.lamps[0];
        const julesAt = norm360(J.a - J.alpha);
        st.basket = wheelPx(polar(J.r, julesAt));
        st.his = false;
        st.marks = [{ id: 'jules', r: J.r, a: julesAt, cls: 'is-jules', text: 'Jules', arc: [J.a, -J.alpha] }];
        paint();
        ctx.say(T.jules);
        ctx.afterVoice(
          () =>
            askChoice(ctx, sh, { q: T.julesQ, id: 'ro-jules', list: S.julesList, key: KEY, form: 'decide' }, () => {
              ctx.say(T.julesOk, 'good');
              ctx.afterVoice(() => {
                st.marks = [];
                const turn = { alpha: J.alpha, sens: J.sens };
                ropeCase(G, turn, {
                  q: T.julesRopeQ,
                  how: T.ropeHow,
                  ok: () => {
                    st.people = [];
                    sh.setDock();
                    ctx.say(T.julesDone, 'good');
                    ctx.afterVoice(next, 900);
                  },
                  miss: (v, back) => {
                    sayMiss(v, G, turn);
                    ctx.afterVoice(() => back(), 1200);
                  },
                });
              }, 400);
            }),
          300,
        );
      });
    };

    // ── ÉCRIRE ──
    const ecrire = () => {
      st.phase = 'copy';
      st.rope = null;
      st.ring = null;
      sh.setDock();
      paint();
      ctx.say(T.copy);
      ctx.copyAfterVoice(sh.view, S.copy, (first) => {
        if (first) ctx.learn.ok(KEY, 'write');
        ctx.windowOf(KEY, () => ctx.finish());
      });
    };

    paint();
    beats([live1, live2, dire, predict, reverse, trap, jules, ecrire]).start();
  },
};
