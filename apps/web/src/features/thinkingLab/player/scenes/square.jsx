/**
 * THE SCENE FAMILY « square » (THINKING_LAB.md « Voiced challenges ») — a magic square of 3 × 3 on a turtle's shell
 * (the Lo Shu of ancient China): nine number tiles, the nine numbers that follow each other from `from`, and a board
 * of nine cells. His hand DRAGS a tile onto a cell (or taps the tile, then the cell), swaps two tiles by dropping one
 * on the other, takes one back by dropping it on the tray. The sums of the 3 rows, 3 columns and 2 diagonals are
 * written LIVE at the ends of their lines; once the magic sum is shown (`magic`), a full line that hits it lights up
 * green and a line that misses it (or overflows it) turns red. The scene draws ONLY in the box x 18–414, y 76–716 of
 * the 1366 × 732 stage (where tariffs draws); Zéro, his bubble, the statement, the notebook and the zone are the shell's.
 * Settings (`voiced.scene.props`): from (the smallest tile; the tiles are from … from + 8).
 *
 *   do('reset', { cells?, magic? })        the board as given (9 values or null; default empty); pairs, marks, the
 *                                          overflowing line and the four lines through the centre are cleared
 *   do('data', { n })                      what is drawn: 0 the shell · 1 the board · 2 the tiles · 3 the ends of the lines
 *   do('put', { tile, cell }) · do('take', { cell })    the scene places a tile · sends a cell's tile back to the tray
 *   do('mark', { what: 'centre' | 'lines' | 'tiles' | 'turtle', on })   that thing pulses
 *   do('magic', { on })                    the magic sum is shown (chip on top), lines light green / red
 *   do('pairs', { on })                    the four pairs (smallest with largest…) linked under the tray
 *   do('through', { on })                  the four lines through the centre are highlighted
 *   act('pair', { wrong, right })          HE links the tiles two by two (tap one then another, or drop one on the
 *                                          other): a pair whose sum is not « smallest + largest » hears `wrong`;
 *                                          resolves after `right`, once the four pairs are linked
 *   act('place', { cell = 4, answer, low, high?, right })   he puts a tile in that cell; the wrong one stays a moment,
 *                                          hears `low` (smaller than `answer`) or `high`, and goes back to the tray
 *   act('oppose', { tile, wrong, right })  he puts that tile in any free cell but the centre; the scene puts the
 *                                          smallest free tile in the opposite cell, and the line they make with the
 *                                          centre overflows (red); `right` is said. On the centre: `wrong`
 *   act('complete', { wrong, right })      he fills the board freely; each time it becomes full and is not magic,
 *                                          `wrong` (the red sums say which line); resolves after `right` when magic
 * Every `do` takes `instant: true`. Unknown names resolve quietly. `settle(act, args)` leaves the scene as his finished
 * gesture left it. The search's sandbox (`voiced.search.sandbox`: { tiles, title, done }) lets him place `tiles` tiles,
 * swap them and take them back — enough to watch a sum be written, not enough to fill the square.
 */
import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import './square.css';

export const LINES = {
  r0: [0, 1, 2],
  r1: [3, 4, 5],
  r2: [6, 7, 8],
  c0: [0, 3, 6],
  c1: [1, 4, 7],
  c2: [2, 5, 8],
  d0: [0, 4, 8],
  d1: [2, 4, 6],
};
const THROUGH = ['r1', 'c1', 'd0', 'd1'];
const LO_SHU = [4, 9, 2, 3, 5, 7, 8, 1, 6];

const CELL = 78;
const BX = 82;
const BY = 150;
const TRAY_Y = 470;
const TILE_W = 38;
const TILE_H = 46;
const slotX = (i) => 12 + i * 42;
const cellXY = (i) => ({ x: BX + (i % 3) * CELL, y: BY + Math.floor(i / 3) * CELL });
/** Where a line's sum is written: rows on the right, columns below, d0 bottom-right, d1 bottom-left. */
const END = {
  r0: { x: 350, y: BY + CELL / 2 },
  r1: { x: 350, y: BY + CELL * 1.5 },
  r2: { x: 350, y: BY + CELL * 2.5 },
  c0: { x: BX + CELL / 2, y: BY + 3 * CELL + 30 },
  c1: { x: BX + CELL * 1.5, y: BY + 3 * CELL + 30 },
  c2: { x: BX + CELL * 2.5, y: BY + 3 * CELL + 30 },
  d0: { x: 350, y: BY + 3 * CELL + 30 },
  d1: { x: 46, y: BY + 3 * CELL + 30 },
};

