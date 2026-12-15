/**
 * « La game jam » — place 3, « La salle des fêtes » (P3, petit-jeu). The unknown: the CONTROLS. Scratch's stage on the
 * left, the game's scripts on the right — three « quand la touche ☐ est pressée » hats and the board's script.
 * VIVRE: the three key caps (→, ←, espace) carried onto the hats; the game PLAYED with the real keyboard (or the
 * console's three keys): the keeper glides by himself, each arrow press moves the aim by 17 pas, « espace » shoots; a
 * cap on the wrong hat is told by what the key did (« Ta flèche droite envoie le ballon à gauche »); five shots and the
 * board. Then Nathan's « stop tout »: one goal freezes the whole game; the stop's menu tapped to « ce script ». DIRE (two
 * choices). PRÉVOIR: three announced shots, « Arrêt » or « But » chosen BEFORE they are played. VARIER: Rose's −68 —
 * the presses typed then played; Sami's space bar held down. ÉCRIRE: a shot as a brevet copy.
 */
import {
  BALL0,
  GLIDE,
  INK,
  KEEPER,
  STEP,
  gameScripts,
  his,
  keeperAt,
  keyEffect,
  keeperScript,
  runScripts,
  scriptSvg,
  shotOf,
  slotsIn,
  stageSvg,
  text,
  touching,
  who,
  zeroSvg,
} from '../field';
import {
  askChoice,
  askRun,
  askTwo,
  beats,
  carry,
  clearVerdict,
  clock,
  goButton,
  questionCard,
  scene,
  showGesture,
  tap,
} from './common';

const ST = { x: 20, y: 74, k: 1 };
const FONT = 14;
const KEYS = ['→', '←', 'espace'];
const AT = { kr: [540, 70], kl: [540, 206], ks: [540, 342], tb: [340, 486] };
const LABEL = { kr: 'Ballon', kl: 'Ballon', ks: 'Ballon', tb: 'Tableau' };
const CAP_AT = { '→': [70, 530], '←': [160, 530], espace: [262, 530] };
const r9 = (x) => Math.round(x * 1e9) / 1e9;
let held = { onKey: null, stop: null };
const KEY_OF = { ArrowRight: '→', ArrowLeft: '←', ' ': 'espace', Spacebar: 'espace' };
const capSvg = (k, x, y) => {
  const w = k === 'espace' ? 110 : 64;
  return `<rect x="${x - w / 2}" y="${y - 22}" width="${w}" height="44" rx="10" fill="#ffffff" stroke="${INK}" stroke-width="2.5"/><rect x="${x - w / 2 + 4}" y="${y + 14}" width="${w - 8}" height="5" rx="2" fill="#d8deeb"/>${text(x, y + 7, k, 'gj-cap')}`;
};

