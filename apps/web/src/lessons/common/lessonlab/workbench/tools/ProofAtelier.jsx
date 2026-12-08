/**
 * « L’ATELIER DES PREUVES » — the workbench's tool of its lesson (`tools.js`) (id `proof-atelier`). One idea,
 * six benches (the kit's tabs): examples SUGGEST, ONE counter-example DESTROYS, only the LETTER PROVES.
 *   Programme  he builds a programme de calcul from step chips (dragged, reordered, removed), runs it on five numbers at
 *              once (the table fills, step by step) and « avec x » beside them: each line written, then reduced.
 *   Magie      a magician's trick played on his secret number; the slabs (bags of x, units) show why it always works.
 *   Duel       two ways to compute the same thing (or not): a table of numbers, the green frames, the two reductions.
 *   Contre-exemple  a bench of numbers to test against a claim, by hand or by a hunt that stops at the first that fails.
 *   Points     dots that pair up, columns that even out, a tablet cut in two staircases, digits reversed.
 *   Motifs     rows of matches and of tables counted three ways; a 3 × 3 square dragged on a calendar.
 * Nothing is asked, judged, counted or kept: `state` lives while the lab is open. The mathematics and the words:
 * `../proofAtelier.js`; the drawings: `./proofPictures.jsx`. The root carries the state as `data-lab-…` (see `data`).
 */
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import MathText from '../../../components/MathText';
import { Atelier, Chips, Go, Panel, Situations, Stepper, Tabs, Tex } from './labKit';
import { DotsBoard, Magician, MatchRow, SlabBoard, TableRow } from './proofPictures';
import {
  CLAIMS,
  DOT_PROOF,
  DOT_RANGES,
  DUEL_XS,
  FIRST_OF,
  MAX_STEPS,
  NUM_RANGE,
  NUM_SETS,
  PATTERN_N,
  PATTERN_POLY,
  PATTERN_PROOF,
  SITUATIONS,
  SQUARE_OFFSETS,
  STEP_KINDS,
  VIEWS,
  WAYS,
  calendarWords,
  cellOf,
  dotsTex,
  dotsWords,
  duelLines,
  duelVerdict,
  duelWords,
  factorTex,
  fits,
  huntWords,
  kindOf,
  letterWords,
  linesOf,
  magicRead,
  magicWhy,
  middlesOf,
  monthOf,
  moveSquare,
  nT,
  nextUntested,
  observe,
  openDone,
  orderWords,
  parseSteps,
  polyTex,
  polysOf,
  programWords,
  pval,
  rawTex,
  runSteps,
  situationOf,
  stepNum,
  stepsKey,
  termsPoly,
  termsTex,
} from '../proofAtelier';
import './proofAtelier.css';

const NB = ' ';
const NN = ' ';
const STEP_MS = 300;
const HUNT_MS = 110;
const MO = monthOf();
const MIDS = middlesOf(MO);
const ROWS = Math.ceil((MO.offset + MO.days) / 7);
const WEEK = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];
let uid = 0;
const newId = () => `p${Date.now().toString(36)}${(uid += 1)}`;
const inside = (el, px, py, pad = 14) => {
  const r = el?.getBoundingClientRect?.();
  return !!r && px >= r.left - pad && px <= r.right + pad && py >= r.top - pad && py <= r.bottom + pad;
};

// the atelier opens ALIVE: « À moi », a programme of three steps already run on five numbers
const START = {
  view: 'programme',
  sit: 'free',
  last: FIRST_OF,
  steps: parseSteps(situationOf('free').steps, 'a'),
  nums: NUM_SETS[0],
  deal: 0,
  sel: 2,
  secret: 12,
  at: 0,
  open: false,
  mine: 4,
  done: openDone(CLAIMS.euler),
  pick: null,
  m: 3,
  k: 2,
  n: 4,
  a: 5,
  b: 2,
  joined: false,
  pn: 4,
  way: 'lea',
  mid: 16,
  letters: false,
};
/** What a situation sets when he picks it. */
function opening(x) {
  if (x.view === 'programme') return { steps: parseSteps(x.steps, x.id) };
  if (x.view === 'magie') return { secret: x.secret, at: 0, open: false };
  if (x.view === 'chasse') {
    const done = openDone(CLAIMS[x.claim]);
    return { done, pick: done.at(-1) ?? null };
  }
  if (x.view === 'points') return { joined: false };
  if (x.view === 'motifs') return { way: 'lea' };
  return {};
}
const PARAMS = {
  odd2: [
    { key: 'm', label: 'Premier impair', show: (q) => 2 * q.m + 1 },
    { key: 'k', label: 'Second impair', show: (q) => 2 * q.k + 1 },
  ],
  three: [{ key: 'n', label: 'Le premier', show: (q) => q.n }],
  rect: [{ key: 'n', label: 'Rangées', show: (q) => q.n }],
  digits: [
    { key: 'a', label: 'Dizaines', show: (q) => q.a },
    { key: 'b', label: 'Unités', show: (q) => q.b },
  ],
};
const DOT_GO = {
  odd2: ['Assembler les points seuls', 'Séparer'],
  three: ['Déplacer un point', 'Le remettre'],
  rect: ['Séparer les escaliers', 'Recoller'],
  digits: ['Faire la soustraction', 'Revoir les deux nombres'],
};

/** What a dragged chip or step shows under the pointer. */
const ghostTex = (d) => {
  const n = d.n ?? kindOf(d.k).n;
  return n == null ? kindOf(d.k).face : `${kindOf(d.k).face}\\,${nT(n)}`;
};

// ───────────────────────── one step of the programme ─────────────────────────

