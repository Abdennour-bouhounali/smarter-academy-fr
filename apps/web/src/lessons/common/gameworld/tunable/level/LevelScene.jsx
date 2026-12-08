/**
 * THE SCENE KIND `level` — ITS DRAWING AND ITS PLAY (rules: `level.js`). The mountain path seen whole, a pole on the
 * left, a mast on the right, and between them a ROPE he stretches at the height he is asked — the horizontal line of
 * the method is his own gesture. Then he hangs a pennant on the rope wherever it meets the ground (a stake of the
 * table, or the path): how many is his to decide. The launch reads each pennant: the ground's height under it.
 * Coordinates: the scene's own 1080 × 478 (`stakes/Field.jsx`).
 */
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import MathText from '../../../components/MathText';
import { frTex, frText } from '../../numberGallery/rules';
import { createCrowd } from '../flow/crowd';
import { Walker } from '../flow/Figures';
import { backDigit, dealNext } from '../flow/flow';
import { handOf } from '../hand';
import { ZeroRider } from '../parts';
import { FIELD, Mountain, Rulers, scaleOf } from '../stakes/Field';
import { snapAxis } from '../stakes/stakes';
import { foundWords, gridOf, judge, missWords, same, snapPeg } from './level';

const Tex = ({ children }) => <MathText>{`$${children}$`}</MathText>;
const { GROUND, X0, XW, POLE } = FIELD;
const MAST = X0 + XW + 36;
const MAX_PEGS = 4;
const NB = ' ';
const NN = ' ';

