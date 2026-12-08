/**
 * THE SCENE KIND `rhythm` — ITS PLACES AND ITS ACTORS, drawn in code (no image): each place is its REAL place, pale
 * (`spec.setting`): `street` (two roads with kerbs, a bus shelter, buildings at two depths, clouds), `coast` (a coast at
 * dusk, two lighthouses, a boat on the horizon), `station` (a platform under its canopy, tracks), `workshop` (a wall of
 * rolls, a wooden table, a tape measure), `park` (a park gate, lawns, trees, gravel paths). Colour belongs to what he
 * handles and to the rhythms (`--rh-k` of each lane: blue, orange, green). The actors: a bus (wheels that turn, a door
 * that opens at each stop, a passenger who gets on), a tram, a lighthouse's spot of light on the sea (the beam is drawn
 * from its lamp), a park keeper with a lantern; Zéro on his scooter holding HIS flag; the place's own clock.
 * Coordinates: scene units, height 478, width `W` (whatever the scene's element is wide).
 */
import { labelOf } from './rhythm';
import { ZeroRider } from '../parts';

const NB = ' ';

/** The sky, the far things and the near things of a place — behind the lanes. */
export function Backdrop({ setting, W, top, line, lit = false }) {
  // as many houses (trees) as fit INSIDE the scene: the last one ends before its right edge
  const n = Math.floor((W - 130) / 96) + 1;
  const clouds = (
    <g className="rh-clouds">
      {[0.12, 0.42, 0.7].map((f, i) => (
        <g key={f} className="rh-cloud" style={{ animationDelay: `${-i * 13}s` }}>
          <ellipse cx={f * W} cy={24 + i * 14} rx="46" ry="11" />
          <ellipse cx={f * W + 26} cy={18 + i * 14} rx="26" ry="11" />
        </g>
      ))}
    </g>
  );
  if (setting === 'coast')
    return (
      <g className="rh-set rh-set--coast">
        <rect x="0" y="0" width={W} height={top} className="rh-sky rh-sky--dusk" />
        {Array.from({ length: 14 }, (_, i) => (
          <circle key={i} cx={(i * 173) % W} cy={10 + ((i * 37) % 70)} r="1.6" className="rh-star" />
        ))}
        <circle cx={W * 0.55} cy="38" r="16" className="rh-moon" />
        <rect x="0" y="112" width={W} height={top - 112} className="rh-sea rh-sea--far" />
        {/* the boat crosses the bay; a flash of a lighthouse lights it */}
        <g className={`rh-boat${lit ? ' is-lit' : ''}`} style={{ '--rh-sail': `${W - 80}px` }}>
          <path d="M0 0h46l-8 10h-30z" className="rh-boat__hull" />
          <path d="M22 0v-30l18 26z" className="rh-boat__sail" />
        </g>
        <path d={`M0 ${top}H${W}V${line + 82}H0z`} className="rh-sea" />
        {/* the rocks the lighthouses stand on */}
        <path d="M0 170 C20 140 60 132 100 146 C130 156 150 166 178 172 L178 178 L0 178Z" className="rh-rock" />
      </g>
    );
  if (setting === 'station')
    return (
      <g className="rh-set rh-set--station">
        <rect x="0" y="0" width={W} height={top} className="rh-sky" />
        {clouds}
        {Array.from({ length: n }, (_, i) => (
          <rect
            key={i}
            x={i * 96 + 10}
            y={78 + (i % 3) * 8}
            width="70"
            height={90}
            className="rh-house rh-house--far"
          />
        ))}
        <rect x="0" y="62" width={W} height="14" className="rh-canopy" />
        {Array.from({ length: Math.floor((W - 96) / 180) + 1 }, (_, i) => (
          <rect key={i} x={i * 180 + 90} y="76" width="6" height={top - 96} className="rh-pillar" />
        ))}
        <rect x="0" y={top - 22} width={W} height="18" className="rh-platform" />
        <path d={`M0 ${top - 6}H${W}`} className="rh-platform__edge" />
      </g>
    );
  if (setting === 'workshop')
    return (
      <g className="rh-set rh-set--workshop">
        <rect x="0" y="0" width={W} height={top - 30} className="rh-wall" />
        {Array.from({ length: (Math.floor((W - 16) / 28) + 1) * 4 }, (_, i) => (
          <circle
            key={i}
            cx={14 + (i % (Math.floor((W - 16) / 28) + 1)) * 28}
            cy={18 + Math.floor(i / (Math.floor((W - 16) / 28) + 1)) * 26}
            r="2"
            className="rh-peg"
          />
        ))}
        <rect x="0" y="104" width={W} height="8" className="rh-shelf" />
        {Array.from({ length: Math.floor((W - 90) / 130) + 1 }, (_, i) => (
          <g key={i} transform={`translate(${60 + i * 130} 86)`} className={`rh-roll rh-roll--${i % 4}`}>
            <rect x="-22" y="-14" width="44" height="18" rx="4" />
            <ellipse cx="22" cy="-5" rx="4" ry="9" />
          </g>
        ))}
        <rect x="0" y={top - 30} width={W} height={line + 82 - top + 30} className="rh-table" />
        {Array.from({ length: 6 }, (_, i) => (
          <path
            key={i}
            d={`M0 ${top - 10 + i * 46} C${W / 3} ${top - 18 + i * 46} ${(2 * W) / 3} ${top + i * 46} ${W} ${top - 12 + i * 46}`}
            className="rh-grain"
          />
        ))}
      </g>
    );
  if (setting === 'park')
    return (
      <g className="rh-set rh-set--park">
        <rect x="0" y="0" width={W} height={top} className="rh-sky" />
        {clouds}
        <rect x="0" y="118" width={W} height={line + 82 - 118} className="rh-grass" />
        {Array.from({ length: n }, (_, i) => (
          <g key={i} className="rh-tree" transform={`translate(${i * 96 + 40 + (i % 2) * 30} ${126 - (i % 3) * 6})`}>
            <rect x="-3" y="0" width="6" height="22" />
            <circle cx="0" cy="-8" r={18 + (i % 3) * 4} />
          </g>
        ))}
        {/* the gate */}
        <g className="rh-gate">
          <rect x="18" y="74" width="20" height="96" />
          <rect x="156" y="74" width="20" height="96" />
          <path d="M28 82 Q97 36 166 82" />
          <text x="97" y="66" textAnchor="middle">
            PARC
          </text>
        </g>
      </g>
    );
  // the street (default)
  return (
    <g className="rh-set rh-set--street">
      <rect x="0" y="0" width={W} height={top} className="rh-sky" />
      {clouds}
      {Array.from({ length: n }, (_, i) => (
        <rect
          key={`f${i}`}
          x={i * 96 + 30}
          y={52 + (i % 4) * 10}
          width="76"
          height={110}
          className="rh-house rh-house--far"
        />
      ))}
      {Array.from({ length: n }, (_, i) => (
        <g key={`n${i}`} transform={`translate(${i * 96 + (i % 2) * 20} ${84 + (i % 3) * 8})`} className="rh-house">
          <rect x="0" y="0" width="64" height="80" />
          {[0, 1, 2].map((r) =>
            [0, 1].map((c) => (
              <rect key={`${r}${c}`} x={10 + c * 26} y={10 + r * 22} width="16" height="12" className="rh-window" />
            )),
          )}
        </g>
      ))}
      <rect x="0" y={top - 18} width={W} height="16" className="rh-pave" />
      {/* the shelter where the person waits */}
      <g className="rh-shelter">
        <rect x="40" y="88" width="150" height="8" rx="3" />
        <rect x="46" y="96" width="5" height={top - 116} />
        <rect x="180" y="96" width="5" height={top - 116} />
        <rect x="54" y="100" width="122" height="44" className="rh-shelter__glass" />
        <rect x="64" y="146" width="90" height="5" rx="2" />
      </g>
    </g>
  );
}

