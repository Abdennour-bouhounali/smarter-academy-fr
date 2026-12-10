import { C, rgba } from './palette.js';

/**
 * THE PALE SPACE OF « ESPACE JEUX » on a canvas — the room's own sky (mockup screen 7): lavender above, peach below,
 * white star dots, pale planets with a blue line. Flat colours only: no glow, no vignette, nothing dark.
 */

/** A small seeded generator (decor only — never a game's rule). */
function seeded(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Star dots in the unit square: `{x, y, r, tw, big}`. */
export function makeStars(n = 90, seed = 7) {
  const rnd = seeded(seed);
  return Array.from({ length: n }, () => ({ x: rnd(), y: rnd(), r: 0.9 + rnd() * 2.1, tw: rnd() * 6.28, big: rnd() < 0.12 }));
}

/** The sky: the gradient, then the dots (they twinkle a little; `drift` slides them, for a sense of travel). */
export function paintSky(ctx, w, h, { stars = null, time = 0, drift = 0, top = C.sky0, mid = C.sky1, bottom = C.sky2, reduced = false } = {}) {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, top);
  g.addColorStop(0.55, mid);
  g.addColorStop(1, bottom);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  if (!stars) return;
  ctx.fillStyle = '#fff';
  for (const s of stars) {
    const x = (((s.x * w - drift * (0.4 + s.r * 0.2)) % w) + w) % w;
    const y = s.y * h;
    const a = reduced ? 0.85 : 0.6 + 0.4 * Math.sin(time * 1.6 + s.tw);
    ctx.globalAlpha = a;
    if (s.big) sparkle(ctx, x, y, s.r * 2.6);
    else {
      ctx.beginPath();
      ctx.arc(x, y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
}

/** A four-point sparkle. */
export function sparkle(ctx, x, y, r) {
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.quadraticCurveTo(x, y, x, y + r);
  ctx.quadraticCurveTo(x, y, x - r, y);
  ctx.quadraticCurveTo(x, y, x, y - r);
  ctx.fill();
}

/** A five-point star path centred on (x, y). */
export function starPath(ctx, x, y, r, rot = -Math.PI / 2) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = rot + (i * Math.PI) / 5;
    const k = i % 2 ? r * 0.46 : r;
    ctx[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * k, y + Math.sin(a) * k);
  }
  ctx.closePath();
}

/** The hub's way with a shape: a flat fill, a thick blue line. */
export function ink(ctx, fill, { line = C.line, width = 3 } = {}) {
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (width > 0) {
    ctx.lineWidth = width;
    ctx.strokeStyle = line;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.stroke();
  }
}

/** A far, pale planet of the decor (no line: it stays behind). `kind`: 'ring' | 'moon' | 'plain'. */
export function farPlanet(ctx, x, y, r, { fill = C.pale, kind = 'plain', crater = C.peach } = {}) {
  ctx.save();
  if (kind === 'ring') {
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = Math.max(3, r * 0.16);
    ctx.beginPath();
    ctx.ellipse(x, y, r * 1.6, r * 0.42, -0.35, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  if (kind === 'moon') {
    ctx.fillStyle = crater;
    for (const [dx, dy, k] of [[-0.35, -0.2, 0.22], [0.3, 0.25, 0.16], [0.1, -0.45, 0.1]]) {
      ctx.beginPath();
      ctx.arc(x + dx * r, y + dy * r, k * r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.fillStyle = rgba('#ffffff', 0.5);
  ctx.beginPath();
  ctx.ellipse(x - r * 0.3, y - r * 0.38, r * 0.42, r * 0.2, -0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** A rounded rectangle path. */
export function roundRect(ctx, x, y, w, h, r) {
  const k = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + k, y);
  ctx.arcTo(x + w, y, x + w, y + h, k);
  ctx.arcTo(x + w, y + h, x, y + h, k);
  ctx.arcTo(x, y + h, x, y, k);
  ctx.arcTo(x, y, x + w, y, k);
  ctx.closePath();
}

/** A word that flies up from the game (navy on a white halo — readable on the pale sky). */
export function floatText(ctx, text, x, y, { size = 20, color = C.ink, font, alpha = 1, halo = '#fff' } = {}) {
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.font = `900 ${size}px ${font}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.lineWidth = Math.max(4, size * 0.3);
  ctx.strokeStyle = halo;
  ctx.strokeText(text, x, y);
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
  ctx.restore();
}
