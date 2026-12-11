/**
 * « Les rails de Zéro » — THE DRAWING (canvas 2D, drawn in code: no image file).
 *
 * A camera behind Zéro looks down the rails: every point (x, y, z) of the world is projected by a plain pinhole
 * (`project`), and every object is a few flat faces, painted from the farthest to the nearest. The look is the hub's
 * (art/palette.js, STUDENT_HUB.md): a PALE city at golden hour — lavender-peach sky, a low pale sun, pale buildings —
 * shapes outlined in the brand blue, dark ink for text and for Zéro's own outline. The haze of the distance blends
 * every colour toward the horizon's peach.
 *
 * Zéro is drawn from BEHIND, as a body: a run cycle (legs that kick up their soles, arms that swing, a bob), a lean into
 * each lane change, a tucked jump, a roll into a ball, a stumble, a fall — never a sliding sticker.
 */
import { C, FONT } from '../art/palette';
import { drawMath, mathHeight, measureMath } from '../sniper/mathDraw';
import { BARRIER, DRAW_FAR, GATE, SPEED, TRAIN, laneX } from './constants';
import { CAMERA_BACK, groundAt, isFlying, laneOf } from './sim';

const INK = C.ink;
const BLUE = C.line;
const HAZE = '#fbe6dc';
const NEAR = 0.7;

// ── colours ─────────────────────────────────────────────────────────────────

