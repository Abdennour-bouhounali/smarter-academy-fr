/**
 * « Le ticket à l’envers » — the atelier `return-pipe` of « Mon labo » (its lesson in `tools.js`, 3e).
 * A free workbench: a ticket comes out of a real machine (a kiosk, a taxi, a thermometer…); he lays HIMSELF the
 * modules of the way back, the ticket travels back through HIS modules, and what comes out is fed FORWARD again so that
 * he sees whether it gives the ticket back. Four views of the same question:
 *   pipe      the machine on top, the way back under it (drag or click the pieces of the tray)
 *   equation  the same steps as an equation solved line by line on a balance, each line with its gesture
 *   graph     the machine's curve, the ticket as a level line he drags, a reading line checked by calculation
 *   product   « Le produit nul »: two factors, a slider, two gauges, the product as the AREA of a rectangle
 * Nothing is asked, counted or kept beyond the open lab. The mathematics: `../reverseAtelier.js`.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import MathText from '../../../components/MathText';
import { frText } from '../../../gameworld/numberGallery/rules';
import { nTex } from '../../../gameworld/numberGallery/functions';
import { Atelier, Go, Panel, Situations, Slider, Stepper, Tabs, Tex } from './labKit';
import {
  HOOKS,
  MINE_RANGE,
  SITUATIONS,
  antecedentWords,
  bracket,
  bracketWords,
  chainTex,
  checkRun,
  decimalTex,
  equationLines,
  exprTex,
  factorTex,
  fNum,
  fracTex,
  gestureWords,
  graphWindow,
  hookById,
  isWhole,
  magnet,
  nextKind,
  numOf,
  pieceId,
  pieceTex,
  productAt,
  productRange,
  productTex,
  productWords,
  readCheck,
  roundedCheck,
  runForward,
  senseOf,
  sitById,
  situationWords,
  snap,
  solve,
  trayOf,
  undoAuto,
  valAttr,
  valTex,
  yTexOf,
  zeroWords,
  zerosOf,
} from '../reverseAtelier';
import './reverseAtelier.css';

const NB = ' ';
const STEP_MS = 520;
const S0 = {
  sit: 'menus',
  view: 'pipe',
  y: null,
  mine: SITUATIONS[0].mods,
  // on arrival the way back of the kiosk is laid and the ticket already travels back (the lab opens alive)
  undo: undoAuto(SITUATIONS[1].mods),
  ran: false,
  zoom: 0,
  read: null,
  hook: 'p-ballon',
  f1: null,
  f2: null,
  px: 1,
};
const VIEWS = [
  { id: 'pipe', label: 'Le tuyau' },
  { id: 'equation', label: 'La balance' },
  { id: 'graph', label: 'Le graphique' },
  { id: 'product', label: 'Le produit nul' },
];
const RAIL = SITUATIONS.map((s) => ({ ...s, line: <MathText>{s.line}</MathText> }));
const unitOf = (sit) => (sit.money ? '€' : (sit.yUnit ?? ''));
/** A unit after a number, in TeX: \,\text{€}, \,\text{m}^2, \,^{\circ}\text{F}. */
const unitTex = (u) =>
  !u ? '' : u === 'm²' ? '\\,\\text{m}^2' : u === '°F' ? '\\,^{\\circ}\\text{F}' : `\\,\\text{${u}}`;
/** A piece read aloud (its button's label). */
const SAY = {
  times: 'fois',
  div: 'divisé par',
  plus: 'plus',
  minus: 'moins',
  square: 'au carré',
  root: 'racine carrée',
};
const r2 = (v) => Math.round(v * 100) / 100;
/** A number in parentheses when negative (after × or inside a call). */
const par = (t) => (t.startsWith('-') ? `\\left(${t}\\right)` : t);

/** One drag at a time, followed on `window` until the pointer is released (wherever that is). */
function useWindowDrag() {
  const cur = useRef(null);
  useEffect(() => {
    const move = (e) => cur.current?.move?.(e);
    const up = (e) => {
      const d = cur.current;
      cur.current = null;
      d?.up?.(e);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
    return () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
    };
  }, []);
  return useCallback((handlers) => {
    cur.current = handlers;
  }, []);
}

// ───────────────────────── small pieces of the drawing ─────────────────────────

/** A real receipt, drawn: a paper strip with a torn edge, its title, its total. `turn` flips it over. */
function Receipt({ id, title, value, unit, turn, back, faint }) {
  return (
    <div
      className={`ra-receipt${back ? ' ra-receipt--back' : ''}${faint ? ' is-faint' : ''}${turn ? ' is-turned' : ''}`}
      data-lab-receipt={id}
    >
      <svg className="ra-receipt__paper" viewBox="0 0 80 96" aria-hidden="true" preserveAspectRatio="none">
        <path d="M4 2 H76 V88 L70 94 L64 88 L58 94 L52 88 L46 94 L40 88 L34 94 L28 88 L22 94 L16 88 L10 94 L4 88 Z" />
        <line x1="12" y1="24" x2="68" y2="24" />
        <line x1="12" y1="31" x2="52" y2="31" />
        <line x1="12" y1="38" x2="60" y2="38" />
        <line className="ra-receipt__rule" x1="10" y1="48" x2="70" y2="48" />
      </svg>
      <span className="ra-receipt__head">{title}</span>
      <b className="ra-receipt__total">
        <Tex>{value}</Tex>
      </b>
      {unit ? <small className="ra-receipt__unit">{unit}</small> : null}
    </div>
  );
}

/** A number on the line: one value, two (the fork), or « ? ». */
function Bubble({ id, vals, lit, back }) {
  return (
    <div className={`ra-bubble${lit ? ' is-lit' : ''}${back ? ' ra-bubble--back' : ''}`} data-lab-bubble={id}>
      {lit && vals ? (
        vals.length ? (
          vals.map((v, i) => <Tex key={i}>{valTex(v)}</Tex>)
        ) : (
          <span className="ra-bubble__none">aucun</span>
        )
      ) : (
        <span className="ra-bubble__wait">?</span>
      )}
    </div>
  );
}

/** A length of pipe; `vals` written on it once the ticket has gone through; the ticket itself when `token`. */
function Pipe({ on, back, vals, token }) {
  return (
    <div className={`ra-pipe${on ? ' is-on' : ''}${back ? ' ra-pipe--back' : ''}`}>
      <i className="ra-pipe__tube" />
      {vals?.length ? (
        <span className="ra-pipe__tag">
          {vals.map((v, i) => (
            <Tex key={i}>{valTex(v)}</Tex>
          ))}
        </span>
      ) : null}
      {token ? <i className={`ra-token${back ? ' ra-token--back' : ''}`} /> : null}
    </div>
  );
}

// ───────────────────────── the atelier ─────────────────────────

