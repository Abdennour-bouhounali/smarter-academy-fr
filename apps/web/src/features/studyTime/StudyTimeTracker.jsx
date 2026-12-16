import { useContext, useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import { createClock, drain, putBack, step, surfaceFor } from './studyClock';
import { livePart, onLivePart } from './livePart';
import { deviceOf, placeFor, placeKey, placeOfKey } from './usagePlace';
import { isDeadTokenError, registerStudyTimeFlusher, sendStudyTime } from '../../services/studyTimeService';

const TICK_MS = 5_000;
const FLUSH_MS = 60_000;
const INPUT_EVENTS = ['pointerdown', 'pointermove', 'keydown', 'wheel', 'scroll', 'touchstart', 'input'];

/** La page a-t-elle la main ? Un <iframe> de la page qui a le focus compte comme elle. */
function pageFocused() {
  return document.hasFocus() || document.activeElement?.tagName === 'IFRAME';
}

/**
 * Le TEMPS RÉEL d'étude de l'élève (docs/architecture/PARENT_SPACE.md §3) —
 * un composant nul, monté UNE fois sous le routeur (App.jsx), pour les comptes
 * élève vérifiés seulement.
 *
 * Il fait avancer l'horloge pure (studyClock.js) toutes les 5 s et à chaque
 * changement de visibilité / focus / page, et envoie les secondes au serveur
 * toutes les minutes et quand la page se cache (`keepalive` : le battement
 * survit à la fermeture de l'onglet). Un envoi raté est remis dans l'horloge.
 * Ce que l'élève voit dans « Ce que voit ton parent » est ce que ces battements ont écrit.
 * Le même battement porte le LIEU (leçon et étape, jeu, énigme : USAGE_TRACKING.md) et le genre d'écran.
 */
export default function StudyTimeTracker() {
  const { user, token } = useContext(AuthContext);
  const { pathname, search } = useLocation();
  const enabled = user?.role === 'student' && user?.emailVerified !== false && !!token;

  const surface = useRef(surfaceFor(pathname));
  const address = useRef({ pathname, search });
  const clock = useRef(null);
  const lastInputAt = useRef(Date.now());
  const advance = useRef(() => {});

  // Le temps écoulé appartient à la page QUITTÉE : on avance, puis on change.
  useEffect(() => {
    advance.current();
    surface.current = surfaceFor(pathname);
    address.current = { pathname, search };
  }, [pathname, search]);

  useEffect(() => {
    if (!enabled) return undefined;
    clock.current = createClock(Date.now());
    lastInputAt.current = Date.now();
    let dead = false;

    const tick = () => {
      clock.current = step(clock.current, {
        now: Date.now(),
        visible: document.visibilityState === 'visible',
        focused: pageFocused(),
        lastInputAt: lastInputAt.current,
        surface: surface.current,
        place: placeKey(placeFor(address.current.pathname, address.current.search, livePart())),
      });
    };
    advance.current = tick;

    const flush = () => {
      tick();
      const { clock: rest, segments, places } = drain(clock.current);
      clock.current = rest;
      if (segments.length === 0 || dead) return Promise.resolve();
      const beat = {
        segments,
        places: places.map(({ key, active, visits }) => ({ ...placeOfKey(key), active, visits })),
        device: deviceOf(window.innerWidth),
      };
      return sendStudyTime(token, beat).catch((error) => {
        // Jeton refusé : on n'insiste pas (la session sera nettoyée par `/me`).
        if (isDeadTokenError(error)) { dead = true; return; }
        // Remis dans l'horloge : le prochain battement les reportera.
        clock.current = putBack(clock.current, segments, places);
      });
    };

    const onInput = () => { lastInputAt.current = Date.now(); };
    const onVisibility = () => (document.visibilityState === 'hidden' ? flush() : tick());
    const onFocusChange = () => { onInput(); tick(); };

    for (const e of INPUT_EVENTS) window.addEventListener(e, onInput, { passive: true, capture: true });
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('blur', tick);
    window.addEventListener('focus', onFocusChange);
    window.addEventListener('pagehide', flush);
    const tickTimer = window.setInterval(tick, TICK_MS);
    const flushTimer = window.setInterval(flush, FLUSH_MS);
    registerStudyTimeFlusher(flush);
    // Le monde change d'étape : le temps écoulé appartient à celle qu'il quitte.
    const offPart = onLivePart(tick);

    return () => {
      offPart();
      registerStudyTimeFlusher(null);
      flush();
      advance.current = () => {};
      for (const e of INPUT_EVENTS) window.removeEventListener(e, onInput, { capture: true });
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('blur', tick);
      window.removeEventListener('focus', onFocusChange);
      window.removeEventListener('pagehide', flush);
      window.clearInterval(tickTimer);
      window.clearInterval(flushTimer);
    };
  }, [enabled, token]);

  return null;
}
