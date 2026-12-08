/**
 * « L’ATELIER DES FRACTIONS » — the workbench's tool of its lesson (`tools.js`) (id `fraction-atelier`). A fraction of
 * a real situation of his week (or « À moi », his own numbers) and the divisions he makes of its two terms by the SAME
 * number. Five views of the same thing, all reading one path of divisions: « La bande » (a lit strip; a piece of k cells
 * he drags along a ruler is laid from 0; when k divides both terms the cells merge and the lit length stays), « Le
 * partage » (a disk, a pizza, the clock, a tablet… cut again, before and now), « Les facteurs » (the prime factors,
 * struck in pairs), « La droite » (every writing lands on the same point, and the other situations' flags beside it),
 * « L’escalier » (his path against the one step of the PGCD and the steps of the primes). The side panel says in words
 * what is on screen: the situation, the common divisors and the PGCD, the same quantity as a percentage and a decimal.
 * Nothing is asked, judged, counted or kept: `state` lives while the lab is open. The mathematics and the words:
 * `../fractionAtelier.js`. The hooks of a walk: the root carries the state (`data-lab-situation`, `data-lab-n`,
 * `data-lab-d`, `data-lab-n0`, `data-lab-d0`, `data-lab-k`, `data-lab-path`, `data-lab-pgcd`,
 * `data-lab-irreducible`, `data-lab-view`, `data-lab-look`, `data-lab-drag-state`), every control its own `data-lab-…`.
 */
import { useEffect, useRef, useState } from 'react';
import MathText from '../../../components/MathText';
import { gcd } from '../../../gameworld/kit/authoring/numbers';
import { Atelier, Chips, Go, Panel, Situations, Stepper, Tabs, Tex } from './labKit';
import { LOOK_NAMES, ROUND, Share } from './fractionPictures';
import {
  FREE_MAX,
  SITUATIONS,
  canDivide,
  cancelTex,
  chainTex,
  clampFree,
  clampK,
  commonChips,
  commonWords,
  currentOf,
  decimalOf,
  equalsOf,
  firstK,
  flagsOf,
  fracTex,
  kRange,
  nTex,
  pairsLeft,
  pathWords,
  percentOf,
  pgcdRoute,
  pgcdTex,
  pieceWords,
  piecesOf,
  primeRoute,
  sameAs,
  sayOf,
  situationOf,
  splitTex,
  stepLevel,
  tilesOf,
  writingsOf,
} from '../fractionAtelier';
import './fractionAtelier.css';

// the atelier opens ALIVE: the staircase 36/48, and a first division by 2 plays on its own
const START = { sit: 'free', n0: 36, d0: 48, path: [], k: 2, view: 'strip', look: null };
const VIEWS = [
  { id: 'strip', label: 'La bande' },
  { id: 'share', label: 'Le partage' },
  { id: 'factors', label: 'Les facteurs' },
  { id: 'line', label: 'La droite' },
  { id: 'stairs', label: 'L’escalier' },
];
const FLAGS = flagsOf();
const NB = '\u00a0';
const PRIME_TONE = { 2: 'p2', 3: 'p3', 5: 'p5', 7: 'p7' };
const toneOf = (p) => PRIME_TONE[p] ?? 'pX';

// ───────────────────────── « La bande » ─────────────────────────

