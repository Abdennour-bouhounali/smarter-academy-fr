/**
 * « Le jeu géant » — place 1, « La table de jeu » (P1 + P3 sides, `K.cotes`; the unknown: the COEFFICIENT). The
 * ludothèque's games room: the table seen from above (20 px per cm, its ruler), and beside it the floor (3 px per cm, its
 * ruler) where ONE foam tile lies at a time.
 * VIVRE 1: four game tiles laid in Mme Aubry's outline twice as big (the middle one after a half turn ⟳). VIVRE 2: the
 * foam tiles A (66 ; 88 ; 99, the game's shape) and C (72 ; 96 ; 99, not): he draws an elastic band from each side of
 * the game tile to a side of the foam tile — each band writes its division and raises its gauge —, then types a number
 * and « Poser dessus » lays the game tile enlarged by HIS number on the foam tile (`common.js › layByBands`); « aucun »
 * says no number works. DIRE (two choices; tile B 37,2 ; 49,6 ; 55,8 banded by the world), PRÉVOIR (three foam tiles, an
 * eye guess then his number, run; a new tile after each), VARIER (Ilyes's travel tile typed, Capucine's « + 1,5 cm »
 * banded, Gaspard's bands by position re-drawn), ÉCRIRE (a brevet copy), the window.
 * What he set stays drawn (his laid tile dashed, his bands) until his next gesture; no timer clears a try.
 */
import { KIT_SAY } from '../../kit2d/feedback';
import {
  GAME,
  PAINT,
  RANK,
  RANK_NAME,
  TILE,
  W,
  bandSvg,
  centroid,
  closes,
  frameSvg,
  fromSides,
  gaugeLabelAt,
  gaugesSvg,
  gripSvg,
  halfTurn,
  leanSvg,
  ludoSvg,
  midCorners,
  plane,
  planeOn,
  ranked,
  same,
  shift,
  sideLabel,
  sideLen,
  sideMid,
  stampSvg,
  texN,
  tileSvg,
  tiling,
  txt,
  who,
  zeroSvg,
} from '../field';
import {
  ask,
  askChoice,
  askEstimate,
  beats,
  carry,
  clearVerdict,
  coefficient,
  isRanked,
  layByBands,
  level,
  nextButton,
  quotients,
  rankBands,
  refuse,
  scene,
  tap,
} from './common';

/** The planes of goal 2: the table (20 px per cm) on the left, the floor (3 px per cm) on the right. */
const TABLE = { x: 24, y: 70, w: 376, h: 576 };
const FLOOR = { x: 420, y: 70, w: 516, h: 576 };
const GAUGES = { x: 690, y: 214 };
/** The game tile on the table, its base [RB] at the bottom. */
const ON_TABLE = planeOn(GAME, 'R', 'B', 120, 330, 20);
/** A tile of the story by its sides: the base at the bottom, `left` from its left end, `right` from its right end. */
const tileOf = ({ base, left, right }) => fromSides(base, left, right, ['p', 'q', 'r']);
/** The floor's plane: the foam tile's left corner at (470 ; 600). */
/** The floor at the scale that shows a tile whole and large enough to read: 3 px per cm for the big tiles, up to 8 for a small one. */
const floorFor = (spec) =>
  plane(470, 600, Math.min(8, Math.max(3, Math.floor(600 / Math.max(spec.base, spec.left, spec.right)) / 2)));
/** Below the game tile on the table: Capucine's cardboard tile, the travel tile (20 px per cm). */
const LOW_TABLE = plane(150, 600, 20);

const f2 = (x) => texN(x);
const frac = (a, b) => `\\dfrac{${f2(a)}}{${f2(b)}}`;

