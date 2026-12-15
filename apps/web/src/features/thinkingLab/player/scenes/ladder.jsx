/**
 * THE SCENE FAMILY « ladder » (THINKING_LAB.md « Voiced challenges ») — a ladder leaned against a wall, seen from the
 * side: the pale wall of the school with its window and shutter on the right, the ground, the ladder whose FOOT slides
 * along the ground. The right triangle wall–ground–ladder (S the foot of the ladder, M the foot of the wall, H the top
 * of the ladder) can be drawn and named; the angle at S, with the ground, is shown on an arc, and a safety band
 * (`lo`°–`hi`°) colours it: green inside the rule, orange outside. The ladder keeps ONE drawn length whatever its real
 * length, so the drawing is the same shape for every variant; only the numbers change.
 * Settings (`voiced.scene.props`): l (the ladder, m), d (where the foot is put first, cm), lo / hi (the rule, °),
 * who (the caretaker's name).
 *
 *   do('reset', { d, ladder = true, angle = false, tri = false })   the foot at d cm (default: the first placement),
 *                                            or no ladder; the angle's value shown or « ? »; the triangle drawn or not
 *   do('lean', { d })                        the foot slides to d cm (the ladder is brought in first if there is none)
 *   do('data', { n })                        the givens shown: 1 the ladder's length, 2 the rule's band, 3 the foot's distance
 *   do('angle', { on })                      the angle at S shows its value (rounded to the degree) and its colour
 *   do('tri', { on, roles })                 the triangle S M H, its right angle; roles: hypoténuse / adjacent / opposé
 *   do('mark', { what, on })                 that thing pulses: ladder · ground · wall · foot · top · band · window · dist · len
 *   act('touch', { answer, among?, right, wrong?, say? })   HE touches a side (ladder · ground · wall) or a corner
 *                                            (foot · top) on the drawing; a wrong one hears `say[thing]` (or `wrong`)
 *                                            and the act waits; the right one hears `right` and resolves
 *   act('foot', { marks, answer, low, high, right })   HE puts the foot on one of the distances offered (cm): the ladder
 *                                            slides there, the angle shows; `low` under the answer, `high` above, `right` on it
 * Every `do` takes `instant: true` (no animation, at once). Unknown names resolve quietly. `settle(act, args)` leaves
 * the scene as his finished gesture left it. The search's sandbox (`voiced.search.sandbox`: { title, done }) lets him
 * put the foot at five coarse distances and read the angle: enough to see that farther means flatter, not enough to
 * read the greatest distance to the centimetre. `done` is said once he has seen both colours.
 */
import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import './ladder.css';

const WX = 318; // the wall's face
const FLOOR = 548; // the ground
const LPX = 380; // the ladder's drawn length
const SIDES = ['ladder', 'ground', 'wall'];
const CORNERS = ['foot', 'top'];

const realSleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** The numbers of the scene, read from its settings. */
export function ladderNumbers(props = {}) {
  const l = Number(props.l ?? 4);
  const cm = Math.round(100 * l);
  return {
    l,
    cm,
    d: Number(props.d ?? Math.round(cm * 0.475)),
    lo: Number(props.lo ?? 65),
    hi: Number(props.hi ?? 75),
    who: String(props.who ?? 'Nadia'),
    /** the sandbox's five distances: from steep to flat */
    tries: [0.2, 0.35, 0.5, 0.65, 0.8].map((f) => Math.round((cm * f) / 10) * 10),
  };
}

/** The angle with the ground (degrees) of a ladder of `cm` whose foot is `d` cm from the wall. */
export function angleAt(d, cm) {
  const r = Math.min(1, Math.max(0, d / cm));
  return (Math.acos(r) * 180) / Math.PI;
}

/** Where things are drawn for a foot at `d` cm. */
function geometry(d, cm) {
  const r = Math.min(1, Math.max(0, d / cm));
  return { footX: WX - LPX * r, topY: FLOOR - LPX * Math.sqrt(1 - r * r) };
}

