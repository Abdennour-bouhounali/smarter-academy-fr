/**
 * THE SCENE KIND `solve` — ITS DRAWING AND ITS PLAY (rules: `solve.js`). A climbing gym, pale (a picture: nothing of it
 * answers the hand). What answers his hand are the place's own objects: the tariff SIGN carries the expression, the
 * customer's TICKET the number b, a STOPWATCH the unknown x — three chips he carries into « ☐ = ☐ » on HIS SHEET; then
 * one typed line per step undone (6x = ⌨, x = ⌨). ONE launch reads the whole sheet: his x goes through the machine's
 * gates, the value written after each gate, and the world says what HIS sheet gave.
 * Keys: ← → walk the fields (the equation, then each typed line); on the equation ↑ ↓ lay two chips one of six ways;
 * on a typed line digits, the comma, ⌫, ↑ ↓ (± 1, ⇧ ± 10). Coordinates: the scene's own 1080 × 478.
 */
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import MathText from '../../../components/MathText';
import { moneyTex } from '../../../lessonlab/workbench/machineAtelier';
import { frTex } from '../../numberGallery/rules';
import { growLine, runLine } from '../blackbox/blackbox';
import { createCrowd } from '../flow/crowd';
import { Walker } from '../flow/Figures';
import { handOf } from '../hand';
import { dropIn } from '../notate/notate';
import { ZeroRider } from '../parts';
import { answerOf, cyclePair, equationOf, leftsOf, parseTyped, round, stepTyped, typeKey, verdictOf } from './solve';

const Tex = ({ children }) => <MathText>{`$${children}$`}</MathText>;
const GROUND = 396;
const GATE = { times: '\\times', div: '\\div', plus: '+', minus: '-' };

