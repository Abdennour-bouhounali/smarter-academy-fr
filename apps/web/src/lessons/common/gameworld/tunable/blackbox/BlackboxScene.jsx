/**
 * THE SCENE KIND `blackbox` — ITS DRAWING (picture D of `docs/reports/mockups/l-atelier-dans-le-monde-propositions.html`):
 * two lanes of arches. TOP: the real machine — behind its SHUTTERS in a `box` goal (a walker vanishes behind them, its
 * badge shows « ? » until the ticket prints). BOTTOM: HIS twin machine (`box`), HIS way back laid right to left
 * (`back`), or the second factor of a product (`zero`). The floor under the bottom lane holds his tray; the right side
 * the printer's tickets, the gate of a product, the till of a reading. Drawn from `director.js`'s model after every
 * `bump()`. Coordinates: the scene's own 1080 × 478 (wider rooms spread the floor only).
 */
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import MathText from '../../../components/MathText';
import { archTex } from '../flow/flow';
import { Badge, Walker } from '../flow/Figures';
import { ZeroRider } from '../parts';
import PlaceBack, { Lever, MachineCabinet } from './Places';
import { pieceId, pieceTex, STAMP, unitXOf, valueTex } from './blackbox';
import { archesOf, backXs, BOT, director, SIZE, TOP } from './director';

const Tex = ({ children }) => <MathText>{`$${children}$`}</MathText>;
const KIND_FACE = { times: '\\times', plus: '+', minus: '-' };
const TRAY = ['times', 'plus', 'minus'];
const ARCH_TOP = 158; // an arch rises this far above its lane's ground
const PLATE_UP = 204; // a plate's top, above its lane's ground
const asSlot = ([k, n]) => ({ k, n });

