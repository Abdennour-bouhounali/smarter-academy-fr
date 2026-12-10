/**
 * THE HUB'S STAGE (owner, 2026-12-09; docs/architecture/STUDENT_HUB.md) — the screens a student meets OUTSIDE a lesson
 * (his home, the map of his class, the islands of the other classes, a chapter, a lesson's door) are drawn like the
 * lesson's own title screen. A screen is designed once, at 1366 × 732, with absolute positions (the validated mockup
 * `docs/reports/mockups/accueil-jeu.html`); this component fills what the shell leaves of the window, scales that stage
 * to fit and centres it — the scene draws past the stage (`hubArt › bands`), so no band is ever empty. Nothing scrolls.
 */
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import './hub.css';
import MathLabel from '../../lessons/common/components/MathLabel';
import { hubDefs, zb } from './hubArt';
import { titleSize } from './hubData';

const STAGE_W = 1366;
const STAGE_H = 732;

const WIDE = '(min-width: 1100px) and (min-height: 560px)';
const canAsk = () => typeof window !== 'undefined' && typeof window.matchMedia === 'function';

/**
 * Does this window show the hub? One screen size is built (1366 × 768): a narrower window — a phone, a tablet upright —
 * keeps the plain pages, which are still there behind each hub screen.
 */
export function useHubScreen() {
  const [ok, setOk] = useState(() => canAsk() && window.matchMedia(WIDE).matches);
  useEffect(() => {
    if (!canAsk()) return undefined;
    const media = window.matchMedia(WIDE);
    const on = () => setOk(media.matches);
    on();
    media.addEventListener('change', on);
    return () => media.removeEventListener('change', on);
  }, []);
  return ok;
}

/** Does the student ask for less motion? The launch then opens the lesson at once. */
export const prefersLessMotion = () => canAsk() && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** A drawing of `hubArt` (an SVG string drawn in code) placed in the page. */
export function Art({ html, as: Tag = 'span', ...props }) {
  return <Tag {...props} dangerouslySetInnerHTML={{ __html: html }} />;
}

/** The scene behind a screen: `html` is what a scene builder of `hubArt` returned (memoise it — it is long). */
export function Scene({ html }) {
  return (
    <svg
      className="hb-scene"
      viewBox={`0 0 ${STAGE_W} ${STAGE_H}`}
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

/** Zéro on his cargo bike. `riding`: the wheels turn; `wave`: he waves. */
export function Zero({ className, riding = false, wave = false, style }) {
  const html = useRef(null);
  if (html.current === null) html.current = zb(riding ? 'hb-riding' : '', '', wave);
  return <div className={className} style={style} aria-hidden="true" dangerouslySetInnerHTML={{ __html: html.current }} />;
}

/** What a launch shows once the screen has closed like an iris: the lesson's name, Zéro riding, « C'est parti ! ». */
export function LaunchCard({ title, line, shown }) {
  return (
    <div className="hb-l-card" aria-hidden={!shown}>
      <div className="hb-burst" />
      <h2 className="hb-toon" style={{ fontSize: titleSize(title, { max: 104, min: 54, width: 1200 }) }}>
        <MathLabel>{title}</MathLabel>
      </h2>
      <Zero className="hb-z" riding />
      <div className="hb-stamp hb-toon">C’est parti&nbsp;!</div>
      {line && (
        <div className="hb-step">
          <span>{line}</span>
        </div>
      )}
    </div>
  );
}

// where a screen closes like an iris when a lesson is launched from it (the mockup's)
const IRIS = { accueil: [350, 300], lecon: [683, 440] };

/**
 * @param {string} screen   the screen's name (`accueil`, `carte`, `iles`, `chapitre`, `lecon`): its class `hb-s-<screen>`
 * @param {boolean} launching  the lesson's door is opening (HubLesson)
 * @param {number[]} [iris]  where the screen closes when a lesson is launched from it, `[x, y]` on the stage
 * @param {React.ReactNode} after  what lies under the screen and shows when it leaves (the launch card)
 */
export default function HubStage({ screen, launching = false, after = null, iris, children, ...rest }) {
  const box = useRef(null);
  const [fit, setFit] = useState({ s: 1, x: 0, y: 0, h: STAGE_H });
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return undefined;
    const measure = () => {
      // the hub takes the window from where the shell put it (under the door tabs, when the page has some) to the bottom
      const top = el.getBoundingClientRect().top + window.scrollY;
      const h = Math.max(360, window.innerHeight - top);
      // beside the game rail the hub starts under it (hub.css): the stage keeps to what the rail leaves
      const rail = Math.max(0, -parseFloat(window.getComputedStyle(el).marginLeft) || 0);
      const w = (el.clientWidth || STAGE_W) - rail;
      const s = Math.min(w / STAGE_W, h / STAGE_H);
      const next = { s, x: rail + (w - STAGE_W * s) / 2, y: (h - STAGE_H * s) / 2, h };
      setFit((was) => (was.s === next.s && was.x === next.x && was.y === next.y && was.h === next.h ? was : next));
    };
    measure();
    const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(measure) : null;
    observer?.observe(el);
    window.addEventListener('resize', measure);
    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, []);

  // a launch takes the window: the game rail rides off (gameRail.css)
  useEffect(() => {
    if (!launching) return undefined;
    document.body.setAttribute('data-hub-launching', '');
    return () => document.body.removeAttribute('data-hub-launching');
  }, [launching]);

  return (
    <div ref={box} className="hub" style={{ height: fit.h }} data-hub={screen} {...rest}>
      {/* the gradients every street scene shares */}
      <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
        <defs dangerouslySetInnerHTML={{ __html: hubDefs() }} />
      </svg>
      <div
        className={`hb-stage${launching ? ' hb-launching' : ''}`}
        style={{ transform: `translate(${fit.x}px, ${fit.y}px) scale(${fit.s})` }}
        data-hub-stage
      >
        <section
          className={`hb-screen hb-active hb-s-${screen}`}
          style={{ '--ix': `${(iris ?? IRIS[screen] ?? [683, 366])[0]}px`, '--iy': `${(iris ?? IRIS[screen] ?? [683, 366])[1]}px` }}
        >
          {children}
        </section>
        {after}
      </div>
    </div>
  );
}
