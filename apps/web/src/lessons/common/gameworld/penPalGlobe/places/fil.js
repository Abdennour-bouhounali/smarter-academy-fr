/**
 * « Le globe des correspondants » — place 1, « Le fil tendu » (P1: a great circle of a sphere). The CDI: Mme
 * Kervella's « globe muet » (R = 20 cm), its drawn circles — the equator, « le méridien du tableau », the parallels at
 * 60° N and 60° S —, two pins on the 60° N parallel, a string, Anouk's ribbon, two embroidery hoops on their hook (40 cm
 * and 20 cm across).
 * VIVRE: the string's end carried from the red pin to the blue one — it takes the GREAT circle, measured 17,9 cm; the
 * ribbon along the parallel, 20,9 cm; the string bent if he wants (always longer); the hoops laid on every circle: the
 * big one fits the equator, the meridian, the string, and stands off the parallels; the small one fits the parallels.
 * DIRE (two choices), PRÉVOIR (orange circles: « will the big hoop fit? » then the hoop laid; a miss deals a new
 * circle), VARIER (the reverse — the big hoop turned round the red pin; the trap — « along the parallel »; Basile's
 * « every circle round the globe is as big »), ÉCRIRE (the copy), then the window « grand ».
 */
import {
  CIRCLES1,
  HOOPS,
  PIN_A,
  PIN_B,
  SPHERE1,
  V1,
  arcLen,
  arcPts,
  capC,
  cdiDecor,
  circlePts,
  cross,
  curveSvg,
  dot,
  globeSvg,
  greatC,
  hoopHandSvg,
  hoopHungSvg,
  hoopOn,
  isGreat,
  meridianC,
  padOf,
  parallelArcPts,
  parallelC,
  pinSvg,
  proj,
  round,
  txtN,
  unit,
  unproj,
  vec,
  who,
  zeroSvg,
} from '../field';
import { askChoice, askEstimate, beats, carry, scene, showGesture, slide, tap } from './common';

const A = vec(...PIN_A);
const B = vec(...PIN_B);
const FIL = greatC(A, B);
/** The hoops' radii in sphere radii. */
const HR = { big: HOOPS.big.d / 2 / SPHERE1, small: HOOPS.small.d / 2 / SPHERE1 };
const GROUND = 690;
/** The names of the drawn circles, written beside them (the words of the room, never a window's). */
const NAMES = {
  equateur: 'équateur',
  tableau: 'méridien du tableau',
  n60: 'parallèle 60° N',
  s60: 'parallèle 60° S',
  fil: 'le fil',
};
/** The circle a prediction draws in orange. */
const circleOf = (c) =>
  c.kind === 'parallel'
    ? parallelC(c.lat)
    : c.kind === 'meridian'
      ? meridianC(c.lon)
      : c.kind === 'great'
        ? greatC(vec(...c.A), vec(...c.B))
        : capC(vec(...c.P), c.rho);
/** The great circle through the red pin at the angle `alpha` (degrees). */
const E1 = unit(cross(A, [0, 0, 1]));
const E2 = unit(cross(A, E1));
const turned = (alpha) => {
  const a = (alpha * Math.PI) / 180;
  return { c: [0, 0, 0], n: unit(E1.map((x, i) => x * Math.cos(a) + E2[i] * Math.sin(a))), r: 1 };
};
/** The angle at which the turned hoop also passes through the blue pin. */
const ALPHA_B = round((Math.atan2(-dot(E1, B), dot(E2, B)) * 180) / Math.PI, 6);
const angleGap = (a, b) => Math.abs(((((a - b) % 180) + 270) % 180) - 90);

