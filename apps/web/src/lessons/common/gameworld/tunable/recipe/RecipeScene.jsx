/**
 * THE SCENE KIND `recipe` — ITS DRAWING: the greenhouse of the shared garden (the kind `nursery`'s walls, bench, trays
 * and pots), pale, across the whole screen. Above the bench THE SLIPS: the steps of a programme, the one being played
 * lit, and under each slip what it left (an expression when the trays stay closed, a number of plants when a tray was
 * opened). On the bench what the slip has made so far: closed trays (each marked x) and pots — or, once a tray is
 * opened, its plants, counted. For whole numbers that follow one another, ROWS stand above the bench: a tray marked n
 * and one pot more on each row. On the far right WHAT HE KEEPS: the table of his answers. ZÉRO stands by the bench, on
 * foot; the host (a person) stands under the table. Canvas: 478 units high.
 */
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import KidFigure from '../../../components/KidFigure';
import MathText from '../../../components/MathText';
import { potsWord, traysWord } from '../nursery/nursery';
import { ZeroRider } from '../parts';
import { director } from './director';
import { letterOf, stepWords, WHO } from './recipe';

const Tex = ({ children }) => <MathText>{`$${children}$`}</MathText>;
const H = 478;
const PANEL = 300;
const FLOOR = 418;
const TOP = 318; // the top of the bench: trays and pots stand on it
const X0 = 250; // where the bench starts
const TRAY = { w: 48, h: 24 };
const POT = { w: 24, h: 20 };
const NB = ' ';
const MOST = 45; // the plants drawn; the label always says how many

function Tray({ x, y, k = 1.35, letter }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      <path d="M9 0 v-7 m0 3 q-5 -5 -7 0 M24 0 v-9 m0 3 q5 -5 7 0 M39 0 v-7 m0 3 q-5 -5 -7 0" className="ns-leaf" />
      <rect width={TRAY.w} height={TRAY.h} rx="4" className="ns-tray" />
      <text x={TRAY.w / 2} y={TRAY.h - 6} textAnchor="middle" className="ns-tray__x">
        {letter}
      </text>
    </g>
  );
}
function Pot({ x, y, k = 1.35 }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      <path d="M12 0 v-9 m0 3 q-6 -6 -8 0 m8 -2 q6 -6 8 0" className="ns-leaf" />
      <path d={`M0 0 h${POT.w} l-4 ${POT.h} h-16 Z`} className="ns-pot" />
    </g>
  );
}

