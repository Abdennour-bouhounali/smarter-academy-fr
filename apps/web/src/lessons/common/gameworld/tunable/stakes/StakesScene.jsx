/**
 * THE SCENE KIND `stakes` — ITS DRAWING AND ITS PLAY (rules: `stakes.js`). The foot of a mountain path: a wooden
 * BOARD carries the table of values, the meadow under it is the field where each column becomes a stake. What his
 * hand does here, and nowhere else in the lesson:
 *   `fill` / `once`  an empty column of the board: he TYPES its image, computed from the expression;
 *   `plant`          the column he filled is a stake: he carries it into the meadow, to ITS point — so far along the
 *                    ground, so high on the pole. It stands where HE lets it go; the world reads that place;
 *   `read`           the finished table: he points at the column that answers.
 * Coordinates: the scene's own 1080 × 478, the ground at y 396.
 */
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import MathText from '../../../components/MathText';
import { frTex, frText } from '../../numberGallery/rules';
import { createCrowd } from '../flow/crowd';
import { Walker } from '../flow/Figures';
import { backDigit, dealNext, typeDigit } from '../flow/flow';
import { handOf } from '../hand';
import { ZeroRider } from '../parts';
import { FIELD, Mountain, Rulers, scaleOf } from './Field';
import { fillWords, judgePlant, plantWords, pointTex, readWords, same, snapAxis, snapPoint } from './stakes';

const Tex = ({ children }) => <MathText>{`$${children}$`}</MathText>;
const { GROUND, TOP, X0, XW, POLE } = FIELD;
const BOARD = { left: 150, label: 112, col: 58 };
const NB = ' ';

