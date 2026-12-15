/**
 * « La game jam » — place 1, « La médiathèque » (P1, the scripts in parallel). The unknown: the INSTANT. Scratch's stage on
 * the left (1 px a pas), the time bar under it (one lane a script, ONE playhead), the scripts on the right.
 * VIVRE: Nathan's single script played — the keeper glides for ever, the ball's blocks stay grey; the ball's STACK carried
 * under a hat of its own (the green flag; « quand ce lutin est cliqué » or no hat at all are refused by the run); then
 * Sami's wish: the playhead DRAGGED to find when the keeper is at −63, the wait TYPED, the shot played (2,8 typed: the
 * ball LEAVES then, it arrives a second later); the centre going right. DIRE (two choices). PRÉVOIR: four shots, the
 * keeper's x typed BEFORE the run (a miss: a new shot). VARIER: Rose's 18 going left; Sami's « tout à droite ». L'ERREUR:
 * Nathan's music after « répéter indéfiniment ». ÉCRIRE: another game as a brevet copy.
 */
import {
  BALL0,
  FLAG,
  CLICKED,
  KEEPER,
  SOUND,
  ballBlocks,
  ballScript,
  goingRight,
  his,
  keeperAt,
  keeperScript,
  readout,
  runScripts,
  scriptSvg,
  stageSvg,
  teamScripts,
  text,
  timeBarSvg,
  trackOf,
  who,
  zeroSvg,
} from '../field';
import {
  askChoice,
  askNumber,
  askRun,
  beats,
  carry,
  clearVerdict,
  clock,
  goButton,
  scene,
  scrubber,
  showGesture,
} from './common';

const ST = { x: 20, y: 74, k: 1 };
const TB = { x: 20, y: 448, w: 480 };
const CX = 540;
const KY = 70;
const BY = 384;
const BLUE_LANE = '#3b6cf6';
const BALL_LANE = '#ff8c1a';
const r9 = (x) => Math.round(x * 1e9) / 1e9;
/** Is t the same instant as one of a + k·period (k ≥ 0)? */
const onBeat = (t, a, period) => t >= a - 1e-9 && Math.abs(((t - a) / period) % 1) < 1e-6;
const FONT = 14;

