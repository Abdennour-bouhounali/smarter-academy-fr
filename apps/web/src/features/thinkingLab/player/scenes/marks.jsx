/**
 * THE SCENE FAMILY « marks » (THINKING_LAB.md « Voiced challenges ») — a pupil's marks of the term, drawn as COLUMNS OF
 * BLOCKS on a pale board, one block a point, on ONE scale from 0 to 20 (a ruler on the left). The test still to come
 * counts `coef` times: it is drawn as `coef` twin columns of the same height, empty (a dashed « ? ») until a mark is set.
 * The MEAN is a level: a yellow line at the height every column would have if the blocks were shared out evenly; it
 * moves when the twin columns grow. The target is a second line (« but »). Levelling the columns by hand — a block taken
 * from a high column and put on a low one — is the mean, lived.
 * Settings (`voiced.scene.props`): who (the pupil's name), marks (the marks already had, coefficient 1), coef (the
 * coefficient of the test to come), goal (the target mean), max (the top of the scale, 20).
 *
 *   do('reset', { n = marks, twin = true, goal = false, mean = false, x = null })   the board, the marks as they were
 *   do('put', { i })                 the i-th mark's column rises (the telling)
 *   do('twin' | 'goal' | 'mean', { on })   the test's twin columns · the target line · the mean's yellow line
 *   do('set', { x })                 the test's mark set to x (null: empty again); the yellow line follows
 *   do('flat')                       the first columns levelled at once (when their mean is a whole number)
 *   do('restore')                    the first columns back to the marks as they were
 *   do('move', { from, to })         one block from a column to another (no rule: the scripts' own move)
 *   do('mark', { what: 'twin' | 'cols' | 'mean' | 'goal', on })   that thing pulses
 *   act('level', { right, say: { uphill } })   HE levels the first columns: a tap on a column (it is lifted), a tap on a
 *                                    lower one: one block passes. A block that would not bring two columns closer is
 *                                    refused (`uphill`). Resolves when they are all at the same height, after `right`.
 *   act('target', { answer, low, high, right })   HE touches a height on the ruler: the target line is drawn there;
 *                                    `low` / `high` about HIS height, `right` on `answer`
 *   act('mark', { answer, low?, high?, wrong?, right })   HE TYPES a mark (0…max) for the test and poses it: the twin
 *                                    columns take it, the yellow line moves. `right` on `answer`; otherwise `low` when
 *                                    the mean stays under the target, `high` when it passes it, `wrong` without them
 * Every `do` takes `instant: true`. Unknown names resolve quietly. `settle(act, args)` leaves the scene as his finished
 * gesture left it. The search's sandbox (`voiced.search.sandbox`: { title, done }) lets him level the first columns
 * freely (the same taps); `done` is said each time they become level. He can never set the test's mark there.
 */
import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import './marks.css';

const FLOOR = 566;
const BH = 19; // one point = one block of 19 px
const COLW = 40;
const X0 = 64;
const STEP = 48;
const RULER = 46;

const realSleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** The numbers of the scene, read from its settings. */
export function marksNumbers(props = {}) {
  const raw = Array.isArray(props.marks) ? props.marks : String(props.marks ?? '14,5,7,14').split(',');
  const marks = raw.map(Number).filter((m) => Number.isFinite(m));
  const coef = Math.max(1, Math.round(Number(props.coef ?? 2)) || 1);
  const max = Math.max(1, Number(props.max ?? 20) || 20);
  return { marks, coef, max, goal: Number(props.goal ?? 12), who: String(props.who ?? 'Yanis') };
}

/** The mean of the columns shown, the test counted `coef` times once it has a mark. */
export function levelOf(cols, x, coef) {
  const n = cols.length + (x === null || x === undefined ? 0 : coef);
  if (!n) return null;
  return (cols.reduce((s, h) => s + h, 0) + (x === null || x === undefined ? 0 : coef * x)) / n;
}