export default function StakesScene({ spec, ctx, bridge }) {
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
      x: null, // the column in play
      his: 0,
      fresh: true,
      cols: Object.fromEntries(S.xs.map((x) => [x, (S.known ?? []).includes(x) ? fn.f(x) : null])),
      planted: Object.fromEntries(S.xs.map((x) => [x, (S.known ?? []).includes(x)])),
      mine: [], // the columns he filled, still to plant
      stake: null, // where HIS stake stands, not judged yet { x, y }
      pick: null, // read: the column he points at
      served: 0,
      used: [],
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
  const { px, py, xAt, yAt } = scaleOf(S);
  const colLeft = (x) => BOARD.label + S.xs.indexOf(x) * BOARD.col;
  const G = () => M.goal;
  const kind = () => M.goal?.kind;
  const typed = () => kind() === 'fill' || kind() === 'once';
  const beat = (ms) => ctx.wait(ctx.motion ? ms : Math.min(ms, 80));

  function refresh() {
    if (M.done) return bump();
    const k = kind();
    if (!M.running) {
      if (typed())
        ctx.formula(
          `$${fn.name}(${frTex(M.x)}) = ${fn.calc(M.x)} \\overset{?}{=} ${M.fresh ? '\\ldots' : frTex(M.his)}$`,
        );
      else if (k === 'plant') ctx.formula(`Le point $${pointTex(M.x, M.cols[M.x])}$ : où est-il${' '}?`);
      else ctx.formula(`$${fn.name}(${frTex(M.x)}) = \\ldots$ ?`);
    }
    const ready = !M.running && (typed() ? !M.fresh : k === 'plant' ? M.stake != null : M.pick != null);
    ctx.lever.set({ ready, label: 'Lancer', onPull: typed() ? runFill : k === 'plant' ? runPlant : runRead });
    return bump();
  }
  /** The next thing asked in the goal: a column to fill, a stake to plant, a reading. */
  function deal() {
    const Gl = G();
    const k = Gl.kind;
    M.his = 0;
    M.fresh = true;
    M.stake = null;
    M.pick = null;
    if (k === 'fill') M.x = Gl.xs.find((x) => M.cols[x] == null);
    else if (k === 'plant') M.x = M.mine.find((x) => !M.planted[x]);
    else {
      const list = k === 'once' ? Gl.pool : [...Gl.xs, ...(Gl.spare ?? [])];
      let x = dealNext(list, M.used);
      if (x == null) {
        M.used = [];
        x = list[0];
      }
      M.used.push(x);
      M.x = x;
      if (k === 'once') ctx.battery.set(1);
    }
    M.ask = k === 'plant' ? null : (Gl.ask?.(M.x, M.served) ?? null);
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
  /** The world writes the rest of the table and plants every stake still lying down. */
  async function complete() {
    ctx.say('Le tableau continue tout seul : chaque calcul remplit une colonne, chaque colonne plante un poteau.');
    for (const x of S.xs) {
      if (M.dead) return;
      if (M.cols[x] == null) {
        M.cols[x] = fn.f(x);
        ctx.sound('pencil');
        bump();
        await beat(380);
      }
      if (!M.planted[x]) {
        M.planted[x] = true;
        ctx.record({ name: fn.name, x, y: fn.f(x) });
        ctx.sound('hop', (x % 7) + 2);
        bump();
        await beat(380);
      }
    }
  }

  /** `fill` / `once`: the number he typed in the column, against the expression. */
  async function runFill() {
    if (M.running || M.done || !typed() || M.fresh) return;
    const Gl = G();
    const x = M.x;
    const his = M.his;
    const real = fn.f(x);
    const ok = same(his, real);
    M.running = true;
    M.ask = null;
    refresh();
    await ctx.battery.spend();
    const first = M.tries === 0;
    M.tries += 1;
    if (Gl.kind === 'once' && Gl.evidence)
      ctx.evidence({ id: 'once', build: Gl.evidence(x), values: [his], ok, first });
    ctx.sound(ok ? 'fit' : 'rest');
    if (ok) {
      M.cols[x] = real;
      M.mine.push(x);
      ctx.formula(`$${fn.name}(${frTex(x)}) = ${fn.calc(x)} = ${frTex(real)}$`);
      ctx.say(
        `$${fn.name}(${frTex(x)}) = ${fn.calc(x)} = ${frTex(real)}$${NB}: la colonne de $${frTex(x)}$ est remplie.`,
        'happy',
      );
      ctx.onServed({ gem: true });
      await beat(1300);
      if (M.dead) return;
      M.running = false;
      if (Gl.kind === 'once') {
        M.running = true;
        bump();
        await complete();
        if (M.dead) return;
        M.running = false;
        return nextGoal();
      }
      if (Gl.xs.every((v) => M.cols[v] != null)) return nextGoal();
    } else {
      M.miss += 1;
      ctx.say(
        `${fillWords(S, x, his)}${Gl.kind === 'once' ? ' Un seul lancer par colonne : en voici une autre.' : ''}`,
      );
      await beat(1700);
      if (M.dead) return;
      M.running = false;
    }
    deal();
    refresh();
  }

  /** `plant`: the stake where HE let it go, against its column. */
  async function runPlant() {
    if (M.running || M.done || kind() !== 'plant' || !M.stake) return;
    const x = M.x;
    const at = M.stake;
    const j = judgePlant(S, x, at);
    M.running = true;
    refresh();
    await ctx.battery.spend();
    ctx.say(
      `Je lis ton poteau${NB}: à $${frTex(at.x)}$${NB}${S.x.unit} du départ, haut de $${frTex(at.y)}$${NB}${S.y.unit}…`,
    );
    await beat(900);
    if (M.dead) return;
    ctx.sound(j.ok ? 'fit' : 'rest');
    if (j.ok) {
      M.planted[x] = true;
      M.stake = null;
      ctx.record({ name: fn.name, x, y: fn.f(x) });
      ctx.say(
        `La colonne de $${frTex(x)}$ est le point $${pointTex(x, fn.f(x))}$${NB}: son abscisse est $${frTex(x)}$, son ordonnée est $${frTex(fn.f(x))}$.`,
        'happy',
      );
      ctx.onServed({ gem: true });
      await beat(1400);
      if (M.dead) return;
      M.running = false;
      if (M.mine.every((v) => M.planted[v])) return nextGoal();
      deal();
    } else {
      M.miss += 1;
      ctx.say(plantWords(S, x, at));
      await beat(1700);
      if (M.dead) return;
      M.running = false;
    }
    refresh();
  }

  /** `read`: the column he points at, against the one asked. */
  async function runRead() {
    if (M.running || M.done || kind() !== 'read' || M.pick == null) return;
    const Gl = G();
    const x = M.x;
    const pick = M.pick;
    const ok = same(pick, x);
    M.running = true;
    M.ask = null;
    refresh();
    await ctx.battery.spend();
    ctx.sound(ok ? 'fit' : 'rest');
    if (ok) {
      ctx.record({ name: fn.name, x, y: fn.f(x) });
      ctx.formula(`$${fn.name}(${frTex(x)}) = ${frTex(fn.f(x))}$`);
      ctx.say(
        `Sous $${frTex(x)}$, le tableau donne $${frTex(fn.f(x))}$${NB}: $${fn.name}(${frTex(x)}) = ${frTex(fn.f(x))}$. L’image se lit juste sous le nombre.`,
        'happy',
      );
      ctx.onServed({ gem: true });
      await beat(1400);
      if (M.dead) return;
      M.running = false;
      M.served += 1;
      if (M.served >= Gl.need) return nextGoal();
    } else {
      M.miss += 1;
      ctx.say(`${readWords(S, x, pick)} Une autre lecture.`);
      await beat(1700);
      if (M.dead) return;
      M.running = false;
    }
    deal();
    refresh();
  }

  const setHis = (v) => {
    if (M.running || M.done) return;
    M.his = Math.max(0, Math.min(999, Math.round(v)));
    M.fresh = false;
    ctx.sound('click', M.his % 15);
    refresh();
  };
  const setStake = (at) => {
    if (M.running || M.done) return;
    M.stake = at;
    ctx.sound(at ? 'fit' : 'erase');
    refresh();
  };
  const setPick = (x) => {
    if (M.running || M.done || kind() !== 'read') return;
    M.pick = x;
    ctx.sound('select');
    refresh();
  };

  function onKey(key, { shift = false, digit } = {}) {
    if (M.running || M.done) return false;
    const k = kind();
    if (typed()) {
      if (key === 'digit') setHis(typeDigit(M.fresh ? 0 : M.his, digit));
      else if (key === 'back') setHis(backDigit(M.his));
      else if (key === 'up' || key === 'down')
        setHis((M.fresh ? 0 : M.his) + (key === 'up' ? 1 : -1) * S.y.step * (shift ? 5 : 1));
      else return false;
      return true;
    }
    if (k === 'plant') {
      // the four arrows walk his stake over the meadow: ← → along the ground, ↑ ↓ up the pole (⇧: five marks)
      const at = M.stake ?? { x: S.x.lo, y: S.y.lo };
      const n = shift ? 5 : 1;
      if (key === 'left' || key === 'right')
        setStake({ ...at, x: snapAxis(at.x + (key === 'right' ? 1 : -1) * S.x.step, S.x) });
      else if (key === 'up' || key === 'down')
        setStake({ ...at, y: snapAxis(at.y + (key === 'up' ? 1 : -1) * S.y.step * n, S.y) });
      else return false;
      return true;
    }
    if (key !== 'left' && key !== 'right') return false;
    const i = M.pick == null ? (key === 'right' ? -1 : S.xs.length) : S.xs.indexOf(M.pick);
    setPick(S.xs[Math.max(0, Math.min(S.xs.length - 1, i + (key === 'right' ? 1 : -1)))]);
    return true;
  }
  async function solve() {
    if (M.running || M.done) return;
    const k = kind();
    if (typed()) {
      setHis(fn.f(M.x));
      await runFill();
    } else if (k === 'plant') {
      setStake({ x: M.x, y: fn.f(M.x) });
      await runPlant();
    } else {
      setPick(M.x);
      await runRead();
    }
  }

  useEffect(() => {
    bridge.solve = solve;
    bridge.onKey = onKey;
    bridge.state = () => ({
      goal: M.g,
      kind: kind() ?? null,
      once: kind() === 'once',
      running: M.running,
      settled: !M.running,
      done: M.done,
      miss: M.miss,
      x: M.x,
      his: M.his,
      fresh: M.fresh,
      cols: { ...M.cols },
      planted: { ...M.planted },
      stake: M.stake ? { ...M.stake } : null,
      pick: M.pick,
      served: M.served,
    });
    ctx.machine?.(fn.name, [], { unitX: S.x.unit, unitY: S.y.unit });
    enter(0);
    return () => {
      M.dead = true;
    };
    // the scene lives as long as its place
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // —— the pointer: the stake carried into the meadow ——
  const fieldAt = (q) => {
    if (q.x < X0 - 34 || q.x > X0 + XW + 34 || q.y < TOP - 24 || q.y > GROUND + 26) return null;
    return snapPoint(S, xAt(q.x), yAt(q.y));
  };
  const grabStake = (e) => {
    if (M.running || M.done || kind() !== 'plant') return;
    ctx.sound('hop', 4);
    hand.follow(e, { stake: true }, (q, moved) => {
      if (!moved) return;
      setStake(fieldAt(q));
    });
  };

  const Gl = G();
  const k = kind();
  const live = M.drag?.stake ? fieldAt(M.drag) : M.stake; // where his stake stands now (held or let go)
  return (
    <div className={`fl-root st-root${M.running ? ' is-running' : ''}`} ref={outer} data-st-goal={k ?? ''}>
      <div className="fl-inner" ref={root} style={{ left: ox }}>
        <svg className="fl-svg" viewBox="0 0 1080 478" aria-hidden="true">
          {/* the mountain, pale — a picture, nothing of it answers the hand —, then the field's two rulers */}
          <Mountain ox={ox} sw={sw} />
          <Rulers S={S} />
          {/* the stakes standing: one per column planted */}
          {S.xs
            .filter((x) => M.planted[x])
            .map((x) => (
              <g
                key={`s${x}`}
                className={`st-stake${k === 'read' && M.pick === x ? ' is-pick' : ''}`}
                data-st-stake={x}
                onPointerDown={k === 'read' ? () => setPick(x) : undefined}
              >
                <path d={`M${px(x)} ${GROUND}V${py(fn.f(x))}`} />
                <circle cx={px(x)} cy={py(fn.f(x))} r="7" />
                <text x={px(x)} y={py(fn.f(x)) - 13} textAnchor="middle">
                  {frText(fn.f(x))}
                </text>
              </g>
            ))}
          {/* HIS stake: where he holds it, or where he let it go — its two readings drawn to the rulers */}
          {k === 'plant' && live ? (
            <g className={`st-stake is-mine${M.drag?.stake ? ' is-held' : ''}`} data-st-mine>
              <path className="st-guide" d={`M${POLE} ${py(live.y)}H${px(live.x)}`} />
              <path d={`M${px(live.x)} ${GROUND}V${py(live.y)}`} />
              <circle cx={px(live.x)} cy={py(live.y)} r="9" onPointerDown={grabStake} data-lab-drag />
            </g>
          ) : null}
          <Walker p={M.who} moving={false} />
          <ZeroRider post flip x={1036} y={GROUND} />
        </svg>

        {Gl ? (
          <>
            {/* the board: the table of values */}
            <div className="st-board" style={{ left: BOARD.left }} data-st-board>
              <header>
                <MathText>{S.sign ?? `$${fn.name}(x) = ${fn.tex}$`}</MathText>
              </header>
              <div className="st-row">
                <span className="st-lab" style={{ width: BOARD.label }}>
                  <Tex>x</Tex> ({S.x.unit})
                </span>
                {S.xs.map((x) => (
                  <b
                    key={x}
                    className={`st-x${M.x === x && k !== 'read' ? ' is-on' : ''}`}
                    style={{ width: BOARD.col }}
                  >
                    <Tex>{frTex(x)}</Tex>
                  </b>
                ))}
              </div>
              <div className="st-row">
                <span className="st-lab" style={{ width: BOARD.label }}>
                  <Tex>{`${fn.name}(x)`}</Tex> ({S.y.unit})
                </span>
                {S.xs.map((x) => {
                  const typing = typed() && M.x === x && !M.done;
                  return (
                    <b
                      key={x}
                      className={`st-cell${M.cols[x] == null ? ' is-empty' : ''}${typing && !M.running ? ' is-focus' : ''}${k === 'read' && M.pick === x ? ' is-pick' : ''}${k === 'read' ? ' is-read' : ''}`}
                      style={{ width: BOARD.col }}
                      data-st-cell={x}
                      data-lab-value={typing ? 'his' : undefined}
                      onPointerDown={k === 'read' ? () => setPick(x) : undefined}
                    >
                      {M.cols[x] != null ? (
                        <Tex>{frTex(M.cols[x])}</Tex>
                      ) : typing ? (
                        M.fresh ? (
                          '…'
                        ) : (
                          <Tex>{frTex(M.his)}</Tex>
                        )
                      ) : null}
                    </b>
                  );
                })}
              </div>
            </div>
            {typed() && !M.running ? (
              <p className="st-hint" style={{ left: BOARD.left + colLeft(M.x) + BOARD.col / 2 }}>
                ⌨ tape le nombre
              </p>
            ) : null}
            {k === 'read' && !M.running ? <p className="st-hint st-hint--read">montre la colonne qui répond</p> : null}

            {/* the stake of the column in play, lying under its column until he carries it into the meadow */}
            {k === 'plant' && !M.stake && !M.drag?.stake && !M.running ? (
              <div
                className="st-chip"
                style={{ left: BOARD.left + colLeft(M.x) + BOARD.col / 2 }}
                onPointerDown={grabStake}
                data-lab-drag
                data-st-chip={M.x}
              >
                <Tex>{pointTex(M.x, M.cols[M.x])}</Tex>
                <em>porte ce poteau à son point</em>
              </div>
            ) : null}
            {k === 'plant' && (M.stake || M.drag?.stake) ? (
              <div className="st-chip is-out" style={{ left: BOARD.left + colLeft(M.x) + BOARD.col / 2 }}>
                <Tex>{pointTex(M.x, M.cols[M.x])}</Tex>
              </div>
            ) : null}
            {M.drag?.stake ? (
              <b className="st-held" style={{ left: M.drag.x, top: M.drag.y }} data-fl-held>
                <Tex>{pointTex(M.x, M.cols[M.x])}</Tex>
              </b>
            ) : null}

            {M.ask && !M.running ? (
              <div className="st-ask" data-st-ask>
                <MathText>{M.ask}</MathText>
              </div>
            ) : null}
          </>
        ) : null}
      </div>
    </div>
  );
}
