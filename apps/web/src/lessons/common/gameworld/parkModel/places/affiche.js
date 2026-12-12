/**
 * « La maquette du parc » — place 3, « L’affiche en mairie » (P3: a solid drawn in cavalier perspective; one unknown —
 * the DRAWING). The town hall's meeting room: the poster, a white sheet with a light 1 cm grid (20 px a cm). Every
 * drawing is computed from its 3-D model (`field.js › cav`, 45°, k = 0,5), every hidden edge by the visibility test
 * (`field.js › hiddenParts`): nothing by eye.
 * VIVRE: the estrade's receding edge pulled (magnets at 45° and at half the depth), the other corners follow, the back
 * face joins, the three hidden edges dashed; the abri (its left roof turns its back: the left eave is hidden); the rope
 * pyramid's lateral edges pulled to its apex. DIRE, PRÉVOIR (a length by eye, ONE edge pulled, his drawing set on the
 * true model; a new module after a miss), VARIER (a true depth from a drawn one; the set square on the top face;
 * Arthur's abri at full length), ÉCRIRE, the window.
 */
import {
  BLUE,
  CAV,
  TINT,
  abriSolid,
  cav,
  cavSvg,
  hiddenParts,
  line,
  pave,
  polySvg,
  posterDecor,
  posterPt,
  pyramid,
  round,
  text,
  txtN,
  who,
  zeroSvg,
} from '../field';
import {
  askChoice,
  askEstimate,
  askNumber,
  beats,
  clearVerdict,
  gestureAfterVoice,
  scene,
  showGesture,
  slide,
  tap,
} from './common';

const GROUND = 705;
const U = 20;
const deg = Math.PI / 180;
/** The name of the face an edge borders, by its outward normal (for « elle borde … qu’on voit »). */
const faceName = (n, solidId) => {
  const [x, y, z] = n.map((v) => v / Math.hypot(...n));
  if (solidId === 'abri' && x > 0.3 && y > 0.3) return 'le pan droit du toit';
  if (z < -0.5) return 'la face de devant';
  if (y > 0.5) return 'la face de dessus';
  if (x > 0.5) return 'la face de droite';
  return 'une face qu’on voit';
};
/** The solids of the poster, their origin on the screen (the front-bottom-left corner). */
const SOLIDS = {
  estrade: { make: () => pave(6, 2, 4), o: [170, 560], corner: [6, 2, 0] },
  abri: { make: () => abriSolid(), o: [400, 560], corner: [6, 0, 0] },
  pyr: { make: () => pyramid(10, 11), o: [590, 600], corner: null },
};

