/**
 * « La game jam » — place 2, « L’espace jeunes » (P2, interaction-entre-lutins). The unknown: the CONTACT. Scratch's stage
 * on the left, the scripts on the right, the pieces in the hand's reach under the stage.
 * VIVRE: the sensor « touche le Gardien ? » carried into the hexagon of a « si », the « si » carried into the ball's
 * script — before the glide, the four shots all say « But ! » (the test is made while the ball is still down); after it,
 * the costumes' boxes show each save. Then the MESSAGES: two ropes pulled from « envoyer à tous arrêt / but » to the two
 * « quand je reçois » hats (the keeper cries, the board counts); five shots played. DIRE (two choices). PRÉVOIR: four
 * arrivals, « Arrêt » or « But » chosen BEFORE the boxes are shown. VARIER: Rose's ball at 61 — the leftmost keeper (29,
 * bord contre bord, is refused by the boxes); Sami's 2-s glide tested too early, the « si » moved. L'ERREUR: Nathan's
 * keeper asks himself — the sensor's menu tapped to « Ballon ». ÉCRIRE: a contact as a brevet copy.
 */
import { insertAt } from '../../kit2d/gestures/code/ast';
import { dropsOf } from '../../kit2d/gestures/code/blocks';
import {
  BALL0,
  FLAG,
  FOREVER,
  GLIDE_TO,
  GOTO,
  IF,
  IFE,
  KEEPER,
  REACH,
  RECEIVE,
  SAY,
  SEND,
  ADDV,
  TOUCH,
  WAIT,
  blockAt,
  keeperAt,
  keeperScript,
  runScripts,
  scriptSvg,
  slotsIn,
  stageSvg,
  text,
  touching,
  who,
  zeroSvg,
} from '../field';
import {
  askChoice,
  askNumber,
  askTwo,
  beats,
  carry,
  clearVerdict,
  clock,
  goButton,
  scene,
  showGesture,
  tap,
} from './common';

const ST = { x: 20, y: 74, k: 1 };
const CX = 540;
const FONT = 14;
const r9 = (x) => Math.round(x * 1e9) / 1e9;
const MENU = ['Gardien', 'Ballon', 'Tableau', 'bord'];

/** The ball's script: its blocks, then `si` inserted at `at` (3: before the glide, 4: after it). */
const ballList = (wait, aim, si = null, at = 4, glide = 1) => {
  const list = [FLAG, GOTO(BALL0.x, BALL0.y), WAIT(wait), GLIDE_TO(glide, aim, KEEPER.y)];
  return si ? insertAt(list, { list: [], index: at }, si) : list;
};

