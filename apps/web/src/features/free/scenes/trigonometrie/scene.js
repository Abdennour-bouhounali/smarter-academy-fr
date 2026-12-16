/**
 * THE KITE. Its string is tied to a peg in the sand: string, height and sand make a right triangle. Bring it to half the
 * length of its string (30°), give it more string at the same angle — the quotient does not move —, change the angle and
 * read the three quotients, then cut the right length of string to reach the lamp of a lighthouse. One scale for everything.
 */
import { NAVY, pencil } from '../pencil';

const { PI, sin, cos, tan, atan2, hypot, round, floor, max, min, abs } = Math;
const BLUE = '#5B6BE8';
const CORAL = '#F0705F';
const GREEN = '#12A57C';
const ORANGE = '#F29F05';
const SUN = '#FFD25E';
const CYAN = '#8BE9F7';
const SAND = '#E3B878';

const STRING = 10;
const HALF = 30;
const WIND = { angle: 37, sine: 0.6, lamp: 12 }; // sin 37° ≈ 0,6: 12 m of height need 20 m of string
const GOAL = WIND.lamp / WIND.sine;
const rad = (d) => (d * PI) / 180;

export function kiteScene({ st, c, snd, calm, clamp, ft, lab, go, burst, mark, clear }) {
  const { trace, ink, fill, line, poly, disc, box, fade, zero } = pencil(c);

  const beach = (ground) => {
    const { W, H } = st;
    c.fillStyle = fade('#D8F1FF', '#FFF4E8', 0, H);
    c.fillRect(0, 0, W, H);
    const cloud = (x, y, s) => {
      for (const [dx, dy, r] of [
        [0, 0, 30],
        [34, -12, 36],
        [72, 0, 28],
      ])
        disc(x + dx * s, y + dy * s, r * s, 'rgba(255,255,255,.85)');
    };
    const drift = calm ? 0 : (st.clock * 6) % (W + 260);
    cloud(((W * 0.2 + drift) % (W + 260)) - 130, H * 0.2, 1);
    cloud(((W * 0.75 + drift) % (W + 260)) - 130, H * 0.32, 0.7);
    c.fillStyle = '#BDEBF5';
    c.fillRect(0, ground - 26, W, 26);
    for (let n = 0; n < 3; n++) {
      const y = ground - 20 + n * 7;
      line(0, y, W, y, 'rgba(255,255,255,.75)', 2, [40 + n * 14, 26]);
    }
    c.fillStyle = fade('#FFE6BF', '#FFF6EA', ground, H);
    c.fillRect(0, ground, W, H - ground);
    line(0, ground, W, ground, SAND, 3);
  };

  /** The kite at (x, y), its tail floating behind the wind. */
  const kite = (x, y, s, tilt) => {
    c.save();
    c.translate(x, y);
    c.rotate(tilt);
    c.beginPath();
    const wave = calm ? 0 : st.clock * 5;
    for (let n = 0; n <= 20; n++) {
      const px = -n * 0.14 * s;
      const py = s * 0.9 + n * 0.07 * s + sin(wave + n * 0.55) * s * 0.12 * (n / 20);
      if (n) c.lineTo(px, py);
      else c.moveTo(px, py);
    }
    ink(CORAL, 4);
    c.shadowColor = 'rgba(11,27,63,.25)';
    c.shadowBlur = 14;
    c.shadowOffsetY = 8;
    trace(
      [
        [0, -s],
        [s * 0.72, -s * 0.1],
        [0, s],
        [-s * 0.72, -s * 0.1],
      ],
      true,
    );
    fill(SUN);
    c.shadowColor = 'transparent';
    c.shadowBlur = c.shadowOffsetY = 0;
    poly(
      [
        [0, -s],
        [s * 0.72, -s * 0.1],
        [0, 0],
      ],
      CYAN,
      NAVY,
      2,
    );
    poly(
      [
        [0, s],
        [-s * 0.72, -s * 0.1],
        [0, 0],
      ],
      CORAL,
      NAVY,
      2,
    );
    trace(
      [
        [0, -s],
        [s * 0.72, -s * 0.1],
        [0, s],
        [-s * 0.72, -s * 0.1],
      ],
      true,
    );
    ink(NAVY, 3);
    c.restore();
  };

  // ── steps 1 to 3: the peg on the left, one metre is `u` ──
  const place = () => {
    const { A, P } = st;
    const u = min(A.w / (P ? 21 : 27), (A.h - 74) / 11);
    return { u, x: A.cx - (P ? 6.9 : 8.6) * u, ground: A.y1 - (P ? 78 : 46) };
  };
  const tipOf = (s, g) => [g.x + cos(rad(s.e)) * s.l * g.u, g.ground - sin(rad(s.e)) * s.l * g.u];
  const peg = (x, y) => {
    box(x - 6, y - 12, 12, 26, '#C98A4B', 3);
  };
  const angle = (x, y, e, r) => {
    c.beginPath();
    c.moveTo(x, y);
    c.arc(x, y, r, -rad(e), 0);
    c.closePath();
    fill('rgba(242,159,5,.28)');
    c.beginPath();
    c.arc(x, y, r, -rad(e), 0);
    ink(ORANGE, 4);
    lab(x + cos(rad(e / 2)) * (r + 34), y - sin(rad(e / 2)) * (r + 24), `${round(e)}°`, { size: 23, col: '#8A5A00' });
  };

  const flight = (s, dt) => {
    const g = place();
    beach(g.ground);
    const [x, y] = tipOf(s, g);
    const names = st.i === 2;
    zero(s.lock ? 'cheer' : 'hello', g.x - 1.9 * g.u, g.ground, 2.6 * g.u);
    if (names) line(g.x, g.ground + 5, x, g.ground + 5, GREEN, 7);
    line(x, y, x, g.ground, names ? CORAL : BLUE, names ? 7 : 5, names ? [] : [11, 8]);
    const q = min(17, 0.5 * g.u);
    trace([
      [x - q, g.ground],
      [x - q, g.ground - q],
      [x, g.ground - q],
    ]);
    ink(NAVY, 2.5);
    line(g.x, g.ground, x, y, NAVY, names ? 6 : 4);
    angle(g.x, g.ground, s.e, min(74, 2.4 * g.u));
    peg(g.x, g.ground);
    kite(x, y, max(22, 1.05 * g.u), rad(38 - s.e * 0.3));
    const h = s.l * sin(rad(s.e));
    const mx = (g.x + x) / 2;
    const my = (g.ground + y) / 2;
    const nx = sin(rad(s.e));
    const ny = cos(rad(s.e));
    if (names) {
      lab(mx - nx * 62, my - ny * 24, '\\text{hypoténuse}', { size: 21, bg: 1 });
      lab(x + 56, (y + g.ground) / 2 + 12, '\\text{opposé}', { size: 21, col: '#B53F2F', bg: 1 });
      lab(mx, g.ground + 28, '\\text{adjacent}', { size: 21, col: '#0B6E53', bg: 1 });
    } else {
      lab(mx - nx * 46, my - ny * 26, `${ft(s.l)}\\text{ m}`, { size: 25, bg: 1 });
      lab(x + 50, (y + g.ground) / 2 + 14, `${ft(h)}\\text{ m}`, { size: 25, bg: 1 });
    }
    go(s, 'glow', s.lock ? 1 : 0, 0.5, dt);
  };
  const dragKite = (label, hint, move) => (s) => {
    if (s.lock) return [];
    const g = place();
    const [x, y] = tipOf(s, g);
    return [{ id: 'kite', x, y, r: 48, by: 12, label, hint, move: (a, b) => move(s, a - g.x, g.ground - b, g.u) }];
  };
  const turn = (s, dx, dy) => {
    const was = s.e;
    s.e = clamp((atan2(dy, dx) * 180) / PI, 12, 65);
    if (floor(was / 2) !== floor(s.e / 2)) snd.tick(s.e / 65);
    return was;
  };

  // ── step 4: the string is laid on the sand, then the wind takes it ──
  const far = () => {
    const { A, P } = st;
    const u = min(A.w / (P ? 29 : 32), (A.h - 74) / 17.5);
    return { u, x: A.cx - (P ? 11.3 : 12.5) * u, ground: A.y1 - (P ? 84 : 50) };
  };
  const night = (s, dt) => {
    const { u, x, ground } = far();
    beach(ground);
    const lamp = ground - WIND.lamp * u;
    const tower = x + 17.4 * u; // 20 m of string at 37° end 16 m further: the kite touches the lamp
    line(x - u, lamp, tower, lamp, ORANGE, 3, [12, 9]);
    poly(
      [
        [tower - 1.5 * u, ground],
        [tower - 1.05 * u, lamp + 1.1 * u],
        [tower + 1.05 * u, lamp + 1.1 * u],
        [tower + 1.5 * u, ground],
      ],
      '#fff',
    );
    c.save();
    trace(
      [
        [tower - 1.5 * u, ground],
        [tower - 1.05 * u, lamp + 1.1 * u],
        [tower + 1.05 * u, lamp + 1.1 * u],
        [tower + 1.5 * u, ground],
      ],
      true,
    );
    c.clip();
    c.fillStyle = CORAL;
    for (let n = 0; n < 3; n++) c.fillRect(tower - 2 * u, ground - (2.6 + n * 4) * u, 4 * u, 1.8 * u);
    c.restore();
    box(tower - 0.9 * u, lamp - 0.9 * u, 1.8 * u, 2 * u, SUN, 4);
    poly(
      [
        [tower - 1.2 * u, lamp - 0.9 * u],
        [tower, lamp - 2.1 * u],
        [tower + 1.2 * u, lamp - 0.9 * u],
      ],
      NAVY,
    );
    lab(x + 5 * u, lamp - 22, `${WIND.lamp}\\text{ m}`, { size: 25, bg: 1 });
    const up = go(s, 'up', s.fly ? 1 : 0, 1.4, dt);
    const ease = up * up * (3 - 2 * up);
    const e = WIND.angle * ease;
    const tx = x + cos(rad(e)) * s.rope * u;
    const ty = ground - sin(rad(e)) * s.rope * u;
    zero('point', x - (st.P ? 1.8 : 2.1) * u, ground, (st.P ? 2.9 : 3.4) * u);
    if (ease > 0.2) angle(x, ground, e, 3 * u);
    line(x, ground, tx, ty - (up ? 0 : 2), NAVY, 4);
    peg(x, ground);
    kite(tx, ty - (up ? 0 : 0.6 * u), max(18, 1.05 * u), up ? rad(26 * ease) : rad(80));
    lab(x + (s.rope * u) / 2, ground + 28, `${s.rope}\\text{ m}`, { size: 27, bg: 1 });
    if (up === 1 && !st.answered) {
      const ok = s.rope === GOAL;
      if (ok) burst(tx, ty, 40);
      mark(ok, ok ? 'exact' : s.rope < GOAL ? 'low' : 'high');
    }
  };

  const seenLong = (s) => s.hi - s.lo > 5;
  const seenTurn = (s) => s.most - s.least > 24;
  return {
    start: () => ({
      e: 62,
      l: STRING,
      lock: false,
      glow: 0,
      lo: 10,
      hi: 10,
      least: 30,
      most: 30,
      rope: 8,
      fly: false,
      up: 0,
    }),
    draw: (s, dt) => (st.i === 3 ? night(s, dt) : flight(s, dt)),
    steps: [
      {
        enter: (s) => {
          s.l = STRING;
          s.e = 62;
          s.lock = false;
        },
        say: (s) => (s.lock ? 'half' : 'bring'),
        f: (s) => `\\text{fil} = ${STRING}\\text{ m} \\quad \\text{hauteur} = ${ft(STRING * sin(rad(s.e)))}\\text{ m}`,
        go: 'Et avec plus de fil ?',
        done: (s) => s.lock,
        hands: dragKite('Le cerf-volant', [50, 60], (s, dx, dy) => {
          const was = turn(s, dx, dy);
          if (abs(s.e - HALF) >= 1 && (was - HALF) * (s.e - HALF) >= 0) return;
          s.e = HALF;
          s.lock = true;
          snd.fx('place', 0.8);
          snd.win();
        }),
      },
      {
        enter: (s) => {
          s.lock = false;
          s.e = HALF;
          s.l = STRING;
          s.lo = s.hi = STRING;
        },
        say: (s) => (seenLong(s) ? 'same' : 'longer'),
        f: (s) => `\\frac{\\text{hauteur}}{\\text{fil}} = \\frac{${ft(s.l / 2)}}{${ft(s.l)}} = 0{,}5`,
        go: 'Et si l’angle change ?',
        done: seenLong,
        hands: dragKite('Le cerf-volant, au bout du fil', [70, -40], (s, dx, dy) => {
          const was = s.l;
          s.l = clamp(round((dx * cos(rad(HALF)) + dy * sin(rad(HALF))) / place().u), 4, st.P ? 16 : 18);
          if (s.l === was) return;
          s.lo = min(s.lo, s.l);
          s.hi = max(s.hi, s.l);
          snd.pop(s.l);
        }),
      },
      {
        enter: (s) => {
          s.lock = false;
          s.l = STRING;
          s.e = HALF;
          s.least = s.most = HALF;
        },
        say: (s) => (seenTurn(s) ? 'three' : 'sides'),
        f: (s) => {
          const e = round(s.e);
          const of = (name, value) =>
            `\\${name}(${e}°) ${name === 'sin' && e === HALF ? '=' : '\\approx'} ${ft(value, 2)}`;
          const [a, b, t] = [of('sin', sin(rad(e))), of('cos', cos(rad(e))), of('tan', tan(rad(e)))];
          return st.P
            ? `\\small\\begin{gathered}${a} \\;\\; ${b}\\\\${t}\\end{gathered}`
            : `${a} \\qquad ${b} \\qquad ${t}`;
        },
        go: 'À toi',
        done: seenTurn,
        hands: dragKite('Le cerf-volant', [-40, -50], (s, dx, dy) => {
          turn(s, dx, dy);
          s.least = min(s.least, s.e);
          s.most = max(s.most, s.e);
        }),
      },
      {
        enter: (s) => {
          s.rope = 8;
          s.fly = false;
          s.up = 0;
        },
        say: () => 'lamp',
        f: (s) =>
          st.answered?.ok
            ? `\\text{fil} = \\frac{${WIND.lamp}}{0{,}6} = ${GOAL}\\text{ m}`
            : `\\sin(${WIND.angle}°) \\approx 0{,}6 \\qquad \\text{fil} = ${s.rope}\\text{ m}`,
        check: 'Lâcher le cerf-volant',
        run: (s) => {
          s.up = 0;
          s.fly = true;
        },
        hands: (s) => {
          if (st.answered?.ok) return [];
          const { u, x, ground } = far();
          if (s.fly && !st.answered) return [];
          const a = s.fly ? rad(WIND.angle) : 0;
          return [
            {
              id: 'rope',
              x: x + cos(a) * s.rope * u,
              y: ground - sin(a) * s.rope * u,
              r: 44,
              by: u,
              label: 'Le bout du fil',
              hint: [90, 0],
              move: (px, py) => {
                const length = s.fly ? hypot(px - x, ground - py) : px - x;
                const n = clamp(round(length / u), 4, 25);
                if (n === s.rope) return;
                s.rope = n;
                s.up = 0;
                s.fly = false;
                clear();
                snd.pop(n);
              },
            },
          ];
        },
      },
    ],
  };
}
