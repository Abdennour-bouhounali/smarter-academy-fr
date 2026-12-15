/**
 * THE SCENE FAMILY « board » (THINKING_LAB.md « Voiced challenges », used by the lesson of method « R · Relier ») — a
 * detective's cork board. The GOAL is pinned in the middle (a card with a flag); the DATA of the statement are cards
 * pinned around it. The student pulls a string from a card's pin to the goal: a card that serves keeps its string and
 * shows in a few words why it serves; one that does not is refused (its own spoken reason) and goes to the drawer
 * « Pas pour cette question ». He takes a theorem or a formula from his toolbox and lays it on the goal; he sorts the
 * tied cards into three trays (written in the statement · result of an earlier question · what I know); he touches the
 * card closest to the goal, which gets a red flag. The scene draws ONLY in the box x 24–688, y 122–716 of the
 * 1366 × 732 stage; Zéro, his bubble, the choices, the typed number, the rule window and the notebook belong to the shell.
 *
 * Settings (`scene.props`): `boards: { <key>: board }`, a board being
 *   { title, statement?, goal, cards: [card], tools?: [card] }
 *   card: { id, text, short?, why?, hidden? } — `text` may hold `$…$` (MathText); `short` names it in the drawer and the
 *         trays; `why` is shown under it once it is tied (« bouche le trou »); `hidden` waits for the action `pin`.
 *   A board holds 8 cards at most, its tools taken included (the slots go left, right, then above and below the goal).
 *
 * Actions — `do(name, args)` → a promise; every one accepts `instant: true` (no animation, resolves at once):
 *   show   { board, tied?: [id], drawer?: [id], pinned?: [id], tools?: [id], trays?: { id: kind }, flag?: id,
 *            tangle? }               a board in a given state (resets the rest); `tangle`: every card tied in a mess
 *   tangle { on }                    the messy strings appear / fall (the opening situation)
 *   pin    { card }                  a hidden card is pinned on the board (a result just found)
 *   tie    { card }                  Zéro ties that card himself
 *   flag   { card }                  the red flag « la plus proche » on that card
 *   clear                            back to an empty board (as `stop()`)
 *   kind (a tray): 'given' (écrit dans l’énoncé) · 'result' (résultat d’une question d’avant) · 'known' (ce que je sais)
 *
 * Acts — `act(name, args, ctx)` → resolves when HE has done the gesture; `args.hint` is shown in the zone meanwhile.
 * A line map `say` may name a fallback under the key '*'.
 *   tie     { good: [id], say: { id: lineId }, keep: { id: lineId } }
 *           he drags a card's pin to the goal (or taps the card, then the goal). A good card stays tied (its line, if
 *           any, is said); another is refused: its line, it shakes, and he drops it in the drawer (drag it there, tap it
 *           a second time, or tap the drawer). Dropped straight in the drawer, a card that serves hears `keep` and comes
 *           back; one that does not hears its `say` line. Resolves when every good card is tied and every other card on
 *           the board is in the drawer, after the last line.
 *   tool    { answer, say: { toolId: lineId } }   the toolbox opens in place of the trays; he drags a tool onto the goal
 *           (or taps it, then the goal). The right one is pinned on the board, tied; another hears its line.
 *   sort    { trays: { id: kind }, say: { '@given' | '@result' | '@known': lineId, id?: lineId } }   he drags each
 *           named card into its tray (or taps the card, then the tray); a wrong tray hears the tray's line (`@kind`)
 *           and the card stays where it was. Resolves when every named card is in its tray.
 *   nearest { answer, say: { id: lineId, '*': lineId } }   he touches the card closest to the goal; the right one gets
 *           the red flag after its line; another hears its line.
 * `settle(act, args)` leaves at once what his finished gesture leaves. `stop()` → an empty board.
 *
 * Handles for a walk: root `[data-tl-scene="board"]` (data-tl-board, data-tl-mode, data-tl-sel); a card
 * `[data-tl-card="<id>"]` (data-tl-state = free | tied | refused, data-tl-tray), its pin `[data-tl-pin="<id>"]`;
 * the goal `[data-tl-goal]`; the drawer `[data-tl-drawer]` and what is in it `[data-tl-in-drawer="<id>"]`; a tray
 * `[data-tl-tray-box="given|result|known"]`; a tool in the open box `[data-tl-tool="<id>"]`; a string `[data-tl-string="<id>"]`.
 *
 * The logic is `createBoard` (pure, no DOM) and the drawing `BoardView` (pure render): both are tested without a DOM.
 */
