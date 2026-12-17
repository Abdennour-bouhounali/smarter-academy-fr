/**
 * « Bonjour ! ▶ Entrer » (founder, 2026-12-10) — a browser starts no sound before his first gesture: on a page just
 * loaded, « Aujourd'hui » would stay silent until he happens to click. This card asks for that click; the sound service
 * does the rest (the music starts, Zéro welcomes him: sound/service.js › whenGesture).
 * It blocks nothing: the page stays alive behind it, and a click or a key anywhere sends it away. It is not shown when
 * he has already touched the app, nor when he switched off both the music and the voice.
 * It stays away while a page tour is open (a new student's first visit, seen 2026-12-11: the tour's dialog opened over
 * the card and hid it): the tour's own buttons are his first gesture, and the service hears it just the same.
 */
import { useEffect, useState } from 'react';
import { hasGesture, soundPrefs, whenGesture } from '../../sound/service';
import { usePageTour } from '../tours/PageTourProvider';
import { Icon } from './PortStage';

const T = { hello: 'Bonjour !', enter: 'Entrer' };

/** Does the page still wait for his first gesture, with something to play? */
function needsWelcome() {
  const activation = globalThis.navigator?.userActivation;
  // a browser that cannot tell (and a test's empty page) shows no card
  if (!activation || activation.hasBeenActive || hasGesture()) return false;
  const p = soundPrefs();
  return p.music || p.voice;
}

export default function HubWelcome() {
  const [state, setState] = useState(() => (needsWelcome() ? 'open' : 'gone'));
  const { active: touring } = usePageTour();
  // a gesture made on the tour: the card was not on screen, so it has nothing to fade out
  useEffect(
    () => (state === 'open' ? whenGesture(() => setState(touring ? 'gone' : 'leaving')) : undefined),
    [state, touring],
  );
  useEffect(() => {
    if (state !== 'leaving') return undefined;
    const id = setTimeout(() => setState('gone'), 260);
    return () => clearTimeout(id);
  }, [state]);
  if (state === 'gone' || touring) return null;
  return (
    <div className={`pt-welcome${state === 'leaving' ? ' pt-leaving' : ''}`} data-hub-welcome={state}>
      <div className="pt-card" role="group" aria-label={T.hello}>
        <h2>{T.hello}</h2>
        {/* the click itself is the first gesture: the service hears it before this button does */}
        <button type="button" className="pt-go" autoFocus>
          <Icon id="play" />
          {T.enter}
        </button>
      </div>
    </div>
  );
}