/** One strip: `cells` cells, `lit` of them lit, scaled so that the lit LENGTH is the same for every writing. */
function Bar({ n, d, big, ghost, hook }) {
  const r = n / d;
  const whole = 1000 / Math.max(1, r);
  const cell = whole / d;
  const joints = cell >= 4 ? Array.from({ length: Math.ceil(Math.max(n, d)) - 1 }, (_, i) => (i + 1) * cell) : [];
  const ghostCell = ghost ? whole / ghost : 0;
  const ghosts =
    ghost && ghostCell >= 4
      ? Array.from({ length: Math.ceil(Math.max(1, r) * ghost) - 1 }, (_, i) => (i + 1) * ghostCell).filter(
          (x) => !joints.some((j) => Math.abs(j - x) < 0.5),
        )
      : [];
  return (
    <svg
      className={`fa-bar${big ? ' is-big' : ''}`}
      viewBox="0 0 1000 40"
      preserveAspectRatio="none"
      aria-hidden="true"
      data-lab-strip={hook}
      data-cells={d}
      data-lit={n}
    >
      <rect
        x="0"
        y="2"
        width={whole}
        height="36"
        fill="#f6f8fd"
        stroke="#3b6fd4"
        strokeWidth="2"
        vectorEffect="non-scaling-stroke"
      />
      <rect
        className="fa-strip-lit"
        x="0"
        y="6"
        width={Math.min(1000, whole * r)}
        height="28"
        fill={big ? '#f2b84b' : '#f7d48e'}
      />
      {joints.map((x) => (
        <line
          key={`${d}-${x}`}
          x1={x}
          x2={x}
          y1="2"
          y2="38"
          stroke="#16203d"
          strokeOpacity=".55"
          strokeWidth="1.5"
          vectorEffect="non-scaling-stroke"
        />
      ))}
      {ghosts.map((x) => (
        <line
          key={`g${ghost}-${x}`}
          className="fa-ghost"
          x1={x}
          x2={x}
          y1="2"
          y2="38"
          stroke="#e0763a"
          strokeWidth="2"
          vectorEffect="non-scaling-stroke"
        />
      ))}
    </svg>
  );
}

function StripView({ n0, d0, n, d, k, setK, drag, setDrag }) {
  const track = useRef(null);
  const last = useRef({ d, ghost: null });
  if (last.current.d !== d) last.current = { d, ghost: last.current.d };
  const ghost = last.current.ghost;
  const [lo, hi] = kRange(n, d);
  const pct = hi > lo ? ((k - lo) / (hi - lo)) * 100 : 50;
  const P = piecesOf(n, d, k);
  const r = n / d;
  const whole = 100 / Math.max(1, r);
  const cellPct = whole / d;
  const pieces = P.count <= 120 ? Array.from({ length: P.count }, (_, i) => i) : [];
  const kOf = (clientX) => {
    const b = track.current?.getBoundingClientRect();
    if (!b || !b.width) return k;
    return clampK(lo + ((clientX - b.left) / b.width) * (hi - lo), n, d);
  };
  const live = useRef(kOf);
  live.current = kOf;
  useEffect(() => {
    if (!drag) return undefined;
    const move = (e) => setK(live.current(e.clientX));
    const up = () => setDrag(false);
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
    return () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
    };
  }, [drag, setK, setDrag]);
  const down = (e) => {
    if (e.button > 0) return;
    e.preventDefault();
    setDrag(true);
    setK(kOf(e.clientX));
  };
  const key = (e) => {
    const step = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 }[e.key];
    if (!step) return;
    e.preventDefault();
    setK(clampK(k + step, n, d));
  };
  const mark = (cells) => {
    const at = (cells * cellPct * 100) / 100;
    return Math.min(100, at);
  };
  const end = (cells, rest) =>
    rest
      ? {
          cls: 'is-cut',
          left: mark(cells - rest),
          width: Math.min(100 - mark(cells - rest), k * cellPct),
        }
      : { cls: 'is-joint', left: mark(cells), width: 0 };
  const ends = [
    { id: 'lit', ...end(n, P.top.r) },
    { id: 'whole', ...end(d, P.bottom.r) },
  ];
  return (
    <div className="fa-strip" data-lab-verdict={P.verdict}>
      <div className="fa-row">
        <span className="fa-row__tag">
          morceau
          <b>
            <Tex>{nTex(k)}</Tex>
          </b>
        </span>
        <div className="fa-ruler" ref={track} onPointerDown={down}>
          <i className="fa-ruler__line" />
          <span className="fa-ruler__end" style={{ left: 0 }}>
            {lo}
          </span>
          <span className="fa-ruler__end" style={{ left: '100%' }}>
            {hi}
          </span>
          <button
            type="button"
            className={`fa-handle${drag ? ' is-held' : ''} is-${P.verdict}`}
            style={{ left: `${pct}%` }}
            onKeyDown={key}
            aria-label={`Longueur du morceau${NB}: ${k} cases`}
            data-lab-drag="piece"
          >
            <Tex>{nTex(k)}</Tex>
          </button>
        </div>
      </div>
      <div className="fa-row">
        <span className="fa-row__tag">
          au départ
          <b>
            <Tex>{fracTex(n0, d0)}</Tex>
          </b>
        </span>
        <div className="fa-bars">
          <Bar n={n0} d={d0} hook="start" />
          <i className="fa-litline" style={{ left: `${Math.min(100, whole * r)}%` }} />
        </div>
      </div>
      <div className="fa-row">
        <span className="fa-row__tag is-now">
          maintenant
          <b>
            <Tex>{fracTex(n, d)}</Tex>
          </b>
        </span>
        <div className="fa-bars">
          <Bar n={n} d={d} big ghost={ghost} hook="now" key={`${n}/${d}`} />
          <i className="fa-litline" style={{ left: `${Math.min(100, whole * r)}%` }} />
        </div>
      </div>
      <div className="fa-row">
        <span className="fa-row__tag">
          morceaux
          <b>
            <Tex>{nTex(P.count)}</Tex>
          </b>
        </span>
        <div className={`fa-pieces is-${P.verdict}`} data-lab-pieces={P.count}>
          {pieces.map((i) => (
            <i
              key={i}
              className={i % 2 ? 'is-odd' : ''}
              style={{ left: `${i * k * cellPct}%`, width: `${Math.min(k, Math.max(n, d) - i * k) * cellPct}%` }}
            />
          ))}
          {ends.map((e) => (
            <b
              key={e.id}
              className={`fa-end ${e.cls}`}
              style={{ left: `${e.left}%`, width: e.width ? `${e.width}%` : undefined }}
              data-lab-end={`${e.id}:${e.cls.slice(3)}`}
            />
          ))}
          {!pieces.length ? (
            <span className="fa-soft">{`${P.count} morceaux, trop fins pour les dessiner`}</span>
          ) : null}
        </div>
      </div>
      <div className="fa-strip__eq">
        <Tex>{splitTex(n, k, P.top)}</Tex>
        <Tex>{splitTex(d, k, P.bottom)}</Tex>
      </div>
      <p className="fa-strip__words">
        <MathText>{pieceWords(n, d, k)}</MathText>
      </p>
    </div>
  );
}

