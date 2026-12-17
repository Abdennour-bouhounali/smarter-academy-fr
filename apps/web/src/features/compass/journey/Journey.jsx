/**
 * « Ma boussole » as a PLAYABLE JOURNEY in the look of the port since 2026-12-17 (the first
 * mockup: `docs/reports/mockups/boussole-jeu.html`; contract docs/architecture/YEAR_COMPASS.md §2, France block of 2026-12-13).
 *
 *   L'arrivée → « Ta classe » (the tram line: he taps the chapters seen in class) → the ride: a round of eight stops —
 *   EVERY question asked at a stop, Zéro standing at a kiosk (a typed field, or large keys on its board), then
 *   the feedback card until his « On repart », then a stretch of play (`stretches.js`) to the next stop → « Fin de
 *   manche » → the terminus → « Ta carte du brevet » (the server's chapter states) → « Mon plan ».
 *   « Le point » (`?point=<unit>`): the same ride, a few stops on one chapter, then back to « Mon plan ».
 *
 * EVERYTHING comes from the server: the state, each question, each verdict, the map's states. The page only replays the
 * engine on his answers (`journeyModel`) to know what to ask next, and so it resumes exactly where he left — also in the
 * middle of a round (`state.active.answers`, `state.active.pending`). The stars are play: never sent anywhere.
 */
import { useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Gamepad2, Maximize2, Minimize2, Volume2, VolumeX } from 'lucide-react';
import { AuthContext } from '../../../context/AuthContext';
import { useMusic, useSoundPrefs } from '../../../sound/useSound';
import {
  fetchCompass, saveCompassClass, startCompass, fetchCompassQuestion, answerCompassQuestion, finishCompass, fetchReadiness,
} from '../../../services/compassService';
import { schoolYearOf } from '@smarter-academy/core/curriculum/fr/calendar/schoolCalendar.js';
import { todayIso } from '../compassModel';
import {
  ROUND, STARS, unitsOf, unitOfItem, targetsFor, pointTargets, journeyView, kindOf, positionOf, entryOf, savedUnits, modeOf,
  deal, verdictOf, nextChapters, shortTitle,
} from './journeyModel';
import { createRide } from './rideEngine';
import { createSounds } from './sounds';
import { sayFeedback } from './voice';
import { rose, bigRose, shelter, dressRide, voyageSea, ROOF, SCREEN, BX, G, W, H } from './worldArt';
import TramLine, { STOP_LOOK } from './TramLine';
import { ShelterScreen, FeedbackCard } from './StopScreen';
import { designFor, duskOf } from './stretches';
import { feedbackBlocks, answerText } from './feedback';
import { Icon } from '../../hub/PortStage';
import '../../hub/portKit.css';
import './journey.css';
import ProgressStrip from '../progress/ProgressStrip';
import ProgressStops from '../progress/ProgressStops';
import RetakeLater from '../progress/RetakeLater';

/** « Le point » asks at most this many questions (the server's `config/compass.php › point_questions`). */
const POINT_MAX = 4;
const LEGEND = ['ready', 'almost', 'to_work', 'not_measured', 'not_seen', 'coming'];
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

/** A call the API may throttle (429): tried again after a short wait, three times at most. */
async function patient(fn) {
  for (let i = 0; ; i += 1) {
    try {
      return await fn();
    } catch (e) {
      if (e?.status !== 429 || i >= 2) throw e;
      await wait(2500 * (i + 1));
    }
  }
}

const FUN_KEY = 'sa:compass:fun';
const readFun = () => {
  try {
    return localStorage.getItem(FUN_KEY) !== '0';
  } catch {
    return true;
  }
};

/** How much of the stage's height a wide frame may cut so that the width is covered. */
const CROP = 64;
/** The low cards end 38 px above the stage's bottom: they are lifted only by what the cut takes beyond that. */
const LOW_MARGIN = 38;

