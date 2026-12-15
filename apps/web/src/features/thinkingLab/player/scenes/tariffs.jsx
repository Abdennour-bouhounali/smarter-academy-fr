/**
 * THE SCENE FAMILY « tariffs » (THINKING_LAB.md « Voiced challenges ») — two ways to pay for the same visits, drawn as
 * two columns of prices that grow on ONE scale, side by side: at each entry, column A takes a brick of `a` €, column B
 * a brick of `b` € on top of its card of `card` €. The gap between the two tops is the story; where they are level the
 * two tariffs cost the same. Beside them, the gym's climbing wall (`wall` m) — a datum that serves nothing.
 * Settings (`voiced.scene.props`): card (B's card, €), a (A's price per entry), b (B's price per entry), wall (m),
 * name (the gym's), who (the client's). The scale fits a few entries past the level point (`maxN`).
 *
 *   do('reset', { n = 0, card = true })      n entries on both columns, B's card shown or not (no animation)
 *   do('put', { what: 'a' | 'card' | 'b' })  one brick of A · B's card · one brick of B (the telling, one by one)
 *   do('enter')                              one entry more: A's brick, then B's (resolves when both have landed)
 *   do('to', { n })                          entries added one by one up to n (or set at once when going down)
 *   do('mark', { what: 'wall' | 'card' | 'gap' | 'data', on })   that thing pulses (data: the tariffs' captions)
 *   do('aside', { on })                      the wall is set aside, greyed: it does not count
 *   do('gap', { on })                        the bracket between the two tops, with its value in €
 *   do('data', { n })                        the givens shown: 1 the wall's height, 2 tariff A, 3 tariff B
 *   act('enter', { upto })                   HE adds entries with « ＋ Une entrée de plus » until there are `upto`
 *   act('pick', { answer, low, high, right, equal? })   he touches a number of entries; the columns show HIS number and
 *                                            Zéro answers about it: `low` while B is not below A (`equal` when level),
 *                                            `high` when B is below but not for the first time, `right` on `answer`
 * Every `do` takes `instant: true` (no animation, at once). Unknown names resolve quietly. `settle(act, args)` leaves
 * the scene as his finished gesture left it. The search's sandbox (`voiced.search.sandbox`: { entries, title, done })
 * lets him play the first entries, no more: enough to see what each tariff adds, not enough to read the answer.
 */
import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import './tariffs.css';

const FLOOR = 556;
const TOP = 180;
const XA = 70;
const XB = 236;
const COL = 90;

const realSleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** The numbers of the scene, read from its settings. */
export function tariffNumbers(props = {}) {
  const card = Number(props.card ?? 30);
  const a = Number(props.a ?? 9);
  const b = Number(props.b ?? 6);
  const level = a > b ? card / (a - b) : 0;
  const maxN = Math.max(6, Math.floor(level) + 2);
  const ppe = Math.min(4, (FLOOR - TOP) / Math.max(a * maxN, card + b * maxN));
  return { card, a, b, wall: Number(props.wall ?? 14), name: String(props.name ?? 'Le Vertige'), who: String(props.who ?? 'Lina'), maxN, ppe };
}

/**
 * The scene's truth, with no React: what is drawn (`view()`), the actions and the acts. `onChange(view)` is told each
 * change. Exported for the tests.
 */