/**
 * The scene's truth, with no React: what is drawn (`view()`), the actions and the acts. `onChange(view)` is told each
 * change. Exported for the tests.
 */
export function createLadder({ props, onChange = () => {}, fx = () => {}, sleep = realSleep }) {
  const k = ladderNumbers(props);
  const s = { d: k.d, data: 0, angle: false, tri: false, roles: false, marks: {}, mode: null, among: [], offer: [], picked: null, touched: null, wrong: null, hop: 0, pop: false, busy: false, gen: 0, pickGen: 0, seen: { in: false, out: false }, told: false };
  let onTouch = null;
  let onFoot = null;

  const view = () => {
    const v = { ...s, marks: { ...s.marks }, offer: s.offer.slice(), among: s.among.slice(), seen: { ...s.seen } };
    if (s.d == null) return { ...v, theta: null, deg: null, inBand: null, footX: null, topY: null };
    const theta = angleAt(s.d, k.cm);
    const deg = Math.round(theta);
    return { ...v, theta, deg, inBand: deg >= k.lo && deg <= k.hi, ...geometry(s.d, k.cm) };
  };
  const emit = () => onChange(view());

  /** The foot slides to `to` cm. */
  async function slide(to, instant = false) {
    s.gen += 1;
    const { gen } = s;
    const target = Math.max(0, Math.min(k.cm, Number(to) || 0));
    if (s.d == null) {
      s.d = instant ? target : Math.round(k.cm * 0.12);
      s.pop = !instant;
    }
    const from = s.d;
    if (instant || Math.abs(from - target) < 0.5) {
      s.d = target;
      s.pop = false;
      emit();
      return;
    }
    fx('down');
    const N = 12;
    for (let i = 1; i <= N; i += 1) {
      await sleep(32);
      if (gen !== s.gen) return;
      const t = i / N;
      const e = t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
      s.d = from + (target - from) * e;
      emit();
    }
    s.d = target;
    s.pop = false;
    emit();
  }

  const actions = {
    reset: ({ d, ladder = true, angle = false, tri = false } = {}) => {
      s.gen += 1;
      s.d = ladder ? Number(d ?? k.d) : null;
      s.angle = Boolean(angle);
      s.tri = Boolean(tri);
      if (!s.tri) s.roles = false;
      s.pop = false;
      s.busy = false;
      emit();
      return Promise.resolve();
    },
    lean: ({ d, instant = false } = {}) => slide(d ?? k.d, instant),
    data: ({ n } = {}) => {
      s.data = Number(n) || 0;
      emit();
      return Promise.resolve();
    },
    angle: ({ on } = {}) => {
      s.angle = Boolean(on);
      emit();
      return Promise.resolve();
    },
    tri: ({ on, roles = false } = {}) => {
      s.tri = Boolean(on);
      s.roles = s.tri && Boolean(roles);
      emit();
      return Promise.resolve();
    },
    mark: ({ what, on } = {}) => {
      s.marks = { ...s.marks, [what]: Boolean(on) };
      emit();
      return Promise.resolve();
    },
  };

  /** He touches a side or a corner of the drawing (the act `touch`). */
  function touch(thing) {
    if (s.mode !== 'touch' || !s.among.includes(thing)) return;
    onTouch?.(thing);
  }

  /** He puts the foot at one of the offered distances (the act `foot`). */
  function foot(m) {
    if (s.mode !== 'foot' || !s.offer.includes(Number(m))) return;
    onFoot?.(Number(m));
  }

  const acts = {
    touch: (args = {}, ctx = {}) =>
      new Promise((resolve) => {
        const answer = String(args.answer ?? 'ladder');
        const among = Array.isArray(args.among) && args.among.length ? args.among.map(String) : CORNERS.includes(answer) ? CORNERS : SIDES;
        if (s.d == null) s.d = k.d;
        s.mode = 'touch';
        s.among = among;
        s.tri = true;
        s.wrong = null;
        s.touched = null;
        ctx.zone?.({ kind: 'label', text: CORNERS.includes(answer) ? 'Touche l’angle sur le dessin, à gauche.' : 'Touche le côté sur le dessin, à gauche.' });
        emit();
        onTouch = async (thing) => {
          ctx.hush?.(); // a new touch cuts what was said about the last one: it is HIS gesture
          s.hop += 1;
          fx('tap');
          if (thing !== answer) {
            s.wrong = thing;
            emit();
            ctx.say?.(args.say?.[thing] ?? args.wrong, 'bad');
            return;
          }
          s.wrong = null;
          s.touched = thing;
          s.mode = null;
          s.among = [];
          onTouch = null;
          emit();
          await ctx.say?.(args.right, 'good');
          resolve();
        };
      }),
    foot: (args = {}, ctx = {}) =>
      new Promise((resolve) => {
        const answer = Number(args.answer);
        s.offer = (Array.isArray(args.marks) ? args.marks : []).map(Number).filter((m) => Number.isFinite(m));
        if (!s.offer.includes(answer)) s.offer.push(answer);
        s.offer.sort((a, b) => a - b);
        s.mode = 'foot';
        s.picked = null;
        ctx.zone?.({ kind: 'label', text: 'Touche une distance, en haut du dessin, à gauche.' });
        emit();
        onFoot = async (m) => {
          const mine = (s.pickGen += 1);
          ctx.hush?.();
          s.picked = m;
          s.angle = true;
          s.hop += 1;
          fx('tap');
          await slide(m);
          if (mine !== s.pickGen) return; // he touched another distance meanwhile
          const right = m === answer;
          const said = ctx.say?.(right ? args.right : m < answer ? args.low : args.high, right ? 'good' : 'bad');
          if (!right) return;
          s.mode = null;
          onFoot = null;
          emit();
          await said;
          if (mine === s.pickGen) resolve();
        };
      }),
  };

  return {
    numbers: k,
    view,
    touch,
    foot,
    do: (name, args = {}) => (actions[name] ? Promise.resolve(actions[name](args ?? {})) : Promise.resolve()),
    act: (name, args, ctx) => (acts[name] ? acts[name](args ?? {}, ctx ?? {}) : Promise.resolve()),
    settle: (name, args = {}) => {
      s.mode = null;
      s.among = [];
      onTouch = onFoot = null;
      if (name === 'touch') {
        if (s.d == null) s.d = k.d;
        s.tri = true;
        s.wrong = null;
        s.touched = String(args.answer ?? 'ladder');
      }
      if (name === 'foot') {
        s.gen += 1;
        s.d = Number(args.answer) || 0;
        s.picked = s.d;
        s.angle = true;
      }
      emit();
      return Promise.resolve();
    },
    stop: () => {
      s.gen += 1;
      s.mode = null;
      s.among = [];
      s.offer = [];
      onTouch = onFoot = null;
      s.marks = {};
      s.tri = false;
      s.roles = false;
      s.angle = false;
      s.picked = null;
      s.touched = null;
      s.wrong = null;
      s.pop = false;
      s.busy = false;
      s.d = k.d;
      s.seen = { in: false, out: false };
      s.told = false;
      emit();
      return Promise.resolve();
    },
    /** The sandbox: the foot at `m` cm, the angle read. Resolves true the first time he has seen both colours. */
    tryAt: async (m) => {
      if (s.busy || s.mode) return false;
      s.busy = true;
      s.angle = true;
      s.picked = Number(m);
      emit();
      await slide(m);
      s.busy = false;
      const v = view();
      s.seen = { ...s.seen, [v.inBand ? 'in' : 'out']: true };
      emit();
      if (s.seen.in && s.seen.out && !s.told) {
        s.told = true;
        return true;
      }
      return false;
    },
    dispose: () => {
      s.gen += 1;
      onTouch = onFoot = null;
    },
  };
}

