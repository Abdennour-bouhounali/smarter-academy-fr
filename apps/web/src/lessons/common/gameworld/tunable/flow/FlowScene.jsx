/**
 * THE SCENE KIND `flow` — ITS DRAWING (picture A of `docs/reports/mockups/l-atelier-dans-le-monde-propositions.html`):
 * a lane of the mall, the machine's modules as ARCHES the people walk through (their badge changes under each arch, in
 * its colour), the queue on the left — people of the world, each asking —, the TILL on the right with HIS price (the
 * announcement: a ghost ticket already sticking out of it), Zéro beside it on his scooter. In a `build` goal the arches
 * are empty frames, a tray of modules lies on the floor, and every person of the queue carries a pale ghost price that
 * follows his hands. Everything is drawn from the director's model (`director.js`) after each `bump()`.
 * Coordinates: the scene's own 1080 × 478 (the frame's scene area), the ground at y 410.
 *
 * WHAT THE LESSON HANDLES ANSWERS THE HAND — and nothing else (owner, 2026-12-05: « every piece related to the lesson…
 * the interactive element must add a value to the lesson »; GAME_WORLD.md « The hand in `flow` »). The model is the
 * lab's « atelier des machines ». He TAKES the customer at the head of the queue and LEADS it through the machine: it
 * walks at his hand's pace, never backwards; brought out of an arch, its number changes and the arch's dark strip keeps
 * the result (×4 → 32, then +3 → 35) while the formula line writes the calculation. Leading a customer in IS the launch
 * (« Lancer ▸ » does the same alone). He carries another customer to the head of the line (he chooses the number that
 * goes in), taps an arch to hear what it does, carries a module from an arch to another (the order counts) or off it,
 * taps a line of the borne's screen to send its number in. The place's decor is a picture: it answers nothing.
 */
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import MathText from '../../../components/MathText';
import { ZeroRider } from '../parts';
import { moneyTex } from '../../../lessonlab/workbench/machineAtelier';
import { frTex } from '../../numberGallery/rules';
import { archTex, modsOfSlots } from './flow';
import { director, GROUND } from './director';
import { Badge, Walker } from './Figures';
import ShopBack, { Pavement } from './Shops';

const Tex = ({ children }) => <MathText>{`$${children}$`}</MathText>;
const KIND_FACE = { times: '\\times', plus: '+', minus: '-' };
const TRAY = ['times', 'plus', 'minus'];
/** What an arch does, said when he taps it (never the price: only the module). */
const modSay = (m) =>
  !m
    ? 'Une arche vide\u00a0: glisse un module ici.'
    : m.k === 'times'
      ? `Cette arche multiplie par $${frTex(m.n)}$.`
      : m.k === 'plus'
        ? `Cette arche ajoute $${frTex(m.n)}$.`
        : `Cette arche retire $${frTex(m.n)}$.`;

