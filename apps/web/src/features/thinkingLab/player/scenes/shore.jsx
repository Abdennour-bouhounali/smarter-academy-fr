/**
 * THE SCENE FAMILY « shore » (THINKING_LAB.md « Voiced challenges ») — animals standing on the shore of a pond, in
 * rows, each a CRANE (2 legs) or a TURTLE (4 legs), or still HIDDEN in the reeds (only its head shows). Above them the
 * heads' chip and a gauge of legs: the live count of the shore beside the target `legs` (too low · exact · too high).
 * His hand touches an animal to change it into the other kind, and « +2 pattes » flies up from it. The tsurukamezan of
 * Japanese schools: suppose everything is the same, then correct one by one.
 * Settings (`voiced.scene.props`): heads (n animals), legs (the legs counted in the story, the gauge's target).
 *
 *   do('reset', { fill = 'hidden' | 'cranes' | 'mix', turtles = 0, gauge = false })   at once (no animation)
 *   do('reveal', { turtles })        the hidden animals come out one by one: `turtles` of them turtles, spread out
 *   do('cranes')                     every animal becomes a crane, one by one (−2 legs for each turtle); gauge on
 *   do('convert', { to })            cranes become turtles one by one (+2 pattes each) until there are `to` turtles
 *                                    (turtles go back to cranes when `to` is below their number); gauge on
 *   do('count')                      the tally: animal after animal, heads and legs added (« +2 », « +4 »); gauge on
 *   do('gauge', { on })              the live count of legs shown or « ? »
 *   do('data', { n })                the givens shown: 1 the heads' chip, 2 the legend (2 legs / 4 legs), 3 the gauge's target
 *   do('mark', { what: 'heads' | 'legs' | 'legend' | 'gauge', on })   that thing pulses
 *   act('cranes')                    HE presses « Tout en grues » on the shore; resolves once they all are cranes
 *   act('change', { times = 1, turtle? })   HE touches cranes (`times` of them) and each becomes a turtle; a touch on
 *                                    a turtle says the line `turtle` (if given) and changes nothing
 *   act('count')                     HE presses « Compter têtes et pattes »; resolves when the tally is over
 * Every `do` takes `instant: true`. Unknown names resolve quietly. `settle(act, args)` leaves the scene as his finished
 * gesture left it. The search's sandbox (`voiced.search.sandbox`: { title, done }) is a SMALL shore of 3 animals in
 * its own card, which he changes freely (crane ↔ turtle) while its legs are counted; `done` is said after his third
 * touch. It never shows the big shore's mix: the big shore stays hidden in its reeds during the search.
 */
import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import './shore.css';

const BOX_W = 396;
const SHORE_TOP = 214;
const SHORE_BOTTOM = 528;
const realSleep = (ms) => new Promise((r) => setTimeout(r, ms));

export const LEGS = { c: 2, t: 4 };
/** The legs of a list of kinds ('c' | 't' | null for hidden, which counts nothing). */
export const legsOf = (kinds) => kinds.reduce((s, k) => s + (LEGS[k] ?? 0), 0);

/** `turtles` turtles spread among `n` places (the same pattern every time: the scene never draws at random). */
export function spread(n, turtles) {
  const t = Math.max(0, Math.min(n, Math.round(turtles)));
  return Array.from({ length: n }, (_, i) => (Math.floor(((i + 1) * t) / n) > Math.floor((i * t) / n) ? 't' : 'c'));
}

/** The numbers of the scene, read from its settings, and where each animal stands. */
export function shoreNumbers(props = {}) {
  const n = Math.max(1, Math.round(Number(props.heads ?? 18)));
  const legs = Math.round(Number(props.legs ?? 52));
  const rows = n <= 6 ? 1 : n <= 12 ? 2 : n <= 18 ? 3 : 4;
  const cols = Math.ceil(n / rows);
  const rowH = (SHORE_BOTTOM - SHORE_TOP) / rows;
  const cellW = (BOX_W - 24) / cols;
  const spots = Array.from({ length: n }, (_, i) => {
    const r = Math.floor(i / cols);
    const inRow = r === rows - 1 ? n - cols * (rows - 1) : cols;
    const c = i % cols;
    const x0 = 12 + (BOX_W - 24 - inRow * cellW) / 2;
    return { x: x0 + cellW * (c + 0.5), y: SHORE_TOP + rowH * (r + 1) - 12 };
  });
  const scale = Math.min(1, cellW / 66, rowH / 96);
  return { n, legs, max: 4 * n, rows, cols, spots, scale };
}

