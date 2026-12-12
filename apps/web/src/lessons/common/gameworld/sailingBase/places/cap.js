/**
 * « La base nautique » — place 3, « Le cap » (P3: the heading at the precision of the instrument that steers it). The
 * sea chart seen from above (1 km squares, orthonormal), the port O and its meridian, the buoys; no triangle drawn on the
 * sea: he SLIDES the set square up the meridian until its edge passes through the buoy, and the right triangle OHB
 * lights up; he builds the cap's fraction (a name, two tags — a « ? » never stays), the result is the exact angle; he
 * gives the heading to the compass (whole degrees) or the autopilot (tenths): the boat SAILS it, the arrival's loupe
 * shows how far from the buoy it passes; a miss by rounding opens the compass loupe (the exact value a red needle, his
 * a blue mark). In the cockpit column: Zéro sitting at the tiller, Sacha, the compass, the autopilot.
 * VIVRE: the yellow buoy to the degree, the far one to the tenth, two buoys given by their distance (the dividers),
 * DIRE, PRÉVOIR (by eye, the set square, the heading typed — HIS route sailed first), VARIER (Tom rounds the quotient,
 * Tom cuts, the caps that give 31°), ÉCRIRE, the window.
 */
import {
  ARC,
  CHART,
  FRAC_AT,
  LOUPE,
  arrivalSvg,
  autopilotSvg,
  calc,
  capOf,
  chartDecor,
  chartSvg,
  cockpitSvg,
  compassLoupeSvg,
  cx,
  displayTex,
  distOf,
  dividersAt,
  fracCentre,
  fracLayout,
  fracSvg,
  loupeValue,
  missOf,
  roseSvg,
  round,
  squareAt,
  tagSvg,
  texN,
  toTenth,
  txtN,
  who,
  zeroSeatedSvg,
} from '../field';
import {
  askChoice,
  askEstimate,
  askNumber,
  beats,
  clearVerdict,
  fraction,
  scene,
  showGesture,
  slide,
  tap,
} from './common';

const AT = FRAC_AT.chart;
const TAG_AT = { OH: [596, 110], HB: [694, 110], OB: [596, 172] };
const TAG_CAP = { OH: 'OH, au nord', HB: 'HB, à l’est', OB: 'OB, compas à pointes' };
const COLOR = { jaune: '#f5c518', large: '#e8590c', rouge: '#e03131', bouee: '#7048e8' };
/** The sides' roles at the angle in B (the wrong corner): OH is opposite there. */
const AT_B = { cos: ['HB', 'OB'], sin: ['OH', 'OB'], tan: ['OH', 'HB'] };
const isTenth = (v) => Math.abs(v * 10 - Math.round(v * 10)) < 1e-9;
const same = (a, b) => Math.abs(a - b) < 1e-9;

