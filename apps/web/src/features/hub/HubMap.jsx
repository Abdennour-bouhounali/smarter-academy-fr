/**
 * THE YEAR IS AN ARCHIPELAGO (founder, 2026-12-17: « Lessons: A »; « no need for these things in the islands ») — an
 * island per chapter, in the order of the progression, one tree per lesson finished, a sprout per lesson to play, a seed
 * per lesson to come; nothing taken from the lessons stands on an island. Zéro sails from one to the next; the bar under
 * the sea has a stop per chapter. The island he is at opens its chapter (« Débarquer »); another island is first sailed
 * to. The sea is dragged, wheeled, or crossed with the arrows. The search sails to the first island that holds the word.
 * Used for the student's own class (« Mes leçons ») and for any other class he explores.
 */
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { fx } from '../../sound/service';
import { prefersLessMotion } from './HubStage';
import PortStage, { Draw, Icon } from './PortStage';
import { PORT_W, archipelago, boat, isle, isleAt, isleSpan, mooring } from './portArt';
import { lessonsOfUnit, plain, unitSummary, unitsOfGrade } from './hubData';
import { useHat } from './useHat';
import { useLessonState } from './useLessonState';

const s = (n) => (n > 1 ? 's' : '');
const T = {
  mine: 'Ton archipel',
  other: (grade) => `L’archipel de ${grade}`,
  count: (n, of) => (n > 0 ? `${n} leçon${s(n)} sur ${of} ${n > 1 ? 'ont' : 'a'} déjà poussé.` : `${of} leçons à faire pousser.`),
  others: 'Autres classes',
  search: 'Chercher une leçon',
  none: 'Aucune leçon trouvée',
  prev: 'Chapitre précédent',
  next: 'Chapitre suivant',
  land: 'Débarquer',
  full: 'Chapitre fini',
  soon: 'Bientôt',
  part: (n, of) => `${n} finie${s(n)} sur ${of}`,
  todo: (n) => `${n} leçon${s(n)} à découvrir`,
  name: (row) => `Chapitre ${row.number}, ${row.unit.title}, ${row.line}`,
};
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const DRAG_FROM = 6;

