/**
 * « Le jeu géant » — place 2, « La découpe » (P2 + P3 vertices, `K.angles`; the unknown: the ANGLE). The fablab's
 * hot-wire table seen from above: a pale foam plate, a steel rail at its bottom edge (4 px per cm, its ruler), two angle
 * guides on it — each a protractor with an ARM he turns by its tip (or types; the arc reads the interior angle between
 * the rail and the arm) —, the left one fixed at 0, the right one slid along the rail (or the base typed); « Couper »
 * runs the wire along the two arms. On the shelf, top left, the model of the game's extension (10 px per cm, its own
 * frame): corners green 46°, violet 76°, orange 58° — its base 12 cm.
 * VIVRE 1: the model laid on each guide, each arm turned onto its side; three bases cut (60, 84, his own) — the model
 * enlarged covers each, the third corner reads 58° every time; colour stickers laid on the corners of the cut tiles,
 * turned. VIVRE 2: the three corners of the 84 cm tile snipped and laid on the rail's half-disc (they fill it); the
 * chipped model's third corner typed. DIRE (two choices), PRÉVOIR (two tiles by two angles each: the eye, then the two
 * third angles typed; cut, the smaller laid enlarged on the larger), VARIER (a right angle at the top, the trap « un angle
 * droit chacune », Gaspard's forgotten third angles), ÉCRIRE (a brevet copy), the window.
 */
import { KIT_SAY } from '../../kit2d/feedback';
import {
  CORNER,
  CORNER_NAME,
  INK,
  W,
  angleAt,
  centroid,
  cornerOnDisc,
  fablabSvg,
  frameSvg,
  fromAngles,
  gripSvg,
  halfDiscSvg,
  leanSvg,
  mapTri,
  plane,
  planeOn,
  readingSvg,
  rulerSvg,
  simMap,
  tileSvg,
  who,
  zeroSvg,
} from '../field';
import { ask, askChoice, askEstimate, beats, carry, clearVerdict, nextButton, refuse, scene, tap } from './common';

/** The rail: the left pivot at (RX ; RY), 4 px per cm. */
const RX = 130;
const RY = 640;
const PX = 4;
/** The half-disc mark of the rail, for the snipped corners. */
const DISC = { x: 770, y: 640, r: 100 };
/** The shelf: the model at 10 px per cm. */
const SHELF = { x: 30, y: 70, w: 280, h: 170 };
const MODEL_AT = [80, 220];
const COLORS = { V: CORNER.V, P: CORNER.P, O: CORNER.O };
const ARM = 300;
const TIP = 170;
const round = Math.round;

/** A tile from its base and its two base angles: green corner V on the left, violet P on the right, orange O on top. */
const cutOf = (base, a, b) => fromAngles(base, a, b, ['V', 'P', 'O']);
/** The interior angle of the arm at a pivot (left: from the rail towards the right; right: towards the left). */
const armDir = (side, a) => {
  const r = (a * Math.PI) / 180;
  return side === 'left' ? [Math.cos(r), -Math.sin(r)] : [-Math.cos(r), -Math.sin(r)];
};
/** The angles of a tile, sorted, with its corners. */
const anglesOf = (t) =>
  Object.keys(t)
    .map((v) => ({ v, a: angleAt(t, v) }))
    .sort((x, y) => x.a - y.a);
/** The SMALLER tile laid on the larger, corner of the smallest angle on corner of the smallest angle… (cm). */
function layAngles(small, large) {
  const s = anglesOf(small);
  const l = anglesOf(large);
  const f = simMap(small[s[0].v], small[s[1].v], large[l[0].v], large[l[1].v]);
  let laid = mapTri(small, f);
  // turned over when its third corner falls on the other side
  const third = laid[s[2].v];
  const want = large[l[2].v];
  const side = (p) =>
    (large[l[1].v][0] - large[l[0].v][0]) * (p[1] - large[l[0].v][1]) -
    (large[l[1].v][1] - large[l[0].v][1]) * (p[0] - large[l[0].v][0]);
  if (side(third) * side(want) < 0)
    laid = mapTri(small, simMap(small[s[0].v], small[s[1].v], large[l[0].v], large[l[1].v], { reflect: true }));
  return laid;
}
const fits = (laid, t, tol = 0.6) =>
  Object.values(laid).every((p) => Object.values(t).some((q) => Math.hypot(p[0] - q[0], p[1] - q[1]) < tol));

