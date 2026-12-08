/**
 * « LE GRAND ZOOM LIBRE » — the atelier `power-winch` of « Mon labo » (its lesson in `tools.js`, 3e,
 * « Puissances et racine carrée », world `grandZoom`). Nothing is asked, counted or kept. Five views on the same idea —
 * the exponent is the number of crans from 1:
 *   zoom      a scale from 10⁻¹⁰ m (an atom) to 10²² m (Andromeda), true things drawn at their order of magnitude
 *   compare   two things: 10^a ÷ 10^b = 10^(a−b), wheels cancelling in pairs, said in words
 *   winch     wheels « × a » / « ÷ a »; two stacks that merge (product); a stack copied n times (power)
 *   life      ten situations of his week, each a power with its slider and its picture
 *   table     the row a⁻⁴ … a⁶ he lights by moving: why a⁰ = 1 and a⁻¹ = 1/a
 * The kit (`labKit.jsx`) frames it; the pure part is `../powerAtelier.js`; the pictures `powerPictures.jsx`.
 */
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import MathText from '../../../components/MathText';
import { Atelier, Situations, Stepper, Slider, Chips, Tabs, Panel, Go, Tex } from './labKit';
import { Pic, LifePic } from './powerPictures';
import {
  ZOOM,
  LANDMARKS,
  landmarkOf,
  landmarksAt,
  rulerRows,
  chainOf,
  IDEAS,
  zoomSet,
  nextLandmark,
  prefixOf,
  wordOf,
  facesOf,
  decimalTex,
  compareOf,
  pairSet,
  compareSays,
  timesTex,
  WHEELS,
  BASES,
  winchSet,
  simplified,
  stackOf,
  winchExp,
  winchTex,
  SITUATIONS,
  LIFE_BASES,
  lifeSet,
  TABLE,
  rowOf,
  tableSet,
  tableSays,
  VIEWS,
  viewOf,
} from '../powerAtelier';
import './powerAtelier.css';

const range = (n) => Array.from({ length: n }, (_, i) => i);
const plural = (n, word) => `${n} ${word}${n > 1 ? 's' : ''}`;
const Say = ({ children }) => <MathText>{children}</MathText>;

/** The three writings of aⁿ, one under the other. */
function Faces({ a, n, title = 'Trois écritures du même nombre' }) {
  const f = facesOf(a, n);
  const long = f.decimal.length > 34 ? ' is-long' : '';
  return (
    <Panel title={title} className="pa-faces">
      <p className="pa-face pa-face--power" data-lab-face="power">
        <Tex>{f.power}</Tex>
      </p>
      <p className="pa-face" data-lab-face="fraction">
        {f.fraction ? <Tex>{f.fraction}</Tex> : <small>Pas de fraction : l’exposant n’est pas négatif.</small>}
      </p>
      <p className={`pa-face pa-face--decimal${long}`} data-lab-face="decimal">
        <Tex>{f.decimal}</Tex>
      </p>
    </Panel>
  );
}

/** Ideas to try: doors to open, nothing is checked. */
function Ideas({ items }) {
  return (
    <Panel title="Des idées à essayer" className="pa-ideas">
      <ul>
        {items.map((t) => (
          <li key={t}>
            <Say>{t}</Say>
          </li>
        ))}
      </ul>
    </Panel>
  );
}

/** A wheel « × a » (up) or « ÷ a » (down). */
const Wheel = ({ row, a, gone, from, small, ...rest }) => (
  <span
    className={`pa-wheel pa-${row}${gone ? ' is-gone' : ''}${from ? ` pa-from-${from}` : ''}${small ? ' is-small' : ''}`}
    {...rest}
  >
    <Tex>{`${row === 'up' ? '\\times' : '\\div'} ${a}`}</Tex>
  </span>
);

// ───────────────────────── the ruler of the zoom (shared by zoom and compare) ─────────────────────────

const SPAN = ZOOM[1] - ZOOM[0];
const xOf = (e) => `${((e - ZOOM[0]) / SPAN) * 100}%`;
const ROWS = rulerRows();

