/**
 * THE STAGE OF THE PORT (founder, 2026-12-17; docs/architecture/STUDENT_HUB.md) — the six screens of the student's space
 * (« Aujourd'hui », « Mes leçons », a chapter, a lesson's home, « Je m'entraîne », « Moi ») in the version he chose:
 * one flat drawn place, the colours « Petit monde », round letters. A screen is designed once, at 1258 × 712, and scaled
 * into what the rail leaves; a scene draws past the stage, so no band is ever empty. Nothing scrolls.
 * The pages behind the doors keep `HubStage` and the five looks (`hubThemes.css`): those rules reach `.hub`, never `.pt`.
 */
import { useEffect, useRef } from 'react';
import './port.css';
import { LaunchCard } from './HubStage';
import { PORT_H, PORT_W } from './portArt';
import { zeroInner } from './portZero';
import { useStageFit } from './useStageFit';

/** A drawing of `portArt` inside a scene's svg. */
export const Draw = ({ html, ...props }) => <g {...props} dangerouslySetInnerHTML={{ __html: html }} />;

/** The drawing of a screen: one svg over the whole stage, its links are real links (`<Link>` draws an svg `<a>`). */
export const Scene = ({ children, ...props }) => (
  <svg className="pt-scene" viewBox={`0 0 ${PORT_W} ${PORT_H}`} {...props}>
    {children}
  </svg>
);

/** Zéro standing in the page, in one of his poses, with his hat. */
export const ZeroArt = ({ pose, hat, ...props }) => (
  <svg viewBox="0 0 160 170" aria-hidden="true" {...props} dangerouslySetInnerHTML={{ __html: zeroInner(pose, hat) }} />
);

// the line icons of the keys
// prettier-ignore
const ICON = {
  play: <path d="M8 5.5V18.5L19 12Z" fill="currentColor" />,
  left: <path d="M15 5 8 12 15 19" />,
  right: <path d="M9 5 16 12 9 19" />,
  ok: <path d="M5 12.5 10 17.5 19 7" />,
  find: <><circle cx="10.5" cy="10.5" r="6.5" /><path d="M15.5 15.5 21 21" /></>,
  close: <path d="M6 6 18 18M18 6 6 18" />,
};
export const Icon = ({ id }) => (
  <svg className="pt-ic" viewBox="0 0 24 24" aria-hidden="true">
    {ICON[id]}
  </svg>
);

/**
 * @param {string} screen   `accueil`, `carte`, `chapitre`, `lecon`, `entraine`, `moi`
 * @param {boolean} launching  a lesson is being launched (useLaunch): the screen closes like an iris on the launch card
 * @param {{ title: string, line: string }} [card]  what the launch card says
 * @param {number[]} iris   where the screen closes, `[x, y]` on the stage
 * @param children          the stage's content, or a function of `{ w, h, left, top }` — the window in the stage's units,
 *   and how far it shows left of and above the stage (the sea of « Mes leçons » fills it)
 */
export default function PortStage({ screen, launching = false, card = null, iris = [629, 356], children, ...rest }) {
  const box = useRef(null);
  const fit = useStageFit(box, PORT_W, PORT_H);

  // a launch takes the window: the rail rides off (gameRail.css)
  useEffect(() => {
    if (!launching) return undefined;
    document.body.setAttribute('data-hub-launching', '');
    return () => document.body.removeAttribute('data-hub-launching');
  }, [launching]);

  const view = { w: fit.w / fit.s, h: fit.h / fit.s };
  view.left = (view.w - PORT_W) / 2;
  view.top = (view.h - PORT_H) / 2;
  // the launch card is the hub's, drawn at 1366 × 732 and set over the whole window
  const wide = fit.full;
  const cs = Math.min(wide / 1366, fit.h / 732);
  return (
    <div ref={box} className={`pt pt-${screen}`} style={{ height: fit.h }} data-hub={screen} {...rest}>
      {launching && card && (
        <div className="hub pt-launch">
          <div
            className="hb-stage hb-launching"
            style={{ transform: `translate(${(wide - 1366 * cs) / 2}px, ${(fit.h - 732 * cs) / 2}px) scale(${cs})` }}
          >
            <LaunchCard title={card.title} line={card.line} shown />
          </div>
        </div>
      )}
      <div
        className={`pt-screen${launching ? ' pt-closing' : ''}`}
        style={{ '--ix': `${fit.x + iris[0] * fit.s}px`, '--iy': `${fit.y + iris[1] * fit.s}px` }}
      >
        <div className="pt-stage" style={{ transform: `translate(${fit.x}px, ${fit.y}px) scale(${fit.s})` }} data-hub-stage>
          {typeof children === 'function' ? children(view) : children}
        </div>
      </div>
    </div>
  );
}