/** The 1366 × 768 stage scaled to fit its frame (beside the nav bar, or the whole screen). */
function useFit(ref) {
  const [fit, setFit] = useState({ k: 1, x: 0, y: 0 });
  useLayoutEffect(() => {
    const node = ref.current;
    if (!node) return undefined;
    const measure = () => {
      const w = node.clientWidth;
      const h = node.clientHeight;
      if (!w || !h) return;
      // the stage covers the frame's WIDTH (owner, 2026-12-13: « the width must cover all, remove the space from left and
      // right »): on a wider frame it is cut by at most CROP stage pixels at the BOTTOM — the road's foreground, where
      // nothing is written; what sits low (the hint, the map's card) is lifted by `--cut` / `--lift` (journey.css)
      const k = Math.min(w / W, h / (H - CROP));
      const over = Math.max(0, H * k - h);
      setFit({ k, x: (w - W * k) / 2, y: over > 0 ? 0 : (h - H * k) / 2, cut: over / k });
    };
    measure();
    const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(measure) : null;
    ro?.observe(node);
    window.addEventListener('resize', measure);
    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [ref]);
  return fit;
}

const typing = (e) => {
  const tag = e.target?.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'BUTTON' || tag === 'A' || e.target?.isContentEditable || e.target?.getAttribute?.('role') === 'button';
};

/** A kiosk of the port that stands by itself on the quay: the opening, the round's end, a message. */
const Kiosk = ({ className = '', children, ...rest }) => (
  <div className={`cj-ov cj-kiosk ${className}`} {...rest}>
    <svg className="cj-draw" viewBox={`0 0 ${W} ${H}`} aria-hidden="true" dangerouslySetInnerHTML={{ __html: shelter(SCREEN.x, { color: 'var(--c1)' }) }} />
    <div className="cj-screen">{children}</div>
  </div>
);
/** The sea behind the line of chapters. */
const Sea = () => (
  <svg className="cj-draw cj-sea" viewBox={`0 0 ${W} ${H}`} aria-hidden="true" dangerouslySetInnerHTML={{ __html: voyageSea() }} />
);
const STAR = 'M0 -17 L5 -6 L17 -5 L8 3 L11 15 L0 9 L-11 15 L-8 3 L-17 -5 L-5 -6Z';
const FULL = { on: 'Plein écran', off: 'Quitter le plein écran' };

export default function Journey({ point = null, stops = null, full = false, toggleFull }) {
  // the plan says how many questions today's « point » asks (2, or 4 for a five-minute session); the server caps at 4
  const POINT_STOPS = Math.min(POINT_MAX, Math.max(1, Number(stops) || POINT_MAX));
  const { t } = useTranslation('compass');
  const navigate = useNavigate();
  const { user, token } = useContext(AuthContext);
  const [prefs, setPrefs] = useSoundPrefs();

  const rootRef = useRef(null);
  const hostRef = useRef(null);
  const starsRef = useRef(null);
  const fit = useFit(rootRef);

  const [screen, setScreen] = useState('loading'); // loading | error | disabled | intro | class | ride | round | end | map
  const [server, setServer] = useState(null);
  const [picked, setPicked] = useState(() => new Set());
  const [tick, setTick] = useState(null);
  const [stop, setStop] = useState(null); // { q, mode, choices, title, num, color }
  const [arrived, setArrived] = useState(false);
  const [fb, setFb] = useState(null); // the feedback card's blocks, until his « On repart »
  const [combo, setCombo] = useState(0);
  // the game between two questions is HIS to switch off (owner, 2026-12-13); kept on this device
  const [fun, setFun] = useState(readFun);
  const funRef = useRef(fun);
  const toggleFun = useCallback(() => {
    const next = !funRef.current;
    funRef.current = next;
    setFun(next);
    try {
      localStorage.setItem(FUN_KEY, next ? '1' : '0');
    } catch {
      /* a private window: the choice lasts the page */
    }
  }, []);
  const [busy, setBusy] = useState(false);
  const [stars, setStars] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [kind, setKind] = useState('check');
  const [banner, setBanner] = useState(null);
  const [readiness, setReadiness] = useState(null);
  const [mapFailed, setMapFailed] = useState(false);
  const [hereOn, setHereOn] = useState(false);
  const [hint, setHint] = useState(true);
  const [failed, setFailed] = useState(null);

  // what the flow reads between calls (a ref is always the current value)
  const flow = useRef({
    session: null, // { uuid, kind, unit, targets, answers, pending }
    availability: {},
    missing: new Set(),
    acked: 0, // the number of answers at which he chose « Continuer »
    finished: new Set(),
    lastDeal: new Map(),
    alive: true,
  });
  const rideRef = useRef(null);
  const sfxRef = useRef(null);
  const grade = server?.grade ?? user?.grade ?? '3e';
  const units = useMemo(() => unitsOf(grade), [grade]);
  const unitInfo = useCallback(
    (code) => {
      const i = units.findIndex((u) => u.code === code);
      const u = units[i];
      return u ? { title: u.title, num: u.number ?? i + 1, color: ROOF[i % ROOF.length] } : { title: '', num: '·', color: ROOF[3] };
    },
    [units],
  );
  const schoolYear = useMemo(() => schoolYearOf(todayIso()), []);

  // the one music, under the ride (SOUND.md)
  useMusic('compass', { level: 0.48, on: screen !== 'loading' && screen !== 'disabled' && screen !== 'error' });

  // ───────────── the ride (kit2d) lives as long as the page ─────────────
  useEffect(() => {
    const sfx = createSounds();
    sfxRef.current = sfx;
    const f = flow.current;
    f.alive = true;
    const ride = createRide({
      host: hostRef.current,
      counter: () => starsRef.current ?? hostRef.current,
      sfx,
      onArrive: (k) => f.onArrive?.(k),
      onCombo: (n) => setCombo(n),
      onStar: () => {
        setStars((s) => s + 1);
        starsRef.current?.classList.remove('is-bump');
        void starsRef.current?.offsetWidth;
        starsRef.current?.classList.add('is-bump');
      },
    });
    dressRide(hostRef.current);
    rideRef.current = ride;
    if (import.meta.env.DEV) {
      window.__cj = {
        ride,
        /** fast-forward the world by `sec` seconds (a walk's handle) */
        ff(sec) {
          for (let i = 0; i < sec * 60; i += 1) ride.step(1 / 60);
        },
        mode: () => ride.mode(),
        scroll: () => ride.scroll(),
        designs: () => ride.designs(),
      };
    }
    return () => {
      f.alive = false;
      ride.destroy();
      rideRef.current = null;
      if (import.meta.env.DEV) delete window.__cj;
    };
  }, []);

  const fail = useCallback((e) => {
    // eslint-disable-next-line no-console
    console.warn('[compass]', e?.code ?? e?.message ?? e);
    setFailed(e?.message ?? 'error');
    setScreen('error');
  }, []);

  const finishOnce = useCallback(
    async (uuid) => {
      const f = flow.current;
      if (!uuid || f.finished.has(uuid)) return;
      f.finished.add(uuid);
      try {
        await patient(() => finishCompass(token, uuid));
      } catch (e) {
        if (e?.code !== 'compass_not_active' && e?.status !== 404 && e?.status !== 409) {
          f.finished.delete(uuid);
          throw e;
        }
      }
    },
    [token],
  );

  // ───────────── the map ─────────────
  const showMap = useCallback(async () => {
    setScreen('map');
    setHereOn(false);
    setMapFailed(false);
    rideRef.current?.reset();
    rideRef.current?.park(BX);
    try {
      const [st, rd] = await Promise.all([patient(() => fetchCompass(token)), patient(() => fetchReadiness(token))]);
      if (!flow.current.alive) return;
      setServer(st);
      setReadiness(rd);
    } catch {
      setMapFailed(true);
    }
  }, [token]);
  useEffect(() => {
    if (screen !== 'map' || !readiness) return undefined;
    const id = setTimeout(() => {
      setHereOn(true);
      sfxRef.current?.reward();
    }, 3000);
    return () => clearTimeout(id);
  }, [screen, readiness]);

  // ───────────── the ride's flow ─────────────
  const showBanner = useCallback((title, small) => {
    setBanner({ title, small, id: Date.now() });
    sfxRef.current?.whoosh();
    setTimeout(() => setBanner(null), 1700);
  }, []);

  const toEnd = useCallback(() => {
    const ride = rideRef.current;
    flow.current.ending = true;
    ride?.segment({ kind: 'end', ahead: 1400, fun: funRef.current });
    ride?.go();
  }, []);

  /** The next stop: the question waiting on the server, else the engine's next; or the round's end, or the terminus. */
  const nextStop = useCallback(async () => {
    const f = flow.current;
    const s = f.session;
    if (!s || !f.alive) return;
    const isPoint = s.kind === 'point';
    let q = s.pending ?? null;
    while (!q) {
      if (isPoint && s.answers.length >= POINT_STOPS) return toEnd();
      const view = journeyView(s, f.availability, f.missing);
      if (view.finished || !view.next) {
        if (isPoint && s.answers.length === 0) return navigate('/espace/plan?fait=0', { replace: true });
        return toEnd();
      }
      const asked = s.answers.length;
      if (!isPoint && asked > 0 && asked % ROUND === 0 && f.acked !== asked) {
        // he rides on past the last shelter, slows down, and the round's card comes
        const ride = rideRef.current;
        ride?.go();
        setTimeout(() => ride?.halt(), 2200);
        setTimeout(() => {
          if (!f.alive) return;
          setScreen('round');
          sfxRef.current?.medal();
        }, 3000);
        return undefined;
      }
      try {
        q = await patient(() => fetchCompassQuestion(token, s.uuid, view.next.itemId, view.next.level));
      } catch (e) {
        if (e?.code === 'compass_no_question') {
          f.missing.add(`${view.next.itemId}:${view.next.level}`);
          continue;
        }
        if (e?.code === 'compass_limit_reached') return toEnd();
        return fail(e);
      }
    }
    if (!f.alive) return undefined;
    s.pending = q;
    const info = unitInfo(unitOfItem(q.itemId));
    const mode = modeOf(q.content);
    // the bank's question (served again under a new id) is dealt in a new order each time it is shown
    const dealKey = q.content?.question?.id ?? q.id;
    const choices = q.content?.question?.choices ? deal(q.content.question.choices, f.lastDeal.get(dealKey) ?? null) : [];
    f.lastDeal.set(dealKey, choices.map((c) => c.id));
    setFb(null);
    setArrived(false);
    setStop({ q, mode, choices, ...info });
    // a different stretch of play before each stop, the day drifting toward sunset over the round
    const design = designFor(s.answers.length, f.prevDesign ?? null);
    f.prevDesign = design;
    const ride = rideRef.current;
    ride?.setDusk(isPoint ? 0 : duskOf(s.answers.length, ROUND));
    ride?.segment({ kind: 'stop', num: info.num, title: info.title, color: info.color, design, fun: funRef.current });
    ride?.go();
    return undefined;
  }, [token, unitInfo, toEnd, navigate, fail]);

  /** Into the ride, at the stop where he is (a new round or a resume): the banner, then he rides on. */
  const enterRide = useCallback(
    (session) => {
      const f = flow.current;
      f.session = { ...session, answers: [...(session.answers ?? [])] };
      f.ending = false;
      setAnswers(f.session.answers);
      setKind(session.kind ?? 'check');
      setScreen('ride');
      setHint(true);
      rideRef.current?.reset();
      rideRef.current?.park(BX);
      if (session.kind === 'point') showBanner(t('ride.pointTitle'), t('ride.pointSmall', { count: POINT_STOPS }));
      else {
        const pos = positionOf(f.session.answers);
        const round = pos.roundEnded ? pos.round + 1 : pos.round;
        showBanner(t('ride.round', { n: round }), t('ride.roundSmall', { count: ROUND }));
      }
      setTimeout(() => nextStop(), 900);
    },
    [nextStop, showBanner, t],
  );

  // the server's verdict on his answer → the feedback card; nothing moves until his « On repart »
  const answer = useCallback(
    async (value, unsure, k = null) => {
      const f = flow.current;
      const s = f.session;
      const q = s?.pending;
      if (!q || f.answering) return;
      f.answering = true;
      setBusy(true);
      let result;
      try {
        result = await patient(() => answerCompassQuestion(token, s.uuid, q.id, value, unsure));
      } catch (e) {
        f.answering = false;
        setBusy(false);
        return fail(e);
      }
      if (!f.alive) return undefined;
      const v = verdictOf(result);
      const ride = rideRef.current;
      setFb(feedbackBlocks(v, result?.feedback ?? null, unsure ? null : answerText(value, q.content?.question)));
      setStars((n) => n + STARS[v]);
      sfxRef.current?.verdict(v);
      sayFeedback(v);
      ride?.markShelter(v);
      if (v === 'right') {
        if (k === null) ride?.hop();
        ride?.cheer(BX + 40, G - 240);
        ride?.setFace('happy');
      } else if (v === 'wrong') ride?.setFace('oops');
      s.answers = [...s.answers, { itemId: q.itemId, level: q.level, correct: Boolean(result.correct), unsure: Boolean(result.unsure) }];
      s.pending = null;
      setAnswers(s.answers);
      setBusy(false);
      return undefined;
    },
    [token, fail],
  );

  /** His « On repart »: the only way out of a stop — the flourish, then the next stretch. */
  const leave = useCallback(() => {
    const f = flow.current;
    if (!f.answering || f.session?.pending) return;
    f.answering = false;
    const ride = rideRef.current;
    sfxRef.current?.press();
    ride?.setFace(null);
    setFb(null);
    setStop(null);
    setArrived(false);
    ride?.go();
    ride?.kick(t('ride.restart'));
    nextStop();
  }, [nextStop, t]);

  /** The terminus: the check is finished ONCE, then his map; « Le point » goes back to his plan. */
  const arriveEnd = useCallback(async () => {
    const f = flow.current;
    const s = f.session;
    setScreen('end');
    try {
      await finishOnce(s?.uuid);
    } catch (e) {
      return fail(e);
    }
    await wait(1400);
    if (!f.alive) return undefined;
    if (s?.kind === 'point') return navigate('/espace/plan?fait=1', { replace: true });
    return showMap();
  }, [finishOnce, fail, navigate, showMap]);

  // the ride's events → the flow (the ride was made once; these handlers are always the current ones)
  useEffect(() => {
    const f = flow.current;
    f.onArrive = (k) => {
      if (k === 'end') return arriveEnd();
      setArrived(true);
      return undefined;
    };
  });

  // ───────────── starting ─────────────
  const startPoint = useCallback(
    async (state, unit) => {
      const f = flow.current;
      if (state.active?.kind === 'point' && (!unit || state.active.unit === unit)) return enterRide(state.active);
      const targets = pointTargets({ unit, grade: state.grade, availability: state.availability });
      if (targets.length === 0) return navigate('/espace/plan?fait=0', { replace: true });
      const body = { kind: 'point', unit, targets, pointerSource: 'student', schoolYear };
      try {
        let next;
        try {
          next = await patient(() => startCompass(token, body));
        } catch (e) {
          if (e?.code !== 'compass_point_in_progress') throw e;
          await finishOnce(e.active ?? state.active?.uuid);
          next = await patient(() => startCompass(token, body));
        }
        if (!f.alive) return undefined;
        setServer(next);
        return next.active ? enterRide(next.active) : navigate('/espace/plan?fait=0', { replace: true });
      } catch (e) {
        if (['compass_empty_scope', 'compass_unknown_unit', 'compass_check_in_progress', 'compass_no_question'].includes(e?.code)) {
          return navigate('/espace/plan?fait=0', { replace: true });
        }
        return fail(e);
      }
    },
    [token, schoolYear, enterRide, finishOnce, navigate, fail],
  );

  const startCheck = useCallback(
    async (chosen) => {
      const f = flow.current;
      const state = server;
      setBusy(true);
      try {
        const saved = await patient(() => saveCompassClass(token, chosen)).catch(() => null);
        if (saved) setServer(saved);
        let targets = targetsFor({ units: chosen, grade: state.grade, availability: state.availability });
        if (targets.length === 0) targets = targetsFor({ units: null, grade: state.grade, availability: state.availability });
        const body = { kind: 'check', targets, pointerSource: 'student', schoolYear };
        let next;
        try {
          next = await patient(() => startCompass(token, body));
        } catch (e) {
          if (e?.code === 'compass_retake_too_early') return showMap();
          if (e?.code !== 'compass_point_in_progress') throw e;
          await finishOnce(e.active);
          next = await patient(() => startCompass(token, body));
        }
        if (!f.alive) return undefined;
        setServer(next);
        f.acked = 0;
        return enterRide(next.active);
      } catch (e) {
        return fail(e);
      } finally {
        setBusy(false);
      }
    },
    [server, token, schoolYear, enterRide, finishOnce, showMap, fail],
  );

  const load = useCallback(async () => {
    setScreen('loading');
    setFailed(null);
    try {
      const state = await patient(() => fetchCompass(token));
      const f = flow.current;
      if (!f.alive) return undefined;
      setServer(state);
      f.availability = state.availability ?? {};
      const entry = entryOf(state, point);
      if (entry === 'disabled') return setScreen('disabled');
      if (entry === 'point') return startPoint(state, point ?? state.active?.unit);
      if (entry === 'ride') {
        // a round he ended and did not choose after: he chooses now; a question already served is asked again
        const pos = positionOf(state.active.answers ?? []);
        f.acked = pos.asked;
        if (pos.roundEnded && !state.active.pending) {
          f.session = { ...state.active, answers: [...state.active.answers] };
          setAnswers(f.session.answers);
          setKind('check');
          rideRef.current?.park(BX);
          return setScreen('round');
        }
        return enterRide(state.active);
      }
      if (entry === 'map') return showMap();
      const mine = savedUnits(state);
      setPicked(new Set(mine ?? []));
      if (state.profile?.unitsSetAt) return setScreen('class');
      setScreen('intro');
      rideRef.current?.intro();
      return undefined;
    } catch (e) {
      return fail(e);
    }
  }, [token, point, startPoint, enterRide, showMap, fail]);

  useEffect(() => {
    if (!token) return undefined;
    const id = setTimeout(load, 0); // after the ride exists
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once per page (and per « Le point » asked)
  }, [token, point]);

  // ───────────── his hands ─────────────
  useEffect(() => {
    if (screen !== 'ride') return undefined;
    const key = (e) => {
      if (typing(e)) return;
      const ride = rideRef.current;
      if (ride?.mode() !== 'ride') return;
      if (e.key === 'ArrowUp' || e.key === ' ' || e.key === 'w' || e.key === 'z') {
        e.preventDefault();
        if (!e.repeat && ride.jump()) setHint(false);
      } else if (e.key === 'ArrowDown' || e.key === 's') {
        e.preventDefault();
        ride.duck(true);
        setHint(false);
      }
    };
    const up = (e) => {
      const ride = rideRef.current;
      if (e.key === 'ArrowUp' || e.key === ' ' || e.key === 'w' || e.key === 'z') ride?.release();
      else if (e.key === 'ArrowDown' || e.key === 's') ride?.duck(false);
    };
    window.addEventListener('keydown', key);
    window.addEventListener('keyup', up);
    return () => {
      window.removeEventListener('keydown', key);
      window.removeEventListener('keyup', up);
    };
  }, [screen]);
  const onWorldDown = (e) => {
    if (screen !== 'ride' || e.button > 0) return;
    if (e.target.closest?.('button, input, .cj-screen, .cj-hud')) return;
    if (rideRef.current?.jump()) setHint(false);
  };
  const onWorldUp = () => rideRef.current?.release();

  // ───────────── what is drawn ─────────────
  const isPoint = kind === 'point';
  const pos = positionOf(answers);
  const petals = isPoint ? answers.map(kindOf) : pos.roundEnded && screen === 'round' ? answers.slice(-ROUND).map(kindOf) : pos.petals;
  const nPetals = isPoint ? POINT_STOPS : ROUND;
  const cur = stop && !fb ? petals.length : -1;
  const soundOn = prefs.fx || prefs.music;
  const readyStates = useMemo(() => new Map((readiness?.units ?? []).map((u) => [u.code, u.state])), [readiness]);
  const chips = useMemo(() => nextChapters(readiness, 3), [readiness]);

  const tap = (code) => {
    setPicked((was) => {
      const next = new Set(was);
      if (next.has(code)) next.delete(code);
      else next.add(code);
      sfxRef.current?.press();
      return next;
    });
    setTick(code);
  };
  const noQuestionIn = (code) => !targetsFor({ units: [code], grade, availability: server?.availability ?? {} }).length;
  const chosenOrdered = units.filter((u) => picked.has(u.code)).map((u) => u.code);

  return (
    <div ref={rootRef} className="cj-root" data-cj-screen-name={screen} onPointerDown={onWorldDown} onPointerUp={onWorldUp}>
      <div
        className="pt cj-stage"
        style={{
          transform: `translate(${fit.x}px, ${fit.y}px) scale(${fit.k})`,
          '--cut': `${Math.round(fit.cut ?? 0)}px`,
          '--lift': `${Math.round(Math.max(0, (fit.cut ?? 0) - LOW_MARGIN))}px`,
        }}
      >
        <div ref={hostRef} className="cj-host" />

        {(screen === 'ride' || screen === 'round' || screen === 'end') && (
          <div className="cj-hud">
            <button type="button" className="pt-key" onClick={() => navigate('/espace')} data-cj-leave>
              <Icon id="left" />
              {t('hud.leave')}
            </button>
            <b className="cj-name">{isPoint ? t('ride.pointTitle') : t('hud.name')}</b>
            <span className="cj-sp" />
            {combo >= 2 && (
              <span key={combo} className="pt-chip cj-count cj-combo" data-cj-combo={combo}>
                {t('hud.combo', { n: combo })}
              </span>
            )}
            <span ref={starsRef} className="pt-chip cj-count cj-stars" aria-label={t('hud.stars')} data-cj-stars={stars}>
              <svg viewBox="-20 -20 40 40" aria-hidden="true">
                <path d={STAR} fill="var(--s6)" stroke="var(--on)" strokeWidth="3.5" strokeLinejoin="round" />
              </svg>
              {stars}
            </span>
            <svg className="cj-rose" viewBox="-34 -34 68 68" role="img" aria-label={t('hud.rose')} data-cj-rose={petals.length}>
              <g dangerouslySetInnerHTML={{ __html: rose(nPetals, petals, cur, 28) }} />
            </svg>
            <button
              type="button"
              className={`pt-round cj-round${fun ? '' : ' is-off'}`}
              aria-pressed={fun}
              aria-label={t(fun ? 'hud.funOn' : 'hud.funOff')}
              title={t(fun ? 'hud.funOn' : 'hud.funOff')}
              onClick={toggleFun}
              data-cj-fun={fun ? 'on' : 'off'}
            >
              <Gamepad2 size={24} aria-hidden="true" />
            </button>
            <button
              type="button"
              className="pt-round cj-round"
              aria-pressed={soundOn}
              aria-label={t('hud.sound')}
              title={t('hud.sound')}
              onClick={() => setPrefs({ fx: !soundOn, music: !soundOn })}
            >
              {soundOn ? <Volume2 size={24} aria-hidden="true" /> : <VolumeX size={24} aria-hidden="true" />}
            </button>
          </div>
        )}

        {screen === 'ride' && <p className={`cj-hint${hint && !arrived ? '' : ' is-off'}`}>{t('ride.hint')}</p>}

        {screen === 'ride' && stop && arrived && !fb && (
          <ShelterScreen
            key={stop.q.id}
            stop={stop}
            busy={busy}
            onAnswer={(v, u, k) => answer(v, u, k)}
            onPick={() => {
              rideRef.current?.hop();
              sfxRef.current?.press();
            }}
          />
        )}
        {screen === 'ride' && fb && <FeedbackCard key={answers.length} blocks={fb} onGo={leave} />}

        {banner && (
          <div key={banner.id} className="cj-banner" data-cj-banner>
            {banner.title} <small>{banner.small}</small>
          </div>
        )}

        {screen === 'intro' && (
          <Kiosk className="cj-intro cj-rise" data-cj-intro>
            <h1>{t('intro.title')}</h1>
            <p className="cj-tag">{t('intro.tag')}</p>
            <p className="cj-say">{t('intro.say')}</p>
            <p className="cj-facts">
              {[t('intro.minutes'), t('intro.noMark'), t('intro.noClock')].map((s, i) => (
                <span key={s} className={`pt-chip pt-h${[1, 4, 5][i]}`}>
                  {s}
                </span>
              ))}
            </p>
            <button
              type="button"
              className="pt-go cj-big"
              onClick={() => {
                sfxRef.current?.press();
                setScreen('class');
              }}
              data-cj-go
            >
              <Icon id="play" />
              {t('intro.go')}
            </button>
            <svg className="cj-bigrose" viewBox="-34 -34 68 68" aria-hidden="true">
              <g dangerouslySetInnerHTML={{ __html: bigRose() }} />
            </svg>
          </Kiosk>
        )}

        {screen === 'class' && (
          <div className="cj-ov" data-cj-class>
            <Sea />
            <div className="cj-head">
              <h2>{t('class.title')}</h2>
            </div>
            <TramLine stops={units} stateOf={(code) => (picked.has(code) ? 'seen' : 'unseen')} mode="pick" onTap={tap} tick={tick} label={t('class.title')} />
            <div className="cj-foot">
              <b className="cj-picked" data-cj-count={picked.size}>
                {t('class.count', { count: picked.size })}
              </b>
              <button type="button" className="pt-go cj-big" disabled={!picked.size || busy} onClick={() => startCheck(chosenOrdered)} data-cj-class-go>
                <Icon id="play" />
                {t('class.go')}
              </button>
              <button type="button" className="pt-key" disabled={busy} onClick={() => startCheck(null)} data-cj-dont-know>
                {t('class.dontKnow')}
              </button>
            </div>
            {picked.size > 0 && chosenOrdered.every(noQuestionIn) && <p className="cj-note">{t('class.noQuestion')}</p>}
          </div>
        )}

        {screen === 'round' && (
          <Kiosk className="cj-rise" data-cj-round>
            <h2>{t('round.title')}</h2>
            <p className="cj-tag">{t('round.body', { count: ROUND, stars })}</p>
            <p className="cj-say">{t('round.saved')}</p>
            <div className="cj-ends">
              <button
                type="button"
                className="pt-go cj-big"
                onClick={() => {
                  flow.current.acked = flow.current.session.answers.length;
                  enterRide(flow.current.session);
                }}
                data-cj-continue
              >
                <Icon id="play" />
                {t('round.continue')}
              </button>
              <button
                type="button"
                className="pt-key"
                onClick={async () => {
                  try {
                    await finishOnce(flow.current.session?.uuid);
                    showMap();
                  } catch (e) {
                    fail(e);
                  }
                }}
                data-cj-to-map
              >
                {t('round.map')}
              </button>
              <button type="button" className="pt-key" onClick={() => navigate('/espace')} data-cj-stop>
                {t('round.stop')}
              </button>
            </div>
          </Kiosk>
        )}

        {screen === 'end' && (
          <div className="cj-terminus pt-card cj-rise" role="status" data-cj-terminus>
            <h2>{t('end.body')}</h2>
          </div>
        )}

        {screen === 'map' && (
          <div className="cj-ov" data-cj-map>
            <Sea />
            <div className="cj-head">
              <h2>{t('map.title')}</h2>
              {readiness && (
                <ul className="cj-legend">
                  {LEGEND.map((k) => [k, units.filter((u) => (readyStates.get(u.code) ?? 'not_seen') === k).length])
                    .filter(([, n]) => n > 0)
                    .map(([k, n]) => (
                      <li key={k}>
                        <i
                          style={{
                            background: STOP_LOOK[k].fill,
                            color: STOP_LOOK[k].light ? '#fff' : undefined,
                            borderStyle: STOP_LOOK[k].dashed ? 'dashed' : STOP_LOOK[k].dotted ? 'dotted' : undefined,
                          }}
                        >
                          {n}
                        </i>
                        {t(`states.${k}`)}
                      </li>
                    ))}
                </ul>
              )}
            </div>
            {readiness ? (
              <>
                <TramLine
                  stops={units}
                  stateOf={(code) => readyStates.get(code) ?? 'not_seen'}
                  mode="reveal"
                  here={readiness.next?.unitCode ?? null}
                  hereOn={hereOn}
                  hereText={t('map.startHere')}
                  label={t('map.title')}
                />
                {/* the before / after since his starting point (mockup tab 9), when something moved */}
                <ProgressStops stops={units} progress={readiness.progress} />
                <ProgressStrip progress={readiness.progress} />
                <div className="cj-foot cj-week">
                  <div className="cj-week__text">
                    <h3>{t('map.week')}</h3>
                    <p>{t('map.weekSub')}</p>
                    {chips.length > 0 && (
                      <ol>
                        {chips.map((u, i) => (
                          <li key={u.code}>
                            <i>{i + 1}</i>
                            {shortTitle(u.title)}
                          </li>
                        ))}
                      </ol>
                    )}
                  </div>
                  {!server?.active && !server?.nextRetakeAt && (
                    <button
                      type="button"
                      className="pt-key"
                      onClick={() => {
                        setPicked(new Set(savedUnits(server) ?? []));
                        setScreen('class');
                      }}
                      data-cj-retake
                    >
                      {t('map.retake')}
                    </button>
                  )}
                  {!server?.active && server?.nextRetakeAt && <RetakeLater retakeOn={server.retakeOn} />}
                  <button type="button" className="pt-go cj-big" onClick={() => navigate('/espace/plan')} data-cj-plan>
                    {t('map.plan')}
                    <Icon id="right" />
                  </button>
                </div>
              </>
            ) : (
              mapFailed && (
                <div className="cj-foot" role="alert">
                  <b>{t('map.none')}</b>
                  <button type="button" className="pt-go" onClick={showMap}>
                    {t('map.retry')}
                  </button>
                </div>
              )
            )}
          </div>
        )}

        {screen === 'disabled' && (
          <Kiosk className="cj-rise" data-cj-disabled>
            <h2>{t('disabled.title')}</h2>
            <p className="cj-tag">{t('disabled.body')}</p>
            <div className="cj-ends">
              <button type="button" className="pt-go cj-big" onClick={() => navigate('/espace')}>
                {t('disabled.back')}
              </button>
            </div>
          </Kiosk>
        )}

        {screen === 'error' && (
          <Kiosk className="cj-rise" role="alert" data-cj-error={failed ?? ''}>
            <h2>{t('error.title')}</h2>
            <div className="cj-ends">
              <button type="button" className="pt-go cj-big" onClick={load}>
                {t('error.retry')}
              </button>
            </div>
          </Kiosk>
        )}

        {toggleFull && (
          <button
            type="button"
            className="pt-round cj-round cj-full"
            onClick={toggleFull}
            aria-pressed={full}
            aria-label={full ? FULL.off : FULL.on}
            title={full ? FULL.off : FULL.on}
            data-game-full-toggle
          >
            {full ? <Minimize2 size={22} aria-hidden="true" /> : <Maximize2 size={22} aria-hidden="true" />}
          </button>
        )}
      </div>
    </div>
  );
}
