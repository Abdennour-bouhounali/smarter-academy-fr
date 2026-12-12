/**
 * « La chocolaterie » — place 1, « Les moules » (P1: the volume of a ball). Four moulds of the same radius r and height
 * r on the table: a cone (point down), a half-ball, two cylinders. VIVRE: he carries the full cone and the full dome
 * over the first cylinder — the cone stops at a third, the dome at two thirds, together they fill it; he types the
 * dome's fraction. Malo brings a second dome: he lays one on the other (a ball), pours it: one cylinder and a third
 * of the next — he types 4/3. DIRE (why two thirds; eight truffles fill the ball of double radius), PRÉVOIR (a ball's
 * volume typed; his column beside the pour; a new ball after a miss), VARIER (the reverse: the diameter of 4,5π; a dome
 * of 1,5; Théo's square), ÉCRIRE, the window.
 */
import {
  FRACTION,
  MH,
  MOULD,
  ballSvg,
  coneMouldSvg,
  cylMouldSvg,
  domeMouldSvg,
  fracEq,
  kBall,
  kDome,
  label,
  pourSvg,
  roomDecor,
  round,
  texN,
  txtN,
  who,
  zeroSvg,
} from '../field';
import { askChoice, askEstimate, askFraction, askNumber, beats, carry, glideValue, scene, showGesture } from './common';

const same = (a, b) => Math.abs(a - b) < 1e-9;
const R = MOULD.k * MOULD.r; // the moulds' radius in px
const TOP = MOULD.base - MH; // the cylinders' rim

const decor = () =>
  `${roomDecor(600)}<rect x="180" y="${MOULD.base + 4}" width="780" height="22" rx="6" fill="#e8d7c2" stroke="#cdb79c" stroke-width="2"/><path d="M210 ${MOULD.base + 26}v74M930 ${MOULD.base + 26}v74" stroke="#cdb79c" stroke-width="10"/>`;