/** One lane's bed: a road, a sea lane, a track, a gravel path — or nothing (the workshop's ribbons lie on the table). */
export function LaneBed({ setting, x0, x1, L }) {
  if (setting === 'workshop') return null;
  const { top, h, mid } = L;
  if (setting === 'coast')
    return (
      <g className="rh-bed rh-bed--sea">
        {[0.3, 0.7].map((f) => (
          <path
            key={f}
            d={`M${x0} ${top + h * f} q12 -5 24 0 t24 0 t24 0`}
            className="rh-wave"
            style={{ strokeDasharray: '30 40' }}
          />
        ))}
        <path d={`M${x0} ${mid}H${x1}`} className="rh-wave rh-wave--long" />
      </g>
    );
  if (setting === 'station')
    return (
      <g className="rh-bed rh-bed--track">
        <rect x={x0 - 30} y={mid - 16} width={x1 - x0 + 60} height="32" className="rh-ballast" />
        <path d={`M${x0 - 30} ${mid - 7}H${x1 + 30}M${x0 - 30} ${mid + 9}H${x1 + 30}`} className="rh-rail" />
      </g>
    );
  if (setting === 'park')
    return (
      <rect x={x0 - 30} y={mid - h / 2 + 4} width={x1 - x0 + 60} height={h - 8} rx={(h - 8) / 2} className="rh-path" />
    );
  return (
    <g className="rh-bed rh-bed--road">
      <rect x={x0 - 30} y={top} width={x1 - x0 + 60} height={h} className="rh-road" />
      <path d={`M${x0 - 30} ${top}H${x1 + 30}M${x0 - 30} ${top + h}H${x1 + 30}`} className="rh-kerb" />
      <path d={`M${x0 - 30} ${mid}H${x1 + 30}`} className="rh-dash" />
    </g>
  );
}

