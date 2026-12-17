/**
 * « JE M'ENTRAÎNE »: HOW MUCH TIME DO YOU HAVE? (founder, 2026-12-17: « Practice: A »; his words on the first version:
 * « Practice: 1 ») — a slider of minutes and a wheel of equal slices, one per activity OPEN to him: the wheel turns to
 * what fits the time, a slice too long for it goes pale; he may also turn the wheel, or touch a slice. The card says what
 * the app knows of the activity at the pointer and opens it; so does a touch on the slice already there. « Résumé du
 * chapitre » stays one tap away (REVISION_PAGE.md §5). Nothing closed is shown, no number is invented.
 */
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import MathLabel from '../../lessons/common/components/MathLabel';
import { fx } from '../../sound/service';
import { prefersLessMotion } from './HubStage';
import PortStage, { Draw, Icon } from './PortStage';
import { activityIcon, slice, sliceAngle, wheelHub } from './portArt';
import { useHat } from './useHat';

const TIMES = [5, 10, 15, 20, 30, 45];
const T = {
  ask: 'Tu as combien de temps ?',
  minutes: 'minutes',
  slider: 'Temps disponible',
  start: 'Commencer',
  summary: 'Résumé du chapitre',
  about: (n) => `${n} minutes`,
};
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
/** An angle brought between −180 and 180. */
const norm = (d) => ((((d + 180) % 360) + 360) % 360) - 180;

/** The activity for that time: the longest that holds in it; the one at the pointer stays when it is one of those. */
export function bestFor(activities, time, at) {
  const fits = activities.filter((a) => a.minutes <= time);
  const most = fits.length ? Math.max(...fits.map((a) => a.minutes)) : Math.min(...activities.map((a) => a.minutes));
  if (activities[at]?.minutes === most) return at;
  return activities.findIndex((a) => a.minutes === most);
}

/**
 * @param {{ id: string, name: string, line: string, fact?: string, minutes: number, to: string }[]} activities  open to him
 * @param {{ to: string, title: string }|null} summary  the chapter whose summary he may read (absent: none has one)
 */
