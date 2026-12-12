/**
 * « Le robot traceur » — place 3, « La piste cyclable » (P3, motif-et-boucle). The new bike path near the roundabout
 * seen from above (120 px a metre): a crossing between two kerbs that waits for its shark's teeth; the code area under
 * it. VIVRE: the motif — « dent (0,5) ; avancer de 0,85 » — painted once; he carries the orange « répéter ☐ fois »
 * around it and TYPES the count: the robot paints HIS count (too few: the rest to the kerb is said; too many: the tooth
 * on the pavement is said); the second crossing of 7,65 m, the same way. Then the roundabout's island: six teeth turned
 * by HIS angle (a gap or an overlap said by 6 × his angle). DIRE (two choices). PRÉVOIR: crossings dealt, the teeth
 * typed BEFORE the robot paints (a miss: a new crossing). VARIER: 9 teeth on 6,3 m — the move in the loop typed.
 * L'ERREUR: Inès's tooth turned by 60° (it does not close), then her move left after the loop (seven teeth on one
 * spot). ÉCRIRE: a crossing of 4,55 m, as on the brevet.
 */
import {
  CROSSINGS,
  DEF_DENT,
  DEF_DENT60,
  ISLAND,
  PREDICT3,
  REVERSE3,
  ROSACE,
  STEP,
  TOOTH,
  blockSvg,
  frise,
  fuite,
  islandSvg,
  motif,
  paintSvg,
  pistePlane,
  pisteSvg,
  robotSvg,
  rosace,
  runOf,
  scriptSvg,
  text,
  texN,
  who,
  zeroSvg,
} from '../field';
import { fillCount } from '../../kit2d/gestures/code/repeat';
import { askChoice, askNumber, beats, carry, play, scene, showGesture } from './common';

const KEY = 'motif-et-boucle';
const DEFS = { dent: DEF_DENT };
const CODE = [70, 452];
const near = (a, b) => Math.abs(a - b) < 1e-9;
const r3 = (x) => Math.round(x * 1000) / 1000;