function Ruler({ n, onSet, onPick, marked = {}, span = null }) {
  const track = useRef(null);
  const [drag, setDrag] = useState(false);
  const live = useRef(onSet);
  live.current = onSet;
  useEffect(() => {
    if (!drag || !onSet) return undefined;
    const move = (e) => {
      const r = track.current?.getBoundingClientRect();
      if (!r?.width) return;
      live.current(Math.round(ZOOM[0] + ((e.clientX - r.left) / r.width) * SPAN));
    };
    const stop = () => setDrag(false);
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', stop);
    window.addEventListener('pointercancel', stop);
    return () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', stop);
      window.removeEventListener('pointercancel', stop);
    };
  }, [drag, onSet]);
  return (
    <div className="pa-ruler">
      <div className="pa-ruler__marks">
        {LANDMARKS.map((l) => {
          const row = ROWS[l.id];
          return (
            <button
              key={l.id}
              type="button"
              className={`pa-mark${l.e === n ? ' is-here' : ''}${marked[l.id] ? ` is-${marked[l.id]}` : ''}`}
              style={{ left: xOf(l.e), bottom: row * 30 }}
              onClick={() => onPick(l)}
              title={l.label}
              aria-label={l.label}
              data-lab-landmark={l.id}
            >
              <Pic id={l.id} />
            </button>
          );
        })}
      </div>
      <div
        ref={track}
        className={`pa-ruler__track${drag ? ' is-dragging' : ''}`}
        onPointerDown={(e) => {
          if (!onSet) return;
          e.preventDefault();
          setDrag(true);
          const r = track.current.getBoundingClientRect();
          onSet(Math.round(ZOOM[0] + ((e.clientX - r.left) / r.width) * SPAN));
        }}
      >
        {span && span[0] !== span[1] && (
          <span
            className={`pa-span${span[0] > span[1] ? ' is-up' : ' is-down'}`}
            style={{
              left: xOf(Math.min(...span)),
              width: `${(Math.abs(span[0] - span[1]) / SPAN) * 100}%`,
            }}
            aria-hidden="true"
          >
            {range(Math.abs(span[0] - span[1])).map((i) => (
              <i key={i} style={{ animationDelay: `${i * 60}ms` }} />
            ))}
          </span>
        )}
        <svg className="pa-ruler__ticks" aria-hidden="true">
          {range(SPAN + 1).map((i) => (
            <line key={i} x1={xOf(ZOOM[0] + i)} x2={xOf(ZOOM[0] + i)} y1={0} y2={(ZOOM[0] + i) % 5 === 0 ? 14 : 8} />
          ))}
        </svg>
        <svg className="pa-ruler__labels" aria-hidden="true">
          {range(SPAN + 1)
            .filter((i) => (ZOOM[0] + i) % 2 === 0)
            .map((i) => (
              <text key={i} x={xOf(ZOOM[0] + i)} y="13" textAnchor="middle">
                10
                <tspan dy="-6" fontSize="12">
                  {ZOOM[0] + i}
                </tspan>
              </text>
            ))}
        </svg>
        {onSet && (
          <span
            className="pa-thumb"
            style={{ left: xOf(n) }}
            role="slider"
            tabIndex={0}
            aria-label="Le curseur du zoom : glisse-le, ou les flèches ← →"
            aria-valuemin={ZOOM[0]}
            aria-valuemax={ZOOM[1]}
            aria-valuenow={n}
            data-lab-drag="zoom"
            onKeyDown={(e) => {
              const d = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 }[e.key];
              if (!d) return;
              e.preventDefault();
              onSet(n + d);
            }}
          />
        )}
      </div>
    </div>
  );
}

// ───────────────────────── view 1: the zoom ─────────────────────────

const BOX = 190; // px of the picture of a thing whose size is the current power of ten

