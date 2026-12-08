/**
 * THE SCENE KIND `ride` — ITS DRAWING (picture C of `docs/reports/mockups/l-atelier-dans-le-monde-propositions.html`):
 * the ground IS the place (`landscapes.jsx`: a mountain path, the paper strip of a recorder…) and its rulers are objects
 * of it — the POLE on the left (heights, his mark slides on it) and the PLATES planted along the ground (the numbers).
 * Zéro is the hero: big, his height live on his chest, leaning on the slopes, wheels turning, dust behind him. ONE
 * camera: it shows the whole ground while he sets his handles, dives in and follows Zéro when he launches, pulls back
 * for the next ask — it zooms and travels, it never cuts; a small map of the whole ground stays on top. His handles
 * are on the world (the mark on the pole, the flags from Zéro's basket, the molette's crank); the buttons are small
 * helpers by them (the mark's: at the foot of the pole, under the ground — never over Zéro). Drawn from the director's
 * model (`director.js`) after each `bump()`, in the scene's own size (`el`'s, never assumed).
 */
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import KidFigure from '../../../components/KidFigure';
import MathText from '../../../components/MathText';
import { Rich, ZeroRider } from '../parts';
import { director, ZOOM } from './director';
import { Land } from './landscapes';

const OUTFITS = ['teal', 'orange', 'violet', 'green', 'pink', 'blue', 'red'];
const SKINS = ['wheat', 'brown', 'light', 'brown', 'wheat', 'light'];
const HAIRS = ['black', 'chestnut', 'brown', 'auburn'];
const fr = (v) => String(Math.round(v * 10) / 10).replace('.', ',');
const NB = ' ';
const POLE = 58; // the pole's x
const TOP = 128; // the highest height's y (Zéro, 115 px tall, stays inside)
const BAND = 78; // the band of plates under the ground
const Z = 1; // Zéro's scale: about 115 px tall

