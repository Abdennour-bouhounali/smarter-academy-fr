/**
 * « Le club de tennis » — place 2, « La halle couverte » (P2, boucles-et-si). The unknown: the PLACE of a block. Left,
 * the court's width from above (40 px a metre: the singles court, the doubles alleys) or the scoreboard on the hall's
 * wall; right, the programme. VIVRE: M. Benali's sweep without « si » — balls 11 and 12 in the alley; the block « si x
 * > 2,8 alors mettre x à −2,8 » carried into the programme where HE thinks it must be tested, the machine RUN (the
 * first mission: one gesture); the scoreboard's two blocks carried into the mouths of « si » and « sinon », Hélène's
 * four points played; the mini-set: « mettre score à 0 » carried into the programme. DIRE (two choices). PRÉVOIR: two
 * sweeps and the board after 3 points, typed BEFORE the run. VARIER: Jeanne's aims (the step and the threshold typed,
 * run); Yanis's rule after the loop (stopped by the runner); Yanis's swapped branches, then swapped back by hand.
 * ÉCRIRE: the scoreboard as a brevet copy.
 */
import { getAt } from '../../kit2d/gestures/code/ast';
import {
  A10,
  A15,
  ADD,
  AIM,
  CMP,
  IF,
  POINT,
  PUT,
  REP,
  RULE,
  UNTIL,
  V,
  aimsOf,
  boardProg,
  boardRun,
  boardSvg,
  gamesOf,
  inSingles,
  machineSvg,
  readout,
  scoresOf,
  sweepBase,
  sweepRun,
  sweepSi,
  who,
  wideCourtSvg,
  wideShotsSvg,
  zeroSvg,
} from '../field';
import {
  askChoice,
  askNumber,
  beats,
  blockBench,
  clearVerdict,
  dropsNow,
  goButton,
  play,
  questionCard,
  scene,
  showGesture,
} from './common';

const KEY = 'boucles-et-si';
const PX = 530;
const PY = 84;