import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react';
import MathText from '../../../../lessons/common/components/MathText';
import './board.css';

export const KINDS = ['given', 'result', 'known'];
const KIND_LABEL = { given: 'Écrit dans l’énoncé', result: 'Résultat d’une question d’avant', known: 'Ce que je sais' };
const KIND_TAG = { given: 'énoncé', result: 'question d’avant', known: 'je sais' };
const CARD_W = 178;
const CARD_H = 82;
const SLOTS = [
  [12, 104], [466, 104], [12, 208], [466, 208], [12, 312], [466, 312], [239, 104], [239, 312],
];
export const GOAL = { x: 218, y: 198, w: 220, h: 98 };
const GOAL_C = { x: GOAL.x + GOAL.w / 2, y: GOAL.y + GOAL.h / 2 };

const EMPTY = { board: null, cards: {}, tools: [], trays: {}, flag: null, tangle: false, sel: null, miss: null, mode: null, sortable: null, still: true };
const NO_BOARDS = {};
const defaultSleep = (ms) => new Promise((r) => setTimeout(r, ms));
const line = (map, id) => map?.[id] ?? map?.['*'] ?? null;

/** The pin of a slot (where its string starts). */
export const pinOf = (slot) => ({ x: SLOTS[slot][0] + CARD_W / 2, y: SLOTS[slot][1] + 7 });

/** What is pinned on the board: the cards shown and not in the drawer, then the tools taken, each in its slot. */
export function boardItems(def, state) {
  if (!def) return [];
  const out = [];
  (def.cards ?? []).forEach((c, i) => {
    const st = state.cards[c.id];
    if (st && st.shown && st.st !== 'drawer') out.push({ ...c, slot: i, tool: false, st: st.st });
  });
  state.tools.forEach((id, k) => {
    const t = (def.tools ?? []).find((x) => x.id === id);
    if (t) out.push({ ...t, slot: (def.cards ?? []).length + k, tool: true, st: 'tied' });
  });
  return out.filter((it) => it.slot < SLOTS.length);
}