/** A stop of a lane at x: a bus stop, a buoy, a platform board, a keeper's lamp post. Lit once a passage was there. */
export function Stop({ setting, x, L, passed, lit }) {
  const y = L.top + 2;
  const cls = `rh-stop${passed ? ' is-passed' : ''}${lit ? ' is-lit' : ''}`;
  if (setting === 'coast')
    return (
      <g className={cls} transform={`translate(${x} ${L.mid})`}>
        <path d="M-6 8 L0 -8 L6 8 Z" className="rh-stop__sign" />
      </g>
    );
  if (setting === 'park')
    return (
      <g className={cls} transform={`translate(${x} ${y})`}>
        <path d="M0 0V-16" className="rh-stop__pole" />
        <circle cx="0" cy="-19" r="5" className="rh-stop__sign" />
      </g>
    );
  return (
    <g className={cls} transform={`translate(${x} ${y})`}>
      <path d={`M0 0V${-Math.min(18, L.h * 0.3)}`} className="rh-stop__pole" />
      <rect x="-6" y={-Math.min(18, L.h * 0.3) - 9} width="12" height="10" rx="3" className="rh-stop__sign" />
    </g>
  );
}

/**
 * An actor of a lane, centred on (0, 0) of its lane: `look` bus | tram | beam | keeper. `f` the part of its period gone
 * since its last stop (≤ DWELL: it stands at a stop), `k` how many stops it made, `x` where it is (the wheels turn with
 * it), `moving` it drives. A GHOST is the same actor, violet and pale.
 */
export function Actor({ look, f, k, x, moving, dwell, small }) {
  const at = k > 0 && f <= dwell; // at a stop: the door opens, a passenger gets on, the lantern shines
  const u = at ? f / dwell : 0;
  const spin = `rotate(${(x * 4) % 360})`;
  const s = small ? 0.72 : 1;
  if (look === 'beam')
    return (
      <g className={`rh-spot${at ? ' is-flash' : ''}`} transform={`scale(${s})`}>
        <ellipse cx="0" cy="4" rx={at ? 34 : 22} ry={at ? 11 : 7} className="rh-spot__halo" />
        <ellipse cx="0" cy="4" rx={at ? 14 : 9} ry={at ? 5 : 3} className="rh-spot__core" />
      </g>
    );
  if (look === 'keeper') {
    const swing = moving ? Math.sin(x / 3) * 6 : 0;
    return (
      <g className={`rh-keeper${at ? ' is-duty' : ''}`} transform={`scale(${s})`}>
        <path d={`M-3 8 L${-3 - swing} 22 M3 8 L${3 + swing} 22`} className="rh-keeper__legs" />
        <rect x="-8" y="-12" width="16" height="22" rx="5" className="rh-keeper__coat" />
        <circle cx="0" cy="-19" r="7" className="rh-keeper__face" />
        <path d="M-8 -21 h16 l-2 -6 h-12z" className="rh-keeper__cap" />
        <path d="M8 -4 l8 6" className="rh-keeper__arm" />
        <circle cx="17" cy="6" r={at ? 6 : 4} className="rh-keeper__lantern" />
      </g>
    );
  }
  const tram = look === 'tram';
  const half = tram ? 40 : 32;
  return (
    <g className={`rh-veh rh-veh--${look}${at ? ' is-stopped' : ''}`} transform={`scale(${s})`}>
      {tram ? <path d="M-6 -20 L4 -30 L14 -20" className="rh-veh__panto" /> : null}
      <rect x={-half} y="-19" width={half * 2} height="30" rx={tram ? 12 : 7} className="rh-veh__body" />
      <rect x={-half + 6} y="-14" width={half * 2 - 26} height="10" rx="3" className="rh-veh__windows" />
      <rect
        x={half - 16}
        y="-14"
        width="10"
        height="23"
        rx="2"
        className="rh-veh__door"
        style={{ opacity: at ? 0.25 : 1 }}
      />
      {[-half + 14, half - 14].map((wx) => (
        <g key={wx} transform={`translate(${wx} 12)`}>
          <circle r="7" className="rh-veh__wheel" />
          <path d="M-5 0H5" transform={spin} className="rh-veh__spoke" />
        </g>
      ))}
      {at ? (
        // a passenger gets on: from the stop's pavement into the door
        <g
          className="rh-passenger"
          transform={`translate(${half - 11} ${-34 + u * 30})`}
          style={{ opacity: 1 - u * 0.9 }}
        >
          <circle cx="0" cy="-6" r="4" />
          <rect x="-4" y="-2" width="8" height="10" rx="3" />
        </g>
      ) : null}
    </g>
  );
}