const B = BX + 3 * CELL + 6;
const BB = BY + 3 * CELL + 6;
const RAY = {
  r0: `M${B} ${END.r0.y}H${END.r0.x - 22}`,
  r1: `M${B} ${END.r1.y}H${END.r1.x - 22}`,
  r2: `M${B} ${END.r2.y}H${END.r2.x - 22}`,
  c0: `M${END.c0.x} ${BB}V${END.c0.y - 15}`,
  c1: `M${END.c1.x} ${BB}V${END.c1.y - 15}`,
  c2: `M${END.c2.x} ${BB}V${END.c2.y - 15}`,
  d0: `M${B} ${BB}L${END.d0.x - 12} ${END.d0.y - 12}`,
  d1: `M${BX - 6} ${BB}L${END.d1.x + 12} ${END.d1.y - 12}`,
};

const realSleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** The numbers of the scene, read from its settings. */
export function squareNumbers(props = {}) {
  const from = Number(props.from ?? 1);
  const tiles = Array.from({ length: 9 }, (_, i) => from + i);
  const total = tiles.reduce((x, y) => x + y, 0);
  return { from, tiles, total, magic: total / 3, pair: 2 * from + 8, centre: from + 4 };
}

/** A magic square of these tiles (the Lo Shu shifted): what `settle('complete')` leaves. */
export const magicSquare = (from) => LO_SHU.map((x) => x + from - 1);

/** The sums of the eight lines of a board: { id: { sum, count } }. */
export function lineSums(cells) {
  const out = {};
  for (const [id, idx] of Object.entries(LINES)) {
    const vals = idx.map((i) => cells[i]).filter((x) => x !== null && x !== undefined);
    out[id] = { sum: vals.reduce((x, y) => x + y, 0), count: vals.length };
  }
  return out;
}

/** The line through cell i, the centre and its opposite cell (8 − i). */
export function lineThrough(i) {
  return THROUGH.find((id) => LINES[id].includes(i) && LINES[id].includes(8 - i)) ?? null;
}

/**
 * The scene's truth, with no React: what is drawn (`view()`), the actions, the acts and his gestures (`gesture`).
 * `onChange(view)` is told each change. Exported for the tests.
 */
