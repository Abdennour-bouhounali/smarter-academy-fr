/**
 * « La place aux jets d’eau » — place 2, « Les arches » (P2: solve (ax + b)(cx + d) = 0). The whole square seen from
 * the side, to scale (50 px per metre both ways): the ruler of brass discs from −8 to 8, Mme Rocher's box with the
 * program, Zéro with two floor lamps. VIVRE: with the probe he drags Zéro along the ruler (the pole rises to the height
 * the water will pass at: the two factors and their product, live) and lays two lamps; « Ouvrir l’eau »: the arch rises
 * from the floor; then WITHOUT the probe (lamps carried from the basket; a wrong lamp: the water runs, a new program).
 * DIRE (why −4; how many feet). PRÉVOIR (a coefficient: by eye, then typed — the lamps fly to HIS values, the water
 * runs, a new program). VARIER: the reverse (feet given, the program typed, HIS arch drawn), Hugo's « h = 5 », Hugo's
 * copied sign (his lamp carried to its disc). ÉCRIRE, the window `resoudre`.
 */
import {
  LAT,
  RX,
  RY,
  archSvg,
  basketSvg,
  boxSvg,
  factorTex,
  feetOf,
  fx,
  hAt,
  lampSvg,
  personSvg,
  poleSvg,
  productTex,
  rulerSvg,
  same,
  snapX,
  squareSvg,
  tn,
  valueOf,
  zeroSvg,
} from '../field';
import { askChoice, askEstimate, askNumbers, beats, clearVerdict, dock, onDrag, scene } from './common';

/** The ruler's floor band where a lamp lands (a drop elsewhere sends it back to the basket). */
const onRuler = ([px, py]) =>
  py > LAT.floor - 90 && py < LAT.cut + 10 && px > RX(LAT.min) - 30 && px < RX(LAT.max) + 30;
const atFoot = (f, x) => x !== null && Math.abs(hAt(f, x)) < 1e-9;

