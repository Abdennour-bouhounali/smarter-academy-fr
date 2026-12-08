/**
 * THE HAND of a scene kind drawn in React (GAME_WORLD.md « The scene-kind interface »): a thing taken with the pointer
 * follows it until it is let go. `M.drag` holds what is in his hand (`{ ...start, x, y, moved }`, the scene's own
 * coordinates) while he holds it; the scene draws it with `data-fl-held`.
 *   const hand = handOf(rootRef, M, bump, width?)
 *   hand.follow(e, { stake: 3 }, (at, moved, ev) => …, (at) => …)   from a `pointerdown`; `up` is called when he
 *                                                        lets go, `move` (optional) each time his hand moves
 *   hand.under(ev, 'data-xx-hole')                       the value of that attribute under the pointer, or null
 */
export function handOf(rootRef, M, bump, width = 1080) {
  const toScene = (e) => {
    const r = rootRef.current.getBoundingClientRect();
    const k = r.width / width;
    return { x: (e.clientX - r.left) / k, y: (e.clientY - r.top) / k };
  };
  const follow = (e, start, up, move) => {
    e.preventDefault();
    const p0 = toScene(e);
    M.drag = { ...start, ...p0, moved: false };
    bump();
    const mv = (ev) => {
      const q = toScene(ev);
      M.drag = { ...M.drag, ...q, moved: M.drag.moved || Math.hypot(q.x - p0.x, q.y - p0.y) > 6 };
      move?.(q);
      bump();
    };
    const end = (ev) => {
      window.removeEventListener('pointermove', mv);
      window.removeEventListener('pointerup', end);
      window.removeEventListener('pointercancel', end);
      const dr = M.drag;
      M.drag = null;
      up(toScene(ev), dr.moved, ev);
      bump();
    };
    window.addEventListener('pointermove', mv);
    window.addEventListener('pointerup', end);
    window.addEventListener('pointercancel', end);
  };
  const under = (ev, attr) =>
    document.elementFromPoint(ev.clientX, ev.clientY)?.closest(`[${attr}]`)?.getAttribute(attr) ?? null;
  return { toScene, follow, under };
}