// ───────────────────────── « Les facteurs », « La droite », « L’escalier » ─────────────────────────

function FactorsView({ n0, d0, path, n, d, strike }) {
  const tiles = tilesOf(n0, d0, path);
  const free = pairsLeft(tiles);
  const route = primeRoute(n0, d0);
  const row = (side, list) =>
    list.length ? (
      list.map((t, i) => (
        <button
          key={`${side}${i}`}
          type="button"
          className={`fa-tile ${toneOf(t.p)}${t.struck ? ' is-struck' : ''}${!t.struck && free.includes(t.p) ? ' is-pair' : ''}`}
          disabled={t.struck || !free.includes(t.p)}
          onClick={() => strike(t.p)}
          data-lab-prime={`${side}:${t.p}:${i}`}
          aria-label={t.struck ? `${t.p}, barré` : `Barrer ${t.p} en haut et en bas`}
        >
          <Tex>{nTex(t.p)}</Tex>
        </button>
      ))
    ) : (
      <span className="fa-tile is-one">
        <Tex>1</Tex>
      </span>
    );
  return (
    <div className="fa-factors" data-lab-pairs={free.join(',') || 'none'}>
      <div className="fa-factors__frac">
        <span className="fa-factors__name">
          <Tex>{nTex(n0)}</Tex>
        </span>
        <div className="fa-factors__tiles">{row('top', tiles.top)}</div>
        <i className="fa-factors__bar" />
        <span className="fa-factors__name">
          <Tex>{nTex(d0)}</Tex>
        </span>
        <div className="fa-factors__tiles">{row('bottom', tiles.bottom)}</div>
      </div>
      <div className="fa-factors__tex" key={path.join('|')}>
        <Tex>{`${fracTex(n0, d0)} = ${cancelTex(n0, d0, path)}`}</Tex>
      </div>
      <p className="fa-factors__words">
        <MathText>
          {free.length
            ? `Un facteur en haut ET en bas se barre par paire${NB}: clique-le. La fraction est divisée par lui.`
            : `Plus aucun facteur premier en haut et en bas${NB}: $${fracTex(n, d)}$ ne se simplifie plus.`}
        </MathText>
      </p>
      <p className="fa-factors__pgcd">
        <MathText>
          {route.length
            ? `Les facteurs communs font le PGCD${NB}: $${pgcdTex(n0, d0)} = ${route.length > 1 ? `${route.join(' \\times ')} = ` : ''}${nTex(gcd(n0, d0))}$.`
            : `Aucun facteur commun${NB}: $${pgcdTex(n0, d0)} = 1$.`}
        </MathText>
      </p>
    </div>
  );
}

