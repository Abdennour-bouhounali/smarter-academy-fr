/**
 * « Le totem au trempé » — place 1, « Le bac de peinture » (P1: the section of a pavé, of a cylinder). The tray of
 * paint in cavalier, the clamp on its rack, the solid in the clamp; at the right the paint's surface SEEN FROM ABOVE in
 * true size: the hole the solid makes in it is the section. He slides the clamp's handle (the depth), turns the hinge's
 * dial (the tilt) and presses « Tremper »: the solid goes down, the hole opens in the panel with its sides taped, the
 * solid comes back with a line of paint round it. Beats: the pavé flat at three depths then standing; the pavé tipped
 * about its 7 cm edge (three tilts: always a side of 7); the cylinder upright then lying, at two depths; DIRE ×2;
 * PRÉVOIR (three solids: the shape by eye, the sides typed, then the dip); VARIER (the square trace by lowering the
 * clamp, Marius's cube, the cube by a corner, Victor); ÉCRIRE; the window.
 */
import {
  BAC,
  BAC_TOP,
  PALE,
  RACK,
  bacDecor,
  bathPoint,
  bathSvg,
  clampSvg,
  cylinder,
  handleSvg,
  holeSvg,
  label,
  lyingChord,
  onCorner,
  pave,
  rackDepth,
  rackSvg,
  rectOf,
  round,
  sectionOf,
  shapeOf,
  texN,
  tiltOf,
  tipped,
  topPanel,
  txtN,
  who,
  zeroSvg,
} from '../field';
import { action, askChoice, askEstimate, beats, clearVerdict, glide, same, scene, slide, typed } from './common';

/** The hinge's dial: its centre and radius on the scene; 0° (flat) to the right, 90° (up) above. */
const DIAL = { c: [330, 150], r: 70 };
const dialAt = (deg) => {
  const t = (deg * Math.PI) / 180;
  return [round(DIAL.c[0] + DIAL.r * Math.cos(t), 2), round(DIAL.c[1] - DIAL.r * Math.sin(t), 2)];
};
/** The square trace's tilt (tan = 3/4) and the clamp's step there: the mark on the 5 cm side moves 1 mm. */
const SQUARE_DEG = (Math.atan2(3, 4) * 180) / Math.PI;

