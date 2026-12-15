/**
 * « Le club de tennis » — place 4, « L'atelier » of M. Benali (P4, tester-et-corriger). The unknown: the FAULT, one
 * block. Left, the machine on the workbench and its counted basket; middle, the programme; right, the TRACE table (one
 * line a turn: the turn, the variable, the condition « vraie / fausse », what the machine did; 8 lines seen, the table
 * scrolls INSIDE itself with the runner ⏮ ⏭ ▶ drawn under it). VIVRE: the basket of 65 coughs once; he steps the end
 * of the trace with ⏭ to the empty launch (the first mission: one gesture), taps ONE block and changes it, the machine
 * RUN again (a changed start is refused by the run: « le compteur dit −1 »); the « jeux » counter carried out of the
 * point loop. DIRE (two choices). PRÉVOIR: three count-downs, the turns typed BEFORE the trace. VARIER: the basket of 43
 * (its launches typed, then its condition changed); « = 22 » by threes; Yanis's two blocks changed at once. ÉCRIRE: the
 * basket of 43 as a brevet copy.
 */
import {
  boardRun,
  boardSvg,
  downProg,
  downRun,
  jeuxProg,
  jumpProg,
  jumpRun,
  machineSvg,
  readout,
  scoresOf,
  scriptSvg,
  text,
  traceRows,
  traceSvg,
  who,
  widthOf,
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
  tap,
} from './common';

const KEY = 'tester-et-corriger';
const PX = 286;
const PY = 96;
const TR = { x: 604, y: 84 };

