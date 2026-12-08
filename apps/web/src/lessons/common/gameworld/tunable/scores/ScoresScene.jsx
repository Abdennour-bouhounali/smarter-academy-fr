/**
 * THE SCENE KIND `scores` — ITS DRAWING: the basket stand of the school fair, pale, across the whole screen. On the
 * counter stand the team's COLUMNS: one per player, a ball for every basket, the score written under it; a scale on
 * the left counts the balls. A launch plays HIS number on them: a ribbon that rises from the shortest column, a line
 * at which every column is levelled (the balls left over wait in a crate, the empty places are dashed), the columns
 * in order with his line across them. Two teams stand side by side for a duel, red and blue. On the far right WHAT
 * HE KEEPS: the table of his answers. ZÉRO stands by the counter, on foot; the host (a person) stands under the
 * table. Canvas: 478 units high.
 */
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import KidFigure from '../../../components/KidFigure';
import MathText from '../../../components/MathText';
import { ZeroRider } from '../parts';
import { director } from './director';
import { MOST, orderOf, teamsOf, TEAMS } from './scores';

const Tex = ({ children }) => <MathText>{`$${children}$`}</MathText>;
const H = 478;
const PANEL = 300;
const FLOOR = 418;
const BASE = 380; // the top of the counter: the columns stand on it
const X0 = 256; // where the counter starts
const STEP = 21; // the height of one ball
const R = 9.5;
const NB = ' ';
const yOf = (score) => BASE - score * STEP;