export default {
  enter(ctx) {
    const T = ctx.story.talk.arche;
    const S = ctx.place.set;
    const A = S.arch;
    const sc = scene(ctx, { id: ctx.place.id, art: squareSvg(), ground: '#f2ead9' });
    const { sh } = sc;
    const st = {
      f: A.one,
      lamps: [null, null], // each lamp's disc, or null (in the basket)
      zx: 5, // Zéro on the ruler
      probe: false, // the probe's pole and readout
      walk: false, // Zéro answers the hand
      carry: false, // the lamps answer the hand
      only: null, // the one lamp that moves (Hugo's), or null: both
      run: false, // the water is open
      mark: null, // a height marked across the sky (Hugo's 5 m)
      hugo: false,
      held: null, // { i, at } a lamp in his hand
      rise: false, // the water is rising (drawn once, never again at each paint)
    };
    sh.view.wjState = () => ({
      f: productTex(st.f),
      lamps: [...st.lamps],
      zx: st.zx,
      run: st.run,
      probe: st.probe,
      carry: st.carry,
      lit: st.lamps.filter((x) => st.run && atFoot(st.f, x)).length,
    });

    const paint = () => {
      const feet = feetOf(st.f);
      let things = boxSvg(16, 50, 250, 130);
      things += personSvg(52, 708, 'Mme Rocher', { s: 0.7 });
      if (st.mark !== null)
        things += `<path d="M${RX(LAT.min)} ${RY(st.mark)}H${RX(LAT.max)}" class="wj-mark"/><text x="${RX(LAT.max) - 4}" y="${RY(st.mark) - 8}" text-anchor="end" class="wj-num">${tn(st.mark)} m</text>`;
      things += archSvg((x) => hAt(st.f, x), feet, {
        run: st.run,
        under: st.run || st.probe,
        cls: st.rise ? 'is-rising' : '',
      });
      things += rulerSvg();
      if (st.probe) things += poleSvg(st.zx, hAt(st.f, st.zx));
      const inBasket = st.lamps.filter((x) => x === null).length - (st.held ? 1 : 0);
      if (!st.hugo) things += basketSvg(Math.max(0, inBasket));
      if (st.hugo) things += personSvg(930, 708, 'Hugo', { s: 0.7 });
      sc.set('things', things);
      // Zéro on the ruler with the probe, or beside the basket
      const zpx = st.probe ? RX(st.zx) : 838;
      sc.set(
        'front',
        zeroSvg(zpx, 652, 0.82, st.walk ? '<rect x="-40" y="-140" width="80" height="150" fill="transparent"/>' : ''),
      );
      let pieces = '';
      st.lamps.forEach((x, i) => {
        if (x === null || st.held?.i === i) return;
        const hot = st.carry && (st.only === null || st.only === i);
        pieces += lampSvg(RX(x), LAT.floor - 2, {
          lit: st.run && atFoot(st.f, x),
          id: hot || st.probe ? `lamp-${i}` : '',
        });
      });
      sc.set('pieces', pieces);
      sc.set('drag', st.held ? lampSvg(st.held.at[0], st.held.at[1], { cls: 'is-held' }) : '');
      sc.plate('formula', `$h = ${productTex(st.f)}$`, 480, 26, 'wj-formula');
      if (st.probe) {
        const [F1, F2] = st.f;
        const p = valueOf(F1, st.zx);
        const q = valueOf(F2, st.zx);
        sc.plate(
          'probe',
          `$x = ${tn(st.zx)}$<br>$${factorTex(F1)} = ${tn(p)}$ ; $${factorTex(F2)} = ${tn(q)}$<br>$h = ${tn(p)} \\times ${q < 0 ? `(${tn(q)})` : tn(q)} = ${tn(p * q)}$`,
          141,
          115,
          'wj-probe',
        );
      } else sc.plate('probe', st.hugo ? 'le carnet de Hugo' : 'Arche du boîtier', 141, 76, 'wj-boxname');
    };

    // ── the hand: Zéro dragged along the ruler (or a press on the ruler); a lamp carried; a lamp taken back ──
    let onLamps = null;
    onDrag(ctx, sh, {
      grab: (e) => {
        const lamp = e.target.closest?.('[data-wj-lamp]');
        if (lamp) {
          const id = lamp.getAttribute('data-wj-lamp');
          if (id.startsWith('basket')) {
            const i = st.lamps.indexOf(null);
            return st.carry && i >= 0 && st.only === null ? `lamp-${i}` : null;
          }
          return st.carry || st.probe ? id : null;
        }
        if (st.walk) {
          const [, py] = sh.toSvg(e);
          if (e.target.closest?.('[data-wj-zero]') || py > LAT.floor - 40) return 'zero';
        }
        return null;
      },
      move: (id, at, moved) => {
        if (id === 'zero') {
          st.zx = snapX(at[0]);
          st.run = false;
          paint();
          return;
        }
        if (!moved || !st.carry) return;
        const i = Number(id.split('-')[1]);
        st.held = { i, at };
        st.run = false;
        paint();
      },
      drop: (id, at, moved) => {
        if (id === 'zero') return;
        const i = Number(id.split('-')[1]);
        clearVerdict(ctx);
        st.held = null;
        if (!moved) {
          // a click on a lamp laid on the ruler takes it back (not Hugo's other one)
          if (st.lamps[i] !== null && st.only === null) {
            st.lamps[i] = null;
            st.run = false;
            ctx.sfx.tap?.();
          }
        } else if (onRuler(at)) {
          st.lamps[i] = snapX(at[0]);
          ctx.sfx.tap?.();
        } else if (st.only === null) st.lamps[i] = null;
        paint();
        onLamps?.();
      },
    });

    /** The water runs: the arch rises, then `then()` (the lamps lit at the feet). */
    const runWater = (then) => {
      st.run = true;
      st.rise = true;
      paint();
      ctx.sfx.whoosh?.();
      ctx.later(() => {
        st.rise = false;
        then();
      }, 1300);
    };
    const goals = (k) =>
      sh.goals(
        [
          { text: T.goalProbe, done: k > 0 },
          { text: T.goalBlind, done: k > 1 },
        ],
        'Les arches',
      );
    /** The first of his lamps not at a foot, or null. */
    const wrongLamp = () => st.lamps.find((x) => !atFoot(st.f, x)) ?? null;
    const bothFeet = () => st.lamps.every((x) => atFoot(st.f, x)) && !same(st.lamps[0], st.lamps[1]);

    // ── VIVRE 1: the probe ──
    const probe = (next) => {
      sh.goals(null);
      ctx.say(T.hello);
      ctx.afterVoice(() => {
        goals(0);
        Object.assign(st, { probe: true, walk: true, carry: false });
        paint();
        ctx.say(T.probe);
        const lamp = ctx.button(T.lampBtn, 'ar-lamp');
        const open = ctx.button(T.openBtn, 'ar-open', 'k2-btn--go');
        const ready = () => {
          open.disabled = st.lamps.includes(null);
        };
        onLamps = ready;
        dock(ctx, sh, T.probeQ, T.probeHow, lamp, open);
        ready();
        lamp.onclick = () => {
          ctx.touch?.();
          clearVerdict(ctx);
          const i = st.lamps.indexOf(null);
          if (i < 0) {
            ctx.say(T.twoLamps, 'bad');
            return;
          }
          st.lamps[i] = st.zx;
          st.run = false;
          ctx.sfx.tap?.();
          paint();
          ready();
        };
        open.onclick = () => {
          ctx.touch?.();
          clearVerdict(ctx);
          if (st.lamps.includes(null)) return;
          open.disabled = true;
          runWater(() => {
            ready();
            if (bothFeet()) {
              lamp.disabled = true;
              open.disabled = true;
              onLamps = null;
              Object.assign(st, { walk: false });
              goals(1);
              ctx.learn.ok('resoudre', 'choose');
              ctx.sfx.good();
              ctx.say(T.probeOk, 'good');
              ctx.afterVoice(next, 800);
              return;
            }
            const x = wrongLamp();
            ctx.sfx.bad();
            ctx.say(T.dry(x, hAt(st.f, x)), 'bad');
          });
        };
      }, 300);
    };

    // ── VIVRE 2: without the probe — the lamps first, the water after; a miss: a new program ──
    const blind = (next) => {
      const programs = [A.two, A.twoB];
      let k = 0;
      Object.assign(st, { probe: false, walk: false, carry: true, run: false, lamps: [null, null], f: programs[0] });
      paint();
      ctx.say(T.blind);
      const open = ctx.button(T.openBtn, 'ar-open2', 'k2-btn--go');
      const ready = () => {
        open.disabled = st.lamps.includes(null);
      };
      onLamps = ready;
      dock(ctx, sh, T.blindQ, T.blindHow, open);
      ready();
      let tries = 0;
      open.onclick = () => {
        ctx.touch?.();
        clearVerdict(ctx);
        if (st.lamps.includes(null)) return;
        open.disabled = true;
        st.carry = false;
        tries += 1;
        if (tries === 1)
          feetOf(st.f).forEach((x, i) => ctx.evidence(true, 'resoudre', x, [...st.lamps].sort((p, q) => p - q)[i]));
        runWater(() => {
          if (bothFeet()) {
            onLamps = null;
            goals(2);
            if (tries === 1) ctx.learn.ok('resoudre', 'predict');
            ctx.sfx.good();
            ctx.say(T.blindOk(factorTex(st.f[0]), factorTex(st.f[1])), 'good');
            ctx.afterVoice(next, 900);
            return;
          }
          const x = wrongLamp();
          const p = valueOf(st.f[0], x);
          const q = valueOf(st.f[1], x);
          const copied = feetOf(st.f).some((r) => same(r, -x) && !same(r, x));
          ctx.sfx.bad();
          if (copied) ctx.learn.miss('signe', {});
          ctx.say(T.blindNo(x, p, q, p * q), 'bad');
          ctx.afterVoice(() => {
            k += 1;
            Object.assign(st, { f: programs[k % programs.length], lamps: [null, null], run: false, carry: true });
            paint();
            ready();
            ctx.say(T.newArch);
          }, 1400);
        });
      };
    };

    // ── DIRE ──
    const dire = (next) => {
      sh.goals(null);
      Object.assign(st, { f: A.two, lamps: feetOf(A.two), run: true, carry: false });
      paint();
      ctx.say(T.dire1);
      askChoice(ctx, sh, { q: T.dire1Q, id: 'ar-dire1', list: S.dire1, key: 'resoudre', form: 'explain' }, () => {
        ctx.say(T.dire1Ok, 'good');
        ctx.afterVoice(() => {
          ctx.say(T.dire2);
          askChoice(ctx, sh, { q: T.dire2Q, id: 'ar-dire2', list: S.dire2, key: 'resoudre', form: 'explain' }, () => {
            ctx.say(T.dire2Ok, 'good');
            ctx.afterVoice(next, 700);
          });
        }, 500);
      });
    };

    // ── PRÉVOIR: a coefficient — by eye, then typed; the lamps fly to HIS values; a new program after ──
    const predict = (next) => {
      Object.assign(st, { f: A.three, lamps: [null, null], run: false, carry: false });
      paint();
      ctx.say(T.predict);
      ctx.afterVoice(() => {
        askEstimate(ctx, sh, { q: T.eyeQ, choices: S.eye, id: 'ar-eye' }, (pick) => {
          const cases = [{ f: A.three, ask: 'both', first: true }, ...A.more];
          let k = 0;
          const deal = () => {
            if (k >= cases.length) {
              next();
              return;
            }
            const c = cases[k];
            const feet = feetOf(c.f);
            Object.assign(st, { f: c.f, lamps: [null, null], run: false });
            paint();
            const label = productTex(c.f);
            const two = c.ask === 'both';
            const want = c.ask === 'small' ? [feet[0]] : c.ask === 'great' ? [feet[1]] : feet;
            const after = (ok) => {
              k += 1;
              // the verdict on HIS lamps is heard to its end before the question « why »
              if (c.first)
                ctx.afterVoice(
                  () => {
                    ctx.say(T.whyQ);
                    askChoice(
                      ctx,
                      sh,
                      { q: T.whyQ, id: 'ar-why', list: S.why, key: 'resoudre', form: 'explain' },
                      () => {
                        ctx.say(T.whyOk, 'good');
                        ctx.afterVoice(deal, 600);
                      },
                    );
                  },
                  ok ? 600 : 1200,
                );
              else ctx.afterVoice(deal, ok ? 600 : 300);
            };
            askNumbers(
              ctx,
              sh,
              {
                q: two ? T.feetQ(label) : c.ask === 'small' ? T.feetSmaller(label) : T.feetGreater(label),
                small: T.feetSmall,
                id: `ar-pred${k}`,
                fields: two ? [{ before: '$x =$' }, { before: '$x =$' }] : [{ before: '$x =$' }],
                key: 'resoudre',
                form: 'predict',
                ev: ['resoudre', want, 'set'],
                judge: (vs) => {
                  if (vs.some((v) => v < LAT.min || v > LAT.max)) return { say: T.range };
                  st.lamps = two ? [...vs] : [vs[0], null];
                  const sorted = [...vs].sort((p, q) => p - q);
                  const ok = two ? same(sorted[0], feet[0]) && same(sorted[1], feet[1]) : same(vs[0], want[0]);
                  runWater(() => {
                    if (ok) return;
                    const x = vs.find((v) => !atFoot(c.f, v)) ?? vs[0];
                    ctx.say(T.predMiss(x, hAt(c.f, x)), 'bad');
                    after(false);
                  });
                  if (ok) return true;
                  const x = vs.find((v) => !atFoot(c.f, v)) ?? vs[0];
                  const fam = feet.some((r) => same(r, -x))
                    ? 'signe'
                    : c.f.some(([a, b]) => same(-b, x) && a !== 1 && a !== -1)
                      ? 'coef'
                      : two
                        ? null
                        : 'un-seul';
                  return { next: true, family: fam };
                },
              },
              () => {
                ctx.later(() => {
                  if (c.first) ctx.say(`${T.eyeSaid(pick)} ${T.predOk}`, 'good');
                  else ctx.say(T.predOk, 'good');
                  after(true);
                }, 1400);
              },
            );
          };
          deal();
        });
      }, 300);
    };

    // ── VARIER: the reverse — the feet given, the program typed, HIS arch drawn ──
    const reverse = (next) => {
      Object.assign(st, { lamps: [...A.reverse.feet], run: false, f: [fx(1, 0), fx(-1, 0, 'n')] });
      paint();
      sc.plate('formula', '$h = (x + \\square )(\\square  - x)$', 480, 26, 'wj-formula');
      ctx.say(T.reverse);
      ctx.afterVoice(() => {
        askNumbers(
          ctx,
          sh,
          {
            q: T.reverseQ,
            id: 'ar-rev',
            go: T.reverseBtn,
            fields: [
              { before: '$h = (x +$', unit: '$)$' },
              { before: '$($', unit: '$- x)$' },
            ],
            key: 'resoudre',
            form: 'vary',
            judge: ([p, q]) => {
              st.f = [fx(1, p), fx(-1, q, 'n')];
              st.run = true;
              paint();
              if (p === A.reverse.right[0] && q === A.reverse.right[1]) return true;
              if (!same(-p, A.reverse.feet[0]))
                return { say: T.reverseNoA(p), family: same(p, -A.reverse.right[0]) ? 'signe' : null };
              return { say: T.reverseNoB(q) };
            },
          },
          () => {
            ctx.say(T.reverseOk, 'good');
            ctx.afterVoice(next, 900);
          },
        );
      }, 300);
    };

    // ── VARIER: Hugo's « h = 5 »: the rule only holds for a product equal to 0 ──
    const trap = (next) => {
      Object.assign(st, { f: A.one, lamps: [...A.trap.lamps], run: false, mark: A.trap.level, hugo: true });
      paint();
      ctx.say(T.trap);
      ctx.afterVoice(() => {
        runWater(() => {
          ctx.say(T.trapQ);
          askChoice(ctx, sh, { q: T.trapQ, id: 'ar-trap', list: S.trap, key: 'resoudre', form: 'decide' }, () => {
            ctx.say(T.trapOk, 'good');
            ctx.afterVoice(() => {
              st.mark = null;
              next();
            }, 800);
          });
        });
      }, 300);
    };

    // ── VARIER: Hugo's copied sign — his lamp carried to its disc, the water checks it ──
    const mate = (next) => {
      Object.assign(st, { f: A.mate.f, lamps: [...A.mate.hugo], run: false, carry: false, hugo: true });
      paint();
      ctx.say(T.mate);
      askChoice(ctx, sh, { q: T.mateQ, id: 'ar-mate', list: S.mate, key: 'resoudre', form: 'decide' }, () => {
        ctx.say(T.mateFix, 'good');
        Object.assign(st, { carry: true, only: 0 });
        paint();
        dock(ctx, sh, T.mateFixQ);
        onLamps = () => {
          const x = st.lamps[0];
          if (same(x, A.mate.hugo[0])) return;
          if (!atFoot(st.f, x)) {
            ctx.sfx.bad();
            ctx.say(T.mateNo(x, x + 3), 'bad');
            return;
          }
          onLamps = null;
          Object.assign(st, { carry: false, only: null });
          runWater(() => {
            ctx.sfx.good();
            ctx.say(T.mateOk, 'good');
            ctx.afterVoice(() => {
              st.hugo = false;
              paint();
              next();
            }, 800);
          });
        };
      });
    };

    // ── ÉCRIRE ──
    const ecrire = () => {
      sh.setDock();
      ctx.say(T.copy);
      ctx.copyAfterVoice(sh.view, S.copy, (firstTry) => {
        if (firstTry) ctx.learn.ok('resoudre', 'write');
        ctx.windowOf('resoudre', () => ctx.finish());
      });
    };

    paint();
    beats([probe, blind, dire, predict, reverse, trap, mate, ecrire]).start();
  },
};
