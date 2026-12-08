/**
 * « L’ATELIER DES TRIANGLES SEMBLABLES » — the workbench's tool of its lesson (`tools.js`) (id `similar-atelier`). Two
 * triangles of a real situation (or his own, « À moi »): ABC and its enlargement — or its « sosie », a triangle that
 * looks alike and is not. Five views of the same mathematics, as tabs:
 *   Superposer   he drags, turns, turns over and resizes the copy until it covers ABC; the angles are coloured arcs,
 *                the three quotients live bars that move together exactly when the sides are proportional;
 *   Agrandir     k from ½ to 3: the image paved by copies of ABC (k = 2 → 4, k = 3 → 9), lengths × k, angles kept;
 *   Homologues   he links an angle of ABC to an angle of the other (drag or two taps): the sides they face light up
 *                together and the table of quotients fills;
 *   Deux angles  two angles set on each triangle, the third follows; laid on ABC, the other covers it or not;
 *   Détective    three numbers against three, ranked or in the order given: proportional or not.
 * Beside it, « Dans la vraie vie » measures the situation (a scale model, a map, a shadow…). Nothing is asked, judged,
 * counted or kept: `state` lives while the lab is open. The mathematics and the words: `../similarAtelier.js`.
 */
import { useEffect, useRef, useState } from 'react';
import MathText from '../../../components/MathText';
import { Atelier, Chips, Go, Panel, Situations, Stepper, Tabs, Tex } from './labKit';
import { Pic } from './similarPictures';
import {
  COVER,
  FREE_K,
  NB,
  SCALE_KS,
  SITUATIONS,
  addLink,
  anglesTex,
  angleRange,
  centroid,
  chainTex,
  coverOf,
  coverWords,
  detStart,
  detTex,
  detWords,
  detective,
  drawTri,
  facing,
  firstLinks,
  fitOf,
  freeSit,
  fromAngles,
  hat,
  isTriangle,
  laidAngles,
  ladderOf,
  lenTex,
  linksKey,
  nudge,
  numTex,
  numText,
  order,
  pairOf,
  pairWords,
  rankLinks,
  ratioTex,
  rowOf,
  sameAngles,
  scaleWords,
  setFreeSide,
  situationOf,
  snapPose,
  snapR,
  startPose,
  stepR,
  tilesOf,
  turnOf,
  twoStart,
  twoWords,
} from '../similarAtelier';
import './similarAtelier.css';

const VIEWS = [
  { id: 'cover', label: 'Superposer' },
  { id: 'scale', label: 'Agrandir' },
  { id: 'pair', label: 'Homologues' },
  { id: 'two', label: 'Deux angles' },
  { id: 'detect', label: 'Détective' },
];
/** One colour per different angle of ABC; an angle wears it only when it is equal. */
const INK = ['#e0524f', '#2fae6b', '#7b5bd6'];
const DIM = '#b8c1d9';
const fx = (v) => v.toFixed(2);
const poly = (pts) => pts.map((p) => `${fx(p.x)},${fx(p.y)}`).join(' ');
const sub = (p, q) => ({ x: p.x - q.x, y: p.y - q.y });
/** A point pushed away from (d > 0) or towards (d < 0) the centre g by |d|. */
const push = (p, g, d) => {
  const v = sub(p, g);
  const n = Math.hypot(v.x, v.y) || 1;
  return { x: p.x + (v.x / n) * d, y: p.y + (v.y / n) * d };
};

// ───────────────────────── the situations, the state ─────────────────────────

const FREE0 = { sides: [4, 6, 5], k: 1.5 };
const sitOf = (id, free) => (id === 'free' ? freeSit(free.sides, free.k) : situationOf(id));
/** What a situation (or the twin) opens with: the copy on the right, a first link, its angles, its two lists. */
function fresh(sit, twin) {
  return {
    pose: startPose(sit),
    links: firstLinks(pairOf(sit, twin)),
    two: { ...twoStart(sit), laid: false },
    det: { ...detStart(sit, twin), ranked: true },
    x: sit.bench?.x0 ?? null,
  };
}
const START = { sit: 'free', view: 'cover', twin: false, ks: 2, free: FREE0, ...fresh(sitOf('free', FREE0), false) };

// ───────────────────────── drawing helpers ─────────────────────────

/** The small arc of the angle at V between the rays to P and Q (a square when it is right). */
function arcPath(V, P, Q, r, right) {
  const u = sub(P, V);
  const v = sub(Q, V);
  const nu = Math.hypot(u.x, u.y) || 1;
  const nv = Math.hypot(v.x, v.y) || 1;
  const s0 = { x: V.x + (u.x / nu) * r, y: V.y + (u.y / nu) * r };
  const s1 = { x: V.x + (v.x / nv) * r, y: V.y + (v.y / nv) * r };
  if (right) {
    const k = r * 0.7;
    const a = { x: V.x + (u.x / nu) * k, y: V.y + (u.y / nu) * k };
    const b = { x: V.x + (v.x / nv) * k, y: V.y + (v.y / nv) * k };
    return `M ${fx(a.x)} ${fx(a.y)} L ${fx(a.x + b.x - V.x)} ${fx(a.y + b.y - V.y)} L ${fx(b.x)} ${fx(b.y)}`;
  }
  const sweep = u.x * v.y - u.y * v.x > 0 ? 1 : 0;
  return `M ${fx(s0.x)} ${fx(s0.y)} A ${r} ${r} 0 0 ${sweep} ${fx(s1.x)} ${fx(s1.y)}`;
}
/** A triangle in the SVG: its surface, its arcs (one colour per vertex), its sides (thick in a colour when lit). */
function TriShape({ pts, tone, arcs, ang, r = 16, lit = [], id, ...rest }) {
  return (
    <g className={`sa-tri sa-tri--${tone}`} data-lab-tri={id} {...rest}>
      <polygon points={poly(pts)} className="sa-tri__face" />
      {lit.map((c, j) =>
        c ? (
          <line
            key={`l${j}`}
            x1={fx(pts[j].x)}
            y1={fx(pts[j].y)}
            x2={fx(pts[(j + 1) % 3].x)}
            y2={fx(pts[(j + 1) % 3].y)}
            stroke={c}
            className="sa-tri__lit"
          />
        ) : null,
      )}
      {arcs.map((c, i) => (
        <path
          key={`a${i}`}
          d={arcPath(pts[i], pts[(i + 1) % 3], pts[(i + 2) % 3], r, Math.abs(ang[i] - 90) < 1e-6)}
          stroke={c}
          className="sa-tri__arc"
          data-lab-arc={`${id}:${i}:${c === DIM ? 'none' : 'ink'}`}
        />
      ))}
    </g>
  );
}
/** The size of a box on screen (its fallback on the server and before the first measure). */
function useBox(ref, fallback) {
  const [size, setSize] = useState(fallback);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver(([e]) =>
      setSize({ w: Math.max(120, Math.round(e.contentRect.width)), h: Math.max(80, Math.round(e.contentRect.height)) }),
    );
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);
  return size;
}
/**
 * A board: it takes all the room its view leaves (it stretches with the stage) and draws a world of W × H units in it,
 * as large as fits, centred. `labels` ([{ key, x, y, tex, cls }] in world units) are KaTeX above it, at a fixed size in
 * px whatever the scale. `gRef` gets the world's group: a pointer read through it lands in world units.
 */
