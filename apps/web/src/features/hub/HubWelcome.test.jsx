import { renderToString } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import HubWelcome from './HubWelcome';
import { __gesture, __reset, setSoundPrefs } from '../../sound/service';

const tour = vi.hoisted(() => ({ active: false }));
vi.mock('../tours/PageTourProvider', () => ({
  usePageTour: () => ({ tour: null, start: () => {}, active: tour.active }),
}));

/**
 * « Bonjour ! ▶ Entrer »: only on a page that still waits for his first gesture, and only with something to play. That
 * the gesture sends it away is looked at in a browser.
 */
describe('the welcome card of a freshly loaded hub', () => {
  const html = () => renderToString(<HubWelcome />);
  const page = (userActivation) => vi.stubGlobal('navigator', { userActivation });
  beforeEach(() => {
    const kept = new Map();
    vi.stubGlobal('localStorage', {
      getItem: (k) => kept.get(k) ?? null,
      setItem: (k, v) => kept.set(k, String(v)),
      removeItem: (k) => kept.delete(k),
    });
    __reset();
    tour.active = false;
    page({ hasBeenActive: false });
  });
  afterEach(() => {
    __reset();
    vi.unstubAllGlobals();
  });

  it('is there before any gesture, and no more after one', () => {
    expect(html()).toContain('Bonjour !');
    expect(html()).toContain('Entrer');
    __gesture();
    expect(html()).toBe('');
  });

  it('is not there once he has touched the app, nor where the browser cannot tell', () => {
    page({ hasBeenActive: true });
    expect(html()).toBe('');
    page(undefined);
    expect(html()).toBe('');
  });

  it('stays away while a page tour is open (the tour hid it), and is back if the tour closes with no gesture', () => {
    tour.active = true;
    expect(html()).toBe('');
    tour.active = false;
    expect(html()).toContain('Entrer');
  });

  it('is not there when the music and the voice are both off: there is nothing to start', () => {
    setSoundPrefs({ music: false, voice: false });
    expect(html()).toBe('');
    setSoundPrefs({ voice: true });
    expect(html()).toContain('Entrer');
  });
});