export default {
  enter(ctx) {
    const KEY = ctx.place.key; // the place's key (the story's)
    const T = ctx.story.talk.salle;
    const S = ctx.place.set;
    const sc = scene(ctx, {
      id: ctx.place.id,
      art: `<rect width="960" height="712" fill="#fbf6f2"/><rect x="0" y="0" width="960" height="54" fill="#f6ebe2"/>${[
        0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11,
      ]
        .map(
          (i) =>
            `<path d="M${i * 82} 0q41 30 82 0" fill="none" stroke="${['#f2c9b4', '#cfe0f3', '#f3e3b0'][i % 3]}" stroke-width="5"/>`,
        )
        .join('')}`,
    });
    const { sh } = sc;
    const st = {
      caps: { right: null, left: null, shoot: null }, // the key on each hat
      stop: null, // the board's « stop » (null: none, 'tout', 'ce script')
      kx: -KEEPER.a,
      ball: { ...BALL0 },
      aim: 0,
      boxes: null,
      board: { buts: 0 },
      says: {},
      people: ['Sami'],
      pieces: [], // key caps in the hand's reach
      targets: [],
      menu: null,
      formula: '',
      phase: 'start',
      game: null, // the live game: { t, shot: { t0, x } | null, shots, live }
      t: 0,
    };
    sh.view.gjState = () => ({
      phase: st.phase,
      pieces: st.pieces,
      at: Object.fromEntries(st.pieces.map((k) => [k, CAP_AT[k]])),
      targets: st.targets,
      caps: st.caps,
      aim: st.aim,
      game: st.game ? { t: st.game.t, shots: st.game.shots, flying: Boolean(st.game.shot), live: st.game.live } : null,
      board: st.board,
      menu: st.menu,
      stop: st.stop,
      running: Boolean(anim),
    });
    let anim = null;

    const scripts = () => {
      const g = gameScripts(st.caps, { stop: st.stop });
      return g.map((s) => ({ ...s, at: AT[s.id] }));
    };
    const paint = () => {
      let things = stageSvg(ST.x, ST.y, ST.k, {
        keepers: [{ x: st.kx }],
        ball: st.ball,
        boxes: st.boxes,
        says: st.says,
        board: st.board,
        label: st.game || anim ? `t = ${his(st.t)} s` : '',
      });
      // the aim: a faint mark on the keeper's line
      things += `<line x1="${ST.x + 240 + st.aim}" y1="${ST.y + 180 - KEEPER.y + 22}" x2="${ST.x + 240 + st.aim}" y2="${ST.y + 180 - BALL0.y - 14}" stroke="#ff8c1a" stroke-width="2" stroke-dasharray="4 5"/>`;
      things += text(ST.x + 240, ST.y + 380, `visée : x = ${his(st.aim)}`, 'gj-caption');
      for (const s of scripts()) {
        things += text(s.at[0], s.at[1] - 10, `Lutin ${LABEL[s.id]}`, 'gj-caption gj-caption--small', 'start');
        things += scriptSvg(s.blocks, s.at[0], s.at[1], {
          font: FONT,
          slotAttrs: (path, i, item) =>
            s.id === 'tb' && st.menu && path.join('.') === '2' && item.slot === 'menu'
              ? 'data-gj-menu="1" style="cursor:pointer"'
              : '',
        }).svg;
      }
      for (const t of st.targets)
        things += `<circle cx="${t.c[0]}" cy="${t.c[1]}" r="18" class="gj-target" data-gj-target="${t.id}"/>`;
      things += zeroSvg(56, 704, 0.55);
      st.people.forEach((p, i) => {
        things += who(p, 132 + i * 52, 704, 0.5);
      });
      const pieces = st.pieces.map((k) => `<g data-gj-piece="${k}">${capSvg(k, ...CAP_AT[k])}</g>`).join('');
      sc.set('things', things);
      sc.set('pieces', pieces);
      sc.plate('formula', st.formula, 260, 30, 'gj-formula');
    };
    /** The key slot of each hat (where a cap is dropped). */
    const hatSlots = () =>
      ['kr', 'kl', 'ks'].map((id) => {
        const s = scripts().find((x) => x.id === id);
        const { laid } = scriptSvg(s.blocks, ...s.at, { font: FONT });
        return { id, c: slotsIn(laid).find((x) => x.kind === 'menu').centre };
      });
    const HAT = { kr: 'right', kl: 'left', ks: 'shoot' };

    // THE CARRY: a key cap onto a hat
    let onCap = null;
    carry(ctx, sc, {
      radius: 60,
      piece: (id) => (onCap && st.pieces.includes(id) ? { at: CAP_AT[id], svg: (x, y) => capSvg(id, x, y) } : null),
      targets: () => st.targets,
      drop: (id, slot) => {
        if (!onCap) return false;
        clearVerdict(ctx);
        onCap(id, slot.id);
        return true;
      },
      click: () => {},
    });
    let onMenu = null;
    tap(ctx, sc, 'menu', () => onMenu?.());

    const goals = (k) =>
      sh.goals(
        [
          { text: T.goalKeys, done: k > 0 },
          { text: T.goalShots, done: k > 1 },
        ],
        ctx.place.name,
      );

    // ── the live game: the keeper by himself, the keys of the player ──
    let onKey = null;
    const startGame = (each) => {
      document.activeElement?.blur?.();
      st.game = { t: 0, shot: null, shots: 0, live: true };
      st.aim = 0;
      st.ball = { ...BALL0 };
      const tick = () => {
        const g = st.game;
        if (!g?.live) return;
        g.t = r9(g.t + 0.1);
        st.t = g.t;
        st.kx = keeperAt(g.t);
        if (g.shot) {
          const k = Math.min(1, (g.t - g.shot.t0) / GLIDE);
          st.ball = { x: g.shot.x, y: r9(BALL0.y + (KEEPER.y - BALL0.y) * k) };
          if (k >= 1 && !g.shot.done) {
            g.shot.done = true;
            const save = touching(st.kx, g.shot.x);
            st.boxes = save ? 'touch' : 'apart';
            st.says = { Ballon: save ? 'Arrêt !' : 'But !' };
            if (!save) st.board = { buts: st.board.buts + 1 };
            g.shots += 1;
            g.shot.end = g.t;
            each?.({ save, x: g.shot.x, at: g.t, kx: st.kx });
          }
          if (g.shot?.done && g.t - g.shot.end >= 0.6) {
            g.shot = null;
            st.boxes = null;
            st.says = {};
            st.ball = { ...BALL0 };
            st.aim = 0;
          }
        }
        paint();
        ctx.later(tick, 100);
      };
      ctx.later(tick, 100);
      onKey = (k) => {
        const g = st.game;
        if (!g?.live) return;
        const eff = keyEffect(st.caps, k);
        if (eff === null) return;
        ctx.touch?.();
        if (eff === 'shoot') {
          if (g.shot) return;
          ctx.sfx.tap?.();
          clearVerdict(ctx);
          g.shot = { t0: Math.floor(g.t * 10) / 10, x: st.aim };
          if (k !== 'espace') g.onSwap?.(k, eff);
          return;
        }
        if (g.shot) return;
        st.aim = r9(st.aim + eff);
        st.ball = { x: st.aim, y: BALL0.y };
        ctx.sfx.tap?.();
        paint();
        if ((k === '→' && eff !== STEP) || (k === '←' && eff !== -STEP) || k === 'espace') g.onSwap?.(k, eff);
      };
    };
    const stopGame = () => {
      if (st.game) st.game.live = false;
      onKey = null;
    };
    /** The console's three keys (a mouse-only student plays with them). */
    const keypad = (q, small) => {
      const row = ctx.el('<div class="gj-keys"></div>');
      for (const [k, label] of [
        ['←', '← gauche'],
        ['espace', 'espace'],
        ['→', 'droite →'],
      ]) {
        const b = ctx.button(label, `sa-key-${k === '→' ? 'right' : k === '←' ? 'left' : 'space'}`, 'gj-keybtn');
        b.onclick = () => {
          b.blur();
          onKey?.(k);
        };
        row.appendChild(b);
      }
      sh.setDock(questionCard(ctx, q, small), row);
    };

    // ── VIVRE: the caps onto the hats, then the game played ──
    const live1 = (next) => {
      goals(0);
      st.phase = 'caps';
      let missed = false;
      const capsAsk = () => {
        st.caps = { right: null, left: null, shoot: null };
        st.pieces = ctx.shuffle([...KEYS]);
        st.targets = hatSlots();
        paint();
        showGesture(ctx, sh, T.keysQ, T.keysHow);
        onCap = (k, hat) => {
          const h = HAT[hat];
          // a cap already there goes back to the hand
          if (st.caps[h]) st.pieces = [...st.pieces, st.caps[h]];
          for (const [name, v] of Object.entries(st.caps)) if (v === k) st.caps[name] = null;
          st.caps[h] = k;
          st.pieces = st.pieces.filter((x) => x !== k);
          ctx.sfx.tap?.();
          st.targets = hatSlots().filter((t) => !st.caps[HAT[t.id]]);
          paint();
          if (st.caps.right && st.caps.left && st.caps.shoot) {
            onCap = null;
            st.targets = [];
            paint();
            play();
          }
        };
      };
      const play = () => {
        st.phase = 'play';
        st.board = { buts: 0 };
        keypad(T.playQ, T.playSmall);
        let first = true;
        startGame(() => {
          if (first) {
            first = false;
            ctx.say(T.firstOk, 'good');
            ctx.afterVoice(() => {
              if (!missed) ctx.learn.ok(KEY, 'apply');
              goals(1);
              ctx.say(T.shots);
              st.board = { buts: 0 };
              st.game.shots = 0;
              st.phase = 'shots';
            }, 300);
            return;
          }
          if (st.phase === 'shots' && st.game.shots >= S.shots) {
            stopGame();
            sh.setDock();
            ctx.later(() => {
              ctx.say(T.shotsDone, 'good');
              goals(2);
              ctx.afterVoice(() => nathan(next), 800);
            }, 700);
          }
        });
        st.game.onSwap = (k, eff) => {
          stopGame();
          missed = true;
          ctx.learn.miss('touche-inversee', {});
          ctx.sfx.bad();
          ctx.say(
            k === '→' && eff === -STEP
              ? T.swapped
              : T.swappedOf(
                  k,
                  eff === 'shoot'
                    ? 'tire le ballon'
                    : eff > 0
                      ? 'envoie le ballon à droite'
                      : 'envoie le ballon à gauche',
                ),
            'bad',
          );
          ctx.afterVoice(() => {
            ctx.say(T.fixKeys);
            st.aim = 0;
            st.ball = { ...BALL0 };
            capsAsk();
          }, 400);
        };
      };
      ctx.say(T.hello);
      ctx.afterVoice(capsAsk, 200);
    };

    /** A whole game computed by the world (the presses given) and played on the stage from 0 to `t1`. */
    const replay = (presses, t1, done) => {
      const run = runScripts(
        [
          { id: 'k', sprite: 'Gardien', blocks: keeperScript() },
          ...scripts().map((x) => ({ id: x.id, sprite: x.sprite, blocks: x.blocks })),
        ],
        { horizon: t1 + 0.1, presses },
      );
      clearVerdict(ctx); // a new run: the last run's verdict leaves Zéro's card
      anim = { after: [] };
      st.board = { buts: 0 };
      clock(
        ctx,
        0,
        t1,
        (t) => {
          st.t = t;
          st.kx = run.posOf('Gardien', t).x;
          st.ball = run.posOf('Ballon', t);
          st.aim = st.ball.x;
          const test = run.tests.filter((x) => x.t <= t + 1e-9 && x.sprite === 'Ballon').at(-1);
          st.boxes = test && t - test.t < 0.8 ? (test.yes ? 'touch' : 'apart') : null;
          st.says = test && t - test.t < 0.8 ? { Ballon: test.yes ? 'Arrêt !' : 'But !' } : {};
          // the goals: the ball's tests that said no by then (« stop tout » ends the game at the goal itself)
          const goals2 = run.tests.filter((x) => x.sprite === 'Ballon' && !x.yes && x.t <= t + 1e-9).length;
          st.board = { buts: goals2 };
          paint();
        },
        () => {
          const after = anim.after;
          anim = null;
          done?.(run);
          after.forEach((f) => f());
        },
        { dt: 0.1, ms: 70 },
      );
    };
    const pressesOf = (n, dir, at) => [
      ...Array.from({ length: n }, (_, i) => ({ t: r9(0.1 * (i + 1)), key: dir })),
      { t: at, key: 'espace' },
    ];

    // ── L'ERREUR played first: Nathan's « stop tout » freezes the game; the menu to « ce script » ──
    const nathan = (next) => {
      st.phase = 'nathan';
      st.people = ['Nathan'];
      st.caps = { right: '→', left: '←', shoot: 'espace' };
      st.stop = 'tout';
      st.board = { buts: 0 };
      st.aim = 0;
      st.ball = { ...BALL0 };
      st.kx = -KEEPER.a;
      st.t = 0;
      paint();
      ctx.say(T.nathan);
      const goal = pressesOf(4, '←', 0.8);
      ctx.afterVoice(
        () =>
          goButton(ctx, sh, T.nathanBtn, 'sa-nathan', T.nathan, () =>
            replay(goal, 3.2, () => {
              ctx.say(T.nathanDone);
              ctx.afterVoice(menu, 400);
            }),
          ),
        200,
      );
      const menu = () => {
        st.menu = true;
        paint();
        const ask = () => {
          showGesture(ctx, sh, T.stopQ);
          const b = ctx.button(T.stopBtn, 'sa-stop-run', 'k2-btn--go');
          sh.setDock(questionCard(ctx, T.stopQ), b);
          b.onclick = () => {
            if (b.disabled || anim) return;
            b.disabled = true;
            onMenu = null;
            replay(goal, 3.2, () => {
              if (st.stop === 'ce script') {
                st.menu = null;
                paint();
                ctx.say(T.stopOk, 'good');
                ctx.afterVoice(next, 800);
                return;
              }
              ctx.learn.miss('stop-tout', {});
              ctx.say(T.stopStill, 'bad');
              ctx.afterVoice(ask, 300);
            });
          };
          onMenu = () => {
            if (anim) return;
            st.stop = st.stop === 'tout' ? 'ce script' : 'tout';
            ctx.sfx.tap?.();
            paint();
          };
        };
        ask();
      };
    };

    // ── DIRE ──
    const dire = (next) => {
      sh.goals(null);
      st.phase = 'dire';
      st.stop = null;
      askChoice(ctx, sh, { q: T.dire1Q, id: 'sa-dire1', list: S.dire1, key: KEY, form: 'explain' }, () => {
        ctx.say(T.named1, 'good');
        ctx.afterVoice(
          () =>
            askChoice(ctx, sh, { q: T.dire2Q, id: 'sa-dire2', list: S.dire2, key: KEY, form: 'explain' }, () => {
              ctx.say(T.named2, 'good');
              ctx.afterVoice(next, 600);
            }),
          400,
        );
      });
    };

    // ── PRÉVOIR: three announced shots ──
    const predict = (next) => {
      st.phase = 'predict';
      st.people = ['Sami'];
      let k = 0;
      ctx.say(T.predict);
      const deal = () => {
        const c = S.predict[k % S.predict.length];
        st.aim = c.x;
        st.ball = { x: c.x, y: BALL0.y };
        st.kx = -KEEPER.a;
        st.t = 0;
        st.boxes = null;
        st.says = {};
        st.board = { buts: 0 };
        st.formula = '';
        paint();
        askTwo(
          ctx,
          sh,
          {
            q: T.predictQ(c),
            id: `sa-pred-${k}`,
            picks: [
              ['arret', T.saveBtn],
              ['but', T.goalBtn],
            ],
            key: KEY,
            form: 'predict',
            ev: [KEY, c.save ? 1 : 0],
            value: (id) => (id === 'arret' ? 1 : 0),
            judge: (id) => {
              replay(pressesOf(c.presses, c.dir, c.at), r9(c.arrive + 0.5), () => {
                // the formula read on the world's own shot (presses, espace → aim, arrival, keeper, gap)
                const shot = shotOf(Array(c.presses).fill(c.dir), c.at);
                st.formula = `$|${shot.x} - (${shot.kx})| = ${shot.d}$`;
                paint();
              });
              if ((id === 'arret') === c.save) return true;
              const dealt = k;
              const wait = () =>
                anim
                  ? anim.after.push(wait)
                  : ctx.afterVoice(() => {
                      if (dealt !== k) return;
                      k += 1;
                      deal();
                    }, 1800);
              wait();
              return { say: T.predNo(id === 'arret' ? T.saveBtn : T.goalBtn), next: true };
            },
          },
          () => {
            const after = () => {
              ctx.say(T.predOk, 'good');
              ctx.afterVoice(next, 900);
            };
            if (anim) anim.after.push(after);
            else after();
          },
        );
      };
      ctx.afterVoice(deal, 300);
    };

    // ── VARIER: Rose's −68, the presses typed then played ──
    const reverse = (next) => {
      st.phase = 'reverse';
      st.people = ['Rose'];
      st.formula = '';
      st.aim = 0;
      st.ball = { ...BALL0 };
      paint();
      ctx.say(T.reverse);
      ctx.afterVoice(
        () =>
          askRun(
            ctx,
            sh,
            {
              q: T.reverseQ,
              small: T.reverseSmall,
              id: 'sa-rose',
              key: KEY,
              form: 'reverse',
              unit: 'pressions sur ←',
              ev: [KEY, S.reverse.presses],
              refuse: (v) => (!Number.isInteger(v) || v < 0 || v > 14 ? T.reverseSmall : null),
              run: (v, then) => replay(pressesOf(v, '←', 1.5), 1.5, then),
              judge: (v) => (v === S.reverse.presses ? true : { say: T.reverseNo(v, -v * STEP) }),
            },
            () => {
              ctx.say(T.reverseOk, 'good');
              ctx.afterVoice(next, 800);
            },
          ),
        200,
      );
    };

    // ── VARIER: the space bar held down: each repeat starts the shot again ──
    const trap = (next) => {
      st.phase = 'trap';
      st.people = ['Sami'];
      st.aim = 0;
      st.ball = { ...BALL0 };
      st.board = { buts: 0 };
      paint();
      ctx.say(T.trap);
      const starts = [0.5, 0.8, 1.1, 1.4];
      ctx.afterVoice(
        () =>
          goButton(ctx, sh, T.trapBtn, 'sa-trap', T.trap, () => {
            clearVerdict(ctx);
            anim = { after: [] };
            clock(
              ctx,
              0,
              2.6,
              (t) => {
                st.t = t;
                st.kx = keeperAt(t);
                const s0 = starts.filter((s) => s <= t + 1e-9).at(-1);
                st.ball =
                  s0 === undefined
                    ? { ...BALL0 }
                    : { x: 0, y: r9(BALL0.y + (KEEPER.y - BALL0.y) * Math.min(1, t - s0)) };
                st.formula = s0 !== undefined && t < 1.5 ? '$\\text{espace}$ ⟳' : '';
                paint();
              },
              () => {
                anim = null;
                st.formula = '';
                paint();
                ctx.say(T.trapDone);
                ctx.afterVoice(
                  () =>
                    askChoice(
                      ctx,
                      sh,
                      { q: T.nathanQ, id: 'sa-nathan-q', list: S.nathanList, key: KEY, form: 'decide' },
                      () => {
                        ctx.say(T.nathanOk, 'good');
                        ctx.afterVoice(next, 700);
                      },
                    ),
                  300,
                );
              },
              { dt: 0.1, ms: 90 },
            );
          }),
        200,
      );
    };

    // ── ÉCRIRE ──
    const ecrire = () => {
      sh.setDock();
      st.phase = 'copy';
      st.people = ['Rose'];
      st.formula = '';
      st.boxes = null;
      st.says = {};
      st.aim = S.copyN.x;
      st.ball = { x: S.copyN.x, y: BALL0.y };
      st.kx = -KEEPER.a;
      paint();
      ctx.say(T.copy);
      ctx.copyAfterVoice(sh.view, S.copy, (first) => {
        if (first) ctx.learn.ok(KEY, 'write');
        ctx.windowOf(KEY, () => ctx.finish());
      });
    };

    paint();
    beats([live1, dire, predict, reverse, trap, ecrire]).start();
    held = { onKey: (k) => onKey?.(k), stop: stopGame };
  },
  key(e) {
    const k = KEY_OF[e.key];
    if (!k) return;
    e.preventDefault();
    if (e.repeat) return;
    held.onKey?.(k);
  },
  leave() {
    held.stop?.();
    held = { onKey: null, stop: null };
  },
};
