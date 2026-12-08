// What a click sounds like on the workbench (`benchSounds.js › soundOf`): every name exists in the lab's instrument.
import { describe, expect, it } from 'vitest';
import { SOUND_NAMES } from '../sound';
import { soundOf } from './benchSounds';

/** A fake element: the selectors it answers to, its data, its text, its siblings. */
const el = (matches, extra = {}) => {
  const me = { dataset: {}, textContent: '', classList: { contains: () => false }, ...extra };
  me.closest = (sel) => (sel.split(',').some((s) => matches.includes(s.trim())) ? me : null);
  return me;
};

describe('the sound of a click in an atelier', () => {
  it('a tab is a drawer, a situation opens, a chip is a note that rises with its place', () => {
    expect(soundOf(el(['[data-lab-tab]']))[0]).toBe('drawer');
    expect(soundOf(el(['[data-lab-situation]']))).toEqual(['open', 0]);
    const chips = [];
    const parentElement = { querySelectorAll: () => chips };
    chips.push(el(['[data-lab-chip]'], { parentElement }), el(['[data-lab-chip]'], { parentElement }));
    expect(soundOf(chips[0])).toEqual(['select', 2]);
    expect(soundOf(chips[1])).toEqual(['select', 3]);
  });
  it('a stepper plays the note of its number, spaces of a grouped number ignored', () => {
    const parentElement = { querySelector: () => ({ textContent: '1 200 €' }) };
    expect(soundOf(el(['[data-lab-step]'], { parentElement }))).toEqual(['click', 1200]);
  });
  it('« Lancer » lights, a way back erases, a quiet button is a small tick', () => {
    expect(soundOf(el(['[data-lab-go]'], { dataset: { labGo: 'run' } }))).toEqual(['on', 0]);
    expect(soundOf(el(['[data-lab-go]'], { dataset: { labGo: 'reset-bricks' } }))).toEqual(['erase', 0]);
    expect(soundOf(el(['.lk-go']))).toEqual(['on', 0]);
    expect(soundOf(el(['.lk-go'], { classList: { contains: () => true } }))).toEqual(['ui', 0]);
    expect(soundOf(el(['button'], { textContent: '6 × 30' }))).toEqual(['tick', 6]);
  });
  it('the bench’s own buttons: the cabinet and the rail are drawers, « Table vide » erases, a tool is left to the bench', () => {
    expect(soundOf(el(['[data-wb-cabinet]']))).toEqual(['drawer', 1]);
    expect(soundOf(el(['[data-wb-clear]']))).toEqual(['erase', 0]);
    expect(soundOf(el(['[data-wb-tool]', 'button']))).toBe(null);
  });
  it('a disabled button and plain decor are silent', () => {
    expect(soundOf(el(['button'], { disabled: true }))).toBe(null);
    expect(soundOf(el([]))).toBe(null);
    expect(soundOf(null)).toBe(null);
  });
  it('plays only sounds the lab has', () => {
    for (const name of ['drawer', 'open', 'click', 'select', 'on', 'erase', 'ui', 'tick', 'hop', 'pair', 'fit'])
      expect(SOUND_NAMES, name).toContain(name);
  });
});
