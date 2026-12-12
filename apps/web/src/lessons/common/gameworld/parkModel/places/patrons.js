/**
 * « La maquette du parc » — place 2, « La table de découpe » (P2: the net of a solid; one unknown — the NET). The
 * collège's technology room: the cutting mat seen from above and in front (an orthographic view, `field.js › matView`),
 * the model's measures at 1/50 on M. Caron's sheet. A face turns about its hinge in 3-D (`field.js › folded`), its
 * closing angle computed, never guessed.
 * VIVRE: the abri's net folded face by face (roofs 126,87°, gables 90°); the pyramid's missing triangle hung on a free
 * side — a side of another length refused by the ruler, an overlap refused flat, a bump seen once folded, two places
 * that close; the tipi's sector and the tunnel's rectangle rolled round their discs. DIRE, PRÉVOIR (a net: will it
 * close? folded, a new one after a miss), VARIER (the roof's measures typed from a drawing; Noham's triangle wrapped
 * round the tipi's disc; Arthur's short roofs), ÉCRIRE, the window.
 */
import {
  ABRI,
  BLUE,
  PYR,
  PYR_FOLD,
  SQUARE,
  TINT,
  TIPI,
  sectorAngle,
  TUNNEL,
  abriNet,
  abriSolid,
  allAt,
  bumps,
  caronSheet,
  cavSvg,
  closes,
  closingAngle,
  conePoint,
  cubeNet,
  folded,
  hungOn,
  line,
  matDecor,
  matView,
  netOf,
  netSvg,
  overlap,
  hull,
  polySvg,
  pyrNet,
  pyrSolid,
  round,
  sideFace,
  text,
  tubePoint,
  txtN,
  who,
  wrapDeg,
  zeroSvg,
} from '../field';
import {
  animate,
  askChoice,
  askEstimate,
  askNumber,
  beats,
  clearVerdict,
  carry,
  gestureAfterVoice,
  scene,
  showGesture,
  slide,
} from './common';

const GROUND = 705;
const V_ABRI = matView(20, 400, 500);
const V_PYR = matView(12, 400, 440);
const V_ROLL = matView(26, 0, 0);
/** Where the loose triangle lies on the table (its centre, on the screen). */
const LOOSE = [800, 560];
const SLANT = Math.round(Math.sqrt(PYR.a ** 2 + (PYR.c / 2) ** 2) * 10) / 10;
/** The abri's closing angles: roofs meet at the ridge (3 ; 4), gables stand up. */
const ABRI_FOLD = (() => {
  const net = abriNet();
  const top = [ABRI.b / 2, ABRI.h, 0];
  return {
    toitG: closingAngle(net, 'toitG', 2, top),
    toitD: closingAngle(net, 'toitD', 3, top),
    pignonAv: closingAngle(net, 'pignonAv', 2, top),
    pignonAr: closingAngle(net, 'pignonAr', 2, [ABRI.b / 2, ABRI.h, ABRI.L]),
  };
})();
const ORDER = ['toitG', 'toitD', 'pignonAv', 'pignonAr'];
/** A face's grip: the middle of its free side (the side away from its hinge). */
const gripOf = (pts) => (pts.length === 3 ? pts[2] : pts[2].map((v, i) => (v + pts[3][i]) / 2));
/** The free sides of the pyramid's flat net where a triangle may hang. */
const SIDES_FREE = (sides) => {
  const out = [];
  if (!sides.includes('W')) out.push({ id: 'carre-W', kind: 'square', a: [0, 0], b: [0, PYR.c] });
  for (const s of sides) {
    const [p, q, t] = sideFace(s).pts;
    out.push({ id: `${s}-0`, kind: 'slant', parent: s, which: 0, a: p, b: t });
    out.push({ id: `${s}-1`, kind: 'slant', parent: s, which: 1, a: q, b: t });
  }
  return out;
};

