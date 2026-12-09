/**
 * « Le club fusée » — place B, « La vidéo du tir » (P2: the IMAGE read on a curve, then in a table). The second rocket
 * has a parachute and no formula: the camera traces its flight. VIVRE: he slides the video's PLAYHEAD along the time
 * axis (magnetic to each second); the rocket takes its place on the mast — the height axis — and the reading's dotted
 * path joins them; he TYPES the height (the time typed instead is told: « the height is read on the mast »); then the
 * altimeter's table (h(2) read backwards is told by HIS number). DIRE (the path of a reading), PRÉVOIR (h(9)… announced
 * BEFORE the video moves: the video moves and the rocket says it; a new time dealt), VARIER (Tom read « the image of
 * 2 » from the mast), ÉCRIRE, the window `image`.
 */
import {
  FLOOR,
  fieldSvg,
  gridOf,
  gridSvg,
  heightAt,
  landAt,
  mastSvg,
  personSvg,
  playheadSvg,
  readingSvg,
  rocketSvg,
  tableSvg,
  traceSvg,
  zeroSvg,
} from '../field';
import { askChoice, askNumber, beats, carry, clearVerdict, fly, scene, showGesture } from './common';

const HEAD_Y = FLOOR + 36;

export default {
  enter(ctx) {
    const T = ctx.story.talk.video;
    const S = ctx.place.set;
    const F = S.flight;
    const G = gridOf('vi');
    const h = (t) => heightAt(F, t);
    const art = `${fieldSvg(G)}${gridSvg(G)}${mastSvg(G)}`;
    const sc = scene(ctx, { id: ctx.place.id, art });
    const { sh } = sc;
    const st = {
      trace: null,
      rocket: 0,
      t: 0, // the rocket's own time (its parachute is open after the top)
      head: 0, // the playhead's time (HIS)
      headOn: false, // the playhead can be dragged
      read: false, // the reading's dotted path is drawn
      want: null, // the time asked now
      onHead: null,
      log: false,
      tom: false,
      people: 'tom',
    };
    sh.view.rcState = () => ({ head: st.head, headOn: st.headOn, want: st.want, rocket: st.rocket, trace: st.trace });

    const paint = () => {
      let things = zeroSvg(92, FLOOR, 0.95);
      things += personSvg(222, FLOOR, { name: 'Tom', shirt: '#7cc28a', hair: '#1f1a17', s: 0.82, cam: true });
      if (st.trace !== null) things += traceSvg(G, F, st.trace);
      if (st.read) things += readingSvg(G, st.head, h(st.head));
      if (st.tom)
        things += `<path d="M${G.gx} ${G.py(2)}H${G.px(10)}V${FLOOR}" class="rc-read__path rc-read--no" data-rc-tom/>`;
      things += rocketSvg(G, st.rocket, { chute: st.t > F.top });
      sc.set('things', things);
      let pieces = '';
      if (st.headOn || st.read) pieces += playheadSvg(G, st.head);
      if (st.log)
        pieces += tableSvg(30, 104, {
          xs: S.log,
          ys: S.log.map((t) => h(t)),
          cw: 32,
          title: 'L’altimètre',
        });
      sc.set('pieces', pieces);
    };

    /** The playhead set at t: the rocket on the mast at its height, the reading's path. */
    const setHead = (t) => {
      st.head = t;
      st.t = t;
      st.rocket = h(t);
      st.read = true;
      paint();
    };
    const ticks = Array.from({ length: landAt(F) + 1 }, (_, t) => ({ c: [G.px(t), HEAD_Y], t }));
    carry(ctx, sc, {
      radius: 24,
      piece: (id) =>
        id === 'playhead' && st.headOn
          ? {
              at: [G.px(st.head), HEAD_Y],
              svg: (x) =>
                playheadSvg(G, Math.round(Math.max(0, Math.min(G.xMax, (x - G.gx) / G.unit)) * 10) / 10, {
                  id: 'drag',
                }),
            }
          : null,
      targets: () => ticks,
      drop: (id, slot) => {
        ctx.touch?.();
        clearVerdict(ctx);
        setHead(slot.t);
        st.onHead?.(slot.t);
        return true;
      },
      click: (id) => {
        if (id !== 'playhead' || !st.headOn || st.want === null) return;
        setHead(st.want);
        st.onHead?.(st.want);
      },
    });

    const goals = (k) =>
      sh.goals(
        [...S.reads.map((t, i) => ({ text: T.goal(t), done: k > i })), { text: T.goalLog, done: k > S.reads.length }],
        'La vidéo',
      );

    // ── VIVRE 1: the flight filmed ──
    const film = (next) => {
      paint();
      ctx.say(T.hello);
      ctx.afterVoice(() => {
        st.trace = 0;
        fly(
          ctx,
          F,
          (t, y) => {
            st.trace = t;
            st.t = t;
            st.rocket = y;
            paint();
          },
          () => {
            ctx.say(T.filmed);
            ctx.afterVoice(next, 500);
          },
          { ms: 4200 },
        );
      }, 300);
    };

    // ── VIVRE 2: the playhead slid to a time, the height read on the mast ──
    const reads = (next) => {
      goals(0);
      st.rocket = 0;
      st.t = 0;
      st.head = 0;
      st.headOn = true;
      paint();
      let k = 0;
      const slide = () => {
        const t = S.reads[k];
        st.want = t;
        showGesture(ctx, sh, T.slideQ(t), T.slideHow);
        st.onHead = (x) => {
          if (x !== t) {
            ctx.sfx.bad();
            ctx.say(T.slideWrong(x, t), 'bad');
            return;
          }
          st.onHead = null;
          ctx.sfx.tap?.();
          askNumber(
            ctx,
            sh,
            {
              q: T.readQ(t),
              small: T.readSmall,
              id: `vi-read-${k}`,
              unit: 'm',
              key: 'image',
              form: 'read',
              ev: ['image', h(t)],
              judge: (v) => {
                if (v === h(t)) return true;
                if (v === t) return { say: T.readAxis(v, t), family: 'axis' };
                return { say: T.readOther(v) };
              },
            },
            () => {
              ctx.say(T.readOk(t, h(t)), 'good');
              k += 1;
              goals(k);
              if (k < S.reads.length) ctx.afterVoice(slide, 600);
              else {
                st.want = null;
                st.headOn = false;
                ctx.afterVoice(next, 600);
              }
            },
          );
        };
      };
      slide();
    };

    // ── VIVRE 3: the altimeter's table ──
    const log = (next) => {
      st.log = true;
      st.read = false;
      paint();
      ctx.say(T.log);
      const t = S.logAsk;
      const back = Array.from({ length: landAt(F) + 1 }, (_, u) => u).filter((u) => h(u) === t);
      ctx.afterVoice(() => {
        askNumber(
          ctx,
          sh,
          {
            q: T.logQ(t),
            small: T.logSmall,
            id: 'vi-log',
            unit: 'm',
            key: 'image',
            form: 'read',
            ev: ['image', h(t)],
            judge: (v) => {
              if (v === h(t)) return true;
              if (back.includes(v)) return { say: T.logSwap(v, t), family: 'axis' };
              return { say: T.logOther(v, t) };
            },
          },
          () => {
            goals(S.reads.length + 1);
            ctx.say(T.logOk(t, h(t)), 'good');
            ctx.afterVoice(next, 700);
          },
        );
      }, 300);
    };

    // ── DIRE ──
    const dire = (next) => {
      sh.goals(null);
      st.log = false;
      paint();
      ctx.say(T.dire);
      askChoice(ctx, sh, { q: T.direQ, id: 'vi-dire', list: S.dire, key: 'image', form: 'explain' }, () => {
        ctx.say(T.named, 'good');
        ctx.afterVoice(next, 700);
      });
    };

    // ── PRÉVOIR: the height announced before the video moves ──
    const predict = (next) => {
      let k = 0;
      const play = (t, then) => {
        st.read = false;
        fly(
          ctx,
          F,
          (u, y) => {
            st.head = Math.round(u * 10) / 10;
            st.t = u;
            st.rocket = y;
            paint();
          },
          () => {
            setHead(t);
            then();
          },
          { t1: t, ms: 2600 },
        );
      };
      const ask = () => {
        const t = S.predict[k % S.predict.length];
        st.head = 0;
        st.t = 0;
        st.rocket = 0;
        st.read = false;
        paint();
        askNumber(
          ctx,
          sh,
          {
            q: T.predictQ(t),
            small: T.predictSmall,
            id: `vi-pred-${k}`,
            unit: 'm',
            key: 'image',
            form: 'predict',
            ev: ['image', h(t)],
            judge: (v) => {
              if (v === h(t)) return true;
              if (v === t) ctx.learn.miss('axis', {});
              play(t, () => {
                ctx.say(T.predMiss(t, v), 'bad');
                ctx.afterVoice(() => {
                  k += 1;
                  ask();
                }, 1200);
              });
              return { next: true };
            },
          },
          () =>
            play(t, () => {
              ctx.say(T.predOk(t, h(t)), 'good');
              ctx.afterVoice(next, 800);
            }),
        );
      };
      ctx.say(T.predict);
      ctx.afterVoice(ask, 300);
    };

    // ── VARIER: Tom started from the mast ──
    const tom = (next) => {
      st.read = false;
      st.tom = true;
      paint();
      sc.plate('tom', `Tom : l’image de ${S.tom.t} est ${S.tom.says}`, 168, 300, 'rc-plate--sign is-no');
      ctx.say(T.tom);
      ctx.afterVoice(() => {
        askChoice(ctx, sh, { q: T.tomQ, id: 'vi-tom', list: S.tomWhy, key: 'image', form: 'decide' }, () => {
          ctx.say(T.tomOk, 'good');
          ctx.afterVoice(() => {
            st.tom = false;
            sc.plate('tom', '');
            setHead(S.tom.t);
            ctx.later(next, 900);
          }, 600);
        });
      }, 400);
    };

    const ecrire = () => {
      sh.setDock();
      ctx.say(T.copy);
      ctx.copyAfterVoice(sh.view, S.copy, (first) => {
        if (first) ctx.learn.ok('image', 'write');
        ctx.windowOf('image', () => ctx.finish());
      });
    };

    paint();
    beats([film, reads, log, dire, predict, tom, ecrire]).start();
  },
};
