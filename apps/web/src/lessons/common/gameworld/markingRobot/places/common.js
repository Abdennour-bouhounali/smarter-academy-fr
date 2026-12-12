/**
 * « Le robot traceur » — what the three places share: kit2d's place kit (`kit2d/place.js`: the scene and its layers,
 * THE CARRY — magnetic —, the console's question, typed number and choice between reasons) with this world's prefix
 * `rb`, and the gestures of its own: a thing TAPPED (a block of the ribbon, a card, a button drawn in the scene), the
 * SCISSORS run along the ribbon (`kit2d/gestures/code/cut.js › nearestSeam`, the seam nearest the hand), and the robot
 * PLAYED move by move (`play`: one move every few tenths of a second, through `ctx.later`, so the tape replays it).
 */
import { blockAt, nearestSeam } from '../../kit2d/gestures/code/cut';
import { placeKit } from '../../kit2d/place';
import { H, W } from '../field';

export const { beats, clearVerdict, scene, carry, askNumber, askChoice, showGesture } = placeKit({
  prefix: 'rb',
  w: W,
  h: H,
});

/** A THING TAPPED: a click on `[data-rb-<name>="<value>"]` of the scene calls `fn(value)`. */
export function tap(ctx, sc, name, fn) {
  const key = `rb${name[0].toUpperCase()}${name.slice(1)}`;
  ctx.on(sc.sh.svg, 'click', (e) => {
    const g = e.target.closest?.(`[data-rb-${name}]`);
    if (g) {
      ctx.touch?.();
      fn(g.dataset[key]);
    }
  });
}

/**
 * THE SCISSORS along a ribbon (`o.ribbon()`: code/cut.js › ribbon): a press NEAR A SEAM takes them; every move aims at
 * the nearest seam (`o.aim(k)`, the world draws the open seam and the scissors); the release cuts or closes it
 * (`o.cut(k)`). A press on a block is not theirs (a block is tapped: its piece is played). `o.live()`: do they answer?
 */
export function scissors(ctx, sc, o) {
  const { sh } = sc;
  let on = false;
  let k = null;
  ctx.on(sh.svg, 'pointerdown', (e) => {
    if (!o.live()) return;
    const at = sh.toSvg(e);
    if (blockAt(o.ribbon(), at) !== null) return;
    const s = nearestSeam(o.ribbon(), at, 22);
    if (s === null) return;
    on = true;
    k = s;
    sh.svg.setPointerCapture?.(e.pointerId);
    e.preventDefault();
    ctx.touch?.();
    o.aim(k, at);
  });
  ctx.on(sh.svg, 'pointermove', (e) => {
    if (!on) return;
    const at = sh.toSvg(e);
    k = nearestSeam(o.ribbon(), at, 40);
    o.aim(k, at);
  });
  const up = () => {
    if (!on) return;
    on = false;
    o.aim(null, null);
    if (k !== null) o.cut(k);
    k = null;
  };
  ctx.on(sh.svg, 'pointerup', up);
  ctx.on(sh.svg, 'pointercancel', () => {
    on = false;
    k = null;
    o.aim(null, null);
  });
}

/**
 * THE ROBOT PLAYED: the moves of a run (`field.js › runOf`) revealed one by one — `draw(part)` with the part run so
 * far `{ moves, segs, at }` (`at`: where the robot stands, its heading from the last move) —, then `done()`.
 */
export function play(ctx, run, draw, done, ms = 110) {
  const moves = run.moves;
  let k = 0;
  const step = () => {
    k += 1;
    const ms0 = moves.slice(0, k);
    const last = ms0[ms0.length - 1];
    const at = last
      ? {
          x: last.b[0],
          y: last.b[1],
          h: (Math.atan2(last.b[1] - last.a[1], last.b[0] - last.a[0]) * 180) / Math.PI,
          pen: last.pen,
        }
      : null;
    draw({ moves: ms0, segs: ms0.filter((m) => m.pen && m.len > 1e-9), at });
    if (k % 3 === 1) ctx.sfx.tap?.();
    if (k < moves.length) ctx.later(step, ms);
    else ctx.later(() => done?.(), 300);
  };
  if (!moves.length) ctx.later(() => done?.(), 200);
  else step();
}
