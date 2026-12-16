/**
 * A PIECE OF LAND SEEN FROM THE SKY. Pull its fence by 3 m, then by 2 m: four parcels, (x + 3)(x + 2) developed. Then a
 * square with a pond in its corner: cut the strip, lay it on top, and a² − b² is the rectangle (a − b)(a + b). Last, dig
 * the pond that leaves 84 m². Areas are the real ones: nothing is drawn out of scale.
 */
import { NAVY, pencil } from '../pencil';

const { PI, round, max, min, hypot } = Math;
const GRASS = '#BFE6B0';
const BLUE = '#5B6BE8';
const WATER = '#8BE9F7';
const PARCEL = ['#C9D2FF', '#FFE08F', '#FFC9B3', '#A7EBC9'];
const X = 5.4; // what « x » looks like: never a number that could be read
const BIG = 5.2; // a
const POND = 1.9; // b
const SIDE = 10;
const LEFT = 84;

export function landScene({ st, c, snd, calm, clamp, lab, go, burst, mark, clear }) {
  const { trace, ink, line, disc, lift, zero } = pencil(c);

  const ground = () => {
    const { W, H } = st;
    c.fillStyle = '#E4F5DC';
    c.fillRect(0, 0, W, H);
    c.fillStyle = 'rgba(255,255,255,.35)';
    for (let x = 0; x < W; x += 120) c.fillRect(x, 0, 60, H);
    const tree = (x, y, r) => {
      disc(x + 5, y + 8, r, 'rgba(11,27,63,.14)');
      disc(x, y, r, '#8FCB8A', NAVY, 3);
      disc(x - r * 0.25, y - r * 0.25, r * 0.45, '#A9DCA0');
    };
    if (st.P) return;
    for (const [x, y, r] of [
      [0.05, 0.3, 40],
      [0.11, 0.52, 30],
      [0.95, 0.36, 44],
      [0.9, 0.6, 32],
      [0.17, 0.24, 24],
      [0.84, 0.26, 26],
    ])
      tree(W * x, H * y, r);
  };
  const rows = (x, y, w, h, color, gap = 16) => {
    c.save();
    c.beginPath();
    c.rect(x, y, w, h);
    c.clip();
    c.fillStyle = color;
    for (let py = y + gap / 2; py < y + h; py += gap)
      for (let px = x + gap / 2; px < x + w; px += gap) {
        c.beginPath();
        c.arc(px, py, 2.6, 0, 7);
        c.fill();
      }
    c.restore();
  };
  const parcel = (x, y, w, h, color) => {
    if (w < 1 || h < 1) return;
    c.fillStyle = color;
    c.fillRect(x, y, w, h);
    rows(x, y, w, h, 'rgba(11,42,111,.13)');
    c.strokeStyle = NAVY;
    c.lineWidth = 3;
    c.strokeRect(x, y, w, h);
  };
  const fence = (points) => {
    trace(points, true);
    ink('#fff', 11);
    trace(points, true);
    ink(NAVY, 4);
    for (let i = 0; i < points.length; i++) {
      const [x1, y1] = points[i];
      const [x2, y2] = points[(i + 1) % points.length];
      const n = max(1, round(hypot(x2 - x1, y2 - y1) / 34));
      for (let k = 0; k < n; k++) {
        const x = x1 + ((x2 - x1) * k) / n;
        const y = y1 + ((y2 - y1) * k) / n;
        c.fillStyle = '#fff';
        c.fillRect(x - 4, y - 4, 8, 8);
        c.strokeStyle = NAVY;
        c.lineWidth = 2;
        c.strokeRect(x - 4, y - 4, 8, 8);
      }
    }
  };
  const pond = (x, y, w, h) => {
    c.fillStyle = WATER;
    c.fillRect(x, y, w, h);
    c.strokeStyle = NAVY;
    c.lineWidth = 3;
    c.strokeRect(x, y, w, h);
    const t = calm ? 0 : st.clock;
    for (let n = 0; n < 2; n++) {
      const r = ((t * 14 + n * 24) % 48) * min(1, w / 110);
      c.beginPath();
      c.arc(x + w / 2, y + h / 2, r, 0, 7);
      c.strokeStyle = `rgba(255,255,255,${0.9 - r / 60})`;
      c.lineWidth = 3;
      c.stroke();
    }
  };
  const size = (x1, y1, x2, y2, tex, out) => {
    line(x1, y1, x2, y2, BLUE, 4);
    const up = x1 === x2;
    for (const [x, y] of [
      [x1, y1],
      [x2, y2],
    ])
      line(x - (up ? 7 : 0), y - (up ? 0 : 7), x + (up ? 7 : 0), y + (up ? 0 : 7), BLUE, 4);
    lab((x1 + x2) / 2 + (up ? out : 0), (y1 + y2) / 2 + (up ? 0 : out), tex, { size: 26, bg: 1 });
  };

  // ── the land that grows ──
  const grown = () => {
    const { A, P } = st;
    const u = min((A.h - (P ? 120 : 66)) / (X + 2), (A.w - (P ? 90 : 360)) / (X + 3));
    return { u, x: A.cx - ((X + 3) * u) / 2 + (P ? 22 : 0), y: A.y0 + (P ? 46 : 44) };
  };
  const grow = (s) => {
    const { u, x, y } = grown();
    ground();
    const a = X * u;
    const r = s.right * u;
    const b = s.down * u;
    c.save();
    c.setLineDash([10, 9]);
    c.strokeStyle = 'rgba(11,42,111,.4)';
    c.lineWidth = 3;
    c.strokeRect(x, y, (X + 3) * u, (X + (st.i ? 2 : 0)) * u);
    c.restore();
    parcel(x, y, a, a, PARCEL[0]);
    parcel(x + a, y, r, a, PARCEL[1]);
    parcel(x, y + a, a, b, PARCEL[2]);
    parcel(x + a, y + a, r, b, PARCEL[3]);
    fence([
      [x, y],
      [x + a + r, y],
      [x + a + r, y + a + b],
      [x, y + a + b],
    ]);
    if (!st.P) zero(s.down === 2 ? 'cheer' : 'point', x - 130, y + a, 150);
    size(x, y - 18, x + a, y - 18, 'x', -4);
    size(x - 20, y, x - 20, y + a, 'x', -4);
    if (s.right > 0.4) size(x + a, y - 18, x + a + r, y - 18, `${round(s.right)}`, -4);
    if (s.down > 0.4) size(x - 20, y + a, x - 20, y + a + b, `${round(s.down)}`, -4);
    lab(x + a / 2, y + a / 2, 'x^2', { size: 40 });
    if (s.right === 3) lab(x + a + r / 2, y + a / 2, '3x', { size: 34 });
    if (s.down === 2) {
      lab(x + a / 2, y + a + b / 2, '2x', { size: 34 });
      lab(x + a + r / 2, y + a + b / 2, '6', { size: 34 });
    }
  };
  const pull = (key, to, where, hint, label) => (s) => {
    if (s[key] === to) return [];
    const { u, x, y } = grown();
    const [hx, hy] = where(x, y, u, s);
    return [
      {
        id: key,
        dot: 1,
        x: hx,
        y: hy,
        r: 44,
        by: u,
        label,
        hint,
        move: (px, py) => {
          const was = round(s[key]);
          s[key] = clamp((key === 'right' ? px - x : py - y) / u - X, 0, to);
          if (round(s[key]) !== was) snd.pop(round(s[key]));
          if (s[key] < to - 0.12) return;
          s[key] = to;
          snd.fx('place', 0.8);
          snd.win();
        },
      },
    ];
  };

  // ── the square with a pond: the strip goes on top ──
  const cut = () => {
    const { A, P } = st;
    const u = min((A.h - (P ? 110 : 58)) / (BIG + POND), (A.w - 130) / (P ? BIG + 0.6 : BIG + 5));
    return { u, x: A.cx - (BIG * u) / 2, y: A.y0 + (P ? 40 : 26) + POND * u };
  };
  const strip = (s, { u, x, y }) => {
    const from = [x + (BIG - POND / 2) * u, y + (BIG + POND) * 0.5 * u];
    const to = [x + ((BIG - POND) / 2) * u, y - (POND / 2) * u];
    return { from, to, at: s.put ? to : [from[0] + s.dx, from[1] + s.dy] };
  };
  const factor = (s, dt) => {
    const g = cut();
    const { u, x, y } = g;
    ground();
    const a = BIG * u;
    const b = POND * u;
    const { at } = strip(s, g);
    const turn = go(s, 'turn', s.put ? 1 : s.near, 0.28, dt);
    if (!s.put) {
      c.fillStyle = 'rgba(91,107,232,.1)';
      c.fillRect(x, y - b, a - b, b);
      c.save();
      c.setLineDash([10, 9]);
      c.strokeStyle = BLUE;
      c.lineWidth = 3;
      c.strokeRect(x, y - b, a - b, b);
      c.restore();
    }
    const gone = go(s, 'dry', s.put ? 1 : 0, 0.6, dt);
    c.globalAlpha = 1 - gone;
    pond(x + a - b, y, b, b);
    c.globalAlpha = 1;
    parcel(x, y, a - b, a, PARCEL[0]);
    const [cx, cy] = at;
    c.save();
    c.translate(cx, cy);
    c.rotate((-PI / 2) * turn);
    if (!s.put) lift(true);
    c.fillStyle = PARCEL[1];
    c.fillRect(-b / 2, -(a - b) / 2, b, a - b);
    lift(false);
    parcel(-b / 2, -(a - b) / 2, b, a - b, PARCEL[1]);
    c.restore();
    if (!st.P) zero(s.put ? 'cheer' : 'point', x - 190, y + a, 150);
    if (s.put) {
      fence([
        [x, y - b],
        [x + a - b, y - b],
        [x + a - b, y + a],
        [x, y + a],
      ]);
      size(x - 20, y - b, x - 20, y + a, 'a + b', st.P ? 2 : -30);
      size(x, y + a + 18, x + a - b, y + a + 18, 'a - b', 4);
      return;
    }
    size(x - 20, y, x - 20, y + a, 'a', -4);
    size(x, y + a + 18, x + a, y + a + 18, 'a', 4);
    size(x + a + 18, y, x + a + 18, y + b, 'b', 8);
    lab(x + a - b / 2, y + b / 2, 'b^2', { size: 28 });
  };

  // ── the pond to dig ──
  const yard = () => {
    const { A, P } = st;
    const u = min((A.h - (P ? 110 : 66)) / SIDE, (A.w - 130) / SIDE);
    return { u, x: A.cx - (SIDE * u) / 2, y: A.y0 + (P ? 46 : 40) };
  };
  const dig = (s, dt) => {
    const { u, x, y } = yard();
    ground();
    const w = SIDE * u;
    const b = s.b * u;
    parcel(x, y, w, w, GRASS);
    c.strokeStyle = 'rgba(11,42,111,.16)';
    c.lineWidth = 2;
    for (let n = 1; n < SIDE; n++) {
      c.beginPath();
      c.moveTo(x + n * u, y);
      c.lineTo(x + n * u, y + w);
      c.moveTo(x, y + n * u);
      c.lineTo(x + w, y + n * u);
      c.stroke();
    }
    pond(x + w - b, y, b, b);
    fence([
      [x, y],
      [x + w, y],
      [x + w, y + w],
      [x, y + w],
    ]);
    if (!st.P) zero('think', x - 130, y + w, 150);
    size(x - 20, y, x - 20, y + w, `${SIDE}\\text{ m}`, st.P ? 6 : -22);
    size(x + w - b, y - 18, x + w, y - 18, `${s.b}\\text{ m}`, -4);
    if (s.asked && go(s, 'sum', 1, 0.7, dt) === 1 && !st.answered) {
      const left = SIDE * SIDE - s.b * s.b;
      if (left === LEFT) burst(x + w / 2, y + w / 2, 40);
      mark(left === LEFT, left === LEFT ? 'exact' : left < LEFT ? 'less' : 'more');
    }
    if (st.answered) lab(x + w * 0.34, y + w * 0.6, `${SIDE * SIDE - s.b * s.b}\\text{ m}^2`, { size: 34, bg: 1 });
  };

  return {
    start: () => ({
      right: 0,
      down: 0,
      dx: 0,
      dy: 0,
      near: 0,
      turn: 0,
      put: false,
      dry: 0,
      b: 7,
      asked: false,
      sum: 0,
    }),
    draw: (s, dt) => (st.i < 2 ? grow(s) : st.i === 2 ? factor(s, dt) : dig(s, dt)),
    steps: [
      {
        enter: (s) => {
          s.right = s.down = 0;
        },
        say: (s) => (s.right === 3 ? 'band' : 'right'),
        f: (s) => (s.right === 3 ? 'x(x + 3) = x^2 + 3x' : 'x \\times x = x^2'),
        go: 'Et vers le bas ?',
        done: (s) => s.right === 3,
        hands: pull(
          'right',
          3,
          (x, y, u, s) => [x + (X + s.right) * u, y + (X * u) / 2],
          [80, 0],
          'La clôture de droite',
        ),
      },
      {
        enter: (s) => {
          s.right = 3;
          s.down = 0;
        },
        say: (s) => (s.down === 2 ? 'four' : 'down'),
        f: (s) =>
          s.down === 2 ? `(x + 3)(x + 2) = ${st.P ? '' : 'x^2 + 3x + 2x + 6 = '}x^2 + 5x + 6` : '(x + 3)(x + {?})',
        go: 'Et dans l’autre sens ?',
        done: (s) => s.down === 2,
        hands: pull('down', 2, (x, y, u, s) => [x + (X * u) / 2, y + (X + s.down) * u], [0, 70], 'La clôture du bas'),
      },
      {
        enter: (s) => {
          s.dx = s.dy = s.near = s.turn = s.dry = 0;
          s.put = false;
        },
        say: (s) => (s.put ? 'rectangle' : 'pond'),
        f: (s) => (s.put ? 'a^2 - b^2 = (a - b)(a + b)' : '\\text{terrain} = a^2 - b^2'),
        go: 'À toi',
        done: (s) => s.put,
        hands: (s) => {
          if (s.put) return [];
          const g = cut();
          const { from, to, at } = strip(s, g);
          return [
            {
              id: 'strip',
              x: at[0],
              y: at[1],
              r: max(46, (POND * g.u) / 2),
              by: 26,
              label: 'La bande de terrain à droite du bassin',
              hint: [to[0] - from[0], to[1] - from[1]],
              grab: () => snd.fx('snip', 0.7),
              move: (px, py) => {
                const { A } = st;
                const cx = clamp(px, A.x0 + 40, A.x1 - 40);
                const cy = clamp(py, A.y0 + 20, A.y1 - 20);
                s.dx = cx - from[0];
                s.dy = cy - from[1];
                const d = hypot(cx - to[0], cy - to[1]);
                s.near = d < 2.2 * g.u ? 1 : 0;
                if (d > 0.6 * g.u) return;
                s.put = true;
                snd.fx('place', 0.9);
                snd.win();
                burst(to[0], to[1], 40);
              },
            },
          ];
        },
      },
      {
        enter: (s) => {
          s.b = 7;
          s.asked = false;
          s.sum = 0;
        },
        say: () => 'dig',
        f: (s) =>
          st.answered?.ok
            ? `10^2 - 4^2 = ${st.P ? '' : '(10 - 4)(10 + 4) = '}6 \\times 14 = 84`
            : `10^2 - ${s.b}^2 = {?}`,
        check: 'Mesurer le terrain',
        run: (s) => {
          s.sum = 0;
          s.asked = true;
        },
        hands: (s) => {
          if (st.answered?.ok) return [];
          const { u, x, y } = yard();
          return [
            {
              id: 'pond',
              dot: 1,
              x: x + (SIDE - s.b) * u,
              y: y + s.b * u,
              r: 42,
              by: 2 * u, // one arrow moves one of the two sides: 1 m of pond
              label: 'Le coin du bassin',
              hint: [50, -50],
              move: (px, py) => {
                const n = clamp(round((x + SIDE * u - px + (py - y)) / (2 * u)), 1, 9);
                if (n === s.b) return;
                s.b = n;
                s.asked = false;
                s.sum = 0;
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