export default function BlackboxScene({ spec, ctx, bridge }) {
  const [, setTick] = useState(0);
  const D = useRef(null);
  if (!D.current) D.current = director(spec, ctx, () => setTick((t) => (t + 1) % 1e9));
  const d = D.current;
  const M = d.M;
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

  const G = M.goal;
  const kind = G?.kind ?? '';
  const mach = M.mach;
  const money = mach?.unitY === '€';
  const unitY = mach?.unitY ?? '';
  const focus = d.focus();
  const head = d.head();
  const zero = kind === 'zero';
  const P = M.product;
  // the top machine is hidden: behind its shutters (`box`), or a function given only by its formula (`formula`)
  const shut = (kind === 'box' && M.shut) || Boolean(G?.formula);

  // —— the two lanes' arches: [x, slot, lane] ——
  const topMods = zero ? (P?.lines[0] ?? []) : (mach?.mods ?? []);
  const topXs = archesOf(Math.max(1, topMods.length));
  let botXs = [];
  if (kind === 'box') botXs = archesOf(M.slots.length);
  else if (kind === 'back') botXs = backXs(M.pieces.length);
  else if (zero && P) botXs = archesOf(P.lines[1].length);
  const lit = (lane, x) => M.lit?.lane === lane && Math.abs(M.lit.x - x) < 1;
  // the machine's cabinet: from before its first arch to its printer; the shutter stops short of the printer
  const mid = (topXs[0] + topXs.at(-1)) / 2;
  const cab0 = Math.min(topXs[0] - 84, mid - 150);
  const shutR = Math.min(Math.max(topXs.at(-1) + 84, mid + 150), 734);
  const art = spec.decor ?? ctx.place?.art ?? 'arcade';
  // ZÉRO IN THE SCENE: by his lever (bottom left; right of the curve card in a reading); up at the shutter while it
  // lifts; at the printer while a ticket is out — he takes it
  const post = kind === 'read' ? 440 : 132;
  const printing = M.tickets.length > 0;
  const zr = M.lifting
    ? { x: cab0 - 46, y: TOP, act: 'lift' }
    : printing
      ? { x: kind === 'read' ? 700 : 800, y: BOT, act: 'ticket' }
      : { x: post, y: BOT, act: M.running ? 'pull' : 'wait' };

  // —— the pointer: a drag from the tray onto a plate of the bottom lane ——
  const toScene = (e) => {
    const r = root.current.getBoundingClientRect();
    const k = r.width / 1080;
    return { x: (e.clientX - r.left) / k, y: (e.clientY - r.top) / k };
  };
  const startDrag = (e, item) => {
    if (M.running) return;
    e.preventDefault();
    M.drag = { item, ...toScene(e) };
    setTick((t) => t + 1);
    const move = (ev) => {
      M.drag = { item, ...toScene(ev) };
      setTick((t) => t + 1);
    };
    const up = (ev) => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
      const q = toScene(ev);
      M.drag = null;
      // a drop lands on a plate or under its arch — never on the floor where the tray lies
      const near = botXs.findIndex((x) => Math.abs(q.x - x) < 80 && q.y > BOT - 220 && q.y < BOT - 4);
      // a plain click (no move) lays it in the first empty place
      const moved = Math.hypot(q.x - (M.dragFrom?.x ?? q.x), q.y - (M.dragFrom?.y ?? q.y)) > 6;
      M.dragFrom = null;
      const i = near >= 0 ? near : moved ? -1 : firstEmpty();
      if (i >= 0) lay(i, item);
      setTick((t) => t + 1);
    };
    M.dragFrom = toScene(e);
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
  };
  const firstEmpty = () => {
    const list = kind === 'box' ? M.slots : M.pieces;
    const i = list.findIndex((s) => !s);
    return i >= 0 ? i : list.length - 1;
  };
  const lay = (i, item) => {
    if (kind === 'box') d.dropSlot(i, item);
    else d.setPiece(i, item);
  };
  const tray = kind === 'box' ? TRAY : kind === 'back' ? M.tray : [];
  const chipTex = (item) => (kind === 'box' ? `${KIND_FACE[item]}\\,\\square` : pieceTex(item));
  const chipClass = (item) => (kind === 'box' ? item : item[0] === 'div' ? 'times' : item[0]);

  // —— a stepper on a badge (the probe, a number of a product's pair) ——
  const stepper = (h, value, set, step) => (
    <span className={`fl-stepper${focus === h ? ' is-focus' : ''}`} data-bb-stepper={h}>
      <button
        type="button"
        onClick={() => (d.focusOn(h), set(value - step, true))}
        data-lab-step={`${h}-`}
        aria-label="Moins"
      >
        −
      </button>
      <output data-lab-value={h}>
        <Tex>{valueTex(value)}</Tex>
      </output>
      <button
        type="button"
        onClick={() => (d.focusOn(h), set(value + step, true))}
        data-lab-step={`${h}+`}
        aria-label="Plus"
      >
        +
      </button>
    </span>
  );

  const badgeOf = (p) => {
    if (p.ghost) return <Badge key={p.id} p={p} size={SIZE} tex={p.tex ?? valueTex(p.v, money)} />;
    const waiting = p.state === 'wait' && !M.running;
    let children = null;
    if (waiting && kind === 'box' && p === head) children = stepper('probe', M.probe, d.setProbe, G.probe[2]);
    if (waiting && zero && p.hand && p.ground === TOP)
      children = stepper(p.hand, M[p.hand], (v, q) => d.setX(p.hand, v, q), G.range[2]);
    const out = p.v !== p.x0 || p.ticket || p.unit;
    const unit = zero ? '' : (p.unit ?? (out ? unitY : mach ? unitXOf(mach, p.v) : ''));
    return (
      <Badge
        key={p.id}
        p={p}
        size={SIZE}
        tex={p.hidden ? '?' : (p.tex ?? valueTex(p.v, out && money))}
        unit={unit}
        className={`bb-badge${children ? ' is-input' : ''}${p.ticket ? ' is-ticket' : ''}`}
      >
        {children}
      </Badge>
    );
  };

  const plate = (lane, x, i, inner, cls = '', attrs = {}) => (
    <div
      key={`${lane}${x}`}
      className={`fl-plate bb-plate ${cls}${lit(lane, x) ? ' is-lit' : ''}${M.drag && lane === 'bot' ? ' is-target' : ''}`}
      style={{ left: x, top: (lane === 'top' ? TOP : BOT) - PLATE_UP }}
      {...attrs}
    >
      {inner}
    </div>
  );

  // the head's bubble: left of the first plate of its lane, above its badge
  const askRight = head ? Math.min(head.ground === TOP ? topXs[0] - 70 : 1072, head.pos + 150) : 0;
  // …and on the bottom lane it starts after the last plate (it wraps rather than cover a piece he laid)
  const askWidth = head?.ground === BOT && botXs.length ? askRight - (Math.max(...botXs) + 58) : askRight + ox - 8;

  return (
    <div
      className={`fl-root bb-root${M.running ? ' is-running' : ''}`}
      ref={outer}
      data-bb-goal={kind}
      data-bb-running={M.running ? 1 : 0}
      data-lab-tool="tunable-blackbox"
      data-lab-stage={M.running ? 'run' : 'idle'}
    >
      <div className="fl-inner" ref={root} style={{ left: ox }}>
        <svg className="fl-svg" viewBox="0 0 1080 478" aria-hidden="true">
          <PlaceBack
            art={art}
            ox={ox}
            sw={sw}
            skipTop={[[cab0 - 10, 812]]}
            skipBot={botXs.length ? [[Math.min(...botXs) - 90, Math.max(...botXs) + 90]] : []}
          />
          {[TOP, BOT].map((g) => (
            <path key={g} d={`M${-ox} ${g}H${sw - ox}`} className="fl-groundline" />
          ))}
          <MachineCabinet x0={cab0} x1={806} printing={printing} art={art} />
          <Lever x={post - 66} y={BOT} pulled={M.running && !printing} />
          {topXs.map((x, i) => {
            const m = topMods[i];
            const hide = shut;
            return (
              <path
                key={`t${x}`}
                d={`M${x - 62} ${TOP}V${TOP - ARCH_TOP + 26}q0-26 26-26h72q26 0 26 26V${TOP}`}
                className={`fl-arch${m && !hide ? ` fl-arch--${m[0] === 'div' ? 'times' : m[0]}` : ' bb-arch--dark'}${
                  lit('top', x) ? ' is-lit' : ''
                }`}
              />
            );
          })}
          {botXs.map((x, i) => {
            let k = null;
            if (kind === 'box') k = M.slots[i]?.k;
            if (kind === 'back') k = M.pieces[i] ? chipClass(M.pieces[i]) : null;
            if (zero) k = P.lines[1][i][0];
            return (
              <path
                key={`b${x}`}
                d={`M${x - 62} ${BOT}V${BOT - ARCH_TOP + 26}q0-26 26-26h72q26 0 26 26V${BOT}`}
                className={`fl-arch${k ? ` fl-arch--${k}` : ' fl-arch--empty'}${lit('bot', x) ? ' is-lit' : ''}`}
              />
            );
          })}
          {M.people.map((p) => (
            <Walker key={p.id} p={p} size={SIZE} moving={d.moving(p)} />
          ))}
          <g
            className={`bb-zero is-${zr.act}`}
            style={{ transform: `translate(${zr.x}px, ${zr.y}px)` }}
            data-bb-zero={zr.act}
          >
            <ZeroRider post scale={0.78} lean={zr.act === 'pull' ? -8 : 0} />
          </g>
        </svg>

        {/* THE SHUTTERS over the real machine (a `box` goal): they lift when every pair agrees */}
        {kind === 'box' || G?.formula ? (
          <div
            className={`bb-shutter${shut ? '' : ' is-open'}${G?.formula ? ' is-formula' : ''}`}
            style={{ left: cab0, width: shutR - cab0, top: TOP - 180 }}
            data-bb-shutter={shut ? 'shut' : 'open'}
          >
            <span>
              <Tex>{G?.formula ? `${mach.name}(x) = ${mach.tex}` : `${mach.name}(x) = \\;?`}</Tex>
            </span>
          </div>
        ) : null}

        {/* a machine that counts whole things only says so at its entrance; a number it stops lights the sign */}
        {mach?.whole && kind === 'back' ? (
          <div
            className={`bb-entry${M.refused ? ' is-stop' : ''}`}
            style={{ left: cab0 - 150, top: 6 }}
            data-bb-entry={M.refused ? 'stop' : 'open'}
          >
            Entrée : nombres entiers
          </div>
        ) : null}

        {/* the plates of the top lane */}
        {topXs.map((x, i) => {
          if (shut) return null;
          const m = topMods[i];
          return m
            ? plate('top', x, i, <Tex>{archTex(asSlot(m))}</Tex>, `fl-plate--${m[0] === 'div' ? 'times' : m[0]}`, {
                'data-bb-arch': `top${i}`,
              })
            : null;
        })}

        {/* the plates of the bottom lane: HIS twin, HIS way back, or the second factor */}
        {botXs.map((x, i) => {
          if (zero) {
            const m = P.lines[1][i];
            return plate('bot', x, i, <Tex>{archTex(asSlot(m))}</Tex>, `fl-plate--${m[0]}`, {
              'data-bb-arch': `bot${i}`,
            });
          }
          if (kind === 'box') {
            const slot = M.slots[i];
            const fk = focus === `k${i}`;
            const fn = focus === `n${i}`;
            return plate(
              'bot',
              x,
              i,
              slot ? (
                <span className="fl-plate__build">
                  <button
                    type="button"
                    className={`fl-plate__kind${fk ? ' is-focus' : ''}`}
                    onClick={() => (
                      d.focusOn(`k${i}`), d.setSlot(i, { ...slot, k: TRAY[(TRAY.indexOf(slot.k) + 1) % 3] }, true)
                    )}
                    aria-label="Changer l’opération"
                    data-bb-kind={i}
                  >
                    <Tex>{KIND_FACE[slot.k]}</Tex>
                  </button>
                  <span className={`fl-plate__n${fn ? ' is-focus' : ''}`}>
                    <button
                      type="button"
                      onClick={() => (d.focusOn(`n${i}`), d.setSlot(i, { ...slot, n: Math.max(1, slot.n - 1) }, true))}
                      data-lab-step={`a${i}-`}
                      aria-label="Moins"
                    >
                      −
                    </button>
                    <output data-lab-value={`a${i}`}>{slot.n}</output>
                    <button
                      type="button"
                      onClick={() => (d.focusOn(`n${i}`), d.setSlot(i, { ...slot, n: Math.min(12, slot.n + 1) }, true))}
                      data-lab-step={`a${i}+`}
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
                    data-bb-empty={i}
                  >
                    ✕
                  </button>
                </span>
              ) : (
                <span className={`fl-plate__empty${fk ? ' is-focus' : ''}`}>
                  <Tex>?</Tex>
                </span>
              ),
              slot ? `fl-plate--${slot.k}` : 'fl-plate--empty',
              { 'data-bb-slot': i },
            );
          }
          // `back`: the piece he laid, the ticket meets it right to left
          const piece = M.pieces[i];
          return plate(
            'bot',
            x,
            i,
            piece ? (
              <span className="fl-plate__build">
                <button
                  type="button"
                  className={`fl-plate__kind${focus === `s${i}` ? ' is-focus' : ''}`}
                  onClick={() => d.focusOn(`s${i}`)}
                  aria-label="Cette pièce"
                  data-bb-piece={pieceId(piece)}
                >
                  <Tex>{pieceTex(piece)}</Tex>
                </button>
                <button
                  type="button"
                  className="fl-plate__x"
                  onClick={() => d.setPiece(i, null)}
                  aria-label="Retirer la pièce"
                  data-bb-empty={i}
                >
                  ✕
                </button>
              </span>
            ) : (
              <span className={`fl-plate__empty${focus === `s${i}` ? ' is-focus' : ''}`}>
                <Tex>?</Tex>
              </span>
            ),
            piece ? `fl-plate--${chipClass(piece)}` : 'fl-plate--empty',
            { 'data-bb-slot': i },
          );
        })}

        {M.people.map(badgeOf)}

        {head?.ask && !M.running ? (
          <div
            className="fl-ask bb-ask"
            style={{
              right: 1080 - askRight,
              bottom: 478 - (head.ground - SIZE - 54),
              maxWidth: askWidth,
              '--fl-tail': `${Math.max(16, Math.min(askRight - head.pos - 10, 260))}px`,
            }}
            data-bb-ask
          >
            <MathText>{head.ask}</MathText>
          </div>
        ) : null}

        {/* the floor under the bottom lane: the switch of a `box` goal, his tray */}
        <div className="bb-floor">
          {kind === 'box' ? (
            <span className="bb-switch">
              <button
                type="button"
                className={d.crowdMode() ? '' : 'is-on'}
                onClick={() => d.focusOn('probe')}
                data-bb-mode="probe"
              >
                Envoyer un nombre
              </button>
              <button
                type="button"
                className={d.crowdMode() ? 'is-on' : ''}
                onClick={() => d.focusOn(M.slots.findIndex((s) => s) >= 0 ? `n${M.slots.findIndex((s) => s)}` : 'k0')}
                data-bb-mode="crowd"
              >
                La foule
              </button>
            </span>
          ) : kind === 'back' ? (
            <small className="bb-floor__say">Pose les pièces du retour</small>
          ) : null}
          {/* THE STAMP of a judged goal: his opinion, set before the launch (two buttons dealt anew, none chosen) */}
          {G?.judge ? (
            <span
              className={`bb-stamp${focus === 'judge' ? ' is-focus' : ''}`}
              style={{ order: 9 }}
              data-bb-stamp={M.judge ?? ''}
            >
              <small>
                {kind === 'back' ? (
                  <>
                    <Tex>{valueTex(M.target, money)}</Tex> a…
                  </>
                ) : G.solved ? (
                  'Le résultat est…'
                ) : (
                  'La lecture est…'
                )}
              </small>
              {M.stampOrder.map((i) => {
                const [id, label] = STAMP[kind === 'read' && G.solved ? 'solved' : kind][i];
                return (
                  <button
                    key={id}
                    type="button"
                    className={M.judge === id ? 'is-on' : ''}
                    onClick={() => d.setJudge(id)}
                    disabled={M.running}
                    aria-pressed={M.judge === id}
                    data-bb-judge={id}
                  >
                    {label}
                  </button>
                );
              })}
            </span>
          ) : null}
          {tray.length ? (
            <span className="bb-tray" data-bb-tray>
              {tray.map((item) => (
                <span
                  key={kind === 'box' ? item : pieceId(item)}
                  className={`fl-chip fl-chip--${chipClass(item)} bb-chip`}
                  onPointerDown={(e) => startDrag(e, item)}
                  data-lab-drag
                  data-bb-chip={kind === 'box' ? item : pieceId(item)}
                >
                  <Tex>{chipTex(item)}</Tex>
                </span>
              ))}
            </span>
          ) : null}
        </div>
        {M.drag ? (
          <span
            className={`fl-chip fl-chip--${chipClass(M.drag.item)} is-held bb-chip`}
            style={{ left: M.drag.x, top: M.drag.y }}
            data-fl-held
          >
            <Tex>{chipTex(M.drag.item)}</Tex>
          </span>
        ) : null}

        {/* the tickets the printer gave: his (pale) and the machine's, side by side */}
        <div className="fl-tickets bb-tickets">
          {M.tickets.map((t, i) => (
            <div
              key={`${i}${t.v}${t.ghost ? 'g' : ''}`}
              className={`fl-ticket${t.ghost ? ' is-ghost' : ''}`}
              data-bb-ticket={t.ghost ? 'ghost' : 'real'}
            >
              <small>{t.label ?? 'machine'}</small>
              <b>
                <Tex>{valueTex(t.v, money)}</Tex> {unitY}
              </b>
            </div>
          ))}
        </div>

        {/* a product: the gate where the two tickets multiply, and the antecedents of 0 found */}
        {zero && P ? (
          <div className={`bb-gate${M.gate?.uvw[2] === 0 ? ' is-open' : ''}`} data-bb-gate>
            <small>
              <Tex>{`${P.name}(x) = ${P.tex}`}</Tex>
            </small>
            <b>
              {(M.gate ?? (M.done ? M.lastGate : null)) ? (
                <Tex>{productTex((M.gate ?? M.lastGate).uvw)}</Tex>
              ) : (
                <Tex>{'\\ldots \\times \\ldots'}</Tex>
              )}
            </b>
            {!d.once() ? (
              <em data-bb-found={M.found.join(';')}>
                {M.found.length ? (
                  <Tex>{`${P.name}(x) = 0 \\text{ pour } x = ${M.found.map((v) => valueTex(v)).join(' \\text{ et } ')}`}</Tex>
                ) : (
                  'Aucun portique ouvert'
                )}
              </em>
            ) : null}
          </div>
        ) : null}

        {/* a reading: the curve card and HIS till */}
        {kind === 'read' && M.item ? (
          <>
            <ReadCard mach={mach} item={M.item} solved={Boolean(G?.solved)} />
            <div className={`fl-till is-his bb-till${focus === 'till' ? ' is-focus' : ''}`} data-bb-till>
              <small>TA CAISSE</small>
              <div className="fl-till__ctl">
                <output className="fl-till__screen" data-lab-value="till" data-bb-screen>
                  {M.fresh && !M.running ? (
                    <span className="fl-till__wait" data-bb-fresh>
                      … {unitY}
                    </span>
                  ) : (
                    <>
                      <Tex>{valueTex(M.till, money)}</Tex>
                      <span> {unitY}</span>
                    </>
                  )}
                </output>
                {[
                  [-1, '−1'],
                  [-0.1, '−0,1'],
                  [0.1, '+0,1'],
                  [1, '+1'],
                ].map(([dv, label]) => (
                  <button
                    key={label}
                    type="button"
                    onClick={() => d.setTill((M.fresh ? 0 : M.till) + dv, true)}
                    disabled={M.running}
                    data-lab-step={`till${dv > 0 ? '+' : '-'}${Math.abs(dv)}`}
                    data-bb-till={dv}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          </>
        ) : null}

        {M.gems.map((g) => (
          <span
            key={g.id}
            className="fl-gem"
            style={{ left: g.x + 20, top: 60 - (1.2 - g.t) * 50, opacity: Math.min(1, g.t) }}
          >
            💎
          </span>
        ))}
      </div>
    </div>
  );
}

const par = (v) => (v < 0 ? `(${valueTex(v)})` : valueTex(v));
const productTex = ([u, v, w]) => `${valueTex(u)} \\times ${par(v)} = ${valueTex(w)}`;

/** The curve a reading was made on: the function's line, the dashed reading « for this price, about this x ». */
function ReadCard({ mach, item, solved = false }) {
  const X = Math.max(8, Math.ceil(item.read * 1.4));
  const Y = Math.max(mach.f(X), item.target) * 1.1;
  const W = 300;
  const H = 130;
  const px = (x) => 30 + (x / X) * (W - 40);
  const py = (y) => H - 18 - (y / Y) * (H - 30);
  return (
    <div className={`bb-read${solved ? ' is-solved' : ''}`} data-bb-read={item.read}>
      {solved ? (
        // a result found by a calculation: no curve, no « environ »
        <small data-bb-solved>
          Trouvé par le calcul{' '}: pour <Tex>{valueTex(item.target, mach.unitY === '€')}</Tex> {mach.unitY},{' '}
          <Tex>{valueTex(item.read)}</Tex> {unitXOf(mach, item.read)}
        </small>
      ) : null}
      {solved ? null : (
        <>
          <small>
            Lu sur la courbe : pour <Tex>{valueTex(item.target, mach.unitY === '€')}</Tex> {mach.unitY}, environ{' '}
            <Tex>{valueTex(item.read)}</Tex> {unitXOf(mach, item.read)}
          </small>
          <svg viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
            <path d={`M30 ${H - 18}H${W - 6}M30 ${H - 18}V6`} className="bb-axes" />
            <path d={`M${px(0)} ${py(mach.f(0))}L${px(X)} ${py(mach.f(X))}`} className="bb-curve" />
            <path d={`M30 ${py(item.target)}H${px(item.read)}V${H - 18}`} className="bb-reading" />
            <circle cx={px(item.read)} cy={py(item.target)} r="4" className="bb-dot" />
          </svg>
        </>
      )}
    </div>
  );
}
