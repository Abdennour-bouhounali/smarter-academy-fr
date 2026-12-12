/**
 * « La maquette du parc » — place 1, « Les blocs du parc » (P1: the views of a solid; one unknown — the VIEW). The park's
 * site behind its fence: a grid of 3 × 3 squares of 1 m painted on the gravel (in cavalier, 96 px a metre), a pallet of
 * foam cubes, the architect's sheets pinned on the fence, Noham's phone on a stick whose screen shows LIVE what it sees
 * from its station (face, dessus, gauche, en biais).
 * VIVRE: the staircase 1-2-3 stacked until the phone sees the sheet; the muret (face 2-3-1, top 111/110): HIS build,
 * Noham's 11, the fewest (8) and the most (11) while both sheets stay green; the coupe sheets hung on the five modules,
 * which open along their cut. DIRE, PRÉVOIR (a left view picked by eye, the phone turned to « gauche »; a new heap after
 * a miss), VARIER (the face view drawn square by square; the tipi and the pyramid seen from above; Arthur's muret
 * raised), ÉCRIRE, the window.
 */
import {
  GRID,
  INK,
  MODULES,
  PALLET,
  SCREEN,
  STATIONS,
  buildSvg,
  cellTop,
  coupeSheet,
  cubes,
  faceView,
  gridSvg,
  heldCube,
  leftView,
  miniBuild,
  moduleSvg,
  palletSvg,
  phoneSvg,
  pinnedSheet,
  sameRows,
  screenSvg,
  siteDecor,
  text,
  topView,
  viewSvg,
  who,
  zeroSvg,
  HATCH,
  BLUE,
  TINT,
} from '../field';
import {
  animate,
  askChoice,
  beats,
  carry,
  clearVerdict,
  gestureAfterVoice,
  scene,
  showGesture,
  slide,
  tap,
} from './common';

const GROUND = 705;
const MAXH = 4;
/** The rows of a heap, always 3 × 3 (the grid): row 0 in front. */
const pad = (rows) => [0, 1, 2].map((r) => [0, 1, 2].map((c) => rows[r]?.[c] ?? 0));
const empty = () => pad([]);
/** Where the sheets hang on the fence: [x, y] of each sheet's grid (top-left). */
const SHEET_AT = [
  [36, 106],
  [150, 106],
];
/** The coupe sheets on the fence (centre of each). */
const COUPE_AT = [
  [170, 120],
  [400, 120],
  [630, 120],
];
/** The reverse's sheet: a grid 3 wide × 4 high of 34 px squares, bottom-left at (40, 420). */
const DRAW = { x: 40, y: 420, u: 34 };