export default {
  enter(ctx) {
    const T = ctx.story.talk.atelier;
    const S = ctx.place.set;
    const sc = scene(ctx, { id: ctx.place.id, art: '<rect width="960" height="712" fill="#f6f7fa"/>' });
    const { sh } = sc;
    const st = {
      mode: 'trace', // 'trace' | 'games'
      prog: downProg(65, '<', 0),
      basket: 65,
      name: 'b',
      rows: [],
      at: 0,
      runner: false,
      editable: false,
      running: false, // a changed programme is being run: its blocks wait for the end
      lit: null, // the block tapped
      games: null,
      board: { score: 0, history: [0], games: 0 },
      formula: '',
      people: ['M. Benali'],
      live: false,
      onChange: null,
      onRow: null,
    };
    const B = blockBench(ctx, sc, {
      x: PX,
      y: PY,
      w: 300,
      palXY: () => [770, 560],
      allow: () => true,
      changed: () => {
        paint();
        st.onChange?.();
      },
      live: () => st.live,
    });
    sh.view.tcState = () => ({
      rows: st.rows.length,
      at: st.at,
      row: st.rows[st.at - 1] ?? null,
      prog: condOf(),
      games: st.games,
      palette: B.palette.map((p) => p.id),
      drops: st.mode === 'games' ? dropsNow(B.list, PX, PY) : [],
      live: st.live,
      runner: st.runner,
      editable: st.editable && !st.running,
    });
    const condOf = () => {
      const u = st.prog.find((b) => b.op === 'until');
      const c = u?.args?.[0];
      return c ? `${st.prog[0].args[1]} | ${c.args[0].var} ${c.op} ${c.args[1]}` : null;
    };
    const condText = () => {
      const c = st.prog.find((b) => b.op === 'until')?.args?.[0];
      return c ? `${c.args[0].var} ${c.op} ${String(c.args[1]).replace('-', '−')}` : 'condition';
    };

    const paint = () => {
      let things = '';
      if (st.mode === 'trace') {
        const shown = st.rows.slice(0, st.at);
        const launched = shown.filter((r) => r.act === 'lancer').length * (st.per ?? 1);
        const cough = shown.at(-1)?.act === 'toux';
        things += `<rect x="20" y="300" width="250" height="26" rx="6" class="tc-bench"/>`;
        things += machineSvg(140, 300, { basket: Math.max(0, st.basket - launched), s: 1.3, puff: cough });
        things += text(140, 352, 'le panier', 'tc-caption tc-caption--small');
        const { svg, laid } = scriptSvg(st.prog, PX, PY, {
          attrs: (path) => (st.editable && !st.running && path.length === 1 ? `data-tc-block="${path[0]}"` : ''),
          cls: (path) =>
            st.lit === path.join('.') ? 'is-lit' : st.editable && !st.running && path.length === 1 ? 'is-tappable' : '',
        });
        things += `<rect x="${PX - 14}" y="${PY - 14}" width="${Math.max(300, widthOf(laid) + 28)}" height="230" rx="12" class="tc-code"/>${svg}`;
        things += traceSvg(TR.x, TR.y, st.rows, {
          top: Math.max(0, st.at - 8),
          lit: st.at - 1,
          name: st.name,
          cond: condText(),
        });
        if (st.runner)
          [
            ['reset', '⏮'],
            ['next', '⏭'],
            ['play', '▶'],
          ].forEach(([k, label], i) => {
            things += `<g class="tc-key" data-tc-run="${k}"><rect x="${TR.x + 40 + i * 92}" y="${TR.y + 350}" width="76" height="48" rx="12"/>${text(TR.x + 78 + i * 92, TR.y + 382, label, 'tc-keytxt')}</g>`;
          });
        const last = shown.at(-1);
        things += readout(20, 420, st.name, last ? last.v : st.prog[0].args[1], 200);
        things += readout(20, 466, 'balles parties', launched, 200);
      } else {
        things += boardSvg(20, 92, { ...st.board, w: 250, h: 170 });
        things += readout(20, 300, 'jeux', st.games, 200);
        const b = B.svg();
        things += b.things;
        sc.set('pieces', b.pieces);
      }
      if (st.mode === 'trace') sc.set('pieces', '');
      things += zeroSvg(64, 705, 0.55);
      st.people.forEach((p, i) => {
        things += who(p, 160 + i * 88, 705, 0.5);
      });
      sc.set('things', things);
      sc.plate('formula', st.formula, 480, 30, 'tc-formula');
    };

    /** The trace of a programme run: its rows; `to`: how many shown at once (default: none). */
    const load = (run, name = 'b', to = 0) => {
      st.rows = traceRows(run, name);
      st.name = name;
      st.at = to;
      paint();
    };
    const playTo = (end, done, ms = 70) => {
      const from = st.at;
      play(
        ctx,
        end - from,
        (k) => {
          st.at = from + k;
          paint();
        },
        done,
        ms,
      );
    };
    // the runner's keys
    tap(ctx, sc, 'run', (k) => {
      if (!st.runner || st.busy) return;
      clearVerdict(ctx);
      if (k === 'reset') st.at = 0;
      else if (k === 'next') st.at = Math.min(st.rows.length, st.at + 1);
      else {
        st.busy = true;
        playTo(st.rows.length, () => {
          st.busy = false;
          st.onRow?.();
        });
        return;
      }
      paint();
      st.onRow?.();
    });
    let onBlock = null;
    tap(ctx, sc, 'block', (i) => (st.running ? null : onBlock?.(Number(i))));

    /** ONE block changed: the start (a number) or the condition (a comparator and a number). The other is back. */
    const edit = (base, which, run, judge) => {
      st.lit = String(which);
      paint();
      const f = ctx.field('', '', `at-edit-${which}`, {
        before: which === 0 ? 'mettre b à' : 'jusqu’à b ⊙',
      });
      const go = ctx.button(T.editGo, `at-edit-${which}-ok`, 'k2-btn--go');
      let cmp = which === 1 ? null : '<';
      const parts = [questionCard(ctx, which === 0 ? T.startQ : T.cmpQ)];
      if (which === 1) {
        const row = ctx.el('<div class="tc-cmprow" data-tc-cmprow></div>');
        ctx.shuffle(['<', '=', '>']).forEach((op) => {
          const b = ctx.button(op, `at-cmp-${op === '<' ? 'lt' : op === '=' ? 'eq' : 'gt'}`, 'tc-cmp');
          b.onclick = () => {
            ctx.touch?.();
            cmp = op;
            row.querySelectorAll('button').forEach((x) => x.classList.toggle('is-on', x === b));
          };
          row.appendChild(b);
        });
        parts.push(row);
      }
      sh.setDock(...parts, f.node, go);
      f.focus();
      go.onclick = () => {
        if (go.disabled) return;
        ctx.touch?.();
        const v = f.value();
        if (v === null || !cmp) {
          ctx.sfx.bad();
          ctx.say(which === 0 ? T.startQ : T.cmpQ, 'bad');
          return;
        }
        go.disabled = true;
        clearVerdict(ctx);
        const start = which === 0 ? v : base.start;
        const c = which === 1 ? cmp : base.cmp;
        const L = which === 1 ? v : base.L;
        st.prog = downProg(start, c, L);
        st.lit = null;
        const r = run(start, c, L);
        load(r, 'b');
        st.running = true;
        playTo(
          st.rows.length,
          () => {
            st.running = false;
            judge(r, { start, cmp: c, L });
            paint();
          },
          40,
        );
      };
    };
    const goals = (k) =>
      sh.goals(
        [
          { text: T.goalCough, done: k > 0 },
          { text: T.goalGames, done: k > 1 },
        ],
        ctx.place.name,
      );

    // ── VIVRE, goal 1: the cough, the trace stepped, ONE block changed ──
    const live1 = (next) => {
      goals(0);
      paint();
      ctx.say(T.hello);
      ctx.afterVoice(() => {
        ctx.say(T.benali);
        ctx.afterVoice(
          () =>
            goButton(ctx, sh, T.runBtn, 'at-run', T.benali, () => {
              load(downRun(65, '<', 0));
              playTo(
                st.rows.length,
                () => {
                  ctx.sfx.bad();
                  ctx.say(T.coughDone);
                  ctx.afterVoice(stepping, 400);
                },
                40,
              );
            }),
          200,
        );
      }, 300);
      const stepping = () => {
        st.at = st.rows.length - 3;
        st.runner = true;
        paint();
        showGesture(ctx, sh, T.stepQ, T.stepHow);
        st.onRow = () => {
          if (st.rows[st.at - 1]?.act !== 'toux') return;
          st.onRow = null;
          st.runner = false;
          ctx.sfx.good();
          ctx.learn.ok(KEY, 'apply');
          ctx.say(T.found);
          ctx.afterVoice(choose, 300);
        };
      };
      let tries = 0;
      const choose = () => {
        st.editable = true;
        st.prog = downProg(65, '<', 0);
        paint();
        showGesture(ctx, sh, T.editQ, T.editHow);
        onBlock = (i) => {
          if (i !== 0 && i !== 1) return;
          clearVerdict(ctx);
          st.prog = downProg(65, '<', 0);
          edit(
            { start: 65, cmp: '<', L: 0 },
            i,
            (s, c, L) => downRun(s, c, L),
            (r, p) => {
              tries += 1;
              const balls = r.shots.filter((x) => !x.empty).length;
              if (tries === 1) ctx.evidence(true, KEY, 'b = 0', `${p.start}|${p.cmp}${p.L}`);
              if (balls === 65 && r.cough === 0 && r.state.vars.b >= 0) {
                onBlock = null;
                st.editable = false;
                if (tries === 1) ctx.learn.ok(KEY, 'apply');
                ctx.sfx.good();
                st.formula = '$b = 0 \\quad b < 0 \\text{ fausse} \\quad \\text{lancer}$';
                paint();
                ctx.say(p.cmp === '<' && p.L === 1 ? T.fixLess1 : T.fixOk, 'good');
                goals(1);
                ctx.afterVoice(() => live2(next), 900);
                return;
              }
              ctx.sfx.bad();
              if (p.start !== 65 && r.cough === 0 && balls === 65) {
                ctx.learn.miss('ligne-fausse', {});
                ctx.say(T.startNo, 'bad');
              } else ctx.say(T.otherNo(balls, r.cough), 'bad');
              showGesture(ctx, sh, T.editQ, T.editHow);
            },
          );
        };
      };
    };

    // ── VIVRE, goal 2: the « jeux » counter carried out of the point loop ──
    const live2 = (next) => {
      st.mode = 'games';
      st.formula = '';
      st.people = ['Hélène'];
      const prog = jeuxProg('inside');
      // the counter is the movable block: tagged in place
      B.list = prog.map((b, i) =>
        i === 1
          ? {
              ...b,
              body: b.body.map((x) =>
                x.op === 'until'
                  ? {
                      ...x,
                      body: x.body.map((y) => (y.op === 'add' && y.args[0] === 'jeux' ? { ...y, tid: 'jeux' } : y)),
                    }
                  : x,
              ),
            }
          : b,
      );
      B.palette = [];
      st.games = 0;
      paint();
      ctx.say(T.games);
      const showGames = (run, done) => {
        const hist = scoresOf(run);
        play(
          ctx,
          hist.length,
          (k) => {
            st.board = {
              score: hist[k - 1],
              history: hist.slice(0, k),
              games: hist.slice(0, k).filter((v) => v === 50).length,
            };
            paint();
          },
          () => {
            st.games = run.state.vars.jeux;
            paint();
            done();
          },
          90,
        );
      };
      ctx.afterVoice(
        () =>
          goButton(ctx, sh, T.gamesBtn, 'at-games-run', T.games, () =>
            showGames(boardRun(B.list), () => {
              st.live = true;
              paint();
              let tries = 0;
              st.onChange = () => {
                clearVerdict(ctx);
                if (B.palette.length) {
                  showGesture(ctx, sh, T.gamesQ, T.gamesHow);
                  return;
                }
                const b = ctx.button(T.gamesBtn, `at-games-${tries}`, 'k2-btn--go');
                sh.setDock(questionCard(ctx, T.gamesQ, T.gamesHow), b);
                b.onclick = () => {
                  if (b.disabled) return;
                  ctx.touch?.();
                  b.disabled = true;
                  st.live = false;
                  tries += 1;
                  paint();
                  const run = boardRun(B.list);
                  showGames(run, () => {
                    if (run.state.vars.jeux === 3) {
                      ctx.sfx.good();
                      st.formula = '$3 \\times 4 = 12$ points';
                      paint();
                      ctx.say(T.gamesOk, 'good');
                      goals(2);
                      ctx.afterVoice(next, 900);
                      return;
                    }
                    ctx.sfx.bad();
                    ctx.say(T.gamesNo(run.state.vars.jeux ?? 0), 'bad');
                    st.live = true;
                    paint();
                    st.onChange();
                  });
                };
              };
              st.onChange();
            }),
          ),
        300,
      );
    };

    // ── DIRE ──
    const dire = (next) => {
      sh.goals(null);
      st.live = false;
      st.mode = 'trace';
      st.prog = downProg(65, '<', 0);
      st.basket = 65;
      load(downRun(65, '<', 0), 'b', 0);
      askChoice(ctx, sh, { q: T.dire1Q, id: 'at-dire1', list: S.dire1, key: KEY, form: 'explain' }, () => {
        ctx.say(T.named1, 'good');
        ctx.afterVoice(
          () =>
            askChoice(ctx, sh, { q: T.dire2Q, id: 'at-dire2', list: S.dire2, key: KEY, form: 'explain' }, () => {
              ctx.say(T.named2, 'good');
              ctx.afterVoice(next, 600);
            }),
          400,
        );
      });
    };

    // ── PRÉVOIR: three count-downs, the turns typed BEFORE the trace ──
    const predict = (next) => {
      let k = 0;
      st.formula = '';
      ctx.say(T.predict);
      const deal = () => {
        const c = S.predict[k % S.predict.length];
        st.prog = downProg(c.start, c.cmp, c.L, c.d);
        st.basket = 100;
        st.rows = [];
        st.at = 0;
        paint();
        askNumber(
          ctx,
          sh,
          {
            q: T.predictQ(c),
            small: T.predictSmall,
            id: `at-pred-${k}`,
            key: KEY,
            form: 'predict',
            ev: [KEY, c.n],
            judge: (v) => {
              load(downRun(c.start, c.cmp, c.L, 100, c.d));
              playTo(st.rows.length, null, 60);
              if (v === c.n) return true;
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
            }, 2600);
          },
        );
      };
      ctx.afterVoice(deal, 300);
    };

    // ── VARIER: the basket of 43 — its launches typed, then its condition changed ──
    const reverse = (next) => {
      st.people = ['M. Benali'];
      st.prog = downProg(S.spare, '<', 0);
      st.basket = S.spare;
      st.rows = [];
      st.at = 0;
      paint();
      ctx.say(T.spare);
      ctx.afterVoice(
        () =>
          askNumber(
            ctx,
            sh,
            {
              q: T.spareQ,
              small: T.predictSmall,
              id: 'at-spare',
              key: KEY,
              form: 'reverse',
              ev: [KEY, S.spare + 1],
              judge: (v) => (v === S.spare + 1 ? true : { say: T.spareNo(v) }),
            },
            () => {
              load(downRun(S.spare, '<', 0, S.spare));
              playTo(
                st.rows.length,
                () => {
                  ctx.say(T.spareOk, 'good');
                  ctx.afterVoice(fix, 400);
                },
                40,
              );
            },
          ),
        300,
      );
      const fix = () => {
        ctx.say(T.spareFix);
        edit(
          { start: S.spare, cmp: '<', L: 0 },
          1,
          (s, c, L) => downRun(s, c, L, S.spare),
          (r) => {
            const balls = r.shots.filter((x) => !x.empty).length;
            if (balls === S.spare && r.cough === 0) {
              ctx.sfx.good();
              ctx.say(T.spareFixed, 'good');
              ctx.afterVoice(next, 900);
              return;
            }
            ctx.sfx.bad();
            ctx.say(T.otherNo(balls, r.cough), 'bad');
            ctx.afterVoice(fix, 1200);
          },
        );
      };
    };

    // ── VARIER: « jusqu'à balles = 22 », thrown by threes ──
    const trap = (next) => {
      st.people = ['Yanis'];
      st.prog = jumpProg(3);
      st.basket = 66;
      st.rows = [];
      st.at = 0;
      st.per = 3;
      paint();
      ctx.say(T.jump);
      ctx.afterVoice(
        () =>
          goButton(ctx, sh, T.jumpBtn, 'at-jump', T.jump, () => {
            load(jumpRun(3), 'balles');
            playTo(
              st.rows.length,
              () => {
                st.formula = '$21 \\to 24$ : jamais $22$';
                paint();
                ctx.say(T.jumpDone);
                ctx.afterVoice(() => {
                  st.per = 1;
                  next();
                }, 900);
              },
              120,
            );
          }),
        200,
      );
    };

    // ── L'ERREUR: Yanis's two blocks changed at once ──
    const mistake = (next) => {
      st.formula = '';
      st.prog = downProg(64, '=', 0);
      st.basket = 65;
      load(downRun(64, '=', 0));
      ctx.say(T.yanis);
      playTo(
        st.rows.length,
        () =>
          ctx.afterVoice(
            () =>
              askChoice(ctx, sh, { q: T.yanisQ, id: 'at-yanis', list: S.yanisList, key: KEY, form: 'decide' }, () => {
                ctx.say(T.yanisOk, 'good');
                ctx.afterVoice(next, 700);
              }),
            300,
          ),
        40,
      );
    };

    // ── ÉCRIRE ──
    const ecrire = () => {
      sh.setDock();
      st.people = ['M. Benali'];
      st.prog = downProg(S.spare, '<', 0);
      st.basket = S.spare;
      st.rows = [];
      st.at = 0;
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