/** A level as he reads it: « 10 », « ≈ 10,7 ». */
export function frLevel(v) {
  if (v === null || v === undefined) return '';
  if (Math.abs(v - Math.round(v)) < 1e-9) return String(Math.round(v));
  return `≈ ${v.toFixed(1).replace('.', ',')}`;
}

export const colX = (i) => X0 + i * STEP;
export const twinX = (n, j) => X0 + n * STEP + 12 + j * (COLW + 6);

/**
 * The scene's truth, with no React: what is drawn (`view()`), the actions and the acts. `onChange(view)` is told each
 * change. Exported for the tests.
 */
export function createMarks({ props, onChange = () => {}, fx = () => {}, sleep = realSleep }) {
  const k = marksNumbers(props);
  const s = {
    cols: k.marks.slice(), shown: k.marks.length, twin: true, x: null, goal: false, goalAt: null, mean: false,
    sel: null, mode: null, typed: '', marks: {}, pop: null, moves: 0, refused: 0, free: false, gen: 0, poseGen: 0, hop: 0, lastBad: null,
  };
  let onRefuse = null;
  let onFlat = null;
  let onTick = null;
  let onPose = null;
  let freeCb = null;

  const level = () => levelOf(s.cols.slice(0, s.shown), s.x, k.coef);
  const view = () => ({ ...s, cols: s.cols.slice(), marks: { ...s.marks }, level: level(), flat: isFlat() });
  const emit = () => onChange(view());
  const pause = (ms, instant) => (instant ? Promise.resolve() : sleep(ms));
  function isFlat() {
    const c = s.cols.slice(0, s.shown);
    return c.length > 1 && c.every((h) => h === c[0]);
  }

  function reset({ n = k.marks.length, twin = true, goal = false, mean = false, x = null } = {}) {
    s.gen += 1;
    s.cols = k.marks.slice();
    s.shown = Math.max(0, Math.min(k.marks.length, Number(n) || 0));
    s.twin = Boolean(twin);
    s.goal = Boolean(goal);
    s.goalAt = null;
    s.mean = Boolean(mean);
    s.x = x === null || x === undefined ? null : Number(x);
    s.sel = null;
    s.pop = null;
    s.lastBad = null;
  }

  const actions = {
    reset: (args = {}) => {
      reset(args);
      emit();
    },
    put: async ({ i, instant = false } = {}) => {
      const at = Math.max(0, Math.min(k.marks.length - 1, Number(i) || 0));
      s.shown = Math.max(s.shown, at + 1);
      s.pop = instant ? null : { col: at, all: true, n: (s.moves += 1) };
      emit();
      if (!instant) fx('up');
      await pause(Math.min(900, 120 + 30 * s.cols[at]), instant);
    },
    twin: ({ on } = {}) => {
      s.twin = Boolean(on);
      emit();
    },
    goal: ({ on } = {}) => {
      s.goal = Boolean(on);
      if (!on) s.goalAt = null;
      emit();
    },
    mean: ({ on } = {}) => {
      s.mean = Boolean(on);
      emit();
    },
    set: async ({ x, instant = false } = {}) => {
      s.twin = true;
      s.x = x === null || x === undefined || x === '' ? null : Math.max(0, Math.min(k.max, Number(x) || 0));
      s.pop = instant || s.x === null ? null : { col: 'twin', all: true, n: (s.moves += 1) };
      emit();
      if (!instant && s.x !== null) fx('up');
      await pause(700, instant || s.x === null);
    },
    flat: async ({ instant = false } = {}) => {
      const c = s.cols.slice(0, s.shown);
      const sum = c.reduce((a, h) => a + h, 0);
      if (!c.length || sum % c.length) return;
      s.cols = s.cols.map((h, i) => (i < s.shown ? sum / c.length : h));
      s.sel = null;
      s.pop = null;
      emit();
      if (!instant) fx('down');
      await pause(400, instant);
    },
    restore: () => {
      s.cols = k.marks.slice();
      s.sel = null;
      s.pop = null;
      s.lastBad = null;
      emit();
    },
    move: async ({ from, to, instant = false } = {}) => {
      const a = Number(from);
      const b = Number(to);
      if (!(a >= 0 && a < s.shown && b >= 0 && b < s.shown && a !== b && s.cols[a] > 0)) return;
      s.cols[a] -= 1;
      s.cols[b] += 1;
      s.pop = instant ? null : { col: b, n: (s.moves += 1) };
      emit();
      if (!instant) fx('up');
      await pause(260, instant);
    },
    mark: ({ what, on } = {}) => {
      s.marks = { ...s.marks, [what]: Boolean(on) };
      emit();
    },
  };

  /** He taps a column (act `level`, or the sandbox). */
  function tap(i) {
    const free = s.free && !s.mode;
    if (s.mode !== 'level' && !free) return;
    const n = Number(i);
    if (!(n >= 0 && n < s.shown)) return;
    if (s.sel === null) {
      s.sel = n;
      s.lastBad = null;
      fx('tap');
      emit();
      return;
    }
    if (s.sel === n) {
      s.sel = null;
      emit();
      return;
    }
    if (s.cols[s.sel] - s.cols[n] < 2) {
      s.refused += 1;
      s.lastBad = n;
      fx('notyet');
      emit();
      (free ? freeCb?.refuse : onRefuse)?.();
      return;
    }
    s.cols[s.sel] -= 1;
    s.cols[n] += 1;
    s.lastBad = null;
    s.pop = { col: n, n: (s.moves += 1) };
    fx('up');
    if (isFlat()) {
      s.sel = null;
      emit();
      fx('win');
      (free ? freeCb?.flat : onFlat)?.();
      return;
    }
    emit();
  }

  /** He touches a height of the ruler (act `target`). */
  function tick(v) {
    if (s.mode !== 'target') return;
    onTick?.(Number(v));
  }

  /** What he types in the test's field (act `mark`): digits only, two at most. */
  function typing(raw) {
    if (s.mode !== 'mark') return;
    s.typed = String(raw ?? '').replace(/[^0-9]/g, '').slice(0, 2);
    emit();
  }

  /** He poses the typed mark (act `mark`). */
  function pose() {
    if (s.mode !== 'mark' || !/^\d{1,2}$/.test(s.typed)) return;
    const v = Number(s.typed);
    if (v > k.max) return;
    onPose?.(v);
  }

  const acts = {
    level: (args = {}, ctx = {}) => {
      if (isFlat()) return Promise.resolve();
      return new Promise((resolve) => {
        s.mode = 'level';
        s.sel = null;
        ctx.zone?.({ kind: 'label', text: 'Touche une colonne haute, puis une colonne plus basse : un bloc passe.' });
        onRefuse = () => {
          ctx.hush?.();
          const line = args.say?.uphill ?? args.wrong;
          if (line) ctx.say?.(line, 'bad');
        };
        onFlat = async () => {
          s.mode = null;
          onRefuse = onFlat = null;
          emit();
          ctx.hush?.();
          if (args.right) await ctx.say?.(args.right, 'good');
          resolve();
        };
        emit();
      });
    },
    target: (args = {}, ctx = {}) =>
      new Promise((resolve) => {
        const answer = Number(args.answer);
        s.mode = 'target';
        s.goal = false;
        s.goalAt = null;
        ctx.zone?.({ kind: 'label', text: 'Touche une hauteur sur la règle du tableau, à gauche.' });
        emit();
        onTick = async (v) => {
          ctx.hush?.();
          s.goalAt = v;
          s.hop += 1;
          fx('tap');
          if (v !== answer) {
            emit();
            ctx.say?.(v < answer ? args.low : args.high, 'bad');
            return;
          }
          s.mode = null;
          s.goal = true;
          onTick = null;
          emit();
          await ctx.say?.(args.right, 'good');
          resolve();
        };
      }),
    mark: (args = {}, ctx = {}) =>
      new Promise((resolve) => {
        const answer = Number(args.answer);
        s.mode = 'mark';
        s.typed = '';
        s.twin = true;
        ctx.zone?.({ kind: 'label', text: 'Tape une note sur 20 en haut du tableau, puis « Poser ».' });
        emit();
        onPose = async (v) => {
          const mine = (s.poseGen += 1);
          ctx.hush?.();
          s.x = v;
          s.mean = true;
          s.pop = { col: 'twin', all: true, n: (s.moves += 1) };
          s.hop += 1;
          emit();
          fx('up');
          await sleep(650);
          if (mine !== s.poseGen) return;
          if (v === answer) {
            s.mode = null;
            onPose = null;
            emit();
            await ctx.say?.(args.right, 'good');
            resolve();
            return;
          }
          const goal = s.goalAt ?? k.goal;
          const under = level() < goal - 1e-9;
          const line = under ? (args.low ?? args.wrong) : (args.high ?? args.wrong);
          if (line) ctx.say?.(line, 'bad');
        };
      }),
  };

  return {
    numbers: k,
    view,
    tap,
    tick,
    typing,
    pose,
    do: (name, args = {}) => (actions[name] ? Promise.resolve(actions[name](args ?? {})).then(() => undefined) : Promise.resolve()),
    act: (name, args, ctx) => (acts[name] ? acts[name](args ?? {}, ctx ?? {}) : Promise.resolve()),
    settle: (name, args = {}) => {
      s.mode = null;
      onRefuse = onFlat = onTick = onPose = null;
      s.sel = null;
      if (name === 'level') {
        const c = s.cols.slice(0, s.shown);
        const sum = c.reduce((a, h) => a + h, 0);
        if (c.length && sum % c.length === 0) s.cols = s.cols.map((h, i) => (i < s.shown ? sum / c.length : h));
      }
      if (name === 'target') {
        s.goal = true;
        s.goalAt = Number(args.answer);
      }
      if (name === 'mark') {
        s.twin = true;
        s.x = Number(args.answer);
        s.mean = true;
      }
      s.pop = null;
      emit();
      return Promise.resolve();
    },
    stop: () => {
      s.mode = null;
      onRefuse = onFlat = onTick = onPose = null;
      s.marks = {};
      reset({});
      emit();
      return Promise.resolve();
    },
    /** The sandbox: free levelling of the first columns, with its own callbacks ({ flat, refuse }). */
    free: (on, cb = null) => {
      s.free = Boolean(on);
      freeCb = on ? cb : null;
      if (!on) s.sel = null;
      emit();
    },
    dispose: () => {
      s.gen += 1;
      onRefuse = onFlat = onTick = onPose = null;
      freeCb = null;
    },
  };
}