/**
 * The scene's truth, with no React: what is drawn (`view()`), the actions and the acts. `onChange(view)` is told each
 * change. Exported for the tests.
 */
export function createShore({ props, onChange = () => {}, fx = () => {}, sleep = realSleep }) {
  const k = shoreNumbers(props);
  const s = { kinds: Array(k.n).fill(null), gauge: false, counting: null, data: 0, marks: {}, fly: null, flyId: 0, mode: null, busy: false, gen: 0, left: 0 };
  let onDone = null;
  let touchArgs = null;
  let touchCtx = null;

  const view = () => {
    const legs = legsOf(s.kinds);
    const shown = s.counting !== null ? legsOf(s.kinds.slice(0, s.counting)) : s.gauge ? legs : null;
    return {
      ...s,
      kinds: s.kinds.slice(),
      marks: { ...s.marks },
      legs,
      shown,
      heads: s.counting !== null ? s.counting : k.n,
      turtles: s.kinds.filter((x) => x === 't').length,
      cranes: s.kinds.filter((x) => x === 'c').length,
      hidden: s.kinds.filter((x) => x === null).length,
      verdict: shown === null || s.counting !== null ? 'off' : shown < k.legs ? 'low' : shown > k.legs ? 'high' : 'ok',
    };
  };
  const emit = () => onChange(view());
  const pause = (ms, instant) => (instant ? Promise.resolve() : sleep(ms));
  const fly = (i, text, instant) => {
    if (instant) return;
    s.flyId += 1;
    s.fly = { id: s.flyId, i, text };
  };

  function fill({ fill: how = 'hidden', turtles = 0, gauge = false } = {}) {
    s.gen += 1;
    s.kinds = how === 'cranes' ? Array(k.n).fill('c') : how === 'mix' ? spread(k.n, Number(turtles) || 0) : Array(k.n).fill(null);
    s.gauge = Boolean(gauge);
    s.counting = null;
    s.fly = null;
    s.busy = false;
  }

  /** Which animals become turtles to reach `to`: the cranes of the spread pattern first, then from the left. */
  function toTurn(to) {
    const want = to - s.kinds.filter((x) => x === 't').length;
    if (want <= 0) return [];
    const pattern = spread(k.n, to);
    const first = s.kinds.map((x, i) => i).filter((i) => s.kinds[i] === 'c' && pattern[i] === 't');
    const rest = s.kinds.map((x, i) => i).filter((i) => s.kinds[i] === 'c' && pattern[i] !== 't');
    return [...first, ...rest].slice(0, want);
  }

  const actions = {
    reset: (args = {}) => {
      fill(args);
      emit();
    },
    reveal: async ({ turtles = 0, instant = false } = {}) => {
      s.gen += 1;
      const { gen } = s;
      const target = spread(k.n, Number(turtles) || 0);
      for (let i = 0; i < k.n; i += 1) {
        if (gen !== s.gen) return;
        if (s.kinds[i] !== null) continue;
        s.kinds[i] = target[i];
        emit();
        if (!instant) fx('tap');
        await pause(130, instant);
      }
      emit();
    },
    cranes: async ({ instant = false } = {}) => {
      s.gen += 1;
      const { gen } = s;
      s.gauge = true;
      s.counting = null;
      for (let i = 0; i < k.n; i += 1) {
        if (gen !== s.gen) return;
        if (s.kinds[i] === 'c') continue;
        const was = s.kinds[i];
        s.kinds[i] = 'c';
        if (was === 't') fly(i, '−2', instant);
        emit();
        if (!instant) fx(was === 't' ? 'down' : 'tap');
        await pause(160, instant);
      }
      emit();
    },
    convert: async ({ to = 0, instant = false } = {}) => {
      s.gen += 1;
      const { gen } = s;
      s.gauge = true;
      s.counting = null;
      const goal = Math.max(0, Math.min(k.n, Number(to) || 0));
      for (const i of toTurn(goal)) {
        if (gen !== s.gen) return;
        s.kinds[i] = 't';
        fly(i, '+2 pattes', instant);
        emit();
        if (!instant) fx('up');
        await pause(430, instant);
      }
      for (let i = k.n - 1; i >= 0 && s.kinds.filter((x) => x === 't').length > goal; i -= 1) {
        if (gen !== s.gen) return;
        if (s.kinds[i] !== 't') continue;
        s.kinds[i] = 'c';
        fly(i, '−2', instant);
        emit();
        if (!instant) fx('down');
        await pause(300, instant);
      }
      emit();
    },
    count: async ({ instant = false } = {}) => {
      s.gen += 1;
      const { gen } = s;
      if (!instant) {
        for (let i = 0; i <= k.n; i += 1) {
          if (gen !== s.gen) return;
          s.counting = i;
          if (i > 0) fly(i - 1, `+${LEGS[s.kinds[i - 1]] ?? 0}`, false);
          emit();
          if (i > 0) fx('tap');
          await sleep(170);
        }
      }
      s.counting = null;
      s.gauge = true;
      emit();
      if (!instant && legsOf(s.kinds) === k.legs) fx('win');
    },
    gauge: ({ on } = {}) => {
      s.gauge = Boolean(on);
      emit();
    },
    data: ({ n } = {}) => {
      s.data = Number(n) || 0;
      emit();
    },
    mark: ({ what, on } = {}) => {
      s.marks = { ...s.marks, [what]: Boolean(on) };
      emit();
    },
  };

  const finish = () => {
    s.mode = null;
    touchArgs = touchCtx = null;
    emit();
    const done = onDone;
    onDone = null;
    done?.();
  };

  /** He presses the shore's button (acts `cranes` and `count`). */
  async function press() {
    if (s.busy || (s.mode !== 'cranes' && s.mode !== 'count')) return;
    const what = s.mode;
    s.busy = true;
    emit();
    fx('tap');
    await actions[what]({});
    s.busy = false;
    finish();
  }

  /** He touches the animal `i` (act `change`). */
  function touch(i) {
    if (s.mode !== 'change' || s.busy) return;
    const kind = s.kinds[i];
    if (kind !== 'c') {
      if (kind === 't' && touchArgs?.turtle) {
        touchCtx?.hush?.();
        touchCtx?.say?.(touchArgs.turtle, 'bad');
      }
      return;
    }
    touchCtx?.hush?.();
    s.kinds[i] = 't';
    s.gauge = true;
    fly(i, '+2 pattes', false);
    fx('up');
    s.left -= 1;
    if (s.left <= 0) finish();
    else emit();
  }

  const acts = {
    cranes: (_args = {}, ctx = {}) =>
      new Promise((resolve) => {
        s.mode = 'cranes';
        onDone = resolve;
        ctx.zone?.({ kind: 'label', text: 'Appuie sur « Tout en grues », au-dessus du rivage.' });
        emit();
      }),
    count: (_args = {}, ctx = {}) =>
      new Promise((resolve) => {
        s.mode = 'count';
        onDone = resolve;
        ctx.zone?.({ kind: 'label', text: 'Appuie sur « Compter têtes et pattes », au-dessus du rivage.' });
        emit();
      }),
    change: (args = {}, ctx = {}) => {
      s.left = Math.max(1, Number(args.times) || 1);
      if (!s.kinds.includes('c')) return Promise.resolve();
      return new Promise((resolve) => {
        s.mode = 'change';
        touchArgs = args;
        touchCtx = ctx;
        onDone = resolve;
        ctx.zone?.({ kind: 'label', text: 'Touche une grue, sur le rivage, pour la changer en tortue.' });
        emit();
      });
    },
  };

  return {
    numbers: k,
    view,
    press,
    touch,
    do: (name, args = {}) => (actions[name] ? Promise.resolve(actions[name](args ?? {})).then(() => undefined) : Promise.resolve()),
    act: (name, args, ctx) => (acts[name] ? acts[name](args ?? {}, ctx ?? {}) : Promise.resolve()),
    settle: async (name, args = {}) => {
      s.mode = null;
      onDone = null;
      touchArgs = touchCtx = null;
      if (name === 'cranes') await actions.cranes({ instant: true });
      if (name === 'count') await actions.count({ instant: true });
      if (name === 'change') {
        const times = Math.max(1, Number(args.times) || 1);
        await actions.convert({ to: s.kinds.filter((x) => x === 't').length + times, instant: true });
      }
      emit();
    },
    stop: () => {
      s.mode = null;
      onDone = null;
      touchArgs = touchCtx = null;
      s.marks = {};
      fill({ fill: 'hidden' });
      emit();
      return Promise.resolve();
    },
    dispose: () => {
      s.gen += 1;
      onDone = null;
      touchArgs = touchCtx = null;
    },
  };
}

