/**
 * THE SCENE KIND `nursery` — ITS DRAWING: the greenhouse of a shared garden, pale, across the whole screen. Along it
 * THE BENCH: trays (each marked x) on its left, pots on its right, counted under them — a number under 0 is drawn as
 * dashed outlines, what is MISSING. Above the bench THE SLIP (what comes in, what goes out, and the same as an
 * expression). A MOVEMENT `undo` is made ON the bench — « − sortir », « + entrer », one tray or one pot at a time —,
 * and a goal with `marks` draws what the mistake did: a place left empty is a dashed outline, a thing that came in is
 * ringed. A `times` goal is WRITTEN: beside the pinned slip a BLANK SLIP « −k × (la fiche) », two lines, each a sign he
 * taps (+ entrer / − sortir) and a number he types; the bench only moves when the launch carries his slip out. An announce (`after`) also shows the card of the bench AT THE START, which its check finds again. On the far right WHAT HE
 * KEEPS: the table of his answers, equal or not. ZÉRO stands by the bench, on foot; the host (a person) stands under
 * the table. Canvas: 478 units high, as wide as the scene's element at that scale; Zéro is one and a half times his size.
 */
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import KidFigure from '../../../components/KidFigure';
import MathText from '../../../components/MathText';
import { ZeroRider } from '../parts';
import { director } from './director';
import { isWritten, linT, MOST, potsWord, traysWord } from './nursery';

const Tex = ({ children }) => <MathText>{`$${children}$`}</MathText>;
const H = 478;
const PANEL = 300;
const FLOOR = 418;
const TOP = 318; // the top of the bench: trays and pots stand on it
const X0 = 250; // where the bench starts
const BIG = 1.35; // trays and pots are drawn big: they are what he counts
const TRAY = { w: 48, h: 24, pitch: 71, rise: 52, row: 6, most: MOST.trays };
const POT = { w: 24, h: 20, pitch: 40, rise: 50, most: MOST.pots };
const NB = ' ';
const NN = '\u202f';
const NOTES = {
  mine: { move: 'ton mouvement', bench: 'ton annonce', slip: 'ta fiche est faite sur l’établi' },
  asBefore: `vérification${NB}: l’établi est-il comme avant l’erreur${NN}?`,
  check: { again: `vérification${NB}: la fiche est refaite`, cancel: `vérification${NB}: la fiche est annulée` },
};

/** How the things of one sort are drawn: `now` stand on the bench; with `before` (the marks of a mistake), a place
 *  left empty is a ghost and a thing that was not there is ringed. Without it, a number under 0 is what is missing. */
function slots(now, before, most) {
  const cap = (n) => Math.min(Math.max(n, 0), most);
  if (before === null) return Array.from({ length: Math.min(Math.abs(now), most) }, () => (now < 0 ? 'ghost' : ''));
  return Array.from({ length: Math.max(cap(now), cap(before)) }, (_, i) =>
    i < Math.min(now, before) ? '' : now < before ? 'ghost' : 'extra',
  );
}
const markOf = (ghost, extra) => (ghost ? 'ns-missing' : extra ? 'ns-extra' : undefined);

function Tray({ x, y, ghost, extra }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${BIG})`} className={markOf(ghost, extra)}>
      {ghost ? null : (
        <path d="M9 0 v-7 m0 3 q-5 -5 -7 0 M24 0 v-9 m0 3 q5 -5 7 0 M39 0 v-7 m0 3 q-5 -5 -7 0" className="ns-leaf" />
      )}
      <rect width={TRAY.w} height={TRAY.h} rx="4" className="ns-tray" />
      <text x={TRAY.w / 2} y={TRAY.h - 6} textAnchor="middle" className="ns-tray__x">
        x
      </text>
    </g>
  );
}
function Pot({ x, y, ghost, extra }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${BIG})`} className={markOf(ghost, extra)}>
      {ghost ? null : <path d="M12 0 v-9 m0 3 q-6 -6 -8 0 m8 -2 q6 -6 8 0" className="ns-leaf" />}
      <path d={`M0 0 h${POT.w} l-4 ${POT.h} h-16 Z`} className="ns-pot" />
    </g>
  );
}

