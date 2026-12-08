/**
 * THE PEOPLE AS THEY ARE DRAWN — shared by the scene kinds that walk people through arches (`flow`, `blackbox`): a
 * walker (a kid of the world, or a car) in the scene's SVG, and the badge it carries (DOM, over the SVG). The model is
 * `crowd.js`'s person. A GHOST is drawn pale and dashed, its label under its number; a badge POPS each time its number
 * changes (`p.pop`, the atelier's little animation), so that what an arch did reads as the walker comes out of it.
 */
import KidFigure from '../../../components/KidFigure';
import MathText from '../../../components/MathText';
import { Bag } from './Shops';

const Tex = ({ children }) => <MathText>{`$${children}$`}</MathText>;

/** A walker in the scene's SVG: `size` the height of a kid (118 in `flow`), its feet on its lane's ground. */
export function Walker({ p, size = 118, moving }) {
  const bob = moving ? Math.sin((p.walkT ?? 0) * 14) * 2.2 : 0;
  const lift = (p.lift ?? 0) + (p.rise ?? 0);
  const op = p.ghost ? 0.32 * p.fade : p.fade;
  const ground = p.ground;
  if (p.car) {
    const k = size / 118;
    return (
      <g
        opacity={op}
        transform={`translate(${p.pos} ${ground - lift + bob * 0.4}) scale(${k})`}
        data-fl-person={p.id}
        className={p.ghost ? 'fl-ghost' : undefined}
      >
        <rect x="-50" y="-44" width="100" height="32" rx="12" className={`fl-car fl-car--${p.outfit}`} />
        <path d="M-30 -44l10-20h38l14 20z" className={`fl-car fl-car--${p.outfit}`} />
        <path d="M-22 -46l7-14h16v14z M5 -46v-14h12l9 14z" className="fl-car-glass" />
        <circle cx="-28" cy="-10" r="10" className="fl-wheel" />
        <circle cx="28" cy="-10" r="10" className="fl-wheel" />
      </g>
    );
  }
  const idle = !p.ghost && !moving && p.state === 'wait';
  return (
    <g opacity={op} data-fl-person={p.id} className={p.ghost ? 'fl-ghost' : undefined}>
      <g
        className={idle ? 'fl-idle' : undefined}
        style={idle ? { animationDelay: `${-(p.id % 7) * 0.37}s` } : undefined}
      >
        <KidFigure
          cx={p.pos}
          top={ground - size + bob - lift}
          foot={ground + bob - lift}
          skin={p.skin}
          hair={p.hair}
          outfit={p.outfit}
          hairStyle={p.style}
          mood={p.mood}
          shadow={!p.ghost}
        />
      </g>
      {p.bag ? <Bag x={p.pos + size * 0.18} y={ground - size * 0.5 + bob - lift} /> : null}
    </g>
  );
}

/** Where a walker's badge sits: above its head (a kid of height `size`) or above its car. */
const badgeTop = (p, size = 118) => (p.car ? p.ground - 118 * (size / 118) : p.ground - size - 50);

/**
 * The badge a walker carries: its number as TeX (`tex`), a small unit under it; `color` the module it came out of;
 * a ghost is pale and dashed with its label. `children` replaces the number (a stepper on the head of the queue).
 */
export function Badge({ p, size = 118, tex, unit, className = '', children, attrs }) {
  const top = badgeTop(p, size) - (p.lift ?? 0) - (p.rise ?? 0);
  return (
    <div
      className={`fl-badge${p.color ? ` fl-badge--${p.color}` : ''}${p.ghost ? ' is-ghost' : ''}${
        p.parted ? ' is-parted' : ''
      } ${className}`}
      style={{ left: p.pos, top, opacity: p.ghost ? Math.max(0.55, p.fade) : p.fade }}
      data-fl-badge={p.v}
      data-fl-ghost-badge={p.ghost ? p.v : undefined}
      {...attrs}
    >
      {children ?? (
        <b key={p.pop} className={p.pop ? 'fl-pop' : undefined}>
          <Tex>{tex}</Tex>
        </b>
      )}
      <small>{p.ghost ? p.label : unit}</small>
    </div>
  );
}