export function createSquare({ props, onChange = () => {}, fx = () => {}, sleep = realSleep }) {
  const k = squareNumbers(props);
  const s = {
    cells: Array(9).fill(null),
    data: 3,
    magic: false,
    pairs: [],
    showPairs: false,
    through: false,
    over: null,
    marks: {},
    sel: null,
    mode: null,
    target: 4,
    only: null,
    max: 9,
    sandDone: false,
    wasFull: false,
    wrongTile: null,
    pop: null,
    shake: null,
    gen: 0,
  };
  let act = null; // the running act: { args, ctx, resolve }
  let onSandbox = null;

  const where = (v) => s.cells.indexOf(v);
  const placed = () => s.cells.filter((x) => x !== null).length;
  const isMagic = () => placed() === 9 && Object.values(lineSums(s.cells)).every((l) => l.sum === k.magic);
  const view = () => {
    const sums = lineSums(s.cells);
    const lines = {};
    for (const [id, l] of Object.entries(sums)) {
      let state = l.count === 0 ? 'none' : l.count < 3 ? 'part' : 'full';
      if (s.magic && l.count === 3) state = l.sum === k.magic ? 'ok' : 'bad';
      if (s.magic && l.count < 3 && l.count > 0 && l.sum >= k.magic) state = 'bad';
      if (s.over === id) state = 'bad';
      lines[id] = { ...l, state };
    }
    return {
      ...s,
      cells: s.cells.slice(),
      pairs: s.pairs.map((p) => p.slice()),
      marks: { ...s.marks },
      lines,
      placed: placed(),
      okLines: Object.values(lines).filter((l) => l.state === 'ok').length,
    };
  };
  const emit = () => onChange(view());
  const pause = (ms, instant) => (instant ? Promise.resolve() : sleep(ms));
  const num = (x) => (x === null || x === undefined || x === '' ? null : Number(x));

  function clear(cells) {
    s.gen += 1;
    s.cells = Array.from({ length: 9 }, (_, i) => num(cells?.[i]));
    s.pairs = [];
    s.showPairs = false;
    s.through = false;
    s.over = null;
    s.marks = {};
    s.sel = null;
    s.pop = null;
    s.shake = null;
  }

  /** A tile set in a cell: where it came from gets the cell's old tile (a swap), or nothing (from the tray). */
  function move(v, j) {
    const from = where(v);
    if (from === j) return;
    const old = s.cells[j];
    s.cells[j] = v;
    if (from >= 0) s.cells[from] = old;
    s.pop = v;
  }

  const actions = {
    reset: ({ cells, magic } = {}) => {
      clear(cells);
      if (magic !== undefined) s.magic = Boolean(magic);
      emit();
    },
    data: ({ n } = {}) => {
      s.data = Math.max(0, Number(n) || 0);
      emit();
    },
    put: async ({ tile, cell, instant = false } = {}) => {
      const v = num(tile);
      const j = Number(cell);
      if (!k.tiles.includes(v) || !(j >= 0 && j < 9)) return;
      move(v, j);
      if (instant) s.pop = null;
      emit();
      if (!instant) fx('up');
      await pause(450, instant);
    },
    take: async ({ cell, instant = false } = {}) => {
      const j = Number(cell);
      if (s.cells[j] === null || s.cells[j] === undefined) return;
      s.cells[j] = null;
      emit();
      if (!instant) fx('down');
      await pause(350, instant);
    },
    mark: ({ what, on } = {}) => {
      s.marks = { ...s.marks, [what]: Boolean(on) };
      emit();
    },
    magic: ({ on } = {}) => {
      s.magic = Boolean(on);
      emit();
    },
    pairs: ({ on, instant = false } = {}) => {
      s.showPairs = Boolean(on);
      s.pairs = on ? k.tiles.slice(0, 4).map((v) => [v, k.pair - v]) : [];
      emit();
      if (on && !instant) fx('up');
    },
    through: ({ on } = {}) => {
      s.through = Boolean(on);
      emit();
    },
  };

  // ── his gestures ──
  function say(line, mood) {
    return line ? act?.ctx.say?.(line, mood) : undefined;
  }
  function done(lineId) {
    const a = act;
    s.mode = null;
    s.sel = null;
    emit();
    Promise.resolve(lineId ? a?.ctx.say?.(lineId, 'good') : null).then(() => {
      if (act === a) {
        act = null;
        a?.resolve();
      }
    });
  }

  function link(v, w) {
    if (s.mode !== 'pair' || v === w) return;
    if (s.pairs.some((p) => p.includes(v) || p.includes(w))) return;
    act?.ctx.hush?.();
    s.sel = null;
    if (v + w === k.pair) {
      s.pairs.push([Math.min(v, w), Math.max(v, w)]);
      s.showPairs = true;
      fx('up');
      if (s.pairs.length === 4) return done(act?.args.right);
      emit();
    } else {
      s.shake = [v, w];
      emit();
      say(act?.args.wrong, 'bad');
    }
  }

  async function placeTry(v, j) {
    const { args } = act ?? {};
    if (!args || j !== s.target) return;
    act.ctx.hush?.();
    s.sel = null;
    const old = s.cells[j] === s.wrongTile ? null : s.cells[j];
    s.cells[j] = v;
    s.pop = v;
    s.wrongTile = null;
    fx('up');
    if (v === Number(args.answer)) return done(args.right);
    s.gen += 1;
    s.wrongTile = v;
    const mine = s.gen;
    emit();
    say(v < Number(args.answer) ? args.low : (args.high ?? args.low), 'bad');
    await sleep(1100);
    if (mine !== s.gen || s.cells[j] !== v) return;
    s.cells[j] = old;
    s.wrongTile = null;
    fx('down');
    emit();
  }

  async function opposeTry(v, j) {
    const { args } = act ?? {};
    if (!args || v !== Number(args.tile)) return;
    act.ctx.hush?.();
    s.sel = null;
    if (j === 4 || s.cells[j] !== null) {
      s.shake = [v];
      emit();
      say(args.wrong, 'bad');
      return;
    }
    s.mode = 'busy';
    move(v, j);
    fx('up');
    emit();
    await sleep(600);
    const free = k.tiles.filter((x) => where(x) < 0);
    if (free.length && s.cells[8 - j] === null) {
      s.cells[8 - j] = Math.min(...free);
      s.pop = s.cells[8 - j];
    }
    s.over = lineThrough(j);
    fx('down');
    done(args.right);
  }

  function freeDrop(v, target) {
    const from = where(v);
    s.sel = null;
    if (target.tray) {
      if (from < 0) return emit();
      s.cells[from] = null;
      fx('down');
    } else {
      const j = Number(target.cell);
      if (from === j) return emit();
      if (from < 0 && s.cells[j] === null && placed() >= s.max) {
        s.shake = [v];
        fx('down');
        return emit();
      }
      move(v, j);
      fx('up');
    }
    s.shake = null;
    s.over = null;
    afterFree();
  }

  function afterFree() {
    if (s.mode === 'sandbox') {
      emit();
      if (!s.sandDone && placed() >= s.max) {
        s.sandDone = true;
        onSandbox?.();
      }
      return;
    }
    if (s.mode !== 'free') return emit();
    if (isMagic()) {
      fx('win');
      return done(act?.args.right);
    }
    const full = placed() === 9;
    emit();
    if (full && !s.wasFull) say(act?.args.wrong, 'bad');
    s.wasFull = full;
  }

  /** A drop: on a cell ({ cell }), on the tray ({ tray: true }) or on another tile ({ tile }). */
  function drop(v, target = {}) {
    v = Number(v);
    if (!k.tiles.includes(v)) return;
    if (target.tile !== undefined) {
      if (s.mode === 'pair') return link(v, Number(target.tile));
      const at = where(Number(target.tile));
      if (at < 0) return; // dropped on a tile of the tray: nothing
      target = { cell: at };
    }
    if (s.mode === 'pair') return;
    if (s.mode === 'place') return target.cell !== undefined && where(v) < 0 ? placeTry(v, Number(target.cell)) : undefined;
    if (s.mode === 'oppose') return target.cell !== undefined ? opposeTry(v, Number(target.cell)) : undefined;
    if (s.mode === 'free' || s.mode === 'sandbox') {
      act?.ctx.hush?.();
      freeDrop(v, target);
    }
  }

  const gesture = {
    /** He touches a tile. */
    tap: (v) => {
      v = Number(v);
      if (!s.mode || s.mode === 'busy') return;
      fx('tap');
      if (s.mode === 'pair') {
        if (s.pairs.some((p) => p.includes(v))) return;
        if (s.sel === null) s.sel = v;
        else if (s.sel === v) s.sel = null;
        else return link(s.sel, v);
        s.shake = null;
        return emit();
      }
      if (s.mode === 'oppose' && v !== Number(act?.args.tile)) return;
      if (s.sel === v) s.sel = null;
      else if (s.sel !== null && where(v) >= 0 && (s.mode === 'free' || s.mode === 'sandbox')) return drop(s.sel, { cell: where(v) });
      else s.sel = v;
      emit();
    },
    /** He touches a cell. */
    cell: (i) => {
      if (s.sel === null) return;
      drop(s.sel, { cell: Number(i) });
    },
    /** He touches the tray. */
    tray: () => {
      if (s.sel === null || where(s.sel) < 0) return;
      drop(s.sel, { tray: true });
    },
    drop,
    /** May he lift this tile? */
    movable: (v) => {
      v = Number(v);
      if (s.mode === 'pair') return !s.pairs.some((p) => p.includes(v));
      if (s.mode === 'place') return where(v) < 0;
      if (s.mode === 'oppose') return v === Number(act?.args.tile) && where(v) < 0;
      return s.mode === 'free' || s.mode === 'sandbox';
    },
  };

  function start(mode, args, ctx, hint) {
    return new Promise((resolve) => {
      act = { args, ctx, resolve };
      s.mode = mode;
      s.sel = null;
      s.shake = null;
      s.wasFull = placed() === 9;
      if (hint) ctx.zone?.({ kind: 'label', text: hint });
      emit();
    });
  }

  const acts = {
    pair: (args = {}, ctx = {}) => start('pair', args, ctx, 'Relie les jetons deux par deux, sous le carré.'),
    place: (args = {}, ctx = {}) => {
      s.target = Number(args.cell ?? 4);
      return start('place', args, ctx, 'Glisse un jeton dans la case.');
    },
    oppose: (args = {}, ctx = {}) => start('oppose', args, ctx, 'Glisse ce jeton dans une case libre.'),
    complete: (args = {}, ctx = {}) => {
      s.max = 9;
      return start('free', args, ctx, 'Glisse les jetons ; dépose l’un sur l’autre pour les échanger.');
    },
  };

  const runDo = async (name, args = {}) => {
    if (actions[name]) await actions[name](args ?? {});
  };

  return {
    numbers: k,
    view,
    gesture,
    do: (name, args = {}) => runDo(name, args),
    act: (name, args, ctx) => (acts[name] ? acts[name](args ?? {}, ctx ?? {}) : Promise.resolve()),
    settle: (name, args = {}) => {
      act = null;
      s.mode = null;
      s.sel = null;
      s.shake = null;
      if (name === 'pair') {
        s.pairs = k.tiles.slice(0, 4).map((v) => [v, k.pair - v]);
        s.showPairs = true;
      }
      if (name === 'place') {
        const v = Number(args.answer);
        const j = Number(args.cell ?? 4);
        if (where(v) >= 0) s.cells[where(v)] = null;
        s.cells[j] = v;
      }
      if (name === 'oppose') {
        const v = Number(args.tile);
        const j = [1, 3, 0, 2].find((c) => s.cells[c] === null && s.cells[8 - c] === null) ?? 1;
        if (where(v) < 0) s.cells[j] = v;
        const free = k.tiles.filter((x) => where(x) < 0);
        const at = where(v);
        if (free.length && s.cells[8 - at] === null) s.cells[8 - at] = Math.min(...free);
        s.over = lineThrough(at);
      }
      if (name === 'complete') {
        s.cells = magicSquare(k.from);
        s.over = null;
      }
      s.pop = null;
      emit();
      return Promise.resolve();
    },
    stop: () => {
      act = null;
      clear(null);
      s.mode = null;
      s.magic = false;
      s.data = 3;
      emit();
      return Promise.resolve();
    },
    /** The search's sandbox: free gestures, `max` tiles on the board at most; `onDone` when the last is placed. */
    sandbox: (max, onDone) => {
      if (max) {
        if (s.mode && s.mode !== 'sandbox') return;
        s.mode = 'sandbox';
        s.max = Number(max);
        onSandbox = onDone;
      } else if (s.mode === 'sandbox') {
        s.mode = null;
        s.max = 9;
        onSandbox = null;
      }
      emit();
    },
    /** The sandbox's « ↺ »: the tiles go back, and he may place them again. */
    again: () => {
      clear(null);
      s.sandDone = false;
      emit();
    },
    dispose: () => {
      s.gen += 1;
      act = null;
      onSandbox = null;
    },
  };
}

