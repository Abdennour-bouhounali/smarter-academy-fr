/**
 * THE SCENE FAMILY « pond » (THINKING_LAB.md « Voiced challenges ») — a pond seen from above, a grid of 8 × 8 = 64
 * cells, whose surface covered by water lilies DOUBLES each day and is whole on day `d`. Under the pond, the fraction
 * covered is written live (1/1, 1/2, 1/4 …) with its count of cells; under it, the month's calendar (days 1 to `d`)
 * and the two arrows that move TIME: « ◀ un jour plus tôt » halves the cover, « un jour plus tard ▶ » doubles it.
 * Before the cover reaches one cell, a magnifier shows that one cell enlarged, so a tiny fraction stays visible.
 * Settings (`voiced.scene.props`): d (the day the pond is full).
 *
 *   do('reset', { day = d, sandbox = false })  that day at once; `sandbox`: one lily on a pond whose days are not
 *                                            counted yet (the telling and the search: no day number, no calendar)
 *   do('grow') · do('shrink')                one day later · one day earlier (resolves when it has grown / shrunk)
 *   do('to', { day })                        the days pass one by one up to that day (forward or backward)
 *   do('mark', { what: 'pond' | 'data' | 'calendar' | 'fraction', on })   that thing pulses
 *   do('data', { n })                        the givens shown: 1 « × 2 chaque jour », 2 « jour d : tout couvert »
 *   act('goto', { day, right, wrong })       he TOUCHES a day of the calendar; the pond goes to HIS day; Zéro says
 *                                            `wrong` until it is `day`, then `right` (resolves after it)
 *   act('walk', { dir: 'back' | 'on', upto, say: { 1: line, 2: line … } })   he presses ONE arrow, a day at a time,
 *                                            until `upto`; after his k-th press Zéro says `say[k]` (if any)
 * Every `do` takes `instant: true` (no animation, at once). Unknown names resolve quietly. `settle(act, args)` leaves
 * the scene as his finished gesture left it. The search's sandbox (`voiced.search.sandbox`: { days, title, done })
 * lets him watch ONE lily grow for `days` days (1, 2, 4, 8 cells), with no day number: enough to see the doubling,
 * nothing about which day is which.
 */
import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import './pond.css';

export const SIDE = 8;
export const CELLS = SIDE * SIDE;
/** How many days before the end the pond holds exactly one cell (64 = 2⁶). */
export const ONE_CELL = 6;
const CELL = 34;
const GX = 20;
const GY = 62;

const realSleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** The numbers of the scene, read from its settings. */
export function pondNumbers(props = {}) {
  const d = Math.max(ONE_CELL + 2, Math.round(Number(props.d ?? 20)) || 20);
  return { d, rows: Math.ceil(d / 7) };
}

/** The share of the pond covered on `day` (1 on day d, halved for each day before). */
export const coverOf = (day, d) => 2 ** (day - d);

/** « 32 768 » — a denominator written the French way (no-break thin space every three digits). */
export const grouped = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');

/** The fraction written under the pond, for `day`: { top, bottom, cells } (cells may be < 1). */
export function fractionOf(day, d) {
  const k = d - day;
  return { top: '1', bottom: grouped(2 ** k), cells: CELLS * coverOf(day, d) };
}

/** The rectangle of whole cells covered (from the top-left corner): halves cleanly, 8×8 → 4×8 → 4×4 → 2×4 … */
export function coveredRect(cells) {
  if (cells < 1) return { w: 0, h: 0 };
  const j = Math.round(Math.log2(Math.min(CELLS, cells)));
  return { w: 2 ** Math.floor(j / 2), h: 2 ** Math.ceil(j / 2) };
}

/**
 * The scene's truth, with no React: what is drawn (`view()`), the actions and the acts. `onChange(view)` is told each
 * change. Exported for the tests.
 */