/** Zéro on his scooter, holding the pole of HIS flag (his raised arm); `pull` replays the pull of the lever. */
/** Zéro's size on the clock line (the ride kind's Zéro is about 115 px high: here ≈ 110 units). */
const ZS = 1.9;
export function Zero({ x, y, pull, plant, running }) {
  return (
    <g
      className={`rh-zero${running ? ' is-running' : ''}`}
      style={{ transform: `translate(${x - 16 * ZS}px, ${y}px) scale(${ZS})` }}
      data-rh-zero={pull}
    >
      {/* the lever he pulls at each launch, behind him */}
      <g key={`l${pull}`} className={pull ? 'rh-zero__lever is-pulled' : 'rh-zero__lever'}>
        <path d="M-30 0 v-24" className="rh-zero__stick" />
        <circle cx="-30" cy="-26" r="4" className="rh-zero__knob" />
      </g>
      <g key={pull} className={pull ? 'rh-zero__pull' : ''}>
        {/* the frame's Zéro, the very sprite the ride hands over at his post (`parts.jsx › Ride`) */}
        <ZeroRider post x={-6} y={4} scale={0.56} />
        {/* his arm plants the flag (a dip at each new place) */}
        <path key={`p${plant}`} d="M2 -24 L16 -40" className={`rh-zero__arm${plant ? ' rh-zero__plant' : ''}`} />
      </g>
    </g>
  );
}

/** The place's own clock, where the place keeps it: a stop clock on a pole, a stopwatch, a calendar, a tape measure. */
export function PlaceClock({ axis, t, share, unit, x, y, label }) {
  if (share)
    return (
      <g className="rh-pclock rh-pclock--tape" transform={`translate(${x} ${y})`} data-rh-clock>
        <circle cx="0" cy="22" r="30" className="rh-pclock__case" />
        <circle cx="0" cy="22" r="10" className="rh-pclock__hub" />
        <text x="0" y="74" textAnchor="middle" className="rh-pclock__read">
          {`${Math.round(t)}${NB}${unit}`}
        </text>
      </g>
    );
  if (axis.kind === 'day')
    return (
      <g className="rh-pclock rh-pclock--cal" transform={`translate(${x} ${y})`} data-rh-clock>
        <rect x="-36" y="-4" width="72" height="70" rx="8" className="rh-pclock__page" />
        <rect x="-36" y="-4" width="72" height="18" rx="8" className="rh-pclock__band" />
        <text x="0" y="10" textAnchor="middle" className="rh-pclock__small">
          {label ?? 'jour'}
        </text>
        <text x="0" y="52" textAnchor="middle" className="rh-pclock__big">
          {Math.round(t) + 1}
        </text>
      </g>
    );
  const sec = axis.kind === 'count';
  const minutes = axis.kind === 'clock' ? axis.start[0] * 60 + axis.start[1] + t : t;
  const a = sec ? (t % 60) * 6 : (minutes % 60) * 6;
  const b = sec ? ((t / 60) % 60) * 6 : ((minutes / 60) % 12) * 30;
  return (
    <g className="rh-pclock" transform={`translate(${x} ${y})`} data-rh-clock>
      <path d={`M0 30V${sec ? 70 : 150}`} className="rh-pclock__pole" />
      <circle cx="0" cy="30" r="32" className="rh-pclock__face" />
      {Array.from({ length: 12 }, (_, i) => (
        <path key={i} d="M0 -27v5" transform={`translate(0 30) rotate(${i * 30})`} className="rh-pclock__mark" />
      ))}
      <path d="M0 0V-16" transform={`translate(0 30) rotate(${b})`} className="rh-pclock__hour" />
      <path d="M0 0V-25" transform={`translate(0 30) rotate(${a})`} className="rh-pclock__min" />
      <circle cx="0" cy="30" r="3" className="rh-pclock__hub" />
      <rect x="-40" y="66" width="80" height="24" rx="8" className="rh-pclock__plate" />
      <text x="0" y="84" textAnchor="middle" className="rh-pclock__read">
        {labelOf(axis, t)}
      </text>
    </g>
  );
}
