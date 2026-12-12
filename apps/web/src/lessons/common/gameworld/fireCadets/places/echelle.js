/**
 * « Les jeunes sapeurs-pompiers » — place 1, « La grande échelle » (P1: a speed, a flow, a mass per volume — one
 * measure divided by another, and its unit). The station's yard: the ladder truck on the right, its ladder rising
 * VERTICALLY (20 px a metre); the control desk (a lever HELD, a stopwatch); the column where ONE piece is stacked as
 * many times as the duration; two unit tiles carried into a label « ? / ? ». Then the drill's bâche and a one-minute
 * measuring cup (the lance), the spring balance and the platform scale (the sand).
 * VIVRE: the lever held (free), the official test (24 m in 16 s), ONE second's piece dragged and stacked 16 times,
 * the tiles m over s; the lance's minute-slice stacked 5 times (750 L), L over min; a litre of sand poured 20 times
 * (32 kg), kg over L, then the water. DIRE, PRÉVOIR (a quotient typed, HIS pieces stacked on the gauge; a new machine
 * after a miss), VARIER (the slips that prove 140 L/min; the trap « plus long, plus vite ? »; Théo's 5 ÷ 750),
 * ÉCRIRE, the window.
 */
import {
  COL,
  CUP,
  GROUND,
  LABEL,
  LAD,
  LEVER,
  SPRING,
  TILES,
  bacheSvg,
  cupSvg,
  deskSvg,
  gaugeSvg,
  labelSvg,
  ladderSvg,
  round,
  scaleSvg,
  slipSvg,
  slotAt,
  snapTo,
  springSvg,
  stackSvg,
  texN,
  tileSvg,
  txtN,
  who,
  yardDecor,
  zeroSvg,
} from '../field';
import { askChoice, askEstimate, askNumber, beats, carry, clearVerdict, scene, showGesture, slide } from './common';

const same = (a, b) => Math.abs(a - b) < 1e-9;
/** The plate of Clara's small lance, where the slips are carried. */
const PLATE = { x: 230, y: 110, w: 200, h: 80 };

