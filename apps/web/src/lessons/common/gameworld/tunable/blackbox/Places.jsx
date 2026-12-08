/**
 * THE REAL PLACES of the kind `blackbox` (drawn in code, PALE: colour is kept for what he handles) — one per place
 * picture (`place.art`): the arcade (cabinets, the prize counter where the tickets are pinned, a mezzanine and its
 * railing, the carpet), the climbing wall (panels and holds, a rope, the crash mats), the bus stops (houses, the
 * shelter and its timetable, the pole, the road between the two pavements), the bike rental (trees, the hut, the
 * rack, the lawn, the gravel path). The scene's two lanes stand in them: the top ground at `TOP`, the bottom one at
 * `BOT`; the band between them and the floor under the bottom lane are the place too, never a void. Drawn from x `-ox`
 * to `sw - ox` (a wide window shows more of the place). Also here: the machine's CABINET (a box goal's machine is an
 * arcade cabinet: marquee, side panels, the ticket printer and its slot, the paper that prints), Zéro's lever.
 */
import { BOT, TOP } from './director';

const H = 478;
// a deterministic scatter (the same holds, the same dots, at every render)
const scatter = (n, seed, x0, x1, y0, y1) =>
  Array.from({ length: n }, (_, i) => {
    const a = Math.sin((i + 1) * 12.9898 + seed * 78.233) * 43758.5453;
    const b = Math.sin((i + 1) * 39.3468 + seed * 11.135) * 24634.6345;
    return [x0 + (a - Math.floor(a)) * (x1 - x0), y0 + (b - Math.floor(b)) * (y1 - y0), i];
  });
const free = (x, skip, half) => !skip.some(([a, b]) => x + half > a && x - half < b);
/** Every piece of a place stays inside the scene (from `-ox` to `sw - ox`): what does not fit is not drawn. */
const along = (ox, sw, step, from = 0, half = 0) =>
  Array.from({ length: Math.ceil(sw / step) + 1 }, (_, i) => -ox + from + i * step).filter(
    (x) => x - half >= -ox && x + half <= sw - ox,
  );

/** An arcade cabinet, pale (the room's other games). */
const Cabinet = ({ x, base, h = 150, k = 0 }) => (
  <g transform={`translate(${x} ${base - h})`}>
    <rect x="-34" y="0" width="68" height={h} rx="6" className="fs-house bb-d-edge" />
    <rect x="-30" y="6" width="60" height="16" rx="4" className={k % 2 ? 'fs-awn' : 'fs-board'} />
    <rect x="-24" y="30" width="48" height="40" rx="5" className="fs-glass" />
    <path d={`M-30 ${h * 0.6}h60l-6 16h-48z`} className="bb-d-wood" />
    <circle cx="-10" cy={h * 0.6 + 7} r="4" className="fs-awn" />
    <circle cx="10" cy={h * 0.6 + 7} r="4" className="fs-board" />
  </g>
);

function Arcade({ ox, sw, skipTop, skipBot }) {
  const xs = (y0, skip) => along(ox, sw, 96, 50, 36).filter((x) => free(x, skip, 40));
  return (
    <g>
      <rect x={-ox} y="0" width={sw} height={TOP} className="fs-front--dark" />
      {/* the ceiling's spot lights */}
      {along(ox, sw, 160, 80, 16).map((x) => (
        <path key={x} d={`M${x - 14} 0h28l-6 10h-16z`} className="fs-line" />
      ))}
      {xs(TOP, skipTop).map((x, i) => (
        <Cabinet key={`t${x}`} x={x} base={TOP} k={i} />
      ))}
      {/* the prize counter, right: the tickets are pinned on its board, the prizes on its shelf */}
      <rect x="804" y="2" width="272" height="90" rx="8" className="fs-board" />
      <rect x="804" y="104" width="272" height="10" rx="3" className="bb-d-wood-top" />
      {[830, 872, 914, 956, 998, 1040].map((x, i) => (
        <circle key={x} cx={x} cy={96} r={i % 2 ? 9 : 7} className={i % 2 ? 'fs-awn' : 'fs-glass'} />
      ))}
      <rect x="804" y={TOP - 64} width="272" height="64" className="bb-d-wood" />
      <rect x="798" y={TOP - 72} width="280" height="10" rx="3" className="bb-d-wood-top" />
      {/* the mezzanine's railing, then the room below: more cabinets, the carpet */}
      <rect x={-ox} y={TOP + 14} width={sw} height={BOT - TOP - 14} className="fs-house" />
      {along(ox, sw, 34, 2, 2).map((x) => (
        <rect key={x} x={x - 2} y={TOP + 14} width="4" height="26" className="fs-line" />
      ))}
      <rect x={-ox} y={TOP + 38} width={sw} height="5" className="bb-d-wood-top" />
      {xs(BOT, skipBot).map((x, i) => (
        <Cabinet key={`b${x}`} x={x} base={BOT} h={128} k={i + 1} />
      ))}
      <rect x={-ox} y={BOT} width={sw} height={H - BOT} className="fs-awn--b" />
      {scatter(Math.ceil(sw / 26), 3, -ox + 8, sw - ox - 8, BOT + 8, H - 6).map(([x, y, i]) => (
        <path
          key={i}
          d={`M${x} ${y - 4}l1.6 3 3.4.5-2.5 2.4.6 3.4-3.1-1.6-3.1 1.6.6-3.4-2.5-2.4 3.4-.5z`}
          className={i % 3 ? 'fs-line bb-d-faint' : 'fs-awn'}
        />
      ))}
    </g>
  );
}

