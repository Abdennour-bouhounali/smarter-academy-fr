/**
 * « L’ouverture du skatepark » — place 3, « La zone street » (P3: bring an equation back to x² = a, then solve). The
 * street zone seen from above: k frames of square modules (their side x unknown: neutral cards « x ? »), a strip of
 * smooth concrete of b m², a pallet of c tiles of 1 m², a skip.
 * VIVRE: (1) six modules and a strip of 10 m² for 64 m² — he CARRIES the strip into the skip (its tiles leave the
 * pallet: 6x² = 54), then the pallet onto the frames (with the strip still in, the world says what it would share),
 * gives the first round of tiles himself (a click on each frame), the rest is dealt: x² TYPED, the frames take their
 * true size; (2) four modules and a strip of 7 m² for 23 m², the same gestures. DIRE, PRÉVOIR (x² announced before the
 * floor is laid: the world lays it, the pallet falls short or is left over; a new corner after a miss), VARIER (the
 * reverse: seven modules of 3 m and a strip of 4 m², the concrete needed; the trap: a strip larger than the floor —
 * the pallet under zero, x² = −1; the park's plan: the bowl's centre at 5 m, y = (x − 5)²; Malik's 3x² = 27 → 24),
 * ÉCRIRE, the window.
 */
import {
  bringBack,
  PALLET,
  axisHits,
  SHIFT_XS,
  SHIFT,
  SIGN,
  SKIP,
  ZONE,
  frameCardSvg,
  neutralFrames,
  neutralStrip,
  palletSvg,
  round,
  shiftLaserAt,
  shiftSvg,
  shiftedOf,
  signSvg,
  skipSvg,
  stripSvg,
  sx,
  sy,
  texN,
  trueFloorSvg,
  txtN,
  who,
  zeroSvg,
} from '../field';
import {
  askChoice,
  askEstimate,
  askNumber,
  askPair,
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
const kbc = (k, b, c) => `${k}x^2 + ${texN(b)} = ${texN(c)}`;

export default {
  enter(ctx) {
    const T = ctx.story.talk.street;
    const S = ctx.place.set;
    const KEY = ctx.place.key;
    const sc = scene(ctx, { id: ctx.place.id, art: '' });
    const { sh } = sc;
    const st = {
      view: 'floor', // floor (neutral cards) | true (the floor at its true scale) | shift (the park's plan)
      k: 0,
      b: 0,
      c: 0,
      strip: [5, 2],
      stripIn: true,
      stripLive: false,
      skip: '',
      pallet: 0,
      palletLive: false,
      piles: [],
      round: false, // the first round: he clicks each frame
      a: null, // the true floor's x²
      need: null, // the tiles his x² needs
      h: null, // the shifted laser
      laserLive: false,
      plots: [],
      plotLive: false,
      formula: '',
      sign: '',
      onStrip: null,
      onPallet: null,
      onFrame: null,
      onLaser: null,
      onPlot: null,
    };
    // what the walk reads (apps/web/e2e/skate-park.mjs)
    sh.view.spState = () => ({
      view: st.view,
      k: st.k,
      stripIn: st.stripIn,
      stripLive: st.stripLive,
      pallet: st.pallet,
      piles: [...st.piles],
      round: st.round,
      a: st.a,
      h: st.h,
      plots: st.plots.map((p) => [p.x, p.state]),
    });

    const people = () => who('Mme Ferrand', 900, 300, 0.45) + zeroSvg(920, 700, 0.6);
    const paint = () => {
      let things = '';
      let pieces = '';
      if (st.view === 'shift') {
        things = `<rect width="960" height="712" fill="#f2f5fb"/>${shiftSvg({ h: st.h, plots: st.plots })}`;
        things += axisHits(SHIFT_XS, sx, sy(0), SHIFT.k / 10, st.plotLive);
        sc.set('things', things + zeroSvg(900, 700, 0.5));
        sc.set('pieces', '');
        sc.plate('formula', st.formula, 480, 34, 'sp-formula');
        sc.plate('sign', '', 0, 0);
        return;
      }
      things = `<rect width="960" height="712" fill="#f1f2f4"/><rect x="${ZONE.x - 10}" y="${ZONE.y - 10}" width="${ZONE.w + 20}" height="${ZONE.h + 20}" rx="8" fill="#e9ebef" stroke="#d5d9e2" stroke-width="3"/>`;
      if (st.view === 'true') things += trueFloorSvg(st.k, st.a, st.strip, { tiles: true, stripOut: !st.stripIn });
      else if (st.k > 0) {
        // (k is 0 only before the first corner is set up: nothing on the floor yet)
        const f = neutralFrames(st.k);
        f.at.forEach(([x, y], i) => {
          things += frameCardSvg(x, y, f.size, st.piles[i] ?? 0, i, { live: st.round });
        });
        const r = neutralStrip(st.k);
        if (st.stripIn) {
          const strip = stripSvg(r.x, r.y, r.w, r.h, st.b, { piece: st.stripLive ? 'strip' : '' });
          if (st.stripLive) pieces += strip;
          else things += strip;
        }
      }
      if (st.need !== null)
        things += `<text class="sp-count-line ${st.need === st.c ? '' : 'is-no'}" x="${ZONE.x + ZONE.w / 2}" y="${ZONE.y + ZONE.h - 14}" text-anchor="middle" data-sp-need="${st.need}">il faut ${txtN(st.need)} carreaux</text>`;
      things += skipSvg(st.skip) + signSvg();
      const pallet = palletSvg(st.pallet, { piece: st.palletLive ? 'pallet' : '' });
      if (st.palletLive) pieces += pallet;
      else things += pallet;
      sc.set('things', things + people());
      sc.set('pieces', pieces);
      sc.plate('formula', st.formula, 480, 34, 'sp-formula');
      sc.plate('sign', st.sign, SIGN.x + SIGN.w / 2, SIGN.y + 74, 'sp-sign-tex');
    };

    /** A new corner: k neutral frames, a strip of b m², a pallet of c tiles. */
    const setUp = ({ k, b, c, strip }) => {
      Object.assign(st, { view: 'floor', k, b, c, strip, stripIn: true, skip: '', pallet: c, piles: Array(k).fill(0) });
      st.a = null;
      st.need = null;
      st.sign = `$${kbc(k, b, c)}$`;
      st.formula = `$${kbc(k, b, c)}$`;
      paint();
    };
    /** The pallet counts down (or below zero) to `to`, the skip receiving what leaves. */
    const palletTo = (to, done) => {
      const from = st.pallet;
      glideValue(
        ctx,
        from,
        to,
        (v) => {
          st.pallet = Math.round(v);
          paint();
        },
        () => {
          st.pallet = to;
          paint();
          done?.();
        },
        { n: Math.min(12, Math.max(4, Math.abs(from - to))), ms: 50 },
      );
    };
    /** The rest of the pallet dealt round by round into the frames (each round: one tile a frame). */
    const dealRest = (done) => {
      const rounds = Math.round(st.pallet / st.k);
      for (let r = 1; r <= rounds; r += 1)
        ctx.later(
          () => {
            st.piles = st.piles.map((n) => n + 1);
            st.pallet -= st.k;
            ctx.sfx.tap?.();
            paint();
            if (r === rounds) done();
          },
          r * Math.min(160, 1600 / rounds),
        );
      if (rounds === 0) done();
    };

    // ── the carry: the strip into the skip, the pallet onto the frames ──
    carry(ctx, sc, {
      radius: 130,
      piece: (id) => {
        if (id === 'strip' && st.stripLive) {
          const r = neutralStrip(st.k);
          return {
            at: [r.x + r.w / 2, r.y + r.h / 2],
            svg: (x, y) => stripSvg(x - r.w / 2, y - r.h / 2, r.w, r.h, st.b),
          };
        }
        if (id === 'pallet' && st.palletLive)
          return {
            at: [PALLET.x + PALLET.w / 2, PALLET.y + PALLET.h / 2],
            svg: (x, y) =>
              `<g transform="translate(${x - PALLET.x - PALLET.w / 2} ${y - PALLET.y - PALLET.h / 2})">${palletSvg(st.pallet)}</g>`,
          };
        return null;
      },
      targets: (id) =>
        id === 'strip'
          ? [{ c: [SKIP.x + SKIP.w / 2, SKIP.y + SKIP.h / 2] }]
          : [{ c: [ZONE.x + ZONE.w / 2, ZONE.y + ZONE.h / 2 - 60] }],
      drop: (id) => {
        ctx.touch?.();
        clearVerdict(ctx);
        return (id === 'strip' ? st.onStrip?.() : st.onPallet?.()) ?? false;
      },
      click: (id) => {
        ctx.touch?.();
        clearVerdict(ctx);
        if (id === 'strip') st.onStrip?.();
        else st.onPallet?.();
      },
    });
    tap(ctx, sc, 'frame', (i) => st.onFrame?.(Number(i)));

    // ── the park's plan: the laser slid, the floor's axis clicked ──
    slide(ctx, sc, {
      live: (id) => id === 'laser' && st.laserLive,
      zone: (at) =>
        st.laserLive &&
        Math.abs(at[0] - (sx(SHIFT.x0) - 40)) < 44 &&
        at[1] > sy(SHIFT.y1) - 20 &&
        at[1] < sy(SHIFT.y0) + 20
          ? 'laser'
          : null,
      move: (id, at) => {
        st.h = shiftLaserAt(at[1], [S.shift.h]);
        paint();
      },
      end: () => {
        clearVerdict(ctx);
        st.onLaser?.(st.h);
      },
    });
    tap(ctx, sc, 'axis', (v) => {
      if (!st.plotLive) return;
      ctx.touch?.();
      clearVerdict(ctx);
      st.onPlot?.(Number(v));
    });

    const goals = (k) =>
      sh.goals(
        [
          { text: T.goalSix, done: k > 0 },
          { text: T.goalFour, done: k > 1 },
        ],
        ctx.place.name,
      );

    /**
     * One floor played whole: the strip to the skip, the pallet onto the frames (a first round by his clicks when
     * `round`), x² typed (`id`), the frames at their true size → done().
     */
    const floor = (set, { id, round: byHand, say }, done) => {
      setUp(set);
      const { k, b, c } = set;
      const { a } = bringBack(k, b, c);
      st.stripLive = true;
      st.palletLive = true;
      paint();
      showGesture(ctx, sh, T.stripQ, T.stripHow);
      st.onPallet = () => {
        if (st.stripIn) {
          ctx.sfx.bad();
          ctx.learn.miss('coef', {});
          ctx.say(T.dealStrip(b, k), 'bad');
          return false;
        }
        st.palletLive = false;
        st.onPallet = null;
        ctx.sfx.whoosh?.();
        paint();
        const after = () => {
          ctx.say(T.dealt, 'good');
          st.formula = `$${k}x^2 = ${texN(c - b)}$`;
          paint();
          askNumber(
            ctx,
            sh,
            {
              q: T.areaQ,
              small: T.areaSmall,
              id,
              unit: 'm²',
              key: KEY,
              form: 'live',
              judge: (v) => (same(v, a) ? true : { say: T.areaNo(v, k, b, c), family: 'coef' }),
            },
            () => {
              st.view = 'true';
              st.a = a;
              st.formula = `$x^2 = ${texN(a)}$`;
              ctx.sfx.bonus?.();
              paint();
              ctx.say(say, 'good');
              ctx.afterVoice(done, 900);
            },
          );
        };
        if (!byHand) {
          dealRest(after);
          return true;
        }
        st.round = true;
        paint();
        showGesture(ctx, sh, T.roundQ, T.roundHow);
        st.onFrame = (i) => {
          if (!st.round) return;
          if (st.piles[i] > 0) {
            ctx.say(T.roundTwice, 'bad');
            return;
          }
          st.piles[i] = 1;
          st.pallet -= 1;
          ctx.sfx.tap?.();
          paint();
          if (st.piles.every((n) => n > 0)) {
            st.round = false;
            st.onFrame = null;
            paint();
            dealRest(after);
          }
        };
        return true;
      };
      st.onStrip = () => {
        if (!st.stripIn) return false;
        st.stripIn = false;
        st.stripLive = false;
        st.onStrip = null;
        st.skip = `bande ${txtN(b)} m²`;
        ctx.sfx.whoosh?.();
        paint();
        ctx.say(T.stripOut(b));
        palletTo(c - b, () => {
          st.formula = `$${k}x^2 = ${texN(c - b)}$`;
          paint();
          if (st.pallet >= 0) showGesture(ctx, sh, T.dealQ, T.dealHow);
        });
        return true;
      };
    };

    // ── VIVRE: six modules, then four ──
    const live1 = (next) => {
      sh.goals(null);
      setUp(S.six);
      ctx.say(T.hello);
      ctx.afterVoice(() => {
        goals(0);
        ctx.say(T.six);
        ctx.afterVoice(
          () =>
            floor(S.six, { id: 'st-area-six', round: true, say: T.sixOk }, () => {
              goals(1);
              next();
            }),
          300,
        );
      }, 300);
    };
    const live2 = (next) => {
      setUp(S.four);
      ctx.say(T.four);
      ctx.afterVoice(
        () =>
          floor(S.four, { id: 'st-area-four', round: false, say: T.fourOk }, () => {
            goals(2);
            next();
          }),
        300,
      );
    };

    // ── DIRE ──
    const dire = (next) => {
      sh.goals(null);
      setUp(S.six);
      askChoice(ctx, sh, { q: T.dire1Q, id: 'st-dire1', list: S.dire1, key: KEY, form: 'explain' }, () => {
        ctx.say(T.named1, 'good');
        ctx.afterVoice(() => {
          st.formula = '$x^2 = 9$';
          paint();
          askChoice(ctx, sh, { q: T.dire2Q, id: 'st-dire2', list: S.dire2, key: KEY, form: 'explain' }, () => {
            ctx.say(T.named2, 'good');
            ctx.afterVoice(next, 700);
          });
        }, 500);
      });
    };

    // ── PRÉVOIR: x² announced; the world lays the floor with HIS x²; a new corner after a miss ──
    const predict = (next) => {
      let n = 0;
      const deal = () => {
        const set = S.predict[n % S.predict.length];
        const { k, b, c } = set;
        const { a } = bringBack(k, b, c);
        setUp(set);
        askEstimate(ctx, sh, { q: T.estimateQ(k, b, c), choices: T.estimate, id: `st-est-${n}` }, () =>
          askNumber(
            ctx,
            sh,
            {
              q: T.predictQ(k, b, c),
              small: T.predictSmall,
              id: `st-pred-${n}`,
              unit: 'm²',
              key: KEY,
              form: 'predict',
              ev: [KEY, a],
              judge: (v) => {
                st.need = round(k * v + b);
                if (v > 0) {
                  st.view = 'true';
                  st.a = v;
                  st.stripIn = true;
                }
                ctx.sfx.bonus?.();
                paint();
                if (same(v, a)) {
                  ctx.later(() => ctx.afterVoice(why, 600), 600);
                  return true;
                }
                ctx.later(
                  () =>
                    ctx.afterVoice(() => {
                      n += 1;
                      deal();
                    }, 1400),
                  600,
                );
                return { say: T.predNo(v, st.need, c), next: true, family: 'coef' };
              },
            },
            () => ctx.say(T.predOk, 'good'),
          ),
        );
      };
      const why = () =>
        askChoice(ctx, sh, { q: T.whyQ, id: 'st-why', list: S.why, key: KEY, form: 'explain' }, () => {
          ctx.say(T.whyOk, 'good');
          ctx.afterVoice(() => {
            st.need = null;
            next();
          }, 700);
        });
      ctx.say(T.predict);
      ctx.afterVoice(deal, 300);
    };

    // ── VARIER: the reverse — the concrete for seven modules of 3 m and a strip ──
    const reverse = (next) => {
      const { k, side, b } = S.reverse;
      const c = k * side * side + b;
      setUp({ k, b, c, strip: [2, 2] });
      st.view = 'true';
      st.a = side * side;
      st.pallet = 0;
      st.formula = `$x = ${side}$`;
      st.sign = '';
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
              id: 'st-reverse',
              unit: 'm²',
              key: KEY,
              form: 'reverse',
              judge: (v) => {
                if (same(v, c)) return true;
                return { say: v < c ? T.reverseShort(v) : T.reverseOver(v), family: 'coef' };
              },
            },
            () => {
              st.pallet = c;
              st.formula = `$${kbc(k, b, c)}$`;
              paint();
              ctx.say(T.reverseOk, 'good');
              ctx.afterVoice(next, 900);
            },
          ),
        300,
      );
    };

    // ── VARIER: the trap — a strip larger than the floor ──
    const trap = (next) => {
      const { k, b, c } = S.trap;
      setUp(S.trap);
      st.stripLive = true;
      paint();
      ctx.say(T.trap);
      showGesture(ctx, sh, T.stripQ, T.stripHow);
      st.onStrip = () => {
        if (!st.stripIn) return false;
        st.stripIn = false;
        st.stripLive = false;
        st.onStrip = null;
        st.skip = `bande ${txtN(b)} m²`;
        ctx.sfx.whoosh?.();
        paint();
        palletTo(c - b, () => {
          st.formula = `$${k}x^2 = ${texN(c - b)} \\quad x^2 = ${texN((c - b) / k)}$`;
          paint();
          ctx.say(T.trapOut, 'bad');
          ctx.afterVoice(
            () =>
              askNumber(
                ctx,
                sh,
                {
                  q: T.trapQ,
                  small: T.trapSmall,
                  id: 'st-trap',
                  key: KEY,
                  form: 'trap',
                  ev: [KEY, 0],
                  judge: (v) => (v === 0 ? true : { say: T.trapNo, family: 'carre-negatif' }),
                },
                () => {
                  ctx.say(T.trapOk, 'good');
                  ctx.afterVoice(next, 900);
                },
              ),
            400,
          );
        });
        return true;
      };
    };

    // ── VARIER: the park's plan — the bowl's centre at 5 m ──
    const shift = (next) => {
      const { h, c } = S.shift;
      const sols = shiftedOf(h);
      st.view = 'shift';
      st.h = null;
      st.plots = [];
      st.formula = `$y = (x - ${c})^2$`;
      paint();
      ctx.say(T.shift);
      const plots = () => {
        st.plotLive = true;
        st.formula = `$(x - ${c})^2 = ${texN(h)}$`;
        paint();
        let n = 0;
        const place = (x) => {
          if (st.plots.some((p) => same(p.x, x) && p.state === 'ok')) return 'dup';
          if (sols.some((s) => same(s, x))) {
            st.plots = st.plots.filter((p) => p.state === 'ok');
            st.plots.push({ x, state: 'ok' });
            ctx.sfx.good();
            paint();
            if (st.plots.filter((p) => p.state === 'ok').length === 2) {
              st.plotLive = false;
              st.onPlot = null;
              st.formula = `$x = ${texN(sols[0])} \\text{ ou } x = ${texN(sols[1])}$`;
              paint();
              ctx.say(T.shiftOk, 'good');
              ctx.afterVoice(next, 900);
              return 'both';
            }
            return true;
          }
          if (same(Math.abs(x), round(Math.sqrt(h)))) return { say: T.shiftCentre, family: 'situation' };
          if (x >= SHIFT.x0 && x <= SHIFT.x1) {
            st.plots = st.plots.filter((p) => p.state === 'ok');
            st.plots.push({ x, state: 'no' });
            paint();
          }
          return { say: T.shiftNo(x, round((x - c) ** 2)), family: 'situation' };
        };
        const field = () => {
          n += 1;
          askNumber(
            ctx,
            sh,
            {
              q: T.shiftQ,
              small: T.shiftHow,
              id: `st-shift-${n}`,
              label: T.shiftField,
              unit: 'm',
              key: KEY,
              form: 'trap',
              judge: (v) => {
                const r = place(v);
                if (r === 'dup') return { say: `Un plot est déjà à ${txtN(v)} m.` };
                return r === true || r === 'both' ? true : r;
              },
            },
            () => {
              if (st.plotLive) field();
            },
          );
        };
        st.onPlot = (x) => {
          const r = place(x);
          if (r === true) {
            if (st.plotLive) field();
          } else if (r !== 'both' && r !== 'dup') {
            ctx.sfx.bad();
            ctx.say(r.say, 'bad');
          }
        };
        field();
      };
      ctx.afterVoice(() => {
        st.laserLive = true;
        st.h = 0;
        paint();
        askNumber(
          ctx,
          sh,
          {
            q: T.shiftLaserQ,
            id: 'st-shift-laser',
            label: 'hauteur',
            unit: 'm',
            judge: (v) => {
              st.h = round(v, 4);
              paint();
              return same(v, h) ? true : { say: `Le laser est à ${txtN(v)} m.` };
            },
          },
          () => {
            st.laserLive = false;
            st.onLaser = null;
            plots();
          },
        );
        st.onLaser = (v) => {
          if (!same(v, h)) return;
          st.laserLive = false;
          st.onLaser = null;
          ctx.sfx.good();
          plots();
        };
      }, 300);
    };

    // ── VARIER: Malik's 3x² = 27 → 24 ──
    const malik = (next) => {
      const { k, c } = S.malik;
      setUp({ k, b: 0, c, strip: [1, 1] });
      st.stripIn = false;
      st.sign = '';
      st.formula = `$${k}x^2 = ${c}$`;
      paint();
      ctx.say(T.malik);
      ctx.afterVoice(
        () =>
          askChoice(ctx, sh, { q: T.malikQ, id: 'st-malik', list: S.malikList, key: KEY, form: 'decide' }, () => {
            ctx.say(T.malikOk, 'good');
            ctx.afterVoice(
              () =>
                askNumber(
                  ctx,
                  sh,
                  {
                    q: T.malikAQ,
                    small: T.malikASmall,
                    id: 'st-malik-a',
                    key: KEY,
                    form: 'decide',
                    judge: (v) => (same(v, c / k) ? true : { say: T.malikANo(v), family: 'coef' }),
                  },
                  () => {
                    st.formula = `$x^2 = ${c / k}$`;
                    paint();
                    askPair(
                      ctx,
                      sh,
                      {
                        q: T.bothQ,
                        small: T.bothSmall,
                        id: 'st-both',
                        labels: ['x =', 'ou x ='],
                        judge: (a, b) => {
                          if (same(a, b)) return { say: T.bothSame, family: 'oubli-negatif' };
                          for (const v of [a, b])
                            if (!same(v * v, c / k)) return { say: T.bothNo(v), family: 'moitie' };
                          return true;
                        },
                      },
                      () => {
                        ctx.say(T.bothOk, 'good');
                        ctx.afterVoice(next, 800);
                      },
                    );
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
      sh.setDock();
      ctx.say(T.copy);
      ctx.copyAfterVoice(sh.view, S.copy, (first) => {
        if (first) ctx.learn.ok(KEY, 'write');
        ctx.windowOf(KEY, () => ctx.finish());
      });
    };

    paint();
    beats([live1, live2, dire, predict, reverse, trap, shift, malik, ecrire]).start();
  },
};