export function createPond({ props, onChange = () => {}, fx = () => {}, sleep = realSleep }) {
  const k = pondNumbers(props);
  const { d } = k;
  const start = d - ONE_CELL;
  const s = { day: start, sandbox: true, rel: 0, seen: [], marks: {}, data: 0, mode: null, dir: null, upto: 0, steps: 0, picked: null, busy: false, hop: 0, gen: 0, pickGen: 0 };
  let onDone = null;
  let onTouch = null;
  let walkArgs = null;
  let walkCtx = null;
  const clampDay = (n) => Math.min(d, Math.max(1, Math.round(Number(n)) || 1));
  const view = () => ({ ...s, seen: [...s.seen], marks: { ...s.marks }, ...fractionOf(s.day, d), cover: coverOf(s.day, d) });
  const emit = () => onChange(view());
  const pause = (ms, instant) => (instant ? Promise.resolve() : sleep(ms));
  const see = (day) => {
    if (!s.sandbox && !s.seen.includes(day)) s.seen = [...s.seen, day];
  };

  function set(day, { sandbox = false } = {}) {
    s.gen += 1;
    s.sandbox = Boolean(sandbox);
    s.day = sandbox ? start : clampDay(day);
    s.rel = 0;
    s.seen = [];
    s.busy = false;
    see(s.day);
  }

  /** One day passes (+1) or comes back (−1). */
  async function step(by, { instant = false, ms = 560 } = {}) {
    const to = s.day + by;
    if (to < 1 || to > d) return;
    s.day = to;
    if (s.sandbox) s.rel += by;
    see(to);
    s.hop += 1;
    emit();
    if (!instant) fx(by > 0 ? 'up' : 'down');
    await pause(ms, instant);
  }

  async function travel(to, { instant = false } = {}) {
    const target = clampDay(to);
    if (instant) {
      s.gen += 1;
      s.day = target;
      see(target);
      emit();
      return;
    }
    s.gen += 1;
    const { gen } = s;
    const n = Math.abs(target - s.day);
    const ms = Math.max(90, Math.min(480, Math.round(2600 / Math.max(1, n))));
    while (s.day !== target && gen === s.gen) await step(target > s.day ? 1 : -1, { ms });
  }

  const actions = {
    reset: ({ day = d, sandbox = false } = {}) => {
      set(day, { sandbox });
      emit();
      return Promise.resolve();
    },
    grow: ({ instant = false } = {}) => step(1, { instant }),
    shrink: ({ instant = false } = {}) => step(-1, { instant }),
    to: ({ day, instant = false } = {}) => {
      if (s.sandbox) set(s.day);
      return travel(day ?? d, { instant });
    },
    mark: ({ what, on } = {}) => {
      s.marks = { ...s.marks, [what]: Boolean(on) };
      emit();
      return Promise.resolve();
    },
    data: ({ n } = {}) => {
      s.data = Number(n) || 0;
      emit();
      return Promise.resolve();
    },
  };

  /** He touches a day of the calendar (the act `goto`). */
  function touch(day) {
    if (s.mode !== 'goto') return;
    onTouch?.(clampDay(day));
  }

  /** He presses an arrow (the act `walk`): only the arrow asked moves time. */
  async function press(dir) {
    if (s.mode !== 'walk' || s.busy || dir !== s.dir) return;
    s.busy = true;
    emit();
    walkCtx?.hush?.(); // his press cuts what was said about the last one
    await step(dir === 'back' ? -1 : 1);
    s.steps += 1;
    s.busy = false;
    const line = walkArgs?.say?.[String(s.steps)];
    const said = line ? walkCtx?.say?.(line, 'good') : null;
    if (s.day === s.upto) {
      s.mode = null;
      emit();
      const done = onDone;
      onDone = null;
      await said;
      done?.();
    } else emit();
  }

  const acts = {
    goto: (args = {}, ctx = {}) =>
      new Promise((resolve) => {
        const answer = clampDay(args.day);
        if (s.sandbox) set(d);
        s.mode = 'goto';
        s.picked = null;
        ctx.zone?.({ kind: 'label', text: 'Touche un jour sur le calendrier, à gauche.' });
        emit();
        onTouch = async (day) => {
          const mine = (s.pickGen += 1);
          ctx.hush?.();
          s.picked = day;
          fx('tap');
          await travel(day);
          if (mine !== s.pickGen) return; // he touched another day meanwhile
          const right = day === answer;
          const said = ctx.say?.(right ? args.right : args.wrong, right ? 'good' : 'bad');
          if (!right) return;
          s.mode = null;
          onTouch = null;
          emit();
          await said;
          if (mine === s.pickGen) resolve();
        };
      }),
    walk: (args = {}, ctx = {}) => {
      if (s.sandbox) set(d);
      const upto = clampDay(args.upto);
      const dir = args.dir === 'on' ? 'on' : 'back';
      if (s.day === upto || (dir === 'back' ? s.day < upto : s.day > upto)) return Promise.resolve();
      return new Promise((resolve) => {
        Object.assign(s, { mode: 'walk', dir, upto, steps: 0 });
        walkArgs = args;
        walkCtx = ctx;
        onDone = resolve;
        ctx.zone?.({ kind: 'label', text: dir === 'back' ? 'Appuie sur « un jour plus tôt », sous le calendrier.' : 'Appuie sur « un jour plus tard », sous le calendrier.' });
        emit();
      });
    },
  };

  const quiet = () => {
    s.mode = null;
    s.dir = null;
    onDone = onTouch = null;
    walkArgs = walkCtx = null;
  };

  return {
    numbers: k,
    view,
    touch,
    press,
    do: (name, args = {}) => (actions[name] ? Promise.resolve(actions[name](args ?? {})) : Promise.resolve()),
    act: (name, args, ctx) => (acts[name] ? acts[name](args ?? {}, ctx ?? {}) : Promise.resolve()),
    settle: (name, args = {}) => {
      quiet();
      if (name === 'goto') {
        if (s.sandbox) set(d);
        s.picked = clampDay(args.day);
        s.day = s.picked;
        see(s.day);
      }
      if (name === 'walk') {
        if (s.sandbox) set(d);
        const upto = clampDay(args.upto);
        const by = args.dir === 'on' ? 1 : -1;
        while (s.day !== upto && s.day + by >= 1 && s.day + by <= d) {
          s.day += by;
          see(s.day);
        }
      }
      emit();
      return Promise.resolve();
    },
    stop: () => {
      quiet();
      s.marks = {};
      s.data = 0;
      s.picked = null;
      set(start, { sandbox: true });
      emit();
      return Promise.resolve();
    },
    /** The sandbox's « ☀ Un jour passe »: one day, up to `max` days from one lily. Resolves true on the last one. */
    more: async (max) => {
      if (s.busy || s.mode) return false;
      if (!s.sandbox) set(start, { sandbox: true });
      if (s.rel >= max) return false;
      s.busy = true;
      emit();
      await step(1, { ms: 700 });
      s.busy = false;
      emit();
      return s.rel >= max;
    },
    dispose: () => {
      s.gen += 1;
      quiet();
    },
  };
}