export default {
  enter(ctx) {
    const T = ctx.story.talk.echelle;
    const S = ctx.place.set;
    const KEY = ctx.place.key;
    const sc = scene(ctx, { id: ctx.place.id, art: yardDecor() });
    const { sh } = sc;
    const st = {
      view: 'ladder',
      h: 0, // the ladder's height (m)
      t: 0, // the stopwatch
      unit: 's',
      held: false,
      lever: false, // the lever answers his hand
      p: 0.5, // ONE piece (m), or the cup's slice (L), or the scoop (kg)
      piece: false, // its grip answers his hand
      shown: 0, // copies stacked
      label: null, // { at, value, unit: [top, bottom] } the label of the quotient
      tiles: null, // [{ u, at: 'desk' | 0 | 1 }]
      tilesLive: false,
      bache: 0,
      kg: 0,
      load: '',
      ref: null,
      count: null,
      gauge: null, // { c, v, shown }
      slips: [], // [{ id, v, state: 'free' | 'no' | 'ok' }]
      trap: null, // { a, b } copies shown of each run
      who: ['Sergente Morel', 735],
      formula: '',
      onEnd: null,
      field: null,
    };
    // what the walk reads (apps/web/e2e/fire-cadets.mjs)
    sh.view.fcState = () => ({
      view: st.view,
      h: st.h,
      t: st.t,
      held: st.held,
      lever: st.lever,
      p: st.p,
      piece: st.piece,
      shown: st.shown,
      slots: st.tiles ? [0, 1].map((i) => st.tiles.find((x) => x.at === i)?.u ?? null) : null,
      tilesLive: st.tilesLive,
      bache: st.bache,
      kg: st.kg,
      gauge: st.gauge && { id: st.gauge.c.id, v: st.gauge.v, shown: st.gauge.shown },
      slips: st.slips.map((s) => [s.v, s.state]),
      trap: st.trap,
    });

    const tilePos = (x) => (x.at === 'desk' ? TILES[st.tiles.indexOf(x)] : slotAt(st.label.at, x.at));
    const paint = () => {
      let things = '';
      let pieces = '';
      const v = st.view;
      if (v === 'ladder' || v === 'trap') things += ladderSvg(st.h);
      // the desk (lever, stopwatch) only where a time is measured: not by the spring's sand, nor by the slips
      if (['ladder', 'hose', 'trap', 'theo'].includes(v))
        things += deskSvg({ t: st.t, unit: st.unit, held: st.held, live: st.lever });
      if (v === 'ladder') things += stackSvg({ p: st.p, shown: st.shown, live: st.piece, label: ' m' });
      if (v === 'hose' || v === 'theo') {
        things += bacheSvg(st.bache, { slice: st.p, shown: v === 'hose' ? st.shown : 0 });
        if (v === 'hose') things += cupSvg(st.p, st.piece);
      }
      if (v === 'sand') {
        things += springSvg(st.p, st.piece, st.load === 'jerry' ? 'eau' : 'sable');
        things += scaleSvg({ kg: st.kg, load: st.load, count: st.count, ref: st.ref });
      }
      if (v === 'predict' && st.gauge) {
        const { c, v: his, shown } = st.gauge;
        const k = 520 / Math.max(c.total, c.n * (his ?? 0), 1e-9);
        things += gaugeSvg({
          x: 230,
          total: c.total,
          n: c.n,
          p: his ?? 0,
          k,
          name: c.name,
          unit: c.unit,
          per: c.per,
          shown,
        });
      }
      if (v === 'slips') {
        things += `<g data-fc-plate><rect x="${PLATE.x}" y="${PLATE.y}" width="${PLATE.w}" height="${PLATE.h}" rx="14" class="fc-label__card"/><text class="fc-label__n" x="${PLATE.x + PLATE.w / 2}" y="${PLATE.y + 52}" text-anchor="middle">140 L/min</text></g>`;
        let k = 0;
        for (const s of st.slips) {
          const words = `${txtN(s.v)} L en ${S.reverse.t} min`;
          if (s.state === 'free')
            pieces += slipSvg(`slip-${s.v}`, words, [PLATE.x + PLATE.w / 2, 430 + st.slips.indexOf(s) * 80]);
          else {
            things += slipSvg(
              '',
              words,
              [PLATE.x + PLATE.w / 2, PLATE.y + PLATE.h + 40 + k * 54],
              s.state === 'no' ? 'is-no' : 'is-ok',
            );
            k += 1;
          }
        }
      }
      if (v === 'trap' && st.trap) {
        things += stackSvg({ p: S.climb, shown: st.trap.a, x0: 300, x1: 360, label: ' m' });
        things += stackSvg({ p: S.climb, shown: st.trap.b, label: ' m' });
        things += `<text class="fc-caption" x="330" y="${GROUND - S.trap.a[0] * LAD.k - 40}" text-anchor="middle">hier : 9 m en 6 s</text>`;
        things += `<text class="fc-caption" x="760" y="${GROUND - S.trap.b[0] * LAD.k - 40}" text-anchor="end">aujourd’hui : 27 m en 18 s</text>`;
      }
      if (st.label)
        things += labelSvg(
          st.label.at,
          st.label.value,
          [0, 1].map((i) => st.tiles?.find((x) => x.at === i)?.u ?? null),
          { tone: st.label.tone ?? '' },
        );
      if (st.tiles)
        for (const x of st.tiles) pieces += tileSvg(`tile-${x.u}`, x.u, tilePos(x), st.tilesLive ? 'is-live' : '');
      const [name, px] = st.who;
      things += who(name, px, GROUND) + zeroSvg(530, GROUND, 0.95);
      sc.set('things', things);
      sc.set('pieces', pieces);
      sc.plate('formula', st.formula, 480, 34, 'fc-formula');
    };
    const glideTo = (key, to, done, { n = 12, ms = 45, also } = {}) => {
      const from = st[key];
      for (let i = 1; i <= n; i += 1)
        ctx.later(() => {
          st[key] = round(from + ((to - from) * i) / n, 3);
          also?.(st[key]);
          paint();
          if (i === n) done?.();
        }, i * ms);
    };
    /** n copies of the piece stacked, one by one, then `done`. */
    const stackUp = (n, done) => {
      st.shown = 0;
      ctx.sfx.whoosh?.();
      for (let i = 1; i <= n; i += 1)
        ctx.later(() => {
          st.shown = i;
          paint();
          if (i === n) done?.();
        }, i * 60);
    };

    // ── the lever HELD, a piece's top, the cup's level, the spring's scoop: slid ──
    const hold = () => {
      if (!st.held) return;
      st.t = round(st.t + 0.2, 3);
      st.h = Math.min(LAD.top, round(S.climb * st.t, 3));
      paint();
      if (st.h >= LAD.top) {
        st.held = false;
        paint();
        ctx.say(T.top);
        return;
      }
      ctx.later(hold, 80);
    };
    slide(ctx, sc, {
      live: (id) => (id === 'lever' && st.lever) || (['piece', 'cup', 'spring'].includes(id) && st.piece),
      zone: (at) => {
        if (st.lever && at[0] > LEVER.x - 14 && at[0] < LEVER.x + LEVER.w + 14 && at[1] > LEVER.y - 14 && at[1] < 600)
          return 'lever';
        if (!st.piece) return null;
        if (st.view === 'ladder' && at[0] > COL.x0 - 30 && at[0] < COL.x1 + 30 && at[1] > 100 && at[1] < GROUND)
          return 'piece';
        if (st.view === 'hose' && at[0] > CUP.x0 - 20 && at[0] < CUP.x1 + 20 && at[1] > 520 && at[1] < GROUND)
          return 'cup';
        if (st.view === 'sand' && Math.abs(at[0] - SPRING.x) < 50 && at[1] > SPRING.rest - 20 && at[1] < 600)
          return 'spring';
        return null;
      },
      move: (id, at) => {
        if (id === 'lever') {
          if (st.held || st.h >= LAD.top) return;
          st.held = true;
          ctx.sfx.tap?.();
          paint();
          ctx.later(hold, 80);
          return;
        }
        const p =
          id === 'piece'
            ? snapTo((GROUND - at[1]) / LAD.k, 0.5, 0.5, 3)
            : id === 'cup'
              ? snapTo((GROUND - at[1]) / CUP.k, 10, 10, 250)
              : snapTo((at[1] - SPRING.rest) / SPRING.k, 0.1, 0.1, 3);
        if (p === st.p && !st.shown) return;
        st.p = p;
        st.shown = 0;
        st.count = null;
        st.kg = 0;
        if (st.field?.input) st.field.input.value = txtN(p);
        paint();
      },
      end: (id) => {
        if (id === 'lever') {
          if (!st.held) return;
          st.held = false;
          paint();
          st.onEnd?.();
          return;
        }
        clearVerdict(ctx);
        ctx.sfx.tap?.();
      },
    });

    // ── the unit tiles and the slips: carried ──
    const judgeTiles = () => {
      const top = st.tiles.find((x) => x.at === 0)?.u;
      const bot = st.tiles.find((x) => x.at === 1)?.u;
      if (!top || !bot) return;
      st.onTiles?.(top, bot);
    };
    const putTile = (u, slot) => {
      const x = st.tiles.find((y) => y.u === u);
      const other = st.tiles.find((y) => y !== x && y.at === slot);
      if (other) other.at = x.at === 'desk' ? 'desk' : x.at;
      x.at = slot;
      ctx.sfx.tap?.();
      paint();
      judgeTiles();
    };
    carry(ctx, sc, {
      radius: 80,
      piece: (id) => {
        if (id.startsWith('tile-') && st.tilesLive) {
          const x = st.tiles.find((y) => `tile-${y.u}` === id);
          return { at: tilePos(x), svg: (px, py) => tileSvg('', x.u, [px, py], 'is-held') };
        }
        if (id.startsWith('slip-')) {
          const s = st.slips.find((y) => `slip-${y.v}` === id && y.state === 'free');
          if (!s || !st.slipsLive) return null;
          return {
            at: [PLATE.x + PLATE.w / 2, 430 + st.slips.indexOf(s) * 80],
            svg: (px, py) => slipSvg('', `${txtN(s.v)} L en ${S.reverse.t} min`, [px, py], 'is-held'),
          };
        }
        return null;
      },
      targets: (id) =>
        id.startsWith('tile-')
          ? [0, 1].map((i) => ({ c: slotAt(st.label.at, i), slot: i }))
          : [{ c: [PLATE.x + PLATE.w / 2, PLATE.y + PLATE.h / 2] }],
      drop: (id, slot) => {
        ctx.touch?.();
        clearVerdict(ctx);
        if (id.startsWith('tile-')) putTile(id.slice(5), slot.slot);
        else st.onSlip?.(Number(id.slice(5)));
        return true;
      },
      click: (id) => {
        ctx.touch?.();
        clearVerdict(ctx);
        if (id.startsWith('tile-')) {
          const x = st.tiles.find((y) => `tile-${y.u}` === id);
          const free = [0, 1].find((i) => !st.tiles.some((y) => y.at === i));
          putTile(x.u, x.at === 'desk' ? (free ?? 0) : 1 - x.at);
        } else st.onSlip?.(Number(id.slice(5)));
      },
    });

    const goals = (k) =>
      sh.goals(
        [
          { text: T.goalLadder, done: k > 0 },
          { text: T.goalHose, done: k > 1 },
          { text: T.goalSand, done: k > 2 },
        ],
        ctx.place.name,
      );
    /** The two tiles, shuffled on the desk, the label hung at `at` with its number; right: [top, bottom]. */
    const tiles = (at, value, right, then) => {
      st.label = { at, value };
      st.tiles = ctx.shuffle([...right]).map((u) => ({ u, at: 'desk' }));
      st.tilesLive = true;
      paint();
      showGesture(ctx, sh, T.tilesQ, T.tilesHow);
      st.onTiles = (top, bot) => {
        if (top === right[0] && bot === right[1]) {
          st.tilesLive = false;
          st.onTiles = null;
          st.label.tone = 'is-ok';
          ctx.sfx.good();
          paint();
          then();
          return;
        }
        ctx.sfx.bad();
        ctx.learn.miss('envers', {});
        ctx.say(T.tilesNo(top, bot), 'bad');
      };
    };
    /** ONE piece set by hand or typed, then stacked n times and compared with the measure; → then(). */
    const pieceStep = ({ q, small, id, label, unit, go, lo, hi, n, total, no, ok }, then) => {
      st.piece = true;
      st.shown = 0;
      paint();
      const box = askNumber(
        ctx,
        sh,
        {
          q,
          small,
          id,
          label,
          unit,
          go,
          key: KEY,
          form: 'calc',
          judge: (v) => {
            if (v < lo || v > hi) return { say: `Il faut un nombre de ${txtN(lo)} à ${txtN(hi)}.` };
            st.p = v;
            const sum = round(n * v, 6);
            stackUp(n, () => {
              if (st.view === 'sand') {
                st.kg = sum;
                st.count = `${n} × ${txtN(v)} kg`;
              }
              paint();
            });
            if (same(sum, total)) {
              st.piece = false;
              return true;
            }
            return { say: no(v, n, sum, total), family: sum > total ? 'envers' : 'multiplie-divise' };
          },
        },
        () =>
          ctx.later(
            () =>
              ctx.afterVoice(() => {
                ctx.say(ok, 'good');
                ctx.afterVoice(then, 500);
              }, 300),
            n * 60 + 200,
          ),
      );
      st.field = box.field;
      box.field.input.value = txtN(st.p);
    };

    // ── VIVRE 1: the ladder — held, the official test, ONE second's piece, its unit ──
    const live1 = (next) => {
      paint();
      ctx.say(T.hello);
      ctx.afterVoice(() => {
        goals(0);
        ctx.say(T.desk);
        st.lever = true;
        paint();
        showGesture(ctx, sh, T.holdQ, T.holdHow);
        st.onEnd = () => {
          if (st.h <= 0) return;
          const fold = ctx.button(T.foldBtn, 'ec-fold', 'k2-btn--go');
          showGesture(ctx, sh, T.foldQ);
          sh.dock.append(fold);
          fold.onclick = () => {
            ctx.touch?.();
            fold.disabled = true;
            st.lever = false;
            st.held = false;
            st.onEnd = null;
            glideTo('h', 0, () => {
              st.t = 0;
              paint();
              ctx.say(T.test);
              ctx.afterVoice(() => {
                st.formula = '';
                glideTo(
                  't',
                  S.test.t,
                  () => {
                    ctx.say(T.testDone);
                    ctx.afterVoice(() => {
                      st.formula = `$${S.test.h} \\text{ m en } ${S.test.t} \\text{ s}$`;
                      pieceStep(
                        {
                          q: T.pieceQ,
                          small: T.pieceHow,
                          id: 'ec-piece',
                          label: T.pieceField,
                          unit: 'm',
                          go: T.pieceGo,
                          lo: 0.1,
                          hi: 3,
                          n: S.test.t,
                          total: S.test.h,
                          no: (p, n, sum, total) => (sum > total ? T.pieceOver(p, n, sum) : T.pieceUnder(p, n, sum)),
                          ok: T.pieceOk,
                        },
                        () => {
                          st.formula = `$${S.test.h} \\div ${S.test.t} = ${texN(S.climb)}$`;
                          tiles(LABEL.ladder, txtN(S.climb), ['m', 's'], () => {
                            st.formula = `$${texN(S.climb)} \\text{ m/s}$`;
                            paint();
                            ctx.say(T.tilesOk, 'good');
                            ctx.afterVoice(() => {
                              goals(1);
                              next();
                            }, 700);
                          });
                        },
                      );
                    }, 300);
                  },
                  { n: 32, ms: 60, also: (t) => (st.h = round(S.climb * t, 3)) },
                );
              }, 300);
            });
          };
        };
      }, 300);
    };
    // ── VIVRE 2: the lance — 750 L in 5 min, ONE minute's slice ──
    const live2 = (next) => {
      st.view = 'hose';
      st.who = ['Clara', 110];
      st.label = null;
      st.tiles = null;
      st.h = 0;
      st.t = 0;
      st.unit = 'min';
      st.p = 100;
      st.shown = 0;
      st.formula = '';
      paint();
      ctx.say(T.hose);
      ctx.afterVoice(() => {
        ctx.sfx.whoosh?.();
        glideTo(
          't',
          S.hose.t,
          () => {
            ctx.say(T.hoseDone);
            st.formula = `$${texN(S.hose.v)} \\text{ L en } ${S.hose.t} \\text{ min}$`;
            paint();
            ctx.afterVoice(
              () =>
                pieceStep(
                  {
                    q: T.sliceQ,
                    small: T.sliceHow,
                    id: 'ec-slice',
                    label: T.sliceField,
                    unit: 'L',
                    go: T.sliceGo,
                    lo: 1,
                    hi: 250,
                    n: S.hose.t,
                    total: S.hose.v,
                    no: (s, n, sum, total) => (sum > total ? T.sliceOver(s, n, sum) : T.sliceUnder(s, n, sum)),
                    ok: T.sliceOk,
                  },
                  () => {
                    st.formula = `$${texN(S.hose.v)} \\div ${S.hose.t} = ${S.hose.v / S.hose.t}$`;
                    tiles(LABEL.hose, txtN(S.hose.v / S.hose.t), ['L', 'min'], () => {
                      st.formula = `$${S.hose.v / S.hose.t} \\text{ L/min}$`;
                      paint();
                      ctx.say(T.hoseOk, 'good');
                      ctx.afterVoice(() => {
                        goals(2);
                        next();
                      }, 700);
                    });
                  },
                ),
              300,
            );
          },
          { n: 25, ms: 60, also: (t) => (st.bache = round((S.hose.v / S.hose.t) * t, 3)) },
        );
      }, 300);
    };
    // ── VIVRE 3: the sand, then the water — ONE litre on the spring balance ──
    const live3 = (next) => {
      st.view = 'sand';
      st.who = ['Yanis', 735];
      st.label = null;
      st.tiles = null;
      st.unit = 's';
      st.t = 0;
      st.p = 1;
      st.load = 'sac de 20 L';
      st.kg = S.sand.m;
      st.formula = `$${S.sand.v} \\text{ L de sable : } ${S.sand.m} \\text{ kg}$`;
      paint();
      ctx.say(T.sand);
      ctx.afterVoice(() => {
        st.ref = S.sand.m;
        st.load = 'ton sac';
        st.kg = 0;
        pieceStep(
          {
            q: T.scoopQ,
            small: T.scoopHow,
            id: 'ec-scoop',
            label: T.scoopField,
            unit: 'kg',
            go: T.scoopGo,
            lo: 0.1,
            hi: 3,
            n: S.sand.v,
            total: S.sand.m,
            no: (m, n, sum, total) => T.scoopNo(m, n, sum, total),
            ok: T.scoopOk,
          },
          () => {
            st.formula = `$${S.sand.m} \\div ${S.sand.v} = ${texN(S.sand.m / S.sand.v)}$`;
            tiles(LABEL.sand, txtN(S.sand.m / S.sand.v), ['kg', 'L'], () => {
              st.formula = `$${texN(S.sand.m / S.sand.v)} \\text{ kg/L}$`;
              paint();
              ctx.afterVoice(() => {
                // the water, the same way
                st.label = null;
                st.tiles = null;
                st.load = 'jerry';
                st.ref = S.water.m;
                st.kg = 0;
                st.count = null;
                st.p = 0.5;
                st.formula = `$${S.water.v} \\text{ L d’eau : } ${S.water.m} \\text{ kg}$`;
                pieceStep(
                  {
                    q: T.waterQ,
                    small: T.scoopHow,
                    id: 'ec-water',
                    label: T.scoopField,
                    unit: 'kg',
                    go: T.scoopGo,
                    lo: 0.1,
                    hi: 3,
                    n: S.water.v,
                    total: S.water.m,
                    no: (m, n, sum, total) => T.scoopNo(m, n, sum, total),
                    ok: T.waterOk,
                  },
                  () => {
                    st.formula = `$${S.water.m} \\div ${S.water.v} = 1 \\text{ kg/L}$`;
                    paint();
                    ctx.say(T.sandOk);
                    ctx.afterVoice(() => {
                      ctx.say(T.named, 'good');
                      ctx.afterVoice(() => {
                        goals(3);
                        next();
                      }, 700);
                    }, 300);
                  },
                );
              }, 300);
            });
          },
        );
      }, 300);
    };

    // ── DIRE ──
    const dire = (next) => {
      sh.goals(null);
      st.view = 'ladder';
      st.who = ['Sergente Morel', 735];
      st.h = S.test.h;
      st.t = S.test.t;
      st.unit = 's';
      st.p = S.climb;
      st.shown = S.test.t;
      st.label = null;
      st.tiles = null;
      st.formula = `$${S.test.h} \\text{ m en } ${S.test.t} \\text{ s}$`;
      paint();
      askChoice(ctx, sh, { q: T.dire1Q, id: 'ec-dire1', list: S.dire1, key: KEY, form: 'explain' }, () => {
        ctx.say(T.named1, 'good');
        ctx.afterVoice(() => {
          st.formula = `$150 \\text{ L/min}$`;
          paint();
          askChoice(ctx, sh, { q: T.dire2Q, id: 'ec-dire2', list: S.dire2, key: KEY, form: 'explain' }, () => {
            ctx.say(T.named2, 'good');
            ctx.afterVoice(next, 700);
          });
        }, 500);
      });
    };

    // ── PRÉVOIR: a quotient typed; HIS pieces stacked on the machine's gauge; a new machine after a miss ──
    const predict = (next) => {
      let k = 0;
      st.view = 'predict';
      st.who = ['Sergente Morel', 735];
      const deal = () => {
        const c = S.predict[k % S.predict.length];
        const right = round(c.total / c.n, 6);
        st.gauge = { c, v: null, shown: 0 };
        st.formula = `$${texN(c.total)} \\text{ ${c.unit} en } ${c.n} \\text{ ${c.per}}$`;
        paint();
        askEstimate(ctx, sh, { q: T.estimateQ(c.name), choices: T.estimate, id: `ec-est-${k}` }, () =>
          askNumber(
            ctx,
            sh,
            {
              q: T.predictQ(c),
              small: T.predictSmall,
              id: `ec-pred-${k}`,
              unit: c.compound,
              key: KEY,
              form: 'predict',
              ev: [KEY, right],
              judge: (v) => {
                st.gauge = { c, v, shown: 0 };
                ctx.sfx.whoosh?.();
                for (let i = 1; i <= c.n; i += 1)
                  ctx.later(() => {
                    st.gauge.shown = i;
                    paint();
                  }, i * 60);
                if (same(v, right)) {
                  ctx.later(() => ctx.afterVoice(why, 700), c.n * 60 + 300);
                  return true;
                }
                ctx.later(
                  () =>
                    ctx.afterVoice(() => {
                      k += 1;
                      deal();
                    }, 1400),
                  c.n * 60 + 300,
                );
                return { say: T.predNo(v, c), next: true, family: v * c.n > c.total ? 'envers' : 'multiplie-divise' };
              },
            },
            () => {
              st.formula = `$${texN(c.total)} \\div ${c.n} = ${texN(right)} \\text{ ${c.compound}}$`;
              paint();
              ctx.say(T.predOk, 'good');
            },
          ),
        );
      };
      const why = () =>
        askChoice(ctx, sh, { q: T.whyQ, id: 'ec-why', list: S.why, key: KEY, form: 'explain' }, () => {
          ctx.say(T.whyOk, 'good');
          ctx.afterVoice(next, 700);
        });
      ctx.say(T.predict);
      ctx.afterVoice(deal, 300);
    };

    // ── VARIER: the reverse — which slip proves 140 L/min ──
    const reverse = (next) => {
      st.view = 'slips';
      st.who = ['Clara', 110];
      st.gauge = null;
      st.slips = ctx.shuffle(S.reverse.slips).map((v) => ({ v, state: 'free' }));
      st.slipsLive = true;
      st.formula = `$${S.reverse.rate} \\text{ L/min}$`;
      paint();
      ctx.say(T.reverse);
      ctx.afterVoice(() => showGesture(ctx, sh, T.reverseQ, T.reverseHow), 300);
      // the slips are live at once: so is their handler (a slip carried during the voice is never lost)
      st.onSlip = (v) => {
        const s = st.slips.find((y) => y.v === v && y.state === 'free');
        if (!s) return;
        const ok = same(v / S.reverse.t, S.reverse.rate);
        s.state = ok ? 'ok' : 'no';
        st.formula = `$${texN(v)} \\div ${S.reverse.t} = ${texN(v / S.reverse.t)}$`;
        paint();
        if (!ok) {
          ctx.sfx.bad();
          ctx.learn.miss('envers', {});
          ctx.say(T.slipNo(v), 'bad');
          return;
        }
        st.slipsLive = false;
        st.onSlip = null;
        ctx.sfx.good();
        ctx.learn.ok(KEY, 'reverse');
        ctx.say(T.slipOk, 'good');
        ctx.afterVoice(next, 900);
      };
    };

    // ── VARIER: the trap — « plus long, plus vite ? » ──
    const trap = (next) => {
      st.view = 'trap';
      st.who = ['Théo', 110];
      st.slips = [];
      st.h = S.trap.b[0];
      st.trap = { a: 0, b: 0 };
      st.t = 0;
      st.formula = '';
      paint();
      ctx.say(T.trap);
      ctx.afterVoice(() => {
        const run = ctx.button(T.trapRunBtn, 'ec-trap-run', 'k2-btn--go');
        showGesture(ctx, sh, T.trapRunQ);
        sh.dock.append(run);
        run.onclick = () => {
          ctx.touch?.();
          run.disabled = true;
          ctx.sfx.whoosh?.();
          const n = Math.max(S.trap.a[1], S.trap.b[1]);
          for (let i = 1; i <= n; i += 1)
            ctx.later(() => {
              st.trap = { a: Math.min(i, S.trap.a[1]), b: Math.min(i, S.trap.b[1]) };
              st.t = i;
              paint();
              if (i === n) {
                st.formula = `$9 \\div 6 = 1{,}5 \\quad 27 \\div 18 = 1{,}5$`;
                paint();
                askChoice(ctx, sh, { q: T.trapQ, id: 'ec-trap', list: S.trapList, key: KEY, form: 'trap' }, () => {
                  ctx.say(T.trapOk, 'good');
                  ctx.afterVoice(next, 700);
                });
              }
            }, i * 90);
        };
      }, 300);
    };

    // ── VARIER: Théo's 5 ÷ 750 ──
    const theo = (next) => {
      st.view = 'theo';
      st.who = ['Théo', 110];
      st.trap = null;
      st.h = 0;
      st.t = 0;
      st.bache = S.theo.v;
      st.formula = `$5 \\div 750 \\approx 0{,}007$`;
      paint();
      ctx.say(T.theo);
      ctx.afterVoice(
        () =>
          askChoice(ctx, sh, { q: T.theoQ, id: 'ec-theo', list: S.theoList, key: KEY, form: 'decide' }, () => {
            ctx.say(T.theoOk, 'good');
            ctx.afterVoice(
              () =>
                askNumber(
                  ctx,
                  sh,
                  {
                    q: T.fixQ,
                    small: T.fixSmall,
                    id: 'ec-fix',
                    unit: 'L/min',
                    key: KEY,
                    form: 'decide',
                    judge: (v) => (same(v, S.theo.v / S.theo.t) ? true : { say: T.fixNo(v), family: 'envers' }),
                  },
                  () => {
                    st.formula = `$750 \\div 5 = 150$`;
                    paint();
                    ctx.say(T.fixOk, 'good');
                    ctx.afterVoice(next, 700);
                  },
                ),
              400,
            );
          }),
        300,
      );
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
    beats([live1, live2, live3, dire, predict, reverse, trap, theo, ecrire]).start();
  },
};
