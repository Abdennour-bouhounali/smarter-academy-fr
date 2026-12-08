/**
 * « L’ATELIER DU PGCD » — the workbench's tool of its lesson (`tools.js`) (id `gcd-atelier`). Two whole numbers a and b (a
 * real situation of his week, or « À moi »), and ONE number d he tries on them; five views of the same mathematics,
 * linked by that d: the two lists of divisors written by pairs (the common ones light up, the greatest wears the
 * crown), the prime factors dropping into a common basket (he takes balls: their product is a common divisor), the
 * a × b rectangle paved with square tiles of side d (drag the corner of a tile), the rectangle cut by its biggest
 * squares in turn, and the sharing bench (d identical lots, or pieces of length d, with what is left drawn).
 * Nothing is asked, judged, counted or kept: `state` lives while the lab is open. The mathematics and the words:
 * `../gcdAtelier.js`. The hooks of a walk: the root carries the state (`data-lab-situation`, `data-lab-a`,
 * `data-lab-b`, `data-lab-pgcd`, `data-lab-d`, `data-lab-fits`, `data-lab-view`, `data-lab-mode`, `data-lab-tried`,
 * `data-lab-cut`, `data-lab-common`, `data-lab-drag-state`), every control its own `data-lab-…`.
 */
import { useEffect, useRef, useState } from 'react';
import MathText from '../../../components/MathText';
import { gcd } from '../../../gameworld/kit/authoring/numbers';
import { Atelier, Chips, Go, Panel, Situations, Stepper, Tabs, Tex } from './labKit';
import { Crown, SitArt } from './gcdPictures';
import {
  NUM_MAX,
  PAIRS,
  SITUATIONS,
  basketOf,
  clampNum,
  commonOf,
  cutWords,
  formulaOf,
  lastTry,
  listOf,
  listsWords,
  modeOf,
  ntex,
  primesWords,
  prodTex,
  shareWords,
  situationOf,
  splitOf,
  squaresOf,
  takenOf,
  tilesWords,
  toggleBall,
} from '../gcdAtelier';
import './gcdAtelier.css';

const FIRST = situationOf('bouquets');
// the atelier opens ALIVE: the florist's two lists already written (they write themselves pair by pair), 4 tried
const START = {
  sit: FIRST.id,
  a: FIRST.a,
  b: FIRST.b,
  d: FIRST.d0,
  view: 'lists',
  mode: modeOf(FIRST),
  tried: null,
  cut: null,
  pair: 0,
};
const VIEWS = [
  { id: 'lists', label: 'Diviseurs' },
  { id: 'primes', label: 'Facteurs' },
  { id: 'tiles', label: 'Carrelage' },
  { id: 'cut', label: 'Grands carrés' },
  { id: 'share', label: 'Partage' },
];
const MODES = [
  { id: 'lots', label: 'Par lots' },
  { id: 'pieces', label: 'Par morceaux' },
];
const NB = ' ';
const STEP_COLOURS = ['#3b6fd4', '#2fae6b', '#e0763a', '#7b5bd6', '#19a3a8', '#e0524f', '#8d6a22'];
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const N = ({ n }) => <Tex>{ntex(n)}</Tex>;
const stagger = (i, on) => (on ? { '--i': Math.min(i, 30) } : undefined);

// ───────────────────────── view 1: the two lists, by pairs ─────────────────────────