function StepCard({ st, i, count, onDown, act }) {
  const d = kindOf(st.k);
  const key = (e) => {
    const map = { ArrowUp: ['move', -1], ArrowDown: ['move', 1], ArrowRight: ['num', 1], ArrowLeft: ['num', -1] };
    if (map[e.key]) act(i, ...map[e.key]);
    else if (e.key === 'Delete' || e.key === 'Backspace') act(i, 'remove');
    else return;
    e.preventDefault();
  };
  return (
    <div
      className={`pa-card pa-k--${st.k}`}
      tabIndex={0}
      role="group"
      aria-label={`Étape ${i + 1}${NB}: ${d.word}`}
      onKeyDown={key}
      onPointerDown={(e) => !e.target.closest('button') && onDown(e)}
      data-lab-step-card={i}
      data-lab-drag={`step:${i}`}
    >
      <span className="pa-card__grip" aria-hidden="true">
        ⠿
      </span>
      <span className="pa-card__face">
        {st.n == null ? (
          <b>
            <Tex>{d.face}</Tex>
          </b>
        ) : (
          <>
            <button type="button" onClick={() => act(i, 'num', -1)} aria-label="Moins" data-lab-step-num={`${i}-`}>
              −
            </button>
            <b>
              <Tex>{`${d.face}\\,${nT(st.n)}`}</Tex>
            </b>
            <button type="button" onClick={() => act(i, 'num', 1)} aria-label="Plus" data-lab-step-num={`${i}+`}>
              +
            </button>
          </>
        )}
        <small>{d.word}</small>
      </span>
      <span className="pa-card__tools">
        <button
          type="button"
          disabled={i === 0}
          onClick={() => act(i, 'move', -1)}
          aria-label="Plus tôt"
          data-lab-step-move={`${i}<`}
        >
          ▴
        </button>
        <button
          type="button"
          disabled={i === count - 1}
          onClick={() => act(i, 'move', 1)}
          aria-label="Plus tard"
          data-lab-step-move={`${i}>`}
        >
          ▾
        </button>
      </span>
      <button
        type="button"
        className="pa-card__x"
        onClick={() => act(i, 'remove')}
        aria-label="Enlever"
        data-lab-step-remove={i}
      >
        ✕
      </button>
    </div>
  );
}

// ───────────────────────── the atelier ─────────────────────────