export default function HubMap({ gradeData, gradeLabel, mine, resume = null, islesTo }) {
  const stateOf = useLessonState();
  const navigate = useNavigate();
  const [hat] = useHat();
  const [query, setQuery] = useState('');
  const [landing, setLanding] = useState(false);

  const units = useMemo(() => unitsOfGrade(gradeData), [gradeData]);
  const rows = units.map((unit, k) => {
    const lessons = lessonsOfUnit(unit);
    const states = lessons.map(stateOf);
    const sum = unitSummary(lessons, states);
    const full = sum.total > 0 && sum.done === sum.total;
    const line = full ? T.full : !sum.open ? T.soon : sum.done > 0 ? T.part(sum.done, sum.total) : T.todo(sum.total);
    return { unit, lessons, k, number: unit.number ?? k + 1, ...sum, full, line };
  });
  const done = rows.reduce((sum, row) => sum + row.done, 0);
  const total = rows.reduce((sum, row) => sum + row.total, 0);

  // where his boat is moored when he comes: the chapter of the lesson to continue, when it is one of this class
  const resumeId = mine ? resume?.course?.id : null;
  const here = rows.findIndex((row) => row.lessons.some((lesson) => lesson.id === resumeId));
  const [at, setAt] = useState(() => Math.max(0, here));
  const last = rows.length - 1;

  const word = plain(query.trim());
  const hits = rows.map((row) => !word || plain([row.unit.title, ...row.lessons.map((l) => l.title)].join(' ')).includes(word));

  /* ---------- the sea moves: the camera and the boat live in refs, one loop writes them ---------- */
  const sea = useRef(null);
  const camera = useRef(null);
  const ship = useRef(null);
  const move = useRef({ off: 0, to: 0, at, wide: 0, boat: mooring(at), trip: null, held: false });
  // the window's width in the stage's units, and how far east the camera goes
  const width = () => sea.current?.viewBox?.baseVal?.width || PORT_W;
  const east = useCallback(() => Math.max(-20, isleSpan(last + 1) - width()), [last]);
  const aim = useCallback((k) => clamp(isleAt(k)[0] - width() / 2, -20, east()), [east]);

  useLayoutEffect(() => {
    const m = move.current;
    const calm = prefersLessMotion();
    let before = performance.now();
    let frame = 0;
    const step = (t) => {
      const dt = Math.min(60, t - before);
      before = t;
      if (m.wide !== width()) {
        // the first frame, or a window that changed: the camera is on his island at once
        m.wide = width();
        m.off = aim(m.at);
        m.to = m.off;
      }
      if (!m.held) m.off += (m.to - m.off) * (calm ? 1 : Math.min(1, dt / 190));
      if (m.trip) {
        const { stops, from, ms } = m.trip;
        const f = calm ? 1 : Math.min(1, (t - from) / ms);
        const e = (f < 0.5 ? 2 * f * f : 1 - 2 * (1 - f) ** 2) * (stops.length - 1);
        const i = Math.min(stops.length - 2, Math.floor(e));
        m.boat = [0, 1].map((axis) => stops[i][axis] + (stops[i + 1][axis] - stops[i][axis]) * (e - i));
        if (f >= 1) m.trip = null;
      }
      camera.current?.setAttribute('transform', `translate(${-m.off} 0)`);
      ship.current?.setAttribute('transform', `translate(${m.boat[0]} ${m.boat[1] + (calm ? 0 : Math.sin(t / 500) * 3)})`);
      frame = requestAnimationFrame(step);
    };
    step(before);
    return () => cancelAnimationFrame(frame);
  }, [aim]);

  const sail = (to, quiet = false) => {
    const k = clamp(to, 0, last);
    const m = move.current;
    m.to = aim(k);
    if (k === at) return;
    if (!quiet) fx('card');
    const stops = [m.boat];
    const way = Math.sign(k - at);
    for (let i = at; i !== k; i += way) stops.push(mooring(i + way));
    m.trip = { stops, from: performance.now(), ms: clamp(stops.length * 520, 900, 2200) };
    m.at = k;
    setAt(k);
  };
  const landTimer = useRef(null);
  useEffect(() => () => window.clearTimeout(landTimer.current), []);
  const land = (event) => {
    fx('open');
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.button > 0 || prefersLessMotion()) return;
    event.preventDefault();
    if (landTimer.current) return;
    setLanding(true);
    landTimer.current = window.setTimeout(() => navigate(rows[at].unit.path), 420);
  };

  // a drag holds the sea; a click that ends a drag opens nothing
  const drag = useRef(null);
  const dragged = useRef(false);
  const scale = () => (sea.current?.getBoundingClientRect().width || 1) / width();
  const hold = {
    onPointerDown: (event) => {
      if (event.button > 0) return;
      dragged.current = false;
      drag.current = { x: event.clientX, off: move.current.off, v: 0, last: event.clientX };
    },
    onPointerMove: (event) => {
      const d = drag.current;
      if (!d) return;
      const dx = event.clientX - d.x;
      if (!dragged.current) {
        if (Math.abs(dx) < DRAG_FROM) return;
        dragged.current = true;
        sea.current.setPointerCapture(event.pointerId);
        move.current.held = true;
      }
      d.v = event.clientX - d.last;
      d.last = event.clientX;
      move.current.off = clamp(d.off - dx / scale(), -140, east() + 120);
    },
    onPointerUp: () => {
      const d = drag.current;
      drag.current = null;
      if (!d || !dragged.current) return;
      const m = move.current;
      m.held = false;
      m.to = clamp(m.off - (d.v * 12) / scale(), -20, east());
    },
    onClickCapture: (event) => {
      if (!dragged.current) return;
      dragged.current = false;
      event.preventDefault();
      event.stopPropagation();
    },
    // the browser's own drag of a link would take the pointer away
    onDragStart: (event) => event.preventDefault(),
    onWheel: (event) => {
      const m = move.current;
      m.to = clamp(m.to + (event.deltaY + event.deltaX) * 1.4, -20, east());
    },
  };
  hold.onPointerCancel = hold.onPointerUp;
  const keys = (event) => {
    if (event.target.tagName === 'INPUT') return;
    const way = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (!way) return;
    event.preventDefault();
    sail(at + way);
  };

  const back = useMemo(() => archipelago(rows.length, Math.max(0, here)), [rows.length, here]);
  const ship0 = useMemo(() => boat(hat), [hat]);
  const current = rows[at];

  return (
    <PortStage screen="carte" data-hub-grade={gradeData.id} onKeyDown={keys}>
      {(view) => (
          <>
            <svg
              ref={sea}
              className={`pt-sea${landing ? ' pt-landing' : ''}`}
              style={{
                left: -view.left,
                top: -view.top,
                width: view.w,
                height: view.h,
                transformOrigin: `50% ${isleAt(at)[1] + view.top}px`,
              }}
              viewBox={`0 ${-view.top} ${view.w} ${view.h}`}
              data-tour="catalogue.list"
              {...hold}
            >
              <g ref={camera} data-hub-places>
                <Draw html={back} aria-hidden="true" />
                <g ref={ship} className="pt-ship" aria-hidden="true">
                  <Draw html={ship0} />
                </g>
                {rows.map((row) => (
                  <Link
                    key={row.unit.id}
                    to={row.unit.path}
                    className={`pt-hot pt-isle${row.k === at ? ' pt-at' : ''}${hits[row.k] ? '' : ' pt-dim'}`}
                    aria-label={T.name(row)}
                    aria-current={row.k === at ? 'true' : undefined}
                    onClick={(event) => {
                      if (row.k === at) {
                        land(event);
                        return;
                      }
                      if (event.metaKey || event.ctrlKey || event.shiftKey) return;
                      event.preventDefault();
                      sail(row.k);
                    }}
                    data-hub-place={row.unit.id}
                    data-hub-place-state={!row.open ? 'soon' : row.k === here ? 'now' : row.started ? 'started' : 'todo'}
                  >
                    <Draw
                      html={isle({
                        k: row.k,
                        number: row.number,
                        title: row.unit.title,
                        look: row.full ? 'full' : row.started || row.k === here ? 'now' : 'off',
                        kinds: row.pips,
                        line: row.line,
                      })}
                      aria-hidden="true"
                    />
                  </Link>
                ))}
              </g>
            </svg>
            <header className={`pt-head${landing ? ' pt-gone' : ''}`}>
              <h1>{mine ? T.mine : T.other(gradeData.name ?? gradeLabel)}</h1>
              <p className="pt-sub">{T.count(done, total)}</p>
              <div className="pt-right">
                <form
                  className="pt-find"
                  data-tour="catalogue.search"
                  onSubmit={(event) => {
                    event.preventDefault();
                    const hit = hits.indexOf(true);
                    if (word && hit !== -1) sail(hit);
                  }}
                >
                  <Icon id="find" />
                  <input
                    type="search"
                    value={query}
                    onChange={(event) => {
                      setQuery(event.target.value);
                      const w = plain(event.target.value.trim());
                      if (w.length < 2) return;
                      const hit = rows.findIndex((row) =>
                        plain([row.unit.title, ...row.lessons.map((l) => l.title)].join(' ')).includes(w),
                      );
                      if (hit !== -1) sail(hit, true);
                    }}
                    placeholder={T.search}
                    aria-label={T.search}
                    autoComplete="off"
                    data-hub-search
                  />
                  {word && !hits.includes(true) && <output className="pt-card">{T.none}</output>}
                </form>
                <Link className="pt-knob" to={islesTo} data-hub-isles>
                  {T.others}
                </Link>
              </div>
            </header>
            {current && (
              <nav className={`pt-card pt-nav${landing ? ' pt-gone' : ''}`}>
                <button type="button" className="pt-round" aria-label={T.prev} disabled={at === 0} onClick={() => sail(at - 1)}>
                  <Icon id="left" />
                </button>
                <div className="pt-stops">
                  {rows.map((row) => (
                    <button
                      key={row.unit.id}
                      type="button"
                      aria-label={T.name(row)}
                      title={row.unit.title}
                      aria-current={row.k === at ? 'true' : undefined}
                      style={{ '--p': `${(row.done / Math.max(1, row.total)) * 100}%` }}
                      onClick={() => sail(row.k)}
                    >
                      {row.number}
                    </button>
                  ))}
                </div>
                <button type="button" className="pt-round" aria-label={T.next} disabled={at === last} onClick={() => sail(at + 1)}>
                  <Icon id="right" />
                </button>
                <Link className="pt-go" to={current.unit.path} onClick={land} data-hub-continue>
                  {T.land}
                </Link>
              </nav>
            )}
          </>
      )}
    </PortStage>
  );
}