function ListsView({ a, b, d, tried, setD, put }) {
  const A = listOf(a, tried);
  const B = listOf(b, tried);
  const done = A.done && B.done;
  const last = lastTry(a, b);
  const t = tried ?? last;
  const g = gcd(a, b);
  const inA = new Set(A.pairs.flat());
  const inB = new Set(B.pairs.flat());
  const arrival = tried == null;
  const cell = (v, tag) => {
    const both = inA.has(v) && inB.has(v);
    const top = done && v === g;
    return (
      <button
        type="button"
        className={`ga-cell${both ? ' is-both' : ''}${top ? ' is-top' : ''}${v === d ? ' is-sel' : ''}`}
        onClick={() => setD(v)}
        data-lab-div={`${tag}:${v}`}
      >
        {top ? (
          <span className="ga-cell__crown">
            <Crown size={16} />
          </span>
        ) : null}
        <N n={v} />
      </button>
    );
  };
  const row = (L, tag) => (
    <div className="ga-list" data-lab-list={tag} data-lab-list-done={L.done ? 'yes' : 'no'}>
      <span className="ga-list__n">
        <small>diviseurs de</small>
        <b>
          <N n={L.n} />
        </b>
      </span>
      <div className="ga-dominoes">
        {L.pairs.map(([x, y], i) => (
          <div key={`${L.n}:${x}`} className="ga-domino" style={stagger(i, arrival)}>
            {cell(x, tag)}
            {x !== y ? (
              <>
                <i className="ga-domino__x">
                  <Tex>\times</Tex>
                </i>
                {cell(y, tag)}
              </>
            ) : (
              <i className="ga-domino__x ga-domino__x--sq">
                <Tex>{`${ntex(x)} \\times ${ntex(x)}`}</Tex>
              </i>
            )}
          </div>
        ))}
        {!L.done ? <span className="ga-dominoes__more">…</span> : null}
      </div>
    </div>
  );
  const shared = [...inA].filter((v) => inB.has(v)).sort((x, y) => x - y);
  return (
    <div className="ga-view ga-lists">
      {row(A, 'a')}
      <div className={`ga-shared${done ? ' is-done' : ''}`} data-lab-shared={shared.join(',')}>
        <span className="ga-shared__cap">{done ? 'Dans les deux listes' : 'Déjà dans les deux'}</span>
        {shared.map((v) => (
          <button
            key={v}
            type="button"
            className={`ga-cchip${done && v === g ? ' is-top' : ''}${v === d ? ' is-sel' : ''}`}
            onClick={() => setD(v)}
          >
            <N n={v} />
            {done && v === g ? <Crown size={14} /> : null}
          </button>
        ))}
      </div>
      {row(B, 'b')}
      <div className="ga-tools">
        <Go
          onClick={() => put({ tried: t + 1, d: t + 1 })}
          disabled={done}
          data-lab-go="try"
          aria-label={done ? 'Les deux listes sont complètes' : `Essayer ${t + 1}`}
        >
          {done ? 'Listes complètes' : <MathText>{`Essaie $${ntex(t + 1)}$ ▸`}</MathText>}
        </Go>
        <Go quiet onClick={() => put({ tried: null })} disabled={done} data-lab-go="all">
          Tout écrire
        </Go>
        <Go quiet onClick={() => put({ tried: 0, d: 1 })} disabled={tried === 0} data-lab-go="restart">
          Recommencer
        </Go>
      </div>
    </div>
  );
}

// ───────────────────────── view 2: the basket of prime factors ─────────────────────────

/** For each factor of a row, is it one of the shared ones? (per prime, its first occurrences) */
const sharedMarks = (fs, both) => {
  const seen = {};
  return fs.map((p) => {
    seen[p] = (seen[p] ?? 0) + 1;
    return seen[p] <= both.filter((x) => x === p).length;
  });
};