export function createTariffs({ props, onChange = () => {}, fx = () => {}, sleep = realSleep }) {
  const k = tariffNumbers(props);
  const s = { na: 0, nb: 0, card: false, gap: false, aside: false, marks: {}, data: 0, pop: null, hop: 0, mode: null, upto: 0, picked: null, busy: false, gen: 0, pickGen: 0 };
  let onEnter = null;
  let onTouch = null;
  const view = () => ({ ...s, marks: { ...s.marks }, pa: k.a * s.na, pb: (s.card ? k.card : 0) + k.b * s.nb });
  const emit = () => onChange(view());
  const pause = (ms, instant) => (instant ? Promise.resolve() : sleep(ms));

  function set(n, card = s.card) {
    s.gen += 1;
    s.na = s.nb = Math.max(0, Number(n) || 0);
    s.card = Boolean(card);
    s.pop = null;
    s.busy = false;
  }

  async function enter({ instant = false } = {}) {
    const { gen } = s;
    s.card = true;
    s.na += 1;
    s.pop = instant ? null : 'a';
    s.hop += 1;
    emit();
    if (!instant) fx('up');
    await pause(260, instant);
    if (gen !== s.gen) return;
    s.nb += 1;
    s.pop = instant ? null : 'b';
    emit();
    await pause(480, instant);
  }

  const actions = {
    reset: ({ n = 0, card = true } = {}) => {
      set(n, card);
      emit();
      return Promise.resolve();
    },
    put: async ({ what, instant = false } = {}) => {
      if (what === 'a') s.na += 1;
      else if (what === 'b') s.nb += 1;
      else if (what === 'card') s.card = true;
      else return;
      s.pop = instant ? null : what;
      emit();
      if (!instant) fx(what === 'card' ? 'tap' : 'up');
      await pause(500, instant);
    },
    enter,
    to: async ({ n, instant = false } = {}) => {
      const to = Math.max(0, Number(n) || 0);
      if (instant || to <= s.na) {
        set(to, to > 0 || s.card);
        emit();
        return;
      }
      s.gen += 1;
      const { gen } = s;
      while (s.na < to && gen === s.gen) await enter();
    },
    mark: ({ what, on } = {}) => {
      s.marks = { ...s.marks, [what]: Boolean(on) };
      emit();
      return Promise.resolve();
    },
    aside: ({ on } = {}) => {
      s.aside = Boolean(on);
      emit();
      return Promise.resolve();
    },
    gap: ({ on } = {}) => {
      s.gap = Boolean(on);
      emit();
      return Promise.resolve();
    },
    data: ({ n } = {}) => {
      s.data = Number(n) || 0;
      emit();
      return Promise.resolve();
    },
  };

  /** He presses « ＋ Une entrée de plus » (the act `enter`). */
  async function press() {
    if (s.mode !== 'enter' || s.busy || s.na >= s.upto) return;
    s.busy = true;
    emit();
    await enter();
    s.busy = false;
    if (s.na >= s.upto) {
      s.mode = null;
      emit();
      const done = onEnter;
      onEnter = null;
      done?.();
    } else emit();
  }

  /** He touches a number of entries (the act `pick`). */
  function touch(n) {
    if (s.mode !== 'pick') return;
    onTouch?.(Number(n));
  }

  const acts = {
    enter: (args = {}, ctx = {}) => {
      s.upto = Number(args.upto) || s.na + 1;
      if (s.na >= s.upto) return Promise.resolve();
      return new Promise((resolve) => {
        s.mode = 'enter';
        onEnter = resolve;
        ctx.zone?.({ kind: 'label', text: 'Ajoute les entrées avec le bouton de la salle, à gauche.' });
        emit();
      });
    },
    pick: (args = {}, ctx = {}) =>
      new Promise((resolve) => {
        const answer = Number(args.answer);
        s.mode = 'pick';
        s.picked = null;
        ctx.zone?.({ kind: 'label', text: 'Touche un nombre d’entrées, en haut de la salle, à gauche.' });
        emit();
        onTouch = async (n) => {
          const mine = (s.pickGen += 1);
          ctx.hush?.(); // a new number cuts what was said about the last one: it is HIS gesture
          set(n, true);
          s.picked = n;
          s.hop += 1;
          emit();
          fx('tap');
          const pa = k.a * n;
          const pb = k.card + k.b * n;
          const right = n === answer;
          const line = right ? args.right : pb > pa ? args.low : pb === pa ? (args.equal ?? args.low) : args.high;
          const said = ctx.say?.(line, right ? 'good' : 'bad');
          if (!right) return;
          s.mode = null;
          onTouch = null;
          emit();
          await said;
          if (mine === s.pickGen) resolve();
        };
      }),
  };

  return {
    numbers: k,
    view,
    press,
    touch,
    do: (name, args = {}) => (actions[name] ? Promise.resolve(actions[name](args ?? {})) : Promise.resolve()),
    act: (name, args, ctx) => (acts[name] ? acts[name](args ?? {}, ctx ?? {}) : Promise.resolve()),
    settle: (name, args = {}) => {
      s.mode = null;
      onEnter = onTouch = null;
      if (name === 'enter') set(Math.max(s.na, Number(args.upto) || 0), true);
      if (name === 'pick') set(Number(args.answer) || 0, true);
      emit();
      return Promise.resolve();
    },
    stop: () => {
      s.mode = null;
      onEnter = onTouch = null;
      s.marks = {};
      s.gap = false;
      s.aside = false;
      s.picked = null;
      set(0, true);
      emit();
      return Promise.resolve();
    },
    /** The sandbox's « ＋ »: one entry, up to `max`. Resolves true when the last allowed entry has landed. */
    more: async (max) => {
      if (s.busy || s.mode || s.na >= max) return false;
      s.busy = true;
      emit();
      await enter();
      s.busy = false;
      emit();
      return s.na >= max;
    },
    dispose: () => {
      s.gen += 1;
      onEnter = onTouch = null;
    },
  };
}