const fmt = (n) => String(Math.round(n));

/** An arc of radius r around (cx, cy), from angle a to b (degrees, counter-clockwise from the ground). */
function arc(cx, cy, r, a, b) {
  const p = (t) => [cx + r * Math.cos((t * Math.PI) / 180), cy - r * Math.sin((t * Math.PI) / 180)];
  const [x1, y1] = p(a);
  const [x2, y2] = p(b);
  return `M${x1.toFixed(1)} ${y1.toFixed(1)}A${r} ${r} 0 0 0 ${x2.toFixed(1)} ${y2.toFixed(1)}`;
}
function wedge(cx, cy, r, a, b) {
  return `M${cx.toFixed(1)} ${cy.toFixed(1)}L${arc(cx, cy, r, a, b).slice(1)}Z`;
}

export const Scene = forwardRef(function LadderScene({ props, sandbox, say, hush, fx }, ref) {
  const fxRef = useRef(fx);
  fxRef.current = fx;
  const [v, setV] = useState(null);
  const [engine] = useState(() => createLadder({ props, onChange: (x) => setV(x), fx: (n) => fxRef.current?.(n) }));
  useEffect(() => () => engine.dispose(), [engine]);
  useImperativeHandle(ref, () => ({ do: engine.do, act: engine.act, settle: engine.settle, stop: engine.stop }), [engine]);

  const view = v ?? engine.view();
  const { l, lo, hi, who, tries } = engine.numbers;
  const has = view.d != null;
  const Sx = has ? view.footX : 0;
  const Hy = has ? view.topY : 0;
  const th = has ? view.theta : 0;
  const shown = has && view.angle;
  const tone = shown ? (view.inBand ? 'in' : 'out') : 'hid';

  // the ladder: two rails and rungs along S → H
  const len = has ? Math.hypot(WX - Sx, FLOOR - Hy) : 0;
  const ux = has ? (WX - Sx) / len : 1;
  const uy = has ? (Hy - FLOOR) / len : 0;
  const nx = -uy * 7;
  const ny = ux * 7;
  const rungs = has ? Array.from({ length: 11 }, (_, i) => (i + 1) * (len / 12)) : [];
  const mid = has ? [(Sx + WX) / 2, (FLOOR + Hy) / 2] : [0, 0];
  const halfA = th / 2;
  const lab = has ? [Sx + 78 * Math.cos((halfA * Math.PI) / 180), FLOOR - 78 * Math.sin((halfA * Math.PI) / 180)] : [0, 0];
  const pill = shown ? (view.inBand ? 'dans la règle' : view.deg < lo ? 'trop couchée' : 'trop droite') : null;
  const nadiaX = has ? Math.max(24, Sx - 32) : 60;
  const touching = view.mode === 'touch' ? view.among : [];
  const cls = (what, extra = '') => [extra, view.marks[what] && 'is-marked', view.wrong === what && 'is-wrong', view.touched === what && 'is-right'].filter(Boolean).join(' ');

  // ── the sandbox: he puts the foot at five distances and reads the angle ──
  const [busy, setBusy] = useState(false);
  const tryAt = async (m) => {
    if (busy) return;
    hush?.();
    fxRef.current?.('tap');
    setBusy(true);
    const both = await engine.tryAt(m);
    setBusy(false);
    if (both && sandbox?.done) say?.(sandbox.done);
  };

  return (
    <>
      <div className="tlp-ld-sky" />
      <div className={`tlp-ld-yard${view.mode ? ` is-${view.mode}` : ''}`} data-tl-scene="ladder" data-tl-d={has ? fmt(view.d) : ''} data-tl-angle={shown ? view.deg : ''} data-tl-band={shown ? tone : ''} data-tl-mode={view.mode ?? ''}>
        <svg viewBox="0 0 396 640" aria-hidden="true">
          <g opacity=".55"><path d="M40 150q14-16 30-4t-6 26-24-22z" fill="#cfe9ea" /><path d="M160 96q16-10 26 4t-12 20-14-24z" fill="#ffe9b0" /><path d="M210 210q12-12 24 0t-8 22-16-22z" fill="#e3dcff" /></g>
          {/* the wall, its window and the shutter to paint */}
          <rect x={WX} y="104" width={396 - WX} height={FLOOR - 104} fill="#fbf3e6" stroke="#16203d" strokeWidth="3" />
          {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((i) => (
            <path key={i} d={`M${WX + 4} ${140 + i * 38}h${396 - WX - 4}`} stroke="#eadcc6" strokeWidth="2" />
          ))}
          <g className={cls('window', 'tlp-ld-win')}>
            <rect x={WX + 10} y="150" width="46" height="62" rx="4" fill="#dff1ff" stroke="#3b6cf6" strokeWidth="3" />
            <path d={`M${WX + 33} 150v62M${WX + 10} 181h46`} stroke="#3b6cf6" strokeWidth="2.5" />
            <rect x={WX + 58} y="146" width="14" height="70" rx="3" fill="#e3dcff" stroke="#7a6ff0" strokeWidth="2.5" />
          </g>
          <rect x="12" y="12" width="150" height="34" rx="12" fill="#fff" stroke="#16203d" strokeWidth="3" />
          <text x="87" y="35" textAnchor="middle" fontSize="15" fontWeight="700" fill="#16203d" letterSpacing="2">LE COLLÈGE</text>
          {pill && (
            <g className={`tlp-ld-pill is-${tone}`} data-tl-pill={tone}>
              <rect x="170" y="12" width="140" height="34" rx="17" strokeWidth="3" />
              <text x="240" y="35" textAnchor="middle" fontSize="15" fontWeight="700">{pill}</text>
            </g>
          )}
          {/* the ground */}
          <rect x="0" y={FLOOR} width="396" height={640 - FLOOR} fill="#efe6d8" />
          <line x1="0" y1={FLOOR} x2="396" y2={FLOOR} stroke="#16203d" strokeWidth="4" />
          {/* the offered distances, as ticks on the ground */}
          {view.mode === 'foot' && view.offer.map((m) => {
            const x = geometry(m, engine.numbers.cm).footX;
            return <path key={m} d={`M${x} ${FLOOR + 2}l-6 10h12z`} className={`tlp-ld-tick${view.picked === m ? ' on' : ''}`} />;
          })}
          {has && (
            <>
              {/* the rule's band, at the foot */}
              {view.data >= 2 && (
                <g className={cls('band', 'tlp-ld-band')} data-tl-band-drawn>
                  <path d={wedge(Sx, FLOOR, 96, lo, hi)} />
                </g>
              )}
              {/* the triangle */}
              {view.tri && (
                <g className="tlp-ld-tri">
                  <path d={`M${WX - 16} ${FLOOR}v-16h16`} fill="none" stroke="#16203d" strokeWidth="2.5" />
                </g>
              )}
              <g className={cls('ground', 'tlp-ld-side')}><line x1={Sx} y1={FLOOR} x2={WX} y2={FLOOR} /></g>
              <g className={cls('wall', 'tlp-ld-side')}><line x1={WX} y1={FLOOR} x2={WX} y2={Hy} /></g>
              {/* the ladder */}
              <g className={cls('ladder', `tlp-ld-ladder${view.pop ? ' tlp-ld-in' : ''}`)}>
                <line className="tlp-ld-glow" x1={Sx} y1={FLOOR} x2={WX} y2={Hy} />
                {rungs.map((t) => (
                  <line key={t} x1={Sx + ux * t + nx} y1={FLOOR + uy * t + ny} x2={Sx + ux * t - nx} y2={FLOOR + uy * t - ny} stroke="#c98a3a" strokeWidth="3.5" strokeLinecap="round" />
                ))}
                <line x1={Sx + nx} y1={FLOOR + ny} x2={WX + nx} y2={Hy + ny} stroke="#8a5a1f" strokeWidth="5" strokeLinecap="round" />
                <line x1={Sx - nx} y1={FLOOR - ny} x2={WX - nx} y2={Hy - ny} stroke="#8a5a1f" strokeWidth="5" strokeLinecap="round" />
              </g>
              {/* the angle at S */}
              <g className={cls('foot', `tlp-ld-arc is-${tone}`)} data-tl-arc>
                <path d={wedge(Sx, FLOOR, 52, 0, th)} className="fill" />
                <path d={arc(Sx, FLOOR, 52, 0, th)} className="line" />
                <rect x={lab[0] - 24} y={lab[1] - 15} width="48" height="26" rx="13" className="chip" />
                <text x={lab[0]} y={lab[1] + 4} textAnchor="middle" fontSize="15" fontWeight="700" className="val">{shown ? `${view.deg}°` : '?'}</text>
              </g>
              <g className={cls('top', 'tlp-ld-corner')}><circle cx={WX} cy={Hy} r="7" /></g>
              {view.tri && (
                <g className="tlp-ld-letters">
                  <text x={Sx - 6} y={FLOOR + 24} textAnchor="middle">S</text>
                  <text x={WX + 12} y={FLOOR + 24} textAnchor="middle">M</text>
                  <text x={WX - 14} y={Hy - 8} textAnchor="middle">H</text>
                </g>
              )}
              {view.roles && (
                <g className="tlp-ld-roles">
                  <text x={mid[0] - 14} y={mid[1] - 14} textAnchor="end" className="hyp">hypoténuse</text>
                  <text x={(Sx + WX) / 2} y={FLOOR - 10} textAnchor="middle" className="adj">adjacent</text>
                  <text x={WX + 22} y={(FLOOR + Hy) / 2} textAnchor="middle" className="opp" transform={`rotate(-90 ${WX + 22} ${(FLOOR + Hy) / 2})`}>opposé</text>
                </g>
              )}
              {view.data >= 1 && (
                <g className={cls('len', 'tlp-ld-caps')} data-tl-len>
                  <rect x={mid[0] - 72} y={mid[1] - 48} width="58" height="26" rx="13" />
                  <text x={mid[0] - 43} y={mid[1] - 30} textAnchor="middle">{l} m</text>
                </g>
              )}
              {view.data >= 3 && (
                <g className={cls('dist', 'tlp-ld-dist')} data-tl-dist={fmt(view.d)}>
                  <path d={`M${Sx} ${FLOOR + 34}H${WX}M${Sx} ${FLOOR + 28}v12M${WX} ${FLOOR + 28}v12`} />
                  <rect x={(Sx + WX) / 2 - 38} y={FLOOR + 22} width="76" height="24" rx="12" />
                  <text x={(Sx + WX) / 2} y={FLOOR + 39} textAnchor="middle">{fmt(view.d)} cm</text>
                </g>
              )}
              {/* what he may touch, on top of everything */}
              {touching.includes('ladder') && <line className="tlp-ld-hit" data-tl-touch="ladder" x1={Sx} y1={FLOOR} x2={WX} y2={Hy} onClick={() => engine.touch('ladder')} />}
              {touching.includes('ground') && <line className="tlp-ld-hit" data-tl-touch="ground" x1={Sx + 10} y1={FLOOR} x2={WX - 10} y2={FLOOR} onClick={() => engine.touch('ground')} />}
              {touching.includes('wall') && <line className="tlp-ld-hit" data-tl-touch="wall" x1={WX} y1={FLOOR - 10} x2={WX} y2={Hy + 10} onClick={() => engine.touch('wall')} />}
              {touching.includes('foot') && <circle className="tlp-ld-hitc" data-tl-touch="foot" cx={Sx + 30 * Math.cos((halfA * Math.PI) / 180)} cy={FLOOR - 30 * Math.sin((halfA * Math.PI) / 180)} r="24" onClick={() => engine.touch('foot')} />}
              {touching.includes('top') && <circle className="tlp-ld-hitc" data-tl-touch="top" cx={WX - 18} cy={Hy + 30} r="24" onClick={() => engine.touch('top')} />}
            </>
          )}
          {/* the caretaker */}
          <g key={view.hop} className={`tlp-ld-who${view.hop ? ' hop' : ''}`}>
            <path d={`M${nadiaX - 6} ${FLOOR - 2}l3-26M${nadiaX + 6} ${FLOOR - 2}l-3-26`} stroke="#16203d" strokeWidth="5" strokeLinecap="round" />
            <rect x={nadiaX - 11} y={FLOOR - 60} width="22" height="34" rx="9" fill="#19a3a8" stroke="#16203d" strokeWidth="3" />
            <circle cx={nadiaX} cy={FLOOR - 71} r="11" fill="#ffdcc6" stroke="#16203d" strokeWidth="3" />
            <path d={`M${nadiaX - 11} ${FLOOR - 73}q2-14 12-13t10 12q-5-6-11-6t-11 7z`} fill="#4a3f8f" stroke="#16203d" strokeWidth="2" strokeLinejoin="round" />
            <circle cx={nadiaX - 4} cy={FLOOR - 71} r="1.6" fill="#16203d" /><circle cx={nadiaX + 4} cy={FLOOR - 71} r="1.6" fill="#16203d" />
            <rect x={nadiaX + 10} y={FLOOR - 40} width="12" height="14" rx="2" fill="#e3dcff" stroke="#16203d" strokeWidth="2.5" />
          </g>
          <text x={nadiaX} y={FLOOR + 64} textAnchor="middle" fontSize="13" fontWeight="700" fill="#5c6689">{who}</text>
          {view.data >= 2 && (
            <g className="tlp-ld-rule" data-tl-rule>
              <text x="198" y="612" textAnchor="middle" className="capb">Règle : angle au sol entre {lo}° et {hi}°</text>
              <rect x="104" y="620" width="16" height="10" rx="3" className="g" /><text x="124" y="630" className="cap">dans la règle</text>
              <rect x="220" y="620" width="16" height="10" rx="3" className="o" /><text x="240" y="630" className="cap">hors de la règle</text>
            </g>
          )}
        </svg>
        {view.mode === 'foot' && (
          <div className="tlp-ld-ctl" role="group" aria-label="Distance du pied au mur">
            {view.offer.map((m) => (
              <button key={m} type="button" className={`tlp-ld-num${view.picked === m ? ' on' : ''}`} data-tl-foot={m} onClick={() => engine.foot(m)}>{m} cm</button>
            ))}
          </div>
        )}
      </div>
      {sandbox && (
        <div className="tlp-card tlp-play tlp-pop" style={{ left: 430, top: 566, zIndex: 3 }} data-tl-sandbox>
          <h3>{sandbox.title}</h3>
          <div className="row">
            {tries.map((m) => (
              <button key={m} type="button" className={`tlp-ld-try${view.picked === m && view.angle ? ' on' : ''}`} data-tl-try={m} disabled={busy || Boolean(view.mode)} onClick={() => tryAt(m)}>{m} cm</button>
            ))}
            <button type="button" className="tlp-btn tlp-ld-back" title="Recommencer" aria-label="Recommencer" data-tl-reset disabled={busy} onClick={() => { hush?.(); fxRef.current?.('tap'); engine.do('reset'); }}>↺</button>
          </div>
          <p>{view.seen.in && view.seen.out ? 'Plus le pied s’éloigne, plus l’angle… À toi de calculer.' : 'Pose le pied à une distance et lis l’angle au sol.'}</p>
        </div>
      )}
    </>
  );
});