function PrimesView({ a, b, d, setD }) {
  const [beat, setBeat] = useState(0);
  const { fa, fb, both, onlyA, onlyB } = basketOf(a, b);
  const taken = takenOf(d, both);
  const g = gcd(a, b);
  const pickedFs = taken ? both.filter((_, i) => taken[i]) : [];
  const row = (n, fs, tag) => {
    const marks = sharedMarks(fs, both);
    return (
      <div className="ga-frow" data-lab-factors={tag}>
        <b className="ga-frow__n">
          <Tex>{`${ntex(n)} =`}</Tex>
        </b>
        {fs.length ? (
          fs.map((p, i) => (
            <span key={i} className="ga-frow__item">
              {i ? (
                <i className="ga-frow__x">
                  <Tex>\times</Tex>
                </i>
              ) : null}
              <span className={`ga-ball ga-ball--p${p % 7}${marks[i] ? ' is-shared' : ''}`}>
                <N n={p} />
              </span>
            </span>
          ))
        ) : (
          <span className="ga-soft">(aucun facteur premier)</span>
        )}
      </div>
    );
  };
  const balls = (fs, cls, drop) =>
    fs.map((p, i) => (
      <span
        key={`${a}:${b}:${beat}:${cls}${i}`}
        className={`ga-ball ga-ball--p${p % 7}${drop ? ' ga-drop' : ''}`}
        style={{ '--i': i }}
      >
        <N n={p} />
      </span>
    ));
  return (
    <div className="ga-view ga-primes">
      {row(a, fa, 'a')}
      {row(b, fb, 'b')}
      <div className="ga-venn" data-lab-venn>
        <i className="ga-venn__c ga-venn__c--a" />
        <i className="ga-venn__c ga-venn__c--b" />
        <div className="ga-zone ga-zone--a" data-lab-zone="a">
          {balls(onlyA, 'a', false)}
        </div>
        <div className="ga-zone ga-zone--both" data-lab-zone="both">
          {both.length ? (
            both.map((p, i) => (
              <button
                key={`${a}:${b}:${beat}:k${i}`}
                type="button"
                className={`ga-ball ga-ball--p${p % 7} ga-drop${taken?.[i] ? ' is-taken' : ''}`}
                style={{ '--i': i + 1 }}
                onClick={() => setD(toggleBall(d, both, i))}
                aria-pressed={!!taken?.[i]}
                data-lab-ball={i}
              >
                <N n={p} />
              </button>
            ))
          ) : (
            <span className="ga-soft">vide</span>
          )}
        </div>
        <div className="ga-zone ga-zone--b" data-lab-zone="b">
          {balls(onlyB, 'b', false)}
        </div>
        <span className="ga-venn__cap ga-venn__cap--a">
          seulement <N n={a} />
        </span>
        <span className="ga-venn__cap ga-venn__cap--both">le panier commun</span>
        <span className="ga-venn__cap ga-venn__cap--b">
          seulement <N n={b} />
        </span>
      </div>
      <div className="ga-tools">
        <span className="ga-readout" data-lab-taken={taken ? d : 'none'}>
          {taken ? (
            <MathText>{`Tu prends${NB}: $${pickedFs.length > 1 ? `${prodTex(pickedFs)} = ` : ''}${ntex(d)}$`}</MathText>
          ) : (
            <MathText>{`$${ntex(d)}$ n’est pas fait du panier`}</MathText>
          )}
        </span>
        <Go quiet onClick={() => setD(g)} data-lab-go="take-all">
          Tout prendre
        </Go>
        <Go quiet onClick={() => setD(1)} data-lab-go="take-none">
          Rien
        </Go>
        <Go quiet onClick={() => setBeat(beat + 1)} data-lab-go="drop">
          Refaire tomber
        </Go>
      </div>
    </div>
  );
}

// ───────────────────────── view 3: the rectangle paved with square tiles ─────────────────────────

const TILE_BOX = { w: 470, h: 290 };