export default {
  enter(ctx) {
    const T = ctx.story.talk.bac;
    const S = ctx.place.set;
    const KEY = ctx.place.key;
    const sc = scene(ctx, { id: ctx.place.id, art: bacDecor() });
    const { sh } = sc;
    const st = {
      phase: 'intro',
      base: pave(11, 7, 5), // the solid before the hinge turns it
      kind: 'pave', // pave | cyl | cube
      deg: 0,
      at: [0, 0],
      d: 2, // the depth set on the rack
      u: -BAC.lift, // how deep its lowest point is now
      ring: null,
      hole: null, // { poly | disc, tape }
      his: null,
      rack: false, // the rack's handle answers
      dial: false, // the dial answers
      dialSnap: 5,
      rackStep: 0.5,
      rackMax: RACK.max,
      log: [],
      formula: '',
      dipping: false,
    };
    const solidNow = () => (st.deg ? tipped(st.base, st.deg) : st.base);
    // what the walk reads (apps/web/e2e/dip-dye.mjs)
    sh.view.dyState = () => ({
      phase: st.phase,
      d: st.d,
      deg: round(st.deg, 3),
      kind: st.kind,
      rack: st.rack,
      dial: st.dial,
      dipping: st.dipping,
      hole: st.hole ? st.hole.name : null,
      sides: st.hole?.sides ?? null,
      log: st.log.length,
    });

    const dialSvg = () => {
      if (!st.dial && !st.deg) return '';
      const [x, y] = dialAt(st.deg);
      return `<path d="M${DIAL.c[0] + DIAL.r} ${DIAL.c[1]} A ${DIAL.r} ${DIAL.r} 0 0 0 ${DIAL.c[0]} ${DIAL.c[1] - DIAL.r}" class="dy-dial"/>
        <circle cx="${DIAL.c[0]}" cy="${DIAL.c[1]}" r="7" class="dy-hinge"/>
        <line x1="${DIAL.c[0]}" y1="${DIAL.c[1]}" x2="${x}" y2="${y}" class="dy-dial-arm"/>
        ${label(DIAL.c[0] - 14, DIAL.c[1] + 28, 'charnière de la pince', 'dy-caption', 'start')}
        ${handleSvg('dial', x, y, st.dial, 'r')}`;
    };
    const paint = () => {
      const S0 = solidNow();
      let things = bathSvg({ S: S0, at: st.at, u: st.u, ring: st.ring });
      // the clamp holds the solid's top
      const top = S0.V.reduce((m, p) => (p[2] > m[2] + 1e-9 ? p : m), S0.V[0]);
      things += clampSvg(bathPoint(top, { at: st.at, u: st.u }), st.rack);
      things += rackSvg(st.d, st.rack, { max: st.rackMax });
      things += dialSvg();
      things += topPanel(BAC_TOP, PALE.bac);
      if (st.hole || st.his) things += holeSvg(BAC_TOP, { ...(st.hole ?? {}), his: st.his });
      st.log.forEach(
        (t, i) => (things += label(BAC_TOP.x + 14, BAC_TOP.y + BAC_TOP.h + 28 + i * 24, t, 'dy-count', 'start')),
      );
      things += who('Mme Vasseur', 690, 700, 0.6) + who('Maëlys', 790, 700, 0.56) + who('Marius', 880, 700, 0.56);
      things += zeroSvg(600, 700, 0.78);
      sc.set('things', things);
      sc.plate('formula', st.formula, 480, 32, 'dy-formula');
    };

    // ── the rack's handle (the depth) and the hinge's dial (the tilt) ──
    let onSet = null;
    slide(ctx, sc, {
      live: (id) => (id === 'rack' && st.rack) || (id === 'dial' && st.dial),
      zone: (at) => {
        if (st.rack && Math.abs(at[0] - RACK.x) < 34 && at[1] > RACK.y0 - 30) return 'rack';
        if (st.dial && Math.hypot(at[0] - DIAL.c[0], at[1] - DIAL.c[1]) < DIAL.r + 34 && at[1] < DIAL.c[1] + 20)
          return 'dial';
        return null;
      },
      move: (id, at) => {
        if (st.dipping) return;
        if (id === 'rack') {
          const d = rackDepth(at[1], { step: st.rackStep, max: st.rackMax });
          if (same(d, st.d)) return;
          st.d = d;
          ctx.sfx.tap?.();
        } else {
          const deg = tiltOf(at[0], at[1], DIAL.c, { step: st.dialSnap });
          if (same(deg, st.deg)) return;
          st.deg = deg;
          st.ring = null;
          st.hole = null;
          ctx.sfx.tap?.();
        }
        clearVerdict(ctx);
        paint();
      },
      end: (id) => onSet?.(id),
    });

    /** The hole of the solid now at the depth `d`: its name, its sides (the clipper's; the round solids' exact). */
    const holeOf = (d) => {
      if (st.kind === 'cyl') {
        if (st.deg >= 45) return { name: 'disque', disc: { r: 2, tape: '⌀ 4 cm' }, sides: [4] };
        const w = lyingChord(2, d);
        const poly = [
          [0, 0, d],
          [10, 0, d],
          [10, w, d],
          [0, w, d],
        ];
        return {
          name: 'rectangle',
          poly,
          sides: [10, round(w, 2)],
          tapeSides: [
            [0, '10 cm'],
            [1, `${txtN(w)} cm`],
          ],
        };
      }
      const poly = sectionOf(solidNow(), d);
      const name = shapeOf(poly);
      const r = rectOf(poly);
      const len = (i) =>
        Math.hypot(poly[i][0] - poly[(i + 1) % poly.length][0], poly[i][1] - poly[(i + 1) % poly.length][1]);
      const sides = r ? [round(r[1], 2), round(r[0], 2)] : poly.map((p, i) => round(len(i), 2));
      const tapeSides = (r ? [0, 1] : [0]).map((i) => [i, `${txtN(len(i))} cm`]);
      return { name, poly, sides, tapeSides };
    };

    /** THE DIP: the solid goes down to `d`, the hole opens, the solid comes back with its line of paint. */
    const dip = (d, done) => {
      st.dipping = true;
      st.rack = false;
      st.dial = false;
      st.hole = null;
      st.ring = null;
      ctx.sfx.whoosh?.();
      glide(
        ctx,
        -BAC.lift,
        d,
        (v) => {
          st.u = v;
          paint();
        },
        () => {
          st.hole = holeOf(d);
          ctx.sfx.tap?.();
          paint();
          ctx.later(
            () =>
              glide(
                ctx,
                d,
                -BAC.lift,
                (v) => {
                  st.u = v;
                  st.ring = d;
                  paint();
                },
                () => {
                  st.dipping = false;
                  paint();
                  done?.(st.hole);
                },
                { n: 10 },
              ),
            700,
          );
        },
      );
    };
    const setSolid = (kind, base, at, deg = 0) => {
      st.kind = kind;
      st.base = base;
      st.at = at;
      st.deg = deg;
      st.ring = null;
      st.hole = null;
      st.his = null;
      st.u = -BAC.lift;
    };
    const goals = (k) =>
      sh.goals(
        [
          { text: T.goalFlat, done: k > 0 },
          { text: T.goalTilt, done: k > 1 },
          { text: T.goalCyl, done: k > 2 },
        ],
        ctx.place.name,
      );

    const live1 = (next) => {
      st.phase = 'flat';
      setSolid('pave', pave(11, 7, 5), [0, 0]);
      st.d = 2;
      paint();
      ctx.say(T.hello);
      ctx.afterVoice(() => {
        ctx.say(T.tray);
        ctx.afterVoice(() => {
          goals(0);
          ctx.say(T.flat);
          const done = new Set();
          const press = () =>
            action(
              ctx,
              sh,
              { q: done.size ? T.depthQ : T.dipQ, small: done.size ? T.depthHow : '', label: T.dipBtn, id: 'ba-dip' },
              () => {
                if (done.has(st.d)) {
                  ctx.sfx.bad();
                  ctx.say(T.depthSame, 'bad');
                  st.rack = true;
                  paint();
                  press();
                  return;
                }
                dip(st.d, (h) => {
                  done.add(st.d);
                  st.log.push(T.depthLog(st.d, txtN(h.sides[0]), txtN(h.sides[1])));
                  st.formula = `$${texN(h.sides[0])} \\text{ cm} \\times ${texN(h.sides[1])} \\text{ cm}$`;
                  paint();
                  if (done.size === 1) {
                    ctx.say(T.flatHole, 'good');
                    ctx.afterVoice(() => {
                      st.rack = true;
                      paint();
                      press();
                    }, 300);
                    return;
                  }
                  if (done.size < 3) {
                    st.rack = true;
                    paint();
                    press();
                    return;
                  }
                  ctx.say(T.flatSame, 'good');
                  ctx.afterVoice(() => {
                    // standing on its 7 × 5 face
                    setSolid('pave', pave(7, 5, 11), [2, 1]);
                    st.d = 2;
                    st.log = [];
                    paint();
                    ctx.say(T.stand);
                    ctx.afterVoice(
                      () =>
                        action(ctx, sh, { q: T.dipQ, label: T.dipBtn, id: 'ba-stand' }, () =>
                          dip(2, (h2) => {
                            st.formula = `$${texN(h2.sides[0])} \\text{ cm} \\times ${texN(h2.sides[1])} \\text{ cm}$`;
                            paint();
                            ctx.say(T.standHole, 'good');
                            ctx.afterVoice(() => {
                              goals(1);
                              next();
                            }, 700);
                          }),
                        ),
                      200,
                    );
                  }, 500);
                });
              },
            );
          press();
        }, 300);
      }, 300);
    };

    const live2 = (next) => {
      st.phase = 'tilt';
      setSolid('pave', pave(11, 7, 5), [1, 0]);
      st.d = S.tiltDepth;
      st.log = [];
      st.formula = '';
      paint();
      ctx.say(T.tilt);
      const tried = new Set();
      const press = () => {
        st.dial = true;
        paint();
        action(ctx, sh, { q: T.tiltQ, small: T.tiltHow, label: T.dipBtn, id: 'ba-tilt' }, () => {
          if (!st.deg) {
            ctx.sfx.bad();
            ctx.say(T.tiltFlat, 'bad');
            press();
            return;
          }
          if (tried.has(st.deg)) {
            ctx.sfx.bad();
            ctx.say(T.tiltSame, 'bad');
            press();
            return;
          }
          dip(st.d, (h) => {
            tried.add(st.deg);
            const w = h.sides.find((x) => !same(x, 7, 1e-6)) ?? 7;
            st.log.push(T.tiltLog(tried.size, txtN(w)));
            st.formula = `$7 \\text{ cm} \\times ${texN(w)} \\text{ cm}$`;
            paint();
            if (tried.size < 3) {
              ctx.say(T.tiltMore, 'good');
              ctx.afterVoice(press, 200);
              return;
            }
            ctx.say(T.tiltNamed, 'good');
            ctx.afterVoice(() => {
              goals(2);
              next();
            }, 700);
          });
        });
      };
      ctx.afterVoice(press, 200);
    };

    const live3 = (next) => {
      st.phase = 'cyl';
      setSolid('cyl', cylinder(2, 10, true), [0, 1], 90);
      st.d = 2;
      st.log = [];
      st.formula = '';
      st.dialSnap = 5;
      paint();
      ctx.say(T.cyl);
      ctx.afterVoice(
        () =>
          action(ctx, sh, { q: T.cylQ, label: T.dipBtn, id: 'ba-cyl' }, () =>
            dip(2, () => {
              st.formula = '$\\text{disque de diamètre } 4 \\text{ cm}$';
              paint();
              ctx.say(T.cylDisc, 'good');
              const lay = () => {
                st.dial = true;
                paint();
                action(ctx, sh, { q: T.layQ, small: T.layHow, label: T.dipBtn, id: 'ba-lay' }, () => {
                  if (st.deg > 0) {
                    ctx.sfx.bad();
                    ctx.say(T.layNot, 'bad');
                    lay();
                    return;
                  }
                  dip(2, () => {
                    st.formula = '$10 \\text{ cm} \\times 4 \\text{ cm}$';
                    paint();
                    ctx.say(T.layHole, 'good');
                    const low = () => {
                      st.rack = true;
                      st.rackStep = 0.5;
                      paint();
                      action(ctx, sh, { q: T.lowQ, label: T.dipBtn, id: 'ba-low' }, () => {
                        if (!same(st.d, 1)) {
                          ctx.sfx.bad();
                          ctx.say(T.lowNot, 'bad');
                          low();
                          return;
                        }
                        dip(1, () => {
                          st.formula = `$10 \\text{ cm} \\times ${texN(lyingChord(2, 1))} \\text{ cm}$`;
                          paint();
                          ctx.say(T.lowHole, 'good');
                          ctx.afterVoice(() => {
                            ctx.say(T.cylNamed, 'good');
                            ctx.afterVoice(() => {
                              goals(3);
                              next();
                            }, 700);
                          }, 300);
                        });
                      });
                    };
                    ctx.afterVoice(low, 300);
                  });
                });
              };
              ctx.afterVoice(lay, 300);
            }),
          ),
        200,
      );
    };

    const dire = (next) => {
      sh.goals(null);
      st.phase = 'dire';
      setSolid('pave', pave(11, 7, 5), [0, 0]);
      st.ring = 2;
      st.hole = holeOf(2);
      st.log = [];
      st.formula = '$11 \\text{ cm} \\times 7 \\text{ cm}$';
      paint();
      askChoice(ctx, sh, { q: T.dire1Q, id: 'ba-dire1', list: S.dire1, key: KEY, form: 'explain' }, () => {
        ctx.say(T.named1, 'good');
        ctx.afterVoice(() => {
          setSolid('cyl', cylinder(2, 10, true), [0, 1]);
          st.ring = 2;
          st.hole = holeOf(2);
          st.formula = '$10 \\text{ cm} \\times 4 \\text{ cm}$';
          paint();
          askChoice(ctx, sh, { q: T.dire2Q, id: 'ba-dire2', list: S.dire2, key: KEY, form: 'explain' }, () => {
            ctx.say(T.named2, 'good');
            ctx.afterVoice(next, 700);
          });
        }, 400);
      });
    };

    /** The three predictions: the shape by eye, the sides typed, the dip, then why. */
    const predict = (next) => {
      st.phase = 'predict';
      const SOLIDS = {
        face: () => setSolid('pave', pave(11, 5, 7), [0, 1]),
        edge: () => setSolid('cube', pave(4, 4, 4), [3, 2], 45),
        upright: () => setSolid('cyl', cylinder(2, 10, true), [3, 3], 90),
      };
      let k = 0;
      const one = () => {
        const c = S.predict[k];
        if (!c) {
          next();
          return;
        }
        SOLIDS[c.id]();
        st.d = c.depth;
        st.formula = '';
        paint();
        askEstimate(
          ctx,
          sh,
          { q: c.ask, choices: ctx.shuffle(S.shapes.map((x) => [x, x])), id: `ba-shape-${k}` },
          (shape) => {
            const asks = c.sides
              ? c.sides.length === 2
                ? [
                    [T.bigQ, 0],
                    [T.smallQ, 1],
                  ]
                : [[T.diamQ, 0]]
              : [];
            const his = [];
            const ask = (i) => {
              if (i < asks.length) {
                typed(ctx, sh, { q: asks[i][0], small: T.predSmall, id: `ba-pred-${k}-${i}` }, (v) => {
                  his.push(v);
                  ask(i + 1);
                });
                return;
              }
              sh.setDock();
              if (his.length === 2) st.his = { w: his[0], h: his[1] };
              if (his.length === 1) st.his = { r: his[0] / 2 };
              paint();
              const keepHis = st.his;
              dip(c.depth, () => {
                st.his = keepHis;
                paint();
                const shapeOk = shape === c.shape;
                const sizeOk = c.sides ? c.sides.every((x, i) => same(his[i], x)) : true;
                if (shapeOk && sizeOk) {
                  ctx.learn.ok(KEY, 'predict');
                  ctx.say(T.predOk, 'good');
                } else if (!shapeOk) {
                  ctx.say(T.predNo(shape), 'bad');
                  if (shape === 'carré') ctx.learn.miss('face-voisine', {});
                } else ctx.say(T.predSizeNo, 'bad');
                ctx.afterVoice(
                  () =>
                    askChoice(ctx, sh, { q: T.whyQ, id: `ba-why-${k}`, list: c.why, key: KEY, form: 'explain' }, () => {
                      k += 1;
                      if (k < S.predict.length) ctx.say(T.predNext);
                      ctx.afterVoice(one, 300);
                    }),
                  400,
                );
              });
            };
            ask(0);
          },
        );
      };
      ctx.say(T.predict);
      ctx.afterVoice(one, 300);
    };

    /** VARIER: the square trace found by lowering the clamp (the tilt of Marius, tan = 3/4). */
    const square = (next) => {
      st.phase = 'square';
      setSolid('pave', pave(11, 7, 5), [1, 0], SQUARE_DEG);
      st.d = 0;
      st.rackStep = 0.08;
      st.rackMax = 4;
      st.log = [];
      st.formula = '';
      paint();
      ctx.say(T.square);
      const press = () => {
        st.rack = true;
        paint();
        action(ctx, sh, { q: T.squareQ, small: T.squareHow, label: T.dipBtn, id: 'ba-square' }, () => {
          // the last dip's sides leave the plate: the new dip writes its own
          st.formula = '';
          dip(st.d, (h) => {
            const w = h.sides.find((x) => !same(x, 7, 1e-6)) ?? 7;
            if (h.name === 'carré') {
              ctx.evidence(true, KEY, 3.36, st.d);
              ctx.learn.ok(KEY, 'reverse');
              st.formula = '$7 \\text{ cm} \\times 7 \\text{ cm}$';
              paint();
              ctx.say(T.squareOk, 'good');
              st.rackStep = 0.5;
              st.rackMax = RACK.max;
              ctx.afterVoice(next, 800);
              return;
            }
            st.formula = `$7 \\text{ cm} \\times ${texN(w)} \\text{ cm}$`;
            paint();
            ctx.say(T.squareNo(w), 'bad');
            ctx.afterVoice(press, 200);
          });
        });
      };
      ctx.afterVoice(press, 200);
    };

    const marius = (next) => {
      st.phase = 'marius';
      sh.setDock();
      setSolid('cube', pave(4, 4, 4), [3, 2]);
      st.formula = '';
      st.d = 2;
      paint();
      ctx.say(T.marius);
      ctx.afterVoice(
        () =>
          askChoice(ctx, sh, { q: T.mariusQ, id: 'ba-marius', list: S.marius, key: KEY, form: 'decide' }, () => {
            setSolid('cube', onCorner(pave(4, 4, 4)), [5, 4]);
            paint();
            ctx.say(T.corner);
            ctx.afterVoice(
              () =>
                dip(S.corner, (h) => {
                  st.formula = `$\\text{triangle de côté } ${texN(h.sides[0])} \\text{ cm}$`;
                  paint();
                  ctx.say(T.cornerOk, 'good');
                  ctx.afterVoice(next, 700);
                }),
              200,
            );
          }),
        300,
      );
    };

    const victor = (next) => {
      st.phase = 'victor';
      sh.setDock();
      setSolid('pave', pave(11, 7, 5), [1, 0], 30);
      st.d = 2;
      st.ring = 2;
      st.hole = holeOf(2);
      st.his = { w: 7, h: 5 };
      st.formula = `$7 \\text{ cm} \\times ${texN(st.hole.sides.find((x) => !same(x, 7, 1e-6)) ?? 7)} \\text{ cm}$`;
      paint();
      ctx.say(T.victor);
      ctx.afterVoice(
        () =>
          askChoice(ctx, sh, { q: T.victorQ, id: 'ba-victor', list: S.victor, key: KEY, form: 'decide' }, () => {
            st.his = null;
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
    beats([live1, live2, live3, dire, predict, square, marius, victor, ecrire]).start();
  },
};