/** One animal, its feet at (0, 0): a crane, a turtle, or the reeds that hide one (only a head shows). */
export function Animal({ kind }) {
  if (kind === 'c') {
    return (
      <g className="tlp-so-crane">
        <path d="M-5 0l2-28M5 0l-2-28" stroke="#3b6cf6" strokeWidth="2.6" strokeLinecap="round" />
        <path d="M-9 0h6M3 0h6" stroke="#3b6cf6" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M-22 -38q8-14 24-12q14 2 14 10q-4 10-20 10q-12 0-18-8z" fill="#fff" stroke="#3b6cf6" strokeWidth="2.6" strokeLinejoin="round" />
        <path d="M-22 -38q-6 2-8 8q8 0 12-4z" fill="#cdd8ff" stroke="#3b6cf6" strokeWidth="2" strokeLinejoin="round" />
        <path d="M12 -42q4-14 2-30" stroke="#3b6cf6" strokeWidth="3" fill="none" strokeLinecap="round" />
        <path d="M12 -42q4-14 2-30" stroke="#fff" strokeWidth="1.2" fill="none" strokeLinecap="round" />
        <circle cx="14" cy="-74" r="6" fill="#fff" stroke="#3b6cf6" strokeWidth="2.4" />
        <circle cx="14" cy="-79" r="2.6" fill="#e86fa3" />
        <path d="M19 -74l12 2-12 2z" fill="#ffd25e" stroke="#3b6cf6" strokeWidth="1.6" strokeLinejoin="round" />
        <circle cx="15.5" cy="-75" r="1.3" fill="#16203d" />
      </g>
    );
  }
  if (kind === 't') {
    return (
      <g className="tlp-so-turtle">
        {[-17, -8, 6, 15].map((x) => (
          <path key={x} d={`M${x} -9v9`} stroke="#3b6cf6" strokeWidth="5.5" strokeLinecap="round" />
        ))}
        {[-17, -8, 6, 15].map((x) => (
          <path key={`f${x}`} d={`M${x} -9v9`} stroke="#d9f3e4" strokeWidth="2.2" strokeLinecap="round" />
        ))}
        <circle cx="27" cy="-14" r="6.5" fill="#d9f3e4" stroke="#3b6cf6" strokeWidth="2.4" />
        <circle cx="29" cy="-15.5" r="1.3" fill="#16203d" />
        <path d="M-25 -8q2-26 25-26q23 0 25 26z" fill="#bfe6cf" stroke="#3b6cf6" strokeWidth="2.6" strokeLinejoin="round" />
        <path d="M-12 -8l4-12h16l4 12M-8 -20l8-8 8 8" stroke="#3b6cf6" strokeWidth="1.6" fill="none" opacity=".55" />
      </g>
    );
  }
  return (
    <g className="tlp-so-reeds">
      <circle cx="0" cy="-58" r="7" fill="#fff6e8" stroke="#3b6cf6" strokeWidth="2.2" />
      <circle cx="-2.4" cy="-59" r="1.2" fill="#16203d" />
      <circle cx="2.4" cy="-59" r="1.2" fill="#16203d" />
      {[-18, -11, -4, 3, 10, 17].map((x, j) => (
        <path key={x} d={`M${x} 0q${j % 2 ? 3 : -3} -26 ${j % 2 ? -1 : 1} -${44 + (j % 3) * 6}`} stroke="#7cc79a" strokeWidth="4.5" fill="none" strokeLinecap="round" />
      ))}
      <path d="M-22 0h44" stroke="#7cc79a" strokeWidth="5" strokeLinecap="round" />
    </g>
  );
}