export default {
  enter(ctx) {
    const T = ctx.story.talk.patrons;
    const S = ctx.place.set;
    const KEY = ctx.place.key;
    const sc = scene(ctx, { id: ctx.place.id, art: matDecor() });
    const { sh } = sc;
    const st = {
      view: 'abri', // 'abri' | 'pyr' | 'roll' | 'predict' | 'reverse' | 'trap' | 'arthur'
      net: abriNet(),
      angles: {},
      live: [], // the faces whose grip answers his hand
      red: [],
      v: V_ABRI,
      loose: null, // { glued: 'base' | 'slant' } the pyramid's loose triangle
      hung: null, // { id, face } where it hangs
      roll: { tipi: 0, tunnel: 0 },
      rollLive: [],
      sheet: [
        'Abri : prisme de 13 cm de long',
        'pignon : triangle 6-5-5, haut de 4 cm',
        'Pyramide : base 10 cm, haute de 11 cm',
        'Tipi : rayon 2 cm, génératrice 5 cm',
        'Tunnel : rayon 1,5 cm, long de 6 cm',
      ],
      his: null, // the reverse: HIS roof width
      wrap: 0, // the trap: how much of Noham's base is wrapped (0 → 1)
      who: ['M. Caron', 200],
      formula: '',
      onFold: null,
      onHang: null,
      onRoll: null,
    };
    // what the walk reads (apps/web/e2e/park-model.mjs)
    sh.view.mqState = () => ({
      view: st.view,
      angles: { ...st.angles },
      live: [...st.live],
      red: [...st.red],
      loose: st.loose && { ...st.loose },
      hung: st.hung?.id ?? null,
      roll: { ...st.roll },
      closed: closedNow(),
      free: st.view === 'pyr' ? SIDES_FREE(st.sides ?? []).map((s) => s.id) : null,
      // where the loose triangle lands on each free side, and the grips: points of the scene (the walk's targets)
      slots:
        st.view === 'pyr'
          ? SIDES_FREE(st.sides ?? []).map((s) => [
              s.id,
              V_PYR.pt([(s.a[0] + s.b[0]) / 2 + 2, 0, (s.a[1] + s.b[1]) / 2 + 2]),
            ])
          : null,
      loosePos: LOOSE,
      busy: Boolean(st.busy),
    });
    const closedNow = () => {
      if (st.view === 'abri' || st.view === 'arthur') return closes(folded(st.net, st.angles), abriSolid());
      if (st.view === 'pyr') return closes(folded(st.net, st.angles), pyrSolid());
      return null;
    };

    const looseSvg = (id = 'loose', at = LOOSE, glued = st.loose?.glued ?? 'base') => {
      // the triangle lying flat on the mat: base 10, apothem √146 → its height foreshortened by 0,8 at 12 px a cm
      const u = V_PYR.s;
      const A = [at[0] - (PYR.c / 2) * u, at[1] + 50];
      const B = [at[0] + (PYR.c / 2) * u, at[1] + 50];
      const C = [at[0], at[1] + 50 - 0.8 * PYR.a * u];
      const edge = glued === 'base' ? [A, B] : [B, C];
      return `<g data-mq-piece="${id}" class="mq-loose">${polySvg([A, B, C], `fill="${TINT.side}" stroke="${BLUE}" stroke-width="2.5"`)}${line(edge[0], edge[1], 'stroke="#f08a24" stroke-width="6" stroke-linecap="round"')}${text(at[0], at[1] + 76, glued === 'base' ? 'côté collé : la base' : 'côté collé : en biais', 'mq-cap')}</g>`;
    };

    const paint = () => {
      let things = '';
      let pieces = '';
      const v = st.view;
      if (['abri', 'pyr', 'predict', 'arthur'].includes(v)) {
        const pts3 = folded(st.net, st.angles);
        const handles = st.live.map((id) => ({ id, at: st.v.pt(gripOf(pts3[id])) }));
        things += netSvg(pts3, st.v, { tone: (id) => (st.red.includes(id) ? 'is-red' : ''), handles });
      }
      if (v === 'pyr') {
        if (st.loose && !st.hung) pieces += looseSvg();
        if (st.ruler)
          things += `<g>${line(st.ruler.a, st.ruler.b, 'stroke="#c9a646" stroke-width="10" stroke-linecap="round" opacity=".7"')}${text((st.ruler.a[0] + st.ruler.b[0]) / 2, (st.ruler.a[1] + st.ruler.b[1]) / 2 - 12, `${txtN(st.ruler.len, 1)} cm`, 'mq-read')}</g>`;
      }
      if (v === 'roll') things += rollSvg();
      if (v === 'reverse') things += reverseSvg();
      if (v === 'trap') things += trapSvg();
      things += caronSheet(st.sheet);
      const [name, px] = st.who;
      things += who(name, px, GROUND) + zeroSvg(70, GROUND, 0.9);
      sc.set('things', things);
      sc.set('pieces', pieces);
      sc.plate('formula', st.formula, 480, 34, 'mq-formula');
    };

    // ── the tipi and the tunnel, rolled ──
    const TIPI_C = [340, 520];
    const TUNNEL_O = [520, 600];
    const rollSvg = () => {
      let s = '';
      const u = V_ROLL.s;
      const P = (o) => (p) => [round(o[0] + u * p[0], 1), round(o[1] - u * (0.6 * p[1] + 0.8 * p[2]), 1)];
      // the tipi: the disc, then the sector rolled (s from 0,4 flat to 1 closed)
      const pt = P(TIPI_C);
      const disc = Array.from({ length: 48 }, (_, i) =>
        pt([TIPI.r * Math.cos((i / 48) * 2 * Math.PI), 0, TIPI.r * Math.sin((i / 48) * 2 * Math.PI)]),
      );
      s += polySvg(disc, `fill="${TINT.top}" stroke="${BLUE}" stroke-width="2.5"`);
      const alpha = (2 * Math.PI * TIPI.r) / TIPI.g;
      const sR = 0.4 + 0.6 * st.roll.tipi;
      const arc = Array.from({ length: 33 }, (_, i) => conePoint(TIPI.g, (alpha * i) / 32, sR));
      const apex = conePoint(0, 0, sR);
      // the rolled sheet is the fan of segments apex → arc: each thin triangle filled (a single polygon would leave
      // its part outside the disc unfilled), then its outline — closed, the cone's silhouette is their hull
      const A = pt(apex);
      const pts = arc.map(pt);
      for (let i = 0; i < pts.length - 1; i += 1)
        s += polySvg([A, pts[i], pts[i + 1]], `fill="${TINT.front}" stroke="${TINT.front}" stroke-width="1"`);
      const edge = `fill="none" stroke="${BLUE}" stroke-width="2.5" stroke-linejoin="round"`;
      s +=
        st.roll.tipi >= 1
          ? `<polygon points="${hull([A, ...pts])
              .map((p) => p.join(','))
              .join(' ')}" ${edge}/>`
          : `<polyline points="${[A, ...pts, A].map((p) => p.join(',')).join(' ')}" ${edge}/>`;
      const g = pt(arc[16]);
      if (st.rollLive.includes('tipi'))
        s += `<g data-mq-handle="tipi" class="mq-grip"><circle cx="${g[0]}" cy="${g[1]}" r="22"/></g>`;
      s += text(TIPI_C[0], 690, 'le tipi', 'mq-cap');
      // the tunnel: its rectangle 2π × 1,5 by 6, rolled about the line where it touches the mat
      const tp = P(TUNNEL_O);
      const L = 2 * Math.PI * TUNNEL.r;
      const sT = Math.max(0.001, st.roll.tunnel);
      const strips = [];
      for (let i = 0; i < 24; i += 1) {
        const a = (L * i) / 24;
        const b = (L * (i + 1)) / 24;
        const q = [tubePoint(a, 0, sT), tubePoint(b, 0, sT), tubePoint(b, TUNNEL.L, sT), tubePoint(a, TUNNEL.L, sT)];
        strips.push({ q, d: q.reduce((m, p) => m + 0.6 * p[2] - 0.8 * p[1], 0) });
      }
      strips.sort((x, y) => y.d - x.d);
      for (const { q } of strips) s += polySvg(q.map(tp), `fill="${TINT.side}" stroke="${BLUE}" stroke-width="1.2"`);
      if (st.roll.tunnel >= 1) {
        const ring = (z) =>
          Array.from({ length: 48 }, (_, i) =>
            tp([
              TUNNEL.r * Math.sin((i / 48) * 2 * Math.PI),
              TUNNEL.r - TUNNEL.r * Math.cos((i / 48) * 2 * Math.PI),
              z,
            ]),
          );
        s += polySvg(ring(0), `fill="${TINT.front}" stroke="${BLUE}" stroke-width="2.5"`);
      }
      const gt = tp(tubePoint(L, TUNNEL.L / 2, sT));
      if (st.rollLive.includes('tunnel'))
        s += `<g data-mq-handle="tunnel" class="mq-grip"><circle cx="${gt[0]}" cy="${gt[1]}" r="22"/></g>`;
      s += text(TUNNEL_O[0] + 120, 690, 'le tunnel', 'mq-cap');
      return s;
    };

    // ── the reverse: the abri drawn in cavalier, its measures; HIS roofs folded beside ──
    const reverseSvg = () => {
      const o = [90, 470];
      let s = `<rect x="60" y="250" width="300" height="290" rx="10" fill="#fff" stroke="#c9d4f2" stroke-width="2"/>`;
      s += cavSvg(abriSolid(), o, { dash: abriSolid().edges.map((e, i) => i < 0) });
      s += text(o[0] + 60, o[1] + 24, '6 cm', 'mq-cap');
      s += text(o[0] + 112, o[1] - 50, '5 cm', 'mq-cap', 'start');
      s += line([o[0] + 60, o[1]], [o[0] + 60, o[1] - 80], 'stroke="#8a96b8" stroke-width="2" stroke-dasharray="5 4"');
      s += text(o[0] + 52, o[1] - 30, '4 cm', 'mq-cap', 'end');
      s += text(o[0] + 200, o[1] - 20, '13 cm', 'mq-cap', 'start');
      if (st.his) {
        const net = abriNet(st.his);
        const pts3 = folded(net, ABRI_FOLD);
        s += netSvg(pts3, matView(16, 560, 560), {
          tone: (id) => (id.startsWith('toit') && st.his !== ABRI.s ? 'is-red' : ''),
        });
      }
      return s;
    };

    // ── the trap: Noham's triangle, its straight base wrapped round the tipi's disc ──
    const trapSvg = () => {
      const [a, b, c] = S.noham;
      const u = 34;
      const A = [320, 560];
      const B = [320 + c * u, 560];
      const h = Math.sqrt(a ** 2 - (c / 2) ** 2);
      const C = [320 + (c / 2) * u, 560 - h * u];
      let s = polySvg([A, B, C], `fill="${TINT.front}" stroke="${BLUE}" stroke-width="2.5"`);
      s += text(320 + (c / 2) * u, 590, `${c} cm`, 'mq-cap') + text(A[0] - 8, 470, `${b} cm`, 'mq-cap', 'end');
      if (st.wrap > 0) {
        const R = TIPI.r * 40;
        const cx = 640;
        const cy = 420;
        s += `<circle cx="${cx}" cy="${cy}" r="${R}" fill="${TINT.top}" stroke="#e0485f" stroke-width="3" stroke-dasharray="8 6"/>`;
        const deg = wrapDeg(c, TIPI.r) * st.wrap;
        const end = [
          cx + R * Math.cos((deg * Math.PI) / 180 - Math.PI / 2),
          cy + R * Math.sin((deg * Math.PI) / 180 - Math.PI / 2),
        ];
        s += `<path d="M${cx} ${cy - R}A${R} ${R} 0 ${deg > 180 ? 1 : 0} 1 ${round(end[0], 1)} ${round(end[1], 1)}" fill="none" stroke="${BLUE}" stroke-width="7" stroke-linecap="round"/>`;
        s += text(cx, cy + R + 34, 'tour du disque', 'mq-cap');
        s += text(cx, cy + 6, `${c} cm`, 'mq-read');
      }
      return s;
    };

    // ── a face's grip slid about its hinge; a click folds it to its closing angle ──
    const nearestAngle = (id, at) => {
      let best = 0;
      let bestD = Infinity;
      for (let a = 0; a <= 180; a += 1) {
        const p = st.v.pt(gripOf(folded(st.net, { ...st.angles, [id]: a })[id]));
        const d = Math.hypot(p[0] - at[0], p[1] - at[1]);
        if (d < bestD) {
          bestD = d;
          best = a;
        }
      }
      return best;
    };
    const foldTo = (id, to, done) => {
      const from = st.angles[id] ?? 0;
      animate(
        ctx,
        12,
        40,
        (t) => {
          st.angles = { ...st.angles, [id]: t === 1 ? to : round(from + (to - from) * t, 3) };
          paint();
        },
        done,
      );
    };
    slide(ctx, sc, {
      live: (id) => st.live.includes(id) || st.rollLive.includes(id),
      move: (id, at, start) => {
        if (st.rollLive.includes(id)) {
          st.roll[id] = Math.max(0, Math.min(1, round((start[1] - at[1]) / 160, 2)));
          paint();
          return;
        }
        const target = st.closing?.[id];
        let a = nearestAngle(id, at);
        if (target !== undefined && Math.abs(a - target) < 8) a = target;
        st.angles = { ...st.angles, [id]: a };
        paint();
      },
      end: (id, at, start, moved) => {
        ctx.sfx.tap?.();
        if (st.rollLive.includes(id)) {
          if (!moved || st.roll[id] > 0.9)
            animate(
              ctx,
              10,
              40,
              (t) => {
                st.roll[id] = round(st.roll[id] + (1 - st.roll[id]) * t, 3);
                paint();
              },
              () => st.onRoll?.(id),
            );
          return;
        }
        const target = st.closing?.[id];
        if (!moved && target !== undefined) foldTo(id, target, () => st.onFold?.(id));
        else st.onFold?.(id);
      },
    });

    // ── the loose triangle: carried onto a free side; a click turns the side it is glued by ──
    carry(ctx, sc, {
      radius: 70,
      piece: (id) =>
        id === 'loose' && st.loose && !st.hung ? { at: LOOSE, svg: (x, y) => looseSvg('', [x, y]) } : null,
      targets: () =>
        SIDES_FREE(st.sides ?? []).map((s) => {
          const m = [(s.a[0] + s.b[0]) / 2, (s.a[1] + s.b[1]) / 2];
          return { ...s, c: V_PYR.pt([m[0] + 2, 0, m[1] + 2]) };
        }),
      drop: (id, slot) => {
        ctx.touch?.();
        clearVerdict(ctx);
        return st.onHang?.(slot) ?? false;
      },
      click: () => {
        ctx.touch?.();
        st.loose.glued = st.loose.glued === 'base' ? 'slant' : 'base';
        ctx.sfx.tap?.();
        paint();
      },
    });

    const goals = (k) =>
      sh.goals(
        [
          { text: T.goalAbri, done: k > 0 },
          { text: T.goalPyr, done: k > 1 },
          { text: T.goalRoll, done: k > 2 },
        ],
        ctx.place.name,
      );

    // ── VIVRE 1: the abri folds — one grip at a time ──
    const live1 = (next) => {
      st.closing = ABRI_FOLD;
      paint();
      ctx.say(T.hello);
      ctx.afterVoice(() => {
        goals(0);
        ctx.say(T.abri);
        showGesture(ctx, sh, T.abriQ, T.foldHow);
        let k = 0;
        st.live = [ORDER[0]];
        paint();
        st.onFold = (id) => {
          if (Math.abs((st.angles[id] ?? 0) - ABRI_FOLD[id]) > 1e-6) return;
          ctx.sfx.good();
          k += 1;
          st.formula = `$${k} \\text{ face${k > 1 ? 's' : ''} pliée${k > 1 ? 's' : ''} sur } 4$`;
          if (k < ORDER.length) {
            st.live = [ORDER[k]];
            paint();
            return;
          }
          st.live = [];
          st.onFold = null;
          st.formula = '$1 \\text{ base, } 2 \\text{ toits, } 2 \\text{ pignons : } 5 \\text{ faces}$';
          paint();
          ctx.say(T.abriOk, 'good');
          ctx.afterVoice(() => {
            goals(1);
            next();
          }, 700);
        };
      }, 300);
    };

    // ── VIVRE 2: the pyramid's missing face — two places close ──
    const live2 = (next) => {
      st.view = 'pyr';
      st.v = V_PYR;
      st.sides = ['S', 'E', 'N'];
      st.net = pyrNet(st.sides);
      st.angles = {};
      st.closing = {};
      st.loose = { glued: 'base' };
      st.hung = null;
      st.who = ['Noham', 200];
      st.formula = '';
      paint();
      ctx.say(T.pyr);
      gestureAfterVoice(ctx, sh, T.pyrQ, T.pyrHow);
      const found = [];
      const unfold = (then) => {
        const from = { ...st.angles };
        animate(
          ctx,
          10,
          40,
          (t) => {
            st.angles = Object.fromEntries(Object.entries(from).map(([k, a]) => [k, round(a * (1 - t), 3)]));
            paint();
          },
          then,
        );
      };
      const detach = () => {
        st.net = pyrNet(st.sides);
        st.hung = null;
        st.red = [];
        st.angles = {};
        paint();
      };
      st.onHang = (slot) => {
        if (st.busy) return false;
        const gluedLen = st.loose.glued === 'base' ? PYR.c : SLANT;
        const sideLen = slot.kind === 'square' ? PYR.c : SLANT;
        if (gluedLen !== sideLen) {
          ctx.sfx.bad();
          ctx.learn.miss('longueur', {});
          st.ruler = { a: V_PYR.pt([slot.a[0], 0, slot.a[1]]), b: V_PYR.pt([slot.b[0], 0, slot.b[1]]), len: sideLen };
          paint();
          ctx.say(T.lenNo(gluedLen, sideLen), 'bad');
          ctx.later(() => {
            st.ruler = null;
            paint();
          }, 2600);
          return false;
        }
        const face = slot.kind === 'square' ? sideFace('W') : hungOn(sideFace(slot.parent), slot.which, 'triX');
        const flat = [SQUARE, ...st.sides.map(sideFace)];
        if (flat.some((f) => overlap(f.pts, face.pts))) {
          ctx.sfx.bad();
          ctx.learn.miss('recouvrement', {});
          ctx.say(T.flatNo, 'bad');
          return false;
        }
        st.busy = true;
        st.hung = { id: slot.id, face };
        st.net = netOf([SQUARE, ...st.sides.map(sideFace), face]);
        ctx.sfx.tap?.();
        const goal = {
          ...allAt(st.net, PYR_FOLD.lat),
          [face.id]: slot.kind === 'square' ? PYR_FOLD.lat : PYR_FOLD.hung,
        };
        animate(
          ctx,
          16,
          45,
          (t) => {
            st.angles = Object.fromEntries(Object.entries(goal).map(([k, a]) => [k, t === 1 ? a : round(a * t, 3)]));
            paint();
          },
          () => {
            const pts3 = folded(st.net, st.angles);
            if (!closes(pts3, pyrSolid())) {
              st.red = bumps(pts3).flat();
              ctx.sfx.bad();
              ctx.learn.miss('recouvrement', {});
              paint();
              ctx.say(T.bumpNo, 'bad');
              ctx.later(
                () =>
                  unfold(() => {
                    detach();
                    st.busy = false;
                  }),
                2600,
              );
              return;
            }
            ctx.sfx.good();
            if (found.includes(slot.id)) {
              ctx.say(T.sameNo, 'bad');
              ctx.later(() => unfold(() => (detach(), (st.busy = false))), 1800);
              return;
            }
            found.push(slot.id);
            st.formula = `$${found.length} \\text{ patron${found.length > 1 ? 's' : ''} de la pyramide}$`;
            paint();
            if (found.length === 1) {
              ctx.say(T.hungOk, 'good');
              ctx.afterVoice(() => {
                ctx.say(T.again);
                const btn = ctx.button(T.againBtn, 'pa-again', 'k2-btn--go');
                showGesture(ctx, sh, T.pyrQ, T.pyrHow);
                sh.dock.append(btn);
                btn.onclick = () => {
                  ctx.touch?.();
                  btn.disabled = true;
                  unfold(() => {
                    detach();
                    st.busy = false;
                    showGesture(ctx, sh, T.pyrQ, T.pyrHow);
                  });
                };
              }, 500);
              return;
            }
            st.onHang = null;
            st.loose = null;
            ctx.say(T.twoOk, 'good');
            ctx.afterVoice(() => {
              st.who = ['M. Caron', 200];
              paint();
              ctx.say(T.caron);
              ctx.afterVoice(() => {
                goals(2);
                next();
              }, 600);
            }, 500);
          },
        );
        return true;
      };
    };

    // ── VIVRE 3: the tipi and the tunnel rolled ──
    const live3 = (next) => {
      st.view = 'roll';
      st.who = ['Lila', 200];
      st.formula = '';
      st.rollLive = ['tipi', 'tunnel'];
      paint();
      ctx.say(T.roll);
      gestureAfterVoice(ctx, sh, T.rollQ, T.foldHow);
      const done = new Set();
      st.onRoll = (id) => {
        if (st.roll[id] < 1 || done.has(id)) return;
        done.add(id);
        st.rollLive = st.rollLive.filter((x) => x !== id);
        ctx.sfx.good();
        st.formula =
          id === 'tipi'
            ? `$\\frac{${sectorAngle(TIPI.r, TIPI.g)}}{360} \\times 2 \\times \\pi \\times ${TIPI.g} = 2 \\times \\pi \\times ${TIPI.r}$`
            : '$2 \\times \\pi \\times 1{,}5 \\approx 9{,}42$';
        paint();
        ctx.say(id === 'tipi' ? T.tipiOk : T.tunnelOk, 'good');
        if (done.size === 2)
          ctx.afterVoice(() => {
            st.onRoll = null;
            goals(3);
            next();
          }, 700);
      };
    };

    // ── DIRE ──
    const dire = (next) => {
      sh.goals(null);
      st.view = 'pyr';
      st.v = V_PYR;
      st.sides = ['S', 'E', 'N', 'W'];
      st.net = pyrNet(st.sides);
      st.angles = {};
      st.loose = null;
      st.hung = null;
      st.red = [];
      st.who = ['M. Caron', 200];
      st.formula = `$\\text{côté en biais} \\approx ${String(SLANT).replace('.', '{,}')} \\text{ cm}$`;
      paint();
      askChoice(ctx, sh, { q: T.dire1Q, id: 'pa-dire1', list: S.dire1, key: KEY, form: 'explain' }, () => {
        ctx.say(T.named1, 'good');
        ctx.afterVoice(() => {
          askChoice(ctx, sh, { q: T.dire2Q, id: 'pa-dire2', list: S.dire2, key: KEY, form: 'explain' }, () => {
            ctx.say(T.named2, 'good');
            ctx.afterVoice(next, 700);
          });
        }, 500);
      });
    };

    // ── PRÉVOIR: will this net close? folded; a new one after a miss ──
    const predict = (next) => {
      let k = 0;
      st.view = 'predict';
      const deal = () => {
        const c = S.predict[k % S.predict.length];
        st.red = [];
        st.angles = {};
        st.live = [];
        if (c.cells) {
          st.net = cubeNet(c.cells);
          const xs = c.cells.map((p) => p[0]);
          const zs = c.cells.map((p) => p[1]);
          const cx = (Math.min(...xs) + Math.max(...xs) + 1) / 2;
          const cz = (Math.min(...zs) + Math.max(...zs) + 1) / 2;
          st.v = matView(56, 480 - 56 * cx, 470 + 56 * 0.8 * cz);
        } else {
          st.net = pyrNet(c.sides, c.hung);
          st.v = V_PYR;
        }
        st.formula = '';
        paint();
        askEstimate(ctx, sh, { q: T.estimateQ, choices: T.estimate, id: `pa-est-${k}` }, (pick) => {
          const btn = ctx.button(T.foldBtn, `pa-fold-${k}`, 'k2-btn--go');
          showGesture(ctx, sh, T.foldRunQ);
          sh.dock.append(btn);
          btn.onclick = () => {
            ctx.touch?.();
            btn.disabled = true;
            const goal = c.cells
              ? allAt(st.net, 90)
              : {
                  ...allAt(st.net, PYR_FOLD.lat),
                  ...Object.fromEntries(
                    st.net.faces.filter((f) => f.id.startsWith('triH')).map((f) => [f.id, PYR_FOLD.hung]),
                  ),
                };
            ctx.sfx.whoosh?.();
            animate(
              ctx,
              16,
              45,
              (t) => {
                st.angles = Object.fromEntries(
                  Object.entries(goal).map(([id, a]) => [id, t === 1 ? a : round(a * t, 3)]),
                );
                paint();
              },
              () => {
                const pts3 = folded(st.net, st.angles);
                const shut = bumps(pts3).length === 0;
                st.red = bumps(pts3).flat();
                paint();
                const ok = (pick === 'oui') === shut;
                if (ok) {
                  ctx.sfx.good();
                  if (k === 0) ctx.learn.ok(KEY, 'predict');
                  ctx.say(shut ? T.predYes : T.predNoBump, 'good');
                  ctx.afterVoice(
                    () =>
                      askChoice(
                        ctx,
                        sh,
                        { q: T.whyQ, id: 'pa-why', list: shut ? S.whyYes : S.whyNo, key: KEY, form: 'explain' },
                        () => {
                          ctx.say(T.whyOk, 'good');
                          ctx.afterVoice(next, 700);
                        },
                      ),
                    400,
                  );
                  return;
                }
                ctx.sfx.bad();
                ctx.learn.miss('recouvrement', {});
                ctx.say(shut ? T.predMissClose : T.predMissBump, 'bad');
                ctx.afterVoice(() => {
                  k += 1;
                  deal();
                }, 1400);
              },
            );
          };
        });
      };
      ctx.say(T.predict);
      ctx.afterVoice(deal, 300);
    };

    // ── VARIER: the reverse — the roofs' measures read from a drawing ──
    const reverse = (next) => {
      st.view = 'reverse';
      st.red = [];
      st.his = null;
      st.formula = '';
      paint();
      ctx.say(T.reverse);
      ctx.afterVoice(
        () =>
          askNumber(
            ctx,
            sh,
            {
              q: T.reverseLQ,
              small: T.reverseSmall,
              id: 'pa-rev-l',
              unit: 'cm',
              key: KEY,
              form: 'reverse',
              judge: (v) => (v === ABRI.L ? true : { say: T.reverseL(v), family: 'longueur' }),
            },
            () =>
              askNumber(
                ctx,
                sh,
                {
                  q: T.reverseWQ,
                  small: T.reverseSmall,
                  id: 'pa-rev-w',
                  unit: 'cm',
                  judge: (v) => {
                    if (v <= 0 || v > 12) return { say: T.reverseW(v), family: 'longueur' };
                    st.his = v;
                    paint();
                    return v === ABRI.s ? true : { say: T.reverseW(v), family: 'longueur' };
                  },
                },
                () => {
                  st.formula = '$\\text{toit : } 13 \\text{ cm sur } 5 \\text{ cm}$';
                  paint();
                  ctx.say(T.reverseOk, 'good');
                  ctx.afterVoice(next, 700);
                },
              ),
          ),
        300,
      );
    };

    // ── VARIER: the trap — a cone's face is no triangle ──
    const trap = (next) => {
      st.view = 'trap';
      st.his = null;
      st.who = ['Noham', 200];
      st.formula = '';
      paint();
      ctx.say(T.trap);
      ctx.afterVoice(
        () =>
          askChoice(ctx, sh, { q: T.trapQ, id: 'pa-trap', list: S.trapList, key: KEY, form: 'decide' }, () => {
            const tour = String(Math.round(2 * Math.PI * TIPI.r * 100) / 100).replace('.', '{,}');
            st.formula = `$\\text{tour du disque : } 2 \\times \\pi \\times ${TIPI.r} \\approx ${tour} \\text{ cm}$`;
            animate(
              ctx,
              14,
              60,
              (t) => {
                st.wrap = t;
                paint();
              },
              () => {
                ctx.say(T.trapLook);
                ctx.afterVoice(() => {
                  ctx.say(T.trapOk, 'good');
                  ctx.afterVoice(next, 700);
                }, 300);
              },
            );
          }),
        300,
      );
    };

    // ── VARIER: Arthur's roofs of 4 cm ──
    const arthur = (next) => {
      st.view = 'arthur';
      st.wrap = 0;
      st.v = V_ABRI;
      st.net = abriNet(S.abri.arthur);
      st.angles = { ...ABRI_FOLD };
      st.red = ['toitG', 'toitD'];
      st.who = ['Arthur', 200];
      st.formula = '$\\text{toits : } 13 \\text{ cm sur } 4 \\text{ cm}$';
      paint();
      ctx.say(T.arthur);
      ctx.afterVoice(
        () =>
          askChoice(ctx, sh, { q: T.arthurQ, id: 'pa-arthur', list: S.arthurList, key: KEY, form: 'choose' }, () => {
            ctx.say(T.arthurOk, 'good');
            ctx.afterVoice(next, 700);
          }),
        300,
      );
    };

    // ── ÉCRIRE ──
    const ecrire = () => {
      sh.setDock();
      st.red = [];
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
