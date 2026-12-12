/**
 * « Les carreaux de ciment » — place 2, « La rosace » (P2, rosace: a rosace's centre, angle and axes). The carreau fleur
 * drawn big on the workshop's table; a tracing pinned at its centre copies it. VIVRE 1: he turns the tracing by its
 * grip, freely — it lies on the petals again only where the turned point set lies on the panel's (a coincidence test,
 * never a snap: field.js › backOn); released there it settles; the smallest such turn is the rosace's angle (a bigger
 * one: « cherche plus petit »; elsewhere: HIS angle told). VIVRE 2: a rule through the centre, turned by its end
 * (7,5° snaps), and « Plier »: the folded tracing lies on the rosace (an axis, drawn) or not (HIS angle told); three
 * found, he counts them all. VIVRE 3: two more rosaces, the angle TYPED, the tracing turned by HIS angle. DIRE,
 * PRÉVOIR (12, 18 petals typed; a miss: a new rosace), VARIER (every 18°: how many petals; the pinwheel folded: no
 * axis; Enzo's « 4 arms, 4 axes »), ÉCRIRE. Design: docs/reports/DESIGN_2D_FRISES_PAVAGES_ROSACES.md « Place 2 ».
 */
import {
  ARM,
  ROS,
  angleOf,
  arcSvg,
  backOn,
  foldsOn,
  handleSvg,
  label,
  norm180,
  norm360,
  pts,
  reflectAll,
  rosaceDecor,
  rosaceOf,
  rosaceSvg,
  rosPx,
  rot,
  rotAll,
  round,
  who,
  zeroSvg,
} from '../field';
import { askChoice, askNumber, beats, clearVerdict, dock, glideValue, handle, row, scene } from './common';

/** The grip's distance from the centre (px), past the petals' tips. */
const GRIP = 316;
/** A typed turn lands back exactly when n turns of it make whole turns. PURE. */
const exactBack = (n, a) => Math.abs((a * n) / 360 - Math.round((a * n) / 360)) < 1e-9;