export default {
  enter(ctx) {
    const T = ctx.story.talk.affiche;
    const S = ctx.place.set;
    const KEY = ctx.place.key;
    const sc = scene(ctx, { id: ctx.place.id, art: posterDecor() });
    const { sh } = sc;
    const st = {
      done: [], // the solids drawn and finished: [{ id, solid, o, dash }]
      cur: null, // { id, solid, o, drawn: bool[], dash: bool[], hit, pulls: { from, to } }
      handle: null, // { at: screen point of the corner, live, his: [x, y] his pulled end }
      corners: [], // [{ id, at, live }] corners clicked to pull their fuyante
      apex: null,
      inset: false, // the abri's gable with the eye's direction (the left roof turns its back)
      square: null, // the trap: { at, ang }
      squareLive: false,
      model: null, // PRÉVOIR: the true module drawn beside his edge
      who: ['Mme Roussel', 905],
      formula: '',
      onPull: null,
      onCorner: null,
      onEdge: null,
      onSquare: null,
    };
    // what the walk reads (apps/web/e2e/park-model.mjs)
    sh.view.mqState = () => ({
      cur: st.cur?.id ?? null,
      drawn: st.cur?.drawn.filter(Boolean).length ?? 0,
      dash: st.cur ? st.cur.dash.map((d, i) => (d ? i : -1)).filter((i) => i >= 0) : [],
      hidden: st.cur
        ? hiddenParts(st.cur.solid)
            .edges.map((h, i) => (h ? i : -1))
            .filter((i) => i >= 0)
        : [],
      edges: st.cur?.solid.edges.length ?? 0,
      handle: st.handle && { at: st.handle.at, live: st.handle.live, his: st.handle.his },
      corners: st.corners.map((c) => ({ id: c.id, at: c.at, live: c.live })),
      apex: st.apex,
      square: st.square,
      squareCorners: st.squareLive ? squareCorners().map((c) => c.at) : null,
      u: U,
      ends: st.cur ? st.cur.solid.edges.map((e) => [st.cur.solid.V[e.a], st.cur.solid.V[e.b]]) : [],
      edgeAt: st.cur
        ? st.cur.solid.edges.map((e) => {
            const a = P(st.cur, st.cur.solid.V[e.a]);
            const b = P(st.cur, st.cur.solid.V[e.b]);
            return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
          })
        : [],
    });
    const P = (c, p) => posterPt(c.o, cav(p));

    const squareCorners = () => {
      const c = st.cur;
      return [
        { id: 'fl', p: [0, 2, 0] },
        { id: 'fr', p: [6, 2, 0] },
      ].map((x) => ({ ...x, at: P(c, x.p) }));
    };

    const paint = () => {
      let things = '';
      for (const d of st.done) things += cavSvg(d.solid, d.o, { dash: d.dash });
      if (st.model)
        things += `<g opacity=".45">${cavSvg(st.model.solid, st.model.o, { dash: hiddenParts(st.model.solid).edges })}</g>`;
      const c = st.cur;
      if (c) {
        const complete = c.drawn.every(Boolean);
        things += cavSvg(c.solid, c.o, {
          dash: c.dash,
          drawn: c.drawn,
          faces: complete,
          hit: c.hit,
          tone: c.tone ?? {},
        });
      }
      if (st.apex)
        things += `<circle cx="${st.apex[0]}" cy="${st.apex[1]}" r="6" fill="#f08a24"/>${text(st.apex[0] + 12, st.apex[1] - 8, 'sommet', 'mq-cap', 'start')}`;
      if (st.centre)
        things += `<circle cx="${st.centre[0]}" cy="${st.centre[1]}" r="4" fill="${BLUE}"/>${line(st.centre, st.apex ?? st.centre, 'stroke="#8a96b8" stroke-width="2" stroke-dasharray="4 4"')}`;
      if (st.handle) {
        const h = st.handle;
        if (h.his) {
          things += line(h.at, h.his, 'stroke="#f08a24" stroke-width="4" stroke-linecap="round"');
          const dx = (h.his[0] - h.at[0]) / U;
          const dy = (h.at[1] - h.his[1]) / U;
          things += text(
            h.his[0] + 14,
            h.his[1] - 10,
            `${txtN(Math.hypot(dx, dy), 1)} cm · ${Math.round((Math.atan2(dy, dx) * 180) / Math.PI)}°`,
            'mq-his',
            'start',
          );
        }
        const g = h.his ?? h.at;
        if (h.live) things += `<g data-mq-handle="pull" class="mq-grip"><circle cx="${g[0]}" cy="${g[1]}" r="20"/></g>`;
      }
      for (const k of st.corners)
        things += `<g data-mq-corner="${k.id}" class="mq-corner ${k.live ? 'is-live' : ''}"><circle cx="${k.at[0]}" cy="${k.at[1]}" r="13"/></g>`;
      if (st.inset) things += insetSvg();
      if (st.squareLive)
        for (const k of squareCorners())
          things += `<g data-mq-corner="sq-${k.id}" class="mq-corner is-live"><circle cx="${k.at[0]}" cy="${k.at[1]}" r="13"/></g>`;
      if (st.square) {
        const [x, y] = st.square.at;
        things += `<g><path d="M${x} ${y}h70v-70z" fill="#cde3f7" fill-opacity=".8" stroke="#6b8fb0" stroke-width="2"/>${text(x + 10, y - 16, `${st.square.ang}°`, 'mq-his', 'start')}</g>`;
      }
      const [name, px] = st.who;
      things += who(name, px, GROUND) + zeroSvg(70, GROUND, 0.9);
      sc.set('things', things);
      sc.plate('formula', st.formula, 480, 34, 'mq-formula');
    };
    /** The abri's gable seen true, the eye's direction drawn: rays at 45° coming from the front-right, down-left. */
    const insetSvg = () => {
      const o = [720, 300];
      const u = 22;
      const A = [o[0], o[1]];
      const B = [o[0] + 6 * u, o[1]];
      const C = [o[0] + 3 * u, o[1] - 4 * u];
      let s = `<rect x="${o[0] - 50}" y="${o[1] - 150}" width="240" height="190" rx="10" fill="#fff" stroke="#c9d4f2" stroke-width="2"/>`;
      s += polySvg([A, B, C], `fill="${TINT.front}" stroke="${BLUE}" stroke-width="2.5"`);
      s += line(A, C, 'stroke="#e0485f" stroke-width="5" stroke-linecap="round"');
      for (let i = 0; i < 4; i += 1) {
        const sx = o[0] + 60 + i * 36;
        const sy = o[1] - 140;
        s += line([sx, sy], [sx - 50, sy + 50], 'stroke="#f08a24" stroke-width="2.5" marker-end=""');
        s += `<path d="M${sx - 50} ${sy + 50}l3 -10l7 7z" fill="#f08a24"/>`;
      }
      s += text(o[0] + 70, o[1] + 28, 'le pan de gauche tourne le dos', 'mq-cap');
      return s;
    };

    // ── a receding edge PULLED from its corner: magnets at the angle and at the half length ──
    const magnet = (from, at, { half = null, step = null }) => {
      let dx = (at[0] - from[0]) / U;
      let dy = (from[1] - at[1]) / U;
      let len = Math.hypot(dx, dy);
      let ang = (Math.atan2(dy, dx) * 180) / Math.PI;
      // 45°: within 6 px of the 45° line
      const off = Math.abs(len * Math.sin((ang - CAV.a) * deg)) * U;
      if (off < 6 && len > 0.3) ang = CAV.a;
      if (half !== null && Math.abs(len - half) * U < 6) len = half;
      if (step) len = Math.max(step, Math.round(len / step) * step);
      dx = len * Math.cos(ang * deg);
      dy = len * Math.sin(ang * deg);
      return { his: [round(from[0] + dx * U, 1), round(from[1] - dy * U, 1)], len: round(len, 3), ang: round(ang, 3) };
    };
    slide(ctx, sc, {
      live: (id) => id === 'pull' && st.handle?.live,
      move: (id, at) => {
        const m = magnet(st.handle.at, at, st.handle.magnets);
        st.handle.his = m.his;
        st.handle.len = m.len;
        st.handle.ang = m.ang;
        paint();
      },
      end: (id, at, start, moved) => {
        ctx.sfx.tap?.();
        if (!moved) {
          // a click: the edge pulled to its magnets for a mouse-only student — never in a prediction, where his own
          // length is the answer (he pulls it)
          const { half, step } = st.handle.magnets;
          if (step) return;
          const l = half;
          st.handle.len = l;
          st.handle.ang = CAV.a;
          st.handle.his = [
            round(st.handle.at[0] + l * Math.cos(CAV.a * deg) * U, 1),
            round(st.handle.at[1] - l * Math.sin(CAV.a * deg) * U, 1),
          ];
          paint();
        }
        st.onPull?.(st.handle.len, st.handle.ang);
      },
    });
    tap(ctx, sc, 'corner', (id) => {
      ctx.touch?.();
      if (id.startsWith('sq-')) st.onSquare?.(id.slice(3));
      else st.onCorner?.(id);
    });
    // an edge touched: the edge NEAREST to the hand among those that answer (two edges from one corner are close
    // there) — read from the press's own point, so that his return (kit2d/resume.js) presses the same edge again
    const nearestEdge = (at) => {
      let best = null;
      let bestD = Infinity;
      for (const g of sh.svg.querySelectorAll('[data-mq-edge]')) {
        const i = Number(g.dataset.mqEdge);
        const e = st.cur.solid.edges[i];
        const a = P(st.cur, st.cur.solid.V[e.a]);
        const b = P(st.cur, st.cur.solid.V[e.b]);
        const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
        const t = Math.max(0, Math.min(1, ((at[0] - a[0]) * dx + (at[1] - a[1]) * dy) / (dx * dx + dy * dy || 1)));
        const d = Math.hypot(at[0] - a[0] - t * dx, at[1] - a[1] - t * dy);
        if (d < bestD) {
          bestD = d;
          best = i;
        }
      }
      return bestD <= 16 ? best : null;
    };
    const edgesLive = () => Boolean(st.cur && st.onEdge && !st.corners.some((k) => k.live) && !st.squareLive);
    slide(ctx, sc, {
      zone: (at) => {
        const i = edgesLive() ? nearestEdge(at) : null;
        return i === null ? null : `edge-${i}`;
      },
      live: (id) => id.startsWith('edge-') && edgesLive(),
      move: () => {},
      end: (id, at, start, moved) => {
        if (!moved) st.onEdge?.(Number(id.slice(5)));
      },
    });

    /** A solid started on the poster: the edges of `first` drawn (by default its front face). */
    const start = (
      id,
      { first = (p, q) => p[2] === 0 && q[2] === 0, solid = SOLIDS[id].make(), o = SOLIDS[id].o } = {},
    ) => {
      st.cur = {
        id,
        solid,
        o,
        drawn: solid.edges.map((e) => first(solid.V[e.a], solid.V[e.b])),
        dash: solid.edges.map(() => false),
        hit: false,
      };
    };
    /** The receding edges of a prism: the one from `corner` pulled, the others clicked; then the back face; → then. */
    const pullAll = (depth, then) => {
      const c = st.cur;
      const half = depth * CAV.k;
      const corner = SOLIDS[c.id].corner;
      st.handle = { at: P(c, corner), live: true, his: null, magnets: { half } };
      paint();
      showGesture(ctx, sh, T.pullQ, T.pullHow);
      let first = true;
      st.onPull = (len, ang) => {
        clearVerdict(ctx);
        if (Math.abs(ang - CAV.a) > 0.01 || Math.abs(len - half) > 0.01) {
          ctx.sfx.bad();
          ctx.learn.miss(Math.abs(len - depth) < 0.05 ? 'pleine-longueur' : 'pleine-longueur', {});
          ctx.say(T.pullNo(len, ang), 'bad');
          first = false;
          return;
        }
        if (first) ctx.learn.ok(KEY, 'choose');
        st.onPull = null;
        st.handle = null;
        const recede = (p, q) => p[0] === corner[0] && p[1] === corner[1] && q[0] === corner[0] && q[1] === corner[1];
        c.solid.edges.forEach((e, i) => {
          if (recede(c.solid.V[e.a], c.solid.V[e.b])) c.drawn[i] = true;
        });
        ctx.sfx.good();
        st.formula = `$${txtN(depth)} \\text{ cm} \\to ${txtN(half).replace(',', '{,}')} \\text{ cm, à } 45^\\circ$`;
        paint();
        ctx.say(T.pullOk, 'good');
        // the other corners of the front face follow, a click each
        const others = c.solid.V.map((p, i) => ({ p, i })).filter(
          ({ p }) => p[2] === 0 && !(p[0] === corner[0] && p[1] === corner[1]),
        );
        st.corners = others.map(({ p, i }) => ({ id: String(i), at: P(c, p), live: true, p }));
        gestureAfterVoice(ctx, sh, T.cornersQ, T.cornersHow);
        paint();
        st.onCorner = (id) => {
          const k = st.corners.find((x) => x.id === id && x.live);
          if (!k) return;
          k.live = false;
          ctx.sfx.tap?.();
          c.solid.edges.forEach((e, i) => {
            const [p, q] = [c.solid.V[e.a], c.solid.V[e.b]];
            if (p[0] === k.p[0] && p[1] === k.p[1] && q[0] === k.p[0] && q[1] === k.p[1] && p[2] !== q[2])
              c.drawn[i] = true;
          });
          st.corners = st.corners.filter((x) => x.live);
          if (!st.corners.length) {
            c.drawn = c.drawn.map(() => true);
            st.onCorner = null;
            paint();
            ctx.say(T.drawn, 'good');
            ctx.afterVoice(then, 500);
            return;
          }
          paint();
        };
      };
    };
    /** The hidden edges dashed by his taps; a seen edge refused with its reason; « J’ai fini » judged; → then. */
    const hideAll = (then, { onMissing = null } = {}) => {
      const c = st.cur;
      const hid = hiddenParts(c.solid);
      c.hit = true;
      c.tone = {};
      paint();
      const btn = ctx.button(T.hideBtn, `af-hide-${c.id}`, 'k2-btn--go');
      showGesture(ctx, sh, T.hideQ, T.hideHow);
      sh.dock.append(btn);
      let clean = true;
      st.onEdge = (i) => {
        ctx.touch?.();
        clearVerdict(ctx);
        if (!hid.edges[i] && !c.dash[i]) {
          clean = false;
          ctx.sfx.bad();
          ctx.learn.miss('pointilles', {});
          const f = c.solid.edges[i].faces.find((fi) => !hid.faces[fi]);
          ctx.say(T.seenNo(faceName(c.solid.normals[f], c.id)), 'bad');
          return;
        }
        c.dash[i] = !c.dash[i];
        ctx.sfx.tap?.();
        paint();
      };
      btn.onclick = () => {
        ctx.touch?.();
        clearVerdict(ctx);
        const left = hid.edges.map((h, i) => h && !c.dash[i]).indexOf(true);
        if (left >= 0) {
          clean = false;
          ctx.sfx.bad();
          ctx.learn.miss('pointilles', {});
          if (onMissing?.(left)) return;
          ctx.say(T.missing, 'bad');
          return;
        }
        btn.disabled = true;
        st.onEdge = null;
        c.hit = false;
        if (clean) ctx.learn.ok(KEY, 'read');
        ctx.sfx.good();
        st.done.push({ solid: c.solid, o: c.o, dash: [...c.dash] });
        st.cur = null;
        st.inset = false;
        paint();
        ctx.say(T.hideOk, 'good');
        ctx.afterVoice(then, 600);
      };
    };

    const goals = (k) =>
      sh.goals(
        [
          { text: T.goalStage, done: k > 0 },
          { text: T.goalAbri, done: k > 1 },
          { text: T.goalPyr, done: k > 2 },
        ],
        ctx.place.name,
      );

    // ── VIVRE 1: the estrade — the first mission, one gesture: pull ──
    const live1 = (next) => {
      start('estrade');
      paint();
      ctx.say(T.hello);
      ctx.afterVoice(() => {
        goals(0);
        ctx.say(T.stage);
        ctx.afterVoice(
          () =>
            pullAll(S.estrade.d, () =>
              hideAll(() => {
                goals(1);
                next();
              }),
            ),
          300,
        );
      }, 300);
    };

    // ── VIVRE 2: the abri — the left roof turns its back ──
    const live2 = (next) => {
      start('abri');
      st.formula = '';
      paint();
      ctx.say(T.abri);
      ctx.afterVoice(
        () =>
          pullAll(S.abri.L, () =>
            hideAll(
              () => {
                goals(2);
                next();
              },
              {
                // the left eave (0 ; 0 ; 0)–(0 ; 0 ; 13) still solid: the model tilted to the drawing's view
                onMissing: (i) => {
                  const e = st.cur.solid.edges[i];
                  const [p, q] = [st.cur.solid.V[e.a], st.cur.solid.V[e.b]];
                  if (p[0] === 0 && q[0] === 0 && p[1] === 0 && q[1] === 0 && !st.inset) {
                    st.inset = true;
                    paint();
                    ctx.say(T.tilt, 'bad');
                    return true;
                  }
                  return false;
                },
              },
            ),
          ),
        300,
      );
    };

    // ── VIVRE 3: the rope pyramid — four lateral edges to the apex ──
    const live3 = (next) => {
      const solid = pyramid(S.pyr.c, S.pyr.h);
      start('pyr', { solid, first: (p, q) => p[1] === 0 && q[1] === 0 });
      const c = st.cur;
      st.apex = P(c, solid.V[4]);
      st.centre = P(c, [S.pyr.c / 2, 0, S.pyr.c / 2]);
      st.formula = `$\\text{sommet : } ${S.pyr.h} \\text{ cm au-dessus du centre}$`;
      paint();
      ctx.say(T.pyr);
      st.corners = [0, 1, 2, 3].map((i) => ({ id: String(i), at: P(c, solid.V[i]), live: true, p: solid.V[i] }));
      paint();
      gestureAfterVoice(ctx, sh, T.pyrQ, T.pyrHow);
      st.onCorner = (id) => {
        const k = st.corners.find((x) => x.id === id && x.live);
        if (!k) return;
        ctx.sfx.tap?.();
        k.live = false;
        solid.edges.forEach((e, i) => {
          if ((e.a === Number(id) && e.b === 4) || (e.b === Number(id) && e.a === 4)) c.drawn[i] = true;
        });
        st.corners = st.corners.filter((x) => x.live);
        paint();
        if (st.corners.length) return;
        st.onCorner = null;
        st.apex = null;
        st.centre = null;
        paint();
        ctx.say(T.pyrOk, 'good');
        ctx.afterVoice(
          () =>
            hideAll(() => {
              goals(3);
              next();
            }),
          400,
        );
      };
    };

    // ── DIRE ──
    const dire = (next) => {
      sh.goals(null);
      st.formula = '$\\text{fuyante} = 0{,}5 \\times \\text{profondeur}$';
      paint();
      askChoice(ctx, sh, { q: T.dire1Q, id: 'af-dire1', list: S.dire1, key: KEY, form: 'explain' }, () => {
        ctx.say(T.named1, 'good');
        ctx.afterVoice(() => {
          askChoice(ctx, sh, { q: T.dire2Q, id: 'af-dire2', list: S.dire2, key: KEY, form: 'explain' }, () => {
            ctx.say(T.named2, 'good');
            ctx.afterVoice(next, 700);
          });
        }, 500);
      });
    };

    // ── PRÉVOIR: a length by eye, ONE edge pulled, his drawing on the true module; a new one after a miss ──
    const predict = (next) => {
      let k = 0;
      st.done = [];
      const deal = () => {
        const m = S.predict[k % S.predict.length];
        const solid = pave(m.w, m.h, m.d);
        const o = [300, 520];
        start(m.id, { solid, o });
        st.model = null;
        st.formula = `$\\text{profondeur : } ${m.d} \\text{ cm}$`;
        paint();
        const half = m.d * CAV.k;
        const lengths = [half, m.d, m.d * 2].map((v) => [String(v), `${txtN(v)} cm`]);
        askEstimate(ctx, sh, { q: T.estimateQ(m.name), choices: ctx.shuffle(lengths), id: `af-est-${k}` }, () => {
          st.handle = { at: P(st.cur, [m.w, m.h, 0]), live: true, his: null, magnets: { step: 0.5, half } };
          paint();
          showGesture(ctx, sh, T.pullAgainQ, T.pullHow);
          st.onPull = (len, ang) => {
            if (Math.abs(ang - CAV.a) > 0.01) {
              ctx.say(T.pullNo(len, ang), 'bad');
              return;
            }
            st.onPull = null;
            st.handle.live = false;
            st.model = { solid, o };
            paint();
            if (Math.abs(len - half) < 0.01) {
              ctx.sfx.good();
              if (k === 0) ctx.learn.ok(KEY, 'predict');
              st.cur.drawn = st.cur.drawn.map(() => true);
              st.cur.dash = hiddenParts(solid).edges;
              st.handle = null;
              paint();
              ctx.say(T.predOk, 'good');
              ctx.afterVoice(
                () =>
                  askChoice(ctx, sh, { q: T.whyQ, id: 'af-why', list: S.why, key: KEY, form: 'explain' }, () => {
                    ctx.say(T.whyOk, 'good');
                    st.model = null;
                    ctx.afterVoice(next, 700);
                  }),
                400,
              );
              return;
            }
            ctx.sfx.bad();
            ctx.learn.miss('pleine-longueur', {});
            ctx.say(T.predNo(len), 'bad');
            ctx.afterVoice(() => {
              k += 1;
              st.handle = null;
              deal();
            }, 1400);
          };
        });
      };
      ctx.say(T.predict);
      ctx.afterVoice(deal, 300);
    };

    // ── VARIER: the reverse — a drawn depth, its true one ──
    const reverse = (next) => {
      st.cur = null;
      st.model = null;
      const solid = pave(5, 2, S.reverse.real);
      st.done = [{ solid, o: [300, 520], dash: hiddenParts(solid).edges }];
      st.formula = `$\\text{fuyante dessinée : } 3{,}5 \\text{ cm}$`;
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
              id: 'af-rev',
              unit: 'cm',
              key: KEY,
              form: 'reverse',
              judge: (v) => (v === S.reverse.real ? true : { say: T.reverseNo(v), family: 'pleine-longueur' }),
            },
            () => {
              st.formula = `$3{,}5 \\div 0{,}5 = 7 \\text{ cm}$`;
              paint();
              ctx.say(T.reverseOk, 'good');
              ctx.afterVoice(next, 700);
            },
          ),
        300,
      );
    };

    // ── VARIER: the trap — a right angle on the top face ──
    const trap = (next) => {
      st.done = [];
      start('estrade', { first: () => true });
      st.cur.dash = hiddenParts(st.cur.solid).edges;
      st.who = ['Lila', 905];
      st.formula = '';
      paint();
      ctx.say(T.trap);
      ctx.afterVoice(
        () =>
          askChoice(ctx, sh, { q: T.trapQ, id: 'af-trap', list: S.trapList, key: KEY, form: 'decide' }, () => {
            st.squareLive = true;
            paint();
            showGesture(ctx, sh, T.squareQ, T.squareHow);
            st.onSquare = (id) => {
              st.squareLive = false;
              st.onSquare = null;
              const at = squareCorners().find((c) => c.id === id).at;
              // the angle drawn at that corner between the front edge and the receding one: 45° or 135°
              st.square = { at, ang: id === 'fl' ? CAV.a : 180 - CAV.a };
              ctx.sfx.tap?.();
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

    // ── VARIER: Arthur's abri — the 13 cm kept whole ──
    const arthur = (next) => {
      st.square = null;
      st.cur = null;
      const solid = abriSolid();
      st.done = [];
      st.who = ['Arthur', 905];
      st.formula = '$13 \\text{ cm} \\to 13 \\text{ cm}$';
      paint();
      // Arthur's drawing: k = 1
      const drawn = cavSvg(solid, [300, 560], { k: 1, dash: hiddenParts(solid, 1).edges });
      sc.set('things', drawn + sc.layers.things.innerHTML);
      ctx.say(T.arthur);
      ctx.afterVoice(
        () =>
          askChoice(ctx, sh, { q: T.arthurQ, id: 'af-arthur', list: S.arthurList, key: KEY, form: 'choose' }, () => {
            ctx.say(T.arthurOk, 'good');
            ctx.afterVoice(next, 700);
          }),
        300,
      );
    };

    // ── ÉCRIRE ──
    const ecrire = () => {
      sh.setDock();
      st.done = [];
      st.cur = null;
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
