/**
 * A TANK BESIDE ITS GRAPH, on the same scale: the water and the point of the line are always at the same height. Move the
 * time and the line is drawn, change the level at the start and it slides, open the tap and it gets steeper; then choose
 * the flow that fills the tank in exactly four minutes. One minute and one decimetre have the same length on the screen.
 */
import { NAVY, pencil } from '../pencil';

const { sin, round, floor, max, min } = Math;
const BLUE = '#5B6BE8';
const CORAL = '#F0705F';
const WATER = '#8BE9F7';
const GREEN = '#12A57C';
const SUN = '#FFD25E';
const FULL = 8; // dm
const END = 8; // min
const GOAL = { t: 4, from: 2, flow: 1.5 };

export function tankScene({ st, c, snd, calm, clamp, ft, lab, go, burst, mark, clear }) {
  const { trace, ink, fill, line, disc, box, fade, zero } = pencil(c);
  const level = (s, t) => min(FULL, s.b + s.a * t);

  /** One unit `u` for the decimetres of the tank, those of the axis, and the minutes. */
  const place = () => {
    const { A, P } = st;
    const u = min((A.h - (P ? 150 : 92)) / (FULL + 0.6), A.w / (P ? 13.4 : 19));
    const wide = (P ? 2.6 : 3.6) * u;
    const x = A.cx - (P ? 6.2 : 8) * u;
    return { u, wide, x, axis: x + wide + (P ? 1.4 : 2.4) * u, y: A.y1 - (P ? 96 : 52) };
  };

  const room = (y) => {
    const { W, H } = st;
    c.fillStyle = fade('#EAF0FF', '#FFF6EE', 0, H);
    c.fillRect(0, 0, W, H);
    c.fillStyle = fade('#E3DDFB', '#F4F1FF', y, H);
    c.fillRect(0, y, W, H - y);
    line(0, y, W, y, '#B9B2E6', 3);
  };
  const tank = (s, h, flowing) => {
    const { u, x, y, wide } = place();
    const top = y - FULL * u;
    const surface = y - h * u;
    // the pipe, its tap, and the stream as wide as the flow
    const mouth = x + wide * 0.55;
    const pipe = top - 0.75 * u;
    box(x - 1.1 * u, pipe - 0.24 * u, wide * 0.55 + 1.35 * u, 0.48 * u, '#C9D2FF', 6);
    box(mouth - 0.25 * u, pipe - 0.1 * u, 0.5 * u, 0.72 * u, '#C9D2FF', 5);
    if (flowing && s.a > 0) {
      c.fillStyle = WATER;
      const w = (0.08 + s.a * 0.14) * u;
      c.fillRect(mouth - w / 2, pipe + 0.62 * u, w, surface - pipe - 0.62 * u);
    }
    c.save();
    c.beginPath();
    c.rect(x, top - 6, wide, y - top + 6);
    c.clip();
    c.beginPath();
    c.moveTo(x, y);
    for (let n = 0; n <= 24; n++) {
      const wave = flowing && !calm ? sin(st.clock * 6 + n * 0.8) * 2.5 : 0;
      c.lineTo(x + (wide * n) / 24, surface + wave);
    }
    c.lineTo(x + wide, y);
    c.closePath();
    c.fillStyle = fade(WATER, '#5BC8E6', surface, y);
    c.fill();
    c.restore();
    trace([
      [x, top],
      [x, y],
      [x + wide, y],
      [x + wide, top],
    ]);
    ink(NAVY, 6);
    for (let n = 1; n <= FULL; n++) line(x, y - n * u, x + (n % 2 ? 0.28 : 0.5) * u, y - n * u, NAVY, 3);
    return { mouth, pipe, surface };
  };
  const graph = () => {
    const { u, axis, y } = place();
    c.fillStyle = '#fff';
    c.fillRect(axis, y - FULL * u, END * u, FULL * u);
    for (let n = 0; n <= END; n++) line(axis + n * u, y, axis + n * u, y - FULL * u, '#DDE1F6', 2);
    for (let n = 0; n <= FULL; n++) line(axis, y - n * u, axis + END * u, y - n * u, '#DDE1F6', 2);
    line(axis, y, axis + (END + 0.5) * u, y, NAVY, 4);
    line(axis, y, axis, y - (FULL + 0.5) * u, NAVY, 4);
    for (let n = 2; n <= END; n += 2) {
      lab(axis + n * u, y + 18, `${n}`, { size: 19 });
      lab(axis - 28, y - n * u, `${n}`, { size: 19 });
    }
    if (st.P) lab(axis + (END - 0.6) * u, y + 42, '\\text{minutes}', { size: 19 });
    else lab(axis + (END + 0.6) * u + 42, y, '\\text{minutes}', { size: 19 });
    lab(axis + 0.9 * u, y - (FULL + 0.45) * u, '\\text{dm}', { size: 19 });
  };
  const at = (t, h) => {
    const { u, axis, y } = place();
    return [axis + t * u, y - h * u];
  };
  const ray = (s, to, color, width, dash) => {
    const stop = s.a > 0 ? min(to, (FULL - s.b) / s.a) : to;
    line(...at(0, s.b), ...at(stop, s.b + s.a * stop), color, width, dash);
  };
  /** From the water to the point of the graph: the same height. */
  const bridge = (h, t) => {
    const { x, wide } = place();
    const [px, py] = at(t, h);
    line(x + wide, py, px, py, CORAL, 3, [9, 8]);
  };

  const learn = (s) => {
    const { u, x, y } = place();
    const h = level(s, s.t);
    room(y);
    graph();
    tank(s, h, st.i === 0 ? s.moved > st.clock - 0.35 : st.i === 2);
    if (!st.P) zero('point', x - 2.2 * u, y, 3 * u);
    if (st.i === 0) {
      ray(s, s.far, BLUE, 6);
      for (let n = 0; n <= floor(s.far); n++) disc(...at(n, level(s, n)), 6, BLUE, '#fff', 2);
    } else {
      if (s.b !== s.b0 || s.a !== s.a0) ray({ a: s.a0, b: s.b0 }, END, 'rgba(91,107,232,.3)', 5, [12, 10]);
      ray(s, END, BLUE, 6);
    }
    bridge(h, s.t);
    disc(...at(s.t, h), 9, CORAL, NAVY, 3);
    if (st.i === 0) {
      line(...at(s.t, 0), ...at(s.t, h), CORAL, 3, [9, 8]);
    }
    lab(x + 1.6 * u * (st.P ? 0.85 : 1.2), y - max(0.55, h / 2) * u, `${ft(h, 2)}\\text{ dm}`, { size: 24, bg: 1 });
  };

  const race = (s, dt) => {
    const { u, x, y } = place();
    room(y);
    graph();
    const t = GOAL.t * go(s, 'run', s.open ? 1 : 0, 2.2, dt);
    const h = s.b + s.a * t;
    const shown = min(FULL, h);
    const [fx, fy] = at(GOAL.t, FULL);
    tank(s, shown, s.open && s.run < 1);
    if (h > FULL) {
      const { wide } = place();
      for (const side of [x - 7, x + wide + 7]) line(side, y - FULL * u, side, y, WATER, 8);
    }
    if (!st.P) zero('think', x - 2.2 * u, y, 3 * u);
    line(fx, fy, fx, fy - 0.95 * u, NAVY, 4);
    trace(
      [
        [fx, fy - 0.95 * u],
        [fx + 0.8 * u, fy - 0.68 * u],
        [fx, fy - 0.4 * u],
      ],
      true,
    );
    fill(GREEN);
    ink(NAVY, 2.5);
    disc(fx, fy, 7, GREEN, NAVY, 3);
    if (t > 0) {
      const stop = min(t, (FULL - s.b) / s.a);
      line(...at(0, s.b), ...at(stop, s.b + s.a * stop), BLUE, 6);
      if (t > stop) line(...at(stop, FULL), ...at(t, FULL), BLUE, 6);
    }
    bridge(shown, t);
    disc(...at(t, shown), 9, CORAL, NAVY, 3);
    if (s.run === 1 && !st.answered) {
      const ok = s.a === GOAL.flow;
      if (ok) burst(fx, fy, 40);
      mark(ok, ok ? 'exact' : s.a < GOAL.flow ? 'slow' : 'fast');
    }
  };

  /** The tap: a wheel on the pipe, pulled to the right to open it. */
  const wheel = (s) => {
    const { u, x, y } = place();
    const left = x - 0.7 * u;
    return { left, gap: 1.15 * u, x: left + s.a * 1.15 * u, y: y - (FULL + 0.75) * u };
  };
  const drawWheel = (s) => {
    const w = wheel(s);
    const r = st.P ? 17 : 20;
    disc(w.x, w.y, r, SUN, NAVY, 4);
    for (let n = 0; n < 3; n++) {
      const a = s.a * 2.6 + (n * Math.PI) / 3;
      line(
        w.x - Math.cos(a) * r * 0.75,
        w.y - sin(a) * r * 0.75,
        w.x + Math.cos(a) * r * 0.75,
        w.y + sin(a) * r * 0.75,
        NAVY,
        3,
      );
    }
  };
  const tap = (after) => (s) => {
    if (st.answered?.ok || (s.open && !st.answered)) return [];
    const w = wheel(s);
    return [
      {
        id: 'tap',
        x: w.x,
        y: w.y,
        r: 42,
        by: w.gap / 4,
        label: 'Le robinet',
        hint: [70, 0],
        move: (px) => {
          const a = clamp(round(((px - w.left) / w.gap) * 4) / 4, 0.25, 2);
          if (a === s.a) return;
          s.a = a;
          snd.pop(a * 4);
          after(s);
        },
      },
    ];
  };

  return {
    start: () => ({ t: 0, far: 0, moved: -1, a: 0.5, b: 2, a0: 0.5, b0: 2, lo: 2, hi: 2, run: 0, open: false }),
    draw: (s, dt) => {
      if (st.i === 3) race(s, dt);
      else learn(s);
      drawWheel(s);
    },
    steps: [
      {
        enter: (s) => Object.assign(s, { t: 0, far: 0, a: 0.5, b: 2 }),
        say: (s) => (s.far === END ? 'line' : 'time'),
        f: (s) => `f(${ft(s.t, 1)}) = ${ft(level(s, s.t), 2)}\\text{ dm}`,
        go: 'Et avec plus d’eau au départ ?',
        done: (s) => s.far === END,
        hands: (s) => {
          const [x, y] = at(s.t, 0);
          return [
            {
              id: 'time',
              dot: 1,
              x,
              y,
              r: 42,
              by: place().u / 2,
              label: 'Le temps qui passe',
              hint: [110, 0],
              move: (px) => {
                const was = s.t;
                s.t = clamp(round(((px - place().axis) / place().u) * 10) / 10, 0, END);
                if (s.t === was) return;
                s.moved = st.clock;
                if (floor(was) !== floor(s.t)) snd.tick(s.t / END);
                if (s.t > s.far) s.far = s.t;
                if (s.far === END && was < END) snd.win();
              },
            },
          ];
        },
      },
      {
        enter: (s) => Object.assign(s, { t: 0, a: 0.5, b: 2, a0: 0.5, b0: 2, lo: 2, hi: 2 }),
        say: (s) => (s.hi - s.lo >= 1.5 ? 'slides' : 'start'),
        f: (s) => `f(x) = 0{,}5x + ${ft(s.b, 1)}`,
        go: 'Et si j’ouvre le robinet ?',
        done: (s) => s.hi - s.lo >= 1.5,
        hands: (s) => {
          const [x, y] = at(0, s.b);
          return [
            {
              id: 'level',
              dot: 1,
              x,
              y,
              r: 42,
              by: place().u / 2,
              label: 'Le niveau de départ',
              hint: [0, -80],
              move: (_, py) => {
                const { u, y: base } = place();
                const b = clamp(round(((base - py) / u) * 2) / 2, 0.5, 4);
                if (b === s.b) return;
                s.b = b;
                s.lo = min(s.lo, b);
                s.hi = max(s.hi, b);
                snd.pop(b * 2);
              },
            },
          ];
        },
      },
      {
        enter: (s) => Object.assign(s, { t: 0, a: 0.5, b: 1, a0: 0.5, b0: 1, hi: 0.5 }),
        say: (s) => (s.hi >= 1.25 ? 'steeper' : 'tap'),
        f: (s) => `f(x) = ${s.a === 1 ? '' : ft(s.a, 2)}x + 1`,
        go: 'À toi',
        done: (s) => s.hi >= 1.25,
        hands: tap((s) => {
          s.hi = max(s.hi, s.a);
        }),
      },
      {
        enter: (s) => Object.assign(s, { a: 0.5, b: GOAL.from, run: 0, open: false }),
        say: () => 'four',
        f: (s) =>
          st.answered?.ok ? `1{,}5 \\times 4 + 2 = 8` : `f(x) = ${s.a === 1 ? '' : ft(s.a, 2)}x + ${GOAL.from}`,
        check: 'Remplir la cuve',
        run: (s) => {
          s.run = 0;
          s.open = true;
        },
        hands: tap((s) => {
          s.run = 0;
          s.open = false;
          clear();
        }),
      },
    ],
  };
}