const plural = (n, one, many) => `${n} ${n > 1 ? many : one}`;

/** A water lily seen from above, centred at (x, y), radius r: a round leaf with its notch. */
function Lily({ x, y, r, flower = false, className }) {
  const a = 0.42;
  const notch = `M${x} ${y}L${x + r * Math.cos(-a)} ${y + r * Math.sin(-a)}A${r} ${r} 0 1 1 ${x + r * Math.cos(a)} ${y + r * Math.sin(a)}Z`;
  return (
    <g className={className}>
      <path d={notch} fill="#7fd39b" stroke="#2f9e5f" strokeWidth={Math.max(1, r / 9)} strokeLinejoin="round" />
      {r > 8 && <path d={`M${x} ${y}l${-r * 0.55} ${-r * 0.2}M${x} ${y}l${-r * 0.4} ${r * 0.45}`} stroke="#2f9e5f" strokeWidth={Math.max(1, r / 14)} fill="none" />}
      {flower && r > 8 && <circle cx={x - r * 0.25} cy={y - r * 0.05} r={r * 0.24} fill="#ffd9e8" stroke="#e86fa3" strokeWidth="1.6" />}
    </g>
  );
}

export const Scene = forwardRef(function PondScene({ props, sandbox, say, hush, fx }, ref) {
  const fxRef = useRef(fx);
  fxRef.current = fx;
  const [v, setV] = useState(null);
  const [engine] = useState(() => createPond({ props, onChange: (x) => setV(x), fx: (n) => fxRef.current?.(n) }));
  useEffect(() => () => engine.dispose(), [engine]);
  useImperativeHandle(ref, () => ({ do: engine.do, act: engine.act, settle: engine.settle, stop: engine.stop }), [engine]);

  const view = v ?? engine.view();
  const { d } = engine.numbers;
  const cells = view.cells;
  const rect = coveredRect(cells);
  const loupe = cells < 1;
  const days = Array.from({ length: d }, (_, i) => i + 1);

  // ── the sandbox: one lily, a few days ──
  const max = Number(sandbox?.days ?? 0);
  const [busy, setBusy] = useState(false);
  const played = view.sandbox && view.rel >= max;
  const more = async () => {
    if (busy) return;
    hush?.();
    setBusy(true);
    const last = await engine.more(max);
    setBusy(false);
    if (last && sandbox?.done) say?.(sandbox.done);
  };

  const dayChip = view.sandbox ? (view.rel === 0 ? 'Un matin' : `+ ${plural(view.rel, 'jour', 'jours')}`) : `Jour ${view.day}`;
  const cls = ['tlp-pd-box', view.marks.pond && 'is-pond', view.marks.data && 'is-data', view.marks.calendar && 'is-cal', view.marks.fraction && 'is-frac', view.sandbox && 'is-sandbox'].filter(Boolean).join(' ');

  // the lilies: one per covered cell (whole cells only; less than a cell lives in the magnifier)
  const pads = [];
  for (let r = 0; r < rect.h; r += 1) for (let c = 0; c < rect.w; c += 1) pads.push([r, c]);
  // the magnifier: one cell enlarged (side 96); the leaf's area is the share of that cell covered
  const L = { x: 214, y: 250, r: 58 };
  const leafR = loupe ? Math.sqrt((Math.max(cells, 0) * 96 * 96) / Math.PI) : 0;

  return (
    <>
      <div className="tlp-pd-sky" />
      <div className={cls} data-tl-scene="pond" data-tl-day={view.sandbox ? '' : view.day} data-tl-cells={cells >= 1 ? cells : 0} data-tl-mode={view.mode ?? ''} data-tl-rel={view.sandbox ? view.rel : ''}>
        <svg viewBox="0 0 396 420" aria-hidden="true">
          <rect x="12" y="10" width="200" height="34" rx="12" fill="#fff" stroke="#16203d" strokeWidth="3" />
          <text x="112" y="33" textAnchor="middle" fontSize="15" fontWeight="700" fill="#16203d" letterSpacing="1.5">L’ÉTANG DU PARC</text>
          <g key={`chip${view.hop}`} className="tlp-pd-chip">
            <rect x="222" y="10" width="162" height="34" rx="17" fill="#ffd25e" stroke="#16203d" strokeWidth="3" />
            <text x="303" y="33" textAnchor="middle" fontSize="17" fontWeight="700" fill="#16203d" data-tl-daychip>{dayChip}</text>
          </g>
          {/* the pond: water, its bank, the grid of 64 cells */}
          <rect className="tlp-pd-bank" x={GX - 10} y={GY - 10} width={SIDE * CELL + 20} height={SIDE * CELL + 20} rx="30" fill="#e3f3d9" stroke="#3b6cf6" strokeWidth="3" />
          <rect x={GX} y={GY} width={SIDE * CELL} height={SIDE * CELL} rx="16" fill="#cfe9f4" />
          <g stroke="#a9cfe4" strokeWidth="1.2">
            {Array.from({ length: SIDE - 1 }, (_, i) => (
              <g key={i}>
                <line x1={GX + (i + 1) * CELL} y1={GY + 4} x2={GX + (i + 1) * CELL} y2={GY + SIDE * CELL - 4} />
                <line x1={GX + 4} y1={GY + (i + 1) * CELL} x2={GX + SIDE * CELL - 4} y2={GY + (i + 1) * CELL} />
              </g>
            ))}
          </g>
          <path d={`M${GX + 150} ${GY + 120}q14-6 28 0M${GX + 60} ${GY + 220}q12-5 24 0M${GX + 200} ${GY + 40}q10-4 20 0`} stroke="#fff" strokeWidth="2.5" fill="none" opacity=".7" strokeLinecap="round" />
          <g data-tl-lilies={pads.length}>
            {pads.map(([r, c]) => (
              <Lily key={`${r}-${c}`} className="tlp-pd-pad" x={GX + c * CELL + CELL / 2} y={GY + r * CELL + CELL / 2} r={CELL * 0.44} flower={(r * 3 + c * 5) % 7 === 0} />
            ))}
          </g>
          {loupe && (
            <g className="tlp-pd-loupe" data-tl-loupe>
              <line x1={GX + CELL} y1={GY + CELL} x2={L.x - L.r * 0.7} y2={L.y - L.r * 0.7} stroke="#3b6cf6" strokeWidth="2.5" strokeDasharray="5 5" />
              <rect x={GX + 1} y={GY + 1} width={CELL - 2} height={CELL - 2} rx="4" fill="none" stroke="#3b6cf6" strokeWidth="3" />
              <circle cx={L.x} cy={L.y} r={L.r + 8} fill="#fff" stroke="#3b6cf6" strokeWidth="5" />
              <path d={`M${L.x + L.r * 0.72} ${L.y + L.r * 0.72}l22 22`} stroke="#3b6cf6" strokeWidth="10" strokeLinecap="round" />
              <clipPath id="tlp-pd-lens"><circle cx={L.x} cy={L.y} r={L.r} /></clipPath>
              <g clipPath="url(#tlp-pd-lens)">
                <rect x={L.x - 48} y={L.y - 48} width="96" height="96" fill="#cfe9f4" stroke="#a9cfe4" strokeWidth="2" />
                {leafR >= 1.4 ? <Lily x={L.x - 48 + Math.max(leafR, 3)} y={L.y - 48 + Math.max(leafR, 3)} r={leafR} /> : <circle cx={L.x - 44} cy={L.y - 44} r="1.6" fill="#2f9e5f" />}
              </g>
              <text x={L.x} y={L.y + L.r + 28} textAnchor="middle" fontSize="12.5" fontWeight="700" fill="#2a50c8">une case, à la loupe</text>
            </g>
          )}
          {/* the givens, on the right of the pond */}
          {view.data >= 1 && (
            <g className="tlp-pd-cap" data-tl-data="1">
              <rect className="brd" x="310" y="62" width="78" height="64" rx="14" fill="#fff" stroke="#2f9e5f" strokeWidth="3" />
              <text x="349" y="92" textAnchor="middle" fontSize="22" fontWeight="700" fill="#16203d">× 2</text>
              <text x="349" y="112" textAnchor="middle" fontSize="12" fontWeight="700" fill="#5c6689">chaque jour</text>
            </g>
          )}
          {view.data >= 2 && (
            <g className="tlp-pd-cap" data-tl-data="2">
              <rect className="brd" x="310" y="138" width="78" height="64" rx="14" fill="#fff" stroke="#3b6cf6" strokeWidth="3" />
              <text x="349" y="164" textAnchor="middle" fontSize="16" fontWeight="700" fill="#16203d">Jour {d}</text>
              <text x="349" y="184" textAnchor="middle" fontSize="12" fontWeight="700" fill="#5c6689">tout couvert</text>
            </g>
          )}
          {/* the fraction, written live */}
          <g className="tlp-pd-frac" data-tl-fraction={view.sandbox ? '' : `${view.top}/${view.bottom.replace(/ /g, '')}`}>
            <rect className="brd" x="12" y="352" width="372" height="60" rx="16" fill="#fff" stroke="#3b6cf6" strokeWidth="3" />
            {view.sandbox ? (
              <text x="198" y="390" textAnchor="middle" fontSize="20" fontWeight="700" fill="#16203d">{plural(Math.round(cells), 'case couverte', 'cases couvertes')}</text>
            ) : (
              <>
                <text x="28" y="378" fontSize="13" fontWeight="700" fill="#5c6689">COUVERT</text>
                <text x="28" y="398" fontSize="13" fontWeight="700" fill="#5c6689">{cells >= 1 ? `${plural(cells, 'case', 'cases')} sur ${CELLS}` : 'moins d’une case'}</text>
                <g key={`f${view.day}`} className="tlp-pd-num">
                  <text x="290" y="374" textAnchor="middle" fontSize="20" fontWeight="700" fill="#16203d">{view.top}</text>
                  <line x1={290 - Math.max(18, view.bottom.length * 7.5)} y1="381" x2={290 + Math.max(18, view.bottom.length * 7.5)} y2="381" stroke="#16203d" strokeWidth="2.5" />
                  <text x="290" y="402" textAnchor="middle" fontSize="20" fontWeight="700" fill="#16203d">{view.bottom}</text>
                </g>
                <text x="372" y="390" textAnchor="end" fontSize="13" fontWeight="700" fill="#5c6689">de l’étang</text>
              </>
            )}
          </g>
        </svg>

        {/* the calendar of the month: day 1 to day d; hidden while the days are not counted */}
        <div className="tlp-pd-cal" data-tl-calendar>
          <div className="tlp-pd-calh">{view.sandbox ? 'Calendrier : les jours ne sont pas encore comptés' : 'Calendrier'}</div>
          <div className="tlp-pd-grid" style={{ gridTemplateRows: `repeat(${engine.numbers.rows}, 28px)` }}>
            {days.map((n) => {
              const c = ['tlp-pd-day', !view.sandbox && n === view.day && 'on', !view.sandbox && view.seen.includes(n) && 'seen', n === d && view.data >= 2 && 'full', view.picked === n && 'picked'].filter(Boolean).join(' ');
              return (
                <button key={n} type="button" className={c} data-tl-cal-day={n} disabled={view.mode !== 'goto'} onClick={() => engine.touch(n)}>
                  {view.sandbox ? '·' : n}
                </button>
              );
            })}
          </div>
        </div>
        <div className="tlp-pd-arrows">
          <button type="button" className={`tlp-pd-arrow${view.mode === 'walk' && view.dir === 'back' ? ' go' : ''}`} data-tl-earlier disabled={!(view.mode === 'walk' && view.dir === 'back') || view.busy} onClick={() => engine.press('back')}>◀ un jour plus tôt</button>
          <button type="button" className={`tlp-pd-arrow${view.mode === 'walk' && view.dir === 'on' ? ' go' : ''}`} data-tl-later disabled={!(view.mode === 'walk' && view.dir === 'on') || view.busy} onClick={() => engine.press('on')}>un jour plus tard ▶</button>
        </div>
      </div>
      {sandbox && (
        <div className="tlp-card tlp-play tlp-pop" style={{ left: 430, top: 566, zIndex: 3 }} data-tl-sandbox>
          <h3>{sandbox.title}</h3>
          <div className="row">
            <button type="button" className="tlp-btn" data-tl-more disabled={busy || played || Boolean(view.mode)} onClick={more}>☀ Un jour passe</button>
            <button type="button" className="tlp-btn" title="Recommencer" aria-label="Recommencer" disabled={busy} onClick={() => { hush?.(); fx?.('tap'); engine.do('reset', { sandbox: true }); }}>↺</button>
          </div>
          <p>{played ? `${plural(max, 'jour passé', 'jours passés')}. La suite se trouve en réfléchissant.` : 'Regarde ce que devient la surface couverte.'}</p>
        </div>
      )}
    </>
  );
});
