/**
 * « La course d'orientation » — place 3, « La prairie fermée » (P3: a length computed from the vertex). The alley of the
 * well (A north, E south) and the alley of the willows (B, F) cross at the old well O; south, the meadow is closed for
 * mowing: nobody can walk [EF]. THE UNKNOWN: the length no one can measure.
 * VIVRE: he pushes the measuring wheel from A to E (68 at the well, 153 at E), from B to F, along [AB]; then he TYPES
 * the length to print for [EF] — the wheel rolls HIS length across the meadow: past the balise F, short of it, or on
 * it; the lamp post's thicket (K to P rolled through the post, then PQ typed). DIRE (what goes in the ratio; how EF
 * is found), PRÉVOIR (by eye, then the number; a new path after a miss), VARIER (OE for a path of 70 m; the whole alley
 * [GK] through the well; Timéo's 68 and 85 swapped by hand), ÉCRIRE (a brevet copy), the window.
 */
import {
  add,
  angleAt,
  fracTex,
  hedgeSvg,
  mapOf,
  meadowSvg,
  parkSvg,
  postSvg,
  sheetSvg,
  sideMap,
  sub,
  tagSvg,
  thicketSvg,
  txtN,
  wellSvg,
  wheelSvg,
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
  dragAlong,
  mapSvg,
  play,
  scene,
  showGesture,
} from './common';

const m = (x) => `${txtN(x)} m`;
/** A length as the card writes it: exact when it ends within two decimals, else « environ » and one decimal. */
const about = (x) => {
  const r = Math.round(x * 100) / 100;
  return Math.abs(r - x) < 1e-9 ? txtN(r) : `environ ${txtN(Math.round(x * 10) / 10)}`;
};

