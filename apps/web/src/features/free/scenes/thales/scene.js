/**
 * THALÈS, WITH THE SUN. Zéro (2 m) stands by a pyramid (10 m): drag the sun until his shadow is as long as he is, lay the
 * pyramid's height down on its own shadow, watch the two fractions stay equal, then build a lighthouse whose shadow ends
 * on a flag. Everything is at one scale: 1 m is the same length for Zéro, the pyramid and the shadows. Played by
 * features/site/pythagore/engine.js.
 */
import { NAVY, pencil } from '../pencil';

const { PI, sin, cos, tan, atan2, floor, round, max, min, abs } = Math;
const BLUE = '#5B6BE8';
const SUN = '#FFD25E';
const ORANGE = '#F29F05';
const CORAL = '#F0705F';
const GREEN = '#12A57C';
const SAND = '#E3B878';
const SHADE = 'rgba(46,42,120,.42)';

const ZERO = 2;
const PYRAMID = 10;
const FLAG = { shadow: 18, mine: 3 }; // the lighthouse: 18 m of shadow when Zéro's is 3 m
const GOAL = (FLAG.shadow / FLAG.mine) * ZERO;

const rad = (d) => (d * PI) / 180;
const cot = (e) => 1 / tan(rad(e));
const smooth = (t) => {
  const u = max(0, min(1, t));
  return u * u * (3 - 2 * u);
};

