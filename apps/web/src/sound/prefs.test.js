import { describe, expect, it } from 'vitest';
import { DEFAULTS, PREF_KEY, apply, fromLegacy, load, musicIn, normalise, voiceIn } from './prefs';

const memory = (init = {}) => {
  const m = new Map(Object.entries(init));
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), m };
};

describe('the student’s sound choices', () => {
  it('a student who never chose gets effects, music and voice on', () => {
    expect(normalise(undefined)).toEqual({ ...DEFAULTS, voiceAt: {}, musicAt: {} });
    expect(fromLegacy(memory())).toMatchObject({ fx: true, music: true, voice: true });
  });

  it('a broken stored value never breaks: the defaults fill what is missing or wrong', () => {
    expect(normalise({ fx: 'no', music: false, voiceAt: { deck: 1, chapter: true } })).toEqual({
      fx: true,
      music: false,
      voice: true,
      voiceAt: { chapter: true },
      musicAt: {},
    });
  });

  it('migrates every old key: a sound turned OFF anywhere stays off', () => {
    expect(fromLegacy(memory({ smarter_world_sound: '0' }))).toMatchObject({ fx: false, music: false, voice: true });
    expect(fromLegacy(memory({ 'madar.muted': '1' }))).toMatchObject({ fx: false, music: false });
    expect(fromLegacy(memory({ 'sa:revision:sound': '0' }))).toMatchObject({ fx: false, music: true });
    expect(fromLegacy(memory({ 'vb-sound': 'off' }))).toMatchObject({ fx: false, music: true });
    expect(fromLegacy(memory({ smarter_effects_enabled: '0' }))).toMatchObject({ fx: false, music: true });
  });

  it('an old key that said ON, or the old default « off » never chosen, gives the new defaults', () => {
    const raw = memory({ smarter_world_sound: '1', 'madar.muted': '0', 'sa:revision:sound': '1', 'vb-sound': 'on', smarter_effects_enabled: '1' });
    expect(fromLegacy(raw)).toMatchObject({ fx: true, music: true, voice: true });
  });

  it('migrates ONCE: the choice is written for his account, and later old keys no longer count', () => {
    const scoped = memory();
    const raw = memory({ 'madar.muted': '1' });
    expect(load(scoped, raw).fx).toBe(false);
    expect(JSON.parse(scoped.getItem(PREF_KEY)).music).toBe(false);
    raw.setItem('madar.muted', '0');
    expect(load(scoped, raw).fx).toBe(false);
  });

  it('mirrors the effects switch into the old keys the frozen lessons still read', () => {
    const scoped = memory();
    const raw = memory();
    load(scoped, raw);
    expect(raw.getItem('smarter_effects_enabled')).toBe('1');
    expect(scoped.getItem('smarter_world_sound')).toBe('1');
  });

  it('reads the worlds’ old key where they kept it: in the account’s storage', () => {
    const scoped = memory({ smarter_world_sound: '0' });
    expect(load(scoped, memory())).toMatchObject({ fx: false, music: false });
  });

  it('outside lessons Zéro speaks on « Aujourd’hui » only, until he turns on a place — and only that place', () => {
    const p = normalise({});
    expect(voiceIn(p, 'today')).toBe(true);
    expect(voiceIn(p, 'deck')).toBe(false);
    const q = apply(p, { voiceAt: { deck: true } });
    expect(voiceIn(q, 'deck')).toBe(true);
    expect(voiceIn(q, 'chapter')).toBe(false);
    expect(voiceIn(q, undefined)).toBe(true); // in a lesson
    const off = apply(q, { voice: false });
    expect([voiceIn(off, 'today'), voiceIn(off, 'deck'), voiceIn(off, undefined)]).toEqual([false, false, false]);
  });

  it('a place plays the music unless he turned it off there; the music switch decides first', () => {
    const p = normalise({});
    expect(musicIn(p, 'deck')).toBe(true);
    expect(musicIn(p, undefined)).toBe(true);
    expect(musicIn(apply(p, { musicAt: { deck: false } }), 'deck')).toBe(false);
    expect(musicIn(apply(p, { music: false, musicAt: { deck: true } }), 'deck')).toBe(false);
  });

  it('a change never touches the old set', () => {
    const p = normalise({});
    const q = apply(p, { fx: false, voiceAt: { games: true } });
    expect(p.fx).toBe(true);
    expect(p.voiceAt).toEqual({});
    expect(q).toMatchObject({ fx: false, voiceAt: { games: true } });
  });
});