function ZoomView({ s, put, play, tabs, data }) {
  const n = zoomSet(s.zoom);
  const [trip, setTrip] = useState(false);
  const lastWheel = useRef(0);
  const setN = (v) => {
    const k = zoomSet(v);
    if (k !== n) play?.('tick', k);
    put({ zoom: k });
  };
  useEffect(() => {
    if (!trip) return undefined;
    const t = setInterval(() => {
      put((old) => ({ zoom: zoomSet(zoomSet(old.zoom) + 1) }));
    }, 1100);
    return () => clearInterval(t);
  }, [trip, put]);
  useEffect(() => {
    if (trip && n >= ZOOM[1]) setTrip(false);
  }, [trip, n]);

  const here = landmarksAt(n);
  const near = LANDMARKS.filter((l) => l.e >= n - 3 && l.e <= n + 1);
  const prefix = prefixOf(n);
  const word = wordOf(n);
  const f = facesOf(10, n);
  const unitTex = (t) => `${t}\\ \\text{m}`;
  const formula = [
    unitTex(`10^{${n}}`),
    f.fraction && unitTex(`\\dfrac{1}{${decimalTex(10, -n)}}`),
    unitTex(f.decimal),
    prefix && `1\\ \\text{${prefix.unit}}`,
  ]
    .filter(Boolean)
    .join(' = ');

  const placed = near.map((l) => {
    const same = landmarksAt(l.e);
    const i = same.indexOf(l);
    const k = l.e - n;
    const x = k === 0 ? (i - (same.length - 1) / 2) * (BOX + 16) : k < 0 ? -(BOX / 2 + 34 + (-k - 1) * 34) + i * 16 : 0;
    return { l, k, scale: k > 0 ? 1.4 : 10 ** k, x };
  });

  return (
    <Atelier
      id="power-winch"
      formula={<Tex>{formula}</Tex>}
      data={data}
      side={
        <>
          <Faces a={10} n={n} title="Le mètre puissance n" />
          <Panel title="Son nom" className="pa-name" data-lab-prefix={prefix?.name ?? ''}>
            {prefix ? (
              <p>
                <b>{prefix.name}</b> : <Tex>{`1\\ \\text{${prefix.unit}} = 10^{${n}}\\ \\text{m}`}</Tex>
              </p>
            ) : (
              <p className="pa-soft">Pas de préfixe pour ce cran.</p>
            )}
            {word && <p className="pa-word">C’est {word}.</p>}
          </Panel>
          <Panel title="L’exposant, c’est le nombre de crans" className="pa-crans">
            <div className="pa-crans__row" aria-hidden="true">
              {range(Math.min(Math.abs(n), 22)).map((i) => (
                <i key={i} className={n > 0 ? 'is-up' : 'is-down'} style={{ animationDelay: `${i * 30}ms` }} />
              ))}
              {n === 0 && <b className="pa-one">1</b>}
            </div>
            <p>
              <Say>
                {n === 0
                  ? 'Zéro cran : $10^{0}\\ \\text{m} = 1\\ \\text{m}$.'
                  : `$${Math.abs(n)}$ ${Math.abs(n) > 1 ? 'crans' : 'cran'} ${n > 0 ? 'vers le grand' : 'vers le petit'} : ${n > 0 ? '$\\times 10$' : '$\\div 10$'} à chaque fois.`}
              </Say>
            </p>
          </Panel>
          <Ideas items={IDEAS.zoom} />
        </>
      }
    >
      {tabs}
      <div
        className="pa-viewer"
        tabIndex={0}
        aria-label="La fenêtre du zoom : flèches ← → ou molette"
        onWheel={(e) => {
          const now = Date.now();
          if (now - lastWheel.current < 260 || !e.deltaY) return;
          lastWheel.current = now;
          setN(n + (e.deltaY > 0 ? 1 : -1));
        }}
        onKeyDown={(e) => {
          const d = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 }[e.key];
          if (!d) return;
          e.preventDefault();
          setN(n + d);
        }}
        data-lab-viewer={n}
      >
        <div className={`pa-sky is-${n < -3 ? 'micro' : n < 5 ? 'human' : 'space'}`} />
        <div className="pa-ground" />
        {placed.map(({ l, k, scale, x }) => (
          <div
            key={l.id}
            className={`pa-thing${k === 0 ? ' is-here' : k > 0 ? ' is-big' : ' is-small'}`}
            style={{ transform: `translateX(${x}px) scale(${scale})` }}
            data-lab-thing={l.id}
          >
            <Pic id={l.id} />
          </div>
        ))}
        <div className="pa-watermark" aria-hidden="true">
          <Tex>{`10^{${n}}`}</Tex>
        </div>
        <div className="pa-measure" aria-hidden="true">
          <i className="pa-measure__bar" />
          <Tex>{`10^{${n}}\\ \\text{m}`}</Tex>
        </div>
        <div className="pa-caption" data-lab-caption>
          {here.length ? (
            here.map((l) => (
              <p key={l.id}>
                <b>{l.label}</b> <span>{l.size}</span>
              </p>
            ))
          ) : (
            <p className="pa-soft">Ici, rien de connu : zoome encore.</p>
          )}
        </div>
      </div>
      <div className="pa-controls">
        <Go quiet onClick={() => setN(n - 1)} disabled={n <= ZOOM[0]} data-lab-zoom="in">
          ◂ Plus petit <Tex>{'\\div 10'}</Tex>
        </Go>
        <Go
          quiet
          onClick={() => setN(nextLandmark(n, -1) ?? n)}
          disabled={nextLandmark(n, -1) === null}
          data-lab-jump="prev"
        >
          ⏮ Chose d’avant
        </Go>
        <Go
          onClick={() => {
            if (!trip && n >= ZOOM[1]) put({ zoom: ZOOM[0] });
            setTrip(!trip);
          }}
          data-lab-trip={trip ? 'on' : 'off'}
          title="De l’atome à Andromède, un cran par seconde"
        >
          {trip ? '⏸ Pause' : '▶ Le grand voyage'}
        </Go>
        <Go
          quiet
          onClick={() => setN(nextLandmark(n, 1) ?? n)}
          disabled={nextLandmark(n, 1) === null}
          data-lab-jump="next"
        >
          Chose suivante ⏭
        </Go>
        <Go quiet onClick={() => setN(n + 1)} disabled={n >= ZOOM[1]} data-lab-zoom="out">
          <Tex>{'\\times 10'}</Tex> Plus grand ▸
        </Go>
      </div>
      <Ruler n={n} onSet={setN} onPick={(l) => setN(l.e)} />
    </Atelier>
  );
}

// ───────────────────────── view 2: « Combien de fois plus grand ? » ─────────────────────────