function TilesView({ sit, a, b, d, setD, setDrag }) {
  const g = gcd(a, b);
  const sc = Math.min(TILE_BOX.w / a, TILE_BOX.h / b);
  const W = a * sc;
  const H = b * sc;
  const t = d * sc;
  const s = splitOf(a, b, d);
  const fitsIn = d <= Math.min(a, b);
  const cw = s.qa * t;
  const ch = s.qb * t;
  const fine = t >= 4;
  const tile = sit.kind === 'rect' ? sit.piece : ['carré', 'carrés'];
  const unit = sit.unit ? `\\,\\text{${sit.unit}}` : '';
  const hx = Math.min(t, W);
  const hy = Math.min(t, H);
  const key = (e) => {
    const step = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    setD(d + step);
  };
  return (
    <div className="ga-view ga-tiles">
      <div className="ga-tools ga-tools--top">
        <Stepper
          name="d"
          label={`Côté d’un carré${sit.unit ? ` (${sit.unit})` : ''}`}
          value={d}
          show={<N n={d} />}
          min={1}
          max={Math.max(a, b)}
          onStep={setD}
        />
        <Go quiet onClick={() => setD(g)} data-lab-go="biggest">
          Le plus grand ▸
        </Go>
        <span className={`ga-badge${s.fits ? ' is-fit' : ''}`} data-lab-tiles={s.fits ? s.qa * s.qb : 'gap'}>
          {s.fits ? (
            <MathText>{`$${ntex(s.qa)} \\times ${ntex(s.qb)} = ${ntex(s.qa * s.qb)}$ ${tile[s.qa * s.qb < 2 ? 0 : 1]}`}</MathText>
          ) : (
            'il reste un bord'
          )}
        </span>
      </div>
      <div className="ga-room">
        <span className="ga-room__w">
          <Tex>{`${ntex(a)}${unit}`}</Tex>
        </span>
        <span className="ga-room__h">
          <Tex>{`${ntex(b)}${unit}`}</Tex>
        </span>
        <svg
          className="ga-room__svg"
          width={Math.ceil(W) + 4}
          height={Math.ceil(H) + 4}
          viewBox={`-2 -2 ${Math.ceil(W) + 4} ${Math.ceil(H) + 4}`}
          role="img"
          aria-label="Le rectangle et ses carreaux"
          data-lab-room={`${a}x${b}:${d}`}
        >
          <defs>
            <pattern id="ga-tile-pat" width={t} height={t} patternUnits="userSpaceOnUse">
              <rect width={t} height={t} className="ga-tile" />
              {t >= 10 ? (
                <rect x={t * 0.18} y={t * 0.18} width={t * 0.2} height={t * 0.2} className="ga-tile__shine" />
              ) : null}
            </pattern>
            <pattern id="ga-hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <rect width="8" height="8" className="ga-gap" />
              <line x1="0" y1="0" x2="0" y2="8" className="ga-gap__line" />
            </pattern>
            <clipPath id="ga-room-clip">
              <rect width={W} height={H} />
            </clipPath>
          </defs>
          <rect width={W} height={H} className="ga-floor" />
          <g clipPath="url(#ga-room-clip)">
            {fitsIn ? (
              <>
                <rect
                  key={`${a}:${b}:${d}`}
                  width={cw}
                  height={ch}
                  fill={fine ? 'url(#ga-tile-pat)' : undefined}
                  className={`ga-covered${fine ? '' : ' is-solid'}`}
                />
                {W - cw > 0.5 ? (
                  <rect x={cw} width={W - cw} height={H} fill="url(#ga-hatch)" data-lab-gap="side" />
                ) : null}
                {H - ch > 0.5 ? (
                  <rect y={ch} width={cw} height={H - ch} fill="url(#ga-hatch)" data-lab-gap="foot" />
                ) : null}
              </>
            ) : (
              <rect width={t} height={t} className="ga-ghost" />
            )}
          </g>
          <rect width={W} height={H} className="ga-wall" />
          <g
            className="ga-handle"
            transform={`translate(${hx} ${hy})`}
            tabIndex={0}
            role="slider"
            aria-label="Côté du carreau"
            aria-valuemin={1}
            aria-valuemax={Math.max(a, b)}
            aria-valuenow={d}
            onKeyDown={key}
            onPointerDown={(e) => {
              if (e.button > 0) return;
              e.preventDefault();
              setDrag({ sx: e.clientX, sy: e.clientY, d0: d, sc });
            }}
            data-lab-drag="tile"
          >
            <circle r="13" className="ga-handle__halo" />
            <circle r="8" className="ga-handle__dot" />
          </g>
        </svg>
      </div>
      {!fine && fitsIn ? (
        <p className="ga-soft ga-tiles__note">Carreaux trop petits pour être dessinés un par un.</p>
      ) : null}
    </div>
  );
}

// ───────────────────────── view 4: the biggest squares, in turn ─────────────────────────

const CUT_BOX = { w: 330, h: 300 };

