/**
 * THE SCENE KIND `units` — ITS DRAWING AND ITS PLAY (rules: `units.js`). A recorder in a park: its paper carries the
 * curve of the day, its NEEDLE goes where HIS sentence says. What his hand does here, and nowhere else in the lesson:
 *   `tag`    the recorder pins a point and writes « t(10) = 15 »: he lays the two UNIT tags on its two numbers;
 *   `write`  someone says the sentence: he carries its two numbers into the holes of « t(☐) = ☐ »;
 *   `tell` / `once`  a question of the situation: he TYPES the number read and chooses its unit.
 * A sentence the paper does not show is READ anyway: the needle goes to its hour, and the world says what it found.
 * Coordinates: the scene's own 1080 × 478 (`stakes/Field.jsx`).
 */
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import MathText from '../../../components/MathText';
import { frTex } from '../../numberGallery/rules';
import { createCrowd } from '../flow/crowd';
import { Walker } from '../flow/Figures';
import { backDigit, typeDigit } from '../flow/flow';
import { handOf } from '../hand';
import { dropIn } from '../notate/notate';
import { ZeroRider } from '../parts';
import { FIELD, Rulers, scaleOf } from '../stakes/Field';
import { answerOf, meaningOf, missAnswer, missSentence, readOf, same, sentenceOf, sheetOf } from './units';

const Tex = ({ children }) => <MathText>{`$${children}$`}</MathText>;
const { GROUND, TOP, X0, XW, POLE } = FIELD;
const NB = ' ';

