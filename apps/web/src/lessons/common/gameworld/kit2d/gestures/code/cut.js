/**
 * KIT2D GESTURES — code/cut.js: A RIBBON OF BLOCKS CUT AT ITS SEAMS (GESTURE_LIBRARY_DESIGN.md §6.5 « cut », on a ribbon of
 * code). A long programme is laid as a folded tape — rows of blocks read left to right, row after row —; the scissors
 * run along it and a seam opens where he lets go (snapped to the nearest seam); a tap on a seam does the same. A seam at
 * a row's end is cuttable: the row break itself is a FOLD, not a seam. It names no world: what a cut means (a piece, its
 * job) is the caller's.
 *
 *   ribbon({ n, x0, y0, bw = 96, bh = 44, gap = 12, perRow = 9, rowGap = 56 }) → Ribbon   PURE
 *     { n, boxes: [[x, y, w, h]] (block i, 0-based), seams: [{ k, at: [x, y], row, fold }] (the seam k lies after block
 *       number k, 1-based, k = 1 … n − 1; `fold`: it is at a row's end), rows, bbox: [x0, y0, x1, y1] }
 *   nearestSeam(rb, at, radius = 40) → k | null   PURE: the seam nearest the point, within `radius` (scene units)
 *   blockAt(rb, at) → i | null                      PURE: the block under the point (0-based)
 *   cut(hand, { id = 'scissors', ribbon: () => Ribbon, radius, onAim(k | null, at), onCut(k, info), pad = 24 })
 *     → Ctl { remove(), lock(on) }   THE VERB: a press anywhere on the ribbon takes the scissors (its zone); every move
 *     aims at the nearest seam (onAim: the world draws the open seam and the scissors); the release cuts there (onCut,
 *     info.source 'drag' | 'tap'); a release far from every seam cuts nothing (onAim(null)).
 */

export function ribbon({ n, x0, y0, bw = 96, bh = 44, gap = 12, perRow = 9, rowGap = 56 }) {
  const boxes = [];
  for (let i = 0; i < n; i += 1) {
    const r = Math.floor(i / perRow);
    const c = i % perRow;
    boxes.push([x0 + c * (bw + gap), y0 + r * rowGap, bw, bh]);
  }
  const seams = [];
  for (let k = 1; k < n; k += 1) {
    const [x, y, w, h] = boxes[k - 1];
    seams.push({ k, at: [x + w + gap / 2, y + h / 2], row: Math.floor((k - 1) / perRow), fold: k % perRow === 0 });
  }
  const rows = Math.ceil(n / perRow);
  const cols = Math.min(n, perRow);
  return {
    n,
    boxes,
    seams,
    rows,
    perRow,
    bbox: [x0, y0, x0 + cols * (bw + gap), y0 + (rows - 1) * rowGap + bh],
  };
}

export function nearestSeam(rb, at, radius = 40) {
  let best = null;
  let bd = Infinity;
  for (const s of rb.seams) {
    const dx = at[0] - s.at[0];
    const dy = at[1] - s.at[1];
    // along a row the seams are near one another: the row counts first (a point in a row cuts in that row)
    const d = Math.hypot(dx, dy * 2);
    if (d < bd) {
      bd = d;
      best = s.k;
    }
  }
  return bd <= radius ? best : null;
}

export function blockAt(rb, at) {
  const i = rb.boxes.findIndex(([x, y, w, h]) => at[0] >= x && at[0] <= x + w && at[1] >= y && at[1] <= y + h);
  return i < 0 ? null : i;
}

export function cut(hand, o) {
  const radius = o.radius ?? 40;
  const pad = o.pad ?? 24;
  const inside = (at) => {
    const [x0, y0, x1, y1] = o.ribbon().bbox;
    return at[0] >= x0 - pad && at[0] <= x1 + pad && at[1] >= y0 - pad && at[1] <= y1 + pad;
  };
  const aim = (at) => {
    const k = nearestSeam(o.ribbon(), at, radius);
    o.onAim?.(k, at);
    return k;
  };
  const reg = hand.register({
    id: o.id ?? 'scissors',
    zone: (at) => inside(at),
    start: (at) => {
      aim(at);
      return { offset: 'keep', at };
    },
    move: (p) => {
      aim(p);
    },
    end: (p) => {
      const k = aim(p);
      if (k !== null) o.onCut(k, { source: 'drag' });
    },
    tap: (at) => {
      const k = aim(at);
      if (k !== null) o.onCut(k, { source: 'tap' });
    },
    cancel: () => o.onAim?.(null, null),
  });
  return { remove: () => reg.remove(), lock: (on) => reg.lock(on) };
}