export default {
  enter(ctx) {
    const T = ctx.story.talk.decoupe;
    const S = ctx.place.set;
    const KEY = ctx.place.key;
    const sc = scene(ctx, { id: ctx.place.id, art: fablabSvg() });
    const { sh } = sc;
    const [MA, MB] = S.model;
    const MODEL = cutOf(S.modelBase, MA, MB);
    const MODEL_POSE = plane(MODEL_AT[0], MODEL_AT[1], 10);

    const st = {
      guides: false, // the two guides and the rail are on the plate
      left: 90,
      right: 90,
      base: 40,
      live: null, // 'left' | 'right' | 'base' | null: which handle answers
      modelOn: null, // the guide the model lies on
      cut: null, // { tri (scene), base, a, b, reading }
      laid: null, // the world's enlarged model laid on the cut tile (scene)
      shown: [], // tiles on the plate, outside the rail: [{ tri, colors, labels, cls }]
      stickers: null, // { tri, stuck: {} } the tile the stickers go on
      snips: null, // { tile, left: [...], disc: [{ v, from, a }] }
      lean: [],
      extra: [],
      shelf: 'model', // 'model' | 'chipped' | 'none'
      chip: null, // his angle on the disc, or the right one
      free: null, // the base of his choice
      formula: '',
      square: null,
    };
    const pivot = (side) => (side === 'left' ? [RX, RY] : [RX + st.base * PX, RY]);
    const tipOf = (side) => {
      const d = armDir(side, st[side]);
      const p = pivot(side);
      return [p[0] + d[0] * TIP, p[1] + d[1] * TIP];
    };
    // what the walk reads (apps/web/e2e/giant-game.mjs)
    sh.view.jgState = () => ({
      left: st.left,
      right: st.right,
      base: st.base,
      live: st.live,
      modelOn: st.modelOn,
      cut: st.cut ? { base: st.cut.base, a: st.cut.a, b: st.cut.b } : null,
      tips: { left: tipOf('left'), right: tipOf('right') },
      pivots: { left: pivot('left'), right: pivot('right') },
      model: centroid(MODEL_POSE.tri(MODEL)),
      stickers: st.stickers
        ? {
            stuck: { ...st.stickers.stuck },
            corners: st.stickers.tri,
            angles: Object.fromEntries(
              Object.keys(st.stickers.tri).map((v) => [v, round(angleAt(st.stickers.tri, v))]),
            ),
            pads: PADS,
          }
        : null,
      snips: st.snips
        ? {
            left: [...st.snips.left],
            cut: [...st.snips.cut],
            disc: st.snips.disc.map((d) => d.v),
            corners: st.snips.tri,
          }
        : null,
      disc: [DISC.x, DISC.y],
      formula: st.formula,
    });

    // ── painting ──
    const guideSvg = (side) => {
      const p = pivot(side);
      const d = armDir(side, st[side]);
      const end = [p[0] + d[0] * ARM, p[1] + d[1] * ARM];
      const live = st.live === side;
      return `<g class="jg-guide${live ? ' is-live' : ''}">
        <path d="M${p[0] - 44} ${p[1]}A44 44 0 0 1 ${p[0] + 44} ${p[1]}Z" class="jg-protractor"/>
        <path d="M${p[0]} ${p[1]}L${end[0]} ${end[1]}" class="jg-arm"/>
        ${readingSvg(p, [p[0] + (side === 'left' ? 60 : -60), p[1]], [p[0] + d[0] * 60, p[1] + d[1] * 60], st[side], 30)}
      </g>`;
    };
    const paint = () => {
      let things = frameSvg(SHELF.x, SHELF.y, SHELF.w, SHELF.h, {
        title: st.shelf === 'chipped' ? 'L’ancien modèle' : 'Le modèle',
        ruler: { x: 200, y: 232, s: 10, cm: 5, label: '5 cm' },
      });
      if (st.shelf === 'model') {
        const m = MODEL_POSE.tri(MODEL);
        things += tileSvg(m, { colors: COLORS, cls: 'jg-card', r: 16 });
      }
      if (st.shelf === 'chipped') things += chippedSvg();
      things += st.lean.map((l, i) => leanSvg(735 + i * 75, 66, l)).join('');
      if (st.guides) {
        things += `<path d="M${RX - 30} ${RY}H${RX + 104 * PX}" class="jg-rail"/>`;
        things += rulerSvg(RX, RY + 26, PX, 100, '100 cm');
      }
      for (const s of st.shown) {
        things += tileSvg(s.tri, { colors: s.colors ?? null, cls: s.cls ?? 'jg-foam' });
        for (const l of s.labels ?? []) things += l;
      }
      if (st.cut) {
        things += tileSvg(st.cut.tri, { colors: st.cut.colors ?? null, cls: 'jg-foam is-cut' });
        if (st.cut.reading) things += st.cut.reading;
      }
      if (st.snips || st.chip !== null) things += halfDiscSvg(DISC.x, DISC.y, DISC.r);
      things += st.extra.map((p) => who(p.name, p.x, p.y, 0.62)).join('');
      things += zeroSvg(46, 706, 0.85);
      sc.set('things', things);
      let pieces = '';
      if (st.guides) {
        pieces += guideSvg('left') + guideSvg('right');
        if (st.live === 'left' || st.live === 'right')
          pieces += gripSvg(`data-jg-handle="${st.live}"`, ...tipOf(st.live), 22);
        if (st.live === 'base') pieces += gripSvg('data-jg-handle="base"', ...pivot('right'), 24, '⇔');
      }
      if (st.modelOn === 'wait-left' || st.modelOn === 'wait-right')
        pieces += `<g data-jg-piece="model">${tileSvg(MODEL_POSE.tri(MODEL), { colors: COLORS, cls: 'jg-card is-live' })}</g>`;
      if (st.stickers) pieces += stickersSvg();
      if (st.snips) pieces += snipsSvg();
      sc.set('pieces', pieces);
      let front = '';
      if (st.laid) front += tileSvg(st.laid, { cls: 'jg-laid' });
      if (st.square) front += st.square;
      if (st.chip !== null) front += chipSvg();
      sc.set('front', front);
      sc.plate('formula', st.formula, W / 2, 30, 'jg-formula');
    };

    // ── the stickers ──
    const PADS = { V: [850, 230], P: [850, 320], O: [850, 410] };
    const stickersSvg = () => {
      const s = st.stickers;
      let out = tileSvg(s.tri, {
        colors: Object.fromEntries(Object.entries(s.stuck).map(([c, m]) => [c, COLORS[m]])),
        cls: 'jg-foam',
      });
      for (const m of ['V', 'P', 'O'])
        if (!Object.values(s.stuck).includes(m))
          out += `<g data-jg-piece="sticker-${m}"><circle cx="${PADS[m][0]}" cy="${PADS[m][1]}" r="24" fill="${COLORS[m]}" class="jg-sticker"/></g>`;
      return out;
    };

    // ── the snipped corners ──
    const SNIP_K = 1 / 3;
    const snipTri = (tri, v) => {
      const o = tri[v];
      return Object.fromEntries(
        Object.entries(tri).map(([k, p]) => [
          k,
          k === v ? p : [o[0] + (p[0] - o[0]) * SNIP_K, o[1] + (p[1] - o[1]) * SNIP_K],
        ]),
      );
    };
    const snipsSvg = () => {
      const s = st.snips;
      let out = '';
      // the tile, its corners not yet snipped tappable
      const t = s.tri;
      out += tileSvg(t, {
        cls: 'jg-foam',
        colors: Object.fromEntries(
          Object.keys(t)
            .filter((v) => !s.cut.includes(v))
            .map((v) => [v, COLORS[v]]),
        ),
      });
      // a ring round each corner still whole: its colour stays seen
      for (const v of Object.keys(t))
        if (!s.cut.includes(v))
          out += `<g class="jg-grip jg-grip--ring" data-jg-corner="${v}" transform="translate(${t[v][0]} ${t[v][1]})"><circle r="30" class="jg-hit"/><circle r="22" class="jg-ring"/></g>`;
      for (const v of s.left) {
        const p = snipTri(t, v);
        out += `<g data-jg-piece="snip-${v}">${tileSvg(p, { colors: { [v]: COLORS[v] }, cls: 'jg-card', r: 22 })}<circle cx="${centroid(p)[0]}" cy="${centroid(p)[1]}" r="24" class="jg-hit"/></g>`;
      }
      let from = 0;
      for (const d of s.disc) {
        out += cornerOnDisc(DISC.x, DISC.y, from, d.a, COLORS[d.v], 92).svg;
        from += d.a;
      }
      return out;
    };

    // ── the chipped model and his angle on the disc ──
    const CHIP = cutOf(S.modelBase, S.chipped[0], S.chipped[1]);
    const chippedSvg = () => {
      const t = MODEL_POSE.tri(CHIP);
      const cut = snipTri(t, 'O');
      // the tile without its top: V, P, then the two cut points
      const pts = [t.V, t.P, cut.P, cut.V].map((p) => p.join(',')).join(' ');
      let out = `<g class="jg-tile jg-card"><polygon points="${pts}"/></g>`;
      out += readingSvg(t.V, t.P, t.O, S.chipped[0], 22) + readingSvg(t.P, t.V, t.O, S.chipped[1], 22);
      if (st.chip === 180 - S.chipped[0] - S.chipped[1]) out += tileSvg(t, { cls: 'jg-laid' });
      return out;
    };
    const chipSvg = () => {
      const [a, b] = S.chipped;
      let out = cornerOnDisc(DISC.x, DISC.y, 0, a, CORNER.V, 92).svg;
      out += cornerOnDisc(DISC.x, DISC.y, a, b, CORNER.P, 92).svg;
      out += cornerOnDisc(DISC.x, DISC.y, a + b, Math.min(st.chip, 200), '#0f8b8d', 92, { cls: 'jg-piece jg-his' }).svg;
      return out;
    };

    // ── the hand: the model carried onto a guide, a sticker onto a corner, a snipped corner onto the disc ──
    carry(ctx, sc, {
      piece: (id) => {
        if (id === 'model' && (st.modelOn === 'wait-left' || st.modelOn === 'wait-right')) {
          const at = centroid(MODEL_POSE.tri(MODEL));
          return {
            at,
            svg: (x, y) =>
              tileSvg(MODEL_POSE.tri(MODEL), {
                colors: COLORS,
                cls: 'jg-card is-carried',
                attrs: `transform="translate(${x - at[0]} ${y - at[1]})"`,
              }),
          };
        }
        if (id.startsWith('sticker-') && st.stickers) {
          const m = id.slice(8);
          const at = PADS[m];
          return { at, svg: (x, y) => `<circle cx="${x}" cy="${y}" r="24" fill="${COLORS[m]}" class="jg-sticker"/>` };
        }
        if (id.startsWith('snip-') && st.snips) {
          const v = id.slice(5);
          const p = snipTri(st.snips.tri, v);
          const at = centroid(p);
          return {
            at,
            svg: (x, y) =>
              tileSvg(
                mapTri(p, (q) => [q[0] + x - at[0], q[1] + y - at[1]]),
                { colors: { [v]: COLORS[v] }, cls: 'jg-card is-carried', r: 22 },
              ),
          };
        }
        return null;
      },
      targets: (id) => {
        if (id === 'model') return [{ c: pivot(st.modelOn === 'wait-left' ? 'left' : 'right') }];
        if (id.startsWith('sticker-'))
          return Object.keys(st.stickers.tri)
            .filter((v) => !st.stickers.stuck[v])
            .map((v) => ({ c: st.stickers.tri[v], v }));
        return [{ c: [DISC.x, DISC.y - 30] }];
      },
      drop: (id, slot) => {
        ctx.touch?.();
        if (id === 'model') return modelDown();
        if (id.startsWith('sticker-')) return stick(id.slice(8), slot.v);
        return snipDown(id.slice(5));
      },
      click: (id) => {
        ctx.touch?.();
        if (id === 'model') modelDown();
        else if (id.startsWith('snip-')) snipDown(id.slice(5));
      },
      radius: 80,
    });

    let onModel = null;
    const modelDown = () => {
      const side = st.modelOn === 'wait-left' ? 'left' : 'right';
      st.modelOn = side;
      ctx.sfx.good();
      paint();
      onModel?.(side);
      return true;
    };
    let onStuck = null;
    const stick = (m, v) => {
      const s = st.stickers;
      const want = m === 'V' ? MA : m === 'P' ? MB : 180 - MA - MB;
      const has = angleAt(s.tri, v);
      if (Math.abs(has - want) > 0.5) {
        clearVerdict(ctx);
        ctx.sfx.bad();
        ctx.say(want < has ? T.closed(CORNER_NAME[m]) : T.open(CORNER_NAME[m]), 'bad');
        if (Object.keys(s.stuck).length === 0) ctx.learn.miss('sommet', {});
        return false;
      }
      clearVerdict(ctx);
      s.stuck[v] = m;
      ctx.sfx.good();
      paint();
      if (Object.keys(s.stuck).length === 3) onStuck?.();
      return true;
    };
    let onDisc = null;
    const snipDown = (v) => {
      const s = st.snips;
      if (!s.left.includes(v)) return false;
      s.left = s.left.filter((x) => x !== v);
      s.disc.push({ v, a: angleAt(s.tri, v) });
      ctx.sfx.good();
      paint();
      if (s.disc.length === 3) onDisc?.();
      return true;
    };
    tap(ctx, sc, 'corner', (v) => {
      const s = st.snips;
      if (!s || s.cut.includes(v)) return;
      ctx.touch?.();
      s.cut.push(v);
      s.left.push(v);
      ctx.sfx.tap?.();
      paint();
    });

    // ── the handles: an arm turned by its tip, the right guide slid along the rail ──
    let drag = null;
    let onHandle = null;
    const setAngle = (side, a) => {
      st[side] = Math.max(10, Math.min(160, round(a)));
    };
    ctx.on(sh.svg, 'pointerdown', (e) => {
      const g = e.target.closest?.('[data-jg-handle]');
      if (!g || !st.live || g.dataset.jgHandle !== st.live) return;
      drag = st.live;
      sh.svg.setPointerCapture?.(e.pointerId);
      e.preventDefault();
      ctx.touch?.();
    });
    ctx.on(sh.svg, 'pointermove', (e) => {
      if (!drag) return;
      const at = sh.toSvg(e);
      clearVerdict(ctx);
      if (drag === 'base') {
        st.base = Math.max(10, Math.min(104, round((at[0] - RX) / PX)));
      } else {
        const p = pivot(drag);
        const dx = drag === 'left' ? at[0] - p[0] : p[0] - at[0];
        setAngle(drag, (Math.atan2(p[1] - at[1], dx) * 180) / Math.PI);
      }
      onHandle?.(drag);
      paint();
    });
    const up = () => {
      if (!drag) return;
      const d = drag;
      drag = null;
      onHandle?.(d, true);
    };
    ctx.on(sh.svg, 'pointerup', up);
    ctx.on(sh.svg, 'pointercancel', up);

    /** THE WIRE: the tile of base `base` and angles a (left), b (right), on the rail; null when the arms never meet. */
    const cut = (base, a, b, { colors = null } = {}) => {
      const t = cutOf(base, a, b);
      if (!t) {
        st.cut = null;
        return null;
      }
      const tri = mapTri(t, (p) => [RX + p[0] * PX, RY - p[1] * PX]);
      st.cut = { tri, base, a, b, colors };
      ctx.sfx.tap?.();
      return st.cut;
    };
    /** The model, enlarged, laid on the cut tile (its corners on the same colours); the third corner read. */
    const layModel = () => {
      const t = st.cut.tri;
      const f = simMap(MODEL.V, MODEL.P, t.V, t.P, { reflect: true });
      st.laid = mapTri(MODEL, f);
      st.cut.reading = readingSvg(t.O, t.V, t.P, round(angleAt(t, 'O')), 26);
    };

    /** A typed value in the console that also moves a handle: field + button, judged by `judge(v)` → true when it ends. */
    const typedDock = ({ q, small = '', id, label, unit, btn = 'Valider ✓', judge, onType }) => {
      const f = ctx.field(label, unit, id, {});
      const go = ctx.button(btn, `${id}-go`, 'k2-btn--go');
      sh.setDock(ask(ctx, q, small), f.node, go);
      f.focus();
      let over = false;
      go.onclick = () => {
        if (over) return;
        ctx.touch?.();
        const v = f.value();
        if (v === null) return refuse(ctx, f, KIT_SAY.typeNumber);
        clearVerdict(ctx);
        const r = judge(v);
        f.node.classList.toggle('is-no', r !== true);
        if (r === true) {
          over = true;
          f.lock(true);
          go.disabled = true;
        } else f.input.select();
      };
      ctx.on(f.input, 'keydown', (e) => e.key === 'Enter' && go.onclick());
      ctx.on(f.input, 'input', () => {
        f.node.classList.remove('is-no');
        const v = f.value();
        if (v !== null) onType?.(v);
      });
      return f;
    };

    const goals = (k) =>
      sh.goals(
        [
          { text: T.goalSet, done: k > 0 },
          { text: T.goalThird, done: k > 1 },
        ],
        ctx.place.name,
      );

    // ── VIVRE 1a: the model on each guide, each arm on its side ──
    const setGuide = (side, want, next) => {
      st.modelOn = `wait-${side}`;
      st.live = null;
      paint();
      sh.setDock(ask(ctx, T.modelQ(side === 'left' ? 'vert' : 'violet'), T.modelHow));
      onModel = () => {
        onModel = null;
        st.live = side;
        paint();
        const f = typedDock({
          q: T.modelQ(side === 'left' ? 'vert' : 'violet'),
          small: T.modelHow,
          id: `de-arm-${side}`,
          label: T.armLabel,
          unit: '°',
          onType: (v) => {
            setAngle(side, v);
            paint();
          },
          judge: (v) => {
            setAngle(side, v);
            paint();
            return done();
          },
        });
        const done = () => {
          if (st[side] !== want) {
            ctx.sfx.bad();
            ctx.say(T.armOff(st[side]), 'bad');
            return false;
          }
          st.live = null;
          st.modelOn = null;
          onHandle = null;
          f.lock(true);
          ctx.sfx.good();
          paint();
          ctx.say(T.armSet(want), 'good');
          ctx.afterVoice(next, 600);
          return true;
        };
        onHandle = (s, released) => {
          f.input.value = String(st[side]);
          f.node.classList.add('has-value');
          if (released && st[side] === want) {
            onHandle = null;
            done();
          }
        };
      };
    };
    const live1 = (next) => {
      st.guides = true;
      st.left = 90;
      st.right = 90;
      st.base = 40;
      paint();
      ctx.say(T.hello);
      ctx.afterVoice(() => {
        goals(0);
        ctx.say(T.aubry);
        ctx.afterVoice(() => setGuide('left', MA, () => setGuide('right', MB, next)), 200);
      }, 300);
    };

    /** A base slid or typed, then « Couper »: the model × k covers, the third corner read. */
    const cutAt = (want, intro, ok, offSay, id, next) => {
      st.cut = null;
      st.laid = null;
      st.live = 'base';
      paint();
      if (intro) ctx.say(intro);
      const f = typedDock({
        q: want ? T.baseQ.replace('60', String(want)) : T.freeQ,
        small: T.baseHow,
        id,
        label: T.baseLabel,
        unit: 'cm',
        btn: T.cutBtn,
        onType: (v) => {
          if (v >= 10 && v <= 104) st.base = round(v);
          st.cut = null;
          st.laid = null;
          paint();
        },
        judge: (v) => {
          if (want ? v !== want : v < S.free[0] || v > S.free[1]) {
            ctx.sfx.bad();
            ctx.say(want ? offSay(v) : T.freeOff, 'bad');
            return false;
          }
          st.base = v;
          st.live = null;
          cut(v, st.left, st.right);
          layModel();
          ctx.sfx.good();
          paint();
          ctx.say(ok, 'good');
          ctx.afterVoice(() => {
            st.lean = [...st.lean, `${v} cm`];
            st.cut = null;
            st.laid = null;
            paint();
            next(v);
          }, 1400);
          return true;
        },
      });
      onHandle = () => {
        f.input.value = String(st.base);
        f.node.classList.add('has-value');
        st.cut = null;
        st.laid = null;
      };
    };
    const bases = (next) => {
      cutAt(S.bases[0], '', T.cut60, T.baseOff, 'de-base60', () => {
        st.extra = [{ name: 'Ilyes', x: 880, y: 700 }];
        cutAt(S.bases[1], T.ilyes, T.cut84, T.baseOff84, 'de-base84', () => {
          cutAt(0, '', T.cutFree, T.baseOff, 'de-free', (v) => {
            st.free = v;
            st.formula = `$${MA}^\\circ$ et $${MB}^\\circ$ : la forme est fixée`;
            paint();
            next();
          });
        });
      });
    };

    // ── VIVRE 1b: the stickers on three cut tiles, each turned another way ──
    const stickers = (next) => {
      sh.setDock();
      st.guides = false;
      st.extra = [];
      const turns = [
        { base: S.bases[0], a: 'P', b: 'O', x: 330, y: 560 },
        { base: S.bases[1], a: 'O', b: 'V', x: 300, y: 600 },
        { base: st.free ?? 50, a: 'V', b: 'P', x: 340, y: 300, below: true },
      ];
      let i = 0;
      const deal = () => {
        if (i >= turns.length) {
          st.stickers = null;
          paint();
          ctx.say(T.aubrySame, 'good');
          goals(1);
          ctx.afterVoice(next, 900);
          return;
        }
        const t = turns[i];
        const tile = cutOf(t.base, MA, MB);
        // never wider than the plate: 336 px for the longest of 84 cm
        const s = Math.min(
          PX,
          380 /
            Math.max(
              ...Object.values(tile).flatMap((p) =>
                Object.values(tile).map((q) => Math.hypot(p[0] - q[0], p[1] - q[1])),
              ),
            ),
        );
        const pose = planeOn(tile, t.a, t.b, t.x, t.y, s, { below: Boolean(t.below) });
        st.stickers = { tri: pose.tri(tile), stuck: {} };
        paint();
        onStuck = () => {
          onStuck = null;
          ctx.say(T.stuck, 'good');
          i += 1;
          ctx.afterVoice(deal, 700);
        };
      };
      st.formula = '';
      paint();
      ctx.say(T.stickers);
      sh.setDock(ask(ctx, T.stickQ, T.stickHow));
      ctx.afterVoice(deal, 200);
    };

    // ── VIVRE 2: the three corners of the 84 cm tile on the half-disc; the chipped model ──
    const tear = (next) => {
      sh.setDock();
      const t = cutOf(S.bases[1], MA, MB);
      const tri = mapTri(t, (p) => [100 + p[0] * PX, 600 - p[1] * PX]);
      st.extra = [{ name: 'M. Tessier', x: 900, y: 700 }];
      paint();
      ctx.say(T.tessier);
      ctx.afterVoice(() => {
        st.snips = { tri, cut: [], left: [], disc: [] };
        paint();
        sh.setDock(ask(ctx, T.tearQ, T.tearHow));
        onDisc = () => {
          onDisc = null;
          st.formula = `$${MA}^\\circ + ${MB}^\\circ + ${180 - MA - MB}^\\circ$ $= 180^\\circ$`;
          paint();
          ctx.say(T.filledDisc, 'good');
          ctx.afterVoice(() => {
            ctx.say(T.callback);
            ctx.afterVoice(next, 600);
          }, 600);
        };
      }, 300);
    };
    const chipped = (next) => {
      sh.setDock();
      st.snips = null;
      st.shelf = 'chipped';
      st.extra = [{ name: 'Mme Aubry', x: 900, y: 700 }];
      st.formula = '';
      paint();
      ctx.say(T.chipped);
      const right = 180 - S.chipped[0] - S.chipped[1];
      ctx.afterVoice(() => {
        let tries = 0;
        typedDock({
          q: T.chippedQ,
          small: T.degSmall,
          id: 'de-chip',
          label: '',
          unit: '°',
          judge: (v) => {
            tries += 1;
            if (tries === 1) ctx.evidence(true, KEY, right, v);
            st.chip = v;
            paint();
            if (v === right) {
              ctx.sfx.good();
              if (tries === 1) ctx.learn.ok(KEY, 'apply');
              ctx.say(T.chipOk, 'good');
              goals(2);
              ctx.afterVoice(() => {
                st.chip = null;
                st.shelf = 'model';
                st.extra = [];
                paint();
                next();
              }, 1400);
              return true;
            }
            ctx.sfx.bad();
            ctx.learn.miss('troisieme', {});
            ctx.say(v > right ? T.chipOver(v) : T.chipGap(v), 'bad');
            return false;
          },
        });
      }, 300);
    };

    // ── DIRE ──
    const dire = (next) => {
      sh.goals(null);
      sh.setDock();
      st.formula = '';
      paint();
      ctx.say(T.dire);
      ctx.afterVoice(() => {
        askChoice(ctx, sh, { q: T.dire1Q, id: 'de-dire1', list: S.dire1, key: KEY, form: 'explain' }, () => {
          askChoice(ctx, sh, { q: T.dire2Q, id: 'de-dire2', list: S.dire2, key: KEY, form: 'explain' }, () =>
            ctx.afterVoice(next, 600),
          );
        });
      }, 300);
    };

    /** Two tiles by two angles each, on the plate (4 px per cm), their two given angles written. */
    const pair = (
      cases,
      at = [
        [110, 560],
        [520, 560],
      ],
    ) =>
      cases.map(([a, b, base], i) => {
        const t = cutOf(base, a, b);
        const tri = mapTri(t, (p) => [at[i][0] + p[0] * PX, at[i][1] - p[1] * PX]);
        return {
          cm: t,
          tri,
          cls: 'jg-foam',
          labels: [readingSvg(tri.V, tri.P, tri.O, a, 26), readingSvg(tri.P, tri.V, tri.O, b, 26)],
        };
      });

    // ── PRÉVOIR: the eye, the two third angles typed, cut and laid ──
    const predict = (next) => {
      sh.setDock();
      let i = 0;
      const deal = () => {
        if (i >= S.predict.length) {
          st.shown = [];
          st.laid = null;
          paint();
          next();
          return;
        }
        const cases = S.predict[i];
        const tiles = pair(cases);
        st.shown = tiles;
        st.laid = null;
        st.formula = '';
        paint();
        const id = `de-pred-${i}`;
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
          (eye) => {
            const a = ctx.field(T.thirdOne, '°', `${id}-a`, {});
            const b = ctx.field(T.thirdTwo, '°', `${id}-b`, {});
            const go = ctx.button('Valider ✓', `${id}-go`, 'k2-btn--go');
            sh.setDock(ask(ctx, T.thirdQ, T.thirdSmall), a.node, b.node, go);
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
              const r1 = 180 - cases[0][0] - cases[0][1];
              const r2 = 180 - cases[1][0] - cases[1][1];
              if (tries === 1) ctx.evidence(true, KEY, r1, x);
              a.node.classList.toggle('is-no', x !== r1);
              b.node.classList.toggle('is-no', y !== r2);
              if (x !== r1 || y !== r2) {
                ctx.sfx.bad();
                ctx.learn.miss('troisieme', {});
                ctx.say(
                  x !== r1 ? T.thirdNo(cases[0][0], cases[0][1], x) : T.thirdNo(cases[1][0], cases[1][1], y),
                  'bad',
                );
                return;
              }
              go.disabled = true;
              a.lock(true);
              b.lock(true);
              // the third corners read, then the smaller laid enlarged on the larger
              tiles.forEach((t, j) => t.labels.push(readingSvg(t.tri.O, t.tri.V, t.tri.P, j ? r2 : r1, 26)));
              const size = (t) =>
                Math.max(...Object.values(t.tri).map((p) => Math.hypot(p[0] - t.tri.V[0], p[1] - t.tri.V[1])));
              const [sm, lg] = size(tiles[0]) < size(tiles[1]) ? [tiles[0], tiles[1]] : [tiles[1], tiles[0]];
              const laid = layAngles(sm.tri, lg.tri);
              st.laid = laid;
              const fit = fits(laid, lg.tri, 2);
              paint();
              const eyeRight = (eye === 'oui') === fit;
              if (tries === 1 && eyeRight) ctx.learn.ok(KEY, 'predict');
              ctx.sfx[eyeRight ? 'good' : 'bad']();
              ctx.say(`${fit ? T.predSame : T.predDiff} ${eyeRight ? T.predOk : T.predEye}`, eyeRight ? 'good' : 'bad');
              ctx.afterVoice(() => {
                askChoice(
                  ctx,
                  sh,
                  { q: T.whyQ, id: `${id}-why`, list: fit ? S.whySame : S.whyDiff, key: KEY, form: 'explain' },
                  () => {
                    sh.setDock(
                      ask(ctx, T.predict, ''),
                      nextButton(ctx, T.nextBtn, id, () => {
                        i += 1;
                        deal();
                      }),
                    );
                  },
                );
              }, 900);
            };
          },
        );
      };
      ctx.say(T.predict);
      ctx.afterVoice(deal, 300);
    };

    // ── VARIER 1: a right angle at the top ──
    const reverse = (next) => {
      sh.setDock();
      st.shown = [];
      st.laid = null;
      st.guides = true;
      st.base = S.bases[0];
      st.left = S.reverse;
      st.right = 90;
      st.live = 'right';
      st.extra = [{ name: 'Mme Aubry', x: 900, y: 700 }];
      paint();
      ctx.say(T.reverse);
      const want = 90 - S.reverse;
      let tries = 0;
      const f = typedDock({
        q: T.reverseQ,
        small: T.modelHow,
        id: 'de-reverse',
        label: T.armLabel,
        unit: '°',
        btn: T.cutBtn,
        onType: (v) => {
          setAngle('right', v);
          st.cut = null;
          st.square = null;
          paint();
        },
        judge: (v) => {
          tries += 1;
          if (tries === 1) ctx.evidence(true, KEY, want, v);
          setAngle('right', v);
          if (S.reverse + st.right >= 180) {
            st.cut = null;
            paint();
            ctx.sfx.bad();
            ctx.say(T.noMeet, 'bad');
            return false;
          }
          const c = cut(st.base, S.reverse, st.right);
          const top = 180 - S.reverse - st.right;
          c.reading = readingSvg(c.tri.O, c.tri.V, c.tri.P, top, 26);
          if (top === 90) {
            st.square = squareSvg(c.tri);
            st.live = null;
            paint();
            ctx.sfx.good();
            if (tries === 1) ctx.learn.ok(KEY, 'apply');
            ctx.say(T.reverseOk, 'good');
            ctx.afterVoice(() => {
              st.cut = null;
              st.square = null;
              st.guides = false;
              paint();
              next();
            }, 1400);
            return true;
          }
          paint();
          ctx.sfx.bad();
          ctx.say(T.reverseMiss(top), 'bad');
          return false;
        },
      });
      onHandle = () => {
        f.input.value = String(st.right);
        f.node.classList.add('has-value');
        st.cut = null;
        st.square = null;
      };
    };
    const squareSvg = (t) => {
      const o = t.O;
      const u = [
        (t.V[0] - o[0]) / Math.hypot(t.V[0] - o[0], t.V[1] - o[1]),
        (t.V[1] - o[1]) / Math.hypot(t.V[0] - o[0], t.V[1] - o[1]),
      ];
      const v = [
        (t.P[0] - o[0]) / Math.hypot(t.P[0] - o[0], t.P[1] - o[1]),
        (t.P[1] - o[1]) / Math.hypot(t.P[0] - o[0], t.P[1] - o[1]),
      ];
      const s = 18;
      return `<path d="M${o[0] + u[0] * s} ${o[1] + u[1] * s}L${o[0] + (u[0] + v[0]) * s} ${o[1] + (u[1] + v[1]) * s}L${o[0] + v[0] * s} ${o[1] + v[1] * s}" fill="none" stroke="${INK}" stroke-width="2.5"/>`;
    };

    // ── VARIER 2: the trap, one right angle each ──
    const trap = (next) => {
      sh.setDock();
      st.guides = false;
      st.extra = [{ name: 'Ilyes', x: 900, y: 700 }];
      const tiles = pair(S.trap);
      st.shown = tiles;
      st.laid = null;
      paint();
      ctx.say(T.trap);
      ctx.afterVoice(() => {
        askChoice(ctx, sh, { q: T.trapQ, id: 'de-trap', list: S.trapSays, key: KEY, form: 'decide' }, () => {
          // the right corners on each other: the smaller enlarged, its right angle on the right angle
          const [sm, lg] = [tiles[1], tiles[0]];
          const f = simMap(sm.tri.V, sm.tri.P, lg.tri.V, lg.tri.P);
          st.laid = mapTri(sm.tri, f);
          paint();
          ctx.say(T.trapOk, 'good');
          ctx.afterVoice(() => {
            st.shown = [];
            st.laid = null;
            next();
          }, 1200);
        });
      }, 300);
    };

    // ── VARIER 3: Gaspard's forgotten third angles ──
    const gaspard = (next) => {
      sh.setDock();
      st.extra = [{ name: 'Gaspard', x: 900, y: 700 }];
      const [g1, g2] = S.gaspard;
      st.shown = pair([
        [g1[0], g1[1], 54],
        [g2[0], g2[1], 38],
      ]);
      paint();
      ctx.say(T.gaspard);
      ctx.afterVoice(() => {
        askChoice(ctx, sh, { q: T.gaspardQ, id: 'de-gaspard', list: S.gaspardSays, key: KEY, form: 'explain' }, () => {
          ctx.say(T.gaspardThird);
          const a = ctx.field(T.thirdOne, '°', 'de-gaspard-a', {});
          const b = ctx.field(T.thirdTwo, '°', 'de-gaspard-b', {});
          const go = ctx.button('Valider ✓', 'de-gaspard-go', 'k2-btn--go');
          sh.setDock(ask(ctx, T.gaspardThird, T.thirdSmall), a.node, b.node, go);
          a.focus();
          const r1 = 180 - g1[0] - g1[1];
          const r2 = 180 - g2[0] - g2[1];
          go.onclick = () => {
            if (go.disabled) return;
            ctx.touch?.();
            const x = a.value();
            const y = b.value();
            if (x === null) return refuse(ctx, a, KIT_SAY.typeNumber);
            if (y === null) return refuse(ctx, b, KIT_SAY.typeNumber);
            clearVerdict(ctx);
            a.node.classList.toggle('is-no', x !== r1);
            b.node.classList.toggle('is-no', y !== r2);
            if (x !== r1 || y !== r2) {
              ctx.sfx.bad();
              ctx.say(x !== r1 ? T.thirdNo(g1[0], g1[1], x) : T.thirdNo(g2[0], g2[1], y), 'bad');
              return;
            }
            go.disabled = true;
            st.shown.forEach((t, j) => t.labels.push(readingSvg(t.tri.O, t.tri.V, t.tri.P, j ? r2 : r1, 26)));
            paint();
            ctx.sfx.good();
            ctx.say(T.gaspardOk, 'good');
            ctx.afterVoice(() => {
              st.shown = [];
              next();
            }, 1200);
          };
        });
      }, 300);
    };

    // ── ÉCRIRE ──
    const ecrire = () => {
      sh.setDock();
      st.extra = [];
      st.shown = [];
      paint();
      ctx.say(T.copy);
      ctx.copyAfterVoice(sh.view, S.copy, (first) => {
        if (first) ctx.learn.ok(KEY, 'write');
        ctx.windowOf(KEY, () => ctx.finish());
      });
    };

    paint();
    beats([live1, bases, stickers, tear, chipped, dire, predict, reverse, trap, gaspard, ecrire]).start();
  },
};