export default {
  enter(ctx) {
    const T = ctx.story.talk.rosace;
    const S = ctx.place.set;
    const KEY = ctx.place.key;
    const sc = scene(ctx, { id: ctx.place.id, art: rosaceDecor() });
    const { sh } = sc;
    const st = {
      phase: 'intro',
      n: S.first,
      polys: rosaceOf(S.first),
      shown: null, // how many petals are drawn (null: all)
      theta: 0, // the tracing's turn
      tracing: false,
      grip: null, // 'turn' | 'fold' | null
      fold: 0, // the rule's angle
      axes: [], // the axes found (degrees, [0, 180))
      folded: null, // the tracing folded (px points) shown after « Plier »
      people: ['Léon'],
      formula: '',
      arc: null,
    };
    sh.view.twState = () => ({
      phase: st.phase,
      n: st.n,
      theta: round(st.theta, 3),
      fold: st.fold,
      axes: st.axes.slice(),
      grip: st.grip,
      back: st.tracing && backOn(st.polys, st.theta),
    });

    const paint = () => {
      const polys = st.shown === null ? st.polys : st.polys.slice(0, st.shown);
      let things = rosaceSvg(polys);
      things += `<circle cx="${ROS.x}" cy="${ROS.y}" r="6" class="tw-centre"/>${label(ROS.x + 14, ROS.y + 26, 'O', 'tw-caption tw-caption--halo', 'start')}`;
      st.axes.forEach((a) => {
        const [x1, y1] = rosPx(rot([330, 0], a));
        const [x2, y2] = rosPx(rot([-330, 0], a));
        things += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="tw-axis is-found"/>`;
      });
      if (st.arc) things += arcSvg(ROS.x, ROS.y, 120, st.arc[0], st.arc[1], 'tw-arc');
      things += zeroSvg(58, 704, 0.84);
      st.people.forEach((p, i) => {
        things += who(p, 140 + i * 72, 704);
      });
      sc.set('things', things);
      let pieces = '';
      if (st.tracing) {
        const on = backOn(st.polys, st.theta);
        const turned = st.polys.map((p) => rotAll(p, st.theta));
        pieces += `<g class="tw-rtracing${on ? ' is-on' : ''}" data-tw-rtracing>${turned.map((p) => `<polygon points="${pts(p.map(rosPx))}"/>`).join('')}</g>`;
      }
      if (st.folded)
        pieces += `<g class="tw-rtracing is-folded">${st.folded.map((p) => `<polygon points="${pts(p.map(rosPx))}"/>`).join('')}</g>`;
      sc.set('pieces', pieces);
      let front = '';
      if (st.grip === 'turn') {
        const [x, y] = rosPx(rot([GRIP, 0], st.theta));
        front += `<line x1="${ROS.x}" y1="${ROS.y}" x2="${x}" y2="${y}" class="tw-arm"/>`;
        front += handleSvg('turn', x, y, { icon: '⟳' });
      }
      if (st.grip === 'fold') {
        const [x1, y1] = rosPx(rot([GRIP, 0], st.fold));
        const [x2, y2] = rosPx(rot([-GRIP, 0], st.fold));
        front += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="tw-rule"/>`;
        front += handleSvg('fold', x1, y1, { icon: '↔' });
      }
      front += `<circle cx="${ROS.x}" cy="${ROS.y}" r="10" class="tw-pin-head"/>`;
      sc.set('front', front);
      sc.plate('formula', st.formula, 480, 34, 'tw-formula');
      if (st.grip === 'turn' || (st.tracing && st.phase.startsWith('type'))) {
        const t = norm180(st.theta);
        sc.plate(
          'read',
          t ? `$${Math.abs(Math.round(t * 10) / 10)}^\\circ$ ${t > 0 ? '↺' : '↻'}` : '$0^\\circ$',
          ROS.x,
          ROS.y + 52,
          'tw-read',
        );
      } else if (st.grip === 'fold')
        sc.plate(
          'read',
          `$${String(norm360(st.fold) % 180).replace('.', '{,}')}^\\circ$`,
          ROS.x,
          ROS.y + 52,
          'tw-read',
        );
      else sc.plate('read', '', 0, 0);
    };

    // ── the hand: the tracing's grip turned freely, the rule's end turned (7,5° snaps) ──
    let from = null;
    const release = { turn: null };
    handle(ctx, sc, {
      live: (id) => (id === 'turn' && st.grip === 'turn') || (id === 'fold' && st.grip === 'fold'),
      start: (id, at) => {
        from = { a: angleOf([at[0] - ROS.x, ROS.y - at[1]]), theta: st.theta };
      },
      move: (id, at) => {
        const a = angleOf([at[0] - ROS.x, ROS.y - at[1]]);
        clearVerdict(ctx);
        if (id === 'turn') {
          const was = backOn(st.polys, st.theta);
          st.theta = norm360(from.theta + norm180(a - from.a));
          from = { a, theta: st.theta };
          if (!was && backOn(st.polys, st.theta)) ctx.sfx.tap?.();
        } else {
          const f = Math.round(a / 7.5) * 7.5;
          if (f === st.fold) return;
          ctx.sfx.tap?.();
          st.fold = norm360(f);
          st.folded = null;
        }
        paint();
      },
      end: (id, _at, moved) => {
        if (id === 'turn' && moved) release.turn?.();
      },
    });

    const goals = (k) =>
      sh.goals(
        [
          { text: T.goalTurn, done: k > 0 },
          { text: T.goalFold, done: k > 1 },
          { text: T.goalType, done: k > 2 },
        ],
        ctx.place.name,
      );
    const show = (n, motif) => {
      st.n = n;
      st.polys = rosaceOf(n, motif);
      st.theta = 0;
      st.folded = null;
      st.arc = null;
    };

    // ── VIVRE 1: the pinned tracing turned until it lies on the petals ──
    const live1 = (next) => {
      st.phase = 'turn';
      show(S.first);
      paint();
      ctx.say(T.hello);
      ctx.afterVoice(() => {
        ctx.say(T.words);
        ctx.afterVoice(() => {
          goals(0);
          st.tracing = true;
          paint();
          ctx.say(T.leon);
          ctx.afterVoice(() => {
            st.grip = 'turn';
            paint();
            dock(ctx, sh, T.turnQ, T.turnHow);
            const step = 360 / st.n;
            release.turn = () => {
              if (!backOn(st.polys, st.theta)) {
                ctx.sfx.bad();
                ctx.say(T.noBack(Math.round(norm180(st.theta))), 'bad');
                return;
              }
              // it settles where it lies on the petals
              const k = Math.round(st.theta / step);
              st.theta = norm360(k * step);
              const t = Math.abs(norm180(st.theta));
              paint();
              if (t < 1e-6) return;
              if (Math.abs(t - step) > 1e-6) {
                ctx.sfx.bad();
                ctx.say(T.bigger(t), 'bad');
                return;
              }
              release.turn = null;
              st.grip = null;
              ctx.sfx.good();
              ctx.learn.ok(KEY, 'explore');
              st.arc = [90, norm180(st.theta)];
              st.formula = '$8 \\times 45^\\circ = 360^\\circ$';
              sh.setDock();
              paint();
              ctx.say(T.turnOk, 'good');
              ctx.afterVoice(() => {
                goals(1);
                next();
              }, 700);
            };
          }, 200);
        }, 300);
      }, 300);
    };

    /** THE FOLDS: the rule turned, « Plier »; `enough(found, tries)` → true ends it; `then()`. */
    const folds = ({ q, how, enough }, then) => {
      st.grip = 'fold';
      st.fold = 30;
      st.theta = 0;
      st.tracing = false;
      let tries = 0;
      const go = ctx.button(T.foldBtn, 'ro-fold', 'k2-btn--go');
      go.onclick = () => {
        if (st.grip !== 'fold') return;
        ctx.touch?.();
        clearVerdict(ctx);
        tries += 1;
        st.folded = st.polys.map((p) => reflectAll(p, [0, 0], rot([100, 0], st.fold)));
        const a = norm360(st.fold) % 180;
        if (!foldsOn(st.polys, st.fold)) {
          ctx.sfx.bad();
          paint();
          ctx.say(T.foldNo(a), 'bad');
        } else if (st.axes.some((x) => Math.abs(x - a) < 1e-6)) {
          paint();
          ctx.say(T.foldAgain, 'bad');
        } else {
          ctx.sfx.good();
          st.axes.push(a);
          paint();
          ctx.say(T.foldOk, 'good');
        }
        if (enough(st.axes.length, tries)) {
          st.grip = null;
          go.disabled = true;
          ctx.afterVoice(then, 600);
        }
      };
      dock(ctx, sh, q, how, row(ctx, [go]));
      paint();
    };

    // ── VIVRE 2: the folds, then all the axes counted ──
    const live2 = (next) => {
      st.phase = 'fold';
      st.formula = '';
      st.arc = null;
      st.people = ['Romy'];
      paint();
      ctx.say(T.fold);
      ctx.afterVoice(
        () =>
          folds({ q: T.foldQ, how: T.foldHow, enough: (found) => found >= S.axesFound }, () => {
            st.folded = null;
            paint();
            askNumber(
              ctx,
              sh,
              {
                q: T.countQ,
                small: T.countSmall,
                id: 'ro-count',
                key: KEY,
                form: 'apply',
                judge: (v) => (v === 8 ? true : { say: T.countNo(v), family: v === 4 ? 'axes' : undefined }),
              },
              () => {
                st.axes = [0, 22.5, 45, 67.5, 90, 112.5, 135, 157.5];
                st.formula = '$8$ pétales symétriques : $8$ axes';
                sh.setDock();
                paint();
                ctx.say(T.countOk, 'good');
                ctx.afterVoice(() => {
                  goals(2);
                  next();
                }, 700);
              },
            );
          }),
        300,
      );
    };

    /** A TYPED ANGLE for a rosace of n: the tracing turns by HIS angle; → `verdict` true / { say }. */
    const typed = (n, { id, q, form, onMiss }, done) => {
      show(n);
      st.axes = [];
      st.tracing = true;
      st.grip = null;
      paint();
      askNumber(
        ctx,
        sh,
        {
          q,
          small: T.typeSmall,
          id,
          unit: '°',
          key: KEY,
          form,
          judge: (v) => {
            const from0 = st.theta;
            glideValue(
              ctx,
              from0,
              v,
              (t) => {
                st.theta = t;
                paint();
              },
              () => {
                st.theta = norm360(v);
                paint();
              },
              { n: 14, ms: 36 },
            );
            const step = 360 / n;
            if (exactBack(n, v) && Math.abs(Math.abs(norm180(v)) - step) < 1e-9) return true;
            const say = exactBack(n, v) && Math.abs(norm180(v)) > 1e-9 ? T.typeBig(v) : T.typeNo(v);
            return onMiss ? onMiss(v, say) : { say, family: Math.abs(v - n) < 1e-9 ? 'angle-n' : undefined };
          },
        },
        (v, first) => done(v, first),
      );
    };

    // ── VIVRE 3: two rosaces, the angle typed ──
    const live3 = (next) => {
      st.phase = 'type';
      st.people = ['Mme Achour'];
      st.formula = '';
      ctx.say(T.type);
      let i = 0;
      const one = () => {
        const n = S.typed[i];
        st.phase = `type-${n}`;
        typed(n, { id: `ro-type-${n}`, q: T.typeQ(n), form: 'apply' }, () => {
          st.formula = `$${n} \\times ${360 / n}^\\circ = 360^\\circ$`;
          paint();
          ctx.say(T.typeOk, 'good');
          i += 1;
          ctx.afterVoice(() => {
            if (i < S.typed.length) one();
            else {
              goals(3);
              next();
            }
          }, 700);
        });
      };
      ctx.afterVoice(one, 300);
    };

    // ── DIRE ──
    const dire = (next) => {
      sh.goals(null);
      st.phase = 'dire';
      st.tracing = false;
      show(S.first);
      st.formula = '$\\alpha = 360^\\circ \\div n$';
      paint();
      askChoice(ctx, sh, { q: T.dire1Q, id: 'ro-dire1', list: S.dire1, key: KEY, form: 'explain' }, () => {
        ctx.say(T.named1, 'good');
        ctx.afterVoice(() => {
          st.axes = [0, 22.5, 45, 67.5, 90, 112.5, 135, 157.5];
          paint();
          askChoice(ctx, sh, { q: T.dire2Q, id: 'ro-dire2', list: S.dire2, key: KEY, form: 'explain' }, () => {
            ctx.say(T.named2, 'good');
            st.axes = [];
            ctx.afterVoice(next, 700);
          });
        }, 500);
      });
    };

    // ── PRÉVOIR: the angle of a rosace typed BEFORE it turns; a miss: a new rosace ──
    const predict = (next) => {
      st.phase = 'predict';
      st.people = ['Malik'];
      let k = 0;
      let first = true;
      const deal = () => {
        const n = S.predict[k % S.predict.length];
        st.phase = `predict-${n}`;
        st.formula = `$${n}$ pétales`;
        typed(
          n,
          {
            id: `ro-pred-${k}`,
            q: T.typeQ(n),
            form: null,
            onMiss: (v, say) => {
              first = false;
              // planned once his verdict is said (askNumber says it after this judge returns)
              ctx.later(
                () =>
                  ctx.afterVoice(() => {
                    ctx.say(T.next);
                    ctx.afterVoice(() => {
                      k += 1;
                      deal();
                    }, 300);
                  }, 1500),
                0,
              );
              return { say, next: true, family: Math.abs(v - n) < 1e-9 ? 'angle-n' : undefined };
            },
          },
          () => {
            if (first) ctx.learn.ok(KEY, 'predict');
            ctx.say(T.predOk, 'good');
            sh.setDock();
            ctx.afterVoice(() => {
              askChoice(ctx, sh, { q: T.whyQ, id: 'ro-why', list: S.whyList, key: KEY, form: 'explain' }, () => {
                ctx.say(T.whyOk, 'good');
                ctx.afterVoice(next, 700);
              });
            }, 800);
          },
        );
      };
      ctx.say(T.predict);
      ctx.afterVoice(deal, 300);
    };

    // ── VARIER: every 18° — how many petals? ──
    const reverse = (next) => {
      st.phase = 'reverse';
      st.tracing = false;
      const n = 360 / S.reverse.every;
      show(n);
      st.shown = 2;
      st.arc = [90, S.reverse.every];
      st.formula = '';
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
              id: 'ro-reverse',
              key: KEY,
              form: 'reverse',
              judge: (v) =>
                v === n ? true : { say: T.reverseNo(v), family: v === S.reverse.every ? 'angle-n' : undefined },
            },
            () => {
              st.shown = null;
              st.formula = `$${n} \\times ${S.reverse.every}^\\circ = 360^\\circ$`;
              paint();
              ctx.say(T.reverseOk, 'good');
              ctx.afterVoice(next, 900);
            },
          ),
        300,
      );
    };

    // ── VARIER: the pinwheel — it turns back every 90°, but no fold works ──
    const trap = (next) => {
      st.phase = 'trap';
      st.people = ['Enzo'];
      show(S.moulin, ARM);
      st.shown = null;
      st.arc = null;
      st.formula = '';
      paint();
      ctx.say(T.trap);
      ctx.afterVoice(() => {
        ctx.say(T.trapTurn);
        ctx.afterVoice(
          () =>
            folds({ q: T.foldQ, how: '', enough: (_f, tries) => tries >= 2 }, () => {
              st.folded = null;
              paint();
              askChoice(ctx, sh, { q: T.trapQ, id: 'ro-trap', list: S.moulinList, key: KEY, form: 'decide' }, () => {
                st.formula = 'moulin : $0$ axe';
                paint();
                ctx.say(T.trapOk, 'good');
                ctx.afterVoice(next, 900);
              });
            }),
          200,
        );
      }, 300);
    };

    // ── ÉCRIRE ──
    const ecrire = () => {
      st.phase = 'copy';
      st.people = [];
      show(S.copy.n);
      st.tracing = false;
      st.grip = null;
      st.axes = [];
      st.formula = '';
      sh.setDock();
      paint();
      ctx.say(T.copy);
      ctx.copyAfterVoice(sh.view, S.copy, (first) => {
        if (first) ctx.learn.ok(KEY, 'write');
        ctx.windowOf(KEY, () => ctx.finish());
      });
    };

    paint();
    beats([live1, live2, live3, dire, predict, reverse, trap, ecrire]).start();
  },
};
