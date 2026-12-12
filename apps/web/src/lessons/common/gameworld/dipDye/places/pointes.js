/**
 * « Le totem au trempé » — place 3, « Les pointes » (P3: a pyramid, a cone cut parallel to its base). Back in the hall,
 * the totem's points hang point DOWN over a tray of paint; the gauge at the left sets how deep the point goes. At the
 * right the point's base in TRUE size, and under it the stamp pad: the trace he dipped becomes a stamp he lays on the
 * base. Beats: the pyramid 8 / 12 dipped 6 (a square of 4: four stamps cover the base), 3 (a square of 2: a row of four
 * he lays, sixteen in all) and 9 (a square of 6, a strip left: 9/12 = 3/4); the cone 4,8 / 7,2 dipped 2,4, its axial cut
 * beside, the radius typed; DIRE ×2; PRÉVOIR (a pyramid, a cone: an estimate then the side typed); VARIER (the depth of a
 * trace of 2; Marius's « half the base »; Victor's 8 − 6); ÉCRIRE; the window.
 */
import {
  PAD,
  PAINT,
  PALE,
  POINTES,
  POINTES_TOP,
  baseSvg,
  bathSvg,
  cellCentre,
  coneCutSvg,
  coneDown,
  handleSvg,
  label,
  pointCut,
  pointesDecor,
  proj,
  pyramidDown,
  round,
  stampSvg,
  texN,
  topPanel,
  txtN,
  who,
  zeroSvg,
} from '../field';
import {
  action,
  askChoice,
  askEstimate,
  askNumber,
  beats,
  carry,
  clearVerdict,
  glide,
  same,
  scene,
  showGesture,
  slide,
} from './common';

/** The gauge at the left: the depth of the point under the paint, 0 to 12 cm, every 0,5 cm. */
const GAUGE = { x: 56, y0: 180, s: 30, max: 12, step: 0.5 };
const gaugeY = (d) => round(GAUGE.y0 + d * (GAUGE.s / 2), 3);
const gaugeDepth = (y) =>
  round(Math.max(0, Math.min(GAUGE.max, Math.round((y - GAUGE.y0) / (GAUGE.s / 2) / GAUGE.step) * GAUGE.step)), 6);
const UP = -2;
const STAMP_AT = [PAD.x + PAD.w / 2, PAD.y + 70];