export default function HubTrain({ activities, summary = null }) {
  const [hat] = useHat();
  const n = activities.length;
  const first = Math.max(0, bestFor(activities, TIMES[2], 0));
  const [time, setTime] = useState(2);
  const [at, setAt] = useState(first);
  const current = activities[at] ?? null;

  /* ---------- the wheel: its angle lives in a ref, one loop writes it ---------- */
  const wheel = useRef(null);
  const turn = useRef(null);
  const spin = useRef({ a: 180 - sliceAngle(first, n || 1), to: 180 - sliceAngle(first, n || 1), held: false });
  useLayoutEffect(() => {
    const calm = prefersLessMotion();
    let before = performance.now();
    let frame = 0;
    let drawn = null;
    const step = (t) => {
      const m = spin.current;
      const dt = Math.min(60, t - before);
      before = t;
      if (!m.held) m.a = calm || Math.abs(m.to - m.a) < 0.05 ? m.to : m.a + (m.to - m.a) * Math.min(1, dt / 130);
      if (drawn !== m.a && turn.current) {
        drawn = m.a;
        turn.current.setAttribute('transform', `rotate(${m.a})`);
        turn.current.querySelectorAll('[data-up]').forEach((el) => {
          el.setAttribute('transform', `translate(${el.dataset.up}) rotate(${-m.a})`);
        });
      }
      frame = requestAnimationFrame(step);
    };
    step(before);
    return () => cancelAnimationFrame(frame);
  }, []);
  const turnTo = (k) => {
    const m = spin.current;
    m.to = m.a + norm(180 - sliceAngle(k, n) - m.a);
  };
  const sliceAt = (angle) => {
    const k = Math.round(norm(180 - angle) / (360 / n));
    return ((k % n) + n) % n;
  };
  const choose = (k) => {
    if (k !== at) fx('card', { gain: 0.3 });
    setAt(k);
    // an activity longer than his time asks for more of it
    const need = TIMES.findIndex((t) => t >= activities[k].minutes);
    setTime((was) => Math.max(was, need === -1 ? TIMES.length - 1 : need));
    turnTo(k);
  };

  const setT = (i) => {
    const next = clamp(i, 0, TIMES.length - 1);
    if (next === time) return;
    fx('press', { gain: 0.25 });
    setTime(next);
    const k = bestFor(activities, TIMES[next], at);
    setAt(k);
    turnTo(k);
  };

  // the slider: held anywhere along the rail, or with the arrows
  const rail = useRef(null);
  const sliding = useRef(false);
  const slideTo = (event) => {
    const r = rail.current.getBoundingClientRect();
    setT(Math.round(((event.clientX - r.left) / r.width) * (TIMES.length - 1)));
  };
  const slider = {
    onPointerDown: (event) => {
      sliding.current = true;
      event.currentTarget.setPointerCapture(event.pointerId);
      slideTo(event);
    },
    onPointerMove: (event) => sliding.current && slideTo(event),
    onPointerUp: () => {
      sliding.current = false;
    },
    onPointerCancel: () => {
      sliding.current = false;
    },
    onKeyDown: (event) => {
      const way = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1, Home: -9, End: 9 }[event.key];
      if (!way) return;
      event.preventDefault();
      setT(time + way);
    },
  };

  // the wheel turned by hand: it stops on the slice it was thrown to; a click that ends a turn opens nothing
  const grab = useRef(null);
  const turned = useRef(false);
  const angleOf = (event) => {
    const r = wheel.current.getBoundingClientRect();
    return (Math.atan2(event.clientY - r.top - r.height / 2, event.clientX - r.left - r.width / 2) * 180) / Math.PI;
  };
  const hand = {
    onPointerDown: (event) => {
      if (event.button > 0) return;
      turned.current = false;
      grab.current = { was: angleOf(event), sum: 0, v: 0 };
    },
    onPointerMove: (event) => {
      const g = grab.current;
      if (!g) return;
      const angle = angleOf(event);
      const d = norm(angle - g.was);
      g.was = angle;
      g.sum += d;
      g.v = d;
      if (!turned.current) {
        if (Math.abs(g.sum) < 2) return;
        turned.current = true;
        wheel.current.setPointerCapture(event.pointerId);
        spin.current.held = true;
      }
      const m = spin.current;
      m.a += d;
      m.to = m.a;
      const k = sliceAt(m.a);
      if (k !== at) {
        fx('card', { gain: 0.3 });
        setAt(k);
      }
    },
    onPointerUp: () => {
      const g = grab.current;
      grab.current = null;
      if (!g || !turned.current) return;
      spin.current.held = false;
      fx('place');
      choose(sliceAt(spin.current.a + g.v * 7));
    },
    onClickCapture: (event) => {
      if (!turned.current) return;
      turned.current = false;
      event.preventDefault();
      event.stopPropagation();
    },
    onDragStart: (event) => event.preventDefault(),
  };
  hand.onPointerCancel = hand.onPointerUp;

  // the picture of the card lands each time the activity changes
  const icon = useRef(null);
  useEffect(() => {
    if (prefersLessMotion() || typeof icon.current?.animate !== 'function') return;
    icon.current.animate([{ transform: 'scale(.6) rotate(-10deg)' }, { transform: 'none' }], {
      duration: 300,
      easing: 'cubic-bezier(.3,1.7,.5,1)',
    });
  }, [at]);

  const share = time / (TIMES.length - 1);
  return (
    <PortStage screen="entraine">
      <section className="pt-time">
        <h1>{T.ask}</h1>
        <p className="pt-clock">
          <output>{TIMES[time]}</output> {T.minutes}
        </p>
        <div
          ref={rail}
          className="pt-slider"
          style={{ '--v': `${share * 100}%` }}
          role="slider"
          tabIndex={0}
          aria-label={T.slider}
          aria-valuemin={TIMES[0]}
          aria-valuemax={TIMES[TIMES.length - 1]}
          aria-valuenow={TIMES[time]}
          aria-valuetext={T.about(TIMES[time])}
          {...slider}
        >
          <i />
          <u />
          <b />
          {TIMES.map((t, k) => (
            <em key={t} style={{ left: `${(k / (TIMES.length - 1)) * 100}%` }}>
              {t}
            </em>
          ))}
        </div>
        {current && (
          <div className="pt-card pt-pick" aria-live="polite" data-hub-pick={current.id}>
            <svg ref={icon} viewBox="-2 -2 68 68" aria-hidden="true" dangerouslySetInnerHTML={{ __html: activityIcon(current.id) }} />
            <div>
              <h2>{current.name}</h2>
              <p>{current.fact ?? current.line}</p>
              <p className="pt-mn">{T.about(current.minutes)}</p>
            </div>
            <Link className="pt-go" to={current.to} onClick={() => fx('open')} data-hub-start>
              <Icon id="play" />
              {T.start}
            </Link>
          </div>
        )}
        {summary && (
          <p className="pt-under">
            {T.summary} :{' '}
            <Link className="pt-link" to={summary.to} data-hub-stand="summary">
              <MathLabel>{summary.title}</MathLabel>
            </Link>
          </p>
        )}
      </section>
      {n > 0 && (
        <svg ref={wheel} className="pt-wheel" viewBox="-345 -345 690 690" {...hand}>
          <g ref={turn}>
            {activities.map((activity, k) => {
              const art = slice(k, n, activity.id, activity.name);
              return (
                <Link
                  key={activity.id}
                  to={activity.to}
                  className={`pt-slice${k === at ? ' pt-at' : ''}${activity.minutes > TIMES[time] ? ' pt-long' : ''}`}
                  style={{ '--ox': `${art.out[0].toFixed(1)}px`, '--oy': `${art.out[1].toFixed(1)}px` }}
                  aria-label={`${activity.name}, ${T.about(activity.minutes)}`}
                  onClick={(event) => {
                    if (k === at || event.metaKey || event.ctrlKey || event.shiftKey) {
                      fx('open');
                      return;
                    }
                    event.preventDefault();
                    choose(k);
                  }}
                  data-hub-stand={activity.id}
                >
                  <Draw html={art.path} aria-hidden="true" />
                  <Draw html={art.up} data-up={`${art.cx.toFixed(1)} ${art.cy.toFixed(1)}`} aria-hidden="true" />
                </Link>
              );
            })}
          </g>
          <Draw className="pt-hub" html={wheelHub(hat)} aria-hidden="true" />
        </svg>
      )}
    </PortStage>
  );
}