function CutView({ a, b, cut, put }) {
  const { W, H, squares, lines } = squaresOf(a, b);
  const k = cut ?? squares.length;
  const sc = Math.min(CUT_BOX.w / W, CUT_BOX.h / H);
  const lastStep = lines.length - 1;
  const arrival = cut == null;
  const colour = (step) => (step === lastStep ? '#f2b84b' : STEP_COLOURS[step % STEP_COLOURS.length]);
  const shown = squares.slice(0, k);
  const stepDone = (i) => squares.findLastIndex((q) => q.step === i) < k;
  const labelled = shown.filter((q) => q.side * sc >= 34).slice(0, 40);
  return (
    <div className="ga-view ga-cut">
      <div className="ga-cut__body">
        <div className="ga-cut__pic" style={{ width: W * sc + 4, height: H * sc + 4 }}>
          <svg
            width={W * sc + 4}
            height={H * sc + 4}
            viewBox={`-2 -2 ${W * sc + 4} ${H * sc + 4}`}
            role="img"
            aria-label="Le rectangle coupé en carrés"
            data-lab-squares={k}
          >
            <rect width={W * sc} height={H * sc} className="ga-floor" />
            {shown.map((q, i) => (
              <rect
                key={`${a}:${b}:${i}`}
                x={q.x * sc}
                y={q.y * sc}
                width={q.side * sc}
                height={q.side * sc}
                className="ga-sq"
                style={{ '--c': colour(q.step), ...stagger(i, arrival) }}
                data-lab-square={`${q.step}:${q.side}`}
              />
            ))}
            <rect width={W * sc} height={H * sc} className="ga-wall" />
          </svg>
          {labelled.map((q) => (
            <span
              key={`l${q.x}:${q.y}`}
              className="ga-cut__lab"
              style={{ left: (q.x + q.side / 2) * sc + 2, top: (q.y + q.side / 2) * sc + 2 }}
            >
              <N n={q.side} />
            </span>
          ))}
        </div>
        <ol className="ga-cut__lines" data-lab-lines>
          {lines.map((l, i) => (
            <li key={`${l.a}:${l.b}`} className={stepDone(i) ? 'is-on' : ''} style={{ '--c': colour(i) }}>
              {stepDone(i) ? <Tex>{`${ntex(l.a)} = ${ntex(l.b)} \\times ${ntex(l.q)} + ${ntex(l.r)}`}</Tex> : '…'}
            </li>
          ))}
        </ol>
      </div>
      <div className="ga-tools">
        <Go onClick={() => put({ cut: k + 1 })} disabled={k >= squares.length} data-lab-go="cut-one">
          Couper un carré ▸
        </Go>
        <Go quiet onClick={() => put({ cut: null })} disabled={k >= squares.length} data-lab-go="cut-all">
          Tout couper
        </Go>
        <Go quiet onClick={() => put({ cut: 0 })} disabled={k === 0} data-lab-go="cut-reset">
          Recommencer
        </Go>
      </div>
    </div>
  );
}

// ───────────────────────── view 5: the sharing bench ─────────────────────────

const MAX_LOTS = 12;
const Dots = ({ n, col, max }) =>
  n <= max ? (
    Array.from({ length: n }, (_, i) => <i key={i} className="ga-dot" style={{ '--c': col }} />)
  ) : (
    <>
      <i className="ga-dot" style={{ '--c': col }} />
      <Tex>{`\\times ${ntex(n)}`}</Tex>
    </>
  );

