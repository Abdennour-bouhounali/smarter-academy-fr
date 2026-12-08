/**
 * THE SOUND OF EVERY ATELIER (owner, 2026-12-03: « add sound effect partout dans le labo »): one layer on the workbench's
 * surface, so that no atelier plays a sound itself and all of them sound alike. It follows the lab's rule (`sound.js`):
 * a sound says WHAT HAPPENED under the hand, never whether it is right — a number has its note, a tab is a drawer, a
 * situation opens, a « Lancer » lights, an eraser erases, something dragged is taken, HEARD WHILE IT SLIDES and laid, a
 * run that ends rings. « every touch click slide … must have a sound effect » (owner, the same day): whatever answers
 * the hand is heard — a button, a tab, a chip, a drawn thing that can be clicked, a slider, a drag, an arrow key, and
 * the bench's own buttons.
 *   soundOf(target)        what a click on this element sounds like: [name, number] or null (pure: needs only `closest`)
 *   useBenchSounds(play)   the listeners to spread on the surface, and the ref of the surface
 */
import { useEffect, useMemo, useRef } from 'react';

const BACK = /^(reset|clear|undo|restart|again|zero|empty|uncut|untake|back|replant|cut-reset|clear-hunt)/;
const numberIn = (text) => {
  const m = String(text ?? '')
    .replace(/[\s  ]/g, '')
    .match(/\d+/);
  return m ? Number(m[0]) : 0;
};
/** The place of an element among its siblings of the same kind: tabs and chips rise in pitch from left to right. */
const placeOf = (el, attr) => {
  const all = [...(el.parentElement?.querySelectorAll(`[${attr}]`) ?? [])];
  return Math.max(0, all.indexOf(el));
};

export function soundOf(target) {
  const hit = (sel) => target?.closest?.(sel) ?? null;
  if (hit('[data-wb-tool], [data-wb-card]')) return null; // the bench plays « open » itself when a tool comes out
  let el = hit('[data-wb-cabinet], [data-wb-rail-toggle]');
  if (el) return ['drawer', 1];
  el = hit('[data-wb-clear]');
  if (el) return ['erase', 0];
  el = hit('[data-lab-tab]');
  if (el) return ['drawer', placeOf(el, 'data-lab-tab')];
  el = hit('[data-lab-situation]');
  if (el) return ['open', 0];
  el = hit('[data-lab-step]');
  if (el) return ['click', numberIn(el.parentElement?.querySelector('[data-lab-value]')?.textContent)];
  el = hit('[data-lab-chip]');
  if (el) return ['select', placeOf(el, 'data-lab-chip') + 2];
  el = hit('[data-lab-go]');
  if (el) return BACK.test(el.dataset?.labGo ?? '') ? ['erase', 0] : ['on', 0];
  el = hit('.lk-go');
  if (el) return el.classList?.contains('lk-go--quiet') ? ['ui', 0] : ['on', 0];
  el = hit('button, [role="button"]');
  if (el) return el.disabled ? null : ['tick', numberIn(el.textContent)];
  return null;
}

const cursorOf = (el) => (el instanceof Element ? getComputedStyle(el).cursor : '');
const handOn = (el) => cursorOf(el) === 'pointer';
const grabOn = (el) =>
  ['grab', 'grabbing', 'move', 'ew-resize', 'ns-resize', 'col-resize', 'row-resize'].includes(cursorOf(el));

export function useBenchSounds(play) {
  const surface = useRef(null);
  const held = useRef(null);
  const last = useRef(0);
  // a run that ends rings, one that starts hops: every atelier writes its `data-lab-stage` (run / idle) on its root
  useEffect(() => {
    const box = surface.current;
    if (!box || typeof MutationObserver === 'undefined') return undefined;
    const seen = new WeakMap();
    const watch = new MutationObserver((list) => {
      for (const m of list) {
        const now = m.target.getAttribute?.('data-lab-stage');
        if (!m.target.matches?.('[data-lab-tool]') || now === seen.get(m.target)) continue;
        if (seen.has(m.target)) play(now === 'run' ? 'hop' : 'fit', 3);
        seen.set(m.target, now);
      }
    });
    watch.observe(box, { subtree: true, attributes: true, attributeFilter: ['data-lab-stage'] });
    return () => watch.disconnect();
  }, [play]);
  // what is held is heard while it slides (a note that follows the hand) and laid when the pointer comes up, wherever
  useEffect(() => {
    const move = (e) => {
      const from = held.current;
      if (!from) return;
      const far = Math.hypot(e.clientX - from.x, e.clientY - from.y);
      if (far < 6) return;
      from.moved = true;
      const t = Date.now();
      if (t - last.current < 70) return;
      last.current = t;
      play('tick', Math.round(e.clientX / 90) + Math.round((window.innerHeight - e.clientY) / 160));
    };
    const up = () => {
      const from = held.current;
      if (!from) return;
      held.current = null;
      if (from.moved) play('pair', 2);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
    return () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
    };
  }, [play]);
  const on = useMemo(
    () => ({
      onClickCapture: (e) => {
        if (e.target.closest?.('[data-lab-drag]')) return; // a drag has its own sounds
        if (e.target.closest?.('input, select, textarea, label')) return; // a field is heard when its value changes
        // a drawn thing that answers the hand (a node, a cell, a flag) shows a hand: it is heard like a key
        const s = soundOf(e.target) ?? (handOn(e.target) ? ['tick', numberIn(e.target.textContent)] : null);
        if (!s) return;
        // a stepper's note is the number it lands on: read once the atelier has drawn it
        if (s[0] === 'click') {
          const out = e.target.closest('[data-lab-step]').parentElement?.querySelector('[data-lab-value]');
          setTimeout(() => play('click', numberIn(out?.textContent)), 0);
        } else play(s[0], s[1]);
      },
      onPointerDownCapture: (e) => {
        if (e.target.matches?.('input')) return; // a slider is heard by its value
        if (!e.target.closest?.('[data-lab-drag]') && !grabOn(e.target)) return;
        held.current = { x: e.clientX, y: e.clientY, moved: false };
        play('hop', 1);
      },
      onInputCapture: (e) => {
        if (e.target.type !== 'range') {
          if (e.target.matches?.('input, select, textarea')) play('click', numberIn(e.target.value));
          return;
        }
        const t = Date.now();
        if (t - last.current < 55) return;
        last.current = t;
        const { min = 0, max = 100, value } = e.target;
        play('tick', Math.round(((Number(value) - Number(min)) / (Number(max) - Number(min) || 1)) * 14));
      },
      onKeyDownCapture: (e) => {
        if (!e.key.startsWith('Arrow') || !e.target.closest?.('[data-lab-drag], [tabindex]')) return;
        if (e.target.matches?.('input')) return; // its own change is heard
        const t = Date.now();
        if (t - last.current < 55) return;
        last.current = t;
        play('tick', 4);
      },
    }),
    [play],
  );
  return { surface, on };
}