function CompareView({ s, put, play, tabs, data }) {
  const pair = pairSet(s.pair);
  const A = landmarkOf(pair.a);
  const B = landmarkOf(pair.b);
  const c = compareOf(A.e, B.e);
  const setPair = (next) => put({ pair: { ...pair, ...next } });
  const pick = (l) => {
    play?.('select');
    setPair({ [pair.slot]: l.id, slot: pair.slot === 'a' ? 'b' : 'a' });
  };
  const minus = B.e < 0 ? `(${B.e})` : `${B.e}`;
  const value = Math.abs(c.k) <= 9 ? ` = ${decimalTex(10, c.k)}` : '';
  const formula = `\\dfrac{10^{${A.e}}}{10^{${B.e}}} = 10^{${A.e} - ${minus}} = 10^{${c.k}}${value}`;
  const slot = (id, L) => (
    <button
      type="button"
      className={`pa-slot pa-slot--${id}${pair.slot === id ? ' is-on' : ''}`}
      onClick={() => setPair({ slot: id })}
      aria-pressed={pair.slot === id}
      data-lab-slot={id}
    >
      <span className="pa-slot__tag">{id === 'a' ? 'En haut' : 'En bas'}</span>
      <Pic id={L.id} className="pa-slot__pic" />
      <b>{L.label}</b>
      <small>{L.size}</small>
      <Tex>{`10^{${L.e}}\\ \\text{m}`}</Tex>
    </button>
  );
  const row = (name, wheels) => (
    <div className="pa-cmp__row" data-lab-cmp-row={name}>
      {wheels.length ? (
        wheels.map((w, i) => (
          <Wheel
            key={`${A.id}-${B.id}-${i}`}
            row={name}
            a={10}
            from={w.from}
            gone={w.gone}
            style={{ animationDelay: `${300 + i * 90}ms` }}
          />
        ))
      ) : (
        <span className="pa-soft">aucune roue</span>
      )}
    </div>
  );
  return (
    <Atelier
      id="power-winch"
      formula={<Tex>{formula}</Tex>}
      data={data}
      side={
        <>
          <Panel title="Ce que ça veut dire" className="pa-says" data-lab-says>
            <p>
              <Say>{compareSays(A, B)}</Say>
            </p>
            {c.k < 0 && (
              <p className="pa-soft">
                <Say>{`Dans ce sens, le quotient est $10^{${c.k}}${value}$ : plus petit que $1$.`}</Say>
              </p>
            )}
          </Panel>
          <Panel title="La règle à l’œuvre" className="pa-rule">
            <p>
              <Tex>{'\\dfrac{10^{a}}{10^{b}} = 10^{a-b}'}</Tex>
            </p>
            <p className="pa-soft">
              <Say>
                {`Diviser par $10^{${B.e}}$, c’est retourner ses roues. ${c.pairs ? `${plural(c.pairs, 'paire')} s’annule${c.pairs > 1 ? 'nt' : ''}.` : 'Aucune paire ne s’annule.'} Il reste $${Math.abs(c.k)}$ ${Math.abs(c.k) > 1 ? 'roues' : 'roue'}.`}
              </Say>
            </p>
          </Panel>
          <Go
            quiet
            onClick={() => {
              play?.('ui');
              setPair({ a: pair.b, b: pair.a });
            }}
            data-lab-swap
          >
            ⇅ Échanger le haut et le bas
          </Go>
        </>
      }
    >
      {tabs}
      <div className="pa-cmp__slots">
        {slot('a', A)}
        <div className="pa-cmp__div">
          <Tex>{'\\div'}</Tex>
          <span className="pa-cmp__k" data-lab-k={c.k}>
            <Tex>{`${c.k >= 0 ? '\\times' : '\\div'}\\ ${timesTex(Math.abs(c.k))}`}</Tex>
          </span>
        </div>
        {slot('b', B)}
      </div>
      <p className="pa-hint">Touche un dessin sur la règle : il va dans la case entourée.</p>
      <div
        className={`pa-cmp__wheels${Math.max(c.up.length, c.down.length) > 14 ? ' is-many' : ''}`}
        key={`${A.id}-${B.id}`}
      >
        <span className="pa-cmp__label">
          <Tex>{'\\times 10'}</Tex>
        </span>
        {row('up', c.up)}
        <span className="pa-cmp__label">
          <Tex>{'\\div 10'}</Tex>
        </span>
        {row('down', c.down)}
      </div>
      <p className="pa-hint">
        Roues pleines : celles du haut. Roues en pointillés : celles du bas, retournées par la division.
      </p>
      <div className="pa-bottom">
        <Ruler n={null} onPick={pick} marked={{ [A.id]: 'a', [B.id]: 'b' }} span={[A.e, B.e]} />
      </div>
    </Atelier>
  );
}

// ───────────────────────── view 3: the winch ─────────────────────────

const FLOOR = 25;
const FLOORS = range(2 * WHEELS + 1).map((i) => WHEELS - i);

function Stack({ e, a, label, tag }) {
  const { row, count } = stackOf(e);
  return (
    <div className="pa-stack" data-lab-stack={tag}>
      <div className="pa-stack__up">
        {row === 'up' && range(count).map((i) => <Wheel key={i} row="up" a={a} small />)}
      </div>
      <div className="pa-stack__line" />
      <div className="pa-stack__down">
        {row === 'down' && range(count).map((i) => <Wheel key={i} row="down" a={a} small />)}
      </div>
      <span className="pa-stack__label">{label}</span>
    </div>
  );
}