const Y = (v) => FLOOR - v * BH;

function Column({ x, h, orig, base, tone, pop, sel, bad, marked, label }) {
  const blocks = [];
  for (let b = 0; b < h; b += 1) {
    const moved = orig !== null && b >= orig;
    const isNew = pop && (pop.all || b === h - 1);
    blocks.push(
      <rect
        key={`${b}-${isNew ? pop.n : 0}`}
        className={`tlp-mk-blk ${tone}${moved ? ' moved' : ''}${isNew ? ' drop' : ''}`}
        style={isNew && pop.all ? { animationDelay: `${b * 28}ms` } : undefined}
        x={x}
        y={Y(b + 1) + 1}
        width={COLW}
        height={BH - 2}
        rx="3"
      />,
    );
  }
  const ghosts = [];
  if (orig !== null) for (let b = h; b < orig; b += 1) ghosts.push(<rect key={`g${b}`} className="tlp-mk-ghost" x={x + 1} y={Y(b + 1) + 1.5} width={COLW - 2} height={BH - 3} rx="3" />);
  return (
    <g className={`tlp-mk-col${sel ? ' is-sel' : ''}${bad ? ' is-bad' : ''}${marked ? ' is-marked' : ''}`}>
      {ghosts}
      {sel && <rect className="tlp-mk-halo" x={x - 4} y={Y(h) - 4} width={COLW + 8} height={h * BH + 8} rx="7" />}
      {blocks}
      <text className="tlp-mk-val" x={x + COLW / 2} y={Y(Math.max(h, base ?? 0)) - 7} textAnchor="middle">{label ?? h}</text>
    </g>
  );
}

