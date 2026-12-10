import { describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { todayParts } from './hubVoice';
import { __gesture, __reset, whenGesture } from './service';

const MANIFEST = JSON.parse(readFileSync(join(__dirname, '../../public/sounds/hub/voice/manifest.json'), 'utf8'));

describe('Zéro on « Aujourd’hui »', () => {
  it('says what the screen says, in its order — never a name', () => {
    expect(todayParts({ lessonId: 'trouver-le-pgcd', started: true })).toEqual(['hello', 'current', 'l-trouver-le-pgcd', 'zeroBack']);
    expect(todayParts({ lessonId: 'trouver-le-pgcd', started: false })).toEqual(['hello', 'next', 'l-trouver-le-pgcd', 'zeroNew']);
    expect(todayParts({})).toEqual(['hello', 'zeroNone']);
  });

  it('every fixed part is a recorded clip', () => {
    for (const id of ['hello', 'current', 'next', 'zeroBack', 'zeroNew', 'zeroNone']) expect(MANIFEST).toHaveProperty(id);
  });

  it('waits for his first gesture, then runs at once ever after', () => {
    __reset();
    const first = vi.fn();
    whenGesture(first);
    expect(first).not.toHaveBeenCalled();
    __gesture();
    expect(first).toHaveBeenCalledTimes(1);
    const later = vi.fn();
    whenGesture(later);
    expect(later).toHaveBeenCalledTimes(1);
  });

  it('a page that left before the gesture is not spoken for', () => {
    __reset();
    const gone = vi.fn();
    whenGesture(gone)();
    __gesture();
    expect(gone).not.toHaveBeenCalled();
  });
});