function WinchView({ s, put, play, tabs, data }) {
  const w = winchSet(s.winch);
  const a = w.base;
  const n = winchExp(w);
  const pairs = Math.min(w.up, w.down);
  const [vanish, setVanish] = useState(null);
  const [drag, setDrag] = useState(null);
  const dragRef = useRef(null);
  dragRef.current = drag;
  const setW = (next) => put((old) => ({ winch: { ...winchSet(old.winch), ...next } }));

  useEffect(() => {
    if (!vanish) return undefined;
    const t = setTimeout(() => {
      put((old) => {
        const o = winchSet(old.winch);
        return { winch: { ...o, up: o.up - vanish.up.length, down: o.down - vanish.down.length } };
      });
      setVanish(null);
    }, 380);
    return () => clearTimeout(t);
  }, [vanish, put]);

  const cancel = (from, i) => {
    if (vanish) return;
    const other = from === 'up' ? 'down' : 'up';
    if (!w[other]) return;
    play?.('pair');
    setVanish({ [from]: [i], [other]: [0] });
  };
  const simplify = () => {
    if (!pairs || vanish) return;
    play?.('pair');
    const k = simplified(w);
    setVanish({ up: range(w.up - k.up), down: range(w.down - k.down) });
  };
  const add = (row, d) => {
    if (vanish) return;
    const v = w[row] + d;
    if (v < 0 || v > WHEELS) return;
    play?.('tick', v);
    setW({ [row]: v });
  };

  const dragging = !!drag;
  useEffect(() => {
    if (!dragging) return undefined;
    const move = (e) => setDrag((d) => d && { ...d, x: e.clientX, y: e.clientY });
    const up = (e) => {
      const d = dragRef.current;
      setDrag(null);
      if (!d || e.type !== 'pointerup') return;
      const spot = document.elementFromPoint(e.clientX, e.clientY);
      const row = spot?.closest?.('[data-lab-row]')?.dataset.labRow;
      if (row && row !== d.from) cancel(d.from, d.i);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
    return () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
    };
  });

  const wheelRow = (row) => (
    <div className="pa-row" data-lab-row={row}>
      {range(w[row]).map((i) => (
        <Wheel
          key={i}
          row={row}
          a={a}
          gone={vanish?.[row]?.includes(i)}
          role="button"
          tabIndex={0}
          aria-label={`Une roue ${row === 'up' ? 'fois' : 'divisé par'} ${a} : glisse-la sur l’autre ligne, ou Entrée`}
          data-lab-wheel={row}
          data-lifted={drag && drag.from === row && drag.i === i ? 'yes' : undefined}
          onPointerDown={(e) => {
            if (vanish) return;
            e.preventDefault();
            setDrag({ from: row, i, x: e.clientX, y: e.clientY });
          }}
          onKeyDown={(e) => {
            if (e.key !== 'Enter' && e.key !== ' ') return;
            e.preventDefault();
            cancel(row, i);
          }}
        />
      ))}
      {!w[row] && <span className="pa-soft">{row === 'up' ? 'aucune roue × ' : 'aucune roue ÷ '}</span>}
    </div>
  );
  const steps = (row) => (
    <div className="pa-steps">
      <span className="pa-steps__label">
        {row === 'up' ? 'Au-dessus ' : 'En dessous '}
        <Tex>{`${row === 'up' ? '\\times' : '\\div'} ${a}`}</Tex>
      </span>
      <button
        type="button"
        onClick={() => add(row, -1)}
        disabled={!w[row]}
        data-lab-remove={row}
        aria-label="Enlever une roue"
      >
        −
      </button>
      <b>{w[row]}</b>
      <button
        type="button"
        onClick={() => add(row, 1)}
        disabled={w[row] >= WHEELS}
        data-lab-add={row}
        aria-label="Ajouter une roue"
      >
        +
      </button>
    </div>
  );

  let body;
  if (w.mode === 'wheels') {
    body = (
      <div className="pa-winch">
        <div className="pa-plate">
          {steps('up')}
          {wheelRow('up')}
          <div className="pa-line" />
          {wheelRow('down')}
          {steps('down')}
          <Go onClick={simplify} disabled={!pairs || !!vanish} data-lab-go>
            {pairs ? `Simplifier ▸ ${plural(pairs, 'paire')}` : 'Plus de paire à simplifier'}
          </Go>
          <p className="pa-hint">
            <Say>
              {pairs
                ? `Une roue $\\times ${a}$ et une roue $\\div ${a}$ valent $1$ ensemble : glisse l’une sur l’autre.`
                : 'Une roue, un étage : la cabine monte ou descend d’un cran par roue.'}
            </Say>
          </p>
        </div>
        <div className="pa-shaft" aria-label="La cabine">
          {FLOORS.map((k) => (
            <div
              key={k}
              className={`pa-floor${k === 0 ? ' is-one' : ''}${k === n ? ' is-here' : ''}`}
              style={{ top: (WHEELS - k) * FLOOR }}
              data-lab-floor={k}
            >
              <Tex>{`${a}^{${k}}`}</Tex>
            </div>
          ))}
          <div className="pa-cabin" style={{ top: (WHEELS - n) * FLOOR + 2 }} data-lab-cabin={n} aria-hidden="true">
            {/* the cable: from the top of the shaft down to the cabin, never longer */}
            <span style={{ top: -((WHEELS - n) * FLOOR + 2), height: (WHEELS - n) * FLOOR + 2 }} />
          </div>
        </div>
      </div>
    );
  } else if (w.mode === 'product') {
    const k = Math.min(Math.max(w.p, 0) + Math.max(w.q, 0), Math.max(-w.p, 0) + Math.max(-w.q, 0));
    body = (
      <div className="pa-product">
        <div className="pa-product__set">
          <Stepper
            name="p"
            label="Première pile"
            value={w.p}
            min={-6}
            max={6}
            show={<Tex>{`${a}^{${w.p}}`}</Tex>}
            onStep={(v) => setW({ p: v, merged: false })}
          />
          <Stepper
            name="q"
            label="Seconde pile"
            value={w.q}
            min={-6}
            max={6}
            show={<Tex>{`${a}^{${w.q}}`}</Tex>}
            onStep={(v) => setW({ q: v, merged: false })}
          />
          <Go
            onClick={() => {
              play?.('pair');
              setW({ merged: !w.merged });
            }}
            data-lab-merge={w.merged ? 'yes' : 'no'}
          >
            {w.merged ? '◂ Séparer les piles' : 'Fusionner les piles ▸'}
          </Go>
        </div>
        <div className={`pa-product__stage${w.merged ? ' is-merged' : ''}`}>
          <Stack e={w.p} a={a} tag="p" label={<Tex>{`${a}^{${w.p}}`}</Tex>} />
          <span className="pa-op">
            <Tex>{'\\times'}</Tex>
          </span>
          <Stack e={w.q} a={a} tag="q" label={<Tex>{`${a}^{${w.q}}`}</Tex>} />
          <span className="pa-op">
            <Tex>=</Tex>
          </span>
          {w.merged ? (
            <div className="pa-merged" data-lab-stack="merged">
              <div className="pa-stack__up">
                {range(Math.max(w.p, 0) + Math.max(w.q, 0)).map((i) => (
                  <Wheel key={i} row="up" a={a} small gone={i < k} from={i < Math.max(w.p, 0) ? 'a' : 'b'} />
                ))}
              </div>
              <div className="pa-stack__line" />
              <div className="pa-stack__down">
                {range(Math.max(-w.p, 0) + Math.max(-w.q, 0)).map((i) => (
                  <Wheel key={i} row="down" a={a} small gone={i < k} from={i < Math.max(-w.p, 0) ? 'a' : 'b'} />
                ))}
              </div>
              <span className="pa-stack__label">
                <Tex>{`${a}^{${n}}`}</Tex>
              </span>
            </div>
          ) : (
            <div className="pa-merged is-empty">
              <span className="pa-soft">Fusionne : les deux piles n’en font qu’une.</span>
            </div>
          )}
        </div>
        <p className="pa-hint">
          <Say>{`Multiplier, c’est empiler : $${Math.abs(w.p)} + ${Math.abs(w.q)}$ roues, ${plural(k, 'paire')} qui s’annule${k > 1 ? 'nt' : ''}. Les exposants s’ajoutent : $${w.p} + ${w.q < 0 ? `(${w.q})` : w.q} = ${n}$.`}</Say>
        </p>
      </div>
    );
  } else {
    body = (
      <div className="pa-product">
        <div className="pa-product__set">
          <Stepper
            name="r"
            label="La pile"
            value={w.r}
            min={-4}
            max={4}
            show={<Tex>{`${a}^{${w.r}}`}</Tex>}
            onStep={(v) => setW({ r: v })}
          />
          <Stepper
            name="times"
            label="Combien de copies"
            value={w.times}
            min={0}
            max={5}
            onStep={(v) => setW({ times: v })}
          />
        </div>
        <div className="pa-power__stage" key={`${w.r}-${w.times}`}>
          {w.times === 0 ? (
            <p className="pa-soft pa-big">
              <Say>{`Aucune copie : on reste sur $1$. $\\left(${a}^{${w.r}}\\right)^{0} = 1$.`}</Say>
            </p>
          ) : (
            range(w.times).map((i) => (
              <div key={i} className="pa-copy" style={{ animationDelay: `${i * 120}ms` }}>
                <Stack e={w.r} a={a} tag={`copy-${i}`} label={<Tex>{`${a}^{${w.r}}`}</Tex>} />
                {i < w.times - 1 && (
                  <span className="pa-op">
                    <Tex>{'\\times'}</Tex>
                  </span>
                )}
              </div>
            ))
          )}
        </div>
        <p className="pa-hint">
          <Say>{`La pile de $${Math.abs(w.r)}$ ${Math.abs(w.r) > 1 ? 'roues' : 'roue'} copiée $${w.times}$ fois : $${Math.abs(w.r)} \\times ${w.times} = ${Math.abs(n)}$ roues ${w.r < 0 ? '$\\div$' : '$\\times$'}. Les exposants se multiplient.`}</Say>
        </p>
      </div>
    );
  }

  return (
    <Atelier
      id="power-winch"
      formula={<Tex>{winchTex(w)}</Tex>}
      data={data}
      side={
        <>
          <Faces a={a} n={n} />
          <Panel title="La cabine" className="pa-says" data-lab-says>
            <p>
              <Say>
                {n === 0
                  ? `Au rez-de-chaussée : $${a}^{0} = 1$.`
                  : `${Math.abs(n)} ${Math.abs(n) > 1 ? 'étages' : 'étage'} ${n > 0 ? 'au-dessus de' : 'sous'} $1$ : $${a}^{${n}}$${n < 0 ? ', plus petit que $1$ mais jamais négatif' : ''}.`}
              </Say>
            </p>
          </Panel>
          <Ideas items={IDEAS[w.mode]} />
        </>
      }
    >
      {tabs}
      <div className="pa-toolbar">
        <Chips
          name="winch-mode"
          items={[
            { id: 'wheels', label: 'Les roues' },
            { id: 'product', label: 'Deux piles ×' },
            { id: 'power', label: 'Une pile copiée' },
          ]}
          on={w.mode}
          onPick={(m) => setW({ mode: m })}
        />
        <Chips
          name="winch-base"
          label="Roues de"
          items={BASES.map((b) => ({ id: b, label: String(b) }))}
          on={a}
          onPick={(b) => setW({ base: b })}
        />
      </div>
      {body}
      {drag &&
        createPortal(
          <div className={`pa-ghost pa-${drag.from}`} style={{ left: drag.x, top: drag.y }} aria-hidden="true">
            <Tex>{`${drag.from === 'up' ? '\\times' : '\\div'} ${a}`}</Tex>
          </div>,
          document.body,
        )}
    </Atelier>
  );
}