export default function UnitsScene({ spec, ctx, bridge }) {
  const [, setTick] = useState(0);
  const bump = () => setTick((t) => (t + 1) % 1e9);
  const R = useRef(null);
  if (!R.current) {
    const crowd = createCrowd({ motion: false, bump: () => {} });
    R.current = {
      sheet: sheetOf(spec),
      who: crowd.person(0, { pos: 946, ground: GROUND }),
      g: -1,
      goal: null,
      running: false,
      done: false,
      dead: false,
      miss: 0,
      tries: 0,
      i: 0, // tag / write: the reading in play
      holes: { in: null, out: null },
      item: null, // tell / once: the question
      his: 0,
      fresh: true,
      unit: null, // tell / once: the unit he chose ('x' | 'y')
      order: ['x', 'y'],
      dealt: 0,
      served: 0,
      used: [],
      ask: null,
      needle: null, // where the needle stands (a number of the horizontal ruler)
      drag: null,
    };
  }
  const M = R.current;
  const sheet = M.sheet;
  const name = sheet.name;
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
  const { px, py } = scaleOf(sheet);
  const G = () => M.goal;
  const kind = () => M.goal?.kind;
  const slots = () => kind() === 'tag' || kind() === 'write';
  const beat = (ms) => ctx.wait(ctx.motion ? ms : Math.min(ms, 80));
  const X = () => G().xs[M.i];
  const Y = () => sheet.f(X());
  const unitOf = (r) => sheet[r].unit;

  function refresh() {
    if (M.done) return bump();
    const k = kind();
    if (!M.running) {
      if (k === 'tag') ctx.formula(`$${name}(${frTex(X())}) = ${frTex(Y())}$`);
      else if (k === 'write') {
        const m = (h) => (M.holes[h] === 'x' ? frTex(X()) : M.holes[h] === 'y' ? frTex(Y()) : '\\square');
        ctx.formula(`$${name}(${m('in')}) = ${m('out')}$ ?`);
      } else if (M.item.x != null) ctx.formula(`$${name}(${frTex(M.item.x)}) = \\ldots$ ?`);
      else ctx.formula(`$${name}(\\,\\ldots) = ${frTex(M.item.y)}$ ?`);
    }
    const ready = !M.running && (slots() ? meaningOf(M.holes, 0, 1) != null : !M.fresh && M.unit != null);
    ctx.lever.set({ ready, label: 'Lancer', onPull: slots() ? runSlots : runTell });
    return bump();
  }
  function deal() {
    const Gl = G();
    const k = Gl.kind;
    M.holes = { in: null, out: null };
    M.his = 0;
    M.fresh = true;
    M.unit = null;
    M.dealt += 1;
    M.order = M.dealt % 2 ? ['x', 'y'] : ['y', 'x'];
    if (k === 'tag') {
      M.needle = X();
      M.ask = null;
    } else if (k === 'write') {
      M.needle = null;
      M.ask = 'sentence';
    } else {
      const listOf = k === 'once' ? Gl.pool : [...Gl.items, ...(Gl.spare ?? [])];
      const key = (it) => (it.x != null ? `x${it.x}` : `y${it.y}`);
      let it = listOf.find((q) => !M.used.includes(key(q))) ?? null;
      if (!it) {
        M.used = [];
        [it] = listOf;
      }
      M.used.push(key(it));
      M.item = it;
      M.needle = null;
      M.ask = Gl.ask?.(it, M.served) ?? null;
      if (k === 'once') ctx.battery.set(1);
    }
  }
  function enter(g) {
    M.g = g;
    M.goal = spec.goals[g];
    M.tries = 0;
    M.i = 0;
    M.served = 0;
    M.used = [];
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
  /** The needle travels along the paper to `to`. */
  async function sweep(to) {
    const from = M.needle ?? sheet.x.lo;
    const n = ctx.motion ? 14 : 1;
    for (let s = 1; s <= n; s += 1) {
      M.needle = from + ((to - from) * s) / n;
      bump();
      await ctx.wait(ctx.motion ? 45 : 10);
      if (M.dead) return;
    }
    ctx.sound('pair', 6);
  }

  /** `tag` / `write`: the sentence HIS slots make is read by the needle. */
  async function runSlots() {
    if (M.running || M.done || !slots()) return;
    const [x, y] = [X(), Y()];
    const m = meaningOf(M.holes, x, y);
    if (!m) return;
    const r = readOf(sheet, m.at, m.value);
    M.running = true;
    refresh();
    await ctx.battery.spend();
    ctx.say(`Tu dis${NB}: «${NB}${sentenceOf(spec, m.at, m.value)}${NB}» L’aiguille y va…`);
    if (r.on) await sweep(m.at);
    else await beat(600);
    if (M.dead) return;
    await beat(500);
    if (M.dead) return;
    ctx.sound(r.ok ? 'fit' : 'rest');
    if (r.ok) {
      ctx.lived?.({ x, y });
      ctx.formula(`$${name}(${frTex(x)}) = ${frTex(y)}$`);
      ctx.say(
        `À $${frTex(x)}$${NB}${unitOf('x')}, l’aiguille est bien à $${frTex(y)}$${NB}${unitOf('y')}${NB}: $${name}(${frTex(x)}) = ${frTex(y)}$ veut dire «${NB}${sentenceOf(spec, x, y)}${NB}»`,
        'happy',
      );
      ctx.onServed({ gem: true });
      await beat(1700);
      if (M.dead) return;
      M.running = false;
      M.i += 1;
      if (M.i >= G().xs.length) return nextGoal();
      deal();
    } else {
      M.miss += 1;
      ctx.say(missSentence(spec, sheet, m.at, m.value));
      await beat(2000);
      if (M.dead) return;
      M.running = false;
      M.holes = { in: null, out: null };
      if (kind() === 'tag') M.needle = x;
    }
    refresh();
  }

  /** `tell` / `once`: the number he typed and the unit he chose, against the paper. */
  async function runTell() {
    if (M.running || M.done || slots() || M.fresh || !M.unit) return;
    const Gl = G();
    const it = M.item;
    const [his, unit] = [M.his, M.unit];
    const ans = answerOf(spec, it);
    const unitOk = unit === ans.unit;
    const ok = unitOk && same(his, ans.n);
    M.running = true;
    M.ask = null;
    refresh();
    await ctx.battery.spend();
    const first = M.tries === 0;
    M.tries += 1;
    if (unitOk) {
      const to = it.x != null ? it.x : his;
      if (to >= sheet.x.lo && to <= sheet.x.hi) await sweep(to);
      if (M.dead) return;
      await beat(400);
    }
    if (M.dead) return;
    if (Gl.kind === 'once' && Gl.evidence)
      ctx.evidence({ id: 'once', build: Gl.evidence(it), values: [unitOk ? his : -1], ok, first });
    ctx.sound(ok ? 'fit' : 'rest');
    if (ok) {
      const [x, y] = it.x != null ? [it.x, ans.n] : [ans.n, it.y];
      ctx.lived?.({ x, y });
      ctx.formula(`$${name}(${frTex(x)}) = ${frTex(y)}$`);
      ctx.say(
        `$${name}(${frTex(x)}) = ${frTex(y)}$${NB}: ${sentenceOf(spec, x, y).replace(/^./, (c) => c.toLowerCase())} Chaque nombre garde l’unité de sa règle.`,
        'happy',
      );
      ctx.onServed({ gem: true });
      await beat(1700);
      if (M.dead) return;
      M.running = false;
      M.served += 1;
      if (Gl.kind === 'once' || M.served >= Gl.need) return nextGoal();
    } else {
      M.miss += 1;
      ctx.say(
        `${missAnswer(spec, sheet, it, his, unit)} ${Gl.kind === 'once' ? 'Un seul lancer par question : en voici une autre.' : 'Une autre question.'}`,
      );
      await beat(2100);
      if (M.dead) return;
      M.running = false;
    }
    deal();
    refresh();
  }

  const free = () => !M.running && !M.done;
  const setHole = (hole, which) => {
    if (!free()) return;
    M.holes = dropIn(M.holes, hole, which);
    ctx.sound(which ? 'fit' : 'erase');
    refresh();
  };
  const setHis = (v) => {
    if (!free()) return;
    M.his = Math.max(0, Math.min(999, Math.round(v)));
    M.fresh = false;
    ctx.sound('click', M.his % 15);
    refresh();
  };
  const setUnit = (u) => {
    if (!free()) return;
    M.unit = u;
    ctx.sound('select');
    refresh();
  };

  function onKey(key, { shift = false, digit } = {}) {
    if (!free()) return false;
    if (slots()) {
      if (key !== 'left' && key !== 'right') return false;
      // ← → lay the two tags (or the two numbers) one way, then the other
      M.holes = M.holes.in === 'x' ? { in: 'y', out: 'x' } : { in: 'x', out: 'y' };
      ctx.sound('swap');
      refresh();
      return true;
    }
    if (key === 'digit') setHis(typeDigit(M.fresh ? 0 : M.his, digit));
    else if (key === 'back') setHis(backDigit(M.his));
    else if (key === 'up' || key === 'down') setHis((M.fresh ? 0 : M.his) + (key === 'up' ? 1 : -1) * (shift ? 10 : 1));
    else if (key === 'left' || key === 'right') setUnit(M.order[key === 'left' ? 0 : 1]);
    else return false;
    return true;
  }
  async function solve() {
    if (!free()) return;
    if (slots()) {
      M.holes = { in: 'x', out: 'y' };
      refresh();
      await runSlots();
    } else {
      const ans = answerOf(spec, M.item);
      setHis(ans.n);
      setUnit(ans.unit);
      await runTell();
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
      x: slots() ? X() : null,
      item: slots() ? null : { ...M.item },
      holes: { ...M.holes },
      his: M.his,
      fresh: M.fresh,
      unit: M.unit,
      order: [...M.order],
      needle: M.needle,
      served: M.served,
    });
    enter(0);
    return () => {
      M.dead = true;
    };
    // the scene lives as long as its place
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // —— the pointer: a unit tag, or a number of the sentence, carried to a slot of the line ——
  const grab = (e, which, from = null) => {
    if (!free()) return;
    ctx.sound('hop', which === 'x' ? 3 : 6);
    hand.follow(e, { chip: which }, (q, moved, ev) => {
      if (!moved) return;
      const hole = hand.under(ev, 'data-un-slot');
      if (hole) setHole(hole, which);
      else if (from) setHole(from, null);
    });
  };

  const Gl = G();
  const k = kind();
  const N = 96;
  const line = Array.from({ length: N + 1 }, (_, i) => {
    const x = sheet.x.lo + ((sheet.x.hi - sheet.x.lo) * i) / N;
    return `${i ? 'L' : 'M'}${px(x).toFixed(1)} ${py(sheet.f(x)).toFixed(1)}`;
  }).join('');
  const x0 = Gl && slots() ? X() : null;
  const y0 = x0 == null ? null : Y();
  const m = x0 == null ? null : meaningOf(M.holes, x0, y0);
  // what a chip shows: a unit (tag) or a number of the sentence (write)
  const chipText = (which) => (k === 'tag' ? unitOf(which) : <Tex>{frTex(which === 'x' ? x0 : y0)}</Tex>);
  const placed = (which) => M.holes.in === which || M.holes.out === which || M.drag?.chip === which;
  const slot = (h) => {
    const which = M.holes[h];
    return (
      <i
        className={`un-slot${which ? ' is-full' : ''}${M.drag?.chip ? ' is-target' : ''}${k === 'tag' ? ' un-slot--tag' : ''}`}
        data-un-slot={h}
        onPointerDown={which ? (e) => grab(e, which, h) : undefined}
      >
        {which ? chipText(which) : null}
      </i>
    );
  };
  const typedField = (
    <output className={`un-type${M.running ? '' : ' is-focus'}`} data-lab-value="his" data-un-type>
      {M.fresh ? '…' : <Tex>{frTex(M.his)}</Tex>}
    </output>
  );
  const parts = spec.sentence.split(/(\{x\}|\{y\})/);
  return (
    <div className={`fl-root un-root${M.running ? ' is-running' : ''}`} ref={outer} data-un-goal={k ?? ''}>
      <div className="fl-inner" ref={root} style={{ left: ox }}>
        <svg className="fl-svg" viewBox="0 0 1080 478" aria-hidden="true">
          {/* the park, pale: two trees, the lawn — a picture */}
          <rect x={-ox} y={GROUND} width={sw} height={478 - GROUND} className="fl-floor" />
          <path d={`M${-ox} ${GROUND}H${sw - ox}`} className="fl-groundline" />
          {[58, 1004].map((x) => (
            <g key={x} className="un-tree">
              <path d={`M${x} ${GROUND}v-70`} />
              <circle cx={x} cy={GROUND - 100} r="44" />
            </g>
          ))}
          {/* the recorder's paper and its two rulers */}
          <rect className="un-paper" x={POLE} y={TOP - 14} width={X0 + XW + 30 - POLE} height={GROUND - TOP + 14} />
          <Rulers S={sheet} />
          <path className="un-curve" d={line} />
          {M.needle != null ? (
            <g className="un-needle" data-un-needle>
              <path d={`M${px(M.needle)} ${TOP - 14}V${GROUND}`} />
              {k === 'tag' && !M.running ? (
                <path className="un-guide" d={`M${POLE} ${py(sheet.f(M.needle))}H${px(M.needle)}`} />
              ) : null}
              <circle cx={px(M.needle)} cy={py(sheet.f(M.needle))} r="8" />
            </g>
          ) : null}
          <Walker p={M.who} moving={false} />
          <ZeroRider post flip x={1036} y={GROUND} />
        </svg>

        {Gl ? (
          <>
            {/* the recorder's card: the line, and the sentence his slots make */}
            <div className="un-card" data-un-card>
              <div className="un-line" data-un-line>
                <small>LE RELEVÉ</small>
                {k === 'tag' ? (
                  <p>
                    <Tex>{`${name}(`}</Tex>
                    <span className="un-pair">
                      <b>
                        <Tex>{frTex(x0)}</Tex>
                      </b>
                      {slot('in')}
                    </span>
                    <Tex>{') ='}</Tex>
                    <span className="un-pair">
                      <b>
                        <Tex>{frTex(y0)}</Tex>
                      </b>
                      {slot('out')}
                    </span>
                  </p>
                ) : k === 'write' ? (
                  <p>
                    <Tex>{`${name}(`}</Tex>
                    {slot('in')}
                    <Tex>{') ='}</Tex>
                    {slot('out')}
                  </p>
                ) : M.item.x != null ? (
                  <p>
                    <Tex>{`${name}(${frTex(M.item.x)}) =`}</Tex>
                    {typedField}
                  </p>
                ) : (
                  <p>
                    <Tex>{`${name}(`}</Tex>
                    {typedField}
                    <Tex>{`) = ${frTex(M.item.y)}`}</Tex>
                  </p>
                )}
              </div>
              <div className="un-side">
                {slots() ? (
                  <>
                    <small>{k === 'tag' ? 'LES DEUX UNITÉS' : 'TA LIGNE DIT'}</small>
                    {k === 'tag' ? (
                      <p className="un-tray">
                        {['x', 'y'].map((which) => (
                          <b
                            key={which}
                            className={`un-chip un-chip--unit${placed(which) ? ' is-gone' : ''}`}
                            onPointerDown={placed(which) ? undefined : (e) => grab(e, which)}
                            data-lab-drag
                            data-un-chip={which}
                          >
                            {unitOf(which)}
                          </b>
                        ))}
                        <em>pose chaque unité sous son nombre</em>
                      </p>
                    ) : null}
                    <p className="un-says" data-un-says>
                      {m ? <MathText>{sentenceOf(spec, m.at, m.value)}</MathText> : k === 'write' ? '…' : null}
                    </p>
                  </>
                ) : (
                  <>
                    <small>SON UNITÉ</small>
                    <p className="un-tray">
                      {M.order.map((u) => (
                        <button
                          key={u}
                          type="button"
                          className={`un-unit${M.unit === u ? ' is-on' : ''}`}
                          onClick={() => setUnit(u)}
                          data-un-unit={u}
                        >
                          {unitOf(u)}
                        </button>
                      ))}
                    </p>
                    {!M.running ? <p className="un-hint">⌨ tape le nombre, puis choisis son unité</p> : null}
                  </>
                )}
              </div>
            </div>
            {M.drag?.chip ? (
              <b
                className={`un-chip is-held${k === 'tag' ? ' un-chip--unit' : ''}`}
                style={{ left: M.drag.x, top: M.drag.y }}
                data-fl-held
              >
                {chipText(M.drag.chip)}
              </b>
            ) : null}

            {M.ask && !M.running ? (
              <div className="st-ask un-ask" data-un-ask>
                {M.ask === 'sentence' ? (
                  <p>
                    {parts.map((part, i) =>
                      part === '{x}' || part === '{y}' ? (
                        <b
                          key={part}
                          className={`un-chip${placed(part[1]) ? ' is-gone' : ''}`}
                          onPointerDown={placed(part[1]) ? undefined : (e) => grab(e, part[1])}
                          data-lab-drag
                          data-un-chip={part[1]}
                        >
                          <Tex>{frTex(part[1] === 'x' ? x0 : y0)}</Tex>
                        </b>
                      ) : (
                        // the sentence's own words, in their order
                        // eslint-disable-next-line react/no-array-index-key
                        <span key={i}>{part}</span>
                      ),
                    )}
                  </p>
                ) : (
                  <MathText>{M.ask}</MathText>
                )}
              </div>
            ) : null}
          </>
        ) : null}
      </div>
    </div>
  );
}
