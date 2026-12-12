/**
 * « Ombres et lumière » — place 2, « Le labo photo » (P2: a NEGATIVE ratio, the image on the other side of the centre).
 * The photo club's darkroom under its pale red light: the enlarger's baseboard as a plan (2 px a mm), the lens O at the
 * centre, the negative small around it (± 18 mm) in its carrier, the photo's frame (± 90 mm) on the paper. The dial
 * reads « × 5 »: the sign is never on it — it is read from the side the light goes.
 * VIVRE: a house exposed with its roof down, the carrier turned half a turn by hand; the cat's eye and the tip of its
 * tail pinned on the paper BEFORE exposing (−60 ; −25) and (40 ; 75). DIRE, PRÉVOIR (a dial and a point dealt, the
 * side by eye, the distance typed, HIS mark set, the exposure run, a new case after a miss), VARIER (a print's point
 * found back on the negative; the negative face down — a mirror, no homothety; Hugo's pin on the same side), ÉCRIRE.
 * Every image is CAST through the lens (`field.js › castThroughLens`), never from the rule.
 */
import {
  CAT,
  HOUSE,
  LB,
  castThroughLens,
  dist,
  labFigure,
  laboAt,
  laboDecor,
  lensRay,
  lensSvg,
  negDot,
  negativeSvg,
  photoFrame,
  pinSvg,
  polar,
  round,
  texN,
  who,
  zeroSvg,
} from '../field';
import { askChoice, askEstimate, askNumber, beats, clearVerdict, go, scene, showGesture, slide, tap } from './common';

const same = (a, b) => Math.abs(a - b) < 1e-6;
/** The negative 4 cm above the lens: the paper 20 cm below it gives « × 5 »; a dial « × n », 4n cm. */
const ABOVE = 4;
const below = (n) => ABOVE * n;