export default {
  enter(ctx) {
    const T = ctx.story.talk.pointes;
    const S = ctx.place.set;
    const KEY = ctx.place.key;
    const sc = scene(ctx, { id: ctx.place.id, art: pointesDecor() });
    const { sh } = sc;
    const st = {
      phase: 'intro',
      kind: 'pyr',
      a: S.pyr.a,
      h: S.pyr.h,
      d: 6,
      u: UP,
      ring: null,
      gauge: false,
      cells: 0,
      laid: [],
      stamp: null, // the side of the stamp on the pad
      stampLive: false,
      trace: null, // { side } a trace laid in the base's corner
      his: null,
      axial: false,
      formula: '',
      dipping: false,
    };
    sh.view.dyState = () => ({
      phase: st.phase,
      kind: st.kind,
      d: st.d,
      gauge: st.gauge,
      dipping: st.dipping,
      cells: st.cells,
      laid: st.laid.length,
      stamp: st.stampLive,
    });

    const solidNow = () => (st.kind === 'pyr' ? pyramidDown(st.a, st.h) : coneDown(st.a, st.h));
    const gaugeSvg = () => {
      let out = `<line x1="${GAUGE.x}" y1="${GAUGE.y0}" x2="${GAUGE.x}" y2="${gaugeY(GAUGE.max)}" class="dy-ruler"/>`;
      for (let k = 0; k <= GAUGE.max; k += 1)
        out += `<line x1="${GAUGE.x - 6}" y1="${gaugeY(k)}" x2="${GAUGE.x + 8}" y2="${gaugeY(k)}" class="dy-ruler"/>${k % 3 === 0 ? label(GAUGE.x + 16, gaugeY(k) + 5, String(k), 'dy-num', 'start') : ''}`;
      out += label(GAUGE.x - 10, GAUGE.y0 - 18, `trempée de ${txtN(st.d, 1)} cm`, 'dy-count', 'start');
      return out + handleSvg('gauge', GAUGE.x, gaugeY(st.d), st.gauge, 'y');
    };
    const paint = () => {
      const S0 = solidNow();
      const at = [5 - st.a / 2, 4 - st.a / 2];
      let things = bathSvg({
        S: S0,
        at,
        u: st.u,
        ring: st.ring,
        color: PAINT.pointes,
        pale: PALE.pointes,
        o: POINTES.o,
        s: POINTES.s,
      });
      const top = proj([5, 4, S0.V.reduce((m, p) => Math.max(m, p[2]), 0) - st.u], POINTES.o, POINTES.s);
      things += `<line x1="${top[0]}" y1="40" x2="${top[0]}" y2="${top[1]}" class="dy-rod"/>`;
      things +=
        label(
          40,
          30,
          st.kind === 'pyr' ? `pyramide : base ${txtN(st.a)} cm,` : `cône : rayon ${txtN(st.a)} cm,`,
          'dy-caption',
          'start',
        ) + label(40, 54, `hauteur ${txtN(st.h)} cm`, 'dy-caption', 'start');
      things += gaugeSvg();
      things += topPanel(POINTES_TOP, PALE.pointes, 'La base, en vrai');
      things += baseSvg(POINTES_TOP, {
        a: st.a,
        round: st.kind === 'cone',
        cells: st.cells,
        laid: st.laid,
        his: st.his,
        trace: st.trace,
      });
      if (st.axial) things += coneCutSvg(st.a, st.h, st.d, PAD.x + PAD.w / 2 + 40, PAD.y + 34, 9.5);
      things += who('Mme Vasseur', 700, 700, 0.6) + who('Maëlys', 800, 700, 0.56) + who('Victor', 890, 700, 0.56);
      things += zeroSvg(620, 700, 0.78);
      sc.set('things', things);
      sc.set(
        'pieces',
        st.stamp ? stampSvg(st.stamp, STAMP_AT[0], STAMP_AT[1], { disc: st.kind === 'cone', live: st.stampLive }) : '',
      );
      sc.plate('formula', st.formula, 480, 32, 'dy-formula');
    };

    slide(ctx, sc, {
      live: (id) => id === 'gauge' && st.gauge,
      zone: (at) => (st.gauge && Math.abs(at[0] - GAUGE.x) < 30 && at[1] > GAUGE.y0 - 30 ? 'gauge' : null),
      move: (id, at) => {
        if (st.dipping) return;
        const d = gaugeDepth(at[1]);
        if (same(d, st.d)) return;
        st.d = d;
        ctx.sfx.tap?.();
        clearVerdict(ctx);
        paint();
      },
    });

    // ── the stamp, carried onto a cell of the base ──
    let onLay = null;
    const free = () => {
      const all = [];
      for (let j = 0; j < st.cells; j += 1)
        for (let i = 0; i < st.cells; i += 1) if (!st.laid.some((c) => c[0] === i && c[1] === j)) all.push([i, j]);
      return all;
    };
    carry(ctx, sc, {
      radius: 70,
      piece: (id) =>
        id === 'stamp' && st.stampLive
          ? { at: STAMP_AT, svg: (x, y) => stampSvg(st.stamp, x, y, { disc: st.kind === 'cone', live: true }) }
          : null,
      targets: () => {
        const out = [];
        for (let j = 0; j < st.cells; j += 1)
          for (let i = 0; i < st.cells; i += 1)
            out.push({ c: cellCentre(POINTES_TOP, st.a, st.cells, [i, j]), cell: [i, j] });
        return out;
      },
      drop: (id, slot) => {
        ctx.touch?.();
        clearVerdict(ctx);
        return onLay?.(slot.cell) ?? false;
      },
      click: () => {
        const f = free();
        if (st.stampLive && f.length) onLay?.(f[0]);
      },
    });

    /** THE DIP: the point goes down to `d`, the trace is on it, it comes back up with its ring of paint. */
    const dip = (d, done) => {
      st.dipping = true;
      st.gauge = false;
      st.ring = null;
      ctx.sfx.whoosh?.();
      glide(
        ctx,
        UP,
        d,
        (v) => {
          st.u = v;
          paint();
        },
        () => {
          ctx.sfx.tap?.();
          ctx.later(
            () =>
              glide(
                ctx,
                d,
                UP,
                (v) => {
                  st.u = v;
                  st.ring = d;
                  paint();
                },
                () => {
                  st.dipping = false;
                  paint();
                  done?.(pointCut(st.a, st.h, d).side);
                },
                { n: 10 },
              ),
            600,
          );
        },
      );
    };
    const setPoint = (kind, a, h, d) => {
      Object.assign(st, {
        kind,
        a,
        h,
        d,
        u: UP,
        ring: null,
        cells: 0,
        laid: [],
        stamp: null,
        stampLive: false,
        trace: null,
        his: null,
        axial: false,
      });
    };
    /** Stamps laid until the base is covered (`cells` × `cells`); `rowOnly`: the first row, the rest laid by the world. */
    const stamps = (cells, q, rowOnly, done) => {
      st.cells = cells;
      st.laid = [];
      st.stampLive = true;
      paint();
      showGesture(ctx, sh, q, T.stampHow);
      onLay = (cell) => {
        if (st.laid.some((c) => c[0] === cell[0] && c[1] === cell[1])) {
          ctx.sfx.bad();
          ctx.say(T.stampOver, 'bad');
          return false;
        }
        if (rowOnly && cell[1] !== 0) {
          ctx.sfx.bad();
          ctx.say(T.rowQ, 'bad');
          return false;
        }
        st.laid.push(cell);
        ctx.sfx.good();
        paint();
        const target = rowOnly ? cells : cells * cells;
        if (st.laid.length < target) return true;
        st.stampLive = false;
        onLay = null;
        sh.setDock();
        if (!rowOnly) {
          done();
          return true;
        }
        // the world lays the other rows, one by one
        for (let j = 1; j < cells; j += 1)
          ctx.later(() => {
            for (let i = 0; i < cells; i += 1) st.laid.push([i, j]);
            ctx.sfx.tap?.();
            paint();
            if (j === cells - 1) done();
          }, j * 350);
        return true;
      };
    };
    const setDepth = (q, want, not, then) => {
      const go = () => {
        st.gauge = true;
        paint();
        action(ctx, sh, { q, small: T.depthHow, label: T.dipBtn, id: `po-depth-${want}` }, () => {
          if (!same(st.d, want)) {
            ctx.sfx.bad();
            ctx.say(not, 'bad');
            go();
            return;
          }
          dip(want, then);
        });
      };
      go();
    };
    const goals = (k) =>
      sh.goals(
        [
          { text: T.goalPyr, done: k > 0 },
          { text: T.goalCone, done: k > 1 },
        ],
        ctx.place.name,
      );

    const live1 = (next) => {
      st.phase = 'pyr';
      setPoint('pyr', S.pyr.a, S.pyr.h, S.dips[0]);
      paint();
      ctx.say(T.hello);
      ctx.afterVoice(() => {
        ctx.say(T.table);
        ctx.afterVoice(() => {
          goals(0);
          ctx.say(T.dip);
          action(ctx, sh, { q: T.dipQ, label: T.dipBtn, id: 'po-dip' }, () =>
            dip(6, () => {
              st.stamp = 4;
              st.formula = '$\\text{trace : un carré de } 4 \\text{ cm}$';
              paint();
              ctx.say(T.traceSq, 'good');
              ctx.afterVoice(
                () =>
                  stamps(2, T.stampQ, false, () => {
                    st.formula = '$4 = 8 \\times \\dfrac{6}{12}$';
                    paint();
                    ctx.say(T.covered, 'good');
                    ctx.afterVoice(() => {
                      setPoint('pyr', 8, 12, 0);
                      paint();
                      ctx.say(T.three);
                      ctx.afterVoice(
                        () =>
                          setDepth(T.threeQ, 3, T.notThree, () => {
                            st.stamp = 2;
                            st.formula = '$2 = 8 \\times \\dfrac{3}{12}$';
                            paint();
                            ctx.say(T.traceTwo, 'good');
                            ctx.afterVoice(
                              () =>
                                stamps(4, T.rowQ, true, () => {
                                  ctx.say(T.rows, 'good');
                                  ctx.afterVoice(() => {
                                    setPoint('pyr', 8, 12, 0);
                                    paint();
                                    ctx.say(T.nine);
                                    ctx.afterVoice(
                                      () =>
                                        setDepth(T.nineQ, 9, T.notNine, () => {
                                          st.trace = { side: 6 };
                                          st.formula = '$6 = 8 \\times \\dfrac{9}{12} = 8 \\times \\dfrac{3}{4}$';
                                          paint();
                                          ctx.say(T.traceSix, 'good');
                                          ctx.afterVoice(() => {
                                            goals(1);
                                            next();
                                          }, 800);
                                        }),
                                      200,
                                    );
                                  }, 400);
                                }),
                              300,
                            );
                          }),
                        200,
                      );
                    }, 500);
                  }),
                300,
              );
            }),
          );
        }, 300);
      }, 300);
    };

    const live2 = (next) => {
      st.phase = 'cone';
      const C = S.cone;
      setPoint('cone', C.r, C.h, C.t);
      st.formula = '';
      paint();
      ctx.say(T.cone);
      ctx.afterVoice(
        () =>
          action(ctx, sh, { q: T.dipQ, label: T.dipBtn, id: 'po-cone' }, () =>
            dip(C.t, () => {
              st.axial = true;
              paint();
              ctx.say(T.coneCut);
              ctx.afterVoice(
                () =>
                  askNumber(
                    ctx,
                    sh,
                    {
                      q: T.coneRQ,
                      small: T.coneSmall,
                      id: 'po-cone-r',
                      unit: 'cm',
                      key: KEY,
                      form: 'read',
                      ev: [KEY, 1.6],
                      judge: (v) => {
                        st.his = { side: v };
                        paint();
                        if (same(v, 1.6)) return true;
                        if (same(v, 2.4)) return { say: T.coneSub, family: 'soustrait' };
                        return { say: T.coneNo(v) };
                      },
                    },
                    () => {
                      st.his = null;
                      st.trace = { side: 1.6 };
                      st.formula = '$4{,}8 \\times \\dfrac{2{,}4}{7{,}2} = 1{,}6$';
                      paint();
                      ctx.say(T.coneOk, 'good');
                      ctx.afterVoice(() => {
                        goals(2);
                        next();
                      }, 800);
                    },
                  ),
                300,
              );
            }),
          ),
        200,
      );
    };

    const dire = (next) => {
      sh.goals(null);
      st.phase = 'dire';
      setPoint('pyr', 8, 12, 6);
      st.ring = 6;
      st.cells = 2;
      st.laid = [
        [0, 0],
        [1, 0],
        [0, 1],
        [1, 1],
      ];
      st.formula = '$8 \\times \\dfrac{6}{12} = 4$';
      paint();
      askChoice(ctx, sh, { q: T.dire1Q, id: 'po-dire1', list: S.dire1, key: KEY, form: 'explain' }, () => {
        ctx.say(T.named1, 'good');
        ctx.afterVoice(
          () =>
            askChoice(ctx, sh, { q: T.dire2Q, id: 'po-dire2', list: S.dire2, key: KEY, form: 'explain' }, () => {
              ctx.say(T.named2, 'good');
              ctx.afterVoice(next, 700);
            }),
          400,
        );
      });
    };

    const predict = (next) => {
      st.phase = 'predict';
      let k = 0;
      const deal = () => {
        const c = S.predict[k % S.predict.length];
        setPoint(c.kind, c.a, c.h, c.t);
        st.formula = '';
        paint();
        askEstimate(
          ctx,
          sh,
          { q: T.estQ(c), choices: ctx.shuffle(S.estimates[c.kind].map((x, i) => [`e${i}`, x])), id: `po-est-${k}` },
          () =>
            askNumber(
              ctx,
              sh,
              {
                q: T.predQ(c),
                small: T.coneSmall,
                id: `po-pred-${k}`,
                unit: 'cm',
                key: KEY,
                form: 'predict',
                ev: [KEY, c.right],
                judge: (v) => {
                  st.his = { side: v };
                  paint();
                  ctx.later(
                    () =>
                      dip(c.t, (side) => {
                        st.trace = { side };
                        st.formula = `$${texN(c.a)} \\times \\dfrac{${texN(c.t)}}{${texN(c.h)}} = ${texN(side)}$`;
                        paint();
                      }),
                    300,
                  );
                  if (same(v, c.right)) return true;
                  ctx.later(
                    () =>
                      ctx.afterVoice(() => {
                        k += 1;
                        deal();
                      }, 1600),
                    1600,
                  );
                  const family = same(v, c.a - c.t) || same(v, c.a - (c.h - c.t)) ? 'soustrait' : undefined;
                  return { say: T.predNo(v), next: true, ...(family ? { family } : {}) };
                },
              },
              () => {
                ctx.say(T.predOk, 'good');
                ctx.later(() => ctx.afterVoice(next, 900), 1400);
              },
            ),
        );
      };
      ctx.say(T.predict);
      ctx.afterVoice(deal, 300);
    };

    const reverse = (next) => {
      st.phase = 'reverse';
      setPoint('pyr', 8, 12, 0);
      st.formula = '$\\text{trace voulue : } 2 \\text{ cm}$';
      paint();
      ctx.say(T.reverse);
      const go = () => {
        st.gauge = true;
        paint();
        action(ctx, sh, { q: T.reverseQ, small: T.depthHow, label: T.dipBtn, id: 'po-rev' }, () => {
          const t = st.d;
          dip(t, (side) => {
            st.trace = { side };
            paint();
            if (!same(side, 2)) {
              ctx.say(T.revNo(t, side), 'bad');
              ctx.afterVoice(go, 200);
              return;
            }
            ctx.evidence(true, KEY, 3, t);
            ctx.learn.ok(KEY, 'reverse');
            st.formula = '$8 \\times \\dfrac{3}{12} = 2$';
            paint();
            ctx.say(T.revOk, 'good');
            ctx.afterVoice(next, 800);
          });
        });
      };
      ctx.afterVoice(go, 200);
    };

    const trap = (next) => {
      st.phase = 'trap';
      sh.setDock();
      setPoint('pyr', 8, 12, 6);
      st.ring = 6;
      st.trace = { side: 4 };
      st.formula = '$\\dfrac{6}{12} = \\dfrac{1}{2}$';
      paint();
      ctx.say(T.trap);
      ctx.afterVoice(
        () =>
          askChoice(ctx, sh, { q: T.trapQ, id: 'po-trap', list: S.trapList, key: KEY, form: 'decide' }, () => {
            st.trace = null;
            st.cells = 2;
            st.laid = [];
            [
              [0, 0],
              [1, 0],
              [0, 1],
              [1, 1],
            ].forEach((c, i) =>
              ctx.later(
                () => {
                  st.laid.push(c);
                  ctx.sfx.tap?.();
                  paint();
                  if (i === 3) {
                    st.formula =
                      '$\\text{aire} \\times \\left(\\dfrac{1}{2}\\right)^2 = \\text{aire} \\times \\dfrac{1}{4}$';
                    paint();
                    ctx.say(T.trapShow, 'good');
                    ctx.afterVoice(() => {
                      ctx.say(T.trapOk, 'good');
                      ctx.afterVoice(next, 700);
                    }, 300);
                  }
                },
                (i + 1) * 350,
              ),
            );
          }),
        300,
      );
    };

    const victor = (next) => {
      st.phase = 'victor';
      sh.setDock();
      setPoint('pyr', 8, 12, 6);
      st.ring = 6;
      st.his = { side: 2 };
      st.trace = { side: 4 };
      st.formula = '$8 - 6 = 2$';
      paint();
      ctx.say(T.victor);
      ctx.afterVoice(
        () =>
          askChoice(ctx, sh, { q: T.victorQ, id: 'po-victor', list: S.victor, key: KEY, form: 'decide' }, () => {
            st.his = null;
            st.formula = '$8 \\times \\dfrac{6}{12} = 4$';
            paint();
            ctx.say(T.victorOk, 'good');
            ctx.afterVoice(next, 700);
          }),
        300,
      );
    };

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
    beats([live1, live2, dire, predict, reverse, trap, victor, ecrire]).start();
  },
};