/** The scene's logic: a state, the actions, the acts and his gestures. `onChange(state)` after every change. */
export function createBoard({ boards = {}, fx = () => {}, sleep = defaultSleep, onChange = () => {} } = {}) {
  let s = EMPTY;
  let pending = null;
  let gen = 0;
  const set = (p) => {
    s = { ...s, ...p };
    onChange(s);
  };
  const def = () => (s.board ? boards[s.board] : null);
  const pause = (ms, args) => {
    set({ still: Boolean(args?.instant) });
    return args?.instant || !ms ? Promise.resolve() : sleep(ms);
  };
  const setCard = (id, patch) => ({ ...s.cards, [id]: { ...s.cards[id], ...patch } });
  const done = (p) => {
    pending = null;
    p.ctx?.zone?.(null);
    set({ mode: null, sel: null, miss: null, sortable: null });
  };
  /** A line he hears after a wrong gesture: the thing he touched glows coral while it is said. */
  const wrong = async (p, id, lineId) => {
    set({ miss: id, sel: null, still: false });
    fx('down');
    if (lineId) await p.ctx.say?.(lineId, 'bad');
    else await sleep(600);
    if (p.gen === gen && s.miss === id) set({ miss: null });
  };
  /** The acts' end: the last line heard to its end, then the act resolves. */
  const finish = async (p, lineId) => {
    done(p);
    if (lineId) await p.ctx.say?.(lineId, 'good');
    if (p.gen === gen) p.resolve();
  };

  const fresh = (d, a = {}) => {
    const pinned = new Set(a.pinned ?? []);
    const tied = new Set(a.tied ?? []);
    const drawer = new Set(a.drawer ?? []);
    return Object.fromEntries(
      (d?.cards ?? []).map((c) => [c.id, { st: tied.has(c.id) ? 'tied' : drawer.has(c.id) ? 'drawer' : 'free', shown: !c.hidden || pinned.has(c.id) }]),
    );
  };

  const actions = {
    show: (a) => {
      gen += 1;
      pending = null;
      const d = boards[a.board] ?? null;
      s = { ...EMPTY, board: d ? a.board : null };
      set({ cards: fresh(d, a), tools: [...(a.tools ?? [])], trays: { ...(a.trays ?? {}) }, flag: a.flag ?? null, tangle: Boolean(a.tangle), still: true });
      return Promise.resolve();
    },
    tangle: (a) => {
      set({ tangle: Boolean(a.on) });
      if (!a.instant) fx(a.on ? 'up' : 'down');
      return pause(900, a);
    },
    pin: (a) => {
      if (!s.cards[a.card]) return Promise.resolve();
      set({ cards: setCard(a.card, { shown: true }) });
      if (!a.instant) fx('tap');
      return pause(700, a);
    },
    tie: (a) => {
      if (!s.cards[a.card]) return Promise.resolve();
      set({ cards: setCard(a.card, { st: 'tied', shown: true }) });
      if (!a.instant) fx('jot');
      return pause(600, a);
    },
    flag: (a) => {
      set({ flag: a.card ?? null });
      if (!a.instant) fx('win');
      return pause(500, a);
    },
    clear: () => stop(),
  };

  const ACTS = ['tie', 'tool', 'sort', 'nearest'];

  /** The tie is over when every good card is tied and every other card on the board is in the drawer. */
  const tieOver = (a) => {
    const good = new Set(a.good ?? []);
    return Object.entries(s.cards).every(([id, c]) => !c.shown || (good.has(id) ? c.st === 'tied' : c.st === 'drawer'));
  };
  const sortOver = (a) => Object.entries(a.trays ?? {}).every(([id, k]) => s.trays[id] === k);

  function act(name, args = {}, ctx = {}) {
    if (!ACTS.includes(name)) return Promise.resolve();
    return new Promise((resolve) => {
      pending = { name, args, ctx, resolve, gen };
      if (args.hint) ctx.zone?.({ kind: 'label', text: args.hint });
      set({ mode: name, sel: null, miss: null, tangle: false, sortable: name === 'sort' ? { ...(args.trays ?? {}) } : null });
      const over = (name === 'tie' && tieOver(args)) || (name === 'sort' && sortOver(args)) || (name === 'tool' && s.tools.includes(args.answer)) || (name === 'nearest' && s.flag === args.answer);
      if (over) {
        done(pending);
        resolve();
      }
    });
  }

  function settle(name, args = {}) {
    pending = null;
    const next = { ...s, mode: null, sel: null, miss: null, sortable: null, tangle: false, still: true };
    if (name === 'tie') {
      const good = new Set(args.good ?? []);
      next.cards = Object.fromEntries(Object.entries(s.cards).map(([id, c]) => [id, c.shown ? { ...c, st: good.has(id) ? 'tied' : 'drawer' } : c]));
    }
    if (name === 'tool' && args.answer && !s.tools.includes(args.answer)) next.tools = [...s.tools, args.answer];
    if (name === 'sort') next.trays = { ...s.trays, ...(args.trays ?? {}) };
    if (name === 'nearest') next.flag = args.answer ?? null;
    s = next;
    onChange(s);
    return Promise.resolve();
  }

  function stop() {
    gen += 1;
    pending = null;
    s = EMPTY;
    onChange(s);
    return Promise.resolve();
  }

  // ── his gestures ──
  const tieCard = async (id) => {
    const p = pending;
    const c = s.cards[id];
    if (p?.name !== 'tie' || !c?.shown || c.st !== 'free') return;
    p.ctx.hush?.();
    if ((p.args.good ?? []).includes(id)) {
      set({ cards: setCard(id, { st: 'tied' }), sel: null, still: false });
      fx('jot');
      const said = line(p.args.say, id);
      if (tieOver(p.args)) return finish(p, said);
      if (said) p.ctx.say?.(said, 'good');
      return;
    }
    set({ cards: setCard(id, { st: 'refused' }), sel: null, still: false });
    fx('down');
    const said = line(p.args.say, id);
    if (said) await p.ctx.say?.(said, 'bad');
  };

  const toDrawer = async (id) => {
    const p = pending;
    const c = s.cards[id];
    if (p?.name !== 'tie' || !c?.shown || (c.st !== 'free' && c.st !== 'refused')) return;
    p.ctx.hush?.();
    if ((p.args.good ?? []).includes(id)) return wrong(p, id, line(p.args.keep, id));
    const heard = c.st === 'refused';
    set({ cards: setCard(id, { st: 'drawer' }), sel: null, still: false });
    fx('tap');
    const said = heard ? null : line(p.args.say, id);
    if (tieOver(p.args)) return finish(p, said);
    if (said) p.ctx.say?.(said, 'good');
  };

  const toolOn = async (id) => {
    const p = pending;
    if (p?.name !== 'tool' || s.tools.includes(id) || !(def()?.tools ?? []).some((t) => t.id === id)) return;
    p.ctx.hush?.();
    if (id === p.args.answer) {
      set({ tools: [...s.tools, id], sel: null, still: false });
      fx('jot');
      return finish(p, line(p.args.say, id));
    }
    return wrong(p, id, line(p.args.say, id));
  };

  const toTray = async (kind, id) => {
    const p = pending;
    const want = p?.args.trays?.[id];
    if (p?.name !== 'sort' || !want || s.trays[id] === want || !KINDS.includes(kind)) return;
    p.ctx.hush?.();
    if (kind === want) {
      set({ trays: { ...s.trays, [id]: kind }, sel: null, still: false });
      fx('jot');
      const said = p.args.say?.[id] ?? null;
      if (sortOver(p.args)) return finish(p, said);
      if (said) p.ctx.say?.(said, 'good');
      return;
    }
    return wrong(p, id, p.args.say?.[`@${kind}`] ?? null);
  };

  const touch = async (id) => {
    const p = pending;
    if (p?.name !== 'nearest' || !boardItems(def(), s).some((it) => it.id === id && it.st === 'tied')) return;
    p.ctx.hush?.();
    if (id === p.args.answer) {
      set({ flag: id, sel: null, still: false });
      fx('win');
      return finish(p, line(p.args.say, id));
    }
    return wrong(p, id, line(p.args.say, id));
  };

  const gesture = {
    /** He takes a card or a string: his gesture cuts what Zéro was saying. */
    grab: () => pending?.ctx.hush?.(),
    /** A tap on a card of the board, or on a tool of the open box. */
    pick: (id) => {
      const p = pending;
      if (!p) return;
      if (p.name === 'nearest') return touch(id);
      if (p.name === 'tie') {
        const c = s.cards[id];
        if (c?.st === 'refused') return toDrawer(id);
        if (c?.st === 'free') {
          set({ sel: s.sel === id ? null : id, still: false });
          fx('tap');
        }
        return;
      }
      if (p.name === 'sort' && p.args.trays?.[id] && s.trays[id] !== p.args.trays[id]) {
        set({ sel: s.sel === id ? null : id, still: false });
        fx('tap');
        return;
      }
      if (p.name === 'tool' && (def()?.tools ?? []).some((t) => t.id === id) && !s.tools.includes(id)) {
        set({ sel: s.sel === id ? null : id, still: false });
        fx('tap');
      }
    },
    /** A tap on the goal: the card (or the tool) he chose is tied to it. */
    goal: () => {
      if (!s.sel) return;
      if (pending?.name === 'tie') return tieCard(s.sel);
      if (pending?.name === 'tool') return toolOn(s.sel);
    },
    /** A tap on the drawer: the card he chose goes in. */
    drawer: () => (s.sel ? toDrawer(s.sel) : undefined),
    /** A tap on a tray: the card he chose goes in. */
    tray: (kind) => (s.sel ? toTray(kind, s.sel) : undefined),
    // what a drag ends on
    tie: (id) => (pending?.name === 'tool' ? toolOn(id) : tieCard(id)),
    drop: (id) => toDrawer(id),
    sortTo: (kind, id) => toTray(kind, id),
  };

  return {
    get state() {
      return s;
    },
    do: (name, args = {}) => (actions[name] ? actions[name](args) : Promise.resolve()),
    act,
    settle,
    stop,
    gesture,
  };
}

