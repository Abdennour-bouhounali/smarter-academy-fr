/**
 * THE SCENE KIND `rhythm` — ITS DRAWING (picture B of `docs/reports/mockups/l-atelier-dans-le-monde-propositions.html`,
 * « Le fantôme »). The place is its REAL place (`Settings.jsx`: a street with its bus shelter, a coast with two
 * lighthouses, a platform, a workshop table, a park gate), pale; the RHYTHMS live on it (buses that stop at each stop, a
 * door, a passenger; beams sweeping the sea; a tram; keepers with their lanterns); ONE clock line under them, Zéro on his
 * scooter along it holding HIS FLAG where the student puts it (dragged, ◂ ▸, keys, digits). The person who asks stands
 * in the place and speaks from there; the place's clock (on its pole, a stopwatch, a calendar, a tape) shows the time.
 * « Lancer »: Zéro pulls, time runs, every passage ticks on its line's own note (two at once: a chord); at his flag time
 * HOLDS — the place dims, a column of light stands on the flag and the PALE GHOSTS of his announcement (every actor at a
 * stop, together, at his flag) stand there in violet while the real ones are where they really are; a beat; the ghosts
 * fade. Together: halos and a star.
 * The share (`share`): two ribbons on the workshop table over a tape measure, scissors cutting every d.
 * The instruments (`spec.instruments`: lists, bricks, words) are drawn in the frame's dock (a portal into `.tw-dock`).
 * The scene uses WHATEVER WIDTH its element has: height 478 scene units, width `W` = the element's width at that scale.
 */
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import KidFigure from '../../../components/KidFigure';
import MathText from '../../../components/MathText';
import { powersOf, powTex } from '../../../lessonlab/workbench/primeAtelier';
import { director } from './director';
import { atStop, DWELL, labelOf, lengthOf, posOf, shareAt, tickOf, tickStep, tx } from './rhythm';
import { Actor, Backdrop, LaneBed, PlaceClock, Stop, Zero } from './Settings';

const Tex = ({ children }) => <MathText>{`$${children}$`}</MathText>;
const H = 478;
const X0 = 200;
const LINE = 396;
const TOP = 176;
const BOT = 348;
/** The top of the flags' cloth: under the person's words, above the lanes. */
const FY = 134;
const NB = ' ';
const CLS = ['a', 'b', 'c'];
/** Where the person who asks stands, in each place. */
const PERSON = { street: 122, coast: 156, station: 122, workshop: 110, park: 97 };

/** The lanes' bands: 2 or 3 between TOP and BOT. */
function lanesOf(n) {
  const gap = n === 3 ? 8 : 14;
  const h = (BOT - TOP - gap * (n - 1)) / n;
  return Array.from({ length: n }, (_, i) => ({ top: TOP + i * (h + gap), h, mid: TOP + i * (h + gap) + h / 2 }));
}