export default {
  enter(ctx) {
    const T = ctx.story.talk.table;
    const S = ctx.place.set;
    const KEY = ctx.place.key;
    const sc = scene(ctx, { id: ctx.place.id, art: ludoSvg() });
    const { sh } = sc;

    const st = {
      phase: 'tiles', // tiles · bands · still
      // goal 1
      filled: {},
      turned: false,
      // goal 2: the tile on its plane, its bands, HIS laid tile, the stamp
      tile: null, // { name, cm, pose }
      bands: {},
      laid: null,
      stamp: null,
      extra: [], // the people beside Zéro
      formula: '',
      lean: [],
      onBands: null,
    };
    const pose = () => st.tile.pose;
    /** Where a side of the game tile takes a band (just inside the middle of the side) and where a foam side's grip is. */
    const gameSpot = (v) => {
      const t = ON_TABLE.tri(GAME);
      const { m, n } = sideMid(t, v);
      return [m[0] - n[0] * 20, m[1] - n[1] * 20];
    };
    const foamSpot = (v) => {
      const t = pose().tri(st.tile.cm);
      const { m, n } = sideMid(t, v);
      return [m[0] + n[0] * 26, m[1] + n[1] * 26];
    };

    // what the walk reads (apps/web/e2e/giant-game.mjs)
    sh.view.jgState = () => ({
      phase: st.phase,
      filled: Object.keys(st.filled),
      turned: st.turned,
      tile: st.tile?.name ?? null,
      bands: { ...st.bands },
      laid: Boolean(st.laid),
      stamp: st.stamp?.text ?? null,
      formula: st.formula,
      spots: Object.fromEntries(RANK.map((v) => [v, gameSpot(v)])),
      grips: st.tile ? Object.fromEntries(['p', 'q', 'r'].map((v) => [v, foamSpot(v)])) : {},
      lens: st.tile ? Object.fromEntries(['p', 'q', 'r'].map((v) => [v, sideLen(st.tile.cm, v)])) : {},
      slots: slots().map((s) => ({ id: s.id, c: s.c, turned: s.turned, full: Boolean(st.filled[s.id]) })),
      stack: STACK,
    });

    // ── goal 1: the outline twice as big, its four slots, the stack ──
    const { big, tiles } = tiling();
    const OUT = planeOn(big, 'R', 'J', 330, 560, 20);
    const STACK = [160, 420];
    const CHIP = [160, 540];
    const slots = () =>
      tiles.map((t) => {
        const tri = OUT.tri(t.tri);
        return { id: t.id, tri, c: centroid(tri), turned: t.turned };
      });
    const corner = slots().find((s) => s.id === 'R');
    /** The stack's top tile, its centre at (x, y), turned or not. */
    const stackTri = (x, y, turned = st.turned) => {
      const c = corner.c;
      const t = shift(corner.tri, [x - c[0], y - c[1]]);
      return turned ? halfTurn(t, [x, y]) : t;
    };
    const mids = () => {
      const out = new Map();
      for (const m of midCorners()) for (const c of m.corners) out.set(c.tile, [...(out.get(c.tile) ?? []), c.v]);
      return out;
    };

    const paintTiles = () => {
      let things = `<polygon points="${Object.values(OUT.tri(big))
        .map((p) => p.join(','))
        .join(' ')}" class="jg-outline"/>`;
      const all = Object.keys(st.filled).length === 4;
      const pulse = all ? mids() : new Map();
      for (const s of slots())
        if (st.filled[s.id]) things += tileSvg(s.tri, { colors: PAINT, pulse: pulse.get(s.id) ?? [], r: 14 });
      things += txt(510, 590, T.goalTiles, { size: 15, cls: 'jg-plane__title' });
      things += who('Mme Aubry', 860, 700) + zeroSvg(66, 706, 0.85);
      sc.set('things', things);
      let pieces = '';
      if (Object.keys(st.filled).length < 4) {
        pieces += tileSvg(stackTri(...STACK), { colors: PAINT, attrs: 'data-jg-piece="stack"', r: 14 });
        pieces += gripSvg('data-jg-turn="1"', CHIP[0], CHIP[1], 24, '⟳');
      }
      sc.set('pieces', pieces);
      sc.set('front', '');
      sc.plate('formula', st.formula, W / 2, 30, 'jg-formula');
    };

    /** The floor's ruler at the scale of the tile on it (no tile on the floor: 3 px per cm). */
    const floorRuler = () => {
      const fs = st.tile && st.tile.pose.s < 20 ? st.tile.pose.s : 3;
      const cm = fs * 50 <= 200 ? 50 : fs * 20 <= 200 ? 20 : 10;
      return { x: 730, y: 352, s: fs, cm, label: `${cm} cm` };
    };
    // ── goal 2: the two planes, the game tile, the foam tile, the bands, the gauges ──
    const paintBands = () => {
      let things = frameSvg(TABLE.x, TABLE.y, TABLE.w, TABLE.h, {
        title: 'La table',
        ruler: { x: 250, y: 634, s: 20, cm: 5, label: '5 cm' },
      });
      things += frameSvg(FLOOR.x, FLOOR.y, FLOOR.w, FLOOR.h, {
        fill: '#f6f2ea',
        title: 'Le sol',
        ruler: floorRuler(),
      });
      things += st.lean.map((l, i) => leanSvg(735 + i * 75, 66, l)).join('');
      const g = ON_TABLE.tri(GAME);
      things += tileSvg(g, { colors: PAINT, r: 14 });
      for (const v of RANK) things += sideLabel(g, v, `${TILE[v]} cm`, { off: 14, size: 14 });
      if (st.tile) {
        const t = pose().tri(st.tile.cm);
        things += tileSvg(t, { cls: st.tile.card ? 'jg-card' : 'jg-foam' });
        for (const v of ['p', 'q', 'r'])
          things += sideLabel(t, v, `${f2(sideLen(st.tile.cm, v)).replace('{,}', ',')} cm`, { off: -16, size: 14 });
        if (!st.tile.card)
          things += txt(centroid(t)[0], centroid(t)[1] + 6, st.tile.name, { size: 18, cls: 'jg-name' });
      }
      const qs = st.tile ? quotients(st.tile.cm, st.bands) : [null, null, null];
      things += gaugesSvg(GAUGES.x, GAUGES.y, qs, { max: 110, gap: 78, w: 40 });
      things += st.extra.map((p) => who(p.name, p.x, p.y, 0.62)).join('');
      things += zeroSvg(50, 706, 0.85);
      sc.set('things', things);
      // the bands and the foam grips (pieces he carries); the game's band spots
      let pieces = '';
      for (const v of RANK) pieces += gripSvg(`data-jg-spot="${v}"`, ...gameSpot(v), 14);
      if (st.tile) {
        for (const v of RANK) if (st.bands[v]) pieces += bandSvg(foamSpot(st.bands[v]), gameSpot(v));
        if (st.phase === 'bands')
          for (const v of ['p', 'q', 'r']) pieces += gripSvg(`data-jg-piece="${v}"`, ...foamSpot(v), 16);
      }
      sc.set('pieces', pieces);
      let front = '';
      if (st.laid) front += tileSvg(st.laid, { cls: 'jg-his' });
      if (st.stamp) front += stampSvg(st.stamp.x, st.stamp.y, st.stamp.text, st.stamp.ok);
      sc.set('front', front);
      sc.plate('formula', st.formula, W / 2, 30, 'jg-formula');
      RANK.forEach((v, i) => {
        const [x, y] = gaugeLabelAt(GAUGES.x, GAUGES.y, i, 78, 40);
        sc.plate(
          `g${i}`,
          st.tile && st.bands[v] ? `$${frac(sideLen(st.tile.cm, st.bands[v]), TILE[v])}$` : '',
          x,
          y + 8,
          'jg-gauge__t',
        );
      });
    };
    const paint = () => (st.phase === 'tiles' ? paintTiles() : paintBands());

    /** A tile on the floor (or the table): its sides, its plane, its name. */
    const setTile = (spec, name, where = floorFor(spec), card = false) => {
      st.tile = { name, cm: tileOf(spec), pose: where, card };
      st.bands = {};
      st.laid = null;
      st.stamp = null;
    };
    /** HIS gesture changed the bands: what his last laying left goes, by his hand. */
    const unlay = () => {
      st.laid = null;
      st.stamp = null;
      st.formula = '';
    };

    // ── THE CARRY: the stack's tile (goal 1), a foam side's grip (goal 2) ──
    carry(ctx, sc, {
      piece: (id) => {
        if (st.phase === 'tiles' && id === 'stack')
          return {
            at: STACK,
            svg: (x, y) => tileSvg(stackTri(x, y), { colors: PAINT, r: 14, cls: 'jg-card is-carried' }),
          };
        if (st.phase === 'bands' && ['p', 'q', 'r'].includes(id)) {
          const at = foamSpot(id);
          return { at, svg: (x, y) => bandSvg(at, [x, y]) + gripSvg('', x, y, 16) };
        }
        return null;
      },
      targets: (id) =>
        id === 'stack'
          ? slots()
              .filter((s) => !st.filled[s.id])
              .map((s) => ({ c: s.c, id: s.id, turned: s.turned }))
          : RANK.map((v) => ({ c: gameSpot(v), id: v })),
      drop: (id, slot) => {
        ctx.touch?.();
        if (id === 'stack') return dropTile(slot);
        return dropBand(id, slot.id);
      },
      click: (id) => {
        if (st.phase !== 'tiles' || id !== 'stack') return;
        // a click lays the tile in the first free slot of its orientation (a mouse-only student)
        const s = slots().find((x) => !st.filled[x.id] && x.turned === st.turned);
        if (s) dropTile({ id: s.id, turned: s.turned });
      },
      radius: 70,
    });
    tap(ctx, sc, 'turn', () => {
      if (st.phase !== 'tiles') return;
      ctx.touch?.();
      st.turned = !st.turned;
      ctx.sfx.tap?.();
      paint();
    });

    let onFilled = null;
    const dropTile = (slot) => {
      if (st.filled[slot.id]) return false;
      if (slot.turned !== st.turned) {
        clearVerdict(ctx);
        ctx.sfx.bad();
        ctx.say(slot.turned ? T.middle : T.corner, 'bad');
        return false;
      }
      clearVerdict(ctx);
      st.filled[slot.id] = true;
      st.turned = false;
      ctx.sfx.good();
      paint();
      if (Object.keys(st.filled).length === 4) onFilled?.();
      return true;
    };
    const dropBand = (foam, game) => {
      for (const v of RANK) if (st.bands[v] === foam) delete st.bands[v];
      st.bands[game] = foam;
      clearVerdict(ctx);
      unlay();
      ctx.sfx.tap?.();
      paint();
      st.onBands?.();
      return true;
    };

    /** The products of HIS number by the game's sides, beside the sides they were banded to. */
    const products = (k) => RANK.map((v) => `$${f2(k)} \\times ${TILE[v]} = ${f2(k * TILE[v])}$`).join(' ');
    /** HIS number laid: the game tile × k drawn on the tile (in its plane), and the sentence of the first side that differs. */
    const lay = (k) => {
      const { cm, name } = st.tile;
      const laidCm = layByBands(cm, st.bands, k);
      st.laid = pose().tri(laidCm);
      st.formula = products(k);
      const fit = Object.values(laidCm).every((p) =>
        Object.values(cm).some((q) => Math.hypot(p[0] - q[0], p[1] - q[1]) < 0.05),
      );
      paint();
      if (fit) return null;
      const lens = ['p', 'q', 'r'].map((v) => sideLen(cm, v));
      const ranks = ranked(cm);
      for (const v of RANK) {
        const p = k * TILE[v];
        const len = sideLen(cm, st.bands[v]);
        if (same(p, len)) continue;
        if (isRanked(cm, st.bands)) {
          const i = ranks.findIndex((s) => s.v === st.bands[v]);
          return T.rankSide(k, TILE[v], p, RANK_NAME[i], name, len);
        }
        if (!lens.some((l) => same(l, p))) return T.noSide(k, TILE[v], p, name);
        return T.linked(k, TILE[v], p, len);
      }
      return T.noSide(k, TILE.J, k * TILE.J, name);
    };

    /**
     * THE LAYING CONSOLE: the question, « × ☐ », « Poser dessus », « aucun ». `judge(k)` / `none()` → true when it ends.
     * Bands are needed before a number is laid (`need`).
     */
    const layDock = ({ q, id, need = true, judge, none, ev }) => {
      const f = ctx.field('', '', id, { before: '$\\times$' });
      const go = ctx.button(T.layBtn, `${id}-go`, 'k2-btn--go');
      const no = ctx.button(T.noneBtn, `${id}-none`);
      const card = ask(ctx, q, !need ? T.predictSmall : RANK.every((g) => st.bands[g]) ? T.laySmall : T.bandHow);
      sh.setDock(card, f.node, go, no);
      // the how-to follows him: how to band while a side is free, then how to lay
      const small = card.querySelector('small');
      if (need && small)
        st.onBands = () => {
          if (RANK.every((g) => st.bands[g])) small.innerHTML = ctx.tex(T.laySmall);
        };
      f.focus();
      let tries = 0;
      let over = false;
      const end = (ok) => {
        over = true;
        f.lock(true);
        go.disabled = true;
        no.disabled = true;
        return ok;
      };
      const first = (v) => {
        tries += 1;
        if (tries === 1 && ev && v !== null) ctx.evidence(true, KEY, ev, v);
        return tries === 1;
      };
      go.onclick = () => {
        if (over) return;
        ctx.touch?.();
        const v = f.value();
        if (v === null || v <= 0) return refuse(ctx, f, KIT_SAY.typeNumber);
        if (need && !RANK.every((g) => st.bands[g])) return refuse(ctx, f, T.needBands);
        clearVerdict(ctx);
        const was = first(v);
        const r = judge(v, was);
        f.node.classList.toggle('is-no', r !== true);
        if (r === true) end(true);
        else if (r === 'next') end(false);
        else f.input.select();
      };
      no.onclick = () => {
        if (over) return;
        ctx.touch?.();
        clearVerdict(ctx);
        const was = first(null);
        const r = none(was);
        if (r === true || r === 'next') end(r === true);
      };
      ctx.on(f.input, 'keydown', (e) => e.key === 'Enter' && go.onclick());
      ctx.on(f.input, 'input', () => f.node.classList.remove('is-no'));
      return { field: f, go, no };
    };

    const goals = (k) =>
      sh.goals(
        [
          { text: T.goalTiles, done: k > 0 },
          { text: T.goalFoam, done: k > 1 },
        ],
        ctx.place.name,
      );

    // ── VIVRE 1: four tiles in the outline ──
    const live1 = (next) => {
      st.phase = 'tiles';
      paint();
      ctx.say(T.hello);
      ctx.afterVoice(() => {
        goals(0);
        ctx.say(T.aubry);
        sh.setDock(ask(ctx, T.tilesQ, T.tilesHow));
        onFilled = () => {
          onFilled = null;
          st.formula = '$6 + 6 = 2 \\times 6$ $8 + 8 = 2 \\times 8$ $9 + 9 = 2 \\times 9$';
          paint();
          goals(1);
          ctx.say(T.filled, 'good');
          ctx.afterVoice(() => {
            sh.setDock();
            next();
          }, 1200);
        };
      }, 300);
    };

    /** A foam tile judged: bands drawn by him, his number laid, or « aucun ». → `done()` when it ends. */
    const judgeTile = (spec, name, done) => {
      st.phase = 'bands';
      setTile(spec, name);
      st.formula = '';
      paint();
      ctx.say(T.bandQ(name));
      const k = coefficient(st.tile.cm);
      layDock({
        q: T.layQ(name),
        id: `ta-${name}`,
        ev: k ? Math.round(k * 100) / 100 : null,
        judge: (v, first) => {
          const bad = lay(v);
          if (bad === null) {
            st.stamp = { x: 640, y: 560, text: 'Même forme', ok: true };
            paint();
            ctx.sfx.good();
            if (first) ctx.learn.ok(KEY, 'apply');
            ctx.say(T.okA, 'good');
            ctx.afterVoice(done, 1200);
            return true;
          }
          ctx.sfx.bad();
          if (!isRanked(st.tile.cm, st.bands)) ctx.learn.miss('rang', {});
          ctx.say(bad, 'bad');
          return false;
        },
        none: (first) => {
          if (!k) {
            st.stamp = { x: 640, y: 560, text: 'Pas la même forme', ok: false };
            paint();
            ctx.sfx.good();
            if (first) ctx.learn.ok(KEY, 'decide');
            ctx.say(T.okC, 'good');
            ctx.afterVoice(done, 1200);
            return true;
          }
          ctx.sfx.bad();
          const full = RANK.every((g) => st.bands[g]);
          ctx.say(full && level(quotients(st.tile.cm, st.bands)) ? T.noneLevel : T.noneNotLevel, 'bad');
          return false;
        },
      });
    };

    // ── VIVRE 2: the foam tiles A and C ──
    const live2 = (next) => {
      st.phase = 'still';
      st.formula = '';
      st.lean = ['A', 'B', 'C'];
      st.extra = [{ name: 'Capucine', x: 880, y: 700 }];
      paintBands();
      ctx.say(T.foam);
      ctx.afterVoice(() => {
        ctx.say(T.capucine);
        ctx.afterVoice(() => {
          st.lean = ['B', 'C'];
          judgeTile({ base: S.A[2], left: S.A[1], right: S.A[0] }, 'A', () => {
            st.lean = ['A', 'B'];
            ctx.say(T.tileC);
            ctx.afterVoice(() => {
              judgeTile({ base: S.C[2], left: S.C[1], right: S.C[0] }, 'C', () => {
                goals(2);
                sh.setDock();
                st.phase = 'still';
                st.extra = [
                  { name: 'Capucine', x: 880, y: 700 },
                  { name: 'Mme Aubry', x: 780, y: 700 },
                ];
                paint();
                ctx.say(T.aubry1);
                ctx.afterVoice(() => {
                  ctx.say(T.aubry2);
                  ctx.afterVoice(next, 800);
                }, 400);
              });
            }, 300);
          });
        }, 300);
      }, 300);
    };

    // ── DIRE ──
    const dire = (next) => {
      sh.goals(null);
      st.extra = [];
      paint();
      ctx.say(T.dire);
      ctx.afterVoice(() => {
        askChoice(ctx, sh, { q: T.dire1Q, id: 'ta-dire1', list: S.dire1, key: KEY, form: 'explain' }, () => {
          st.lean = ['A', 'C'];
          setTile({ base: S.B[2], left: S.B[1], right: S.B[0] }, 'B');
          st.formula = '';
          st.phase = 'still';
          paint();
          ctx.say(T.tileB);
          ctx.afterVoice(() => {
            askChoice(ctx, sh, { q: T.dire2Q, id: 'ta-dire2', list: S.dire2, key: KEY, form: 'explain' }, () => {
              st.bands = rankBands(st.tile.cm);
              st.formula = `$${frac(S.B[0], 6)}$ $= ${frac(S.B[1], 8)}$ $= ${frac(S.B[2], 9)}$ $= ${texN(S.B[0] / 6)}$`;
              paint();
              ctx.say(T.direB, 'good');
              ctx.afterVoice(next, 900);
            });
          }, 300);
        });
      }, 300);
    };

    // ── PRÉVOIR: the eye, then his number (or « aucun »), run; a new tile after each ──
    const predict = (next) => {
      sh.setDock();
      let i = 0;
      const deal = () => {
        if (i >= S.predict.length) {
          next();
          return;
        }
        const sides = S.predict[i];
        const turn = i % 3;
        const spec = [
          { base: sides[2], left: sides[0], right: sides[1] },
          { base: sides[1], left: sides[2], right: sides[0] },
          { base: sides[2], left: sides[1], right: sides[0] },
        ][turn];
        const name = ['D', 'E', 'F'][i];
        const id = `ta-pred-${i}`;
        st.phase = 'still';
        setTile(spec, name);
        st.formula = '';
        paint();
        const k = coefficient(st.tile.cm);
        const nextCase = () => {
          i += 1;
          deal();
        };
        let q = null;
        const after = (ok) => {
          if (!ok) {
            ctx.later(() => q.go.replaceWith(nextButton(ctx, T.nextBtn, id, nextCase)), 0);
            return;
          }
          ctx.afterVoice(() => {
            askChoice(
              ctx,
              sh,
              { q: T.whyQ, id: `${id}-why`, list: k ? S.whySame : S.whyNone, key: KEY, form: 'explain' },
              () => ctx.afterVoice(nextCase, 600),
            );
          }, 800);
        };
        askEstimate(
          ctx,
          sh,
          {
            q: T.eyeQ,
            choices: [
              ['oui', T.eyeYes],
              ['non', T.eyeNo],
            ],
            id: `${id}-eye`,
          },
          () => {
            st.bands = rankBands(st.tile.cm);
            paint();
            q = layDock({
              q: T.predictQ,
              id,
              need: false,
              ev: k ? Math.round(k * 100) / 100 : null,
              judge: (v, first) => {
                const bad = lay(v);
                if (bad === null) {
                  if (first) ctx.learn.ok(KEY, 'predict');
                  ctx.sfx.good();
                  ctx.say(T.predOk, 'good');
                  after(true);
                  return true;
                }
                ctx.sfx.bad();
                ctx.say(!k ? T.predMiss(v) : v < k ? T.predShort(v) : T.predLong(v), 'bad');
                after(false);
                return 'next';
              },
              none: (first) => {
                if (!k) {
                  if (first) ctx.learn.ok(KEY, 'predict');
                  ctx.sfx.good();
                  ctx.say(T.predOkNone, 'good');
                  after(true);
                  return true;
                }
                ctx.sfx.bad();
                ctx.say(T.predNoneLevel, 'bad');
                after(false);
                return 'next';
              },
            });
          },
        );
      };
      ctx.say(T.predict);
      ctx.afterVoice(deal, 300);
    };

    // ── VARIER 1: Ilyes's travel tile, typed ──
    const travel = (next) => {
      sh.setDock();
      st.phase = 'still';
      st.tile = null;
      st.bands = {};
      unlay();
      st.extra = [{ name: 'Ilyes', x: 880, y: 700 }];
      paint();
      ctx.say(T.travel);
      ctx.afterVoice(() => {
        const a = ctx.field(T.sideOne, 'cm', 'ta-travel-a', {});
        const b = ctx.field(T.sideTwo, 'cm', 'ta-travel-b', {});
        const go = ctx.button(T.travelBtn, 'ta-travel-go', 'k2-btn--go');
        sh.setDock(ask(ctx, T.travelQ, T.travelSmall), a.node, b.node, go);
        a.focus();
        let tries = 0;
        go.onclick = () => {
          if (go.disabled) return;
          ctx.touch?.();
          const x = a.value();
          const y = b.value();
          if (x === null) return refuse(ctx, a, KIT_SAY.typeNumber);
          if (y === null) return refuse(ctx, b, KIT_SAY.typeNumber);
          clearVerdict(ctx);
          tries += 1;
          if (tries === 1) ctx.evidence(true, KEY, 3, Math.min(x, y));
          if (!closes(S.travel, x, y)) {
            st.tile = null;
            unlay();
            paint();
            ctx.sfx.bad();
            ctx.say(T.notClose, 'bad');
            return;
          }
          setTile({ base: S.travel, left: Math.max(x, y), right: Math.min(x, y) }, 'voyage', LOW_TABLE, true);
          st.bands = rankBands(st.tile.cm);
          const k = S.travel / TILE.B;
          const bad = lay(k);
          if (bad === null) {
            go.disabled = true;
            a.lock(true);
            b.lock(true);
            ctx.sfx.good();
            if (tries === 1) ctx.learn.ok(KEY, 'apply');
            ctx.say(T.travelOk, 'good');
            ctx.afterVoice(next, 1200);
            return;
          }
          ctx.sfx.bad();
          const r = [x, y, S.travel].sort((m, n) => m - n);
          if (same(r[1] - r[0], TILE.R - TILE.J) || same(r[2] - r[1], TILE.B - TILE.R)) ctx.learn.miss('somme', {});
          ctx.say(T.travelMiss, 'bad');
        };
      }, 300);
    };

    // ── VARIER 2: Capucine's « + 1,5 cm », judged then banded on the table ──
    const capucine = (next) => {
      sh.setDock();
      st.extra = [{ name: 'Capucine', x: 880, y: 700 }];
      const [s1, s2, s3] = S.capucine;
      setTile({ base: s3, left: s2, right: s1 }, 'Capucine', LOW_TABLE, true);
      st.phase = 'still';
      st.formula = '';
      paint();
      ctx.say(T.capucineTile);
      ctx.afterVoice(() => {
        askChoice(ctx, sh, { q: T.capQ, id: 'ta-cap', list: S.capucineSays, key: KEY, form: 'decide' }, () => {
          st.phase = 'bands';
          paint();
          ctx.say(T.capBand);
          sh.setDock(ask(ctx, T.capBand, ''));
          st.onBands = () => {
            if (!RANK.every((g) => st.bands[g])) return;
            if (!isRanked(st.tile.cm, st.bands)) {
              ctx.say(T.capBand, 'bad');
              return;
            }
            st.onBands = null;
            st.phase = 'still';
            lay(s1 / TILE.J);
            st.formula = `$${frac(s1, 6)} = 1{,}25$ $${frac(s2, 8)} \\approx 1{,}19$ $${frac(s3, 9)} \\approx 1{,}17$`;
            paint();
            ctx.say(T.capOk, 'good');
            ctx.afterVoice(next, 1200);
          };
        });
      }, 300);
    };

    // ── VARIER 3: Gaspard's bands by position ──
    const gaspard = (next) => {
      sh.setDock();
      st.extra = [{ name: 'Gaspard', x: 880, y: 700 }];
      setTile({ base: S.A[2], left: S.A[1], right: S.A[0] }, 'A');
      // by their place on the drawing: the bottom with the bottom, the right with the right, the left with the left
      st.bands = { J: 'r', R: 'p', B: 'q' };
      st.phase = 'still';
      st.formula = `$99 \\div 6 = 16{,}5$ $66 \\div 8 = 8{,}25$ $88 \\div 9 \\approx 9{,}78$`;
      paint();
      ctx.say(T.gaspard);
      ctx.afterVoice(() => {
        askChoice(ctx, sh, { q: T.gaspardQ, id: 'ta-gaspard', list: S.gaspardSays, key: KEY, form: 'explain' }, () => {
          st.phase = 'bands';
          st.formula = '';
          paint();
          ctx.say(T.gaspardFix);
          sh.setDock(ask(ctx, T.gaspardFix, ''));
          st.onBands = () => {
            if (!RANK.every((g) => st.bands[g]) || !isRanked(st.tile.cm, st.bands)) return;
            st.onBands = null;
            st.phase = 'still';
            st.formula = `$${frac(66, 6)}$ $= ${frac(88, 8)}$ $= ${frac(99, 9)}$ $= 11$`;
            paint();
            ctx.say(T.gaspardOk, 'good');
            ctx.afterVoice(next, 1200);
          };
        });
      }, 300);
    };

    // ── ÉCRIRE ──
    const ecrire = () => {
      sh.setDock();
      st.extra = [{ name: 'Capucine', x: 880, y: 700 }];
      st.tile = null;
      unlay();
      paint();
      ctx.say(T.copy);
      ctx.copyAfterVoice(sh.view, S.copy, (first) => {
        if (first) ctx.learn.ok(KEY, 'write');
        ctx.windowOf(KEY, () => ctx.finish());
      });
    };

    paint();
    beats([live1, live2, dire, predict, travel, capucine, gaspard, ecrire]).start();
  },
};