function Board({ W, H, label, labels = [], gRef, className = '', children, extra }) {
  const box = useRef(null);
  const { w, h } = useBox(box, { w: W, h: H });
  const sc = Math.min(w / W, h / H);
  const ox = (w - W * sc) / 2;
  const oy = (h - H * sc) / 2;
  return (
    <div ref={box} className={`sa-board ${className}`}>
      <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="sa-svg" role="img" aria-label={label}>
        <g ref={gRef} transform={`translate(${fx(ox)} ${fx(oy)}) scale(${sc.toFixed(4)})`}>
          {children}
        </g>
      </svg>
      {labels.map((l) => (
        <span
          key={l.key}
          className={`sa-label ${l.cls ?? ''}`}
          style={{ left: `${fx(ox + l.x * sc)}px`, top: `${fx(oy + l.y * sc)}px` }}
        >
          <Tex>{l.tex}</Tex>
        </span>
      ))}
      {extra}
    </div>
  );
}
/** A triangle fitted in a box (its bounding box centred on cx, cy), turned and turned over: its points and scale. */
function fitIn(sides, { cx, cy, w, h }, rot = 0, sx = 1, g0 = null) {
  const raw = drawTri(sides, { x: 0, y: 0, g: 1, rot, sx });
  const xs = raw.map((p) => p.x);
  const ys = raw.map((p) => p.y);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const g = g0 ?? Math.min(w / (x1 - x0), h / (y1 - y0));
  return { g, pts: raw.map((p) => ({ x: cx + (p.x - (x0 + x1) / 2) * g, y: cy + (p.y - (y0 + y1) / 2) * g })) };
}
/** The letters (outside, at `out` px) and side lengths (`side` px off the side: > 0 outside, < 0 inside) of a triangle. */
function labelsOf(pts, names, lengths, { out = 16, side = 14, tag, cls = '' }) {
  const g = centroid(pts);
  const items = names
    .split('')
    .map((n, i) => ({ key: `${tag}v${n}`, ...push(pts[i], g, out), tex: n, cls: `${cls} is-vertex` }));
  if (lengths)
    lengths.forEach((t, j) => {
      const m = { x: (pts[j].x + pts[(j + 1) % 3].x) / 2, y: (pts[j].y + pts[(j + 1) % 3].y) / 2 };
      items.push({ key: `${tag}s${j}`, ...push(m, g, side), tex: t, cls: `${cls} is-side` });
    });
  return items;
}

/** The live bars: one row per quotient, a mark at `mark` (« même longueur »). */
function Bars({ rows, max, mark, markLabel, id }) {
  return (
    <div className="sa-bars" data-lab-bars={id}>
      {mark != null ? (
        <div className="sa-bar sa-bar--head">
          <span />
          <span className="sa-bar__track is-head">
            <em style={{ left: `${(mark / max) * 100}%` }}>{markLabel}</em>
          </span>
          <span />
        </div>
      ) : null}
      {rows.map((r) => (
        <div key={r.id} className={`sa-bar${r.hit ? ' is-hit' : ''}`} data-lab-bar={`${r.id}:${r.data}`}>
          <span className="sa-bar__tex">
            <Tex>{r.tex}</Tex>
          </span>
          <span className="sa-bar__track">
            <i className="sa-bar__fill" style={{ width: `${Math.min(100, (r.v / max) * 100)}%` }} />
            {mark != null ? <i className="sa-bar__mark" style={{ left: `${(mark / max) * 100}%` }} /> : null}
          </span>
          <b className="sa-bar__val">
            <Tex>{r.show}</Tex>
          </b>
        </div>
      ))}
    </div>
  );
}

