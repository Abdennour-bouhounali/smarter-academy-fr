/**
 * « Ombres et lumière » — place 1, « La table d’ombres » (P1: the image of a point by a homothety of POSITIVE ratio).
 * The activity room: the light table seen from above (4 px a cm), the lamp's foot O, the lamp 84 cm above it on the
 * side gauge where the glass plate's stand slides (28, 36, 49, 56 cm: the gauge prints « × k », 84 ÷ (84 − h)).
 * VIVRE: the plate raised under the bird, its shadow sliding away along the rays; the hedgehog's nose and tail marked
 * in chalk on their rays BEFORE the light (27 and 69 cm). DIRE, PRÉVOIR (a point and a plate height dealt, the shadow's
 * distance typed, HIS mark set, the light run, a new case after a miss), VARIER (the star's tip found back from its
 * painted shadow — a reduction; the sun's parallel rays; Hugo's « + 9 » moved by hand), ÉCRIRE, the window.
 * Every shadow is CAST from its ray (`field.js › castOnTable`), never from the rule.
 */
import {
  BIRD,
  GAUGE,
  TB,
  castOnTable,
  dist,
  dotSvg,
  figureSvg,
  footSvg,
  gaugeAt,
  gaugeSvg,
  hogShape,
  label,
  markSvg,
  plateRatio,
  polar,
  raySvg,
  round,
  shadowDot,
  snapTo,
  starShape,
  sunSvg,
  tableDecor,
  texN,
  tpx,
  who,
  zeroSvg,
} from '../field';
import { askChoice, askEstimate, askNumber, beats, clearVerdict, go, scene, showGesture, slide } from './common';

const same = (a, b) => Math.abs(a - b) < 1e-6;
const HEIGHTS = [28, 36, 49, 56];