export function ReverseAtelier({ state, setState, play }) {
  const s = { ...S0, ...(state ?? {}) };
  const put = (patch) => setState((w) => ({ ...S0, ...(w ?? {}), ...patch }));
  const [step, setStep] = useState(-1);
  const [ghost, setGhost] = useState(null);
  const [hover, setHover] = useState(null);
  const [target, setTarget] = useState(null);
  const [dealt, setDealt] = useState(0);
  const dragged = useRef(false);
  const grab = useWindowDrag();

  const sit = sitById(s.sit);
  const mine = sit.id === 'moi';
  const mods = mine ? s.mine : sit.mods;
  const m = mods.length;
  const L = sit.letter;
  const y = s.y ?? sit.y;
  const yT = yTexOf(sit, y);
  const unit = unitOf(sit);
  const undo = Array.from({ length: m }, (_, i) => s.undo[i] ?? null);
  const full = undo.every(Boolean);
  const run = full ? checkRun(mods, y, undo) : null;
  const truth = solve(mods, y);
  const last = 2 * m + 2;
  const running = step >= 0;
  const done = Boolean(s.ran && !running && run);
  const backN = done ? m : running ? Math.min(step, m) : 0;
  const xLit = done || (running && step >= m + 1);
  const fwdN = done ? m : running ? Math.max(0, step - m - 1) : 0;

  // the run plays by steps; at its end the result stays (`ran`) until he changes something
  const first = useRef(state);
  useEffect(() => {
    if (!first.current) setStep(0);
  }, []);
  const finish = useRef(null);
  finish.current = () => {
    put({ ran: true });
    play?.(run?.same ? 'found' : 'rest');
  };
  useEffect(() => {
    if (step < 0) return undefined;
    const t = setTimeout(() => {
      if (step + 1 >= last) {
        setStep(-1);
        finish.current();
      } else setStep(step + 1);
    }, STEP_MS);
    return () => clearTimeout(t);
  }, [step, last]);

  /** Every change of what he set stops the run and clears its result. */
  const change = (patch) => {
    setStep(-1);
    put({ ...patch, ran: false });
  };
  const pickSit = (id) => {
    play?.('select');
    setTarget(null);
    change({ sit: id, y: null, undo: [], zoom: 0, read: null });
  };
  const setY = (v) => {
    play?.('tick');
    change({ y: v, read: null });
  };
  const setMine = (next) => {
    play?.('tick');
    change({ mine: next, undo: [], read: null, zoom: 0 });
  };

  // —— laying the pieces of the way back ——
  const place = (k, piece, from = null) => {
    const next = [...undo];
    if (from !== null) next[from] = next[k];
    next[k] = piece;
    play?.('fit');
    setTarget(null);
    change({ undo: next });
  };
  const removeAt = (k) => {
    play?.('undo');
    change({ undo: undo.map((p, i) => (i === k ? null : p)) });
  };
  const pick = (piece) => {
    if (dragged.current) return;
    const k = target ?? undo.findIndex((p) => !p);
    if (k >= 0) place(k, piece);
  };
  const slotAt = (x, yy) => {
    const el = document.elementFromPoint(x, yy)?.closest?.('[data-lab-undo-slot]');
    return el ? Number(el.getAttribute('data-lab-undo-slot')) : null;
  };
  const startDrag = (piece, from) => (e) => {
    if (e.button !== 0 || running) return;
    const [x0, y0] = [e.clientX, e.clientY];
    let moving = false;
    grab({
      move: (ev) => {
        if (!moving && Math.hypot(ev.clientX - x0, ev.clientY - y0) < 6) return;
        moving = true;
        dragged.current = true;
        setGhost({ piece, x: ev.clientX, y: ev.clientY });
        setHover(slotAt(ev.clientX, ev.clientY));
      },
      up: (ev) => {
        setGhost(null);
        setHover(null);
        if (!moving) return;
        const k = slotAt(ev.clientX, ev.clientY);
        if (k !== null) place(k, piece, from);
        else if (from !== null) removeAt(from);
        setTimeout(() => {
          dragged.current = false;
        }, 0);
      },
    });
  };
  const slotKey = (k) => (e) => {
    const piece = undo[k];
    if (e.key === 'ArrowLeft' && k + 1 < m) place(k + 1, piece, k);
    else if (e.key === 'ArrowRight' && k > 0) place(k - 1, piece, k);
    else if (e.key === 'Delete' || e.key === 'Backspace') removeAt(k);
    else return;
    e.preventDefault();
  };
  const auto = () => {
    play?.('fit');
    setDealt((d) => d + 1);
    setTarget(null);
    change({ undo: undoAuto(mods) });
  };
  const go = () => {
    play?.('swap');
    put({ ran: false });
    setStep(0);
  };

  // —— the product ——
  const hook = hookById(s.hook);
  const f1 = s.f1 ?? hook.f1;
  const f2 = s.f2 ?? hook.f2;
  const zeros = zerosOf(f1, f2);
  const range = productRange(hook.range, zeros);
  const px = Math.max(range[0], Math.min(range[1], s.px));
  const [pu, pv, pw] = productAt(f1, f2, px);
  const zeroAt = zeros.find((z) => Math.abs(numOf(z) - px) < 1e-9);
  const pxT = zeroAt ? valTex(zeroAt) : nTex(r2(px));
  const product = s.view === 'product';

  const xsShown = done ? run.xs : [];
  const data = {
    'data-lab-view': s.view,
    'data-lab-situation': sit.id,
    'data-lab-mods': mods.map(pieceId).join('|'),
    'data-lab-y': String(y),
    'data-lab-undo': undo.map((p) => (p ? pieceId(p) : '')).join('|'),
    'data-lab-stage': running ? 'run' : done ? 'done' : 'idle',
    'data-lab-x': done ? run.xs.map(valAttr).join(';') : undefined,
    'data-lab-back': done ? run.outs.map(valAttr).join(';') : undefined,
    'data-lab-same': done ? (run.same ? 'yes' : 'no') : undefined,
    'data-lab-hook': hook.id,
    'data-lab-p': valAttr(zeros[0]),
    'data-lab-q': valAttr(zeros[1]),
    'data-lab-px': String(r2(px) === px ? px : Math.round(px * 1e6) / 1e6),
    'data-lab-product': String(pw),
    'data-lab-zero': pw === 0 ? 'yes' : 'no',
  };

  const formula = product ? (
    <>
      <Tex>{`h(${hook.v}) = ${productTex(f1, f2, hook.v)}`}</Tex>
      <Tex>{`h(${pxT}) = ${nTex(pu)} \\times ${par(nTex(pv))} = ${nTex(pw)}`}</Tex>
    </>
  ) : (
    <>
      <Tex>{`${L}(x) = ${exprTex(mods)}`}</Tex>
      <Tex>{`${L}(x) = ${yT}`}</Tex>
      <span className={`ra-formula__x${done && run.same ? ' is-on' : ''}`}>
        <Tex>
          {done && run.same
            ? run.xs.length
              ? [...run.xs]
                  .sort((a, b) => numOf(a) - numOf(b))
                  .map((x) => `x = ${valTex(x)}`)
                  .join(' \\ \\text{ou}\\ ')
              : '\\text{pas de } x'
            : 'x = \\ ?'}
        </Tex>
      </span>
    </>
  );

  const rail = product ? (
    <Situations items={HOOKS} on={hook.id} onPick={(id) => put({ hook: id, f1: null, f2: null, px: 1 })} />
  ) : (
    <Situations items={RAIL} on={sit.id} onPick={pickSit} />
  );

  const side = product ? (
    <ProductSide f1={f1} f2={f2} zeros={zeros} hook={hook} px={px} onJump={(v) => put({ px: v })} />
  ) : (
    <PipeSide
      sit={sit}
      mods={mods}
      yT={yT}
      unit={unit}
      run={run}
      done={done}
      truth={truth}
      calc={s.view !== 'pipe'}
      zoom={s.zoom}
      onZoom={(z) => put({ zoom: z })}
      xsShown={xsShown}
    />
  );

  const ask = (
    <div className="ra-ask">
      <p className="ra-ask__story">
        <MathText>{sit.ask(yT)}</MathText>
      </p>
      <Stepper
        name="y"
        label="Le ticket"
        value={y}
        show={<Tex>{`${yT}${unitTex(unit)}`}</Tex>}
        onStep={setY}
        min={sit.yRange[0]}
        max={sit.yRange[1]}
        step={sit.yRange[2]}
      />
    </div>
  );

  return (
    <Atelier id="return-pipe" formula={formula} situations={rail} side={side} data={data}>
      <div className="ra-stage" data-lab-view-on={s.view}>
        <Tabs
          items={VIEWS}
          on={s.view}
          onPick={(id) => {
            play?.('ui');
            setStep(-1);
            put({ view: id });
          }}
        />
        {product ? (
          <ProductView
            hook={hook}
            f1={f1}
            f2={f2}
            zeros={zeros}
            range={range}
            px={px}
            pxT={pxT}
            grab={grab}
            onPx={(v) => put({ px: v })}
            onFactors={(a, b) => {
              play?.('tick');
              put({ hook: 'p-moi', f1: a, f2: b });
            }}
          />
        ) : s.view === 'equation' ? (
          <>
            {ask}
            <EquationView key={`${mods.map(pieceId).join('|')}@${y}`} mods={mods} L={L} y={y} play={play} />
          </>
        ) : s.view === 'graph' ? (
          <>
            {ask}
            <GraphView
              sit={sit}
              mods={mods}
              L={L}
              y={y}
              yT={yT}
              xs={truth}
              read={s.read}
              grab={grab}
              onY={(v) => change({ y: v, read: null })}
              onRead={(v) => put({ read: v })}
            />
          </>
        ) : (
          <>
            {ask}
            {mine ? (
              <div className="ra-mine" aria-label="Ta machine">
                <span className="ra-cap">Ta machine</span>
                <button
                  type="button"
                  className="ra-small"
                  onClick={() => setMine([...mods, ['plus', 1]])}
                  disabled={m >= 3 || running}
                  data-lab-mod-add
                >
                  + un module
                </button>
                <button
                  type="button"
                  className="ra-small"
                  onClick={() => setMine(mods.slice(0, -1))}
                  disabled={m <= 1 || running}
                  data-lab-mod-remove
                >
                  − un module
                </button>
                <small className="ra-soft">⟳ change l’opération, − et + son nombre.</small>
              </div>
            ) : null}
            <section
              className="ra-lines"
              style={{ '--ra-cols': `64px repeat(${m}, minmax(18px, 1fr) 96px) minmax(18px, 1fr) 76px` }}
            >
              <span className="ra-cap ra-lines__cap">
                <i aria-hidden="true">{sit.icon}</i> La machine ▸
              </span>
              <div className="ra-row ra-row--fwd">
                <Bubble id="fwd-x" vals={run?.xs} lit={xLit} />
                {mods.map((mod, j) => (
                  <ModuleCell
                    key={`m${j}`}
                    j={j}
                    mod={mod}
                    label={sit.labels[j]}
                    mine={mine && !running}
                    lit={fwdN > j}
                    pipeVals={j > 0 && xLit && fwdN >= j ? run.forwards.map((f) => f[j]) : null}
                    pipeOn={xLit && fwdN >= j}
                    token={running && xLit && fwdN === j}
                    onCycle={() => setMine(nextKind(mods, j))}
                    onNum={(n) => setMine(mods.map((x, i) => (i === j ? [x[0], n] : x)))}
                  />
                ))}
                <Pipe on={xLit && fwdN >= m} token={running && xLit && fwdN === m} />
                <Receipt id="ticket" title="Ticket" value={yT} unit={unit} />
              </div>
              <div className="ra-row ra-row--back">
                <Bubble id="back-x" vals={run?.stages[m]} lit={xLit} back />
                {undo
                  .map((piece, k) => ({ piece, k }))
                  .reverse()
                  .map(({ piece, k }) => (
                    <SlotCell
                      key={`s${k}`}
                      k={k}
                      m={m}
                      piece={piece}
                      dealt={dealt}
                      hover={hover === k}
                      chosen={target === k}
                      passing={running && step === k + 1}
                      backN={backN}
                      stages={run?.stages}
                      at={running ? step : -1}
                      onDown={startDrag}
                      onKey={slotKey(k)}
                      onRemove={() => !dragged.current && !running && removeAt(k)}
                      onChoose={() => !running && setTarget(target === k ? null : k)}
                    />
                  ))}
                <Pipe on={running || done} back token={running && step === 0} />
                <Receipt
                  id="back"
                  title="Retour"
                  value={yT}
                  unit={unit}
                  back
                  turn={running || done}
                  faint={!running && !done}
                />
              </div>
              <span className="ra-cap ra-lines__cap ra-lines__cap--back">◂ Le chemin du retour</span>
            </section>

            <section className="ra-tray" aria-label="Les modules du retour">
              <span className="ra-cap">Les modules du retour</span>
              <div className="ra-tray__pieces">
                {trayOf(mods).map((p) => (
                  <button
                    key={pieceId(p)}
                    type="button"
                    className="ra-piece"
                    onPointerDown={startDrag(p, null)}
                    onClick={() => !running && pick(p)}
                    disabled={running}
                    data-lab-undo-pick={pieceId(p)}
                    aria-label={`Poser le module ${SAY[p[0]]}${p[0] === 'square' || p[0] === 'root' ? '' : ` ${frText(p[1])}`}`}
                  >
                    <Tex>{pieceTex(p)}</Tex>
                  </button>
                ))}
              </div>
              <div className="ra-tray__acts">
                <Go quiet onClick={auto} disabled={running} data-lab-auto>
                  Dans l’ordre inverse ▸
                </Go>
                <Go onClick={go} disabled={!full || running} data-lab-go>
                  {running ? 'Le ticket remonte…' : done ? 'Remonter encore ▸' : 'Remonter ▸'}
                </Go>
              </div>
            </section>

            <CheckStrip L={L} yT={yT} unit={unit} run={run} full={full} done={done} running={running} mods={mods} />
          </>
        )}
      </div>
      {ghost ? (
        <div className="ra-ghost" style={{ left: ghost.x, top: ghost.y }} aria-hidden="true">
          <Tex>{pieceTex(ghost.piece)}</Tex>
        </div>
      ) : null}
    </Atelier>
  );
}

