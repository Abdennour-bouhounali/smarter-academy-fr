/**
 * « Les carreaux de ciment » — place 3, « Le sol de l’entrée » (P3, construire: a rosace built by chained rotations).
 * The entrance floor from above, 4 × 4 tiles, a cross at its centre; Léon's stamp — a petal on a pin. He carries the
 * pin onto a node of the floor (it stays where HE puts it), TYPES the angle, then « Tamponner »: a petal is stamped, the
 * stamp turns by HIS angle about the pin, again … The world stops when the next stamp would land on the first (the
 * flower closes: its petals counted, numbered beside them) or when a stamp passes the turn without landing on it (it
 * overlaps the first, drawn red: HIS stamp's number and angle told). « Jusqu’au bout » stamps on by itself.
 * VIVRE 1: 16 petals (22,5°). VIVRE 2: Enzo's 65° — the seventh overlaps; he finds the angle of 9 petals. VIVRE 3: the pin
 * moved a tile off the cross: the flower turns about it; he carries it back. DIRE, PRÉVOIR (an angle dealt: closes or
 * not, how many petals — the floor stamps it; a miss: a new angle), VARIER (20 petals → the angle; two stamps of 40°:
 * the petal reached by 80°; Enzo's 9°), ÉCRIRE. Design: docs/reports/DESIGN_2D_FRISES_PAVAGES_ROSACES.md « Place 3 ».
 */
import {
  FLOOR,
  arcSvg,
  floorNode,
  label,
  round,
  solDecor,
  stampAngle,
  stampPoly,
  stampSvg,
  stampsOf,
  who,
  zeroSvg,
} from '../field';
import { askChoice, askEstimate, askNumber, beats, clearVerdict, dock, handle, row, scene } from './common';

/** The cross (the floor's centre) and the pin's rest beside the floor, before he takes it. */
const CROSS = [FLOOR.cx, FLOOR.cy];
const REST = [58, 150];
const sameAt = (a, b) => Math.abs(a[0] - b[0]) < 0.5 && Math.abs(a[1] - b[1]) < 0.5;

