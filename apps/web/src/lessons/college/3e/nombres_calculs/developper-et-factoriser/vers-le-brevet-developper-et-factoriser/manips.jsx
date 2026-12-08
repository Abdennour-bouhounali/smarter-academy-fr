import { useEffect, useRef, useState } from 'react';
import { Key } from '../../../../../../features/versLeBrevet/parts';
import { fr, frAll } from '../../../../../../features/versLeBrevet/text';
import {
  S,
  SlabRound,
  cheater,
  cutter,
  canceller,
  exprOf,
  flipper,
  many,
  namer,
} from '../../../../../common/gameworld/slabYard';
import { compile, shown } from './algebra';
import './brevet.css';

/**
 * « Vers le brevet — Développer et factoriser » — what the unit DRAWS. Its four twenty-second manipulations are the
 * gestures of the flat world « Le chantier des dalles » (`gameworld/slabYard`, GAME_WORLD.md §2ter-4), each in a box
 * (`SlabRound`): flip the slabs of an order, cut a terrace, name the sides of a holed square, unmask a cheater. They are
 * the gestures the prototype `docs/reports/mockups/chantier/l5.js` chose for its recap screens; « Encore » plays the next
 * one of the lesson (the prototype's chest locks). The board's engine is ONE per page (`oneAtATime` in `brevet.js`).
 * The picture of a solved exercise is a CONTROL TABLE: x replaced by a few numbers in the statement's expression and in
 * the line just written — the same values, line after line, or the line is not equal to it.
 */
const T = frAll({
  another: 'Encore',
  control: 'Le contrôle : remplace x par un nombre',
  given: 'l’énoncé',
  line: 'ta ligne',
  same: 'mêmes valeurs : les deux écritures sont égales',
});

/** One round per call of the board; what the slabs are is written by the board's own writer (`exprOf`), never twice. */
const flip = (order, lot, say) => () => flipper(order, lot, fr(say(exprOf(order))));
const side = (atoms) => {
  const ones = atoms.filter((a) => a === 1).length;
  return ones ? `x + ${ones}` : 'x';
};
const cut = (cols, rows, say) => () => cutter(cols, rows, 2, fr(say(side(cols), side(rows))));
/** A claimed equality and the values offered: f and g are COMPILED from the written sides, so they cannot disagree. */
const cheat = (fl, gl, xs, intro) => {
  const [f, g] = [compile(fl), compile(gl)];
  return () => cheater({ fl, gl, xs, f: (x) => f({ x }), g: (x) => g({ x }), intro: fr(intro) });
};
const name = (s, intro) => () => namer({ ...s, intro: fr(intro) });

/** The rounds of each lesson's manipulation, and their data, which the tests read (`brevet.test.js`). */
const X_MINUS_2 = [S('strip'), ...many(2, 'unit', true)];
const SQUARE = [S('sq'), ...many(2, 'strip', true), S('unit')];
const NAMERS = [
  {
    expr: 'x² − 16',
    t1: 'x²',
    t2: '16',
    A: 'x',
    B: '4',
    chips: ['16', 'x', '8', '4', 'x²', '2'],
    result: '(x + 4)(x − 4)',
  },
  {
    expr: '9x² − 25',
    t1: '9x²',
    t2: '25',
    A: '3x',
    B: '5',
    chips: ['9x', '5', '25', '3x', 'x', '12,5'],
    result: '(3x + 5)(3x − 5)',
  },
];
export const ROUNDS = {
  oppose: [
    {
      order: X_MINUS_2,
      play: flip(
        X_MINUS_2,
        [false, true, true],
        (e) =>
          `Vingt secondes : l’opposé de ${e}. Retourne chaque dalle de ton lot (un clic), puis glisse-la sur sa jumelle.`,
      ),
    },
    {
      order: SQUARE,
      play: flip(SQUARE, [false, true, true, false], (e) => `Encore : l’opposé de ${e}. Vide la table.`),
    },
  ],
  double: [
    {
      cols: ['x', 1],
      rows: ['x', 1, 1, 1],
      play: cut(
        ['x', 1],
        ['x', 1, 1, 1],
        (a, b) =>
          `Vingt secondes : coupe ${a} sur ${b} là où une longueur x touche un mètre. Deux coupes, pas une de plus.`,
      ),
    },
    {
      cols: ['x', 1, 1],
      rows: ['x', 1, 1, 1, 1],
      play: cut(['x', 1, 1], ['x', 1, 1, 1, 1], (a, b) => `Encore : coupe ${a} sur ${b}, sans coupe de trop.`),
    },
  ],
  carres: [
    {
      namer: NAMERS[0],
      play: name(NAMERS[0], `Vingt secondes : factorise ${NAMERS[0].expr}. Glisse le bon côté sur chaque étiquette.`),
    },
    { namer: NAMERS[1], play: name(NAMERS[1], `Encore : factorise ${NAMERS[1].expr}.`) },
    { play: () => canceller(1, -1, fr('Encore : réduis x + 1 sur x − 1. Tiens, tiens…')) },
  ],
  prouver: [
    {
      cheat: ['(x + 2)²', 'x² + 4', [0, 1, 2, 3, 4]],
      play: cheat(
        '(x + 2)²',
        'x² + 4',
        [0, 1, 2, 3, 4],
        'Vingt secondes : démasque le tricheur. Choisis une valeur de x ; attention, x = 0 ne prouve rien.',
      ),
    },
    {
      cheat: ['(x − 1)²', 'x² − 1', [1, 0, 2, 3, -1]],
      play: cheat(
        '(x − 1)²',
        'x² − 1',
        [1, 0, 2, 3, -1],
        'Encore : une valeur le sauve… trouve celle qui le démasque.',
      ),
    },
  ],
};