// ───────────────────────── the pipe: a module, a slot, the check ─────────────────────────

function ModuleCell({ j, mod, label, mine, lit, pipeVals, pipeOn, token, onCycle, onNum }) {
  const [kind, n] = mod;
  const [lo, hi] = MINE_RANGE[kind];
  return (
    <>
      <Pipe on={pipeOn} vals={pipeVals} token={token} />
      <div className={`ra-mod${lit ? ' is-lit' : ''}`} data-lab-mod={j}>
        <Tex>{pieceTex(mod)}</Tex>
        {label ? (
          <small className="ra-mod__label">
            <MathText>{label}</MathText>
          </small>
        ) : null}
        {mine ? (
          <span className="ra-mod__edit">
            <button type="button" onClick={onCycle} aria-label="Changer d’opération" data-lab-mod-kind={j}>
              ⟳
            </button>
            {kind !== 'square' ? (
              <>
                <button
                  type="button"
                  onClick={() => onNum(n - 1)}
                  disabled={n <= lo}
                  aria-label="Moins"
                  data-lab-step={`m${j}-`}
                >
                  −
                </button>
                <button
                  type="button"
                  onClick={() => onNum(n + 1)}
                  disabled={n >= hi}
                  aria-label="Plus"
                  data-lab-step={`m${j}+`}
                >
                  +
                </button>
              </>
            ) : null}
          </span>
        ) : null}
      </div>
    </>
  );
}