export default function RecipeScene({ spec, ctx, bridge }) {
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
  const kind = G?.kind ?? 'hold';
  const run = M.run;
  const his = M.his;
  const focus = d.handles()[M.handle] ?? null;
  const WW = W - PANEL - 16; // the world's width
  const letter = letterOf(kind);
  const rowsKind = kind === 'rows' || kind === 'equal';
  const n = M.nums;
  const k = rowsKind && n.length ? n[0] : 0;
  // —— what stands in the greenhouse: the film's frame, or the question as it is found ——
  const F = M.frame ?? {
    card: null,
    step: -2,
    bench: rowsKind ? null : [1, 0],
    lines: rowsKind ? Array.from({ length: k }, (_, i) => [1, i]) : null,
    opened: null,
    chip: {},
  };
  const [trays, pots] = F.bench ?? [0, 0];
  const mid = (X0 + WW - 8) / 2;
  // the pots of the bench: big while they are few, smaller when a slip has made many
  const potK = pots > 16 ? 1 : 1.35;
  const potPitch = pots > 16 ? 30 : 40;
  const potsX = F.opened === null ? X0 + 16 + Math.max(trays, 1) * 71 + 22 : X0 + 20;
  const potRow = Math.max(4, Math.floor((WW - 24 - potsX) / potPitch));
  const cards =
    kind === 'hold'
      ? [['A', n[0], 'la fiche']]
      : kind === 'twin' || kind === 'counter'
        ? [
            ['A', n[0], `la fiche d’${WHO.A}`],
            ['B', n[1], `la fiche de ${WHO.B}`],
          ]
        : [];

  const stepper = (name, label) => (
    <span key={name} className={`mt-num${focus === name ? ' is-focus' : ''}`} data-rc-num={name}>
      <button type="button" aria-label="moins" onClick={() => (d.focus(name), d.setHis(name, his[name] - 1))}>
        −
      </button>
      <b onPointerDown={() => d.focus(name)}>
        <Tex>{String(his[name] ?? 0)}</Tex>
      </b>
      <button type="button" aria-label="plus" onClick={() => (d.focus(name), d.setHis(name, his[name] + 1))}>
        +
      </button>
      {label ? <i>{label}</i> : null}
    </span>
  );
  const texLabel = (t) => <Tex>{t}</Tex>;
  /** His word about two slips. */
  const word = (name) => (
    <span className={`rc-choice${focus === name ? ' is-focus' : ''}`} data-rc-num={name}>
      {[
        [0, 'toujours pareil'],
        [1, 'pas toujours'],
      ].map(([value, label]) => (
        <button
          key={value}
          type="button"
          aria-pressed={his[name] === value}
          className={his[name] === value ? 'is-on' : ''}
          data-rc-pick={value}
          onClick={() => (d.focus(name), d.setHis(name, value))}
        >
          {label}
        </button>
      ))}
    </span>
  );
  const say = (t) => <span className="mt-bar__say">{t}</span>;
  const math = (t) => (
    <span className="mt-bar__say">
      <Tex>{t}</Tex>
    </span>
  );
  const plants = (count) => `${count}${NB}plant${count > 1 ? 's' : ''}`;

  return (
    <div
      ref={root}
      className={`mt-root ns-root rc-root${M.running ? ' is-running' : ''}${run && !run.live ? (run.ok ? ' is-ok' : ' is-off') : ''}`}
      data-rc-goal={G?.kind ?? ''}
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
            data-rc-bench
            data-rc-trays={F.bench ? trays : ''}
            data-rc-pots={F.bench ? pots : ''}
            data-rc-opened={F.opened ?? ''}
          >
            {F.bench ? (
              <>
                {Array.from({ length: trays }, (_, i) => (
                  <Tray key={`t${i}`} letter={letter} x={X0 + 16 + i * 71} y={TOP - TRAY.h * 1.35 - 2} />
                ))}
                {Array.from({ length: Math.min(pots, MOST) }, (_, i) => (
                  <Pot
                    key={`p${i}`}
                    k={potK}
                    x={potsX + (i % potRow) * potPitch}
                    y={TOP - POT.h * potK - 2 - Math.floor(i / potRow) * (potK === 1 ? 38 : 50)}
                  />
                ))}
                <text x={mid} y={TOP + 26} textAnchor="middle" className="ns-count">
                  {F.opened === null
                    ? `${traysWord(trays)}, ${potsWord(pots)}`
                    : `barquette ouverte${NB}: ${letter}${NB}=${NB}${F.opened}, soit ${plants(pots)} sur l’établi`}
                </text>
              </>
            ) : null}
            {/* rows that follow one another: a tray and one pot more on each */}
            {(F.lines ?? []).map(([t, p], i, all) => {
              const y = TOP - 14 - (all.length - i) * 46;
              return (
                <g key={`l${i}`} data-rc-line={i} data-rc-trays={t} data-rc-pots={p}>
                  <text x={X0 + 96} y={y + 18} textAnchor="end" className="ns-count">
                    {`rangée ${i + 1}`}
                  </text>
                  {t ? <Tray k={1} letter={letter} x={X0 + 110} y={y} /> : null}
                  {Array.from({ length: Math.min(p, 14) }, (_, j) => (
                    <Pot key={j} k={1} x={X0 + 110 + (t ? 62 : 0) + j * 30} y={y + 4} />
                  ))}
                  {F.opened !== null ? (
                    <text x={X0 + 124 + Math.min(p, 14) * 30} y={y + 18} className="ns-count">
                      {p}
                    </text>
                  ) : null}
                </g>
              );
            })}
            {F.lines ? (
              <text x={mid} y={TOP + 26} textAnchor="middle" className="ns-count">
                {F.opened === null
                  ? `chaque barquette porte ${letter} plants`
                  : `barquette ouverte${NB}: ${letter}${NB}=${NB}${F.opened}`}
              </text>
            ) : null}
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
            data-rc-host=""
          />
          {M.gems.map((g) => (
            <text key={g.id} x={mid} y={200 - (1.4 - g.t) * 40} textAnchor="middle" className="mt-gem">
              ★
            </text>
          ))}
        </svg>

        {/* —— THE SLIPS: the steps of each programme, the one being played lit —— */}
        {cards.map(([id, steps, title], c) => (
          <div
            key={id}
            className={`rc-card${F.card === id ? ' is-live' : ''}`}
            style={{ left: X0 + 4 + c * 262, top: 44, opacity: M.fade }}
            data-rc-card={id}
            data-rc-steps={(steps ?? []).map((s) => s.join(':')).join('|')}
          >
            <small>{title}</small>
            <ol>
              <li className={F.card === id && F.step === -1 ? 'is-on' : ''}>Pars d’une barquette.</li>
              {(steps ?? []).map((s, i) => (
                <li key={i} className={F.card === id && F.step === i ? 'is-on' : ''}>
                  {stepWords(s)}
                </li>
              ))}
            </ol>
            {F.chip[id] !== undefined ? (
              <b className="rc-chip" data-rc-chip={id}>
                <Tex>{F.chip[id]}</Tex>
                {F.opened !== null ? <em>{`${NB}plants`}</em> : null}
              </b>
            ) : null}
          </div>
        ))}

        {/* —— THE TABLE of his answers —— */}
        <div className="mt-table rc-table" style={{ left: WW + 16, top: 6, width: PANEL - 8 }} data-rc-table>
          <div className="mt-table__head">
            <span className="mt-tint--blue">{kind === 'counter' ? 'tes essais' : 'tes réponses'}</span>
          </div>
          {M.rows.length ? (
            M.rows.map((r) => (
              <div key={r.id} className={`mt-table__row${r.ok ? '' : ' is-off'}`} data-rc-row={r.ok ? 'ok' : 'off'}>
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
        {G && !M.done ? (
          <div className="mt-bar" style={{ left: WW / 2, top: 422 }} data-rc-bar={kind}>
            {kind === 'hold' ? (
              <>
                {say('L’établi portera')}
                {stepper('a', 'barquettes')}
                {say('et')}
                {stepper('b', 'pots')}
              </>
            ) : kind === 'twin' ? (
              <>
                {say(WHO.A)}
                {stepper('a1', texLabel('x\\; +'))}
                {stepper('b1')}
                {say(WHO.B)}
                {stepper('a2', texLabel('x\\; +'))}
                {stepper('b2')}
              </>
            ) : kind === 'counter' ? (
              <>
                {math('x =')}
                {stepper('x')}
                {say(WHO.A)}
                {stepper('l')}
                {say(WHO.B)}
                {stepper('r')}
              </>
            ) : kind === 'rows' ? (
              <>
                {say('Somme')}
                {math('=')}
                {stepper('a', texLabel('n\\; +'))}
                {stepper('b')}
              </>
            ) : (
              <>
                {say(`${k} rangées égales de`)}
                {math('n +')}
                {stepper('c')}
              </>
            )}
          </div>
        ) : null}
        {G && !M.done && kind === 'twin' ? (
          <div className="rc-word" style={{ left: mid, top: 368 }} data-rc-word>
            <em>Les deux fiches donnent</em>
            {word('v')}
          </div>
        ) : null}
        {M.ask ? (
          <div className="mt-ask" style={{ left: 8, top: 8, width: 212 }} data-rc-ask>
            <small>{spec.host}</small>
            <MathText>{M.ask}</MathText>
          </div>
        ) : null}
      </div>
    </div>
  );
}