function LineView({ writings, n, d, sit, pick }) {
  const M = n > d ? 2 : 1;
  const g = gcd(n, d);
  const tickD = d * M <= 120 ? d : d / g;
  const ticks = tickD * M <= 120 ? Array.from({ length: tickD * M + 1 }, (_, i) => i) : [];
  const at = (v) => `${(v / M) * 100}%`;
  const seen = [];
  for (const w of writings) if (!seen.some((x) => x.n === w.n)) seen.push(w);
  const shown = seen.length > 4 ? [seen[0], ...seen.slice(-3)] : seen;
  const eq = equalsOf(n, d, writings[0].d);
  const here = FLAGS.find((f) => f.a * d === f.b * n);
  return (
    <div className="fa-line">
      <div className="fa-line__top">
        <div className="fa-line__stack" style={{ left: at(n / d) }} data-lab-stack={shown.length}>
          {shown.map((w, i) => (
            <span key={`${w.n}/${w.d}`} className={`fa-line__w${i === shown.length - 1 ? ' is-now' : ''}`}>
              <Tex>{fracTex(w.n, w.d)}</Tex>
            </span>
          ))}
        </div>
      </div>
      <div className="fa-line__axis">
        <svg viewBox="0 0 1000 30" preserveAspectRatio="none" aria-hidden="true">
          <line x1="0" x2="1000" y1="15" y2="15" stroke="#16203d" strokeWidth="2" vectorEffect="non-scaling-stroke" />
          {ticks.map((i) => (
            <line
              key={`${tickD}-${i}`}
              x1={(i / (tickD * M)) * 1000}
              x2={(i / (tickD * M)) * 1000}
              y1={i % tickD ? 8 : 2}
              y2={i % tickD ? 22 : 28}
              stroke="#52608a"
              strokeWidth={i % tickD ? 1 : 2}
              vectorEffect="non-scaling-stroke"
            />
          ))}
        </svg>
        {Array.from({ length: M + 1 }, (_, i) => (
          <span key={i} className="fa-line__int" style={{ left: at(i) }}>
            {i}
          </span>
        ))}
        <b className="fa-line__pt" style={{ left: at(n / d) }} key={`${n}/${d}`} data-lab-point={(n / d).toFixed(4)} />
      </div>
      <div className="fa-line__flags">
        {FLAGS.filter((f) => f.a / f.b <= M).map((f) => (
          <button
            key={`${f.a}/${f.b}`}
            type="button"
            className={`fa-flag lv${f.level}${here === f ? ' is-here' : ''}`}
            style={{ left: at(f.a / f.b) }}
            onClick={() => pick(f.ids.find((id) => id !== sit.id) ?? f.ids[0])}
            aria-label={f.ids.map((id) => situationOf(id).name).join(', ')}
            data-lab-flag={`${f.a}/${f.b}`}
          >
            <span className="fa-flag__icons">{f.ids.slice(0, 3).map((id) => situationOf(id).icon)}</span>
            <span className="fa-flag__frac">
              <Tex>{`\\frac{${f.a}}{${f.b}}`}</Tex>
            </span>
          </button>
        ))}
      </div>
      <div className="fa-line__eq">
        <span className="fa-cap">Toutes ces écritures tombent sur ce point</span>
        <Tex>
          {`${eq.list.map((w) => fracTex(w.n, w.d)).join(' = ')}${eq.last ? ` = \\cdots = ${fracTex(eq.last.n, eq.last.d)}` : ''}`}
        </Tex>
      </div>
      {here && here.ids.length > 1 ? (
        <p className="fa-soft fa-line__same">
          {`Au même point${NB}: ${here.ids.map((id) => situationOf(id).name.toLowerCase()).join(', ')}.`}
        </p>
      ) : null}
    </div>
  );
}