/**
 * A slot of the way back, with the pipe on its left (the last slot) and the pipe on its right (towards the slot that
 * comes before it). `at` the step of the run (-1 when nothing plays): the ticket sits in the pipe it has just reached.
 */
function SlotCell({
  k,
  m,
  piece,
  dealt,
  hover,
  chosen,
  passing,
  backN,
  stages,
  at,
  onDown,
  onKey,
  onRemove,
  onChoose,
}) {
  return (
    <>
      {k === m - 1 ? <Pipe on={backN >= m} back token={at === m} /> : null}
      <div
        className={`ra-slot${piece ? ' is-full' : ''}${hover ? ' is-hover' : ''}${chosen ? ' is-chosen' : ''}${passing ? ' is-passing' : ''}`}
        data-lab-undo-slot={k}
      >
        {piece ? (
          <button
            key={`${pieceId(piece)}#${dealt}`}
            type="button"
            className="ra-piece ra-piece--placed"
            style={{ animationDelay: `${(m - 1 - k) * 90}ms` }}
            onPointerDown={onDown(piece, k)}
            onClick={onRemove}
            onKeyDown={onKey}
            aria-label="Module posé : ← → pour le déplacer, Suppr pour le retirer"
            data-lab-undo-placed={pieceId(piece)}
          >
            <Tex>{pieceTex(piece)}</Tex>
          </button>
        ) : (
          <button type="button" className="ra-slot__empty" onClick={onChoose} aria-label="Choisir cette case">
            {chosen ? 'ici ▾' : 'pose ici'}
          </button>
        )}
      </div>
      {k > 0 ? <Pipe on={backN >= k} back vals={backN >= k ? stages[k] : null} token={at === k} /> : null}
    </>
  );
}

function CheckStrip({ L, yT, unit, run, full, done, running, mods }) {
  const words = done
    ? run.xs.length
      ? run.xs
          .map(
            (x, i) =>
              `Avec $${valTex(x)}$, la machine imprime $${valTex(run.outs[i])}$${run.outs[i] && run.same ? `${NB}: c’est le ticket de départ` : ''}.`,
          )
          .join(' ') + (run.same ? '' : ` Le ticket de départ était $${yT}$.`)
      : 'Ce chemin ne donne aucun nombre : pas de racine carrée pour un nombre négatif.'
    : running
      ? 'Le ticket remonte tes modules, puis le nombre trouvé repasse dans la machine…'
      : full
        ? 'Ton chemin du retour est posé. Remonte le ticket.'
        : 'Glisse un module du retour dans chaque case, ou clique-le.';
  return (
    <section className={`ra-check${done ? (run.same ? ' is-same' : ' is-other') : ''}`} data-lab-check>
      <div className="ra-check__pair">
        <Receipt id="start" title="Ticket" value={yT} unit={unit} />
        <b className="ra-check__sign">
          <Tex>{done ? (run.same ? '=' : '\\neq') : '\\;?\\;'}</Tex>
        </b>
        {done && run.outs.length ? (
          run.outs.map((o, i) => <Receipt key={i} id={`again-${i}`} title="Refait" value={valTex(o)} unit={unit} />)
        ) : (
          <Receipt id="again" title="Refait" value="?" faint />
        )}
      </div>
      <div className="ra-check__words">
        <MathText>{words}</MathText>
        {done && run.xs[0] ? (
          <p className="ra-check__chain">
            <Tex>{`${L} : ${chainTex(mods, run.xs[0])}`}</Tex>
          </p>
        ) : null}
      </div>
    </section>
  );
}

// ───────────────────────── the side: the number found, its sense, its words ─────────────────────────

