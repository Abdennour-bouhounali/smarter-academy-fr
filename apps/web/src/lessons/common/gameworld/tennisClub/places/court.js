/**
 * « Le club de tennis » — place 1, « Le court n° 4 » (P1, repeter-jusqu-a). The unknown: the STOP. The court seen from
 * above along the scene (24 px a metre), the machine at the far baseline, Malik at the near one; the code below.
 * VIVRE: Hélène's old « répéter 10 fois » — Malik returns for nothing; the hexagon « bons retours = ☐ » dropped into
 * « répéter jusqu'à », its number typed, the machine RUN (the first mission: one gesture); the speed ramp 37 + 7: one of
 * three hexagons (< = >) dropped, its number typed, the run shows HIS balls. DIRE (two choices). PRÉVOIR: three ramps,
 * the count typed BEFORE the run (a miss: a new ramp). VARIER: Jeanne's ten balls (his condition run); the ramp
 * started at 82; Yanis's « < 79 ». ÉCRIRE: a ramp as a brevet copy.
 */
import {
  CMP,
  LONG,
  V,
  blockAt,
  longCourtSvg,
  longShotsSvg,
  machineSvg,
  rampProg,
  rampRun,
  readout,
  returnsProg,
  returnsRun,
  OLD10,
  scriptSvg,
  slotOf,
  speedsOf,
  text,
  who,
  widthOf,
  zeroSvg,
} from '../field';
import { askChoice, askNumber, askRun, beats, carry, clearVerdict, goButton, play, scene, showGesture } from './common';

const KEY = 'repeter-jusqu-a';
const PX = 30;
const PY = 392;
const PAL = [430, 492, 554];