export const Scene = forwardRef(function MarksScene({ props, sandbox, say, hush, fx }, ref) {
  const fxRef = useRef(fx);
  fxRef.current = fx;
  const sayRef = useRef(say);
  sayRef.current = say;
  const [v, setV] = useState(null);
  const [engine] = useState(() => createMarks({ props, onChange: (x) => setV(x), fx: (n) => fxRef.current?.(n) }));
  const [hint, setHint] = useState('');
  useEffect(() => () => engine.dispose(), [engine]);
  useImperativeHandle(ref, () => ({ do: engine.do, act: engine.act, settle: engine.settle, stop: engine.stop }), [engine]);

  const done = sandbox?.done ?? null;
  useEffect(() => {
    if (!sandbox) {
      engine.free(false);
      return undefined;
    }
    engine.free(true, {
      flat: () => {
        setHint('flat');
        if (done) sayRef.current?.(done);
      },
      refuse: () => setHint('up'),
    });
    return () => engine.free(false);
  }, [engine, sandbox, done]);

  const view = v ?? engine.view();
  const { marks, coef, max, who } = engine.numbers;
  const n = marks.length;
  const canTap = view.mode === 'level' || (view.free && !view.mode);
  const lv = view.level;
  const goalAt = view.goalAt ?? (view.goal ? engine.numbers.goal : null);
  const twinLeft = twinX(n, 0);
  const twinRight = twinX(n, coef - 1) + COLW;
  const tapCol = (i) => {
    hush?.();
    setHint('');
    engine.tap(i);
  };

  return (
    <>
      <div className="tlp-mk-sky" />
      <div
        className={`tlp-mk-board${canTap ? ' can-tap' : ''}`}
        data-tl-scene="marks"
        data-tl-heights={view.cols.slice(0, view.shown).join(',')}
        data-tl-x={view.x ?? ''}
        data-tl-level={lv === null ? '' : String(Math.round(lv * 100) / 100)}
        data-tl-goal={goalAt ?? ''}
        data-tl-mode={view.mode ?? (view.free ? 'free' : '')}
        data-tl-sel={view.sel ?? ''}
        data-tl-flat={view.flat ? '1' : '0'}
      >
        <svg viewBox="0 0 396 640" aria-hidden="true">
          <g opacity=".45">
            <path d="M330 70q14-14 28-2t-6 24-22-22z" fill="#ffe9b0" />
            <path d="M18 600q12-12 24 0t-8 20-16-20z" fill="#cfe9ea" />
          </g>
          <rect x="14" y="12" width="232" height="34" rx="12" fill="#fff" stroke="#16203d" strokeWidth="3" />
          <text x="130" y="35" textAnchor="middle" fontSize="15" fontWeight="700" fill="#16203d" letterSpacing="1.5">{`${who.toUpperCase()} · NOTES`}</text>
          <rect x="254" y="12" width="128" height="34" rx="17" fill={view.mean ? '#ffd25e' : '#fff'} stroke="#16203d" strokeWidth="3" />
          <text x="318" y="35" textAnchor="middle" fontSize="15" fontWeight="700" fill="#16203d" data-tl-mean-label>{view.mean && lv !== null ? `moyenne ${frLevel(lv)}` : `sur ${max}`}</text>

          {/* the ruler, 0 … max */}
          <line x1={RULER} y1={FLOOR} x2={RULER} y2={Y(max) - 6} stroke="#3b6cf6" strokeWidth="3" strokeLinecap="round" />
          {Array.from({ length: max + 1 }, (_, m) => (
            <g key={m}>
              <line x1={RULER - (m % 5 ? 5 : 9)} y1={Y(m)} x2={RULER} y2={Y(m)} stroke="#3b6cf6" strokeWidth={m % 5 ? 1.5 : 2.5} />
              <text className={`tlp-mk-tick${m % 5 ? '' : ' big'}`} x={RULER - 12} y={Y(m) + 4} textAnchor="end">{m}</text>
            </g>
          ))}
          <line x1="18" y1={FLOOR} x2="388" y2={FLOOR} stroke="#16203d" strokeWidth="4" strokeLinecap="round" />

          {/* the marks already had */}
          {Array.from({ length: view.shown }, (_, i) => (
            <Column
              key={i}
              x={colX(i)}
              h={view.cols[i]}
              orig={marks[i]}
              tone="old"
              pop={view.pop && view.pop.col === i ? view.pop : null}
              sel={view.sel === i}
              bad={view.lastBad === i}
              marked={view.marks.cols}
            />
          ))}
          {Array.from({ length: view.shown }, (_, i) => (
            <text key={`l${i}`} className="tlp-mk-lab" x={colX(i) + COLW / 2} y={FLOOR + 20} textAnchor="middle">{`n°${i + 1}`}</text>
          ))}

          {/* the test to come: coef twin columns */}
          {view.twin && (
            <g className={`tlp-mk-twin${view.marks.twin ? ' is-marked' : ''}`} data-tl-twin={view.x ?? ''}>
              {view.x === null && (
                <>
                  <rect className="tlp-mk-empty" x={twinLeft - 4} y={Y(max) - 2} width={twinRight - twinLeft + 8} height={max * BH + 2} rx="8" />
                  <text x={(twinLeft + twinRight) / 2} y={Y(max / 2) + 12} textAnchor="middle" fontSize="40" fontWeight="700" fill="#7a6ff0">?</text>
                </>
              )}
              {view.x !== null &&
                Array.from({ length: coef }, (_, j) => (
                  <Column key={`t${j}`} x={twinX(n, j)} h={view.x} orig={null} tone="new" pop={view.pop && view.pop.col === 'twin' ? view.pop : null} sel={false} bad={false} marked={false} />
                ))}
              <text className="tlp-mk-lab" x={(twinLeft + twinRight) / 2} y={FLOOR + 20} textAnchor="middle">{`contrôle ×${coef}`}</text>
            </g>
          )}

          {/* the target line */}
          {goalAt !== null && (
            <g className={`tlp-mk-goal${view.goal ? '' : ' try'}${view.marks.goal ? ' is-marked' : ''}`} style={{ transform: `translateY(${Y(goalAt)}px)` }} data-tl-goal-line={goalAt}>
              <line x1={RULER + 2} y1="0" x2="388" y2="0" stroke="#e86fa3" strokeWidth="4" strokeDasharray="12 7" />
              <rect x="310" y="-27" width="72" height="22" rx="11" fill="#fff" stroke="#e86fa3" strokeWidth="2.5" />
              <text x="346" y="-11" textAnchor="middle" fontSize="13" fontWeight="700" fill="#b8386f">{`but ${goalAt}`}</text>
            </g>
          )}

          {/* the mean: a level */}
          {view.mean && lv !== null && (
            <g className={`tlp-mk-mean${view.marks.mean ? ' is-marked' : ''}`} style={{ transform: `translateY(${Y(lv)}px)` }} data-tl-mean-line>
              <line x1={RULER + 2} y1="0" x2="388" y2="0" stroke="#f2b84b" strokeWidth="5" />
              <rect x="150" y="4" width="104" height="22" rx="11" fill="#fff6d6" stroke="#f2b84b" strokeWidth="2.5" />
              <text x="202" y="20" textAnchor="middle" fontSize="13" fontWeight="700" fill="#16203d">{`moyenne ${frLevel(lv)}`}</text>
            </g>
          )}

          {/* the pupil, at the board's foot */}
          <g key={view.hop} className={`tlp-mk-kid${view.hop ? ' hop' : ''}`}>
            <path d={`M368 ${FLOOR - 2}l3-22M380 ${FLOOR - 2}l-3-22`} stroke="#16203d" strokeWidth="5" strokeLinecap="round" />
            <rect x="363" y={FLOOR - 50} width="22" height="30" rx="9" fill="#3b6cf6" stroke="#16203d" strokeWidth="3" />
            <circle cx="374" cy={FLOOR - 60} r="10" fill="#ffdcc6" stroke="#16203d" strokeWidth="3" />
            <path d={`M364 ${FLOOR - 62}q2-12 11-11t10 10q-5-5-10-5t-11 6z`} fill="#16203d" />
            <circle cx="371" cy={FLOOR - 60} r="1.6" fill="#16203d" />
            <circle cx="377" cy={FLOOR - 60} r="1.6" fill="#16203d" />
          </g>
          <text x="374" y={FLOOR + 38} textAnchor="middle" fontSize="13" fontWeight="700" fill="#5c6689">{who}</text>
        </svg>

        {/* his taps on the columns (act level, the sandbox) */}
        {canTap &&
          Array.from({ length: view.shown }, (_, i) => (
            <button
              key={i}
              type="button"
              className={`tlp-mk-hit${view.sel === i ? ' on' : ''}`}
              style={{ left: colX(i) - 4, top: Y(max) - 4, width: COLW + 8, height: FLOOR - Y(max) + 30 }}
              data-tl-col={i}
              aria-label={`Colonne n°${i + 1} : ${view.cols[i]} blocs`}
              onClick={() => tapCol(i)}
            />
          ))}

        {/* his touch on the ruler (act target) */}
        {view.mode === 'target' &&
          Array.from({ length: max + 1 }, (_, m) => (
            <button
              key={m}
              type="button"
              className={`tlp-mk-rung${view.goalAt === m ? ' on' : ''}`}
              style={{ top: Y(m) - BH / 2 }}
              data-tl-tick={m}
              aria-label={`Hauteur ${m}`}
              onClick={() => engine.tick(m)}
            />
          ))}

        {/* his typed mark (act mark) */}
        {view.mode === 'mark' && (
          <form
            className="tlp-mk-ctl"
            onSubmit={(e) => {
              e.preventDefault();
              engine.pose();
            }}
          >
            <label htmlFor="tlp-mk-in">Contrôle commun :</label>
            <input
              id="tlp-mk-in"
              className="tlp-mk-in"
              inputMode="numeric"
              autoComplete="off"
              placeholder="?"
              data-tl-mark-in
              value={view.typed}
              onChange={(e) => engine.typing(e.target.value)}
            />
            <span className="of">/ {max}</span>
            <button type="submit" className="tlp-btn y" data-tl-mark-go disabled={!/^\d{1,2}$/.test(view.typed) || Number(view.typed) > max}>Poser</button>
            <p className="hint">⌨ tape la note, de 0 à {max}</p>
          </form>
        )}
      </div>
      {sandbox && (
        <div className="tlp-card tlp-play tlp-pop" style={{ left: 430, top: 566, zIndex: 3 }} data-tl-sandbox>
          <h3>{sandbox.title}</h3>
          <div className="row">
            <button
              type="button"
              className="tlp-btn"
              title="Recommencer"
              aria-label="Recommencer"
              data-tl-sandbox-reset
              onClick={() => {
                hush?.();
                fx?.('tap');
                setHint('');
                engine.do('restore');
              }}
            >
              ↺
            </button>
            <p className="tlp-mk-say">
              {hint === 'flat' || view.flat
                ? 'Les colonnes sont toutes au même niveau.'
                : hint === 'up'
                  ? 'Ce bloc ne rapprocherait pas les colonnes : prends sur une colonne plus haute.'
                  : 'Touche une colonne haute, puis une plus basse : un bloc passe de l’une à l’autre.'}
            </p>
          </div>
        </div>
      )}
    </>
  );
});