export default {
  enter(ctx) {
    const T = ctx.story.talk.table;
    const S = ctx.place.set;
    const KEY = ctx.place.key;
    const L = S.lamp;
    const sc = scene(ctx, { id: ctx.place.id, art: tableDecor() });
    const { sh } = sc;
    const st = {
      view: 'bird',
      h: 28,
      stand: false, // the stand answers his hand
      light: true,
      fig: BIRD,
      shadow: true, // the figure's shadow is cast
      rays: [], // [[x, y]] cm, the points whose ray is drawn
      marks: [], // [{ id, a, d, live, tone, name }]
      dots: [], // [[x, y]] shadows cast on single points
      points: [], // [{ p, name }] the points of the plate
      sun: false,
      who: ['Mme Lefort', 760],
      formula: '',
      top: false, // the plate has been at 56 cm
    };
    // what the walk reads (apps/web/e2e/shadow-light.mjs)
    sh.view.olState = () => ({
      view: st.view,
      h: st.h,
      stand: st.stand,
      light: st.light,
      marks: st.marks.map((m) => [m.id, m.d, m.live, m.a]),
      top: st.top,
    });
    const markAt = (m) => tpx(polar(m.d, m.a));
    const paint = () => {
      let things = '';
      let front = '';
      if (!st.sun) things += footSvg(st.light);
      for (const p of st.rays) things += raySvg(p, 'is-lit');
      if (st.sun) things += sunSvg(BIRD);
      else if (st.fig)
        things += figureSvg(st.fig, {
          shadow: st.light && st.shadow ? st.fig.map((p) => castOnTable(L, st.h, p)) : null,
        });
      if (st.painted)
        things += `<path d="M${st.painted.map((p) => tpx(p).join(' ')).join('L')}z" class="ol-shadow ol-shadow--painted"/>`;
      for (const p of st.dots) things += shadowDot(p);
      for (const { p, name } of st.points) things += dotSvg(p, name);
      for (const m of st.marks) {
        front += markSvg(markAt(m), { id: m.live ? m.id : '', live: m.live, tone: m.tone ?? '' });
        if (m.name) {
          const [x, y] = markAt(m);
          front += label(x + 16, y + 26, m.name, 'start', 'ol-caption ol-caption--small');
        }
      }
      if (!st.sun) things += gaugeSvg(st.h, { live: st.stand, k: plateRatio(L, st.h) });
      const [name, px] = st.who;
      things += who(name, px, 700, 0.72) + zeroSvg(84, 700, 0.85);
      sc.set('things', things);
      sc.set('front', front);
      sc.plate('formula', st.formula, 425, 22, 'ol-formula');
    };

    // ── the stand on its gauge, a chalk mark along its ray: slid ──
    slide(ctx, sc, {
      live: (id) => (id === 'stand' && st.stand) || st.marks.some((m) => m.id === id && m.live),
      zone: (at) => {
        if (st.stand && Math.abs(at[0] - GAUGE.x) < 50 && at[1] > 180 && at[1] < 660) return 'stand';
        // a click near a live mark's ray takes the nearest live mark
        let best = null;
        for (const m of st.marks.filter((x) => x.live)) {
          const [x, y] = markAt(m);
          const dd = Math.hypot(at[0] - x, at[1] - y);
          if (dd < 60 && (!best || dd < best.dd)) best = { id: m.id, dd };
        }
        return best?.id ?? null;
      },
      move: (id, at) => {
        if (id === 'stand') {
          const h = HEIGHTS.reduce(
            (b, x) => (Math.abs(x - gaugeAt(at[1])) < Math.abs(b - gaugeAt(at[1])) ? x : b),
            HEIGHTS[0],
          );
          if (h === st.h) return;
          st.h = h;
          if (h === 56) st.top = true;
          ctx.sfx.tap?.();
          st.onStand?.(h);
          paint();
          return;
        }
        const m = st.marks.find((x) => x.id === id);
        const u = polar(1, m.a);
        const d = snapTo(((at[0] - TB.ox) * u[0] - (at[1] - TB.oy) * u[1]) / TB.k, 0.5, 2, 120);
        if (d === m.d) return;
        m.d = d;
        m.tone = '';
        paint();
      },
      end: () => {
        clearVerdict(ctx);
      },
    });

    const goals = (k) =>
      sh.goals(
        [
          { text: T.goalBird, done: k > 0 },
          { text: T.goalHog, done: k > 1 },
        ],
        ctx.place.name,
      );

    // ── VIVRE 1: the bird — the plate raised, the shadow slides away ──
    const live1 = (next) => {
      const beak = BIRD[0];
      const line = () => {
        const s = dist(castOnTable(L, st.h, beak));
        st.formula = `$\\text{oiseau : } ${dist(beak)} \\text{ cm} \\qquad \\text{ombre : } ${texN(s)} \\text{ cm}$`;
      };
      st.rays = BIRD;
      line();
      paint();
      ctx.say(T.hello);
      ctx.afterVoice(() => {
        goals(0);
        ctx.say(T.bird);
        st.stand = true;
        paint();
        showGesture(ctx, sh, T.birdQ, T.birdHow);
        st.onStand = (h) => {
          line();
          if (h !== 56 || st.done1) return;
          st.done1 = true;
          st.stand = false;
          st.onStand = null;
          st.formula = `$${texN(dist(castOnTable(L, 56, beak)))} = 3 \\times ${dist(beak)}$`;
          ctx.later(() => {
            ctx.say(T.birdTop, 'good');
            ctx.afterVoice(() => {
              ctx.say(T.birdDone);
              ctx.afterVoice(() => {
                goals(1);
                next();
              }, 600);
            }, 400);
          }, 300);
        };
      }, 300);
    };

    // ── VIVRE 2: the hedgehog — two chalk marks before the light ──
    const live2 = (next) => {
      const hog = S.hog;
      const nose = polar(hog.nose.d, hog.nose.a);
      const tail = polar(hog.tail.d, hog.tail.a);
      st.view = 'hog';
      st.h = hog.h;
      st.light = false;
      st.fig = hogShape(hog.nose, hog.tail);
      st.rays = [nose, tail];
      st.points = [
        { p: nose, name: 'nez' },
        { p: tail, name: 'queue' },
      ];
      st.marks = [
        { id: 'nez', a: hog.nose.a, d: hog.nose.d, live: true },
        { id: 'queue', a: hog.tail.a, d: hog.tail.d, live: true },
      ];
      st.formula = `$\\text{nez : } ${hog.nose.d} \\text{ cm} \\qquad \\text{queue : } ${hog.tail.d} \\text{ cm}$`;
      paint();
      ctx.say(T.hog);
      let tries = 0;
      ctx.afterVoice(() => {
        const b = go(ctx, sh, T.lightBtn, 'ta-light', () => {
          clearVerdict(ctx);
          tries += 1;
          const [mn, mq] = st.marks;
          const sn = dist(castOnTable(L, hog.h, nose));
          const sq = dist(castOnTable(L, hog.h, tail));
          if (tries === 1) ctx.evidence(true, KEY, sq, mq.d);
          if (same(mn.d, sn) && same(mq.d, sq)) {
            b.disabled = true;
            st.marks.forEach((m) => {
              m.live = false;
              m.tone = 'is-ok';
            });
            st.light = true;
            st.formula = `$${sn} = ${texN(sn / hog.nose.d)} \\times ${hog.nose.d} \\qquad ${sq} = ${texN(sq / hog.tail.d)} \\times ${hog.tail.d}$`;
            ctx.sfx.good();
            if (tries === 1) ctx.learn.ok(KEY, 'calc');
            paint();
            ctx.say(T.hogOk, 'good');
            ctx.afterVoice(() => {
              ctx.say(T.hogCard);
              ctx.afterVoice(() => {
                goals(2);
                next();
              }, 600);
            }, 400);
            return;
          }
          ctx.sfx.bad();
          mn.tone = same(mn.d, sn) ? '' : 'is-no';
          mq.tone = same(mq.d, sq) ? '' : 'is-no';
          paint();
          if (mn.d < hog.nose.d || mq.d < hog.tail.d) {
            ctx.say(T.hogNear(mn.d < hog.nose.d ? 'du nez' : 'de la queue'), 'bad');
            return;
          }
          if (same(mn.d, sn) && same(mq.d, hog.tail.d + (sn - hog.nose.d))) {
            ctx.learn.miss('ajoute', {});
            ctx.say(T.hogAdd, 'bad');
            return;
          }
          const off = same(mn.d, sn) ? ['de la queue', mq.d] : ['du nez', mn.d];
          ctx.say(T.hogOff(...off), 'bad');
        });
        showGesture(ctx, sh, T.hogQ, T.hogHow);
        sh.dock.append(b);
      }, 300);
    };

    // ── DIRE ──
    const dire = (next) => {
      sh.goals(null);
      st.marks.forEach((m) => {
        m.live = false;
      });
      paint();
      askChoice(ctx, sh, { q: T.dire1Q, id: 'ta-dire1', list: S.dire1, key: KEY, form: 'explain' }, () => {
        ctx.say(T.named1, 'good');
        ctx.afterVoice(() => {
          st.view = 'bird';
          st.fig = BIRD;
          st.h = 56;
          st.light = true;
          st.rays = BIRD;
          st.points = [];
          st.marks = [];
          st.formula = '$\\text{plaque à } 56 \\text{ cm}$';
          paint();
          askChoice(ctx, sh, { q: T.dire2Q, id: 'ta-dire2', list: S.dire2, key: KEY, form: 'explain' }, () => {
            ctx.say(T.named2, 'good');
            ctx.afterVoice(next, 700);
          });
        }, 500);
      });
    };

    // ── PRÉVOIR: a plate height and a point dealt; the shadow's distance typed, HIS mark set, the light run ──
    const predict = (next) => {
      let n = 0;
      st.view = 'predict';
      const deal = () => {
        const c = S.predict[n % S.predict.length];
        const p = polar(c.d, c.a);
        const k = plateRatio(L, c.h);
        const right = dist(castOnTable(L, c.h, p));
        st.h = c.h;
        st.light = false;
        st.fig = null;
        st.rays = [p];
        st.points = [{ p, name: `${c.d} cm` }];
        st.marks = [];
        st.dots = [];
        st.formula = `$\\text{plaque à } ${c.h} \\text{ cm} \\qquad \\times ${texN(k)}$`;
        paint();
        askEstimate(ctx, sh, { q: T.estimateQ, choices: T.estimate, id: `ta-est-${n}` }, () =>
          askNumber(
            ctx,
            sh,
            {
              q: T.predictQ(c, k),
              small: T.predictSmall,
              id: `ta-pred-${n}`,
              unit: 'cm',
              key: KEY,
              form: 'predict',
              ev: [KEY, right],
              judge: (v) => {
                st.marks = [{ id: 'his', a: c.a, d: Math.min(Math.max(v, 0), 150), live: false }];
                st.light = true;
                st.dots = [castOnTable(L, c.h, p)];
                ctx.sfx.whoosh?.();
                if (same(v, right)) {
                  st.marks[0].tone = 'is-ok';
                  paint();
                  return true;
                }
                st.marks[0].tone = 'is-no';
                paint();
                ctx.later(
                  () =>
                    ctx.afterVoice(() => {
                      n += 1;
                      deal();
                    }, 1400),
                  300,
                );
                return { say: T.predNo(v), next: true, family: v < right && v > c.d ? 'ajoute' : undefined };
              },
            },
            () => {
              st.formula = `$${texN(k)} \\times ${c.d} = ${texN(right)} \\text{ cm}$`;
              paint();
              ctx.say(T.predOk, 'good');
              ctx.afterVoice(next, 800);
            },
          ),
        );
      };
      ctx.say(T.predict);
      ctx.afterVoice(deal, 300);
    };

    // ── VARIER: the reverse — the star's tip found back from its painted shadow ──
    const star = (next) => {
      const tip = polar(S.star.shadow, S.star.a);
      st.view = 'star';
      st.h = S.star.h;
      st.light = false;
      st.fig = null;
      st.dots = [];
      st.points = [];
      st.painted = starShape(tip);
      st.rays = [tip];
      st.marks = [{ id: 'pointe', a: S.star.a, d: S.star.shadow, live: true }];
      st.formula = `$\\text{ombre de la pointe : } ${S.star.shadow} \\text{ cm} \\qquad \\times ${texN(plateRatio(L, S.star.h))}$`;
      paint();
      ctx.say(T.star);
      let tries = 0;
      ctx.afterVoice(() => {
        const b = go(ctx, sh, T.lightBtn, 'ta-star-light', () => {
          clearVerdict(ctx);
          tries += 1;
          const m = st.marks[0];
          const cast = castOnTable(L, S.star.h, polar(m.d, m.a));
          st.light = true;
          st.dots = [cast];
          if (tries === 1) ctx.evidence(true, KEY, round(S.star.shadow / plateRatio(L, S.star.h), 6), m.d);
          if (same(dist(cast), S.star.shadow)) {
            b.disabled = true;
            m.live = false;
            m.tone = 'is-ok';
            // the star of glass whose shadow is the painted one: each point of the shadow brought back on its ray
            st.fig = st.painted.map(([x, y]) => [round((x * 2) / 3, 6), round((y * 2) / 3, 6)]);
            st.shadow = true;
            st.formula = `$${S.star.shadow} \\times \\tfrac{2}{3} = ${texN(m.d)} \\text{ cm}$`;
            ctx.sfx.good();
            if (tries === 1) ctx.learn.ok(KEY, 'reverse');
            paint();
            ctx.say(T.starOk, 'good');
            ctx.afterVoice(() => {
              ctx.say(T.starLine);
              ctx.afterVoice(next, 800);
            }, 400);
            return;
          }
          m.tone = 'is-no';
          ctx.sfx.bad();
          paint();
          ctx.say(T.starNo(m.d), 'bad');
          ctx.later(() => {
            st.light = false;
            st.dots = [];
            m.tone = '';
            paint();
          }, 2200);
        });
        showGesture(ctx, sh, T.starQ, T.starHow);
        sh.dock.append(b);
      }, 300);
    };

    // ── VARIER: the trap — the sun's parallel rays ──
    const trap = (next) => {
      st.view = 'sun';
      st.painted = null;
      st.fig = null;
      st.marks = [];
      st.dots = [];
      st.rays = [];
      st.sun = true;
      st.light = false;
      st.who = ['Nour', 760];
      st.formula = '';
      paint();
      ctx.say(T.trap);
      ctx.afterVoice(
        () =>
          askChoice(ctx, sh, { q: T.trapQ, id: 'ta-trap', list: S.trapList, key: KEY, form: 'trap' }, () => {
            ctx.say(T.trapOk, 'good');
            ctx.afterVoice(next, 700);
          }),
        300,
      );
    };

    // ── VARIER: Hugo's « + 9 », then his mark moved by hand ──
    const hugo = (next) => {
      const hog = S.hog;
      const nose = polar(hog.nose.d, hog.nose.a);
      const tail = polar(hog.tail.d, hog.tail.a);
      st.view = 'hugo';
      st.sun = false;
      st.h = hog.h;
      st.light = false;
      st.fig = hogShape(hog.nose, hog.tail);
      st.rays = [nose, tail];
      st.points = [
        { p: nose, name: 'nez' },
        { p: tail, name: 'queue' },
      ];
      const sn = dist(castOnTable(L, hog.h, nose));
      st.marks = [
        { id: 'nez', a: hog.nose.a, d: sn, live: false, tone: 'is-ok' },
        { id: 'hugo', a: hog.tail.a, d: S.hugo, live: false, name: 'Hugo' },
      ];
      st.who = ['Hugo', 760];
      st.formula = `$18 + 9 = 27 \\qquad 46 + 9 = 55$`;
      paint();
      ctx.say(T.hugo);
      ctx.afterVoice(
        () =>
          askChoice(ctx, sh, { q: T.hugoQ, id: 'ta-hugo', list: S.hugoList, key: KEY, form: 'decide' }, () => {
            ctx.say(T.hugoOk, 'good');
            ctx.afterVoice(() => {
              st.marks[1].live = true;
              paint();
              const sq = dist(castOnTable(L, hog.h, tail));
              const b = go(ctx, sh, T.lightBtn, 'ta-fix-light', () => {
                clearVerdict(ctx);
                const m = st.marks[1];
                if (same(m.d, sq)) {
                  b.disabled = true;
                  m.live = false;
                  m.tone = 'is-ok';
                  st.light = true;
                  st.formula = `$1{,}5 \\times 46 = ${sq}$`;
                  ctx.sfx.good();
                  paint();
                  ctx.say(T.fixOk, 'good');
                  ctx.afterVoice(next, 800);
                  return;
                }
                m.tone = 'is-no';
                ctx.sfx.bad();
                paint();
                ctx.say(T.fixNo(m.d), 'bad');
              });
              showGesture(ctx, sh, T.fixQ, T.fixHow);
              sh.dock.append(b);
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
    beats([live1, live2, dire, predict, star, trap, hugo, ecrire]).start();
  },
};