export function thalesScene({ st, c, snd, calm, clamp, ft, lab, go, burst, mark, clear }) {
  const { trace, fill, line, poly, disc, box, fade, lift, zero } = pencil(c);

  // ── the land ──
  const land = (ground, evening) => {
    const { W, H } = st;
    c.fillStyle = fade(evening > 0.5 ? '#E4E2FF' : '#DDF3FF', '#FFF1E3', 0, H);
    c.fillRect(0, 0, W, H);
    c.save();
    c.globalAlpha = 0.6;
    c.beginPath();
    c.moveTo(0, ground);
    c.bezierCurveTo(W * 0.2, ground - 90, W * 0.34, ground - 20, W * 0.5, ground - 46);
    c.bezierCurveTo(W * 0.7, ground - 100, W * 0.82, ground - 8, W, ground - 60);
    c.lineTo(W, ground);
    fill('#FFE2BC');
    c.restore();
    c.fillStyle = fade('#FFE9C9', '#FFF6EA', ground, H);
    c.fillRect(0, ground, W, H - ground);
    line(0, ground, W, ground, SAND, 3);
  };
  const sun = (x, y, r) => {
    const glow = c.createRadialGradient(x, y, r * 0.6, x, y, r * 3.2);
    glow.addColorStop(0, 'rgba(255,210,94,.75)');
    glow.addColorStop(1, 'rgba(255,210,94,0)');
    disc(x, y, r * 3.2, glow);
    for (let n = 0; n < 12; n++) {
      const a = (calm ? 0 : st.clock * 0.25) + (n * PI) / 6;
      line(x + cos(a) * r * 1.3, y + sin(a) * r * 1.3, x + cos(a) * r * 1.6, y + sin(a) * r * 1.6, ORANGE, 4);
    }
    disc(x, y, r, SUN, NAVY, 4);
  };
  const shadow = (x, y, length, width) => {
    trace(
      [
        [x, y],
        [x + length, y + 4],
        [x, y + width],
      ],
      true,
    );
    fill(SHADE);
  };
  const pyramid = (x, y, h) => {
    const half = 0.5 * h;
    const edge = [x + 0.13 * h, y];
    lift(true);
    poly([[x, y - h], [x - half, y], edge], '#FFE08F');
    lift(false);
    poly([[x, y - h], edge, [x + half, y]], '#E9AE4E');
    c.save();
    trace([[x, y - h], [x - half, y], edge, [x + half, y]], true);
    c.clip();
    for (let n = 1; n < 12; n++) line(x - half, y - (h * n) / 12, x + half, y - (h * n) / 12, 'rgba(11,42,111,.16)', 2);
    c.restore();
  };

  // ── the pyramid, steps 1 to 3 ──
  const place = () => {
    const { A, P } = st;
    const h = min(A.w / 2.75, (A.h - 60) / 1.66); // the pyramid, 10 m
    const ground = A.y1 - max(P ? 84 : 34, h * 0.12); // on a phone Zéro's words take one more line on the way
    const x = A.cx - 0.3 * h;
    return { h, z: (h * ZERO) / PYRAMID, ground, x, zx: x - 0.87 * h, reach: 0.62 * h };
  };
  const sunAt = (s, g) => [g.x - cos(rad(s.e)) * g.reach, g.ground - g.h - sin(rad(s.e)) * g.reach];

  /** Zéro seen close: his shadow, and his height laid down beside it. */
  const lens = (s, g, sunY) => {
    const { A, P } = st;
    const r = P ? clamp((sunY - A.y0) * 0.5 + 60, 112, 128) : min(150, A.h * 0.28);
    const x = P ? A.x1 - r - 4 : min(A.x1 - r - 6, g.x + g.h * 1.25);
    const y = A.y0 + r + (P ? 4 : 10);
    const l = cot(s.e);
    const q = r * 0.88;
    const fx = x - r * 0.4;
    const fy = y + r * 0.5;
    line(g.zx + g.z * 0.45, g.ground - g.z * 0.9, x - r * 0.9, y + r * 0.42, 'rgba(11,42,111,.18)', 3);
    disc(g.zx + g.z * 0.2, g.ground - g.z * 0.45, g.z * 0.95, null, 'rgba(11,42,111,.3)', 3);
    lift(true);
    disc(x, y, r, '#fff', NAVY, 5);
    lift(false);
    c.save();
    c.beginPath();
    c.arc(x, y, r - 3, 0, 7);
    c.clip();
    c.fillStyle = '#EAF6FF';
    c.fillRect(x - r, y - r, 2 * r, 2 * r);
    c.fillStyle = '#FFE9C9';
    c.fillRect(x - r, fy, 2 * r, r);
    line(x - r, fy, x + r, fy, SAND, 3);
    shadow(fx, fy, l * q, 18);
    zero('hello', fx - q * 0.36, fy, q);
    line(fx - q * 0.6, fy - q * (1 + 0.6 / l), fx + l * q, fy + 2, ORANGE, 3, [9, 7]);
    const a = (PI / 2) * (1 - smooth(s.fall));
    line(fx, fy, fx + cos(a) * q, fy - sin(a) * q, s.lock ? GREEN : BLUE, 7);
    c.restore();
    lab(fx + (l * q) / 2, fy + 28, `${ft(ZERO * l)}\\text{ m}`, { size: 22 });
    if (!s.fall && l > 0.72) lab(fx + 27, fy - q * 0.2, `${ZERO}\\text{ m}`, { size: 20 });
  };

  const desert = (s, dt) => {
    const g = place();
    const { h, z, ground, x, zx } = g;
    const l = cot(s.e);
    const [sx, sy] = sunAt(s, g);
    land(ground, smooth((60 - s.e) / 25));
    if (s.lock) go(s, 'fall', 1, 0.9, dt);
    if (s.fall === 1 && !s.rang) {
      s.rang = true;
      snd.win();
    }
    sun(sx, sy, max(20, h * 0.085));
    shadow(x, ground, l * h, 18);
    shadow(zx, ground, l * z, 8);
    line(sx, sy, x + l * h, ground + 2, ORANGE, 3, [12, 9]);
    pyramid(x, ground, h);
    zero('hello', zx, ground, z);
    if (st.i > 0) {
      const a = rad(s.pole);
      if (s.pole > 0) line(x, ground, x, ground - h, 'rgba(91,107,232,.4)', 4, [8, 8]);
      line(x, ground, x + cos(a) * h, ground - sin(a) * h, BLUE, 9);
      disc(x, ground, 7, '#fff', NAVY, 3);
      if (s.pole === 0 && st.i === 1) lab(x + h * 0.78, ground - 26, `${PYRAMID}\\text{ m}`, { size: 30, bg: 1 });
    }
    lens(s, g, sy);
    if (st.i === 2) {
      lab(x + l * h * 0.72, ground + 30, `${ft(PYRAMID * l)}\\text{ m}`, { size: 25, bg: 1 });
      lab(x - 38, ground - h * 0.42, `${PYRAMID}\\text{ m}`, { size: 25, bg: 1 });
    }
  };
  const dragSun = (hint, moved) => (s) => {
    if (s.lock) return [];
    const g = place();
    const [x, y] = sunAt(s, g);
    return [
      {
        id: 'sun',
        x,
        y,
        r: 46,
        by: 9,
        label: 'Le soleil',
        hint,
        move: (a, b) => {
          const was = s.e;
          s.e = clamp((atan2(g.ground - g.h - b, g.x - a) * 180) / PI, 32, 60);
          if (floor(was) !== floor(s.e)) snd.tick((60 - s.e) / 28);
          moved(s, was);
        },
      },
    ];
  };

  // ── the lighthouse, step 4 ──
  const tower = () => {
    const { A } = st;
    const u = min(A.w / 25.6, (A.h - 60) / 16.5); // one metre
    const left = A.cx - 12.7 * u;
    return { u, ground: A.y1 - (st.P ? 84 : 44), zx: left + 1.3 * u, x: left + 6.6 * u };
  };
  const coast = (s, dt) => {
    const { u, ground, zx, x } = tower();
    const top = ground - s.th * u;
    const flag = x + FLAG.shadow * u;
    land(ground, 1);
    const on = go(s, 'ray', s.lit ? 1 : 0, 0.8, dt);
    for (let n = 0; n < s.th; n++) box(x - 0.9 * u, ground - (n + 1) * u, 1.8 * u, u, n % 2 ? '#fff' : CORAL);
    poly(
      [
        [x - 1.2 * u, top],
        [x, top - 0.02 * u],
        [x + 1.2 * u, top],
      ],
      NAVY,
    );
    box(x - 0.4 * u, ground - 1.3 * u, 0.8 * u, 1.3 * u, NAVY, 4);
    shadow(zx, ground, FLAG.mine * u, 0.3 * u);
    zero('point', zx, ground, ZERO * u);
    line(zx, ground - ZERO * u, zx + FLAG.mine * u, ground, ORANGE, 3, [8, 6]);
    line(flag, ground, flag, ground - 2.2 * u, NAVY, 4);
    poly(
      [
        [flag, ground - 2.2 * u],
        [flag - 1.5 * u, ground - 1.7 * u],
        [flag, ground - 1.2 * u],
      ],
      GREEN,
      NAVY,
      2.5,
    );
    if (on) {
      const e = ((FLAG.mine * s.th) / ZERO) * u * smooth(on);
      shadow(x, ground, e, 0.5 * u);
      line(x, top, x + e, ground - s.th * u * (1 - smooth(on)), ORANGE, 4, [11, 8]);
      if (on === 1 && !st.answered) {
        if (s.th === GOAL) burst(flag, ground - 60, 40);
        mark(s.th === GOAL, s.th === GOAL ? 'exact' : s.th < GOAL ? 'short' : 'long');
      }
    }
    lab(zx + (st.P ? 4 : 0), ground - 2 * u - 18, `${ZERO}\\text{ m}`, { size: 22 });
    lab(zx + 1.6 * u, ground + 24, `${FLAG.mine}\\text{ m}`, { size: 23 });
    line(x, ground + 12, flag, ground + 12, BLUE, 4);
    lab(x + 9 * u, ground + 30, `${FLAG.shadow}\\text{ m}`, { size: 23 });
    lab(x + 3.4 * u, top + 6, `${s.th}\\text{ m}`, { size: 28, bg: 1 });
  };

  // from 45° the sun goes down to 32° or up to 60°: one way alone must be enough
  const seen = (s) => s.hi - s.lo > 9;
  return {
    start: () => ({ e: 59, fall: 0, pole: 90, lock: false, rang: false, lo: 45, hi: 45, th: 5, ray: 0, lit: false }),
    draw: (s, dt) => (st.i === 3 ? coast(s, dt) : desert(s, dt)),
    steps: [
      {
        say: (s) => (s.lock ? 'same' : 'sun'),
        f: (s) =>
          `\\text{Zéro} = ${ZERO}\\text{ m} ${st.P ? '\\quad' : '\\qquad'} \\text{ombre} = ${ft(ZERO * cot(s.e))}\\text{ m}`,
        go: 'Et la pyramide ?',
        done: (s) => s.fall === 1,
        hands: dragSun([-60, 50], (s, was) => {
          if (abs(s.e - 45) >= 0.9 && (was - 45) * (s.e - 45) >= 0) return;
          s.e = 45;
          s.lock = true;
          snd.fx('place', 0.8);
        }),
      },
      {
        enter: (s) => {
          s.e = 45;
          s.pole = 90;
        },
        say: (s) => (s.pole ? 'lay' : 'measured'),
        f: (s) => (s.pole ? '\\text{hauteur} = {?}' : `\\text{hauteur} = \\text{ombre} = ${PYRAMID}\\text{ m}`),
        go: 'Et à une autre heure ?',
        done: (s) => s.pole === 0,
        hands: (s) => {
          if (!s.pole) return [];
          const g = place();
          const a = rad(s.pole);
          return [
            {
              id: 'pole',
              dot: 1,
              x: g.x + cos(a) * g.h,
              y: g.ground - sin(a) * g.h,
              r: 40,
              by: 26,
              label: 'Le haut de la hauteur',
              hint: [90, 24],
              move: (x, y) => {
                s.pole = clamp((atan2(max(0, g.ground - y), x - g.x) * 180) / PI, 0, 90);
                if (s.pole >= 5) return;
                s.pole = 0;
                snd.fx('hit', 0.8);
                snd.win();
                burst(g.x + g.h, g.ground - 10, 40);
              },
            },
          ];
        },
      },
      {
        enter: (s) => {
          s.lock = false;
          s.fall = 0;
          s.lo = s.hi = 45;
          s.pole = 90;
        },
        say: (s) => (seen(s) ? 'rule' : 'fractions'),
        f: (s) =>
          `\\frac{${ft(ZERO * cot(s.e))}}{${ZERO}} = \\frac{${ft(PYRAMID * cot(s.e))}}{${PYRAMID}} \\approx ${ft(cot(s.e), 2)}`,
        go: 'À toi',
        done: seen,
        hands: dragSun([-40, 60], (s) => {
          s.lo = min(s.lo, s.e);
          s.hi = max(s.hi, s.e);
        }),
      },
      {
        enter: (s) => {
          s.th = 5;
          s.ray = 0;
          s.lit = false;
        },
        say: () => 'lighthouse',
        f: (s) =>
          st.answered?.ok
            ? `\\frac{${FLAG.shadow}}{${FLAG.mine}} = ${FLAG.shadow / FLAG.mine} \\qquad ${ZERO} \\times ${FLAG.shadow / FLAG.mine} = ${GOAL}\\text{ m}`
            : `\\text{phare} = ${s.th}\\text{ m}`,
        check: 'Allumer le soleil',
        run: (s) => {
          s.ray = 0;
          s.lit = true;
        },
        hands: (s) => {
          if (st.answered?.ok) return [];
          const { u, ground, x } = tower();
          return [
            {
              id: 'top',
              dot: 1,
              x,
              y: ground - s.th * u,
              r: 44,
              by: u,
              label: 'Le haut du phare',
              hint: [0, -80],
              move: (_, y) => {
                const n = clamp(round((ground - y) / u), 2, 16);
                if (n === s.th) return;
                s.th = n;
                s.ray = 0;
                s.lit = false;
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