// ── the drawing ──

/** A string from a pin to the goal: it sags a little; in the mess, it loops. */
function stringPath(p, i, tangle) {
  const g = GOAL_C;
  if (tangle) {
    const c1 = { x: p.x + (i % 2 ? 300 : -260), y: p.y + 210 - (i % 3) * 60 };
    const c2 = { x: g.x + ((i % 3) - 1) * 260, y: g.y - 170 + (i % 2) * 300 };
    return `M${p.x} ${p.y}C${c1.x} ${c1.y} ${c2.x} ${c2.y} ${g.x} ${g.y}`;
  }
  const mx = (p.x + g.x) / 2;
  const my = (p.y + g.y) / 2 + 46;
  return `M${p.x} ${p.y}Q${mx} ${my} ${g.x} ${g.y}`;
}

const Pin = ({ id, red = true }) => (
  <svg className="tlp-bd-pin" width="22" height="22" viewBox="0 0 22 22" data-tl-pin={id} aria-hidden="true">
    <circle cx="11" cy="10" r="8" fill={red ? '#e8566f' : '#3b6cf6'} stroke="#16203d" strokeWidth="2.5" />
    <circle cx="8" cy="7" r="2.5" fill="#fff" opacity=".8" />
  </svg>
);

const Flag = () => (
  <svg className="tlp-bd-flag" width="34" height="40" viewBox="0 0 34 40" aria-hidden="true">
    <path d="M6 38V4" stroke="#16203d" strokeWidth="3" strokeLinecap="round" />
    <path className="cloth" d="M7 5h22l-6 7 6 7H7z" fill="#e8566f" stroke="#16203d" strokeWidth="2.5" strokeLinejoin="round" />
  </svg>
);

