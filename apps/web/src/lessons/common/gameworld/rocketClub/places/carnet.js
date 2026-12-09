/**
 * « Le club fusée » — place A, « Le carnet de vol » (P1: the TABLE OF VALUES, then the points, then the curve). Maya's
 * notebook plans the flight h(t) = t(6 − t). VIVRE: he computes the missing columns (TYPED; a forgotten parenthesis is
 * told by HIS value), Maya writes h(5) by symmetry, then he carries COPIES of the columns onto the grid — each snaps to
 * the nearest crossing; a column laid at (h ; t) is told by HIS point — and launches: the rocket climbs the mast while
 * the camera traces its height, through his points. DIRE (from the table to the curve), PRÉVOIR (a column between two:
 * h(0,5)… TYPED, his point laid where HIS number says, the camera's curve judges, a new column dealt), VARIER (Hugo's
 * h(4) = 20), ÉCRIRE (a brevet table of values), the window `tableau`.
 */
import {
  FLOOR,
  chipSvg,
  dotSvg,
  fieldSvg,
  gridOf,
  gridSvg,
  heightAt,
  mastSvg,
  personSvg,
  rocketSvg,
  tableSvg,
  traceSvg,
  zeroSvg,
} from '../field';
import { askChoice, askNumber, beats, carry, clearVerdict, fly, fr, scene, showGesture } from './common';

/** The notebook: where it lies, the width of a column. */
const TAB = { x: 30, y: 104, cw: 32, hw: 58, rh: 38 };
const colAt = (i) => [TAB.x + TAB.hw + TAB.cw * i + TAB.cw / 2, TAB.y + TAB.rh];