export default {
  enter(ctx) {
    const T = ctx.story.talk.prairie;
    const S = ctx.place.set;
    const KEY = ctx.place.key;
    const L = S.map;
    const map = mapOf('prairie', L);
    const sc = scene(ctx, { id: ctx.place.id, art: parkSvg(2) });
    const { sh } = sc;
    const blank = () => ({
      view: 'well', // 'well' | 'post' | 'side' | 'wood' | 'timeo' | 'blank'
      wheel: null, // { from, to, len (m), t (0–1), live, marks: [[t, text]] }
      read: {}, // what the wheel has read, written on the map: { AE, BF, AB, KP }
      roll: null, // the length HE typed, rolled across: { from, dir, len }
      formula: '',
      extra: '',
      side: null, // the secondary map: { map, names, lens, mark }
      timeo: null,
    });
    const st = blank();
    const fresh = (patch = {}) => {
      Object.assign(st, blank(), patch);
      sh.setDock();
    };
    sh.view.coState = () => ({
      view: st.view,
      wheel: st.wheel ? { from: st.wheel.from, to: st.wheel.to, t: st.wheel.t, live: st.wheel.live } : null,
      read: { ...st.read },
      roll: st.roll ? { len: st.roll.len } : null,
      timeo: st.timeo ? { fixed: st.timeo.fixed, live: st.timeo.live } : null,
      at: st.wheel ? wheelAt() : null,
      to: st.wheel ? st.wheel.to : null,
    });

    const people = () =>
      zeroSvg(84, 700, 0.9) + who('Mme Garnier', 184, 700) + (st.extra ? who(st.extra, 290, 700) : '');
    const wheelAt = () => {
      const w = st.wheel;
      return add(w.from, sub(w.to, w.from), w.t);
    };
    const wheelDraw = () => {
      if (!st.wheel) return '';
      const w = st.wheel;
      let out = '';
      for (const [t, text] of w.marks ?? [])
        if (w.t >= t)
          out += `<text class="co-mark-read" x="${add(w.from, sub(w.to, w.from), t)[0] + 14}" y="${add(w.from, sub(w.to, w.from), t)[1] - 14}">${text}</text>`;
      out += `<path class="co-rolled" d="M${w.from[0].toFixed(1)} ${w.from[1].toFixed(1)}L${wheelAt()[0].toFixed(1)} ${wheelAt()[1].toFixed(1)}"/>`;
      return out;
    };
    const rollDraw = () => {
      if (!st.roll) return '';
      const r = st.roll;
      const end = add(r.from, r.dir, r.len * r.px);
      return `<path class="co-rolled is-his" d="M${r.from[0].toFixed(1)} ${r.from[1].toFixed(1)}L${end[0].toFixed(1)} ${end[1].toFixed(1)}"/>${wheelSvg(end, r.len)}`;
    };

    const paintWell = () => {
      const lens = [];
      if (st.read.AE) lens.push([map.A, map.O, m(L.OA), -1], [map.O, map.E, m(L.OE), -1]);
      if (st.read.BF) lens.push([map.B, map.O, m(L.OB), 1], [map.O, map.F, m(L.OF), 1]);
      if (st.read.AB) lens.push([map.A, map.B, m(L.AB), -1]);
      let things = meadowSvg(true) + mapSvg(map, { mark: wellSvg(map.O), lens });
      things += hedgeSvg(add(map.F, sub(map.F, map.E), 0.16), 0);
      things += wheelDraw() + rollDraw() + people();
      sc.set('things', things);
      sc.set(
        'pieces',
        st.wheel ? wheelSvg(wheelAt(), Math.round(st.wheel.t * st.wheel.len), { piece: st.wheel.live }) : '',
      );
    };
    const paintSide = () => {
      const s = st.side;
      let things = (s.back ?? '') + mapSvg(s.map, { mark: s.mark, names: s.names, lens: s.lens, hide: s.hide ?? [] });
      things += wheelDraw() + rollDraw() + people();
      sc.set('things', things);
      sc.set(
        'pieces',
        st.wheel ? wheelSvg(wheelAt(), Math.round(st.wheel.t * st.wheel.len), { piece: st.wheel.live }) : '',
      );
    };
    const SHEET = { x: 250, y: 200, w: 460, h: 250 };
    const NUM = { a: [470, 316], b: [470, 392] };
    const paintTimeo = () => {
      const t = st.timeo;
      const [top, low] = t.fixed ? [85, 68] : [68, 85];
      let things = parkSvg(2) + sheetSvg(SHEET.x, SHEET.y, SHEET.w, SHEET.h, 'La feuille de Timéo — la prairie');
      things += `<text class="co-sheet__num" x="320" y="362">EF =</text><path class="co-sheet__bar" d="M384 352h190"/>`;
      things += `<text class="co-sheet__num" x="${NUM.a[0] - 74}" y="322">40 ×</text>`;
      things += `<text class="co-sheet__num" x="${t.fixed ? 620 : 620}" y="362">= ${t.fixed ? '50' : '32'}</text>`;
      things += people();
      sc.set('things', things);
      sc.set(
        'pieces',
        tagSvg(NUM.a, String(top), '', { piece: t.live ? `num-${top}` : '', cls: t.fixed ? 'is-ok' : '' }) +
          tagSvg(NUM.b, String(low), '', { piece: t.live ? `num-${low}` : '', cls: t.fixed ? 'is-ok' : '' }),
      );
    };
    const paint = () => {
      if (st.view === 'well') paintWell();
      else if (st.view === 'side') paintSide();
      else if (st.view === 'timeo') paintTimeo();
      else {
        sc.set('things', people());
        sc.set('pieces', '');
      }
      sc.plate('formula', st.formula, 480, 34, 'co-formula');
    };

    // ── the wheel pushed along a path ──
    const rollTo = (t, end) => {
      const w = st.wheel;
      if (!w?.live) return;
      w.t = Math.max(w.t, Math.min(1, t));
      if (end && w.t > 0.96) w.t = 1;
      paint();
      if (w.t >= 1) {
        w.live = false;
        paint();
        ctx.sfx.good();
        w.onDone?.();
      }
    };
    dragAlong(ctx, sc, {
      id: 'wheel',
      live: () => Boolean(st.wheel?.live),
      line: () =>
        st.wheel
          ? [st.wheel.from, st.wheel.to]
          : [
              [0, 0],
              [1, 0],
            ],
      move: (t) => rollTo(t, false),
      end: (t) => rollTo(t, true),
      click: () => {
        // a mouse-only student: the wheel rolls by itself
        const steps = Array.from({ length: 12 }, (_, i) => () => rollTo((i + 1) / 12, i === 11));
        play(ctx, steps, 80);
      },
    });
    const push = (from, to, len, q, marks, done) => {
      st.wheel = { from, to, len, t: 0, live: true, marks, onDone: done };
      paint();
      showGesture(ctx, sh, q, T.rollHow);
    };
    /** HIS length rolled from p toward q (`px` px per metre): the wheel glides there. */
    const rollHis = (from, toward, len, px, then) => {
      const v = sub(toward, from);
      const n = Math.hypot(...v) || 1;
      const dir = [v[0] / n, v[1] / n];
      const steps = Array.from({ length: 12 }, (_, i) => () => {
        st.roll = { from, dir, len: Math.round(((len * (i + 1)) / 12) * 10) / 10, px };
        paint();
      });
      ctx.later(
        () => {
          st.roll = { from, dir, len, px };
          paint();
          then();
        },
        play(ctx, steps, 70) + 80,
      );
    };

    const goals = (k) =>
      sh.goals(
        [
          { text: T.goalRoll, done: k > 0 },
          { text: T.goalLeg, done: k > 1 },
          { text: T.goalThicket, done: k > 2 },
        ],
        ctx.place.name,
      );

    // ── VIVRE: the wheel on the open alleys ──
    const live = (next) => {
      fresh({ view: 'well' });
      paint();
      ctx.say(T.hello);
      ctx.afterVoice(() => {
        goals(0);
        ctx.say(T.garnier);
        ctx.afterVoice(() => {
          const AE = L.OA + L.OE;
          const BF = L.OB + L.OF;
          push(map.A, map.E, AE, T.rollAQ, [[L.OA / AE, String(L.OA)]], () => {
            st.read.AE = AE;
            ctx.say(T.rolledA, 'good');
            ctx.afterVoice(() => {
              push(map.B, map.F, BF, T.rollBQ, [[L.OB / BF, String(L.OB)]], () => {
                st.read.BF = BF;
                ctx.say(T.rolledB, 'good');
                ctx.afterVoice(() => {
                  push(map.A, map.B, L.AB, T.rollABQ, [], () => {
                    st.read.AB = L.AB;
                    st.wheel = null;
                    sh.setDock();
                    goals(1);
                    paint();
                    ctx.say(T.rolledAB, 'good');
                    ctx.afterVoice(next, 700);
                  });
                }, 200);
              });
            }, 200);
          });
        }, 200);
      }, 300);
    };
    // ── VIVRE: the length of the meadow, typed, then rolled ──
    const leg = (next) => {
      st.read = { AE: 1, BF: 1, AB: 1 };
      st.formula = `$AE = ${L.OA + L.OE} \\qquad BF = ${L.OB + L.OF}$`;
      paint();
      const EF = (L.AB * L.OE) / L.OA;
      const traverse = (L.AB * (L.OA + L.OE)) / L.OA;
      const inverse = (L.AB * L.OA) / L.OE;
      const add2 = L.AB + (L.OE - L.OA);
      askNumber(
        ctx,
        sh,
        {
          q: T.legQ,
          small: T.legSmall,
          label: '$EF =$',
          unit: 'm',
          id: 'pr-leg',
          key: KEY,
          form: 'predict',
          judge: (v) => {
            rollHis(map.E, map.F, v, map.px, () => {});
            if (Math.abs(v - EF) < 1e-9) return true;
            if (Math.abs(v - traverse) < 1e-9) return { say: T.legTraverse, family: 'traverse' };
            if (Math.abs(v - inverse) < 1e-9) return { say: T.legInverse, family: 'inverse' };
            if (Math.abs(v - add2) < 1e-9) return { say: T.legAdd, family: 'additif' };
            return { say: v > EF ? T.legLong(txtN(v)) : T.legShort(txtN(v)) };
          },
        },
        () => {
          ctx.later(() => {
            goals(2);
            st.formula = `$EF = ${fracTex(`${L.AB} \\times ${L.OE}`, L.OA)} = ${txtN(EF)}$`;
            paint();
            ctx.say(T.legOk, 'good');
            ctx.afterVoice(next, 900);
          }, 1000);
        },
      );
    };

    // ── VIVRE: the lamp post's thicket ──
    const thicket = (next) => {
      const P = S.post;
      const OP = P.KP - P.OK;
      const tm = sideMap({ O: [480, 390], rayA: 205, turn: 1, OA: P.OK, OB: P.OL, AB: P.KL, OE: OP, OF: P.OQ });
      const base = {
        map: tm,
        mark: postSvg(tm.O),
        names: { A: 'K', B: 'L', E: 'P', F: 'Q' },
        back: thicketSvg(tm.E, tm.F) + hedgeSvg(add(tm.F, sub(tm.F, tm.E), 0.16), 0),
        lens: [
          [tm.O, tm.A, m(P.OK), -1],
          [tm.A, tm.B, m(P.KL), -1],
        ],
      };
      fresh({ view: 'side', side: base });
      paint();
      ctx.say(T.thicket);
      ctx.afterVoice(() => {
        push(tm.A, tm.E, P.KP, T.thicketQ, [[P.OK / P.KP, String(P.OK)]], () => {
          st.side.lens = [...base.lens, [tm.O, tm.E, `KP = ${m(P.KP)}`, 1]];
          ctx.say(T.thicketRolled, 'good');
          ctx.afterVoice(() => {
            const PQ = (P.KL * OP) / P.OK;
            askNumber(
              ctx,
              sh,
              {
                q: T.thicketLegQ,
                small: T.legSmall,
                label: '$PQ =$',
                unit: 'm',
                id: 'pr-thicket',
                key: KEY,
                form: 'predict',
                judge: (v) => {
                  st.wheel = null;
                  rollHis(tm.E, tm.F, v, tm.px, () => {});
                  if (Math.abs(v - PQ) < 1e-9) return true;
                  if (Math.abs(v - (P.KL * P.KP) / P.OK) < 1e-9) return { say: T.thTraverse, family: 'traverse' };
                  if (Math.abs(v - (P.KL * P.OK) / OP) < 1e-9) return { say: T.thInverse, family: 'inverse' };
                  return { say: v > PQ ? T.thLong(txtN(v)) : T.thShort(txtN(v)) };
                },
              },
              () => {
                ctx.later(() => {
                  goals(3);
                  st.formula = `$OP = ${P.KP} - ${P.OK} = ${OP}$`;
                  paint();
                  ctx.say(T.thOk, 'good');
                  ctx.afterVoice(next, 900);
                }, 1000);
              },
            );
          }, 200);
        });
      }, 300);
    };

    // ── DIRE ──
    const dire = (next) => {
      sh.goals(null);
      fresh({ view: 'well', read: { AE: 1, BF: 1, AB: 1 } });
      st.formula = `$OE = ${L.OA + L.OE} - ${L.OA} = ${L.OE}$`;
      paint();
      ctx.say(T.dire);
      ctx.afterVoice(
        () =>
          askChoice(ctx, sh, { q: T.dire1Q, id: 'pr-dire1', list: S.start, key: KEY, form: 'explain' }, () => {
            ctx.say(T.named1, 'good');
            ctx.afterVoice(
              () =>
                askChoice(ctx, sh, { q: T.dire2Q, id: 'pr-dire2', list: S.how, key: KEY, form: 'explain' }, () => {
                  ctx.say(T.named2, 'good');
                  ctx.afterVoice(next, 700);
                }),
              400,
            );
          }),
        300,
      );
    };

    // ── PRÉVOIR: by eye, then the number ──
    const predict = (next) => {
      let k = 0;
      const deal = () => {
        const c = S.predict[k % S.predict.length];
        const g = angleAt(c.OR, c.OR, c.RS);
        const pm = sideMap({ O: [480, 390], rayA: 200, turn: 1, OA: c.OR, OB: c.OR, angle: g, OE: c.OU, OF: c.OU });
        const UV = (c.RS * c.OU) / c.OR;
        fresh({
          view: 'side',
          side: {
            map: pm,
            mark: wellSvg(pm.O),
            names: { A: 'R', B: 'S', E: 'U', F: 'V' },
            lens: [
              [pm.O, pm.A, m(c.OR), -1],
              [pm.O, pm.E, m(c.OU), -1],
              [pm.A, pm.B, m(c.RS), -1],
            ],
          },
        });
        paint();
        askEstimate(
          ctx,
          sh,
          {
            q: T.eyeQ,
            id: `pr-eye-${k}`,
            choices: ctx.shuffle([
              ['long', T.eyeLongBtn],
              ['short', T.eyeShortBtn],
            ]),
          },
          () =>
            askNumber(
              ctx,
              sh,
              {
                q: T.predictQ(c.OR, c.OU, c.RS),
                label: '$UV =$',
                unit: 'm',
                id: `pr-pred-${k}`,
                key: KEY,
                form: 'predict',
                judge: (v) => {
                  const right = Math.abs(v - UV) < 1e-9;
                  st.side.lens = [...st.side.lens, [pm.E, pm.F, m(UV), 1]];
                  paint();
                  if (right) {
                    ctx.later(() => {
                      ctx.say(T.predOk, 'good');
                      ctx.afterVoice(next, 900);
                    }, 200);
                    return true;
                  }
                  ctx.afterVoice(() => {
                    k += 1;
                    deal();
                  }, 1600);
                  return { say: T.predNo(txtN(v)), next: true };
                },
              },
              () => {},
            ),
        );
      };
      fresh({ view: 'blank' });
      paint();
      ctx.say(T.predict);
      ctx.afterVoice(deal, 300);
    };

    // ── VARIER: OE for a path of 70 m ──
    const reverse = (next) => {
      const want = S.reverse.leg;
      const OE = (L.OA * want) / L.AB;
      fresh({
        view: 'side',
        side: {
          map: { O: map.O, A: map.A, B: map.B, dA: map.dA, dB: map.dB },
          mark: wellSvg(map.O),
          lens: [
            [map.O, map.A, m(L.OA), -1],
            [map.A, map.B, m(L.AB), -1],
          ],
        },
      });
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
              label: '$OE =$',
              unit: 'm',
              id: 'pr-rev',
              key: KEY,
              form: 'decide',
              judge: (v) => {
                if (Math.abs(v - OE) < 1e-9) return true;
                return { say: T.revNo(txtN(v), about((L.AB * v) / L.OA)) };
              },
            },
            () => {
              st.formula = `$EF = ${fracTex(`${L.AB} \\times ${txtN(OE)}`, L.OA)} = ${want}$`;
              paint();
              ctx.say(T.revOk, 'good');
              ctx.afterVoice(next, 900);
            },
          ),
        300,
      );
    };
    // ── VARIER: the whole alley through the well ──
    const trap = (next) => {
      const Wd = S.wood;
      const OK = (Wd.OG * Wd.KL) / Wd.GH;
      const OL = (Wd.OH * Wd.KL) / Wd.GH;
      const wm = sideMap({ O: [480, 390], rayA: 205, turn: 1, OA: Wd.OG, OB: Wd.OH, AB: Wd.GH, OE: OK, OF: OL });
      const GK = Wd.OG + OK;
      fresh({
        view: 'side',
        side: {
          map: wm,
          mark: wellSvg(wm.O),
          names: { A: 'G', B: 'H', E: 'K', F: 'L' },
          lens: [
            [wm.O, wm.A, m(Wd.OG), -1],
            [wm.O, wm.B, m(Wd.OH), 1],
            [wm.A, wm.B, m(Wd.GH), -1],
            [wm.E, wm.F, m(Wd.KL), 1],
          ],
        },
      });
      paint();
      ctx.say(T.trap);
      ctx.afterVoice(
        () =>
          askNumber(
            ctx,
            sh,
            {
              q: T.trapQ,
              label: '$GK =$',
              unit: 'm',
              id: 'pr-trap',
              key: KEY,
              form: 'decide',
              judge: (v) => {
                rollHis(wm.A, wm.E, v, wm.px, () => {});
                if (Math.abs(v - GK) < 1e-9) return true;
                if (Math.abs(v - OK) < 1e-9) return { say: T.trapRecoller, family: 'recoller' };
                return { say: v > GK ? T.trapLong(txtN(v)) : T.trapShort(txtN(v)) };
              },
            },
            () => {
              ctx.later(() => {
                ctx.say(T.trapOk, 'good');
                ctx.afterVoice(next, 900);
              }, 1000);
            },
          ),
        300,
      );
    };
    // ── VARIER: Timéo's sheet ──
    carry(ctx, sc, {
      radius: 70,
      piece: (id) => {
        if (!st.timeo?.live || !id.startsWith('num-')) return null;
        const n = id.slice(4);
        const at = Number(n) === 68 ? NUM.a : NUM.b;
        return { at, svg: (x, y) => tagSvg([x, y], n, '', { cls: 'is-lifted' }) };
      },
      targets: (id) => [{ c: id === 'num-68' ? NUM.b : NUM.a }],
      drop: () => {
        ctx.touch?.();
        clearVerdict(ctx);
        st.timeo.fixed = true;
        st.timeo.live = false;
        ctx.sfx.good();
        paint();
        st.timeo.onDone?.();
        return true;
      },
      click: () => {},
    });
    const timeo = (next) => {
      fresh({ view: 'timeo', extra: 'Timéo', timeo: { fixed: false, live: false } });
      paint();
      ctx.say(T.timeo);
      ctx.afterVoice(
        () =>
          askChoice(ctx, sh, { q: T.timeoQ, id: 'pr-timeo', list: S.timeo, key: KEY, form: 'decide' }, () => {
            ctx.say(T.fix);
            ctx.afterVoice(() => {
              st.timeo.live = true;
              st.timeo.onDone = () => {
                sh.setDock();
                ctx.say(T.fixOk, 'good');
                ctx.afterVoice(next, 900);
              };
              paint();
              showGesture(ctx, sh, T.fixQ, T.fixHow);
            }, 200);
          }),
        300,
      );
    };

    // ── ÉCRIRE ──
    const ecrire = () => {
      fresh({ view: 'blank' });
      paint();
      ctx.say(T.copy);
      ctx.copyAfterVoice(sh.view, S.copy, (first) => {
        if (first) ctx.learn.ok(KEY, 'write');
        ctx.windowOf(KEY, () => ctx.finish());
      });
    };

    paint();
    beats([live, leg, thicket, dire, predict, reverse, trap, timeo, ecrire]).start();
  },
};
