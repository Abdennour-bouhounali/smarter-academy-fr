/**
 * « L’ATELIER DES PREMIERS » — the workbench's tool of its lesson (`tools.js`) (id `prime-atelier`; it
 * replaces the first lab's « échelle des facteurs »). One whole number of his (2 … 9 999, or a real situation of his
 * week) seen five ways, as the kit's tabs:
 *   Arbres      two factor trees side by side: he clicks a golden bud and chooses ANY split, clicks a node to cut it
 *               back; two different paths end on the same prime leaves;
 *   Échelle     the ladder of successive divisions: a prime token dragged (or clicked) onto what is left — it holds
 *               and a rung is written, or the remainder shows; « Tout seul » tries 2, 3, 5 … by itself;
 *   Rectangles  n dots in rows of w: full rectangles, dots left over, every rectangle n can make (a prime: one line);
 *   Crible      the sieve of Eratosthenes up to 100, run by his own clicks;
 *   Diviseurs   the machine that builds a divisor from the prime exponents, and the wall of all of them.
 * Nothing is asked, judged, counted or kept: `state` lives while the lab is open. The mathematics and the words:
 * `../primeAtelier.js`; the drawings: `./primePictures.jsx`. The root carries the state (`data-lab-situation`,
 * `data-lab-n`, `data-lab-view`, `data-lab-prime`, `data-lab-factors`, …); every control its own `data-lab-…`.
 */
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import MathText from '../../../components/MathText';
import { isPrime } from '../../../gameworld/divisorIsles/factorLadder';
import { Atelier, Go, Panel, Situations, Stepper, Tabs, Tex } from './labKit';
import { Pic } from './primePictures';
import {
  MAX_N,
  MIN_N,
  SIEVE_MAX,
  SITUATIONS,
  bothWords,
  clampN,
  countTex,
  divisorFrom,
  divisorTex,
  divisorWords,
  divisorsOf,
  expsOf,
  factorsKey,
  groupWords,
  growAll,
  ladderOf,
  ladderWords,
  layOn,
  leafValues,
  nb,
  nextSieve,
  powTex,
  powersOf,
  primeStep,
  primeWords,
  primesUpTo,
  productTex,
  rectKey,
  rectOf,
  rectWords,
  rectanglesOf,
  sieveOf,
  sieveWords,
  situationOf,
  splitsOf,
  startDivisor,
  startTrees,
  startWidth,
  treeOf,
  treeWords,
  trialsTo,
  whitesOf,
} from '../primeAtelier';
import { texFr as tx } from '@smarter-academy/core';
import './primeAtelier.css';

const NB = ' ';
const VIEWS = [
  { id: 'tree', label: 'Arbres' },
  { id: 'ladder', label: 'Échelle' },
  { id: 'dots', label: 'Rectangles' },
  { id: 'sieve', label: 'Crible' },
  { id: 'divisors', label: 'Diviseurs' },
];
/** The colours of the sieve, one per number sieved (in his order). */
const INKS = ['#3b6fd4', '#e0763a', '#2fae6b', '#7b5bd6', '#19a3a8', '#e0524f', '#c08a1e', '#52608a'];
const TOKENS = 10;

/** Everything that belongs to the number: the trees, the ladder, the rectangle, the divisor — the number set anew. */
function freshFor(n, sit) {
  const trees = startTrees(n);
  const bud = treeOf(n, trees.b).buds[0];
  const pf = powersOf(n).flatMap(({ p, e }) => Array(e).fill(p));
  return {
    n,
    trees,
    bud: bud ? `b:${bud.path}` : null,
    laid: pf.length >= 3 ? pf.slice(0, 2) : [],
    tries: [],
    miss: null,
    w: startWidth(n),
    d: startDivisor(n, sit.d0),
  };
}
const EGGS = situationOf('eggs');
// the atelier opens ALIVE: the eggs, tree A grown, tree B split once with a bud chosen, two rungs on the ladder, a
// rectangle, 2 and 3 already sieved, a divisor built
const START = { sit: 'eggs', view: 'tree', sieved: [2, 3], ...freshFor(EGGS.n, EGGS) };

const inside = (el, px, py, pad = 18) => {
  const r = el?.getBoundingClientRect?.();
  return !!r && px >= r.left - pad && px <= r.right + pad && py >= r.top - pad && py <= r.bottom + pad;
};