// ───────────────────────── view 4: in real life ─────────────────────────

function LifeView({ s, put, play, tabs, data }) {
  const L = s.life ?? {};
  const { sit, n, base } = lifeSet(L);
  const read = sit.read(n, base);
  const f = facesOf(base, n);
  const setN = (v) => {
    play?.('tick', v);
    put((old) => {
      const o = old.life ?? {};
      return { life: { ...o, life: { ...(o.life ?? {}), [sit.id]: v } } };
    });
  };
  const formula = [f.power, f.fraction?.split(' = ')[1], f.decimal].filter(Boolean).join(' = ');
  return (
    <Atelier
      id="power-winch"
      formula={<Tex>{sit.id === 'free' ? formula : `${formula} \\quad\\longrightarrow\\quad ${read.value}`}</Tex>}
      data={data}
      situations={
        <Situations
          items={SITUATIONS}
          on={sit.id}
          onPick={(id) => {
            play?.('select');
            put((old) => ({ life: { ...(old.life ?? {}), sit: id } }));
          }}
        />
      }
      side={
        <>
          <Faces a={base} n={n} />
          <Panel title="Ce qui se passe" className="pa-says" data-lab-says>
            <p>
              <Say>{read.says}</Say>
            </p>
          </Panel>
        </>
      }
    >
      {tabs}
      <div className="pa-life__head">
        <b>{sit.name}</b>
        <span className="pa-soft">{sit.line}</span>
        {sit.id === 'free' && (
          <Chips
            name="life-base"
            label="Base"
            items={LIFE_BASES.map((b) => ({ id: b, label: String(b) }))}
            on={base}
            onPick={(b) => put((old) => ({ life: { ...(old.life ?? {}), freeBase: b } }))}
          />
        )}
      </div>
      <div className="pa-life__pic" key={sit.id}>
        <LifePic sit={sit} n={n} lo={sit.min} hi={sit.max} />
        <span className="pa-life__value" data-lab-life-value>
          <Tex>{read.value}</Tex>
        </span>
      </div>
      <Slider
        name="n"
        label="L’exposant"
        value={n}
        min={sit.min}
        max={sit.max}
        show={<Tex>{`n = ${n}`}</Tex>}
        onChange={setN}
      />
      <div className="pa-life__marks">
        {sit.marks.map((m) => (
          <button
            key={m.n}
            type="button"
            className={`pa-pin${m.n === n ? ' is-on' : ''}`}
            onClick={() => setN(m.n)}
            data-lab-mark={m.n}
          >
            <Tex>{`n = ${m.n}`}</Tex> {m.text}
          </button>
        ))}
        {!sit.marks.length && (
          <>
            {[-3, -1, 0, 1, 3]
              .filter((k) => k >= sit.min && k <= sit.max)
              .map((k) => (
                <button
                  key={k}
                  type="button"
                  className={`pa-pin${k === n ? ' is-on' : ''}`}
                  onClick={() => setN(k)}
                  data-lab-mark={k}
                >
                  <Tex>{`${base}^{${k}}`}</Tex>
                </button>
              ))}
          </>
        )}
      </div>
    </Atelier>
  );
}

