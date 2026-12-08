/**
 * « L’ÉCHAUFFEMENT » — the drawing of the scene kind `warmup` (rules: `warmup.js`). A road of three lanes; Zéro rolls
 * on the right, facing the way the whole road goes (right to left); the three answers of the question come to him, one
 * per lane. ↑ ↓ (or a click on a lane) choose his lane; « Foncer ▸ » (Entrée) or ← held brings the answers faster. The
 * question is on the frame's formula line, on top. A lane taken: the world answers in Zéro's bubble.
 */
import { useEffect, useLayoutEffect, useReducer, useRef, useState } from 'react';
import MathText from '../../../components/MathText';
import { ZeroRider } from '../parts';
import { answer, current, deal, report, start } from './warmup';

const H = 478;
const LANE_TOP = 104;
const LANE_H = 116;
const TRAVEL = 9; // seconds an answer takes to reach him
const SHOW_MS = 1900;
/** How long an answer of the world stays: the time to read it (a wrong lane's sentence is longer than « C’est ça »). */
const readMs = (say) => Math.min(6500, Math.max(SHOW_MS, 1100 + 55 * String(say).replace(/[$\\{}]/g, '').length));
const laneY = (l) => LANE_TOP + l * LANE_H + LANE_H / 2;

export default function WarmupScene({ spec, ctx, bridge }) {
  const root = useRef(null);
  const [Wd, setWd] = useState(1080);
  const [, paint] = useReducer((n) => n + 1, 0);
  const M = useRef(null);
  if (!M.current) {
    const run = start(spec);
    M.current = {
      run,
      q: deal(current(spec, run)),
      lane: 1,
      p: 0,
      phase: 'ask',
      rush: false,
      boost: 0,
      t: 0,
      hit: null,
      // what the counter shows: the question ON SCREEN (the run is already one step ahead while an answer is shown)
      shown: { n: 1, second: false },
    };
  }
  const m = M.current;

  useLayoutEffect(() => {
    const el = root.current;
    const fit = () => el && setWd(Math.max(900, el.clientWidth));
    fit();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(fit) : null;
    if (el) ro?.observe(el);
    return () => ro?.disconnect();
  }, []);

  useEffect(() => {
    const ask = (first = false) => {
      const it = current(spec, m.run);
      m.shown = { n: Math.min(m.run.i + 1, m.run.count), second: m.run.second };
      ctx.formula(it.q);
      // his bubble follows the question on top: the answer to the one before does not stay under a new question
      if (!first)
        ctx.say(
          m.run.second
            ? 'Une autre question sur la même idée : prends ton temps.'
            : 'Question suivante : elle est en haut, les réponses arrivent.',
        );
      ctx.lever.set({ ready: true, label: 'Foncer', onPull: () => ((m.rush = true), ctx.sound('hop', 4)) });
    };
    const land = () => {
      const src = m.q.lanes[m.lane].src;
      const r = answer(spec, m.run, src);
      m.phase = 'hit';
      m.hit = { ok: r.ok, lane: m.lane };
      m.run = r.run;
      ctx.lever.set({ ready: false, label: 'Foncer' });
      ctx.say(r.say, r.ok ? '' : 'sad');
      if (r.ok) {
        ctx.sound('found', 3, 5);
        ctx.onServed({ gem: true });
      } else ctx.sound('miss');
      ctx.later(
        () => {
          if (m.run.over) {
            m.phase = 'over';
            ctx.formula('');
            ctx.onDone({ miss: m.run.miss, report: report(spec, m.run) });
          } else {
            m.q = deal(current(spec, m.run));
            m.p = 0;
            m.rush = false;
            m.hit = null;
            m.phase = 'ask';
            ask();
          }
          paint();
        },
        ctx.motion ? (r.ok ? SHOW_MS : readMs(r.say)) : 900,
      );
    };
    ctx.say(
      'On s’échauffe avant la route. La question est en haut : choisis ta voie avec *↑* et *↓*, et traverse la bonne réponse.',
    );
    ask(true);
    const stop = ctx.frame((dt, now) => {
      m.t += dt;
      if (m.phase === 'ask') {
        const fast = m.rush || now < m.boost;
        m.p = Math.min(1, m.p + (dt / TRAVEL) * (fast ? 6 : 1) * (ctx.motion ? 1 : 3));
        if (m.p >= 1) land();
      }
      paint();
    });
    const pick = (l) => {
      if (m.phase !== 'ask' || l === m.lane || l < 0 || l > 2) return false;
      m.lane = l;
      ctx.sound('tick');
      return true;
    };
    bridge.pick = pick;
    bridge.onKey = (key) => {
      if (key === 'up') return pick(m.lane - 1);
      if (key === 'down') return pick(m.lane + 1);
      if (key === 'left') m.boost = performance.now() + 260;
      return true;
    };
    bridge.state = () => ({
      settled: m.phase !== 'hit',
      running: m.phase === 'hit',
      phase: m.phase,
      lane: m.lane,
      right: m.q.right,
      n: m.run.i + 1,
      total: m.run.count,
      second: m.run.second,
      weak: [...m.run.weak],
    });
    bridge.solve = () =>
      new Promise((res) => {
        if (m.phase !== 'ask') return res();
        m.lane = m.q.right;
        m.rush = true;
        const seen = m.run;
        const wait = () => (m.run !== seen && m.phase !== 'hit' ? res() : ctx.later(wait, 120));
        wait();
      });
    return () => {
      stop();
      bridge.onKey = null;
      bridge.solve = null;
      bridge.state = null;
    };
    // the scene mounts once per visit
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const zx = Wd - 150;
  const x0 = 226; // half the widest answer (420 px) and a margin: a sentence is never cut by the left edge
  const gx = x0 + (zx - 150 - x0) * m.p;
  const scroll = m.t * (m.phase === 'ask' ? 120 : 30);
  const tiles = (period) => Array.from({ length: Math.ceil(Wd / period) + 2 }, (_, i) => i);

  return (
    <div className="wu-root" ref={root} data-wu-phase={m.phase}>
      <svg className="wu-land" viewBox={`0 0 ${Wd} ${H}`} preserveAspectRatio="none" aria-hidden="true">
        <rect width={Wd} height={LANE_TOP} className="wu-sky" />
        <g transform={`translate(${((scroll * 0.5) % 300) - 300} 0)`}>
          {tiles(300).map((i) => (
            <g key={i} transform={`translate(${i * 300 + 90} ${LANE_TOP - 8})`}>
              <rect x="-4" y="-34" width="8" height="34" rx="3" className="wu-trunk" />
              <circle cx="0" cy="-52" r="26" className="wu-tree" />
              <circle cx="-18" cy="-38" r="16" className="wu-tree" />
              <circle cx="18" cy="-40" r="17" className="wu-tree" />
              <rect x="120" y="-20" width="70" height="8" rx="4" className="wu-bench" />
              <path d="M128 -12v12M182 -12v12" className="wu-benchleg" />
            </g>
          ))}
        </g>
        <rect y={LANE_TOP - 8} width={Wd} height="8" className="wu-kerb" />
        {[0, 1, 2].map((l) => (
          <rect
            key={l}
            y={LANE_TOP + l * LANE_H}
            width={Wd}
            height={LANE_H}
            className={`wu-lane${l === m.lane ? ' is-his' : ''}`}
            onClick={() => bridge.pick?.(l)}
            data-wu-lane={l}
          />
        ))}
        {[1, 2].map((l) => (
          <g key={l} transform={`translate(${(scroll % 110) - 110} 0)`}>
            {tiles(110).map((i) => (
              <rect
                key={i}
                x={i * 110}
                y={LANE_TOP + l * LANE_H - 3}
                width="54"
                height="6"
                rx="3"
                className="wu-dash"
              />
            ))}
          </g>
        ))}
        <rect y={LANE_TOP + 3 * LANE_H} width={Wd} height={H - LANE_TOP - 3 * LANE_H} className="wu-kerb" />
        {/* Zéro, on his lane (he slides from one to the other), facing the answers */}
        <g className="wu-zero" style={{ transform: `translateY(${laneY(m.lane) + 38}px)` }}>
          <ZeroRider post flip x={zx} y={0} scale={0.78} spin={(m.t * 500) % 360} lean={m.hit && !m.hit.ok ? 6 : 0} />
        </g>
      </svg>

      <div className="wu-count" data-wu-count>
        Question {m.shown.n}
        {' '}/{' '}
        {m.run.count}
        {m.shown.second && m.phase !== 'over' ? (
          <span className="wu-count__again">une autre, sur la même idée</span>
        ) : null}
      </div>
      <div className="wu-keys" aria-hidden="true">
        <kbd>↑</kbd>
        <kbd>↓</kbd> ta voie
      </div>

      {m.phase !== 'over'
        ? m.q.lanes.map((g, l) => {
            const his = m.hit && m.hit.lane === l;
            const cls = m.hit ? (his ? (m.hit.ok ? ' is-ok' : ' is-no') : ' is-gone') : l === m.lane ? ' is-aimed' : '';
            return (
              <button
                type="button"
                key={`${m.run.i}:${m.run.second}:${l}`}
                className={`wu-gate${cls}`}
                style={{ left: gx, top: laneY(l) }}
                onClick={() => bridge.pick?.(l)}
                data-wu-gate={l}
                tabIndex={-1}
              >
                {/* one flex item: the spaces between a number and its words are kept */}
                <span>
                  <MathText>{g.t}</MathText>
                </span>
              </button>
            );
          })
        : null}
    </div>
  );
}