function ShareView({ sit, a, b, d, mode, setD, put }) {
  const g = gcd(a, b);
  const s = splitOf(a, b, d);
  const [colA, colB] = sit.col;
  const lots = mode === 'lots';
  const label = lots ? cap(sit.lot[1]) : `${cap(sit.piece[1])} de${sit.unit ? ` (${sit.unit})` : ''}`;
  const bar = (n, q, r, col, tag) => {
    const sc = 500 / Math.max(a, b);
    const w = d * sc;
    const marks = w >= 3;
    return (
      <div className="ga-bar" data-lab-bar={tag}>
        <span className="ga-bar__cap">
          <MathText>{`${cap(sit.lab[tag === 'a' ? 0 : 1])}${NB}: $${ntex(n)}${sit.unit ? `\\,\\text{${sit.unit}}` : ''}$`}</MathText>
        </span>
        <div className="ga-bar__track" style={{ width: n * sc }}>
          {marks ? (
            Array.from({ length: q }, (_, i) => (
              <i
                key={`${d}:${i}`}
                className={`ga-piece${sit.id === 'fence' ? ' is-fence' : ''}`}
                style={{ width: w, '--c': col, ...stagger(i, true) }}
              >
                {w >= 30 ? <N n={d} /> : null}
              </i>
            ))
          ) : (
            <i className="ga-piece is-solid" style={{ width: q * w, '--c': col }} />
          )}
          {r ? (
            <i className="ga-piece is-rest" style={{ width: r * sc }} data-lab-rest={`${tag}:${r}`}>
              {r * sc >= 30 ? <N n={r} /> : null}
            </i>
          ) : null}
        </div>
      </div>
    );
  };
  return (
    <div className="ga-view ga-share">
      <div className="ga-tools ga-tools--top">
        <Chips name="mode" items={MODES} on={mode} onPick={(m) => put({ mode: m })} />
        <Stepper name="d" label={label} value={d} show={<N n={d} />} min={1} max={Math.max(a, b)} onStep={setD} />
        <Go quiet onClick={() => setD(g)} data-lab-go="biggest">
          Le plus grand ▸
        </Go>
      </div>
      {lots ? (
        <>
          <div className="ga-lots" data-lab-lots={d}>
            {Array.from({ length: d > MAX_LOTS ? MAX_LOTS - 1 : d }, (_, i) => (
              <div key={`${d}:${i}`} className="ga-lot" style={stagger(i, true)}>
                <SitArt id={sit.id} size={22} />
                <span className="ga-lot__row">
                  <Dots n={s.qa} col={colA} max={10} />
                </span>
                <span className="ga-lot__row">
                  <Dots n={s.qb} col={colB} max={10} />
                </span>
              </div>
            ))}
            {d > MAX_LOTS ? (
              <div className="ga-lot ga-lot--more">
                <MathText>{`et $${ntex(d - MAX_LOTS + 1)}$ de plus, tous pareils`}</MathText>
              </div>
            ) : null}
          </div>
          <div className={`ga-rest${s.ra || s.rb ? '' : ' is-empty'}`} data-lab-rest={`${s.ra}:${s.rb}`}>
            <span className="ga-rest__cap">Reste</span>
            {s.ra || s.rb ? (
              <>
                <span className="ga-lot__row">
                  <Dots n={s.ra} col={colA} max={24} />
                </span>
                <span className="ga-lot__row">
                  <Dots n={s.rb} col={colB} max={24} />
                </span>
              </>
            ) : (
              <span className="ga-soft">rien</span>
            )}
          </div>
        </>
      ) : (
        <div className="ga-bars">
          {bar(a, s.qa, s.ra, colA, 'a')}
          {bar(b, s.qb, s.rb, colB, 'b')}
        </div>
      )}
    </div>
  );
}

// ───────────────────────── the atelier ─────────────────────────