/** The board, the tiles, the sums: drawn from a view. `on`: { down(event, v), cell(i), tray() }. */
export function SquareView({ k, view, drag = null, on = {}, rootRef }) {
  const S = k.magic;
  const tiles = k.tiles;
  const dragging = drag?.v ?? null;
  const selected = (v) => view.sel === v;
  const cls = (...c) => c.filter(Boolean).join(' ');
  const centre = view.cells[4];
  const tileBox = (v) => {
    const at = view.cells.indexOf(v);
    if (at >= 0) {
      const { x, y } = cellXY(at);
      return { left: x + 6, top: y + 6, width: CELL - 12, height: CELL - 12, at: `cell-${at}`, big: true };
    }
    return { left: slotX(v - k.from), top: TRAY_Y, width: TILE_W, height: TILE_H, at: 'tray', big: false };
  };
  const pairOf = (v) => view.pairs.findIndex((p) => p.includes(v));
  return (
    <div
      ref={rootRef}
      className={cls('tlp-sq-box', view.marks.turtle && 'tlp-sq-shine')}
      data-tl-scene="square"
      data-tl-mode={view.mode ?? ''}
      data-tl-placed={view.placed}
      data-tl-centre={centre ?? ''}
      data-tl-magic={view.magic ? '1' : '0'}
      data-tl-pairs={view.pairs.length}
      data-tl-ok-lines={view.okLines}
    >
      <svg viewBox="0 0 396 640" aria-hidden="true">
        {/* the turtle of the river Lo: the board lies on its shell */}
        <g className={cls('tlp-sq-turtle', view.marks.turtle && 'is-marked')}>
          <ellipse cx="72" cy="168" rx="22" ry="16" fill="#d8efe0" stroke="#8fcfa6" strokeWidth="3" />
          <ellipse cx="326" cy="168" rx="22" ry="16" fill="#d8efe0" stroke="#8fcfa6" strokeWidth="3" />
          <ellipse cx="72" cy="372" rx="22" ry="16" fill="#d8efe0" stroke="#8fcfa6" strokeWidth="3" />
          <ellipse cx="326" cy="372" rx="22" ry="16" fill="#d8efe0" stroke="#8fcfa6" strokeWidth="3" />
          <ellipse cx="199" cy="112" rx="26" ry="22" fill="#d8efe0" stroke="#8fcfa6" strokeWidth="3" />
          <circle cx="190" cy="106" r="3" fill="#5c6689" />
          <circle cx="208" cy="106" r="3" fill="#5c6689" />
          <ellipse cx="199" cy="267" rx="150" ry="146" fill="#ecf8ef" stroke="#8fcfa6" strokeWidth="4" />
          <path d="M80 210l30-36M318 210l-30-36M80 324l30 36M318 324l-30 36" stroke="#cfe9d8" strokeWidth="3" />
        </g>
        {/* waves of the river */}
        <g opacity=".55" fill="none" stroke="#bcd6ff" strokeWidth="3" strokeLinecap="round">
          <path d="M14 452q14-8 28 0t28 0M300 70q14-8 28 0t28 0M20 74q12-7 24 0t24 0" />
        </g>
        <rect x="16" y="12" width="210" height="34" rx="12" fill="#fff" stroke="#16203d" strokeWidth="3" />
        <text x="121" y="35" textAnchor="middle" fontSize="15" fontWeight="700" fill="#16203d" letterSpacing="1.5">LE CARRÉ MAGIQUE</text>
        <rect x="234" y="12" width="148" height="34" rx="17" fill={view.magic ? '#ffd25e' : '#fff'} stroke="#16203d" strokeWidth="3" />
        <text x="308" y="35" textAnchor="middle" fontSize="15" fontWeight="700" fill="#16203d" data-tl-chip>
          {view.magic ? `chaque ligne : ${S}` : `${view.placed} / 9 jetons`}
        </text>
        {view.data >= 1 && (
          <g className="tlp-sq-in">
            {/* the ends of the lines: dashed rays from the board to where their sums are written */}
            {view.data >= 3 && Object.keys(LINES).map((id) => <path key={id} className={cls('tlp-sq-ray', view.lines[id].state)} d={RAY[id]} />)}
            <rect x={BX - 6} y={BY - 6} width={CELL * 3 + 12} height={CELL * 3 + 12} rx="14" fill="#fff" stroke="#3b6cf6" strokeWidth="4" />
            {Array.from({ length: 9 }, (_, i) => {
              const { x, y } = cellXY(i);
              const thru = view.through && i !== 4;
              return <rect key={i} className={cls('tlp-sq-cellr', i === 4 && 'mid', i === 4 && view.marks.centre && 'is-marked', thru && 'thru', view.mode === 'place' && i === view.target && 'aim')} x={x + 3} y={y + 3} width={CELL - 6} height={CELL - 6} rx="10" />;
            })}
            {Object.keys(LINES).map((id) => {
              const lit = view.marks.lines || (view.through && THROUGH.includes(id)) || view.over === id;
              if (!lit) return null;
              const [p, , q] = [LINES[id][0], 0, LINES[id][2]].map((i) => cellXY(i));
              return <line key={id} className={cls('tlp-sq-lit', view.over === id && 'bad')} data-tl-lit={id} x1={p.x + CELL / 2} y1={p.y + CELL / 2} x2={q.x + CELL / 2} y2={q.y + CELL / 2} />;
            })}
            {view.through && <circle cx={BX + CELL * 1.5} cy={BY + CELL * 1.5} r="34" fill="none" stroke="#7a6ff0" strokeWidth="4" strokeDasharray="6 5" />}
            {view.data >= 3 &&
              Object.keys(LINES).map((id) => {
                const e = END[id];
                const l = view.lines[id];
                return (
                  <g key={id} className={cls('tlp-sq-sum', l.state)} data-tl-sum={id} data-tl-value={l.count ? l.sum : ''} data-tl-state={l.state}>
                    <rect x={e.x - 22} y={e.y - 15} width="44" height="30" rx="15" />
                    <text x={e.x} y={e.y + 6} textAnchor="middle">{l.count ? l.sum : '…'}</text>
                  </g>
                );
              })}
          </g>
        )}
        {view.data >= 2 && (
          <g className="tlp-sq-in">
            <rect x="6" y={TRAY_Y - 8} width="384" height={TILE_H + 16} rx="14" fill="#fff8e6" stroke="#f2b84b" strokeWidth="3" strokeDasharray="7 5" />
            {view.pairs.map(([v, w], i) => {
              const x1 = slotX(v - k.from) + TILE_W / 2;
              const x2 = slotX(w - k.from) + TILE_W / 2;
              const y = TRAY_Y + TILE_H + 10;
              const depth = 18 + (x2 - x1) / 6;
              return <path key={v} className={`tlp-sq-arc p${i % 4}`} d={`M${x1} ${y}C${x1} ${y + depth} ${x2} ${y + depth} ${x2} ${y}`} />;
            })}
            {view.pairs.length > 0 && (
              <g className="tlp-sq-in" data-tl-pairsum={k.pair}>
                <rect x="118" y="596" width="160" height="30" rx="15" fill="#efeaff" stroke="#7a6ff0" strokeWidth="2.5" />
                <text x="198" y="616" textAnchor="middle" fontSize="15" fontWeight="700" fill="#4a3f8f">{`chaque paire : ${k.pair}`}</text>
              </g>
            )}
          </g>
        )}
      </svg>
      {view.data >= 1 &&
        Array.from({ length: 9 }, (_, i) => {
          const { x, y } = cellXY(i);
          return <div key={i} className="tlp-sq-cell" data-tl-cell={i} style={{ left: x, top: y, width: CELL, height: CELL }} onClick={() => on.cell?.(i)} />;
        })}
      {view.data >= 2 && <div className="tlp-sq-tray" data-tl-tray style={{ left: 6, top: TRAY_Y - 8, width: 384, height: TILE_H + 16 }} onClick={() => on.tray?.()} />}
      {view.data >= 2 &&
        tiles.map((v) => {
          const b = tileBox(v);
          const p = pairOf(v);
          return (
            <button
              key={v}
              type="button"
              className={cls('tlp-sq-tile', b.big && 'big', selected(v) && 'sel', dragging === v && 'lift', view.pop === v && 'pop', view.shake?.includes(v) && 'shake', p >= 0 && `paired p${p % 4}`, view.marks.tiles && 'is-marked')}
              data-tl-tile={v}
              data-tl-at={b.at}
              style={{ left: b.left, top: b.top, width: b.width, height: b.height }}
              onPointerDown={(e) => on.down?.(e, v)}
            >
              {v}
            </button>
          );
        })}
      {drag && (
        <div className="tlp-sq-ghost" style={{ left: drag.x - 26, top: drag.y - 28 }}>
          {drag.v}
        </div>
      )}
    </div>
  );
}