export function ProofAtelier({ state, setState }) {
  const s = { ...START, ...(state ?? {}) };
  const sit = situationOf(s.sit);
  const view = s.view;

  const [anim, setAnim] = useState(null);
  const [drag, setDrag] = useState(null);
  const [note, setNote] = useState(null);
  const [hunting, setHunting] = useState(false);
  const [calDrag, setCalDrag] = useState(false);
  const grid = useRef(null);
  const tray = useRef(null);
  const cal = useRef(null);

  const put = (patch) => setState((w) => ({ ...START, ...(w ?? {}), ...patch }));

  // —— the situations and the benches ——
  const pick = (id) => {
    const x = situationOf(id);
    setHunting(false);
    put({ sit: id, view: x.view, last: { ...s.last, [x.view]: id }, ...opening(x) });
    if (x.view === 'programme') setAnim(0);
  };
  const openView = (v) => {
    setHunting(false);
    put({ view: v, sit: s.last[v] ?? FIRST_OF[v] });
    if (v === 'programme') setAnim(0);
  };

  // —— the programme: steps edited, the run that fills the table ——
  const steps = view === 'programme' ? s.steps : [];
  useEffect(() => {
    if (anim == null) return undefined;
    const t = setTimeout(() => setAnim(anim < steps.length ? anim + 1 : null), STEP_MS);
    return () => clearTimeout(t);
  }, [anim, steps.length]);
  useEffect(() => {
    if (state == null) setAnim(0);
  }, []);
  useEffect(() => {
    if (!note) return undefined;
    const t = setTimeout(() => setNote(null), 2600);
    return () => clearTimeout(t);
  }, [note]);
  const editSteps = (fn) => {
    const next = fn(s.steps);
    if (next === s.steps) return;
    if (!fits(next)) {
      setNote(
        next.length > MAX_STEPS
          ? `Cinq étapes au plus${NB}: enlève-en une.`
          : `Au-delà du carré, ce labo s’arrête${NB}: essaie un autre ordre.`,
      );
      return;
    }
    put({ steps: next });
    setAnim(0);
  };
  const act = (i, what, d) =>
    editSteps((list) => {
      if (what === 'remove') return list.filter((_, j) => j !== i);
      if (what === 'num') return list.map((st, j) => (j === i && st.n != null ? { ...st, n: stepNum(st, d) } : st));
      const t = i + d;
      if (t < 0 || t >= list.length) return list;
      const out = [...list];
      [out[i], out[t]] = [out[t], out[i]];
      return out;
    });
  const insert = (k, at) =>
    editSteps((list) => [...list.slice(0, at), { id: newId(), k, n: kindOf(k).n }, ...list.slice(at)]);
  const relocate = (id, at) =>
    editSteps((list) => {
      const st = list.find((x) => x.id === id);
      const rest = list.filter((x) => x.id !== id);
      return st ? [...rest.slice(0, at), st, ...rest.slice(at)] : list;
    });

  // —— dragging: a chip of the tray, a step card, the calendar's square ——
  const atOf = (d, py) =>
    [...(grid.current?.querySelectorAll('[data-pa-row]') ?? [])]
      .filter((el) => el.getAttribute('data-pa-row') !== d.id)
      .filter((el) => {
        const r = el.getBoundingClientRect();
        return r.top + r.height / 2 < py;
      }).length;
  const finish = (d) => {
    if (!d.live) {
      if (d.src === 'tray') insert(d.k, s.steps.length);
      return;
    }
    if (d.over === 'grid') {
      if (d.src === 'tray') insert(d.k, d.at);
      else relocate(d.id, d.at);
    } else if (d.over === 'tray' && d.src === 'step') editSteps((list) => list.filter((x) => x.id !== d.id));
  };
  const live = useRef({});
  live.current = { finish, atOf, drag };
  const begin = (src, e) => {
    if (e.button > 0) return;
    e.preventDefault();
    setDrag({ ...src, sx: e.clientX, sy: e.clientY, px: e.clientX, py: e.clientY, live: false, over: null, at: 0 });
  };
  const dragging = drag != null;
  useEffect(() => {
    if (!dragging) return undefined;
    const move = (e) =>
      setDrag((d) => {
        if (!d) return d;
        const moved = d.live || Math.hypot(e.clientX - d.sx, e.clientY - d.sy) > 5;
        const over = !moved
          ? null
          : inside(grid.current, e.clientX, e.clientY)
            ? 'grid'
            : inside(tray.current, e.clientX, e.clientY)
              ? 'tray'
              : null;
        const at = over === 'grid' ? live.current.atOf(d, e.clientY) : 0;
        return { ...d, px: e.clientX, py: e.clientY, live: moved, over, at };
      });
    const up = () => {
      const d = live.current.drag;
      setDrag(null);
      if (d) live.current.finish(d);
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
  useEffect(() => {
    if (!calDrag) return undefined;
    const move = (e) => {
      const r = cal.current?.getBoundingClientRect();
      if (!r) return;
      const c = Math.floor(((e.clientX - r.left) / r.width) * 7);
      const row = Math.floor(((e.clientY - r.top) / r.height) * ROWS);
      const day = row * 7 + c - MO.offset + 1;
      if (MIDS.includes(day)) setState((w) => ({ ...START, ...(w ?? {}), mid: day }));
    };
    const up = () => setCalDrag(false);
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
    return () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
    };
  }, [calDrag]);
  const keyClick = (fn) => (e) => {
    if (e.detail === 0) fn();
  };

  // —— the hunt: one number after another, until the first that fails ——
  const claim = sit.claim ? CLAIMS[sit.claim] : null;
  const testAt = (i) =>
    setState((w) => {
      const cur = { ...START, ...(w ?? {}) };
      return { ...cur, done: cur.done.includes(i) ? cur.done : [...cur.done, i], pick: i };
    });
  useEffect(() => {
    if (!hunting || !claim) return undefined;
    const i = nextUntested(claim, s.done);
    if (i < 0) {
      setHunting(false);
      return undefined;
    }
    const t = setTimeout(() => {
      testAt(i);
      if (!claim.test(claim.values[i]).ok) setHunting(false);
    }, HUNT_MS);
    return () => clearTimeout(t);
  }, [hunting, s.done, claim]);

  // ───────────────────────── what each bench reads ─────────────────────────

  const shown = (i) => anim == null || anim >= i;
  let formula = null;
  let stage = null;
  let side = null;
  let data = {};

  if (view === 'programme') {
    const runs = s.nums.map((v) => runSteps(steps, v));
    const outs = runs.map((r) => r.at(-1));
    const lines = linesOf(steps);
    const p = polysOf(steps).at(-1);
    const seen = observe(s.nums, outs);
    const L = sit.sheet ? '\\text{A2}' : 'x';
    const raw = rawTex(steps, L, !!sit.sheet);
    const red = polyTex(p);
    // the spreadsheet's column reads « 5 × A2 », never « 5A2 »
    const redL = polyTex(p, L).replace(/(\d)\\text/g, '$1 \\times \\text');
    const fac = factorTex(p);
    formula = (
      <span className="pa-formula">
        <Tex>{sit.sheet ? `\\text{B2} = ${raw}` : `x \\longmapsto ${raw}`}</Tex>
        {raw !== redL ? <Tex>{`= ${redL}`}</Tex> : null}
      </span>
    );
    data = {
      'data-lab-steps': stepsKey(steps),
      'data-lab-nums': s.nums.join('|'),
      'data-lab-pattern': seen.kind,
      'data-lab-reduced': red,
      'data-lab-anim': anim == null ? 'idle' : 'run',
    };
    const lifted = drag?.live && drag.src === 'step' ? drag.id : null;
    const slotAt = drag?.live && drag.over === 'grid' ? drag.at : null;
    const rows = [];
    steps.forEach((st, i) => {
      if (st.id === lifted) return;
      if (slotAt === rows.length) rows.push(<i key="slot" className="pa-slot" />);
      rows.push(
        <div key={st.id} className="pa-row" data-pa-row={st.id}>
          <StepCard
            st={st}
            i={i}
            count={steps.length}
            onDown={(e) => begin({ src: 'step', id: st.id, k: st.k, n: st.n }, e)}
            act={act}
          />
          {runs.map((r, j) => (
            <span
              key={`${j}${r[0]}`}
              className={`pa-cell${shown(i + 1) ? ' is-in' : ' is-wait'}`}
              style={{ '--j': j }}
              data-lab-cell={`${i + 1}:${r[0]}`}
            >
              {shown(i + 1) ? <Tex>{nT(r[i + 1])}</Tex> : null}
            </span>
          ))}
          <span className={`pa-cell pa-cell--x${shown(i + 1) ? ' is-in' : ' is-wait'}`} data-lab-line={i + 1}>
            {lines[i] && shown(i + 1) ? (
              <>
                <small>
                  <Tex>{lines[i].written}</Tex>
                </small>
                {lines[i].written !== lines[i].reduced ? (
                  <b>
                    <Tex>{`= ${lines[i].reduced}`}</Tex>
                  </b>
                ) : null}
              </>
            ) : null}
          </span>
        </div>,
      );
    });
    if (slotAt != null && slotAt >= rows.length) rows.push(<i key="slot" className="pa-slot" />);
    const done = anim == null;
    stage = (
      <div className="pa-prog-wrap">
        <div
          className={`pa-tray${drag?.over === 'tray' && drag.src === 'step' ? ' is-bin' : ''}`}
          ref={tray}
          data-lab-tray
        >
          {STEP_KINDS.map((d) => (
            <button
              key={d.k}
              type="button"
              className={`pa-chip pa-k--${d.k}`}
              onPointerDown={(e) => begin({ src: 'tray', k: d.k }, e)}
              onClick={keyClick(() => insert(d.k, s.steps.length))}
              aria-label={`Ajouter l’étape ${d.word}`}
              data-lab-add={d.k}
              data-lab-drag={`tray:${d.k}`}
            >
              <Tex>{d.n == null ? d.face : `${d.face}\\,${nT(d.n)}`}</Tex>
              <small>{d.word}</small>
            </button>
          ))}
          {note ? (
            <p className="pa-note" role="status">
              {note}
            </p>
          ) : null}
        </div>
        {sit.sheet ? (
          <div className="pa-fx" data-lab-sheet>
            <b>fx</b>
            <Tex>{`\\text{B2} = ${raw}`}</Tex>
            <small>recopiée vers le bas</small>
          </div>
        ) : null}
        <div className={`pa-prog${slotAt != null ? ' is-over' : ''}`} ref={grid} data-lab-grid>
          <div className="pa-row pa-row--head">
            <span className="pa-row__label">{sit.sheet ? 'Colonne A' : 'Je choisis'}</span>
            {s.nums.map((v, j) => (
              <button
                key={`${j}${v}`}
                type="button"
                className={`pa-num${j === s.sel ? ' is-on' : ''}`}
                onClick={() => put({ sel: j })}
                aria-pressed={j === s.sel}
                data-lab-num={j}
              >
                {sit.sheet ? <small>{`A${j + 2}`}</small> : null}
                <Tex>{nT(v)}</Tex>
              </button>
            ))}
            <span className="pa-cell pa-cell--x pa-cell--letter">
              <Tex>x</Tex>
              <small>la lettre</small>
            </span>
          </div>
          {rows.length ? rows : <p className="pa-empty">Glisse une étape ici, ou touche une étape du haut.</p>}
          <div className="pa-row pa-row--out">
            <span className="pa-row__label">{sit.sheet ? 'Colonne B' : 'Résultat'}</span>
            {outs.map((r, j) => (
              <span
                key={`${j}${s.nums[j]}`}
                className={`pa-cell pa-cell--out${done ? ' is-in' : ' is-wait'}`}
                data-lab-out={`${s.nums[j]}:${r}`}
              >
                {done ? <Tex>{nT(r)}</Tex> : null}
              </span>
            ))}
            <span className={`pa-cell pa-cell--x pa-cell--red${done ? ' is-in' : ' is-wait'}`}>
              {done ? <Tex>{red}</Tex> : null}
            </span>
          </div>
        </div>
        <div className="pa-controls">
          <Stepper
            name="num"
            label="Le nombre choisi"
            value={s.nums[s.sel]}
            show={<Tex>{nT(s.nums[s.sel])}</Tex>}
            min={NUM_RANGE[0]}
            max={NUM_RANGE[1]}
            onStep={(v) => {
              put({ nums: s.nums.map((x, j) => (j === s.sel ? v : x)) });
              setAnim(0);
            }}
          />
          <Go onClick={() => setAnim(0)} disabled={!done} data-lab-go="run">
            {done ? 'Relancer ▸' : 'En route…'}
          </Go>
          <Go
            quiet
            onClick={() => {
              const deal = (s.deal + 1) % NUM_SETS.length;
              put({ deal, nums: NUM_SETS[deal] });
              setAnim(0);
            }}
            data-lab-go="deal"
          >
            D’autres nombres
          </Go>
          <Go quiet onClick={() => editSteps(() => [])} disabled={!steps.length} data-lab-go="clear">
            Tout enlever
          </Go>
        </div>
      </div>
    );
    side = (
      <>
        <Panel title="Le programme" className="pa-words" data-lab-program>
          <p>
            <MathText>{programWords(steps)}</MathText>
          </p>
        </Panel>
        <Panel title="Ce que tu vois" className="pa-words" data-lab-seen>
          <p>
            <MathText>{seen.words}</MathText>
          </p>
          <p className="pa-soft">{`Cinq essais${NB}: une idée, pas encore une preuve.`}</p>
        </Panel>
        <Panel title="Avec la lettre" className="pa-words pa-words--x" data-lab-letter>
          <p>
            <MathText>{letterWords(p)}</MathText>
          </p>
          {fac ? (
            <p className="pa-factor">
              <Tex>{fac}</Tex>
            </p>
          ) : null}
        </Panel>
      </>
    );
  }

  if (view === 'magie') {
    const ms = parseSteps(sit.steps, 'm');
    const n = ms.length;
    const at = Math.min(s.at, n);
    const vals = runSteps(ms, s.secret);
    const ps = polysOf(ms);
    const p = ps[at];
    const end = at === n;
    const read = magicRead(ps[n], vals[n]);
    const answer = read.kind === 'const' ? `Tu trouves $${nT(read.r)}$${NN}!` : sit.reveal(read.x);
    const lines = linesOf(ms);
    const raw = rawTex(ms.slice(0, at));
    const red = polyTex(p);
    formula = (
      <span className="pa-formula">
        <Tex>{`x \\longmapsto ${raw}`}</Tex>
        {raw !== red ? <Tex>{`= ${red}`}</Tex> : null}
      </span>
    );
    data = {
      'data-lab-secret': s.secret,
      'data-lab-at': at,
      'data-lab-open': s.open ? 'yes' : 'no',
      'data-lab-magic': end ? String(read.kind === 'const' ? read.r : read.x) : undefined,
    };
    stage = (
      <div className="pa-magic">
        <div className="pa-magic__top">
          <div className="pa-magic__mage">
            <div className={`pa-bubble${end ? ' is-end' : ''}`} key={`${s.sit}${at}`} data-lab-bubble>
              {at === 0 ? (
                <MathText>{`Pense à un nombre entre $${sit.range[0]}$ et $${sit.range[1]}$. Garde-le secret.`}</MathText>
              ) : (
                <MathText>{orderWords(ms[at - 1])}</MathText>
              )}
              {end ? (
                <b className="pa-bubble__answer">
                  <MathText>{answer}</MathText>
                </b>
              ) : null}
            </div>
            <Magician done={end} />
          </div>
          <div className="pa-magic__board">
            <div className="pa-head">
              <span>Dans ta tête</span>
              <b className="pa-head__num" key={`${at}${s.secret}`}>
                <Tex>{nT(vals[at])}</Tex>
              </b>
            </div>
            <div className="pa-board" data-lab-board>
              <SlabBoard p={p} open={s.open} beat={`${s.sit}${at}`} />
            </div>
            <div className="pa-head pa-head--table">
              <span>Sur la table</span>
              <b>
                <Tex>{red}</Tex>
              </b>
              <small>
                {s.open ? <MathText>{`chaque sac cache $${nT(s.secret)}$`}</MathText> : `chaque sac cache ton nombre`}
              </small>
            </div>
          </div>
        </div>
        <div className="pa-trail" data-lab-trail>
          {vals.map((v, i) => (
            <span key={`${i}${v}`} className={`pa-trail__v${i <= at ? ' is-in' : ''}${i === at ? ' is-now' : ''}`}>
              {i > 0 ? <i>{i <= at ? '→' : '·'}</i> : null}
              {i <= at ? <Tex>{nT(v)}</Tex> : <em>?</em>}
            </span>
          ))}
        </div>
        <div className="pa-controls">
          <Stepper
            name="secret"
            label="Ton nombre secret"
            value={s.secret}
            show={<Tex>{nT(s.secret)}</Tex>}
            min={sit.range[0]}
            max={sit.range[1]}
            onStep={(v) => put({ secret: v })}
          />
          <Go onClick={() => put({ at: at + 1 })} disabled={end} data-lab-go="next">
            {end ? 'Tour fini' : at === 0 ? 'Première étape ▸' : 'Étape suivante ▸'}
          </Go>
          <Go quiet onClick={() => put({ at: n })} disabled={end} data-lab-go="all">
            Tout d’un coup
          </Go>
          <Go quiet onClick={() => put({ at: 0 })} disabled={at === 0} data-lab-go="again">
            Rejouer
          </Go>
          <Go quiet onClick={() => put({ open: !s.open })} data-lab-go="open">
            {s.open ? 'Fermer les sacs' : 'Ouvrir les sacs'}
          </Go>
        </div>
      </div>
    );
    side = (
      <>
        <Panel title="Les étapes avec la lettre" className="pa-words pa-steps" data-lab-letter>
          {ms.map((st, i) => (
            <p key={st.id} className={i < at ? 'is-in' : 'pa-soft'}>
              {i < at ? (
                <Tex>{`${lines[i].written}${lines[i].written !== lines[i].reduced ? ` = ${lines[i].reduced}` : ''}`}</Tex>
              ) : (
                <MathText>{orderWords(st)}</MathText>
              )}
            </p>
          ))}
        </Panel>
        <Panel title="Pourquoi ça marche" className="pa-words" data-lab-why>
          <p>
            <MathText>
              {end
                ? magicWhy(ps[n])
                : `Chaque sac cache ton nombre${NB}: le magicien ne le voit pas, il suit les sacs.`}
            </MathText>
          </p>
          {end ? <p className="pa-soft">Change ton nombre secret, puis regarde la fin.</p> : null}
        </Panel>
      </>
    );
  }

  if (view === 'duel') {
    const v = duelVerdict(sit.A.terms, sit.B.terms, DUEL_XS);
    const words = duelWords(sit, v);
    const xs = [...DUEL_XS, s.mine];
    const L = sit.L;
    const pa = termsPoly(sit.A.terms);
    const pb = termsPoly(sit.B.terms);
    formula = (
      <span className="pa-formula">
        <Tex>{`A(${nT(s.mine)}) = ${nT(pval(pa, s.mine))}`}</Tex>
        <em>et</em>
        <Tex>{`B(${nT(s.mine)}) = ${nT(pval(pb, s.mine))}`}</Tex>
        <i className="pa-formula__sep" />
        <Tex>{`${polyTex(pa, L)} ${v.same ? '=' : '\\neq'} ${polyTex(pb, L)}`}</Tex>
      </span>
    );
    data = { 'data-lab-same': v.same ? 'yes' : 'no', 'data-lab-mine': s.mine };
    const side2 = (who, side0, cls) => (
      <div className={`pa-who ${cls}`}>
        <b className="pa-who__name">{`${cls === 'is-a' ? 'A' : 'B'} · ${who}`}</b>
        <span className="pa-who__how">
          <MathText>{side0.how}</MathText>
        </span>
        <span className="pa-who__expr">
          <Tex>{termsTex(side0.terms, L)}</Tex>
        </span>
      </div>
    );
    stage = (
      <div className="pa-duel">
        <div className="pa-duel__who">
          {side2(sit.A.who, sit.A, 'is-a')}
          {side2(sit.B.who, sit.B, 'is-b')}
        </div>
        <table className="pa-duel__table" data-lab-duel-table>
          <tbody>
            <tr>
              <th>
                <Tex>{L}</Tex>
              </th>
              {xs.map((x, i) => (
                <td key={`${i}${x}`} className={i === xs.length - 1 ? 'is-mine' : ''}>
                  <Tex>{nT(x)}</Tex>
                </td>
              ))}
            </tr>
            {[
              ['A', pa, 'is-a'],
              ['B', pb, 'is-b'],
            ].map(([name, pp, cls]) => (
              <tr key={name} className={cls}>
                <th>{name}</th>
                {xs.map((x, i) => {
                  const meet = pval(pa, x) === pval(pb, x);
                  return (
                    <td
                      key={`${i}${x}`}
                      className={`pa-duel__v${meet ? ' is-meet' : ''}${i === xs.length - 1 ? ' is-mine' : ''}`}
                      style={{ '--i': i }}
                      data-lab-meet={meet && name === 'A' ? x : undefined}
                    >
                      <Tex>{nT(pval(pp, x))}</Tex>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
        <div className="pa-duel__mine">
          <Stepper
            name="mine"
            label="Ton nombre (dernière colonne)"
            value={s.mine}
            show={<Tex>{nT(s.mine)}</Tex>}
            min={-20}
            max={100}
            onStep={(x) => put({ mine: x })}
          />
          <p className="pa-soft">{`Cadre vert${NB}: les deux trouvent le même résultat.`}</p>
        </div>
        <div className="pa-duel__lines">
          {[
            ['A', sit.A, 'is-a'],
            ['B', sit.B, 'is-b'],
          ].map(([name, sd, cls]) => (
            <div key={name} className={`pa-duel__col ${cls}`} data-lab-duel-lines={name}>
              {duelLines(sd.terms, L).map((t, i) => (
                <p key={t} className={i ? '' : 'is-first'}>
                  <Tex>{`${i ? '= ' : `${name} = `}${t}`}</Tex>
                </p>
              ))}
            </div>
          ))}
        </div>
        <p className={`pa-verdict${v.same ? ' is-same' : ''}`} data-lab-verdict>
          {v.same ? 'Même forme réduite' : 'Deux formes réduites différentes'}
        </p>
      </div>
    );
    side = (
      <>
        <Panel title="Ce que tu vois" className="pa-words" data-lab-seen>
          <p>
            <MathText>{words.seen}</MathText>
          </p>
        </Panel>
        <Panel
          title="Avec la lettre"
          className="pa-words pa-words--x"
          data-lab-witness={v.same ? undefined : v.witness}
        >
          <p>
            <MathText>{words.letter}</MathText>
          </p>
        </Panel>
      </>
    );
  }

  if (view === 'chasse' && claim) {
    const pickI = s.pick ?? s.done.at(-1) ?? null;
    const counter = s.done.map((i) => claim.values[i]).find((x) => !claim.test(x).ok);
    const pv = pickI == null ? null : claim.values[pickI];
    const res = pv == null ? null : claim.test(pv);
    const cols = claim.values.length > 30 ? 13 : claim.values.length > 12 ? 10 : claim.values.length;
    formula = (
      <span className="pa-formula">
        <Tex>{claim.tex}</Tex>
        {res ? (
          <>
            <em>pour</em>
            <Tex>{`${claim.L} = ${nT(pv)}`}</Tex>
            <em>donne</em>
            <Tex>{res.tex}</Tex>
          </>
        ) : null}
      </span>
    );
    data = {
      'data-lab-tested': s.done.length,
      'data-lab-counter': counter == null ? 'none' : String(counter),
      'data-lab-pick': pv == null ? undefined : String(pv),
      'data-lab-hunting': hunting ? 'yes' : 'no',
    };
    const next = nextUntested(claim, s.done);
    stage = (
      <div className="pa-hunt">
        <p className="pa-claim" data-lab-claim>
          <b className="pa-claim__lead">On affirme</b>
          <MathText>{`«${NB}${claim.words}${NB}»`}</MathText>
        </p>
        <div className="pa-hunt__grid" style={{ '--cols': cols }} data-lab-hunt-grid>
          {claim.values.map((x, i) => {
            const t = s.done.includes(i) ? claim.test(x) : null;
            return (
              <button
                key={`${i}${x}`}
                type="button"
                className={`pa-hc${t ? (t.ok ? ' is-ok' : ' is-bad') : ''}${i === pickI ? ' is-pick' : ''}`}
                onClick={() => testAt(i)}
                aria-label={`Tester ${String(x).replace('.', ',')}`}
                data-lab-hunt-cell={x}
              >
                {String(x).replace('.', ',').replace('-', '−')}
                {t ? <i aria-hidden="true">{t.ok ? '✓' : '✗'}</i> : null}
              </button>
            );
          })}
        </div>
        <div
          className={`pa-readout${res ? (res.ok ? ' is-ok' : ' is-bad') : ''}`}
          key={pickI ?? 'none'}
          data-lab-readout
        >
          {res ? (
            <>
              <span className="pa-readout__n">
                <Tex>{`${claim.L} = ${nT(pv)}`}</Tex>
              </span>
              <span className="pa-readout__calc">
                <Tex>{res.tex}</Tex>
              </span>
              <b>{res.ok ? 'ça marche' : 'contre-exemple'}</b>
            </>
          ) : (
            <span className="pa-soft">Touche une case pour tester son nombre.</span>
          )}
        </div>
        <div className="pa-meter" aria-hidden="true">
          <i style={{ width: `${(100 * s.done.length) / claim.values.length}%` }} />
        </div>
        <div className="pa-controls">
          <Go onClick={() => next >= 0 && testAt(next)} disabled={next < 0 || hunting} data-lab-go="next-test">
            Tester le suivant ▸
          </Go>
          <Go quiet onClick={() => setHunting(!hunting)} disabled={next < 0 && !hunting} data-lab-go="hunt">
            {hunting ? 'Arrêter la chasse' : 'Chasser jusqu’au bout'}
          </Go>
          <Go
            quiet
            onClick={() => {
              setHunting(false);
              put({ done: [], pick: null });
            }}
            disabled={!s.done.length}
            data-lab-go="clear-hunt"
          >
            Tout effacer
          </Go>
        </div>
      </div>
    );
    const proved = sit.claim === 'proved';
    side = (
      <>
        <Panel title="Le bilan" className="pa-words" data-lab-tally>
          <p>
            <MathText>{huntWords(claim, s.done)}</MathText>
          </p>
          <p className="pa-soft">{`Testés${NB}: ${s.done.length} sur ${claim.values.length}.`}</p>
        </Panel>
        <Panel
          title={proved ? 'La preuve avec une lettre' : 'Ce que dit la lettre'}
          className="pa-words pa-words--x"
          data-lab-proof={proved ? '' : undefined}
        >
          {proved || counter != null ? (
            claim.why.map((t) => (
              <p key={t}>
                <MathText>{t}</MathText>
              </p>
            ))
          ) : (
            <p className="pa-soft">{`Cherche un nombre qui ne marche pas${NB}: un seul suffit.`}</p>
          )}
        </Panel>
      </>
    );
  }

  if (view === 'points') {
    const id = sit.dots;
    const q = { m: s.m, k: s.k, n: Math.min(s.n, DOT_RANGES.n[1]), a: s.a, b: s.b };
    const tx = dotsTex(id, q);
    formula = (
      <span className="pa-formula">
        <Tex>{tx.letter}</Tex>
        <em>avec tes nombres</em>
        <Tex>{tx.nums}</Tex>
      </span>
    );
    data = {
      'data-lab-dots': id,
      'data-lab-joined': s.joined ? 'yes' : 'no',
      'data-lab-q': PARAMS[id].map((x) => `${x.key}:${q[x.key]}`).join('|'),
    };
    stage = (
      <div className="pa-dotsbench">
        <div className="pa-dotsbench__board">
          <DotsBoard id={id} q={q} joined={s.joined} />
        </div>
        <p className="pa-dotsbench__nums">
          <Tex>{tx.nums}</Tex>
        </p>
        <div className="pa-controls">
          {PARAMS[id].map((x) => (
            <Stepper
              key={x.key}
              name={x.key}
              label={x.label}
              value={q[x.key]}
              show={<Tex>{nT(x.show(q))}</Tex>}
              min={DOT_RANGES[x.key][0]}
              max={DOT_RANGES[x.key][1]}
              onStep={(val) => put({ [x.key]: val })}
            />
          ))}
          <Go onClick={() => put({ joined: !s.joined })} data-lab-go="dots">
            {DOT_GO[id][s.joined ? 1 : 0]}
          </Go>
        </div>
      </div>
    );
    side = (
      <>
        <Panel title="Ce que tu vois" className="pa-words" data-lab-seen>
          <p>
            <MathText>{dotsWords(id, q, s.joined)}</MathText>
          </p>
        </Panel>
        <Panel title="Avec une lettre" className="pa-words pa-words--x" data-lab-letter>
          {DOT_PROOF[id].map((t) => (
            <p key={t}>
              <MathText>{t}</MathText>
            </p>
          ))}
        </Panel>
      </>
    );
  }

  if (view === 'motifs' && sit.pattern === 'calendar') {
    const days = SQUARE_OFFSETS.map((d) => s.mid + d);
    const sum = days.reduce((t, d) => t + d, 0);
    const c0 = cellOf(MO, s.mid);
    formula = (
      <span className="pa-formula">
        <Tex>{'(n - 8) + (n - 7) + \\ldots + (n + 8) = 9n'}</Tex>
        <em>ici</em>
        <Tex>{`${sum} = 9 \\times ${s.mid}`}</Tex>
      </span>
    );
    data = { 'data-lab-mid': s.mid, 'data-lab-sum': sum, 'data-lab-letters': s.letters ? 'yes' : 'no' };
    const moveBy = (d) => put({ mid: moveSquare(MO, s.mid, d) });
    const key = (e) => {
      const map = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };
      if (!map[e.key]) return;
      e.preventDefault();
      moveBy(map[e.key]);
    };
    const letterOf = (d) => {
      const o = d - s.mid;
      return o === 0 ? 'n' : `n ${o < 0 ? '-' : '+'} ${Math.abs(o)}`;
    };
    stage = (
      <div className="pa-cal">
        <div className="pa-cal__month">
          <b>Décembre 2026</b>
          <span className="pa-soft">Glisse le carré, ou utilise les flèches.</span>
        </div>
        <div className="pa-cal__head">
          {WEEK.map((w, i) => (
            <span key={`${w}${i}`}>{w}</span>
          ))}
        </div>
        <div className="pa-cal__grid" ref={cal} style={{ '--rows': ROWS }}>
          {Array.from({ length: MO.offset }, (_, i) => (
            <span key={`e${i}`} className="pa-cal__day is-out" />
          ))}
          {Array.from({ length: MO.days }, (_, i) => {
            const d = i + 1;
            const inSq = days.includes(d);
            return (
              <span key={d} className={`pa-cal__day${inSq ? ' is-in' : ''}${d === s.mid ? ' is-mid' : ''}`}>
                {inSq && s.letters ? <Tex>{letterOf(d)}</Tex> : d}
              </span>
            );
          })}
          <div
            className={`pa-cal__frame${calDrag ? ' is-held' : ''}`}
            style={{ '--r': c0.r - 1, '--c': c0.c - 1 }}
            tabIndex={0}
            role="group"
            aria-label={`Le carré, autour du ${s.mid}`}
            onKeyDown={key}
            onPointerDown={(e) => {
              if (e.button > 0) return;
              e.preventDefault();
              setCalDrag(true);
            }}
            data-lab-drag="square"
          />
        </div>
        <div className="pa-controls">
          <span className="pa-pad">
            {[
              [-7, '▴', 'Une semaine avant'],
              [-1, '◂', 'La veille'],
              [1, '▸', 'Le lendemain'],
              [7, '▾', 'Une semaine après'],
            ].map(([d, g, lab]) => (
              <button
                key={d}
                type="button"
                onClick={() => moveBy(d)}
                disabled={moveSquare(MO, s.mid, d) === s.mid}
                aria-label={lab}
                data-lab-move={d}
              >
                {g}
              </button>
            ))}
          </span>
          <p className="pa-cal__sum">
            <Tex>{`${days[0]} + ${days[1]} + \\ldots + ${days[8]} = ${sum}`}</Tex>
          </p>
          <Go quiet onClick={() => put({ letters: !s.letters })} data-lab-go="letters">
            {s.letters ? 'Les dates' : 'Écrire avec la lettre'}
          </Go>
        </div>
      </div>
    );
    side = (
      <>
        <Panel title="Ce que tu vois" className="pa-words" data-lab-seen>
          <p>
            <MathText>{calendarWords(s.mid)}</MathText>
          </p>
        </Panel>
        <Panel title="Avec la lettre" className="pa-words pa-words--x" data-lab-letter>
          {PATTERN_PROOF.calendar.map((t) => (
            <p key={t}>
              <MathText>{t}</MathText>
            </p>
          ))}
        </Panel>
      </>
    );
  } else if (view === 'motifs') {
    const pat = sit.pattern;
    const ways = WAYS[pat];
    const way = ways.find((w) => w.id === s.way) ?? ways[0];
    const n = Math.max(PATTERN_N[0], Math.min(PATTERN_N[1], s.pn));
    const count = way.count(n);
    const red = polyTex(PATTERN_POLY[pat], 'n');
    formula = (
      <span className="pa-formula">
        <Tex>{`${way.tex} = ${red}`}</Tex>
        <em>avec</em>
        <Tex>{`n = ${n}`}</Tex>
        <em>donne</em>
        <Tex>{`${count}`}</Tex>
      </span>
    );
    data = { 'data-lab-pattern-n': n, 'data-lab-count': count, 'data-lab-way': way.id };
    const unit = pat === 'matches' ? ['allumettes', 'Carrés'] : ['chaises', 'Tables'];
    stage = (
      <div className="pa-motif">
        <div className="pa-motif__fig" data-lab-figure>
          {pat === 'matches' ? <MatchRow n={n} way={way.id} /> : <TableRow n={n} way={way.id} />}
          <span className="pa-motif__count" key={`${n}${way.id}`}>
            <Tex>{`${count}`}</Tex> {unit[0]}
          </span>
        </div>
        <Chips
          name="way"
          label="Compter à la façon de"
          items={ways.map((w) => ({ id: w.id, label: w.who }))}
          on={way.id}
          onPick={(id) => put({ way: id })}
        />
        <p className="pa-motif__say">
          <MathText>{way.say(n)}</MathText>
        </p>
        <table className="pa-motif__table">
          <tbody>
            <tr>
              <th>
                <Tex>n</Tex>
              </th>
              {Array.from({ length: 8 }, (_, i) => (
                <td key={i} className={i + 1 === n ? 'is-now' : ''}>
                  <button type="button" onClick={() => put({ pn: i + 1 })} data-lab-pn={i + 1}>
                    <Tex>{`${i + 1}`}</Tex>
                  </button>
                </td>
              ))}
            </tr>
            <tr>
              <th>{unit[0]}</th>
              {Array.from({ length: 8 }, (_, i) => (
                <td key={i} className={i + 1 === n ? 'is-now' : ''}>
                  <Tex>{`${way.count(i + 1)}`}</Tex>
                </td>
              ))}
            </tr>
          </tbody>
        </table>
        <div className="pa-controls">
          <Stepper
            name="pn"
            label={unit[1]}
            value={n}
            show={<Tex>{`${n}`}</Tex>}
            min={PATTERN_N[0]}
            max={PATTERN_N[1]}
            onStep={(v) => put({ pn: v })}
          />
          <Go onClick={() => put({ pn: n >= PATTERN_N[1] ? 1 : n + 1 })} data-lab-go="grow">
            {n >= PATTERN_N[1] ? 'Recommencer' : 'Un de plus ▸'}
          </Go>
        </div>
      </div>
    );
    side = (
      <>
        <Panel title="Trois façons de compter" className="pa-words pa-ways" data-lab-ways>
          {ways.map((w) => (
            <p key={w.id} className={w.id === way.id ? 'is-on' : ''}>
              <b className="pa-ways__who">{w.who}</b>
              <Tex>{`${w.tex} = ${w.count(n)}`}</Tex>
            </p>
          ))}
        </Panel>
        <Panel title="Avec la lettre" className="pa-words pa-words--x" data-lab-letter>
          <p>
            <MathText>{PATTERN_PROOF[pat]}</MathText>
          </p>
        </Panel>
      </>
    );
  }

  const ghost =
    drag?.live && typeof document !== 'undefined'
      ? createPortal(
          <div className={`pa-ghost pa-k--${drag.k}`} style={{ left: drag.px, top: drag.py }}>
            <Tex>{ghostTex(drag)}</Tex>
          </div>,
          document.body,
        )
      : null;

  const items = SITUATIONS.map((x) => ({ id: x.id, icon: x.icon, name: x.name, line: x.line }));
  return (
    <Atelier
      id="proof-atelier"
      formula={formula}
      situations={<Situations items={items} on={s.sit} onPick={pick} />}
      side={side}
      data={{
        'data-lab-view': view,
        'data-lab-situation': s.sit,
        'data-lab-drag-state': drag?.live ? drag.src : calDrag ? 'square' : 'none',
        ...data,
      }}
    >
      <div className={`pa-root pa-view--${view}`}>
        <Tabs items={VIEWS} on={view} onPick={openView} />
        <div className="pa-view" data-lab-view-on={view} key={view}>
          {stage}
        </div>
      </div>
      {ghost}
    </Atelier>
  );
}
