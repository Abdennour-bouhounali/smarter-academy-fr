/**
 * « Une semaine à la neige » — place C, « Le chalet » (P3: a READING CHECKED BY A CALCULATION). At night the snow piles
 * up on the terrace: d(x) = 0,5x + 3 cm, x hours after it starts; the graduated stake stands beside the height axis, on its scale. VIVRE: the
 * night runs and the snow rises on the stake while its curve is drawn; Tom reads « 7 cm after 8 h » — he CALCULATES
 * d(8) (typed): exact; Lina reads « 6,2 cm after 6,5 h » — d(6,5) = 6,25, so her reading is only approximate, and the
 * equation 0,5x + 3 = 6,2 is solved line by line (typed) for the exact hour. DIRE (to check a reading, compute the image
 * of the number READ), PRÉVOIR (the hour of a height, typed, then the night runs to HIS hour and the stake answers; a
 * new height dealt after a miss), VARIER (Hugo writes a reading without checking it), ÉCRIRE, the window `verifier`.
 */
import {
  dotSvg,
  fr,
  gridSvg,
  nightGrid,
  nightSvg,
  personSvg,
  readSvg,
  snowAt,
  snowTraceSvg,
  stakeSvg,
  zeroSvg,
  DECK_Y,
} from '../field';
import { askChoice, askNumber, beats, run, scene } from './common';

const near = (a, b) => Math.abs(a - b) < 1e-9;