function PipeSide({ sit, mods, yT, unit, run, done, truth, calc, zoom, onZoom, xsShown }) {
  const shown = calc ? truth : xsShown;
  const sure = calc || (done && run.same);
  const odd = shown.find((x) => !isWhole(x));
  const ok = sure && shown.length > 0;
  const say = sure ? situationWords(sit, yT, shown) : null;
  return (
    <>
      <Panel title="Le nombre trouvé" className="ra-found" data-lab-found>
        {!sure ? (
          <p className="ra-soft">
            {done
              ? 'Ce nombre-là ne redonne pas le ticket : essaie un autre chemin du retour.'
              : 'Remonte le ticket : le nombre qui en sort s’écrit ici.'}
          </p>
        ) : !shown.length ? (
          <p className="ra-soft">Aucun nombre ne donne ce ticket.</p>
        ) : (
          <>
            <p className="ra-found__x">
              <Tex>
                {shown.map((x) => `x = ${fracTex(x)}${isWhole(x) ? '' : ` ${decimalTex(x)}`}`).join(' \\quad ')}
              </Tex>
            </p>
            {odd ? <Zoom x={odd} mods={mods} L={sit.letter} yT={yT} unit={unit} level={zoom} onZoom={onZoom} /> : null}
          </>
        )}
      </Panel>
      <Panel title="Ça a du sens ?" className="ra-sense" data-lab-sense>
        <p>
          {ok ? (
            <MathText>{senseOf(sit, shown)}</MathText>
          ) : (
            <span className="ra-soft">Ce que le nombre veut dire dans la situation s’écrit ici.</span>
          )}
        </p>
      </Panel>
      <Panel title="En mots" className="ra-words" data-lab-words>
        <p>
          <MathText>
            {sure
              ? antecedentWords(sit.letter, yT, shown)
              : `$\\ldots$ est l’antécédent de $${yT}$ par $${sit.letter}$.`}
          </MathText>
        </p>
        {say ? (
          <p className="ra-words__say">
            <MathText>{say}</MathText>
          </p>
        ) : null}
      </Panel>
    </>
  );
}

/** The number line around a number that is not whole: zoom in by tenths; the exact and the rounded fed forward. */
function Zoom({ x, mods, L, yT, unit, level, onZoom }) {
  const v = numOf(x);
  const b = bracket(v, level);
  const [w, h, pad] = [204, 50, 14];
  const a = b.lo - b.step;
  const z = b.hi + b.step;
  const X = (t) => pad + ((t - a) / (z - a)) * (w - 2 * pad);
  const minor = Array.from({ length: 31 }, (_, i) => a + (i * b.step) / 10);
  const exact = valTex(runForward(mods, x).at(-1));
  const rc = roundedCheck(mods, x);
  const u = unitTex(unit);
  return (
    <div className="ra-zoom" data-lab-zoom-level={level}>
      <svg key={level} className="ra-zoom__line" viewBox={`0 0 ${w} ${h}`} aria-hidden="true">
        <line x1={pad} y1="22" x2={w - pad} y2="22" />
        <rect className="ra-zoom__in" x={X(b.lo)} y="16" width={X(b.hi) - X(b.lo)} height="12" rx="3" />
        {minor.map((t, i) => (
          <line
            key={i}
            className={i % 10 ? 'ra-zoom__minor' : ''}
            x1={X(t)}
            y1={i % 10 ? 18 : 13}
            x2={X(t)}
            y2={i % 10 ? 26 : 31}
          />
        ))}
        {[a, b.lo, b.hi, z].map((t) => (
          <text key={t} x={X(t)} y="45">
            {frText(Math.round(t * 1e6) / 1e6)}
          </text>
        ))}
        <path className="ra-zoom__mark" d={`M${X(v)} 20 l-6 -12 h12 Z`} />
      </svg>
      <div className="ra-zoom__row">
        <button
          type="button"
          className="ra-small"
          onClick={() => onZoom(level - 1)}
          disabled={level <= 0}
          data-lab-zoom="out"
        >
          Zoom −
        </button>
        <span>
          <MathText>{`$x$ est ${bracketWords(b)}.`}</MathText>
        </span>
        <button
          type="button"
          className="ra-small"
          onClick={() => onZoom(level + 1)}
          disabled={level >= 3}
          data-lab-zoom="in"
        >
          Zoom +
        </button>
      </div>
      <p className="ra-zoom__check" data-lab-check-exact>
        <Tex>{`${L}\\left(${fracTex(x)}\\right) = ${exact}${u}`}</Tex>
        <span className="ra-pill ra-pill--ok">pile le ticket</span>
      </p>
      {rc ? (
        <p className="ra-zoom__check" data-lab-check-round>
          <Tex>{`${L}(${valTex(rc.xr)}) = ${valTex(rc.out)}${u}`}</Tex>
          <span className="ra-pill">
            <MathText>{`presque, au lieu de $${yT}$`}</MathText>
          </span>
        </p>
      ) : (
        <p className="ra-soft ra-zoom__exact">Son écriture décimale tombe juste.</p>
      )}
    </div>
  );
}

// ───────────────────────── the balance ─────────────────────────

function EquationView({ mods, L, y, play }) {
  const lines = equationLines(mods, y);
  const [n, setN] = useState(1);
  const cur = lines[n - 1];
  const end = n >= lines.length;
  const xs = lines.at(-1).rights;
  return (
    <div className="ra-eq" data-lab-eq-shown={n}>
      <div className="ra-balance">
        <svg viewBox="0 0 420 150" className="ra-balance__frame" aria-hidden="true" preserveAspectRatio="none">
          <path className="ra-balance__foot" d="M170 146 h80 l-14 -14 h-52 Z" />
          <line className="ra-balance__post" x1="210" y1="132" x2="210" y2="30" />
          <line className="ra-balance__beam" x1="70" y1="34" x2="350" y2="34" />
          <circle className="ra-balance__pin" cx="210" cy="32" r="7" />
          <path className="ra-balance__arm" d="M80 34 L50 92 M80 34 L110 92 M340 34 L310 92 M340 34 L370 92" />
          <path className="ra-balance__pan" d="M34 92 h92 a46 16 0 0 1 -92 0 Z" />
          <path className="ra-balance__pan" d="M294 92 h92 a46 16 0 0 1 -92 0 Z" />
        </svg>
        <div key={`l${n}`} className="ra-balance__side ra-balance__side--left">
          <Tex>{cur.left}</Tex>
        </div>
        <div key={`r${n}`} className="ra-balance__side ra-balance__side--right">
          <Tex>
            {cur.rights.length ? cur.rights.map((v) => valTex(v)).join(' \\ \\text{ou}\\ ') : '\\text{aucun nombre}'}
          </Tex>
        </div>
        {cur.gesture ? (
          <div key={`g${n}`} className="ra-balance__gesture">
            <MathText>{gestureWords(cur.gesture)}</MathText>
          </div>
        ) : (
          <div className="ra-balance__gesture is-quiet">La balance est en équilibre.</div>
        )}
      </div>
      <ol className="ra-eq__lines">
        {lines.slice(0, n).map((l, i) => (
          <li key={i} className={i === n - 1 ? 'is-new' : ''} data-lab-eq-line={i}>
            <span className="ra-eq__tex">
              {l.tex ? <Tex>{l.tex}</Tex> : <span>aucun nombre n’a un carré négatif</span>}
            </span>
            {l.gesture ? (
              <span className="ra-eq__gesture">
                <MathText>{gestureWords(l.gesture)}</MathText>
              </span>
            ) : (
              <span className="ra-eq__gesture is-first">l’équation</span>
            )}
          </li>
        ))}
        {lines.slice(n).map((l, i) => (
          <li key={`next${i}`} className="is-next" aria-hidden="true">
            <span className="ra-eq__tex">?</span>
            <span className="ra-eq__gesture is-first">un geste de plus</span>
          </li>
        ))}
      </ol>
      <div className="ra-eq__acts">
        <Go
          quiet
          onClick={() => {
            play?.('undo');
            setN(1);
          }}
          disabled={n === 1}
          data-lab-eq-reset
        >
          Recommencer
        </Go>
        <Go
          onClick={() => {
            play?.('hop', n);
            setN(n + 1);
          }}
          disabled={end}
          data-lab-eq-next
        >
          Le même geste des deux côtés ▸
        </Go>
      </div>
      {end && xs.length ? (
        <p className="ra-eq__check" data-lab-eq-check>
          {`On vérifie, dans le sens de la machine${NB}: `}
          <Tex>{`${L} : ${chainTex(mods, xs.at(-1))}`}</Tex>
        </p>
      ) : null}
    </div>
  );
}