export default function RhythmScene({ spec, ctx, bridge }) {
  const [, setTick] = useState(0);
  const D = useRef(null);
  if (!D.current) D.current = director(spec, ctx, () => setTick((t) => (t + 1) % 1e9));
  const d = D.current;
  const M = d.M;
  const root = useRef(null);
  const [dock, setDock] = useState(null);
  // the scene's own size: height 478 units, as wide as its element (never assumed 1080)
  const [box, setBox] = useState({ W: 1080, k: 1 });
  useLayoutEffect(() => {
    const el = root.current;
    const measure = () => {
      const w = el.offsetWidth;
      const h = el.offsetHeight;
      if (!w || !h) return;
      const k = h / H;
      setBox((b) => {
        const W = Math.max(900, Math.round(w / k));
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
    setDock(root.current?.closest('.tw-stage')?.querySelector('.tw-dock') ?? null);
    return () => d.stop();
    // the director lives as long as the scene
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const { W, k: scale } = box;
  const X1 = W - 48;
  const G = M.goal;
  const share = G?.kind === 'share';
  const setGoal = G?.kind === 'set';
  const axis = spec.axis;
  const setting = spec.setting ?? 'street';
  const span = M.span;
  const X = (t) => X0 + (Math.max(0, Math.min(span, t)) / span) * (X1 - X0);
  const ps = share ? M.nums : d.periods();
  const L = lanesOf(share ? 2 : spec.lanes.length);
  const focus = d.handles()[M.handle] ?? null;
  const showAll = G?.stops === 'all' || setGoal;
  const ghost = M.ghost;
  const T = ghost?.T ?? null;
  const unit = spec.unit ?? 'cm';
  const looks = spec.lanes.map((l) => l.look ?? 'bus');

  // —— the pointer: a scene-space x, a flag that follows it ——
  const toT = (e) => {
    const r = root.current.getBoundingClientRect();
    const x = ((e.clientX - r.left) * W) / r.width;
    return ((x - X0) / (X1 - X0)) * span;
  };
  const drag = (e, set) => {
    if (M.running) return;
    e.preventDefault();
    set(toT(e));
    const move = (ev) => set(toT(ev));
    const up = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
      ctx.sound('pencil');
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
  };
  const flagDrag = (i) => (e) => {
    d.focus(share || G?.kind !== 'all' ? 'flag' : `flag${i}`);
    drag(e, (t) => d.setFlag(i, t));
  };
  const periodDrag = (e) => drag(e, (t) => d.setPeriod(t));

  const ticks = (() => {
    const k = tickStep(span, Math.max(8, Math.round((X1 - X0) / 110)));
    // a day axis is graduated on round DAY numbers (day 1, 10, 20 … = t 0, 9, 19 …)
    if (axis.kind === 'day' && !share)
      return [0, ...Array.from({ length: Math.floor((span + 1) / k) }, (_, i) => (i + 1) * k - 1)];
    return Array.from({ length: Math.floor(span / k) + 1 }, (_, i) => i * k);
  })();

  // —— an actor of lane i at time t ——
  const actorAt = (i, t) => {
    const p = ps[i];
    const kk = Math.floor(t / p + 1e-9);
    return { x: X(posOf(p, t)), f: t / p - kk, k: kk };
  };
  const actor = (i, t, { ghostly = false, key, y } = {}) => {
    const a = actorAt(i, t);
    const x = ghostly ? X(t) : a.x;
    const moving = !ghostly && M.running && a.f > DWELL;
    return (
      <g
        key={key ?? `v${i}`}
        className={`rh-car is-${CLS[i]}${ghostly ? ' is-ghost' : ''}${moving ? ' is-moving' : ''}`}
        transform={`translate(${x.toFixed(1)} ${(y ?? L[i].mid).toFixed(1)})`}
        data-rh-car={ghostly ? `ghost${i}` : i}
      >
        <Actor
          look={looks[i]}
          f={ghostly ? 0 : a.f}
          k={ghostly ? 1 : a.k}
          x={x}
          moving={moving}
          dwell={DWELL}
          small={L[i].h < 60}
        />
      </g>
    );
  };

  // —— the lighthouses: a tower per lane on the rocks, its beam on its spot of light ——
  // each lighthouse flashes at each of its periods (its spot dwells on a stop); all at once = the whole sea lit
  const coast = setting === 'coast' && !share;
  const flashes = coast ? ps.map((p, i) => actorAt(i, M.t).k > 0 && actorAt(i, M.t).f <= DWELL) : [];
  const seaLit = coast && M.t > 0 && flashes.length > 1 && flashes.every(Boolean);
  const towers = () =>
    coast
      ? ps.map((p, i) => {
          const tx0 = 34 + i * 58;
          const a = actorAt(i, M.t);
          const flash = flashes[i];
          // a WIDE cone from the lamp to its spot on the sea; before the launch it sweeps the sea slowly
          const hw = flash ? 64 : 34;
          return (
            <g key={`t${i}`} className={`rh-tower is-${CLS[i]}${flash ? ' is-flash' : ''}`}>
              <g
                className={`rh-cone${M.running || M.t > 0 ? '' : ' is-idle'}`}
                style={{ transformOrigin: `${tx0}px 61px`, animationDelay: `${-i * 2.6}s` }}
              >
                <path d={`M${tx0} 61 L${a.x} ${L[i].mid - hw} L${a.x} ${L[i].mid + hw} Z`} className="rh-beam-ray" />
              </g>
              {/* the tower, 1.6 times its sketch, standing on its rock */}
              <g transform={`translate(${tx0} 168) scale(1.6) translate(${-tx0} -168)`}>
                <path
                  d={`M${tx0 - 10} 168 L${tx0 - 6} 108 H${tx0 + 6} L${tx0 + 10} 168 Z`}
                  className="rh-tower__body"
                />
                <path d={`M${tx0 - 8} 136 H${tx0 + 8} M${tx0 - 9} 152 H${tx0 + 9}`} className="rh-tower__band" />
                <rect x={tx0 - 8} y="94" width="16" height="14" rx="3" className="rh-tower__lamp" />
              </g>
            </g>
          );
        })
      : null;

  // —— the ghost moment: the light, the threads, the doubles ——
  const ghostLayer = () => {
    if (!ghost || share) return null;
    return (
      <g
        className={`rh-ghostly${ghost.together ? ' is-together' : ''}${ghost.quick ? ' is-quick' : ''}`}
        key={ghost.id}
        data-rh-ghost={ghost.together ? 'together' : 'apart'}
      >
        {!ghost.quick ? <rect x="0" y={FY - 8} width={W} height={LINE - FY + 30} className="rh-veil" /> : null}
        <rect x={X(T) - 26} y={FY - 6} width="52" height={LINE - FY + 14} rx="26" className="rh-beam" />
        {ps.map((p, i) => {
          if (atStop(p, T)) return <circle key={i} cx={X(T)} cy={L[i].mid} r="34" className="rh-halo" />;
          // the double stands at the kerb, by the stop, ABOVE the real one: both are seen, never one over the other
          const off = Math.max(20, L[i].h / 2 - 2);
          const rx = actorAt(i, T).x;
          return (
            <g key={i} className="rh-ghost">
              <path
                d={`M${X(T)} ${L[i].mid - off + 18} Q${(X(T) + rx) / 2} ${L[i].mid + 30} ${rx} ${L[i].mid + 16}`}
                className="rh-thread"
              />
              {actor(i, T, { ghostly: true, key: `g${i}`, y: L[i].mid - off })}
            </g>
          );
        })}
        {!ghost.together && !ghost.quick ? (
          <text
            x={X(T) + (X(T) > X1 - 140 ? -34 : 34)}
            y={FY + 52}
            textAnchor={X(T) > X1 - 140 ? 'end' : 'start'}
            className="rh-ghost-label"
          >
            ton annonce
          </text>
        ) : null}
      </g>
    );
  };

  // —— the share: two ribbons on the table, their rolls, the cuts, the rests ——
  const ribbons = () =>
    M.nums.map((Lr, i) => {
      const s = shareAt(M.nums, M.flags[0]);
      const rest = i ? s.rb : s.ra;
      const cuts = M.passed[i] ?? [];
      const end = X(Lr);
      const y = L[i].mid;
      return (
        <g key={i} className={`rh-ribbon is-${CLS[i]}`} data-rh-ribbon={Lr}>
          <g className="rh-ribbon__roll" transform={`translate(${X0 - 26} ${y})`}>
            <circle r="22" />
            <circle r="8" className="rh-ribbon__core" />
          </g>
          <rect x={X0} y={y - 18} width={end - X0} height="36" rx="4" className="rh-ribbon__band" />
          {cuts.map((c) => (
            <path key={c} d={`M${X(c)} ${y - 24}v48`} className={`rh-cut${M.lit[i] === c ? ' is-lit' : ''}`} />
          ))}
          {ghost && rest ? (
            <>
              <rect x={X(Lr - rest)} y={y - 18} width={end - X(Lr - rest)} height="36" className="rh-rest" />
              <text x={(X(Lr - rest) + end) / 2} y={y + 40} textAnchor="middle" className="rh-rest__n">
                {`reste ${rest}${NB}${unit}`}
              </text>
            </>
          ) : null}
          {ghost && !rest ? <circle cx={end} cy={y} r="30" className="rh-halo" /> : null}
          {/* its length at its END, just past it on the table — clear of the scissors and of the halo */}
          <text
            x={end + 110 < W ? end + 36 : end - 10}
            y={y + 6}
            textAnchor={end + 110 < W ? 'start' : 'end'}
            className="rh-ribbon__n"
          >
            {`${Lr}${NB}${unit}`}
          </text>
        </g>
      );
    });

  const flagLabel = (t) => (share ? `${t}${NB}${unit}` : labelOf(axis, t));
  const scissorsX = share ? X(Math.min(M.t, Math.max(...M.nums))) : 0;
  const snipOpen = share && M.running ? 10 + 12 * Math.abs(Math.sin(M.t)) : 16;

  // —— the instruments, in the frame's dock ——
  const held = spec.instruments ?? [];
  const lists = held.includes('lists') && !share;
  const bricks = held.includes('bricks');
  const words = held.includes('words');
  const common = (s) => M.passed.length > 1 && M.passed.every((l) => l.includes(s));
  const strip = d.stripWords();
  const instruments = (
    <>
      {lists ? (
        <section className="tw-inst rh-inst rh-lists" data-rh-inst="lists" aria-label="Les listes">
          <h4>Les listes</h4>
          {ps.map((p, i) => (
            <div key={i} className={`rh-list is-${CLS[i]}`} data-rh-list={i}>
              <b>
                <Tex>{`${tx(p)}`}</Tex>
              </b>
              <span className="rh-list__row">
                {(M.passed[i] ?? []).slice(-7).map((s) => (
                  <i key={s} className={common(s) ? 'is-common' : ''}>
                    {s}
                  </i>
                ))}
                {(M.passed[i] ?? []).length ? <em>…</em> : <small>lance{NB}: la liste s’écrit</small>}
              </span>
            </div>
          ))}
        </section>
      ) : null}
      {bricks ? (
        <section className="tw-inst rh-inst rh-bricks" data-rh-inst="bricks" aria-label="Les briques">
          <h4>Les briques</h4>
          {ps.map((p, i) => (
            <div key={i} className={`rh-brickrow is-${CLS[i]}`} data-rh-bricks={p}>
              <span className="rh-brickrow__n">
                <Tex>{`${tx(p)} = ${powTex(powersOf(p))}`}</Tex>
              </span>
              <span className="rh-brickrow__b">
                {powersOf(p).flatMap(({ p: q, e }) =>
                  Array.from({ length: e }, (_, j) => (
                    <i key={`${q}${j}`} className={`rh-brick rh-brick--${q > 7 ? 'big' : q}`}>
                      {q}
                    </i>
                  )),
                )}
              </span>
            </div>
          ))}
        </section>
      ) : null}
      {words ? (
        <section className="tw-inst rh-inst rh-words" data-rh-inst="words" aria-label="Les mots">
          <h4>Les mots</h4>
          {strip.length ? (
            strip.map((l) => (
              <p key={l} data-rh-words>
                <MathText>{l}</MathText>
              </p>
            ))
          ) : (
            <p className="tw-inst__empty">Après un lancer, les mots s’écrivent ici.</p>
          )}
        </section>
      ) : null}
    </>
  );

  // —— Zéro holds the flag in focus (the gold flag of a `set` goal: he waits beside it) ——
  const zeroFlag = setGoal ? d.target() : (M.flags[Math.min(M.handle, M.flags.length - 1)] ?? M.flags[0] ?? 0);
  const who = spec.who ?? {};
  const px = PERSON[setting] ?? 122;
  const askLeft = Math.max(8, px - 46);
  return (
    <div
      className={`rh-root rh-root--${setting}${M.running ? ' is-running' : ''}${M.jump ? ' is-jump' : ''}${ghost && !ghost.quick ? ' is-ghost' : ''}`}
      ref={root}
      data-rh-goal={G?.kind ?? ''}
      data-rh-running={M.running ? 1 : 0}
      data-lab-tool="tunable-rhythm"
      data-lab-stage={M.running ? 'run' : 'idle'}
    >
      <div className="rh-canvas" style={{ width: W, height: H, transform: `scale(${scale})` }}>
        <svg className="rh-svg" viewBox={`0 0 ${W} ${H}`} width={W} height={H} aria-hidden="true">
          <Backdrop
            setting={share ? 'workshop' : setting}
            W={W}
            top={TOP}
            line={LINE}
            lit={flashes.some(Boolean) && M.t > 0}
          />
          {seaLit ? <rect x="0" y={TOP - 64} width={W} height={LINE + 82 - TOP + 64} className="rh-sea-flash" /> : null}
          {towers()}
          {/* the lanes */}
          {(share ? [] : spec.lanes).map((_, i) => (
            <g key={i} className={`rh-lane is-${CLS[i]}`}>
              <LaneBed setting={setting} x0={X0} x1={X1} L={L[i]} />
            </g>
          ))}
          {/* the stops: all of them (a goal to watch, or the period he sets), else only those the runs passed */}
          {!share
            ? ps.map((p, i) =>
                d.stopsOf(p, span).map((s) => {
                  const passed = M.passed[i]?.includes(s) && s <= M.t + 1e-6;
                  if (!showAll && !passed) return null;
                  return (
                    <g key={`${i}:${s}`} className={`is-${CLS[i]}`} data-rh-stop={`${i}:${s}`}>
                      <Stop setting={setting} x={X(s)} L={L[i]} passed={passed} lit={M.lit[i] === s && M.running} />
                    </g>
                  );
                }),
              )
            : null}
          {share ? ribbons() : null}
          {/* the clock line — on the workshop table, a tape measure */}
          {share ? <rect x={X0 - 10} y={LINE - 9} width={X1 - X0 + 20} height="18" rx="3" className="rh-tape" /> : null}
          <path d={`M${X0 - 14} ${LINE}H${X1 + 14}`} className="rh-line" />
          {ticks.map((t) => (
            <g key={t}>
              <path d={`M${X(t)} ${LINE - 6}v12`} className="rh-line__tick" />
              <text x={X(t)} y={LINE + 26} textAnchor="middle" className="rh-line__n">
                {share ? t : tickOf(axis, t)}
              </text>
            </g>
          ))}
          {M.t > 0 ? <path d={`M${X0} ${LINE}H${X(M.t)}`} className="rh-line__run" /> : null}
          {ghostLayer()}
          {/* the actors (or the scissors) */}
          {!share
            ? ps.map((_, i) => (
                <g key={i} opacity={M.fade} className="rh-fade">
                  {actor(i, M.t)}
                </g>
              ))
            : null}
          {share && M.running ? (
            <g transform={`translate(${scissorsX} ${(L[0].mid + L[1].mid) / 2})`} className="rh-scissors">
              <path d={`M0 0 L${-snipOpen} -54 M0 0 L${snipOpen} -54`} className="rh-scissors__blade" />
              <circle cx="-8" cy="14" r="8" />
              <circle cx="8" cy="14" r="8" />
            </g>
          ) : null}
          {/* the world's gold flag (a `set` goal: the meeting the place asks for) */}
          {setGoal ? (
            <g className="rh-flag rh-flag--world" data-rh-target={d.target()}>
              <path d={`M${X(d.target())} ${FY}V${LINE}`} className="rh-flag__pole" />
              <path d={`M${X(d.target())} ${FY}h118l-14 16 14 16H${X(d.target())}z`} className="rh-flag__cloth" />
              <text x={X(d.target()) + 52} y={FY + 22} textAnchor="middle" className="rh-flag__n">
                {labelOf(axis, d.target())}
              </text>
            </g>
          ) : null}
          {/* HIS flags */}
          {!setGoal
            ? M.flags.map((f, i) => {
                const hot = focus === (G?.kind === 'all' ? `flag${i}` : 'flag');
                const right = X(f) > X1 - 130;
                const w = 112;
                const cx = right ? X(f) - w : X(f);
                return (
                  <g
                    key={i}
                    className={`rh-flag${hot ? ' is-hot' : ''}${M.met && T === f ? ' is-met' : ''}`}
                    onPointerDown={flagDrag(i)}
                    data-lab-drag
                    data-rh-flag={i}
                  >
                    <rect x={X(f) - 18} y={FY - 6} width="36" height={LINE - FY + 16} fill="transparent" />
                    <path d={`M${X(f)} ${FY}V${LINE}`} className="rh-flag__pole" />
                    <path
                      d={
                        right
                          ? `M${X(f)} ${FY}h${-w}l14 16 -14 16H${X(f)}z`
                          : `M${X(f)} ${FY}h${w}l-14 16 14 16H${X(f)}z`
                      }
                      className="rh-flag__cloth"
                    />
                    <text x={cx + w / 2 + (right ? 6 : -6)} y={FY + 22} textAnchor="middle" className="rh-flag__n">
                      {flagLabel(f)}
                    </text>
                    <path d={`M${X(f)} ${LINE - 9}l9 9-9 9-9-9z`} className="rh-flag__foot" />
                  </g>
                );
              })
            : null}
          {/* Zéro, on his scooter along the clock line, holding the flag */}
          <Zero x={X(zeroFlag)} y={LINE - 6} pull={M.pull ?? 0} plant={zeroFlag} running={M.running} />
          {/* the place's own clock */}
          <PlaceClock axis={axis} t={M.t} share={share} unit={unit} x={W - 74} y={share ? 26 : 10} label={spec.clock} />
          {/* the person who asks, in the place */}
          <KidFigure
            cx={px}
            top={88}
            foot={168}
            skin={who.skin ?? 'wheat'}
            hair={who.hair ?? 'brown'}
            outfit={who.outfit ?? 'teal'}
            hairStyle={who.style ?? 'short'}
            mood={M.met ? 'happy' : 'neutral'}
          />
        </svg>

        {/* the lanes' signs: their names and their periods (◂ ▸ on the lane he sets) */}
        {(share ? M.nums : spec.lanes).map((lane, i) => (
          <div
            key={i}
            className={`rh-sign is-${CLS[i]}${setGoal && i === 0 ? ' is-his' : ''}${setGoal && i === 0 && focus === 'period' ? ' is-hot' : ''}`}
            style={{ top: L[i].mid - 24 }}
            data-rh-sign={i}
          >
            {share ? (
              <>
                <b>{`Ruban ${i + 1}`}</b>
                <small>{`${lane}${NB}${unit}`}</small>
              </>
            ) : (
              <>
                <b>{lane.name.charAt(0).toUpperCase() + lane.name.slice(1)}</b>
                {setGoal && i === 0 ? (
                  <span className="rh-sign__set">
                    <button
                      type="button"
                      onClick={() => d.setPeriod(M.period - 1)}
                      data-rh-period="-"
                      aria-label="Moins"
                    >
                      ◂
                    </button>
                    <output data-lab-value="period">{`${M.period}`}</output>
                    <button
                      type="button"
                      onClick={() => d.setPeriod(M.period + 1)}
                      data-rh-period="+"
                      aria-label="Plus"
                    >
                      ▸
                    </button>
                  </span>
                ) : (
                  <small>{(lane.every ?? 'toutes les {n}').replace('{n}', lengthOf(axis, ps[i]))}</small>
                )}
              </>
            )}
          </div>
        ))}
        {/* a `set` goal: the first stop of his lane is a handle too */}
        {setGoal ? (
          <button
            type="button"
            className={`rh-grip${focus === 'period' ? ' is-hot' : ''}`}
            style={{ left: X(M.period) - 17, top: L[0].top - 12 }}
            onPointerDown={(e) => {
              d.focus('period');
              periodDrag(e);
            }}
            aria-label="Le premier arrêt de ta ligne"
            data-lab-drag
            data-rh-grip
          >
            ⇔
          </button>
        ) : null}

        {/* what the person asks, said from where she stands */}
        {M.ask ? (
          <div
            className="rh-ask"
            style={{ left: askLeft, maxWidth: Math.max(420, W - askLeft - 170), '--rh-tail': `${px - askLeft - 8}px` }}
            data-rh-ask
          >
            <b>{who.name ?? 'Inès'}</b>
            <MathText>{M.ask}</MathText>
          </div>
        ) : null}

        {/* his flag, by the buttons too */}
        {!setGoal ? (
          <div className="rh-panel" data-rh-panel>
            <small>
              {share ? `Ton drapeau${NB}: un morceau de` : G?.kind === 'all' ? 'Tes drapeaux' : 'Ton drapeau'}
            </small>
            {M.flags.map((f, i) => {
              const h = G?.kind === 'all' ? `flag${i}` : 'flag';
              return (
                <span key={i} className={`rh-panel__flag${focus === h ? ' is-hot' : ''}`} data-rh-flagctl={i}>
                  <button
                    type="button"
                    onClick={() => (d.focus(h), d.setFlag(i, f - 1))}
                    disabled={M.running}
                    data-rh-step={`${i}-`}
                    aria-label="Plus tôt"
                  >
                    ◂
                  </button>
                  <output data-lab-value={`flag${i}`} onClick={() => d.focus(h)}>
                    {flagLabel(f)}
                  </output>
                  <button
                    type="button"
                    onClick={() => (d.focus(h), d.setFlag(i, f + 1))}
                    disabled={M.running}
                    data-rh-step={`${i}+`}
                    aria-label="Plus tard"
                  >
                    ▸
                  </button>
                </span>
              );
            })}
          </div>
        ) : (
          <div className="rh-panel" data-rh-panel>
            <small>Le rendez-vous demandé</small>
            <span className="rh-panel__flag is-world">
              <output>{labelOf(axis, d.target())}</output>
            </span>
          </div>
        )}

        {M.gems.map((g) => (
          <span
            key={g.id}
            className="rh-gem"
            style={{ left: X(T ?? 0) - 12, top: FY - 10 - (1.4 - g.t) * 30, opacity: Math.min(1, g.t) }}
          >
            ★
          </span>
        ))}
      </div>
      {dock ? createPortal(instruments, dock) : null}
    </div>
  );
}
