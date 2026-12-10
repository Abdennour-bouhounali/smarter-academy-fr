/**
 * « LE MONDE RÉGLABLE » — THE FRAME (GAME_WORLD.md « Le monde réglable »), mounted by `engine.jsx › mountTunable` on
 * the slab yard's shell. A lesson is a ROAD OF PLACES (`lesson.road.places`); between two places Zéro rides through
 * pale country (always forward); a place is a full-stage SCENE of a registered kind (`scenes.js`, the interface is
 * written there) — or, for the last places, the kit's existing rounds (the written answers, the brevet sheet, the fiche)
 * laid over the stage. Around every scene the frame draws what all of them share: the HUD (« Quitter », « ☰ Carte »,
 * keys, stars, gems, sound, theme, full screen, « Démo ▸ »), the FORMULA LINE on top (centred, live), Zéro's bubble,
 * the « Lancer ▸ » lever and its BATTERY, the INSTRUMENTS he has earned (`parts.jsx`), the road map, the cards.
 * The save, the modules, the evidence: the shell's plugs (`opts`), exactly as the gallery has them.
 */
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import MathText from '../../components/MathText';
import { attachHoldRepeat } from '../../holdRepeat';
import { LabSound } from '../../lessonlab/sound';
import { useBenchSounds } from '../../lessonlab/workbench/benchSounds';
import { guardEvidence } from '../kit/evidence';
import { mountRound } from '../slabYard/engine/core';
import { starsFor } from '../numberGallery/rules';
import { exprTex } from '../../lessonlab/workbench/machineAtelier';
import {
  batteryOf,
  better,
  booksBefore,
  countsHere,
  doneAll,
  ghostOutcome,
  instrumentsAt,
  keysEverOf,
  fitOf,
  fromSave,
  mapOf,
  nextOf,
  spend,
  startOf,
  starsOf,
  toSave,
} from './rules';
import { mountScene, sceneOptions } from './scenes';
import { Battery, Neon, PlaceArt, Rich, Ride, RoadMap, Roll, Strip, ZeroFace } from './parts';
import './kinds';
import { setSoundPrefs, soundPrefs } from '../../../../sound/service';
import { useMusic } from '../../../../sound/useSound';

/** Every − / + of a scene, whatever its kind calls it: held, it repeats (`holdRepeat.js`). */
const HELD = '.mt-num button, .ns-move button, .sc-num button, .lk-num button, .fl-stepper button';

const W0 = 1366;
const KEYS = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down' };
const reduced = () =>
  typeof window !== 'undefined' && Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);

/** What Zéro says on the way to a place (a name that ends with its own mark takes no full stop). */
const onTheWay = (name) => `En route vers ${name}${/[?!.…]$/.test(name) ? '' : '.'} Garde ← pour aller plus vite.`;