export default function LevelScene({ spec, ctx, bridge }) {
  const [, setTick] = useState(0);
  const bump = () => setTick((t) => (t + 1) % 1e9);
  const S = spec;
  const fn = S.fn;
  const R = useRef(null);
  if (!R.current) {
    const crowd = createCrowd({ motion: false, bump: () => {} });
    R.current = {
      who: crowd.person(0, { pos: 946, ground: GROUND }),
      g: -1,
      goal: null,
      running: false,
      done: false,
      dead: false,
      miss: 0,
      tries: 0,
      y: null, // the height asked
      rope: S.y.lo,
      typing: false,
      pegs: [],
      h: 'rope', // the handle in his hand: 'rope' | 'add' | a pennant's place
      served: 0,
      used: [],
      ask: null,
      shown: null, // after a launch: the pennants read so far [{ x, on, h }]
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
  const { px, py, xAt, yAt } = scaleOf(S);
  const G = () => M.goal;
  const ground = () => M.goal?.ground ?? 'path';
  const beat = (ms) => ctx.wait(ctx.motion ? ms : Math.min(ms, 80));
  const sorted = () => [...M.pegs].sort((a, b) => a - b);

  function refresh() {
    if (M.done) return bump();
    if (!M.running) ctx.formula(`$${fn.name}(\\,\\ldots) = ${frTex(M.y)}$ ?`);
    ctx.lever.set({ ready: !M.running && M.pegs.length > 0, label: 'Lancer', onPull: run });
    return bump();
  }
  function deal() {
    const Gl = G();
    const listOf = Gl.kind === 'once' ? Gl.pool : [...Gl.items, ...(Gl.spare ?? [])];
    let y = dealNext(listOf, M.used);
    if (y == null) {
      M.used = [];
      y = listOf[0];
    }
    M.used.push(y);
    M.y = y;
    M.pegs = [];
    M.shown = null;
    M.h = 'rope';
    M.typing = false;
    if (Gl.kind === 'once') ctx.battery.set(1);
    M.ask = Gl.ask?.(y, M.served) ?? null;
  }
  function enter(g) {
    M.g = g;
    M.goal = S.goals[g];
    M.tries = 0;
    M.served = 0;
    M.used = [];
    if (M.goal.kind !== 'once') ctx.battery.set(M.goal.battery);
    deal();
    if (M.goal.intro) ctx.say(M.goal.intro);
    refresh();
  }
  async function nextGoal() {
    if (M.g + 1 < S.goals.length) return enter(M.g + 1);
    M.done = true;
    refresh();
    return ctx.onDone({ miss: M.miss });
  }

  /** The launch: each of HIS pennants is read — the ground's height under it —, then the count. */
  async function run() {
    if (M.running || M.done || !M.pegs.length) return;
    const Gl = G();
    const y = M.y;
    const gr = ground();
    const rope = M.rope;
    const pegs = sorted();
    const j = judge(S, y, gr, rope, pegs);
    M.running = true;
    M.ask = null;
    M.shown = [];
    refresh();
    await ctx.battery.spend();
    const first = M.tries === 0;
    M.tries += 1;
    ctx.say(`La corde est tendue à $${frTex(rope)}$${NB}${S.y.unit}. Je lis sous chacun de tes fanions…`);
    for (const x of pegs) {
      await beat(650);
      if (M.dead) return;
      const on = same(fn.f(x), rope);
      M.shown = [...M.shown, { x, on, h: fn.f(x) }];
      ctx.sound(on ? 'pair' : 'tick', M.shown.length + 3);
      bump();
    }
    await beat(500);
    if (M.dead) return;
    if (Gl.kind === 'once' && Gl.evidence)
      ctx.evidence({ id: 'once', build: Gl.evidence(y), values: pegs, ok: j.ok, first });
    ctx.sound(j.ok ? 'fit' : 'rest');
    if (j.ok) {
      j.on.forEach((x) => ctx.record({ name: fn.name, x, y }));
      ctx.formula(`$${j.on.map((x) => `${fn.name}(${frTex(x)}) = ${frTex(y)}`).join('\\qquad ')}$`);
      ctx.say(foundWords(S, y, gr, j.on), 'happy');
      ctx.onServed({ gem: true });
      await beat(1900);
      if (M.dead) return;
      M.running = false;
      M.served += 1;
      if (Gl.kind === 'once' || M.served >= Gl.need) return nextGoal();
    } else {
      M.miss += 1;
      ctx.say(
        `${missWords(S, y, gr, rope, pegs)} ${Gl.kind === 'once' ? 'Un seul lancer par hauteur : en voici une autre.' : 'Une autre hauteur.'}`,
      );
      await beat(2300);
      if (M.dead) return;
      M.running = false;
    }
    deal();
    refresh();
  }

  // —— what his hand sets ——
  const free = () => !M.running && !M.done;
  const setRope = (v, typing = false) => {
    if (!free()) return;
    M.rope = Math.max(S.y.lo, Math.min(S.y.hi, Math.round(v)));
    M.typing = typing;
    M.h = 'rope';
    ctx.sound('click', (M.rope / S.y.step) % 15);
    refresh();
  };
  const addPeg = (x) => {
    if (!free()) return null;
    const at = snapPeg(S, ground(), x);
    if (!M.pegs.some((p) => same(p, at))) {
      if (M.pegs.length >= MAX_PEGS) return null;
      M.pegs = [...M.pegs, at];
      ctx.sound('fit');
    }
    M.h = at;
    refresh();
    return at;
  };
  const dropPeg = (x) => {
    if (!free()) return;
    M.pegs = M.pegs.filter((p) => !same(p, x));
    M.h = 'add';
    ctx.sound('erase');
    refresh();
  };
  const movePeg = (from, to) => {
    if (!free()) return from;
    const at = snapPeg(S, ground(), to);
    if (same(at, from) || M.pegs.some((p) => same(p, at))) return from;
    M.pegs = M.pegs.map((p) => (same(p, from) ? at : p));
    M.h = at;
    ctx.sound('tick', 5);
    refresh();
    return at;
  };
  /** The first place of the grid where no pennant hangs yet. */
  const freePlace = () => gridOf(S, ground()).find((x) => !M.pegs.some((p) => same(p, x))) ?? null;
  const stepPeg = (d) => {
    if (typeof M.h !== 'number') return;
    const grid = gridOf(S, ground());
    let i = grid.findIndex((x) => same(x, M.h)) + d;
    while (i >= 0 && i < grid.length && M.pegs.some((p) => same(p, grid[i]))) i += d;
    if (i >= 0 && i < grid.length) movePeg(M.h, grid[i]);
  };

  function onKey(key, { shift = false, digit } = {}) {
    if (!free()) return false;
    // ← → walk the handles: the rope, each pennant from left to right, then « + fanion »
    const handles = ['rope', ...sorted(), 'add'];
    if (key === 'left' || key === 'right') {
      const i = handles.findIndex((h) => (typeof h === 'number' ? same(h, M.h) : h === M.h));
      M.h = handles[Math.max(0, Math.min(handles.length - 1, i + (key === 'right' ? 1 : -1)))];
      M.typing = false;
      ctx.sound('select');
      refresh();
      return true;
    }
    if (M.h === 'rope') {
      if (key === 'digit') {
        const next = Number(`${M.typing ? M.rope : 0}${digit}`);
        setRope(next > S.y.hi ? digit : next, true);
      } else if (key === 'back') setRope(backDigit(M.rope), true);
      else if (key === 'up' || key === 'down')
        setRope(snapAxis(M.rope + (key === 'up' ? 1 : -1) * S.y.step * (shift ? 5 : 1), S.y));
      else return false;
      return true;
    }
    if (M.h === 'add') {
      if (key !== 'up') return false;
      const x = freePlace();
      if (x != null) addPeg(x);
      return true;
    }
    if (key === 'up' || key === 'down') stepPeg((key === 'up' ? 1 : -1) * (shift ? 2 : 1));
    else if (key === 'back') dropPeg(M.h);
    else return false;
    return true;
  }
  async function solve() {
    if (!free()) return;
    setRope(M.y);
    M.pegs = [];
    gridOf(S, ground())
      .filter((x) => same(fn.f(x), M.y))
      .forEach((x) => addPeg(x));
    await run();
  }

  useEffect(() => {
    bridge.solve = solve;
    bridge.onKey = onKey;
    bridge.state = () => ({
      goal: M.g,
      kind: G()?.kind ?? null,
      ground: ground(),
      once: G()?.kind === 'once',
      running: M.running,
      settled: !M.running,
      done: M.done,
      miss: M.miss,
      level: M.y,
      rope: M.rope,
      pegs: sorted(),
      handle: M.h,
      served: M.served,
      results: M.shown ? M.shown.map((r) => ({ ...r })) : null,
    });
    ctx.machine?.(fn.name, [], { unitX: S.x.unit, unitY: S.y.unit });
    enter(0);
    return () => {
      M.dead = true;
    };
    // the scene lives as long as its place
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // —— the pointer: the rope's ring on the pole, a pennant along the rope ——
  const grabRing = (e) => {
    if (!free()) return;
    ctx.sound('hop', 3);
    M.h = 'rope';
    hand.follow(
      e,
      { ring: true },
      () => {},
      (q) => {
        const v = snapAxis(yAt(q.y), S.y);
        if (!same(v, M.rope)) setRope(v);
      },
    );
  };
  /** A pennant in his hand slides along the rope; a tap, or carrying it away from the rope, takes it off. */
  const carryPeg = (e, x0, fresh) => {
    let at = x0;
    hand.follow(
      e,
      { peg: true },
      (q, moved) => {
        if (fresh) return;
        if (!moved || Math.abs(q.y - py(M.rope)) > 70) dropPeg(at);
      },
      (q) => {
        at = movePeg(at, xAt(q.x));
      },
    );
  };
  const grabPeg = (e, x) => {
    if (!free()) return;
    ctx.sound('hop', 5);
    M.h = x;
    carryPeg(e, x, false);
  };
  const pressRope = (e) => {
    if (!free()) return;
    const at = addPeg(xAt(hand.toScene(e).x));
    if (at != null) carryPeg(e, at, true);
  };

  const Gl = G();
  const gr = ground();
  const ry = py(M.rope);
  const N = 96;
  const line = Array.from({ length: N + 1 }, (_, i) => {
    const x = S.x.lo + ((S.x.hi - S.x.lo) * i) / N;
    return `${i ? 'L' : 'M'}${px(x).toFixed(1)} ${py(fn.f(x)).toFixed(1)}`;
  }).join('');
  const shownAt = (x) => M.shown?.find((r) => same(r.x, x)) ?? null;
  return (
    <div
      className={`fl-root lv-root${M.running ? ' is-running' : ''}`}
      ref={outer}
      data-lv-goal={Gl?.kind ?? ''}
      data-lv-ground={gr}
    >
      <div className="fl-inner" ref={root} style={{ left: ox }}>
        <svg className="fl-svg" viewBox="0 0 1080 478" aria-hidden="true">
          <Mountain ox={ox} sw={sw} near={false} />
          {gr === 'path' ? (
            <path className="lv-slope" d={`${line}L${px(S.x.hi)} ${GROUND}L${px(S.x.lo)} ${GROUND}Z`} />
          ) : null}
          <Rulers S={S} lit={(M.shown ?? []).filter((r) => r.on).map((r) => r.x)} />
          {gr === 'path' ? (
            <path className="lv-path" d={line} />
          ) : (
            S.posts.map((x) => (
              <g key={`s${x}`} className="st-stake" data-lv-stake={x}>
                <path d={`M${px(x)} ${GROUND}V${py(fn.f(x))}`} />
                <circle cx={px(x)} cy={py(fn.f(x))} r="7" />
                <text x={px(x)} y={py(fn.f(x)) - 13} textAnchor="middle">
                  {frText(fn.f(x))}
                </text>
              </g>
            ))
          )}
          {/* the mast that holds the rope's far end */}
          <path className="lv-mast" d={`M${MAST} ${GROUND}V${FIELD.TOP - 14}`} />
          {/* HIS rope, its ring on the pole, and the pennants he hung on it */}
          <path className="lv-rope" d={`M${POLE} ${ry}H${MAST}`} />
          <rect
            className="lv-ropehit"
            x={X0 - 20}
            y={ry - 13}
            width={XW + 40}
            height="26"
            onPointerDown={pressRope}
            data-lv-rope
          />
          {sorted().map((x) => {
            const r = shownAt(x);
            return (
              <g
                key={`p${x}`}
                className={`lv-peg${same(x, M.h) ? ' is-on' : ''}${r ? (r.on ? ' is-met' : ' is-off') : ''}`}
                data-lv-peg={x}
              >
                <path className="lv-plumb" d={`M${px(x)} ${ry}V${GROUND}`} />
                {r && !r.on ? (
                  <>
                    <circle className="lv-under" cx={px(x)} cy={py(r.h)} r="6" />
                    <text className="lv-under__t" x={px(x) + 10} y={py(r.h) + (r.h > M.rope ? -8 : 18)}>
                      {frText(r.h)} {S.y.unit}
                    </text>
                  </>
                ) : null}
                <path
                  className="lv-flag"
                  d={`M${px(x)} ${ry - 4}v26M${px(x)} ${ry - 2}l22 9l-22 9z`}
                  onPointerDown={(e) => grabPeg(e, x)}
                  data-lab-drag
                />
              </g>
            );
          })}
          <circle
            className={`lv-ring${M.h === 'rope' ? ' is-on' : ''}`}
            cx={POLE}
            cy={ry}
            r="12"
            onPointerDown={grabRing}
            data-lab-drag
            data-lv-ring
          />
          <Walker p={M.who} moving={false} />
          <ZeroRider post flip x={1036} y={GROUND} />
        </svg>

        {Gl ? (
          <>
            {/* the rope's height: typed, or the ring slid on the pole */}
            <div
              className={`lv-tag${M.h === 'rope' && !M.running ? ' is-focus' : ''}`}
              style={{ top: Math.max(118, ry - 44) }}
              data-lab-value="rope"
              data-lv-tag
            >
              <small>CORDE</small>
              <output>
                <Tex>{frTex(M.rope)}</Tex>
              </output>
              {S.y.unit}
            </div>
            {M.h === 'rope' && !M.running ? (
              <p className="lv-hint" style={{ top: Math.max(118, ry - 44) - 22 }}>
                ⌨ tape la hauteur
              </p>
            ) : null}
            {/* every gesture also has its button */}
            <div className="lv-bar" data-lv-bar>
              <span className="fl-stepper lv-step">
                Corde
                <button type="button" onClick={() => setRope(snapAxis(M.rope - S.y.step, S.y))} data-lv-btn="rope-">
                  −
                </button>
                <button type="button" onClick={() => setRope(snapAxis(M.rope + S.y.step, S.y))} data-lv-btn="rope+">
                  +
                </button>
              </span>
              <button
                type="button"
                className="lv-add"
                disabled={M.pegs.length >= MAX_PEGS}
                onClick={() => {
                  const x = freePlace();
                  if (x != null) addPeg(x);
                }}
                data-lv-btn="add"
              >
                + fanion
              </button>
              <span className="fl-stepper lv-step">
                Fanion
                <button type="button" disabled={typeof M.h !== 'number'} onClick={() => stepPeg(-1)} data-lv-btn="peg-">
                  ◂
                </button>
                <button type="button" disabled={typeof M.h !== 'number'} onClick={() => stepPeg(1)} data-lv-btn="peg+">
                  ▸
                </button>
              </span>
              <button
                type="button"
                className="lv-add"
                disabled={typeof M.h !== 'number'}
                onClick={() => dropPeg(M.h)}
                data-lv-btn="drop"
              >
                retirer
              </button>
              <em>
                {M.pegs.length
                  ? `${M.pegs.length} fanion${M.pegs.length > 1 ? 's' : ''} sur la corde`
                  : `appuie sur la corde pour y accrocher un fanion${NN}: autant que tu crois`}
              </em>
            </div>
            {M.drag?.ring || M.drag?.peg ? (
              <i className="lv-held" data-fl-held style={{ left: M.drag.x, top: M.drag.y }} />
            ) : null}

            {M.ask && !M.running ? (
              <div className="st-ask" data-lv-ask>
                <MathText>{M.ask}</MathText>
              </div>
            ) : null}
          </>
        ) : null}
      </div>
    </div>
  );
}
