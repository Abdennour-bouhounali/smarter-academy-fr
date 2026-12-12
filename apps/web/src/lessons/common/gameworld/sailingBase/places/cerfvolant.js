/**
 * « La base nautique » — place 1, « Le cerf-volant » (P1: to each cosine, sine or tangent one acute angle; the arc keys
 * climb back from the quotient to the angle). The beach: a kite on its line tied to a stake, turned about it by the hand
 * at the whole degree, its altimeter (L sin α), its décamètre (L cos α), a protractor at the stake; the club's CALCULATOR
 * on its towel: two slots a measure's tag is carried into, six keys, a DEG / RAD mode, « Erreur » above 1.
 * VIVRE: Lou's kite to 10 m, Yanis's to 15 m — the same 30°; Lou's 45° and 60° (not proportional); three kites whose
 * angle the calculator finds — an arc key flies the kite at its result, the instrument says if it is the one.
 * DIRE, PRÉVOIR (the angle typed: HIS angle flown, then the calculator's), VARIER (two sines, a RAD calculator, Tom's
 * « Erreur »), ÉCRIRE, the window.
 */
import {
  KEYS,
  KITE,
  altimeter,
  angleAt,
  beachDecor,
  calc,
  calcSvg,
  clamp,
  decametre,
  display,
  displayTex,
  isArc,
  keyTex,
  keyText,
  kiteSvg,
  onKite,
  rad,
  slotCentre,
  tagSvg,
  texN,
  txtN,
  who,
  zeroSvg,
} from '../field';
import {
  askChoice,
  askNumber,
  beats,
  clearVerdict,
  fraction,
  glideValue,
  scene,
  showGesture,
  slide,
  tap,
} from './common';

/** The key that climbs back from the two known measures of a kite. */
export const lineOf = (k) => (k.L !== null && k.h !== null ? 'asin' : k.L !== null ? 'acos' : 'atan');
/** The right quotient of a kite. */
const quotientOf = (k) => (k.L !== null && k.h !== null ? k.h / k.L : k.L !== null ? k.d / k.L : k.h / k.d);
/** The kite's angle, exact. */
export const angleOfKite = (k) => calc(lineOf(k), quotientOf(k)).v;
/**
 * What the kite's instrument reads at the angle a, and what it must read: the altimeter (L sin a, or d tan a when the
 * line has no counter: the décamètre's man stands still) or the décamètre (L cos a). → [instrument, reads, wanted]
 */
export function readingOf(k, a) {
  if (k.L !== null && k.h !== null) return ['alt', altimeter(k.L, a), k.h];
  if (k.L !== null) return ['deca', decametre(k.L, a), k.d];
  return ['alt', k.d * Math.tan(rad(clamp(a, 0, 89.9))), k.h];
}
const TAG_AT = { L: [330, 110], h: [450, 110], d: [570, 110] };
const TAG_CAP = { L: 'ligne', h: 'altimètre', d: 'décamètre' };