export default {
  enter(ctx) {
    const T = ctx.story.talk.sol;
    const S = ctx.place.set;
    const KEY = ctx.place.key;
    const sc = scene(ctx, { id: ctx.place.id, art: solDecor() });
    const { sh } = sc;
    const st = {
      phase: 'intro',
      pin: REST,
      pinLive: false,
      alpha: null,
      stamps: [], // their angles (degrees, ↺ from the right)
      over: false, // the last stamp overlaps the first
      closed: 0, // the petals of a closed flower
      people: ['Léon'],
      formula: '',
      arc: null,
      mark: [], // petals circled (their numbers)
    };
    sh.view.twState = () => ({
      phase: st.phase,
      pin: st.pin,
      alpha: st.alpha,
      stamps: st.stamps.length,
      over: st.over,
      closed: st.closed,
      atCross: sameAt(st.pin, CROSS),
    });

    const paint = () => {
      let things = '';
      st.stamps.forEach((a, i) => {
        const last = i === st.stamps.length - 1 && st.over;
        things += stampSvg(
          stampPoly(st.pin, a),
          `tw-stamp${last ? ' is-over' : ''}${st.mark.includes(i + 1) ? ' is-marked' : ''}`,
          String(i + 1),
        );
        const r = (a * Math.PI) / 180;
        const [x, y] = [st.pin[0] + 304 * Math.cos(r), st.pin[1] - 304 * Math.sin(r)];
        if (x > 8 && x < 952 && y > 12 && y < 704)
          things += label(round(x, 2), round(y + 6, 2), String(i + 1), 'tw-count');
      });
      if (st.arc) things += arcSvg(st.pin[0], st.pin[1], 110, st.arc[0], st.arc[1], 'tw-arc');
      things += zeroSvg(56, 704, 0.84);
      st.people.forEach((p, i) => {
        things += who(p, 56, 470 - i * 4);
      });
      sc.set('things', things);
      // the stamp in hand: the pin and the petal it will stamp next
      let pieces = '';
      if (!st.over && !st.closed) {
        const next = st.stamps.length ? stampAngle(st.stamps.length, st.alpha ?? 0) : 90;
        if (!sameAt(st.pin, REST)) pieces += stampSvg(stampPoly(st.pin, next), 'tw-stamp is-hand');
      }
      pieces += `<g class="tw-handle tw-stamp-pin${st.pinLive ? ' is-live' : ''}" data-tw-handle="pin" transform="translate(${round(st.pin[0], 2)} ${round(st.pin[1], 2)})"><circle r="28" class="tw-hit"/><circle r="15" class="tw-pin-head"/><circle cx="-4" cy="-4" r="4" fill="#fff"/></g>`;
      sc.set('pieces', pieces);
      sc.plate('formula', st.formula, 480, 34, 'tw-formula');
    };

    // ── the hand: the pin carried onto a node of the floor ──
    let grab = null;
    handle(ctx, sc, {
      live: (id) => id === 'pin' && st.pinLive,
      start: () => {
        grab = st.pin;
        clearStamps();
      },
      move: (_id, at) => {
        st.pin = at;
        paint();
      },
      end: (_id, at, moved) => {
        if (!moved) {
          st.pin = grab;
          paint();
          return;
        }
        const inFloor = at[0] > FLOOR.x0 - 20 && at[0] < FLOOR.x0 + FLOOR.size + 20;
        st.pin = inFloor ? floorNode(at) : grab;
        ctx.sfx.tap?.();
        paint();
        onPin?.();
      },
    });
    let onPin = null;
    const clearStamps = () => {
      st.stamps = [];
      st.over = false;
      st.closed = 0;
      st.arc = null;
      st.mark = [];
    };

    /**
     * THE STAMPER: the angle typed, « Tamponner », « Jusqu’au bout », « Effacer ». `judge({ n, closes, overAt })` once
     * the flower closes or overlaps → true (done) or nothing (he erases and tries again); `fixed`: the angle given.
     */
    const stamper = ({ q, small = T.angleSmall, fixed = null, judge, auto = false }) => {
      const f = ctx.field('', '°', 'so-angle');
      const stamp = ctx.button(T.stampBtn, 'so-stamp', 'k2-btn--go');
      const all = ctx.button(T.allBtn, 'so-all');
      const again = ctx.button(T.againBtn, 'so-again');
      let running = false; // « Jusqu’au bout » is stamping
      let over = false; // the flower closed or overlapped
      let done = false; // the case is won
      if (fixed !== null) {
        f.input.value = String(fixed).replace('.', ',');
        f.node.classList.add('has-value');
        f.lock(true);
      }
      const readAngle = () => {
        if (st.stamps.length) return st.alpha;
        const v = f.value();
        return v !== null && v > 0 && v < 360 ? v : null;
      };
      const finish = (r) => {
        over = true;
        stamp.disabled = true;
        all.disabled = true;
        if (judge(r) === true) {
          done = true;
          again.disabled = true;
        }
      };
      /** One stamp; → 'more' | 'end'. */
      const one = () => {
        if (sameAt(st.pin, REST)) {
          ctx.sfx.bad();
          ctx.say(T.pinQ, 'bad');
          return 'end';
        }
        const a = readAngle();
        if (a === null) {
          ctx.sfx.bad();
          ctx.say(T.needAngle, 'bad');
          return 'end';
        }
        st.alpha = a;
        f.lock(true);
        st.pinLive = false;
        clearVerdict(ctx);
        const k = st.stamps.length;
        const total = round(k * a, 6);
        if (k > 0 && Math.abs(total - 360) < 1e-6) {
          st.closed = k;
          paint();
          finish({ n: k, closes: true });
          return 'end';
        }
        st.stamps.push(stampAngle(k, a));
        (ctx.sfx.stamp ?? ctx.sfx.tap)?.();
        if (total > 360) {
          st.over = true;
          paint();
          finish({ n: k + 1, closes: false, overAt: total });
          return 'end';
        }
        paint();
        return 'more';
      };
      stamp.onclick = () => {
        if (running || over || done) return;
        ctx.touch?.();
        one();
      };
      all.onclick = () => {
        if (running || over || done) return;
        ctx.touch?.();
        running = true;
        const tick = () => {
          if (one() === 'more') ctx.later(tick, 140);
          else running = false;
        };
        tick();
      };
      again.onclick = () => {
        if (running || done) return;
        ctx.touch?.();
        ctx.sfx.tap?.();
        clearVerdict(ctx);
        clearStamps();
        over = false;
        stamp.disabled = false;
        all.disabled = false;
        if (fixed === null) f.lock(false);
        st.pinLive = true;
        paint();
      };
      dock(ctx, sh, q, small, f.node, row(ctx, [stamp, all]), row(ctx, [again]));
      if (fixed === null) f.focus();
      if (auto) ctx.later(() => all.onclick(), 500);
    };
    /** The verdict of a flower against what was asked: closes with `want` petals, about the cross. */
    const verdict = (r, want) => {
      if (!r.closes) {
        ctx.sfx.bad();
        ctx.say(T.overlaps(r.n, st.alpha), 'bad');
        if (Math.abs(st.alpha - want) < 1e-9) ctx.learn.miss('angle-n', {});
        return false;
      }
      if (!sameAt(st.pin, CROSS)) {
        ctx.sfx.bad();
        ctx.say(T.offCross(round(Math.hypot(st.pin[0] - CROSS[0], st.pin[1] - CROSS[1]) / 9, 1)), 'bad');
        ctx.learn.miss('centre-rosace', {});
        return false;
      }
      if (r.n !== want) {
        ctx.sfx.bad();
        ctx.say(T.wantN(r.n, want), 'bad');
        if (Math.abs(st.alpha - want) < 1e-9) ctx.learn.miss('angle-n', {});
        return false;
      }
      ctx.sfx.good();
      return true;
    };
    const goals = (k) =>
      sh.goals(
        [
          { text: T.goalSixteen, done: k > 0 },
          { text: T.goalNine, done: k > 1 },
          { text: T.goalCentre, done: k > 2 },
        ],
        ctx.place.name,
      );

    // ── VIVRE 1: the pin onto the cross, the flower of 16 petals ──
    const live1 = (next) => {
      st.phase = 'sixteen';
      paint();
      ctx.say(T.hello);
      ctx.afterVoice(() => {
        ctx.say(T.words);
        ctx.afterVoice(() => {
          goals(0);
          ctx.say(T.leon);
          ctx.afterVoice(() => {
            st.pinLive = true;
            paint();
            dock(ctx, sh, T.pinQ, T.pinHow);
            onPin = () => {
              onPin = null;
              stamper({
                q: T.angleQ,
                judge: (r) => {
                  if (!verdict(r, S.petals)) {
                    st.pinLive = false;
                    return undefined;
                  }
                  st.formula = `$${S.petals} \\times 22{,}5^\\circ = 360^\\circ$`;
                  ctx.learn.ok(KEY, 'explore');
                  sh.setDock();
                  paint();
                  ctx.say(T.sixteenOk, 'good');
                  ctx.afterVoice(() => {
                    goals(1);
                    next();
                  }, 700);
                  return true;
                },
              });
            };
          }, 200);
        }, 300);
      }, 300);
    };

    // ── VIVRE 2: Enzo's 65°, then the flower of 9 ──
    const live2 = (next) => {
      st.phase = 'enzo';
      st.people = ['Enzo'];
      clearStamps();
      st.pin = CROSS;
      st.pinLive = false;
      st.alpha = null;
      st.formula = '';
      paint();
      ctx.say(T.enzo);
      ctx.afterVoice(() => {
        stamper({
          q: T.enzo,
          small: '',
          fixed: S.enzo,
          auto: true,
          judge: () => {
            st.formula = `$5 \\times 65^\\circ = 325^\\circ$ · $6 \\times 65^\\circ = 390^\\circ$`;
            paint();
            sh.setDock();
            ctx.say(T.enzoSee);
            ctx.afterVoice(() => {
              clearStamps();
              st.alpha = null;
              st.people = ['Léon'];
              st.formula = '';
              paint();
              st.phase = 'nine';
              stamper({
                q: T.nineQ,
                judge: (r) => {
                  if (!verdict(r, S.nine)) return undefined;
                  st.formula = `$${S.nine} \\times 40^\\circ = 360^\\circ$`;
                  sh.setDock();
                  paint();
                  ctx.say(T.nineOk, 'good');
                  ctx.afterVoice(() => {
                    goals(2);
                    next();
                  }, 700);
                  return true;
                },
              });
            }, 900);
            return true;
          },
        });
      }, 300);
    };

    // ── VIVRE 3: the pin a tile off the cross; he carries it back ──
    const live3 = (next) => {
      st.phase = 'off';
      st.people = ['Enzo'];
      clearStamps();
      st.pin = [CROSS[0] + FLOOR.node * S.off[0], CROSS[1] - FLOOR.node * S.off[1]];
      st.alpha = 360 / S.nine;
      st.formula = '';
      paint();
      ctx.say(T.off);
      ctx.afterVoice(() => {
        let k = 0;
        const tick = () => {
          st.stamps.push(stampAngle(k, st.alpha));
          ctx.sfx.tap?.();
          paint();
          k += 1;
          if (k < S.nine) ctx.later(tick, 120);
          else {
            st.closed = S.nine; // the flower is whole: no stamp in hand drawn over petal 1
            paint();
          }
          if (k >= S.nine)
            ctx.afterVoice(() => {
              ctx.say(T.offCross(10));
              st.pinLive = true;
              paint();
              dock(ctx, sh, T.offQ, T.pinHow);
              onPin = () => {
                if (!sameAt(st.pin, CROSS)) {
                  ctx.say(T.offCross(round(Math.hypot(st.pin[0] - CROSS[0], st.pin[1] - CROSS[1]) / 9, 1)), 'bad');
                  return;
                }
                onPin = null;
                st.pinLive = false;
                sh.setDock();
                let j = 0;
                const again = () => {
                  st.stamps.push(stampAngle(j, st.alpha));
                  ctx.sfx.tap?.();
                  paint();
                  j += 1;
                  if (j < S.nine) ctx.later(again, 120);
                  else {
                    st.closed = S.nine;
                    paint();
                    ctx.sfx.good();
                    ctx.learn.ok(KEY, 'apply');
                    ctx.say(T.offOk, 'good');
                    ctx.afterVoice(() => {
                      goals(3);
                      next();
                    }, 700);
                  }
                };
                again();
              };
            }, 300);
        };
        tick();
      }, 300);
    };

    // ── DIRE ──
    const dire = (next) => {
      sh.goals(null);
      st.phase = 'dire';
      st.people = ['Léon'];
      st.formula = '$n \\times \\alpha = 360^\\circ$';
      paint();
      askChoice(ctx, sh, { q: T.dire1Q, id: 'so-dire1', list: S.dire1, key: KEY, form: 'explain' }, () => {
        ctx.say(T.named1, 'good');
        ctx.afterVoice(next, 700);
      });
    };

    /** The flower stamped by itself, at the cross, with the angle `a` → `done(result)`. */
    const autoStamp = (a, done) => {
      clearStamps();
      st.pin = CROSS;
      st.alpha = a;
      let k = 0;
      const tick = () => {
        const total = round(k * a, 6);
        if (k > 0 && Math.abs(total - 360) < 1e-6) {
          st.closed = k;
          paint();
          done({ n: k, closes: true });
          return;
        }
        st.stamps.push(stampAngle(k, a));
        ctx.sfx.tap?.();
        if (total > 360) {
          st.over = true;
          paint();
          done({ n: k + 1, closes: false });
          return;
        }
        paint();
        k += 1;
        ctx.later(tick, 120);
      };
      tick();
    };

    // ── PRÉVOIR: an angle dealt — closes or not, how many petals — then the floor stamps it ──
    const predict = (next) => {
      st.phase = 'predict';
      let k = 0;
      let first = true;
      const deal = () => {
        const c = S.predict[k % S.predict.length];
        st.phase = `predict-${c.a}`;
        clearStamps();
        st.pin = CROSS;
        st.alpha = c.a;
        st.formula = `$${c.a}^\\circ$`;
        paint();
        const truth = stampsOf(c.a);
        const check = (says, n) => {
          sh.setDock();
          autoStamp(c.a, () => {
            const right = says === 'yes' ? truth.closes && n === truth.n : !truth.closes;
            if (right) {
              if (first) ctx.learn.ok(KEY, 'predict');
              ctx.sfx.good();
              ctx.say(T.predOk, 'good');
              ctx.afterVoice(() => {
                askChoice(ctx, sh, { q: T.whyQ, id: 'so-why', list: S.whyList, key: KEY, form: 'explain' }, () => {
                  ctx.say(T.whyOk, 'good');
                  ctx.afterVoice(next, 700);
                });
              }, 800);
              return;
            }
            first = false;
            ctx.sfx.bad();
            ctx.say(T.predNo, 'bad');
            ctx.afterVoice(() => {
              ctx.say(T.next);
              ctx.afterVoice(() => {
                k += 1;
                deal();
              }, 300);
            }, 1200);
          });
        };
        askEstimate(
          ctx,
          sh,
          {
            q: T.estimateQ(c.a),
            choices: ctx.shuffle([
              ['yes', T.estYes],
              ['no', T.estNo],
            ]),
            id: `so-est-${k}`,
          },
          (says) => {
            if (says === 'no') return check('no');
            askNumber(ctx, sh, { q: T.countQ(c.a), small: T.countSmall, id: `so-count-${k}`, judge: () => true }, (n) =>
              check('yes', n),
            );
          },
        );
      };
      ctx.say(T.predict);
      ctx.afterVoice(deal, 300);
    };

    // ── VARIER: 20 petals → the angle; two stamps of 40°; Enzo's 9° ──
    const reverse = (next) => {
      st.phase = 'reverse';
      clearStamps();
      st.pin = CROSS;
      st.alpha = null;
      st.formula = `$${S.reverse.n}$ pétales`;
      paint();
      ctx.say(T.reverse);
      ctx.afterVoice(() => {
        stamper({
          q: T.reverseQ,
          judge: (r) => {
            if (!r.closes || r.n !== S.reverse.n) {
              ctx.sfx.bad();
              ctx.say(T.reverseNo(st.alpha, r.closes ? r.n : 0), 'bad');
              if (Math.abs(st.alpha - S.reverse.n) < 1e-9) ctx.learn.miss('angle-n', {});
              return undefined;
            }
            ctx.sfx.good();
            ctx.learn.ok(KEY, 'reverse');
            st.formula = `$${S.reverse.n} \\times 18^\\circ = 360^\\circ$`;
            sh.setDock();
            paint();
            ctx.say(T.reverseOk, 'good');
            ctx.afterVoice(next, 900);
            return true;
          },
        });
      }, 300);
    };
    const chain = (next) => {
      st.phase = 'chain';
      const C = S.chain;
      st.formula = '';
      autoStamp(C.a, () => {
        st.mark = [1];
        st.arc = [90, C.k * C.a];
        st.formula = `$${C.k} \\times ${C.a}^\\circ = ${C.k * C.a}^\\circ$`;
        paint();
        ctx.say(T.chain);
        ctx.afterVoice(
          () =>
            askNumber(
              ctx,
              sh,
              {
                q: T.chainQ,
                small: T.chainSmall,
                id: 'so-chain',
                key: KEY,
                form: 'apply',
                judge: (v) => (v === 1 + C.k ? true : { say: T.chainNo(v) }),
              },
              () => {
                st.mark = [1, 1 + C.k];
                paint();
                ctx.say(T.chainOk, 'good');
                ctx.afterVoice(next, 900);
              },
            ),
          300,
        );
      });
    };
    const enzo = (next) => {
      st.phase = 'enzoN';
      st.people = ['Enzo'];
      st.mark = [];
      st.arc = null;
      st.formula = '';
      paint();
      ctx.say(T.enzoN);
      ctx.afterVoice(
        () =>
          askChoice(ctx, sh, { q: T.enzoNQ, id: 'so-enzo', list: S.enzoList, key: KEY, form: 'decide' }, () => {
            ctx.say(T.enzoNOk, 'good');
            ctx.afterVoice(next, 900);
          }),
        300,
      );
    };

    // ── ÉCRIRE ──
    const ecrire = () => {
      st.phase = 'copy';
      st.people = [];
      st.formula = '';
      sh.setDock();
      paint();
      ctx.say(T.copy);
      ctx.copyAfterVoice(sh.view, S.copy, (first) => {
        if (first) ctx.learn.ok(KEY, 'write');
        ctx.windowOf(KEY, () => ctx.finish());
      });
    };

    paint();
    beats([live1, live2, live3, dire, predict, reverse, chain, enzo, ecrire]).start();
  },
};