export default {
  enter(ctx) {
    const T = ctx.story.talk.carnet;
    const S = ctx.place.set;
    const F = S.plan;
    const G = gridOf('ca');
    const XS = [0, 1, 2, 3, 4, 5, 6];
    const h = (t) => heightAt(F, t);
    const art = `${fieldSvg(G)}${gridSvg(G)}${mastSvg(G)}`;
    const sc = scene(ctx, { id: ctx.place.id, art });
    const { sh } = sc;
    const st = {
      vals: Object.fromEntries(S.given.map((t) => [t, h(t)])), // the columns written in the notebook
      placed: [0, 6], // the points on the grid (the two ground points are there from the start)
      his: null, // HIS last wrong point [t, y]
      pick: [], // the columns he may carry now
      rocket: 0,
      flame: false,
      trace: null, // the time the trace has reached (null: none)
      extra: [], // his predicted points: [t, v, ok]
      people: 'maya',
    };
    // what the walk reads (apps/web/e2e/rocket-club.mjs)
    sh.view.rcState = () => ({
      vals: { ...st.vals },
      placed: st.placed.slice(),
      his: st.his,
      pick: st.pick.slice(),
      trace: st.trace,
      rocket: st.rocket,
    });

    const paint = () => {
      let things = zeroSvg(92, FLOOR, 0.95);
      if (st.people === 'maya')
        things += personSvg(222, FLOOR, { name: 'Maya', shirt: '#f08a3a', hair: '#2a2320', s: 0.82 });
      if (st.people === 'hugo')
        things += personSvg(222, FLOOR, { name: 'Hugo', shirt: '#5aa7d8', hair: '#6b4426', s: 0.82 });
      if (st.trace !== null) things += traceSvg(G, F, st.trace);
      things += st.placed.map((t) => dotSvg(G, t, h(t), { cls: 'is-ok' })).join('');
      if (st.his) things += dotSvg(G, st.his[0], st.his[1], { cls: 'is-his', key: 'his' });
      things += st.extra.map(([t, v, ok]) => dotSvg(G, t, v, { cls: ok ? 'is-ok' : 'is-his', key: `p${t}` })).join('');
      things += rocketSvg(G, st.rocket, { flame: st.flame });
      sc.set('things', things);
      const mark = Object.fromEntries(st.placed.map((t) => [t, 'is-done']));
      sc.set(
        'pieces',
        tableSvg(TAB.x, TAB.y, {
          xs: XS,
          ys: XS.map((t) => (t in st.vals ? st.vals[t] : null)),
          cw: TAB.cw,
          title: 'Le carnet de vol',
          pick: st.pick,
          mark,
        }),
      );
    };
    sc.plate('formula', '$h(t) = t(6 - t)$', 168, 236, 'rc-plate--sign');

    // ── the carry: a COPY of a column becomes a point on the grid ──
    const lattice = [];
    for (let t = 0; t <= G.xMax; t += 1)
      for (let y = 0; y <= G.yMax; y += 1) lattice.push({ c: [G.px(t), G.py(y)], t, y });
    let afterLay = () => {};
    const lay = (t) => {
      st.placed.push(t);
      st.pick = st.pick.filter((u) => u !== t);
      st.his = null;
      ctx.sfx.good();
      ctx.say(T.pointOk(t, h(t)), 'good');
      paint();
      afterLay();
    };
    carry(ctx, sc, {
      radius: 26,
      copy: () => true,
      piece: (id) => {
        const t = Number(id.slice(3));
        if (!st.pick.includes(t)) return null;
        const i = XS.indexOf(t);
        return { at: colAt(i), svg: (x, y) => chipSvg(x, y, t, st.vals[t], { id: `drag-${t}` }) };
      },
      targets: () => lattice,
      drop: (id, slot) => {
        ctx.touch?.();
        const t = Number(id.slice(3));
        const v = st.vals[t];
        clearVerdict(ctx);
        if (slot.t === t && slot.y === v) {
          lay(t);
          return true;
        }
        st.his = [slot.t, slot.y];
        paint();
        ctx.sfx.bad();
        if (slot.t === v && slot.y === t) {
          ctx.learn.miss('swappoint', {});
          ctx.say(T.pointSwap(t, v), 'bad');
        } else ctx.say(T.pointOther(t, slot.t, slot.y), 'bad');
        return false;
      },
      click: (id) => {
        const t = Number(id.slice(3));
        if (st.pick.includes(t)) lay(t);
      },
    });

    const goals = (k) =>
      sh.goals(
        [
          { text: T.goalCompute, done: k > 0 },
          { text: T.goalPoints, done: k > 1 },
          { text: T.goalLaunch, done: k > 2 },
        ],
        'Le vol prévu',
      );

    // ── VIVRE 1: the columns computed, typed ──
    const compute = (next) => {
      goals(0);
      paint();
      ctx.say(T.hello);
      let k = 0;
      const ask = () => {
        const t = S.compute[k];
        askNumber(
          ctx,
          sh,
          {
            q: T.computeQ(t),
            small: T.computeSmall(t),
            id: `ca-val-${k}`,
            unit: 'm',
            key: 'tableau',
            form: 'choose',
            ev: ['tableau', h(t)],
            judge: (v) => {
              if (v === h(t)) return true;
              if (v === t * F.a - t) return { say: T.computeParen(v, t), family: 'paren' };
              if (v === F.a - t) return { say: T.computeHalf(v, t), family: 'paren' };
              return { say: T.computeOther(v, t) };
            },
          },
          () => {
            st.vals[t] = h(t);
            paint();
            ctx.say(T.computeOk(t, h(t)), 'good');
            k += 1;
            if (k < S.compute.length) ctx.afterVoice(ask, 500);
            else
              ctx.afterVoice(() => {
                st.vals[S.mirror] = h(S.mirror);
                paint();
                ctx.say(T.mirror, 'good');
                ctx.afterVoice(next, 600);
              }, 500);
          },
        );
      };
      ctx.afterVoice(ask, 400);
    };

    // ── VIVRE 2: the columns carried as points ──
    const points = (next) => {
      goals(1);
      st.pick = S.carry.slice();
      paint();
      showGesture(ctx, sh, T.pointsQ, T.pointsHow);
      afterLay = () => {
        if (st.pick.length) return;
        afterLay = () => {};
        ctx.afterVoice(() => {
          ctx.say(T.pointsDone, 'good');
          next();
        }, 500);
      };
    };

    // ── VIVRE 3: the launch — the camera traces the flight through his points ──
    const launch = (next) => {
      goals(2);
      const go = ctx.button(T.launch, 'ca-launch', 'k2-btn--go');
      sh.setDock(go);
      go.onclick = () => {
        ctx.touch?.();
        go.disabled = true;
        st.trace = 0;
        fly(
          ctx,
          F,
          (t, y) => {
            st.trace = t;
            st.rocket = y;
            st.flame = t < 1;
            paint();
          },
          () => {
            st.flame = false;
            goals(3);
            ctx.sfx.great?.();
            ctx.say(T.launched, 'good');
            paint();
            ctx.afterVoice(next, 700);
          },
        );
      };
    };

    // ── DIRE ──
    const dire = (next) => {
      sh.goals(null);
      ctx.say(T.dire);
      askChoice(ctx, sh, { q: T.direQ, id: 'ca-dire', list: S.dire, key: 'tableau', form: 'explain' }, () => {
        ctx.say(T.named, 'good');
        ctx.afterVoice(next, 700);
      });
    };

    // ── PRÉVOIR: a column between two, typed; HIS point laid where his number says ──
    const predict = (next) => {
      let k = 0;
      const ask = () => {
        const t = S.predict[k % S.predict.length];
        askNumber(
          ctx,
          sh,
          {
            q: T.predictQ(fr(t)),
            small: T.predictSmall,
            id: `ca-pred-${k}`,
            unit: 'm',
            key: 'tableau',
            form: 'predict',
            ev: ['tableau', h(t)],
            judge: (v) => {
              if (Math.abs(v - h(t)) < 1e-9) return true;
              const y = Math.max(0, Math.min(G.yMax, v));
              st.extra.push([t, y, false]);
              paint();
              const fam = Math.abs(v - (t * F.a - t)) < 1e-9 ? 'paren' : null;
              if (fam) ctx.learn.miss(fam, {});
              ctx.say(T.predMiss(fr(t), fr(v)), 'bad');
              ctx.afterVoice(() => {
                k += 1;
                ask();
              }, 1200);
              return { next: true };
            },
          },
          () => {
            st.extra.push([t, h(t), true]);
            paint();
            ctx.say(T.predOk(fr(t), fr(h(t))), 'good');
            ctx.afterVoice(next, 800);
          },
        );
      };
      ctx.say(T.predict);
      ctx.afterVoice(ask, 300);
    };

    // ── VARIER: Hugo's notebook, the parenthesis forgotten ──
    const hugo = (next) => {
      st.people = 'hugo';
      paint();
      sc.plate('hugo', `Hugo : $h(${S.hugo.t}) = ${S.hugo.says}$`, 168, 300, 'rc-plate--sign is-no');
      ctx.say(T.hugo);
      ctx.afterVoice(() => {
        askChoice(ctx, sh, { q: T.hugoQ, id: 'ca-hugo', list: S.hugoWhy, key: 'tableau', form: 'decide' }, () => {
          ctx.say(T.hugoOk, 'good');
          ctx.afterVoice(() => {
            sc.plate('hugo', '');
            st.people = 'maya';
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
        if (first) ctx.learn.ok('tableau', 'write');
        ctx.windowOf('tableau', () => ctx.finish());
      });
    };

    paint();
    beats([compute, points, launch, dire, predict, hugo, ecrire]).start();
  },
};