export default {
  enter(ctx) {
    const T = ctx.story.talk.cerfvolant;
    const S = ctx.place.set;
    const KEY = ctx.place.key;
    const sc = scene(ctx, { id: ctx.place.id, art: beachDecor() });
    const { sh } = sc;
    const st = {
      kite: { L: 20, h: 10, d: null },
      a: 12,
      live: false,
      ghosts: [],
      screen: ['', '0'],
      keys: [],
      lit: null,
      mode: 'deg',
      q: null,
      formula: '',
      people: ['Lou'],
      onKite: null,
      onKey: null,
    };
    const F = { tags: [], num: null, den: null, live: false, unit: 'm' };
    // what the walk reads (apps/web/e2e/sailing-base.mjs)
    sh.view.bnState = () => ({
      a: st.a,
      live: st.live,
      kite: st.kite,
      keys: st.keys,
      mode: st.mode,
      screen: st.screen,
      num: F.num,
      den: F.den,
      tags: F.tags.map((t) => t.id),
      frac: F.live,
    });

    /** The line's length drawn: its counter, or — no counter — the décamètre's man standing still (d / cos a). */
    const lenOf = (k, a) => k.L ?? k.d / Math.cos(rad(clamp(a, 0, 85)));
    const paint = () => {
      const k = st.kite;
      let things = kiteSvg({
        a: st.a,
        L: k.L,
        scale: lenOf(k, st.a),
        alt: k.h !== null,
        deca: k.d !== null,
        live: st.live,
        ghosts: st.ghosts,
      });
      things += calcSvg({
        screen: st.screen,
        num: fr.value('num'),
        den: fr.value('den'),
        live: st.keys,
        slots: F.live,
        mode: st.mode,
        lit: st.lit,
      });
      const names = st.people;
      if (names.includes('Lou')) things += who('Lou', 800, 344);
      if (names.includes('Yanis')) things += who('Yanis', 880, 344);
      if (names.includes('Tom')) things += who('Tom', 880, 344);
      things += zeroSvg(724, 348, 0.8);
      sc.set('things', things);
      sc.set(
        'pieces',
        F.tags
          .map((t) =>
            tagSvg(t.id, t.at[0], t.at[1], TAG_CAP[t.id], t.value, {
              live: F.live,
              used: F.num === t.id || F.den === t.id,
            }),
          )
          .join(''),
      );
      sc.plate('formula', st.formula, 480, 34, 'bn-formula');
    };
    const fr = fraction(ctx, sc, F, {
      attr: 'slot',
      centre: slotCentre,
      paint,
      unknown: () => {},
      change: () => st.onFrac?.(),
    });

    /** The kite glides to the angle a (the world moves it), then `done`. */
    const flyTo = (a, done) => {
      const from = st.a;
      ctx.sfx.whoosh?.();
      glideValue(
        ctx,
        from,
        clamp(a, 0, 90),
        (v) => {
          st.a = v;
          paint();
        },
        () => {
          st.a = clamp(a, 0, 90);
          paint();
          done?.();
        },
        { n: 14, ms: 45 },
      );
    };
    const setKite = (k, a = 0) => {
      st.kite = k;
      st.a = a;
      st.ghosts = [];
      F.tags = ['L', 'h', 'd'].filter((id) => k[id] !== null).map((id) => ({ id, value: k[id], at: TAG_AT[id] }));
      fr.clear();
      st.q = null;
      st.screen = ['', '0'];
      st.keys = [];
      st.lit = null;
    };

    // ── the kite turned about its stake ──
    slide(ctx, sc, {
      live: (id) => id === 'kite' && st.live,
      zone: (at) =>
        st.live && (onKite(at, st.a) || Math.hypot(at[0] - KITE.x, at[1] - KITE.y) > 120) && at[0] < 680
          ? 'kite'
          : null,
      move: (id, at) => {
        const a = angleAt(at);
        if (a === st.a) return;
        st.a = a;
        paint();
      },
      end: () => {
        if (!st.live) return;
        clearVerdict(ctx);
        ctx.sfx.tap?.();
        st.onKite?.(st.a);
      },
    });
    // ── the calculator's keys ──
    tap(ctx, sc, 'key', (key) => {
      if (!st.keys.includes(key)) return;
      ctx.touch?.();
      clearVerdict(ctx);
      ctx.sfx.tap?.();
      st.lit = key;
      paint();
      st.onKey?.(key);
    });

    /** The kite turned by hand until `ok(a)`; `off(a)` says what his angle gives. */
    const turn = (q, ok, off, then) => {
      st.live = true;
      showGesture(ctx, sh, q, T.turnHow);
      paint();
      st.onKite = (a) => {
        if (!ok(a)) {
          ctx.say(off(a), 'bad');
          return;
        }
        st.live = false;
        st.onKite = null;
        ctx.sfx.good();
        paint();
        then();
      };
    };

    /** The measures carried into the calculator, then a key pressed: an arc key flies the kite at its result. */
    const solve = (k, okSay, then) => {
      F.live = true;
      showGesture(ctx, sh, T.fracQ, T.fracHow);
      st.onFrac = () => {
        if (!fr.full()) {
          st.q = null;
          st.keys = [];
          st.screen = ['', '0'];
          paint();
          return;
        }
        const [n, d] = [fr.value('num'), fr.value('den')];
        st.q = n / d;
        st.screen = [`${txtN(n)} ÷ ${txtN(d)}`, display(st.q)];
        st.keys = [...KEYS];
        st.formula = `$\\dfrac{${texN(n)}}{${texN(d)}} = ${texN(st.q, 6)}$`;
        paint();
        showGesture(ctx, sh, T.keyQ, T.keyHow);
      };
      st.onKey = (key) => {
        const q = st.q;
        const r = calc(key, q, st.mode);
        st.screen = [
          `${keyText(key)}(${display(q).replace(/0+$/, '').replace(/,$/, '')})`,
          r.err ? 'Erreur' : display(r.v),
        ];
        if (r.err) {
          st.formula = '';
          paint();
          ctx.sfx.bad();
          ctx.learn.miss('renverse', {});
          ctx.say(T.error, 'bad');
          return;
        }
        st.formula = `$${keyTex(key)}(${texN(q, 6)}) = ${displayTex(r.v)}$`;
        paint();
        if (!isArc(key)) {
          ctx.sfx.bad();
          ctx.learn.miss('touche', {});
          flyTo(r.v);
          ctx.say(T.direct, 'bad');
          return;
        }
        flyTo(r.v, () => {
          const [ins, reads, want] = readingOf(k, r.v);
          if (Math.abs(reads - want) < 0.05) {
            F.live = false;
            st.keys = [];
            st.onKey = null;
            st.onFrac = null;
            paint();
            ctx.sfx.good();
            ctx.say(okSay, 'good');
            ctx.afterVoice(then, 900);
            return;
          }
          ctx.sfx.bad();
          if (key !== lineOf(k)) ctx.learn.miss('role', {});
          ctx.say(ins === 'alt' ? T.offAlt(r.v, reads, want) : T.offDeca(r.v, reads, want), 'bad');
        });
      };
      paint();
    };

    const goals = (n) =>
      sh.goals(
        [
          { text: T.goalSame, done: n > 0 },
          { text: T.goalKey, done: n > 1 },
        ],
        ctx.place.name,
      );

    // ── VIVRE 1: Lou's kite and Yanis's, the same angle; Lou's 45° and 60° ──
    const live1 = (next) => {
      sh.goals(null);
      const [lou, yanis] = S.same;
      setKite({ L: lou.L, h: lou.h, d: null }, lou.start);
      paint();
      ctx.say(T.hello);
      ctx.afterVoice(() => {
        ctx.say(T.words);
        ctx.afterVoice(() => {
          goals(0);
          ctx.say(T.lou);
          const near = (want) => (a) => Math.abs(altimeter(st.kite.L, a) - want) < 0.05;
          turn(
            T.turnQ(lou.h),
            near(lou.h),
            (a) => T.kiteOff(a, altimeter(st.kite.L, a), lou.h),
            () => {
              st.formula = `$\\dfrac{${lou.h}}{${lou.L}} = 0{,}5$`;
              ctx.say(T.louOk, 'good');
              ctx.afterVoice(() => {
                st.people = ['Lou', 'Yanis'];
                setKite({ L: yanis.L, h: yanis.h, d: null }, yanis.start);
                st.ghosts = [{ a: lou.a, label: 'Lou' }];
                paint();
                ctx.say(T.yanis);
                turn(
                  T.turnQ(yanis.h),
                  near(yanis.h),
                  (a) => T.kiteOff(a, altimeter(st.kite.L, a), yanis.h),
                  () => {
                    st.formula = `$\\dfrac{${lou.h}}{${lou.L}} = \\dfrac{${yanis.h}}{${yanis.L}} = 0{,}5$`;
                    ctx.say(T.yanisOk, 'good');
                    ctx.afterVoice(() => {
                      setKite({ L: S.tries.L, h: S.tries.h, d: null }, lou.a);
                      st.formula = '';
                      paint();
                      ctx.say(T.lou45);
                      const [a1, a2] = S.tries.angles;
                      turn(
                        T.angleQ(a1),
                        (a) => a === a1,
                        (a) => T.angleOff(a, a1),
                        () => {
                          ctx.say(T.at45);
                          ctx.afterVoice(() => {
                            turn(
                              T.angleQ(a2),
                              (a) => a === a2,
                              (a) => T.angleOff(a, a2),
                              () => {
                                ctx.say(T.at60, 'good');
                                goals(1);
                                ctx.afterVoice(next, 900);
                              },
                            );
                          }, 300);
                        },
                      );
                    }, 600);
                  },
                );
              }, 600);
            },
          );
        }, 300);
      }, 300);
    };

    // ── VIVRE 2: three kites, the calculator's arc keys ──
    const live2 = (next) => {
      st.people = ['Lou', 'Yanis'];
      ctx.say(T.yanisKey);
      const intro = [T.kite1, T.kite2, T.kite3];
      let i = 0;
      const one = () => {
        if (i >= S.kites.length) {
          goals(2);
          next();
          return;
        }
        const k = S.kites[i];
        setKite(k, 0);
        st.formula = '';
        paint();
        ctx.say(intro[i]);
        ctx.afterVoice(
          () =>
            solve(k, T.okKite[i], () => {
              i += 1;
              one();
            }),
          200,
        );
      };
      ctx.afterVoice(one, 300);
    };

    // ── DIRE ──
    const dire = (next) => {
      sh.goals(null);
      const [lou, yanis] = S.same;
      setKite({ L: yanis.L, h: yanis.h, d: null }, yanis.a);
      st.ghosts = [{ a: lou.a, label: 'Lou' }];
      st.formula = `$\\dfrac{${lou.h}}{${lou.L}} = \\dfrac{${yanis.h}}{${yanis.L}} = 0{,}5$`;
      paint();
      askChoice(ctx, sh, { q: T.dire1Q, id: 'cv-dire1', list: S.dire1, key: KEY, form: 'explain' }, () => {
        ctx.say(T.named1, 'good');
        ctx.afterVoice(() => {
          st.formula = '$\\sin^{-1}(0{,}5) = 30^\\circ$';
          paint();
          askChoice(ctx, sh, { q: T.dire2Q, id: 'cv-dire2', list: S.dire2, key: KEY, form: 'explain' }, () => {
            ctx.say(T.named2, 'good');
            ctx.afterVoice(next, 700);
          });
        }, 500);
      });
    };

    // ── PRÉVOIR: the angle typed; HIS angle flown, then the calculator's; a new kite after a miss ──
    const predict = (next) => {
      let k = 0;
      const deal = () => {
        const c = S.predict[k % S.predict.length];
        setKite(c, 0);
        st.formula = '';
        paint();
        const exact = angleOfKite(c);
        const right = Math.round(exact);
        const show = () => {
          const q = quotientOf(c);
          st.ghosts = [{ a: st.a, label: 'ton angle' }];
          st.screen = [`${keyText(lineOf(c))}(${txtN(q, 6)})`, display(exact)];
          st.formula = `$${keyTex(lineOf(c))}\\left(${texN(q, 6)}\\right) = ${displayTex(exact)}$`;
          flyTo(exact);
        };
        askNumber(
          ctx,
          sh,
          {
            q: T.predictQ(c),
            small: T.predictSmall,
            id: `cv-pred-${k}`,
            unit: '°',
            key: KEY,
            form: 'predict',
            ev: [KEY, right],
            judge: (v) => {
              const [ins, reads, want] = readingOf(c, v);
              flyTo(v, () => ctx.later(show, 700));
              if (v === right) {
                ctx.later(() => ctx.afterVoice(why, 900), 1600);
                return true;
              }
              ctx.later(
                () =>
                  ctx.afterVoice(() => {
                    k += 1;
                    deal();
                  }, 1600),
                1600,
              );
              return {
                say: T.predNo(v, ins === 'alt' ? 'l’altimètre' : 'le décamètre', reads, want),
                next: true,
                family: Math.abs(v - quotientOf(c) * 90) < 1 ? 'proportion' : undefined,
              };
            },
          },
          () => ctx.say(T.predOk, 'good'),
        );
      };
      const why = () =>
        askChoice(ctx, sh, { q: T.whyQ, id: 'cv-why', list: S.why, key: KEY, form: 'explain' }, () => {
          ctx.say(T.whyOk, 'good');
          ctx.afterVoice(next, 700);
        });
      ctx.say(T.predict);
      ctx.afterVoice(deal, 300);
    };

    // ── VARIER: two sines on 20 m lines ──
    const double = (next) => {
      const [s1, s2] = S.double.sines;
      const L = S.double.L;
      setKite({ L, h: L * s1, d: null }, 0);
      st.formula = `$\\sin \\alpha_1 = ${texN(s1)} \\quad \\sin \\alpha_2 = ${texN(s2)}$`;
      paint();
      ctx.say(T.double);
      ctx.afterVoice(
        () =>
          askChoice(ctx, sh, { q: T.doubleQ, id: 'cv-double', list: S.doubleList, key: KEY, form: 'decide' }, () => {
            const a1 = calc('asin', s1).v;
            const a2 = calc('asin', s2).v;
            flyTo(a1, () => {
              st.ghosts = [{ a: a1, label: `${txtN(a1, 1)}°` }];
              st.kite = { L, h: L * s2, d: null };
              flyTo(a2, () => {
                ctx.say(T.doubleOk, 'good');
                ctx.afterVoice(next, 900);
              });
            });
          }),
        300,
      );
    };

    // ── VARIER: Tom's calculator in RAD ──
    const radian = (next) => {
      const k = { L: S.radian.L, h: S.radian.h, d: null };
      const q = k.h / k.L;
      setKite(k, 0);
      st.people = ['Lou', 'Tom'];
      st.mode = 'rad';
      const v = calc('asin', q, 'rad').v;
      st.a = v;
      st.screen = [`sin⁻¹(${txtN(q)})`, display(v)];
      st.formula = `$\\sin^{-1}(${texN(q)}) = ${displayTex(v)}$`;
      paint();
      ctx.say(T.radian);
      ctx.afterVoice(() => {
        st.keys = [...KEYS, 'mode'];
        showGesture(ctx, sh, T.radianQ, T.radianHow);
        paint();
        let missed = false;
        st.onKey = (key) => {
          if (key !== 'mode') {
            if (!missed) ctx.learn.miss('radian', {});
            missed = true;
            ctx.sfx.bad();
            ctx.say(T.radStill, 'bad');
            return;
          }
          st.mode = 'deg';
          st.keys = [];
          st.onKey = null;
          const a = calc('asin', q).v;
          st.screen = [`sin⁻¹(${txtN(q)})`, display(a)];
          st.formula = `$\\sin^{-1}(${texN(q)}) = ${displayTex(a)}$`;
          paint();
          if (!missed) ctx.learn.ok(KEY, 'decide');
          flyTo(a, () => {
            ctx.say(T.radOk, 'good');
            ctx.afterVoice(next, 900);
          });
        };
      }, 300);
    };

    // ── VARIER: Tom's « Erreur » — the quotient reversed ──
    const tom = (next) => {
      const k = { L: S.radian.L, h: S.radian.h, d: null };
      setKite(k, 0);
      F.num = 'L';
      F.den = 'h';
      st.screen = [`sin⁻¹(${txtN(k.L)} ÷ ${txtN(k.h)})`, 'Erreur'];
      st.formula = '';
      paint();
      ctx.say(T.tom);
      ctx.afterVoice(
        () =>
          askChoice(ctx, sh, { q: T.tomQ, id: 'cv-tom', list: S.tomList, key: KEY, form: 'decide' }, () => {
            ctx.say(T.tomOk, 'good');
            ctx.afterVoice(() => {
              F.live = true;
              showGesture(ctx, sh, T.tomFixQ, T.fracHow);
              paint();
              st.onFrac = () => {
                if (!fr.full()) {
                  st.screen = ['', '0'];
                  paint();
                  return;
                }
                const [n, d] = [fr.value('num'), fr.value('den')];
                const r = calc('asin', n / d);
                st.screen = [`sin⁻¹(${txtN(n)} ÷ ${txtN(d)})`, r.err ? 'Erreur' : display(r.v)];
                paint();
                if (r.err) {
                  ctx.sfx.bad();
                  ctx.say(T.error, 'bad');
                  return;
                }
                F.live = false;
                st.onFrac = null;
                st.formula = `$\\sin^{-1}\\left(\\dfrac{${texN(n)}}{${texN(d)}}\\right) = ${displayTex(r.v)}$`;
                paint();
                flyTo(r.v, () => {
                  ctx.say(T.tomFixed, 'good');
                  ctx.afterVoice(next, 900);
                });
              };
            }, 400);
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
    beats([live1, live2, dire, predict, double, radian, tom, ecrire]).start();
  },
};