export const Scene = forwardRef(function SquareScene({ props, sandbox, say, hush, fx }, ref) {
  const fxRef = useRef(fx);
  fxRef.current = fx;
  const sayRef = useRef(say);
  sayRef.current = say;
  const [v, setV] = useState(null);
  const [engine] = useState(() => createSquare({ props, onChange: (x) => setV(x), fx: (n) => fxRef.current?.(n) }));
  const [drag, setDrag] = useState(null);
  const rootRef = useRef(null);
  const live = useRef(null);
  useEffect(
    () => () => {
      live.current?.end();
      engine.dispose();
    },
    [engine],
  );
  useImperativeHandle(ref, () => ({ do: engine.do, act: engine.act, settle: engine.settle, stop: engine.stop }), [engine]);

  // ── the search's sandbox: free gestures, a few tiles ──
  const max = Number(sandbox?.tiles ?? 0);
  const doneLine = sandbox?.done ?? null;
  useEffect(() => {
    engine.sandbox(max, () => doneLine && sayRef.current?.(doneLine));
    return () => engine.sandbox(0);
  }, [engine, max, doneLine]);

  /** A pointer pressed on a tile: a tap, or a drag to a cell, the tray or another tile. */
  const down = (e, tile) => {
    if (!engine.gesture.movable(tile) && engine.view().mode !== 'pair') return;
    e.preventDefault();
    hush?.();
    const root = rootRef.current;
    const r = root?.getBoundingClientRect();
    const kk = root && r ? r.width / root.offsetWidth : 1;
    const K = Number.isFinite(kk) && kk > 0 ? kk : 1;
    const local = (ev) => ({ x: (ev.clientX - (r?.left ?? 0)) / K - 4, y: (ev.clientY - (r?.top ?? 0)) / K - 4 });
    const x0 = e.clientX;
    const y0 = e.clientY;
    let moved = false;
    const move = (ev) => {
      if (!engine.gesture.movable(tile)) return;
      if (!moved && Math.hypot(ev.clientX - x0, ev.clientY - y0) < 6) return;
      moved = true;
      setDrag({ v: tile, ...local(ev) });
    };
    const end = (ev) => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', end);
      live.current = null;
      setDrag(null);
      if (!ev || ev.type !== 'pointerup') return undefined;
      if (!moved) return engine.gesture.tap(tile);
      const el = document.elementFromPoint(ev.clientX, ev.clientY);
      const t = el?.closest('[data-tl-tile]');
      if (t && Number(t.getAttribute('data-tl-tile')) !== tile) return engine.gesture.drop(tile, { tile: Number(t.getAttribute('data-tl-tile')) });
      const c = el?.closest('[data-tl-cell]');
      if (c) return engine.gesture.drop(tile, { cell: Number(c.getAttribute('data-tl-cell')) });
      if (el?.closest('[data-tl-tray]')) return engine.gesture.drop(tile, { tray: true });
      return undefined;
    };
    live.current?.end();
    live.current = { end };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', end);
  };

  const view = v ?? engine.view();
  const k = engine.numbers;
  const left = Math.max(0, max - view.placed);
  return (
    <>
      <div className="tlp-sq-sky" />
      <SquareView k={k} view={view} drag={drag} rootRef={rootRef} on={{ down, cell: (i) => engine.gesture.cell(i), tray: () => engine.gesture.tray() }} />
      {sandbox && (
        <div className="tlp-card tlp-play tlp-pop" style={{ left: 430, top: 566, zIndex: 3 }} data-tl-sandbox>
          <h3>{sandbox.title}</h3>
          <div className="row">
            <button type="button" className="tlp-btn" title="Recommencer" aria-label="Recommencer" data-tl-again onClick={() => { hush?.(); fx?.('tap'); engine.again(); }}>↺</button>
            <span className="tlp-sq-note">{left > 0 ? `Glisse ${left > 1 ? `encore ${left} jetons` : 'encore un jeton'} dans le carré.` : 'Échange-les, reprends-en un : la somme suit.'}</span>
          </div>
          <p>Les sommes s’écrivent au bout de chaque ligne.</p>
        </div>
      )}
    </>
  );
});