// ───────────────────────── view 5: the table ─────────────────────────

function TableView({ s, put, play, tabs, data }) {
  const t = tableSet(s.table);
  const a = t.base;
  const cells = rowOf(a);
  const setT = (next) => put((old) => ({ table: { ...(old.table ?? {}), ...next } }));
  const go = (k) => {
    play?.('tick', k);
    setT({ tn: k });
  };
  const f = facesOf(a, t.n);
  return (
    <Atelier
      id="power-winch"
      formula={<Tex>{[f.power, f.fraction?.split(' = ')[1], f.decimal].filter(Boolean).join(' = ')}</Tex>}
      data={data}
      side={
        <>
          <Faces a={a} n={t.n} />
          <Panel title="Le motif" className="pa-says">
            <p>
              <Say>{`Chaque case vers la droite : $\\times ${a}$. Vers la gauche : $\\div ${a}$.`}</Say>
            </p>
            <p className="pa-soft">
              <Say>{`Donc à gauche de $${a}^{1} = ${a}$ il y a $${a} \\div ${a} = 1$ : c’est $${a}^{0}$.`}</Say>
            </p>
          </Panel>
        </>
      }
    >
      {tabs}
      <div className="pa-toolbar">
        <Chips
          name="table-base"
          label="Base"
          items={LIFE_BASES.map((b) => ({ id: b, label: String(b) }))}
          on={a}
          onPick={(b) => setT({ tbase: b })}
        />
        <Stepper name="tn" label="L’exposant" value={t.n} min={TABLE[0]} max={TABLE[1]} onStep={go} />
      </div>
      <div className="pa-table" role="group" aria-label="La table des puissances">
        <div className="pa-table__hops pa-table__hops--up" aria-hidden="true">
          {cells.slice(1).map((c) => (
            <span key={c.n} className={c.n <= t.n && c.n > 0 ? 'is-lit' : ''}>
              <Tex>{`\\times ${a}`}</Tex>
            </span>
          ))}
        </div>
        <div className="pa-table__cells">
          {cells.map((c) => (
            <button
              key={c.n}
              type="button"
              className={`pa-cell${c.n === t.n ? ' is-on' : ''}${c.n === 0 ? ' is-one' : ''}${c.n < 0 ? ' is-neg' : ''}`}
              onClick={() => go(c.n)}
              aria-pressed={c.n === t.n}
              data-lab-cell={c.n}
            >
              <span className="pa-cell__power">
                <Tex>{c.power}</Tex>
              </span>
              <span className="pa-cell__value">
                <Tex>{c.value}</Tex>
              </span>
            </button>
          ))}
        </div>
        <div className="pa-table__hops pa-table__hops--down" aria-hidden="true">
          {cells.slice(1).map((c) => (
            <span key={c.n} className={c.n <= 0 && c.n > t.n ? 'is-lit' : ''}>
              <Tex>{`\\div ${a}`}</Tex>
            </span>
          ))}
        </div>
      </div>
      <div className={`pa-chain${t.n < 0 ? ' is-left' : ''}`} key={`${a}-${t.n}`} data-lab-chain={t.n}>
        {t.n === 0 ? (
          <>
            <span className="pa-chain__ghost">
              <Tex>{`${a}^{-1}`}</Tex>
            </span>
            <span className="pa-chain__op is-down">
              <Tex>{`\\div ${a}`}</Tex>
              <i>⟵</i>
            </span>
            <span className="pa-chain__pill is-one">
              <Tex>1</Tex>
            </span>
            <span className="pa-chain__op is-up">
              <Tex>{`\\times ${a}`}</Tex>
              <i>⟶</i>
            </span>
            <span className="pa-chain__ghost">
              <Tex>{`${a}^{1}`}</Tex>
            </span>
          </>
        ) : (
          <>
            <span className="pa-chain__pill is-one">
              <Tex>1</Tex>
            </span>
            {chainOf(a, t.n).map((h, i) => (
              <span key={i} className="pa-chain__step" style={{ animationDelay: `${i * 140}ms` }}>
                <span className={`pa-chain__op ${t.n > 0 ? 'is-up' : 'is-down'}`}>
                  <Tex>{h.op}</Tex>
                  <i>{t.n > 0 ? '⟶' : '⟵'}</i>
                </span>
                <span className={`pa-chain__pill${i === Math.abs(t.n) - 1 ? ' is-end' : ''}`}>
                  <Tex>{h.value}</Tex>
                </span>
              </span>
            ))}
          </>
        )}
      </div>
      <p className="pa-hint pa-table__say" data-lab-says>
        <Say>{tableSays(a, t.n)}</Say>
      </p>
    </Atelier>
  );
}