export default function FlowScene({ spec, ctx, bridge }) {
  const [, setTick] = useState(0);
  const D = useRef(null);
  if (!D.current) D.current = director(spec, ctx, () => setTick((t) => (t + 1) % 1e9));
  const d = D.current;
  const M = d.M;
  // —— the hand's small state: a word said by a piece, an arch lit ——
  const [tip, setTip] = useState(null);
  const tipSeq = useRef(0);
  const say = (x, y, text) => {
    tipSeq.current += 1;
    const id = tipSeq.current;
    setTip({ x, y, text, id });
    d.later(() => setTip((t) => (t?.id === id ? null : t)), 2400);
  };
  const [flash, setFlash] = useState(-1);
  const root = useRef(null);
  const outer = useRef(null);
  // FULL SCREEN: the scene's room may be wider than 1080 — the play stays 1080 wide in its middle, the place (its
  // street, its floor) spreads over the whole room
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
  d.setRoom(ox, sw);
  useEffect(() => {
    bridge.solve = d.solve;
    bridge.onKey = d.onKey;
    bridge.state = d.state;
    d.start();
    return () => d.stop();
    // the director lives as long as the scene
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const money = d.unitY === '€';
  const val = (v) => (money ? moneyTex(v) : frTex(v));
  const H = d.handles();
  const focus = H[M.handle] ?? null;
  const G = M.goal;
  const build = G?.kind === 'build';
  const head = d.head();
  const hisMods = build ? modsOfSlots(M.slots) : null;
  // —— the pointer: a scene-space point, a drag that follows it ——
  const toScene = (e) => {
    const r = root.current.getBoundingClientRect();
    const k = r.width / 1080;
    return { x: (e.clientX - r.left) / k, y: (e.clientY - r.top) / k };
  };
  /** Follows the pointer from `e` until it is let go: `move(q, moved)`, `up(q, moved)` in scene units. */
  const follow = (e, { move, up }) => {
    const s0 = toScene(e);
    let moved = false;
    const mv = (ev) => {
      const q = toScene(ev);
      if (!moved && Math.hypot(q.x - s0.x, q.y - s0.y) > 6) moved = true;
      move?.(q, moved);
    };
    const end = (ev) => {
      window.removeEventListener('pointermove', mv);
      window.removeEventListener('pointerup', end);
      window.removeEventListener('pointercancel', end);
      up?.(toScene(ev), moved);
    };
    window.addEventListener('pointermove', mv);
    window.addEventListener('pointerup', end);
    window.addEventListener('pointercancel', end);
    return s0;
  };
  const archAt = (q) => d.archX.findIndex((ax) => Math.abs(q.x - ax) < 80 && q.y < GROUND + 20 && q.y > 40);
  /** A module carried: from the tray (`from` null), or lifted off the arch `from` (then: to another arch = the two
   * swap, to the floor = the arch is emptied). */
  const startDrag = (e, k, from = null, n = null) => {
    if (M.running) return;
    e.preventDefault();
    const p = follow(e, {
      move: (q, moved) => {
        if (from != null && !moved) return;
        M.drag = { k, n, ...q };
        setTick((t) => t + 1);
      },
      up: (q, moved) => {
        M.drag = null;
        const i = archAt(q);
        if (from == null) {
          if (i >= 0) d.dropOn(i, k);
        } else if (moved && i >= 0 && i !== from) {
          const a = M.slots[from];
          const b = M.slots[i];
          d.setSlot(i, a, true);
          d.setSlot(from, b, true);
          d.sound('swap');
        } else if (moved && i < 0) {
          d.setSlot(from, null, true);
          d.sound('erase');
        }
        setTick((t) => t + 1);
      },
    });
    if (from == null) {
      M.drag = { k, n, ...p };
      setTick((t) => t + 1);
    }
  };
  /** A tap on an arch (its frame or its plate): it lights, and says what it does. */
  const tapArch = (i) => {
    const slot = build ? M.slots[i] : d.truth[i];
    d.sound('select', i + 3);
    setFlash(i);
    d.later(() => setFlash((f) => (f === i ? -1 : f)), 700);
    say(d.archX[i], 118, modSay(slot));
  };
  /**
   * A person under his hand. The HEAD of the queue pulled toward the machine is LED through it (the launch, at his
   * pace); any waiting person carried along the line takes another place in it (the new head is the one served).
   */
  const grabPerson = (e, p) => {
    if (p.ghost || M.running || M.done || p.state !== 'wait') return;
    e.stopPropagation();
    e.preventDefault();
    const line = d.waiting();
    const isHead = p === line[0];
    const pos0 = p.pos;
    const gate = d.archX[0] - 92;
    let mode = null; // 'lead' (through the machine) | 'queue' (another place in the line) | 'held' (not ready)
    const s0 = follow(e, {
      move: (q, moved) => {
        if (!moved) return;
        const x = pos0 + q.x - s0.x;
        if (mode === 'lead') return d.carryTo(x);
        if (!mode) {
          if (isHead && x > pos0 + 6) mode = d.lead(p, x) ? 'lead' : 'held';
          else if (line.length > 1) mode = 'queue';
          else return undefined;
          if (mode === 'lead') return undefined;
        }
        p.pos = Math.max(16, Math.min(gate, x));
        p.target = p.pos;
        p.lift = 10;
        setTick((t) => t + 1);
        return undefined;
      },
      up: () => {
        p.lift = 0;
        if (mode === 'lead') d.release();
        else if (mode === 'held') {
          // not ready (no price announced, no module): it goes back, and the scene says what is missing
          p.pos = pos0;
          p.target = pos0;
          d.sound('undo');
          say(883, 190, d.tillMode() ? 'Annonce d’abord le prix dans ta caisse.' : 'Pose d’abord un module.');
        } else if (mode === 'queue') d.reorder(p, d.waiting().filter((o) => o !== p && o.pos > p.pos).length);
        setTick((t) => t + 1);
      },
    });
  };
  /** A vertical drag that changes a value (a badge's number, a module's number): 9 px a step, upward adds. */
  const dial = (e, get, set) => {
    if (M.running) return;
    e.preventDefault();
    const y0 = e.clientY;
    const v0 = get();
    const move = (ev) => set(v0, Math.round((y0 - ev.clientY) / 9));
    const up = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
  };
  const range = G?.range ?? [0, 30, 1];
  // the speaker's bubble ends before the first arch's plate (it never covers a handle or an arch's label)
  const askRight = head ? Math.min(d.archX[0] - 66, head.pos + 150) : 0;

  return (
    <div
      className={`fl-root${M.running ? ' is-running' : ''}`}
      ref={outer}
      data-fl-goal={G?.kind ?? ''}
      data-fl-running={M.running ? 1 : 0}
      data-lab-tool="tunable-flow"
      data-lab-stage={M.running ? 'run' : 'idle'}
    >
      <div className="fl-inner" ref={root} style={{ left: ox }}>
        <svg className="fl-svg" viewBox="0 0 1080 478" aria-hidden="true">
          <ShopBack decor={d.decor} ox={ox} sw={sw} open={M.people.some((p) => p.away)} />
          <rect x={-ox} y={GROUND} width={sw} height={478 - GROUND} className="fl-floor" />
          <Pavement ox={ox} sw={sw} />
          <path d={`M${-ox} ${GROUND}H${sw - ox}`} className="fl-groundline" />
          {/* like the lab's line: the way through the machine, from the queue to the till */}
          <path d={`M${d.archX[0] - 96} ${GROUND + 24}H786`} className="fl-pipe" />
          <circle cx={d.archX[0] - 96} cy={GROUND + 24} r="7" className="fl-pipe-end" />
          <circle cx="786" cy={GROUND + 24} r="7" className="fl-pipe-end is-out" />
          {d.archX.map((x, i) => {
            const slot = build ? M.slots[i] : d.truth[i];
            return (
              <path
                key={x}
                d={`M${x - 62} ${GROUND}V218q0-26 26-26h72q26 0 26 26V${GROUND}`}
                className={`fl-arch${slot ? ` fl-arch--${slot.k}` : ' fl-arch--empty'}${
                  M.lit === i || flash === i ? ' is-lit' : ''
                }`}
              />
            );
          })}
          {/* an arch answers a tap: it lights and says what it does */}
          {d.archX.map((x, i) => (
            <rect
              key={`hit${x}`}
              x={x - 62}
              y="192"
              width="124"
              height={GROUND - 192}
              className="fl-arch-hit"
              onPointerDown={() => tapArch(i)}
              data-fl-arch-hit={i}
            />
          ))}
          {/* the till's body and its slot, on the counter */}
          <rect x="800" y="224" width="166" height={GROUND - 224} rx="14" className="fl-till-body" />
          <rect x="826" y="218" width="114" height="10" rx="5" className="fl-till-slot" />
          {/* the people: a tap makes one hop and say its number; a drag puts it elsewhere in the line */}
          {M.people.map((p) => {
            const can = !p.ghost && p.state === 'wait' && !M.running && !M.done;
            return (
              <g
                key={p.id}
                className={`fl-who${can ? ' is-grab' : ''}${p.lift ? ' is-held' : ''}${
                  M.carried && p.state === 'walk' ? ' is-led' : ''
                }`}
                onPointerDown={p.ghost ? undefined : (e) => grabPerson(e, p)}
                data-fl-who={p.ghost ? undefined : p.x0}
              >
                {p.ghost ? null : p.car ? (
                  <rect x={p.pos - 54} y={p.ground - 70} width="108" height="72" className="fl-hit" />
                ) : (
                  <rect x={p.pos - 30} y={p.ground - 124} width="60" height="126" className="fl-hit" />
                )}
                <Walker p={p} moving={d.moving(p) || (M.carried && p.state === 'walk')} />
              </g>
            );
          })}
          <ZeroRider post flip x={1030} y={GROUND} chest={d.tillMode() && !M.fresh ? String(M.till) : ''} />
        </svg>

        {/* the wall: the shop's sign, or the board of the goal */}
        <div className={`fl-board${M.board ? '' : ' is-sign'}`} data-fl-board={M.board?.kind ?? 'sign'}>
          {M.board?.kind === 'build' ? (
            <>
              <p className="fl-board__title">
                <MathText>{G.words}</MathText>
              </p>
              <div className="fl-board__rows">
                {M.board.rows.map((r) => (
                  <div
                    key={r.x}
                    className={`fl-row${r.ok === true ? ' is-ok' : r.ok === false ? ' is-off' : ''}`}
                    data-fl-row={r.x}
                  >
                    <span>
                      <Tex>{frTex(r.x)}</Tex> {d.unitXof(r.x)}
                    </span>
                    <span className="fl-row__arrow">→</span>
                    <b>
                      <Tex>{val(r.want)}</Tex> {d.unitY}
                    </b>
                    {r.ok === false ? (
                      <em className="fl-row__his">
                        ta machine : <Tex>{val(r.got)}</Tex>
                      </em>
                    ) : r.ok ? (
                      <em className="fl-row__his is-ok">✓</em>
                    ) : null}
                  </div>
                ))}
              </div>
            </>
          ) : M.board?.kind === 'fill' ? (
            <>
              <p className="fl-board__title">
                <MathText>{G.words ?? 'Le panneau de la borne'}</MathText>
              </p>
              <div className="fl-board__lines">
                {M.board.lines.map((l) => (
                  <div
                    key={l.x}
                    className={`fl-line${l.y != null ? ' is-written' : ''}${
                      d.inputMode() && !M.running ? ' is-pick' : ''
                    }${d.inputMode() && M.input === l.x ? ' is-picked' : ''}`}
                    onPointerDown={() => {
                      // a line of the screen tapped: its number is the one that goes in
                      if (!d.inputMode() || M.running) return;
                      d.focus('input');
                      d.setInput(l.x, true);
                      d.sound('select', 4);
                    }}
                    data-fl-line={l.x}
                  >
                    <Tex>{`${d.name}(${frTex(l.x)}) = ${l.y != null ? val(l.y) : '\\ldots'}`}</Tex>
                  </div>
                ))}
              </div>
            </>
          ) : spec.sign ? (
            <p className="fl-board__title fl-board__title--sign">
              <MathText>{spec.sign}</MathText>
            </p>
          ) : null}
        </div>

        {/* the plates of the arches: the module each one applies */}
        {d.archX.map((x, i) => {
          const slot = build ? M.slots[i] : d.truth[i];
          const fk = focus === `k${i}`;
          const fn = focus === `n${i}`;
          return (
            <div
              key={x}
              className={`fl-plate${slot ? ` fl-plate--${slot.k}` : ' fl-plate--empty'}${M.lit === i ? ' is-lit' : ''}${
                M.drag ? ' is-target' : ''
              }`}
              style={{ left: x }}
              data-fl-arch={i}
              onPointerDown={(e) => {
                if (!build) return tapArch(i);
                // a module lifted off its arch (not from its buttons): to another arch, or off to the floor
                if (slot && !M.running && !e.target.closest('button, output')) startDrag(e, slot.k, i, slot.n);
                else if (!slot) tapArch(i);
                return undefined;
              }}
            >
              {!build ? (
                <Tex>{archTex(slot)}</Tex>
              ) : !slot ? (
                <span className="fl-plate__empty">
                  <Tex>?</Tex>
                </span>
              ) : (
                <span className="fl-plate__build">
                  <button
                    type="button"
                    className={`fl-plate__kind${fk ? ' is-focus' : ''}`}
                    onClick={() => (
                      d.focus(`k${i}`), d.setSlot(i, { ...slot, k: TRAY[(TRAY.indexOf(slot.k) + 1) % 3] }, true)
                    )}
                    aria-label="Changer l’opération"
                    data-fl-kind={i}
                  >
                    <Tex>{KIND_FACE[slot.k]}</Tex>
                  </button>
                  <span className={`fl-plate__n${fn ? ' is-focus' : ''}`}>
                    <button
                      type="button"
                      onClick={() => (d.focus(`n${i}`), d.setSlot(i, { ...slot, n: Math.max(1, slot.n - 1) }, true))}
                      data-lab-step={`a${i}-`}
                      data-fl-n={`${i}-`}
                      aria-label="Moins"
                    >
                      −
                    </button>
                    <output
                      data-lab-value={`a${i}`}
                      data-lab-drag
                      className="fl-scrub"
                      onPointerDown={(e) =>
                        dial(
                          e,
                          () => M.slots[i]?.n ?? 1,
                          (v0, dd) => {
                            const n = Math.max(1, Math.min(12, v0 + dd));
                            if (M.slots[i] && n !== M.slots[i].n) {
                              d.focus(`n${i}`);
                              d.setSlot(i, { ...M.slots[i], n }, true);
                              d.sound('click', n);
                            }
                          },
                        )
                      }
                    >
                      {slot.n}
                    </output>
                    <button
                      type="button"
                      onClick={() => (d.focus(`n${i}`), d.setSlot(i, { ...slot, n: Math.min(12, slot.n + 1) }, true))}
                      data-lab-step={`a${i}+`}
                      data-fl-n={`${i}+`}
                      aria-label="Plus"
                    >
                      +
                    </button>
                  </span>
                  <button
                    type="button"
                    className="fl-plate__x"
                    onClick={() => d.setSlot(i, null, true)}
                    aria-label="Vider l’arche"
                    data-fl-empty={i}
                  >
                    ✕
                  </button>
                </span>
              )}
            </div>
          );
        })}

        {/* like the lab's modules: under each arch, a dark strip keeps what came OUT of it in the last run */}
        {M.running || M.tickets.length
          ? d.archX.map((x, i) =>
              M.trace[i] != null ? (
                <output
                  key={`out${x}`}
                  className={`fl-out fl-out--${(build ? M.slots[i] : d.truth[i])?.k ?? 'none'}`}
                  style={{ left: x }}
                  data-fl-out={i}
                >
                  <Tex>{i === d.archX.length - 1 ? val(M.trace[i]) : frTex(M.trace[i])}</Tex>
                </output>
              ) : null,
            )
          : null}

        {/* the badges: the number each person carries; in a `build` goal the pale ghost price of HIS machine */}
        {M.people.map((p) => {
          if (p.ghost) return <Badge key={p.id} p={p} tex={val(p.v)} />;
          const isHead = p === head && p.state === 'wait';
          const input = isHead && d.inputMode() && !M.running;
          const ghost = build && p.state === 'wait' && hisMods?.length ? d.archPath(p.x0, M.slots).at(-1) : null;
          const out = p.state === 'walk' && p.v !== p.x0;
          return (
            <Badge
              key={p.id}
              p={p}
              tex={out ? val(p.v) : frTex(p.v)}
              unit={out ? d.unitY : d.unitXof(p.v)}
              className={`${input ? 'is-input' : ''}${input && focus === 'input' ? ' is-focus' : ''}`}
              attrs={{
                ...(ghost != null ? { 'data-fl-ghost-price': ghost } : {}),
                // the number he carries is part of the person: a tap or a drag on it is one on the person
                onPointerDown: input ? undefined : (e) => grabPerson(e, p),
              }}
            >
              {ghost != null || input ? (
                <>
                  {ghost != null ? (
                    <span className="fl-ghost-tag" data-fl-ghost={ghost}>
                      <Tex>{val(ghost)}</Tex> {d.unitY}
                    </span>
                  ) : null}
                  {input ? (
                    <span
                      className="fl-stepper"
                      onPointerDown={(e) =>
                        !e.target.closest('button') &&
                        dial(
                          e,
                          () => M.input,
                          (v0, dd) => d.setInput(v0 + dd * range[2], true),
                        )
                      }
                      data-lab-drag
                    >
                      <button
                        type="button"
                        onClick={() => d.setInput(M.input - range[2], true)}
                        data-lab-step="in-"
                        data-fl-in="-"
                        aria-label="Moins"
                      >
                        −
                      </button>
                      <output data-lab-value="in">
                        <Tex>{frTex(M.input)}</Tex>
                      </output>
                      <button
                        type="button"
                        onClick={() => d.setInput(M.input + range[2], true)}
                        data-lab-step="in+"
                        data-fl-in="+"
                        aria-label="Plus"
                      >
                        +
                      </button>
                    </span>
                  ) : (
                    <b key={p.pop} className={p.pop ? 'fl-pop' : undefined}>
                      <Tex>{out ? val(p.v) : frTex(p.v)}</Tex>
                    </b>
                  )}
                </>
              ) : null}
            </Badge>
          );
        })}

        {/* the head of the queue ASKS */}
        {head?.ask && !M.running ? (
          <div
            className="fl-ask"
            style={{
              right: 1080 - askRight,
              bottom: 478 - (head.car ? GROUND - 128 : GROUND - 178),
              maxWidth: askRight + ox - 8,
              '--fl-tail': `${Math.max(16, Math.min(askRight - head.pos - 10, 260))}px`,
            }}
            data-fl-ask
          >
            <MathText>{head.ask}</MathText>
          </div>
        ) : null}

        {/* the till: HIS price (the announcement), its buttons, its dial */}
        <div className={`fl-till${d.tillMode() ? ' is-his' : ''}${focus === 'till' ? ' is-focus' : ''}`} data-fl-till>
          <small>{d.tillMode() ? 'TA CAISSE' : 'LA CAISSE'}</small>
          <div className="fl-till__ctl">
            <output
              className="fl-till__screen"
              data-lab-value="till"
              data-fl-screen
              onPointerDown={() => {
                if (!d.tillMode()) return;
                d.focus('till');
                d.sound('ui');
              }}
            >
              {d.tillMode() && M.fresh && !M.running ? (
                <span className="fl-till__wait" data-fl-fresh>
                  … {d.unitY}
                </span>
              ) : d.tillMode() ? (
                <>
                  <Tex>{val(M.till)}</Tex>
                  <span> {d.unitY}</span>
                </>
              ) : M.tickets.find((t) => !t.ghost) ? (
                <>
                  <Tex>{val(M.tickets.find((t) => !t.ghost).v)}</Tex>
                  <span> {d.unitY}</span>
                </>
              ) : (
                <span>—</span>
              )}
            </output>
            {d.tillMode() ? (
              <>
                <button
                  type="button"
                  onClick={() => d.setTill(M.till - 10, true)}
                  disabled={M.running}
                  data-lab-step="till-10"
                  data-fl-till="-10"
                >
                  −10
                </button>
                <button
                  type="button"
                  onClick={() => d.setTill(M.till - 1, true)}
                  disabled={M.running}
                  data-lab-step="till-"
                  data-fl-till="-1"
                >
                  −
                </button>
                <button
                  type="button"
                  onClick={() => d.setTill(M.till + 1, true)}
                  disabled={M.running}
                  data-lab-step="till+"
                  data-fl-till="+1"
                >
                  +
                </button>
                <button
                  type="button"
                  onClick={() => d.setTill(M.till + 10, true)}
                  disabled={M.running}
                  data-lab-step="till+10"
                  data-fl-till="+10"
                >
                  +10
                </button>
              </>
            ) : null}
          </div>
          {d.tillMode() ? (
            <div
              className="fl-dial"
              role="slider"
              tabIndex={-1}
              aria-label="La molette de la caisse"
              aria-valuenow={M.till}
              onPointerDown={(e) =>
                dial(
                  e,
                  () => (M.fresh ? 0 : M.till),
                  (v0, dd) => d.setTill(v0 + dd),
                )
              }
              data-lab-drag
              data-fl-dial
            >
              <i style={{ transform: `rotate(${(M.till % 12) * 30}deg)` }} />
              <span>glisse ↕</span>
            </div>
          ) : (
            <p className="fl-till__note" data-fl-till-note>
              Le prix compté par la machine s’affiche ici.
            </p>
          )}
        </div>

        {/* the tickets: the ghost (his, pale) and the machine's, side by side */}
        <div className="fl-tickets">
          {M.tickets.map((t, i) => (
            <div
              key={`${i}${t.v}${t.ghost ? 'g' : ''}`}
              className={`fl-ticket${t.ghost ? ' is-ghost' : ''}${t.again ? ' is-again' : ''}`}
              data-fl-ticket={t.ghost ? 'ghost' : t.again ? 'again' : 'real'}
            >
              <small>{t.ghost ? (t.label ?? 'annoncé') : t.again ? 'tout à l’heure' : 'machine'}</small>
              <b>
                <Tex>{val(t.v)}</Tex> {d.unitY}
              </b>
            </div>
          ))}
        </div>

        {/* a `build` goal: the tray of modules on the floor */}
        {build ? (
          <div className="fl-tray" data-fl-tray>
            <small>Glisse un module dans une arche</small>
            {TRAY.map((k) => (
              <span
                key={k}
                className={`fl-chip fl-chip--${k}`}
                onPointerDown={(e) => startDrag(e, k)}
                data-lab-drag
                data-fl-chip={k}
              >
                <Tex>{`${KIND_FACE[k]}\\,\\square`}</Tex>
              </span>
            ))}
          </div>
        ) : null}
        {M.drag ? (
          <span
            className={`fl-chip fl-chip--${M.drag.k} is-held`}
            style={{ left: M.drag.x, top: M.drag.y }}
            data-fl-held
          >
            <Tex>{`${KIND_FACE[M.drag.k]}\\,${M.drag.n ?? '\\square'}`}</Tex>
          </span>
        ) : null}

        {/* the gesture offered: the head of the queue can be led into the machine */}
        {head && d.canLead() ? (
          <span className="fl-lead" style={{ left: d.archX[0] - 84, top: GROUND + 34 }} aria-hidden="true" data-fl-lead>
            fais-moi passer <i>▸▸</i>
          </span>
        ) : null}
        {tip ? (
          <div
            key={tip.id}
            className="fl-tip"
            style={{ left: Math.max(110, Math.min(970, tip.x)), top: Math.max(44, tip.y) }}
            data-fl-tip
          >
            <MathText>{tip.text}</MathText>
          </div>
        ) : null}

        {M.gems.map((g) => (
          <span
            key={g.id}
            className="fl-gem"
            style={{ left: g.x + 40, top: 150 - (1.2 - g.t) * 60, opacity: Math.min(1, g.t) }}
          >
            💎
          </span>
        ))}
      </div>
    </div>
  );
}