export default function SolveScene({ spec, ctx, bridge }) {
  const [, setTick] = useState(0);
  const bump = () => setTick((t) => (t + 1) % 1e9);
  const R = useRef(null);
  if (!R.current) {
    const crowd = createCrowd({ motion: false, bump: () => {} });
    R.current = {
      who: crowd.person(0, { pos: 996, ground: GROUND }),
      g: -1,
      goal: null,
      running: false,
      done: false,
      dead: false,
      miss: 0,
      tries: 0,
      i: 0, // solve: the ticket in play
      b: null,
      used: [],
      holes: { in: null, out: null },
      lines: [],
      focus: 0, // 0: the equation, 1…n: the typed lines
      flow: [], // the values written after each gate during (and after) a launch
      ask: null,
      drag: null,
    };
  }
  const M = R.current;
  const root = useRef(null);
  const outer = useRef(null);
  const [sw, setSw] = useState(1080);
  useLayoutEffect(() => {
    const el = outer.current;
    const fit = () => setSw(Math.max(1080, el.clientWidth || 1080));
    fit();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(fit) : null;
    ro?.observe(el);
    return () => ro?.disconnect();
  }, []);
  const ox = Math.round((sw - 1080) / 2);
  const hand = handOf(root, M, bump);
  const G = () => M.goal;
  const mach = () => M.goal.machine;
  const formula = () => Boolean(M.goal?.formula);
  const beat = (ms) => ctx.wait(ctx.motion ? ms : Math.min(ms, 80));
  const yTex = (v) => (mach().unitY === '€' ? moneyTex(v) : frTex(round(v)));
  const ready = () =>
    !M.running && !M.done && equationOf(M.holes) != null && M.lines.every((t) => parseTyped(t) != null);

  function refresh() {
    if (M.done) return bump();
    if (!M.running) ctx.formula(`$${mach().name}(\\,\\ldots) = ${frTex(M.b)}$ ?`);
    ctx.lever.set({ ready: ready(), label: 'Lancer', onPull: run });
    return bump();
  }
  function blank() {
    M.holes = { in: null, out: null };
    M.lines = mach().mods.map(() => '');
    M.focus = 0;
    M.flow = [];
  }
  function deal() {
    const Gl = G();
    if (Gl.kind === 'once') {
      let b = Gl.pool.find((y) => !M.used.includes(y));
      if (b == null) {
        M.used = [];
        [b] = Gl.pool;
      }
      M.used.push(b);
      M.b = b;
      ctx.battery.set(1);
    } else M.b = Gl.targets[M.i];
    M.ask = Gl.ask?.(M.b) ?? null;
    blank();
  }
  function enter(g) {
    M.g = g;
    M.goal = spec.goals[g];
    M.i = 0;
    M.used = [];
    M.tries = 0;
    if (M.goal.kind !== 'once') ctx.battery.set(M.goal.battery);
    deal();
    if (M.goal.intro) ctx.say(M.goal.intro);
    refresh();
  }
  async function nextGoal() {
    if (M.g + 1 < spec.goals.length) return enter(M.g + 1);
    M.done = true;
    refresh();
    return ctx.onDone({ miss: M.miss });
  }

  /** THE LAUNCH: the world reads HIS sheet; his number goes through the gates, one value after each. */
  async function run() {
    if (!ready()) return;
    const Gl = G();
    const m = mach();
    const b = M.b;
    const v = verdictOf(m, b, { holes: M.holes, lines: M.lines }, formula());
    M.running = true;
    M.ask = null;
    M.flow = [];
    refresh();
    await ctx.battery.spend();
    if (M.dead) return;
    const first = M.tries === 0;
    M.tries += 1;
    if (v.x != null) {
      M.flow = [v.stages[0]];
      ctx.formula(growLine(m, v.x, 0, v.x));
      ctx.sound('hop', 4);
      bump();
      for (let k = 1; k < v.stages.length; k += 1) {
        await beat(650);
        if (M.dead) return;
        M.flow = v.stages.slice(0, k + 1);
        ctx.formula(growLine(m, v.x, k, v.stages[k]));
        ctx.sound('pair', 3 + k);
        bump();
      }
      ctx.formula(runLine(m, round(v.x), { real: v.stages.at(-1) }));
    }
    await beat(450);
    if (M.dead) return;
    if (Gl.kind === 'once' && Gl.evidence) {
      const his = v.his;
      ctx.evidence({
        id: 'once',
        build: Gl.evidence(b),
        values: [his != null && Number.isInteger(round(his)) ? round(his) : -1],
        ok: v.ok,
        first,
      });
    }
    ctx.sound(v.ok ? 'fit' : 'rest');
    if (v.ok) {
      ctx.record({ name: m.name, x: round(v.x), y: b });
      ctx.say(v.words, 'happy');
      ctx.onServed({ gem: true });
      await beat(1900);
      if (M.dead) return;
      M.running = false;
      if (Gl.kind === 'once') return nextGoal();
      M.i += 1;
      M.tries = 0;
      if (M.i >= Gl.targets.length) return nextGoal();
      deal();
    } else {
      M.miss += 1;
      ctx.say(Gl.kind === 'once' ? `${v.words} Un seul lancer par ticket${' '}: en voici un autre.` : v.words);
      await beat(2200);
      if (M.dead) return;
      M.running = false;
      // the SAME ticket stays and his sheet keeps what he wrote — in a one launch, another ticket, a blank sheet
      if (Gl.kind === 'once') deal();
      else M.ask = Gl.ask?.(b) ?? null;
    }
    refresh();
  }

  const free = () => !M.running && !M.done;
  /** A change of his sheet: what the last launch wrote after the gates goes. */
  const touched = () => {
    M.flow = [];
  };
  const setHole = (hole, which) => {
    if (!free()) return;
    M.holes = dropIn(M.holes, hole, which);
    M.focus = 0;
    touched();
    ctx.sound(which ? 'fit' : 'erase');
    refresh();
  };
  const setLine = (i, text) => {
    if (!free()) return;
    M.lines = M.lines.map((t, k) => (k === i ? text : t));
    touched();
    ctx.sound('click', text.length * 2);
    refresh();
  };
  const focusOn = (f) => {
    if (!free()) return;
    M.focus = f;
    ctx.sound('select');
    bump();
  };

  function onKey(key, { shift = false, digit } = {}) {
    if (!free()) return false;
    const n = M.lines.length;
    if (key === 'left' || key === 'right') {
      M.focus = Math.max(0, Math.min(n, M.focus + (key === 'left' ? -1 : 1)));
      ctx.sound('select');
      bump();
      return true;
    }
    if (M.focus === 0) {
      if (key !== 'up' && key !== 'down') return false;
      const [a, c] = cyclePair(M.holes, key === 'up' ? 1 : -1);
      M.holes = { in: a, out: c };
      touched();
      ctx.sound('swap');
      refresh();
      return true;
    }
    const i = M.focus - 1;
    const t = M.lines[i];
    if (key === 'digit') setLine(i, typeKey(t, String(digit)));
    else if (key === 'comma' || key === 'back') setLine(i, typeKey(t, key));
    else if (key === 'up' || key === 'down') setLine(i, stepTyped(t, (key === 'up' ? 1 : -1) * (shift ? 10 : 1)));
    else return false;
    return true;
  }
  async function solve() {
    if (!free()) return;
    const a = answerOf(mach(), M.b);
    M.holes = a.holes;
    M.lines = a.lines;
    refresh();
    await run();
  }

  useEffect(() => {
    bridge.solve = solve;
    bridge.onKey = onKey;
    bridge.state = () => ({
      goal: M.g,
      kind: M.goal?.kind ?? null,
      once: M.goal?.kind === 'once',
      formula: formula(),
      running: M.running,
      settled: !M.running,
      done: M.done,
      miss: M.miss,
      target: M.b,
      name: M.goal ? mach().name : null,
      mods: M.goal ? mach().mods.map(([k, n]) => `${k}:${n}`) : [],
      holes: { ...M.holes },
      lines: [...M.lines],
      focus: M.focus,
      flow: [...M.flow],
      ready: ready(),
    });
    enter(0);
    return () => {
      M.dead = true;
    };
    // the scene lives as long as its place
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // —— the pointer: a chip carried from its object into a hole, from a hole to the other, or out of the sheet ——
  const grab = (e, which, from = null) => {
    if (!free()) return;
    ctx.sound('hop', which === 'x' ? 3 : which === 'ticket' ? 5 : 7);
    hand.follow(e, { chip: which }, (q, moved, ev) => {
      const hole = moved ? hand.under(ev, 'data-sv-hole') : null;
      if (hole) setHole(hole, which);
      else if (moved && from) setHole(from, null);
      // a chip tapped on its object goes to the first empty hole
      else if (!moved && !from) setHole(!M.holes.in ? 'in' : !M.holes.out ? 'out' : 'in', which);
    });
  };

  const Gl = G();
  if (!Gl) return <div className="fl-root sv-root" ref={outer} />;
  const m = mach();
  const fx = formula() || !m.unitX;
  const n = m.mods.length;
  const lefts = leftsOf(m.mods);
  const chipTex = (c) => (c === 'expr' ? m.tex : c === 'ticket' ? frTex(M.b) : 'x');
  const placed = (c) => M.holes.in === c || M.holes.out === c || M.drag?.chip === c;
  const chip = (c) => (
    <b
      className={`sv-chip sv-chip--${c}${placed(c) ? ' is-gone' : ''}`}
      onPointerDown={placed(c) ? undefined : (e) => grab(e, c)}
      data-lab-drag
      data-sv-chip={c}
    >
      <Tex>{chipTex(c)}</Tex>
    </b>
  );
  const hole = (h) => {
    const c = M.holes[h];
    return (
      <i
        className={`sv-hole${c ? ' is-full' : ''}${M.drag?.chip ? ' is-target' : ''}`}
        data-sv-hole={h}
        onPointerDown={c ? (e) => grab(e, c, h) : undefined}
      >
        {c ? <Tex>{chipTex(c)}</Tex> : null}
      </i>
    );
  };
  const shown = (k) => (M.flow[k] != null ? M.flow[k] : null);
  const out = shown(n);
  const unitOut = fx ? '' : m.unitY;
  const decorX = [-ox, sw - ox];
  return (
    <div className={`fl-root sv-root${M.running ? ' is-running' : ''}`} ref={outer} data-sv-goal={Gl.kind}>
      <div className="fl-inner" ref={root} style={{ left: ox }}>
        <svg className="fl-svg" viewBox="0 0 1080 478" aria-hidden="true">
          {/* the climbing wall, pale — panels, holds, two ropes, the crash mats: a picture */}
          <rect x={decorX[0]} y="0" width={sw} height={GROUND} className="sv-wall" />
          {Array.from({ length: Math.ceil(sw / 135) + 1 }, (_, i) => decorX[0] + i * 135).map((x) => (
            <path key={x} d={`M${x} 0V${GROUND}`} className="sv-seam" />
          ))}
          <path d={`M${decorX[0]} 132H${decorX[1]}M${decorX[0]} 264H${decorX[1]}`} className="sv-seam" />
          {Array.from({ length: 26 }, (_, i) => {
            const a = Math.sin((i + 1) * 12.9898) * 43758.5453;
            const c = Math.sin((i + 1) * 39.3468) * 24634.6345;
            // every hold stays inside the scene (its radius included)
            const x = decorX[0] + 12 + (a - Math.floor(a)) * (sw - 24);
            const y = 18 + (c - Math.floor(c)) * (GROUND - 40);
            return <circle key={i} cx={x} cy={y} r={i % 3 ? 6 : 9} className={`sv-hold is-${i % 3}`} />;
          })}
          {[466, 930].map((x) => (
            <path key={x} d={`M${x} 0V${GROUND - 30}`} className="sv-rope" />
          ))}
          <rect x={decorX[0]} y={GROUND} width={sw} height={478 - GROUND} className="sv-mat" />
          {Array.from({ length: Math.ceil(sw / 180) + 1 }, (_, i) => decorX[0] + i * 180).map((x) => (
            <path key={x} d={`M${x} ${GROUND}V478`} className="sv-seam" />
          ))}
          <path d={`M${decorX[0]} ${GROUND}H${decorX[1]}`} className="fl-groundline" />
          {fx ? null : <Walker p={M.who} moving={false} />}
          <ZeroRider post mount="foot" x={300} y={GROUND} />
        </svg>

        {/* THE SIGN: the tariff, its expression is a chip */}
        <div className="sv-sign" data-sv-sign>
          <small>{fx ? 'LA FORMULE' : 'LE TARIF'}</small>
          <p>
            <Tex>{`${m.name}(x) =`}</Tex>
            {chip('expr')}
          </p>
          {fx ? null : (
            <em>
              prix en {m.unitY} pour <Tex>x</Tex> {m.unitX}
            </em>
          )}
        </div>

        {/* THE MACHINE: its gates in a row; a launch writes the value after each */}
        <div className="sv-machine" data-sv-machine>
          <span className={`sv-val${shown(0) != null ? ' is-on' : ''}`} data-sv-flow="0">
            <Tex>{shown(0) != null ? frTex(round(shown(0))) : 'x'}</Tex>
          </span>
          {m.mods.map(([k, v], i) => (
            <span key={`${k}${v}${i}`} className="sv-step">
              <b className={`sv-gate sv-gate--${k}`}>
                <Tex>{`${GATE[k]}\\,${frTex(v)}`}</Tex>
              </b>
              {i < n - 1 ? (
                <span className={`sv-val${shown(i + 1) != null ? ' is-on' : ''}`} data-sv-flow={i + 1}>
                  {shown(i + 1) != null ? <Tex>{frTex(round(shown(i + 1)))}</Tex> : '…'}
                </span>
              ) : null}
            </span>
          ))}
          <span className={`sv-out${out != null ? ' is-on' : ''}`} data-sv-flow={n} data-sv-out>
            {out != null ? (
              <>
                <Tex>{yTex(out)}</Tex>
                {unitOut ? ` ${unitOut}` : null}
              </>
            ) : (
              '…'
            )}
          </span>
        </div>

        {/* THE STOPWATCH: it carries the unknown */}
        <div className="sv-watch" data-sv-watch>
          <i className="sv-watch__crown" />
          {chip('x')}
          {fx ? null : <em>{m.unitX}</em>}
        </div>

        {/* THE TICKET the customer brings back (for a formula: the number asked) */}
        <div className="sv-ticket" data-sv-ticket>
          <small>{fx ? 'LE NOMBRE' : 'SON TICKET'}</small>
          <p>
            {chip('ticket')}
            {fx || !m.unitY ? null : <span> {m.unitY}</span>}
          </p>
        </div>

        {/* HIS SHEET: the equation, then one typed line per step undone */}
        <div className="sv-sheet" data-sv-sheet>
          <small>TA FEUILLE</small>
          <p
            className={`sv-eq${M.focus === 0 && free() ? ' is-focus' : ''}`}
            data-sv-field="0"
            onClick={() => focusOn(0)}
          >
            {hole('in')}
            <Tex>=</Tex>
            {hole('out')}
          </p>
          {lefts.map((l, i) => (
            <p key={l} className="sv-row" data-sv-row={i + 1}>
              <span className="sv-left">
                <Tex>{`${l} =`}</Tex>
              </span>
              <output
                className={`sv-type${M.focus === i + 1 && free() ? ' is-focus' : ''}`}
                data-sv-field={i + 1}
                data-lab-value={`line${i + 1}`}
                onClick={() => focusOn(i + 1)}
              >
                {M.lines[i] ? <Tex>{M.lines[i].replace(',', '{,}')}</Tex> : ''}
              </output>
            </p>
          ))}
          <p className="sv-hint" data-sv-hint>
            {M.focus > 0 ? '⌨ tape le nombre' : 'glisse deux étiquettes (ou ↑ ↓)'}
          </p>
        </div>

        {M.drag?.chip ? (
          <b className="sv-chip is-held" style={{ left: M.drag.x, top: M.drag.y }} data-fl-held>
            <Tex>{chipTex(M.drag.chip)}</Tex>
          </b>
        ) : null}

        {M.ask && !M.running ? (
          <div className="st-ask sv-ask" data-sv-ask>
            <MathText>{M.ask}</MathText>
          </div>
        ) : null}
      </div>
    </div>
  );
}