const GX = 22;
const GW = 352;

/** The sandbox: a small shore of three animals he changes freely, with their legs counted. */
function Sandbox({ sandbox, say, hush, fx }) {
  const [kinds, setKinds] = useState(['c', 'c', 'c']);
  const [fl, setFl] = useState(null);
  const touches = useRef(0);
  const flip = (i) => {
    hush?.();
    const next = kinds.slice();
    next[i] = kinds[i] === 'c' ? 't' : 'c';
    setKinds(next);
    setFl({ id: (fl?.id ?? 0) + 1, i, text: next[i] === 't' ? '+2' : '−2' });
    fx?.(next[i] === 't' ? 'up' : 'down');
    touches.current += 1;
    if (touches.current === 3 && sandbox?.done) say?.(sandbox.done);
  };
  return (
    <div className="tlp-card tlp-play tlp-pop tlp-so-sand" style={{ left: 430, top: 566, zIndex: 3 }} data-tl-sandbox data-tl-legs={legsOf(kinds)}>
      <h3>{sandbox.title}</h3>
      <div className="row">
        {kinds.map((kd, i) => (
          <button key={i} type="button" className="tlp-so-mini" data-tl-mini={i} data-tl-kind={kd} aria-label={kd === 'c' ? 'Une grue : la changer' : 'Une tortue : la changer'} onClick={() => flip(i)}>
            <svg viewBox="-34 -86 68 92" aria-hidden="true">
              <Animal kind={kd} />
              {fl?.i === i && (
                <text key={fl.id} className="tlp-so-fly" x="0" y="-40" textAnchor="middle">{fl.text}</text>
              )}
            </svg>
          </button>
        ))}
        <b className="tlp-so-minicount" data-tl-minilegs>
          3 têtes · {legsOf(kinds)} pattes
        </b>
        <button type="button" className="tlp-btn" title="Recommencer" aria-label="Recommencer" onClick={() => { hush?.(); fx?.('tap'); setKinds(['c', 'c', 'c']); setFl(null); }}>↺</button>
      </div>
      <p>Touche un animal : une grue devient tortue, une tortue devient grue.</p>
    </div>
  );
}