export default function ScoresScene({ spec, ctx, bridge }) {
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
  const kind = G?.kind ?? 'range';
  const run = M.run;
  const his = M.his;
  const focus = d.handles()[M.handle] ?? null;
  const WW = W - PANEL - 16; // the world's width
  const duel = kind === 'duel';
  const teams = G && M.nums.length ? teamsOf(G, M.nums) : [];
  // —— what stands on the counter: the film's frame, or the question as it is found ——
  const F = M.frame ?? {
    cols: teams.map((t) => [...t]),
    order: null,
    line: null,
    ribbons: [],
    spare: 0,
    holes: 0,
    gone: 0,
    counts: null,
    top: false,
  };
  // the room of a team: its columns, a ribbon on its right
  const left = X0 + 54;
  const room = (WW - 30 - left - (duel ? 40 : 0)) / Math.max(teams.length, 1);
  const pitchOf = (n) => Math.min(70, (room - 44) / n);
  const groupX = (t) => left + t * (room + 40);
  const mid = (X0 + WW - 8) / 2;
  const stripes = Math.max(Math.round((WW + 8 - X0) / 46), 1);
  const stripe = (WW + 8 - X0) / stripes;

  const stepper = (name, label) => (
    <span key={name} className={`mt-num${focus === name ? ' is-focus' : ''}`} data-sc-num={name}>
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
  /** His word in a duel: the more regular team. */
  const word = (name) => (
    <span className={`sc-choice${focus === name ? ' is-focus' : ''}`} data-sc-num={name}>
      {TEAMS.map((t, value) => (
        <button
          key={t.id}
          type="button"
          aria-pressed={his[name] === value}
          className={`sc-choice__${t.id}${his[name] === value ? ' is-on' : ''}`}
          data-sc-pick={value}
          onClick={() => (d.focus(name), d.setHis(name, value))}
        >
          {t.name}
        </button>
      ))}
    </span>
  );
  const say = (t) => <span className="mt-bar__say">{t}</span>;

  return (
    <div
      ref={root}
      className={`mt-root sc-root${M.running ? ' is-running' : ''}${run && !run.live ? (run.ok ? ' is-ok' : ' is-off') : ''}`}
      data-sc-goal={G?.kind ?? ''}
    >
      <div className="mt-canvas" style={{ width: W, height: H, transform: `scale(${scale})` }}>
        <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} className="mt-svg" aria-hidden="true">
          <rect width={W} height={H} className="sc-wall" />
          <rect y={FLOOR} width={W} height={H - FLOOR} className="sc-floor" />
          {/* the fair: a garland of flags */}
          <path d={`M0 22 Q${WW / 2} 62 ${WW} 22`} className="sc-string" />
          {Array.from({ length: Math.floor(WW / 46) }, (_, i) => {
            const x = 20 + i * 46;
            const t = x / WW;
            const y = 22 + 80 * t * (1 - t);
            return <path key={i} d={`M${x - 9} ${y} h18 l-9 17 Z`} className={`sc-flag sc-flag--${i % 3}`} />;
          })}
          <path d={`M0 ${FLOOR} H${W}`} className="sc-skirting" />
          {/* the counter of the stand */}
          <rect x={X0} y={BASE} width={WW - 8 - X0} height={FLOOR - BASE} rx="5" className="sc-counter" />
          {/* its two posts and its striped awning */}
          <rect x={X0 + 4} y={78} width="7" height={BASE - 78} className="sc-post" />
          <rect x={WW - 19} y={78} width="7" height={BASE - 78} className="sc-post" />
          {Array.from({ length: stripes }, (_, i) => (
            <path
              key={i}
              d={`M${X0 - 8 + i * stripe} 64 h${stripe} v24 q${-stripe / 2} 16 ${-stripe} 0 Z`}
              className={`sc-awning sc-awning--${i % 2}`}
            />
          ))}
          {/* the scale: a ball, a basket */}
          {Array.from({ length: MOST / 2 + 1 }, (_, i) => (
            <g key={i}>
              <path d={`M${X0 + 30} ${yOf(i * 2)} H${WW - 22}`} className="sc-grid" />
              <text x={X0 + 22} y={yOf(i * 2) + 4} textAnchor="end" className="sc-tick">
                {i * 2}
              </text>
            </g>
          ))}
          <g style={{ opacity: M.fade }} className="mt-fade" data-sc-stand data-sc-teams={teams.length}>
            {teams.map((scores, t) => {
              const n = scores.length;
              const pitch = pitchOf(n);
              // a team stands in the middle of its room
              const gx = groupX(t) + Math.max((room - 44 - n * pitch) / 2, 0);
              const now = F.cols[t] ?? scores;
              const order = F.order && !duel ? F.order : orderOf(scores).map((_, i) => i);
              const rank = (i) => order.indexOf(i);
              const span = n * pitch;
              const ribbon = F.ribbons.find((r) => r.team === t);
              const lo = Math.min(...scores);
              const hi = Math.max(...scores);
              return (
                <g key={t} data-sc-team={t}>
                  {duel ? (
                    <text x={gx + span / 2} y={yOf(MOST) - 12} textAnchor="middle" className={`sc-name sc-name--${t}`}>
                      {TEAMS[t].name}
                    </text>
                  ) : null}
                  {scores.map((score, i) => {
                    const r = rank(i);
                    const out = F.gone > 0 && (r < F.gone || r >= n - F.gone);
                    const x = gx + r * pitch + pitch / 2;
                    const holes = F.line?.kind === 'mean' ? Math.max(F.line.at - now[i], 0) : 0;
                    return (
                      <g
                        key={i}
                        className={`sc-col${out ? ' is-out' : ''}`}
                        style={{ transform: `translate(${x}px, 0px)` }}
                        data-sc-col={i}
                        data-sc-score={score}
                        data-sc-now={now[i]}
                        data-sc-rank={r}
                      >
                        <rect
                          x={-R - 3}
                          y={yOf(MOST) - 4}
                          width={2 * R + 6}
                          height={MOST * STEP + 4}
                          rx="6"
                          className="sc-tube"
                        />
                        {Array.from({ length: now[i] }, (_, b) => (
                          <circle
                            key={b}
                            cy={yOf(b) - STEP / 2}
                            r={R}
                            className={`sc-ball sc-ball--${duel ? t : 'one'}`}
                          />
                        ))}
                        {Array.from({ length: holes }, (_, b) => (
                          <circle key={`h${b}`} cy={yOf(now[i] + b) - STEP / 2} r={R - 1} className="sc-hole" />
                        ))}
                        <text y={BASE + 24} textAnchor="middle" className="sc-score">
                          {score}
                        </text>
                      </g>
                    );
                  })}
                  {/* his line: the height of a share, or the line that splits the team */}
                  {F.line ? (
                    <g data-sc-line={F.line.kind} data-sc-at={F.line.at}>
                      <path
                        d={`M${gx - 6} ${yOf(F.line.at)} H${gx + span + 6}`}
                        className={`sc-line sc-line--${F.line.kind}`}
                      />
                      <text x={gx + span + 10} y={yOf(F.line.at) + 4} className="sc-note">
                        ta ligne
                      </text>
                    </g>
                  ) : null}
                  {/* his ribbon: from the top of the shortest column, up by his length */}
                  {ribbon ? (
                    <g data-sc-ribbon={t} data-sc-from={ribbon.from} data-sc-to={ribbon.to}>
                      <path d={`M${gx - 6} ${yOf(lo)} H${gx + span + 22}`} className="sc-mark" />
                      {F.top ? <path d={`M${gx - 6} ${yOf(hi)} H${gx + span + 22}`} className="sc-mark" /> : null}
                      <rect
                        x={gx + span + 8}
                        y={yOf(Math.min(ribbon.to, MOST + 1))}
                        width="12"
                        height={Math.max((Math.min(ribbon.to, MOST + 1) - ribbon.from) * STEP, 2)}
                        rx="3"
                        className="sc-ribbon"
                      />
                    </g>
                  ) : null}
                  {/* the balls left over: beside the columns */}
                  {F.spare > 0 ? (
                    <g data-sc-spare={F.spare}>
                      {Array.from({ length: F.spare }, (_, b) => (
                        <circle
                          key={b}
                          cx={gx + span + 30 + (b % 3) * STEP}
                          cy={BASE - STEP / 2 - Math.floor(b / 3) * STEP}
                          r={R}
                          className="sc-ball sc-ball--spare"
                        />
                      ))}
                    </g>
                  ) : null}
                </g>
              );
            })}
          </g>
          <g key={M.pull} className={M.pull ? 'mt-zero is-pulling' : 'mt-zero'}>
            <ZeroRider post mount="foot" x={112} y={FLOOR} scale={1.5} />
          </g>
          <KidFigure
            cx={WW + 246}
            top={FLOOR - 172}
            foot={FLOOR}
            skin="wheat"
            hair="black"
            hairStyle="curly"
            outfit="teal"
            mood={M.met ? 'proud' : 'happy'}
            data-sc-host=""
          />
          {/* beside the host: the hoop of the stand, a crate of balls */}
          <g transform={`translate(${WW + 128} 0)`} className="sc-hoop">
            <rect x="-3" y="262" width="6" height={FLOOR - 262} className="sc-post" />
            <rect x="-32" y="222" width="64" height="46" rx="5" className="sc-board" />
            <rect x="-13" y="240" width="26" height="20" rx="2" className="sc-board__mark" />
            <path d="M-17 272 L-10 296 H10 L17 272 M-6 272 L-3 296 M6 272 L3 296 M-14 282 H14" className="sc-net" />
            <ellipse cy="271" rx="18" ry="4.5" className="sc-rim" />
          </g>
          <g transform={`translate(${WW + 36} ${FLOOR})`} className="sc-crate">
            <circle cx="16" cy="-36" r={R} className="sc-ball sc-ball--one" />
            <circle cx="36" cy="-39" r={R} className="sc-ball sc-ball--one" />
            <circle cx="54" cy="-35" r={R} className="sc-ball sc-ball--one" />
            <path d="M0 -32 H70 L64 0 H6 Z" className="sc-crate__box" />
            <path d="M3 -18 H67" className="sc-crate__slat" />
          </g>
          {M.gems.map((g) => (
            <text key={g.id} x={mid} y={110 - (1.4 - g.t) * 40} textAnchor="middle" className="mt-gem">
              ★
            </text>
          ))}
        </svg>

        {/* —— THE TABLE of his answers —— */}
        <div className="mt-table sc-table" style={{ left: WW + 16, top: 6, width: PANEL - 8 }} data-sc-table>
          <div className="mt-table__head">
            <span className="mt-tint--blue">tes réponses</span>
          </div>
          {M.rows.length ? (
            M.rows.map((r) => (
              <div key={r.id} className={`mt-table__row${r.ok ? '' : ' is-off'}`} data-sc-row={r.ok ? 'ok' : 'off'}>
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
          <div className="mt-bar" style={{ left: WW / 2, top: 422 }} data-sc-bar={kind}>
            {kind === 'range' ? (
              <>
                {say(G.plain ? 'Longueur du ruban' : 'Étendue')}
                {stepper('e', 'paniers')}
              </>
            ) : kind === 'mean' ? (
              <>
                {say('Moyenne')}
                {stepper('m', 'paniers par joueur')}
              </>
            ) : kind === 'median' ? (
              <>
                {say('Médiane')}
                {stepper('d', 'paniers')}
              </>
            ) : kind === 'both' ? (
              <>
                {say('Moyenne')}
                {stepper('m')}
                {say('Médiane')}
                {stepper('d')}
              </>
            ) : (
              <>
                {say(`Étendue${NB}: ${TEAMS[0].short}`)}
                {stepper('ea')}
                {say(TEAMS[1].short)}
                {stepper('eb')}
                {say('La plus régulière')}
                {word('v')}
              </>
            )}
          </div>
        ) : null}
        {M.ask ? (
          <div className="mt-ask" style={{ left: 8, top: 8, width: 212 }} data-sc-ask>
            <small>{spec.host}</small>
            <MathText>{M.ask}</MathText>
          </div>
        ) : null}
      </div>
    </div>
  );
}