export default function World({ lesson, opts, host }) {
  const road = lesson.road;
  const places = road.places;
  const preview = Boolean(opts.preview);
  const motion = useMemo(() => !reduced(), []);
  const NOOP = () => {};
  const plugs = useRef({});
  plugs.current = Object.fromEntries(
    ['onSave', 'onModule', 'onEvidence', 'onSound', 'onTheme', 'onExit', 'onNext'].map((k) => [k, opts[k] ?? NOOP]),
  );

  // —— the save and the road ——
  const [save, setSave] = useState(() => fromSave(opts.save, places));
  const saveRef = useRef(save);
  const keysEver = useRef(opts.save?.v === 1 ? keysEverOf(opts.save, places) : []);
  const first = startOf(doneAll(places, save.stars));
  const [at, setAt] = useState(first < 0 ? places.length - 1 : first);
  const [phase, setPhase] = useState(first < 0 ? 'rest' : 'ride');
  // the ride's end: the place is mounted under the ride, Zéro rolls on to his post in it (`parts.jsx › Ride`)
  const [arriving, setArriving] = useState(false);
  const leftFrom = useRef(null); // his post's box on screen in the place he leaves: the ride starts him there
  const leave = () => {
    const post = sceneEl.current?.querySelector('[data-tw-zero="post"]');
    const r = post?.getBoundingClientRect();
    leftFrom.current =
      r && r.height > 0
        ? {
            left: r.left,
            top: r.top,
            width: r.width,
            height: r.height,
            bottom: r.bottom,
            mount: post.getAttribute('data-tw-mount') ?? 'scooter',
          }
        : null;
  };
  const [epoch, setEpoch] = useState(0); // a place opened again (a replay, a restart) mounts anew
  const [card, setCard] = useState(null);
  const [mapOpen, setMapOpen] = useState(first < 0);
  const [skipRide, setSkipRide] = useState(false);
  const replayRef = useRef(false); // the place in play is one he already held (going back replays the road)

  // —— what the frame shows around a scene ——
  const [say, setSayState] = useState({
    t: first > 0 ? 'Te revoilà sur la route. Elle continue là où tu t’es arrêté.' : road.hello,
    mood: '',
  });
  const [formula, setFormula] = useState('');
  const [lever, setLever] = useState({ ready: false, label: 'Lancer' });
  const leverRef = useRef(null);
  const [battery, setBattery] = useState(null);
  const batteryRef = useRef(null);
  const [charging, setCharging] = useState(false);
  const [books, setBooks] = useState({ cur: null });
  const [floats, setFloats] = useState([]);
  const [sound, setSoundOn] = useState(opts.sound !== false && soundPrefs().fx);
  const soundRef = useRef(sound);
  soundRef.current = sound;
  const [theme, setTheme] = useState(opts.theme === 'dark' ? 'dark' : 'light');
  const [k, setK] = useState(1);
  const [W, setW] = useState(W0);
  const appRef = useRef(null); // the stage's logical width: the window's, never under 1366 (FULL SCREEN)
  const sceneEl = useRef(null);
  const roundEl = useRef(null);
  // a − / + that is held repeats, faster and faster (owner, 2026-12-05): no number is reached press by press
  useEffect(() => attachHoldRepeat(appRef.current, HELD), []);
  const apiRef = useRef(null); // the scene's or the round's api
  const localRef = useRef({ miss: 0, recharges: 0, solving: false });
  const tried = useRef(new Set());
  const fastRef = useRef(false);
  const busy = useRef(false);

  const setSay = useCallback((t, mood = '') => setSayState({ t: String(t ?? ''), mood }), []);

  // —— the sound: the lab's own instrument, every gesture heard (benchSounds) ——
  const lab = useRef(null);
  const play = useCallback((name, a, b) => {
    if (!soundRef.current) return;
    lab.current ??= new LabSound();
    lab.current.play(name, a, b);
  }, []);
  useEffect(() => () => lab.current?.dispose(), []);
  // the music of every lesson (owner, 2026-12-10: « it must play in ALL lessons »): the shared track, low under the places
  useMusic('tunable-world', { track: 'lesson', level: 0.35 });
  const bench = useBenchSounds(play);

  // —— the stage covers the whole window (the gallery's rule): scaled by its height, as wide as the window, never
  // under 1366 logical px — a wider window gives the scene more room, it is never a block lost in margins ——
  useEffect(() => {
    // the app's own box covers the shell (the host itself is a bare block with no height)
    const box = appRef.current ?? host;
    const fit = () => {
      const r = box.getBoundingClientRect();
      if (!r.width || !r.height) return;
      const f = fitOf(r.width, r.height);
      setK(f.k);
      setW(f.W);
    };
    fit();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(fit) : null;
    ro?.observe(box);
    window.addEventListener('resize', fit);
    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', fit);
    };
  }, [host]);

  // —— the save ——
  const store = useCallback(
    (next) => {
      saveRef.current = next;
      setSave(next);
      const out = toSave(next, places, keysEver.current);
      keysEver.current = out.keysEver;
      plugs.current.onSave(out);
    },
    [places],
  );

  const floatUp = useCallback((text) => {
    const id = Math.random();
    setFloats((f) => [...f, { id, text }]);
    setTimeout(() => setFloats((f) => f.filter((x) => x.id !== id)), 1100);
  }, []);

  // —— the instruments: ONE book per function (its runs, kept when the function comes back), the one in play `cur`;
  // each run remembers its place (`rules.js › booksBefore` tears off the rows of the places a « going back » replays) ——
  const atRef = useRef(0);
  // the place whose scene last named the book in play: the rail shows a book only in the place that plays it
  const [curAt, setCurAt] = useState(-1);
  const machine = useCallback((name, mods, units = {}) => {
    setCurAt(atRef.current);
    setBooks((b) => ({
      ...b,
      cur: name,
      [name]: {
        name,
        mods,
        unitX: units.unitX,
        unitY: units.unitY,
        runs: b[name]?.runs ?? [],
        at: b[name]?.at ?? atRef.current,
        words: null,
      },
    }));
  }, []);
  // a row remembers the place that first printed it (`at`: the instruments of a place replayed) AND the last place
  // and moment he launched it (`seen`, `t`: the lesson window's « Ton exemple » — a function met again further on)
  const tickRef = useRef(0);
  /** What he last lived in a place whose scene prints no row (a ride's « autre jour »): the window's example. */
  const livedRef = useRef({});
  const lived = useCallback((value) => {
    livedRef.current = { ...livedRef.current, [atRef.current]: value };
  }, []);
  const record = useCallback((r) => {
    setCurAt(atRef.current);
    tickRef.current += 1;
    const seen = { seen: atRef.current, t: tickRef.current };
    setBooks((b) => {
      const book = b[r.name] ?? { name: r.name, mods: [], runs: [], at: atRef.current };
      const runs = book.runs.map((x) => ({ ...x, fresh: false }));
      const i = runs.findIndex((x) => Math.abs(x.x - r.x) < 1e-7);
      if (i >= 0) runs[i] = { ...runs[i], n: runs[i].n + 1, fresh: true, ...seen };
      else runs.push({ x: r.x, y: r.y, n: 1, fresh: true, at: atRef.current, ...seen });
      return { ...b, cur: r.name, [r.name]: { ...book, runs: runs.slice(-12), words: r.words ?? null } };
    });
  }, []);
  /** The sentence strip's lines, written by the scene itself (an equation that writes itself), on the book in play. */
  const words = useCallback((lines) => {
    setBooks((b) => (b.cur && b[b.cur] ? { ...b, [b.cur]: { ...b[b.cur], words: lines?.length ? lines : null } } : b));
  }, []);

  // —— a place is won: its stars, its key, its modules; a card; then the road goes on ——
  const placeDone = useCallback(
    (i, stars, report = null) => {
      const p = places[i];
      const firstTime = !((saveRef.current.stars[p.id] ?? 0) > 0);
      store({ ...saveRef.current, stars: better(saveRef.current.stars, p.id, stars) });
      const mods = p.modules ?? (Number.isInteger(p.module) ? [p.module] : []);
      mods.forEach((n) => plugs.current.onModule(n));
      play(p.key && firstTime ? 'crown' : 'complete');
      setLever({ ready: false, label: 'Lancer' });
      leverRef.current = null;
      setCard({ kind: 'done', i, stars, first: firstTime, report });
    },
    [places, store, play],
  );

  atRef.current = at;

  // —— a scene, mounted on its place ——
  useEffect(() => {
    if (phase !== 'place') return undefined;
    const p = places[at];
    if (!p.scene || !sceneEl.current) return undefined;
    let alive = true;
    const timers = new Set();
    const frames = new Set();
    let raf = 0;
    let last = performance.now();
    const loop = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      frames.forEach((cb) => cb(dt, now));
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    const later = (fn, ms) => {
      const id = setTimeout(() => {
        timers.delete(id);
        if (alive) fn();
      }, ms);
      timers.add(id);
      return id;
    };
    const local = { miss: 0, recharges: 0, solving: false };
    localRef.current = local;
    const replay = replayRef.current;
    batteryRef.current = null;
    setBattery(null);
    const ctx = {
      place: { id: p.id, name: p.name, art: p.art ?? null },
      say: (t, mood) => alive && setSay(t, mood),
      formula: (t) => alive && setFormula(String(t ?? '')),
      sound: (name, a, b) => alive && play(name, a, b),
      later,
      wait: (ms) => new Promise((r) => later(r, ms)),
      frame: (cb) => {
        frames.add(cb);
        return () => frames.delete(cb);
      },
      motion,
      battery: {
        set: (cells) => {
          batteryRef.current = batteryOf(cells);
          setBattery(batteryRef.current);
        },
        spend: async () => {
          const r = spend(batteryRef.current ?? batteryOf(1));
          if (r.recharged) {
            local.recharges += 1;
            setCharging(true);
            setSay('Ma batterie est vide : je la recharge. Ça me coûte une étoile, mais on continue.');
            play('drawer');
            await new Promise((res) => later(res, motion ? 1300 : 200));
            setCharging(false);
          }
          batteryRef.current = r.battery;
          if (alive) setBattery(r.battery);
          return r.recharged;
        },
        left: () => batteryRef.current?.left ?? 0,
      },
      lever: {
        set: (o) => {
          leverRef.current = o;
          if (alive) setLever({ ready: Boolean(o?.ready), label: o?.label ?? 'Lancer' });
        },
      },
      ghost: ghostOutcome,
      record,
      lived,
      words,
      machine,
      instruments: instrumentsAt(places, at),
      onServed: ({ gem } = {}) => {
        if (!alive || !gem) return;
        play('found', 3, 5);
        floatUp('+ 💎');
        store({ ...saveRef.current, wallet: Math.min(999, (saveRef.current.wallet ?? 0) + 1) });
      },
      evidence: ({ id = 0, build, values, ok, first: firstTry = true }) => {
        const key = `${p.id}:${id}`;
        const isFirst = firstTry && !tried.current.has(key);
        tried.current.add(key);
        if (!countsHere({ first: isFirst, solved: local.solving, preview, replay })) return;
        const ev = guardEvidence(build(values), ok);
        if (ev) plugs.current.onEvidence('trainer', ev);
      },
      onDone: ({ miss = 0, report = null } = {}) => {
        if (!alive) return;
        local.miss = miss;
        placeDone(at, starsOf({ miss, recharges: local.recharges }), report);
      },
      solving: () => local.solving,
    };
    let api = null;
    try {
      api = mountScene(p.scene.kind)(sceneEl.current, p.scene, ctx);
    } catch (e) {
      if (import.meta.env.DEV) console.error(e);
      setSay('Cet endroit ne s’ouvre pas. Passe au suivant avec la carte.', 'sad');
    }
    apiRef.current = api;
    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      timers.forEach(clearTimeout);
      frames.clear();
      api?.dispose();
      if (apiRef.current === api) apiRef.current = null;
      leverRef.current = null;
      setLever({ ready: false, label: 'Lancer' });
      setBattery(null);
      setCharging(false);
    };
    // a place mounts once per visit: `epoch` changes when it is opened again
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, at, epoch]);

  // —— the last places: the kit's own rounds, laid over the stage ——
  useEffect(() => {
    if (phase !== 'round') return undefined;
    const p = places[at];
    if (!p.rounds || !roundEl.current) return undefined;
    let alive = true;
    let current = null;
    let missed = 0;
    let given = null;
    const replay = replayRef.current;
    const open = (j) => {
      current = mountRound(roundEl.current, p.rounds[j], {
        sound: soundRef.current,
        theme,
        preview,
        replay,
        tried: tried.current,
        evidenceKey: `${p.id}:${j}`,
        onSay: (t) => alive && setSay(t),
        onEvidence: (context, ev) => plugs.current.onEvidence(context, ev),
        onDone: (r) => {
          if (!alive) return;
          current?.dispose();
          current = null;
          missed += r.miss ?? 0;
          const stars = r.stars ?? given;
          if (j + 1 < p.rounds.length) {
            given = stars;
            open(j + 1);
            apiRef.current = current;
            return;
          }
          setPhase('rest');
          placeDone(at, Number.isInteger(stars) ? Math.max(1, Math.min(3, stars)) : starsFor(missed));
        },
      });
      apiRef.current = current;
    };
    open(0);
    return () => {
      alive = false;
      current?.dispose();
      apiRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, at, epoch]);

  // —— moving on the road ——
  const arrive = useCallback(() => {
    setSkipRide(false);
    const p = places[at];
    setFormula('');
    if (motion) setArriving(true);
    setPhase(p.rounds ? 'round' : 'place');
    if (p.rounds) setSay(p.text ?? p.name);
  }, [places, at, motion]);
  const advance = useCallback(
    (i) => {
      setCard(null);
      // the place is finished: its formula line goes with it, the ride shows none
      setFormula('');
      const n = nextOf(i, places.length);
      // the road is replayed from a place he went back to until the first place he never did
      if (n < 0) {
        const total = places.reduce((t, p) => t + (saveRef.current.stars[p.id] ?? 0), 0);
        setPhase('rest');
        setCard({ kind: 'end', total });
        play('crown');
        return;
      }
      replayRef.current = (saveRef.current.stars[places[n].id] ?? 0) > 0;
      setAt(n);
      setEpoch((e) => e + 1);
      leave();
      setPhase('ride');
      setSay(onTheWay(places[n].name));
    },
    [places, play],
  );
  /** After a place's card: its LESSON WINDOW (what he lived there, stated as a lesson), then the road goes on. */
  const afterDone = useCallback(
    (i) => {
      if (!places[i].lesson) return advance(i);
      play('open');
      return setCard({ kind: 'lesson', i });
    },
    [places, advance, play],
  );
  const goTo = useCallback(
    (i) => {
      setBooks((b) => booksBefore(b, i));
      setMapOpen(false);
      setCard(null);
      setFormula('');
      replayRef.current = (saveRef.current.stars[places[i].id] ?? 0) > 0;
      setAt(i);
      setEpoch((e) => e + 1);
      leave();
      setPhase('ride');
      setSay(onTheWay(places[i].name));
    },
    [places],
  );
  const restart = useCallback(() => {
    // THIS lesson's world starts again: its stars and gems. The keys he EVER held stay; nothing already sent is touched.
    store({ stars: {}, wallet: 0 });
    tried.current = new Set();
    livedRef.current = {};
    setBooks({ cur: null });
    setMapOpen(false);
    setCard(null);
    replayRef.current = false;
    setAt(0);
    setEpoch((e) => e + 1);
    leave();
    setPhase('ride');
    setSay(road.hello);
    play('open');
  }, [store, road, play]);

  // —— « Démo ▸ »: plays what is in front of him ——
  const demo = useCallback(async () => {
    if (busy.current) return;
    busy.current = true;
    try {
      if (mapOpen) return setMapOpen(false);
      if (card) return void document.querySelector('[data-tw-card] [data-tw-continue]')?.click();
      if (phase === 'ride') return setSkipRide(true);
      if (phase === 'place' && apiRef.current?.solve) {
        localRef.current.solving = true;
        try {
          await apiRef.current.solve();
        } finally {
          localRef.current.solving = false;
        }
      } else if (phase === 'round') await apiRef.current?.solve?.();
    } finally {
      busy.current = false;
    }
  }, [mapOpen, card, phase]);

  // —— the keys: ←/→ choose a handle, ↑/↓ change it, Entrée launches, → held rides faster; nothing sticks ——
  const pull = useCallback(() => {
    const l = leverRef.current;
    if (!l?.ready || card || mapOpen) return;
    play('on');
    l.onPull?.();
  }, [card, mapOpen, play]);
  useEffect(() => {
    const down = (e) => {
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target?.tagName)) return;
      if (mapOpen) {
        if (e.key === 'Escape') setMapOpen(false);
        return;
      }
      if (card) {
        if (e.key === 'Enter') {
          e.preventDefault();
          document.querySelector('[data-tw-card] [data-tw-continue]')?.click();
        }
        return;
      }
      if (phase === 'ride') {
        if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
          fastRef.current = true;
          e.preventDefault();
        }
        return;
      }
      if (phase !== 'place') return;
      const api = apiRef.current;
      if (e.key === 'Enter') {
        e.preventDefault();
        if (!e.repeat) pull();
      } else if (KEYS[e.key]) {
        e.preventDefault();
        api?.onKey?.(KEYS[e.key], { shift: e.shiftKey });
      } else if (/^\d$/.test(e.key)) {
        api?.onKey?.('digit', { digit: Number(e.key) });
      } else if (e.key === '-' || e.key === '+') {
        // a sign written (`nursery`'s written slip); the other kinds ignore it
        api?.onKey?.(e.key === '-' ? 'minus' : 'plus', {});
      } else if (e.key === ',' || e.key === '.') {
        // a decimal comma typed (`solve`); the other kinds ignore it
        api?.onKey?.('comma', {});
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        api?.onKey?.('back', {});
      }
    };
    const up = (e) => {
      if (e.key === 'ArrowRight') fastRef.current = false;
    };
    const drop = () => {
      fastRef.current = false;
    };
    const hide = () => document.hidden && drop();
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up, true);
    window.addEventListener('blur', drop);
    document.addEventListener('visibilitychange', hide);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up, true);
      window.removeEventListener('blur', drop);
      document.removeEventListener('visibilitychange', hide);
    };
  }, [mapOpen, card, phase, pull, play]);

  // —— the walk's window (demo mode only) ——
  const stateRef = useRef(null);
  stateRef.current = () => ({
    phase: arriving ? 'ride' : phase,
    at,
    place: places[at]?.id ?? null,
    replay: replayRef.current,
    stars: { ...saveRef.current.stars },
    wallet: saveRef.current.wallet ?? 0,
    battery: batteryRef.current ? { ...batteryRef.current } : null,
    lever: { ...lever },
    card: card?.kind ?? null,
    map: mapOpen,
    say: say.t,
    formula,
    instruments: instrumentsAt(places, at),
    books: Object.fromEntries(
      Object.entries(books)
        .filter(([key]) => key !== 'cur')
        .map(([key, b]) => [key, b.runs.map((r) => [r.x, r.y, r.n])]),
    ),
    finished: places.every((p) => (saveRef.current.stars[p.id] ?? 0) > 0),
    scene: apiRef.current?.state?.() ?? null,
    sound,
  });
  useEffect(() => {
    if (!opts.demo) return undefined;
    window.__tunable = {
      state: () => stateRef.current(),
      places: places.map((p) => ({
        id: p.id,
        kind: p.scene?.kind ?? null,
        rounds: p.rounds?.length ?? 0,
        lesson: p.lesson ? p.lesson.blocks.map(([label]) => label) : null,
      })),
      demo: () => demoRef.current(),
      goTo: (i) => goToRef.current(i),
    };
    return () => {
      delete window.__tunable;
    };
  }, [opts.demo, places]);
  const demoRef = useRef(demo);
  demoRef.current = demo;
  const goToRef = useRef(goTo);
  goToRef.current = goTo;

  // THE FORMULA LINE never runs out of its frame: a line too long for the stage (a warm-up question) is written smaller
  const formulaEl = useRef(null);
  useLayoutEffect(() => {
    const el = formulaEl.current;
    if (!el) return;
    el.style.fontSize = '';
    if (el.scrollWidth > el.clientWidth + 1)
      el.style.fontSize = `${Math.max(16, Math.floor((26 * el.clientWidth) / el.scrollWidth))}px`;
  }, [formula, books.cur, phase]);

  // —— what is drawn ——
  const p = places[at];
  const held = instrumentsAt(places, phase === 'rest' && card?.kind === 'end' ? places.length - 1 : at);
  // THE RAIL shows the instruments of the function played HERE only (another place's book is folded to its title)
  const book = books.cur && curAt === at ? books[books.cur] : null;
  // a place that writes nothing in the instruments has no rail: three folded titles beside it would only be noise
  const bookless = Boolean(p?.scene && sceneOptions(p.scene.kind).bookless?.(p.scene));
  // a place that IS the whole screen: its scene takes the stage's width, the backdrop its sky and its ground
  const bleed = (p?.scene && phase !== 'round' && sceneOptions(p.scene.kind).bleed?.(p.scene)) || null;
  const keyPlaces = places.filter((q) => q.key);
  const keysHeld = keyPlaces.filter((q) => (save.stars[q.id] ?? 0) > 0).length;
  const starTotal = places.reduce((t, q) => t + (save.stars[q.id] ?? 0), 0);
  const tag = held.includes('tag') && book?.mods?.length ? `${book.name} : x \\mapsto ${exprTex(book.mods)}` : null;
  const doneCard = card?.kind === 'done' ? places[card.i] : null;

  return (
    <div
      className={`tw-app${phase === 'ride' || arriving ? ' is-riding' : ''}`}
      ref={appRef}
      data-theme={theme}
      data-tw-phase={arriving ? 'ride' : phase}
      data-tw-place={p?.id ?? ''}
      data-tw-bleed={bleed ?? undefined}
    >
      <div
        className="tw-stage"
        style={{ width: W, transform: `translate(-50%, -50%) scale(${k})` }}
        ref={bench.surface}
        {...bench.on}
      >
        <svg className="tw-backdrop" viewBox={`0 0 ${W} 768`} aria-hidden="true">
          <rect width={W} height="768" className="tw-bd-wall" />
          <rect y="600" width={W} height="168" className="tw-bd-floor" />
        </svg>

        <header className="tw-hud">
          <button type="button" className="tw-chip" onClick={() => plugs.current.onExit()} data-tw-quit>
            ✕ Quitter
          </button>
          <button type="button" className="tw-chip" onClick={() => (play('drawer'), setMapOpen(true))} data-tw-map-open>
            ☰ Carte
          </button>
          <span className="tw-hud__place">
            {p ? <PlaceArt art={p.art} /> : null}
            <b>{phase === 'ride' ? `En route\u00a0: ${p?.name}` : (p?.name ?? road.world)}</b>
          </span>
          <span className="tw-grow" />
          <span className="tw-chip tw-chip--count" title="clés" data-tw-keys>
            🗝 {keysHeld}
            {'\u00a0'}/{'\u00a0'}
            {keyPlaces.length}
          </span>
          <span className="tw-chip tw-chip--count" title="étoiles" data-tw-stars>
            ★ {starTotal}
            {'\u00a0'}/{'\u00a0'}
            {places.length * 3}
          </span>
          <span className="tw-chip tw-chip--count" title="gemmes" data-tw-gems>
            💎 {save.wallet ?? 0}
          </span>
          <button
            type="button"
            className="tw-chip"
            onClick={() => {
              const on = !sound;
              setSoundOn(on);
              soundRef.current = on;
              setSoundPrefs({ fx: on }); // the student's effects switch, the same everywhere (SOUND.md)
              plugs.current.onSound(on);
            }}
            data-tw-sound
          >
            Son{'\u00a0'}: {sound ? 'oui' : 'non'}
          </button>
          <button
            type="button"
            className="tw-chip"
            onClick={() => {
              const t = theme === 'dark' ? 'light' : 'dark';
              setTheme(t);
              plugs.current.onTheme(t);
            }}
            data-tw-theme
          >
            {theme === 'dark' ? 'Clair' : 'Sombre'}
          </button>
          <button
            type="button"
            className="tw-chip"
            aria-label="Plein écran"
            title="Plein écran"
            onClick={() =>
              document.fullscreenElement ? document.exitFullscreen?.() : host.requestFullscreen?.().catch(() => {})
            }
          >
            ⛶
          </button>
          {opts.demo ? (
            <button type="button" className="tw-chip tw-chip--demo" onClick={demo} data-tw-demo>
              Démo ▸
            </button>
          ) : null}
        </header>

        <div
          className={`tw-formula${(formula || tag) && phase !== 'ride' && !arriving ? '' : ' is-empty'}`}
          data-tw-formula
          ref={formulaEl}
        >
          {formula ? (
            <span className="tw-formula__run">
              <MathText>{formula}</MathText>
            </span>
          ) : null}
          {tag ? (
            <span className="tw-formula__tag" data-tw-tag>
              <MathText>{`$${tag}$`}</MathText>
            </span>
          ) : null}
        </div>

        {/* a round's panel takes the whole stage: the rail would show through its edge */}
        {phase === 'round' || bookless ? null : <Dock held={held} book={book} at={at} />}

        <div
          className={`tw-scene${p?.scene && sceneOptions(p.scene.kind).wide ? ' is-wide' : ''}${held.length ? '' : ' is-full'}${bookless ? ' is-alone' : ''}${bleed ? ' is-bleed' : ''}`}
          ref={sceneEl}
          key={`${at}:${epoch}`}
          data-tw-scene={p?.scene?.kind ?? ''}
        />

        <footer className="tw-bottom">
          <div className={`tw-say${say.mood === 'sad' ? ' is-sad' : ''}`} data-tw-say aria-live="polite">
            <ZeroFace />
            <div className="tw-say__text">
              <b>ZÉRO</b>
              <Rich>{say.t}</Rich>
            </div>
          </div>
          {/* the kit's rounds have their own « Valider »: no lever beside them */}
          <div className="tw-launch" style={phase === 'round' ? { visibility: 'hidden' } : undefined}>
            {phase === 'ride' ? (
              // on the road the lever is the throttle: held, Zéro rolls faster (as ← does)
              <button
                type="button"
                className="tw-lever lk-go is-ready"
                onPointerDown={() => (fastRef.current = true)}
                onPointerUp={() => (fastRef.current = false)}
                onPointerLeave={() => (fastRef.current = false)}
                data-tw-faster
              >
                Plus vite ▸
              </button>
            ) : (
              <button
                type="button"
                className={`tw-lever lk-go${lever.ready ? ' is-ready' : ''}`}
                disabled={!lever.ready}
                onClick={pull}
                data-tw-lever
              >
                {lever.label} ▸
              </button>
            )}
            <Battery battery={battery} charging={charging} />
          </div>
        </footer>

        {floats.map((f) => (
          <div key={f.id} className="tw-float">
            {f.text}
          </div>
        ))}

        {phase === 'ride' || arriving ? (
          <Ride
            to={p}
            W={W}
            motion={motion}
            fast={() => fastRef.current}
            skip={skipRide}
            onEnd={arrive}
            handoff={arriving}
            findPost={() => sceneEl.current?.querySelector('[data-tw-zero="post"]')}
            onHanded={() => setArriving(false)}
            start={leftFrom.current}
            key={`ride${at}:${epoch}`}
          />
        ) : null}

        {phase === 'round' ? (
          <div className="tw-round" data-tw-round={p.id}>
            <div className="tw-roundwrap" ref={roundEl} />
          </div>
        ) : null}

        {card || mapOpen ? <div className="tw-veil" /> : null}
        {doneCard ? (
          <div className={`tw-card${card.report ? ' tw-card--report' : ''}`} data-tw-card="done" role="dialog">
            <div className="tw-card__stars">
              {'★'.repeat(card.stars)}
              {'☆'.repeat(3 - card.stars)}
            </div>
            <h2>
              {doneCard.key && card.first ? (
                <>
                  Clé gagnée : <MathText>{doneCard.key.name}</MathText>
                </>
              ) : (
                <>
                  {doneCard.name}
                  {card.report ? '\u00a0: ton bilan' : '\u00a0: réussi'}
                </>
              )}
            </h2>
            {card.report ? (
              <ul className="tw-report" data-tw-report>
                {card.report.map((l) => (
                  <li key={l.id} className={l.ok ? 'is-ok' : 'is-weak'} data-tw-skill={l.id}>
                    <div className="tw-report__head">
                      <span className="tw-report__mark">{l.ok ? '✓ Acquis' : 'À revoir'}</span>
                      <b>
                        <MathText>{l.name}</MathText>
                      </b>
                    </div>
                    {l.ok ? null : (
                      <div className="tw-report__body">
                        <p>
                          <Rich>{l.recall}</Rich>
                        </p>
                        {l.ex ? (
                          <p className="tw-report__ex">
                            <Rich>{l.ex}</Rich>
                          </p>
                        ) : null}
                        {l.lesson ? (
                          <button
                            type="button"
                            className="tw-report__link"
                            onClick={() => plugs.current.onNext(l.lesson.path)}
                            data-tw-revise={l.lesson.path}
                          >
                            Revoir la leçon{'\u00a0'}: {l.lesson.title} ▸
                          </button>
                        ) : null}
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            ) : null}
            {doneCard.key ? (
              <div className="tw-card__rule">
                {doneCard.key.rule.split('\n').map((l) => (
                  <p key={l}>
                    <Rich>{l}</Rich>
                  </p>
                ))}
              </div>
            ) : null}
            {doneCard.bravo ? (
              <p>
                <Rich>{doneCard.bravo}</Rich>
              </p>
            ) : null}
            <div className="tw-cardrow">
              <button type="button" className="tw-go" onClick={() => afterDone(card.i)} data-tw-continue>
                {doneCard.lesson ? 'Continuer ▸' : nextOf(card.i, places.length) < 0 ? 'Voir le bilan' : 'En route ▸'}
              </button>
            </div>
          </div>
        ) : null}
        {card?.kind === 'lesson' ? (
          <LessonWindow
            place={places[card.i]}
            run={lastRun(books, card.i)}
            lived={livedRef.current[card.i]}
            last={!card.back && nextOf(card.i, places.length) < 0}
            back={Boolean(card.back)}
            onClose={() => {
              if (!card.back) return advance(card.i);
              setCard(null);
              return setMapOpen(true);
            }}
          />
        ) : null}
        {card?.kind === 'end' ? (
          <div className="tw-card" data-tw-card="end" role="dialog">
            <h2>Tu es au bout de la route !</h2>
            <div className="tw-card__stars">
              ★ {card.total}
              {'\u00a0'}/{'\u00a0'}
              {places.length * 3}
            </div>
            {road.method ? (
              <p>
                <Rich>{road.method}</Rich>
              </p>
            ) : null}
            <div className="tw-cardrow">
              {road.next ? (
                <button
                  type="button"
                  className="tw-go"
                  onClick={() => plugs.current.onNext(road.next.path)}
                  data-tw-next
                >
                  <MathText>{road.next.title}</MathText> ▸
                </button>
              ) : null}
              <button
                type="button"
                onClick={() => {
                  setCard(null);
                  setMapOpen(true);
                }}
                data-tw-continue
              >
                Voir la carte
              </button>
              <button type="button" onClick={() => plugs.current.onExit()} data-tw-leave>
                Quitter
              </button>
            </div>
          </div>
        ) : null}
        {mapOpen ? (
          <RoadMap
            title={`La carte de la route — ${road.world}`}
            model={mapOf({ places, stars: save.stars, here: at, preview })}
            preview={preview}
            onGo={(i) => {
              play('open');
              goTo(i);
            }}
            onClose={() => {
              play('shut');
              setMapOpen(false);
            }}
            onRestart={restart}
            onLesson={(i) => {
              play('open');
              setMapOpen(false);
              setCard({ kind: 'lesson', i, back: true });
            }}
          />
        ) : null}
      </div>
    </div>
  );
}

/** His last launch in place i (a row remembers where and when it was last launched) — the lesson window's own example. */
function lastRun(books, i) {
  let found = null;
  for (const [k, b] of Object.entries(books)) {
    if (k === 'cur' || !b) continue;
    for (const r of b.runs) if ((r.seen ?? r.at ?? -1) === i && (!found || (r.t ?? 0) >= (found.t ?? 0))) found = r;
  }
  return found;
}

const TONE = { Définition: 'def', Vocabulaire: 'voc', Notation: 'not', Méthode: 'met' };
/**
 * THE LESSON WINDOW (owner, 2026-12-03): when he passes a place, what he has just lived there is stated as a lesson
 * would state it — a definition, a word, a notation, a method — in a BIG window, with his own launch as the example.
 */
function LessonWindow({ place, run, lived, last, back, onClose }) {
  const l = place.lesson;
  const x = lived ?? (run && Number.isFinite(run.x) ? run.x : l.x);
  return (
    <div className="tw-card tw-lesson" data-tw-card="lesson" data-tw-lesson={place.id} role="dialog">
      <header className="tw-lesson__head">
        <PlaceArt art={place.art} />
        <div>
          <small>La leçon</small>
          <h2>
            Ce que tu viens de vivre{'\u00a0'}: {place.name}
          </h2>
        </div>
      </header>
      <div className="tw-lesson__blocks">
        {l.blocks.map(([label, text], n) => (
          <section key={n} className={`tw-lesson__block is-${TONE[label] ?? 'note'}`} data-tw-block={label}>
            <b>{label}</b>
            <p>
              <Rich>{text}</Rich>
            </p>
          </section>
        ))}
        <section className="tw-lesson__block is-ex" data-tw-block="Exemple">
          <b>Ton exemple</b>
          <p>
            <Rich>{l.example(x, run)}</Rich>
          </p>
        </section>
      </div>
      <div className="tw-cardrow">
        <button type="button" className="tw-go" onClick={onClose} data-tw-continue>
          {back ? 'Revenir à la carte' : last ? 'Voir le bilan' : 'En route ▸'}
        </button>
      </div>
    </div>
  );
}

const FOLDED = { roll: 'Le rouleau', neon: 'Le néon', strip: 'Les mots' };
const DRAWN = { roll: Roll, neon: Neon, strip: Strip };
/**
 * THE RAIL of instruments: never clipped, never scrolled — when what it holds is taller than the rail, the OLDEST
 * instrument folds to a one-line chip (its title), then the next. With no book played in this place, all are folded.
 */
function Dock({ held, book, at }) {
  const el = useRef(null);
  const [fold, setFold] = useState(0);
  // the run under his hand: a row of the roll and its point of the neon are the same run, lit together
  const [pick, setPick] = useState(null);
  const rows = book?.runs.length ?? 0;
  const words = book?.words?.length ?? 0;
  useLayoutEffect(() => setFold(0), [at, held.length, book?.name]);
  useLayoutEffect(() => {
    const d = el.current;
    if (d && d.scrollHeight > d.clientHeight + 1 && fold < held.length) setFold(fold + 1);
  }, [fold, held.length, rows, words, book]);
  return (
    <aside className="tw-dock" aria-label="Tes instruments" ref={el}>
      {held
        .filter((n) => DRAWN[n])
        .map((n, i) => {
          if (!book || i < fold)
            return (
              <section key={n} className="tw-inst is-folded" data-tw-inst={n} data-tw-folded>
                <h4>{FOLDED[n]}</h4>
              </section>
            );
          const Inst = DRAWN[n];
          return <Inst key={n} book={book} pick={pick} setPick={setPick} />;
        })}
    </aside>
  );
}