export default {
  enter(ctx) {
    const KEY = ctx.place.key; // the place's key (the story's)
    const T = ctx.story.talk.mediatheque;
    const S = ctx.place.set;
    const sc = scene(ctx, {
      id: ctx.place.id,
      art: `<rect width="960" height="712" fill="#f7f5fb"/><rect x="0" y="0" width="960" height="54" fill="#efeaf7"/>${[
        0, 1, 2, 3, 4, 5, 6, 7,
      ]
        .map(
          (i) =>
            `<rect x="${i * 120 + 14}" y="12" width="92" height="30" rx="4" fill="#e4ddf1"/><rect x="${i * 120 + 22}" y="16" width="10" height="24" fill="#d6cbe9"/><rect x="${i * 120 + 36}" y="18" width="8" height="22" fill="#dcd2ee"/>`,
        )
        .join('')}`,
    });
    const { sh } = sc;
    const st = {
      scripts: [], // [{ id, sprite, blocks, at: [x, y], label }]
      run: null,
      horizon: 6,
      t: 0,
      grey: null, // a lane drawn grey (« blocs jamais atteints »)
      scrubLive: false,
      stack: null, // the ball's stack in the hand's reach: { at: [cx, cy], w, h }
      hats: [], // the hats the stack may go under: [{ id, block, at: [x, y] }]
      people: ['Nathan'],
      boxes: null,
      formula: '',
      phase: 'start',
    };
    let anim = null;
    /** `fn` once no run is playing. */
    const idle = (fn) => (anim ? anim.after.push(fn) : fn());

    const posAt = (sprite, t) =>
      st.run ? st.run.posOf(sprite, t) : sprite === 'Gardien' ? { x: -KEEPER.a, y: KEEPER.y } : { ...BALL0 };
    const lanes = () => {
      if (!st.run) return [];
      const out = [];
      for (const s of st.scripts) {
        const segs = st.run.segs[s.id] ?? [];
        if (s.sprite === 'Gardien' && s.one) {
          out.push({ name: 'Gardien', color: BLUE_LANE, segs: segs.filter((g) => g.path[0] < 3) });
          out.push({ name: 'Ballon', color: BALL_LANE, segs: [], grey: true });
        } else
          out.push({
            name: s.lane ?? s.sprite,
            color: s.sprite === 'Gardien' ? BLUE_LANE : BALL_LANE,
            segs,
            grey: st.grey === s.id,
          });
      }
      return out;
    };
    sh.view.gjState = () => ({
      phase: st.phase,
      t: st.t,
      running: Boolean(anim),
      kx: posAt('Gardien', st.t).x,
      ball: posAt('Ballon', st.t),
      pieces: st.stack ? ['stack'] : [],
      at: st.stack ? { stack: st.stack.at } : {},
      targets: st.hats.map((h) => ({ id: h.id, c: hatTarget(h) })),
      scrub: st.scrubLive ? trackOf(TB.x, TB.w) : null,
      horizon: st.horizon,
    });

    // ── the drawing ──
    const stackSize = () => {
      const { laid } = scriptSvg(ballBlocks(1, 40), 0, 0, { font: FONT });
      return [Math.max(...laid.nodes.map((n) => n.w)), laid.h];
    };
    const HAT_H = 44;
    const hatTarget = (h) => {
      if (h.id === 'none') return [h.at[0] + stackSize()[0] / 2, h.at[1] + HAT_H / 2];
      const { laid } = scriptSvg([h.block], h.at[0], h.at[1], { font: FONT });
      return [h.at[0] + laid.nodes[0].w / 2, laid.y + laid.h / 2];
    };
    const paint = () => {
      const t = st.t;
      const k = posAt('Gardien', t);
      const b = posAt('Ballon', t);
      let things = stageSvg(ST.x, ST.y, ST.k, {
        keepers: [{ x: k.x, y: k.y }],
        ball: { x: b.x, y: b.y },
        boxes: st.boxes,
        label: `t = ${his(t)} s`,
      });
      things += timeBarSvg(TB.x, TB.y, TB.w, st.horizon, lanes(), t, { scrub: st.scrubLive });
      for (const s of st.scripts) {
        things += text(s.at[0], s.at[1] - 10, s.label ?? `Lutin ${s.sprite}`, 'gj-caption gj-caption--small', 'start');
        things += scriptSvg(s.blocks, s.at[0], s.at[1], { font: FONT }).svg;
      }
      for (const h of st.hats) {
        if (h.id === 'none') {
          const [w] = stackSize();
          things += `<g data-gj-hat="none"><rect x="${h.at[0]}" y="${h.at[1]}" width="${w}" height="${HAT_H}" rx="10" fill="#f6f7fb" stroke="#9aa5bf" stroke-width="2" stroke-dasharray="6 5"/>${text(h.at[0] + w / 2, h.at[1] + HAT_H / 2 + 5, 'sans chapeau', 'gj-caption gj-caption--small')}</g>`;
        } else things += `<g data-gj-hat="${h.id}">${scriptSvg([h.block], h.at[0], h.at[1], { font: FONT }).svg}</g>`;
      }
      things += readout(196, 592, 'x du gardien', k.x, 150);
      things += readout(356, 592, 'y du ballon', b.y, 144, '#ff8c1a');
      things += zeroSvg(56, 704, 0.55);
      st.people.forEach((p, i) => {
        things += who(p, 132 + i * 52, 704, 0.5);
      });
      let pieces = '';
      if (st.stack) {
        const [w, hh] = stackSize();
        pieces = `<g data-gj-piece="stack">${scriptSvg(ballBlocks(1, 40), st.stack.at[0] - w / 2, st.stack.at[1] - hh / 2, { font: FONT }).svg}</g>`;
      }
      sc.set('things', things);
      sc.set('pieces', pieces);
      sc.plate('formula', st.formula, 260, 30, 'gj-formula');
    };

    /** The scripts set, the run computed, the clock at 0. */
    const setGame = (scripts, horizon) => {
      st.scripts = scripts;
      st.horizon = horizon;
      st.run = runScripts(
        scripts.filter((s) => !s.norun).map((s) => ({ id: s.id, sprite: s.sprite, blocks: s.blocks })),
        { horizon },
      );
      st.t = 0;
      paint();
    };
    /** The run played from `t0` to `t1`, then `done`. */
    const playRun = (t0, t1, done) => {
      clearVerdict(ctx); // a new run: the last run's verdict leaves Zéro's card
      anim = { after: [] };
      clock(
        ctx,
        t0,
        Math.min(t1, st.horizon),
        (t) => {
          st.t = t;
          paint();
        },
        () => {
          const after = anim.after;
          anim = null;
          done?.();
          after.forEach((f) => f());
        },
      );
    };
    const team = (wait, aim = 0, hat = FLAG) =>
      teamScripts({ wait, aim, hat }).map((x) => ({ ...x, at: x.sprite === 'Gardien' ? [CX, KY] : [CX, BY] }));
    const goals = (k) =>
      sh.goals(
        [
          { text: T.goalStack, done: k > 0 },
          { text: T.goalTime, done: k > 1 },
        ],
        ctx.place.name,
      );

    // THE CARRY: the ball's stack under a hat (or under none)
    let onStack = null;
    carry(ctx, sc, {
      radius: 70,
      piece: (id) => {
        if (id !== 'stack' || !st.stack || !onStack || anim) return null;
        const [w, hh] = stackSize();
        return {
          at: st.stack.at,
          svg: (x, y) => scriptSvg(ballBlocks(1, 40), x - w / 2, y - hh / 2, { font: FONT }).svg,
        };
      },
      targets: () => st.hats.map((h) => ({ c: hatTarget(h), id: h.id })),
      drop: (id, slot) => {
        if (!onStack) return false;
        clearVerdict(ctx);
        onStack(slot.id);
        return true;
      },
      click: () => {},
    });
    // THE PLAYHEAD DRAGGED: the time of the game
    scrubber(ctx, sc, {
      live: () => st.scrubLive && !anim,
      bar: () => trackOf(TB.x, TB.w),
      horizon: () => st.horizon,
      onT: (t) => {
        st.t = t;
        paint();
      },
    });

    // ── VIVRE, goal 1: Nathan's single script, then the stack under its own hat ──
    const live1 = (next) => {
      goals(0);
      st.phase = 'nathan';
      const one = { id: 'k', sprite: 'Gardien', one: true, label: 'Le script de Nathan', at: [CX, KY] };
      one.blocks = [...keeperScript(), ...ballBlocks(1, 40)];
      setGame([one], 4);
      ctx.say(T.hello);
      ctx.afterVoice(
        () =>
          goButton(ctx, sh, T.runBtn, 'me-run', T.hello, () =>
            playRun(0, 3.2, () => {
              ctx.say(T.nathanRun);
              ctx.afterVoice(() => {
                ctx.say(T.lemoine);
                ctx.afterVoice(stack, 300);
              }, 400);
            }),
          ),
        200,
      );
      let missed = false;
      const stack = () => {
        st.phase = 'stack';
        const keeperOnly = { id: 'k', sprite: 'Gardien', blocks: keeperScript(), at: [CX, KY] };
        setGame([keeperOnly], 4);
        const { laid } = scriptSvg([...keeperScript(), ...ballBlocks(1, 40)], CX, KY, { font: FONT });
        const n3 = laid.nodes[3];
        const [w, hh] = stackSize();
        st.stack = { at: [n3.x + w / 2, n3.y + hh / 2] };
        st.hats = ctx
          .shuffle([
            { id: 'flag', block: FLAG },
            { id: 'clicked', block: CLICKED },
            { id: 'none', block: null },
          ])
          .map((h, i) => ({ ...h, at: [CX + 10, 420 + i * 64] }));
        paint();
        showGesture(ctx, sh, T.stackQ, T.stackHow);
        onStack = (id) => {
          onStack = null;
          if (id !== 'flag') missed = true;
          st.stack = null;
          const hatBlock = id === 'flag' ? FLAG : id === 'clicked' ? CLICKED : null;
          const ball = { id: 'b', sprite: 'Ballon', blocks: ballScript(1, 40, hatBlock), at: [CX, BY] };
          st.hats = [];
          ctx.sfx.tap?.();
          setGame([keeperOnly, ball], 4);
          st.grey = id === 'flag' ? null : 'b';
          playRun(0, 3.2, () => {
            if (id === 'flag') {
              if (!missed) ctx.learn.ok(KEY, 'apply');
              ctx.say(T.bothRun, 'good');
              goals(1);
              ctx.afterVoice(() => live2(next), 700);
              return;
            }
            ctx.learn.miss('script-unique', {});
            ctx.sfx.bad();
            ctx.say(id === 'clicked' ? T.clicked : T.noHat, 'bad');
            ctx.afterVoice(() => {
              st.grey = null;
              stack();
            }, 600);
          });
        };
      };
    };

    // ── VIVRE, goal 2: Sami's wish — the playhead dragged, the wait typed, the shot played ──
    /** A wait typed then run; `want(arrive)` → true when the keeper is where Sami wants him. */
    const typeWait = ({ id, q, small, want, form, ev, wrong }, done) => {
      // before he types: the ball's script shown with its wait unknown, only the keeper runs
      setGame([team(0)[0], { ...team(0)[1], blocks: ballScript('?', 0), norun: true }], 6);
      st.scrubLive = true;
      paint();
      askRun(
        ctx,
        sh,
        {
          q,
          small,
          id,
          key: KEY,
          form,
          ev,
          before: 'attendre',
          unit: 'secondes',
          refuse: (v) => (v < 0 ? T.tooEarly : v > 6 ? T.tooLate : null),
          run: (v, then) => {
            st.scrubLive = false;
            setGame(team(v), Math.max(6, Math.ceil(v + 1.6)));
            playRun(0, v + 1.2, then);
          },
          judge: (v) => {
            const arrive = r9(v + 1);
            if (want(arrive)) return true;
            st.scrubLive = true;
            paint();
            return wrong(v, arrive);
          },
        },
        (v, first) => {
          st.scrubLive = false;
          done(v, first);
        },
      );
    };
    const live2 = (next) => {
      st.phase = 'scrub';
      st.people = ['Sami'];
      ctx.say(T.sami);
      ctx.afterVoice(
        () =>
          typeWait(
            {
              id: 'me-left',
              q: T.scrubQ,
              small: T.scrubSmall,
              form: 'apply',
              ev: [KEY, S.left.wait],
              want: (a) => onBeat(a, 2 * KEEPER.T, 2 * KEEPER.T),
              wrong: (v, a) =>
                Math.abs(v - S.left.arrive) < 1e-9
                  ? { say: T.departed, family: 'instant-de-depart' }
                  : { say: T.arrivedAt(a, keeperAt(a)) },
            },
            () => {
              ctx.say(T.leftOk, 'good');
              ctx.afterVoice(centre, 600);
            },
          ),
        200,
      );
      const centre = () => {
        st.phase = 'centre';
        ctx.say(T.centre);
        ctx.afterVoice(
          () =>
            typeWait(
              {
                id: 'me-centre',
                q: T.centreQ,
                small: T.scrubSmall,
                form: 'apply',
                ev: [KEY, S.centre.wait],
                want: (a) => onBeat(a, S.centre.early, 2 * KEEPER.T),
                wrong: (v, a) =>
                  Math.abs(keeperAt(v)) < 1e-9 && goingRight(v)
                    ? { say: T.arrivedAt(a, keeperAt(a)), family: 'instant-de-depart' }
                    : { say: T.arrivedAt(a, keeperAt(a)) },
              },
              () => {
                ctx.say(T.centreOk, 'good');
                goals(2);
                ctx.afterVoice(next, 800);
              },
            ),
          200,
        );
      };
    };

    // ── DIRE ──
    const dire = (next) => {
      sh.goals(null);
      st.phase = 'dire';
      askChoice(ctx, sh, { q: T.dire1Q, id: 'me-dire1', list: S.dire1, key: KEY, form: 'explain' }, () => {
        ctx.say(T.named1, 'good');
        ctx.afterVoice(
          () =>
            askChoice(ctx, sh, { q: T.dire2Q, id: 'me-dire2', list: S.dire2, key: KEY, form: 'explain' }, () => {
              ctx.say(T.named2, 'good');
              ctx.afterVoice(next, 600);
            }),
          400,
        );
      });
    };

    // ── PRÉVOIR: the keeper's x typed BEFORE the shot is played ──
    const predict = (next) => {
      st.phase = 'predict';
      let k = 0;
      ctx.say(T.predict);
      const deal = () => {
        const c = S.predict[k % S.predict.length];
        setGame(team(c.wait, c.aim), Math.max(4, Math.ceil(c.arrive + 0.5)));
        st.formula = '';
        paint();
        askNumber(
          ctx,
          sh,
          {
            q: T.predictQ(c),
            small: T.predictSmall,
            id: `me-pred-${k}`,
            key: KEY,
            form: 'predict',
            before: 'x =',
            ev: [KEY, c.keeper],
            judge: (v) => {
              playRun(0, c.arrive, () => {
                st.formula = `$t = ${his(c.wait).replace(',', '{,}')} + 1 = ${his(c.arrive).replace(',', '{,}')}$ s`;
                paint();
              });
              if (Math.abs(v - c.keeper) < 1e-9) return true;
              const dealt = k;
              idle(() =>
                ctx.afterVoice(() => {
                  if (dealt !== k) return;
                  k += 1;
                  deal();
                }, 1800),
              );
              return { say: T.predNo(v), next: true };
            },
          },
          () =>
            idle(() => {
              ctx.say(T.predOk, 'good');
              ctx.afterVoice(next, 900);
            }),
        );
      };
      ctx.afterVoice(deal, 300);
    };

    // ── VARIER: Rose's 18 going left; Sami's « tout à droite » ──
    const reverse = (next) => {
      st.phase = 'reverse';
      st.people = ['Rose'];
      st.formula = '';
      ctx.say(T.reverse);
      ctx.afterVoice(
        () =>
          typeWait(
            {
              id: 'me-rose',
              q: T.reverseQ,
              small: T.scrubSmall,
              form: 'reverse',
              ev: [KEY, S.reverse.wait],
              want: (a) => onBeat(a, S.reverse.arrive, 2 * KEEPER.T),
              wrong: (v, a) => ({
                say: T.reverseNo(a, keeperAt(a), goingRight(a)),
                ...(Math.abs(keeperAt(v) - S.reverse.at) < 1e-9 ? { family: 'instant-de-depart' } : {}),
              }),
            },
            () => {
              ctx.say(T.reverseOk, 'good');
              ctx.afterVoice(next, 800);
            },
          ),
        200,
      );
    };
    const trap = (next) => {
      st.phase = 'trap';
      st.people = ['Sami'];
      ctx.say(T.trap);
      ctx.afterVoice(
        () =>
          typeWait(
            {
              id: 'me-trap',
              q: T.trapQ,
              small: T.scrubSmall,
              form: 'reverse',
              ev: [KEY, S.trap.wait],
              want: (a) => onBeat(a, KEEPER.T, 2 * KEEPER.T),
              wrong: (v, a) =>
                Math.abs(v - S.trap.slip) < 1e-9
                  ? { say: T.arrivedAt(a, keeperAt(a)), family: 'instant-de-depart' }
                  : { say: T.arrivedAt(a, keeperAt(a)) },
            },
            () => {
              ctx.say(T.trapOk, 'good');
              ctx.afterVoice(next, 800);
            },
          ),
        200,
      );
    };

    // ── L'ERREUR: Nathan's music after « répéter indéfiniment » ──
    const mistake = (next) => {
      st.phase = 'mistake';
      st.people = ['Nathan'];
      const music = {
        id: 'k',
        sprite: 'Gardien',
        label: 'Le script de Nathan',
        at: [CX, KY],
        blocks: [...keeperScript(), SOUND('Victoire')],
      };
      setGame([music], 4);
      st.grey = null;
      ctx.say(T.nathan);
      ctx.afterVoice(
        () =>
          goButton(ctx, sh, T.runBtn, 'me-music', T.nathan, () =>
            playRun(0, 3, () => {
              ctx.afterVoice(
                () =>
                  askChoice(
                    ctx,
                    sh,
                    { q: T.nathanQ, id: 'me-nathan', list: S.nathanList, key: KEY, form: 'decide' },
                    () => {
                      ctx.say(T.nathanOk, 'good');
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

    // ── ÉCRIRE ──
    const ecrire = () => {
      sh.setDock();
      st.phase = 'copy';
      st.people = ['Rose'];
      st.scripts = [];
      st.run = null;
      st.t = 0;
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
