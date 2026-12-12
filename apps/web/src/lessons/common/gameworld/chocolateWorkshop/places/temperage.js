/**
 * « La chocolaterie » — place 2, « La tempéreuse » (P2: exact value, approximate value). A tube graduated in cm³, a clip
 * he slides along it (or types), a loupe he lays on the tube (× 10, then × 100 with a click: the tenths). VIVRE: the
 * cone's label typed exact (24π), the mould melts into the tube, the clip set to the nearest unit (75) then, under the
 * loupe, to the nearest tenth (75,4); the cylinder (50π → 157,1); Inès's eight truffles rounded first (8 × 14 = 112) —
 * he pours them one by one: the level stands above her line; the batch 36π ≈ 113. DIRE, PRÉVOIR (a clip set by eye,
 * then the label typed; a new mould after a miss), VARIER (the reverse 100,530… → 32π; the pavé has no π; Théo's
 * 3,14), ÉCRIRE, the window.
 */
import {
  LOUPE_REST,
  TUBE,
  clipAt,
  insetSvg,
  kBall,
  kCone,
  kCyl,
  label,
  loupeRestSvg,
  roomDecor,
  round,
  roundTo,
  segSvg,
  texN,
  tubeSvg,
  tubeY,
  who,
  zeroSvg,
} from '../field';
import {
  askChoice,
  askNumber,
  beats,
  carry,
  clearVerdict,
  gestureWithButton,
  glideValue,
  scene,
  showGesture,
  slide,
  tap,
} from './common';

const same = (a, b) => Math.abs(a - b) < 1e-9;
const TRAY = { x: 200, y: 600 };