export default {
  enter(ctx) {
    const T = ctx.story.talk.fil;
    const S = ctx.place.set;
    const KEY = ctx.place.key;
    const sc = scene(ctx, { id: ctx.place.id, art: cdiDecor() });
    const { sh } = sc;
    const st = {
      view: 'globe',
      string: 'free', // 'free' | 'taut' | 'gone'
      stringLive: false,
      measured: null, // the string's length shown
      ribbon: false,
      ribboned: null,
      ribbonLive: false,
      tapString: false,
      bend: null, // the middle's latitude while bent
      bendLive: false,
      circles: ['equateur', 'tableau', 'n60', 's60'],
      fits: {}, // circle id → the hoop that fits it
      last: null, // the last hoop laid that did not fit: { circle, fit }
      hoopsLive: [], // the hoops that may be carried
      targets: [], // the circles a hoop may be laid on
      orange: null, // the circle of a prediction
      alpha: null, // the turned hoop's angle
      marks: [],
      turnLive: false,
      who: 'Mme Kervella',
      formula: '',
      onDrop: null,
    };
    // what the walk reads (apps/web/e2e/pen-pal-globe.mjs)
    sh.view.gbState = () => ({
      view: st.view,
      string: st.string,
      stringLive: st.stringLive,
      tapString: st.tapString,
      ribbonLive: st.ribbonLive,
      bendLive: st.bendLive,
      measured: st.measured,
      ribboned: st.ribboned,
      bend: st.bend,
      fits: { ...st.fits },
      hoopsLive: [...st.hoopsLive],
      targets: [...st.targets],
      orange: st.orange?.id ?? null,
      alpha: st.alpha,
      alphaB: ALPHA_B,
      marks: st.marks.length,
      turnLive: st.turnLive,
      snap: Boolean(st.snapB),
      pads: Object.fromEntries(st.targets.map((id) => [id, padOf(circle(id), V1)])),
      pinA: [proj(A, V1).x, proj(A, V1).y],
      pinB: [proj(B, V1).x, proj(B, V1).y],
    });
    /** Where a circle's name is written: a parallel at its left end, outside it; the board's meridian low on its left. */
    const labelAt = (id) => {
      if (id === 'n60' || id === 's60') {
        const q = proj(vec(id === 'n60' ? 60 : -60, V1.lon0 - 90), V1);
        return [round(q.x - 10, 2), round(q.y + 5, 2), 'end'];
      }
      if (id === 'tableau') {
        const q = proj(vec(-30, 0), V1);
        return [round(q.x - 12, 2), round(q.y + 5, 2), 'end'];
      }
      const [x, y] = padOf(circle(id), V1);
      return [x, y + 26, 'middle'];
    };
    const circle = (id) => (id === 'fil' ? FIL : id === 'orange' ? circleOf(st.orange) : CIRCLES1[id]);

    const paint = () => {
      let things = globeSvg(V1, { land: false });
      for (const id of st.circles) {
        const fit = st.fits[id];
        things += curveSvg(circlePts(circle(id), 240), V1, `gb-circle${fit ? ` is-fit is-${fit}` : ''}`);
        if (id !== 'fil' || st.string === 'taut') {
          const [x, y, anchor] = labelAt(id);
          things += `<text class="gb-caption gb-caption--small" x="${x}" y="${y}" text-anchor="${anchor}">${NAMES[id]}</text>`;
        }
      }
      if (st.orange) things += curveSvg(circlePts(circle('orange'), 240), V1, 'gb-circle gb-circle--his');
      // a thin thing tapped gets a wide band of its own to catch the finger (gb-hit, invisible)
      if (st.ribbon) {
        things += curveSvg(parallelArcPts(60, 0, 120), V1, 'gb-ribbon');
        if (st.ribbonLive) things += curveSvg(parallelArcPts(60, 0, 120), V1, 'gb-hit', ' data-gb-ribbon="1"');
      }
      if (st.string === 'taut' && st.bend === null) {
        things += curveSvg(arcPts(A, B), V1, 'gb-string');
        if (st.tapString) things += curveSvg(arcPts(A, B), V1, 'gb-hit', ' data-gb-string="1"');
      }
      if (st.bend !== null) {
        const M = vec(st.bend, 60);
        things += curveSvg([...arcPts(A, M), ...arcPts(M, B)], V1, 'gb-string is-bent');
      }
      if (st.bendLive) {
        const m = proj(vec(st.bend ?? topLat, 60), V1);
        things += `<g data-gb-handle="bend" class="gb-ringgrip" transform="translate(${round(m.x, 2)} ${round(m.y, 2)})"><rect x="-20" y="-20" width="40" height="40" rx="12"/><path d="M0 -12v24M0 -12l-5 6M0 -12l5 6M0 12l-5 -6M0 12l5 -6" class="gb-foot__arrows"/></g>`;
      }
      if (st.last) things += curveSvg(circlePts(st.last.circle, 240), V1, `gb-hoopon is-${st.last.fit}`);
      for (const a of st.marks) things += curveSvg(circlePts(turned(a), 200), V1, 'gb-hoopon is-mark');
      if (st.alpha !== null) {
        const C = turned(st.alpha);
        things += curveSvg(circlePts(C, 240), V1, 'gb-hoopon is-turn');
        const top = circlePts(C, 120)
          .map((p) => proj(p, V1))
          .filter((q) => q.d >= 0)
          .sort((a, b) => a.y - b.y)[0];
        if (top && st.turnLive)
          things += `<g data-gb-handle="turn" class="gb-ringgrip" transform="translate(${round(top.x, 2)} ${round(top.y - 4, 2)})"><rect x="-26" y="-20" width="52" height="40" rx="12"/><path d="M-16 0h32M-16 0l7 -6M-16 0l7 6M16 0l-7 -6M16 0l-7 6" class="gb-foot__arrows"/></g>`;
      }
      things += pinSvg(...PIN_A, V1, { color: '#e0483e' });
      things += pinSvg(...PIN_B, V1, { color: BLUE_PIN });
      things += who(st.who, 110, GROUND) + zeroSvg(210, GROUND, 0.9);
      let pieces = '';
      if (st.string === 'free' && st.stringLive) {
        const q = proj(A, V1);
        pieces += `<g data-gb-piece="string" class="gb-knot is-live"><circle cx="${round(q.x - 16, 2)}" cy="${round(q.y - 34, 2)}" r="13"/></g>`;
      }
      for (const id of ['big', 'small']) pieces += hoopHungSvg(id, { lifted: !st.hoopsLive.includes(id) });
      sc.set('things', things);
      sc.set('pieces', pieces);
      sc.plate('formula', st.formula, 480, 34, 'gb-formula');
      const fitted = Object.keys(st.fits).filter((id) => ['equateur', 'tableau', 'n60', 's60', 'fil'].includes(id));
      sc.plate('count', st.view === 'hoops' ? `cerceaux posés : ${fitted.length} / 5` : '', 480, 690, 'gb-countplate');
    };
    const BLUE_PIN = '#3b6cf6';
    const topLat = round((Math.asin(unit([A[0] + B[0], A[1] + B[1], A[2] + B[2]])[2]) * 180) / Math.PI, 6);
    const goals = (k) =>
      sh.goals(
        [
          { text: T.goalString, done: k > 0 },
          { text: T.goalHoops, done: k > 1 },
        ],
        ctx.place.name,
      );

    // ── the carry: the string's end, the hoops ──
    carry(ctx, sc, {
      piece: (id) => {
        if (id === 'string') {
          if (!st.stringLive || st.string !== 'free') return null;
          const q = proj(A, V1);
          return {
            at: [q.x - 16, q.y - 34],
            svg: (x, y) => `<g class="gb-knot"><circle cx="${round(x, 2)}" cy="${round(y, 2)}" r="13"/></g>`,
          };
        }
        const h = id.replace('hoop-', '');
        if (!st.hoopsLive.includes(h)) return null;
        return { at: [HOOPS[h].x, HOOPS[h].y], svg: (x, y) => hoopHandSvg(h, x, y) };
      },
      copy: (id) => id.startsWith('hoop-'),
      targets: (id) => {
        if (id === 'string') {
          const q = proj(B, V1);
          return [{ id: 'B', c: [q.x, q.y] }];
        }
        return st.targets.map((t) => ({ id: t, c: padOf(circle(t), V1) }));
      },
      drop: (id, slot) => {
        ctx.touch?.();
        if (id === 'string') {
          st.onString?.();
          return true;
        }
        st.onDrop?.(id.replace('hoop-', ''), slot.id);
        return true;
      },
      click: (id) => {
        // a mouse-only student: a click on the piece does the gesture onto its only (or first open) target
        if (id === 'string' && st.stringLive && st.string === 'free') st.onString?.();
        else if (id.startsWith('hoop-') && st.hoopsLive.includes(id.replace('hoop-', '')) && st.targets.length)
          st.onDrop?.(id.replace('hoop-', ''), st.targets.find((t) => !st.fits[t]) ?? st.targets[0]);
      },
      radius: 70,
    });
    tap(ctx, sc, 'string', () => st.tapString && st.onTapString?.());
    tap(ctx, sc, 'ribbon', () => st.ribbonLive && st.onTapRibbon?.());
    slide(ctx, sc, {
      live: (id) => (id === 'bend' && st.bendLive) || (id === 'turn' && st.turnLive),
      zone: (at) => (st.turnLive && Math.hypot(at[0] - V1.cx, at[1] - V1.cy) < V1.R ? 'turn' : null),
      move: (id, at, start) => {
        if (id === 'bend') {
          const ll = unproj(V1.cx, at[1], V1);
          st.bend = round(Math.max(60, Math.min(88, ll ? ll[0] : 88)), 1);
          const M = vec(st.bend, 60);
          st.formula = `$${txtN(round(arcLen(SPHERE1, A, M) + arcLen(SPHERE1, M, B), 1))} \\text{ cm}$`;
          paint();
          return;
        }
        // the hoop turns with his hand: 0,5° a pixel from where he took it
        if (st.turnFrom === undefined || at === start) st.turnFrom = st.alpha;
        const a = st.turnFrom + (at[0] - start[0]) * 0.5;
        // near the blue pin it snaps there EXACTLY (never rounded off it again)
        st.alpha = st.snapB && angleGap(a, ALPHA_B) < 2.5 ? ALPHA_B : round(a, 3);
        paint();
      },
      end: (id) => {
        if (id === 'bend') {
          const M = vec(st.bend, 60);
          const len = round(arcLen(SPHERE1, A, M) + arcLen(SPHERE1, M, B), 1);
          ctx.say(T.bent(txtN(len)));
          // released, the string is taut again
          const from = st.bend;
          for (let i = 1; i <= 10; i += 1)
            ctx.later(() => {
              st.bend = i === 10 ? null : round(from + ((topLat - from) * i) / 10, 3);
              if (i === 10) st.formula = `$${txtN(S.string)} \\text{ cm}$`;
              paint();
            }, i * 40);
          return;
        }
        st.turnFrom = undefined;
        st.onTurnEnd?.();
      },
    });

    // ── the hoops laid: what the world does ──
    const lay = (h, id) => {
      const C = circle(id);
      const r = hoopOn(HR[h], C);
      return r;
    };

    // ── VIVRE 1: the string, the ribbon, the bend ──
    const live1 = (next) => {
      paint();
      ctx.say(T.hello);
      ctx.afterVoice(() => {
        ctx.say(T.words);
        ctx.afterVoice(() => {
          ctx.say(T.tableau);
          ctx.afterVoice(() => {
            goals(0);
            ctx.say(T.pins);
            st.stringLive = true;
            paint();
            showGesture(ctx, sh, T.stringQ, T.stringHow);
            st.onString = () => {
              st.onString = null;
              st.stringLive = false;
              st.string = 'taut';
              st.circles = [...st.circles];
              ctx.sfx.drop?.();
              paint();
              ctx.say(T.taut);
              ctx.afterVoice(() => {
                st.tapString = true;
                paint();
                showGesture(ctx, sh, T.measureQ, T.measureHow);
                st.onTapString = () => {
                  st.tapString = false;
                  st.onTapString = null;
                  ctx.touch?.();
                  ctx.sfx.tap();
                  st.measured = S.string;
                  st.formula = `$${txtN(S.string)} \\text{ cm}$`;
                  paint();
                  ctx.say(T.measured);
                  ctx.afterVoice(() => {
                    st.ribbon = true;
                    paint();
                    ctx.say(T.ribbon);
                    ctx.afterVoice(() => {
                      st.ribbonLive = true;
                      paint();
                      showGesture(ctx, sh, T.ribbonQ, T.ribbonHow);
                      st.onTapRibbon = () => {
                        st.ribbonLive = false;
                        st.onTapRibbon = null;
                        ctx.touch?.();
                        ctx.sfx.tap();
                        st.ribboned = S.ribbon;
                        st.formula = `$${txtN(S.string)} \\text{ cm} < ${txtN(S.ribbon)} \\text{ cm}$`;
                        paint();
                        ctx.say(T.ribboned);
                        ctx.afterVoice(() => {
                          st.bendLive = true;
                          paint();
                          const done = ctx.button(T.bendBtn, 'fi-bend-done', 'k2-btn--go');
                          showGesture(ctx, sh, T.bendQ, T.bendHow);
                          sh.dock.append(done);
                          done.onclick = () => {
                            ctx.touch?.();
                            done.disabled = true;
                            st.bendLive = false;
                            st.bend = null;
                            st.formula = `$${txtN(S.string)} \\text{ cm} < ${txtN(S.ribbon)} \\text{ cm}$`;
                            paint();
                            goals(1);
                            next();
                          };
                        }, 300);
                      };
                    }, 300);
                  }, 300);
                };
              }, 300);
            };
          }, 300);
        }, 300);
      }, 300);
    };

    // ── VIVRE 2: the hoops on every circle ──
    const live2 = (next) => {
      st.view = 'hoops';
      st.ribbon = false;
      st.circles = ['equateur', 'tableau', 'n60', 's60', 'fil'];
      st.targets = [...st.circles];
      st.formula = '';
      paint();
      ctx.say(T.hoops);
      ctx.afterVoice(() => {
        st.hoopsLive = ['big', 'small'];
        paint();
        showGesture(ctx, sh, T.hoopsQ, T.hoopsHow);
      }, 300);
      st.onDrop = (h, id) => {
        if (st.fits[id]) {
          ctx.say(T.already);
          return;
        }
        const r = lay(h, id);
        if (r.fit === 'fits') {
          st.fits[id] = h;
          st.last = null;
          ctx.sfx.good();
          ctx.say(h === 'big' ? T.bigFit : T.smallFit, 'good');
        } else {
          st.last = { circle: r.circle, fit: r.fit };
          ctx.sfx.bad();
          ctx.say(r.fit === 'off' ? T.bigOff : T.smallNo, 'bad');
        }
        paint();
        if (st.circles.every((c) => st.fits[c])) {
          st.onDrop = null;
          st.hoopsLive = [];
          st.targets = [];
          st.last = null;
          paint();
          ctx.afterVoice(() => {
            ctx.say(T.hoopsDone, 'good');
            ctx.afterVoice(() => {
              ctx.say(T.hoopsDone2);
              ctx.afterVoice(() => {
                goals(2);
                next();
              }, 500);
            }, 300);
          }, 400);
        }
      };
    };

    // ── DIRE ──
    const dire = (next) => {
      sh.goals(null);
      askChoice(ctx, sh, { q: T.dire1Q, id: 'fi-dire1', list: S.dire1, key: KEY, form: 'explain' }, () => {
        ctx.say(T.named1, 'good');
        ctx.afterVoice(() => {
          st.view = 'globe';
          st.fits = {};
          st.circles = ['n60', 'fil'];
          st.ribbon = true;
          paint();
          askChoice(ctx, sh, { q: T.dire2Q, id: 'fi-dire2', list: S.dire2, key: KEY, form: 'explain' }, () => {
            ctx.say(T.named2, 'good');
            ctx.afterVoice(next, 700);
          });
        }, 500);
      });
    };

    // ── PRÉVOIR: an orange circle; « will the big hoop fit? »; the hoop laid; a miss deals a new circle ──
    const predict = (next) => {
      let k = 0;
      st.view = 'predict';
      st.ribbon = false;
      st.string = 'gone';
      st.circles = [];
      st.fits = {};
      const deal = () => {
        const c = S.predict[k % S.predict.length];
        st.orange = c;
        st.last = null;
        st.targets = [];
        st.hoopsLive = [];
        st.formula = '';
        paint();
        askEstimate(ctx, sh, { q: T.estimateQ, choices: ctx.shuffle(T.estimate), id: `fi-est-${k}` }, (pick) => {
          const said = pick === 'oui';
          ctx.evidence(true, KEY, c.great ? 1 : 2, said ? 1 : 2);
          st.targets = ['orange'];
          st.hoopsLive = ['big'];
          paint();
          showGesture(ctx, sh, T.layQ, T.layHow);
          st.onDrop = (h) => {
            st.onDrop = null;
            st.hoopsLive = [];
            st.targets = [];
            const r = lay(h, 'orange');
            const fits = r.fit === 'fits';
            if (fits) st.fits.orange = 'big';
            else st.last = { circle: r.circle, fit: r.fit };
            paint();
            if (fits === said) {
              ctx.sfx.good();
              ctx.learn.ok(KEY, 'predict');
              ctx.say(T.predOk, 'good');
              ctx.afterVoice(why, 500);
              return;
            }
            ctx.sfx.bad();
            ctx.learn.miss(fits ? 'parallele-court' : 'petit-cercle', {});
            ctx.say(fits ? T.predNoFit : T.predNoOff, 'bad');
            ctx.afterVoice(() => {
              k += 1;
              delete st.fits.orange;
              deal();
            }, 1200);
          };
        });
      };
      const why = () =>
        askChoice(ctx, sh, { q: T.whyQ, id: 'fi-why', list: S.why, key: KEY, form: 'explain' }, () => {
          ctx.say(T.whyOk, 'good');
          ctx.afterVoice(next, 700);
        });
      ctx.say(T.predict);
      ctx.afterVoice(deal, 300);
    };

    // ── VARIER: the reverse — the big hoop turned round the red pin ──
    const reverse = (next) => {
      st.view = 'turn';
      st.orange = null;
      st.fits = {};
      st.last = null;
      st.circles = [];
      st.alpha = round(ALPHA_B + 70, 3);
      st.marks = [];
      paint();
      ctx.say(T.reverse);
      ctx.afterVoice(() => {
        st.turnLive = true;
        paint();
        const mark = ctx.button(T.markBtn, 'fi-mark', 'k2-btn--go');
        showGesture(ctx, sh, T.turnQ, T.turnHow);
        sh.dock.append(mark);
        mark.onclick = () => {
          ctx.touch?.();
          if (st.marks.some((m) => angleGap(m, st.alpha) < 8)) return;
          st.marks.push(st.alpha);
          ctx.sfx.pick?.();
          paint();
          ctx.say(T.marked);
          if (st.marks.length < 2) return;
          mark.disabled = true;
          ctx.afterVoice(() => {
            ctx.say(T.infinite);
            ctx.afterVoice(() => {
              st.snapB = true;
              showGesture(ctx, sh, T.bothQ, T.bothHow);
              st.onTurnEnd = () => {
                if (angleGap(st.alpha, ALPHA_B) > 1e-6) return;
                st.onTurnEnd = null;
                st.turnLive = false;
                st.string = 'taut';
                ctx.sfx.good();
                ctx.learn.ok(KEY, 'reverse');
                paint();
                ctx.say(T.both, 'good');
                ctx.afterVoice(next, 900);
              };
            }, 300);
          }, 300);
        };
      }, 300);
    };

    // ── VARIER: the trap — « along the parallel is shorter » ──
    const trap = (next) => {
      st.view = 'trap';
      st.who = 'Sohan';
      st.alpha = null;
      st.marks = [];
      st.string = 'free';
      st.circles = ['n60'];
      st.ribbon = true;
      st.formula = '';
      paint();
      ctx.say(T.trap);
      ctx.afterVoice(() => {
        askEstimate(ctx, sh, { q: T.trapEstimateQ, choices: ctx.shuffle(T.trapEstimate), id: 'fi-trap' }, (pick) => {
          ctx.evidence(true, KEY, 2, pick === 'oui' ? 1 : 2);
          st.stringLive = true;
          paint();
          showGesture(ctx, sh, T.trapStringQ, T.stringHow);
          st.onString = () => {
            st.onString = null;
            st.stringLive = false;
            st.string = 'taut';
            st.formula = `$${txtN(S.string)} \\text{ cm} < ${txtN(S.ribbon)} \\text{ cm}$`;
            ctx.sfx.drop?.();
            paint();
            if (pick === 'non') ctx.learn.ok(KEY, 'decide');
            ctx.say(T.trapSay, 'good');
            ctx.afterVoice(next, 700);
          };
        });
      }, 300);
    };

    // ── VARIER: Basile — « every circle round the globe is as big as it » ──
    const basile = (next) => {
      st.view = 'basile';
      st.who = 'Basile';
      st.string = 'gone';
      st.ribbon = false;
      st.circles = ['n60'];
      st.formula = '';
      paint();
      ctx.say(T.basile);
      ctx.afterVoice(
        () =>
          askChoice(ctx, sh, { q: T.basileQ, id: 'fi-basile', list: S.basileList, key: KEY, form: 'decide' }, () => {
            ctx.say(T.basileOk, 'good');
            ctx.afterVoice(() => {
              st.targets = ['n60'];
              st.hoopsLive = ['small'];
              paint();
              showGesture(ctx, sh, T.basileHoopQ, T.basileHoopHow);
              st.onDrop = (h, id) => {
                const r = lay(h, id);
                if (r.fit !== 'fits') return;
                st.onDrop = null;
                st.fits[id] = h;
                st.hoopsLive = [];
                st.targets = [];
                st.formula = `$${S.hoops.small / 2} \\text{ cm} < ${S.R} \\text{ cm}$`;
                ctx.sfx.good();
                paint();
                ctx.say(T.basileDone, 'good');
                ctx.afterVoice(next, 700);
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
    beats([live1, live2, dire, predict, reverse, trap, basile, ecrire]).start();
  },
};

/** For the tests: the hoops' radii, the reverse's angle, a great circle by its centre. */
export const FIL_GEOMETRY = { HR, ALPHA_B, FIL, turned, isGreat };
