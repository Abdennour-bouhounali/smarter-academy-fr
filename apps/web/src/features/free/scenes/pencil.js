/** THE PENCIL of the free scenes: shapes outlined in navy, and Zéro himself, on the canvas of features/site/pythagore/engine.js. */
export const NAVY = '#0B2A6F';

/** Zéro's own drawings, given a size: a canvas cannot draw an SVG that has none. */
const robots = {};
function robot(mood) {
  if (!robots[mood]) {
    const image = new Image();
    robots[mood] = image;
    fetch(`${import.meta.env.BASE_URL}brand/zero-${mood}.svg`)
      .then((r) => r.text())
      .then((svg) => {
        image.src = `data:image/svg+xml,${encodeURIComponent(svg.replace('<svg ', '<svg width="640" height="680" '))}`;
      })
      .catch(() => delete robots[mood]);
  }
  return robots[mood];
}

/** @param {CanvasRenderingContext2D} c */
export function pencil(c) {
  const trace = (points, close) => {
    c.beginPath();
    points.forEach(([x, y], n) => (n ? c.lineTo(x, y) : c.moveTo(x, y)));
    if (close) c.closePath();
  };
  const ink = (color, width = 3, dash = []) => {
    c.strokeStyle = color;
    c.lineWidth = width;
    c.lineJoin = c.lineCap = 'round';
    c.setLineDash(dash);
    c.stroke();
    c.setLineDash([]);
  };
  const fill = (color) => {
    c.fillStyle = color;
    c.fill();
  };
  const line = (x1, y1, x2, y2, color, width, dash) => {
    trace([
      [x1, y1],
      [x2, y2],
    ]);
    ink(color, width, dash);
  };
  const poly = (points, color, edge = NAVY, width = 3) => {
    trace(points, true);
    fill(color);
    ink(edge, width);
  };
  const disc = (x, y, r, color, edge, width) => {
    c.beginPath();
    c.arc(x, y, Math.max(0, r), 0, 7);
    if (color) fill(color);
    if (edge) ink(edge, width);
  };
  const box = (x, y, w, h, color, r = 0) => {
    c.beginPath();
    c.roundRect(x, y, w, h, r);
    fill(color);
    ink(NAVY, 2.5);
  };
  const fade = (from, to, y0, y1) => {
    const g = c.createLinearGradient(0, y0, 0, y1);
    g.addColorStop(0, from);
    g.addColorStop(1, to);
    return g;
  };
  const lift = (on) => {
    c.shadowColor = on ? 'rgba(11,27,63,.28)' : 'transparent';
    c.shadowBlur = on ? 18 : 0;
    c.shadowOffsetY = on ? 10 : 0;
  };
  /** Zéro standing at (x, ground); `h` his height on the picture. */
  const zero = (mood, x, y, h) => {
    const image = robot(mood);
    const s = h / 155;
    if (image.complete && image.naturalWidth) c.drawImage(image, x - 80 * s, y - 163 * s, 160 * s, 170 * s);
  };

  return { trace, ink, fill, line, poly, disc, box, fade, lift, zero };
}
