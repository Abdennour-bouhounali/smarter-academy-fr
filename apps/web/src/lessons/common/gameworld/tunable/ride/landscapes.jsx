/**
 * THE SCENE KIND `ride` — ITS PLACES, drawn in code and pale (`spec.land`): the GROUND is the curve, drawn as the real
 * place it is, and the scene's camera travels over it (`RideScene.jsx` gives the view `V`: `sx(x)`, `sy(y)`, the world
 * window `xa`–`xb` on screen, the width `W`). Only what is inside the window is drawn (nothing of the scene leaves it).
 *   'mountain'  a mountain path (a height a body stands on): sky, two far ridges in parallax, pines below the tree
 *               line, rocks above it, the refuge at the top; the path is the curve. With `posts` (a table): the valley
 *               floor only, the stakes are drawn by the scene.
 *   'strip'     a RECORDING (a speed): the paper strip of a bike computer in a street, the town behind in parallax.
 *   'thermo'    a RECORDING (a temperature): the paper of a thermograph in a park; the sun crosses the sky with the hour
 *               Zéro stands at.
 */
const N = 140;

/** A pseudo-random number of an integer (the same decor on every frame). */
const rnd = (i) => {
  const s = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

/** The ground's line on screen over the window, and its fill down to the baseline. */
function groundPath(V, f) {
  const pts = Array.from({ length: N + 1 }, (_, i) => {
    const x = V.xa + ((V.xb - V.xa) * i) / N;
    return [V.sx(x), V.sy(f(x))];
  });
  const line = pts.map(([a, b], i) => `${i ? 'L' : 'M'}${a.toFixed(1)} ${b.toFixed(1)}`).join('');
  const fill = `${line}L${V.sx(V.xb).toFixed(1)} ${V.yBase}L${V.sx(V.xa).toFixed(1)} ${V.yBase}Z`;
  return { line, fill };
}

/** A far ridge: a silhouette that moves slower than the ground (parallax `p`). */
function ridge(V, p, base, amp, seed) {
  const o = V.left * V.k * p;
  const pts = [];
  for (let x = 0; x <= V.W; x += 12) {
    const u = (x + o) / 170 + seed;
    const y = base - amp * (0.55 * Math.sin(u) + 0.3 * Math.sin(u * 2.3 + seed) + 0.15 * Math.sin(u * 5.1));
    pts.push(`${x} ${y.toFixed(1)}`);
  }
  return `M0 ${V.yBase}L${pts.join('L')}L${V.W} ${V.yBase}Z`;
}

/** Things anchored in the world every `gap` (in units of x) with parallax `p`, kept only when wholly on screen. */
function anchored(V, gap, p, half, from = 0) {
  const out = [];
  const o = V.left * V.k * p;
  const spacing = gap * V.k0;
  const first = Math.floor((o - half) / spacing);
  for (let i = first; i < first + Math.ceil(V.W / spacing) + 3; i += 1) {
    const x = i * spacing - o;
    if (x - half >= from && x + half <= V.W) out.push({ i, x });
  }
  return out;
}

function Sky({ V }) {
  return (
    <>
      <rect x="0" y="0" width={V.W} height={V.H} fill="url(#rd-sky)" />
      {anchored(V, 2.6, 0.12, 60).map(({ i, x }) => (
        <g key={`cl${i}`} className="rd-cloud" transform={`translate(${x} ${34 + rnd(i) * 40})`}>
          <ellipse rx={34 + rnd(i + 3) * 18} ry="11" />
          <ellipse cx="-18" cy="-7" rx="18" ry="10" />
          <ellipse cx="14" cy="-9" rx="20" ry="12" />
        </g>
      ))}
    </>
  );
}

function Pine({ x, y, s = 1 }) {
  return (
    <g className="rd-pine" transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s})`}>
      <rect x="-2.5" y="-8" width="5" height="9" className="rd-pine__trunk" />
      <path d="M0 -44L13 -20H-13ZM0 -32L16 -8H-16Z" />
    </g>
  );
}

/** The mountain: ridges, pines, rocks, the refuge at the top of the path. */
function Mountain({ V, f, posts }) {
  const xs = [];
  for (let i = 0; i <= 40; i += 1) xs.push(V.lo + ((V.hi - V.lo) * i) / 40);
  const top = xs.reduce((a, x) => (f(x) > f(a) ? x : a), xs[0]);
  const tree = V.yTop + (V.yBase - V.yTop) * 0.45; // the tree line, on screen
  const things = [];
  for (let i = 0; i < 26; i += 1) {
    const x = V.lo + ((V.hi - V.lo) * (i + 0.5 + (rnd(i) - 0.5) * 0.6)) / 26;
    if (x < V.xa || x > V.xb) continue;
    const sx = V.sx(x) + (rnd(i + 9) - 0.5) * 10;
    const sy = posts ? V.yBase : V.sy(f(x)) + 4 + rnd(i + 5) * 10;
    if (sx < V.poleX + 40 || sx > V.W - 24 || Math.abs(x - top) < (V.hi - V.lo) * 0.06) continue;
    if (sy > tree || posts)
      things.push(<Pine key={`p${i}`} x={sx} y={Math.min(sy, V.yBase)} s={0.55 + rnd(i + 2) * 0.35} />);
    else
      things.push(
        <path
          key={`r${i}`}
          className="rd-rock"
          d={`M${sx - 12} ${sy}L${sx - 5} ${sy - 11}L${sx + 4} ${sy - 9}L${sx + 12} ${sy}Z`}
        />,
      );
  }
  const hx = V.sx(top);
  const hy = V.sy(f(top));
  const hut =
    !posts && top >= V.xa && top <= V.xb && hx - 70 > V.poleX + 20 && hx + 70 < V.W ? (
      <g className="rd-hut" transform={`translate(${(hx + 34).toFixed(1)} ${(hy + 2).toFixed(1)})`}>
        <rect x="0" y="-30" width="40" height="30" className="rd-hut__wall" />
        <path d="M-6 -28L20 -50L46 -28Z" className="rd-hut__roof" />
        <rect x="15" y="-16" width="10" height="16" className="rd-hut__door" />
      </g>
    ) : null;
  return (
    <>
      <path d={ridge(V, 0.15, V.yTop + 40, 50, 1.3)} className="rd-far rd-far--1" />
      <path d={ridge(V, 0.35, V.yTop + 110, 46, 4.1)} className="rd-far rd-far--2" />
      {things}
      {hut}
    </>
  );
}

/** The town behind the bike computer's paper strip. */
function Town({ V }) {
  return (
    <>
      {anchored(V, 0.9, 0.3, 36, V.poleX + 20).map(({ i, x }) => {
        const h = 70 + rnd(i) * 90;
        const w = 56 + rnd(i + 1) * 14;
        return (
          <g key={`h${i}`} className="rd-house" transform={`translate(${x.toFixed(1)} ${V.yBase})`}>
            <rect x={-w / 2} y={-h} width={w} height={h} />
            <path d={`M${-w / 2 - 4} ${-h}L0 ${-h - 22}L${w / 2 + 4} ${-h}Z`} className="rd-house__roof" />
            {[0, 1].map((r) =>
              [0, 1].map((c) => (
                <rect
                  key={`${r}${c}`}
                  x={-w / 2 + 10 + c * (w / 2 - 6)}
                  y={-h + 16 + r * 30}
                  width="14"
                  height="16"
                  className="rd-house__win"
                />
              )),
            )}
          </g>
        );
      })}
    </>
  );
}

/** The park behind the thermograph's paper; the sun at the hour Zéro stands at. */
function Park({ V, hour }) {
  const t = Math.max(0, Math.min(1, (hour - 6) / 16));
  const sx = V.poleX + 60 + t * (V.W - V.poleX - 300);
  const sy = V.yTop - 10 - Math.sin(t * Math.PI) * 60;
  return (
    <>
      <circle cx={sx} cy={Math.max(28, sy)} r="20" className="rd-sun" />
      <path d={ridge(V, 0.2, V.yBase - 60, 22, 2.2)} className="rd-far rd-far--2" />
      {anchored(V, 1.4, 0.4, 24, V.poleX + 20).map(({ i, x }) => (
        <g key={`t${i}`} className="rd-pine" transform={`translate(${x.toFixed(1)} ${V.yBase})`}>
          <rect x="-3" y="-26" width="6" height="26" className="rd-pine__trunk" />
          <circle cy={-40 - rnd(i) * 10} r={18 + rnd(i + 4) * 6} />
        </g>
      ))}
    </>
  );
}

/** The recorder at the start of a paper strip: a bike computer or a thermograph's drum. */
function Recorder({ V, land }) {
  // on the band, by the start of the paper (Zéro rides above it)
  const x = 4;
  const y = V.yBase + 62;
  return land === 'thermo' ? (
    <g className="rd-rec" transform={`translate(${x} ${y})`}>
      <rect x="0" y="-52" width="62" height="52" rx="6" className="rd-rec__box" />
      <rect x="10" y="-44" width="42" height="26" rx="12" className="rd-rec__drum" />
      <path d="M31 -44V-18" className="rd-rec__line" />
    </g>
  ) : (
    <g className="rd-rec" transform={`translate(${x} ${y})`}>
      <rect x="0" y="-46" width="62" height="46" rx="10" className="rd-rec__box" />
      <rect x="9" y="-38" width="44" height="22" rx="5" className="rd-rec__screen" />
      <circle cx="31" cy="-8" r="4" className="rd-rec__btn" />
    </g>
  );
}

/** The place behind and under the ground; the ground itself (path or paper) is drawn on top of it. */
export function Land({ V, land, f, posts, hour }) {
  const { line, fill } = groundPath(V, f);
  const paper = land === 'strip' || land === 'thermo';
  const holes = paper ? anchored(V, 0.25, 1, 6, V.sx(V.xa) + 2).filter(({ x }) => x < V.sx(V.xb) - 6) : [];
  return (
    <g className={`rd-land rd-land--${land}`}>
      <Sky V={V} />
      {land === 'mountain' ? <Mountain V={V} f={f} posts={posts} /> : null}
      {land === 'strip' ? <Town V={V} /> : null}
      {land === 'thermo' ? <Park V={V} hour={hour} /> : null}
      <rect x="0" y={V.yBase} width={V.W} height={V.H - V.yBase} className="rd-soil" />
      {paper ? <Recorder V={V} land={land} /> : null}
      {posts ? null : (
        <>
          <path d={fill} className={paper ? 'rd-paper' : 'rd-hill'} />
          {holes.map(({ i, x }) => (
            <circle key={`o${i}`} cx={x} cy={V.yBase - 7} r="2.6" className="rd-hole" />
          ))}
          {paper ? null : <path d={line} className="rd-path" />}
          <path d={line} className={paper ? 'rd-ink' : 'rd-track'} />
        </>
      )}
    </g>
  );
}
