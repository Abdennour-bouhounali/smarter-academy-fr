/**
 * THE REAL PLACES behind a lane (drawn in code, PALE: colour is kept for what he handles). One per place picture
 * (`place.art`): Léa's take-away (its fascia, its awning, its window, its menu board and its counter), the bowling
 * (lanes and pins at the back, the shoe rack), Léa's ordering kiosk, the car park (its concrete, its P, its barrier).
 * Drawn in the scene's SVG, from x `-ox` to `sw - ox` (a wide window shows more of the street), the ground at y 410.
 * The shop's own sign is NOT drawn here: it is the fascia board (`.fl-board.is-sign`), set on the awning.
 */
const GROUND = 410;

/**
 * A piece of the place. The decor is NOT interactive (owner, 2026-12-05: « the interactive element must add a value
 * to the lesson » — a door or a window that answers a tap teaches nothing): only what the lesson handles answers the
 * hand, in `FlowScene.jsx`. `children` may be a function of « its little act is playing » (never, today).
 */
const T = ({ children }) => <g>{typeof children === 'function' ? children(false) : children}</g>;

function Awning({ x0, x1, y }) {
  const n = Math.max(6, Math.round((x1 - x0) / 46));
  const w = (x1 - x0) / n;
  return (
    <g>
      {Array.from({ length: n }, (_, i) => (
        <path
          key={i}
          d={`M${x0 + i * w} ${y}h${w}v26q${-w / 4} 12 ${-w / 2} 0q${-w / 4} 12 ${-w / 2} 0z`}
          className={i % 2 ? 'fs-awn fs-awn--b' : 'fs-awn'}
        />
      ))}
    </g>
  );
}

const Window = ({ x, y, w, h }) => (
  <g>
    <rect x={x} y={y} width={w} height={h} rx="6" className="fs-glass" />
    <path
      d={`M${x + w * 0.12} ${y + h * 0.85}l${w * 0.18} ${-h * 0.6}M${x + w * 0.24} ${y + h * 0.9}l${w * 0.12} ${-h * 0.4}`}
      className="fs-shine"
    />
  </g>
);

function Street({ ox, sw }) {
  return (
    <g>
      <rect x={-ox} y="0" width={sw} height={GROUND} className="fs-wall" />
      {/* the neighbours, left and right, pale */}
      {Array.from({ length: Math.floor((sw - 250) / 260) + 1 }, (_, i) => -ox + i * 260).map((x) => (
        <g key={x}>
          <rect x={x + 10} y="96" width="240" height={GROUND - 96} className="fs-house" />
          {[40, 150].map((dx) => (
            <T key={dx}>
              <rect x={x + dx} y="140" width="70" height="90" rx="4" className="fs-win" />
            </T>
          ))}
        </g>
      ))}
    </g>
  );
}

/** Léa's take-away: the shop front (door, window), the menu board, the counter under the till. */
function Takeaway({ kiosk }) {
  return (
    <g>
      <rect x="250" y="40" width="820" height={GROUND - 40} className="fs-front" />
      <T>
        <Awning x0={250} x1={830} y={52} />
      </T>
      {/* the door, at the queue's back: a tap opens it, its bell rings */}
      <T>
        <rect x="20" y="150" width="120" height={GROUND - 150} rx="6" className="fs-door" />
        <rect x="32" y="164" width="96" height="150" rx="4" className="fs-glass" />
        <circle cx="122" cy="290" r="5" className="fs-knob" />
      </T>
      {/* the window behind the lane: a light runs across the glass */}
      <T>
        <Window x={290} y={104} w={500} h={190} />
      </T>
      {/* the menu board, behind the till: its burgers hop */}
      <T>
        <rect x="840" y="22" width="226" height="122" rx="10" className="fs-board" />
      </T>
      {[0, 1, 2].map((i) => (
        <T key={i}>
          <g transform={`translate(${862} ${34 + i * 34})`}>
            <path d="M0 18q0-14 16-14t16 14z" className="fs-bun" />
            <rect x="0" y="18" width="32" height="5" rx="2" className="fs-patty" />
            <rect x="0" y="23" width="32" height="6" rx="3" className="fs-bun" />
            <rect x="44" y="10" width={i === 1 ? 110 : 140} height="7" rx="3" className="fs-line" />
            <rect x="44" y="22" width="70" height="6" rx="3" className="fs-line fs-line--soft" />
          </g>
        </T>
      ))}
      {/* the counter the till stands on */}
      <T>
        <rect x="784" y="300" width="296" height={GROUND - 300} rx="6" className="fs-counter" />
        <rect x="776" y="292" width="304" height="14" rx="5" className="fs-counter-top" />
      </T>
      {/* paper bags waiting on the counter: they hop */}
      {[0, 1].map((i) => (
        <T key={i}>
          <g transform={`translate(${1012 + i * 30} 254)`}>
            <path d="M0 8h24l-2 32h-20z" className="fs-bag" />
            <path d="M6 8q6 -10 12 0" className="fs-bag-handle" />
          </g>
        </T>
      ))}
      {kiosk ? (
        <T>
          {/* the ordering kiosk of Léa's, its screen lit */}
          <rect x="180" y="150" width="70" height={GROUND - 150} rx="10" className="fs-kiosk" />
          <rect x="190" y="164" width="50" height="70" rx="5" className="fs-kiosk-screen" />
        </T>
      ) : null}
    </g>
  );
}