export default {
  enter(ctx) {
    const T = ctx.story.talk.halle;
    const S = ctx.place.set;
    const sc = scene(ctx, { id: ctx.place.id, art: '<rect width="960" height="712" fill="#f6f7fa"/>' });
    const { sh } = sc;
    const st = {
      left: 'court', // 'court' | 'board'
      xs: [],
      shown: 0,
      per: 2,
      glow: false,
      board: { score: 0, history: [], games: null },
      vars: [],
      formula: '',
      people: ['M. Benali'],
      live: false,
      onChange: null,
    };
    const B = blockBench(ctx, sc, {
      x: PX,
      y: PY,
      w: 400,
      palXY: (i, n) => [735, n === 1 ? 610 : 560 + i * 70],
      allow: (p, block) => (st.allow ? st.allow(p, block) : true),
      changed: () => {
        paint();
        st.onChange?.();
      },
      live: () => st.live,
    });
    sh.view.tcState = () => ({
      xs: st.xs.slice(0, st.shown),
      board: st.board.history,
      palette: B.palette.map((p) => p.id),
      placed: JSON.stringify(B.list).match(/"tid":"[a-z0-9]+"/g) ?? [],
      drops: dropsNow(B.list, PX, PY),
      live: st.live,
    });

    const paint = () => {
      let things = '';
      if (st.left === 'court') {
        things += wideCourtSvg({ glowAlley: st.glow });
        things += machineSvg(250, 88, { s: 0.3 });
        things += wideShotsSvg(st.xs.slice(0, st.shown), st.per);
      } else things += boardSvg(20, 92, { ...st.board, w: 460, h: 210 });
      st.vars.forEach(([name, v], i) => {
        things += readout(20 + i * 196, 462, name, v, 186);
      });
      const b = B.svg();
      things += b.things;
      things += zeroSvg(64, 705, 0.55);
      st.people.forEach((p, i) => {
        things += who(p, 160 + i * 88, 705, 0.5);
      });
      sc.set('things', things);
      sc.set('pieces', b.pieces);
      sc.plate('formula', st.formula, 480, 30, 'tc-formula');
    };

    /** A sweep run: its balls land one by one. */
    const showSweep = (run, per, done) => {
      st.left = 'court';
      st.per = per;
      st.xs = aimsOf(run);
      st.shown = 0;
      play(
        ctx,
        st.xs.length,
        (k) => {
          st.shown = k;
          st.vars = [
            ['x', st.xs[k - 1]],
            ['balles', k],
          ];
          paint();
        },
        () => {
          st.vars = [
            ['x', run.state.vars.x],
            ['balles', run.state.vars.balles ?? st.xs.length],
          ];
          paint();
          done?.();
        },
        170,
      );
    };
    /** A board run: the scores appear one by one. */
    const showBoard = (run, done) => {
      st.left = 'board';
      const hist = scoresOf(run);
      let games = 0;
      play(
        ctx,
        hist.length,
        (k) => {
          const v = hist[k - 1];
          if (v === 50) games += 1;
          st.board = { score: v, history: hist.slice(0, k), games: st.board.games === null ? null : games };
          st.vars = [['score', v]];
          paint();
        },
        () => done?.(hist),
        220,
      );
    };
    const goals = (k) =>
      sh.goals(
        [
          { text: T.goalSweep, done: k > 0 },
          { text: T.goalBoard, done: k > 1 },
        ],
        ctx.place.name,
      );
    /** When the palette is empty, the run button; else the gesture. */
    const runWhenPlaced = (q, how, btn, id, run) => {
      st.onChange = () => {
        clearVerdict(ctx);
        if (B.palette.length) showGesture(ctx, sh, q, how);
        else {
          const b = ctx.button(btn, id, 'k2-btn--go');
          sh.setDock(questionCard(ctx, q, how), b);
          b.onclick = () => {
            if (b.disabled) return;
            ctx.touch?.();
            b.disabled = true;
            st.live = false;
            paint();
            run();
          };
        }
      };
      st.onChange();
    };

    // ── VIVRE, goal 1: the sweep, then the « si » placed ──
    const live1 = (next) => {
      goals(0);
      B.list = sweepBase();
      st.people = ['M. Benali'];
      paint();
      ctx.say(T.hello);
      ctx.afterVoice(() => {
        ctx.say(T.sweep);
        ctx.afterVoice(
          () =>
            goButton(ctx, sh, T.sweepBtn, 'ha-sweep', T.sweep, () =>
              showSweep(sweepRun(sweepBase()), 2, () => {
                st.glow = true;
                paint();
                ctx.say(T.sweepOut);
                ctx.afterVoice(() => {
                  st.people = ['M. Benali', 'Hélène'];
                  paint();
                  ctx.say(T.want);
                  ctx.afterVoice(placeSi, 300);
                }, 500);
              }),
            ),
          200,
        );
      }, 300);
      let tries = 0;
      const placeSi = () => {
        st.glow = false;
        st.xs = [];
        B.palette = [{ id: 'si', block: sweepSi() }];
        st.allow = () => true;
        st.live = true;
        paint();
        runWhenPlaced(T.siQ, T.siHow, T.runBtn, 'ha-si-run', () => {
          tries += 1;
          const run = sweepRun(B.list);
          showSweep(run, 2, () => {
            const xs = aimsOf(run);
            let at = null;
            B.list.forEach((b, i) => {
              if (b.tid === 'si') at = [i];
            });
            const out = xs.findIndex((x) => !inSingles(x));
            if (xs.length === 12 && out < 0) {
              if (tries === 1) ctx.learn.ok(KEY, 'apply');
              ctx.evidence(tries === 1, KEY, 'si', 'dans-la-boucle');
              ctx.sfx.good();
              st.formula = '$-2{,}8 \\to -1{,}4 \\to 0 \\to 1{,}4 \\to 2{,}8 \\to -2{,}8$';
              const inner = B.list[1]?.body?.[0];
              const deep = inner?.op === 'repeat' && JSON.stringify(inner).includes('"tid":"si"');
              paint();
              ctx.say(deep ? T.siInner : T.siOk, 'good');
              goals(1);
              ctx.afterVoice(() => live2(next), 900);
              return;
            }
            if (tries === 1) ctx.evidence(true, KEY, 'si', at ? 'hors-boucle' : 'tard');
            ctx.sfx.bad();
            st.glow = true;
            paint();
            if (at) {
              ctx.learn.miss('si-hors-boucle', {});
              ctx.say(T.siOnce, 'bad');
            } else ctx.say(T.siLate(out + 1, xs[out]), 'bad');
            st.live = true;
            paint();
            st.onChange();
          });
        });
      };
    };

    // ── VIVRE, goal 2: the scoreboard's two branches; the mini-set's reset ──
    const mouthFree = (p) => {
      const key = p.list.at(-1);
      if (key !== 'body' && key !== 'else') return false;
      const parent = getAt(B.list, p.list.slice(0, -1));
      return parent?.op === 'ifElse' && (parent[key] ?? []).length === 0;
    };
    const boardBench = (list, palette, done) => {
      B.list = list;
      B.palette = palette;
      st.allow = (p) => mouthFree(p);
      st.live = true;
      paint();
      let tries = 0;
      runWhenPlaced(T.boardQ, T.boardHow, T.boardBtn, `ha-board-${(st.boards = (st.boards ?? 0) + 1)}`, () => {
        tries += 1;
        st.board = { score: 0, history: [], games: null };
        showBoard(boardRun(B.list), (hist) => {
          if (hist.join() === '0,15,30,40,50') {
            done(tries === 1);
            return;
          }
          ctx.sfx.bad();
          if (hist[1] === 10) {
            ctx.learn.miss('branches-inversees', {});
            ctx.say(T.boardSwap, 'bad');
          } else ctx.say(T.boardSeq(hist.map((v) => (v === 50 ? 'Jeu' : String(v)))), 'bad');
          st.live = true;
          paint();
          st.onChange();
        });
      });
    };
    const live2 = (next) => {
      st.formula = '';
      st.left = 'board';
      st.board = { score: 0, history: [0], games: null };
      st.vars = [['score', 0]];
      st.people = ['Hélène'];
      B.list = boardProg([], []);
      paint();
      ctx.say(T.board);
      ctx.afterVoice(
        () =>
          boardBench(
            boardProg([], []),
            ctx.shuffle([
              { id: 'a15', block: A15 },
              { id: 'a10', block: A10 },
            ]),
            (first) => {
              if (first) ctx.learn.ok(KEY, 'apply');
              ctx.evidence(first, KEY, 'tableau', '0,15,30,40,50');
              ctx.sfx.good();
              ctx.say(T.boardOk, 'good');
              ctx.afterVoice(miniSet, 900);
            },
          ),
        300,
      );
      const miniSet = () => {
        const RULE1 = [POINT, RULE([A15], [A10])];
        B.list = [REP(3, [UNTIL(CMP('=', V('score'), 50), RULE1)])];
        B.palette = [{ id: 'reset', block: PUT('score', 0) }];
        st.allow = () => true;
        st.live = true;
        st.board = { score: 0, history: [0], games: 0 };
        paint();
        ctx.say(T.set);
        runWhenPlaced(T.setQ, T.boardHow, T.setBtn, 'ha-set-run', () => {
          st.board = { score: 0, history: [], games: 0 };
          const run = boardRun(B.list);
          showBoard(run, () => {
            if (run.state.points === 12 && gamesOf(run) === 3) {
              ctx.sfx.good();
              st.formula = '$3 \\times 4 = 12$ points';
              paint();
              ctx.say(T.setOk, 'good');
              goals(2);
              ctx.afterVoice(next, 900);
              return;
            }
            ctx.sfx.bad();
            ctx.say(
              run.stopped === 'maxTurns' ? T.setPoint : gamesOf(run) === 1 ? T.setBefore : T.boardSeq(scoresOf(run)),
              'bad',
            );
            st.live = true;
            paint();
            st.onChange();
          });
        });
      };
    };

    // ── DIRE ──
    const dire = (next) => {
      sh.goals(null);
      st.live = false;
      paint();
      askChoice(ctx, sh, { q: T.dire1Q, id: 'ha-dire1', list: S.dire1, key: KEY, form: 'explain' }, () => {
        ctx.say(T.named1, 'good');
        ctx.afterVoice(
          () =>
            askChoice(ctx, sh, { q: T.dire2Q, id: 'ha-dire2', list: S.dire2, key: KEY, form: 'explain' }, () => {
              ctx.say(T.named2, 'good');
              ctx.afterVoice(next, 600);
            }),
          400,
        );
      });
    };

    // ── PRÉVOIR: two sweeps and the board, typed BEFORE the run ──
    const sweepOf = (c, balls = 12) => [
      PUT('x', c.from),
      UNTIL(CMP('=', V('balles'), balls), [
        REP(c.per, [AIM]),
        ADD('x', c.step),
        IF(CMP('>', V('x'), c.max), [PUT('x', c.from)]),
      ]),
    ];
    const predict = (next) => {
      let k = 0;
      st.formula = '';
      ctx.say(T.predict);
      const deal = () => {
        const c = S.predict[k % S.predict.length];
        const isBoard = c.points !== undefined;
        B.palette = [];
        B.list = isBoard ? boardProg([A15], [A10], c.points) : sweepOf(c);
        st.xs = [];
        st.shown = 0;
        st.left = isBoard ? 'board' : 'court';
        st.board = { score: 0, history: [0], games: null };
        st.vars = [];
        paint();
        const want = isBoard ? c.score : c.at;
        askNumber(
          ctx,
          sh,
          {
            q: isBoard ? T.predictBoardQ : T.predictSweepQ(c),
            small: T.predictSmall,
            id: `ha-pred-${k}`,
            key: KEY,
            form: 'predict',
            ev: [KEY, want],
            judge: (v) => {
              if (isBoard) showBoard(boardRun(B.list));
              else showSweep(sweepRun(B.list), c.per);
              if (Math.abs(v - want) < 1e-9) return true;
              const dealt = k;
              ctx.later(
                () =>
                  ctx.afterVoice(() => {
                    if (dealt !== k) return;
                    k += 1;
                    deal();
                  }, 2800),
                60,
              );
              return { say: T.predNo(v), next: true };
            },
          },
          () => {
            ctx.later(() => {
              ctx.say(T.predOk, 'good');
              ctx.afterVoice(next, 900);
            }, 2800);
          },
        );
      };
      ctx.afterVoice(deal, 300);
    };

    // ── VARIER: Jeanne's aims — the step and the threshold typed, run ──
    const reverse = (next) => {
      const J = S.jeanne;
      st.people = ['Jeanne'];
      st.left = 'court';
      st.xs = [];
      st.board = { score: 0, history: [], games: null };
      const prog = (step, T0) => [
        PUT('x', J.from),
        UNTIL(CMP('=', V('balles'), J.aims + 1), [AIM, ADD('x', step), IF(CMP('>', V('x'), T0), [PUT('x', J.from)])]),
      ];
      B.list = prog(null, null);
      paint();
      ctx.say(T.jeanne);
      let tries = 0;
      ctx.afterVoice(() => {
        const f1 = ctx.field('', '', 'ha-step', { before: 'ajouter ☐ à x :' });
        const f2 = ctx.field('', '', 'ha-seuil', { before: 'si x > ☐ :' });
        const go = ctx.button(T.runBtn, 'ha-jeanne-ok', 'k2-btn--go');
        sh.setDock(questionCard(ctx, T.stepQ, T.seuilQ), f1.node, f2.node, go);
        f1.focus();
        go.onclick = () => {
          if (go.disabled) return;
          ctx.touch?.();
          const a = f1.value();
          const b = f2.value();
          if (a === null || b === null) {
            ctx.sfx.bad();
            ctx.say(T.stepQ, 'bad');
            return;
          }
          tries += 1;
          clearVerdict(ctx);
          go.disabled = true;
          B.list = prog(a, b);
          paint();
          const run = sweepRun(B.list, J.aims + 1);
          showSweep(run, 1, () => {
            const xs = aimsOf(run);
            if (xs.join() === '-4,-2,0,2,4,-4') {
              if (tries === 1) ctx.learn.ok(KEY, 'reverse');
              ctx.sfx.good();
              ctx.say(T.jeanneOk, 'good');
              ctx.afterVoice(next, 900);
              return;
            }
            ctx.sfx.bad();
            ctx.say(T.jeanneNo(xs), 'bad');
            go.disabled = false;
          });
        };
      }, 300);
    };

    // ── VARIER: Yanis's rule after the loop ──
    const trap = (next) => {
      st.people = ['Yanis'];
      st.formula = '';
      B.list = [PUT('score', 0), UNTIL(CMP('=', V('score'), 50), [POINT]), RULE([A15], [A10])];
      st.left = 'board';
      st.board = { score: 0, history: [0], games: null };
      st.vars = [['score', 0]];
      paint();
      ctx.say(T.trap);
      ctx.afterVoice(
        () =>
          goButton(ctx, sh, T.trapBtn, 'ha-trap', T.trap, () => {
            ctx.later(() => {
              st.board = { score: 0, history: [0], games: null };
              paint();
              ctx.say(T.trapDone);
              ctx.afterVoice(next, 900);
            }, 900);
          }),
        200,
      );
    };

    // ── L'ERREUR: Yanis's swapped branches, then swapped back by hand ──
    const mistake = (next) => {
      const yanis = boardProg([{ ...A10, tid: 'a10' }], [{ ...A15, tid: 'a15' }]);
      B.list = yanis;
      B.palette = [];
      st.board = { score: 0, history: [], games: null };
      paint();
      ctx.say(T.yanis);
      showBoard(boardRun(yanis), () =>
        ctx.afterVoice(
          () =>
            askChoice(ctx, sh, { q: T.yanisQ, id: 'ha-yanis', list: S.yanisList, key: KEY, form: 'decide' }, () => {
              ctx.say(T.yanisOk, 'good');
              ctx.afterVoice(
                () =>
                  boardBench(yanis, [], () => {
                    ctx.sfx.good();
                    ctx.say(T.yanisFixed, 'good');
                    ctx.afterVoice(next, 800);
                  }),
                300,
              );
            }),
          300,
        ),
      );
    };

    // ── ÉCRIRE ──
    const ecrire = () => {
      sh.setDock();
      st.live = false;
      st.people = ['Hélène'];
      B.palette = [];
      B.list = boardProg([A15], [A10], 3);
      st.board = { score: 0, history: [0], games: null };
      paint();
      ctx.say(T.copy);
      ctx.copyAfterVoice(sh.view, S.copy, (first) => {
        if (first) ctx.learn.ok(KEY, 'write');
        ctx.windowOf(KEY, () => ctx.finish());
      });
    };

    paint();
    beats([live1, dire, predict, reverse, trap, mistake, ecrire]).start();
  },
};