export const Scene = forwardRef(function ShoreScene({ props, sandbox, say, hush, fx }, ref) {
  const fxRef = useRef(fx);
  fxRef.current = fx;
  const [v, setV] = useState(null);
  const [engine] = useState(() => createShore({ props, onChange: (x) => setV(x), fx: (n) => fxRef.current?.(n) }));
  useEffect(() => () => engine.dispose(), [engine]);
  useImperativeHandle(ref, () => ({ do: engine.do, act: engine.act, settle: engine.settle, stop: engine.stop }), [engine]);

  const view = v ?? engine.view();
  const { legs, max, spots, scale } = engine.numbers;
  const gx = (x) => GX + (Math.min(x, max) / max) * GW;
  const showTarget = view.data >= 3;
  const verdictText = { low: 'trop peu', ok: 'juste !', high: 'trop' }[view.verdict];

  return (
    <>
      <div className="tlp-so-sky" />
      <div className={`tlp-so-box${view.mode === 'change' ? ' is-touch' : ''}`} data-tl-scene="shore" data-tl-mode={view.mode ?? ''} data-tl-legs={view.legs} data-tl-turtles={view.turtles} data-tl-cranes={view.cranes} data-tl-hidden={view.hidden} data-tl-gauge={view.verdict}>
        <svg viewBox="0 0 396 640" aria-hidden="true">
          {/* the pond and the shore */}
          <path d="M0 196q100-14 200-4t196-6V640H0z" fill="#f3ead6" />
          <path d="M0 196q100-14 200-4t196-6" stroke="#e2d3b0" strokeWidth="3" fill="none" />
          <ellipse cx="198" cy="606" rx="236" ry="74" fill="#d6ecf6" stroke="#3b6cf6" strokeWidth="3" />
          <path d="M60 586q20-8 40 0M250 600q22-8 44 0M150 624q18-6 36 0" stroke="#9cc9e6" strokeWidth="3" fill="none" strokeLinecap="round" />
          {[22, 380].map((x) => (
            <g key={x} opacity=".8">
              <path d={`M${x} 548q-4-40 4-70M${x + 8} 548q2-34 10-52M${x - 8} 548q-6-30 -2-46`} stroke="#7cc79a" strokeWidth="4" fill="none" strokeLinecap="round" />
            </g>
          ))}
          {/* the heads' chip and the sign */}
          <rect x="14" y="12" width="150" height="34" rx="12" fill="#fff" stroke="#16203d" strokeWidth="3" />
          <text x="89" y="35" textAnchor="middle" fontSize="16" fontWeight="700" fill="#16203d" letterSpacing="2">L’ÉTANG</text>
          {view.data >= 1 && (
            <g className={`tlp-so-caps${view.marks.heads ? ' is-marked' : ''}`}>
              <rect className="out" x="214" y="12" width="168" height="34" rx="17" fill="#ffd25e" stroke="#16203d" strokeWidth="3" />
              <text x="298" y="35" textAnchor="middle" fontSize="17" fontWeight="700" fill="#16203d" data-tl-heads={view.heads}>{view.heads} têtes</text>
            </g>
          )}
          {/* the gauge of legs */}
          <g className={`tlp-so-gauge${view.marks.gauge || view.marks.legs ? ' is-marked' : ''}`}>
            <rect className="out" x="10" y="56" width="376" height="84" rx="16" fill="#fff" stroke="#3b6cf6" strokeWidth="3" />
            <text x="22" y="80" fontSize="15" fontWeight="700" fill="#16203d">Pattes</text>
            <text x="374" y="80" textAnchor="end" fontSize="20" fontWeight="700" fill="#16203d" data-tl-count>{view.shown === null ? '? pattes' : `${view.shown} pattes`}</text>
            {verdictText && (
              <text className={`tlp-so-verdict v-${view.verdict}`} x="198" y="80" textAnchor="middle" data-tl-verdict={view.verdict}>{verdictText}</text>
            )}
            <rect x={GX} y="94" width={GW} height="18" rx="9" fill="#eef2ff" stroke="#cfd7f6" strokeWidth="2" />
            {view.shown !== null && view.shown > 0 && <rect className="tlp-so-fill" x={GX} y="94" width={gx(view.shown) - GX} height="18" rx="9" fill={view.verdict === 'ok' ? '#2fbf71' : '#3b6cf6'} />}
            {showTarget && (
              <g data-tl-target={legs}>
                <path d={`M${gx(legs)} 88v30`} stroke="#e86fa3" strokeWidth="4" strokeLinecap="round" />
                <rect x={gx(legs) - 24} y="116" width="48" height="20" rx="10" fill="#ffd9e8" stroke="#e86fa3" strokeWidth="2" />
                <text x={gx(legs)} y="131" textAnchor="middle" fontSize="14" fontWeight="700" fill="#b8386f">{legs}</text>
              </g>
            )}
          </g>
          {/* the animals */}
          {spots.map((p, i) => {
            const kind = view.kinds[i];
            const counted = view.counting !== null && i < view.counting;
            const cls = ['tlp-so-animal', counted && 'is-counted', view.mode === 'change' && kind === 'c' && 'is-touchable'].filter(Boolean).join(' ');
            return (
              <g key={i} className={cls} data-tl-animal={i} data-tl-kind={kind ?? 'hidden'} transform={`translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})`} onClick={() => engine.touch(i)}>
                <ellipse cx="0" cy="1" rx={26 * scale} ry="5" fill="#e2d3b0" />
                <g key={kind ?? 'h'} className="tlp-so-pop">
                  <g transform={`scale(${scale.toFixed(3)})`}>
                    <Animal kind={kind} />
                  </g>
                </g>
                <rect x={-30 * scale} y={-84 * scale} width={60 * scale} height={88 * scale} fill="transparent" />
                {view.fly && view.fly.i === i && (
                  <text key={view.fly.id} className="tlp-so-fly" x="0" y={-70 * scale} textAnchor="middle">{view.fly.text}</text>
                )}
              </g>
            );
          })}
          {/* the legend: what each kind stands on */}
          {view.data >= 2 && (
            <g className={`tlp-so-caps${view.marks.legend ? ' is-marked' : ''}`} data-tl-legend>
              <rect className="out" x="44" y="560" width="148" height="62" rx="14" fill="#fff" stroke="#3b6cf6" strokeWidth="2.5" />
              <g transform="translate(76 612) scale(.55)"><Animal kind="c" /></g>
              <text x="146" y="597" textAnchor="middle" fontSize="15" fontWeight="700" fill="#16203d">grue : 2</text>
              <rect className="out" x="204" y="560" width="148" height="62" rx="14" fill="#fff" stroke="#3b6cf6" strokeWidth="2.5" />
              <g transform="translate(240 608) scale(.7)"><Animal kind="t" /></g>
              <text x="308" y="597" textAnchor="middle" fontSize="15" fontWeight="700" fill="#16203d">tortue : 4</text>
            </g>
          )}
        </svg>
        {(view.mode === 'cranes' || view.mode === 'count') && (
          <div className="tlp-so-ctl">
            <button type="button" className="tlp-btn" data-tl-press={view.mode} disabled={view.busy} onClick={() => engine.press()}>
              {view.mode === 'cranes' ? 'Tout en grues' : 'Compter têtes et pattes'}
            </button>
          </div>
        )}
      </div>
      {sandbox && <Sandbox sandbox={sandbox} say={say} hush={hush} fx={fx} />}
    </>
  );
});