export default {
  enter(ctx) {
    const T = ctx.story.talk.cap;
    const S = ctx.place.set;
    const KEY = ctx.place.key;
    const sc = scene(ctx, { id: ctx.place.id, art: chartDecor() });
    const { sh } = sc;
    const st = {
      buoy: null, // { id, at, color, label }
      sq: null,
      sqLive: false,
      tri: null,
      divs: null,
      divLive: false,
      routes: [],
      boat: null,
      arrival: null,
      loupe: null,
      rose: null,
      roseText: '',
      pilot: '— , —',
      name: null,
      names: false,
      result: '',
      formula: '',
      tom: false,
      frac: false,
      onSquare: null,
      onDiv: null,
      onNeedle: null,
    };
    const F = { tags: [], num: null, den: null, live: false, unit: 'km' };
    // what the walk reads (apps/web/e2e/sailing-base.mjs)
    sh.view.bnState = () => ({
      buoy: st.buoy?.at ?? null,
      sq: st.sq,
      sqLive: st.sqLive,
      tri: Boolean(st.tri),
      divs: st.divs?.tip ?? null,
      divLive: st.divLive,
      name: st.name,
      num: F.num,
      den: F.den,
      live: F.live,
      needle: st.loupe?.needle ?? null,
      loupeLive: Boolean(st.loupe?.live),
      routes: st.routes.map((r) => round(r.cap, 4)),
      arrival: st.arrival && Math.round(st.arrival.miss),
    });

    const paint = () => {
      let things = chartSvg({
        buoys: st.buoy ? [st.buoy] : [],
        sq: st.sq,
        sqLive: st.sqLive,
        tri: st.tri,
        divs: st.divs,
        divLive: st.divLive,
        routes: st.routes,
        boat: st.boat,
      });
      if (st.frac)
        things += fracSvg({
          at: AT,
          name: st.name,
          num: fr.value('num'),
          den: fr.value('den'),
          names: st.names,
          slots: F.live,
          unit: 'km',
          result: st.result,
        });
      if (st.arrival) things += arrivalSvg(st.arrival.miss, st.arrival.cap, st.arrival.touched);
      things += cockpitSvg() + zeroSeatedSvg(786, 230, 0.8) + who(st.tom ? 'Tom' : 'Sacha', 912, 236, 0.5);
      things += roseSvg(st.rose, st.roseText) + autopilotSvg(st.pilot);
      if (st.loupe) things += compassLoupeSvg(st.loupe);
      sc.set('things', things);
      sc.set(
        'pieces',
        F.tags
          .map((t) =>
            tagSvg(t.id, t.at[0], t.at[1], TAG_CAP[t.id], t.value, {
              live: F.live,
              used: F.num === t.id || F.den === t.id,
              unit: 'km',
            }),
          )
          .join(''),
      );
      const lab = fracLayout(AT).label;
      sc.plate('name', st.frac && st.name ? `$\\${st.name} \\widehat{HOB} =$` : '', lab[0], lab[1], 'bn-fraclabel');
      sc.plate('formula', st.formula, 480, 34, 'bn-formula');
    };
    const fr = fraction(ctx, sc, F, {
      attr: 'fslot',
      centre: (s) => fracCentre(AT, s),
      paint,
      unknown: () => {
        ctx.sfx.bad();
        ctx.learn.miss('ligne', {});
        ctx.say(T.unknown, 'bad');
      },
      change: () => {
        st.result = '';
        paint();
      },
    });
    tap(ctx, sc, 'name', (n) => {
      if (!st.names) return;
      ctx.touch?.();
      clearVerdict(ctx);
      ctx.sfx.tap?.();
      st.name = n;
      st.result = '';
      paint();
    });

    // ── the set square, the dividers, the compass needle: slid ──
    slide(ctx, sc, {
      live: (id) =>
        (id === 'square' && st.sqLive) || (id === 'dividers' && st.divLive) || (id === 'needle' && st.loupe?.live),
      zone: (at) => {
        if (st.sqLive && Math.abs(at[0] - cx(0)) < 70 && at[1] > 40 && at[1] < CHART.oy + 10) return 'square';
        if (st.divLive && at[0] < 740) return 'dividers';
        if (st.loupe?.live && at[0] > LOUPE.x && at[1] > LOUPE.y && at[1] < LOUPE.y + LOUPE.h) return 'needle';
        return null;
      },
      move: (id, at) => {
        if (id === 'square') {
          const n = squareAt(at[1], st.buoy?.at[1] ?? null);
          if (n === st.sq) return;
          st.sq = n;
        } else if (id === 'dividers') {
          const tip = dividersAt(at, st.buoy?.at);
          st.divs = { tip, text: `${txtN(distOf(...tip), 2)} km` };
        } else {
          const { lo, hi, step } = st.loupe;
          st.loupe = { ...st.loupe, needle: loupeValue(at[0], lo, hi, step) };
        }
        paint();
      },
      end: (id) => {
        clearVerdict(ctx);
        ctx.sfx.tap?.();
        if (id === 'square') st.onSquare?.(st.sq);
        else if (id === 'dividers') st.onDiv?.(st.divs.tip);
        else st.onNeedle?.(st.loupe.needle);
      },
    });

    /** The boat sails the heading c towards the buoy; → the miss in metres. */
    const sail = (c, cls = '') => {
      const [e, n] = st.buoy.at;
      const miss = missOf(e, n, c);
      const touched = miss <= 70;
      st.routes = [
        ...st.routes.filter((r) => r.cls !== cls || !cls),
        { cap: c, d: distOf(e, n) + 0.4, cls: cls || (touched ? 'is-ok' : 'is-no') },
      ];
      st.boat = { cap: c, d: distOf(e, n) + 0.4 };
      st.arrival = { miss, cap: c, touched };
      st.rose = c;
      st.roseText = `${txtN(c, 1)}°`;
      ctx.sfx.whoosh?.();
      paint();
      return miss;
    };
    const setBuoy = (b) => {
      st.buoy = b;
      st.sq = null;
      st.sqLive = false;
      st.tri = null;
      st.divs = null;
      st.routes = [];
      st.boat = null;
      st.arrival = null;
      st.loupe = null;
      st.rose = null;
      st.roseText = '';
      st.frac = false;
      st.name = null;
      st.result = '';
      F.tags = [];
      F.live = false;
      fr.clear();
    };
    /** The triangle's legs as the chart writes them. */
    const legs = (known) => {
      const [e, n] = st.buoy.at;
      return {
        at: st.buoy.at,
        oh: known.OH ? `OH = ${txtN(n, 2)} km` : 'OH = ?',
        hb: known.HB ? `HB = ${txtN(e, 2)} km` : 'HB = ?',
      };
    };

    /** The set square slid until its edge passes through the buoy → the triangle lit → then(). */
    const square = (known, then, q = T.squareQ) => {
      st.sq = 0;
      st.sqLive = true;
      showGesture(ctx, sh, q, T.squareHow);
      paint();
      st.onSquare = (n) => {
        if (!same(n, st.buoy.at[1])) {
          ctx.say(T.squareOff(n), 'bad');
          return;
        }
        st.sqLive = false;
        st.onSquare = null;
        st.tri = legs(known);
        ctx.sfx.good();
        paint();
        then();
      };
    };

    /** The cap's fraction built and calculated until it is the exact angle → then(exact). */
    const build = (known, then) => {
      const [e, n] = st.buoy.at;
      const value = { OH: round(n, 4), HB: round(e, 4), OB: round(distOf(e, n), 4) };
      F.tags = ['OH', 'HB', 'OB'].map((id) => ({ id, value: known[id] ? value[id] : null, at: TAG_AT[id] }));
      F.live = true;
      st.frac = true;
      st.names = true;
      const exact = capOf(e, n);
      const go = ctx.button(T.calcBtn, 'cap-calc', 'k2-btn--go');
      sh.setDock(
        ctx.el(
          `<div class="bn-q k2-q" data-bn-q><p>${ctx.tex(T.buildQ)}</p><small>${ctx.tex(T.buildHow)}</small></div>`,
        ),
        go,
      );
      go.onclick = () => {
        if (go.disabled) return;
        ctx.touch?.();
        clearVerdict(ctx);
        if (!st.name || !fr.full()) {
          ctx.sfx.bad();
          ctx.say(T.full, 'bad');
          return;
        }
        const [a, b] = [fr.value('num'), fr.value('den')];
        const r = calc(ARC[st.name], a / b);
        if (r.err) {
          st.result = 'Erreur';
          paint();
          ctx.sfx.bad();
          ctx.learn.miss('renverse', {});
          ctx.say(T.error, 'bad');
          return;
        }
        st.result = `${st.name}⁻¹ : ${txtN(r.v, 4)}…`;
        st.formula = `$\\widehat{HOB} = \\${st.name}^{-1}\\left(\\dfrac{${texN(a)}}{${texN(b)}}\\right) = ${displayTex(r.v)}$`;
        if (Math.abs(r.v - exact) > 1e-6) {
          st.routes = [{ cap: r.v, d: distOf(e, n) + 0.4, cls: 'is-no' }];
          paint();
          ctx.sfx.bad();
          const [sn, sd] = AT_B[st.name];
          if (F.num === sn && F.den === sd) ctx.learn.miss('role', {});
          ctx.say(T.capOff(r.v), 'bad');
          return;
        }
        go.disabled = true;
        F.live = false;
        st.names = false;
        st.routes = [];
        paint();
        ctx.sfx.good();
        then(exact);
      };
      paint();
    };

    /** The compass: a whole degree typed; the boat sails it. */
    const compass = (exact, id, okSay, then) =>
      askNumber(
        ctx,
        sh,
        {
          q: T.compassQ,
          small: T.compassSmall,
          id,
          unit: '°',
          key: KEY,
          form: 'choose',
          judge: (v) => {
            if (!Number.isInteger(v)) return { say: T.compassInt };
            const miss = sail(v);
            if (v === Math.round(exact)) return true;
            st.loupe = {
              lo: Math.floor(exact) - 2,
              hi: Math.floor(exact) + 3,
              step: 1,
              needle: round(exact, 4),
              mark: v,
              label: 'au degré',
            };
            paint();
            return { say: T.passed(miss) };
          },
        },
        () => {
          st.loupe = null;
          paint();
          ctx.say(okSay, 'good');
          ctx.afterVoice(then, 900);
        },
      );
    /** The autopilot: a tenth typed; the boat sails it; the nearer tenth is the one. */
    const pilot = (exact, id, okSay, then) =>
      askNumber(
        ctx,
        sh,
        {
          q: T.pilotQ,
          small: T.pilotSmall,
          id,
          unit: '°',
          key: KEY,
          form: 'choose',
          judge: (v) => {
            if (!isTenth(v)) return { say: T.pilotOne };
            st.pilot = txtN(v, 1);
            const miss = sail(v);
            const right = toTenth(exact);
            if (same(v, right)) return true;
            if (Number.isInteger(v)) return { say: `${T.pilotTenth} ${T.passed(miss)}` };
            if (Math.abs(v - exact) < 0.1) {
              const lo = round(Math.floor(exact * 10) / 10 - 0.1, 6);
              st.loupe = {
                lo,
                hi: round(lo + 0.3, 6),
                step: 0.05,
                needle: round(exact, 4),
                mark: v,
                label: 'au dixième',
              };
              paint();
              return { say: T.notNearest(Math.abs(v - exact), Math.abs(right - exact)), family: 'couper' };
            }
            return { say: T.passed(miss) };
          },
        },
        () => {
          st.loupe = null;
          paint();
          ctx.say(okSay, 'good');
          ctx.afterVoice(then, 900);
        },
      );

    const goals = (n) =>
      sh.goals(
        [
          { text: T.goalDeg, done: n > 0 },
          { text: T.goalTenth, done: n > 1 },
        ],
        ctx.place.name,
      );

    // ── VIVRE 1: the yellow buoy, to the degree ──
    const live1 = (next) => {
      sh.goals(null);
      setBuoy({ id: 'jaune', at: S.yellow.at, color: COLOR.jaune, label: 'jaune' });
      paint();
      ctx.say(T.hello);
      ctx.afterVoice(() => {
        ctx.say(T.words);
        ctx.afterVoice(() => {
          goals(0);
          ctx.say(T.sacha);
          ctx.afterVoice(() => {
            ctx.say(T.noTri);
            square({ OH: true, HB: true }, () => {
              ctx.say(T.triLit, 'good');
              build({ OH: true, HB: true }, (exact) =>
                compass(exact, 'cap-yellow', T.yellowOk, () => {
                  goals(1);
                  next();
                }),
              );
            });
          }, 300);
        }, 300);
      }, 300);
    };
    // ── VIVRE 2: the far buoy, to the tenth ──
    const live2 = (next) => {
      setBuoy({ id: 'large', at: S.far.at, color: COLOR.large, label: 'large' });
      st.pilot = '— , —';
      paint();
      ctx.say(T.far);
      ctx.afterVoice(
        () =>
          square({ OH: true, HB: true }, () => {
            ctx.say(T.triLit, 'good');
            build({ OH: true, HB: true }, (exact) => pilot(exact, 'cap-far', T.farOk, next));
          }),
        300,
      );
    };
    // ── VIVRE 3: two buoys given by their distance (the dividers) ──
    const live3 = (next) => {
      ctx.say(T.dividers);
      let i = 0;
      const one = () => {
        if (i >= S.dividers.length) {
          goals(2);
          next();
          return;
        }
        const b = S.dividers[i];
        setBuoy({ id: b.id, at: b.at, color: b.color, label: b.id });
        st.divs = { tip: [0, 0], text: '' };
        st.divLive = true;
        paint();
        ctx.say(i === 0 ? T.blue : T.green);
        showGesture(ctx, sh, T.divQ, T.divHow);
        st.onDiv = (tip) => {
          if (!same(tip[0], b.at[0]) || !same(tip[1], b.at[1])) return;
          st.divLive = false;
          st.onDiv = null;
          st.divs = { tip, text: `OB = ${txtN(b.d)} km` };
          ctx.sfx.good();
          paint();
          const known = { OB: true, HB: b.east !== undefined, OH: b.north !== undefined };
          square(known, () =>
            build(known, (exact) =>
              pilot(exact, `cap-div-${i}`, T.divOk[i], () => {
                i += 1;
                one();
              }),
            ),
          );
        };
      };
      ctx.afterVoice(one, 300);
    };

    // ── DIRE ──
    const dire = (next) => {
      sh.goals(null);
      setBuoy({ id: 'jaune', at: S.yellow.at, color: COLOR.jaune, label: 'jaune' });
      st.tri = legs({ OH: true, HB: true });
      st.formula = '$\\widehat{HOB} = 23{,}198590\\ldots \\approx 23^\\circ$';
      st.loupe = { lo: 22, hi: 25, step: 1, needle: round(capOf(...S.yellow.at), 4), mark: null, label: 'au degré' };
      paint();
      askChoice(ctx, sh, { q: T.dire1Q, id: 'cap-dire1', list: S.dire1, key: KEY, form: 'explain' }, () => {
        ctx.say(T.named1, 'good');
        ctx.afterVoice(() => {
          st.formula = '$\\widehat{HOB} = 24{,}443954\\ldots \\approx 24{,}4^\\circ$';
          st.loupe = null;
          paint();
          askChoice(ctx, sh, { q: T.dire2Q, id: 'cap-dire2', list: S.dire2, key: KEY, form: 'explain' }, () => {
            ctx.say(T.named2, 'good');
            ctx.afterVoice(next, 700);
          });
        }, 500);
      });
    };

    // ── PRÉVOIR: by eye, the set square, the heading typed — HIS route sailed first ──
    const predict = (next) => {
      let k = 0;
      const deal = () => {
        const at = S.predict[k % S.predict.length];
        setBuoy({ id: 'bouee', at, color: COLOR.bouee, label: '' });
        st.formula = '';
        paint();
        const exact = capOf(...at);
        const right = Math.round(exact);
        askEstimate(ctx, sh, { q: T.estimateQ, choices: T.estimate, id: `cap-est-${k}` }, () =>
          square(
            { OH: true, HB: true },
            () =>
              askNumber(
                ctx,
                sh,
                {
                  q: T.predQ,
                  small: T.predSmall,
                  id: `cap-pred-${k}`,
                  unit: '°',
                  key: KEY,
                  form: 'predict',
                  ev: [KEY, right],
                  judge: (v) => {
                    const miss = sail(v, 'his');
                    ctx.later(() => {
                      st.formula = `$\\widehat{HOB} = \\tan^{-1}\\left(\\dfrac{${texN(at[0])}}{${texN(at[1])}}\\right) = ${displayTex(exact)}$`;
                      st.routes = [...st.routes, { cap: exact, d: distOf(...at) + 0.4, cls: 'is-exact' }];
                      paint();
                    }, 1200);
                    if (v === right) {
                      ctx.later(() => ctx.afterVoice(next, 900), 1400);
                      return true;
                    }
                    ctx.later(
                      () =>
                        ctx.afterVoice(() => {
                          k += 1;
                          deal();
                        }, 1600),
                      1400,
                    );
                    return { say: T.predNo(v, miss), next: true };
                  },
                },
                () => ctx.say(T.predOk, 'good'),
              ),
            T.predSquareQ,
          ),
        );
      };
      ctx.say(T.predict);
      ctx.afterVoice(deal, 300);
    };

    // ── VARIER: Tom rounds the tangent first ──
    const early = (next) => {
      setBuoy({ id: 'jaune', at: S.early.at, color: COLOR.jaune, label: 'jaune' });
      st.tom = true;
      st.tri = legs({ OH: true, HB: true });
      st.formula = `$\\tan^{-1}(${texN(S.early.q)}) = ${displayTex(calc('atan', S.early.q).v)}$`;
      paint();
      ctx.say(T.early);
      ctx.afterVoice(() => {
        sail(Math.round(calc('atan', S.early.q).v));
        ctx.say(T.earlyRun, 'bad');
        ctx.afterVoice(
          () =>
            askChoice(ctx, sh, { q: T.earlyQ, id: 'cap-early', list: S.earlyList, key: KEY, form: 'decide' }, () => {
              ctx.say(T.earlyOk, 'good');
              ctx.afterVoice(next, 800);
            }),
          300,
        );
      }, 300);
    };
    // ── VARIER: Tom cuts the display ──
    const cut = (next) => {
      setBuoy({ id: 'rouge', at: S.cut.at, color: COLOR.rouge, label: 'rouge' });
      st.tom = true;
      st.tri = legs({ OH: true, HB: true });
      const exact = capOf(...S.cut.at);
      st.formula = `$\\widehat{HOB} = ${displayTex(exact)}$`;
      paint();
      ctx.say(T.cut);
      ctx.afterVoice(() => {
        sail(S.cut.his);
        ctx.say(T.cutRun, 'bad');
        ctx.afterVoice(
          () =>
            askChoice(ctx, sh, { q: T.cutQ, id: 'cap-cut', list: S.cutList, key: KEY, form: 'decide' }, () => {
              ctx.say(T.cutOk, 'good');
              ctx.afterVoice(
                () =>
                  askNumber(
                    ctx,
                    sh,
                    {
                      q: T.cutFixQ,
                      small: T.compassSmall,
                      id: 'cap-cut-fix',
                      unit: '°',
                      key: KEY,
                      form: 'decide',
                      judge: (v) => {
                        if (!Number.isInteger(v)) return { say: T.compassInt };
                        const miss = sail(v);
                        return v === Math.round(exact) ? true : { say: T.cutNo(v, miss), family: 'couper' };
                      },
                    },
                    () => {
                      st.tom = false;
                      ctx.say(T.cutFixed, 'good');
                      ctx.afterVoice(next, 900);
                    },
                  ),
                400,
              );
            }),
          300,
        );
      }, 300);
    };
    // ── VARIER: the reverse — which exact caps give 31° ──
    const reverse = (next) => {
      setBuoy(null);
      st.tom = false;
      st.pilot = '— , —';
      const c = S.reverse.cap;
      st.rose = c;
      st.roseText = `${c}°`;
      st.formula = `$${c}^\\circ$`;
      // the needle answers only once the question is asked (a drag during the voice would fall in the void)
      st.loupe = { lo: c - 1, hi: c + 1, step: 0.1, needle: c, mark: null, live: false, label: 'cap exact' };
      paint();
      ctx.say(T.reverse);
      ctx.afterVoice(() => {
        st.loupe = { ...st.loupe, live: true };
        paint();
        showGesture(ctx, sh, T.revLowQ, T.revHow);
        st.onNeedle = (v) => {
          if (same(v, c - 0.5)) {
            ctx.sfx.good();
            st.onNeedle = null;
            st.loupe = { ...st.loupe, live: false };
            paint();
            ctx.say(T.revLowOk, 'good');
            ctx.afterVoice(() => {
              st.loupe = { ...st.loupe, live: true };
              paint();
              showGesture(ctx, sh, T.revHighQ, T.revHow);
              st.onNeedle = (w) => {
                if (same(w, c + 0.5)) {
                  st.onNeedle = null;
                  st.loupe = { ...st.loupe, live: false };
                  st.formula = `$${texN(c - 0.5)} \\leqslant \\text{cap} < ${texN(c + 0.5)}$`;
                  paint();
                  ctx.sfx.good();
                  ctx.learn.ok(KEY, 'reverse');
                  ctx.say(T.revHighOk, 'good');
                  ctx.afterVoice(next, 900);
                  return;
                }
                ctx.say(T.revOff(w, Math.round(w)), 'bad');
              };
            }, 300);
            return;
          }
          ctx.say(Math.round(v) === c && v > c - 0.5 ? T.revLower(v) : T.revOff(v, Math.round(v)), 'bad');
        };
      }, 300);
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
    beats([live1, live2, live3, dire, predict, early, cut, reverse, ecrire]).start();
  },
};
