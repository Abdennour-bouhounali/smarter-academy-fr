/**
 * « Le totem au trempé » — place 2, « L'émaillage » (P2: the section of a ball). M. Lenoir's board shows the ball cut
 * through its centre (a disc of radius R, its centre O) over the glaze bucket; the rod's ruler sets how deep it goes;
 * at the right the glaze SEEN FROM ABOVE: the hole is a circle. He presses « Émailler », slides the point M along the
 * ball's edge to the glaze's line — the triangle OHM appears, right at H — and types the radius r: his circle is drawn
 * on the hole. Beats: dipped 4 (r = 8), then to the middle (a great circle) and deeper; DIRE ×2; PRÉVOIR (two balls,
 * an estimate by eye then r typed, a new ball after a miss); VARIER (the two depths of a circle of 8; Marius's « twice as
 * deep »; Victor's depth for OH); ÉCRIRE; the window.
 */
import {
  EMAIL_TOP,
  PAINT,
  PALE,
  ROD,
  angleOn,
  ballCut,
  bucketSvg,
  emailDecor,
  holeSvg,
  label,
  mSvg,
  meetAngle,
  ohmSvg,
  rodDepth,
  rodSvg,
  round,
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
  clearVerdict,
  glide,
  same,
  scene,
  showGesture,
  slide,
} from './common';

const UP = -3;