function useSize(ref, fallback) {
  const [size, setSize] = useState(fallback);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver(([e]) =>
      setSize({ w: Math.max(120, Math.round(e.contentRect.width)), h: Math.max(80, Math.round(e.contentRect.height)) }),
    );
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);
  return size;
}

// ───────────────────────── a tree ─────────────────────────

function Tree({ name, tree, sel, onBud, onCut, onGrow, onReplant }) {
  const rows = tree.depth + 1;
  const yOf = (d) => ((d + 0.5) / rows) * 100;
  const at = Object.fromEntries(tree.nodes.map((nd) => [nd.path, nd]));
  const prime = tree.nodes.length === 1 && tree.done;
  return (
    <div className={`pa-treebox pa-treebox--${name}`}>
      <div className="pa-treebox__head">
        <b>Arbre {name.toUpperCase()}</b>
        <button
          type="button"
          className="pa-mini"
          onClick={onGrow}
          disabled={tree.done}
          data-lab-grow={name}
          aria-label={`Faire pousser l’arbre ${name.toUpperCase()} jusqu’au bout`}
        >
          Pousse tout ▸
        </button>
        <button
          type="button"
          className="pa-mini"
          onClick={onReplant}
          disabled={tree.nodes.length === 1}
          data-lab-replant={name}
        >
          Replanter
        </button>
      </div>
      <div
        className={`pa-tree${rows > 8 ? ' is-dense' : ''}${prime ? ' is-alone' : ''}`}
        data-lab-tree={name}
        data-lab-leaves={leafValues(tree).join(',')}
      >
        <svg className="pa-tree__lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          {tree.nodes
            .filter((nd) => nd.kids)
            .flatMap((nd) =>
              nd.kids.map((k) => (
                <line
                  key={k}
                  x1={nd.x * 100}
                  y1={yOf(nd.depth)}
                  x2={at[k].x * 100}
                  y2={yOf(at[k].depth)}
                  vectorEffect="non-scaling-stroke"
                />
              )),
            )}
        </svg>
        {tree.nodes.map((nd) => {
          const leaf = !nd.kids;
          const kind = leaf ? (nd.prime ? 'is-prime' : 'is-bud') : 'is-inner';
          const id = `${name}:${nd.path}`;
          return (
            <button
              key={`${nd.path}:${nd.v}`}
              type="button"
              className={`pa-node ${kind}${sel === id ? ' is-sel' : ''}`}
              style={{
                left: `calc(14px + ${nd.x} * (100% - 28px))`,
                top: `${yOf(nd.depth)}%`,
                '--d': nd.depth,
              }}
              disabled={leaf && nd.prime}
              onClick={() => (leaf ? onBud(nd.path) : onCut(nd.path))}
              aria-label={leaf ? (nd.prime ? `${nb(nd.v)}, premier` : `Casser ${nb(nd.v)}`) : `Recasser ${nb(nd.v)}`}
              data-lab-node={id}
              data-lab-bud={leaf && !nd.prime ? id : undefined}
            >
              {nb(nd.v)}
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ───────────────────────── the rectangle of dots ─────────────────────────

function Dots({ n, w, dot }) {
  const box = useRef(null);
  const { w: W, h: H } = useSize(box, { w: 520, h: 250 });
  const { q, r } = rectOf(n, w);
  const rows = q + (r ? 1 : 0);
  const cell = Math.min((W - 8) / w, (H - 36) / rows, 28);
  const each = cell >= 4 && n <= 2500;
  const gw = w * cell;
  const gh = rows * cell;
  const ox = (W - gw) / 2;
  const oy = 28 + (H - 32 - gh) / 2;
  const shape = (x, y, over, key, i) => {
    const s = cell * 0.78;
    const cx = x + cell / 2;
    const cy = y + cell / 2;
    const cls = `pa-dot${over ? ' is-over' : ''}`;
    const style = { '--i': Math.min(i, 40), fill: over ? undefined : dot.fill };
    if (dot.shape === 'square')
      return (
        <rect key={key} className={cls} style={style} x={cx - s / 2} y={cy - s / 2} width={s} height={s} rx={s / 6} />
      );
    if (dot.shape === 'egg')
      return <ellipse key={key} className={cls} style={style} cx={cx} cy={cy} rx={s * 0.4} ry={s / 2} />;
    return <circle key={key} className={cls} style={style} cx={cx} cy={cy} r={s / 2} />;
  };
  const dots = [];
  if (each) {
    for (let y = 0; y < q; y += 1)
      for (let x = 0; x < w; x += 1) dots.push(shape(ox + x * cell, oy + y * cell, false, `${x}:${y}`, y));
    for (let x = 0; x < r; x += 1) dots.push(shape(ox + x * cell, oy + q * cell, true, `o${x}`, q));
  }
  return (
    <div className="pa-dots" ref={box} data-lab-dots={rectKey({ w, q, r })}>
      <svg width={W} height={H} aria-hidden="true">
        {each ? (
          dots
        ) : (
          <>
            <rect
              className="pa-block"
              x={ox}
              y={oy}
              width={Math.max(2, gw)}
              height={Math.max(2, q * cell)}
              style={{ fill: dot.fill }}
            />
            {r ? (
              <rect
                className="pa-block is-over"
                x={ox}
                y={oy + q * cell}
                width={Math.max(2, r * cell)}
                height={Math.max(2, cell)}
              />
            ) : null}
          </>
        )}
        <rect className="pa-frame" x={ox - 2} y={oy - 2} width={gw + 4} height={q * cell + 4} rx="4" />
      </svg>
      <span className="pa-dots__w" style={{ left: W / 2, top: oy - 24 }}>
        <Tex>{`${tx(w)}`}</Tex> par rangée
      </span>
    </div>
  );
}

// ───────────────────────── the atelier ─────────────────────────

export function PrimeAtelier({ state, setState }) {
  const s = { ...START, ...(state ?? {}) };
  const sit = situationOf(s.sit);
  const n = s.n;
  const fs = powersOf(n);
  const prime = isPrime(n);
  const [typed, setTyped] = useState('');
  const [auto, setAuto] = useState(false);
  const [other, setOther] = useState(null);
  const [drag, setDrag] = useState(null);
  const drop = useRef(null);

  const put = (patch) => setState((w) => ({ ...START, ...(w ?? {}), ...patch }));
  const setN = (v) => {
    setAuto(false);
    setOther(null);
    const m = clampN(v);
    put({ sit: 'free', ...freshFor(m, situationOf('free')) });
  };
  const pick = (id) => {
    setAuto(false);
    setOther(null);
    const x = situationOf(id);
    put({ sit: id, ...freshFor(x.n, x) });
  };

  // —— the trees ——
  const ta = treeOf(n, s.trees.a);
  const tb = treeOf(n, s.trees.b);
  const treeBy = { a: ta, b: tb };
  const firstBud = (trees, prefer) => {
    for (const t of [prefer, prefer === 'a' ? 'b' : 'a']) {
      const b = treeOf(n, trees[t]).buds[0];
      if (b) return `${t}:${b.path}`;
    }
    return null;
  };
  const [selT, selP] = s.bud ? s.bud.split(':') : [null, null];
  const selNode = selT ? treeBy[selT]?.nodes.find((nd) => nd.path === selP && !nd.kids && !nd.prime) : null;
  const split = (t, path, d) => {
    const trees = { ...s.trees, [t]: { ...s.trees[t], [path]: d } };
    put({ trees, bud: firstBud(trees, t) });
  };
  const cut = (t, path) => {
    const kept = Object.fromEntries(Object.entries(s.trees[t]).filter(([p]) => !p.startsWith(path)));
    put({ trees: { ...s.trees, [t]: kept }, bud: `${t}:${path}` });
  };
  const grow = (t) => {
    const trees = { ...s.trees, [t]: growAll(n, s.trees[t], t === 'a' ? 'even' : 'small') };
    put({ trees, bud: firstBud(trees, t) });
  };

  // —— the ladder ——
  const ladder = ladderOf(n, s.laid);
  const left = ladder.left;
  const here = s.tries.filter((t) => t.m === left);
  const lay = (p) => {
    if (left === 1 || p < 2 || p > left) return;
    const t = layOn(left, p);
    if (t.r === 0) put({ laid: [...s.laid, p], miss: null });
    else put({ miss: t, tries: here.some((x) => x.p === p) ? s.tries : [...s.tries, t] });
  };
  const tokens = primesUpTo(Math.min(left, 400)).slice(0, TOKENS);
  const otherP = other && other <= left ? other : primeStep(tokens.at(-1) ?? 2, 1, Math.max(2, left));
  // « Tout seul »: the next trial of 2, 3, 5 … on what is left, one at a time
  const seq = auto && left > 1 ? trialsTo(left) : [];
  const nextTrial = seq.find((t) => t.r === 0 || !s.tries.some((y) => y.m === t.m && y.p === t.p));
  useEffect(() => {
    if (!auto) return undefined;
    if (!nextTrial) {
      setAuto(false);
      return undefined;
    }
    const t = setTimeout(
      () => {
        if (nextTrial.r === 0) put({ laid: [...s.laid, nextTrial.p], miss: null });
        else put({ miss: nextTrial, tries: [...s.tries, nextTrial] });
      },
      seq.length > 8 ? 150 : 420,
    );
    return () => clearTimeout(t);
  });

  // —— dragging a prime onto the ladder ——
  const live = useRef({});
  live.current = { drag, lay };
  const begin = (p, e) => {
    if (e.button > 0 || auto) return;
    e.preventDefault();
    setDrag({ p, sx: e.clientX, sy: e.clientY, px: e.clientX, py: e.clientY, live: false, over: false });
  };
  const dragging = drag != null;
  useEffect(() => {
    if (!dragging) return undefined;
    const move = (e) =>
      setDrag((d) => {
        if (!d) return d;
        const moved = d.live || Math.hypot(e.clientX - d.sx, e.clientY - d.sy) > 5;
        return {
          ...d,
          px: e.clientX,
          py: e.clientY,
          live: moved,
          over: moved && inside(drop.current, e.clientX, e.clientY),
        };
      });
    const up = () => {
      const d = live.current.drag;
      setDrag(null);
      if (d && (!d.live || d.over)) live.current.lay(d.p);
    };
    const cancel = () => setDrag(null);
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', cancel);
    return () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', cancel);
    };
  }, [dragging]);
  const keyClick = (fn) => (e) => {
    if (e.detail === 0) fn();
  };

  // —— the rectangle, the sieve, the divisors ——
  const rect = rectOf(n, Math.min(s.w, n));
  const rects = rectanglesOf(n);
  const sieve = sieveOf(s.sieved);
  const lastP = s.sieved.at(-1);
  const next = nextSieve(s.sieved);
  const whites = whitesOf(s.sieved).length;
  const sieveIt = (k) => {
    if (k < 2 || s.sieved.includes(k)) return;
    put({ sieved: [...s.sieved, k] });
  };
  const d = n % s.d === 0 ? s.d : 1;
  const exps = expsOf(fs, d);
  const setExp = (i, e) =>
    put({
      d: divisorFrom(
        fs,
        exps.map((x, j) => (j === i ? e : x)),
      ),
    });
  const divs = divisorsOf(n);

  // —— the formula line, live ——
  let formula;
  if (s.view === 'tree') {
    const leaves = leafValues(ta);
    formula = prime ? (
      <Tex>{`${tx(n)} = 1 \\times ${tx(n)}`}</Tex>
    ) : (
      <Tex>{`${tx(n)} = ${productTex(leaves)}${ta.done ? ` = ${powTex(fs)}` : ''}`}</Tex>
    );
  } else if (s.view === 'ladder') {
    const laid = ladder.rungs.map((r) => r.p);
    formula = (
      <Tex>
        {left === 1
          ? `${tx(n)} = ${productTex(laid)}${laid.length > 1 ? ` = ${powTex(fs)}` : ''}`
          : `${tx(n)} = ${laid.length ? `${productTex(laid)} \\times ` : ''}${tx(left)}`}
      </Tex>
    );
  } else if (s.view === 'dots') {
    formula = <Tex>{`${tx(n)} = ${tx(rect.w)} \\times ${tx(rect.q)}${rect.r ? ` + ${tx(rect.r)}` : ''}`}</Tex>;
  } else if (s.view === 'sieve') {
    const mult = lastP ? [2, 3, 4, 5].map((k) => k * lastP).filter((m) => m <= SIEVE_MAX) : [];
    formula = (
      <span className="pa-formula">
        {lastP ? (
          <Tex>{`${lastP} \\;\\to\\; ${mult.map((m) => `\\cancel{${m}}`).join(',\\ ')}${mult.length ? ',\\ \\ldots' : ''}`}</Tex>
        ) : null}
        <i className="pa-formula__sep" />
        <Tex>{`${whites} \\text{ nombres blancs}`}</Tex>
      </span>
    );
  } else {
    formula = (
      <span className="pa-formula">
        <Tex>{`${divisorTex(fs, exps)} = ${tx(d)}`}</Tex>
        <i className="pa-formula__sep" />
        <Tex>{`${countTex(fs)} \\text{ diviseurs}`}</Tex>
      </span>
    );
  }

  // —— what the side panel says ——
  const seen = {
    tree: [treeWords('A', ta), treeWords('B', tb), bothWords(ta, tb)],
    ladder: ladderWords(n, ladder, s.miss && s.miss.m === left ? s.miss : null),
    dots: rectWords(n, rect),
    sieve: sieveWords(s.sieved),
    divisors: divisorWords(n, d),
  }[s.view];
  const real =
    s.view === 'dots'
      ? rect.r
        ? `${groupWords(sit, rect.w, rect.q)}, et $${tx(rect.r)}$ de trop.`
        : `${groupWords(sit, rect.w, rect.q)}.`
      : `${groupWords(sit, d, n / d)}.`;

  const side = (
    <>
      <Panel title="Ton nombre" className="pa-number" data-lab-number>
        <div className="pa-number__row">
          <Stepper name="n" value={n} show={<Tex>{tx(n)}</Tex>} min={MIN_N} max={MAX_N} onStep={setN} />
        </div>
        <form
          className="pa-number__type"
          onSubmit={(e) => {
            e.preventDefault();
            if (typed) setN(Number(typed));
            setTyped('');
          }}
        >
          <input
            type="text"
            inputMode="numeric"
            value={typed}
            placeholder="Tape un nombre"
            aria-label="Tape un nombre de 2 à 9 999"
            onChange={(e) => setTyped(e.target.value.replace(/\D/g, '').slice(0, 4))}
            data-lab-input
          />
          <button type="submit" className="pa-mini" disabled={!typed} data-lab-input-go>
            OK
          </button>
          <button
            type="button"
            className="pa-mini"
            onClick={() => setN(2 + Math.floor(Math.random() * 998))}
            data-lab-go="random"
          >
            Au hasard
          </button>
        </form>
        <p className={`pa-verdict${prime ? ' is-prime' : ''}`} data-lab-prime-words>
          <MathText>{primeWords(n)}</MathText>
        </p>
      </Panel>
      <Panel title="Ce que tu vois" className="pa-seen" data-lab-words>
        {seen.map((t) => (
          <p key={t}>
            <MathText>{t}</MathText>
          </p>
        ))}
      </Panel>
      <Panel title="Dans la vraie vie" className="pa-real" data-lab-real>
        <div className="pa-real__head">
          <Pic id={sit.id} size={64} beat={`${sit.id}${n}`} />
          <p className="pa-real__group">
            <MathText>{real}</MathText>
          </p>
        </div>
        <p className="pa-real__fact">
          <MathText>{sit.fact}</MathText>
        </p>
      </Panel>
    </>
  );

  // —— the five views ——
  const treeView = (
    <div className="pa-view pa-view--tree">
      <div className="pa-trees">
        {['a', 'b'].map((t) => (
          <Tree
            key={t}
            name={t}
            tree={treeBy[t]}
            sel={s.bud}
            onBud={(path) => put({ bud: `${t}:${path}` })}
            onCut={(path) => cut(t, path)}
            onGrow={() => grow(t)}
            onReplant={() => put({ trees: { ...s.trees, [t]: {} }, bud: prime ? null : `${t}:` })}
          />
        ))}
      </div>
      <div className="pa-splitbar" data-lab-splitbar>
        {selNode ? (
          <>
            <span className="pa-splitbar__cap">
              Casser <Tex>{tx(selNode.v)}</Tex> en
            </span>
            {splitsOf(selNode.v).map(([x, y]) => (
              <button
                key={x}
                type="button"
                className="pa-split"
                onClick={() => split(selT, selP, x)}
                data-lab-split={`${selT}:${selP}:${x}`}
              >
                <Tex>{`${tx(x)} \\times ${tx(y)}`}</Tex>
              </button>
            ))}
          </>
        ) : (
          <span className="pa-splitbar__cap">
            {prime
              ? `${nb(n)} ne se casse pas en deux nombres plus petits.`
              : `Clique un bourgeon doré pour le casser, ou un nombre déjà cassé pour le recasser autrement.`}
          </span>
        )}
      </div>
      <div
        className="pa-leaves"
        data-lab-same={ta.done && tb.done ? (leafValues(ta).join() === leafValues(tb).join() ? 'yes' : 'no') : 'open'}
      >
        {['a', 'b'].map((t) => (
          <div key={t} className={`pa-leaves__row pa-leaves__row--${t}`}>
            <b>{t.toUpperCase()}</b>
            {leafValues(treeBy[t]).map((v, i) => (
              <span key={`${i}:${v}`} className={`pa-leaf${isPrime(v) ? '' : ' is-bud'}`}>
                <Tex>{tx(v)}</Tex>
              </span>
            ))}
          </div>
        ))}
        {ta.done && tb.done ? (
          <span className="pa-leaves__eq" aria-hidden="true">
            =
          </span>
        ) : null}
      </div>
    </div>
  );

  const ladderView = (
    <div className="pa-view pa-view--ladder">
      <div className="pa-ladder" data-lab-ladder={ladder.rungs.map((r) => r.p).join(',')}>
        {ladder.rungs.map((r, i) => (
          <div key={`${i}:${r.m}`} className="pa-rung">
            <span className="pa-rung__m">
              <Tex>{tx(r.m)}</Tex>
            </span>
            <span className="pa-rung__p">
              <Tex>{tx(r.p)}</Tex>
            </span>
          </div>
        ))}
        <div className={`pa-rung is-left${left === 1 ? ' is-one' : ''}`}>
          <span className="pa-rung__m">
            <Tex>{tx(left)}</Tex>
          </span>
          <span className="pa-rung__p" />
        </div>
      </div>
      <div className="pa-ladder__work">
        <div
          ref={drop}
          className={`pa-drop${drag?.over ? ' is-over' : ''}${left === 1 ? ' is-done' : ''}${s.miss && s.miss.m === left ? ' is-miss' : ''}`}
          data-lab-drop
          data-lab-left={left}
        >
          <small>{left === 1 ? 'Tout est divisé' : 'Ce qui reste à diviser'}</small>
          <b key={`${left}:${s.tries.length}`}>
            <Tex>{tx(left)}</Tex>
          </b>
          {s.miss && s.miss.m === left ? (
            <span className="pa-drop__miss" key={s.tries.length}>
              <Tex>{`${tx(left)} = ${tx(s.miss.p)} \\times ${tx(s.miss.q)} + ${tx(s.miss.r)}`}</Tex>
            </span>
          ) : null}
        </div>
        <div className="pa-tokens" data-lab-tokens>
          <span className="pa-tokens__cap">{`Glisse un premier${NB}:`}</span>
          {tokens.map((p) => (
            <button
              key={p}
              type="button"
              className={`pa-token${here.some((t) => t.p === p) ? ' is-tried' : ''}`}
              disabled={left === 1 || auto}
              onPointerDown={(e) => begin(p, e)}
              onClick={keyClick(() => lay(p))}
              aria-label={`Diviser par ${p}`}
              data-lab-drag={`p:${p}`}
            >
              <Tex>{tx(p)}</Tex>
            </button>
          ))}
        </div>
        <div className="pa-ladder__tools">
          {left > 30 ? (
            <div className="pa-other">
              <Stepper
                name="p"
                label="Un autre premier"
                value={otherP}
                show={<Tex>{tx(otherP)}</Tex>}
                min={2}
                max={left}
                onStep={(v) => setOther(primeStep(otherP, v > otherP ? 1 : -1, left))}
              />
              <button
                type="button"
                className="pa-mini"
                disabled={auto}
                onClick={() => lay(otherP)}
                data-lab-lay={otherP}
              >
                Poser
              </button>
            </div>
          ) : null}
          <Go onClick={() => setAuto(true)} disabled={left === 1 || auto} data-lab-go="auto">
            {auto ? 'Il essaie…' : 'Tout seul ▸'}
          </Go>
          <Go
            quiet
            onClick={() => {
              setAuto(false);
              put({ laid: [], tries: [], miss: null });
            }}
            disabled={!s.laid.length && !s.tries.length}
            data-lab-clear-ladder
          >
            Effacer
          </Go>
        </div>
        <div className="pa-trail" data-lab-trail={here.map((t) => `${t.p}r${t.r}`).join(',')}>
          {here.length ? (
            here.slice(-24).map((t) => (
              <span key={t.p} className="pa-trail__try">
                <Tex>{`\\div ${tx(t.p)}`}</Tex>
                <small>reste {nb(t.r)}</small>
              </span>
            ))
          ) : (
            <span className="pa-trail__none">Les essais qui tombent à côté s’alignent ici, avec leur reste.</span>
          )}
        </div>
      </div>
    </div>
  );

  const dotsView = (
    <div className="pa-view pa-view--dots">
      <div className="pa-dots__bar">
        <Stepper
          name="w"
          label="Points par rangée"
          value={rect.w}
          show={<Tex>{tx(rect.w)}</Tex>}
          min={1}
          max={n}
          onStep={(w) => put({ w })}
        />
        <button
          type="button"
          className="pa-mini"
          disabled={rect.r > 0 || rect.w === rect.q}
          onClick={() => put({ w: rect.q })}
          data-lab-turn
        >
          ⤾ Tourner
        </button>
        <p className="pa-dots__say">
          <MathText>
            {rect.r
              ? `$${tx(rect.q)}$ rangées pleines, $${tx(rect.r)}$ de trop`
              : `$${tx(rect.q)}$ ${rect.q >= 2 ? 'rangées' : 'rangée'} de $${tx(rect.w)}$`}
          </MathText>
        </p>
      </div>
      <Dots n={n} w={rect.w} dot={sit.dot} />
      <div className="pa-rects" data-lab-rects={rects.length}>
        <span className="pa-rects__cap">{rects.length === 1 ? 'Un seul rectangle' : `${rects.length} rectangles`}</span>
        {rects.map(([a, b]) => {
          const big = Math.max(a, b);
          return (
            <button
              key={a}
              type="button"
              className={`pa-rect${rect.r === 0 && (rect.w === a || rect.w === b) ? ' is-on' : ''}`}
              onClick={() => put({ w: rect.w === a ? b : a })}
              data-lab-rect-chip={`${a}x${b}`}
            >
              <svg width="26" height="20" aria-hidden="true">
                <rect x="1" y="1" width={Math.max(2, (24 * b) / big)} height={Math.max(2, (18 * a) / big)} rx="1.5" />
              </svg>
              <Tex>{`${tx(a)} \\times ${tx(b)}`}</Tex>
            </button>
          );
        })}
      </div>
    </div>
  );

  const sieveView = (
    <div className="pa-view pa-view--sieve">
      <div className="pa-sieve__bar">
        <Go onClick={() => sieveIt(next)} disabled={next == null} data-lab-go="sieve">
          {next == null ? 'Plus rien à barrer' : <MathText>{`Barrer les multiples de $${next}$ ▸`}</MathText>}
        </Go>
        <Go quiet onClick={() => put({ sieved: [] })} disabled={!s.sieved.length} data-lab-sieve-reset>
          Recommencer
        </Go>
        <span className="pa-sieve__hint">ou clique une case</span>
      </div>
      <div className="pa-sieve" data-lab-sieve={s.sieved.join(',')}>
        {sieve.map((c) => {
          const ink = c.by != null ? INKS[s.sieved.indexOf(c.by) % INKS.length] : null;
          const mine = c.sieved ? INKS[s.sieved.indexOf(c.k) % INKS.length] : null;
          const fresh = c.by != null && c.by === lastP;
          return (
            <button
              key={c.k}
              type="button"
              className={`pa-cell${c.one ? ' is-one' : ''}${c.by != null ? ' is-crossed' : ''}${c.sieved ? ' is-sieved' : ''}${fresh ? ' is-new' : ''}${c.k === n ? ' is-n' : ''}`}
              style={{ '--ink': ink ?? mine ?? undefined, '--i': fresh ? c.k / lastP : 0 }}
              disabled={c.one || c.sieved}
              onClick={() => sieveIt(c.k)}
              aria-label={`Barrer les multiples de ${c.k}`}
              data-lab-cell={c.k}
              data-lab-cell-state={c.one ? 'one' : c.sieved ? 'sieved' : c.by != null ? `x${c.by}` : 'white'}
            >
              {c.k}
            </button>
          );
        })}
      </div>
    </div>
  );

  const divisorsView = (
    <div className="pa-view pa-view--divisors">
      <div className="pa-exps">
        {fs.map(({ p, e }, i) => (
          <div key={p} className="pa-exps__row" role="group" aria-label={`Puissances de ${p}`}>
            <span className="pa-exps__cap">
              <Tex>{tx(p)}</Tex>
            </span>
            {Array.from({ length: e + 1 }, (_, k) => (
              <button
                key={k}
                type="button"
                className={`pa-exp${exps[i] === k ? ' is-on' : ''}`}
                onClick={() => setExp(i, k)}
                onKeyDown={(ev) => {
                  const dk = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[ev.key];
                  if (!dk) return;
                  ev.preventDefault();
                  setExp(i, Math.min(e, Math.max(0, exps[i] + dk)));
                }}
                data-lab-exp={`${p}:${k}`}
              >
                <Tex>{`${tx(p)}^{${k}}`}</Tex>
              </button>
            ))}
          </div>
        ))}
      </div>
      <div className="pa-pair" data-lab-pair={`${d}x${n / d}`}>
        <b className="pa-pair__d" key={`d${d}`}>
          <Tex>{tx(d)}</Tex>
        </b>
        <span>
          <Tex>{'\\times'}</Tex>
        </span>
        <b className="pa-pair__q" key={`q${d}`}>
          <Tex>{tx(n / d)}</Tex>
        </b>
        <span>
          <Tex>{`= ${tx(n)}`}</Tex>
        </span>
      </div>
      <div className={`pa-tiles${divs.length > 36 ? ' is-many' : ''}`} data-lab-tiles={divs.length}>
        {divs.map((x) => (
          <button
            key={x}
            type="button"
            className={`pa-tile${x === d ? ' is-on' : ''}${x === n / d && x !== d ? ' is-pair' : ''}`}
            onClick={() => put({ d: x })}
            data-lab-divisor={x}
          >
            {nb(x)}
          </button>
        ))}
      </div>
    </div>
  );

  const ghost =
    drag?.live && typeof document !== 'undefined'
      ? createPortal(
          <div className={`pa-ghost${drag.over ? ' is-over' : ''}`} style={{ left: drag.px, top: drag.py }}>
            <Tex>{tx(drag.p)}</Tex>
          </div>,
          document.body,
        )
      : null;

  const items = SITUATIONS.map((x) => ({ id: x.id, icon: <Pic id={x.id} size={30} />, name: x.name, line: x.line }));

  return (
    <Atelier
      id="prime-atelier"
      formula={formula}
      situations={<Situations items={items} on={s.sit} onPick={pick} />}
      side={side}
      data={{
        'data-lab-situation': s.sit,
        'data-lab-n': String(n),
        'data-lab-view': s.view,
        'data-lab-prime': prime ? 'yes' : 'no',
        'data-lab-factors': factorsKey(n),
        'data-lab-tree-a': leafValues(ta).join(','),
        'data-lab-tree-b': leafValues(tb).join(','),
        'data-lab-left': String(left),
        'data-lab-laid': ladder.rungs.map((r) => r.p).join(','),
        'data-lab-rect': rectKey(rect),
        'data-lab-sieved': s.sieved.join(','),
        'data-lab-white': String(whites),
        'data-lab-d': String(d),
        'data-lab-divisors': String(divs.length),
        'data-lab-stage': auto ? 'run' : 'idle',
        'data-lab-drag-state': drag?.live ? 'prime' : 'none',
      }}
    >
      <Tabs items={VIEWS} on={s.view} onPick={(view) => put({ view })} />
      <div className="pa-body" data-lab-view-on={s.view}>
        {s.view === 'tree' ? treeView : null}
        {s.view === 'ladder' ? ladderView : null}
        {s.view === 'dots' ? dotsView : null}
        {s.view === 'sieve' ? sieveView : null}
        {s.view === 'divisors' ? divisorsView : null}
      </div>
      {ghost}
    </Atelier>
  );
}