/** The bowling: lanes running to the pins at the back, the shoe rack by the queue. */
function Bowling() {
  const lanes = [330, 470, 610];
  return (
    <g>
      <rect x="250" y="40" width="820" height={GROUND - 40} className="fs-front fs-front--dark" />
      {/* a lane: a tap rolls a ball up to its pins, and they fall */}
      {lanes.map((x) => (
        <T key={x}>
          {(hit) => (
            <g>
              <path d={`M${x} 300L${x + 30} 110h70l30 190z`} className="fs-lane" />
              {[0, 1, 2, 3].map((j) => (
                <path
                  key={j}
                  d={`M${x + 52 + (j - 1.5) * 12} 128q-5 -8 0 -16q5 8 0 16z`}
                  className={`fs-pin${hit ? ' is-down' : ''}`}
                  style={hit ? { animationDelay: `${0.55 + j * 0.05}s` } : undefined}
                />
              ))}
              {hit ? <circle cx={x + 65} cy="288" r="11" className="fs-ball" /> : null}
            </g>
          )}
        </T>
      ))}
      {/* the score screens */}
      {lanes.map((x) => (
        <T key={`s${x}`}>
          <rect x={x + 20} y="56" width="90" height="40" rx="6" className="fs-screen" />
        </T>
      ))}
      {/* the shoe rack */}
      <rect x="20" y="130" width="200" height={GROUND - 130} rx="6" className="fs-rack" />
      {[0, 1, 2, 3].map((r) =>
        [0, 1, 2].map((c) => (
          <T key={`${r}${c}`}>
            <g transform={`translate(${36 + c * 62} ${158 + r * 58})`}>
              <path d="M0 22q0 -16 10 -16h8q4 10 22 12v8h-40z" className={`fs-shoe fs-shoe--${(r + c) % 3}`} />
            </g>
          </T>
        )),
      )}
      <T>
        <rect x="784" y="300" width="296" height={GROUND - 300} rx="6" className="fs-counter" />
        <rect x="776" y="292" width="304" height="14" rx="5" className="fs-counter-top" />
      </T>
    </g>
  );
}