// ───────────────────────── the graph ─────────────────────────

const lerpWin = (a, b, k) => ({
  ...b,
  x0: a.x0 + (b.x0 - a.x0) * k,
  x1: a.x1 + (b.x1 - a.x1) * k,
  y0: a.y0 + (b.y0 - a.y0) * k,
  y1: a.y1 + (b.y1 - a.y1) * k,
});
const sameWin = (a, b) => a.x0 === b.x0 && a.x1 === b.x1 && a.y0 === b.y0 && a.y1 === b.y1;
const stillMotion = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/**
 * The window of the graph. While the ticket line is HELD it does not move (the line follows the hand, pixel for pixel);
 * released — or stepped by the keyboard — it slides to the window that frames the new ticket; a new situation jumps.
 */
function useGraphWindow(target, sitId, held) {
  const [shown, setShown] = useState(target);
  const shownRef = useRef(shown);
  shownRef.current = shown;
  const sitRef = useRef(sitId);
  const raf = useRef(0);
  const key = `${target.x0}|${target.x1}|${target.y0}|${target.y1}|${target.xStep}|${target.yStep}`;
  useEffect(() => {
    if (held) return undefined;
    const from = shownRef.current;
    const jump = sitRef.current !== sitId || stillMotion();
    sitRef.current = sitId;
    if (sameWin(from, target) && from.xStep === target.xStep && from.yStep === target.yStep) return undefined;
    if (jump) {
      setShown(target);
      return undefined;
    }
    const t0 = performance.now();
    const step = (now) => {
      const k = Math.min(1, (now - t0) / 380);
      setShown(k < 1 ? lerpWin(from, target, 1 - (1 - k) ** 3) : target);
      if (k < 1) raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf.current);
  }, [key, sitId, held]); // eslint-disable-line react-hooks/exhaustive-deps
  return held ?? shown;
}

