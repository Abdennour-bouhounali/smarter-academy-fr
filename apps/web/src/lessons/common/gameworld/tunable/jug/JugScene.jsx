/**
 * THE SCENE KIND `jug` — ITS DRAWING: the juice bar of a school fête, pale, across the whole screen. On the counter
 * THE TANK, big and graduated: the juice is the only strong colour. In a `serve` goal what is in the tank is CUT in
 * his equal parts and the parts he takes are hatched — the second serving is cut in what is left, never in the whole.
 * On the tank's right edge HIS FLAG (the level he announces); across it, dashed, the recipe's mark. Beside the tank
 * THE ORDER TICKET (the fractions of the question) and the glasses a division fills; a recipe's ticket is its written
 * line, whose two signs he taps to say which operation he does first — HIS next line is written under it. On the far right WHAT HE KEEPS:
 * the table of his tries. ZÉRO stands by the counter, on foot; the host (a person) stands under the table.
 * Canvas: 478 units high, as wide as the scene's element at that scale; Zéro is drawn one and a half times his size.
 */
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import KidFigure from '../../../components/KidFigure';
import MathText from '../../../components/MathText';
import { exprT, fracS, fracT } from '../../vault/math';
import { ZeroRider } from '../parts';
import { director } from './director';
import { CAP, fractionsOf, GLASSES, lineBy, SIGNS, tokensOf } from './jug';

const Tex = ({ children }) => <MathText>{`$${children}$`}</MathText>;
const H = 478;
const PANEL = 300;
const FLOOR = 418;
const COUNTER = 356; // the top of the counter: the tank stands on it
const TANK = { x: 262, w: 190, top: 42 }; // the tank's glass, from `top` down to the counter
const NB = ' ';

const HEADS = {
  op: ['ton calcul'],
  serve: ['tu sers', 'il reste'],
  rest: ['tu sers', 'il reste'],
  litres: ['tu sers', 'il reste'],
  calc: ['ton ordre', 'ton résultat'],
};