export default {
  enter(ctx) {
    const T = ctx.story.talk.labo;
    const S = ctx.place.set;
    const KEY = ctx.place.key;
    const n0 = -S.k;
    const sc = scene(ctx, { id: ctx.place.id, art: laboDecor() });
    const { sh } = sc;
    const st = {
      view: 'house',
      neg: HOUSE, // the negative's picture (mm), as it lies in the carrier
      turned: false,
      carrier: false, // the carrier answers his hand
      photo: null, // the picture on the paper (mm), cast through the lens
      rays: [], // [[p, q]] rays through the lens
      dots: [], // [{ p, name }] points of the negative
      pins: [], // [{ id, p, live, tone, name }]
      marks: [], // [p] images landed (blue)
      who: ['M. Kessler', 900],
      formula: '',
    };
    sh.view.olState = () => ({
      view: st.view,
      turned: st.turned,
      carrier: st.carrier,
      pins: st.pins.map((x) => [x.id, x.p, x.live]),
    });
    const cast = (p, n = n0) => castThroughLens(ABOVE, below(n), p);
    const paint = () => {
      let things = photoFrame();
      if (st.photo) things += labFigure(st.photo, 1, 'ol-print');
      for (const [p, q] of st.rays) things += lensRay(p, q);
      things += negativeSvg(
        labFigure(st.turned ? st.neg.map(([x, y]) => [-x, -y]) : st.neg, 1, 'ol-neg-figure') +
          st.dots.map(({ p, name }) => negDot(p, name)).join(''),
        { live: st.carrier },
      );
      things += lensSvg();
      for (const p of st.marks) things += pinSvg(p, { his: false });
      let front = '';
      for (const pin of st.pins) front += `<g class="${pin.tone ?? ''}">${pinSvg(pin.p, { name: pin.name ?? '' })}</g>`;
      const [name, px] = st.who;
      things += who(name, px, 700, 0.72) + zeroSvg(84, 700, 0.85);
      sc.set('things', things);
      sc.set('front', front);
      sc.plate('formula', st.formula, 480, 22, 'ol-formula');
    };
    /** The picture of the negative cast through the lens, point by point. */
    const exposed = (pts, n = n0) => pts.map((p) => cast(p, n));

    // ── the carrier: tapped, half a turn ──
    tap(ctx, sc, 'carrier', () => {
      if (!st.carrier) return;
      ctx.touch?.();
      clearVerdict(ctx);
      st.turned = !st.turned;
      st.photo = null;
      st.rays = [];
      ctx.sfx.tap?.();
      paint();
    });
    // ── the pin: set on the paper, then slid ──
    const onPaper = ([x, y]) => x > 280 && x < 680 && y > 134 && y < 634;
    slide(ctx, sc, {
      live: (id) => st.pins.some((x) => x.id === id && x.live),
      zone: (at) => (onPaper(at) ? (st.pins.find((x) => x.live)?.id ?? null) : null),
      move: (id, at) => {
        const pin = st.pins.find((x) => x.id === id);
        const p = laboAt(at).map((v) => Math.max(-LB.photo - 8, Math.min(LB.photo + 8, v)));
        if (pin.p && pin.p[0] === p[0] && pin.p[1] === p[1]) return;
        pin.p = p;
        pin.tone = '';
        paint();
      },
      end: () => clearVerdict(ctx),
    });

    const goals = (k) =>
      sh.goals(
        [
          { text: T.goalTurn, done: k > 0 },
          { text: T.goalPins, done: k > 1 },
        ],
        ctx.place.name,
      );

    // ── VIVRE 1: the house, roof down; the carrier turned half a turn ──
    const live1 = (next) => {
      paint();
      ctx.say(T.hello);
      ctx.afterVoice(() => {
        goals(0);
        st.photo = exposed(HOUSE);
        ctx.sfx.whoosh?.();
        paint();
        ctx.say(T.expose);
        ctx.afterVoice(() => {
          st.carrier = true;
          paint();
          const b = go(ctx, sh, T.turnBtn, 'la-expose', () => {
            clearVerdict(ctx);
            const pts = st.turned ? HOUSE.map(([x, y]) => [-x, -y]) : HOUSE;
            st.photo = exposed(pts);
            ctx.sfx.whoosh?.();
            if (!st.turned) {
              ctx.sfx.bad();
              paint();
              ctx.say(T.turnNo, 'bad');
              return;
            }
            b.disabled = true;
            st.carrier = false;
            // a beam of three rays: three corners of the negative through the lens
            st.rays = [pts[0], pts[2], pts[3]].map((p) => [p, cast(p)]);
            st.formula = '$\\text{négatif} \\;\\to\\; \\text{photo : de l’autre côté de la lentille}$';
            ctx.sfx.good();
            paint();
            ctx.say(T.turnOk, 'good');
            ctx.afterVoice(() => {
              goals(1);
              next();
            }, 700);
          });
          showGesture(ctx, sh, T.turnQ, T.turnHow);
          sh.dock.append(b);
        }, 300);
      }, 300);
    };

    // ── VIVRE 2: the cat's eye, then the tip of its tail, pinned before exposing ──
    const pinStep = (P, what, id, then) => {
      st.dots = [{ p: P, name: what === 'l’œil' ? 'œil' : 'queue' }];
      st.pins.forEach((x) => {
        x.live = false;
      });
      // the pin waits in a corner of the photo: it says nothing of where the image goes
      st.pins.push({ id, p: id === 'oeil' ? [-84, 84] : [84, -84], live: true });
      st.formula = `$\\text{${what === 'l’œil' ? 'œil' : 'queue'} : } ${dist(P)} \\text{ mm de la lentille} \\qquad \\times ${n0}$`;
      paint();
      let tries = 0;
      const b = go(ctx, sh, T.pinBtn, `la-${id}-expose`, () => {
        clearVerdict(ctx);
        tries += 1;
        const pin = st.pins.find((x) => x.id === id);
        const target = cast(P);
        if (tries === 1) ctx.evidence(true, KEY, dist(target), dist(pin.p));
        if (Math.hypot(pin.p[0] - target[0], pin.p[1] - target[1]) <= 2) {
          b.disabled = true;
          pin.live = false;
          pin.tone = 'is-ok';
          pin.p = target;
          st.rays.push([P, target]);
          st.marks.push(target);
          if (tries === 1) ctx.learn.ok(KEY, 'calc');
          st.formula = `$${dist(target)} = ${n0} \\times ${dist(P)} \\text{ mm, de l’autre côté}$`;
          ctx.sfx.good();
          paint();
          ctx.say(T.pinOk, 'good');
          ctx.afterVoice(then, 700);
          return;
        }
        pin.tone = 'is-no';
        ctx.sfx.bad();
        paint();
        const dot = pin.p[0] * P[0] + pin.p[1] * P[1];
        const off = Math.abs(pin.p[0] * P[1] - pin.p[1] * P[0]) / dist(P);
        if (dot > 0) {
          ctx.learn.miss('meme-cote', {});
          ctx.say(T.pinSame(what), 'bad');
        } else if (dist(pin.p) <= dist(P) + 2) ctx.say(T.pinNear(what), 'bad');
        else if (off > 3) ctx.say(T.pinLine(what), 'bad');
        else ctx.say(T.pinFar(round(dist(pin.p), 1)), 'bad');
      });
      showGesture(ctx, sh, T.pinQ(what === 'l’œil' ? 'l’œil du chat' : 'la pointe de la queue'), T.pinHow);
      sh.dock.append(b);
    };
    const live2 = (next) => {
      st.view = 'pins';
      st.neg = CAT.body;
      st.turned = false;
      st.photo = null;
      st.rays = [];
      paint();
      ctx.say(T.pins);
      ctx.afterVoice(
        () =>
          pinStep(S.eye, 'l’œil', 'oeil', () => {
            ctx.say(T.tail);
            ctx.afterVoice(
              () =>
                pinStep(S.tail, 'la queue', 'queue', () => {
                  st.photo = exposed(CAT.body);
                  ctx.sfx.whoosh?.();
                  paint();
                  ctx.say(T.pinsDone, 'good');
                  ctx.afterVoice(() => {
                    goals(2);
                    next();
                  }, 700);
                }),
              300,
            );
          }),
        300,
      );
    };

    // ── DIRE ──
    const dire = (next) => {
      sh.goals(null);
      askChoice(ctx, sh, { q: T.dire1Q, id: 'la-dire1', list: S.dire1, key: KEY, form: 'explain' }, () => {
        ctx.say(T.named1, 'good');
        ctx.afterVoice(next, 700);
      });
    };

    // ── PRÉVOIR: a dial and a point dealt; the side by eye, the distance typed; the exposure run ──
    const predict = (next) => {
      let n = 0;
      st.view = 'predict';
      const deal = () => {
        const c = S.predict[n % S.predict.length];
        const P = polar(c.d, c.a);
        const target = cast(P, -c.k);
        const right = dist(target);
        st.neg = CAT.body;
        st.photo = null;
        st.rays = [];
        st.marks = [];
        st.pins = [];
        st.dots = [{ p: P, name: `${c.d} mm` }];
        st.formula = `$\\text{cadran : } \\times ${texN(-c.k)}$`;
        paint();
        askEstimate(ctx, sh, { q: T.estimateQ, choices: T.estimate, id: `la-est-${n}` }, (side) =>
          askNumber(
            ctx,
            sh,
            {
              q: T.predictQ(c),
              small: T.predictSmall,
              id: `la-pred-${n}`,
              unit: 'mm',
              key: KEY,
              form: 'predict',
              ev: [KEY, right],
              judge: (v) => {
                const u = polar(1, c.a);
                const sgn = side === 'meme' ? 1 : -1;
                const at = Math.min(Math.max(v, 0), 120);
                st.pins = [{ id: 'his', p: [round(sgn * at * u[0], 3), round(sgn * at * u[1], 3)], live: false }];
                st.rays = [[P, target]];
                st.marks = [target];
                ctx.sfx.whoosh?.();
                if (same(v, right)) {
                  st.pins[0].tone = 'is-ok';
                  paint();
                  return true;
                }
                st.pins[0].tone = 'is-no';
                paint();
                ctx.later(
                  () =>
                    ctx.afterVoice(() => {
                      n += 1;
                      deal();
                    }, 1400),
                  300,
                );
                return { say: T.predNo(v), next: true };
              },
            },
            () => {
              st.formula = `$${texN(-c.k)} \\times ${c.d} = ${texN(right)} \\text{ mm}$`;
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

    // ── VARIER: the reverse — a print's point found back on the negative ──
    const reverse = (next) => {
      const Q = polar(S.reverse.print, S.reverse.a);
      st.view = 'reverse';
      st.pins = [];
      st.rays = [];
      st.dots = [];
      st.photo = null;
      st.marks = [Q];
      st.formula = `$\\text{photo : } ${S.reverse.print} \\text{ mm de la lentille} \\qquad \\times ${n0}$`;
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
              id: 'la-reverse',
              unit: 'mm',
              key: KEY,
              form: 'reverse',
              judge: (v) => (same(v * n0, S.reverse.print) ? true : { say: T.reverseNo(v), family: 'inverse' }),
            },
            () => {
              const P = castThroughLens(below(n0), ABOVE, Q);
              st.dots = [{ p: P, name: `${dist(P)} mm` }];
              st.rays = [[P, Q]];
              st.formula = `$${S.reverse.print} \\div ${n0} = ${dist(P)} \\text{ mm, de l’autre côté}$`;
              paint();
              ctx.say(T.reverseOk, 'good');
              ctx.afterVoice(next, 800);
            },
          ),
        300,
      );
    };

    // ── VARIER: the trap — the negative face down ──
    const trap = (next) => {
      st.view = 'trap';
      st.marks = [];
      st.dots = [];
      st.rays = [];
      st.neg = CAT.body;
      st.photo = exposed(CAT.body);
      st.who = ['Basile', 900];
      st.formula = '';
      paint();
      ctx.say(T.trap);
      ctx.afterVoice(() => {
        const b = go(ctx, sh, T.trapBtn, 'la-flip', () => {
          b.disabled = true;
          // face down: the negative's picture mirrored (x → −x), then cast through the lens
          st.neg = CAT.body.map(([x, y]) => [-x, y]);
          st.photo = exposed(st.neg);
          ctx.sfx.whoosh?.();
          paint();
          ctx.later(
            () =>
              askChoice(ctx, sh, { q: T.trapQ, id: 'la-trap', list: S.trapList, key: KEY, form: 'trap' }, () => {
                ctx.say(T.trapOk, 'good');
                ctx.afterVoice(next, 700);
              }),
            500,
          );
        });
        sh.setDock(b);
      }, 300);
    };

    // ── VARIER: Hugo's pin on the same side ──
    const hugo = (next) => {
      st.view = 'hugo';
      st.neg = CAT.body;
      st.photo = null;
      st.dots = [{ p: S.eye, name: 'œil' }];
      st.pins = [{ id: 'hugo', p: S.hugo, live: false, name: 'Hugo', tone: 'is-no' }];
      st.who = ['Hugo', 900];
      st.formula = `$\\text{œil : } ${dist(S.eye)} \\text{ mm} \\qquad \\text{épingle de Hugo : } ${dist(S.hugo)} \\text{ mm}$`;
      paint();
      ctx.say(T.hugo);
      ctx.afterVoice(
        () =>
          askChoice(ctx, sh, { q: T.hugoQ, id: 'la-hugo', list: S.hugoList, key: KEY, form: 'decide' }, () => {
            st.rays = [[S.eye, cast(S.eye)]];
            st.marks = [cast(S.eye)];
            paint();
            ctx.say(T.hugoOk, 'good');
            ctx.afterVoice(next, 700);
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
    beats([live1, live2, dire, predict, reverse, trap, hugo, ecrire]).start();
  },
};