/**
 * One path as a REAL staircase: each writing stands on its step, the step as high as its denominator is big (the
 * same height for the same writing on the three paths), the ÷ k on the riser, the irreducible one on the ground with
 * its flag. `cols` is shared by the three paths so that they read side by side.
 */
function Stair({ id, title, writings, open, take, cols, d0, b }) {
  const steps = open ? [...writings, null] : writings;
  const w = 100 / cols;
  const H = (x) => 8 + 40 * stepLevel(x, d0, b);
  const small = cols > 6;
  return (
    <div className={`fa-stair is-${id}`} data-lab-stair={id} data-steps={writings.length - 1}>
      <div className="fa-stair__head">
        <b>{title}</b>
        <small>{`${writings.length - 1} ${writings.length - 1 > 1 ? 'marches' : 'marche'}`}</small>
        {take ? (
          <button type="button" className="fa-mini" onClick={take} data-lab-go={`take:${id}`}>
            Prendre ce chemin
          </button>
        ) : null}
      </div>
      <div className={`fa-stair__steps${small ? ' is-small' : ''}`}>
        {steps.map((st, i) => {
          const h = st ? H(st.d) : 8;
          const ground = st && i === writings.length - 1 && !open;
          return (
            <div
              key={st ? `${st.n}/${st.d}` : 'open'}
              className={`fa-step${st ? '' : ' is-open'}${ground ? ' is-ground' : ''}`}
              style={{ left: `${i * w}%`, width: `${w}%`, '--h': `${h}px`, '--i': i }}
            >
              <i className="fa-step__block" />
              <b className="fa-step__frac">
                {ground ? (
                  <span className="fa-step__flag" aria-hidden="true">
                    🏁
                  </span>
                ) : null}
                <Tex>{st ? fracTex(st.n, st.d) : '\\dfrac{?}{?}'}</Tex>
              </b>
              {st?.k ? (
                <em className="fa-step__riser">
                  <Tex>{`\\div ${nTex(st.k)}`}</Tex>
                </em>
              ) : null}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ───────────────────────── the atelier ─────────────────────────

export function FractionAtelier({ state, setState }) {
  const s = { ...START, ...(state ?? {}) };
  const sit = situationOf(s.sit);
  const writings = writingsOf(s.n0, s.d0, s.path);
  const { n, d } = writings.at(-1);
  const g = gcd(n, d);
  const k = clampK(s.k, n, d);
  const look = s.look ?? sit.look;
  const [drag, setDrag] = useState(false);

  const put = (patch) => setState((w) => ({ ...START, ...(w ?? {}), ...patch }));
  const divideBy = (x) =>
    setState((w) => {
      const c = { ...START, ...(w ?? {}) };
      const cur = currentOf(c.n0, c.d0, c.path);
      return canDivide(cur.n, cur.d, x) ? { ...c, path: [...c.path, x], k: x } : c;
    });
  // on arrival, a first division plays: the atelier is seen working before he touches anything
  useEffect(() => {
    if (state != null) return undefined;
    const t = setTimeout(() => divideBy(2), 900);
    return () => clearTimeout(t);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const pick = (id) => {
    const x = situationOf(id);
    put({ sit: id, n0: x.n, d0: x.d, path: [], k: firstK(x.n, x.d), look: null });
  };
  const setFree = (nn, dd) => {
    const c = clampFree(nn, dd);
    put({ n0: c.n, d0: c.d, path: [], k: firstK(c.n, c.d) });
  };
  const setK = (x) => put({ k: x });
  const follow = (route) => put({ path: route, k: route.at(-1) ?? s.k });

  const chips = commonChips(n, d);
  const pc = percentOf(n, d);
  const dec = decimalOf(n, d);
  const say = sayOf(sit, n, d);
  const same = sameAs(sit.id);
  const looks = [...new Set([sit.look, 'pie', 'bar'])].map((id) => ({ id, label: LOOK_NAMES[id] }));
  const kWorks = canDivide(n, d, k);

  const formula = (
    <span className="fa-formula" key={s.path.join('|')}>
      <Tex>{chainTex(writings, kWorks ? k : null)}</Tex>
      {g === 1 ? (
        <em className="fa-formula__tag" data-lab-irreducible-tag>
          irréductible
        </em>
      ) : null}
    </span>
  );

  const side = (
    <>
      <Panel title={sit.id === 'free' ? 'Ta fraction' : sit.name} className="fa-tell" data-lab-tell>
        <p>{sit.tell}</p>
        <p className="fa-tell__path">
          <MathText>{pathWords(writings)}</MathText>
        </p>
      </Panel>
      <Panel title="Diviseurs communs" className="fa-common" data-lab-common>
        <div className="fa-common__chips">
          <span className="fa-common__one">
            <Tex>1</Tex>
          </span>
          {chips.length ? (
            <Chips
              name="k"
              items={chips.map((x) => ({ id: String(x), label: <Tex>{nTex(x)}</Tex> }))}
              on={String(k)}
              onPick={(x) => setK(Number(x))}
            />
          ) : null}
        </div>
        <p>
          <MathText>{commonWords(n, d)}</MathText>
        </p>
      </Panel>
      <Panel title="La même quantité" className="fa-amount" data-lab-amount>
        <div className="fa-gauge" aria-hidden="true">
          <i style={{ width: `${Math.min(100, pc.value / (n > d ? 2 : 1))}%` }} />
          {n > d ? <b className="fa-gauge__one" /> : null}
        </div>
        <p className="fa-amount__nums">
          <Tex>{`${pc.exact ? '=' : '\\approx'} ${pc.tex}`}</Tex>
          <Tex>{`${dec.exact ? '=' : '\\approx'} ${dec.tex}`}</Tex>
        </p>
        {say ? (
          <p className="fa-amount__say" data-lab-say>
            <MathText>{say}</MathText>
          </p>
        ) : null}
        {same.length ? (
          <p className="fa-soft">{`Le même nombre${NB}: ${same.map((x) => x.name.toLowerCase()).join(', ')}.`}</p>
        ) : null}
      </Panel>
    </>
  );

  return (
    <Atelier
      id="fraction-atelier"
      formula={formula}
      situations={<Situations items={SITUATIONS} on={s.sit} onPick={pick} />}
      side={side}
      data={{
        'data-lab-situation': s.sit,
        'data-lab-n': String(n),
        'data-lab-d': String(d),
        'data-lab-n0': String(s.n0),
        'data-lab-d0': String(s.d0),
        'data-lab-k': String(k),
        'data-lab-path': s.path.join('|'),
        'data-lab-pgcd': String(g),
        'data-lab-irreducible': g === 1 ? 'yes' : 'no',
        'data-lab-view': s.view,
        'data-lab-look': look,
        'data-lab-drag-state': drag ? 'piece' : 'none',
      }}
    >
      <div className="fa-stage">
        <Tabs items={VIEWS} on={s.view} onPick={(view) => put({ view })} />
        <div className="fa-view" data-lab-view-on={s.view}>
          {s.view === 'strip' ? (
            <StripView n0={s.n0} d0={s.d0} n={n} d={d} k={k} setK={setK} drag={drag} setDrag={setDrag} />
          ) : null}
          {s.view === 'share' ? (
            <div className="fa-sharev">
              <Chips name="look" items={looks} on={look} onPick={(x) => put({ look: x })} />
              <div className="fa-sharev__pair">
                <figure>
                  <Share n={s.n0} d={s.d0} look={look} tag="Au départ" key={`a${look}`} />
                  <figcaption>
                    <span>au départ</span>
                    <Tex>{fracTex(s.n0, s.d0)}</Tex>
                  </figcaption>
                </figure>
                <span className="fa-sharev__eq">
                  <Tex>=</Tex>
                </span>
                <figure className="is-now">
                  <Share n={n} d={d} look={look} k={kWorks ? k : null} tag="Maintenant" key={`${n}/${d}${look}`} />
                  <figcaption>
                    <span>maintenant</span>
                    <Tex>{fracTex(n, d)}</Tex>
                  </figcaption>
                </figure>
              </div>
              <p className="fa-sharev__words">
                <MathText>
                  {`${ROUND.includes(look) ? 'Le même angle' : 'La même surface'} est colorée${NB}: $${nTex(s.n0)}$ parts sur $${nTex(s.d0)}$, ou $${nTex(n)}$ ${n > 1 ? 'parts' : 'part'} sur $${nTex(d)}$.${kWorks ? ` En vert${NB}: les groupes de $${nTex(k)}$ parts qui se fondent si tu divises par $${nTex(k)}$.` : ''}`}
                </MathText>
              </p>
            </div>
          ) : null}
          {s.view === 'factors' ? (
            <FactorsView n0={s.n0} d0={s.d0} path={s.path} n={n} d={d} strike={divideBy} />
          ) : null}
          {s.view === 'line' ? <LineView writings={writings} n={n} d={d} sit={sit} pick={pick} /> : null}
          {s.view === 'stairs' ? (
            <div className="fa-stairs">
              {[
                { id: 'mine', title: 'Ton chemin', ws: writings, open: g > 1 },
                { id: 'pgcd', title: `D’un coup${NB}: le PGCD`, route: pgcdRoute(s.n0, s.d0) },
                { id: 'primes', title: 'Un nombre premier à la fois', route: primeRoute(s.n0, s.d0) },
              ]
                .map((p) => ({ ...p, ws: p.ws ?? writingsOf(s.n0, s.d0, p.route) }))
                .map((p, _, all) => (
                  <Stair
                    key={p.id}
                    id={p.id}
                    title={p.title}
                    writings={p.ws}
                    open={p.open}
                    take={p.route ? () => follow(p.route) : null}
                    cols={Math.max(...all.map((q) => q.ws.length + (q.open ? 1 : 0)))}
                    d0={s.d0}
                    b={s.d0 / gcd(s.n0, s.d0)}
                  />
                ))}
            </div>
          ) : null}
        </div>

        <div className="fa-controls">
          <div className="fa-controls__row">
            <Stepper
              name="k"
              label="Diviser par"
              value={k}
              show={<Tex>{nTex(k)}</Tex>}
              min={kRange(n, d)[0]}
              max={kRange(n, d)[1]}
              onStep={setK}
            />
            <Go onClick={() => divideBy(k)} disabled={!kWorks} data-lab-go="divide">
              {kWorks ? (
                <MathText>{`Diviser en haut et en bas par $${nTex(k)}$ ▸`}</MathText>
              ) : (
                <MathText>{g === 1 ? 'Plus rien à diviser' : `$${nTex(k)}$ ne divise pas les deux`}</MathText>
              )}
            </Go>
            <Go quiet onClick={() => divideBy(g)} disabled={g === 1} data-lab-go="pgcd">
              <MathText>{g > 1 ? `D’un coup${NB}: $\\div ${nTex(g)}$` : 'D’un coup'}</MathText>
            </Go>
          </div>
          <div className="fa-controls__row">
            {sit.id === 'free' ? (
              <>
                <Stepper
                  name="num"
                  label="Au départ, en haut"
                  value={s.n0}
                  show={<Tex>{nTex(s.n0)}</Tex>}
                  min={1}
                  max={Math.min(FREE_MAX, 2 * s.d0)}
                  onStep={(v) => setFree(v, s.d0)}
                />
                <Stepper
                  name="den"
                  label="Au départ, en bas"
                  value={s.d0}
                  show={<Tex>{nTex(s.d0)}</Tex>}
                  min={1}
                  max={FREE_MAX}
                  onStep={(v) => setFree(s.n0, v)}
                />
              </>
            ) : null}
            <Go quiet onClick={() => put({ path: s.path.slice(0, -1) })} disabled={!s.path.length} data-lab-go="undo">
              ↶ Annuler
            </Go>
            <Go quiet onClick={() => put({ path: [] })} disabled={!s.path.length} data-lab-go="reset">
              ⟲ Départ
            </Go>
          </div>
        </div>
      </div>
    </Atelier>
  );
}
