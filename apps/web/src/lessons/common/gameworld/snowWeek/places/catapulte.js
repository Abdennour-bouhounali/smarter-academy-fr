/**
 * « Une semaine à la neige » — place B, « La catapulte » (P2: the ANTECEDENTS OF 0 BY A PRODUCT). The snow park's
 * catapult throws a snowball whose height is h(x) = 0,5x(6 − x), x metres away. VIVRE: one throw; then Noé, his bucket
 * in hand, is DRAGGED along the snow (magnetic, every half metre) while two GAUGES show the two factors, x and 6 − x, at
 * his feet: where the ball is at 0 m, ONE gauge reads 0 — he finds every such place (the catapult itself too), then
 * « Tous trouvés ». DIRE (a product is zero when ONE factor is), PRÉVOIR (the catapult set otherwise: where to put the
 * bucket, TYPED before the throw; the ball shows HIS bucket's miss, a new setting dealt), the throw from the snow hill
 * (−2 is an antecedent of 0 even if the throw never passes there), VARIER (Hugo forgets the factor x), ÉCRIRE, the
 * window `produit`.
 */
import {
  SNOW_Y,
  arcSvg,
  ballAt,
  ballSvg,
  ballTex,
  bucketSvg,
  catapultSvg,
  fr,
  gaugesSvg,
  gridSvg,
  hillSvg,
  noeSvg,
  parkGrid,
  parkSvg,
  personSvg,
  zeroSvg,
} from '../field';
import { askChoice, askNumber, beats, carry, clearVerdict, run, scene } from './common';

const near = (a, b) => Math.abs(a - b) < 1e-9;