// ───────────────────────── the atelier ─────────────────────────

const VIEW = { zoom: ZoomView, compare: CompareView, winch: WinchView, life: LifeView, table: TableView };

export function PowerAtelier({ state, setState, play }) {
  const s = state ?? {};
  const view = viewOf(s);
  const put = useRef(null);
  put.current = (patch) =>
    setState((old) => {
      const o = old ?? {};
      return { ...o, ...(typeof patch === 'function' ? patch(o) : patch) };
    });
  const [stablePut] = useState(() => (patch) => put.current(patch));

  const w = winchSet(s.winch);
  const pair = pairSet(s.pair);
  const life = lifeSet(s.life ?? {});
  const table = tableSet(s.table);
  const ea = landmarkOf(pair.a).e;
  const eb = landmarkOf(pair.b).e;
  const n = { zoom: zoomSet(s.zoom), compare: ea - eb, winch: winchExp(w), life: life.n, table: table.n }[view];
  const base = { zoom: 10, compare: 10, winch: w.base, life: life.base, table: table.base }[view];
  const data = {
    'data-lab-view': view,
    'data-lab-n': n,
    'data-lab-base': base,
    'data-lab-situation': life.sit.id,
    'data-lab-up': w.up,
    'data-lab-down': w.down,
    'data-lab-mode': w.mode,
    'data-lab-a': ea,
    'data-lab-b': eb,
    'data-lab-ratio': ea - eb,
  };
  const tabs = (
    <Tabs
      items={VIEWS}
      on={view}
      onPick={(v) => {
        play?.('ui');
        stablePut({ view: v });
      }}
    />
  );
  const View = VIEW[view];
  return <View s={s} put={stablePut} play={play} tabs={tabs} data={data} />;
}
