import { describe, it, expect, vi, beforeEach } from 'vitest';
import { createClips, readingTime } from './clips';

describe('les clips d’un défi raconté', () => {
  beforeEach(() => {
    let n = 0;
    globalThis.URL.createObjectURL = vi.fn(() => `blob:clip-${(n += 1)}`);
    globalThis.URL.revokeObjectURL = vi.fn();
  });

  it('un clip est demandé une seule fois, puis rendu', async () => {
    const fetchClip = vi.fn(() => Promise.resolve(new Blob(['x'])));
    const clips = createClips(fetchClip);
    expect(await clips.url('p1')).toBe('blob:clip-1');
    expect(await clips.url('p1')).toBe('blob:clip-1');
    expect(fetchClip).toHaveBeenCalledTimes(1);
    clips.dispose();
    await Promise.resolve();
    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:clip-1');
  });

  it('un clip refusé vaut null et sera redemandé (une clé fermée puis ouverte)', async () => {
    const fetchClip = vi.fn().mockRejectedValueOnce(new Error('403')).mockResolvedValueOnce(new Blob(['x']));
    const clips = createClips(fetchClip);
    expect(await clips.url('key-1')).toBeNull();
    expect(await clips.url('key-1')).toBe('blob:clip-1');
    expect(await clips.url(null)).toBeNull();
  });

  it('sans voix, une phrase reste le temps de la lire', () => {
    expect(readingTime('Oui.')).toBe(1500);
    expect(readingTime('x'.repeat(100))).toBe(5800);
  });
});