const Short = ({ it }) => <MathText>{String(it.short ?? it.text)}</MathText>;

/** The board, drawn from a state. `on`: { down(event, id, from), goal(), drawer(), tray(kind) }; `drag`: { id, x, y } */
export function BoardView({ boards = {}, state, drag = null, on = {}, rootRef }) {
  const d = state.board ? boards[state.board] : null;
  const mode = state.mode;
  const items = boardItems(d, state);
  const showTrays = mode === 'sort' || Object.keys(state.trays).length > 0;
  const cls = ['tlp-bd', state.still && 'tlp-bd-still', mode && `is-${mode}`, state.tangle && 'is-tangle'].filter(Boolean).join(' ');
  const cardsOf = (pred) => [...(d?.cards ?? []), ...(d?.tools ?? [])].filter(pred);
  const can = (it) =>
    (mode === 'tie' && (it.st === 'free' || it.st === 'refused')) ||
    (mode === 'nearest' && it.st === 'tied') ||
    (mode === 'sort' && Boolean(state.sortable?.[it.id]) && state.trays[it.id] !== state.sortable[it.id]);
  const dragged = drag ? items.find((it) => it.id === drag.id) : null;
  return (
    <div className={cls} ref={rootRef} data-tl-scene="board" data-tl-board={state.board ?? ''} data-tl-mode={mode ?? ''} data-tl-sel={state.sel ?? ''}>
      {d && (
        <>
          <h2>{d.title}</h2>
          {d.statement && <p className="tlp-bd-en"><MathText>{d.statement}</MathText></p>}
          <svg className="tlp-bd-strings" aria-hidden="true">
            {items.map((it) => {
              const tied = state.tangle || it.st === 'tied';
              if (!tied) return null;
              const near = state.flag === it.id && !state.tangle;
              return <path key={it.id} data-tl-string={it.id} className={[near && 'near', state.tangle && 'mess', it.tool && 'tool'].filter(Boolean).join(' ')} d={stringPath(pinOf(it.slot), it.slot, state.tangle)} />;
            })}
            {dragged && <path className="drag" d={`M${pinOf(dragged.slot).x} ${pinOf(dragged.slot).y}L${drag.x} ${drag.y}`} />}
          </svg>
          <div
            className={['tlp-bd-goal', state.sel && (mode === 'tie' || mode === 'tool') && 'can', state.tangle && 'lost'].filter(Boolean).join(' ')}
            style={{ left: GOAL.x, top: GOAL.y, width: GOAL.w, height: GOAL.h }}
            data-tl-goal
            onClick={() => on.goal?.()}
          >
            <Flag />
            <small>Le but</small>
            <b><MathText>{d.goal}</MathText></b>
          </div>
          {items.map((it) => {
            const [x, y] = SLOTS[it.slot];
            const tray = state.trays[it.id];
            const c = [
              'tlp-bd-card',
              `is-${it.st}`,
              it.tool && 'tool',
              can(it) && 'can',
              state.sel === it.id && 'sel',
              state.miss === it.id && 'miss',
              state.flag === it.id && 'near',
              drag?.id === it.id && 'lift',
            ].filter(Boolean).join(' ');
            return (
              <div key={it.id} className={c} style={{ left: x, top: y, width: CARD_W, height: CARD_H }} data-tl-card={it.id} data-tl-state={it.st} data-tl-tray={tray ?? ''} onPointerDown={(e) => on.down?.(e, it.id)}>
                <Pin id={it.id} red={!it.tool} />
                {it.tool && <i className="tlp-bd-kind">outil</i>}
                <span className="t"><MathText>{String(it.text)}</MathText></span>
                {it.st === 'tied' && it.why && !state.tangle && <span className="why">✓ {it.why}</span>}
                {it.st === 'refused' && <span className="no">→ au tiroir</span>}
                {tray && <i className={`tlp-bd-stamp k-${tray}`}>{KIND_TAG[tray]}</i>}
                {state.flag === it.id && <i className="tlp-bd-near">la plus proche</i>}
              </div>
            );
          })}
          <div className={['tlp-bd-drawer', mode === 'tie' && 'can'].filter(Boolean).join(' ')} data-tl-drawer onClick={() => on.drawer?.()}>
            <h3>Pas pour cette question</h3>
            <div className="in">
              {cardsOf((c) => state.cards[c.id]?.st === 'drawer').map((c) => (
                <span key={c.id} data-tl-in-drawer={c.id}><Short it={c} /></span>
              ))}
            </div>
          </div>
          {mode === 'tool' ? (
            <div className="tlp-bd-box" data-tl-toolbox>
              <h3>Ma boîte à outils</h3>
              <div className="row">
                {(d.tools ?? []).filter((t) => !state.tools.includes(t.id)).map((t) => (
                  <div key={t.id} className={['tlp-bd-tool', state.sel === t.id && 'sel', state.miss === t.id && 'miss', drag?.id === t.id && 'lift'].filter(Boolean).join(' ')} data-tl-tool={t.id} onPointerDown={(e) => on.down?.(e, t.id)}>
                    <MathText>{String(t.text)}</MathText>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            showTrays && (
              <div className="tlp-bd-trays">
                {KINDS.map((k) => (
                  <div key={k} className={['tlp-bd-tray', `k-${k}`, mode === 'sort' && 'can'].filter(Boolean).join(' ')} data-tl-tray-box={k} onClick={() => on.tray?.(k)}>
                    <h3>{KIND_LABEL[k]}</h3>
                    <div className="in">
                      {cardsOf((c) => state.trays[c.id] === k).map((c) => (
                        <span key={c.id}><Short it={c} /></span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )
          )}
          {drag && (
            <div className="tlp-bd-ghost" style={{ left: drag.x, top: drag.y }}>
              <Short it={[...(d.cards ?? []), ...(d.tools ?? [])].find((c) => c.id === drag.id) ?? { text: '' }} />
            </div>
          )}
        </>
      )}
    </div>
  );
}

export const Scene = forwardRef(function BoardScene({ props, fx }, ref) {
  const boards = props?.boards ?? NO_BOARDS;
  const [state, setState] = useState(EMPTY);
  const [drag, setDrag] = useState(null);
  const fxRef = useRef(fx);
  fxRef.current = fx;
  const engine = useMemo(() => createBoard({ boards, fx: (n) => fxRef.current?.(n), onChange: setState }), [boards]);
  const rootRef = useRef(null);
  const live = useRef(null);
  useEffect(() => () => live.current?.end(), []);

  /** A pointer pressed on a card or a tool: a tap, or a drag to the goal, the drawer or a tray. */
  const down = (e, id) => {
    const mode = engine.state.mode;
    if (!mode) return;
    e.preventDefault();
    const root = rootRef.current;
    const r = root?.getBoundingClientRect();
    const k = root && r ? r.width / root.offsetWidth : 1;
    const K = Number.isFinite(k) && k > 0 ? k : 1;
    const local = (ev) => ({ x: (ev.clientX - (r?.left ?? 0)) / K - 4, y: (ev.clientY - (r?.top ?? 0)) / K - 4 });
    const x0 = e.clientX;
    const y0 = e.clientY;
    let moved = false;
    const movable = mode !== 'nearest';
    const move = (ev) => {
      if (!movable) return;
      if (!moved && Math.hypot(ev.clientX - x0, ev.clientY - y0) < 6) return;
      if (!moved) engine.gesture.grab();
      moved = true;
      setDrag({ id, ...local(ev) });
    };
    const end = (ev) => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', end);
      live.current = null;
      setDrag(null);
      if (!ev || ev.type !== 'pointerup') return;
      if (!moved) return engine.gesture.pick(id);
      const el = document.elementFromPoint(ev.clientX, ev.clientY);
      if (el?.closest('[data-tl-goal]')) return engine.gesture.tie(id);
      if (el?.closest('[data-tl-drawer]')) return engine.gesture.drop(id);
      const tray = el?.closest('[data-tl-tray-box]');
      if (tray) return engine.gesture.sortTo(tray.getAttribute('data-tl-tray-box'), id);
      return undefined;
    };
    live.current?.end();
    live.current = { end };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', end);
  };

  useImperativeHandle(ref, () => ({
    do: (name, args = {}) => engine.do(name, args),
    act: (name, args = {}, ctx = {}) => engine.act(name, args, ctx),
    settle: (name, args = {}) => engine.settle(name, args),
    stop: () => engine.stop(),
  }));

  return (
    <BoardView
      boards={boards}
      state={state}
      drag={drag}
      rootRef={rootRef}
      on={{ down, goal: engine.gesture.goal, drawer: engine.gesture.drawer, tray: engine.gesture.tray }}
    />
  );
});