export default function JugScene({ spec, ctx, bridge }) {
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
  const kind = G?.kind ?? 'op';
  const run = M.run;
  const focus = d.handles()[M.handle] ?? null;
  const WW = W - PANEL - 16; // the world's width
  const cap = CAP[kind];
  const high = COUNTER - TANK.top - 12; // the height of a full tank
  const yOf = (v) => COUNTER - 6 - (Math.max(0, Math.min(cap, v)) / cap) * high;
  const top = yOf(M.level);
  const mid = TANK.x + TANK.w / 2;
  const heads = HEADS[kind];
  // —— a serving being set: what is in the tank, cut in his parts ——
  const stock = !M.running && !run ? d.stock() : null;
  const parts = stock !== null ? M.his.d : 0;
  // —— his flag: the level he announces ——
  const flag =
    kind === 'rest'
      ? M.his.p / M.his.q
      : kind === 'litres'
        ? M.his.y / M.nums[4]
        : kind === 'calc'
          ? M.his.p / M.his.q
          : null;
  const mark = run && !run.live ? d.mark() : null; // the recipe's mark shows when the pitcher has been filled
  const [A, B] = G && kind !== 'calc' && M.nums.length ? fractionsOf(G, M.nums) : [null, null];
  const unit = kind === 'op' || kind === 'calc' ? `${NB}L` : kind === 'litres' ? `${NB}L` : '';

  const stepper = (name, { label, big } = {}) => (
    <span key={name} className={`mt-num${focus === name ? ' is-focus' : ''}`} data-jg-num={name}>
      {big ? (
        <button type="button" aria-label="moins dix" onClick={() => (d.focus(name), d.setHis(name, M.his[name] - big))}>
          −−
        </button>
      ) : null}
      <button type="button" aria-label="moins" onClick={() => (d.focus(name), d.setHis(name, M.his[name] - 1))}>
        −
      </button>
      <b onPointerDown={() => d.focus(name)}>
        <Tex>{String(M.his[name] ?? 0)}</Tex>
      </b>
      <button type="button" aria-label="plus" onClick={() => (d.focus(name), d.setHis(name, M.his[name] + 1))}>
        +
      </button>
      {big ? (
        <button type="button" aria-label="plus dix" onClick={() => (d.focus(name), d.setHis(name, M.his[name] + big))}>
          ++
        </button>
      ) : null}
      {label ? <i>{label}</i> : null}
    </span>
  );
  /** A choice among signs: one button each. */
  const choice = (name, options) => (
    <span className={`jg-choice${focus === name ? ' is-focus' : ''}`} data-jg-num={name}>
      {options.map(([value, sign, label]) => (
        <button
          key={value}
          type="button"
          aria-label={label}
          aria-pressed={M.his[name] === value}
          className={M.his[name] === value ? 'is-on' : ''}
          data-jg-pick={value}
          onClick={() => (d.focus(name), d.setHis(name, value))}
        >
          {sign}
        </button>
      ))}
    </span>
  );
  /** The recipe's written line: its fractions, its brackets, and its two signs — the handles of the order. */
  const recipeLine = () => {
    let k = 0;
    return tokensOf(M.nums).map((t, i) => {
      if (Array.isArray(t)) return <Tex key={i}>{fracT(t)}</Tex>;
      if (t === '(' || t === ')')
        return (
          <span key={i} className="jg-paren">
            {t}
          </span>
        );
      k += 1;
      const n = k;
      const on = M.his.first === n;
      const at = focus === 'first' && M.cursor === n;
      return (
        <button
          key={i}
          type="button"
          className={`jg-sign${on ? ' is-on' : ''}${at ? ' is-cursor' : ''}`}
          aria-label={`je fais d’abord ${['l’addition', 'la soustraction', 'la multiplication', 'la division'][SIGNS.indexOf(t)]}`}
          aria-pressed={on}
          data-jg-sign={n}
          disabled={M.running}
          onClick={() => d.chooseSign(n)}
        >
          {t}
        </button>
      );
    });
  };
  const line = kind === 'calc' && M.nums.length && M.his.first ? lineBy(M.nums, M.his.first) : null;

  return (
    <div
      ref={root}
      className={`mt-root jg-root${M.running ? ' is-running' : ''}${run && !run.live ? (run.ok ? ' is-ok' : ' is-off') : ''}`}
      data-jg-goal={G?.kind ?? ''}
    >
      <div className="mt-canvas" style={{ width: W, height: H, transform: `scale(${scale})` }}>
        <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} className="mt-svg" aria-hidden="true">
          <defs>
            <pattern id="jg-hatch" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <rect width="10" height="10" className="jg-hatch__back" />
              <path d="M0 0 V10" className="jg-hatch__line" />
            </pattern>
          </defs>
          <rect width={W} height={H} className="jg-wall" />
          <rect y={FLOOR} width={W} height={H - FLOOR} className="jg-floor" />
          {/* the stand: its awning across the top, its counter along the whole bar */}
          <path
            d={`M228 6 H${WW - 8} V30 ${Array.from({ length: Math.floor((WW - 236) / 44) }, () => `q-11 16 -22 0 q-11 16 -22 0`).join(' ')} Z`}
            className="jg-awning"
          />
          <rect x="228" y={COUNTER} width={WW - 236} height={FLOOR - COUNTER} rx="6" className="jg-counter" />
          <rect x="220" y={COUNTER - 8} width={WW - 220} height="12" rx="6" className="jg-counter__top" />
          <path d={`M0 ${FLOOR} H${W}`} className="jg-skirting" />
          <g style={{ opacity: M.fade }} className="mt-fade">
            {/* the tank: the juice, then the glass over it */}
            <g data-jg-tank data-jg-level={M.label ?? ''}>
              <rect x={TANK.x} y={top} width={TANK.w} height={COUNTER - 6 - top} className="jg-juice" />
              {stock !== null && parts > 0
                ? Array.from({ length: parts }, (_, i) => {
                    const y0 = yOf(stock);
                    const each = (COUNTER - 6 - y0) / parts;
                    return (
                      <g key={i}>
                        {i < M.his.n ? (
                          <rect x={TANK.x} y={y0 + i * each} width={TANK.w} height={each} fill="url(#jg-hatch)" />
                        ) : null}
                        {i > 0 ? (
                          <path d={`M${TANK.x} ${y0 + i * each} H${TANK.x + TANK.w}`} className="jg-cut" />
                        ) : null}
                      </g>
                    );
                  })
                : null}
              <rect x={TANK.x} y={TANK.top} width={TANK.w} height={COUNTER - TANK.top} rx="10" className="jg-glass" />
              <rect x={TANK.x - 10} y={TANK.top - 12} width={TANK.w + 20} height="14" rx="7" className="jg-lid" />
              <path d={`M${mid - 10} ${COUNTER - 2} h20 v14 h-20 Z`} className="jg-tap" />
              {/* the graduations of the glass: each unit, and its halves — the tank of the servings only says full and
                  empty: a level he must announce is not read off the glass */}
              {Array.from({ length: cap * 2 + 1 }, (_, i) => i)
                .filter((i) => cap > 1 || i % 2 === 0)
                .map((i) => (
                  <path key={i} d={`M${TANK.x} ${yOf(i / 2)} h${i % 2 ? 10 : 18}`} className="jg-grad" />
                ))}
              {Array.from({ length: cap + 1 }, (_, i) => (
                <text key={i} x={TANK.x - 8} y={yOf(i) + 5} textAnchor="end" className="jg-grad__text">
                  {kind === 'litres'
                    ? `${i * (M.nums[4] ?? 1)}${NB}L`
                    : cap === 1
                      ? i
                        ? 'plein'
                        : 'vide'
                      : `${i}${NB}L`}
                </text>
              ))}
            </g>
            {/* the recipe's mark, across the pitcher */}
            {mark !== null ? (
              <g data-jg-mark>
                <path d={`M${TANK.x - 6} ${yOf(mark)} H${TANK.x + TANK.w + 6}`} className="jg-mark" />
                <text x={TANK.x + TANK.w / 2} y={yOf(mark) - 6} textAnchor="middle" className="jg-mark__text">
                  la recette
                </text>
              </g>
            ) : null}
            {/* his flag, on the right edge */}
            {flag !== null && Number.isFinite(flag) ? (
              <g data-jg-flag={kind === 'litres' ? M.his.y : `${M.his.p}/${M.his.q}`}>
                <path
                  d={`M${TANK.x + TANK.w + 4} ${yOf(flag)} l16 -9 v18 Z`}
                  className={`jg-flag${flag > cap ? ' is-over' : ''}`}
                />
                <text x={TANK.x + TANK.w + 26} y={yOf(flag) + 5} className="jg-flag__text">
                  ton repère
                </text>
              </g>
            ) : null}
            {/* the glasses a division fills */}
            {Array.from({ length: kind === 'op' ? GLASSES : 0 }, (_, i) => (
              <g key={i} transform={`translate(${TANK.x + TANK.w + 150 + i * 36} ${COUNTER - 8})`}>
                {i < M.glasses ? <path d="M-11 -34 h22 l-3 30 h-16 Z" className="jg-juice" /> : null}
                <path d="M-13 -40 h26 l-4 40 h-18 Z" className={`jg-cup${i < M.glasses ? ' is-full' : ''}`} />
              </g>
            ))}
          </g>
          <g key={M.pull} className={M.pull ? 'mt-zero is-pulling' : 'mt-zero'}>
            <ZeroRider post mount="foot" x={112} y={FLOOR} scale={1.5} />
          </g>
          <KidFigure
            cx={WW + 246}
            top={FLOOR - 172}
            foot={FLOOR}
            skin="brown"
            hair="black"
            hairStyle="curly"
            outfit="orange"
            mood={M.met ? 'proud' : 'happy'}
            data-jg-host=""
          />
          {M.gems.map((g) => (
            <text key={g.id} x={mid} y={TANK.top + 60 - (1.4 - g.t) * 40} textAnchor="middle" className="mt-gem">
              ★
            </text>
          ))}
        </svg>

        {/* —— what the level is worth, beside the juice —— */}
        {M.label !== null && M.fade ? (
          <div className="jg-level" style={{ left: mid, top: Math.min(COUNTER - 44, Math.max(TANK.top + 4, top + 6)) }}>
            <Tex>{M.label}</Tex>
            {unit && kind !== 'litres' && !(kind === 'op' && run?.o === 3) ? (
              <i>{unit}</i>
            ) : kind === 'litres' ? (
              <i>{unit}</i>
            ) : null}
          </div>
        ) : null}

        {/* —— THE TICKET: the numbers of the question —— */}
        <div
          className="jg-ticket"
          style={{ left: TANK.x + TANK.w + 120, top: 46, opacity: M.fade }}
          data-jg-ticket={kind}
        >
          {kind === 'calc' ? (
            <>
              <small>la recette, en litres — touche le signe que tu fais d’abord</small>
              <b
                className="jg-recipe"
                data-jg-expr={
                  M.nums.length
                    ? tokensOf(M.nums)
                        .map((t) => (Array.isArray(t) ? fracS(t) : t))
                        .join(' ')
                    : ''
                }
              >
                {M.nums.length ? recipeLine() : null}
              </b>
              {line ? (
                <p className="jg-line" data-jg-line={line.map((t) => (Array.isArray(t) ? fracS(t) : t)).join(' ')}>
                  <small>ton ordre donne</small>
                  <Tex>{exprT(line)}</Tex>
                </p>
              ) : (
                <p className="jg-line is-empty">
                  <small>{focus === 'first' ? '← → un signe · Entrée ou ↑ le choisit' : 'aucun signe choisi'}</small>
                </p>
              )}
              {line && focus === 'first' ? (
                <small className="jg-keys">← → un signe · Entrée ou ↑ le choisit</small>
              ) : null}
            </>
          ) : (
            <>
              <small>{kind === 'op' ? 'la commande' : 'les deux services'}</small>
              <b
                data-jg-a={A ? fracS(A) : ''}
                data-jg-b={B ? fracS(B) : ''}
                data-jg-q={kind === 'litres' ? M.nums[4] : ''}
              >
                {A ? <Tex>{fracT(A)}</Tex> : null}
                <em>{kind === 'op' ? 'et' : 'puis'}</em>
                {B ? <Tex>{fracT(B)}</Tex> : null}
                {kind !== 'op' ? <em>du reste</em> : null}
              </b>
              {kind === 'litres' ? <small>{`cuve de ${M.nums[4]}${NB}L`}</small> : null}
            </>
          )}
        </div>

        {/* —— THE TABLE of his tries —— */}
        <div className="mt-table jg-table" style={{ left: WW + 16, top: 6, width: PANEL - 8 }} data-jg-table>
          <div className="mt-table__head">
            {heads.map((t, i) => (
              <span key={t} className={i === heads.length - 1 ? 'mt-tint--blue' : undefined}>
                {t}
              </span>
            ))}
          </div>
          {M.rows.length ? (
            M.rows.map((r) => (
              <div key={r.id} className="mt-table__row" data-jg-row={r.id}>
                {r.cells.map((c, i) => (
                  <span key={i}>
                    <Tex>{String(c)}</Tex>
                  </span>
                ))}
              </div>
            ))
          ) : (
            <div className="mt-table__empty">Tes essais s’écriront ici.</div>
          )}
        </div>

        {/* —— his handles, on a bar at the bottom of the world —— */}
        {G && !M.done ? (
          <div className="mt-bar" style={{ left: WW / 2, top: 426 }} data-jg-bar={kind}>
            {kind === 'op' ? (
              <>
                <span className="mt-bar__say">L’opération qui raconte la commande</span>
                {choice(
                  'op',
                  SIGNS.map((s, i) => [i, s, ['plus', 'moins', 'fois', 'divisé par'][i]]),
                )}
              </>
            ) : kind === 'serve' ? (
              <>
                <span className="mt-bar__say">{M.step === 0 ? 'Je coupe la cuve en' : 'Je coupe CE QUI RESTE en'}</span>
                {stepper('d', { label: 'parts' })}
                <span className="mt-bar__say">et j’en sers</span>
                {stepper('n')}
              </>
            ) : kind === 'rest' ? (
              <>
                <span className="mt-bar__say">Il restera</span>
                <span className="jg-frac">
                  {stepper('p')}
                  {stepper('q')}
                </span>
                <span className="mt-bar__say">de la cuve</span>
              </>
            ) : kind === 'litres' ? (
              <>
                <span className="mt-bar__say">Il restera</span>
                {stepper('y', { label: 'L', big: 10 })}
              </>
            ) : (
              <>
                <span className="mt-bar__say">La recette donne</span>
                <span className="jg-frac">
                  {stepper('p')}
                  {stepper('q')}
                </span>
                <span className="mt-bar__say">L</span>
              </>
            )}
          </div>
        ) : null}
        {M.ask ? (
          <div className="mt-ask" style={{ left: 8, top: 8, width: 204 }} data-jg-ask>
            <small>{spec.host}</small>
            <MathText>{M.ask}</MathText>
          </div>
        ) : null}
      </div>
    </div>
  );
}