/**
 * A lesson's manipulation: one round of the board in a box, then « Encore » for the next. The board's robot line is
 * hidden here: what it says is RELAYED to the revision's robot (`tell`; its face when the board frowns), so the page
 * speaks with one voice, and its board is taller. `win` gets the board's last sentence, quietly (the board has sounded
 * the success). The board takes the revision's look and sound; a change of the look is passed to the live board, a
 * change of the sound starts the round again (the engine reads it once).
 */
function slabManip(rounds) {
  function SlabManip({ tell, win, theme, sound }) {
    const [k, setK] = useState(0);
    const [over, setOver] = useState(false);
    const box = useRef(null);
    const say = useRef(tell);
    say.current = tell;
    useEffect(() => {
      const root = box.current?.querySelector('.sy-root');
      if (root) root.dataset.theme = theme === 'dark' ? 'dark' : 'light';
    }, [theme, k]);
    useEffect(() => {
      const zero = box.current?.querySelector('#zero');
      const line = zero?.querySelector('#say');
      if (!line) return undefined;
      const relay = () => {
        // the success is told by `onDone`, with its points
        if (!line.textContent || zero.classList.contains('cheer')) return;
        say.current(fr(line.textContent), zero.classList.contains('sad') ? 'oops' : 'idle');
      };
      relay();
      const watch = new MutationObserver(relay);
      watch.observe(zero, { subtree: true, childList: true, characterData: true, attributes: true });
      return () => watch.disconnect();
    }, [k, sound]);
    // the next round's own sentence reaches the robot through the relay
    const next = () => {
      setK(k + 1);
      setOver(false);
    };
    return (
      <div className="vb-manip vb-slab" ref={box} data-vb-slab={k % rounds.length}>
        <SlabRound
          key={`${k}:${sound}`}
          id={k}
          round={rounds[k % rounds.length].play}
          theme={theme}
          sound={sound}
          className="vb-slab__box"
          onDone={({ msg }) => {
            setOver(true);
            win(fr(msg ?? ''), { quiet: true });
          }}
        />
        {over && (
          <Key kind="go" className="vb-key vb-key--go vb-slab__again" onClick={next}>
            {T.another}
          </Key>
        )}
      </div>
    );
  }
  return SlabManip;
}

export const OpposeManip = slabManip(ROUNDS.oppose);
export const DoubleManip = slabManip(ROUNDS.double);
export const CarresManip = slabManip(ROUNDS.carres);
export const ProuverManip = slabManip(ROUNDS.prouver);

/**
 * The control table of a solved exercise: the statement's expression (`start`, named `name`) and the form of the last
 * line written (`forms[k]`, null for a line that writes no expression) for each x of `xs`; `focus` is the x the last
 * line computes with, lit once that line is written (`from`).
 */
export function ControlPicture({ name, start, xs, forms, focus = null, from = Infinity, shown: n }) {
  const k = forms.slice(0, n).findLastIndex((f) => f);
  const form = k >= 0 ? forms[k] : null;
  const [f, g] = [compile(start), form && compile(form)];
  const lit = (x) => n >= from && x === focus;
  return (
    <div className="vb-control">
      <h4>{T.control}</h4>
      <table>
        <thead>
          <tr>
            <th>x</th>
            {xs.map((x) => (
              <th key={x} className={lit(x) ? 'is-lit' : undefined}>
                {shown(x)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          <tr>
            <th>
              {name} <small>{T.given}</small>
            </th>
            {xs.map((x) => (
              <td key={x} className={lit(x) ? 'is-lit' : undefined}>
                {shown(f({ x }))}
              </td>
            ))}
          </tr>
          {form && (
            <tr className="is-line" key={form}>
              <th>
                {name} <small>{T.line}</small>
              </th>
              {xs.map((x) => (
                <td key={x} className={lit(x) ? 'is-lit' : f({ x }) === g({ x }) ? 'is-ok' : 'is-bad'}>
                  {shown(g({ x }))}
                </td>
              ))}
            </tr>
          )}
        </tbody>
      </table>
      <p className="vb-control__start">
        {name} = {form ?? start}
      </p>
      {form && <p className="vb-fact is-ok">{T.same}</p>}
    </div>
  );
}