/** Eases a pose towards its target (a few frames); at once while dragged, under reduced motion and on the server. */
function useTween(target, instant) {
  const [shown, setShown] = useState(target);
  const cur = useRef(target);
  const key = Object.values(target).join(',');
  useEffect(() => {
    const from = cur.current;
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (instant || reduce) {
      cur.current = target;
      setShown(target);
      return undefined;
    }
    let raf = 0;
    const t0 = performance.now();
    const tick = (t) => {
      const a = Math.min(1, (t - t0) / 280);
      const e = 1 - (1 - a) ** 3;
      const v = Object.fromEntries(Object.keys(target).map((n) => [n, from[n] + (target[n] - from[n]) * e]));
      cur.current = v;
      setShown(v);
      if (a < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [key, instant]); // eslint-disable-line react-hooks/exhaustive-deps
  return shown;
}
/** A pointer's place in the board's own units. */
function toBoard(svg, e) {
  const m = svg?.getScreenCTM?.();
  if (!m) return null;
  const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
  return { x: p.x, y: p.y };
}

// ───────────────────────── the atelier ─────────────────────────

export function SimilarAtelier({ state, setState }) {
  const s = { ...START, ...(state ?? {}) };
  const sit = sitOf(s.sit, s.free);
  const P = pairOf(sit, s.twin);
  const put = (patch) =>
    setState((w) => {
      const cur = { ...START, ...(w ?? {}) };
      return { ...cur, ...(typeof patch === 'function' ? patch(cur) : patch) };
    });
  const svgRef = useRef(null);
  const spin = useRef({ last: 0, acc: 0 });
  const [drag, setDrag] = useState(null);
  const [pending, setPending] = useState(null);

  // —— « Superposer » ——
  const ladder = ladderOf(sit.k);
  const C = coverOf(sit, P, s.pose);
  const shown = useTween(
    { x: s.pose.x, y: s.pose.y, rot: s.pose.rot, sx: s.pose.flip ? -1 : 1, r: s.pose.r },
    drag != null,
  );
  const t1Cover = drawTri(sit.small, { ...COVER.c1, g: C.g1 });
  const t2Cover = drawTri(P.t2.s, {
    x: shown.x,
    y: shown.y,
    g: (C.g1 * sit.f) / shown.r,
    rot: shown.rot,
    sx: shown.sx,
  });
  const g2c = centroid(t2Cover);
  const turnAt = push(t2Cover[0], g2c, 52);
  const sizeAt = push(t2Cover[1], g2c, 52);
  const setPose = (patch) => put((cur) => ({ pose: { ...cur.pose, ...patch } }));
  const nudgePose = (dx, dy) =>
    put((cur) => ({
      pose: snapPose({
        ...cur.pose,
        x: Math.max(10, Math.min(COVER.w - 10, cur.pose.x + dx)),
        y: Math.max(10, Math.min(COVER.h - 10, cur.pose.y + dy)),
      }),
    }));
  const turn = (d) => put((cur) => ({ pose: { ...cur.pose, rot: Math.round(cur.pose.rot / 15) * 15 + d } }));
  const coverKey = (e) => {
    const map = {
      ArrowLeft: () => nudgePose(-8, 0),
      ArrowRight: () => nudgePose(8, 0),
      ArrowUp: () => nudgePose(0, -8),
      ArrowDown: () => nudgePose(0, 8),
      r: () => turn(15),
      R: () => turn(-15),
      f: () => setPose({ flip: !s.pose.flip }),
      '+': () => setPose({ r: stepR(s.pose.r, -1, ladder) }),
      '-': () => setPose({ r: stepR(s.pose.r, 1, ladder) }),
    };
    if (!map[e.key]) return;
    e.preventDefault();
    map[e.key]();
  };

  // —— dragging: the copy, its turning handle, its size handle; a link between two angles ——
  const begin = (kind, e, extra = {}) => {
    if (e.button > 0) return;
    const p = toBoard(svgRef.current, e);
    if (!p) return;
    e.preventDefault();
    e.stopPropagation();
    const c = { x: s.pose.x, y: s.pose.y };
    spin.current = { last: Math.atan2(p.y - c.y, p.x - c.x), acc: 0 };
    setDrag({
      kind,
      p0: p,
      p,
      moved: false,
      x0: s.pose.x,
      y0: s.pose.y,
      rot0: s.pose.rot,
      r0: s.pose.r,
      d0: Math.hypot(p.x - c.x, p.y - c.y) || 1,
      ...extra,
    });
  };
  const live = useRef({});
  const pairPts = useRef({ t1: [], t2: [] });
  const finish = (d) => {
    if (d.kind === 'move') put((cur) => ({ pose: snapPose(cur.pose) }));
    else if (d.kind === 'turn') put((cur) => ({ pose: { ...cur.pose, rot: Math.round(cur.pose.rot / 15) * 15 } }));
    else if (d.kind === 'size') put((cur) => ({ pose: { ...cur.pose, r: snapR(cur.pose.r, ladder) } }));
    else if (d.kind === 'link') {
      const other = d.side === 1 ? pairPts.current.t2 : pairPts.current.t1;
      const hit = d.moved ? other.findIndex((q) => Math.hypot(q.x - d.p.x, q.y - d.p.y) < 30) : -1;
      if (hit >= 0) {
        put((cur) => ({ links: addLink(cur.links, d.side === 1 ? d.i : hit, d.side === 1 ? hit : d.i) }));
        setPending(null);
      } else if (!d.moved) tap(d.side, d.i);
    }
  };
  live.current = { finish, drag };
  const dragging = drag != null;
  useEffect(() => {
    if (!dragging) return undefined;
    const move = (e) => {
      const d = live.current.drag;
      const p = toBoard(svgRef.current, e);
      if (!d || !p) return;
      const moved = d.moved || Math.hypot(p.x - d.p0.x, p.y - d.p0.y) > 4;
      setDrag({ ...d, p, moved });
      if (d.kind === 'move')
        put((cur) => ({
          pose: {
            ...cur.pose,
            x: Math.max(10, Math.min(COVER.w - 10, d.x0 + p.x - d.p0.x)),
            y: Math.max(10, Math.min(COVER.h - 10, d.y0 + p.y - d.p0.y)),
          },
        }));
      else if (d.kind === 'turn') {
        // the turns add up, so that the copy follows the hand round and round
        const t = spin.current;
        const a = Math.atan2(p.y - d.y0, p.x - d.x0);
        const da = a - t.last;
        t.acc += Math.atan2(Math.sin(da), Math.cos(da));
        t.last = a;
        put((cur) => ({ pose: { ...cur.pose, rot: d.rot0 + (t.acc * 180) / Math.PI } }));
      } else if (d.kind === 'size') {
        const dist = Math.hypot(p.x - d.x0, p.y - d.y0) || 1;
        const lad = ladderOf(live.current.k);
        const r = Math.max(lad[0], Math.min(lad.at(-1), (d.r0 * d.d0) / dist));
        put((cur) => ({ pose: { ...cur.pose, r } }));
      }
    };
    const up = () => {
      const d = live.current.drag;
      setDrag(null);
      if (d) live.current.finish(d);
    };
    const cancel = () => setDrag(null);
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', cancel);
    return () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', cancel);
    };
  }, [dragging]); // eslint-disable-line react-hooks/exhaustive-deps
  live.current.k = sit.k;

  // —— « Homologues »: two taps make a link ——
  function tap(side, i) {
    if (pending && pending.side !== side) {
      const [a, b] = side === 1 ? [i, pending.i] : [pending.i, i];
      put((cur) => ({ links: addLink(cur.links, a, b) }));
      setPending(null);
    } else setPending(pending && pending.side === side && pending.i === i ? null : { side, i });
  }

  // —— the situations, the twin, his own triangle ——
  const pick = (id) => {
    const next = sitOf(id, s.free);
    setPending(null);
    put({ sit: id, twin: false, ...fresh(next, false) });
  };
  const setTwin = (id) => {
    const twin = id === 'twin';
    setPending(null);
    put({ twin, links: firstLinks(pairOf(sit, twin)), det: { ...detStart(sit, twin), ranked: true } });
  };
  const setFree = (free) => put({ free, ...fresh(sitOf('free', free), s.twin) });

  // ───────────────────────── the views ─────────────────────────

  const unitCap = sit.u1 === sit.u2 ? `en ${sit.u1}` : `ABC en ${sit.u1}, ${P.t2.names} en ${sit.u2}`;

  const coverView = () => {
    const lab = [
      ...labelsOf(t1Cover, 'ABC', sit.small.map(lenTex), { tag: 'a', cls: 'is-a' }),
      // its letters just outside its vertices (the handles further out on the same rays); laid on ABC, ABC's speak
      ...labelsOf(t2Cover, P.t2.names, P.t2.s.map(lenTex), { tag: 'b', out: 18, side: -16, cls: 'is-b' }).filter(
        (l) => !C.covers || !l.cls.includes('is-vertex'),
      ),
    ];
    const rows = P.ranked.map((r, n) => ({
      id: n,
      data: fx(C.bars[n]),
      tex: `\\dfrac{${P.t2.sides[r.i2]}}{${P.t1.sides[r.i1]}} = ${ratioTex(r.q)}`,
      v: C.bars[n],
      show: `${Math.abs(C.bars[n] - 1) < 1e-9 ? '' : '\\approx '}${numTex(C.bars[n])}`,
      hit: Math.abs(C.bars[n] - 1) < 1e-9,
    }));
    const handle = (kind, at, glyph, label) => (
      <g
        className={`sa-handle sa-handle--${kind}`}
        onPointerDown={(e) => begin(kind, e)}
        data-lab-drag={kind}
        aria-label={label}
      >
        <circle cx={fx(at.x)} cy={fx(at.y)} r="13" />
        <text x={fx(at.x)} y={fx(at.y + 5)} textAnchor="middle">
          {glyph}
        </text>
      </g>
    );
    return (
      <div className="sa-view sa-view--cover">
        <Board
          W={COVER.w}
          H={COVER.h}
          label="Les deux triangles"
          labels={lab}
          gRef={svgRef}
          className={C.covers ? 'is-covered' : ''}
          extra={
            <>
              <span className="sa-board__cap">{unitCap}</span>
              {C.covers ? (
                <span className="sa-board__done" data-lab-cover-done>
                  Il le recouvre exactement
                </span>
              ) : null}
            </>
          }
        >
          <circle cx={COVER.c1.x} cy={COVER.c1.y} r="5" className="sa-target" />
          <TriShape pts={t1Cover} tone="a" arcs={P.c1.map((c) => INK[c])} ang={P.t1.ang} id="t1" />
          <TriShape
            pts={t2Cover}
            tone="b"
            arcs={P.c2.map((c) => (c < 0 ? DIM : INK[c]))}
            ang={P.t2.ang}
            r={24}
            id="t2"
            className={`sa-tri sa-tri--b sa-grab${drag?.kind === 'move' ? ' is-held' : ''}${C.covers ? ' is-covering' : ''}`}
            tabIndex={0}
            role="group"
            aria-label={`Le triangle ${P.t2.names}${NB}: flèches pour le glisser, R pour le tourner, F pour le retourner, + et − pour sa taille`}
            onKeyDown={coverKey}
            onPointerDown={(e) => begin('move', e)}
            data-lab-drag="t2"
          />
          {handle('turn', turnAt, '↻', 'Tourner en glissant')}
          {handle('size', sizeAt, '⤡', 'Changer la taille en glissant')}
        </Board>
        <div className="sa-pad" role="group" aria-label="Déplacer la copie">
          <span className="sa-pad__group">
            <button type="button" onClick={() => nudgePose(-8, 0)} aria-label="À gauche" data-lab-btn="left">
              ◀
            </button>
            <button type="button" onClick={() => nudgePose(0, -8)} aria-label="En haut" data-lab-btn="up">
              ▲
            </button>
            <button type="button" onClick={() => nudgePose(0, 8)} aria-label="En bas" data-lab-btn="down">
              ▼
            </button>
            <button type="button" onClick={() => nudgePose(8, 0)} aria-label="À droite" data-lab-btn="right">
              ▶
            </button>
          </span>
          <span className="sa-pad__group">
            <button type="button" onClick={() => turn(-15)} aria-label="Tourner à gauche" data-lab-btn="turn-">
              ↺
            </button>
            <output className="sa-pad__val" data-lab-value="rot">
              <Tex>{`${turnOf(s.pose.rot)}^\\circ`}</Tex>
            </output>
            <button type="button" onClick={() => turn(15)} aria-label="Tourner à droite" data-lab-btn="turn+">
              ↻
            </button>
            <button
              type="button"
              className={s.pose.flip ? 'is-on' : ''}
              onClick={() => setPose({ flip: !s.pose.flip })}
              aria-label="Retourner"
              data-lab-btn="flip"
            >
              ⇋
            </button>
          </span>
          <span className="sa-pad__group">
            <button
              type="button"
              onClick={() => setPose({ r: stepR(s.pose.r, -1, ladder) })}
              aria-label="Plus grande"
              data-lab-btn="bigger"
            >
              +
            </button>
            <output className="sa-pad__val is-wide" data-lab-value="r">
              <Tex>{`\\div\\,${numTex(snapR(s.pose.r, ladder))}`}</Tex>
            </output>
            <button
              type="button"
              onClick={() => setPose({ r: stepR(s.pose.r, 1, ladder) })}
              aria-label="Plus petite"
              data-lab-btn="smaller"
            >
              −
            </button>
          </span>
          <Go quiet onClick={() => setPose({ ...COVER.c1 })} data-lab-go="place">
            Poser sur ABC
          </Go>
        </div>
        <Bars id="cover" rows={rows} max={2} mark={1} markLabel="même longueur que ABC" />
      </div>
    );
  };

  const scaleView = () => {
    const k = s.ks;
    const T = tilesOf(sit.small, k);
    const [A0, B0, C0] = tilesOf(sit.small, 1).tiles[0].pts;
    const xs = [A0.x, B0.x, C0.x];
    const W = 420;
    const H = 380;
    // the larger of ABC and its image fills 85 % of the board, whatever k
    const m = Math.max(k, 1);
    const [x0, x1] = [Math.min(...xs), Math.max(...xs)];
    const g = 0.85 * Math.min(W / (m * (x1 - x0)), H / (m * C0.y));
    const S = (p) => ({ x: W / 2 + (p.x - (m * (x0 + x1)) / 2) * g, y: H / 2 - (p.y - (m * C0.y) / 2) * g });
    const img = [A0, B0, C0].map((p) => S({ x: p.x * k, y: p.y * k }));
    const base = [A0, B0, C0].map(S);
    const ang = P.t1.ang;
    const lab = [
      ...labelsOf(
        img,
        'ABC',
        sit.small.map((v) => lenTex(v * k)),
        { tag: 'i', side: 16, cls: 'is-b' },
      ),
    ].map((l) => (l.cls.includes('is-vertex') ? { ...l, tex: l.tex === 'A' ? 'A' : `${l.tex}'` } : l));
    return (
      <div className="sa-view sa-view--scale">
        <div className="sa-scale-main">
          <Board
            W={W}
            H={H}
            label="L’image pavée"
            labels={lab}
            extra={
              <span className="sa-board__cap">{`ABC en pointillé, son image ${k === 1 ? 'est ABC' : `× ${numText(k)}`}`}</span>
            }
          >
            <g key={`k${k}`}>
              {T.tiles.map((t, n) => (
                <polygon
                  key={n}
                  points={poly(t.pts.map(S))}
                  className={`sa-tile${t.up ? ' is-up' : ''}`}
                  style={{ animationDelay: `${n * 35}ms` }}
                  data-lab-tile={n}
                />
              ))}
            </g>
            <TriShape pts={img} tone="b" arcs={P.c1.map((c) => INK[c])} ang={ang} r={22} id="image" />
            <polygon points={poly(base)} className="sa-origin" />
          </Board>
          <div className="sa-scale-side">
            <span className="sa-count" data-lab-count={T.count}>
              <b>
                <Tex>{T.quarter ? `${T.count} \\times \\dfrac{1}{4}` : String(T.count)}</Tex>
              </b>
              <small>{T.quarter ? 'quarts de ABC' : T.count > 1 ? 'triangles comme ABC' : 'triangle'}</small>
            </span>
            <span className="sa-scale-fact">
              <small>longueurs</small>
              <Tex>{`\\times ${numTex(k)}`}</Tex>
            </span>
            <span className="sa-scale-fact">
              <small>angles</small>
              <Tex>{'='}</Tex>
            </span>
            <span className="sa-scale-fact">
              <small>aire</small>
              <Tex>{`\\times ${numTex(k * k)}`}</Tex>
            </span>
          </div>
        </div>
        <div className="sa-row">
          <Chips
            name="k"
            label="Coefficient"
            items={SCALE_KS.map((v) => ({ id: String(v), label: <Tex>{`k = ${numTex(v)}`}</Tex> }))}
            on={String(k)}
            onPick={(v) => put({ ks: Number(v) })}
          />
        </div>
      </div>
    );
  };

  const pairView = () => {
    const W = 530;
    const H = 220;
    const a = fitIn(P.t1.s, { cx: 132, cy: 112, w: 140, h: 136 }).pts;
    const b = fitIn(P.t2.s, { cx: 398, cy: 112, w: 180, h: 160 }, sit.turn, sit.flip ? -1 : 1).pts;
    pairPts.current = { t1: a, t2: b };
    const linkOf1 = (i) => s.links.find((l) => l[0] === i);
    const linkOf2 = (j) => s.links.find((l) => l[1] === j);
    const arcs1 = [0, 1, 2].map((i) => (linkOf1(i) ? INK[i] : DIM));
    const arcs2 = [0, 1, 2].map((j) => (linkOf2(j) ? INK[linkOf2(j)[0]] : DIM));
    const lit1 = [0, 1, 2].map((jSide) => {
      const l = s.links.find(([i]) => facing(i) === jSide);
      return l ? INK[l[0]] : null;
    });
    const lit2 = [0, 1, 2].map((jSide) => {
      const l = s.links.find(([, j]) => facing(j) === jSide);
      return l ? INK[l[0]] : null;
    });
    const vertex = (side, pts, i, name) => {
      const on = pending && pending.side === side && pending.i === i;
      return (
        <g
          key={`${side}${i}`}
          className={`sa-vtx${on ? ' is-on' : ''}`}
          tabIndex={0}
          role="button"
          aria-label={`L’angle de sommet ${name}`}
          onPointerDown={(e) => begin('link', e, { side, i })}
          onKeyDown={(e) => {
            if (e.key !== 'Enter' && e.key !== ' ') return;
            e.preventDefault();
            tap(side, i);
          }}
          data-lab-link={name}
        >
          <circle cx={fx(pts[i].x)} cy={fx(pts[i].y)} r="15" />
        </g>
      );
    };
    const band =
      drag?.kind === 'link' && drag.moved ? { from: drag.side === 1 ? a[drag.i] : b[drag.i], to: drag.p } : null;
    const lab = [
      ...labelsOf(a, 'ABC', sit.small.map(lenTex), { tag: 'a', out: 22, cls: 'is-a' }),
      ...labelsOf(b, P.t2.names, P.t2.s.map(lenTex), { tag: 'b', out: 22, cls: 'is-b' }),
    ];
    const rows = [0, 1, 2].map((i) => {
      const l = linkOf1(i);
      return l ? rowOf(P, l) : { i, none: true };
    });
    return (
      <div className="sa-view sa-view--pair">
        <Board
          W={W}
          H={H}
          label="Relier les angles"
          labels={lab}
          gRef={svgRef}
          extra={<span className="sa-board__cap">{unitCap}</span>}
        >
          <line x1="265" x2="265" y1="14" y2={H - 14} className="sa-sep" />
          {s.links.map(([i, j]) => (
            <line
              key={`k${i}`}
              x1={fx(a[i].x)}
              y1={fx(a[i].y)}
              x2={fx(b[j].x)}
              y2={fx(b[j].y)}
              stroke={INK[i]}
              className="sa-link"
            />
          ))}
          <TriShape pts={a} tone="a" arcs={arcs1} ang={P.t1.ang} lit={lit1} id="t1" />
          <TriShape pts={b} tone="b" arcs={arcs2} ang={P.t2.ang} lit={lit2} id="t2" />
          {band ? (
            <line x1={fx(band.from.x)} y1={fx(band.from.y)} x2={fx(band.to.x)} y2={fx(band.to.y)} className="sa-band" />
          ) : null}
          {[0, 1, 2].map((i) => vertex(1, a, i, P.t1.names[i]))}
          {[0, 1, 2].map((j) => vertex(2, b, j, P.t2.names[j]))}
        </Board>
        <div className="sa-angles">
          <span>
            <Tex>{anglesTex(P.t1)}</Tex>
          </span>
          <span>
            <Tex>{anglesTex(P.t2)}</Tex>
          </span>
        </div>
        <table className="sa-table" data-lab-table>
          <thead>
            <tr>
              <th>Les angles reliés</th>
              <th>Les côtés en face</th>
              <th>Leur quotient</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) =>
              r.none ? (
                <tr key={r.i} className="is-empty">
                  <td colSpan={3}>
                    <MathText>{`$${hat(P.t1.names[r.i])}$ n’est relié à rien.`}</MathText>
                  </td>
                </tr>
              ) : (
                <tr key={r.i} style={{ '--sa-ink': INK[r.i] }} data-lab-row={`${P.t1.names[r.i]}:${P.t2.names[r.j]}`}>
                  <td>
                    <Tex>{`${hat(P.t1.names[r.i])} ${r.eqAngle ? '=' : '\\neq'} ${hat(P.t2.names[r.j])}`}</Tex>
                  </td>
                  <td>
                    <Tex>{`${r.s1} \\leftrightarrow ${r.s2}`}</Tex>
                  </td>
                  <td>
                    <Tex>{`\\dfrac{${r.s2}}{${r.s1}} = ${ratioTex(r.q)}`}</Tex>
                  </td>
                </tr>
              ),
            )}
          </tbody>
        </table>
        <div className="sa-row">
          <Go quiet onClick={() => put({ links: rankLinks(P) })} data-lab-go="rank">
            Relier par la taille des angles
          </Go>
          <Go quiet disabled={!s.links.length} onClick={() => put({ links: [] })} data-lab-clear>
            Effacer les liens
          </Go>
        </div>
      </div>
    );
  };

  const two = s.two;
  const T1 = fromAngles(two.a1, two.b1, 5);
  const T2 = fromAngles(two.a2, two.b2, two.base2);
  const twoSame = sameAngles(T1.ang, T2.ang);
  const twoView = () => {
    const W = 530;
    const H = 230;
    // one scale for both (DE changes the size), each centred in its half, under the button
    const box1 = { cx: 132, cy: 130, w: 210, h: 140 };
    const box2 = { ...box1, cx: 398 };
    const g = Math.min(fitIn(T1.s, box1).g, fitIn(T2.s, box2).g);
    const a = fitIn(T1.s, box1, 0, 1, g).pts;
    const b = fitIn(T2.s, box2, 0, 1, g).pts;
    const [m0, m1] = laidAngles(T1.ang, T2.ang);
    const ab = Math.hypot(a[1].x - a[0].x, a[1].y - a[0].y);
    const L = (ab * Math.sin((m1 * Math.PI) / 180)) / Math.sin(((180 - m0 - m1) * Math.PI) / 180);
    const ghost = [
      a[0],
      a[1],
      { x: a[0].x + L * Math.cos((m0 * Math.PI) / 180), y: a[0].y - L * Math.sin((m0 * Math.PI) / 180) },
    ];
    const cls = (angs) => angs.map((v) => [...T1.ang].sort((p, q) => p - q).findIndex((x) => Math.abs(x - v) < 1e-6));
    const ink1 = cls(T1.ang).map((c) => INK[c]);
    const ink2 = cls(T2.ang).map((c) => (c < 0 ? DIM : INK[c]));
    const o1 = order(T1.s);
    const o2 = order(T2.s);
    const qs = o1.map((i, n) => T2.s[o2[n]] / T1.s[i]);
    const max = Math.max(...qs) * 1.15;
    const rows = o1.map((i, n) => ({
      id: n,
      data: fx(qs[n]),
      tex: `\\dfrac{${['DE', 'EF', 'DF'][o2[n]]}}{${['AB', 'BC', 'AC'][i]}}`,
      v: qs[n],
      show: ratioTex(qs[n]),
      hit: twoSame,
    }));
    const lab = [
      ...labelsOf(a, 'ABC', T1.s.map(lenTex), { tag: 'a', cls: 'is-a' }),
      ...labelsOf(b, 'DEF', T2.s.map(lenTex), { tag: 'b', cls: 'is-b' }),
    ];
    const setTwo = (patch) => put((cur) => ({ two: { ...cur.two, ...patch } }));
    const angleStep = (name, label, key, other) => (
      <Stepper
        name={name}
        label={<Tex>{label}</Tex>}
        value={two[key]}
        show={<Tex>{`${two[key]}^\\circ`}</Tex>}
        min={angleRange(other)[0]}
        max={angleRange(other)[1]}
        onStep={(v) => setTwo({ [key]: v })}
      />
    );
    return (
      <div className="sa-view sa-view--two">
        <Board
          W={W}
          H={H}
          label="Deux triangles construits par leurs angles"
          labels={lab}
          extra={
            <span className="sa-board__go">
              <Go quiet onClick={() => setTwo({ laid: !two.laid })} data-lab-go="laid">
                {two.laid ? 'Reprendre DEF' : 'Poser DEF sur ABC'}
              </Go>
            </span>
          }
        >
          <line x1="265" x2="265" y1="14" y2={H - 14} className="sa-sep" />
          <TriShape pts={a} tone="a" arcs={ink1} ang={T1.ang} id="two1" />
          <TriShape pts={b} tone="b" arcs={ink2} ang={T2.ang} id="two2" />
          {two.laid ? (
            <polygon
              points={poly(ghost)}
              className={`sa-ghost${twoSame ? ' is-covering' : ''}`}
              data-lab-laid={twoSame ? 'covers' : 'misses'}
            />
          ) : null}
        </Board>
        <div className="sa-two-controls">
          <div>
            {angleStep('A1', hat('A'), 'a1', two.b1)}
            {angleStep('B1', hat('B'), 'b1', two.a1)}
          </div>
          <div>
            {angleStep('D2', hat('D'), 'a2', two.b2)}
            {angleStep('E2', hat('E'), 'b2', two.a2)}
            <Stepper
              name="DE"
              label={<Tex>DE</Tex>}
              value={two.base2}
              show={<Tex>{numTex(two.base2)}</Tex>}
              min={3}
              max={12}
              onStep={(v) => setTwo({ base2: v })}
            />
          </div>
        </div>
        <Bars id="two" rows={rows} max={max} />
      </div>
    );
  };

  const D = detective(s.det.a, s.det.b, sit.f, s.det.ranked);
  const detectView = () => {
    const setDet = (patch) => put((cur) => ({ det: { ...cur.det, ...patch } }));
    const listRow = (which, vals, unit, tone) => (
      <div className={`sa-list sa-list--${tone}`} data-lab-list={which}>
        <span className="sa-list__head">
          <b>{which === 'a' ? 'ABC' : P.t2.names}</b>
          <small>{`en ${unit}`}</small>
        </span>
        {vals.map((v, n) => (
          <Stepper
            key={n}
            name={`${which}${n}`}
            value={v}
            show={<Tex>{lenTex(v)}</Tex>}
            min={0.01}
            onStep={(x) => setDet({ [which]: vals.map((w, m) => (m === n ? nudge(w, x > v ? 1 : -1) : w)) })}
          />
        ))}
        <Thumb sides={vals} tone={tone} />
      </div>
    );
    const max = Math.max(...D.pairs.map((p) => p.q)) * 1.15;
    const rows = D.pairs.map((p, n) => ({
      id: n,
      data: fx(p.q),
      tex: `\\dfrac{${lenTex(p.b * sit.f)}}{${lenTex(p.a)}}`,
      v: p.q,
      show: ratioTex(p.q),
      hit: D.prop,
    }));
    return (
      <div className="sa-view sa-view--detect">
        {listRow('a', s.det.a, sit.u1, 'a')}
        {listRow('b', s.det.b, sit.u2, 'b')}
        <div className="sa-row">
          <Chips
            name="order"
            items={[
              { id: 'ranked', label: 'Rangés du plus petit au plus grand' },
              { id: 'given', label: 'Dans l’ordre donné' },
            ]}
            on={s.det.ranked ? 'ranked' : 'given'}
            onPick={(id) => setDet({ ranked: id === 'ranked' })}
          />
        </div>
        <div className="sa-pairs" data-lab-pairs>
          {D.pairs.map((p, n) => (
            <span key={`${p.ia}${p.ib}`} className="sa-pairs__cell" style={{ '--i': n }}>
              {n > 0 ? (
                <b className={`sa-pairs__eq${D.eq[n - 1] ? ' is-eq' : ''}`}>
                  <Tex>{D.eq[n - 1] ? '=' : '\\neq'}</Tex>
                </b>
              ) : null}
              <span className="sa-pairs__frac">
                <span className="is-b">
                  <Tex>{lenTex(p.b)}</Tex>
                </span>
                <i />
                <span className="is-a">
                  <Tex>{lenTex(p.a)}</Tex>
                </span>
              </span>
            </span>
          ))}
          {sit.f !== 1 ? (
            <small className="sa-pairs__note">
              <MathText>{`Pour comparer, tout en ${sit.u1}${NB}: $1$${NB}${sit.u2} $= ${numTex(sit.f)}$${NB}${sit.u1}.`}</MathText>
            </small>
          ) : null}
        </div>
        <Bars id="detect" rows={rows} max={max} />
      </div>
    );
  };

  // ───────────────────────── the formula, the side, the frame ─────────────────────────

  const linkTex = s.links
    .map((l) => rowOf(P, l))
    .map((r) =>
      r.eqAngle
        ? `${hat(P.t1.names[r.i])} = ${hat(P.t2.names[r.j])} \\;\\Rightarrow\\; \\dfrac{${r.s2}}{${r.s1}} = ${ratioTex(r.q)}`
        : `${hat(P.t1.names[r.i])} \\neq ${hat(P.t2.names[r.j])}`,
    )
    .join('\\qquad ');
  const kPow = Number.isInteger(s.ks) ? `${s.ks}^2` : `(${numTex(s.ks)})^2`;
  const FORMULA = {
    cover: chainTex(P, true),
    scale: `k = ${numTex(s.ks)} \\qquad \\text{longueurs} \\times ${numTex(s.ks)} \\qquad \\text{angles inchangés} \\qquad \\text{aire} \\times ${kPow} = ${numTex(s.ks * s.ks)}`,
    pair:
      linkTex ||
      `${hat('A')},\\ ${hat('B')},\\ ${hat('C')} \\;\\leftrightarrow\\; ${P.t2.names.split('').map(hat).join(',\\ ')}`,
    two: `${hat('C')} = 180^\\circ - ${two.a1}^\\circ - ${two.b1}^\\circ = ${numTex(T1.ang[2])}^\\circ \\qquad ${hat('F')} = 180^\\circ - ${two.a2}^\\circ - ${two.b2}^\\circ = ${numTex(T2.ang[2])}^\\circ`,
    detect: detTex(D, sit.f),
  };
  const WORDS = {
    cover: () => coverWords(P, s.pose, C),
    scale: () => scaleWords(sit, s.ks, tilesOf(sit.small, s.ks)),
    pair: () => pairWords(P, s.links),
    two: () => twoWords(twoSame),
    detect: () => detWords(D, s.det.ranked),
  };
  const usesTwin = ['cover', 'pair', 'detect'].includes(s.view);
  const kIdx = Math.max(0, FREE_K.indexOf(s.free.k));
  const side = (
    <>
      {usesTwin ? (
        <div className="sa-twin">
          <Chips
            name="twin"
            items={[
              { id: 'copy', label: 'La copie' },
              { id: 'twin', label: 'Le sosie' },
            ]}
            on={s.twin ? 'twin' : 'copy'}
            onPick={setTwin}
          />
          <small data-lab-twin-name>
            {s.twin ? sit.twin.name : <MathText>{`ABC agrandi, $k = ${ratioTex(sit.k)}$`}</MathText>}
          </small>
        </div>
      ) : null}
      <Panel title="Ce que tu vois" className="sa-words" data-lab-words>
        {WORDS[s.view]().map((t) => (
          <p key={t}>
            <MathText>{t}</MathText>
          </p>
        ))}
      </Panel>
      {s.sit === 'free' ? (
        <Panel title="Ton triangle" className="sa-free" data-lab-free>
          <div className="sa-free__grid">
            {['AB', 'BC', 'CA'].map((n, j) => (
              <Stepper
                key={n}
                name={n.toLowerCase()}
                label={<Tex>{n === 'CA' ? 'AC' : n}</Tex>}
                value={s.free.sides[j]}
                show={<Tex>{numTex(s.free.sides[j])}</Tex>}
                min={2}
                max={12}
                onStep={(v) => setFree({ ...s.free, sides: setFreeSide(s.free.sides, j, v) })}
              />
            ))}
            <Stepper
              name="kf"
              label={<Tex>k</Tex>}
              value={kIdx}
              show={<Tex>{numTex(s.free.k)}</Tex>}
              min={0}
              max={FREE_K.length - 1}
              onStep={(v) => setFree({ ...s.free, k: FREE_K[v] })}
            />
          </div>
          {!isTriangle(s.free.sides) ? <p>Ces trois longueurs ne ferment pas un triangle.</p> : null}
        </Panel>
      ) : (
        <Panel title="Dans la vraie vie" className="sa-bench" data-lab-bench>
          <div className="sa-bench__head">
            <Pic id={sit.pic} w={64} />
            <Stepper
              name="x"
              label={sit.bench.label}
              value={s.x}
              show={<Tex>{numTex(s.x)}</Tex>}
              min={sit.bench.min}
              max={sit.bench.max}
              step={sit.bench.step}
              onStep={(x) => put({ x })}
            />
          </div>
          <p>
            <MathText>{sit.bench.say(s.x, sit.bench.calc(s.x))}</MathText>
          </p>
        </Panel>
      )}
    </>
  );

  const VIEW = { cover: coverView, scale: scaleView, pair: pairView, two: twoView, detect: detectView };
  const items = SITUATIONS.map((x) => ({ id: x.id, icon: <Pic id={x.pic} />, name: x.name, line: x.line }));
  return (
    <Atelier
      id="similar-atelier"
      formula={
        <span className="sa-formula" data-lab-formula-view={s.view}>
          <Tex>{FORMULA[s.view]}</Tex>
        </span>
      }
      situations={<Situations items={items} on={s.sit} onPick={pick} />}
      side={side}
      data={{
        'data-lab-situation': s.sit,
        'data-lab-view': s.view,
        'data-lab-twin': s.twin ? 'twin' : 'copy',
        'data-lab-k': String(sit.k),
        'data-lab-prop': P.prop ? 'yes' : 'no',
        'data-lab-r': String(s.pose.r),
        'data-lab-rot': String(turnOf(s.pose.rot)),
        'data-lab-flip': s.pose.flip ? 'yes' : 'no',
        'data-lab-covered': C.covers ? 'yes' : 'no',
        'data-lab-scale-k': String(s.ks),
        'data-lab-tiles': String(tilesOf(sit.small, s.ks).count),
        'data-lab-links': linksKey(P, s.links),
        'data-lab-two': `${two.a1},${two.b1};${two.a2},${two.b2}`,
        'data-lab-two-same': twoSame ? 'yes' : 'no',
        'data-lab-det': `${s.det.a.join(',')};${s.det.b.join(',')}`,
        'data-lab-det-order': s.det.ranked ? 'ranked' : 'given',
        'data-lab-det-prop': D.prop ? 'yes' : 'no',
        'data-lab-bench-x': s.x == null ? undefined : String(s.x),
        'data-lab-drag-state': drag ? drag.kind : 'none',
      }}
    >
      <div className="sa-tabs">
        <Tabs items={VIEWS} on={s.view} onPick={(view) => put({ view })} />
      </div>
      {VIEW[s.view]()}
    </Atelier>
  );
}

/** A small drawing of three lengths: the triangle they close, or a broken one when they cannot. */
function Thumb({ sides, tone }) {
  if (!isTriangle(sides))
    return (
      <svg width="76" height="54" viewBox="0 0 76 54" className="sa-thumb is-open" aria-hidden="true">
        <path d="M6 46 L40 46 M44 46 L70 46 M10 44 L30 14" />
      </svg>
    );
  const pts = drawTri(sides, { x: 38, y: 29, g: fitOf(sides, 56) });
  return (
    <svg width="76" height="54" viewBox="0 0 76 54" className={`sa-thumb sa-tri--${tone}`} aria-hidden="true">
      <polygon points={poly(pts)} className="sa-tri__face" />
    </svg>
  );
}