const plural = (n, one, many) => `${n} ${n > 1 ? many : one}`;

export const Scene = forwardRef(function TariffsScene({ props, sandbox, say, hush, fx }, ref) {
  const fxRef = useRef(fx);
  fxRef.current = fx;
  const [v, setV] = useState(null);
  const [engine] = useState(() => createTariffs({ props, onChange: (x) => setV(x), fx: (n) => fxRef.current?.(n) }));
  useEffect(() => () => engine.dispose(), [engine]);
  useImperativeHandle(ref, () => ({ do: engine.do, act: engine.act, settle: engine.settle, stop: engine.stop }), [engine]);

  const view = v ?? engine.view();
  const { card, a, b, wall, name, who, maxN, ppe } = engine.numbers;
  const Y = (euros) => FLOOR - euros * ppe;

  // ── the columns ──
  const brickA = Array.from({ length: view.na }, (_, i) => i);
  const brickB = Array.from({ length: view.nb }, (_, i) => i);
  const baseB = view.card ? card : 0;
  const ya = Y(view.pa);
  const yb = Y(view.pb);
  const level = view.na > 0 && view.pa === view.pb;
  const diff = Math.abs(view.pa - view.pb);
  const top = Math.min(ya, yb);
  const bot = Math.max(ya, yb);
  const n = Math.max(view.na, view.nb);

  // ── the sandbox: he plays the first entries himself ──
  const max = Number(sandbox?.entries ?? 0);
  const [busy, setBusy] = useState(false);
  const played = view.na >= max;
  const more = async () => {
    if (busy) return;
    hush?.();
    setBusy(true);
    const last = await engine.more(max);
    setBusy(false);
    if (last && sandbox?.done) say?.(sandbox.done);
  };

  const cls = ['tlp-tar-gym', view.marks.data && 'tlp-tar-lit'].filter(Boolean).join(' ');
  return (
    <>
      <div className="tlp-tar-sky" />
      <div className={cls} data-tl-scene="tariffs" data-tl-entries={n} data-tl-pa={view.pa} data-tl-pb={view.pb}>
        <svg viewBox="0 0 396 640" aria-hidden="true">
          <g opacity=".5"><path d="M40 210q14-16 30-4t-6 26-24-22z" fill="#cfe9ea" /><path d="M186 240q16-10 26 4t-12 20-14-24z" fill="#ffe9b0" /><path d="M26 420q14-12 26 2t-10 22-16-24z" fill="#ffe9b0" /><path d="M196 380q12-12 24 0t-8 22-16-22z" fill="#e3dcff" /></g>
          {/* the climbing wall: drawn, and good for nothing in the sum */}
          <g className={`tlp-tar-wall${view.aside ? ' is-aside' : ''}${view.marks.wall ? ' is-marked' : ''}`}>
            <rect className="tlp-tar-wallbrd" x="340" y={TOP - 30} width="46" height={FLOOR - TOP + 30} rx="6" fill="#efe9ff" stroke="#3b6cf6" strokeWidth="3" />
            {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
              <circle key={i} cx={i % 2 ? 372 : 354} cy={FLOOR - 24 - i * ((FLOOR - TOP) / 9)} r="5" fill={['#e86fa3', '#ffd25e', '#19a3a8', '#7a6ff0'][i % 4]} stroke="#16203d" strokeWidth="2" />
            ))}
            {view.data >= 1 && (
              <g className="tlp-tar-caps"><rect x="334" y={TOP - 24} width="58" height="26" rx="13" fill="#fff" stroke="#3b6cf6" strokeWidth="2.5" /><text x="363" y={TOP - 6} textAnchor="middle" fontSize="14" fontWeight="700" fill="#16203d">{wall} m</text></g>
            )}
          </g>
          <rect x="16" y="12" width="190" height="34" rx="12" fill="#fff" stroke="#16203d" strokeWidth="3" />
          <text x="111" y="35" textAnchor="middle" fontSize="16" fontWeight="700" fill="#16203d" letterSpacing="2">{name.toUpperCase()}</text>
          <rect x="216" y="12" width="164" height="34" rx="17" fill="#ffd25e" stroke="#16203d" strokeWidth="3" />
          <text x="298" y="35" textAnchor="middle" fontSize="16" fontWeight="700" fill="#16203d" data-tl-count>{plural(n, 'entrée', 'entrées')}</text>
          <line x1="12" y1={FLOOR} x2="384" y2={FLOOR} stroke="#16203d" strokeWidth="4" strokeLinecap="round" />
          {/* column A: one brick per entry */}
          {brickA.map((i) => (
            <g key={`a${i}`} className={i === view.na - 1 && view.pop === 'a' ? 'tlp-tar-brk' : undefined}>
              <rect x={XA} y={Y((i + 1) * a)} width={COL} height={a * ppe} rx="5" fill="#d8e3ff" stroke="#3b6cf6" strokeWidth="2.5" />
              {a * ppe >= 15 && <text x={XA + COL / 2} y={Y(i * a + a / 2) + 5} textAnchor="middle" fontSize="13" fontWeight="700" fill="#2a50c8">{a} €</text>}
            </g>
          ))}
          {/* column B: the card, then one brick per entry */}
          {view.card && (
            <g className={`tlp-tar-cardb${view.pop === 'card' ? ' tlp-tar-brk' : ''}${view.marks.card ? ' is-marked' : ''}`}>
              <rect className="out" x={XB} y={Y(card)} width={COL} height={card * ppe} rx="8" fill="#ffd9e8" stroke="#e86fa3" strokeWidth="3.5" />
              <text x={XB + COL / 2} y={Y(card / 2) - 4} textAnchor="middle" fontSize="15" fontWeight="700" fill="#b8386f">la carte</text>
              <text x={XB + COL / 2} y={Y(card / 2) + 15} textAnchor="middle" fontSize="16" fontWeight="700" fill="#b8386f">{card} €</text>
            </g>
          )}
          {brickB.map((i) => (
            <g key={`b${i}`} className={i === view.nb - 1 && view.pop === 'b' ? 'tlp-tar-brk' : undefined}>
              <rect x={XB} y={Y(baseB + (i + 1) * b)} width={COL} height={b * ppe} rx="4" fill="#fff0f6" stroke="#e86fa3" strokeWidth="2.5" />
              {b * ppe >= 14 && <text x={XB + COL / 2} y={Y(baseB + i * b + b / 2) + 4.5} textAnchor="middle" fontSize="12" fontWeight="700" fill="#b8386f">{b} €</text>}
            </g>
          ))}
          {(view.na > 0 || view.nb > 0 || view.card) && (
            <>
              <text className="tlp-tar-price" x={XA + COL / 2} y={ya - 9} textAnchor="middle" data-tl-price="a">{view.pa} €</text>
              <text className="tlp-tar-price" x={XB + COL / 2} y={yb - 9} textAnchor="middle" data-tl-price="b">{view.pb} €</text>
            </>
          )}
          {level && <line className="tlp-tar-eq" x1="52" y1={ya} x2="338" y2={ya} stroke="#f2b84b" strokeWidth="5" strokeDasharray="10 7" />}
          {view.gap && diff > 0 && (
            <g className={`tlp-tar-gapg${view.marks.gap ? ' is-marked' : ''}`} data-tl-gap={diff}>
              <path d={`M190 ${top}h16M198 ${top}V${bot}M190 ${bot}h16`} stroke="#7a6ff0" strokeWidth="3.5" fill="none" strokeLinecap="round" />
              <rect x="166" y={(top + bot) / 2 - 13} width="64" height="26" rx="13" fill="#efeaff" stroke="#7a6ff0" strokeWidth="2" />
              <text x="198" y={(top + bot) / 2 + 5} textAnchor="middle" fontSize="14" fontWeight="700" fill="#4a3f8f">{diff} €</text>
            </g>
          )}
          {/* the client, at the foot of column A */}
          <g key={view.hop} className={`tlp-tar-lina${view.hop ? ' hop' : ''}`}>
            <path d={`M26 ${FLOOR - 2}l4-30M42 ${FLOOR - 2}l-4-30`} stroke="#16203d" strokeWidth="6" strokeLinecap="round" />
            <rect x="22" y={FLOOR - 66} width="24" height="36" rx="10" fill="#7a6ff0" stroke="#16203d" strokeWidth="3" />
            <path d={`M23 ${FLOOR - 36}h22`} stroke="#ffd25e" strokeWidth="4" />
            <circle cx="34" cy={FLOOR - 78} r="12" fill="#ffdcc6" stroke="#16203d" strokeWidth="3" />
            <path d={`M22 ${FLOOR - 80}q2-16 14-14t12 12q-6-6-13-6t-13 8z`} fill="#4a3f8f" stroke="#16203d" strokeWidth="2.5" strokeLinejoin="round" />
            <path d={`M46 ${FLOOR - 82}q8 2 6 14`} stroke="#4a3f8f" strokeWidth="5" fill="none" strokeLinecap="round" />
            <circle cx="30" cy={FLOOR - 78} r="1.8" fill="#16203d" /><circle cx="38" cy={FLOOR - 78} r="1.8" fill="#16203d" />
          </g>
          <text x="34" y={FLOOR + 18} textAnchor="middle" fontSize="13" fontWeight="700" fill="#5c6689">{who}</text>
          {view.data >= 2 && (
            <g className="tlp-tar-caps" data-tl-caption="a">
              <rect x={XA - 8} y={FLOOR + 28} width={COL + 16} height="48" rx="10" fill="none" stroke="transparent" />
              <text className="tlp-tar-capb" x={XA + COL / 2} y={FLOOR + 46} textAnchor="middle">Tarif A</text>
              <text className="tlp-tar-cap" x={XA + COL / 2} y={FLOOR + 66} textAnchor="middle">{a} € l’entrée</text>
            </g>
          )}
          {view.data >= 3 && (
            <g className="tlp-tar-caps" data-tl-caption="b">
              <rect x={XB - 46} y={FLOOR + 28} width={COL + 92} height="48" rx="10" fill="none" stroke="transparent" />
              <text className="tlp-tar-capb" x={XB + COL / 2} y={FLOOR + 46} textAnchor="middle">Tarif B</text>
              <text className="tlp-tar-cap" x={XB + COL / 2} y={FLOOR + 66} textAnchor="middle">carte {card} € + {b} € l’entrée</text>
            </g>
          )}
        </svg>
        {view.mode === 'enter' && (
          <div className="tlp-tar-ctl">
            <button type="button" className="tlp-btn" data-tl-enter disabled={view.busy} onClick={() => engine.press()}>＋ Une entrée de plus</button>
          </div>
        )}
        {view.mode === 'pick' && (
          <div className="tlp-tar-ctl" role="group" aria-label="Nombre d’entrées">
            {Array.from({ length: maxN }, (_, i) => i + 1).map((m) => (
              <button key={m} type="button" className={`tlp-tar-num${view.picked === m ? ' on' : ''}`} data-tl-pick={m} onClick={() => engine.touch(m)}>{m}</button>
            ))}
          </div>
        )}
      </div>
      {sandbox && (
        <div className="tlp-card tlp-play tlp-pop" style={{ left: 430, top: 566, zIndex: 3 }} data-tl-sandbox>
          <h3>{sandbox.title}</h3>
          <div className="row">
            <button type="button" className="tlp-btn" data-tl-more disabled={busy || played || Boolean(view.mode)} onClick={more}>＋ Une entrée de plus</button>
            <button type="button" className="tlp-btn" title="Recommencer" aria-label="Recommencer" disabled={busy} onClick={() => { hush?.(); fx?.('tap'); engine.do('reset'); }}>↺</button>
          </div>
          <p>{played ? `${plural(max, 'entrée jouée', 'entrées jouées')}. La suite se trouve en réfléchissant.` : 'Regarde ce que chaque colonne ajoute.'}</p>
        </div>
      )}
    </>
  );
});