export default function RideScene({ spec, ctx, bridge }) {
  const [, setTick] = useState(0);
  const D = useRef(null);
  if (!D.current) D.current = director(spec, ctx, () => setTick((t) => (t + 1) % 1e9));
  const d = D.current;
  const M = d.M;
  const root = useRef(null);
  const view = useRef(null);
  const [size, setSize] = useState({ W: 1080, H: 478 });
  useLayoutEffect(() => {
    const el = root.current;
    const measure = () => {
      const W = Math.round(el.clientWidth) || 1080;
      const H = Math.round(el.clientHeight) || 478;
      setSize((s) => (s.W === W && s.H === H ? s : { W, H }));
    };
    measure();
    const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(measure) : null;
    ro?.observe(el);
    return () => ro?.disconnect();
  }, []);
  useEffect(() => {
    bridge.solve = d.solve;
    bridge.onKey = d.onKey;
    bridge.state = () => ({ ...d.state(), view: view.current });
    d.start();
    return () => d.stop();
    // the director lives as long as the scene
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const { C, Y, G0 } = d;
  const land = spec.land ?? (d.posts ? 'mountain' : 'strip');
  const G = M.goal;
  const kind = G?.kind ?? null;
  const H_ = d.handles();
  const focus = H_[Math.min(M.handle, H_.length - 1)] ?? null;
  const ground = d.ground();
  const unitY = C.yUnit ? `${NB}${C.yUnit}` : '';
  const xWords = (v) => (C.clock ? `${fr(v)}${NB}h` : `${fr(v)}${C.xUnit ? `${NB}${C.xUnit}` : ''}`);

  // —— the view: the camera over the ground ——
  const { W, H } = size;
  // on the left, room for the pole, his mark's chip and its helpers: Zéro at the start never stands under them
  const L = 230;
  // on the right, room for Zéro leaning at the end of the ground (or the molette's crank)
  const R = W - (kind === 'tune' || spec.molette ? 180 : 92);
  const yBase = H - BAND;
  const span = G0.hi - G0.lo;
  const k0 = (R - L) / span;
  const k = k0 * (1 + (ZOOM - 1) * M.cam.z);
  const vis = d.visOf(M.cam.z);
  const left = d.clampC(M.cam.c, M.cam.z) - vis / 2;
  const sx = (x) => L + (x - left) * k;
  const sy = (y) => yBase - ((y - Y.lo) / (Y.hi - Y.lo)) * (yBase - TOP);
  const yOf = (py) => Y.lo + ((yBase - py) / (yBase - TOP)) * (Y.hi - Y.lo);
  const xOf = (px) => left + (px - L) / k;
  const V = {
    W,
    H,
    L,
    R,
    k,
    k0,
    left,
    yBase,
    yTop: TOP,
    poleX: POLE,
    lo: G0.lo,
    hi: G0.hi,
    xa: Math.max(G0.lo, left - L / k),
    xb: Math.min(G0.hi, left + (W - L) / k),
    sx,
    sy,
  };
  view.current = { w: W, h: H, L, k, left, yBase, yTop: TOP, pole: POLE };
  const inView = (x, m = 0) => sx(x) >= m && sx(x) <= W - m;

  // —— the rulers: the plates along the ground, the marks of the pole ——
  const ticks = (lo, hi, step) => {
    const out = [];
    for (let v = lo; v <= hi + 1e-9; v = Math.round((v + step) * 1e6) / 1e6) out.push(v);
    return out;
  };
  const X = { tick: 1, ...spec.curve.x };
  const plateStep = M.cam.z > 0.5 && X.minor && X.minor < X.tick && k * X.minor > 70 ? X.minor : X.tick;
  const plates = ticks(G0.lo, G0.hi, plateStep).filter((v) => sx(v) - 34 >= L - 40 && sx(v) + 34 <= W - 4);
  const yTicks = ticks(Y.lo, Y.hi, Y.tick);
  const yMinor = ticks(Y.lo, Y.hi, Y.minor ?? Y.step);

  // —— Zéro ——
  const zh = d.zHeight();
  let zX = sx(M.zx);
  let zY = sy(zh);
  let lean = 0;
  if (M.hop) {
    const t = Math.min(1, M.hop.t / M.hop.dur);
    const toH = M.posts.get(M.hop.to)?.h ?? 0;
    zX = sx(M.hop.from.x) + (sx(M.hop.to) - sx(M.hop.from.x)) * t;
    zY = sy(M.hop.from.h) + (sy(toH) - sy(M.hop.from.h)) * t - 4 * 50 * t * (1 - t);
    lean = (t - 0.5) * 24;
  } else if (!d.posts) {
    const e = span / 400;
    const a = [sx(M.zx - e), sy(ground.f(Math.max(G0.lo, M.zx - e)))];
    const b = [sx(M.zx + e), sy(ground.f(Math.min(G0.hi, M.zx + e)))];
    lean = Math.max(-34, Math.min(34, (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI));
  }
  const moving = M.running && ctx.motion && (M.hop || M.riding);
  const bob = moving && !M.hop ? Math.sin(M.rideT * 24) * 1.6 : 0;
  const spin = (((M.zx - G0.lo) * k) / (9 * Z)) * 57.3;
  const onPost = d.posts ? (M.posts.get(M.zx)?.built ?? false) : true;
  const showZ = !d.posts || onPost || M.hop;
  const zChest = String(Math.round(zh));

  // —— the pointer ——
  const toScene = (e) => {
    const r = root.current.getBoundingClientRect();
    return { x: ((e.clientX - r.left) * W) / r.width, y: ((e.clientY - r.top) * H) / r.height };
  };
  const drag = (e, onMove) => {
    if (M.running) return;
    e.preventDefault();
    e.stopPropagation();
    onMove(toScene(e), true);
    const move = (ev) => onMove(toScene(ev), false);
    const up = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
  };
  const markDrag = (e) => {
    d.focus('mark');
    drag(e, (p) => d.setMark(yOf(p.y)));
  };
  const flagDrag = (e) => {
    if (M.running || kind !== 'flags') return;
    const p = toScene(e);
    const near = M.flags.findIndex((f) => Math.abs(sx(f) - p.x) < 16);
    const i = near >= 0 ? near : d.addFlag(xOf(p.x));
    if (i < 0) return;
    d.focus(`f${i}`);
    drag(e, (q, first) => !first && d.setFlag(i, xOf(q.x)));
  };
  const fromBasket = (e) => {
    if (M.running || kind !== 'flags') return;
    const i = d.addFlag(G0.lo);
    if (i < 0) return;
    d.focus(`f${i}`);
    drag(e, (q, first) => !first && d.setFlag(i, xOf(q.x)));
  };
  const dial = (e) => {
    d.focus('molette');
    const y0 = toScene(e).y;
    const v0 = M.d;
    drag(e, (p) => d.setD(v0 + Math.round((y0 - p.y) / 12) * spec.molette.step));
  };

  const R_ = M.results;
  const ghost = R_?.ghost ?? null;
  const pre = M.pre;
  const flagMark = (x) => R_?.flags?.find((f) => Math.abs(f.x - x) < 1e-7) ?? null;
  const markOn = (kind === 'image' || kind === 'post') && !M.done;
  const P = M.person;
  const seq = P?.id ?? 0;
  const groundAt = (x) => (d.posts ? (M.posts.get(x)?.built ? M.posts.get(x).h : Y.lo) : ground.f(x));
  // the person stands on the ground near the start of the path
  // (a table: past its last post, under his own words — never in front of a post or its number)
  const xp = G0.lo + span * 0.13;
  const personX = d.posts ? sx(G0.hi) + 52 : sx(xp);
  const personFoot = d.posts ? yBase : sy(ground.f(xp));
  const showPerson = P && personX > L - 20 && personX + 30 < W && personFoot - 132 > 0;
  const chosenFlag = String(focus).startsWith('f') ? Number(focus.slice(1)) : -1;
  // the map of the whole ground
  const map = { x: W / 2 - 120, y: 8, w: 240, h: 44 };
  const mx = (x) => map.x + 8 + ((x - G0.lo) / span) * (map.w - 16);
  const my = (y) => map.y + map.h - 7 - ((y - Y.lo) / (Y.hi - Y.lo)) * (map.h - 14);
  const mapLine = Array.from({ length: 61 }, (_, i) => {
    const x = G0.lo + (span * i) / 60;
    return `${i ? 'L' : 'M'}${mx(x).toFixed(1)} ${my(d.posts ? G0.f(x) : ground.f(x)).toFixed(1)}`;
  }).join('');
  const dust = moving && !M.hop ? [0, 1, 2, 3] : [];
  const hour = C.clock ? M.zx : 12;

  return (
    <div
      className={`rd-root${M.running ? ' is-running' : ''}`}
      ref={root}
      data-rd-goal={kind ?? ''}
      data-rd-land={land}
      data-rd-running={M.running ? 1 : 0}
      data-lab-tool="tunable-ride"
      data-lab-stage={M.running ? 'run' : 'idle'}
    >
      <svg className="rd-svg" viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
        <defs>
          <linearGradient id="rd-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" className="rd-sky-top" />
            <stop offset="1" className="rd-sky-low" />
          </linearGradient>
        </defs>
        <Land V={V} land={land} f={ground.f} posts={d.posts} hour={hour} />

        {/* the plates planted along the ground: the numbers, with their unit */}
        {plates.map((v) => (
          <g key={`pl${v}`} className="rd-plate" transform={`translate(${sx(v).toFixed(1)} ${yBase})`}>
            <path d="M0 0V9" className="rd-plate__stake" />
            <rect x="-33" y="9" width="66" height="24" rx="6" className="rd-plate__board" />
            <text y="26" textAnchor="middle" className="rd-plate__t">
              {xWords(v)}
            </text>
          </g>
        ))}

        {/* the stakes of a table: nothing between them */}
        {d.posts
          ? d.postXs.map((x) => {
              const p = M.posts.get(x);
              if (!inView(x, 20)) return null;
              const asked = M.item === x && kind === 'post' && !p.built;
              if (!p.built && p.target == null)
                return (
                  <g key={x} data-rd-post={x}>
                    <rect
                      x={sx(x) - 9}
                      y={yBase - 22}
                      width="18"
                      height="22"
                      rx="3"
                      className="rd-stake rd-stake--empty"
                    />
                    <text x={sx(x)} y={yBase - 30} textAnchor="middle" className="rd-stake__q">
                      ?
                    </text>
                    {asked ? (
                      <rect
                        x={sx(x) - 13}
                        y={sy(M.mark)}
                        width="26"
                        height={yBase - sy(M.mark)}
                        rx="5"
                        className="rd-stake rd-stake--ghost"
                        onPointerDown={markDrag}
                        data-rd-ghostpost={x}
                      />
                    ) : null}
                  </g>
                );
              return (
                <g key={x} data-rd-post={x}>
                  <rect x={sx(x) - 9} y={sy(p.h)} width="18" height={yBase - sy(p.h)} rx="3" className="rd-stake" />
                  <rect x={sx(x) - 14} y={sy(p.h) - 6} width="28" height="9" rx="4" className="rd-stake__cap" />
                  {p.target == null && !(showZ && !M.hop && M.zx === x) ? (
                    <g transform={`translate(${sx(x)} ${sy(p.h) - 22})`}>
                      <rect x="-22" y="-12" width="44" height="22" rx="6" className="rd-stake__plate" />
                      <text y="4" textAnchor="middle" className="rd-stake__t">
                        {fr(p.h)}
                      </text>
                    </g>
                  ) : null}
                </g>
              );
            })
          : null}

        {/* the level he looks for (flags) */}
        {kind === 'flags' && M.level != null ? (
          <path d={`M${POLE + 10} ${sy(M.level)}H${R}`} className="rd-level" data-rd-level={M.level} />
        ) : null}
        {/* his mark: a gold line from the pole (an image), the ruler of his announcement */}
        {markOn && kind === 'image' ? <path d={`M${POLE + 10} ${sy(M.mark)}H${R}`} className="rd-mark__line" /> : null}

        {/* the ground answers a press: a flag planted there (flags) */}
        {kind === 'flags' && !M.running ? (
          <rect
            x={L - 20}
            y={TOP - 40}
            width={R - L + 40}
            height={yBase - TOP + 76}
            className="rd-hit"
            onPointerDown={flagDrag}
            data-rd-axis
          />
        ) : null}
        {kind === 'flags'
          ? M.flags.map((f, i) => {
              if (!inView(f, 4)) return null;
              const mk = flagMark(f);
              const fy = sy(groundAt(f));
              return (
                <g
                  key={`fl${i}`}
                  className={`rd-flag${focus === `f${i}` ? ' is-chosen' : ''}${mk ? (mk.on ? ' is-on' : ' is-off') : ''}`}
                  transform={`translate(${sx(f).toFixed(1)} ${fy.toFixed(1)})`}
                  onPointerDown={flagDrag}
                  data-rd-flag={i}
                  data-rd-flagx={f}
                >
                  <path d="M0 0V-48" className="rd-flag__stem" />
                  <path d="M0 -48L28 -39L0 -30Z" className="rd-flag__cloth" />
                  <circle r="5" className="rd-flag__foot" />
                  {mk && !mk.on ? (
                    <g transform="translate(0 -64)">
                      <rect x="-34" y="-13" width="68" height="24" rx="7" className="rd-chip rd-chip--seen" />
                      <text y="4" textAnchor="middle" className="rd-chip__t rd-chip__t--s">
                        {fr(mk.h)}
                        {unitY}
                      </text>
                    </g>
                  ) : null}
                </g>
              );
            })
          : null}

        {/* coins: on his good flags, and the lap's (one at each height he read) */}
        {[
          ...(R_?.coins ?? []).map((c) => ({ ...c, got: false, lap: false })),
          ...(M.lap ?? []).map((c) => ({ ...c, lap: true })),
        ]
          .filter((c) => inView(c.x, 18))
          .map((c) => (
            <g
              key={`coin${c.lap ? 'l' : 'f'}${c.x}`}
              transform={`translate(${sx(c.x).toFixed(1)} ${(sy(c.y) - 26 - (c.got ? c.t * 60 : 0)).toFixed(1)}) scale(${c.lap ? 1 : 0.4 + 0.6 * c.t})`}
              opacity={c.got ? 1 - c.t : 1}
              className="rd-coin"
              data-rd-coin={c.x}
            >
              <circle r="17" />
              <text y="4.5" textAnchor="middle">
                {c.lap ? fr(c.y) : '★'}
              </text>
            </g>
          ))}

        {/* the person who asks, standing on the ground near the start */}
        {showPerson ? (
          <g opacity={P.fade} data-rd-person={P.id}>
            <ellipse cx={personX} cy={personFoot} rx="26" ry="5" className="rd-shadow" />
            <KidFigure
              cx={personX}
              top={personFoot - 128 - (P.leaving ? (1 - P.fade) * 20 : 0)}
              foot={personFoot - (P.leaving ? (1 - P.fade) * 20 : 0)}
              skin={SKINS[seq % SKINS.length]}
              hair={HAIRS[seq % HAIRS.length]}
              outfit={OUTFITS[seq % OUTFITS.length]}
              hairStyle={seq % 3 === 1 ? 'curly' : 'short'}
              mood={P.happy ? 'happy' : 'neutral'}
            />
          </g>
        ) : null}

        {/* the ghost: his announcement, a pale double of Zéro waiting at the asked place at HIS height */}
        {(pre ?? ghost) && inView((pre ?? ghost).x, 44) ? (
          <g
            className={`rd-ghost${ghost?.same ? ' is-same' : ''}`}
            data-rd-ghost={ghost ? `${ghost.his}|${ghost.real}` : undefined}
          >
            {ghost && !ghost.same ? (
              <path d={`M${sx(ghost.x)} ${sy(ghost.his)}V${sy(ghost.real)}`} className="rd-ghost__gap" />
            ) : null}
            <g className="rd-ghost__zero">
              <ZeroRider x={sx((pre ?? ghost).x)} y={sy((pre ?? ghost).his)} scale={Z} chest={fr((pre ?? ghost).his)} />
            </g>
          </g>
        ) : null}

        {/* Zéro: dust behind him, his scooter, his height on his chest */}
        {dust.map((i) => (
          <circle
            key={`d${i}`}
            cx={zX - 46 - i * 10}
            cy={zY - 6 - i * 3 - ((M.rideT * 40 + i * 7) % 6)}
            r={3 + i * 1.4}
            className="rd-dust"
            opacity={0.5 - i * 0.11}
          />
        ))}
        {showZ ? (
          <g data-rd-zero={`${M.zx}|${Math.round(zh * 100) / 100}`}>
            <ZeroRider post x={zX} y={zY + bob} lean={lean} scale={Z} chest={zChest} spin={spin} />
          </g>
        ) : null}

        {/* where Zéro is, on the plates' band */}
        {showZ && zX - 36 > 0 && zX + 36 < W ? (
          <g className="rd-zchip" transform={`translate(${zX.toFixed(1)} ${yBase + 46})`}>
            <rect x="-38" y="-11" width="76" height="24" rx="7" className="rd-chip rd-chip--zero" />
            <text y="5" textAnchor="middle" className="rd-chip__t rd-chip__t--z">
              {xWords(Math.round(M.zx * 10) / 10)}
            </text>
          </g>
        ) : null}

        {/* the POLE: the heights, his mark slides on it */}
        <g className="rd-pole">
          <rect x="6" y={TOP - 98} width="196" height="42" rx="8" className="rd-sign" />
          <text x="16" y={TOP - 81} className="rd-sign__t">
            ↑ {C.yAxis}
          </text>
          <text x="16" y={TOP - 63} className="rd-sign__t rd-sign__t--x">
            → {C.xAxis}
          </text>
          <rect x={POLE - 5} y={TOP - 16} width="10" height={yBase - TOP + 22} rx="4" className="rd-pole__mast" />
          {yMinor.map((t) => (
            <path key={`my${t}`} d={`M${POLE - 5} ${sy(t)}h10`} className="rd-pole__minor" />
          ))}
          {yTicks.map((t) => (
            <g key={`ly${t}`}>
              <path d={`M${POLE - 9} ${sy(t)}h18`} className="rd-pole__tick" />
              <text x={POLE - 12} y={sy(t) + 5} textAnchor="end" className="rd-pole__t">
                {fr(t)}
              </text>
            </g>
          ))}
          <text x={POLE} y={TOP - 24} textAnchor="middle" className="rd-pole__unit">
            {C.yUnit}
          </text>
          {showZ ? <path d={`M${POLE - 16} ${zY - 6}l9 6l-9 6Z`} className="rd-pole__zero" /> : null}
        </g>
        {kind === 'flags' && M.level != null ? (
          <g className="rd-levelchip" transform={`translate(${POLE} ${sy(M.level)})`}>
            <rect x="8" y="-13" width="84" height="26" rx="8" className="rd-chip rd-chip--level" />
            <text x="50" y="5" textAnchor="middle" className="rd-chip__t">
              {fr(M.level)}
              {unitY}
            </text>
          </g>
        ) : null}
        {markOn ? (
          <g className={`rd-mark${focus === 'mark' ? ' is-chosen' : ''}`} data-rd-markv={M.mark}>
            <rect
              x="0"
              y={TOP - 24}
              width={POLE + 26}
              height={yBase - TOP + 34}
              className="rd-hit"
              onPointerDown={markDrag}
              data-rd-ruler
            />
            <g onPointerDown={markDrag} data-rd-mark transform={`translate(${POLE} ${sy(M.mark)})`}>
              <rect x="-9" y="-6" width="18" height="12" rx="4" className="rd-mark__ring" />
              <path d="M9 0l9 -13h76v26h-76Z" className="rd-chip rd-chip--mark" />
              <text x="56" y="5" textAnchor="middle" className="rd-chip__t" data-rd-value>
                {fr(M.mark)}
                {unitY}
              </text>
            </g>
          </g>
        ) : null}

        {/* the basket of flags, by the foot of the pole */}
        {kind === 'flags' && !M.done ? (
          <g
            className={`rd-basket${focus === 'count' ? ' is-chosen' : ''}`}
            transform={`translate(10 ${yBase + 10})`}
            onPointerDown={fromBasket}
            data-rd-basket
          >
            <path d="M0 10h56l-6 46h-44Z" className="rd-basket__body" />
            <path d="M14 10V-4M26 10V-8M38 10V-2" className="rd-flag__stem" />
            <path d="M14 -4l12 4l-12 4ZM26 -8l12 4l-12 4ZM38 -2l12 4l-12 4Z" className="rd-flag__cloth" />
            <text x="28" y="40" textAnchor="middle" className="rd-basket__t" data-rd-count={M.flags.length}>
              {M.flags.length}
            </text>
          </g>
        ) : null}

        {/* the map of the whole ground: where Zéro is, his flags, the camera's window */}
        <g className="rd-map" data-rd-map>
          <rect x={map.x} y={map.y} width={map.w} height={map.h} rx="9" className="rd-map__bg" />
          <path d={mapLine} className="rd-map__line" />
          <rect
            x={mx(Math.max(G0.lo, left))}
            y={map.y + 3}
            width={Math.max(6, mx(Math.min(G0.hi, left + vis)) - mx(Math.max(G0.lo, left)))}
            height={map.h - 6}
            rx="5"
            className="rd-map__win"
          />
          {M.flags.map((f, i) => (
            <circle key={`mf${i}`} cx={mx(f)} cy={map.y + map.h - 7} r="3" className="rd-map__flag" />
          ))}
          <circle cx={mx(M.zx)} cy={my(zh)} r="4.5" className="rd-map__zero" />
        </g>
      </svg>

      {P?.ask && !P.leaving ? (
        <div className="rd-ask" key={`ask${P.id}`} data-rd-ask style={{ left: `${W - 232}px` }}>
          <Rich>{P.ask}</Rich>
        </div>
      ) : null}

      {/* small helpers attached to what they move */}
      {markOn && !M.running ? (
        <div
          className="rd-ctl rd-ctl--mark"
          data-rd-ctl="mark"
          style={{ left: `${POLE + 18}px`, top: `${yBase + 12}px` }}
        >
          {[-5, -1, 1, 5].map((v) => (
            <button
              key={v}
              type="button"
              onClick={() => (d.focus('mark'), d.setMark(M.mark + v * Y.step))}
              data-rd-btn={v > 0 ? `+${v}` : String(v)}
              aria-label={`${v > 0 ? 'Monter' : 'Descendre'} ta marque de ${Math.abs(v * Y.step)}${unitY}`}
            >
              {v > 0 ? `+${v * Y.step}` : `−${-v * Y.step}`}
            </button>
          ))}
        </div>
      ) : null}
      {kind === 'flags' && !M.done && !M.running ? (
        <div className="rd-ctl rd-ctl--basket" data-rd-ctl="flags" style={{ left: '72px', top: `${yBase + 18}px` }}>
          <button
            type="button"
            disabled={!M.flags.length}
            onClick={() => (d.focus('count'), d.dropFlag())}
            data-rd-flags="-"
            aria-label="Reprendre un drapeau"
          >
            −
          </button>
          <button
            type="button"
            onClick={() => (d.focus('count'), d.addFlag())}
            data-rd-flags="+"
            aria-label="Planter un drapeau"
          >
            +
          </button>
        </div>
      ) : null}
      {kind === 'flags' && chosenFlag >= 0 && !M.running && inView(M.flags[chosenFlag], 4) ? (
        <div
          className="rd-ctl rd-ctl--flag"
          data-rd-ctl="flag"
          style={{
            left: `${Math.max(4, Math.min(W - 92, sx(M.flags[chosenFlag]) - 44))}px`,
            top: `${Math.max(60, sy(groundAt(M.flags[chosenFlag])) - 96)}px`,
          }}
        >
          {['-', '+'].map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => d.onKey(s === '+' ? 'up' : 'down')}
              data-rd-move={s}
              aria-label={s === '+' ? 'Avancer le drapeau' : 'Reculer le drapeau'}
            >
              {s === '+' ? '▸' : '◂'}
            </button>
          ))}
        </div>
      ) : null}
      {spec.molette && kind ? (
        <div
          className={`rd-ctl rd-ctl--dial${focus === 'molette' ? ' is-chosen' : ''}${M.running ? ' is-off' : ''}`}
          data-rd-ctl="tune"
          style={{ left: `${W - 166}px`, top: `${yBase - 196}px` }}
        >
          <p className="rd-dial__label">{spec.molette.label}</p>
          <svg viewBox="-50 -50 100 100" className="rd-dial" onPointerDown={dial} data-rd-dial aria-hidden="true">
            <circle r="44" className="rd-dial__body" />
            {ticks(spec.molette.lo, spec.molette.hi, spec.molette.step).map((v) => {
              const a = ((v - spec.molette.lo) / (spec.molette.hi - spec.molette.lo)) * 270 - 225;
              const r = (a * Math.PI) / 180;
              return (
                <path
                  key={v}
                  d={`M${38 * Math.cos(r)} ${38 * Math.sin(r)}L${44 * Math.cos(r)} ${44 * Math.sin(r)}`}
                  className="rd-dial__tick"
                />
              );
            })}
            <g transform={`rotate(${((M.dShow - spec.molette.lo) / (spec.molette.hi - spec.molette.lo)) * 270 - 225})`}>
              <path d="M0 0H30" className="rd-dial__hand" />
              <circle cx="30" r="6" className="rd-dial__knob" />
            </g>
            <circle r="7" className="rd-dial__hub" />
          </svg>
          <div className="rd-dial__row">
            <button
              type="button"
              disabled={M.running}
              onClick={() => (d.focus('molette'), d.setD(M.d - spec.molette.step))}
              data-rd-turn="-"
            >
              −
            </button>
            <span className="rd-dial__v" data-rd-d={M.d}>
              <MathText>{`$${M.d > 0 ? '+' : M.d < 0 ? '-' : ''}${fr(Math.abs(M.d)).replace(',', '{,}')}$`}</MathText>
              {spec.molette.unit ? `${NB}${spec.molette.unit}` : ''}
            </span>
            <button
              type="button"
              disabled={M.running}
              onClick={() => (d.focus('molette'), d.setD(M.d + spec.molette.step))}
              data-rd-turn="+"
            >
              +
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
