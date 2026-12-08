/**
 * « L’ATELIER DES PARTS » — the workbench's tool of its lesson (`tools.js`) (id `share-atelier`). Fractions are
 * PARTS he cuts, takes, slides and pours, in five views (the kit's tabs), each of them a different way to SEE one of
 * the four operations:
 *   « Même découpe »       two bars he re-cuts until they share one cut, then slides one onto the other (+ or −)
 *   « Fraction de… »       the unit square cut in columns and rows: a fraction OF a fraction is where they cross
 *   « Du reste »           shares taken one after the other from a whole, each « du tout » or « du reste »
 *   « Combien de fois ? »  a cup poured into a quantity, jump after jump on a line: dividing is multiplying by the inverse
 *   « Priorités »          three fractions, two operations, parentheses: he clicks the operation he wants to do
 * A wall of seventeen situations of his week (« À moi » first) opens the view that fits with its numbers. Nothing is
 * asked, judged, counted or kept: `state` lives while the lab is open. Mathematics and words: `../shareAtelier.js`.
 * The hooks of a walk: the root carries the state (`data-lab-view`, `data-lab-situation`, then per view the attributes
 * listed in `dataOf`), every control its own `data-lab-…`.
 */
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import MathText from '../../../components/MathText';
import { Atelier, Chips, Go, Panel, Situations, Stepper, Tabs, Tex } from './labKit';
import { Picture } from './sharePictures';
import {
  MAX_PARTS,
  MAX_SHARES,
  NB,
  SITUATIONS,
  VIEWS,
  WORDS,
  chainTex,
  chainTrail,
  chainWords,
  divideOf,
  divideTex,
  divideWords,
  fTex,
  fixChain,
  fixShares,
  leftToRight,
  lineTex,
  nextOp,
  numText,
  partName,
  productOf,
  productTex,
  productWords,
  qty,
  restTex,
  restTrail,
  restWords,
  sameOf,
  sameTex,
  sameWords,
  settingsOf,
  situationOf,
  tokensOf,
  waitWords,
  wordOf,
} from '../shareAtelier';
import './shareAtelier.css';

const VIEW_IDS = VIEWS.map((v) => v.id);
const FIRST = { same: 'hike', product: 'recipe', rest: 'pocket', divide: 'bottles', chain: 'cake' };
// the atelier opens ALIVE: Emma's pocket money, the first quarter already taken (the second share follows by itself)
const START = {
  view: 'rest',
  sits: { ...FIRST },
  ...Object.fromEntries(VIEW_IDS.map((v) => [v, settingsOf(v, FIRST[v])])),
};
const TONES = ['a', 'b', 'c'];
const fStr = ([n, d]) => (d === 1 ? `${n}` : `${n}/${d}`);
const inside = (el, px, py, pad = 18) => {
  const r = el?.getBoundingClientRect?.();
  return !!r && px >= r.left - pad && px <= r.right + pad && py >= r.top - pad && py <= r.bottom + pad;
};
const Words = ({ lines }) =>
  lines.map((t) => (
    <p key={t}>
      <MathText>{t}</MathText>
    </p>
  ));

// ───────────────────────── a fraction he sets: numerator and denominator, each − + ─────────────────────────

function FracPick({ name, label, n, d, onSet, n0 = 1, n1 = 12, d0 = 1, d1 = 12, tone = 'a' }) {
  const set = (nn, dd) => onSet(Math.min(n1, Math.max(n0, nn)), Math.min(d1, Math.max(d0, dd)));
  const key = (e) => {
    const map = { ArrowUp: [1, 0], ArrowDown: [-1, 0], ArrowRight: [0, 1], ArrowLeft: [0, -1] };
    if (!map[e.key]) return;
    e.preventDefault();
    set(n + map[e.key][0], d + map[e.key][1]);
  };
  const row = (which, v, lo, hi) => (
    <span className="sh-pick__row">
      <button
        type="button"
        disabled={v <= lo}
        onClick={() => (which === 'n' ? set(n - 1, d) : set(n, d - 1))}
        aria-label="Moins"
        data-lab-step={`${name}.${which}-`}
      >
        −
      </button>
      <output data-lab-value={`${name}.${which}`}>
        <Tex>{v}</Tex>
      </output>
      <button
        type="button"
        disabled={v >= hi}
        onClick={() => (which === 'n' ? set(n + 1, d) : set(n, d + 1))}
        aria-label="Plus"
        data-lab-step={`${name}.${which}+`}
      >
        +
      </button>
    </span>
  );
  return (
    <div
      className={`sh-pick sh-tone--${tone}`}
      tabIndex={0}
      role="group"
      aria-label={label ?? name}
      onKeyDown={key}
      data-lab-frac={name}
    >
      {label ? <small className="sh-pick__label">{label}</small> : null}
      {row('n', n, n0, n1)}
      <i className="sh-pick__bar" />
      {row('d', d, d0, d1)}
    </div>
  );
}

// ───────────────────────── a bar cut in parts ─────────────────────────

function Bar({ parts, fill, tone, extra = 0, extraTone, hatch = 0, beat, barRef, label }) {
  return (
    <div className="sh-bar" ref={barRef} data-lab-bar={label}>
      {Array.from({ length: parts }, (_, i) => {
        const on = i < fill;
        const plus = !on && i < fill + extra;
        const cut = on && i >= fill - hatch;
        return (
          <span
            key={`${beat}-${i}`}
            className={`sh-part${on ? ` sh-tone--${tone} is-on` : ''}${plus ? ` sh-tone--${extraTone} is-on is-slid` : ''}${cut ? ' is-cut' : ''}`}
            style={{ '--i': i }}
          />
        );
      })}
    </div>
  );
}