export default {
  enter(ctx) {
    const T = ctx.story.talk.piste;
    const S = ctx.place.set;
    const sc = scene(ctx, { id: ctx.place.id, art: '<rect width="960" height="712" fill="#f6f7fa"/>' });
    const { sh } = sc;
    const st = {
      ground: { kind: 'crossing', L: CROSSINGS[0] },
      plane: pistePlane(CROSSINGS[0]),
      run: null,
      robot: { x: 0, y: 0, h: 0, pen: false },
      script: motif(),
      loop: false, // the loop block waits beside the motif
      people: ['Mme Ferrand'],
      formula: '',
    };
    sh.view.rbState = () => ({
      ground: st.ground.kind,
      painted: st.run ? r3(st.run.segs.reduce((s, g) => s + g.len, 0)) : 0,
      end: st.robot ? [r3(st.robot.x), r3(st.robot.y)] : null,
    });

    const loopAt = [600, 470];
    const paint = () => {
      let things = '';
      if (st.ground.kind === 'crossing') things += pisteSvg(st.ground.L);
      else things += islandSvg();
      if (st.run) things += paintSvg(st.plane, st.run);
      if (st.robot) things += robotSvg(st.plane, st.robot, 1);
      if (st.ground.kind === 'crossing')
        things += text(480, 384, `passage de ${texWords(st.ground.L)} m`, 'rb-caption rb-caption--small');
      things += `<rect x="40" y="410" width="520" height="250" rx="14" class="rb-code"/>`;
      things += text(CODE[0], 440, 'Programme', 'rb-caption rb-caption--small', 'start');
      if (st.script) things += scriptSvg(st.script, CODE[0], CODE[1], { font: 15 }).svg;
      let pieces = '';
      if (st.loop)
        pieces += `<g data-rb-piece="loop" class="rb-palette">${blockSvg({ op: 'repeat', args: [null], body: [] }, loopAt[0], loopAt[1], { font: 15 }).svg}</g>`;
      things += zeroSvg(700, 700, 0.62);
      st.people.forEach((p, i) => {
        things += who(p, 820 + i * 70, 700, 0.55);
      });
      sc.set('things', things);
      sc.set('pieces', pieces);
      sc.plate('formula', st.formula, 480, 30, 'rb-formula');
    };
    const texWords = (v) => String(r3(v)).replace('.', ',');

    const run = (list, start, defs, done) => {
      const full = runOf(list, start, defs);
      play(
        ctx,
        full,
        (part) => {
          st.run = part;
          if (part.at) st.robot = { ...part.at };
          paint();
        },
        () => {
          st.run = full;
          st.robot = { ...full.end };
          paint();
          done?.(full);
        },
        50,
      );
    };
    const questionCard = (q, small = '') =>
      ctx.el(`<div class="rb-q k2-q"><p>${ctx.tex(q)}</p>${small ? `<small>${ctx.tex(small)}</small>` : ''}</div>`);
    const goButton = (label, id, q, fn) => {
      const b = ctx.button(label, id, 'k2-btn--go');
      sh.setDock(questionCard(q), b);
      b.onclick = () => {
        b.disabled = true;
        sh.setDock();
        fn();
      };
    };
    let mode = null;
    carry(ctx, sc, {
      radius: 140,
      piece: (id) => mode?.piece(id) ?? null,
      targets: (id) => mode?.targets(id) ?? [],
      drop: (id, slot) => mode?.drop(id, slot) ?? false,
      click: (id) => mode?.click?.(id),
    });
    const goals = (k) =>
      sh.goals(
        [
          { text: T.goalTeeth, done: k > 0 },
          { text: T.goalRosace, done: k > 1 },
        ],
        ctx.place.name,
      );
    const crossing = (L) => {
      st.ground = { kind: 'crossing', L };
      st.plane = pistePlane(L);
      st.run = null;
      st.robot = { x: 0, y: 0, h: 0, pen: false };
    };

    /** HIS count of turns for a crossing of `L`: the robot paints it, the verdict is about HIS teeth. */
    const countTeeth = (L, id, done) => {
      const right = fillCount(L, STEP).n;
      let first = true;
      askNumber(
        ctx,
        sh,
        {
          q: T.countQ,
          small: T.countSmall,
          id,
          key: KEY,
          form: 'apply',
          ev: [KEY, right],
          judge: (v) => {
            if (!Number.isInteger(v) || v < 1 || v > 30) return { say: T.short(0, 0, L) };
            st.script = frise(v);
            crossing(L);
            paint();
            run(frise(v), st.robot, DEFS);
            if (v === right) return true;
            first = false;
            if (v > right) return { say: T.over(right + 1) };
            const end = r3(v * STEP);
            if (v === Math.floor(L / TOOTH)) ctx.learn.miss('sans-espace', {});
            return { say: T.short(v, end, r3(L - end)) };
          },
        },
        () => ctx.later(() => done(first), 2200),
      );
    };

    // ── VIVRE: the motif, the loop around it, the count typed — twice ──
    const live1 = (next) => {
      paint();
      ctx.say(T.hello);
      ctx.afterVoice(() => {
        ctx.say(T.ferrand);
        ctx.afterVoice(() => {
          ctx.say(T.one);
          ctx.afterVoice(
            () =>
              goButton(T.oneBtn, 'pi-one', T.one, () =>
                run(motif(), st.robot, DEFS, () => {
                  st.formula = `$${texN(TOOTH)} + ${texN(S.gap)} = ${texN(STEP)}$ m`;
                  paint();
                  ctx.afterVoice(wrap, 300);
                }),
              ),
            200,
          );
        }, 300);
      }, 300);
      const wrap = () => {
        goals(0);
        st.loop = true;
        paint();
        showGesture(ctx, sh, T.wrapQ, T.wrapHow);
        const done = () => {
          st.loop = false;
          st.script = frise(null);
          mode = null;
          ctx.sfx.good();
          crossing(CROSSINGS[0]);
          paint();
          ctx.say(T.wrapped, 'good');
          ctx.afterVoice(() => countTeeth(CROSSINGS[0], 'pi-count-1', second), 300);
          return true;
        };
        mode = {
          piece: (id) =>
            id === 'loop' && st.loop
              ? {
                  at: [loopAt[0] + 60, loopAt[1] + 22],
                  svg: (x, y) => blockSvg({ op: 'repeat', args: [null], body: [] }, x - 60, y - 22, { font: 15 }).svg,
                }
              : null,
          targets: () => [{ c: [CODE[0] + 80, CODE[1] + 30] }],
          drop: () => done(),
          click: () => done(),
        };
      };
      let firsts = 0;
      const second = (first) => {
        if (first) firsts += 1;
        ctx.say(T.ok1, 'good');
        ctx.afterVoice(() => {
          ctx.say(T.second);
          st.script = frise(null);
          crossing(CROSSINGS[1]);
          paint();
          ctx.afterVoice(
            () =>
              countTeeth(CROSSINGS[1], 'pi-count-2', (f) => {
                if (f && firsts) ctx.learn.ok(KEY, 'apply');
                ctx.say(T.ok1, 'good');
                goals(1);
                ctx.afterVoice(() => live2(next), 800);
              }),
            300,
          );
        }, 500);
      };
    };

    // ── VIVRE, goal 2: the rosace on the roundabout's island ──
    const live2 = (next) => {
      st.ground = { kind: 'island' };
      st.plane = ISLAND;
      st.run = null;
      st.robot = { x: 0, y: 0, h: 0, pen: false };
      st.script = rosace(null);
      st.formula = '';
      paint();
      ctx.say(T.rosace);
      ctx.afterVoice(() => {
        askNumber(
          ctx,
          sh,
          {
            q: T.angleQ,
            small: T.angleSmall,
            unit: '°',
            id: 'pi-angle',
            key: KEY,
            form: 'apply',
            ev: [KEY, 60],
            judge: (a) => {
              if (!(a > 0 && a < 360)) return { say: T.angleLess(0) };
              st.script = rosace(a);
              st.run = null;
              st.robot = { x: 0, y: 0, h: 0, pen: false };
              paint();
              run(rosace(a), st.robot, DEFS);
              if (near(ROSACE.n * a, 360)) return true;
              if (near(a, 120)) ctx.learn.miss('angle-interieur', {});
              else ctx.learn.miss('tour-incomplet', {});
              return { say: ROSACE.n * a < 360 ? T.angleLess(a) : T.angleMore(a) };
            },
          },
          () =>
            ctx.later(() => {
              st.formula = '$6 \\times 60^\\circ = 360^\\circ$';
              paint();
              ctx.say(T.angleOk, 'good');
              goals(2);
              ctx.afterVoice(next, 900);
            }, 2200),
        );
      }, 300);
    };

    // ── DIRE ──
    const dire = (next) => {
      sh.goals(null);
      askChoice(ctx, sh, { q: T.dire1Q, id: 'pi-dire1', list: S.dire1, key: KEY, form: 'explain' }, () => {
        ctx.say(T.named1, 'good');
        ctx.afterVoice(
          () =>
            askChoice(ctx, sh, { q: T.dire2Q, id: 'pi-dire2', list: S.dire2, key: KEY, form: 'explain' }, () => {
              ctx.say(T.named2, 'good');
              ctx.afterVoice(next, 600);
            }),
          400,
        );
      });
    };

    // ── PRÉVOIR: crossings dealt; the teeth typed, then painted ──
    const predict = (next) => {
      let k = 0;
      st.formula = '';
      ctx.say(T.predict);
      const deal = () => {
        const c = PREDICT3[k % PREDICT3.length];
        crossing(c.L);
        st.script = frise(null, c.c, r3(c.c + c.g));
        paint();
        const right = fillCount(c.L, r3(c.c + c.g)).n;
        askNumber(
          ctx,
          sh,
          {
            q: T.predictQ(c),
            small: T.predictSmall,
            id: `pi-pred-${k}`,
            key: KEY,
            form: 'predict',
            ev: [KEY, right],
            judge: (v) => {
              const list = frise(right, c.c, r3(c.c + c.g));
              st.script = list;
              paint();
              run(list, st.robot, DEFS);
              if (v === right) return true;
              const dealt = k;
              ctx.later(
                () =>
                  ctx.afterVoice(() => {
                    if (dealt !== k) return;
                    k += 1;
                    deal();
                  }, 2600),
                60,
              );
              if (v === Math.floor(c.L / c.c)) ctx.learn.miss('sans-espace', {});
              return { say: T.predNo(v), next: true };
            },
          },
          () => {
            ctx.later(() => {
              ctx.say(T.predOk, 'good');
              ctx.afterVoice(why, 900);
            }, 2400);
          },
        );
      };
      const why = () =>
        askChoice(ctx, sh, { q: T.whyQ, id: 'pi-why', list: S.why, key: KEY, form: 'explain' }, () => {
          ctx.say(T.whyOk, 'good');
          ctx.afterVoice(next, 600);
        });
      ctx.afterVoice(deal, 300);
    };

    // ── VARIER: 9 teeth on 6,3 m — the move typed ──
    const reverse = (next) => {
      crossing(REVERSE3.L);
      st.script = frise(REVERSE3.n, REVERSE3.c, null);
      paint();
      ctx.say(T.reverse);
      let first = true;
      const right = r3(REVERSE3.L / REVERSE3.n);
      ctx.afterVoice(
        () =>
          askNumber(
            ctx,
            sh,
            {
              q: T.stepQ,
              small: T.stepSmall,
              unit: 'm',
              id: 'pi-step',
              key: KEY,
              form: 'reverse',
              ev: [KEY, right],
              judge: (v) => {
                if (!(v > 0 && v < 3)) return { say: T.stepNo(v, 0) };
                const list = frise(REVERSE3.n, REVERSE3.c, v);
                st.script = list;
                crossing(REVERSE3.L);
                paint();
                run(list, st.robot, DEFS);
                if (near(v, right)) return true;
                first = false;
                if (near(v, REVERSE3.c)) ctx.learn.miss('sans-espace', {});
                return { say: T.stepNo(v, r3((REVERSE3.n - 1) * v + REVERSE3.c)) };
              },
            },
            () =>
              ctx.later(() => {
                if (first) ctx.learn.ok(KEY, 'reverse');
                ctx.say(T.stepOk, 'good');
                ctx.afterVoice(next, 900);
              }, 2200),
          ),
        300,
      );
    };

    // ── L'ERREUR: Inès's tooth of 60°, then her move after the loop ──
    const mistake = (next) => {
      st.people = ['Inès'];
      crossing(CROSSINGS[0]);
      st.script = [{ op: 'call', name: 'dent', args: [TOOTH] }];
      paint();
      ctx.say(T.ines60);
      ctx.afterVoice(
        () =>
          goButton(T.ines60Btn, 'pi-ines60', T.ines60, () =>
            run(st.script, st.robot, { dent: DEF_DENT60 }, () => {
              ctx.say(T.ines60Done, 'bad');
              ctx.afterVoice(() => {
                ctx.say(T.ines60Named);
                ctx.afterVoice(fuiteBeat, 500);
              }, 300);
            }),
          ),
        200,
      );
      const fuiteBeat = () => {
        crossing(CROSSINGS[0]);
        st.script = fuite();
        paint();
        ctx.say(T.ines);
        ctx.afterVoice(
          () =>
            goButton(T.inesBtn, 'pi-ines', T.ines, () =>
              run(fuite(), st.robot, DEFS, () => {
                ctx.say(T.inesDone, 'bad');
                ctx.afterVoice(
                  () =>
                    askChoice(
                      ctx,
                      sh,
                      { q: T.inesQ, id: 'pi-ines-q', list: S.inesList, key: KEY, form: 'decide' },
                      () => {
                        ctx.say(T.inesOk, 'good');
                        ctx.afterVoice(next, 700);
                      },
                    ),
                  300,
                );
              }),
            ),
          200,
        );
      };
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
    beats([live1, dire, predict, reverse, mistake, ecrire]).start();
  },
};