export default {
  enter(ctx) {
    const T = ctx.story.talk.catapulte;
    const S = ctx.place.set;
    const G = parkGrid('ca');
    const sc = scene(ctx, { id: ctx.place.id, art: `${parkSvg()}${gridSvg(G)}` });
    const { sh } = sc;
    const st = {
      F: S.ball, // the throw of now
      ball: null, // [x, y] of the ball in flight
      arc: null, // [x0, x1] of the trace drawn
      noe: 3, // Noé's place on the snow (null: not here)
      noeHand: true, // Noé can be dragged
      gauges: false,
      found: [], // the places where the ball is in the snow, found
      bucket: null, // a bucket alone on the snow (the predictions)
      hill: false,
      people: '',
    };
    // what the walk reads (apps/web/e2e/snow-week.mjs)
    sh.view.swState = () => ({
      noe: st.noe,
      found: st.found.slice(),
      bucket: st.bucket,
      ball: st.ball,
      F: { ...st.F },
    });

    const h = (x) => ballAt(st.F, x);
    const plate = () => sc.plate('formula', `$h(x) = ${ballTex(st.F)}$`, 480, 196, 'sw-plate--sign');
    const paint = () => {
      let things = '';
      if (st.hill) things += hillSvg(G);
      things += catapultSvg(G, st.hill ? 4 : 0);
      if (st.arc) things += arcSvg(G, st.F, st.arc[1], { x0: st.arc[0], key: 'throw' });
      things += st.found.map((x) => bucketSvg(G, x, { cls: 'is-found', key: `found${x}` })).join('');
      if (st.bucket !== null) things += bucketSvg(G, st.bucket, { key: 'pred' });
      things += zeroSvg(880, SNOW_Y, 0.9);
      if (st.people === 'lou')
        things += personSvg(G.px(-0.9), G.py(4), { name: 'Lou', shirt: '#c58ad8', beanie: '#1f9d6b', s: 0.6 });
      if (st.people === 'hugo')
        things += personSvg(860, 330, { name: 'Hugo', shirt: '#5aa7d8', hair: '#6b4426', s: 0.7 });
      if (st.ball) things += ballSvg(G, st.ball[0], st.ball[1]);
      if (st.gauges && st.noe !== null) things += gaugesSvg(['x', `${st.F.r} − x`], [st.noe, st.F.r - st.noe]);
      sc.set('things', things);
      sc.set('pieces', st.noe === null ? '' : noeSvg(G, st.noe, { piece: st.noeHand }));
    };

    /** A throw played from x0 to x1 (the ball flies, its trace follows), then `done()`. */
    const throwBall = (x0, x1, done, ms = 2200) => {
      ctx.sfx.tap?.();
      st.arc = [x0, x0];
      run(
        ctx,
        x0,
        x1,
        (x) => {
          st.arc = [x0, x];
          st.ball = [x, Math.max(0, h(x))];
          paint();
        },
        () => {
          st.ball = null;
          paint();
          done?.();
        },
        { ms },
      );
    };

    // ── the carry: Noé slides along the snow, magnetic every half metre ──
    const spots = [];
    for (let x = 0; x <= G.xMax; x += 0.5) spots.push({ c: [G.px(x), SNOW_Y - 60], x });
    let onStand = () => {};
    carry(ctx, sc, {
      radius: 40,
      piece: (id) => {
        if (id !== 'noe' || !st.noeHand) return null;
        return {
          at: [G.px(st.noe), SNOW_Y - 60],
          svg: (px) => noeSvg(G, Math.max(0, Math.min(G.xMax, (px - G.px(0)) / G.unit)), { piece: false }),
        };
      },
      targets: () => spots,
      drop: (id, slot) => {
        ctx.touch?.();
        clearVerdict(ctx);
        st.noe = slot.x;
        paint();
        onStand(slot.x);
        return true;
      },
      click: () => {},
    });

    const goals = (k) =>
      sh.goals(
        [
          { text: T.goalBucket, done: k > 0 },
          { text: T.goalSolve, done: k > 1 },
        ],
        'La catapulte',
      );

    // ── VIVRE 1: a throw ──
    const thrown = (next) => {
      st.noe = null;
      plate();
      paint();
      ctx.say(T.hello);
      ctx.afterVoice(
        () =>
          throwBall(0, st.F.r, () => {
            ctx.say(T.thrown);
            ctx.afterVoice(next, 400);
          }),
        300,
      );
    };

    // ── VIVRE 2: Noé's bucket, every place where the ball is at 0 m ──
    const bucket = (next) => {
      goals(0);
      st.noe = 3;
      st.gauges = true;
      paint();
      const card = ctx.el(
        `<div class="sw-q k2-q" data-sw-q><p>${ctx.tex(T.bucketQ)}</p><small>${ctx.tex(T.bucketHow)}</small></div>`,
      );
      const go = ctx.button(T.done, 'ca-done', 'k2-btn--go');
      sh.setDock(card, go);
      onStand = (x) => {
        const y = h(x);
        if (near(y, 0)) {
          if (!st.found.includes(x)) st.found.push(x);
          paint();
          ctx.sfx.good();
          ctx.say(T.bucketOk(fr(x), near(x, 0) ? '$x$' : `$${st.F.r} - x$`), 'good');
          return;
        }
        ctx.sfx.bad();
        if (y < 0) ctx.say(T.bucketFar(fr(x), fr(x), fr(st.F.r - x)), 'bad');
        else ctx.say(T.bucketHigh(fr(x), fr(y)), 'bad');
      };
      let presses = 0;
      go.onclick = () => {
        ctx.touch?.();
        clearVerdict(ctx);
        presses += 1;
        if (presses === 1) ctx.evidence(true, 'produit', 2, st.found.length);
        if (st.found.length < 2) {
          ctx.sfx.bad();
          if (st.found.length === 1) ctx.learn.miss('onezero', {});
          ctx.say(st.found.length ? T.doneMissing : T.doneNone, 'bad');
          return;
        }
        go.disabled = true;
        onStand = () => {};
        if (presses === 1) ctx.learn.ok('produit', 'choose');
        st.noeHand = false;
        goals(1);
        ctx.sfx.good();
        ctx.say(T.bucketAll, 'good');
        ctx.afterVoice(next, 700);
      };
    };

    // ── DIRE ──
    const dire = (next) => {
      sh.goals(null);
      ctx.say(T.dire);
      askChoice(ctx, sh, { q: T.direQ, id: 'ca-dire', list: S.dire, key: 'produit', form: 'explain' }, () => {
        ctx.say(T.named, 'good');
        ctx.afterVoice(next, 700);
      });
    };

    // ── PRÉVOIR: the catapult set otherwise; the bucket TYPED before the throw ──
    const predict = (next) => {
      st.noe = null;
      st.gauges = false;
      st.found = [];
      st.arc = null;
      let k = 0;
      const ask = () => {
        st.F = S.predict[k % S.predict.length];
        st.arc = null;
        st.ball = null;
        st.bucket = null;
        plate();
        paint();
        const r = st.F.r;
        askNumber(
          ctx,
          sh,
          {
            q: T.predictQ(ballTex(st.F)),
            small: T.predictSmall,
            id: `ca-pred-${k}`,
            unit: 'm',
            key: 'produit',
            form: 'predict',
            ev: ['produit', r],
            judge: (v) => {
              if (near(v, r)) return true;
              // the throw is drawn only up to HIS bucket, the ball above it: never as far as the landing
              st.bucket = Math.max(0, Math.min(G.xMax, v));
              st.arc = v > 0 && v < r ? [0, v] : null;
              st.ball = v > 0 && v < r ? [v, h(v)] : null;
              paint();
              let say;
              if (near(v, 0)) say = T.predStart;
              else if (v < 0 || v > r) {
                if (near(v, -r)) ctx.learn.miss('sign', {});
                say = T.predFar(fr(v));
              } else say = T.predMiss(fr(v), fr(h(v)));
              ctx.afterVoice(() => {
                k += 1;
                ask();
              }, 1200);
              return { say, next: true };
            },
          },
          () => {
            st.bucket = r;
            paint();
            throwBall(0, r, () => {
              st.bucket = null;
              st.found = [r];
              paint();
              ctx.say(T.predOk(fr(r)), 'good');
              ctx.afterVoice(next, 800);
            });
          },
        );
      };
      ctx.say(T.predict);
      ctx.afterVoice(ask, 300);
    };

    // ── the throw from the snow hill: −2 cancels the product too ──
    const hill = (next) => {
      st.F = S.hill;
      st.hill = true;
      st.found = [];
      st.bucket = null;
      st.arc = null;
      st.people = 'lou';
      plate();
      paint();
      ctx.say(T.hill);
      ctx.afterVoice(
        () =>
          throwBall(0, st.F.r, () => {
            askChoice(ctx, sh, { q: T.hillQ, id: 'ca-hill', list: S.hillWhy, key: 'produit', form: 'decide' }, () => {
              ctx.say(T.hillOk, 'good');
              ctx.afterVoice(next, 800);
            });
          }),
        300,
      );
    };

    // ── VARIER: Hugo forgets the factor x ──
    const hugo = (next) => {
      st.F = S.ball;
      st.hill = false;
      st.arc = [0, st.F.r];
      st.people = 'hugo';
      plate();
      paint();
      sc.plate('hugo', `Hugo : $0{,}5x(6 - x) = 0$, donc $x = ${S.hugo.says}$`, 480, 260, 'sw-plate--sign is-no');
      ctx.say(T.hugo);
      ctx.afterVoice(() => {
        askChoice(ctx, sh, { q: T.hugoQ, id: 'ca-hugo', list: S.hugoWhy, key: 'produit', form: 'decide' }, () => {
          ctx.say(T.hugoOk, 'good');
          ctx.afterVoice(() => {
            sc.plate('hugo', '');
            st.people = '';
            paint();
            next();
          }, 800);
        });
      }, 400);
    };

    const ecrire = () => {
      sh.setDock();
      ctx.say(T.copy);
      ctx.copyAfterVoice(sh.view, S.copy, (first) => {
        if (first) ctx.learn.ok('produit', 'write');
        ctx.windowOf('produit', () => ctx.finish());
      });
    };

    paint();
    beats([thrown, bucket, dire, predict, hill, hugo, ecrire]).start();
  },
};
