/**
 * « Le club de tennis » — place 3, « Le tournoi » (P3, simuler-et-compter). The unknown: the COUNT. Left, Malik's half
 * court seen from above (backhand / forehand) and the balls the simulation sends; right, the programme, the bar of the
 * frequency and the batch buttons 65 · 850 · 8500 drawn in the scene. VIVRE: « ajouter 1 à revers » carried into the
 * programme where HE wants it to count (« mettre revers à 0 » can be tapped out and moved too), 65 balls RUN (the
 * first mission: one gesture); batches of 850 and 8500: the bar settles near 0,4; Malik's two runs without the reset.
 * DIRE (two choices). PRÉVOIR: three opponents, the count « environ » typed BEFORE the batch (± 15 %). VARIER: the
 * second opponent's condition (a comparator chosen in a row, its number typed, 8500 balls run); Yanis's « < 2 », then
 * « entre 1 et 8 ≤ 3 ». ÉCRIRE: a simulation as a brevet copy. The student's runs are truly random (ctx.rand: the
 * same on the resume tape); the tests and the walks seed it.
 */
import {
  ADD,
  BACK,
  CMP,
  FORE,
  IFE,
  PUT,
  RAND,
  REP,
  aboutRight,
  barSvg,
  halfCourtSvg,
  his,
  probOf,
  readout,
  simCond,
  simProg,
  simRun,
  text,
  who,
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

const KEY = 'simuler-et-compter';
// the programme at 12 px (still ≥ 12 on screen), beside a court of 360: its widest state (« nombre aléatoire entre 1 et 8 »,
// « 8 500 ») keeps a margin of about 40 from the scene's right edge, and 12 from the court's frame
const PX = 432;
const FONT = 12;
const PY = 84;
const BAR = { x: 480, y: 560 };

/** The snapshots of a simulation, ball by ball: backhands, forehands, the counter (≤ 24 frames). */
function framesOf(run, N) {
  const out = [];
  const every = Math.max(1, Math.round(N / 24));
  for (const s of run.steps)
    if ((s.block.op === 'backhand' || s.block.op === 'forehand') && (s.state.n % every === 0 || s.state.n === N))
      out.push({ n: s.state.n, rev: s.state.rev, fore: s.state.fore, c: s.state.vars.revers ?? 0 });
  return out;
}

export default {
  enter(ctx) {
    const T = ctx.story.talk.tournoi;
    const S = ctx.place.set;
    const sc = scene(ctx, { id: ctx.place.id, art: '<rect width="960" height="712" fill="#f6f7fa"/>' });
    const { sh } = sc;
    const st = {
      rev: 0,
      fore: 0,
      n: 0,
      counter: 0,
      bar: null, // the frequency shown
      marks: [],
      batches: false,
      done: new Set(),
      formula: '',
      people: ['Hélène', 'Malik'],
      live: false,
      onChange: null,
      onBatch: null,
    };
    const B = blockBench(ctx, sc, {
      x: PX,
      y: PY,
      w: 460,
      font: FONT,
      palXY: (i, n) => [700, n === 1 ? 470 : 450 + i * 64],
      allow: () => true,
      changed: () => {
        paint();
        st.onChange?.();
      },
      live: () => st.live,
    });
    sh.view.tcState = () => ({
      n: st.n,
      rev: st.rev,
      counter: st.counter,
      bar: st.bar,
      palette: B.palette.map((p) => p.id),
      batches: [...st.done],
      drops: dropsNow(B.list, PX, PY, FONT),
      live: st.live,
      onBatch: Boolean(st.onBatch),
    });

    const paint = () => {
      let things = halfCourtSvg(34, 96, { rev: st.rev, fore: st.fore, w: 360, h: 250 });
      things += text(
        214,
        380,
        `${his(st.n)} balles : ${his(st.rev)} au revers, ${his(st.fore)} au coup droit`,
        'tc-caption tc-caption--small',
      );
      things += readout(34, 400, 'revers', st.counter, 200);
      const b = B.svg();
      things += b.things;
      things += barSvg(BAR.x, BAR.y, {
        f: st.bar,
        w: 400,
        marks: st.marks,
        label:
          st.bar === null
            ? 'revers ÷ balles'
            : `revers ÷ balles ≈ ${String(Math.round(st.bar * 1000) / 1000).replace('.', ',')}`,
      });
      if (st.batches)
        SIZES.forEach((n, i) => {
          const x = BAR.x + i * 140;
          things += `<g class="tc-batch${st.done.has(n) ? ' is-done' : ''}" data-tc-batch="${n}"><rect x="${x}" y="${BAR.y + 92}" width="122" height="46" rx="12"/>${text(x + 61, BAR.y + 122, `${his(n)} balles`, 'tc-batchtxt')}</g>`;
        });
      things += zeroSvg(64, 705, 0.55);
      st.people.forEach((p, i) => {
        things += who(p, 160 + i * 88, 705, 0.5);
      });
      sc.set('things', things);
      sc.set('pieces', b.pieces);
      sc.plate('formula', st.formula, 480, 30, 'tc-formula');
    };
    const SIZES = S.batches;
    // a batch button of the scene
    ctx.on(sh.svg, 'click', (e) => {
      const g = e.target.closest?.('[data-tc-batch]');
      if (g && st.batches && st.onBatch) {
        ctx.touch?.();
        st.onBatch(Number(g.dataset.tcBatch));
      }
    });

    /** A simulation run shown: the balls counted on the court, the counter, the bar. */
    const show = (run, N, done) => {
      const fr = framesOf(run, N);
      play(
        ctx,
        fr.length,
        (k) => {
          const f = fr[k - 1];
          st.n = f.n;
          st.rev = f.rev;
          st.fore = f.fore;
          st.counter = f.c;
          st.bar = f.n ? f.c / f.n : null;
          paint();
        },
        () => {
          st.counter = run.state.vars.revers ?? 0;
          st.rev = run.state.rev;
          st.fore = run.state.fore;
          st.n = run.state.rev + run.state.fore;
          st.bar = st.counter / N;
          paint();
          done?.(run);
        },
        70,
      );
    };
    const goals = (k) =>
      sh.goals(
        [
          { text: T.goalCount, done: k > 0 },
          { text: T.goalBatch, done: k > 1 },
        ],
        ctx.place.name,
      );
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
    const RESET = { ...PUT('revers', 0), tid: 'reset' };
    const loop = (N, cond = simCond()) => REP(N, [IFE(cond, [BACK], [FORE])]);

    // ── VIVRE, goal 1: « ajouter 1 à revers » placed, 65 balls run ──
    const live1 = (next) => {
      goals(0);
      B.list = [RESET, loop(S.real)];
      paint();
      ctx.say(T.hello);
      ctx.afterVoice(() => {
        ctx.say(T.helene);
        ctx.afterVoice(place, 300);
      }, 300);
      let tries = 0;
      const place = () => {
        B.palette = [{ id: 'add1', block: ADD('revers', 1) }];
        st.live = true;
        paint();
        runWhenPlaced(T.countQ, T.countHow, T.runBtn, 'to-run65', () => {
          tries += 1;
          st.counter = 0;
          const run = simRun(B.list, ctx.rand);
          show(run, S.real, () => {
            const c = run.state.vars.revers ?? 0;
            const resetFirst = B.list[0]?.tid === 'reset';
            if (resetFirst && c === run.state.rev && JSON.stringify(B.list[1]).includes('"tid":"add1"')) {
              if (tries === 1) ctx.learn.ok(KEY, 'apply');
              ctx.evidence(tries === 1, KEY, 'compteur', 'si');
              ctx.sfx.good();
              ctx.say(T.countOk, 'good');
              goals(1);
              ctx.afterVoice(() => live2(next), 900);
              return;
            }
            if (tries === 1) ctx.evidence(true, KEY, 'compteur', 'ailleurs');
            ctx.sfx.bad();
            const inLoop = JSON.stringify(B.list[1] ?? {}).includes('"tid":"reset"');
            if (inLoop) {
              ctx.learn.miss('compteur-dans-boucle', {});
              ctx.say(T.countIn, 'bad');
            } else if (c === S.real) {
              ctx.learn.miss('compteur-dans-boucle', {});
              ctx.say(T.countLoop, 'bad');
            } else if (c === run.state.fore && c !== run.state.rev) ctx.say(T.countSinon, 'bad');
            else ctx.say(T.countSaid(c, run.state.rev), 'bad');
            st.live = true;
            paint();
            st.onChange();
          });
        });
      };
    };

    // ── VIVRE, goal 2: 850, then 8500; Malik without the reset ──
    const live2 = (next) => {
      st.live = false;
      st.batches = true;
      st.marks = [{ v: 0.4, t: '0,4' }];
      paint();
      ctx.say(T.batch);
      let last850 = null;
      const onBatch = (N) => {
        st.onBatch = null;
        clearVerdict(ctx);
        B.list = simProg(N, { add: 'si' });
        paint();
        show(simRun(B.list, ctx.rand), N, (run) => {
          st.done.add(N);
          if (N === 850) last850 = run.state.vars.revers;
          ctx.say(T.batchSaid(N, run.state.vars.revers));
          if (st.done.has(850) && st.done.has(8500)) {
            st.formula = '$\\dfrac{2}{5} = 0{,}4$';
            paint();
            ctx.afterVoice(() => {
              ctx.say(T.batchOk, 'good');
              goals(2);
              ctx.afterVoice(malik, 700);
            }, 400);
            return;
          }
          ctx.afterVoice(() => {
            st.onBatch = onBatch;
          }, 200);
        });
      };
      ctx.afterVoice(() => {
        showGesture(ctx, sh, T.batchQ);
        st.onBatch = onBatch;
      }, 300);
      const malik = () => {
        st.batches = false;
        st.people = ['Malik'];
        B.list = simProg(850, { reset: 'none' });
        st.formula = '';
        paint();
        ctx.say(T.malik);
        ctx.afterVoice(
          () =>
            goButton(ctx, sh, T.malikBtn, 'to-malik', T.malik, () => {
              const run = simRun(B.list, ctx.rand, { revers: last850 ?? 340 });
              show(run, 850, () => {
                ctx.say(T.malikDone);
                ctx.afterVoice(next, 900);
              });
            }),
          200,
        );
      };
    };

    // ── DIRE ──
    const dire = (next) => {
      sh.goals(null);
      askChoice(ctx, sh, { q: T.dire1Q, id: 'to-dire1', list: S.dire1, key: KEY, form: 'explain' }, () => {
        ctx.say(T.named1, 'good');
        ctx.afterVoice(
          () =>
            askChoice(ctx, sh, { q: T.dire2Q, id: 'to-dire2', list: S.dire2, key: KEY, form: 'explain' }, () => {
              ctx.say(T.named2, 'good');
              ctx.afterVoice(next, 600);
            }),
          400,
        );
      });
    };

    // ── PRÉVOIR: three opponents, the count « environ » typed BEFORE the batch ──
    const predict = (next) => {
      let k = 0;
      st.people = ['Hélène'];
      ctx.say(T.predict);
      const deal = () => {
        const c = S.predict[k % S.predict.length];
        B.list = simProg(c.N, { cond: simCond(c.m, '≤', c.k) });
        st.n = 0;
        st.rev = 0;
        st.fore = 0;
        st.counter = 0;
        st.bar = null;
        st.marks = [{ v: c.about / c.N, t: `${c.about}` }];
        st.formula = '';
        paint();
        let shown = null;
        askNumber(
          ctx,
          sh,
          {
            q: T.predictQ(c),
            small: T.predictSmall,
            id: `to-pred-${k}`,
            key: KEY,
            form: 'predict',
            ev: [KEY, c.about],
            judge: (v) => {
              const run = simRun(B.list, ctx.rand);
              shown = run.state.vars.revers;
              show(run, c.N);
              if (aboutRight(v, c.about)) return true;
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
          (v) => {
            ctx.later(() => {
              ctx.say(T.predOk(v, shown), 'good');
              ctx.afterVoice(next, 900);
            }, 2400);
          },
        );
      };
      ctx.afterVoice(deal, 300);
    };

    // ── VARIER: the second opponent, 3 balls out of 4 — a comparator chosen, a number typed, 8500 balls ──
    const reverse = (next) => {
      st.marks = [{ v: 0.75, t: '0,75' }];
      const prog = (cmp, v) => [
        PUT('revers', 0),
        REP(8500, [IFE(CMP(cmp, RAND(1, 4), v), [BACK, ADD('revers', 1)], [FORE])]),
      ];
      B.list = [PUT('revers', 0), REP(8500, [IFE(null, [BACK, ADD('revers', 1)], [FORE])])];
      st.bar = null;
      st.n = 0;
      st.rev = 0;
      st.fore = 0;
      st.counter = 0;
      paint();
      ctx.say(T.reverse);
      let tries = 0;
      let cmp = null;
      ctx.afterVoice(() => {
        const row = ctx.el('<div class="tc-cmprow" data-tc-cmprow></div>');
        ctx.shuffle(['≤', '<', '=']).forEach((op) => {
          const b = ctx.button(op, `to-cmp-${op === '≤' ? 'le' : op === '<' ? 'lt' : 'eq'}`, 'tc-cmp');
          b.onclick = () => {
            ctx.touch?.();
            cmp = op;
            row.querySelectorAll('button').forEach((x) => x.classList.toggle('is-on', x === b));
            B.list = prog(op, null);
            paint();
          };
          row.appendChild(b);
        });
        const f = ctx.field('', '', 'to-rev-k', { before: 'le nombre' });
        const go = ctx.button(T.trapBtn, 'to-rev-ok', 'k2-btn--go');
        sh.setDock(questionCard(ctx, T.reverseQ), row, f.node, go);
        go.onclick = () => {
          if (go.disabled) return;
          ctx.touch?.();
          const v = f.value();
          if (v === null || !cmp) {
            ctx.sfx.bad();
            ctx.say(T.reverseQ, 'bad');
            return;
          }
          tries += 1;
          clearVerdict(ctx);
          go.disabled = true;
          B.list = prog(cmp, v);
          paint();
          show(simRun(B.list, ctx.rand), 8500, () => {
            const p = probOf(4, cmp, v);
            if (Math.abs(p - 0.75) < 1e-9) {
              if (tries === 1) ctx.learn.ok(KEY, 'reverse');
              ctx.sfx.good();
              ctx.say(T.reverseOk, 'good');
              ctx.afterVoice(next, 900);
              return;
            }
            ctx.sfx.bad();
            ctx.say(T.reverseNo(p), 'bad');
            go.disabled = false;
          });
        };
      }, 300);
    };

    // ── VARIER: Yanis's « < 2 », then « entre 1 et 8 ≤ 3 » ──
    const trap = (next) => {
      st.people = ['Yanis'];
      B.list = simProg(8500, { cond: simCond(5, '<', 2) });
      st.marks = [{ v: 0.4, t: '0,4' }];
      st.bar = null;
      paint();
      ctx.say(T.trap);
      ctx.afterVoice(
        () =>
          goButton(ctx, sh, T.trapBtn, 'to-trap', T.trap, () =>
            show(simRun(B.list, ctx.rand), 8500, () => {
              st.formula = '$\\dfrac{1}{5} = 0{,}2$';
              paint();
              ctx.say(T.trapDone);
              ctx.afterVoice(other, 900);
            }),
          ),
        200,
      );
      const other = () => {
        st.people = ['Hélène'];
        B.list = simProg(8500, { cond: simCond(8, '≤', 3) });
        st.bar = null;
        st.formula = '';
        st.marks = [];
        paint();
        ctx.say(T.other);
        ctx.afterVoice(
          () =>
            goButton(ctx, sh, T.trapBtn, 'to-other', T.other, () =>
              show(simRun(B.list, ctx.rand), 8500, () => {
                st.formula = '$\\dfrac{3}{8} = 0{,}375$';
                paint();
                ctx.say(T.otherDone);
                ctx.afterVoice(next, 900);
              }),
            ),
          200,
        );
      };
    };

    // ── L'ERREUR: Malik's two runs without the reset ──
    const mistake = (next) => {
      st.people = ['Malik'];
      B.list = simProg(850, { reset: 'none' });
      st.formula = '';
      paint();
      askChoice(ctx, sh, { q: T.malikQ, id: 'to-malik-q', list: S.malikList, key: KEY, form: 'decide' }, () => {
        ctx.say(T.malikOk, 'good');
        ctx.afterVoice(next, 700);
      });
    };

    // ── ÉCRIRE ──
    const ecrire = () => {
      sh.setDock();
      st.people = ['Hélène'];
      B.list = [REP(S.copy.N, [{ op: 'if', args: [simCond(S.copy.m, '≤', S.copy.k)], body: [ADD('premiers', 1)] }])];
      st.bar = null;
      st.marks = [];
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