export default {
  enter(ctx) {
    const KEY = ctx.place.key; // the place's key (the story's)
    const T = ctx.story.talk.espace;
    const S = ctx.place.set;
    const sc = scene(ctx, {
      id: ctx.place.id,
      art: `<rect width="960" height="712" fill="#f5f8f6"/><rect x="0" y="0" width="960" height="54" fill="#e8f1ec"/>${[
        0, 1, 2, 3, 4, 5,
      ]
        .map(
          (i) =>
            `<circle cx="${80 + i * 160}" cy="27" r="13" fill="#d7e8de"/><rect x="${100 + i * 160}" y="18" width="80" height="18" rx="9" fill="#dcebe2"/>`,
        )
        .join('')}`,
    });
    const { sh } = sc;
    const st = {
      scripts: [],
      run: null,
      t: 0,
      kx: -KEEPER.a,
      ball: { ...BALL0 },
      boxes: null,
      says: {},
      board: null,
      pieces: [], // [{ id, block, at: [cx, cy], rope?: [x, y] }]
      targets: [], // [{ id, c }]
      ropes: [], // [{ from: [x, y], to: [x, y] }]
      people: ['Sami'],
      formula: '',
      phase: 'start',
      menu: null, // the sensor's menu slot (tapped) → [x, y]
      menuOn: false, // the menu answers the hand
      ghost: null, // a second keeper drawn at a typed x
    };
    let anim = null;
    sh.view.gjState = () => ({
      phase: st.phase,
      running: Boolean(anim),
      pieces: st.pieces.map((p) => p.id),
      at: Object.fromEntries(st.pieces.map((p) => [p.id, p.at])),
      targets: st.targets,
      board: st.board,
      says: st.says,
      menu: st.menuOn ? st.menu : null, // only once the menu answers the hand
      kx: st.kx,
      ball: st.ball,
    });

    const paint = () => {
      let things = stageSvg(ST.x, ST.y, ST.k, {
        keepers: [{ x: st.kx }],
        ball: st.ball,
        boxes: st.boxes,
        says: st.says,
        board: st.board,
        label: st.run ? `t = ${String(st.t).replace('.', ',')} s` : '',
      });
      for (const s of st.scripts) {
        if (s.id === 'k') {
          // the keeper's script is place 1's: told in two lines under the ball's, it runs as it did there
          things += text(
            CX,
            540,
            'Lutin Gardien : son script de la médiathèque,',
            'gj-caption gj-caption--small',
            'start',
          );
          things += text(
            CX,
            562,
            'de −63 à 63 en 1,4 s, puis retour, sans fin.',
            'gj-caption gj-caption--small',
            'start',
          );
          continue;
        }
        things += text(s.at[0], s.at[1] - 10, s.label ?? `Lutin ${s.sprite}`, 'gj-caption gj-caption--small', 'start');
        things += scriptSvg(s.blocks, s.at[0], s.at[1], {
          font: FONT,
          slotAttrs: (path, i, item) =>
            s.menuPath && path.join('.') === s.menuPath && item.slot === 'menu'
              ? 'data-gj-menu="1" style="cursor:pointer"'
              : '',
        }).svg;
      }
      for (const r of st.ropes)
        things += `<path d="M${r.from[0]} ${r.from[1]}C${r.from[0] + 70} ${r.from[1]} ${r.to[0] + 90} ${r.to[1]} ${r.to[0]} ${r.to[1]}" fill="none" stroke="#c98810" stroke-width="3.5" stroke-linecap="round"/>`;
      for (const t of st.targets)
        things += `<circle cx="${t.c[0]}" cy="${t.c[1]}" r="16" class="gj-target" data-gj-target="${t.id}"/>`;
      things += zeroSvg(56, 704, 0.55);
      st.people.forEach((p, i) => {
        things += who(p, 132 + i * 52, 704, 0.5);
      });
      let pieces = '';
      for (const p of st.pieces) {
        if (p.rope)
          pieces += `<g data-gj-piece="${p.id}"><circle cx="${p.at[0]}" cy="${p.at[1]}" r="13" fill="#ffab19" stroke="#c98810" stroke-width="3"/><circle cx="${p.at[0]}" cy="${p.at[1]}" r="4" fill="#fff"/></g>`;
        else pieces += `<g data-gj-piece="${p.id}">${blockAt(p.block, p.at[0], p.at[1], { font: FONT }).svg}</g>`;
      }
      sc.set('things', things);
      sc.set('pieces', pieces);
      sc.plate('formula', st.formula, 260, 30, 'gj-formula');
    };

    /** A shot played: the scripts run from the flag, shown from just before the ball leaves to just after it lands. */
    const shot = (scripts, { wait, glide = 1 }, done, { show = null } = {}) => {
      st.scripts = show ?? scripts;
      const horizon = r9(wait + glide + 0.6);
      st.run = runScripts(
        scripts.map((s) => ({ id: s.id, sprite: s.sprite, blocks: s.blocks })),
        { horizon },
      );
      clearVerdict(ctx); // a new run: the last run's verdict leaves Zéro's card
      anim = { after: [] };
      const from = Math.max(0, r9(wait - 0.3));
      clock(
        ctx,
        from,
        horizon,
        (t) => {
          st.t = t;
          st.kx = st.run.posOf('Gardien', t).x;
          st.ball = st.run.posOf('Ballon', t);
          const said = st.run.says.filter((s) => s.t <= t + 1e-9 && s.t > t - 0.6);
          st.says = Object.fromEntries(said.map((s) => [s.sprite, s.text]));
          const tested = st.run.tests.filter((x) => x.t <= t + 1e-9 && x.sprite === 'Ballon').at(-1);
          st.boxes = tested && t - tested.t < 0.6 ? (tested.yes ? 'touch' : 'apart') : null;
          paint();
        },
        () => {
          const after = anim.after;
          anim = null;
          done?.(st.run);
          after.forEach((f) => f());
        },
        { dt: 0.1, ms: 70 },
      );
    };
    /** Several shots one after the other; `each(run, i)` after each. */
    const shots = (list, make, each, done, opts = {}) => {
      let i = 0;
      const one = () => {
        if (i >= list.length) return done?.();
        const c = list[i];
        shot(
          make(c),
          c,
          (run) => {
            each?.(run, i, c);
            i += 1;
            ctx.later(one, 320);
          },
          opts,
        );
      };
      one();
    };
    const keeper = { id: 'k', sprite: 'Gardien', blocks: keeperScript(), at: [CX, 70] };

    // ── THE CARRY: a sensor into a hexagon, a « si » into a script, a rope's end onto a hat ──
    let onDrop = null;
    carry(ctx, sc, {
      radius: 60,
      piece: (id) => {
        const p = st.pieces.find((x) => x.id === id);
        if (!p || !onDrop || anim) return null;
        if (p.rope)
          return {
            at: p.at,
            svg: (x, y) =>
              `<path d="M${p.rope[0]} ${p.rope[1]}L${x} ${y}" stroke="#c98810" stroke-width="3.5"/><circle cx="${x}" cy="${y}" r="13" fill="#ffab19" stroke="#c98810" stroke-width="3"/>`,
          };
        return { at: p.at, svg: (x, y) => blockAt(p.block, x, y, { font: FONT }).svg };
      },
      targets: () => st.targets,
      drop: (id, slot) => {
        if (!onDrop) return false;
        clearVerdict(ctx);
        return onDrop(id, slot.id) !== false;
      },
      click: () => {},
    });
    let onMenu = null;
    tap(ctx, sc, 'menu', () => onMenu?.());

    const goals = (k) =>
      sh.goals(
        [
          { text: T.goalSensor, done: k > 0 },
          { text: T.goalRopes, done: k > 1 },
        ],
        ctx.place.name,
      );

    // ── VIVRE, goal 1: the sensor into the « si », the « si » into the ball's script ──
    const SI_AT = [320, 540];
    const BY = 96;
    const SENSOR_AT = [100, 470];
    /** The two places the « si » may go in the ball's script: before the glide (3), after it (4). */
    const siTargets = (list, siBlock) => {
      const { laid } = scriptSvg(list, CX, BY, { font: FONT });
      const [w, h] = (() => {
        const b = blockAt(siBlock, 0, 0, { font: FONT });
        return [b.w, b.h];
      })();
      return dropsOf(laid)
        .filter((d) => d.place.list.length === 0 && (d.place.index === 3 || d.place.index === 4))
        .map((d) => ({ id: `at${d.place.index}`, c: [laid.x + w / 2, d.at[1] + h / 2] }));
    };
    const live1 = (next) => {
      goals(0);
      st.phase = 'sensor';
      const first = S.shots[0];
      const ballS = { id: 'b', sprite: 'Ballon', blocks: ballList(first.wait, first.aim), at: [CX, BY] };
      st.scripts = [keeper, ballS];
      const emptySi = IFE(null, [SAY('Arrêt !')], [SAY('But !')]);
      st.pieces = [
        { id: 'sensor', block: TOUCH('Gardien'), at: SENSOR_AT },
        { id: 'siEmpty', block: emptySi, at: SI_AT },
      ];
      const hexOf = () => {
        const b = blockAt(emptySi, SI_AT[0], SI_AT[1], { font: FONT });
        const slot = slotsIn(b.laid).find((s) => s.kind === 'bool');
        return slot.centre;
      };
      st.targets = [{ id: 'hex', c: hexOf() }];
      paint();
      ctx.say(T.hello);
      // only while the sensor is still to place: a gesture made during the voice must not get its dock replaced
      ctx.afterVoice(() => {
        if (st.pieces.some((p) => p.id === 'sensor')) showGesture(ctx, sh, T.sensorQ, T.sensorHow);
      }, 200);
      const full = IFE(TOUCH('Gardien'), [SAY('Arrêt !')], [SAY('But !')]);
      let missed = false;
      const placeSi = () => {
        st.scripts = [keeper, ballS];
        st.pieces = [{ id: 'si', block: full, at: SI_AT }];
        st.targets = siTargets(ballS.blocks, full);
        st.says = {};
        st.boxes = null;
        paint();
        showGesture(ctx, sh, T.siQ, T.sensorHow);
        onDrop = (pid, where) => {
          if (pid !== 'si') return false;
          onDrop = null;
          const at = where === 'at3' ? 3 : 4;
          if (at === 3) missed = true;
          st.pieces = [];
          st.targets = [];
          ctx.sfx.tap?.();
          const make = (c) => [keeper, { ...ballS, blocks: ballList(c.wait, c.aim, full, at) }];
          st.scripts = make(first);
          paint();
          goButton(ctx, sh, T.runBtn, `es-run-${at}`, T.siQ, () =>
            shots(S.shots.slice(0, 4), make, null, () => {
              if (at === 3) {
                ctx.learn.miss('test-au-mauvais-moment', {});
                ctx.sfx.bad();
                ctx.say(T.before, 'bad');
                ctx.afterVoice(placeSi, 500);
                return;
              }
              if (!missed) ctx.learn.ok(KEY, 'apply');
              ctx.say(T.sensorOk, 'good');
              goals(1);
              ctx.afterVoice(() => live2(next), 700);
            }),
          );
          return true;
        };
      };
      onDrop = (id) => {
        if (id !== 'sensor') return false;
        ctx.sfx.tap?.();
        placeSi();
        return true;
      };
    };

    // ── VIVRE, goal 2: the ropes of the messages ──
    const live2 = (next) => {
      st.phase = 'ropes';
      st.says = {};
      st.boxes = null;
      st.board = { buts: 0 };
      ctx.say(T.ropes);
      const hats = { gardien: null, tableau: null };
      const recvAt = { gardien: [CX, 70], tableau: [756, 70] };
      const recv = () => [
        {
          id: 'rk',
          sprite: 'Gardien',
          label: 'Lutin Gardien',
          blocks: [RECEIVE(hats.gardien), SAY('Arrêt !')],
          at: recvAt.gardien,
        },
        {
          id: 'rt',
          sprite: 'Tableau',
          label: 'Lutin Tableau',
          blocks: [RECEIVE(hats.tableau), ADDV('buts', 1)],
          at: recvAt.tableau,
        },
      ];
      const ballAt = [CX, 236];
      const ball = (c) => ({
        id: 'b',
        sprite: 'Ballon',
        blocks: [...ballList(c.wait, c.aim), IFE(TOUCH('Gardien'), [SEND('arrêt')], [SEND('but')])],
        at: ballAt,
      });
      /** The rope's start: the right end of each « envoyer à tous » of the ball's script. */
      const ropeStarts = () => {
        const { laid } = scriptSvg(ball(S.shots[0]).blocks, ballAt[0], ballAt[1], { font: FONT });
        const ife = laid.nodes[4];
        const send = (m) => m.laid.nodes[0];
        const out = {};
        ife.mouths.forEach((m, i) => {
          const n = send(m);
          out[i === 0 ? 'arrêt' : 'but'] = [n.x + n.w + 16, n.y + n.h / 2];
        });
        return out;
      };
      const hatSlot = (who) => {
        const { laid } = scriptSvg([RECEIVE(hats[who])], ...recvAt[who], { font: FONT });
        return slotsIn(laid).find((s) => s.kind === 'menu').centre;
      };
      const lay = () => {
        st.scripts = [ball(S.shots[0]), ...recv()];
        const starts = ropeStarts();
        st.ropes = Object.entries(hats)
          .filter(([, m]) => m)
          .map(([w, m]) => ({ from: starts[m], to: hatSlot(w) }));
        const tied = new Set(Object.values(hats).filter(Boolean));
        st.pieces = ['arrêt', 'but']
          .filter((m) => !tied.has(m))
          .map((m) => ({ id: m, rope: starts[m], at: [starts[m][0] + 26, starts[m][1]] }));
        st.targets = ['gardien', 'tableau'].filter((w) => !hats[w]).map((w) => ({ id: w, c: hatSlot(w) }));
        paint();
      };
      let missed = false;
      const ask = () => {
        lay();
        showGesture(ctx, sh, T.ropesQ, T.ropesHow);
        onDrop = (m, w) => {
          hats[w] = m;
          ctx.sfx.tap?.();
          lay();
          if (hats.gardien && hats.tableau) {
            onDrop = null;
            goButton(ctx, sh, T.ropesBtn, 'es-ropes-run', T.ropesQ, run);
          }
          return true;
        };
      };
      const run = () => {
        st.board = { buts: 0 };
        const all = (c) => [keeper, ball(c), ...recv()];
        shots(
          S.shots,
          all,
          (r) => {
            st.board = { buts: st.board.buts + (r.vars.buts ?? 0) };
            paint();
          },
          () => {
            if (hats.gardien === 'arrêt' && hats.tableau === 'but') {
              if (!missed) ctx.learn.ok(KEY, 'apply');
              ctx.say(T.ropesOk, 'good');
              goals(2);
              ctx.afterVoice(next, 900);
              return;
            }
            missed = true;
            ctx.learn.miss('mauvais-lutin', {});
            ctx.sfx.bad();
            ctx.say(T.ropesWrong, 'bad');
            ctx.afterVoice(() => {
              hats.gardien = null;
              hats.tableau = null;
              st.board = { buts: 0 };
              st.says = {};
              ask();
            }, 500);
          },
          { show: [ball(S.shots[0]), ...recv()] },
        );
      };
      ctx.afterVoice(ask, 200);
    };

    // ── DIRE ──
    const dire = (next) => {
      sh.goals(null);
      st.phase = 'dire';
      st.ropes = [];
      askChoice(ctx, sh, { q: T.dire1Q, id: 'es-dire1', list: S.dire1, key: KEY, form: 'explain' }, () => {
        ctx.say(T.named1, 'good');
        ctx.afterVoice(
          () =>
            askChoice(ctx, sh, { q: T.dire2Q, id: 'es-dire2', list: S.dire2, key: KEY, form: 'explain' }, () => {
              ctx.say(T.named2, 'good');
              ctx.afterVoice(next, 600);
            }),
          400,
        );
      });
    };

    // ── PRÉVOIR: « Arrêt » or « But » before the boxes are shown ──
    const predict = (next) => {
      st.phase = 'predict';
      st.scripts = [];
      st.run = null;
      st.board = null;
      st.says = {};
      let k = 0;
      ctx.say(T.predict);
      const deal = () => {
        const c = S.predict[k % S.predict.length];
        st.kx = c.keeper;
        st.ball = { x: c.ball, y: KEEPER.y };
        st.boxes = null;
        st.formula = '';
        paint();
        askTwo(
          ctx,
          sh,
          {
            q: T.predictQ(c),
            id: `es-pred-${k}`,
            picks: [
              ['arret', T.saveBtn],
              ['but', T.goalBtn],
            ],
            key: KEY,
            form: 'predict',
            ev: [KEY, c.save ? 1 : 0],
            value: (id) => (id === 'arret' ? 1 : 0),
            judge: (id) => {
              st.boxes = c.save ? 'touch' : 'apart';
              st.formula = `$|${c.ball} - (${c.keeper})| = ${c.gap}$`;
              paint();
              if ((id === 'arret') === c.save) return true;
              const dealt = k;
              ctx.afterVoice(() => {
                if (dealt !== k) return;
                k += 1;
                deal();
              }, 2200);
              return { say: T.predNo(id === 'arret' ? T.saveBtn : T.goalBtn), next: true };
            },
          },
          () => {
            ctx.say(T.predOk, 'good');
            ctx.afterVoice(next, 900);
          },
        );
      };
      ctx.afterVoice(deal, 300);
    };

    // ── VARIER: the leftmost keeper for a ball at 61 ──
    const reverse = (next) => {
      st.phase = 'reverse';
      st.people = ['Rose'];
      st.ball = { x: S.reverse.ball, y: KEEPER.y };
      st.kx = -KEEPER.a;
      st.boxes = null;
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
              id: 'es-rose',
              key: KEY,
              form: 'reverse',
              before: 'x =',
              ev: [KEY, S.reverse.from],
              judge: (v) => {
                if (!Number.isInteger(v)) return { say: T.notWhole };
                st.kx = v;
                const d = Math.abs(S.reverse.ball - v);
                st.formula = `$|${S.reverse.ball} - (${v})| = ${d}$`;
                const yes = touching(v, S.reverse.ball);
                st.boxes = yes ? 'touch' : d === REACH ? 'edge' : 'apart';
                paint();
                if (v === S.reverse.from) return true;
                if (d === REACH) return { say: T.edge, family: 'mauvais-lutin' };
                return { say: yes ? T.reverseIn(v, d) : T.reverseFar(v, d) };
              },
            },
            () => {
              ctx.say(T.reverseOk, 'good');
              ctx.afterVoice(next, 800);
            },
          ),
        200,
      );
    };

    // ── VARIER: Sami's 2-s glide, the test placed too early ──
    const trap = (next) => {
      st.phase = 'trap';
      st.people = ['Sami'];
      st.boxes = null;
      st.formula = '';
      const G = 2;
      const si = IFE(TOUCH('Gardien'), [SAY('Arrêt !')], [SAY('But !')]);
      const cases = S.shots.slice(0, 4).map((c) => ({ ...c, glide: G }));
      const ballS = (c, at) => ({
        id: 'b',
        sprite: 'Ballon',
        blocks: ballList(c.wait, c.aim, si, at, G),
        at: [CX, BY],
      });
      st.scripts = [keeper, ballS(cases[0], 3)];
      paint();
      ctx.say(T.trap);
      ctx.afterVoice(
        () =>
          goButton(ctx, sh, T.trapBtn, 'es-trap', T.trap, () =>
            shots(
              cases,
              (c) => [keeper, ballS(c, 3)],
              null,
              () => {
                ctx.say(T.trapDone);
                ctx.afterVoice(move, 400);
              },
            ),
          ),
        200,
      );
      const move = () => {
        const bare = {
          id: 'b',
          sprite: 'Ballon',
          blocks: ballList(cases[0].wait, cases[0].aim, null, 4, G),
          at: [CX, BY],
        };
        st.scripts = [keeper, bare];
        st.pieces = [{ id: 'si', block: si, at: SI_AT }];
        st.targets = siTargets(bare.blocks, si);
        st.says = {};
        st.boxes = null;
        paint();
        showGesture(ctx, sh, T.trapQ, T.sensorHow);
        onDrop = (id, where) => {
          if (id !== 'si') return false;
          onDrop = null;
          const at = where === 'at3' ? 3 : 4;
          st.pieces = [];
          st.targets = [];
          st.scripts = [keeper, ballS(cases[0], at)];
          paint();
          goButton(ctx, sh, T.trapBtn, `es-trap-${at}`, T.trapQ, () =>
            shots(
              cases,
              (c) => [keeper, ballS(c, at)],
              null,
              () => {
                if (at === 3) {
                  ctx.learn.miss('test-au-mauvais-moment', {});
                  ctx.say(T.trapDone, 'bad');
                  ctx.afterVoice(move, 400);
                  return;
                }
                ctx.learn.ok(KEY, 'reverse');
                ctx.say(T.trapOk, 'good');
                ctx.afterVoice(next, 800);
              },
            ),
          );
          return true;
        };
      };
    };

    // ── L'ERREUR: Nathan's keeper asks himself ──
    const mistake = (next) => {
      st.phase = 'mistake';
      st.people = ['Nathan'];
      st.says = {};
      st.boxes = null;
      let sensor = 'Gardien';
      const c = S.shots[1];
      const ballS = { id: 'b', sprite: 'Ballon', blocks: ballList(c.wait, c.aim), at: [CX, 340] };
      const watch = () => ({
        id: 'w',
        sprite: 'Gardien',
        label: 'Lutin Gardien, son second script',
        blocks: [FLAG, FOREVER([IF(TOUCH(sensor), [SAY('Arrêt !')])])],
        at: [CX, 70],
        menuPath: '1.body.0.arg.0',
      });
      const lay = () => {
        st.scripts = [watch(), ballS];
        const { laid } = scriptSvg(watch().blocks, CX, 70, { font: FONT });
        st.menu = slotsIn(laid).find((s) => s.kind === 'menu')?.centre ?? null;
        paint();
      };
      lay();
      ctx.say(T.nathan);
      const runIt = (then) => shot([keeper, ballS, watch()], c, then, { show: [watch(), ballS] });
      ctx.afterVoice(
        () =>
          goButton(ctx, sh, T.nathanBtn, 'es-nathan', T.nathan, () =>
            runIt(() => {
              ctx.say(T.nathanDone);
              ctx.afterVoice(
                () =>
                  askChoice(
                    ctx,
                    sh,
                    { q: T.nathanQ, id: 'es-nathan-q', list: S.nathanList, key: KEY, form: 'decide' },
                    () => {
                      ctx.say(T.nathanOk, 'good');
                      ctx.afterVoice(menu, 500);
                    },
                  ),
                300,
              );
            }),
          ),
        200,
      );
      const menu = () => {
        st.says = {};
        showGesture(ctx, sh, T.menuQ);
        st.menuOn = true;
        onMenu = () => {
          if (anim) return;
          sensor = MENU[(MENU.indexOf(sensor) + 1) % MENU.length];
          ctx.sfx.tap?.();
          lay();
          if (sensor !== 'Ballon') return;
          onMenu = null;
          st.menuOn = false;
          runIt(() => {
            ctx.say(T.menuOk, 'good');
            ctx.afterVoice(next, 800);
          });
        };
      };
    };

    // ── ÉCRIRE ──
    const ecrire = () => {
      sh.setDock();
      st.phase = 'copy';
      st.people = ['Rose'];
      st.scripts = [];
      st.run = null;
      st.says = {};
      st.boxes = null;
      st.menu = null;
      st.formula = '';
      st.kx = S.copyN.keeper;
      st.ball = { x: S.copyN.near, y: KEEPER.y };
      paint();
      ctx.say(T.copy);
      ctx.copyAfterVoice(sh.view, S.copy, (first) => {
        if (first) ctx.learn.ok(KEY, 'write');
        ctx.windowOf(KEY, () => ctx.finish());
      });
    };

    st.kx = keeperAt(0);
    paint();
    beats([live1, dire, predict, reverse, trap, mistake, ecrire]).start();
  },
};