function Climbing({ ox, sw }) {
  const panels = along(ox, sw, 120);
  const holds = (y0, y1, seed) =>
    scatter(Math.ceil(sw / 34), seed, -ox + 12, sw - ox - 12, y0, y1).map(([x, y, i]) => (
      <path
        key={`${seed}${i}`}
        d={`M${x - 7} ${y}q2 -8 9 -7q7 2 5 8q-3 6 -9 5q-6 -1 -5 -6z`}
        className={`bb-d-hold is-${i % 4}`}
      />
    ));
  return (
    <g>
      <rect x={-ox} y="0" width={sw} height={BOT} className="fs-front" />
      {panels.map((x) => (
        <path key={x} d={`M${x} 0V${BOT}`} className="bb-d-seam" />
      ))}
      <path d={`M${-ox} 70H${sw - ox}M${-ox} ${TOP + 100}H${sw - ox}`} className="bb-d-seam" />
      {holds(14, TOP - 20, 5)}
      {holds(TOP + 28, BOT - 14, 9)}
      {/* the top ledge, the ropes from the ceiling */}
      <rect x={-ox} y={TOP} width={sw} height="14" className="bb-d-wood-top" />
      {[60, 1030].map((x) => (
        <path key={x} d={`M${x} 0V${TOP - 6}`} className="bb-d-rope" />
      ))}
      {/* the crash mats */}
      <rect x={-ox} y={BOT} width={sw} height={H - BOT} className="fs-glass" />
      {along(ox, sw, 180).map((x) => (
        <path key={x} d={`M${x} ${BOT}V${H}`} className="bb-d-seam" />
      ))}
    </g>
  );
}

function BusStops({ ox, sw }) {
  const houses = along(ox, sw, 200, 100, 92).map((x) => x - 100);
  return (
    <g>
      <rect x={-ox} y="0" width={sw} height={TOP} className="fs-wall" />
      {houses.map((x, i) => (
        <g key={x}>
          <rect x={x + 8} y={40 + (i % 2) * 24} width="184" height={TOP - 40 - (i % 2) * 24} className="fs-house" />
          <rect x={x + 30} y={70 + (i % 2) * 24} width="44" height="54" rx="3" className="fs-win" />
          <rect x={x + 120} y={70 + (i % 2) * 24} width="44" height="54" rx="3" className="fs-win" />
        </g>
      ))}
      {/* the stop: its pole and round sign, left; the shelter and its timetable, right (the tickets are pinned there) */}
      <path d={`M120 ${TOP}V70`} className="bb-d-pole" />
      <circle cx="120" cy="62" r="18" className="fs-glass bb-d-edge" />
      <rect x="800" y="0" width="280" height="96" rx="8" className="fs-glass bb-d-edge" />
      <path d={`M806 96V${TOP}M1074 96V${TOP}`} className="bb-d-pole" />
      <rect x="830" y={TOP - 30} width="220" height="10" rx="4" className="bb-d-wood-top" />
      {/* the pavement, the road between the two lanes, the pavement in front */}
      <rect x={-ox} y={TOP} width={sw} height="14" className="fs-line" />
      <rect x={-ox} y={TOP + 14} width={sw} height={BOT - TOP - 14} className="bb-d-road" />
      <path d={`M${-ox} ${(TOP + BOT) / 2 + 30}H${sw - ox}`} className="bb-d-dash" />
      <rect x={-ox} y={BOT} width={sw} height={H - BOT} className="fs-house" />
      {along(ox, sw, 60).map((x) => (
        <path key={x} d={`M${x} ${BOT}V${H}`} className="bb-d-seam" />
      ))}
    </g>
  );
}