export default {
  enter(ctx) {
    const T = ctx.story.talk.chalet;
    const S = ctx.place.set;
    const F = S.snow;
    const d = (x) => snowAt(F, x);
    const G = nightGrid('ch');
    const sc = scene(ctx, { id: ctx.place.id, art: `${nightSvg()}${gridSvg(G)}` });
    const { sh } = sc;
    const st = {
      t: 0, // the hour of the night shown by the stake
      trace: null, // the curve drawn up to this hour
      reads: [], // [t, y, key, cls]
      dots: [], // [t, y, key, cls]
      people: '',
    };
    // what the walk reads (apps/web/e2e/snow-week.mjs)
    sh.view.swState = () => ({
      t: st.t,
      trace: st.trace,
      reads: st.reads.map((r) => r[2]),
      dots: st.dots.map((r) => r[2]),
    });

    const PEOPLE = {
      tom: { name: 'Tom', shirt: '#f08a3a', hair: '#2a2320' },
      lina: { name: 'Lina', shirt: '#c58ad8', hair: '#3a2418' },
      hugo: { name: 'Hugo', shirt: '#5aa7d8', hair: '#6b4426' },
    };
    const paint = () => {
      let things = '';
      if (st.trace !== null) things += snowTraceSvg(G, F, st.trace);
      things += st.reads.map(([t, y, key, cls]) => readSvg(G, t, y, { key, cls })).join('');
      things += st.dots.map(([t, y, key, cls]) => dotSvg(G, t, y, { key, cls })).join('');
      things += stakeSvg(G, d(st.t), { clock: st.t });
      things += zeroSvg(196, DECK_Y, 0.95);
      if (PEOPLE[st.people]) things += personSvg(884, DECK_Y, { ...PEOPLE[st.people], s: 0.74 });
      sc.set('things', things);
    };
    sc.plate('formula', '$d(x) = 0{,}5x + 3$', 640, 70, 'sw-plate--sign');
    const sheet = (html) => sc.plate('sheet', html, 640, 150, 'sw-plate--sheet');

    /** The night runs from the hour shown to `to`: the snow rises on the stake. */
    const night = (to, done, ms = 2400) =>
      run(
        ctx,
        st.t,
        to,
        (t) => {
          st.t = t;
          if (st.trace !== null) st.trace = Math.max(st.trace, t);
          paint();
        },
        done,
        { ms },
      );

    const goals = (k) =>
      sh.goals(
        [
          { text: T.goalTom, done: k > 0 },
          { text: T.goalLina, done: k > 1 },
        ],
        'La neige de la nuit',
      );

    // ── VIVRE 1: the night runs, the curve is drawn ──
    const start = (next) => {
      paint();
      ctx.say(T.hello);
      ctx.afterVoice(() => {
        st.trace = 0;
        run(
          ctx,
          0,
          G.xMax,
          (t) => {
            st.t = t;
            st.trace = t;
            paint();
          },
          () => ctx.later(next, 500),
          { ms: 3200 },
        );
      }, 300);
    };

    /** d(x) of a reading, TYPED: `done()` once right. */
    const calc = (x, q, small, id, ev, done) =>
      askNumber(
        ctx,
        sh,
        {
          q,
          small,
          id,
          unit: 'cm',
          before: `$d(${fr(x).replace(',', '{,}')}) =$`,
          ev: ev ? ['verifier', d(x)] : null,
          judge: (v) => (near(v, d(x)) ? true : { say: T.calcNo(fr(v)) }),
        },
        done,
      );

    // ── VIVRE 2: Tom's reading, calculated ──
    const tom = (next) => {
      goals(0);
      st.people = 'tom';
      st.reads.push([S.tom.read, S.tom.y, 'tom', '']);
      paint();
      ctx.say(T.tom);
      ctx.afterVoice(
        () =>
          calc(S.tom.read, T.tomQ, T.tomSmall, 'ch-tom', true, () => {
            st.dots.push([S.tom.read, d(S.tom.read), 'tom', 'is-ok']);
            sheet(`$d(8) = 0{,}5 \\times 8 + 3 = 7$`);
            paint();
            ctx.say(T.tomOk, 'good');
            ctx.afterVoice(next, 700);
          }),
        300,
      );
    };

    // ── VIVRE 3: Lina's reading — only approximate; the equation gives the exact hour ──
    const lina = (next) => {
      goals(1);
      sheet('');
      st.people = 'lina';
      st.reads.push([S.lina.read, S.lina.y, 'lina', '']);
      paint();
      ctx.say(T.lina);
      const y = S.lina.y;
      const x = (y - F.b) / F.a;
      const solve2 = () =>
        askNumber(
          ctx,
          sh,
          {
            q: T.solve2Q,
            small: T.solveSmall,
            id: 'ch-solve-2',
            before: '$x =$',
            unit: 'h',
            key: 'verifier',
            form: 'choose',
            judge: (v) => {
              if (near(v, x)) return true;
              if (near(v, (y - F.b) * F.a)) return { say: T.solveNo(fr(v)), family: 'order' };
              return { say: T.solveNo(fr(v)) };
            },
          },
          () => {
            sheet(`$0{,}5x + 3 = 6{,}2$ &nbsp;⟹&nbsp; $0{,}5x = 3{,}2$ &nbsp;⟹&nbsp; $x = 6{,}4$`);
            st.dots.push([x, y, 'exact', 'is-ok']);
            paint();
            goals(2);
            ctx.say(T.solveOk, 'good');
            ctx.afterVoice(next, 700);
          },
        );
      const solve1 = () => {
        sheet('$0{,}5x + 3 = 6{,}2$');
        askNumber(
          ctx,
          sh,
          {
            q: T.solve1Q,
            small: T.solveSmall,
            id: 'ch-solve-1',
            before: '$0{,}5x =$',
            judge: (v) => {
              if (near(v, y - F.b)) return true;
              if (near(v, y + F.b)) return { say: T.solveNo(fr(v)), family: 'fee' };
              return { say: T.solveNo(fr(v)) };
            },
          },
          () => ctx.later(solve2, 400),
        );
      };
      ctx.afterVoice(
        () =>
          calc(S.lina.read, T.linaCalcQ, T.linaCalcSmall, 'ch-lina', false, () => {
            st.dots.push([S.lina.read, d(S.lina.read), 'lina', 'is-calc']);
            sheet(`$d(6{,}5) = 0{,}5 \\times 6{,}5 + 3 = 6{,}25$`);
            paint();
            askChoice(
              ctx,
              sh,
              { q: T.linaQ, id: 'ch-lina-q', list: S.linaWhy, key: 'verifier', form: 'decide' },
              () => {
                ctx.say(T.linaOk, 'good');
                ctx.afterVoice(solve1, 500);
              },
            );
          }),
        300,
      );
    };

    // ── DIRE ──
    const dire = (next) => {
      sh.goals(null);
      st.people = '';
      paint();
      ctx.say(T.dire);
      askChoice(ctx, sh, { q: T.direQ, id: 'ch-dire', list: S.dire, key: 'verifier', form: 'explain' }, () => {
        ctx.say(T.named, 'good');
        ctx.afterVoice(next, 700);
      });
    };

    // ── PRÉVOIR: the hour of a height, typed; the night runs to HIS hour, the stake answers ──
    const predict = (next) => {
      sheet('');
      st.reads = [];
      st.dots = [];
      paint();
      let k = 0;
      const ask = () => {
        const y = S.predict[k % S.predict.length];
        const x = (y - F.b) / F.a;
        st.t = 0;
        st.trace = 0; // the curve hidden: he announces the hour by the calculation, the night draws it up to HIS hour
        paint();
        askNumber(
          ctx,
          sh,
          {
            q: T.predictQ(y),
            small: T.predictSmall,
            id: `ch-pred-${k}`,
            unit: 'h',
            key: 'verifier',
            form: 'predict',
            ev: ['verifier', x],
            judge: (v) => {
              if (near(v, x)) return true;
              const t = Math.max(0, Math.min(G.xMax, v));
              st.t = t;
              st.trace = t;
              st.dots.push([t, d(t), `p${k}`, 'is-his']);
              paint();
              const fam = near(v, d(y)) ? 'image' : near(v, y / F.a) ? 'fee' : null;
              if (fam) ctx.learn.miss(fam, {});
              ctx.afterVoice(() => {
                k += 1;
                ask();
              }, 1200);
              return { say: T.predMiss(fr(v), fr(d(t))), next: true };
            },
          },
          () =>
            night(x, () => {
              st.dots.push([x, y, `p${k}`, 'is-ok']);
              paint();
              ctx.say(T.predOk(fr(x), fr(y)), 'good');
              ctx.afterVoice(next, 800);
            }),
        );
      };
      ctx.say(T.predict);
      ctx.afterVoice(ask, 300);
    };

    // ── VARIER: Hugo writes a reading without checking it ──
    const hugo = (next) => {
      st.t = G.xMax;
      st.trace = G.xMax;
      st.dots = [];
      st.people = 'hugo';
      st.reads = [[S.hugo.read, S.hugo.y, 'hugo', 'is-no']];
      paint();
      sc.plate('hugo', `Hugo : « ${S.hugo.y} cm au bout de ${S.hugo.read} h »`, 640, 150, 'sw-plate--sign is-no');
      ctx.say(T.hugo);
      ctx.afterVoice(() => {
        askChoice(ctx, sh, { q: T.hugoQ, id: 'ch-hugo', list: S.hugoWhy, key: 'verifier', form: 'decide' }, () => {
          st.dots.push([S.hugo.read, d(S.hugo.read), 'hugo', 'is-ok']);
          paint();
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
        if (first) ctx.learn.ok('verifier', 'write');
        ctx.windowOf('verifier', () => ctx.finish());
      });
    };

    paint();
    beats([start, tom, lina, dire, predict, hugo, ecrire]).start();
  },
};