export default {
  enter(ctx) {
    const T = ctx.story.talk.email;
    const S = ctx.place.set;
    const KEY = ctx.place.key;
    const sc = scene(ctx, { id: ctx.place.id, art: emailDecor() });
    const { sh } = sc;
    const st = {
      phase: 'intro',
      R: S.R,
      d: S.first, // the depth set on the rod
      u: UP, // how deep the ball is now
      dipped: false,
      deg: 50, // the point M on the edge
      m: false, // M answers the hand
      rod: false,
      ohm: null, // { om, oh, hm }
      hole: null, // { r, tape }
      his: null,
      formula: '',
      dipping: false,
      log: [],
    };
    sh.view.dyState = () => ({
      phase: st.phase,
      R: st.R,
      d: st.d,
      deg: round(st.deg, 3),
      meet: meetAngle(st.R, st.u),
      m: st.m,
      rod: st.rod,
      dipping: st.dipping,
      hole: st.hole ? round(st.hole.r, 3) : null,
    });

    const paint = () => {
      let things = bucketSvg({ R: st.R, d: st.u, dipped: true });
      if (st.ohm) things += ohmSvg(st.R, st.u, st.deg, st.ohm);
      if (st.m || st.ohm) things += mSvg(st.R, st.u, st.deg, st.m);
      things += rodSvg(st.d, st.rod);
      things +=
        label(40, 30, `boule de rayon ${txtN(st.R)} cm,`, 'dy-caption', 'start') +
        label(40, 54, 'coupée par son centre', 'dy-caption', 'start');
      things += topPanel(EMAIL_TOP, PALE.email);
      if (st.hole || st.his)
        things += holeSvg(EMAIL_TOP, {
          disc: st.hole ? { r: st.hole.r, tape: st.hole.tape } : null,
          color: PAINT.email,
          his: st.his,
        });
      st.log.forEach(
        (t, i) => (things += label(EMAIL_TOP.x + 14, EMAIL_TOP.y + EMAIL_TOP.h + 30 + i * 24, t, 'dy-count', 'start')),
      );
      things += who('M. Lenoir', 700, 700, 0.6) + who('Maëlys', 800, 700, 0.56) + who('Marius', 890, 700, 0.56);
      things += zeroSvg(612, 700, 0.78);
      sc.set('things', things);
      sc.plate('formula', st.formula, 480, 32, 'dy-formula');
    };

    let onM = null;
    slide(ctx, sc, {
      live: (id) => (id === 'm' && st.m) || (id === 'rod' && st.rod),
      zone: (at) => (st.rod && Math.abs(at[0] - ROD.x) < 30 && at[1] > ROD.y0 - 30 ? 'rod' : null),
      move: (id, at) => {
        if (st.dipping) return;
        if (id === 'm') {
          const deg = angleOn(st.R, st.u, at[0], at[1]);
          if (same(deg, st.deg)) return;
          st.deg = deg;
        } else {
          const d = rodDepth(at[1]);
          if (same(d, st.d)) return;
          st.d = d;
          ctx.sfx.tap?.();
        }
        clearVerdict(ctx);
        paint();
      },
      end: (id) => id === 'm' && onM?.(),
    });

    /** THE DIP: the ball goes down to `d` and stays in the glaze; the hole opens (its radius on the tape or not). */
    const dip = (d, done, { tape = true } = {}) => {
      st.dipping = true;
      st.rod = false;
      st.m = false;
      st.ohm = null;
      st.hole = null;
      ctx.sfx.whoosh?.();
      glide(
        ctx,
        Math.min(st.u, d - 4),
        d,
        (v) => {
          st.u = v;
          paint();
        },
        () => {
          const { r } = ballCut(st.R, d);
          st.hole = { r, tape: tape ? `r = ${txtN(r)} cm` : 'r = ?' };
          st.dipping = false;
          ctx.sfx.tap?.();
          paint();
          done?.(r);
        },
      );
    };
    const setBall = (R, d) => {
      st.R = R;
      st.d = d;
      st.u = UP;
      st.ohm = null;
      st.hole = null;
      st.his = null;
      st.m = false;
      st.deg = 50;
    };
    /** M slid to the glaze's line: `then()` once it is on it. */
    const slideM = (q, then) => {
      st.m = true;
      st.deg = 50;
      paint();
      showGesture(ctx, sh, q, T.slideHow);
      onM = () => {
        if (!same(st.deg, meetAngle(st.R, st.u) ?? 999)) {
          ctx.sfx.bad();
          ctx.say(T.slideNo, 'bad');
          return;
        }
        onM = null;
        st.m = false;
        ctx.sfx.good();
        then();
      };
    };
    const goals = (k) =>
      sh.goals(
        [
          { text: T.goalTwo, done: k > 0 },
          { text: T.goalMid, done: k > 1 },
        ],
        ctx.place.name,
      );

    const live1 = (next) => {
      st.phase = 'first';
      setBall(S.R, S.first);
      paint();
      ctx.say(T.hello);
      ctx.afterVoice(() => {
        ctx.say(T.board);
        ctx.afterVoice(() => {
          goals(0);
          ctx.say(T.dip);
          action(ctx, sh, { q: T.dipQ, label: T.dipBtn, id: 'em-dip' }, () =>
            dip(
              S.first,
              () => {
                ctx.say(T.hole);
                ctx.afterVoice(
                  () =>
                    slideM(T.slideQ, () => {
                      st.ohm = { om: '10 cm', oh: '6 cm' };
                      st.formula = '$OH = 10 - 4 = 6$';
                      paint();
                      ctx.say(T.ohm, 'good');
                      ctx.afterVoice(
                        () =>
                          askNumber(
                            ctx,
                            sh,
                            {
                              q: T.rQ,
                              small: T.rSmall,
                              id: 'em-r',
                              unit: 'cm',
                              key: KEY,
                              form: 'read',
                              ev: [KEY, 8],
                              judge: (v) => {
                                st.his = { r: v };
                                paint();
                                if (same(v, 8)) return true;
                                if (same(round(v, 1), 9.2) || same(round(v, 2), 9.17))
                                  return { say: T.rDepth, family: 'profondeur' };
                                return { say: T.rNo(v) };
                              },
                            },
                            () => {
                              st.hole.tape = 'r = 8 cm';
                              st.ohm.hm = '8 cm';
                              st.formula = '$r^2 = 10^2 - 6^2 = 64$';
                              paint();
                              ctx.say(T.rOk, 'good');
                              ctx.afterVoice(() => {
                                goals(1);
                                next();
                              }, 800);
                            },
                          ),
                        300,
                      );
                    }),
                  200,
                );
              },
              { tape: false },
            ),
          );
        }, 300);
      }, 300);
    };

    const live2 = (next) => {
      st.phase = 'mid';
      st.his = null;
      st.ohm = null;
      st.formula = '';
      paint();
      ctx.say(T.mid);
      const set = () => {
        st.rod = true;
        paint();
        action(ctx, sh, { q: T.midQ, small: T.midHow, label: T.dipBtn, id: 'em-mid' }, () => {
          if (!same(st.d, S.R)) {
            ctx.sfx.bad();
            ctx.say(T.midShort(st.d), 'bad');
            set();
            return;
          }
          dip(S.R, () =>
            slideM(T.midSlideQ, () => {
              st.ohm = { om: '10 cm' };
              st.formula = '$OH = 0 \\qquad r = 10$';
              paint();
              ctx.say(T.midOk, 'good');
              ctx.afterVoice(
                () =>
                  dip(S.deeper, (r) => {
                    st.formula = `$r^2 = 10^2 - 5^2 = 75 \\qquad r \\approx ${texN(r)}$`;
                    paint();
                    ctx.say(T.deeper, 'good');
                    ctx.afterVoice(() => {
                      goals(2);
                      next();
                    }, 800);
                  }),
                300,
              );
            }),
          );
        });
      };
      ctx.afterVoice(set, 200);
    };

    const dire = (next) => {
      sh.goals(null);
      st.phase = 'dire';
      setBall(S.R, S.first);
      st.u = S.first;
      st.hole = { r: 8, tape: 'r = 8 cm' };
      st.deg = meetAngle(S.R, S.first);
      st.ohm = { om: '10 cm', oh: '6 cm', hm: '8 cm' };
      st.formula = '$r^2 = R^2 - OH^2$';
      paint();
      askChoice(ctx, sh, { q: T.dire1Q, id: 'em-dire1', list: S.dire1, key: KEY, form: 'explain' }, () => {
        ctx.say(T.named1, 'good');
        ctx.afterVoice(
          () =>
            askChoice(ctx, sh, { q: T.dire2Q, id: 'em-dire2', list: S.dire2, key: KEY, form: 'explain' }, () => {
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
        setBall(c.R, c.d);
        st.formula = '';
        paint();
        askEstimate(
          ctx,
          sh,
          {
            q: T.estQ(c),
            choices: ctx.shuffle([
              ['grand', T.estBigBtn],
              ['petit', T.estSmallBtn],
            ]),
            id: `em-est-${k}`,
          },
          () =>
            askNumber(
              ctx,
              sh,
              {
                q: T.predQ(c),
                small: T.rSmall,
                id: `em-pred-${k}`,
                unit: 'cm',
                key: KEY,
                form: 'predict',
                ev: [KEY, c.r],
                judge: (v) => {
                  st.his = { r: v };
                  paint();
                  const ok = same(v, c.r);
                  ctx.later(
                    () =>
                      dip(c.d, () => {
                        st.formula = `$r^2 = ${texN(c.R)}^2 - ${texN(c.R - c.d)}^2$`;
                        paint();
                      }),
                    300,
                  );
                  if (ok) return true;
                  ctx.later(
                    () =>
                      ctx.afterVoice(() => {
                        k += 1;
                        deal();
                      }, 1600),
                    1400,
                  );
                  const family =
                    same(v, Math.sqrt(c.R * c.R - c.d * c.d)) ||
                    same(round(v, 1), round(Math.sqrt(c.R * c.R - c.d * c.d), 1))
                      ? 'profondeur'
                      : undefined;
                  return { say: T.predNo(v), next: true, ...(family ? { family } : {}) };
                },
              },
              () => {
                ctx.say(T.predOk, 'good');
                ctx.later(() => ctx.afterVoice(next, 900), 1200);
              },
            ),
        );
      };
      ctx.say(T.predict);
      ctx.afterVoice(deal, 300);
    };

    /** VARIER: the depth of a circle of 8 cm — two answers. */
    const reverse = (next) => {
      st.phase = 'reverse';
      setBall(S.R, 0);
      st.log = [];
      st.formula = '$r = 8 \\text{ cm}$';
      paint();
      ctx.say(T.reverse);
      const found = [];
      const set = () => {
        st.rod = true;
        paint();
        action(
          ctx,
          sh,
          { q: found.length ? T.revAgainQ : T.reverseQ, small: T.midHow, label: T.dipBtn, id: 'em-rev' },
          () => {
            if (found.some((x) => same(x, st.d))) {
              ctx.sfx.bad();
              ctx.say(T.revSame, 'bad');
              set();
              return;
            }
            const d = st.d;
            dip(d, (r) => {
              if (!same(r, 8)) {
                st.log = [T.revNo(d, r)];
                paint();
                ctx.say(T.revNo(d, r), 'bad');
                ctx.afterVoice(set, 200);
                return;
              }
              found.push(d);
              if (found.length === 1) {
                ctx.evidence(true, KEY, 2, d);
                ctx.learn.ok(KEY, 'reverse');
                ctx.say(T.revOne, 'good');
                ctx.afterVoice(set, 300);
                return;
              }
              st.formula = '$OH = 6$ : H au-dessus ou au-dessous de O';
              paint();
              ctx.say(T.revTwo, 'good');
              ctx.afterVoice(next, 800);
            });
          },
        );
      };
      ctx.afterVoice(set, 200);
    };

    const trap = (next) => {
      st.phase = 'trap';
      sh.setDock();
      st.log = [];
      setBall(S.R, S.trap);
      st.formula = '$8 = 2 \\times 4 \\quad ? \\quad 16 = 2 \\times 8$';
      paint();
      ctx.say(T.trap);
      ctx.afterVoice(
        () =>
          askChoice(ctx, sh, { q: T.trapQ, id: 'em-trap', list: S.trapList, key: KEY, form: 'decide' }, () =>
            dip(S.trap, (r) => {
              st.formula = `$r^2 = 10^2 - 2^2 = 96 \\qquad r \\approx ${texN(r)}$`;
              paint();
              ctx.say(T.trapDip, 'good');
              ctx.afterVoice(() => {
                ctx.say(T.trapOk, 'good');
                ctx.afterVoice(next, 700);
              }, 300);
            }),
          ),
        300,
      );
    };

    const victor = (next) => {
      st.phase = 'victor';
      sh.setDock();
      setBall(S.R, S.first);
      st.u = S.first;
      st.hole = { r: 8, tape: 'r = ?' };
      st.his = { r: Math.sqrt(84) };
      st.formula = '$r^2 = 10^2 - 4^2$';
      paint();
      ctx.say(T.victor);
      ctx.afterVoice(
        () =>
          askChoice(ctx, sh, { q: T.victorQ, id: 'em-victor', list: S.victor, key: KEY, form: 'decide' }, () => {
            st.his = null;
            st.hole.tape = 'r = 8 cm';
            st.deg = meetAngle(S.R, S.first);
            st.ohm = { om: '10 cm', oh: '6 cm', hm: '8 cm' };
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