export default {
  enter(ctx) {
    const T = ctx.story.talk.moules;
    const S = ctx.place.set;
    const KEY = ctx.place.key;
    const sc = scene(ctx, { id: ctx.place.id, art: decor() });
    const { sh } = sc;
    const st = {
      cone: 'full', // 'full' | 'empty' | null (off the table)
      dome: 'full',
      dome2: null, // Malo's dome: 'full' | null
      ball: false, // the soldered ball, on the dome's stand
      a: 0, // the first cylinder's level (fraction of its height)
      b: 0,
      marksA: [],
      hisA: null,
      hisB: null,
      live: [], // the pieces he may carry
      malo: false,
      theo: false,
      extra: '', // a scene of the later beats (columns, a mould of his diameter)
      formula: '',
      onDrop: null,
    };
    // what the walk reads (apps/web/e2e/chocolate-workshop.mjs)
    sh.view.cwState = () => ({
      a: round(st.a, 4),
      b: round(st.b, 4),
      cone: st.cone,
      dome: st.dome,
      ball: st.ball,
      live: st.live.slice(),
    });

    const paint = () => {
      let things = '';
      if (!st.extra) {
        things += cylMouldSvg(MOULD.a, MOULD.base, R, MH, MH * Math.min(1, st.a), {
          name: 'A',
          marks: st.marksA,
          his: st.hisA,
          live: st.live.length > 0,
        });
        things += cylMouldSvg(MOULD.b, MOULD.base, R, MH, MH * st.b, { name: 'B', his: st.hisB });
        things +=
          label(MOULD.a, MOULD.base + 50, 'cylindre', { size: 15 }) +
          label(MOULD.b, MOULD.base + 50, 'cylindre', { size: 15 });
      } else things += st.extra;
      things += zeroSvg(70, 690, 0.68) + who('Mme Roux', 140, 690, 0.6);
      if (st.malo) things += who('Malo', 30, 600, 0.5);
      if (st.theo) things += who('Théo', 30, 600, 0.5);
      sc.set('things', things);
      let pieces = '';
      if (!st.extra) {
        if (st.cone)
          pieces += `<g data-cw-piece="cone">${coneMouldSvg(MOULD.cone, MOULD.base, R, MH, st.cone === 'full', { live: st.live.includes('cone') })}</g>`;
        if (st.dome && !st.ball)
          pieces += `<g data-cw-piece="dome">${domeMouldSvg(MOULD.dome, MOULD.base, R, st.dome === 'full', { live: st.live.includes('dome') })}</g>`;
        if (st.dome2)
          pieces += `<g data-cw-piece="dome2">${domeMouldSvg(MOULD.cone, MOULD.base, R, true, { live: st.live.includes('dome2') })}</g>`;
        if (st.ball)
          pieces += `<g data-cw-piece="ball" class="${st.live.includes('ball') ? 'is-live' : ''}">${ballSvg(MOULD.dome, MOULD.base - R, R, { seam: true })}</g>`;
        if (st.cone) pieces += label(MOULD.cone, MOULD.base + 50, st.dome2 ? 'demi-boule' : 'cône', { size: 15 });
        if (st.dome || st.ball)
          pieces += label(MOULD.dome, MOULD.base + 50, st.ball ? 'boule' : 'demi-boule', { size: 15 });
      }
      sc.set('pieces', pieces);
      sc.plate('formula', st.formula, 480, 34, 'cw-formula');
    };

    /** A cylinder's level glides to `to` (a pour), then `done`. */
    const pourTo = (which, to, done) => {
      ctx.sfx.whoosh?.();
      glideValue(
        ctx,
        st[which],
        to,
        (v) => {
          st[which] = v;
          paint();
        },
        () => {
          st[which] = to;
          paint();
          done?.();
        },
        { n: 14, ms: 50 },
      );
    };

    // ── the carry: a full mould over a cylinder, a dome onto the other, the ball over the first cylinder ──
    const pieceSvg = {
      cone: (x, y) => coneMouldSvg(x, y + MH / 2, R, MH, true, { tilt: 0 }),
      dome: (x, y) => domeMouldSvg(x, y + R / 2, R, true),
      // carried, Malo's dome turns over: its rim faces the other dome's rim
      dome2: (x, y) => domeMouldSvg(x, y + R / 2 + R, R, true, { tilt: 180 }),
      ball: (x, y) => ballSvg(x, y, R, { seam: true }),
    };
    const home = {
      cone: [MOULD.cone, MOULD.base - MH / 2],
      dome: [MOULD.dome, MOULD.base - R / 2],
      dome2: [MOULD.cone, MOULD.base - R / 2],
      ball: [MOULD.dome, MOULD.base - R],
    };
    carry(ctx, sc, {
      radius: 120,
      piece: (id) => (st.live.includes(id) ? { at: home[id], svg: pieceSvg[id] } : null),
      targets: (id) =>
        id === 'dome2'
          ? [{ c: [MOULD.dome, MOULD.base - R - R / 2], to: 'dome' }]
          : [{ c: [MOULD.a, TOP - 30], to: 'a' }],
      drop: (id, slot) => {
        ctx.touch?.();
        st.onDrop?.(id, slot.to);
        return true;
      },
      click: (id) => {
        ctx.touch?.();
        st.onDrop?.(id, id === 'dome2' ? 'dome' : 'a');
      },
    });

    const goals = (k) =>
      sh.goals(
        [
          { text: T.goalCone, done: k > 0 },
          { text: T.goalBall, done: k > 1 },
        ],
        ctx.place.name,
      );
    /** The fraction a mould fills, typed; HIS fraction is drawn as a line on the cylinders. */
    const fraction = (q, right, wrongs, then) =>
      askFraction(
        ctx,
        sh,
        {
          q,
          small: T.fracSmall,
          id: `mo-frac-${right[0]}-${right[1]}`,
          key: KEY,
          form: 'explain',
          judge: (a, b) => {
            const v = a / b;
            st.hisA = Math.min(1, v);
            st.hisB = v > 1 ? Math.min(1, v - 1) : null;
            paint();
            if (fracEq(a, b, right[0], right[1])) {
              st.hisA = null;
              st.hisB = null;
              paint();
              return true;
            }
            for (const [frac, say] of wrongs) if (fracEq(a, b, frac[0], frac[1])) return { say };
            return { say: T.fracOther(a, b, v > right[0] / right[1]) };
          },
        },
        then,
      );

    // ── VIVRE 1: the cone and the dome poured into the first cylinder ──
    const live1 = (next) => {
      sh.goals(null);
      paint();
      ctx.say(T.hello);
      ctx.afterVoice(() => {
        ctx.say(T.table);
        st.formula = '$\\pi \\times r^2 \\times r = \\pi r^3$';
        paint();
        ctx.afterVoice(() => {
          goals(0);
          ctx.say(T.roux);
          ctx.afterVoice(() => {
            ctx.say(T.ladle);
            st.live = ['cone', 'dome'];
            paint();
            showGesture(ctx, sh, T.pourQ, T.pourHow);
            const poured = [];
            st.onDrop = (id) => {
              if (!['cone', 'dome'].includes(id) || poured.includes(id)) return;
              poured.push(id);
              st.live = st.live.filter((x) => x !== id);
              st[id] = 'empty';
              const frac = FRACTION[id](S.r);
              pourTo('a', round(st.a + frac), () => {
                if (poured.length === 1) {
                  st.marksA = [[frac, id === 'cone' ? '' : '']];
                  ctx.say(id === 'cone' ? T.coneIn : T.domeFirst, 'good');
                  // (a second mould poured before this sentence ends: its question is no longer asked)
                  ctx.afterVoice(() => {
                    if (poured.length === 1) showGesture(ctx, sh, id === 'cone' ? T.pourDomeQ : T.pourConeQ, T.pourHow);
                  }, 200);
                  paint();
                  return;
                }
                st.marksA = [];
                st.live = [];
                paint();
                ctx.sfx.good();
                ctx.say(T.full, 'good');
                ctx.afterVoice(() => {
                  // the dome's level, seen again: the cylinder shows where the dome alone stopped
                  st.marksA = [[1 / 3, '']];
                  paint();
                  fraction(
                    T.fracQ,
                    [2, 3],
                    [
                      [[1, 2], T.fracHalf],
                      [[1, 3], T.fracThird],
                    ],
                    () => {
                      st.marksA = [
                        [1 / 3, ''],
                        [2 / 3, ''],
                      ];
                      st.formula = '$\\text{dôme} = \\frac{2}{3}\\,\\pi r^3$';
                      paint();
                      ctx.say(T.domeOk, 'good');
                      ctx.afterVoice(() => {
                        goals(1);
                        next();
                      }, 600);
                    },
                  );
                }, 400);
              });
            };
          }, 200);
        }, 200);
      }, 200);
    };

    // ── VIVRE 2: two domes soldered into a ball, poured: one cylinder and a third ──
    const live2 = (next) => {
      ctx.say(T.empty);
      pourTo('a', 0, () => {
        st.marksA = [];
        st.cone = null;
        st.dome = 'full';
        st.dome2 = 'full';
        st.malo = true;
        paint();
        ctx.afterVoice(() => {
          ctx.say(T.malo);
          ctx.afterVoice(() => {
            st.live = ['dome2'];
            paint();
            showGesture(ctx, sh, T.joinQ, T.joinHow);
            st.onDrop = (id) => {
              if (id === 'dome2') {
                st.dome2 = null;
                st.ball = true;
                st.live = [];
                ctx.sfx.good();
                paint();
                ctx.say(T.joined, 'good');
                ctx.afterVoice(() => {
                  st.live = ['ball'];
                  paint();
                  showGesture(ctx, sh, T.ballQ, T.pourHow);
                }, 200);
                return;
              }
              if (id !== 'ball') return;
              st.live = [];
              st.ball = false;
              st.dome = null;
              paint();
              pourTo('a', 1, () =>
                pourTo('b', round(FRACTION.ball(S.r) - 1), () => {
                  ctx.say(T.ballIn, 'good');
                  ctx.afterVoice(
                    () =>
                      fraction(
                        T.ballFracQ,
                        [4, 3],
                        [
                          [[2, 3], T.ball23],
                          [[1, 1], T.ballOne],
                        ],
                        () => {
                          st.formula = '$V = \\frac{4}{3} \\times \\pi \\times r^3$';
                          paint();
                          ctx.say(T.ballOk, 'good');
                          ctx.afterVoice(() => {
                            ctx.say(T.formula, 'good');
                            goals(2);
                            ctx.afterVoice(next, 700);
                          }, 300);
                        },
                      ),
                    200,
                  );
                }),
              );
            };
          }, 200);
        }, 200);
      });
    };

    // ── DIRE ──
    const eightSvg = (n) => {
      const k = 34;
      let svg = pourSvg([{ kind: 'ball', r: 3 }], 700, 540, k, n * kBall(1.5) * Math.PI, { id: 'eight', spill: false });
      for (let i = n; i < 8; i += 1) svg += ballSvg(300 + (i % 4) * 70, 420 + Math.floor(i / 4) * 80, 1.5 * k * 0.6);
      svg +=
        label(700, 590, 'boule de rayon 3 cm', { size: 16 }) + label(405, 590, 'truffes de rayon 1,5 cm', { size: 16 });
      return svg;
    };
    const dire = (next) => {
      sh.goals(null);
      st.extra = '';
      st.marksA = [
        [1 / 3, ''],
        [2 / 3, ''],
      ];
      st.a = 1;
      st.b = 0;
      st.formula = '$\\frac{1}{3} + \\frac{2}{3} = 1$';
      paint();
      askChoice(ctx, sh, { q: T.dire1Q, id: 'mo-dire1', list: S.dire1, key: KEY, form: 'explain' }, () => {
        ctx.say(T.named1, 'good');
        ctx.afterVoice(() => {
          st.extra = eightSvg(0);
          st.formula = '';
          paint();
          ctx.say(T.eight);
          for (let i = 1; i <= 8; i += 1)
            ctx.later(() => {
              st.extra = eightSvg(i);
              ctx.sfx.tap?.();
              paint();
            }, i * 260);
          ctx.later(
            () =>
              ctx.afterVoice(
                () =>
                  askChoice(ctx, sh, { q: T.dire2Q, id: 'mo-dire2', list: S.dire2, key: KEY, form: 'explain' }, () => {
                    st.formula = '$2^3 = 8$';
                    paint();
                    ctx.say(T.named2, 'good');
                    ctx.afterVoice(next, 700);
                  }),
                200,
              ),
            8 * 260 + 100,
          );
        }, 400);
      });
    };

    // ── PRÉVOIR: a ball's volume typed; his column beside the pour; a new ball after a miss ──
    const columns = (his, seen) => {
      const top = Math.max(his ?? 0, seen ?? 0, 1);
      const bar = (x, v, cls, name) => {
        const h = v === null ? 0 : (380 * v) / top;
        return `<rect class="${cls}" x="${x - 60}" y="${round(560 - h, 1)}" width="120" height="${round(h, 1)}" rx="8"/>${label(x, 596, name, { size: 16 })}`;
      };
      return `<line x1="420" y1="560" x2="940" y2="560" stroke="#cdb79c" stroke-width="4"/>${bar(560, his, 'cw-his-col', 'ta colonne')}${bar(800, seen, 'cw-choc', 'la coulée')}`;
    };
    const predict = (next) => {
      let k = 0;
      st.a = 0;
      st.marksA = [];
      const deal = () => {
        const c = S.cases[k % S.cases.length];
        const right = kBall(c.r);
        st.extra = columns(null, null);
        st.formula = '';
        sc.plate('his', '', 0, 0);
        sc.plate('seen', '', 0, 0);
        paint();
        askNumber(
          ctx,
          sh,
          {
            q: T.predictQ(c.what),
            small: T.predictSmall,
            id: `mo-pred-${k}`,
            key: KEY,
            form: 'predict',
            ev: [KEY, right],
            judge: (v) => {
              glideValue(
                ctx,
                0,
                1,
                (t) => {
                  st.extra = columns(v, right * t);
                  paint();
                },
                () => {
                  sc.plate('his', `$${texN(v)}\\pi$`, 560, 140);
                  // the pour's number is written only when it is his: a miss never shows the right one
                  if (same(v, right)) sc.plate('seen', `$${texN(right)}\\pi$`, 800, 140);
                  ctx.sfx.bonus?.();
                },
                { n: 16, ms: 50 },
              );
              if (same(v, right)) {
                ctx.later(() => ctx.afterVoice(after, 700), 900);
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
              if (c.diam && same(v, kBall(c.diam))) return { say: T.predDiam, next: true, family: 'diametre' };
              if (same(v, round((4 * c.r * c.r) / 3))) return { say: T.predNo(v), next: true, family: 'carre' };
              return { say: T.predNo(v), next: true };
            },
          },
          () => ctx.say(T.predOk, 'good'),
        );
      };
      const after = () => {
        sc.plate('his', '', 0, 0);
        sc.plate('seen', '', 0, 0);
        next();
      };
      ctx.say(T.predict);
      ctx.afterVoice(
        () =>
          askEstimate(ctx, sh, { q: T.estimateQ, choices: T.estimate, id: 'mo-est' }, () => {
            ctx.afterVoice(deal, 200);
          }),
        300,
      );
    };

    // ── VARIER: the reverse — the diameter of a truffle of 4,5π ──
    const mouldOf = (rr, V, k, id) => {
      const shown = Math.min(rr, 200 / k);
      return pourSvg([{ kind: 'ball', r: shown }], 700, 560, k, (V * shown ** 3) / rr ** 3, { id });
    };
    const reverse = (next) => {
      st.extra = '';
      st.extra = `${ballSvg(420, 480, 60)}${label(420, 590, 'une truffe', { size: 16 })}`;
      st.formula = `$V = ${texN(S.reverse.k)}\\pi \\text{ cm}^3$`;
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
              id: 'mo-reverse',
              unit: 'cm',
              key: KEY,
              form: 'reverse',
              judge: (d) => {
                if (d <= 0) return { say: T.reverseOver(d) };
                st.extra = `${ballSvg(420, 480, 60)}${label(420, 590, 'une truffe', { size: 16 })}${mouldOf(d / 2, S.reverse.k * Math.PI, 40, 'rev')}${label(700, 600, `moule de ${txtN(d)} cm`, { size: 16 })}`;
                paint();
                if (same(d, S.reverse.d)) return true;
                return {
                  say: d < S.reverse.d ? T.reverseOver(d) : T.reverseUnder(d),
                  family: same(d, S.reverse.d / 2) ? 'diametre' : undefined,
                };
              },
            },
            () => {
              ctx.say(T.reverseOk, 'good');
              ctx.afterVoice(next, 900);
            },
          ),
        300,
      );
    };

    // ── VARIER: a dome of radius 1,5 ──
    const domeMould = (v) =>
      `${pourSvg([{ kind: 'domeDown', r: S.dome }], 700, 520, 80, v * Math.PI, { id: 'dome' })}${label(700, 590, 'moule du chapeau', { size: 16 })}`;
    const domeBeat = (next) => {
      st.extra = domeMould(0);
      st.formula = `$r = ${texN(S.dome)} \\text{ cm}$`;
      paint();
      ctx.say(T.dome);
      ctx.afterVoice(
        () =>
          askNumber(
            ctx,
            sh,
            {
              q: T.domeQ,
              small: T.domeSmall,
              id: 'mo-dome',
              key: KEY,
              form: 'trap',
              ev: [KEY, kDome(S.dome)],
              judge: (v) => {
                st.extra = domeMould(v);
                paint();
                if (same(v, kDome(S.dome))) return true;
                if (same(v, kBall(S.dome))) return { say: T.domeTwo, family: 'demi' };
                return { say: T.domeNo(v, v > kDome(S.dome)) };
              },
            },
            () => {
              ctx.say(T.domeHalf, 'good');
              ctx.afterVoice(next, 900);
            },
          ),
        300,
      );
    };

    // ── VARIER: Théo's square ──
    const truffleMould = (v) =>
      `${pourSvg([{ kind: 'ball', r: S.theo.r }], 700, 560, 80, v * Math.PI, { id: 'theo' })}${label(700, 600, 'moule de la truffe', { size: 16 })}`;
    const theo = (next) => {
      st.theo = true;
      st.extra = truffleMould(S.theo.wrong);
      st.formula = '';
      paint();
      ctx.say(T.theo);
      ctx.afterVoice(
        () =>
          askChoice(ctx, sh, { q: T.theoQ, id: 'mo-theo', list: S.theoList, key: KEY, form: 'decide' }, () => {
            ctx.say(T.theoOk, 'good');
            ctx.afterVoice(
              () =>
                askNumber(
                  ctx,
                  sh,
                  {
                    q: T.theoFixQ,
                    small: T.theoFixSmall,
                    id: 'mo-theo-fix',
                    key: KEY,
                    form: 'decide',
                    judge: (v) => {
                      st.extra = truffleMould(v);
                      paint();
                      if (same(v, kBall(S.theo.r))) return true;
                      return { say: T.theoFixNo(v), family: same(v, S.theo.wrong) ? 'carre' : undefined };
                    },
                  },
                  () => {
                    ctx.say(T.theoFixOk, 'good');
                    ctx.afterVoice(next, 900);
                  },
                ),
              300,
            );
          }),
        300,
      );
    };

    // ── ÉCRIRE ──
    const ecrire = () => {
      st.theo = false;
      paint();
      sh.setDock();
      ctx.say(T.copy);
      ctx.copyAfterVoice(sh.view, S.copy, (first) => {
        if (first) ctx.learn.ok(KEY, 'write');
        ctx.windowOf(KEY, () => ctx.finish());
      });
    };

    paint();
    beats([live1, live2, dire, predict, reverse, domeBeat, theo, ecrire]).start();
  },
};