function GraphView({ sit, mods, L, y, yT, xs, read, grab, onY, onRead }) {
  const svg = useRef(null);
  const [held, setHeld] = useState(null);
  const win = useGraphWindow(graphWindow(mods, y, xs), sit.id, held);
  const [W, H] = [552, 300];
  const [left, right, top, bottom] = [46, 14, 12, 26];
  const X = (v) => left + ((v - win.x0) / (win.x1 - win.x0)) * (W - left - right);
  const Y = (v) => top + ((win.y1 - v) / (win.y1 - win.y0)) * (H - top - bottom);
  const unX = (px) => win.x0 + ((px - left) / (W - left - right)) * (win.x1 - win.x0);
  const unY = (py) => win.y1 - ((py - top) / (H - top - bottom)) * (win.y1 - win.y0);
  const [ylo, yhi, ystep] = sit.yRange;
  const positive = xs.filter((x) => numOf(x) >= 0);
  const guess = (positive.at(-1) ?? xs.at(-1)) || null;
  const rd = read ?? snap(guess ? numOf(guess) : 1, win.readStep, win.x0, win.x1);
  const rc = readCheck(mods, y, rd);
  const pts = Array.from({ length: 241 }, (_, i) => {
    const x = win.x0 + ((win.x1 - win.x0) * i) / 240;
    return `${i ? 'L' : 'M'}${X(x).toFixed(1)} ${Y(fNum(mods, x)).toFixed(1)}`;
  }).join(' ');
  const gx = [];
  for (let t = Math.ceil(win.x0 / win.xStep) * win.xStep; t <= win.x1 + 1e-9; t += win.xStep)
    gx.push(Math.round(t * 1e6) / 1e6);
  const gy = [];
  for (let t = Math.ceil(win.y0 / win.yStep - 1e-9) * win.yStep; t <= win.y1 + 1e-9; t += win.yStep)
    gy.push(Math.round(t * 1e6) / 1e6);
  const toSvg = (e) => {
    const r = svg.current.getBoundingClientRect();
    return [((e.clientX - r.left) / r.width) * W, ((e.clientY - r.top) / r.height) * H];
  };
  const dragLevel = (e) => {
    e.preventDefault();
    // the window is frozen as it is now: the line stays under the hand, inside the frame he sees
    const still = win;
    setHeld(still);
    grab({
      move: (ev) => onY(snap(Math.max(still.y0, Math.min(still.y1, unY(toSvg(ev)[1]))), ystep, ylo, yhi)),
      up: () => setHeld(null),
    });
  };
  const dragRead = (e) => {
    e.preventDefault();
    grab({ move: (ev) => onRead(snap(unX(toSvg(ev)[0]), win.readStep, win.x0, win.x1)) });
  };
  const keyLevel = (e) => {
    const d = e.key === 'ArrowUp' ? 1 : e.key === 'ArrowDown' ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    onY(snap(y + d * ystep, ystep, ylo, yhi));
  };
  const keyRead = (e) => {
    const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    onRead(snap(rd + d * win.readStep, win.readStep, win.x0, win.x1));
  };
  const fy = fNum(mods, rd);
  const inY = (v) => v >= win.y0 && v <= win.y1;
  return (
    <div
      className="ra-graph"
      data-lab-read={String(rd)}
      data-lab-read-out={valAttr(rc.out)}
      data-lab-read-exact={rc.exact ? 'yes' : 'no'}
    >
      <div className="ra-graph__box">
        <svg ref={svg} viewBox={`0 0 ${W} ${H}`} className="ra-graph__svg">
          <defs>
            <clipPath id="ra-graph-clip">
              <rect x={left} y={top} width={W - left - right} height={H - top - bottom} />
            </clipPath>
          </defs>
          {gx.map((t) => (
            <g key={`x${t}`} className="ra-graph__grid">
              <line x1={X(t)} y1={top} x2={X(t)} y2={H - bottom} />
              <text x={X(t)} y={H - 8}>
                {frText(t)}
              </text>
            </g>
          ))}
          {gy.map((t) => (
            <g key={`y${t}`} className="ra-graph__grid">
              <line x1={left} y1={Y(t)} x2={W - right} y2={Y(t)} />
              <text x={left - 6} y={Y(t) + 4} textAnchor="end">
                {frText(t)}
              </text>
            </g>
          ))}
          {inY(0) ? <line className="ra-graph__axis" x1={left} y1={Y(0)} x2={W - right} y2={Y(0)} /> : null}
          <line className="ra-graph__axis" x1={X(0)} y1={top} x2={X(0)} y2={H - bottom} />
          <path className="ra-graph__curve" d={pts} clipPath="url(#ra-graph-clip)" />
          {xs.map((x, i) => (
            <g key={i} className="ra-graph__hit">
              <line x1={X(numOf(x))} y1={Y(y)} x2={X(numOf(x))} y2={inY(0) ? Y(0) : H - bottom} />
              <circle cx={X(numOf(x))} cy={Y(y)} r="6" />
            </g>
          ))}
          <g
            className="ra-graph__reader"
            onPointerDown={dragRead}
            onKeyDown={keyRead}
            tabIndex={0}
            role="slider"
            aria-label="La lecture : ← →"
            aria-valuenow={rd}
            data-lab-reader
          >
            <line x1={X(rd)} y1={top} x2={X(rd)} y2={H - bottom} />
            {inY(fy) ? <circle cx={X(rd)} cy={Y(fy)} r="5" /> : null}
            <rect x={X(rd) - 14} y={H - bottom - 16} width="28" height="16" rx="5" />
            <path
              d={`M${X(rd) - 5} ${H - bottom - 8} h10 M${X(rd) - 5} ${H - bottom - 8} l3 -3 M${X(rd) - 5} ${H - bottom - 8} l3 3 M${X(rd) + 5} ${H - bottom - 8} l-3 -3 M${X(rd) + 5} ${H - bottom - 8} l-3 3`}
            />
          </g>
          <g
            className="ra-graph__level"
            onPointerDown={dragLevel}
            onKeyDown={keyLevel}
            tabIndex={0}
            role="slider"
            aria-label="Le ticket : ↑ ↓"
            aria-valuenow={y}
            data-lab-level
          >
            <line x1={left} y1={Y(y)} x2={W - right} y2={Y(y)} />
            <line className="ra-graph__level-hit" x1={left} y1={Y(y)} x2={W - right} y2={Y(y)} />
            <rect x={W - right - 40} y={Y(y) - 11} width="40" height="22" rx="6" />
            <path d={`M${W - right - 20} ${Y(y) - 6} l-4 4 h8 Z M${W - right - 20} ${Y(y) + 6} l-4 -4 h8 Z`} />
          </g>
        </svg>
        {xs.map((x, i) => (
          <span
            key={i}
            className="ra-graph__tag"
            style={{ left: `${(X(numOf(x)) / W) * 100}%`, top: `${((inY(0) ? Y(0) : H - bottom) / H) * 100}%` }}
          >
            <Tex>{valTex(x)}</Tex>
          </span>
        ))}
        <span className="ra-graph__ticket" style={{ top: `${(Y(y) / H) * 100}%` }}>
          <Tex>{yT}</Tex>
        </span>
      </div>
      <div className="ra-graph__cards">
        <div className="ra-graph__card" data-lab-graph-calc>
          <b>Le calcul</b>
          <p>
            <MathText>{antecedentWords(L, yT, xs)}</MathText>
          </p>
        </div>
        <div className={`ra-graph__card${rc.exact ? ' is-exact' : ' is-near'}`} data-lab-graph-read>
          <b>La lecture</b>
          <p>
            <MathText>{`Tu lis $x = ${nTex(rd)}$${NB}: $${L}(${nTex(rd)}) = ${valTex(rc.out)}$.`}</MathText>{' '}
            {rc.exact ? (
              'Pile le ticket : la lecture est exacte.'
            ) : (
              <MathText>{`Pas tout à fait $${yT}$${NB}: la lecture n’est qu’approchée.`}</MathText>
            )}
          </p>
        </div>
      </div>
    </div>
  );
}

// ───────────────────────── the product that gives 0 ─────────────────────────