const hexRgb = (hex) => {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
const HAZE_RGB = hexRgb(HAZE);
const mixCache = new Map();
/** `hex` blended toward the haze by k (0…1), quantised so the strings are cached. */
function fog(hex, k) {
  const q = Math.max(0, Math.min(16, Math.round(k * 16)));
  const key = `${hex}${q}`;
  let s = mixCache.get(key);
  if (!s) {
    const [r, g, b] = hexRgb(hex);
    const t = q / 16;
    s = `rgb(${Math.round(r + (HAZE_RGB[0] - r) * t)},${Math.round(g + (HAZE_RGB[1] - g) * t)},${Math.round(b + (HAZE_RGB[2] - b) * t)})`;
    mixCache.set(key, s);
  }
  return s;
}
const fogOf = (dz) => Math.min(0.92, Math.max(0, (dz - 26) / (DRAW_FAR - 20)) ** 1.15);

/** A little hash: the same street every run. */
const hash = (i, k) => {
  const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return s - Math.floor(s);
};

const TRAIN_LOOKS = [
  { stripe: BLUE, nose: '#cfdcff' },
  { stripe: C.turq, nose: '#cdeeee' },
  { stripe: C.plum, nose: '#e6e3fd' },
  { stripe: '#e8893a', nose: '#ffe3cc' },
  { stripe: C.coral, nose: '#fde4ee' }, // the train that comes at him
];
const BUILDINGS = ['#fde6d6', '#e9e5fb', '#dff3ec', '#fff1c9', '#f6e3ef', '#e3ecff'];

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  const view = { w: 1, h: 1, dpr: 1, f: 1, cx: 0, hor: 0, camX: 0, camY: 3, camZ: 0, shake: 0, kick: 0 };
  let sky = null;
  let skyline = null;
  const parts = [];

  // ── the camera ────────────────────────────────────────────────────────────
  /** World → screen: { x, y, s (pixels per metre), dz } or null behind the near plane. */
  const project = (x, y, z) => {
    const dz = z - view.camZ;
    if (dz < NEAR) return null;
    const s = view.f / dz;
    return { x: view.cx + (x - view.camX) * s, y: view.hor - (y - view.camY) * s, s, dz };
  };
  const P = (x, y, z) => {
    const dz = Math.max(NEAR, z - view.camZ);
    const s = view.f / dz;
    return [view.cx + (x - view.camX) * s, view.hor - (y - view.camY) * s];
  };

  function quad(a, b, c, d, fill, stroke, lw) {
    ctx.beginPath();
    ctx.moveTo(a[0], a[1]);
    ctx.lineTo(b[0], b[1]);
    ctx.lineTo(c[0], c[1]);
    ctx.lineTo(d[0], d[1]);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = lw;
      ctx.stroke();
    }
  }
  const lwAt = (dz, k = 0.045) => Math.max(0.6, Math.min(3.2, (view.f / dz) * k));

  /**
   * A box (x0…x1, y0…y1, z0…z1) — its faces that the camera sees: the side toward the camera, the top if the camera
   * is above it, the front. `colors`: { front, side, top }; `deco(face, pts)` draws on a face.
   */
  function box(x0, x1, y0, y1, z0, z1, colors, k, lw, front = true) {
    const zn = Math.max(z0, view.camZ + NEAR);
    if (z1 <= zn) return;
    const stroke = fog(BLUE, k);
    if (view.camX > x1) quad(P(x1, y0, zn), P(x1, y1, zn), P(x1, y1, z1), P(x1, y0, z1), fog(colors.side, k), stroke, lw);
    if (view.camX < x0) quad(P(x0, y0, zn), P(x0, y1, zn), P(x0, y1, z1), P(x0, y0, z1), fog(colors.side, k), stroke, lw);
    if (view.camY > y1) quad(P(x0, y1, zn), P(x1, y1, zn), P(x1, y1, z1), P(x0, y1, z1), fog(colors.top, k), stroke, lw);
    if (front && zn === z0) quad(P(x0, y0, z0), P(x1, y0, z0), P(x1, y1, z0), P(x0, y1, z0), fog(colors.front, k), stroke, lw);
  }

  // ── the background, cached at each size ─────────────────────────────────────
  function buildSky() {
    const { w, h, hor } = view;
    sky = document.createElement('canvas');
    sky.width = w;
    sky.height = Math.ceil(hor + 4);
    const g = sky.getContext('2d');
    const grad = g.createLinearGradient(0, 0, 0, hor);
    grad.addColorStop(0, '#cdd7ff');
    grad.addColorStop(0.45, '#e9e3fb');
    grad.addColorStop(0.82, '#fde3dc');
    grad.addColorStop(1, HAZE);
    g.fillStyle = grad;
    g.fillRect(0, 0, w, hor + 4);
    // the low sun of the end of the afternoon, pale
    const sx = w * 0.7;
    const sy = hor - h * 0.11;
    const halo = g.createRadialGradient(sx, sy, 0, sx, sy, h * 0.42);
    halo.addColorStop(0, 'rgba(255,246,214,0.95)');
    halo.addColorStop(0.18, 'rgba(255,236,200,0.55)');
    halo.addColorStop(1, 'rgba(255,230,210,0)');
    g.fillStyle = halo;
    g.fillRect(0, 0, w, hor + 4);
    g.fillStyle = '#fff6d8';
    g.beginPath();
    g.arc(sx, sy, h * 0.06, 0, Math.PI * 2);
    g.fill();
    // soft clouds
    g.fillStyle = 'rgba(255,255,255,0.7)';
    for (let i = 0; i < 6; i += 1) {
      const cx = w * hash(i, 1);
      const cy = hor * (0.12 + 0.4 * hash(i, 2));
      const r = h * (0.03 + 0.03 * hash(i, 3));
      for (let k = 0; k < 4; k += 1) {
        g.beginPath();
        g.ellipse(cx + (k - 1.5) * r * 1.2, cy + (k % 2) * r * 0.3, r * (1.1 + 0.3 * (k % 2)), r * 0.62, 0, 0, Math.PI * 2);
        g.fill();
      }
    }
    // the far city: two rows of pale towers, outlined in a light blue
    skyline = document.createElement('canvas');
    skyline.width = Math.ceil(w * 1.4);
    skyline.height = Math.ceil(h * 0.3);
    const s = skyline.getContext('2d');
    const base = skyline.height;
    const row = (fill, minH, maxH, seed, line) => {
      let x = 0;
      let i = 0;
      while (x < skyline.width) {
        const bw = h * (0.035 + 0.05 * hash(i, seed));
        const bh = h * (minH + (maxH - minH) * hash(i, seed + 1));
        s.fillStyle = fill;
        s.fillRect(x, base - bh, bw - 2, bh);
        if (line) {
          s.strokeStyle = line;
          s.lineWidth = 1;
          s.strokeRect(x + 0.5, base - bh + 0.5, bw - 3, bh);
        }
        if (hash(i, seed + 2) < 0.3) s.fillRect(x + bw / 2 - 1.5, base - bh - h * 0.02, 3, h * 0.02);
        x += bw;
        i += 1;
      }
    };
    row('#ece3f6', 0.06, 0.2, 10, null);
    row('#e2dcf5', 0.03, 0.12, 20, '#d4d6f3');
  }

  function resize(w, h, dpr) {
    view.dpr = dpr;
    view.w = Math.max(1, Math.round(w * dpr));
    view.h = Math.max(1, Math.round(h * dpr));
    canvas.width = view.w;
    canvas.height = view.h;
    view.cx = view.w / 2;
    view.hor = view.h * 0.4;
    view.f0 = view.h * 1.02;
    buildSky();
  }

  // ── the ground ────────────────────────────────────────────────────────────
  function drawGround(t) {
    const { w, h, hor } = view;
    const zFar = view.camZ + DRAW_FAR;
    const zNear = view.camZ + NEAR;
    // pavements and the bed of the rails
    ctx.fillStyle = '#ebe5f2';
    ctx.fillRect(0, hor, w, h - hor);
    quad(P(-3.7, 0, zNear), P(3.7, 0, zNear), P(3.7, 0, zFar), P(-3.7, 0, zFar), '#f3e6d6');
    // the platform edges: a pale yellow line
    for (const sx of [-1, 1]) quad(P(sx * 3.7, 0, zNear), P(sx * 3.95, 0, zNear), P(sx * 3.95, 0, zFar), P(sx * 3.7, 0, zFar), '#ffe9a8');
    // sleepers
    const step = 1.3;
    const zs = Math.ceil(zNear / step) * step;
    for (let z = zs; z < view.camZ + 80; z += step) {
      const k = fogOf(z - view.camZ);
      const col = fog('#dcc6a8', k);
      for (let lane = 0; lane < 3; lane += 1) {
        const x = laneX(lane);
        quad(P(x - 0.98, 0, z), P(x + 0.98, 0, z), P(x + 0.98, 0, z + 0.34), P(x - 0.98, 0, z + 0.34), col);
      }
    }
    // the rails: long thin quads to the horizon
    for (let lane = 0; lane < 3; lane += 1) {
      for (const side of [-0.72, 0.72]) {
        const x = laneX(lane) + side;
        quad(P(x - 0.07, 0.02, zNear), P(x + 0.07, 0.02, zNear), P(x + 0.07, 0.02, zFar), P(x - 0.07, 0.02, zFar), '#9ba9d6');
        quad(P(x - 0.025, 0.03, zNear), P(x + 0.025, 0.03, zNear), P(x + 0.025, 0.03, zFar), P(x - 0.025, 0.03, zFar), '#f4f6ff');
      }
    }
    // the haze over the horizon line
    const g = ctx.createLinearGradient(0, hor - 2, 0, hor + h * 0.16);
    g.addColorStop(0, HAZE);
    g.addColorStop(1, 'rgba(251,230,220,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, hor - 2, w, h * 0.16 + 2);
    // speed: faint streaks on the gravel when he runs fast
    // (they start at 14 m/s, thicken and multiply as the speed climbs to its cap)
    const fast = Math.max(0, (view.speed - 14) / (SPEED.max - 14));
    if (fast > 0 && !view.reduced) {
      ctx.strokeStyle = `rgba(255,255,255,${0.2 + 0.3 * fast})`;
      ctx.lineWidth = (1.5 + 1.5 * fast) * view.dpr;
      for (let i = 0; i < 6 + Math.round(14 * fast); i += 1) {
        const a = hash(i, 9) * Math.PI * 2;
        const r0 = h * (0.45 + ((t * (1.4 + 2.4 * fast) + hash(i, 4)) % 1) * 0.5);
        const ox = Math.cos(a);
        const oy = Math.sin(a) * 0.6;
        ctx.beginPath();
        ctx.moveTo(view.cx + ox * r0, hor + h * 0.15 + oy * r0);
        ctx.lineTo(view.cx + ox * (r0 + h * 0.08), hor + h * 0.15 + oy * (r0 + h * 0.08));
        ctx.stroke();
      }
    }
  }

  // ── the things of the world ─────────────────────────────────────────────────
  const items = [];
  const push = (depth, draw) => items.push({ depth, draw });

  function sceneryItems() {
    const z0 = view.camZ;
    const z1 = view.camZ + DRAW_FAR;
    // buildings, both sides, every 13 m
    const CELL = 13;
    for (let i = Math.floor(z0 / CELL) - 1; i <= Math.ceil(z1 / CELL); i += 1) {
      for (const side of [-1, 1]) {
        const k = i * 2 + (side > 0 ? 1 : 0);
        const bz0 = i * CELL + hash(k, 1) * 2.5;
        const bz1 = bz0 + CELL - 1.6 - hash(k, 2) * 2.5;
        if (bz1 < z0 + NEAR) continue;
        const inner = 7.6 + hash(k, 3) * 1.6;
        const outer = inner + 7 + hash(k, 4) * 5;
        const tall = 6 + hash(k, 5) * 15;
        const col = BUILDINGS[Math.floor(hash(k, 6) * BUILDINGS.length)];
        const x0 = side < 0 ? -outer : inner;
        const x1 = side < 0 ? -inner : outer;
        push(bz0, () => {
          const dz = Math.max(NEAR, bz0 - view.camZ);
          const kf = fogOf(dz);
          box(x0, x1, 0, tall, bz0, bz1, { front: col, side: col, top: '#fffaf6' }, kf, lwAt(dz, 0.03));
          // the windows of the face toward the rails, near ones only
          if (dz < 75) {
            const fx = side < 0 ? x1 : x0;
            const winCol = fog('#cfdcff', kf);
            const cols = Math.max(2, Math.floor((bz1 - bz0) / 2.6));
            for (let r = 0; r < Math.floor((tall - 1.6) / 2.4); r += 1) {
              for (let c = 0; c < cols; c += 1) {
                const wz0 = Math.max(bz0 + 0.8 + c * ((bz1 - bz0 - 1.2) / cols), view.camZ + NEAR);
                const wz1 = bz0 + 0.8 + c * ((bz1 - bz0 - 1.2) / cols) + 1.2;
                if (wz1 <= wz0) continue;
                const wy = 1.4 + r * 2.4;
                quad(P(fx, wy, wz0), P(fx, wy + 1.3, wz0), P(fx, wy + 1.3, wz1), P(fx, wy, wz1), winCol);
              }
            }
            // a shop's awning on the ground floor, every other building
            if (hash(k, 7) < 0.5) {
              const aw = side < 0 ? fx + 0.9 : fx - 0.9;
              quad(P(fx, 1.25, Math.max(bz0 + 1, view.camZ + NEAR)), P(aw, 0.95, Math.max(bz0 + 1, view.camZ + NEAR)), P(aw, 0.95, bz1 - 1), P(fx, 1.25, bz1 - 1), fog(hash(k, 8) < 0.5 ? '#ffd9a8' : '#cfeee7', kf), fog(BLUE, kf), lwAt(dz, 0.02));
            }
          }
        });
        // a tree or a lamp between the pavement and the building
        const tz = bz1 + 0.8;
        if (tz > z0 + NEAR && hash(k, 9) < 0.7) {
          push(tz, () => {
            const p = project(side * 5.6, 0, tz);
            if (!p) return;
            const kf = fogOf(p.dz);
            if (hash(k, 10) < 0.55) {
              ctx.fillStyle = fog('#c9a98d', kf);
              ctx.fillRect(p.x - 0.12 * p.s, p.y - 2.2 * p.s, 0.24 * p.s, 2.2 * p.s);
              ctx.fillStyle = fog('#b9dcc4', kf);
              ctx.beginPath();
              ctx.arc(p.x, p.y - 2.9 * p.s, 1.15 * p.s, 0, Math.PI * 2);
              ctx.arc(p.x - 0.7 * p.s, p.y - 2.4 * p.s, 0.8 * p.s, 0, Math.PI * 2);
              ctx.arc(p.x + 0.7 * p.s, p.y - 2.5 * p.s, 0.75 * p.s, 0, Math.PI * 2);
              ctx.fill();
            } else {
              ctx.fillStyle = fog('#9fb0d8', kf);
              ctx.fillRect(p.x - 0.07 * p.s, p.y - 4.2 * p.s, 0.14 * p.s, 4.2 * p.s);
              ctx.fillStyle = fog('#fff3c4', kf);
              ctx.beginPath();
              ctx.arc(p.x - side * 0.45 * p.s, p.y - 4.2 * p.s, 0.26 * p.s, 0, Math.PI * 2);
              ctx.fill();
            }
          });
        }
      }
    }
    // the overhead gantries of the line, every 36 m
    const G = 36;
    for (let i = Math.floor(z0 / G); i <= Math.ceil(z1 / G); i += 1) {
      const gz = i * G + 18;
      if (gz < z0 + 1.5 || gz > z1) continue;
      push(gz, () => {
        const dz = gz - view.camZ;
        const kf = fogOf(dz);
        const lw = lwAt(dz, 0.03);
        const col = '#c3cdf0';
        box(-4.35, -4.1, 0, 6.4, gz, gz + 0.25, { front: col, side: col, top: col }, kf, lw);
        box(4.1, 4.35, 0, 6.4, gz, gz + 0.25, { front: col, side: col, top: col }, kf, lw);
        box(-4.35, 4.35, 6.1, 6.4, gz, gz + 0.25, { front: col, side: col, top: '#dfe6ff' }, kf, lw);
      });
    }
  }

  function trainItems(e, t) {
    const look = TRAIN_LOOKS[e.moving ? 4 : e.look % 4];
    const x = laneX(e.lane);
    const x0 = x - TRAIN.half;
    const x1 = x + TRAIN.half;
    const car = TRAIN.car + TRAIN.joint;
    for (let c0 = e.z0; c0 < e.z1 - 0.1; c0 += car) {
      const c1 = Math.min(e.z1, c0 + TRAIN.car);
      const segs = Math.max(1, Math.ceil((c1 - c0) / 2.9));
      for (let s = 0; s < segs; s += 1) {
        const sz0 = c0 + ((c1 - c0) * s) / segs;
        const sz1 = c0 + ((c1 - c0) * (s + 1)) / segs;
        if (sz1 < view.camZ + NEAR || sz0 > view.camZ + DRAW_FAR) continue;
        const first = s === 0;
        push((sz0 + sz1) / 2, () => {
          const zn = Math.max(sz0, view.camZ + NEAR);
          const dz = zn - view.camZ;
          const k = fogOf(dz);
          const lw = lwAt(dz);
          box(x0, x1, 0.12, TRAIN.top, sz0, sz1, { front: '#fbfcff', side: '#f6f7ff', top: '#e4e8fb' }, k, lw, first);
          // the band and the windows along the side he sees
          const fx = view.camX > x1 ? x1 : view.camX < x0 ? x0 : null;
          if (fx !== null) {
            quad(P(fx, 0.75, zn), P(fx, 1.05, zn), P(fx, 1.05, sz1), P(fx, 0.75, sz1), fog(look.stripe, k));
            const wz0 = Math.max(sz0 + 0.45, view.camZ + NEAR);
            const wz1 = sz1 - 0.45;
            if (wz1 > wz0) quad(P(fx, 1.5, wz0), P(fx, 2.55, wz0), P(fx, 2.55, wz1), P(fx, 1.5, wz1), fog('#cfe0ff', k), fog(BLUE, k), lw * 0.6);
          }
          // the roof's rib
          if (view.camY > TRAIN.top) quad(P(x - 0.2, TRAIN.top + 0.01, zn), P(x + 0.2, TRAIN.top + 0.01, zn), P(x + 0.2, TRAIN.top + 0.01, sz1), P(x - 0.2, TRAIN.top + 0.01, sz1), fog('#d3d9f6', k));
          // the front of a car: windscreen, band, lights
          if (first && sz0 >= view.camZ + NEAR) {
            const a = P(x0, TRAIN.top, sz0);
            const b = P(x1, 0.12, sz0);
            const W = b[0] - a[0];
            const H = b[1] - a[1];
            ctx.fillStyle = fog(look.nose, k);
            ctx.fillRect(a[0] + W * 0.06, a[1] + H * 0.06, W * 0.88, H * 0.86);
            ctx.fillStyle = fog('#bcd0ff', k);
            ctx.fillRect(a[0] + W * 0.14, a[1] + H * 0.12, W * 0.72, H * 0.3);
            ctx.strokeStyle = fog(BLUE, k);
            ctx.lineWidth = lw;
            ctx.strokeRect(a[0] + W * 0.14, a[1] + H * 0.12, W * 0.72, H * 0.3);
            ctx.fillStyle = fog(look.stripe, k);
            ctx.fillRect(a[0], a[1] + H * 0.62, W, H * 0.09);
            const lit = e.moving && e.awake;
            for (const lx of [0.2, 0.8]) {
              const cx = a[0] + W * lx;
              const cy = a[1] + H * 0.8;
              if (lit) {
                const pulse = 0.6 + 0.4 * Math.sin(t * 14);
                ctx.fillStyle = `rgba(255,236,150,${0.45 * pulse})`;
                ctx.beginPath();
                ctx.arc(cx, cy, W * 0.2, 0, Math.PI * 2);
                ctx.fill();
              }
              ctx.fillStyle = lit ? '#fff3a6' : fog('#ffd25e', k);
              ctx.beginPath();
              ctx.arc(cx, cy, W * 0.065, 0, Math.PI * 2);
              ctx.fill();
            }
          }
        });
      }
    }
  }

  function rampItem(e) {
    const x = laneX(e.lane);
    const x0 = x - TRAIN.half;
    const x1 = x + TRAIN.half;
    push((e.z0 + e.z1) / 2, () => {
      const zn = Math.max(e.z0, view.camZ + NEAR);
      if (e.z1 <= zn) return;
      const hAt = (z) => (TRAIN.top * (z - e.z0)) / (e.z1 - e.z0);
      const dz = zn - view.camZ;
      const k = fogOf(dz);
      const lw = lwAt(dz);
      const stroke = fog(BLUE, k);
      for (const fx of [x0, x1]) {
        if ((fx === x1 && view.camX > x1) || (fx === x0 && view.camX < x0)) quad(P(fx, 0, zn), P(fx, hAt(zn), zn), P(fx, TRAIN.top, e.z1), P(fx, 0, e.z1), fog('#aebdf3', k), stroke, lw);
      }
      quad(P(x0, hAt(zn), zn), P(x1, hAt(zn), zn), P(x1, TRAIN.top, e.z1), P(x0, TRAIN.top, e.z1), fog('#cbd6ff', k), stroke, lw);
      // yellow chevrons up the slope
      for (let c = 0.5; c < e.z1 - e.z0 - 0.3; c += 1.5) {
        const z = e.z0 + c;
        if (z < zn) continue;
        quad(P(x0 + 0.15, hAt(z), z), P(x1 - 0.15, hAt(z), z), P(x1 - 0.15, hAt(z + 0.4), z + 0.4), P(x0 + 0.15, hAt(z + 0.4), z + 0.4), fog('#ffd25e', k));
      }
    });
  }

  /** A striped board facing the camera, in a frame. */
  function board(x0, x1, y0, y1, z, colA, k, lw) {
    const a = P(x0, y1, z);
    const b = P(x1, y0, z);
    const W = b[0] - a[0];
    const H = b[1] - a[1];
    ctx.save();
    ctx.beginPath();
    ctx.rect(a[0], a[1], W, H);
    ctx.fillStyle = fog('#ffffff', k);
    ctx.fill();
    ctx.clip();
    ctx.fillStyle = fog(colA, k);
    const n = 7;
    for (let i = -2; i < n + 2; i += 2) {
      ctx.beginPath();
      ctx.moveTo(a[0] + (W * i) / n, a[1] + H);
      ctx.lineTo(a[0] + (W * (i + 1)) / n, a[1] + H);
      ctx.lineTo(a[0] + (W * (i + 1)) / n + H * 0.8, a[1]);
      ctx.lineTo(a[0] + (W * i) / n + H * 0.8, a[1]);
      ctx.fill();
    }
    ctx.restore();
    ctx.strokeStyle = fog(BLUE, k);
    ctx.lineWidth = lw;
    ctx.strokeRect(a[0], a[1], W, H);
  }

  function barrierItem(e) {
    const x = laneX(e.lane);
    push(e.z0, () => {
      if (e.z0 < view.camZ + NEAR) return;
      const dz = e.z0 - view.camZ;
      const k = fogOf(dz);
      const lw = lwAt(dz);
      const top = e.kind === 'low' ? BARRIER.low : BARRIER.barTop;
      const col = '#c3cdf0';
      box(x - 0.92, x - 0.78, 0, top, e.z0, e.z1, { front: col, side: col, top: col }, k, lw);
      box(x + 0.78, x + 0.92, 0, top, e.z0, e.z1, { front: col, side: col, top: col }, k, lw);
      if (e.kind === 'low') board(x - 0.86, x + 0.86, 0.42, BARRIER.low, e.z0, '#ffd25e', k, lw);
      else board(x - 0.86, x + 0.86, BARRIER.bar + 0.05, BARRIER.barTop - 0.1, e.z0, C.coral, k, lw);
    });
  }

  function coinItem(e, t) {
    const cx = e.pullX ?? laneX(e.lane);
    push(e.z - 0.05, () => {
      const p = project(cx, e.y, e.z);
      if (!p || p.dz > 110) return;
      const r = 0.34 * p.s;
      if (r < 1.2) return;
      const k = fogOf(p.dz);
      const spin = Math.abs(Math.cos(t * 4 + e.z * 0.35));
      const rx = Math.max(r * 0.16, r * spin);
      ctx.fillStyle = fog('#f2b84b', k);
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, rx, r, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = fog('#ffd25e', k);
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, rx * 0.72, r * 0.72, 0, 0, Math.PI * 2);
      ctx.fill();
      if (r > 5) {
        ctx.fillStyle = 'rgba(255,255,255,0.75)';
        ctx.beginPath();
        ctx.ellipse(p.x - rx * 0.25, p.y - r * 0.3, rx * 0.18, r * 0.22, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    });
  }

  /** A power-up's badge, floating over its rail: the magnet, the jetpack, ×2. */
  function powerItem(e, t) {
    push(e.z - 0.05, () => {
      const p = project(laneX(e.lane), e.y + Math.sin(t * 3) * 0.15, e.z);
      if (!p || p.dz > 120) return;
      const R = 0.55 * p.s;
      if (R < 2) return;
      ctx.save();
      ctx.globalAlpha = 1 - fogOf(p.dz) * 0.6;
      ctx.fillStyle = 'rgba(255,243,196,0.55)';
      ctx.beginPath();
      ctx.arc(p.x, p.y, R * (1.35 + 0.1 * Math.sin(t * 6)), 0, Math.PI * 2);
      ctx.fill();
      drawPowerIcon(ctx, e.type, p.x, p.y, R);
      ctx.restore();
    });
  }

  function gateItem(e) {
    push(e.z, () => {
      if (e.z < view.camZ + NEAR) return;
      const dz = e.z - view.camZ;
      const k = fogOf(dz);
      const lw = lwAt(dz);
      const post = '#aebdf3';
      for (const px of [-3.3, -1.1, 1.1, 3.3]) box(px - 0.1, px + 0.1, 0, GATE.signTop, e.z, e.z + 0.2, { front: post, side: post, top: post }, k, lw);
      // the sign: the rule
      const sa = P(-3.4, GATE.signTop, e.z);
      const sb = P(3.4, GATE.top + 0.15, e.z);
      ctx.fillStyle = fog('#fff3c4', k);
      ctx.fillRect(sa[0], sa[1], sb[0] - sa[0], sb[1] - sa[1]);
      ctx.strokeStyle = fog('#f2b84b', k);
      ctx.lineWidth = lw * 1.4;
      ctx.strokeRect(sa[0], sa[1], sb[0] - sa[0], sb[1] - sa[1]);
      const q = e.q;
      if (!q) return;
      const signH = sb[1] - sa[1];
      if (signH > 9) {
        const size = signH * 0.5;
        const wRule = measureMath(ctx, q.rule, size);
        const scale = Math.min(1, ((sb[0] - sa[0]) * 0.92) / wRule);
        drawMath(ctx, q.rule, (sa[0] + sb[0]) / 2 - (wRule * scale) / 2, sa[1] + signH * 0.5 + (size * scale) * 0.36, size * scale, fog(INK, k));
      }
      // the cards, one per rail (a statement closes one rail with a barrier)
      q.values.forEach((val, lane) => {
        // a statement's third rail: no card over it, a barrier on it (track.js › dealGate)
        if (val.empty) return;
        const x = laneX(lane);
        const a = P(x - 0.98, GATE.top, e.z);
        const b = P(x + 0.98, GATE.cardBottom, e.z);
        const W = b[0] - a[0];
        const H = b[1] - a[1];
        const passed = e.passed && e.lane === lane;
        const fill = passed ? (e.ok ? '#d5f3e1' : '#fde4ee') : '#ffffff';
        const edge = passed ? (e.ok ? C.leaf : C.coral) : BLUE;
        ctx.fillStyle = fog(fill, k);
        ctx.fillRect(a[0], a[1], W, H);
        ctx.strokeStyle = fog(edge, k);
        ctx.lineWidth = lw * 1.6;
        ctx.strokeRect(a[0], a[1], W, H);
        if (H > 8) {
          const size = H * (val.tokens.some((tk) => tk && tk.frac) ? 0.42 : 0.6);
          const w = measureMath(ctx, val.tokens, size);
          const scale = Math.min(1, (W * 0.88) / w);
          const mh = mathHeight(val.tokens, size * scale);
          drawMath(ctx, val.tokens, a[0] + W / 2 - (w * scale) / 2, a[1] + H / 2 + mh * 0.3, size * scale, fog(INK, k));
        }
        // a pale arch under the card: the way through
        ctx.strokeStyle = fog('#dfe6ff', k);
        ctx.lineWidth = lw * 1.2;
        const g0 = P(x - 0.98, 0.02, e.z);
        ctx.beginPath();
        ctx.moveTo(g0[0], g0[1]);
        ctx.lineTo(g0[0] + W, g0[1]);
        ctx.stroke();
      });
    });
  }

  // ── Zéro ────────────────────────────────────────────────────────────────────

  function zeroItem(game, t) {
    push(game.z - (game.y > 1 ? 3.6 : 0.4), () => drawZero(game, t));
  }

  function drawZero(game, t) {
    const p = project(game.x, game.y, game.z);
    if (!p) return;
    const ground = isFlying(game) ? 0 : groundAt(game);
    const shadow = project(game.x, ground + 0.01, game.z);
    // the shadow
    if (shadow) {
      const lift = Math.max(0, game.y - ground);
      const r = 0.5 * shadow.s * Math.max(0.35, 1 - lift * 0.12);
      ctx.fillStyle = `rgba(22,32,61,${0.18 * Math.max(0.3, 1 - lift * 0.1)})`;
      ctx.beginPath();
      ctx.ellipse(shadow.x, shadow.y, r, r * 0.3, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.save();
    ctx.translate(p.x, p.y);
    const k = p.s / 100; // one unit = 1 cm
    ctx.scale(k, k);
    if (game.grace > 0 && Math.floor(t * 12) % 2 === 0) ctx.globalAlpha = 0.45;
    const lean = Math.max(-0.3, Math.min(0.3, (laneX(game.lane) - game.x) * 0.24));
    if (game.status === 'down' || game.status === 'crashed' || game.status === 'over') {
      const d = Math.min(1, (game.downT || 1) / 0.45);
      ctx.rotate((game.cause === 'side' ? 1 : -1) * d * 1.25);
      ctx.translate(0, d * 10);
      zeroBody(ctx, { phase: 0, pose: 'fall', t });
      // dizzy stars over his head
      for (let i = 0; i < 3; i += 1) {
        const a = t * 5 + (i * Math.PI * 2) / 3;
        star(ctx, Math.cos(a) * 38, -182 + Math.sin(a) * 9, 9, '#ffd25e');
      }
    } else if (game.rolling > 0 && !game.air) {
      ctx.rotate(lean);
      zeroBall(ctx, t);
    } else {
      const wobble = game.stumbleT > 0 ? Math.sin(t * 40) * 0.16 * (game.stumbleT / 0.6) : 0;
      ctx.rotate(lean + wobble);
      const pose = isFlying(game) ? 'fly' : game.air ? (game.vy < -14 ? 'slam' : 'jump') : 'run';
      zeroBody(ctx, { phase: game.phase * Math.PI * 2, pose, t, jet: isFlying(game), vy: game.vy, spring: game.power.spring > 0 });
    }
    ctx.restore();
    // what he carries: the magnet's ring, the ×2
    if (game.power.magnet > 0) {
      ctx.strokeStyle = `rgba(59,108,246,${0.3 + 0.15 * Math.sin(t * 8)})`;
      ctx.lineWidth = 3 * view.dpr;
      ctx.beginPath();
      ctx.ellipse(p.x, p.y - 0.8 * p.s, 1.25 * p.s, 1.25 * p.s * 0.95, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  // ── Gaston, the line's guard (founder, 2026-12-10: « the guard is running after him ») ───────────────────────
  // He runs a step to the side of Zéro's rail, never over him. Past 3.6 m behind he sinks below the bottom of the
  // screen (he is falling back); when Zéro falls he comes up to him, ringing his hand bell.
  const SHOWN = 3.6;
  function guardItem(game, t) {
    const g = game.guard;
    // the lobby's autopilot runs alone: no guard behind the lobby's cards
    if (!g || g.gap > 6.4 || game.autopilot) return;
    const side = laneOf(game.x) === 2 ? -1 : 1;
    view.guardOff = (view.guardOff ?? side) + (side - (view.guardOff ?? side)) * 0.08;
    const gz = game.z - Math.min(g.gap, SHOWN);
    const drop = Math.max(0, g.gap - SHOWN) * 0.95;
    push(gz, () => {
      const p = project(g.x + view.guardOff * 1.15, g.y - drop, gz);
      if (!p) return;
      const sh = project(g.x + view.guardOff * 1.15, g.y + 0.01, gz);
      if (sh && !drop) {
        ctx.fillStyle = 'rgba(22,32,61,0.16)';
        ctx.beginPath();
        ctx.ellipse(sh.x, sh.y, 0.55 * sh.s, 0.15 * sh.s, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.save();
      ctx.translate(p.x, p.y);
      const k = p.s / 100;
      ctx.scale(k, k);
      const still = game.status !== 'run';
      guardBody(ctx, { phase: still ? 0 : game.phase * Math.PI * 2 * 0.82, t, still });
      // Boulon, his little robot dog, rolls at his heels
      ctx.translate(-view.guardOff * 62, 0);
      dogBody(ctx, t, still);
      ctx.restore();
    });
  }

  // ── the clouds of the sky section ──────────────────────────────────────────
  function cloudItems() {
    const up = Math.max(0, Math.min(1, (view.camY - 4.6) / 3));
    if (up <= 0.02) return;
    const CELL = 15;
    for (let i = Math.floor(view.camZ / CELL); i <= Math.ceil((view.camZ + 140) / CELL); i += 1) {
      for (const sd of [-1, 1]) {
        const k = i * 2 + (sd > 0 ? 1 : 0);
        const cz = i * CELL + hash(k, 21) * 8;
        if (cz < view.camZ + 2) continue;
        const cx = sd * (5 + hash(k, 22) * 8);
        const cy = 4.5 + hash(k, 23) * 7;
        const r = 0.7 + hash(k, 24) * 0.8;
        push(cz, () => {
          const p = project(cx, cy, cz);
          if (!p || p.dz > 140 || p.dz < 9) return;
          ctx.globalAlpha = up * (1 - fogOf(p.dz) * 0.7) * 0.92;
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(p.x, p.y, r * p.s, 0, Math.PI * 2);
          ctx.arc(p.x - r * 0.95 * p.s, p.y + r * 0.3 * p.s, r * 0.7 * p.s, 0, Math.PI * 2);
          ctx.arc(p.x + r * 1.0 * p.s, p.y + r * 0.25 * p.s, r * 0.75 * p.s, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = 'rgba(207,217,255,0.55)';
          ctx.fillRect(p.x - r * 1.6 * p.s, p.y + r * 0.55 * p.s, r * 3.2 * p.s, Math.max(1, r * 0.12 * p.s));
          ctx.globalAlpha = 1;
        });
      }
    }
  }

  // ── the particles of the screen ────────────────────────────────────────────

  function spark(x, y, { n = 6, color = '#ffd25e', speed = 260, life = 0.5, size = 6, up = 0 } = {}) {
    if (view.reduced) n = Math.min(n, 2);
    for (let i = 0; i < n; i += 1) {
      const a = Math.random() * Math.PI * 2;
      const v = speed * (0.4 + Math.random() * 0.6) * view.dpr;
      parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - up * view.dpr, life, max: life, size: size * view.dpr, color });
    }
  }
  function drawParts(dt) {
    for (let i = parts.length - 1; i >= 0; i -= 1) {
      const q = parts[i];
      q.life -= dt;
      if (q.life <= 0) {
        parts.splice(i, 1);
        continue;
      }
      q.vy += 900 * dt * view.dpr;
      q.x += q.vx * dt;
      q.y += q.vy * dt;
      ctx.globalAlpha = Math.max(0, q.life / q.max);
      if (q.color === 'dust') {
        ctx.fillStyle = 'rgba(230,214,196,0.9)';
        ctx.beginPath();
        ctx.arc(q.x, q.y, q.size * (1.5 - q.life / q.max), 0, Math.PI * 2);
        ctx.fill();
      } else star(ctx, q.x, q.y, q.size, q.color);
    }
    ctx.globalAlpha = 1;
  }

  /** The events of a step become sparks, dust and a shake. */
  function react(events, game) {
    const z = project(game.x, game.y + 0.9, game.z);
    for (const e of events) {
      if (!z) break;
      if (e.type === 'coin') spark(z.x, z.y - 10, { n: 3, size: 5, speed: 160, up: 120 });
      if (e.type === 'gate') spark(z.x, z.y - 0.8 * z.s, e.ok ? { n: 22, size: 9, speed: 420, up: 260, life: 0.8 } : { n: 8, color: C.coral, size: 6, speed: 220 });
      if (e.type === 'power') spark(z.x, z.y, { n: 16, color: '#7a6ff0', size: 8, speed: 360, up: 200 });
      if (e.type === 'land') {
        const f = project(game.x, game.y, game.z);
        if (f) spark(f.x, f.y, { n: 6, color: 'dust', size: 6, speed: 180, life: 0.4 });
        view.shake = Math.max(view.shake, 0.12);
      }
      if (e.type === 'trick') spark(z.x, z.y - 0.6 * z.s, { n: 5, color: '#19a3a8', size: 6, speed: 220, up: 150 });
      if (e.type === 'bump') view.shake = Math.max(view.shake, 0.35);
      if (e.type === 'crash') {
        view.shake = 0.6;
        spark(z.x, z.y, { n: 14, color: '#ffd25e', size: 10, speed: 420, up: 100, life: 0.7 });
      }
    }
  }

  // ── a frame ─────────────────────────────────────────────────────────────────

  function draw(game, { t, dt = 1 / 60, reduced = false }) {
    view.reduced = reduced;
    // the camera follows him: behind, a little above, half of his slide
    const flying = isFlying(game);
    const targetY = 3.05 + Math.max(0, game.y) * (flying ? 0.85 : 0.55);
    const ease = (r) => 1 - Math.exp(-dt * r);
    view.camX += (game.x * 0.72 - view.camX) * ease(9);
    view.camY += (targetY - view.camY) * ease(6);
    view.camZ = game.z - CAMERA_BACK;
    view.speed = game.v;
    // the speed widens the view a little
    const fast = Math.max(0, Math.min(1, (game.v - SPEED.start) / (SPEED.max - SPEED.start)));
    view.f = view.f0 * (1 - 0.09 * fast);
    view.shake = Math.max(0, view.shake - dt);
    const sh = reduced ? 0 : view.shake * 14 * view.dpr;
    ctx.setTransform(1, 0, 0, 1, sh ? (Math.random() - 0.5) * sh : 0, sh ? (Math.random() - 0.5) * sh : 0);

    ctx.drawImage(sky, 0, 0);
    if (skyline) ctx.drawImage(skyline, -view.w * 0.2 - view.camX * 6 * view.dpr, view.hor - skyline.height + 2);
    drawGround(t);

    items.length = 0;
    sceneryItems();
    for (const e of game.track.list) {
      if (e.z0 > view.camZ + DRAW_FAR || e.z1 < view.camZ + NEAR) continue;
      if (e.kind === 'train') trainItems(e, t);
      else if (e.kind === 'ramp') rampItem(e);
      else if (e.kind === 'low' || e.kind === 'bar') barrierItem(e);
      else if (e.kind === 'coin') coinItem(e, t);
      else if (e.kind === 'power') powerItem(e, t);
      else if (e.kind === 'gate') gateItem(e);
    }
    zeroItem(game, t);
    guardItem(game, t);
    cloudItems();
    items.sort((a, b) => b.depth - a.depth);
    for (const it of items) it.draw();
    drawParts(dt);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
  }

  return { resize, draw, react, project, view };
}

// ── the drawings of Zéro (one unit = 1 cm, his feet at 0, up is −y) ───────────

function star(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 10; i += 1) {
    const a = (i * Math.PI) / 5 - Math.PI / 2;
    const rr = i % 2 ? r * 0.45 : r;
    ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
  }
  ctx.closePath();
  ctx.fill();
}

function limb(ctx, pts, width) {
  ctx.strokeStyle = INK;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i += 1) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.stroke();
}

function foot(ctx, x, y, lifted, spring = false) {
  if (spring) {
    // the springs under his shoes: a coral coil
    ctx.strokeStyle = C.coral;
    ctx.lineWidth = 3.5;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(x - 7, y + 5);
    for (let i = 0; i < 4; i += 1) ctx.lineTo(x + (i % 2 ? -7 : 7), y + 9 + i * 4);
    ctx.stroke();
  }
  ctx.fillStyle = C.turq;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4;
  ctx.beginPath();
  // lifted behind him, the sole faces us: a wider, rounder shoe
  ctx.ellipse(x, y, lifted ? 13 : 12, lifted ? 9 : 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
}

/**
 * Zéro from behind. `pose`: run | jump | slam | fly | fall; `phase` the run cycle (radians).
 */
function zeroBody(ctx, { phase, pose, t, jet = false, spring = false }) {
  const s = Math.sin(phase);
  const bob = pose === 'run' ? -Math.abs(Math.cos(phase)) * 6 : 0;
  // legs
  for (const side of [-1, 1]) {
    const hipX = side * 11;
    const hipY = -60 + bob;
    let knee;
    let ft;
    let lifted = false;
    if (pose === 'run') {
      const sw = side < 0 ? s : -s; // +1: the leg reaches forward (away), −1: it kicks back toward us
      const kick = Math.max(0, -sw);
      const reach = Math.max(0, sw);
      ft = [side * (13 - kick * 3), -kick * 36 - reach * 6];
      knee = [side * (15 + kick * 2), -30 - kick * 14 - reach * 4 + bob * 0.5];
      lifted = kick > 0.25;
    } else if (pose === 'jump') {
      ft = [side * 16, -26];
      knee = [side * 20, -42];
      lifted = true;
    } else if (pose === 'fly') {
      const dangle = Math.sin(t * 6 + side) * 4;
      ft = [side * 12, -4 + dangle];
      knee = [side * 13, -30];
    } else if (pose === 'fall') {
      ft = [side * 22, -6];
      knee = [side * 18, -30];
    } else {
      // slam: straight legs, down fast
      ft = [side * 10, 0];
      knee = [side * 11, -30];
    }
    limb(ctx, [[hipX, hipY], knee, ft], 9);
    foot(ctx, ft[0], ft[1], lifted, spring);
  }
  ctx.save();
  ctx.translate(0, bob + (pose === 'jump' ? -4 : 0));
  // arms, behind the body when they swing back
  const armUp = pose === 'jump' || pose === 'fall';
  const hands = [-1, 1].map((side) => {
    if (armUp) return [side * 40, -132];
    if (pose === 'fly') return [side * 38, -84];
    const sw = side < 0 ? -s : s;
    return [side * (33 - Math.max(0, sw) * 4), -76 - sw * 16];
  });
  [-1, 1].forEach((side, i) => {
    limb(ctx, [[side * 22, -104], [side * 30, -92], hands[i]], 7);
  });
  // the body: a white egg, a teal belt, the battery pack on his back
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.ellipse(0, -86, 27, 29, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = C.turq;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.ellipse(0, -72, 23, 6, 0, 0.15, Math.PI - 0.15);
  ctx.stroke();
  if (jet) {
    // the jetpack: a blue case, two nozzles, two flames
    ctx.fillStyle = BLUE;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.roundRect(-19, -112, 38, 40, 8);
    ctx.fill();
    ctx.stroke();
    for (const nx of [-10, 10]) {
      const fl = 26 + Math.sin(t * 40 + nx) * 8;
      ctx.fillStyle = '#ffd25e';
      ctx.beginPath();
      ctx.moveTo(nx - 7, -70);
      ctx.lineTo(nx + 7, -70);
      ctx.lineTo(nx, -70 + fl);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#fff6d8';
      ctx.beginPath();
      ctx.moveTo(nx - 3.5, -70);
      ctx.lineTo(nx + 3.5, -70);
      ctx.lineTo(nx, -70 + fl * 0.55);
      ctx.closePath();
      ctx.fill();
    }
  } else {
    ctx.fillStyle = '#ffd25e';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(-11, -101, 22, 15, 4);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = INK;
    ctx.fillRect(-5, -97, 10, 3);
  }
  // hands in front of the body when they swing forward (they hide behind it otherwise)
  hands.forEach(([hx, hy]) => {
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(hx, hy, 7.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  });
  // the head: the back of his rounded screen-head, two teal ears, the antenna that sways
  const nod = pose === 'run' ? Math.sin(phase * 2) * 1.5 : 0;
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.roundRect(-28, -158 + nod, 56, 40, 16);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#eef2ff';
  ctx.beginPath();
  ctx.roundRect(-18, -150 + nod, 36, 9, 4.5);
  ctx.fill();
  for (const ex of [-1, 1]) {
    ctx.fillStyle = C.turq;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(ex * 30, -138 + nod, 5, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  const sway = pose === 'run' ? Math.sin(phase) * 5 : pose === 'jump' ? -4 : 0;
  limb(ctx, [[0, -158 + nod], [sway * 0.5, -168], [sway, -174]], 3.5);
  ctx.fillStyle = '#f2b84b';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(sway, -178, 6.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

/** Zéro rolled into a ball, under a board. */
function zeroBall(ctx, t) {
  const a = t * 16;
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.ellipse(0, -40, 40, 38, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(0, -40, 38, 36, 0, 0, Math.PI * 2);
  ctx.clip();
  ctx.strokeStyle = C.turq;
  ctx.lineWidth = 7;
  for (let k = 0; k < 2; k += 1) {
    const y = -40 + Math.sin(a + k * Math.PI) * 30;
    ctx.beginPath();
    ctx.moveTo(-44, y);
    ctx.quadraticCurveTo(0, y + 10, 44, y);
    ctx.stroke();
  }
  ctx.restore();
  ctx.fillStyle = '#f2b84b';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(Math.cos(a) * 30, -40 + Math.sin(a) * 30, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
}

/**
 * Gaston, the line's guard, from behind (one unit = 1 cm, feet at 0): stocky, a pale mint jacket with a yellow band, a
 * round cap, his hand bell up. Funny, never scary.
 */
function guardBody(ctx, { phase, t, still }) {
  const s = Math.sin(phase);
  const bob = still ? 0 : -Math.abs(Math.cos(phase)) * 5;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  // legs: short, navy trousers, black boots
  for (const side of [-1, 1]) {
    const sw = still ? 0 : side < 0 ? s : -s;
    const kick = Math.max(0, -sw);
    ctx.strokeStyle = '#3a4a7a';
    ctx.lineWidth = 22;
    ctx.beginPath();
    ctx.moveTo(side * 18, -62 + bob);
    ctx.lineTo(side * 20, -30 - kick * 14);
    ctx.lineTo(side * 18, -kick * 30);
    ctx.stroke();
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.ellipse(side * 18, -kick * 30 + 2, 15, 8, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // the jacket: round, pale mint, a reflective band
  ctx.fillStyle = '#cfeee7';
  ctx.strokeStyle = BLUE;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(-46, -152 + bob, 92, 96, [30, 30, 22, 22]);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#ffd25e';
  ctx.fillRect(-44, -104 + bob, 88, 12);
  ctx.fillStyle = '#3a4a7a';
  ctx.fillRect(-44, -66 + bob, 88, 8);
  // the arm that swings
  const sw = still ? 0.2 : s;
  ctx.strokeStyle = '#cfeee7';
  ctx.lineWidth = 18;
  ctx.beginPath();
  ctx.moveTo(-40, -134 + bob);
  ctx.lineTo(-56, -104 + bob + sw * 10);
  ctx.lineTo(-54 - sw * 6, -78 + bob + sw * 12);
  ctx.stroke();
  // the arm up, ringing the bell
  const ring = Math.sin(t * 16) * 0.35;
  ctx.beginPath();
  ctx.moveTo(40, -136 + bob);
  ctx.lineTo(60, -170 + bob);
  ctx.lineTo(62, -204 + bob);
  ctx.stroke();
  ctx.save();
  ctx.translate(62, -212 + bob);
  ctx.rotate(ring);
  ctx.fillStyle = '#f2b84b';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-10, -2);
  ctx.quadraticCurveTo(-12, -26, 0, -28);
  ctx.quadraticCurveTo(12, -26, 10, -2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#c98a1e';
  ctx.beginPath();
  ctx.arc(0, 1, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // the ring of the bell: two little arcs
  ctx.strokeStyle = 'rgba(59,108,246,0.6)';
  ctx.lineWidth = 3;
  for (const r of [20, 30]) {
    ctx.beginPath();
    ctx.arc(62, -226 + bob, r + Math.sin(t * 16) * 2, -0.5, 0.5);
    ctx.stroke();
  }
  // the head from behind: neck, ears, the round cap
  ctx.fillStyle = '#f2c9a6';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.arc(0, -172 + bob, 27, 0, Math.PI * 2);
  ctx.fill();
  // his hair, down to the nape: without it the back of his head read as a face with nothing on it (seen 2026-12-11)
  ctx.save();
  ctx.clip();
  ctx.fillStyle = '#8a5a3c';
  ctx.beginPath();
  ctx.moveTo(-30, -204 + bob);
  ctx.lineTo(30, -204 + bob);
  ctx.lineTo(30, -164 + bob);
  ctx.quadraticCurveTo(15, -152 + bob, 0, -157 + bob);
  ctx.quadraticCurveTo(-15, -152 + bob, -30, -164 + bob);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = '#f2c9a6';
  ctx.beginPath();
  ctx.arc(0, -172 + bob, 27, 0, Math.PI * 2);
  ctx.stroke();
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(side * 27, -170 + bob, 6, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.fillStyle = '#cfeee7';
  ctx.strokeStyle = BLUE;
  ctx.beginPath();
  ctx.ellipse(0, -190 + bob, 31, 17, 0, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = BLUE;
  ctx.fillRect(-31, -192 + bob, 62, 6);
}

/** Boulon, the guard's little robot dog: a round body on a wheel, an antenna, a wagging tail. */
function dogBody(ctx, t, still) {
  const hop = still ? 0 : Math.abs(Math.sin(t * 14)) * 5;
  ctx.save();
  ctx.translate(0, -hop);
  ctx.strokeStyle = BLUE;
  ctx.lineWidth = 3;
  ctx.fillStyle = '#ffffff';
  // the wheel
  ctx.beginPath();
  ctx.arc(0, -9, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // the body
  ctx.fillStyle = '#e3ecff';
  ctx.beginPath();
  ctx.ellipse(0, -32, 24, 18, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // the ears and the tail
  ctx.fillStyle = '#c3cdf0';
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(side * 10, -46);
    ctx.lineTo(side * 18, -62);
    ctx.lineTo(side * 22, -44);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  ctx.strokeStyle = BLUE;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, -20);
  ctx.lineTo(Math.sin(t * 18) * 8, -6);
  ctx.stroke();
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(0, -50);
  ctx.lineTo(0, -64);
  ctx.stroke();
  ctx.fillStyle = '#ffd25e';
  ctx.beginPath();
  ctx.arc(0, -66, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** A power-up's icon in its round white badge (canvas): magnet, jetpack, ×2, springs. */
function drawPowerIcon(ctx, type, x, y, R) {
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = BLUE;
  ctx.lineWidth = Math.max(1.5, R * 0.12);
  ctx.beginPath();
  ctx.arc(x, y, R, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  if (type === 'magnet') {
    ctx.lineCap = 'butt';
    ctx.strokeStyle = C.coral;
    ctx.lineWidth = R * 0.3;
    ctx.beginPath();
    ctx.arc(x, y + R * 0.05, R * 0.42, Math.PI, 0, false);
    ctx.stroke();
    ctx.fillStyle = '#c3cdf0';
    ctx.fillRect(x - R * 0.57, y + R * 0.02, R * 0.3, R * 0.32);
    ctx.fillRect(x + R * 0.27, y + R * 0.02, R * 0.3, R * 0.32);
  } else if (type === 'jetpack') {
    ctx.fillStyle = BLUE;
    ctx.beginPath();
    ctx.roundRect(x - R * 0.38, y - R * 0.5, R * 0.76, R * 0.7, R * 0.16);
    ctx.fill();
    ctx.fillStyle = '#ffd25e';
    for (const nx of [-0.2, 0.2]) {
      ctx.beginPath();
      ctx.moveTo(x + (nx - 0.12) * R, y + R * 0.22);
      ctx.lineTo(x + (nx + 0.12) * R, y + R * 0.22);
      ctx.lineTo(x + nx * R, y + R * 0.68);
      ctx.closePath();
      ctx.fill();
    }
  } else if (type === 'spring') {
    // a sneaker on a coral coil
    ctx.strokeStyle = C.coral;
    ctx.lineWidth = Math.max(1.5, R * 0.12);
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(x - R * 0.3, y + R * 0.05);
    for (let i = 0; i < 4; i += 1) ctx.lineTo(x + (i % 2 ? -R * 0.3 : R * 0.3), y + R * (0.18 + i * 0.13));
    ctx.stroke();
    ctx.fillStyle = C.turq;
    ctx.beginPath();
    ctx.ellipse(x + R * 0.06, y - R * 0.2, R * 0.48, R * 0.24, 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = C.ink;
    ctx.font = `900 ${R * 0.95}px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('×2', x, y + R * 0.06);
  }
}
