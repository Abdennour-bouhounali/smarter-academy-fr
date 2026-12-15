import { describe, it, expect, vi, beforeEach } from 'vitest';

vi.mock('../../services/hubThemeService', () => ({
  fetchHubTheme: vi.fn(),
  saveHubTheme: vi.fn(),
}));

const { saveHubTheme } = await import('../../services/hubThemeService');
const { chooseHubTheme, onHubTheme } = await import('./hubThemes');
const { cachedHubTheme } = await import('./hubThemeId');

beforeEach(() => {
  const store = new Map();
  globalThis.localStorage = {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v)),
    removeItem: (k) => store.delete(k),
  };
  saveHubTheme.mockReset();
});

describe("the student's look", () => {
  it('a choice the server keeps stays on the device', async () => {
    saveHubTheme.mockResolvedValue({ theme: 'encre' });
    await expect(chooseHubTheme('tok', 'encre')).resolves.toBe('encre');
    expect(cachedHubTheme()).toBe('encre');
  });

  it('a choice the server cannot keep goes back to his look and is reported (2026-12-15: the table was missing)', async () => {
    localStorage.setItem('sa_hub_theme', 'doux');
    saveHubTheme.mockRejectedValue(new Error('SQLSTATE[42S02]'));
    const seen = [];
    const off = onHubTheme((id) => seen.push(id));
    await expect(chooseHubTheme('tok', 'verre')).rejects.toThrow();
    off();
    expect(seen).toEqual(['verre', 'doux']);
    expect(cachedHubTheme()).toBe('doux');
  });
});

describe('the type of a look', () => {
  /** a document of one <head>, enough for a <link> to come and go */
  function fakeBody() {
    const byId = new Map();
    const doc = {
      head: { appendChild: (el) => byId.set(el.id, el) },
      getElementById: (id) => byId.get(id) ?? null,
      createElement: () => ({ remove() { byId.delete(this.id); } }),
      count: () => byId.size,
    };
    return { body: { dataset: {}, ownerDocument: doc }, doc };
  }

  it('Nunito is loaded only while a calm look is worn, so « jeu » keeps its type (2026-12-15)', async () => {
    const { wearLook } = await import('./hubThemeId');
    const { body, doc } = fakeBody();
    const font = () => doc.getElementById('sa-look-font');
    wearLook(body, 'jeu');
    expect(body.dataset.hubTheme).toBe('jeu');
    expect(font()).toBeNull();
    wearLook(body, 'doux');
    wearLook(body, 'verre');
    expect(doc.count()).toBe(1);
    expect(font().href).toContain('family=Nunito');
    expect(font().rel).toBe('stylesheet');
    wearLook(body, 'jeu');
    expect(font()).toBeNull();
    wearLook(body, 'encre');
    wearLook(body, null);
    expect(body.dataset.hubTheme).toBeUndefined();
    expect(font()).toBeNull();
  });
});