export function GcdAtelier({ state, setState }) {
  const s = { ...START, ...(state ?? {}) };
  const sit = situationOf(s.sit);
  const { a, b, d } = s;
  const g = gcd(a, b);
  const common = commonOf(a, b);
  const fits = a % d === 0 && b % d === 0;
  const top = Math.max(a, b);

  const put = (patch) => setState((w) => ({ ...START, ...(w ?? {}), ...patch }));
  const setD = (v) => put({ d: Math.max(1, Math.min(top, Math.round(v))) });
  const setNums = (na, nb) => put({ a: na, b: nb, d: Math.min(d, Math.max(na, nb)), tried: null, cut: null });

  // —— dragging the corner of a tile: it follows the pointer the whole way, pointerup always releases ——
  const [drag, setDrag] = useState(null);
  const live = useRef(null);
  live.current = { drag, top, put };
  const dragging = drag != null;
  useEffect(() => {
    if (!dragging) return undefined;
    const move = (e) => {
      const { drag: dr, top: mx, put: p } = live.current;
      if (!dr) return;
      const delta = (e.clientX - dr.sx + (e.clientY - dr.sy)) / 2 / dr.sc;
      p({ d: Math.max(1, Math.min(mx, Math.round(dr.d0 + delta))) });
    };
    const up = () => setDrag(null);
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
    return () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
    };
  }, [dragging]);

  const pick = (id) => {
    const n = situationOf(id);
    put({
      sit: id,
      a: n.a,
      b: n.b,
      d: n.d0,
      mode: modeOf(n),
      tried: null,
      cut: null,
      view: n.view ?? s.view,
    });
  };
  const nextPair = () => {
    const i = (s.pair + 1) % PAIRS.length;
    const [na, nb] = PAIRS[i];
    put({ pair: i, a: na, b: nb, d: Math.min(d, Math.max(na, nb)), tried: null, cut: null });
  };

  const [main, ...asides] = formulaOf(s.view, { a, b, d, cut: s.cut });
  const formula = (
    <span className="ga-formula">
      <Tex>{main}</Tex>
      {asides.map((x, i) => (
        <span key={`${i}:${x}`} className="ga-formula__aside">
          <i className="ga-formula__sep" />
          <Tex>{x}</Tex>
        </span>
      ))}
    </span>
  );

  const words = {
    lists: () => listsWords(a, b, d, s.tried),
    primes: () => primesWords(a, b, d),
    tiles: () => tilesWords(sit, a, b, d),
    cut: () => cutWords(a, b, s.cut),
    share: () => shareWords(sit, a, b, d, s.mode),
  }[s.view]();

  const items = SITUATIONS.map((x) => ({
    id: x.id,
    icon: <SitArt id={x.id} size={28} />,
    name: x.name,
    line: x.line,
  }));
  const numLabel = (i) => `${cap(sit.lab[i])}${sit.unit ? ` (${sit.unit})` : ''}`;

  const side = (
    <>
      <Panel title="L’histoire" className="ga-story" data-lab-story>
        <div className="ga-story__head">
          <SitArt id={sit.id} size={40} />
          <b>{sit.name}</b>
        </div>
        <p>
          <MathText>{sit.story(a, b)}</MathText>
        </p>
        {sit.id === 'free' ? (
          <Go quiet onClick={nextPair} data-lab-go="pair">
            Une autre paire ▸
          </Go>
        ) : null}
      </Panel>
      <Panel title="Diviseurs communs" className="ga-common" data-lab-common-panel>
        <div className="ga-common__chips">
          {common.map((c) => (
            <button
              key={c}
              type="button"
              className={`ga-cchip${c === g ? ' is-top' : ''}${c === d ? ' is-sel' : ''}`}
              onClick={() => setD(c)}
              data-lab-common-chip={c}
            >
              <N n={c} />
              {c === g ? <Crown size={14} /> : null}
            </button>
          ))}
        </div>
      </Panel>
      <Panel title="Sur l’écran" className="ga-words" data-lab-words>
        {words.map((t, i) => (
          <p key={`${i}:${t}`}>
            <MathText>{t}</MathText>
          </p>
        ))}
      </Panel>
    </>
  );

  return (
    <Atelier
      id="gcd-atelier"
      formula={formula}
      situations={<Situations items={items} on={s.sit} onPick={pick} />}
      side={side}
      data={{
        'data-lab-situation': s.sit,
        'data-lab-a': a,
        'data-lab-b': b,
        'data-lab-pgcd': g,
        'data-lab-d': d,
        'data-lab-fits': fits ? 'yes' : 'no',
        'data-lab-view': s.view,
        'data-lab-mode': s.mode,
        'data-lab-tried': s.tried ?? 'all',
        'data-lab-cut': s.cut ?? 'all',
        'data-lab-common': common.join(','),
        'data-lab-drag-state': drag ? 'tile' : 'none',
      }}
    >
      <div className="ga-stage">
        <div className="ga-head">
          <Stepper
            name="a"
            label={numLabel(0)}
            value={a}
            show={<N n={a} />}
            min={1}
            max={NUM_MAX}
            onStep={(v) => setNums(clampNum(v), b)}
          />
          <Stepper
            name="b"
            label={numLabel(1)}
            value={b}
            show={<N n={b} />}
            min={1}
            max={NUM_MAX}
            onStep={(v) => setNums(a, clampNum(v))}
          />
          <span className={`ga-try${fits ? ' is-fit' : ''}`} data-lab-try={d}>
            <small>on essaie</small>
            <b>
              <N n={d} />
            </b>
            <small>{fits ? 'divise les deux' : 'ne divise pas les deux'}</small>
          </span>
        </div>
        <Tabs items={VIEWS} on={s.view} onPick={(view) => put({ view })} />
        {s.view === 'lists' ? <ListsView a={a} b={b} d={d} tried={s.tried} setD={setD} put={put} /> : null}
        {s.view === 'primes' ? <PrimesView a={a} b={b} d={d} setD={setD} /> : null}
        {s.view === 'tiles' ? <TilesView sit={sit} a={a} b={b} d={d} setD={setD} setDrag={setDrag} /> : null}
        {s.view === 'cut' ? <CutView a={a} b={b} cut={s.cut} put={put} /> : null}
        {s.view === 'share' ? <ShareView sit={sit} a={a} b={b} d={d} mode={s.mode} setD={setD} put={put} /> : null}
      </div>
    </Atelier>
  );
}
