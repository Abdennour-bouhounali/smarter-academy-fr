/**
 * SVG DRAWINGS AS CANVAS SPRITES — the games draw on a canvas, the look is drawn in SVG (the hub's own strokes: a thick
 * blue line, flat pale fills). A drawing is decoded ONCE, baked in an offscreen canvas at twice its size, then stamped.
 * Until it is ready (a few milliseconds) and where images never load (tests), `stamp` draws nothing and says so.
 */
const cache = new Map();

/**
 * @param key   a name unique to (drawing, size)
 * @param svg   the SVG document, or a function that returns it (called once)
 * @param w,h   the sprite's size in CSS pixels at scale 1
 */
export function sprite(key, svg, w, h) {
  let s = cache.get(key);
  if (s) return s;
  s = { w, h, canvas: null, ready: false };
  cache.set(key, s);
  if (typeof Image === 'undefined' || typeof document === 'undefined') return s;
  try {
    const text = (typeof svg === 'function' ? svg() : svg).replace('<svg ', `<svg width="${w * 2}" height="${h * 2}" `);
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      try {
        const c = document.createElement('canvas');
        c.width = Math.ceil(w * 2);
        c.height = Math.ceil(h * 2);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        s.canvas = c;
        s.ready = true;
      } catch {
        // No canvas here: the game draws its plain shapes instead.
      }
    };
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(text)}`;
  } catch {
    // Same: no picture, the caller's fallback stays.
  }
  return s;
}

/**
 * Stamp a sprite centred on (x, y) — or anchored: `ax`, `ay` in 0…1 of its box.
 * `size` = its width on screen (the height follows), `rot` in radians, `flip` mirrors it left-right.
 * Returns false while the drawing is not ready, so the caller can draw a stand-in.
 */
export function stamp(ctx, s, x, y, { size = s.w, rot = 0, flip = false, alpha = 1, ax = 0.5, ay = 0.5, squashX = 1, squashY = 1 } = {}) {
  if (!s?.ready) return false;
  const k = size / s.w;
  const w = s.w * k * squashX;
  const h = s.h * k * squashY;
  ctx.save();
  ctx.translate(x, y);
  if (rot) ctx.rotate(rot);
  if (flip) ctx.scale(-1, 1);
  if (alpha !== 1) ctx.globalAlpha *= alpha;
  ctx.drawImage(s.canvas, -w * ax, -h * ay, w, h);
  ctx.restore();
  return true;
}

/** A whole SVG document from a body. */
export const svgDoc = (box, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}">${body}</svg>`;
