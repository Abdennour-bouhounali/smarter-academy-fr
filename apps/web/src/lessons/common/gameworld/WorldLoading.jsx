/**
 * THE LOADING SCREEN OF A GAME WORLD — ONE screen from the student's click to the world's title (owner, 2026-11-21:
 * « the user never feels: is there a problem with my laptop or my internet »).
 *
 * ITS LOOK is the hub's launch card going on (owner, 2026-12-09: « the old loading lesson must be replaced by the new
 * one, robot on the vélo »): the pale burst, the lesson's name in big letters, Zéro pedalling his cargo bike — the bar
 * and its sentence take the place of the card's pill. Laid out like the card, in the units of a 1366 × 768 screen
 * (`--u`, worldLoading.css). The name a launch has just shown (the story's) stays the title (`nameWorldLoading`).
 *
 * It is mounted by EVERY boundary a lesson crosses, one after the other (`lessons/LessonWaiting`, the lesson home,
 * `LessonGameWorld`, `kit/LessonWorld` while the scene is built). So that the student sees one screen and not five:
 *   - the look is the same everywhere, and it covers the WHOLE window like the world will (a portal on the body: the
 *     student's side bar never shows beside it);
 *   - ONE CLOCK per lesson, kept outside React: a new instance goes on where the last one was — the bar never goes
 *     back, and the drawing's animations start at the phase they had (`--gw-t`, a negative `animation-delay`);
 *   - the bar NEVER STANDS STILL: each stage that really ended (`stage`) lifts its floor, and between two stages it
 *     creeps toward the next one, slower and slower — it says « working », it does not invent an end;
 *   - everything that moves is `transform` / `opacity`: the browser keeps animating it while the page is busy building
 *     the 3D scene.
 * A wait that lasts is NAMED, calmly: a slow network after a few seconds, a lost connection at once (and the load goes
 * on by itself when it is back — `LessonGameWorld`), a way to try again when it lasts very long or has failed.
 * Light on purpose — React, a style sheet and Zéro's drawing (`features/hub/zeroBike.js`, one SVG string): the route
 * boundary shows it, so it is in the entry bundle. Never import the hub's scenes or its style sheet here.
 */
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { mathToPlain } from '../../../utils/mathPlain';
import { titleSize } from '../../../features/hub/titleSize';
import { zb } from '../../../features/hub/zeroBike';
import './worldLoading.css';

const T = {
  stages: [
    'On ouvre ta leçon…',
    'On prépare ton monde…',
    'On prépare ton monde…',
    'On prépare ton monde…',
    'On construit le monde…',
  ],
  slow: 'La connexion est un peu lente. Tout se passe bien, ne ferme pas la page.',
  offline: 'La connexion à Internet est coupée. On reprendra tout seuls dès qu’elle revient.',
  failed: 'Le monde n’a pas pu se charger. Vérifie ta connexion à Internet, puis réessaie.',
  retry: 'Réessaie',
  go: 'C’est parti\u00a0!',
};

/** Zéro on his bike, drawn once (a string). */
const ZERO = zb();

/** Where the bar stands when stage n has begun; the last entry is the end, reached only by the world itself. */
const FLOORS = [0.03, 0.14, 0.24, 0.74, 0.9, 1];
const CREEP_MS = 6000;
const SLOW_AFTER_MS = 8000;
const RETRY_AFTER_MS = 30000;
/** A clock nobody has looked at for this long belonged to an earlier visit: the next one starts from nothing. */
const STALE_MS = 3000;

const clock = { lessonId: null, startedAt: 0, stage: 0, stageAt: 0, shown: 0, seenAt: 0 };
const now = () => (typeof performance === 'undefined' ? Date.now() : performance.now());

/** Reads the lesson's clock (starting it when it is new) and moves it to `stage` — a stage never goes back. */
export function readWorldClock(lessonId, stage, at = now()) {
  if (clock.lessonId !== lessonId || at - clock.seenAt > STALE_MS) {
    Object.assign(clock, { lessonId, startedAt: at, stage: 0, stageAt: at, shown: 0 });
  }
  clock.seenAt = at;
  if (stage > clock.stage) Object.assign(clock, { stage, stageAt: at });
  const floor = FLOORS[clock.stage];
  const cap = FLOORS[clock.stage + 1] - 0.02;
  const crept = floor + (cap - floor) * (1 - Math.exp(-(at - clock.stageAt) / CREEP_MS));
  clock.shown = Math.max(clock.shown, crept);
  return { stage: clock.stage, shown: clock.shown, elapsed: at - clock.startedAt };
}

/** A name stays the screen's title while its lesson loads, and a minute after it was last read. */
const NAME_MS = 60000;
const named = { lessonId: null, title: '', at: 0 };

/**
 * The name the student has just read on the launch card (the story's, `features/hub/useLaunch`) is the one this screen
 * goes on showing — whatever title the boundaries behind it know, and before any of them knows one.
 */