export default {
  enter(ctx) {
    const T = ctx.story.talk.blocs;
    const S = ctx.place.set;
    const KEY = ctx.place.key;
    const sc = scene(ctx, { id: ctx.place.id, art: `${siteDecor()}${HATCH}` });
    const { sh } = sc;
    const st = {
      view: 'build', // 'build' | 'coupe' | 'trap'
      rows: empty(),
      live: false, // the cubes answer his hand
      armed: false, // the pallet clicked: the next cell or column gets a cube
      sheets: [], // [{ kind: 'face' | 'top' | 'left', view, title }]
      pins: 'grey', // 'grey' (no verdict) | 'judge' (green or red)
      station: 'face',
      phone: false, // the phone answers his hand
      stations: null, // the stations it may go to (null: all)
      screen: true, // the screen shows what the phone sees
      noham: false,
      who: ['Mme Roussel', 210],
      modules: [], // [{ id, open }]
      coupes: [], // [{ kind, state: 'free' | 'ok' }]
      coupeLive: false,
      picks: null, // PRÉVOIR: [{ view, id }] three drawings, his pick
      pick: null,
      draw: null, // the reverse: HIS columns [h0, h1, h2]
      drawLive: false,
      formula: '',
      onChange: null,
      onStation: null,
      onPick: null,
      onModule: null,
    };
    // what the walk reads (apps/web/e2e/park-model.mjs)
    sh.view.mqState = () => ({
      view: st.view,
      rows: st.rows.map((r) => [...r]),
      cubes: cubes(st.rows),
      face: faceView(st.rows),
      top: topView(st.rows),
      left: leftView(st.rows),
      fits: fits(),
      station: st.station,
      phone: st.phone,
      live: st.live,
      coupes: st.coupes.map((c) => [c.kind, c.state]),
      modules: st.modules.map((m) => [m.id, m.open]),
      pick: st.pick,
      picks: st.picks?.map((p) => p.id) ?? null,
      draw: st.draw && [...st.draw],
      coupeAt: st.coupes.map((c, i) => [c.kind, c.state, COUPE_AT[i]]),
      modulesAt: st.modules.map((m) => [m.id, MODULES[m.id].coupe, [MODULES[m.id].x, 520]]),
    });

    /** Each sheet's verdict on the build: true when the phone, at that side, sees the sheet's drawing. */
    const sees = (sheet) =>
      sheet.kind === 'face'
        ? JSON.stringify(faceView(st.rows)) === JSON.stringify(sheet.view)
        : sheet.kind === 'top'
          ? sameRows(topView(st.rows), pad(sheet.view))
          : JSON.stringify(leftView(st.rows)) === JSON.stringify(sheet.view);
    const fits = () => st.sheets.length > 0 && st.sheets.every(sees);
    const screenView = () => {
      const { x, y, w } = SCREEN;
      if (!st.screen) return text(x + w / 2, y + 110, '?', 'mq-count');
      if (st.view === 'trap') {
        // the tipi (r 1 m) and the pyramid (5 m) seen from above, 1 m = 18 px
        if (st.station !== 'dessus')
          return `<polygon points="${x + 40},${y + 160} ${x + 76},${y + 160} ${x + 58},${y + 119}" fill="${TINT.front}" stroke="${BLUE}" stroke-width="2"/><polygon points="${x + 110},${y + 160} ${x + 200},${y + 160} ${x + 155},${y + 52}" fill="${TINT.front}" stroke="${BLUE}" stroke-width="2"/>`;
        return `<circle cx="${x + 58}" cy="${y + 120}" r="18" fill="${TINT.top}" stroke="${BLUE}" stroke-width="2"/><rect x="${x + 110}" y="${y + 75}" width="90" height="90" fill="${TINT.top}" stroke="${BLUE}" stroke-width="2"/>`;
      }
      if (st.station === 'cavaliere') return miniBuild(st.rows, { x: x + 60, y: y + 166, m: 26 });
      const kind = st.station === 'dessus' ? 'top' : 'face';
      const v =
        st.station === 'face' ? faceView(st.rows) : st.station === 'gauche' ? leftView(st.rows) : topView(st.rows);
      return viewSvg(v, {
        x: x + 82,
        y: y + 48 + (kind === 'top' ? 34 : 0),
        u: kind === 'top' ? 24 : 26,
        kind,
        cols: 3,
        rowsN: kind === 'top' ? 3 : 0,
      }).replace(/<rect[^>]*class="mq-sheet[^"]*"\/>/, '');
    };
    const pinOf = (sheet) => (st.pins === 'grey' ? (sees(sheet) ? 'is-ok' : '') : sees(sheet) ? 'is-ok' : 'is-no');

    const paint = () => {
      let things = '';
      let pieces = '';
      if (st.view === 'build') {
        things += gridSvg({ live: st.live });
        pieces += buildSvg(st.rows, { live: st.live });
        pieces += palletSvg(st.live);
        st.sheets.forEach((sh2, i) => {
          things += pinnedSheet(sh2.view, {
            x: SHEET_AT[i][0],
            y: SHEET_AT[i][1],
            kind: sh2.kind === 'top' ? 'top' : 'face',
            title: sh2.title,
            pin: pinOf(sh2),
            id: `fence-${i}`,
          });
        });
        if (st.noham) {
          things += `<rect x="24" y="270" width="236" height="170" rx="10" fill="#fff" stroke="#c9d4f2" stroke-width="2"/>`;
          things += miniBuild(pad(S.muret.noham), { x: 70, y: 410, m: 30 });
          things += text(142, 292, 'Le muret de Noham', 'mq-sheet__t');
          things += text(142, 432, `${cubes(S.muret.noham)} blocs`, 'mq-cap');
        }
        if (st.picks)
          st.picks.forEach((p, i) => {
            const x = 40 + i * 84;
            things += `<g data-mq-pick="${i}" class="mq-square ${st.onPick ? 'is-live' : ''}">${viewSvg(p.view, { x, y: 330, u: 20, kind: 'face', cols: 2, rowsN: 3, title: ['A', 'B', 'C'][i], tone: st.pick === i ? 'is-his' : '' })}<rect x="${x - 10}" y="300" width="60" height="102" fill="transparent"/></g>`;
          });
        if (st.draw) {
          const { x, y, u } = DRAW;
          things += `<rect x="${x - 12}" y="${y - 4 * u - 40}" width="${3 * u + 24}" height="${4 * u + 54}" rx="8" class="mq-sheet ${st.drawTone ?? ''}"/>${text(x + 1.5 * u, y - 4 * u - 18, 'face ?', 'mq-sheet__t')}`;
          for (let c = 0; c < 3; c += 1)
            for (let k = 0; k < 4; k += 1)
              things += `<g data-mq-square="${c}-${k}" class="mq-square ${st.drawLive ? 'is-live' : ''}"><rect x="${x + c * u}" y="${y - (k + 1) * u}" width="${u}" height="${u}" fill="${k < st.draw[c] ? TINT.front : '#fff'}" stroke="${k < st.draw[c] ? BLUE : '#d5dcec'}" stroke-width="2"/></g>`;
        }
        things += phoneSvg(st.station, st.phone, st.stations);
        things += screenSvg(
          screenView(),
          { face: 'de face', dessus: 'de dessus', gauche: 'de gauche', cavaliere: 'en biais' }[st.station],
        );
      }
      if (st.view === 'coupe') {
        things += `<rect x="20" y="${600}" width="920" height="12" rx="4" fill="#d8c39b"/>`;
        for (const m of st.modules) things += moduleSvg(m.id, { open: m.open, live: st.coupeLive });
        st.coupes.forEach((c, i) => {
          if (c.state === 'free') pieces += coupeSheet(c.kind, COUPE_AT[i], '', st.coupeLive ? `coupe-${c.kind}` : '');
        });
      }
      if (st.view === 'trap') {
        things += `<rect x="20" y="${600}" width="920" height="12" rx="4" fill="#d8c39b"/>`;
        things += moduleSvg('tipi') + moduleSvg('pyramide');
        things += phoneSvg(st.station, st.phone, st.stations);
        things += screenSvg(screenView(), st.station === 'dessus' ? 'de dessus' : 'de face');
      }
      const [name, px] = st.who;
      things += who(name, px, GROUND) + zeroSvg(70, GROUND, 0.9);
      sc.set('things', things);
      sc.set('pieces', pieces);
      sc.plate('formula', st.formula, 480, 34, 'mq-formula');
    };

    // ── the cubes: carried from the pallet onto a column, a top cube carried back; a click for a mouse-only student ──
    const changed = () => {
      paint();
      st.onChange?.();
    };
    const add = (r, c) => {
      if (st.rows[r][c] >= MAXH) {
        ctx.say(`Une colonne de ${MAXH} blocs, c’est le plus haut sur ce terrain.`, 'bad');
        return;
      }
      st.rows[r][c] += 1;
      st.armed = false;
      ctx.sfx.tap?.();
      changed();
    };
    const remove = (r, c) => {
      if (st.rows[r][c] <= 0) return;
      // the cube that leaves is seen going: it glides to the pallet
      const from = cellTop(st.rows, r, c);
      st.rows[r][c] -= 1;
      ctx.sfx.tap?.();
      paint();
      animate(
        ctx,
        6,
        30,
        (t) => sc.set('drag', heldCube(from[0] + (PALLET.x - from[0]) * t, from[1] + (PALLET.y - from[1]) * t)),
        () => {
          sc.set('drag', '');
          st.onChange?.();
        },
      );
    };
    const colOf = (id) => id.slice(4).split('-').map(Number);
    carry(ctx, sc, {
      radius: 70,
      piece: (id) => {
        if (!st.live) return null;
        if (id === 'pallet') return { at: [PALLET.x, PALLET.y - 50], svg: (x, y) => heldCube(x, y) };
        if (id.startsWith('col-')) {
          const [r, c] = colOf(id);
          const [x, y] = cellTop(st.rows, r, c);
          // the top cube's centre: one metre under where the next cube would land
          return { at: [x, y + GRID.m], svg: (px, py) => heldCube(px, py) };
        }
        return null;
      },
      targets: (id) => {
        if (id === 'pallet') {
          const out = [];
          for (let r = 0; r < 3; r += 1)
            for (let c = 0; c < 3; c += 1) out.push({ c: cellTop(st.rows, r, c), r, col: c });
          return out;
        }
        return [{ c: [PALLET.x, PALLET.y], back: true }];
      },
      drop: (id, slot) => {
        ctx.touch?.();
        clearVerdict(ctx);
        if (id === 'pallet') add(slot.r, slot.col);
        else remove(...colOf(id));
        return true;
      },
      click: (id) => {
        ctx.touch?.();
        clearVerdict(ctx);
        if (id === 'pallet') {
          st.armed = true;
          ctx.sfx.tap?.();
          return;
        }
        const [r, c] = colOf(id);
        if (st.armed) add(r, c);
        else remove(r, c);
      },
    });
    tap(ctx, sc, 'cell', (v) => {
      if (!st.live) return;
      ctx.touch?.();
      clearVerdict(ctx);
      const [r, c] = v.split('-').map(Number);
      add(r, c);
    });

    // ── the phone: slid to the nearest station, or a station touched ──
    const goStation = (id) => {
      if (!id || id === st.station || (st.stations && !st.stations.includes(id))) {
        paint();
        return;
      }
      st.station = id;
      ctx.sfx.tap?.();
      paint();
      st.onStation?.(id);
    };
    const nearest = (at) =>
      Object.entries(STATIONS)
        .filter(([id]) => !st.stations || st.stations.includes(id))
        .map(([id, s]) => [id, Math.hypot(at[0] - s.at[0], at[1] - s.at[1])])
        .sort((a, b) => a[1] - b[1])[0]?.[0];
    // a press on a station mark is the phone's handle too: released without a move, the phone goes there
    const stationAt = (at) =>
      Object.entries(STATIONS).find(
        ([id, s]) => (!st.stations || st.stations.includes(id)) && Math.hypot(at[0] - s.at[0], at[1] - s.at[1]) <= 30,
      )?.[0];
    slide(ctx, sc, {
      zone: (at) => (st.phone && stationAt(at) ? 'phone' : null),
      live: (id) => id === 'phone' && st.phone,
      move: (id, at) => {
        sc.set(
          'drag',
          `<g transform="translate(${at[0]} ${at[1]})"><rect x="-18" y="-30" width="36" height="58" rx="7" fill="${INK}"/><rect x="-14" y="-25" width="28" height="44" rx="3" fill="#9fd0ff"/></g>`,
        );
      },
      end: (id, at, start, moved) => {
        sc.set('drag', '');
        if (moved) goStation(nearest(at));
        else if (stationAt(start)) goStation(stationAt(start));
      },
    });
    tap(ctx, sc, 'station', (id) => {
      if (!st.phone) return;
      ctx.touch?.();
      goStation(id);
    });

    // ── the coupe sheets: carried onto a module ──
    carry(ctx, sc, {
      radius: 110,
      piece: (id) => {
        if (!id.startsWith('coupe-') || !st.coupeLive) return null;
        const i = st.coupes.findIndex((c) => `coupe-${c.kind}` === id);
        if (i < 0 || st.coupes[i].state !== 'free') return null;
        return { at: COUPE_AT[i], svg: (x, y) => coupeSheet(st.coupes[i].kind, [x, y], 'is-his') };
      },
      targets: () => st.modules.map((m) => ({ c: [MODULES[m.id].x, 520], id: m.id })),
      drop: (id, slot) => {
        ctx.touch?.();
        clearVerdict(ctx);
        return st.onModule?.(id.slice(6), slot.id) ?? false;
      },
      click: (id) => {
        ctx.touch?.();
        st.armedCoupe = id.slice(6);
        ctx.sfx.tap?.();
      },
    });
    tap(ctx, sc, 'module', (id) => {
      if (!st.coupeLive || !st.armedCoupe) return;
      ctx.touch?.();
      clearVerdict(ctx);
      const k = st.armedCoupe;
      st.armedCoupe = null;
      st.onModule?.(k, id);
    });
    tap(ctx, sc, 'pick', (i) => st.onPick?.(Number(i)));
    tap(ctx, sc, 'square', (v) => {
      if (!st.drawLive) return;
      ctx.touch?.();
      clearVerdict(ctx);
      const [c, k] = v.split('-').map(Number);
      st.draw[c] = st.draw[c] === k + 1 ? k : k + 1;
      st.drawTone = '';
      ctx.sfx.tap?.();
      paint();
    });

    const goals = (k) =>
      sh.goals(
        [
          { text: T.goalStair, done: k > 0 },
          { text: T.goalMuret, done: k > 1 },
          { text: T.goalCoupe, done: k > 2 },
        ],
        ctx.place.name,
      );
    const faceTex = (v) => v.join('\\text{-}');
    /** The cubes leave one by one, seen going to the pallet; → then. */
    const clearBuild = (then) => {
      const list = [];
      for (let r = 2; r >= 0; r -= 1)
        for (let c = 2; c >= 0; c -= 1) for (let k = 0; k < st.rows[r][c]; k += 1) list.push([r, c]);
      if (!list.length) {
        then();
        return;
      }
      list.forEach(([r, c], i) =>
        ctx.later(
          () => {
            st.rows[r][c] -= 1;
            paint();
            if (i === list.length - 1) then();
          },
          (i + 1) * 70,
        ),
      );
    };
    /** Build until `ok()`; each change paints the pins and the formula. → then. */
    const buildUntil = (ok, then) => {
      st.live = true;
      paint();
      st.onChange = () => {
        st.formula = `$\\text{face : } ${faceTex(faceView(st.rows))} \\quad ${cubes(st.rows)} \\text{ blocs}$`;
        paint();
        if (!ok()) return;
        st.live = false;
        st.onChange = null;
        paint();
        ctx.sfx.good();
        then();
      };
    };

    // ── VIVRE 1: the staircase — the first mission, one gesture: carry cubes ──
    const live1 = (next) => {
      st.sheets = [{ kind: 'face', view: S.stair.face, title: 'face' }];
      paint();
      ctx.say(T.hello);
      ctx.afterVoice(() => {
        goals(0);
        ctx.say(T.stair);
        showGesture(ctx, sh, T.stairQ, T.carryHow);
        buildUntil(fits, () => {
          ctx.say(T.stairOk, 'good');
          ctx.learn.seen?.(KEY);
          ctx.afterVoice(() => {
            goals(1);
            next();
          }, 600);
        });
      }, 300);
    };

    // ── VIVRE 2: the muret — two sheets, many builds; the fewest, the most ──
    const live2 = (next) => {
      clearBuild(() => {
        st.sheets = [
          { kind: 'face', view: S.muret.face, title: 'face' },
          { kind: 'top', view: S.muret.top, title: 'dessus' },
        ];
        st.phone = true;
        st.formula = '';
        paint();
        ctx.say(T.muret);
        ctx.afterVoice(() => {
          st.who = ['Lila', 210];
          paint();
          ctx.say(T.lila);
          ctx.afterVoice(() => {
            showGesture(ctx, sh, T.muretQ, `${T.carryHow} ${T.phoneHow}`);
            buildUntil(fits, () => {
              ctx.say(T.muretOk(cubes(st.rows)), 'good');
              ctx.afterVoice(() => {
                st.noham = true;
                st.who = ['Noham', 210];
                paint();
                ctx.say(T.noham);
                ctx.afterVoice(() => extreme('least', () => extreme('most', () => caron(next))), 400);
              }, 600);
            });
          }, 300);
        }, 300);
      });
    };
    /** The fewest (or the most) cubes while both sheets stay green: HIS build judged at his button. */
    const extreme = (which, then) => {
      st.pins = 'judge';
      st.live = true;
      const target = which === 'least' ? S.muret.least : S.muret.most;
      const btn = ctx.button(which === 'least' ? T.leastBtn : T.mostBtn, `bl-${which}`, 'k2-btn--go');
      showGesture(ctx, sh, which === 'least' ? T.leastQ : T.mostQ, T.carryHow);
      sh.dock.append(btn);
      let was = fits();
      st.onChange = () => {
        st.formula = `$${cubes(st.rows)} \\text{ blocs}$`;
        paint();
        const now = fits();
        if (was && !now) ctx.say(T.red, 'bad');
        was = now;
      };
      paint();
      btn.onclick = () => {
        ctx.touch?.();
        clearVerdict(ctx);
        if (!fits()) {
          ctx.sfx.bad();
          ctx.say(T.red, 'bad');
          return;
        }
        if (cubes(st.rows) !== target) {
          ctx.sfx.bad();
          ctx.learn.miss('cache', {});
          ctx.say(which === 'least' ? T.leastNo : T.mostNo, 'bad');
          return;
        }
        btn.disabled = true;
        st.live = false;
        st.onChange = null;
        ctx.sfx.good();
        paint();
        ctx.say(which === 'least' ? T.leastOk : T.mostOk, 'good');
        ctx.afterVoice(then, 600);
      };
    };
    const caron = (next) => {
      st.who = ['M. Caron', 210];
      st.formula = `$${S.muret.least} \\le \\text{blocs} \\le ${S.muret.most}$`;
      paint();
      ctx.say(T.caron1);
      ctx.afterVoice(() => {
        ctx.say(T.caron2);
        ctx.afterVoice(() => {
          goals(2);
          next();
        }, 600);
      }, 400);
    };

    // ── VIVRE 3: the coupe sheets hung on the modules ──
    const live3 = (next) => {
      st.view = 'coupe';
      st.phone = false;
      st.sheets = [];
      st.noham = false;
      st.pins = 'grey';
      st.who = ['Mme Roussel', 210];
      st.modules = S.modules.map((id) => ({ id, open: 0 }));
      st.coupes = ctx.shuffle(S.coupes.map((id) => MODULES[id].coupe)).map((kind) => ({ kind, state: 'free' }));
      st.formula = '';
      st.coupeLive = true;
      paint();
      ctx.say(T.coupe);
      gestureAfterVoice(ctx, sh, T.coupeQ, T.coupeHow);
      st.onModule = (kind, id) => {
        const c = st.coupes.find((x) => x.kind === kind && x.state === 'free');
        if (!c) return false;
        if (MODULES[id].coupe !== kind) {
          ctx.sfx.bad();
          ctx.learn.miss('dessus-face', {});
          ctx.say(T.coupeNo(MODULES[id].name, MODULES[id].words), 'bad');
          paint();
          return false;
        }
        c.state = 'ok';
        ctx.sfx.good();
        const m = st.modules.find((x) => x.id === id);
        animate(
          ctx,
          12,
          60,
          (t) => {
            m.open = Math.round(t * 100) / 100;
            paint();
          },
          () => {
            if (st.coupes.every((x) => x.state === 'ok')) {
              st.coupeLive = false;
              paint();
              ctx.say(T.coupeDone, 'good');
              ctx.afterVoice(() => {
                goals(3);
                next();
              }, 600);
            } else ctx.say(T.coupeOk, 'good');
          },
        );
        paint();
        return true;
      };
    };

    // ── DIRE ──
    const dire = (next) => {
      sh.goals(null);
      st.view = 'build';
      st.coupeLive = false;
      st.rows = pad(S.muret.noham);
      st.sheets = [
        { kind: 'face', view: S.muret.face, title: 'face' },
        { kind: 'top', view: S.muret.top, title: 'dessus' },
      ];
      st.station = 'dessus';
      st.formula = '$\\text{dessus : les cases occupées}$';
      paint();
      askChoice(ctx, sh, { q: T.dire1Q, id: 'bl-dire1', list: S.dire1, key: KEY, form: 'explain' }, () => {
        ctx.say(T.named1, 'good');
        ctx.afterVoice(() => {
          askChoice(ctx, sh, { q: T.dire2Q, id: 'bl-dire2', list: S.dire2, key: KEY, form: 'explain' }, () => {
            ctx.say(T.named2, 'good');
            ctx.afterVoice(next, 700);
          });
        }, 500);
      });
    };

    // ── PRÉVOIR: a left view picked by eye, the phone turned to « gauche »; a new heap after a miss ──
    const predict = (next) => {
      let k = 0;
      st.sheets = [];
      const deal = () => {
        const c = S.predict[k % S.predict.length];
        st.rows = pad(c.rows);
        st.station = 'face';
        st.stations = ['face', 'gauche'];
        st.phone = false;
        st.screen = true;
        st.pick = null;
        const right = leftView(st.rows);
        st.picks = ctx.shuffle([{ view: right, id: 'right' }, ...c.wrong.map((v, i) => ({ view: v, id: `w${i}` }))]);
        st.formula = '';
        paint();
        showGesture(ctx, sh, T.predictQ);
        st.onPick = (i) => {
          if (st.pick !== null) return;
          ctx.touch?.();
          st.pick = i;
          st.onPick = null;
          ctx.sfx.tap?.();
          st.phone = true;
          paint();
          showGesture(ctx, sh, T.turnQ, T.phoneHow);
          st.onStation = (id) => {
            if (id !== 'gauche') return;
            st.onStation = null;
            st.phone = false;
            st.formula = `$\\text{gauche : } ${faceTex(right)}$`;
            paint();
            const ok = st.picks[st.pick].id === 'right';
            if (ok) {
              ctx.sfx.good();
              if (k === 0) ctx.learn.ok(KEY, 'predict');
              ctx.say(T.predOk, 'good');
              ctx.afterVoice(
                () =>
                  askChoice(ctx, sh, { q: T.whyQ, id: 'bl-why', list: S.why, key: KEY, form: 'explain' }, () => {
                    ctx.say(T.whyOk, 'good');
                    st.picks = null;
                    st.stations = null;
                    ctx.afterVoice(next, 700);
                  }),
                400,
              );
              return;
            }
            ctx.sfx.bad();
            ctx.learn.miss('cache', {});
            ctx.say(T.predNo, 'bad');
            ctx.afterVoice(() => {
              k += 1;
              deal();
            }, 1400);
          };
        };
      };
      ctx.say(T.predict);
      ctx.afterVoice(deal, 300);
    };

    // ── VARIER: the reverse — the face view drawn square by square, the phone checks ──
    const reverse = (next) => {
      st.picks = null;
      st.rows = pad(S.reverse.rows);
      st.station = 'face';
      st.screen = false;
      st.draw = [0, 0, 0];
      st.drawLive = true;
      st.drawTone = '';
      st.formula = '';
      paint();
      ctx.say(T.reverse);
      const btn = ctx.button(T.reverseBtn, 'bl-draw', 'k2-btn--go');
      ctx.afterVoice(() => {
        showGesture(ctx, sh, T.reverseQ, T.reverseHow);
        sh.dock.append(btn);
      }, 300);
      let tries = 0;
      btn.onclick = () => {
        ctx.touch?.();
        clearVerdict(ctx);
        tries += 1;
        const right = faceView(st.rows);
        st.screen = true;
        const c = right.findIndex((h, i) => h !== st.draw[i]);
        if (c < 0) {
          btn.disabled = true;
          st.drawLive = false;
          st.drawTone = 'is-ok';
          if (tries === 1) ctx.learn.ok(KEY, 'reverse');
          st.formula = `$\\text{face : } ${faceTex(right)}$`;
          ctx.sfx.good();
          paint();
          ctx.say(T.reverseOk, 'good');
          ctx.afterVoice(next, 700);
          return;
        }
        st.drawTone = 'is-no';
        ctx.sfx.bad();
        ctx.learn.miss('dessus-face', {});
        paint();
        ctx.say(st.draw[c] > right[c] ? T.reverseHigh(c) : T.reverseLow(c), 'bad');
        // the phone's screen shows the build's view only while he reads; his drawing stays
        const shown = tries;
        ctx.later(() => {
          // drawn right since, or tried again: that screen keeps its own phone
          if (!st.drawLive || tries !== shown) return;
          st.screen = false;
          paint();
        }, 2500);
      };
    };

    // ── VARIER: the trap — the tipi and the pyramid, the same triangle from the front ──
    const trap = (next) => {
      st.draw = null;
      st.view = 'trap';
      st.station = 'face';
      st.stations = ['face', 'dessus'];
      st.screen = true;
      st.phone = false;
      st.who = ['Lila', 210];
      st.formula = '';
      paint();
      ctx.say(T.trap);
      ctx.afterVoice(
        () =>
          askChoice(ctx, sh, { q: T.trapQ, id: 'bl-trap', list: S.trapList, key: KEY, form: 'decide' }, () => {
            st.phone = true;
            paint();
            showGesture(ctx, sh, T.turnTopQ, T.phoneHow);
            st.onStation = (id) => {
              if (id !== 'dessus') return;
              st.onStation = null;
              st.phone = false;
              paint();
              ctx.say(T.trapLook);
              ctx.afterVoice(() => {
                ctx.say(T.trapOk, 'good');
                ctx.afterVoice(next, 700);
              }, 300);
            };
          }),
        300,
      );
    };

    // ── VARIER: Arthur's muret — the top view right, the heights forgotten ──
    const arthur = (next) => {
      st.view = 'build';
      st.stations = null;
      st.station = 'face';
      st.rows = pad(S.arthur.rows);
      st.sheets = [
        { kind: 'face', view: S.muret.face, title: 'face' },
        { kind: 'top', view: S.muret.top, title: 'dessus' },
      ];
      st.pins = 'judge';
      st.who = ['Arthur', 210];
      st.formula = `$\\text{face : } ${faceTex(faceView(st.rows))}$`;
      paint();
      ctx.say(T.arthur);
      ctx.afterVoice(
        () =>
          askChoice(ctx, sh, { q: T.arthurQ, id: 'bl-arthur', list: S.arthurList, key: KEY, form: 'choose' }, () => {
            ctx.say(T.arthurOk, 'good');
            ctx.afterVoice(() => {
              showGesture(ctx, sh, T.fixQ, T.carryHow);
              buildUntil(fits, () => {
                ctx.say(T.fixOk, 'good');
                ctx.afterVoice(next, 700);
              });
            }, 400);
          }),
        300,
      );
    };

    // ── ÉCRIRE ──
    const ecrire = () => {
      sh.setDock();
      st.rows = empty();
      st.pins = 'grey';
      st.formula = ''; // the last screen's line would answer the copy, or show Arthur's error
      paint();
      ctx.say(T.copy);
      ctx.copyAfterVoice(sh.view, S.copy, (first) => {
        if (first) ctx.learn.ok(KEY, 'write');
        ctx.windowOf(KEY, () => ctx.finish());
      });
    };

    paint();
    beats([live1, live2, live3, dire, predict, reverse, trap, arthur, ecrire]).start();
  },
};