function ProductView({ hook, f1, f2, zeros, range, px, pxT, grab, onPx, onFactors }) {
  const line = useRef(null);
  const [u, v, w] = productAt(f1, f2, px);
  const v0 = hook.v;
  const ends = [range[0], range[1]].flatMap((t) => productAt(f1, f2, t).slice(0, 2).map(Math.abs));
  const side = Math.max(1, ...ends);
  // the parabola
  const [PW, PH] = [210, 210];
  const samples = Array.from({ length: 121 }, (_, i) => {
    const t = range[0] + ((range[1] - range[0]) * i) / 120;
    return [t, productAt(f1, f2, t)[2]];
  });
  const hs = samples.map(([, h]) => h);
  const [h0, h1] = [Math.min(0, ...hs), Math.max(0, ...hs)];
  const PX = (t) => 14 + ((t - range[0]) / (range[1] - range[0])) * (PW - 24);
  const PY = (h) => 10 + ((h1 - h) / (h1 - h0 || 1)) * (PH - 26);
  const curve = samples.map(([t, h], i) => `${i ? 'L' : 'M'}${PX(t).toFixed(1)} ${PY(h).toFixed(1)}`).join(' ');
  // the number line
  const [NW, NH] = [540, 50];
  const NX = (t) => 16 + ((t - range[0]) / (range[1] - range[0])) * (NW - 32);
  const ticks = [];
  for (let t = Math.ceil(range[0]); t <= range[1]; t++) ticks.push(t);
  const fromLine = (e) => {
    const r = line.current.getBoundingClientRect();
    const t = range[0] + ((((e.clientX - r.left) / r.width) * NW - 16) / (NW - 32)) * (range[1] - range[0]);
    onPx(magnet(snap(t, 0.05, range[0], range[1]), zeros, 0.1));
  };
  const step = (k, val) => {
    const next = [[...f1], [...f2]];
    const [i, j] = k;
    next[i][j] = j === 0 && val === 0 ? (next[i][0] > 0 ? -1 : 1) : val;
    onFactors(next[0], next[1]);
  };
  // the rectangle
  const [RW, RH, RP] = [210, 210, 10];
  const rw = (Math.abs(u) / side) * (RW - 2 * RP);
  const rh = (Math.abs(v) / side) * (RH - 2 * RP);
  const sign = w > 0 ? 'plus' : w < 0 ? 'minus' : 'zero';
  const gauge = (val, id) => {
    const hgt = (Math.abs(val) / side) * 92;
    return (
      <div className={`ra-gauge${val === 0 ? ' is-zero' : ''}`} data-lab-gauge={id}>
        <span className="ra-gauge__tube">
          <i className={`ra-gauge__fill${val < 0 ? ' is-neg' : ''}`} style={{ height: `${hgt}px` }} />
          <b className="ra-gauge__zero" />
        </span>
        <Tex>{nTex(val)}</Tex>
      </div>
    );
  };
  return (
    <div className="ra-prod">
      <div className="ra-prod__set">
        <span className="ra-prod__factor">
          <span className="ra-prod__name">
            <small>premier facteur</small>
            <Tex>{factorTex(f1, v0)}</Tex>
          </span>
          <Stepper name="a" label={<Tex>a</Tex>} value={f1[0]} onStep={(t) => step([0, 0], t)} min={-10} max={10} />
          <Stepper name="b" label={<Tex>b</Tex>} value={f1[1]} onStep={(t) => step([0, 1], t)} min={-60} max={60} />
        </span>
        <span className="ra-prod__factor">
          <span className="ra-prod__name">
            <small>second facteur</small>
            <Tex>{factorTex(f2, v0)}</Tex>
          </span>
          <Stepper name="c" label={<Tex>c</Tex>} value={f2[0]} onStep={(t) => step([1, 0], t)} min={-10} max={10} />
          <Stepper name="d" label={<Tex>d</Tex>} value={f2[1]} onStep={(t) => step([1, 1], t)} min={-60} max={60} />
        </span>
      </div>
      <div className="ra-prod__main">
        <div className="ra-prod__gauges">
          {gauge(u, '1')}
          <Tex>\times</Tex>
          {gauge(v, '2')}
        </div>
        <div className="ra-prod__rect" data-lab-rect={sign}>
          <svg viewBox={`0 0 ${RW} ${RH}`} aria-hidden="true">
            <path className="ra-prod__grid" d={`M${RP} ${RP} V${RH - RP} H${RW - RP}`} />
            <rect
              className={`ra-prod__area is-${sign}`}
              x={RP}
              y={RH - RP - rh}
              width={Math.max(rw, sign === 'zero' ? 0 : 1)}
              height={Math.max(rh, sign === 'zero' ? 0 : 1)}
            />
            {sign === 'zero' ? (
              <line
                className="ra-prod__flat"
                x1={RP}
                y1={RH - RP - rh}
                x2={RP + Math.max(rw, 2)}
                y2={RH - RP - (rw ? 0 : rh)}
              />
            ) : null}
          </svg>
          <span className="ra-prod__legend">
            <Tex>{`\\text{aire} = ${nTex(u)} \\times ${par(nTex(v))} = ${nTex(w)}`}</Tex>
          </span>
        </div>
        <div className="ra-prod__curve">
          <svg viewBox={`0 0 ${PW} ${PH}`} aria-hidden="true">
            <line className="ra-graph__axis" x1="10" y1={PY(0)} x2={PW - 6} y2={PY(0)} />
            {range[0] <= 0 && range[1] >= 0 ? (
              <line className="ra-graph__axis" x1={PX(0)} y1="6" x2={PX(0)} y2={PH - 12} />
            ) : null}
            <path className="ra-graph__curve" d={curve} />
            {zeros.map((z, i) => (
              <circle key={i} className="ra-prod__root" cx={PX(numOf(z))} cy={PY(0)} r="5" />
            ))}
            <circle className="ra-prod__dot" cx={PX(px)} cy={PY(w)} r="6" />
          </svg>
          <span className="ra-prod__cap">
            <Tex>{`h(${v0})`}</Tex> selon <Tex>{v0}</Tex>
          </span>
        </div>
      </div>
      <div className="ra-prod__line">
        <svg
          ref={line}
          viewBox={`0 0 ${NW} ${NH}`}
          onPointerDown={(e) => {
            fromLine(e);
            grab({ move: fromLine });
          }}
          data-lab-px-line
        >
          <line className="ra-prod__axis" x1="8" y1="20" x2={NW - 8} y2="20" />
          {ticks.map((t) => (
            <g key={t} className="ra-graph__grid">
              <line x1={NX(t)} y1="14" x2={NX(t)} y2="26" />
              <text x={NX(t)} y="44">
                {frText(t)}
              </text>
            </g>
          ))}
          {zeros.map((z, i) => (
            <circle key={i} className="ra-prod__root" cx={NX(numOf(z))} cy="20" r="7" />
          ))}
          <path className="ra-prod__cursor" d={`M${NX(px)} 18 l-8 -14 h16 Z`} />
        </svg>
        {zeros.map((z, i) => (
          <span key={i} className="ra-prod__zero" style={{ left: `${(NX(numOf(z)) / NW) * 100}%` }}>
            <Tex>{valTex(z)}</Tex>
          </span>
        ))}
      </div>
      <Slider
        name="px"
        label="Fais varier le nombre qui entre :"
        show={<Tex>{`${v0} = ${pxT}`}</Tex>}
        value={px}
        min={range[0]}
        max={range[1]}
        step={0.05}
        onChange={(t) => onPx(magnet(t, zeros, 0.1))}
      />
      <p className={`ra-prod__words${w === 0 ? ' is-zero' : ''}`} data-lab-product-words>
        <MathText>{productWords(f1, f2, px)}</MathText>
        {hook.say ? (
          <>
            {' '}
            <MathText>{hook.say(px, u, v, w)}</MathText>
          </>
        ) : null}
      </p>
    </div>
  );
}

function ProductSide({ f1, f2, zeros, hook, px, onJump }) {
  const [u, v, w] = productAt(f1, f2, px);
  return (
    <>
      <Panel title="Les antécédents de 0" data-lab-zeros>
        <p>
          <MathText>{zeroWords(f1, f2)}</MathText>
        </p>
        <div className="ra-jumps">
          {zeros.map((z, i) => (
            <button key={i} type="button" className="ra-small" onClick={() => onJump(numOf(z))} data-lab-jump={i}>
              <MathText>{`Aller à $${valTex(z)}$`}</MathText>
            </button>
          ))}
        </div>
      </Panel>
      <Panel title="Le produit" data-lab-product-panel>
        <p className={`ra-big${w === 0 ? ' is-zero' : ''}`}>
          <Tex>{`${nTex(u)} \\times ${par(nTex(v))} = ${nTex(w)}`}</Tex>
        </p>
        <p className="ra-soft">
          {w === 0
            ? 'Un facteur vaut 0 : le rectangle s’aplatit, son aire est nulle.'
            : 'Deux facteurs non nuls : le rectangle a une aire.'}
        </p>
      </Panel>
      <Panel title="Dans la situation" data-lab-hook-panel>
        <p>
          {hook.say ? (
            <MathText>{hook.say(px, u, v, w)}</MathText>
          ) : (
            <span className="ra-soft">Règle tes deux facteurs avec a, b, c, d, puis promène le curseur.</span>
          )}
        </p>
      </Panel>
    </>
  );
}
