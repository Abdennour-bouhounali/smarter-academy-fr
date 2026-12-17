/**
 * « A formula is one line » (owner) — the words of the deck and of the chapter's summary hold in their box, measured:
 *   `data-fit-box="22"`   a text of at most 22 px, set smaller until its own height and its
 *                         column's hold it (14 px at least); a column still too full then
 *                         takes the class `pt-packed`;
 *   `data-fit-height`     a whole block: its `--z` goes down (1 → 0.7) until its height holds, its sizes are written
 *                         `calc(var(--z) * 22px)`;
 *   `data-fit="14"`       ONE line around one inline child: set smaller until it fits; when it would go under that size the
 *                         node takes the class `pt-nofit`, and the page says what happens then (wrap, or hide).
 * A size is never under 14 px on the stage. KaTeX's fonts change the widths once they arrive: measured again then.
 */
import { useLayoutEffect, useRef } from 'react';

const FLOOR = 14;

/** Do the children of a column ask for more than its height? (What overflows a centred column upwards is not scrolled.) */
function packed(box) {
  const css = getComputedStyle(box);
  let need = 0;
  for (const child of box.children)
    if (getComputedStyle(child).position !== 'absolute')
      // a fraction is taller than its line; a name's scroll height counts the lines its clamp hides
      need +=
        Math.max(child.offsetHeight, 'fitBox' in child.dataset ? 0 : child.scrollHeight) +
        (parseFloat(css.rowGap) || 0);
  return need > box.clientHeight - (parseFloat(css.paddingTop) || 0) - (parseFloat(css.paddingBottom) || 0) + 1;
}

function fitBox(node) {
  let size = Number(node.dataset.fitBox);
  const box = node.parentElement;
  box.classList.remove('pt-packed');
  node.style.fontSize = `${size}px`;
  // + 4: the tails of the last line's letters, not a line more
  while ((node.scrollHeight > node.clientHeight + 4 || packed(box)) && size > FLOOR) {
    size -= 0.5;
    node.style.fontSize = `${size}px`;
  }
  if (!packed(box)) return;
  box.classList.add('pt-packed');
  // a tall fraction under a name of two lines: the name alone, whole
  if (packed(box)) box.querySelector('[data-fit]')?.classList.add('pt-nofit');
}

const pad = (css) => (parseFloat(css.paddingLeft) || 0) + (parseFloat(css.paddingRight) || 0);

function fitLine(node) {
  node.style.fontSize = '';
  node.classList.remove('pt-nofit');
  const css = getComputedStyle(node);
  const room = node.clientWidth - pad(css) - 4; // the overhang of an italic letter
  // a formula KaTeX cannot break is wider than its own (wrapped) box: its scroll width says so
  const line = node.firstElementChild;
  const need = () => (line ? Math.max(line.offsetWidth, line.scrollWidth) : node.scrollWidth);
  const shrink = (min) => {
    // more than once: a formula's fixed gaps do not shrink with its letters
    for (let turn = 0; turn < 4 && need() > room + 1; turn++) {
      const size = Math.floor(parseFloat(getComputedStyle(node).fontSize) * (room / need()) * 10) / 10;
      node.style.fontSize = `${Math.max(min, size)}px`;
      if (size < min) return false;
    }
    return true;
  };
  if (room <= 0 || need() <= room + 1 || shrink(Number(node.dataset.fit) || FLOOR)) return;
  node.style.fontSize = '';
  node.classList.add('pt-nofit');
  // on two lines a formula still never breaks: one wider than the box goes down to the floor
  if (need() > room + 1) shrink(FLOOR);
}

function fitHeight(node) {
  let z = 1;
  const lines = () => node.querySelectorAll('[data-fit]').forEach(fitLine);
  node.style.setProperty('--z', z);
  lines();
  while (node.scrollHeight > node.clientHeight + 1 && z > 0.7) {
    z = Math.round((z - 0.05) * 100) / 100;
    node.style.setProperty('--z', z);
    lines();
  }
}

/** @returns a ref for the block whose `data-fit*` nodes are measured, again each time `dep` changes. */
export function useFitMath(dep) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const root = ref.current;
    if (!root) return undefined;
    const fit = () => {
      root.querySelectorAll('[data-fit]').forEach(fitLine);
      root.querySelectorAll('[data-fit-box]').forEach(fitBox);
      root.querySelectorAll('[data-fit-height]').forEach(fitHeight);
    };
    fit();
    let alive = true;
    document.fonts?.ready.then(() => alive && fit());
    const late = [400, 1200].map((ms) => window.setTimeout(fit, ms));
    return () => {
      alive = false;
      late.forEach((timer) => window.clearTimeout(timer));
    };
  }, [dep]);
  return ref;
}