const Bike = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`} className="bb-d-bike">
    <circle cx="-18" cy="-14" r="13" />
    <circle cx="18" cy="-14" r="13" />
    <path d="M-18 -14l12 -20h20l4 20M-6 -34l-4 -6h-6M14 -34l2 -8h8" />
  </g>
);

function BikeRental({ ox, sw }) {
  const trees = along(ox, sw, 230, 60, 42);
  return (
    <g>
      <rect x={-ox} y="0" width={sw} height={TOP} className="fs-wall" />
      {trees.map((x) => (
        <g key={x}>
          <rect x={x - 5} y={TOP - 70} width="10" height="70" className="bb-d-wood-top" />
          <circle cx={x} cy={TOP - 96} r="40" className="fs-board" />
        </g>
      ))}
      {/* the rental hut, right (its board holds the tickets), and the rack of bikes, left */}
      <path d="M796 26l142 -24l142 24z" className="fs-awn" />
      <rect x="806" y="26" width="268" height={TOP - 26} className="bb-d-wood" />
      <rect x="820" y="104" width="240" height={TOP - 104} rx="4" className="fs-glass" />
      {[60, 130, 200].map((x) => (
        <Bike key={x} x={x} y={TOP} />
      ))}
      {/* the lawn between the lanes, the gravel path in front */}
      <rect x={-ox} y={TOP} width={sw} height="14" className="fs-line" />
      <rect x={-ox} y={TOP + 14} width={sw} height={BOT - TOP - 14} className="bb-d-lawn" />
      {scatter(Math.ceil(sw / 40), 7, -ox + 6, sw - ox - 6, TOP + 24, BOT - 8).map(([x, y, i]) => (
        <path key={i} d={`M${x} ${y}l-3 -7M${x} ${y}l0 -8M${x} ${y}l3 -7`} className="bb-d-grass" />
      ))}
      <rect x={-ox} y={BOT} width={sw} height={H - BOT} className="bb-d-wood" />
      {scatter(Math.ceil(sw / 14), 2, -ox + 4, sw - ox - 4, BOT + 5, H - 4).map(([x, y, i]) => (
        <circle key={i} cx={x} cy={y} r={i % 3 ? 1.6 : 2.4} className="bb-d-wood-top" />
      ))}
    </g>
  );
}

/** The place behind the two lanes. `skipTop` / `skipBot`: x ranges kept clear for the machines' arches. */
export default function PlaceBack({ art, ox = 0, sw = 1080, skipTop = [], skipBot = [] }) {
  const P = { ox, sw, skipTop, skipBot };
  return (
    <g className="bb-d" aria-hidden="true" data-bb-place={art}>
      {art === 'escalade' ? (
        <Climbing {...P} />
      ) : art === 'arrets' ? (
        <BusStops {...P} />
      ) : art === 'velo' ? (
        <BikeRental {...P} />
      ) : (
        <Arcade {...P} />
      )}
    </g>
  );
}

/**
 * THE MACHINE'S CABINET around the top lane's arches (from `x0` to `x1`): its marquee and its lights, its side panels,
 * the printer at its right end with the slot the ticket prints from — the paper comes out while a ticket is there.
 */
export function MachineCabinet({ x0, x1, printing, art }) {
  const top = TOP - 214;
  const lights = Math.max(6, Math.round((x1 - x0) / 34));
  return (
    <g className={`bb-cab${art === 'arcade' || !art ? ' is-arcade' : ''}`} aria-hidden="true">
      <rect x={x0} y={top} width={x1 - x0} height={214} rx="14" className="bb-cab__body" />
      <rect x={x0 + 10} y={top + 8} width={x1 - x0 - 20} height="26" rx="8" className="bb-cab__marquee" />
      {Array.from({ length: lights }, (_, i) => x0 + 22 + (i * (x1 - x0 - 44)) / (lights - 1)).map((x, i) => (
        <circle key={x} cx={x} cy={top + 21} r="4" className={`bb-cab__light${i % 2 ? ' is-b' : ''}`} />
      ))}
      {/* the printer */}
      <rect x="738" y={TOP - 124} width="64" height="124" rx="10" className="bb-printer" />
      <rect x="748" y={TOP - 112} width="44" height="7" rx="3" className="bb-slot" />
      <g className={`bb-paper${printing ? ' is-out' : ''}`}>
        <path d={`M752 ${TOP - 109}h36v34l-4.5 4-4.5-4-4.5 4-4.5-4-4.5 4-4.5-4-4.5 4-4.5-4z`} />
        <path d={`M758 ${TOP - 96}h24M758 ${TOP - 88}h16`} className="bb-paper__ink" />
      </g>
    </g>
  );
}

/** Zéro's lever (the launch, in the scene): the handle tilts while a launch runs. */
export const Lever = ({ x, y, pulled }) => (
  <g transform={`translate(${x} ${y})`} className={`bb-lever${pulled ? ' is-pulled' : ''}`} aria-hidden="true">
    <rect x="-16" y="-30" width="32" height="30" rx="6" className="bb-lever__base" />
    <g className="bb-lever__arm">
      <path d="M0 -26V-78" />
      <circle cx="0" cy="-84" r="10" />
    </g>
  </g>
);