export function nameWorldLoading(lessonId, title, at = now()) {
  if (lessonId && title) Object.assign(named, { lessonId, title, at });
}

/** The title to show: the name already given to this lesson's load, else `title` — which becomes that name. */
export function worldLoadingTitle(lessonId, title, at = now()) {
  if (named.lessonId === lessonId && at - named.at < NAME_MS) named.at = at;
  else if (title) Object.assign(named, { lessonId, title, at });
  else return '';
  return named.title;
}

/** An empty line keeps its height: nothing jumps when the title or a note arrives. */
const NBSP = '\u00a0';
const isOffline = () => typeof navigator !== 'undefined' && navigator.onLine === false;

/**
 * @param {string} lessonId  whose clock this screen reads
 * @param {string} [title]   the lesson's name — unknown until its config has arrived (its line keeps its height)
 * @param {number} [stage]   0 the lesson opens · 1 the world is asked for · 2 its light parts are here, its code (the
 *                           heavy part) still travels · 3 its code is here · 4 the scene is built
 * @param {boolean} [failed] the load gave up: a sentence and « Réessaie »
 * @param {boolean} [leaving] the world is ready beneath: the screen fades and lets every click through
 * @param {boolean} [over]   inside the world's own root (above its canvas)
 */
export default function WorldLoading({ lessonId, title, stage = 0, failed = false, leaving = false, over = false }) {
  const [view, setView] = useState(() => readWorldClock(lessonId, stage));
  const [phase] = useState(() => view.elapsed / 1000);
  const [offline, setOffline] = useState(isOffline);

  useEffect(() => {
    if (failed || leaving) return undefined;
    setView(readWorldClock(lessonId, stage));
    const id = setInterval(() => setView(readWorldClock(lessonId, stage)), 250);
    return () => clearInterval(id);
  }, [lessonId, stage, failed, leaving]);

  // the ride's sound: the bell, the road under him, the music in the background — until the world is there (loadingRide)
  // (its code is fetched here, never in the first download: this screen is in the entry bundle)
  useEffect(() => {
    if (failed || leaving) return undefined;
    let gone = false;
    let end = null;
    import('../../../sound/loadingRide').then(({ startRide }) => {
      if (!gone) end = startRide();
    });
    return () => {
      gone = true;
      end?.();
    };
  }, [failed, leaving]);

  useEffect(() => {
    const sync = () => setOffline(isOffline());
    window.addEventListener('online', sync);
    window.addEventListener('offline', sync);
    return () => {
      window.removeEventListener('online', sync);
      window.removeEventListener('offline', sync);
    };
  }, []);

  const note = failed ? null : offline ? T.offline : view.elapsed > SLOW_AFTER_MS ? T.slow : null;
  const canRetry = failed || view.elapsed > RETRY_AFTER_MS;
  const mark = leaving ? {} : { 'data-gw-loading': failed ? 'failed' : view.stage };
  const name = mathToPlain(worldLoadingTitle(lessonId, title));

  const screen = (
    <div
      className={`gw-loading${over ? ' gw-loading--over' : ''}${leaving ? ' gw-loading--leaving' : ''}`}
      role={leaving ? undefined : 'status'}
      aria-live={leaving ? undefined : 'polite'}
      aria-hidden={leaving || undefined}
      style={{ '--gw-t': `${-phase}s` }}
      {...mark}
    >
      <div className="gw-loading__burst" aria-hidden="true" />
      <div className="gw-loading__box">
        <p
          className="gw-loading__lesson"
          style={{ fontSize: `calc(${titleSize(name, { max: 104, min: 54, width: 1200 })} * var(--u))` }}
        >
          {name || NBSP}
        </p>
        <div className="gw-loading__road" aria-hidden="true">
          <i />
        </div>
        <div className="gw-loading__zero" aria-hidden="true" dangerouslySetInnerHTML={{ __html: ZERO }} />
        {!failed && (
          <p className="gw-loading__go" aria-hidden="true">
            {T.go}
          </p>
        )}
        <div className="gw-loading__foot">
          {failed ? (
            <p className="gw-loading__text">{T.failed}</p>
          ) : (
            <>
              <div className="gw-loading__bar" aria-hidden="true">
                <i style={{ width: `${Math.round(view.shown * 1000) / 10}%` }} />
              </div>
              <p className="gw-loading__text">{T.stages[view.stage]}</p>
            </>
          )}
          <p className="gw-loading__note" data-gw-note={note ? (offline ? 'offline' : 'slow') : undefined}>
            {note || NBSP}
          </p>
          {canRetry && !leaving && (
            <button type="button" className="gw-loading__retry" onClick={() => window.location.reload()} data-gw-retry>
              {T.retry}
            </button>
          )}
        </div>
      </div>
    </div>
  );
  // inside the world's root it covers the canvas; anywhere else it covers the window (no document: a server render)
  return over || typeof document === 'undefined' ? screen : createPortal(screen, document.body);
}