export default function NurseryScene({ spec, ctx, bridge }) {
  const [, setTick] = useState(0);
  const ref = useRef(null);
  if (!ref.current) ref.current = director(spec, ctx, () => setTick((n) => n + 1));
  const d = ref.current;
  const M = d.M;
  const root = useRef(null);
  const [box, setBox] = useState({ W: 1080, k: 1 });
  useLayoutEffect(() => {
    const el = root.current;
    const measure = () => {
      const w = el.offsetWidth;
      const h = el.offsetHeight;
      if (!w || !h) return;
      const k = h / H;
      setBox((b) => {
        const W = Math.max(960, Math.round(w / k));
        return b.W === W && b.k === k ? b : { W, k };
      });
    };
    measure();
    const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(measure) : null;
    ro?.observe(el);
    return () => ro?.disconnect();
  }, []);
  useEffect(() => {
    bridge.solve = d.solve;
    bridge.onKey = d.onKey;
    bridge.state = d.state;
    d.start();
    return () => d.stop();
    // the director lives as long as the scene
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const { W, k: scale } = box;
  const G = M.goal;
  const kind = G?.kind ?? 'undo';
  const move = d.isMove();
  const written = Boolean(G) && isWritten(G);
  const run = M.run;
  const focus = d.handles()[M.handle] ?? null;
  const WW = W - PANEL - 16; // the world's width
  const [p, q, a, b, m] = M.nums.length ? M.nums : [0, 0, 1, 1, -1];
  const [trays, pots] = M.bench;
  // —— the bench: the trays on its left, the pots on its right ——
  const potsX = X0 + 16 + TRAY.row * TRAY.pitch + 14;
  const potRow = Math.max(4, Math.min(8, Math.floor((WW - 20 - potsX) / POT.pitch)));
  const mid = (X0 + WW - 8) / 2;
  const times = move ? -m : 1;
  const note = !M.note
    ? null
    : M.note === 'slip'
      ? times > 1
        ? `la fiche est faite ${times} fois, par erreur`
        : 'la fiche est faite, par erreur'
      : M.note === 'mine'
        ? NOTES.mine[written ? 'slip' : move ? 'move' : 'bench']
        : move
          ? NOTES.asBefore
          : NOTES.check[m < 0 ? 'again' : 'cancel'];
  // the marks of the mistake: what the bench held before it
  const marks = move && G?.marks && M.before ? M.before : null;
  const traySlots = slots(trays, marks ? marks[0] : null, TRAY.most);
  const potSlots = slots(pots, marks ? marks[1] : null, POT.most);

  const stepper = (name, label) => (
    <span key={name} className={`mt-num${focus === name ? ' is-focus' : ''}`} data-ns-num={name}>
      <button type="button" aria-label="moins" onClick={() => (d.focus(name), d.setHis(name, M.his[name] - 1))}>
        −
      </button>
      <b onPointerDown={() => d.focus(name)}>
        <Tex>{String(M.his[name] ?? 0)}</Tex>
      </b>
      <button type="button" aria-label="plus" onClick={() => (d.focus(name), d.setHis(name, M.his[name] + 1))}>
        +
      </button>
      {label ? <i>{label}</i> : null}
    </span>
  );
  /** A movement, made on the bench: one goes out, one comes in — and what he has done so far, signed. */
  const mover = (name) => {
    const v = M.his[name] ?? 0;
    return (
      <span className={`ns-move${focus === name ? ' is-focus' : ''}`} data-ns-num={name} data-ns-moved={v}>
        <button type="button" aria-label="moins" onClick={() => (d.focus(name), d.setHis(name, v - 1))}>
          − sortir
        </button>
        <b onPointerDown={() => d.focus(name)}>
          <Tex>{v > 0 ? `+${v}` : String(v)}</Tex>
        </b>
        <button type="button" aria-label="plus" onClick={() => (d.focus(name), d.setHis(name, v + 1))}>
          + entrer
        </button>
      </span>
    );
  };
  const line = (n, word) => `${n < 0 ? '−' : '+'}${NB}${word(Math.abs(n))}`;
  /** A line of HIS written slip: the sign he taps, the number he types, what it counts. */
  const slipLine = (sign, num, what) => {
    const s = M.his[sign] ?? null;
    const v = M.his[num] ?? null;
    return (
      <div className="ns-write__line" data-ns-line={num}>
        <button
          type="button"
          className={`ns-sign${s === null ? ' is-blank' : s < 0 ? ' is-out' : ' is-in'}${focus === sign ? ' is-focus' : ''}`}
          data-ns-sign={sign}
          data-ns-value={s ?? ''}
          aria-label="signe"
          onClick={() => d.flip(sign)}
        >
          {s === null ? `signe${NN}?` : s < 0 ? '− sortir' : '+ entrer'}
        </button>
        <span className={`mt-num${focus === num ? ' is-focus' : ''}`} data-ns-num={num} data-ns-typed={v ?? ''}>
          <b onPointerDown={() => d.focus(num)}>{v === null ? NB : <Tex>{String(v)}</Tex>}</b>
        </span>
        <i>{what}</i>
      </div>
    );
  };

  return (
    <div
      ref={root}
      className={`mt-root ns-root${M.running || M.busy ? ' is-running' : ''}${run && !run.live ? (run.ok ? ' is-ok' : ' is-off') : ''}`}
      data-ns-goal={G?.kind ?? ''}
    >
      <div className="mt-canvas" style={{ width: W, height: H, transform: `scale(${scale})` }}>
        <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} className="mt-svg" aria-hidden="true">
          <rect width={W} height={H} className="ns-wall" />
          <rect y={FLOOR} width={W} height={H - FLOOR} className="ns-floor" />
          {/* the greenhouse: its glass panes behind the bench */}
          {Array.from({ length: Math.ceil(WW / 120) + 1 }, (_, i) => (
            <path key={i} d={`M${i * 120 + 40} 0 V${FLOOR}`} className="ns-pane" />
          ))}
          <path d={`M0 150 H${WW} M0 34 H${WW}`} className="ns-pane" />
          <path d={`M0 ${FLOOR} H${W}`} className="ns-skirting" />
          {/* the bench */}
          <rect x={X0 + 14} y={TOP + 12} width="12" height={FLOOR - TOP - 12} className="ns-leg" />
          <rect x={WW - 34} y={TOP + 12} width="12" height={FLOOR - TOP - 12} className="ns-leg" />
          <rect x={X0} y={TOP} width={WW - 8 - X0} height="40" rx="6" className="ns-bench" />
          <g
            style={{ opacity: M.fade }}
            className="mt-fade"
            data-ns-bench
            data-ns-trays={trays}
            data-ns-pots={pots}
            data-ns-marks={marks ? marks.join(',') : undefined}
          >
            {traySlots.map((mark, i) => (
              <Tray
                key={i}
                ghost={mark === 'ghost'}
                extra={mark === 'extra'}
                x={X0 + 16 + (i % TRAY.row) * TRAY.pitch}
                y={TOP - TRAY.h * BIG - 2 - Math.floor(i / TRAY.row) * TRAY.rise}
              />
            ))}
            {potSlots.map((mark, i) => (
              <Pot
                key={i}
                ghost={mark === 'ghost'}
                extra={mark === 'extra'}
                x={potsX + (i % potRow) * POT.pitch}
                y={TOP - POT.h * BIG - 2 - Math.floor(i / potRow) * POT.rise}
              />
            ))}
            <text x={X0 + 16 + (TRAY.row * TRAY.pitch) / 2} y={TOP + 26} textAnchor="middle" className="ns-count">
              {trays < 0 ? `il manque ${traysWord(-trays)}` : traysWord(trays)}
            </text>
            <text x={potsX + (potRow * POT.pitch) / 2} y={TOP + 26} textAnchor="middle" className="ns-count">
              {pots < 0 ? `il manque ${potsWord(-pots)}` : potsWord(pots)}
            </text>
          </g>
          <g key={M.pull} className={M.pull ? 'mt-zero is-pulling' : 'mt-zero'}>
            <ZeroRider post mount="foot" x={112} y={FLOOR} scale={1.5} />
          </g>
          <KidFigure
            cx={WW + 246}
            top={FLOOR - 172}
            foot={FLOOR}
            skin="light"
            hair="brown"
            hairStyle="short"
            outfit="green"
            mood={M.met ? 'proud' : 'happy'}
            data-ns-host=""
          />
          {M.gems.map((g) => (
            <text key={g.id} x={mid} y={170 - (1.4 - g.t) * 40} textAnchor="middle" className="mt-gem">
              ★
            </text>
          ))}
        </svg>

        {/* —— THE SLIP: what comes in, what goes out —— */}
        {G ? (
          <div
            className="ns-slip"
            style={{ left: X0 + 4, top: 44, opacity: M.fade }}
            data-ns-slip={kind}
            data-ns-a={a}
            data-ns-b={b}
            data-ns-m={m}
          >
            <small>{times > 1 ? `la fiche, faite ${times} fois` : 'la fiche'}</small>
            <span>{line(a, traysWord)}</span>
            <span>{line(b, potsWord)}</span>
            <b>
              <Tex>{linT(a, b)}</Tex>
            </b>
            <em>{m > 0 ? 'à refaire' : 'à annuler'}</em>
          </div>
        ) : null}
        {/* —— HIS SLIP, the one that cancels them all: written, sign and number, line by line —— */}
        {written ? (
          <div
            className={`ns-write${run && !run.live ? (run.ok ? ' is-ok' : ' is-off') : ''}`}
            style={{ left: X0 + 232, top: 30, opacity: M.fade }}
            data-ns-write
          >
            <small>{`ta fiche, qui annule les ${times}${NB}fiches`}</small>
            <b>
              <Tex>{`${m} \\times (${linT(a, b)})`}</Tex>
            </b>
            {slipLine('sx', 'nx', 'barquettes')}
            {slipLine('s1', 'n1', 'pots')}
            <span className="mt-bar__keys">{`⌨ tape le nombre · le signe${NB}: touche-le, ou − +`}</span>
          </div>
        ) : null}
        {/* —— the bench at the start: what the check must find again —— */}
        {G && !move ? (
          <div
            className="ns-stock"
            style={{ left: X0 + 232, top: 44, opacity: M.fade }}
            data-ns-stock
            data-ns-p={p}
            data-ns-q={q}
          >
            <small>l’établi au départ</small>
            <b>
              <Tex>{linT(p, q)}</Tex>
            </b>
            <em>{`${traysWord(p)}, ${potsWord(q)}`}</em>
          </div>
        ) : null}
        {/* —— what the marks on the bench mean —— */}
        {marks ? (
          <div className="ns-legend" style={{ left: X0 + 232, top: 44, opacity: M.fade }} data-ns-legend>
            <small>sur l’établi</small>
            {a > 0 || b > 0 ? (
              <span data-ns-key="in">
                <i className="ns-key ns-key--in" />
                entré par erreur
              </span>
            ) : null}
            {a < 0 || b < 0 ? (
              <span data-ns-key="out">
                <i className="ns-key ns-key--out" />
                sorti par erreur
              </span>
            ) : null}
          </div>
        ) : null}
        {note && M.fade ? (
          // over a written slip the note would cover it: it goes under the bench, where no bar stands
          <div className="ns-note" style={{ left: mid, top: written ? TOP + 54 : TOP - 150 }} data-ns-note={M.note}>
            {note}
          </div>
        ) : null}

        {/* —— THE TABLE of his answers —— */}
        <div className="mt-table ns-table" style={{ left: WW + 16, top: 6, width: PANEL - 8 }} data-ns-table>
          <div className="mt-table__head">
            <span className="mt-tint--blue">tes réponses</span>
          </div>
          {M.rows.length ? (
            M.rows.map((r) => (
              <div key={r.id} className={`mt-table__row${r.ok ? '' : ' is-off'}`} data-ns-row={r.ok ? 'ok' : 'off'}>
                <span>
                  <Tex>{String(r.cells[0])}</Tex>
                </span>
              </div>
            ))
          ) : (
            <div className="mt-table__empty">Tes réponses s’écriront ici.</div>
          )}
        </div>

        {/* —— his handles, on a bar at the bottom of the world —— */}
        {G && !M.done && !written ? (
          <div className="mt-bar" style={{ left: WW / 2, top: 422 }} data-ns-bar={kind}>
            {move ? (
              <>
                <span className="mt-bar__say">Barquettes</span>
                {mover('mx')}
                <span className="mt-bar__say">Pots</span>
                {mover('m1')}
              </>
            ) : (
              <>
                <span className="mt-bar__say">L’établi portera</span>
                {stepper('cx', 'barquettes')}
                <span className="mt-bar__say">et</span>
                {stepper('c1', 'pots')}
              </>
            )}
          </div>
        ) : null}
        {M.ask ? (
          <div className="mt-ask" style={{ left: 8, top: 8, width: 204 }} data-ns-ask>
            <small>{spec.host}</small>
            <MathText>{M.ask}</MathText>
          </div>
        ) : null}
      </div>
    </div>
  );
}