export default {
  enter(ctx) {
    const T = ctx.story.talk.temperage;
    const S = ctx.place.set;
    const KEY = ctx.place.key;
    const sc = scene(ctx, {
      id: ctx.place.id,
      art: `${roomDecor(640)}<rect x="70" y="${TRAY.y}" width="260" height="22" rx="8" fill="#e8d7c2" stroke="#cdb79c" stroke-width="2"/>`,
    });
    const { sh } = sc;
    const st = {
      v: 0, // the chocolate in the tube (cm³)
      clip: null,
      clipLive: false,
      step: 1,
      zoom: 0, // 0: no loupe on the tube; 10 or 100
      loupeLive: false,
      zoomLive: false,
      ticks: [],
      line: null, // { v, text } his line or Théo's
      mould: null, // the stack in the tray
      truffles: 0, // truffles left in the tray (the batch)
      dropLive: false,
      ines: false,
      theo: false,
      formula: '',
      onClip: null,
      onLoupe: null,
      onZoom: null,
      onDrop: null,
      field: null,
    };
    sh.view.cwState = () => ({ v: round(st.v, 4), clip: st.clip, zoom: st.zoom, truffles: st.truffles });

    const paint = () => {
      let things = tubeSvg({ v: st.v, line: st.line, ticks: st.ticks, clip: st.clip, clipLive: st.clipLive });
      if (st.zoom)
        things += `<g data-cw-zoom="${st.zoom === 10 ? 100 : 10}" class="${st.zoomLive ? 'is-live' : ''}">${insetSvg({ c: Math.min(st.v || 0.1, TUBE.max), zoom: st.zoom, v: st.v, ticks: st.ticks, clip: st.clip })}</g>`;
      if (st.mould) things += segStack(st.mould);
      things += zeroSvg(800, 700, 0.68) + who('Mme Roux', 880, 700, 0.6);
      if (st.ines) things += who('Inès', 730, 700, 0.56);
      if (st.theo) things += who('Théo', 730, 700, 0.56);
      sc.set('things', things);
      let pieces = '';
      if (!st.zoom) pieces += loupeRestSvg(st.loupeLive);
      for (let i = 0; i < st.truffles; i += 1)
        pieces += `<g data-cw-piece="truffle" class="${st.dropLive ? 'is-live' : ''}">${segSvg({ kind: 'ball', r: 1.5 }, 110 + (i % 4) * 50, TRAY.y - 4 - Math.floor(i / 4) * 44, 13).svg}</g>`;
      if (st.truffles) pieces += label(200, TRAY.y + 46, `truffes : ${st.truffles}`, { size: 16 });
      sc.set('pieces', pieces);
      sc.plate('formula', st.formula, 480, 34, 'cw-formula');
    };
    /** A mould in the tray, drawn at 22 px a cm. */
    const segStack = (stack) => {
      let y = TRAY.y;
      let svg = '';
      for (const s of stack) {
        const d = segSvg(s, TRAY.x, y, 22, 'cw-choc');
        svg += d.svg;
        y = d.top;
      }
      return svg;
    };
    /** The chocolate glides in the tube to `to` cm³. */
    const pour = (to, done) => {
      ctx.sfx.whoosh?.();
      glideValue(
        ctx,
        st.v,
        to,
        (x) => {
          st.v = x;
          paint();
        },
        () => {
          st.v = to;
          paint();
          done?.();
        },
        { n: 16, ms: 50 },
      );
    };

    // ── the clip: slid along the tube (its value every unit, or every tenth under the loupe × 100) ──
    slide(ctx, sc, {
      live: (id) => id === 'clip' && st.clipLive,
      zone: (at) =>
        st.clipLive && at[0] > TUBE.x0 - 20 && at[0] < TUBE.x1 + 80 && at[1] > TUBE.y1 - 10 && at[1] < TUBE.y0 + 10
          ? 'clip'
          : null,
      move: (id, at) => {
        const v = st.step === 1 ? clipAt(at[1], 1) : clipNear(at[1]);
        if (v === st.clip) return;
        st.clip = v;
        if (st.field?.input) st.field.input.value = String(v).replace('.', ',');
        paint();
      },
      end: () => {
        if (!st.clipLive) return;
        clearVerdict(ctx);
        ctx.sfx.tap?.();
        st.onClip?.(st.clip);
      },
    });
    /** Under the loupe × 100, the pointer moves the clip by tenths around the level (the inset's own scale). */
    const clipNear = (py) => {
      const c = Math.min(st.v || 0.1, TUBE.max);
      const v = c + (tubeY(c) - py) / 270;
      return round(Math.round(Math.max(0, Math.min(TUBE.max, v)) * 10) / 10, 4);
    };
    // ── the loupe: carried onto the tube (or clicked); a click on its inset switches × 10 / × 100 ──
    carry(ctx, sc, {
      radius: 140,
      piece: (id) => {
        if (id === 'loupe' && st.loupeLive)
          return {
            at: LOUPE_REST,
            svg: (x, y) => `<circle cx="${x}" cy="${y}" r="26" class="cw-loupe-glass"/>`,
          };
        if (id === 'truffle' && st.dropLive)
          return { at: [110, TRAY.y - 20], svg: (x, y) => segSvg({ kind: 'ball', r: 1.5 }, x, y + 20, 13).svg };
        return null;
      },
      copy: (id) => id === 'truffle',
      targets: () => [{ c: [(TUBE.x0 + TUBE.x1) / 2, tubeY(Math.min(st.v || 10, TUBE.max))] }],
      drop: (id) => {
        ctx.touch?.();
        if (id === 'loupe') st.onLoupe?.();
        else st.onDrop?.();
        return true;
      },
      click: (id) => {
        ctx.touch?.();
        if (id === 'loupe') st.onLoupe?.();
        else st.onDrop?.();
      },
    });
    tap(ctx, sc, 'zoom', () => {
      if (!st.zoomLive) return;
      ctx.touch?.();
      st.onZoom?.();
    });

    /** The clip set (slid or typed) and judged: `right` the graduation asked, `level` the chocolate's level. */
    const clipStep = ({ q, small, id, step, right, level, no, then }) => {
      st.clipLive = true;
      st.step = step;
      if (st.clip === null) st.clip = 0;
      paint();
      let over = false;
      const judge = (v) => {
        if (same(v, right)) return true;
        return { say: no(v, v > level) };
      };
      const finish = () => {
        if (over) return;
        over = true;
        st.clipLive = false;
        st.field = null;
        paint();
        then();
      };
      const box = askNumber(
        ctx,
        sh,
        {
          q,
          small,
          id,
          label: T.clipField,
          unit: 'cm³',
          judge: (v) => {
            st.clip = Math.max(0, Math.min(TUBE.max, v));
            paint();
            const j = judge(v);
            if (j === true) {
              over = true;
              st.clipLive = false;
              st.field = null;
              paint();
            }
            return j;
          },
        },
        () => then(),
      );
      st.field = box.field;
      st.onClip = (v) => {
        const j = judge(v);
        if (j !== true) {
          ctx.sfx.bad();
          ctx.say(j.say, 'bad');
          return;
        }
        box.field.lock?.(true);
        box.go.disabled = true;
        ctx.sfx.good();
        finish();
      };
    };

    const goals = (k) =>
      sh.goals(
        [
          { text: T.goalLabel, done: k > 0 },
          { text: T.goalBatch, done: k > 1 },
        ],
        ctx.place.name,
      );
    /** The exact label typed (the number in front of π) → then(). */
    const exact = (id, right, wrongs, then) =>
      askNumber(
        ctx,
        sh,
        {
          q: T.exactQ,
          small: T.exactSmall,
          id,
          key: KEY,
          form: 'explain',
          judge: (v) => {
            if (same(v, right)) return true;
            for (const [w, say] of wrongs) if (same(v, w)) return { say };
            return { say: T.exactNo(v) };
          },
        },
        then,
      );

    // ── VIVRE 1: the cone's label — exact, then to the unit, then to the tenth ──
    const live1 = (next) => {
      sh.goals(null);
      paint();
      ctx.say(T.hello);
      ctx.afterVoice(() => {
        goals(0);
        ctx.say(T.roux);
        ctx.afterVoice(() => {
          st.mould = [{ kind: 'cone', ...S.cone }];
          paint();
          ctx.say(T.coneMould);
          const k = kCone(S.cone.r, S.cone.h);
          ctx.afterVoice(
            () =>
              exact('te-exact-cone', k, [[kCyl(S.cone.r, S.cone.h), T.exactCone72]], () => {
                st.formula = `$V = ${texN(k)}\\pi \\text{ cm}^3$`;
                st.mould = null;
                paint();
                ctx.say(T.melted, 'good');
                const level = k * Math.PI;
                pour(level, () =>
                  ctx.afterVoice(
                    () =>
                      clipStep({
                        q: T.unitQ,
                        small: T.unitHow,
                        id: 'te-unit',
                        step: 1,
                        right: roundTo(level, 0),
                        level,
                        no: T.clipNo,
                        then: () => {
                          ctx.say(T.unitOk, 'good');
                          ctx.afterVoice(() => loupe(level, next), 300);
                        },
                      }),
                    200,
                  ),
                );
              }),
            200,
          );
        }, 200);
      }, 200);
    };
    /** The loupe laid on the tube, switched to × 100, the clip set to the tenth. */
    const loupe = (level, next) => {
      st.loupeLive = true;
      paint();
      ctx.say(T.loupe);
      showGesture(ctx, sh, T.loupe, T.loupeHow);
      st.onLoupe = () => {
        st.onLoupe = null;
        st.loupeLive = false;
        st.zoom = 10;
        st.zoomLive = true;
        ctx.sfx.tap?.();
        paint();
        st.onZoom = () => {
          st.onZoom = null;
          st.zoom = 100;
          st.zoomLive = false;
          paint();
          tenth(level, () => {
            st.formula = `$${texN(kCone(S.cone.r, S.cone.h))}\\pi \\approx ${texN(roundTo(level, 1))} \\text{ cm}^3$`;
            paint();
            goals(1);
            next();
          });
        };
      };
    };
    const tenth = (level, then, id = 'te-tenth') =>
      clipStep({
        q: T.tenthQ,
        small: T.unitHow,
        id,
        step: 0.1,
        right: roundTo(level, 1),
        level,
        no: T.tenthNo,
        then: () => {
          ctx.say(T.tenthOk, 'good');
          ctx.afterVoice(then, 600);
        },
      });

    // ── VIVRE 2: the cylinder, then Inès's batch of eight truffles ──
    const live2 = (next) => {
      st.clip = null;
      pour(0, () => {
        st.mould = [{ kind: 'cyl', ...S.cyl }];
        st.formula = '';
        paint();
        ctx.say(T.cylMould);
        const k = kCyl(S.cyl.r, S.cyl.h);
        ctx.afterVoice(
          () =>
            exact('te-exact-cyl', k, [[round(k / 3), T.exactNo(round(k / 3))]], () => {
              st.mould = null;
              paint();
              const level = k * Math.PI;
              pour(level, () =>
                tenth(
                  level,
                  () => {
                    st.formula = `$${texN(k)}\\pi \\approx ${texN(roundTo(level, 1))} \\text{ cm}^3$`;
                    paint();
                    batch(next);
                  },
                  'te-tenth-cyl',
                ),
              );
            }),
          200,
        );
      });
    };
    const batch = (next) => {
      st.clip = null;
      st.zoom = 0;
      pour(0, () => {
        st.ines = true;
        st.ticks = Array.from({ length: S.batch }, (_, i) => S.ines * (i + 1));
        st.formula = `$8 \\times 14 = 112$`;
        paint();
        ctx.say(T.ines);
        ctx.afterVoice(() => {
          ctx.say(T.roux2);
          ctx.afterVoice(() => {
            st.truffles = S.batch;
            st.dropLive = true;
            paint();
            showGesture(ctx, sh, T.dropQ, T.dropHow);
            const one = kBall(S.truffle) * Math.PI;
            // the total poured is counted apart from the gliding level: a truffle dropped mid-pour adds to it
            let poured = 0;
            let told = false;
            st.onDrop = () => {
              if (!st.dropLive || !st.truffles) return;
              st.truffles -= 1;
              ctx.sfx.tap?.();
              if (!st.truffles) st.dropLive = false;
              poured += 1;
              const to = round(poured * one, 9);
              const last = !st.truffles;
              pour(to, () => {
                if (!last || told) return;
                told = true;
                // the loupe × 10: Inès's line at 112 and the level above it, in the same view
                st.zoom = 10;
                paint();
                ctx.say(T.gap);
                ctx.afterVoice(() => batchLabel(next), 300);
              });
            };
          }, 200);
        }, 200);
      });
    };
    const batchLabel = (next) => {
      const k = round(S.batch * kBall(S.truffle));
      const level = k * Math.PI;
      askNumber(
        ctx,
        sh,
        {
          q: T.batchQ,
          small: T.exactSmall,
          id: 'te-batch',
          key: KEY,
          form: 'explain',
          judge: (v) => (same(v, k) ? true : { say: T.batchNo(v) }),
        },
        () => {
          st.formula = `$8 \\times ${texN(kBall(S.truffle))}\\pi = ${texN(k)}\\pi$`;
          paint();
          askNumber(
            ctx,
            sh,
            {
              q: T.batchUnitQ,
              small: T.batchUnitSmall,
              id: 'te-batch-unit',
              unit: 'cm³',
              key: KEY,
              form: 'trap',
              ev: [KEY, roundTo(level, 0)],
              judge: (v) => {
                st.line = { v: Math.min(v, TUBE.max), text: 'toi' };
                paint();
                if (same(v, roundTo(level, 0))) {
                  st.line = null;
                  paint();
                  return true;
                }
                if (same(v, S.batch * S.ines)) return { say: T.batch112, family: 'arrondi-tot' };
                if (same(v, round(S.batch * roundTo(kBall(S.truffle) * Math.PI, 1), 6)))
                  return { say: T.batch1128, family: 'arrondi-tot' };
                return { say: T.batchUnitNo(v, v > level) };
              },
            },
            () => {
              st.formula = `$${texN(k)}\\pi \\approx ${texN(roundTo(level, 0))} \\text{ cm}^3$`;
              paint();
              ctx.say(T.batchOk, 'good');
              goals(2);
              ctx.afterVoice(next, 900);
            },
          );
        },
      );
    };

    // ── DIRE ──
    const dire = (next) => {
      sh.goals(null);
      askChoice(ctx, sh, { q: T.dire1Q, id: 'te-dire1', list: S.dire1, key: KEY, form: 'explain' }, () => {
        ctx.say(T.named1, 'good');
        ctx.afterVoice(
          () =>
            askChoice(ctx, sh, { q: T.dire2Q, id: 'te-dire2', list: S.dire2, key: KEY, form: 'explain' }, () => {
              ctx.say(T.named2, 'good');
              ctx.afterVoice(next, 700);
            }),
          400,
        );
      });
    };

    // ── PRÉVOIR: the clip set by eye, then the label typed; the mould melts; a new mould after a miss ──
    const predict = (next) => {
      let n = 0;
      const deal = () => {
        const c = S.cases[n % S.cases.length];
        st.ines = false;
        st.ticks = [];
        st.line = null;
        st.zoom = 0;
        st.clip = 0;
        st.formula = `$${texN(c.k)}\\pi \\text{ cm}^3$`;
        pour(0, () => {
          st.clipLive = true;
          st.step = 1;
          paint();
          st.onClip = null;
          gestureWithButton(ctx, sh, T.guessQ(c.what), T.unitHow, 'Poser ✓', `te-guess-${n}`, (btn) => {
            btn.disabled = true;
            st.clipLive = false;
            paint();
            const level = c.k * Math.PI;
            const right = roundTo(level, c.d);
            askNumber(
              ctx,
              sh,
              {
                q: T.predictQ(c.k, c.d),
                small: T.predictSmall,
                id: `te-pred-${n}`,
                unit: 'cm³',
                key: KEY,
                form: 'predict',
                ev: [KEY, right],
                judge: (v) => {
                  st.line = { v: Math.min(Math.max(v, 0), TUBE.max), text: 'toi' };
                  pour(level, () => {
                    st.zoom = c.d ? 100 : 10;
                    ctx.sfx.bonus?.();
                    paint();
                  });
                  if (same(v, right)) {
                    ctx.later(() => ctx.afterVoice(next, 900), 1100);
                    return true;
                  }
                  ctx.later(
                    () =>
                      ctx.afterVoice(() => {
                        n += 1;
                        deal();
                      }, 1500),
                    1100,
                  );
                  const fam = same(v, roundTo(c.k * 3.14, c.d)) || same(v, c.k * 3) ? 'pi-arrondi' : undefined;
                  return { say: T.predNo(v), next: true, family: fam };
                },
              },
              () => ctx.say(T.predOk, 'good'),
            );
          });
        });
      };
      ctx.say(T.predict);
      ctx.afterVoice(deal, 300);
    };

    // ── VARIER: the reverse — the screen's 100,530… ──
    const reverse = (next) => {
      st.line = null;
      st.clip = null;
      st.zoom = 0;
      const level = S.screen * Math.PI;
      pour(level, () => {
        st.zoom = 100;
        st.formula = '$100{,}530\\ldots \\text{ cm}^3$';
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
                id: 'te-reverse',
                key: KEY,
                form: 'reverse',
                judge: (v) => {
                  st.line = { v: Math.min(Math.max(v * Math.PI, 0), TUBE.max), text: 'ton trait' };
                  paint();
                  if (same(v, S.screen)) return true;
                  return { say: T.reverseNo(v), family: same(v, round(level, 0)) ? 'pi-partout' : undefined };
                },
              },
              () => {
                st.line = null;
                st.formula = `$${texN(S.screen)}\\pi = 100{,}530\\ldots \\text{ cm}^3$`;
                paint();
                ctx.say(T.reverseOk, 'good');
                ctx.afterVoice(next, 900);
              },
            ),
          300,
        );
      });
    };

    // ── VARIER: the trap — a pavé has no π ──
    const pave = (next) => {
      const [a, b, c] = S.pave;
      const right = a * b * c;
      st.zoom = 0;
      st.line = null;
      st.formula = '';
      pour(0, () => {
        st.mould = [{ kind: 'pave', w: a, d: b, h: c }];
        paint();
        ctx.say(T.pave);
        ctx.afterVoice(
          () =>
            askNumber(
              ctx,
              sh,
              {
                q: T.paveQ,
                small: T.paveSmall,
                id: 'te-pave',
                unit: 'cm³',
                key: KEY,
                form: 'trap',
                ev: [KEY, right],
                judge: (v) => {
                  st.mould = null;
                  st.line = { v: Math.min(Math.max(v, 0), TUBE.max), text: 'toi' };
                  pour(right);
                  if (same(v, right)) {
                    st.line = null;
                    return true;
                  }
                  if (Math.abs(v - right * Math.PI) < 1) return { say: T.pavePi, family: 'pi-partout' };
                  return { say: T.paveNo(v) };
                },
              },
              () => {
                st.formula = `$${a} \\times ${b} \\times ${c} = ${right} \\text{ cm}^3$`;
                paint();
                ctx.say(T.paveOk, 'good');
                ctx.afterVoice(next, 900);
              },
            ),
          300,
        );
      });
    };

    // ── VARIER: Théo's 3,14 ──
    const theo = (next) => {
      const level = S.theo.k * Math.PI;
      st.line = null;
      st.formula = '';
      pour(level, () => {
        st.theo = true;
        st.zoom = 100;
        st.line = { v: S.theo.wrong, text: 'Théo' };
        paint();
        ctx.say(T.theo);
        ctx.afterVoice(
          () =>
            askChoice(ctx, sh, { q: T.theoQ, id: 'te-theo', list: S.theoList, key: KEY, form: 'decide' }, () => {
              ctx.say(T.theoOk, 'good');
              ctx.afterVoice(
                () =>
                  askNumber(
                    ctx,
                    sh,
                    {
                      q: T.theoFixQ,
                      small: T.predictSmall,
                      id: 'te-theo-fix',
                      unit: 'cm³',
                      key: KEY,
                      form: 'decide',
                      judge: (v) => {
                        st.line = { v: Math.min(Math.max(v, 0), TUBE.max), text: 'toi' };
                        paint();
                        if (same(v, roundTo(level, 1))) return true;
                        return {
                          say: T.theoFixNo(v, v > level),
                          family: same(v, S.theo.wrong) ? 'pi-arrondi' : undefined,
                        };
                      },
                    },
                    () => {
                      st.line = null;
                      st.formula = `$${texN(S.theo.k)}\\pi \\approx ${texN(roundTo(level, 1))} \\text{ cm}^3$`;
                      paint();
                      ctx.say(T.tenthOk, 'good');
                      ctx.afterVoice(next, 600);
                    },
                  ),
                300,
              );
            }),
          300,
        );
      });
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
    beats([live1, live2, dire, predict, reverse, pave, theo, ecrire]).start();
  },
};