/** The car park: its concrete pillars, its P, the parked cars at the back, the barrier after the till. */
function Parking({ open, ox, sw }) {
  return (
    <g>
      <rect x={-ox} y="70" width={sw} height="16" className="fs-beam" />
      {[300, 560, 820].map((x) => (
        <T key={x}>
          <rect x={x} y="86" width="26" height={GROUND - 86} className="fs-pillar" />
        </T>
      ))}
      {/* each parked car stands in an opening (under an arch, or after the last one): never half behind a post */}
      {/* a parked car: a tap flashes its lights */}
      {[430, 640, 748].map((x, i) => (
        <T key={x}>
          {(hit) => (
            <g transform={`translate(${x} 300)`} className="fs-parked">
              <rect x="-36" y="-24" width="72" height="24" rx="9" />
              <path d="M-22 -24l8 -14h28l10 14z" />
              <circle cx="-20" cy="2" r="7" />
              <circle cx="20" cy="2" r="7" />
              {hit ? (
                <g className="fs-lights">
                  <circle cx="-33" cy="-14" r="5" />
                  <circle cx="33" cy="-14" r="5" />
                </g>
              ) : null}
              <text x="0" y="-48" textAnchor="middle" className="fs-bay">
                {i + 12}
              </text>
            </g>
          )}
        </T>
      ))}
      <T>
        <rect x="20" y="110" width="60" height="60" rx="10" className="fs-p" />
        <path d="M40 158V122h12a10 10 0 0 1 0 20h-12" className="fs-p-letter" />
      </T>
      {/* the barrier: its post after the till, its arm across the way out (lifted for a car that leaves) */}
      <T>
        {(hit) => (
          <g>
            <rect x="980" y="300" width="22" height={GROUND - 300} rx="4" className="fs-post" />
            <g transform={`rotate(${open ? -78 : 0} 991 312)`} className="fs-arm">
              <g className={hit && !open ? 'fs-arm-lift' : undefined}>
                <rect x="991" y="306" width="88" height="12" rx="6" />
              </g>
            </g>
          </g>
        )}
      </T>
      {/* the bay lines on the ground */}
      {Array.from({ length: Math.floor((sw - 60) / 180) + 1 }, (_, i) => -ox + 10 + i * 180).map((x) => (
        <path key={x} d={`M${x} ${GROUND + 62}l40 -56`} className="fs-bayline" />
      ))}
    </g>
  );
}

export default function ShopBack({ decor, ox = 0, sw = 1080, open = false }) {
  return (
    <g className="fs" aria-hidden="true">
      {decor === 'parking' ? (
        <rect x={-ox} y="0" width={sw} height={GROUND} className="fs-wall fs-wall--park" />
      ) : (
        <Street ox={ox} sw={sw} />
      )}
      {decor === 'bowling' ? (
        <Bowling />
      ) : decor === 'parking' ? (
        <Parking open={open} ox={ox} sw={sw} />
      ) : (
        <Takeaway kiosk={decor === 'borne'} />
      )}
    </g>
  );
}

/**
 * The pavement in front of the place (the floor band under the people): its slabs, its kerb; on a wide window, a bench
 * and a bike further down the street on the left. Pale.
 */
export function Pavement({ ox = 0, sw = 1080 }) {
  return (
    <g className="fs" aria-hidden="true">
      {Array.from({ length: Math.floor(sw / 64) + 1 }, (_, i) => -ox + i * 64).map((x) => (
        <path key={x} d={`M${x} ${GROUND}V478`} className="fs-seam" />
      ))}
      <path d={`M${-ox} 452H${sw - ox}`} className="fs-seam" />
      {ox > 150 ? (
        <T>
          <rect x="-150" y={GROUND - 34} width="96" height="8" rx="3" className="fs-counter-top" />
          <rect x="-144" y={GROUND - 26} width="6" height="26" className="fs-line" />
          <rect x="-66" y={GROUND - 26} width="6" height="26" className="fs-line" />
          <rect x="-150" y={GROUND - 60} width="96" height="7" rx="3" className="fs-counter-top" />
        </T>
      ) : null}
      {ox > 260 ? (
        <T>
          <g className="fs-bike" transform={`translate(-220 ${GROUND})`}>
            <circle cx="-18" cy="-14" r="13" />
            <circle cx="18" cy="-14" r="13" />
            <path d="M-18 -14l12 -20h20l4 20M-6 -34l-4 -6h-6M14 -34l2 -8h8" />
          </g>
        </T>
      ) : null}
    </g>
  );
}

/** A paper bag in a served customer's hand (drawn at the hand). */
export const Bag = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`} className="fs-carried">
    <path d="M0 6h20l-2 26h-16z" className="fs-bag" />
    <path d="M5 6q5 -9 10 0" className="fs-bag-handle" />
  </g>
);