// ───────────────────────── the atelier ─────────────────────────

export function ShareAtelier({ state, setState }) {
  const s = { ...START, ...(state ?? {}), sits: { ...START.sits, ...(state?.sits ?? {}) } };
  const view = VIEW_IDS.includes(s.view) ? s.view : 'rest';
  const sitId = s.sits[view];
  const sit = situationOf(sitId);
  const real = sit.view === view ? sit : null;
  const whole = real?.whole ?? null;
  const Q = (fr) => qty(fr, whole);

  const [run, setRun] = useState(null);
  const [drag, setDrag] = useState(null);
  const [note, setNote] = useState(null);
  const [show, setShow] = useState('both');
  const barA = useRef(null);
  const line = useRef(null);
  const square = useRef(null);

  const write = (fn) => setState((w) => fn({ ...START, ...(w ?? {}), sits: { ...START.sits, ...(w?.sits ?? {}) } }));
  const put = (v, patch) => write((w) => ({ ...w, [v]: { ...w[v], ...patch } }));

  // —— what plays by itself: the arrival, the pouring, the calculation ——
  const tick = (kind) => {
    if (kind === 'take')
      write((w) => ({ ...w, rest: { ...w.rest, taken: Math.min(w.rest.taken + 1, w.rest.shares.length) } }));
    if (kind === 'pour') write((w) => ({ ...w, divide: { ...w.divide, poured: w.divide.poured + 1 } }));
    if (kind === 'calc') write((w) => ({ ...w, chain: { ...w.chain, done: w.chain.done + 1 } }));
  };
  useEffect(() => {
    if (!run) return undefined;
    const t = setTimeout(() => {
      tick(run.kind);
      setRun(run.left > 1 ? { ...run, left: run.left - 1 } : null);
    }, run.ms);
    return () => clearTimeout(t);
  }, [run]);
  useEffect(() => {
    if (state == null) setRun({ kind: 'take', left: 1, ms: 1100 });
  }, []);
  const running = !!run;

  // —— the wall and the tabs ——
  const pick = (id) => {
    const n = situationOf(id);
    const v = n.view ?? view;
    setRun(null);
    setNote(null);
    write((w) => ({ ...w, view: v, sits: { ...w.sits, [v]: id }, [v]: settingsOf(v, id) }));
  };
  const items = SITUATIONS.map((x) => ({
    id: x.id,
    icon: <Picture id={x.icon ?? x.id} />,
    name: x.name,
    line: x.line,
  }));
  const onSit = real ? sitId : 'free';

  // —— dragging: bar B onto bar A, the square's corner, a cup onto the line ——
  const live = useRef({});
  const begin = (src, e) => {
    if (e.button > 0 || running) return;
    e.preventDefault();
    setDrag({ ...src, sx: e.clientX, sy: e.clientY, px: e.clientX, py: e.clientY, live: false });
  };
  const dragging = drag != null;
  useEffect(() => {
    if (!dragging) return undefined;
    const move = (e) => {
      setDrag((d) =>
        d
          ? { ...d, px: e.clientX, py: e.clientY, live: d.live || Math.hypot(e.clientX - d.sx, e.clientY - d.sy) > 4 }
          : d,
      );
      live.current.move?.(e);
    };
    const up = () => {
      const d = live.current.drag;
      setDrag(null);
      if (d) live.current.drop?.(d);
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

  // ═════════════════════════ « Même découpe » ═════════════════════════
  const sm = sameOf(s.same);
  const putSame = (patch) => put('same', { joined: false, ...patch });
  const join = () => {
    if (sm.shared) put('same', { joined: true });
    else setNote(`Les parts n’ont pas la même taille${NB}: recoupe d’abord.`);
  };
  const sameCut = () => putSame({ ka: sm.common / sm.b, kb: sm.common / sm.d });
  const equivs = (a, b, k, which) => {
    const max = Math.floor(MAX_PARTS / b);
    return (
      <div className={`sh-equiv sh-tone--${which === 'ka' ? 'a' : 'b'}`}>
        {Array.from({ length: Math.min(max, 6) }, (_, i) => i + 1).map((m) => {
          const hit = which === 'ka' ? b * m === sm.pb : b * m === sm.pa;
          return (
            <button
              key={m}
              type="button"
              className={`sh-equiv__chip${m === k ? ' is-on' : ''}${hit ? ' is-hit' : ''}`}
              onClick={() => putSame({ [which]: m })}
              data-lab-equiv={`${which}:${m}`}
            >
              <Tex>{`\\dfrac{${a * m}}{${b * m}}`}</Tex>
            </button>
          );
        })}
      </div>
    );
  };
  const sumParts = sm.op === '+' ? sm.na + sm.nb : sm.na - sm.nb;
  const resultUnits = sm.shared && sm.joined ? Math.max(1, Math.ceil(Math.abs(sumParts) / sm.pa)) : 1;
  const sameStage = () => (
    <div className="sh-same">
      <div className="sh-row sh-row--top">
        <Chips
          name="op"
          label="Opération"
          items={[
            { id: '+', label: '+ en tout' },
            { id: '−', label: '− il reste' },
          ]}
          on={sm.op}
          onPick={(op) => putSame({ op })}
        />
        <Go quiet onClick={sameCut} disabled={!sm.reachable || sm.shared} data-lab-go="same-cut">
          Même découpe d’un coup
        </Go>
      </div>
      {[
        ['a', sm.a, sm.b, sm.ka, sm.pa, sm.na, 'ka'],
        ['b', sm.c, sm.d, sm.kb, sm.pb, sm.nb, 'kb'],
      ].map(([tone, n, d, k, p, filled, which]) => (
        <div key={tone} className={`sh-barrow${sm.shared ? ' is-shared' : ''}`}>
          <FracPick
            name={tone === 'a' ? 'fa' : 'fb'}
            n={n}
            d={d}
            n1={d}
            tone={tone}
            onSet={(nn, dd) =>
              putSame(tone === 'a' ? { a: Math.min(nn, dd), b: dd, ka: 1 } : { c: Math.min(nn, dd), d: dd, kb: 1 })
            }
          />
          <div className="sh-barcol">
            <div className="sh-barhead">
              <b>{real?.labels?.[tone === 'a' ? 0 : 1] ?? (tone === 'a' ? 'Première barre' : 'Seconde barre')}</b>
              <span>
                <MathText>{`$\\dfrac{${n}}{${d}} = \\dfrac{${filled}}{${p}}$, en ${partName(p)}`}</MathText>
              </span>
            </div>
            <div className={`sh-barwrap${tone === 'b' && drag?.live && drag.kind === 'bar' ? ' is-lifted' : ''}`}>
              {tone === 'b' ? (
                <button
                  type="button"
                  className="sh-grip"
                  onPointerDown={(e) => begin({ kind: 'bar' }, e)}
                  onKeyDown={(e) => {
                    if (e.key === 'ArrowUp') join();
                    else if (e.key === 'ArrowDown') put('same', { joined: false });
                    else return;
                    e.preventDefault();
                  }}
                  onClick={(e) => e.detail === 0 && join()}
                  aria-label="Glisser cette barre sur la première"
                  data-lab-drag="bar"
                >
                  ⠿
                </button>
              ) : (
                <span className="sh-grip sh-grip--still" aria-hidden="true" />
              )}
              <Bar parts={p} fill={filled} tone={tone} beat={p} label={tone} barRef={tone === 'a' ? barA : undefined} />
            </div>
          </div>
          <Stepper
            name={which}
            label="Recouper en"
            value={k}
            min={1}
            max={Math.floor(MAX_PARTS / d)}
            onStep={(v) => putSame({ [which]: v })}
          />
        </div>
      ))}
      <div className="sh-equivs">
        <span className="sh-cap">La même part, autrement écrite</span>
        {equivs(sm.a, sm.b, sm.ka, 'ka')}
        {equivs(sm.c, sm.d, sm.kb, 'kb')}
      </div>
      <div className={`sh-result${sm.joined && sm.shared ? ' is-on' : ''}`} data-lab-result-bar>
        <span className="sh-cap">{sm.op === '+' ? 'Mises bout à bout' : 'La seconde retirée de la première'}</span>
        {sm.joined && sm.shared ? (
          Array.from({ length: resultUnits }, (_, u) => {
            const fillA = Math.max(0, Math.min(sm.pa, sm.na - u * sm.pa));
            const extra = sm.op === '+' ? Math.max(0, Math.min(sm.pa - fillA, sm.na + sm.nb - u * sm.pa - fillA)) : 0;
            const hatch = sm.op === '−' && u === 0 ? Math.min(sm.nb, sm.na) : 0;
            return (
              <Bar
                key={u}
                parts={sm.pa}
                fill={fillA}
                tone="a"
                extra={extra}
                extraTone="b"
                hatch={hatch}
                beat={`r${sm.pa}${u}`}
                label={`r${u}`}
              />
            );
          })
        ) : (
          <p className="sh-soft">
            {note && !sm.shared
              ? note
              : sm.shared
                ? `Même découpe${NB}: glisse la seconde barre sur la première.`
                : 'Recoupe les barres jusqu’à des parts de la même taille.'}
          </p>
        )}
      </div>
      <div className="sh-row sh-row--go">
        <Go onClick={join} disabled={sm.joined && sm.shared} data-lab-go="join">
          {sm.op === '+' ? 'Glisser ensemble ▴' : 'Retirer la seconde ▴'}
        </Go>
        <Go quiet onClick={() => putSame({ ka: 1, kb: 1 })} disabled={sm.ka === 1 && sm.kb === 1} data-lab-go="uncut">
          Effacer les recoupes
        </Go>
      </div>
    </div>
  );

  // ═════════════════════════ « Fraction de… » ═════════════════════════
  const pr = productOf(s.product);
  const S = pr.squares > 1 ? 196 : 290;
  const GAP = 12;
  const W = pr.squares * S + (pr.squares - 1) * GAP;
  const colW = S / pr.b;
  const rowH = S / pr.d;
  const productStage = () => (
    <div className="sh-product">
      <div className="sh-product__top">
        <FracPick
          name="cols"
          label="les … (colonnes)"
          n={pr.a}
          d={pr.b}
          n1={2 * pr.b}
          d1={6}
          tone="a"
          onSet={(a, b) => put('product', { a: Math.min(a, 2 * b), b })}
        />
        <div className="sh-count" data-lab-count>
          <b>
            <Tex>{`${pr.cells}`}</Tex>
          </b>
          <span>cases croisées</span>
          <span>
            <MathText>{`sur $${pr.total}$ dans un carré`}</MathText>
          </span>
        </div>
        <span className="sh-soft sh-product__hint">Tire le coin rond, ou règle les deux fractions.</span>
      </div>
      <div className="sh-product__mid">
        <FracPick
          name="rows"
          label="de … (lignes)"
          n={pr.c}
          d={pr.d}
          n1={pr.d}
          d1={6}
          tone="b"
          onSet={(c, d) => put('product', { c: Math.min(c, d), d })}
        />
        <div className="sh-square" ref={square} style={{ width: W, height: S }} data-lab-square={pr.squares}>
          <svg width={W} height={S} aria-label="Le carré unité coupé en lignes et en colonnes" role="img">
            {Array.from({ length: pr.squares }, (_, q) => (
              <g key={q} transform={`translate(${q * (S + GAP)} 0)`}>
                <rect width={S} height={S} className="sh-sq" />
                {Array.from({ length: pr.b }, (_, i) =>
                  Array.from({ length: pr.d }, (_2, j) => {
                    const col = q * pr.b + i;
                    const inCol = col < pr.a && show !== 'rows';
                    const inRow = j < pr.c && show !== 'cols';
                    const both = inCol && inRow && show === 'both';
                    return (
                      <rect
                        key={`${i}-${j}-${pr.a}-${pr.c}-${show}`}
                        x={i * colW + 1}
                        y={j * rowH + 1}
                        width={colW - 2}
                        height={rowH - 2}
                        rx="3"
                        className={`sh-cell${inCol ? ' is-col' : ''}${inRow ? ' is-row' : ''}${both ? ' is-both' : ''}`}
                        style={{ '--i': i + j }}
                        data-lab-cell={both ? 'both' : undefined}
                      />
                    );
                  }),
                )}
                <rect width={S} height={S} className="sh-sq__edge" />
              </g>
            ))}
          </svg>
          <button
            type="button"
            className="sh-corner"
            style={{
              left: Math.floor((pr.a - 1) / pr.b) * (S + GAP) + (((pr.a - 1) % pr.b) + 1) * colW,
              top: pr.c * rowH,
            }}
            onPointerDown={(e) => begin({ kind: 'corner' }, e)}
            onKeyDown={(e) => {
              const map = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1] };
              if (!map[e.key]) return;
              e.preventDefault();
              put('product', { a: pr.a + map[e.key][0], c: pr.c + map[e.key][1] });
            }}
            aria-label="Tirer le coin du croisement"
            data-lab-drag="corner"
          />
        </div>
      </div>
      <div className="sh-row sh-row--go">
        <Go
          quiet
          onClick={() => put('product', { a: pr.c, b: pr.d, c: pr.a, d: pr.b })}
          disabled={pr.a > pr.b}
          data-lab-go="swap"
        >
          ⇄ Échanger
        </Go>
        <Chips
          name="show"
          items={[
            { id: 'rows', label: 'les lignes' },
            { id: 'cols', label: 'les colonnes' },
            { id: 'both', label: 'le croisement' },
          ]}
          on={show}
          onPick={setShow}
        />
      </div>
    </div>
  );

  // ═════════════════════════ « Du reste » ═════════════════════════
  const shares = fixShares(s.rest.shares);
  const taken = Math.min(s.rest.taken ?? 0, shares.length);
  const trail = restTrail(shares);
  const leftNow = taken ? trail[taken - 1].after : [1, 1];
  const next = trail[taken];
  const putShare = (i, patch) => put('rest', { shares: shares.map((x, j) => (j === i ? { ...x, ...patch } : x)) });
  const RW = 520;
  const xOf = (fr) => (fr[0] / fr[1]) * RW;
  const segs = [];
  let at = [0, 1];
  trail.slice(0, taken).forEach((x, i) => {
    segs.push({ i, from: at, part: x.part });
    at = [at[0] * x.part[1] + x.part[0] * at[1], at[1] * x.part[1]];
  });
  const restStage = () => (
    <div className="sh-rest">
      <div className="sh-whole">
        <div className="sh-whole__head">
          <Picture id={real?.id ?? 'free'} size={40} />
          <b>{whole ? <MathText>{`Le tout${NB}: ${Q([1, 1])}`}</MathText> : 'Le tout'}</b>
          <span className="sh-soft">
            <MathText>{`Il reste $${fTex(leftNow)}$${whole ? `, ${Q(leftNow)}` : ''}`}</MathText>
          </span>
        </div>
        <div className="sh-rbar" style={{ width: RW }} data-lab-rbar>
          {segs.map((g) => (
            <span
              key={`${g.i}-${fStr(g.part)}`}
              className={`sh-seg sh-tone--${TONES[g.i]}`}
              style={{ left: xOf(g.from), width: xOf(g.part) }}
              data-lab-seg={`${g.i + 1}:${fStr(g.part)}`}
            >
              {xOf(g.part) > 44 ? <Tex>{fTex(g.part)}</Tex> : null}
            </span>
          ))}
          <span
            className="sh-seg sh-seg--left"
            style={{ left: RW - xOf(leftNow), width: xOf(leftNow) }}
            data-lab-seg="left"
          />
          {next
            ? Array.from({ length: next.d - 1 }, (_, k) => {
                const from = next.of === 'rest' ? RW - xOf(leftNow) : 0;
                const span = next.of === 'rest' ? xOf(leftNow) : RW;
                return (
                  <i
                    key={`${taken}-${k}-${next.d}`}
                    className="sh-cutline"
                    style={{ left: from + ((k + 1) * span) / next.d, '--i': k }}
                  />
                );
              })
            : null}
          {next ? (
            <span
              className={`sh-next sh-tone--${TONES[taken]}${next.over ? ' is-over' : ''}`}
              style={{ left: RW - xOf(leftNow), width: Math.min(xOf(next.asked), xOf(leftNow)) }}
              data-lab-next={fStr(next.asked)}
            />
          ) : null}
        </div>
        <div className="sh-ruler" style={{ width: RW }}>
          {next ? (
            <>
              <span
                className="sh-other"
                style={{ left: RW - xOf(leftNow), width: Math.min(xOf(next.ghost), xOf(leftNow)) }}
                data-lab-ghost={fStr(next.ghost)}
              />
              <span className="sh-other__say" style={{ left: Math.min(RW - xOf(leftNow), RW - 230) }}>
                <MathText>{`si c’était ${next.of === 'rest' ? 'du tout' : 'du reste'}${NB}: $${fTex(next.ghost)}$`}</MathText>
              </span>
            </>
          ) : null}
        </div>
      </div>
      <div className="sh-shares">
        {shares.map((x, i) => (
          <div
            key={i}
            className={`sh-share sh-tone--${TONES[i]}${i < taken ? ' is-taken' : ''}${i === taken ? ' is-next' : ''}`}
            data-lab-share={i + 1}
          >
            <div className="sh-share__head">
              <b>{real?.labels?.[i] ? `${i + 1}. ${real.labels[i]}` : `Part ${i + 1}`}</b>
              {i > 0 && shares.length > 1 ? (
                <button
                  type="button"
                  className="sh-x"
                  onClick={() =>
                    put('rest', { shares: shares.filter((_, j) => j !== i), taken: Math.min(taken, shares.length - 1) })
                  }
                  aria-label="Enlever cette part"
                  data-lab-remove={i + 1}
                >
                  ✕
                </button>
              ) : null}
            </div>
            <FracPick
              name={`share${i + 1}`}
              n={x.n}
              d={x.d}
              n1={x.d - 1}
              d0={2}
              tone={TONES[i]}
              onSet={(n, d) => putShare(i, { n: Math.min(n, d - 1), d })}
            />
            {i > 0 ? (
              <Chips
                name={`of${i + 1}`}
                items={[
                  { id: 'whole', label: 'du tout' },
                  { id: 'rest', label: 'du reste' },
                ]}
                on={x.of}
                onPick={(of) => putShare(i, { of })}
              />
            ) : (
              <span className="sh-share__of">du tout</span>
            )}
            <span className="sh-share__got">
              {i < taken ? <MathText>{`$= ${fTex(trail[i].part)}$ du tout`}</MathText> : 'pas encore prise'}
            </span>
          </div>
        ))}
        {shares.length < MAX_SHARES ? (
          <button
            type="button"
            className="sh-addshare"
            onClick={() => put('rest', { shares: [...shares, { n: 1, d: 2, of: 'rest' }] })}
            data-lab-add-share
          >
            + une part
          </button>
        ) : null}
      </div>
      <div className="sh-row sh-row--go">
        <Go onClick={() => tick('take')} disabled={!next || running} data-lab-go="take">
          {next ? `Prendre la part ${taken + 1} ▸` : 'Tout est pris'}
        </Go>
        <Go quiet onClick={() => put('rest', { taken: 0 })} disabled={!taken || running} data-lab-go="untake">
          Tout remettre
        </Go>
      </div>
    </div>
  );

  // ═════════════════════════ « Combien de fois ? » ═════════════════════════
  const dv = divideOf(s.divide);
  const poured = Math.min(s.divide.poured ?? 0, dv.whole);
  const cupV = dv.cup[0] / dv.cup[1];
  // the line reaches the quantity, and the cup that does not fit any more when there is one
  const top = Math.max(1, Math.ceil(Math.max(dv.T[0] / dv.T[1], dv.left[0] ? (dv.whole + 1) * cupV : 0) - 1e-9));
  const LW = 510;
  const X = (v) => 12 + (v / top) * LW;
  // a new quantity or a new cup: the line empties and the cups are poured again, one by one
  const pourAll = (w) => {
    put('divide', { poured: 0 });
    if (w) setRun({ kind: 'pour', left: w, ms: Math.max(120, Math.min(380, 3000 / w)) });
  };
  const refill = (patch) => {
    put('divide', patch);
    pourAll(divideOf({ ...dv, ...patch }).whole);
  };
  const pour = () => {
    if (poured < dv.whole) tick('pour');
  };
  const divideStage = () => (
    <div className="sh-divide">
      <div className="sh-row sh-row--picks">
        <FracPick
          name="total"
          label="la quantité"
          n={dv.a}
          d={dv.b}
          n1={6 * dv.b}
          d1={4}
          tone="a"
          onSet={(a, b) => refill({ a: Math.min(a, 6 * b), b })}
        />
        <span className="sh-bigop">
          <Tex>{'\\div'}</Tex>
        </span>
        <FracPick
          name="cup"
          label="le verre"
          n={dv.c}
          d={dv.d}
          n1={dv.d}
          d1={8}
          tone="b"
          onSet={(c, d) => refill({ c: Math.min(c, d), d })}
        />
        <span className="sh-line__count" data-lab-count>
          <Tex>{`${poured}`}</Tex>
          <small>{poured > 1 ? 'verres' : 'verre'}</small>
        </span>
        <div className="sh-flip" key={`${dv.c}/${dv.d}`} data-lab-flip>
          <span className="sh-flip__card">
            <Tex>{fTex(dv.cup)}</Tex>
          </span>
          <span className="sh-flip__arrow">⟲</span>
          <span className="sh-flip__card is-back">
            <Tex>{fTex(dv.inv)}</Tex>
          </span>
          <small>l’inverse</small>
        </div>
      </div>
      <div className="sh-line" ref={line} data-lab-line>
        <svg width={LW + 24} height={150} role="img" aria-label="Les verres sur la droite graduée">
          <rect x={X(0)} y={92} width={X(dv.T[0] / dv.T[1]) - X(0)} height={14} rx="5" className="sh-line__total" />
          <line x1={X(0)} x2={X(top)} y1={106} y2={106} className="sh-axis" />
          {Array.from({ length: top * dv.d + 1 }, (_, k) => (
            <line
              key={`m${k}`}
              x1={X(k / dv.d)}
              x2={X(k / dv.d)}
              y1={k % dv.d === 0 ? 98 : 102}
              y2={112}
              className="sh-axis"
            />
          ))}
          {Array.from({ length: top + 1 }, (_, k) => (
            <text key={`t${k}`} x={X(k)} y={130} textAnchor="middle" className="sh-tick">
              {numText(k)}
            </text>
          ))}
          {Array.from({ length: poured }, (_, k) => {
            const x0 = X(k * cupV);
            const x1 = X((k + 1) * cupV);
            const h = Math.min(70, 18 + (x1 - x0) * 0.6);
            return (
              <path
                key={`j${k}-${fStr(dv.cup)}`}
                d={`M${x0} 92 Q${(x0 + x1) / 2} ${92 - h} ${x1} 92`}
                className="sh-jump"
                style={{ '--i': k }}
              />
            );
          })}
          {poured === dv.whole && dv.left[0] !== 0 ? (
            <path
              d={`M${X(dv.whole * cupV)} 92 Q${(X(dv.whole * cupV) + X((dv.whole + 1) * cupV)) / 2} ${70} ${X((dv.whole + 1) * cupV)} 92`}
              className="sh-jump is-part"
            />
          ) : null}
        </svg>
      </div>
      <div className="sh-cups" data-lab-cups>
        {Array.from({ length: Math.min(poured, 16) }, (_, k) => (
          <span key={k} className="sh-cupicon" style={{ '--i': k }} />
        ))}
        {poured > 16 ? <b className="sh-soft">{`+ ${poured - 16}`}</b> : null}
        {poured === dv.whole && dv.left[0] !== 0 ? (
          <span className="sh-cupicon is-part" style={{ '--f': dv.left[0] / dv.left[1] }} />
        ) : null}
      </div>
      <div className="sh-row sh-row--go">
        <button
          type="button"
          className={`sh-cuptoken${drag?.live && drag.kind === 'cup' ? ' is-lifted' : ''}`}
          disabled={poured >= dv.whole || running}
          onPointerDown={(e) => begin({ kind: 'cup' }, e)}
          onClick={(e) => e.detail === 0 && pour()}
          onKeyDown={(e) => {
            if (e.key !== 'ArrowRight') return;
            e.preventDefault();
            pour();
          }}
          aria-label="Glisser un verre sur la ligne"
          data-lab-drag="cup"
        >
          <Tex>{fTex(dv.cup)}</Tex>
        </button>
        <Go onClick={pour} disabled={poured >= dv.whole || running} data-lab-go="pour">
          Verser un verre ▸
        </Go>
        <Go quiet onClick={() => pourAll(dv.whole)} disabled={running || !dv.whole} data-lab-go="pour-all">
          Tout verser
        </Go>
        <Go quiet onClick={() => put('divide', { poured: 0 })} disabled={!poured || running} data-lab-go="empty">
          Vider
        </Go>
      </div>
    </div>
  );

  // ═════════════════════════ « Priorités » ═════════════════════════
  const ch = fixChain(s.chain);
  const ct = chainTrail(ch);
  const done = Math.min(s.chain.done ?? 0, ct.lines.length - 1);
  const ltr = leftToRight(ch);
  const sel = s.chain.sel ?? 0;
  const putChain = (patch) => {
    setNote(null);
    put('chain', { done: 0, ...patch });
  };
  const editRow = () => {
    const t = tokensOf(ch);
    let fi = -1;
    let oi = -1;
    return t.map((tok, i) => {
      if (Array.isArray(tok)) {
        fi += 1;
        const me = fi;
        return (
          <button
            key={`f${me}`}
            type="button"
            className={`sh-tok sh-tok--frac${me === sel ? ' is-sel' : ''}`}
            onClick={() => put('chain', { sel: me })}
            data-lab-fraction={me + 1}
          >
            <Tex>{fTex(tok)}</Tex>
          </button>
        );
      }
      if (tok === '(' || tok === ')')
        return (
          <span key={`p${i}`} className="sh-tok sh-tok--par">
            <Tex>{tok}</Tex>
          </span>
        );
      oi += 1;
      const mo = oi;
      return (
        <button
          key={`o${mo}`}
          type="button"
          className="sh-tok sh-tok--op"
          onClick={() => putChain({ ops: ch.ops.map((o, j) => (j === mo ? nextOp(o) : o)) })}
          aria-label="Changer l’opération"
          data-lab-op-cycle={mo + 1}
        >
          <Tex>{{ '+': '+', '−': '-', '×': '\\times', '÷': '\\div' }[tok]}</Tex>
        </button>
      );
    });
  };
  const doOp = (i) => {
    const cur = ct.lines[done];
    const w = waitWords(cur.tokens, i);
    if (w) {
      setNote(w);
      return;
    }
    setNote(null);
    put('chain', { done: done + 1 });
  };
  const chainStage = () => {
    const cur = ct.lines[done];
    const finished = done === ct.lines.length - 1;
    return (
      <div className="sh-chain">
        <div className="sh-chain__edit">
          <span className="sh-cap">Ton calcul</span>
          <div className="sh-chain__tokens" data-lab-expr-edit>
            {editRow()}
          </div>
          <div className="sh-chain__tools">
            <FracPick
              name="sel"
              label={`fraction ${sel + 1}`}
              n={ch.fr[sel][0]}
              d={ch.fr[sel][1]}
              tone={TONES[sel]}
              onSet={(n, d) => putChain({ fr: ch.fr.map((x, j) => (j === sel ? [n, d] : x)) })}
            />
            <Chips
              name="par"
              label="Parenthèses"
              items={[
                { id: 'none', label: 'aucune' },
                { id: 'left', label: '( … ) d’abord' },
                { id: 'right', label: '… ( … ) à la fin' },
              ]}
              on={ch.par}
              onPick={(par) => putChain({ par })}
            />
          </div>
        </div>
        <div className="sh-chain__run">
          <div className="sh-stairs" data-lab-stairs>
            {ct.lines.slice(0, done).map((l, k) => (
              <div key={`${k}-${fStr(l.tokens.find(Array.isArray))}`} className="sh-stair is-done">
                <span className="sh-stair__eq">{k === 0 ? '' : '='}</span>
                <Tex>{lineTex(l.tokens, l.at)}</Tex>
              </div>
            ))}
            <div key={`cur${done}`} className="sh-stair is-cur" data-lab-line-now={done + 1}>
              <span className="sh-stair__eq">{done === 0 ? '' : '='}</span>
              {cur.tokens.length === 1 ? (
                <b className="sh-stair__end">
                  <Tex>{fTex(cur.tokens[0])}</Tex>
                </b>
              ) : (
                cur.tokens.map((tok, i) =>
                  Array.isArray(tok) || tok === '(' || tok === ')' ? (
                    <span key={i} className="sh-tok sh-tok--still">
                      <Tex>{Array.isArray(tok) ? (tok[0] < 0 ? `\\left(${fTex(tok)}\\right)` : fTex(tok)) : tok}</Tex>
                    </span>
                  ) : (
                    <button
                      key={i}
                      type="button"
                      className="sh-tok sh-tok--do"
                      onClick={() => doOp(i)}
                      disabled={running}
                      aria-label="Calculer cette opération"
                      data-lab-op={i}
                    >
                      <Tex>{{ '+': '+', '−': '-', '×': '\\times', '÷': '\\div' }[tok]}</Tex>
                    </button>
                  ),
                )
              )}
            </div>
            {ct.zero && done === ct.lines.length - 1 ? (
              <p className="sh-soft">
                <MathText>{`Division par $0$${NB}: pas de résultat.`}</MathText>
              </p>
            ) : null}
            {note ? (
              <p className="sh-note" data-lab-note>
                <MathText>{note}</MathText>
              </p>
            ) : null}
          </div>
          <div className="sh-versus">
            <div className={`sh-versus__card${done === ct.lines.length - 1 && ct.r ? ' is-on' : ''}`} data-lab-prio>
              <small>Avec les priorités</small>
              <b>
                <Tex>{done === ct.lines.length - 1 && ct.r ? fTex(ct.r) : '\\ldots'}</Tex>
              </b>
            </div>
            <div className="sh-versus__card is-ltr" data-lab-ltr>
              <small>De gauche à droite</small>
              <b>
                <Tex>{ltr ? fTex(ltr) : '?'}</Tex>
              </b>
            </div>
            <div className="sh-versus__go">
              <Go onClick={() => tick('calc')} disabled={finished || running} data-lab-go="step">
                Étape suivante ▸
              </Go>
              <Go
                quiet
                onClick={() => {
                  setNote(null);
                  put('chain', { done: 0 });
                  setRun({ kind: 'calc', left: ct.lines.length - 1, ms: 650 });
                }}
                disabled={running || ct.lines.length < 2}
                data-lab-go="all"
              >
                Tout calculer
              </Go>
            </div>
          </div>
        </div>
      </div>
    );
  };

  // —— the drops ——
  live.current = {
    drag,
    move: (e) => {
      if (drag?.kind !== 'corner' || !square.current) return;
      const r = square.current.getBoundingClientRect();
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      const sq = x > S + GAP / 2 && pr.squares > 1 ? 1 : 0;
      const a = sq * pr.b + Math.round((x - sq * (S + GAP)) / colW);
      const c = Math.round(y / rowH);
      const na = Math.max(1, Math.min(2 * pr.b, a));
      const nc = Math.max(1, Math.min(pr.d, c));
      if (na !== pr.a || nc !== pr.c) put('product', { a: na, c: nc });
    },
    drop: (d) => {
      if (!d.live) return;
      if (d.kind === 'bar' && inside(barA.current, d.px, d.py)) join();
      if (d.kind === 'cup' && inside(line.current, d.px, d.py)) pour();
    },
  };

  // ═════════════════════════ what the screen reads ═════════════════════════
  const formula = {
    same: sameTex(sm),
    product: productTex(pr),
    rest: taken
      ? restTex(shares, taken)
      : `\\text{le tout} = 1 \\qquad \\dfrac{${shares[0].n}}{${shares[0].d}} \\text{ du tout} = \\;?`,
    divide: divideTex(dv),
    chain: chainTex(ch, done),
  }[view];
  const result = {
    same: sm.r,
    product: pr.r,
    rest: leftNow,
    divide: dv.q,
    chain: done === ct.lines.length - 1 ? ct.r : null,
  }[view];
  const said = {
    same: sameWords(sm),
    product: productWords(pr),
    rest: restWords(shares, taken, whole),
    divide: divideWords(dv, poured),
    chain: chainWords(ch, done),
  }[view];
  const story = real?.story ?? `À toi de régler les fractions${NB}: tout ce que tu changes se voit.`;
  const sayLine = real && result && (view !== 'same' || (sm.shared && sm.joined)) ? real.say(result, Q) : null;
  const wordOn = wordOf(view, sm.op);

  const side = (
    <>
      <Panel title="En vrai" className="sh-real" data-lab-real>
        <div className="sh-real__head">
          <Picture id={real?.id ?? 'free'} size={40} />
          <p>
            <MathText>{story}</MathText>
          </p>
        </div>
        {sayLine ? (
          <p className="sh-real__say" data-lab-say>
            <MathText>{sayLine}</MathText>
          </p>
        ) : null}
      </Panel>
      <Panel title="Ce que tu vois" className="sh-said" data-lab-said>
        <Words lines={said} />
      </Panel>
      {view === 'chain' ? (
        <Panel title="L’ordre des calculs" className="sh-words" data-lab-order>
          <ol className="sh-order">
            <li>les parenthèses</li>
            <li>
              <Tex>{'\\times'}</Tex> et <Tex>{'\\div'}</Tex>, de gauche à droite
            </li>
            <li>
              <Tex>+</Tex> et <Tex>-</Tex>, de gauche à droite
            </li>
          </ol>
        </Panel>
      ) : (
        <Panel title="Les mots de l’énoncé" className="sh-words" data-lab-words>
          {WORDS.map((w) => (
            <div key={w.id} className={`sh-word${w.id === wordOn ? ' is-on' : ''}`} data-lab-word={w.id}>
              <span>{w.word}</span>
              <Tex>{w.op}</Tex>
            </div>
          ))}
        </Panel>
      )}
    </>
  );

  const ghost =
    drag?.live && drag.kind !== 'corner' && typeof document !== 'undefined'
      ? createPortal(
          <div className={`sh-ghost sh-ghost--${drag.kind}`} style={{ left: drag.px, top: drag.py }}>
            {drag.kind === 'bar' ? (
              <Bar parts={sm.pb} fill={sm.nb} tone="b" beat="g" label="ghost" />
            ) : (
              <Tex>{fTex(dv.cup)}</Tex>
            )}
          </div>,
          document.body,
        )
      : null;

  return (
    <Atelier
      id="share-atelier"
      formula={
        <span className="sh-formula" key={`${view}${formula}`}>
          <Tex>{formula}</Tex>
        </span>
      }
      situations={<Situations items={items} on={onSit} onPick={pick} />}
      side={side}
      data={{
        'data-lab-view': view,
        'data-lab-situation': onSit,
        ...dataOf(view, { sm, pr, shares, taken, leftNow, dv, poured, ch, done, ct, ltr }),
        'data-lab-stage': running ? 'run' : 'idle',
        'data-lab-drag-state': drag?.live ? drag.kind : 'none',
      }}
    >
      <Tabs
        items={VIEWS}
        on={view}
        onPick={(v) => {
          setRun(null);
          setNote(null);
          write((w) => ({ ...w, view: v }));
        }}
      />
      <div className={`sh-stage sh-stage--${view}`} data-lab-view-on={view}>
        {view === 'same' ? sameStage() : null}
        {view === 'product' ? productStage() : null}
        {view === 'rest' ? restStage() : null}
        {view === 'divide' ? divideStage() : null}
        {view === 'chain' ? chainStage() : null}
      </div>
      {ghost}
    </Atelier>
  );
}

/** The root's attributes of the view on screen (the walk reads them). */
function dataOf(view, { sm, pr, shares, taken, leftNow, dv, poured, ch, done, ct, ltr }) {
  if (view === 'same')
    return {
      'data-lab-a': `${sm.a}/${sm.b}`,
      'data-lab-b': `${sm.c}/${sm.d}`,
      'data-lab-op': sm.op,
      'data-lab-parts': `${sm.pa}:${sm.pb}`,
      'data-lab-shared': sm.shared ? 'on' : 'off',
      'data-lab-joined': sm.shared && sm.joined ? 'on' : 'off',
      'data-lab-result': fStr(sm.r),
    };
  if (view === 'product')
    return {
      'data-lab-a': `${pr.a}/${pr.b}`,
      'data-lab-b': `${pr.c}/${pr.d}`,
      'data-lab-cells': `${pr.cells}/${pr.total}`,
      'data-lab-result': fStr(pr.r),
    };
  if (view === 'rest')
    return {
      'data-lab-shares': shares.map((x) => `${x.n}/${x.d}:${x.of}`).join('|'),
      'data-lab-taken': taken,
      'data-lab-left': fStr(leftNow),
    };
  if (view === 'divide')
    return {
      'data-lab-a': fStr(dv.T),
      'data-lab-b': fStr(dv.cup),
      'data-lab-poured': poured,
      'data-lab-fits': dv.whole,
      'data-lab-result': fStr(dv.q),
    };
  return {
    'data-lab-expr': tokensOf(ch)
      .map((t) => (Array.isArray(t) ? fStr(t) : t))
      .join(' '),
    'data-lab-done': done,
    'data-lab-result': done === ct.lines.length - 1 && ct.r ? fStr(ct.r) : '',
    'data-lab-ltr': ltr ? fStr(ltr) : '',
  };
}