export default {
  enter(ctx) {
    const T = ctx.story.talk.court;
    const S = ctx.place.set;
    const sc = scene(ctx, { id: ctx.place.id, art: '<rect width="960" height="712" fill="#f6f7fa"/>' });
    const { sh } = sc;
    const st = {
      prog: OLD10,
      shots: [],
      shown: 0,
      vars: [],
      palette: [], // [{ id, block }]
      slotLive: false,
      formula: '',
      people: ['Hélène'],
      caption: '',
    };
    sh.view.tcState = () => ({
      shots: st.shots.slice(0, st.shown).length,
      speeds: st.shots
        .slice(0, st.shown)
        .map((s) => s.speed)
        .filter((v) => v !== undefined),
      palette: st.palette.map((p) => p.id),
      cond: condText(),
      slot: slotOf(scriptSvg(st.prog, PX, PY).laid)?.centre ?? null,
      live: Boolean(onCond),
    });
    const condText = () => {
      const c = st.prog.find((b) => b.op === 'until')?.args?.[0];
      return c ? `${c.args[0].var} ${c.op} ${c.args[1] ?? '☐'}` : null;
    };

    const paint = () => {
      let things = longCourtSvg();
      things += machineSvg(lx0 - 26, 214, { s: 0.7 });
      things += who('Malik', LONG.x + 570 + 34, 300, 0.42);
      things += longShotsSvg(st.shots.slice(0, st.shown));
      if (st.caption) things += text(480, 372, st.caption, 'tc-caption');
      const { svg, laid } = scriptSvg(st.prog, PX, PY);
      things += `<rect x="${PX - 14}" y="${PY - 14}" width="${Math.max(360, widthOf(laid) + 28)}" height="${laid.h + 28}" rx="12" class="tc-code"/>`;
      things += svg;
      const slot = slotOf(laid);
      if (slot && st.slotLive && !slot.filled)
        things += `<rect x="${slot.box[0] - 4}" y="${slot.box[1] - 4}" width="${slot.box[2] + 8}" height="${slot.box[3] + 8}" rx="16" class="tc-slotlive" data-tc-slot/>`;
      st.vars.forEach(([name, v], i) => {
        things += readout(PX + i * 196, 650, name, v, 186);
      });
      things += zeroSvg(820, 705, 0.55);
      st.people.forEach((p, i) => {
        things += who(p, 905 - i * 0, 705, 0.5);
      });
      let pieces = '';
      st.palette.forEach((p, i) => {
        pieces += `<g data-tc-piece="${p.id}">${blockAt(p.block, 720, PAL[i + (st.palette.length === 1 ? 1 : 0)]).svg}</g>`;
      });
      sc.set('things', things);
      sc.set('pieces', pieces);
      sc.plate('formula', st.formula, 480, 30, 'tc-formula');
    };
    const lx0 = LONG.x;
    const palAt = (id) => {
      const i = st.palette.findIndex((p) => p.id === id);
      return [720, PAL[i + (st.palette.length === 1 ? 1 : 0)]];
    };

    // THE CARRY: a hexagon of the palette onto the slot of « répéter jusqu'à »
    let onCond = null;
    carry(ctx, sc, {
      radius: 120,
      piece: (id) => {
        const p = st.palette.find((x) => x.id === id);
        if (!p || !onCond) return null;
        return { at: palAt(id), svg: (x, y) => blockAt(p.block, x, y).svg };
      },
      targets: () => {
        const { laid } = scriptSvg(st.prog, PX, PY);
        const s = slotOf(laid);
        return s ? [{ c: s.centre, id: 'slot' }] : [];
      },
      drop: (id) => {
        const p = st.palette.find((x) => x.id === id);
        if (!p || !onCond) return false;
        onCond(p);
        return true;
      },
      click: (id) => {
        const p = st.palette.find((x) => x.id === id);
        if (p && onCond) onCond(p);
      },
    });

    /** His programme with the condition `cond` in the slot. */
    const withCond = (cond) => st.prog.map((b) => (b.op === 'until' ? { ...b, args: [cond] } : b));
    /** The machine plays a run: the shots appear one by one, the readouts follow. */
    const show = (run, vars, done, ms = 200) => {
      st.shots = run.shots;
      st.shown = 0;
      play(
        ctx,
        run.shots.length,
        (k) => {
          st.shown = k;
          st.vars = vars(k);
          paint();
        },
        () => {
          st.vars = vars(run.shots.length, true);
          paint();
          done?.();
        },
        ms,
      );
    };
    const goals = (k) =>
      sh.goals(
        [
          { text: T.goalReturns, done: k > 0 },
          { text: T.goalRamp, done: k > 1 },
        ],
        ctx.place.name,
      );

    // ── VIVRE, goal 1: Hélène's ten balls, then « jusqu'à bons retours = ☐ » ──
    const live1 = (next) => {
      goals(0);
      paint();
      ctx.say(T.hello);
      ctx.afterVoice(() => {
        ctx.say(T.old);
        ctx.afterVoice(
          () =>
            goButton(ctx, sh, T.oldBtn, 'co-old', T.old, () => {
              const run = returnsRun(null);
              show(
                run,
                (k) => [['bons retours', run.shots.slice(0, k).filter((s) => s.good).length]],
                () => {
                  ctx.say(T.oldDone);
                  ctx.afterVoice(() => {
                    ctx.say(T.want);
                    ctx.afterVoice(stop, 300);
                  }, 500);
                },
              );
            }),
          200,
        );
      }, 300);
      const stop = () => {
        st.prog = returnsProg(null);
        st.shots = [];
        st.shown = 0;
        st.vars = [['bons retours', 0]];
        st.palette = [{ id: 'retours', block: CMP('=', V('bons retours'), null) }];
        st.slotLive = true;
        paint();
        showGesture(ctx, sh, T.condQ, T.condHow);
        onCond = (p) => {
          onCond = null;
          st.slotLive = false;
          st.prog = withCond(p.block);
          st.palette = [];
          ctx.sfx.tap?.();
          paint();
          typeIt();
        };
      };
      const typeIt = () =>
        askRun(
          ctx,
          sh,
          {
            q: T.numQ,
            small: T.numSmall,
            id: 'co-retours',
            key: KEY,
            form: 'apply',
            ev: [KEY, S.returns],
            before: 'bons retours =',
            run: (v, then) => {
              const cond = CMP('=', V('bons retours'), v);
              st.prog = withCond(cond);
              const run = returnsRun(cond);
              show(run, (k) => [['bons retours', run.shots.slice(0, k).filter((s) => s.good).length]], then);
            },
            judge: (v) => {
              const n = st.shots.length;
              if (v === S.returns) return true;
              return { say: T.returnsAt(st.shots.filter((s) => s.good).length, n) };
            },
          },
          () => {
            ctx.say(T.returnsOk, 'good');
            goals(1);
            ctx.afterVoice(() => live2(next), 700);
          },
        );
    };

    // ── VIVRE, goal 2: the ramp — a comparator dropped, its number typed, HIS balls ──
    const rampWith = (a, d, judge, done, id) => {
      st.prog = rampProg(a, d, null);
      st.shots = [];
      st.shown = 0;
      st.vars = [
        ['vitesse', null],
        ['balles', 0],
      ];
      st.palette = ctx.shuffle(['<', '=', '>']).map((op) => ({ id: op, block: CMP(op, V('vitesse'), null) }));
      st.slotLive = true;
      paint();
      showGesture(ctx, sh, T.rampQ, T.condHow);
      let tries = 0;
      onCond = (p) => {
        clearVerdict(ctx);
        st.prog = withCond(p.block);
        st.slotLive = false;
        ctx.sfx.tap?.();
        paint();
        const op = p.id;
        askRun(
          ctx,
          sh,
          {
            q: T.numQ,
            small: T.numSmall,
            id: `${id}-${op === '<' ? 'lt' : op === '=' ? 'eq' : 'gt'}`,
            before: `vitesse ${op}`,
            unit: 'km/h',
            run: (v, then) => {
              tries += 1;
              const cond = CMP(op, V('vitesse'), v);
              st.prog = withCond(cond);
              const run = rampRun(a, d, cond);
              const sp = speedsOf(run);
              st.formula = sp.length ? `$${sp.slice(0, 7).join(', ')}${sp.length > 7 ? ', \\ldots' : ''}$` : '';
              show(
                run,
                (k, end) => [
                  ['vitesse', end ? run.state.vars.vitesse : a + k * d],
                  ['balles', k],
                ],
                then,
              );
            },
            judge: (v) => judge(op, v, speedsOf(rampRun(a, d, CMP(op, V('vitesse'), v)))),
          },
          (v, first) => done(op, v, first && tries === 1),
        );
      };
    };
    const live2 = (next) => {
      st.formula = '';
      paint();
      ctx.say(T.ramp);
      ctx.afterVoice(
        () =>
          rampWith(
            S.ramp.start,
            S.ramp.step,
            (op, v, sp) => {
              const want = [37, 44, 51, 58, 65, 72, 79];
              if (sp.length === want.length && sp.every((x, i) => x === want[i])) return true;
              if (!sp.length) return { say: op === '<' ? T.rampLt : T.rampNone, family: 'condition-inverse' };
              if (op === '=' && sp.at(-1) === 72) return { say: T.rampEq, family: 'egal-jamais-atteint' };
              return { say: T.rampLast(sp.at(-1), sp.length) };
            },
            (op, v, first) => {
              if (first) ctx.learn.ok(KEY, 'apply');
              onCond = null;
              st.palette = [];
              st.formula = '$37, 44, \\ldots, 79$';
              paint();
              ctx.say(T.rampOk, 'good');
              goals(2);
              ctx.afterVoice(next, 900);
            },
            'co-ramp',
          ),
        300,
      );
    };

    // ── DIRE ──
    const dire = (next) => {
      sh.goals(null);
      askChoice(ctx, sh, { q: T.dire1Q, id: 'co-dire1', list: S.dire1, key: KEY, form: 'explain' }, () => {
        ctx.say(T.named1, 'good');
        ctx.afterVoice(
          () =>
            askChoice(ctx, sh, { q: T.dire2Q, id: 'co-dire2', list: S.dire2, key: KEY, form: 'explain' }, () => {
              ctx.say(T.named2, 'good');
              ctx.afterVoice(next, 600);
            }),
          400,
        );
      });
    };

    // ── PRÉVOIR: three ramps; the count typed BEFORE the run ──
    const predict = (next) => {
      let k = 0;
      ctx.say(T.predict);
      const deal = () => {
        const c = S.predict[k % S.predict.length];
        st.prog = rampProg(c.a, c.d, CMP('>', V('vitesse'), c.L));
        st.shots = [];
        st.shown = 0;
        st.vars = [
          ['vitesse', c.a],
          ['balles', 0],
        ];
        st.formula = '';
        paint();
        askNumber(
          ctx,
          sh,
          {
            q: T.predictQ(c),
            small: T.predictSmall,
            id: `co-pred-${k}`,
            key: KEY,
            form: 'predict',
            ev: [KEY, c.n],
            judge: (v) => {
              const run = rampRun(c.a, c.d, CMP('>', V('vitesse'), c.L));
              const sp = speedsOf(run);
              st.formula = `$${sp.join(', ')}$`;
              show(run, (j, end) => [
                ['vitesse', end ? run.state.vars.vitesse : c.a + j * c.d],
                ['balles', j],
              ]);
              if (v === c.n) return true;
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

    // ── VARIER: Jeanne's ten balls — his condition, run ──
    const reverse = (next) => {
      st.formula = '';
      st.people = ['Jeanne'];
      paint();
      ctx.say(T.jeanne);
      ctx.afterVoice(
        () =>
          rampWith(
            S.jeanne.a,
            S.jeanne.d,
            (op, v, sp) => (sp.length === S.jeanne.n ? true : { say: T.jeanneNo(sp.length, sp.at(-1)) }),
            (op, v, first) => {
              if (first) ctx.learn.ok(KEY, 'reverse');
              onCond = null;
              st.palette = [];
              paint();
              ctx.say(T.jeanneOk, 'good');
              ctx.afterVoice(next, 900);
            },
            'co-jeanne',
          ),
        300,
      );
    };

    // ── VARIER: the ramp started at 82 ──
    const trap = (next) => {
      st.people = ['Hélène'];
      st.prog = rampProg(S.trap.a, 7, CMP('>', V('vitesse'), S.trap.L));
      st.shots = [];
      st.shown = 0;
      st.vars = [
        ['vitesse', S.trap.a],
        ['balles', 0],
      ];
      st.formula = '';
      paint();
      ctx.say(T.trap);
      ctx.afterVoice(
        () =>
          goButton(ctx, sh, T.trapBtn, 'co-trap', T.trap, () => {
            const run = rampRun(S.trap.a, 7, CMP('>', V('vitesse'), S.trap.L));
            show(
              run,
              () => [
                ['vitesse', S.trap.a],
                ['balles', 0],
              ],
              () => {
                st.formula = `$${S.trap.a} > ${S.trap.L}$`;
                paint();
                ctx.say(T.trapDone);
                ctx.afterVoice(next, 900);
              },
            );
          }),
        200,
      );
    };

    // ── L'ERREUR: Yanis's « < 79 » ──
    const mistake = (next) => {
      st.people = ['Yanis'];
      st.prog = rampProg(37, 7, CMP('<', V('vitesse'), 79));
      st.shots = [];
      st.shown = 0;
      st.vars = [
        ['vitesse', 37],
        ['balles', 0],
      ];
      st.formula = '';
      paint();
      ctx.say(T.yanis);
      ctx.afterVoice(
        () =>
          goButton(ctx, sh, T.yanisBtn, 'co-yanis', T.yanis, () => {
            show(
              rampRun(37, 7, CMP('<', V('vitesse'), 79)),
              () => [
                ['vitesse', 37],
                ['balles', 0],
              ],
              () => {
                ctx.say(T.yanisDone);
                ctx.afterVoice(
                  () =>
                    askChoice(
                      ctx,
                      sh,
                      { q: T.yanisQ, id: 'co-yanis-q', list: S.yanisList, key: KEY, form: 'decide' },
                      () => {
                        ctx.say(T.yanisOk, 'good');
                        ctx.afterVoice(next, 700);
                      },
                    ),
                  300,
                );
              },
            );
          }),
        200,
      );
    };

    // ── ÉCRIRE ──
    const ecrire = () => {
      sh.setDock();
      st.people = ['Hélène'];
      st.prog = rampProg(S.copy.a, S.copy.d, CMP('>', V('vitesse'), S.copy.L));
      st.shots = [];
      st.shown = 0;
      st.vars = [];
      st.formula = '';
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
