// « Le grand zoom libre » (atelier `power-winch`): what it computes — every landmark stands at its true order of
// magnitude, every situation reads its own numbers, every writing is exact — and that each view draws its state where
// a walk reads it.
import { describe, expect, it, vi } from 'vitest';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';

vi.mock('katex/dist/katex.min.css', () => ({}));
const Z = await import('./powerAtelier');
const { PowerAtelier } = await import('./tools/PowerAtelier');

const draw = (state) => renderToString(createElement(PowerAtelier, { state, setState: () => {}, lessonCode: 'x' }));
const count = (html, re) => (html.match(re) ?? []).length;
const NB = ' ';

describe('writing powers', () => {
  it('writes the three faces of the same number, exactly', () => {
    expect(Z.facesOf(10, -3)).toEqual({
      power: '10^{-3}',
      fraction: '\\dfrac{1}{10^{3}} = \\dfrac{1}{1\\,000}',
      decimal: '0{,}001',
    });
    expect(Z.facesOf(10, 4)).toEqual({ power: '10^{4}', fraction: null, decimal: '10\\,000' });
    expect(Z.decimalTex(10, -10)).toBe('0{,}000\\,000\\,000\\,1');
    expect(Z.decimalTex(10, 22)).toBe('10\\,000\\,000\\,000\\,000\\,000\\,000\\,000');
    expect(Z.decimalTex(2, -3)).toBe('0{,}125');
    expect(Z.decimalTex(2, -4)).toBe('0{,}062\\,5');
    expect(Z.decimalTex(5, -2)).toBe('0{,}04');
    expect(Z.decimalTex(5, 6)).toBe('15\\,625');
    expect(Z.decimalTex(3, -2)).toBe('\\approx 0{,}111');
    expect(Z.decimalTex(2, 63)).toBe('9\\,223\\,372\\,036\\,854\\,775\\,808');
    expect(Z.decimalTex(7, 0)).toBe('1');
  });
  it('rounds lengths, masses and counts and says so', () => {
    expect(Z.lengthTex(0.0032)).toBe('3{,}2\\ \\text{mm}');
    expect(Z.lengthTex(1.6384)).toBe('\\approx 1{,}64\\ \\text{m}');
    expect(Z.lengthTex(439804651.1104)).toBe('\\approx 440\\,000\\ \\text{km}');
    expect(Z.massTex(0.025 * 1024)).toBe('\\approx 25{,}6\\ \\text{g}');
    expect(Z.countTex(32768)).toBe('32\\,768');
    expect(Z.countTex(2 ** 30)).toContain('1{,}07 \\times 10^{9}');
    expect(Z.countTex(2 ** 30)).toContain('milliard');
    expect(Z.sigTex(0.0123456)).toBe('0{,}012\\,3');
  });
});

describe('the zoom through real things', () => {
  it('has at least 20 true landmarks, each at its order of magnitude, from the atom to beyond the galaxy', () => {
    expect(Z.LANDMARKS.length).toBeGreaterThanOrEqual(20);
    for (const l of Z.LANDMARKS) {
      const n = Math.floor(Math.log10(l.m) + 1e-9);
      const a = l.m / 10 ** n;
      expect(l.e).toBe(a >= 5 ? n + 1 : n);
      expect(l.e).toBeGreaterThanOrEqual(Z.ZOOM[0]);
      expect(l.e).toBeLessThanOrEqual(Z.ZOOM[1]);
    }
    const at = Object.fromEntries(Z.LANDMARKS.map((l) => [l.id, l.e]));
    expect(at).toMatchObject({ atom: -10, virus: -7, redcell: -5, hair: -4, ant: -2, phone: -1, teen: 0, bus: 1 });
    expect(at).toMatchObject({ pitch: 2, eiffel: 2, montblanc: 3, france: 6, earth: 7, moon: 8, sun: 9 });
    expect(at).toMatchObject({ earthsun: 11, solar: 13, lightyear: 16, galaxy: 21, andromeda: 22 });
    const ids = Z.LANDMARKS.map((l) => l.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (let i = 1; i < Z.LANDMARKS.length; i += 1) expect(Z.LANDMARKS[i].m).toBeGreaterThan(Z.LANDMARKS[i - 1].m);
  });
  it('stacks the ruler’s pictures so that no two of one row touch', () => {
    const rows = Z.rulerRows();
    expect(Object.keys(rows)).toHaveLength(Z.LANDMARKS.length);
    expect(Math.max(...Object.values(rows))).toBeLessThanOrEqual(2);
    for (const l of Z.LANDMARKS)
      for (const o of Z.LANDMARKS)
        if (l !== o && rows[l.id] === rows[o.id]) expect(Math.abs(l.e - o.e)).toBeGreaterThanOrEqual(2);
  });
  it('steps from thing to thing and names the prefixes', () => {
    expect(Z.nextLandmark(0, 1)).toBe(1);
    expect(Z.nextLandmark(13, 1)).toBe(16);
    expect(Z.nextLandmark(-10, -1)).toBe(null);
    expect(Z.nextLandmark(22, 1)).toBe(null);
    expect(Z.prefixOf(-3)).toEqual({ name: 'milli', unit: 'mm' });
    expect(Z.prefixOf(9)).toEqual({ name: 'giga', unit: 'Gm' });
    expect(Z.prefixOf(4)).toBe(null);
    expect(Z.wordOf(3)).toBe('mille mètres');
    expect(Z.zoomSet(99)).toBe(22);
    expect(Z.zoomSet(undefined)).toBe(0);
  });
});

describe('« Combien de fois plus grand ? »', () => {
  it('cancels the wheels in pairs and leaves a − b', () => {
    for (let a = -10; a <= 22; a += 4)
      for (let b = -10; b <= 22; b += 3) {
        const c = Z.compareOf(a, b);
        expect(c.k).toBe(a - b);
        const left = (row) => row.filter((w) => !w.gone).length;
        expect(left(c.up) - left(c.down)).toBe(a - b);
        expect(Math.min(left(c.up), left(c.down))).toBe(0);
        expect(c.up.filter((w) => w.gone).length).toBe(c.pairs);
      }
  });
  it('says it in words, the bigger one first', () => {
    const pitch = Z.landmarkOf('pitch');
    const ant = Z.landmarkOf('ant');
    expect(Z.compareSays(pitch, ant)).toBe(`Un terrain de foot est environ $10\\,000$ fois plus grand qu’une fourmi.`);
    expect(Z.compareSays(ant, pitch)).toBe(Z.compareSays(pitch, ant));
    expect(Z.compareSays(Z.landmarkOf('earth'), Z.landmarkOf('teen'))).toContain('$10\\,000\\,000$ fois plus grande');
    expect(Z.compareSays(Z.landmarkOf('andromeda'), Z.landmarkOf('atom'))).toContain('$10^{32}$');
    expect(Z.compareSays(Z.landmarkOf('pitch'), Z.landmarkOf('eiffel'))).toContain('même ordre de grandeur');
    expect(Z.pairSet(null)).toEqual({ a: 'pitch', b: 'ant', slot: 'a' });
  });
});

describe('the winch', () => {
  it('keeps every setting inside its limits', () => {
    expect(Z.winchSet(null)).toEqual({
      base: 10,
      mode: 'wheels',
      up: 2,
      down: 5,
      p: 3,
      q: -5,
      merged: false,
      r: 2,
      times: 3,
    });
    const w = Z.winchSet({ base: 3, up: 99, down: -2, p: 40, times: 9, mode: 'nope' });
    expect([w.base, w.up, w.down, w.p, w.times, w.mode]).toEqual([10, Z.WHEELS, 0, 6, 5, 'wheels']);
  });
  it('simplifying leaves the exponent; merging adds; copying multiplies', () => {
    for (let up = 0; up <= Z.WHEELS; up += 1)
      for (let down = 0; down <= Z.WHEELS; down += 1) {
        const s = Z.simplified({ up, down });
        expect(s.up - s.down).toBe(up - down);
        expect(Math.min(s.up, s.down)).toBe(0);
      }
    expect(Z.winchExp(Z.winchSet({ mode: 'product', p: 4, q: -6 }))).toBe(-2);
    expect(Z.winchExp(Z.winchSet({ mode: 'power', r: -3, times: 4 }))).toBe(-12);
    expect(Z.winchTex(Z.winchSet({ mode: 'product', p: 4, q: -6 }))).toBe(
      '10^{4} \\times 10^{-6} = 10^{4 + (-6)} = 10^{-2}',
    );
    expect(Z.winchTex(Z.winchSet({ mode: 'power', base: 2, r: 3, times: 2 }))).toBe(
      '\\left(2^{3}\\right)^{2} = 2^{3 \\times 2} = 2^{6}',
    );
    expect(Z.winchTex(Z.winchSet(null))).toBe(
      '\\dfrac{10 \\times 10}{10 \\times 10 \\times 10 \\times 10 \\times 10} = 10^{-3}',
    );
    expect(Z.stackOf(-3)).toEqual({ row: 'down', count: 3 });
  });
});

describe('in real life', () => {
  it('offers « À moi » first and at least 8 situations, each consistent', () => {
    expect(Z.SITUATIONS[0].id).toBe('free');
    expect(Z.SITUATIONS.length).toBeGreaterThanOrEqual(9);
    for (const s of Z.SITUATIONS) {
      expect(s.min).toBeLessThan(s.max);
      expect(s.start).toBeGreaterThanOrEqual(s.min);
      expect(s.start).toBeLessThanOrEqual(s.max);
      for (const m of s.marks) {
        expect(m.n).toBeGreaterThanOrEqual(s.min);
        expect(m.n).toBeLessThanOrEqual(s.max);
      }
      for (let n = s.min; n <= s.max; n += 1) {
        const r = s.read(n, s.base ?? 2);
        expect(r.value).toBeTruthy();
        expect(r.says).not.toMatch(/ [:;?!]/);
        expect(r.says).not.toMatch(/NaN|undefined|Infinity/);
      }
    }
    expect(Z.SITUATIONS.some((s) => s.min < 0)).toBe(true);
  });
  it('folds the sheet past a phone, a teenager, the Eiffel Tower and to the Moon at the true fold', () => {
    expect(Z.SITUATIONS.find((s) => s.id === 'paper').marks.map((m) => m.n)).toEqual([11, 15, 22, 42]);
    expect(1e-4 * 2 ** 10).toBeLessThan(0.15);
    expect(1e-4 * 2 ** 41).toBeLessThan(3.844e8);
    expect(Z.foldsFor(1.65)).toBe(15);
  });
  it('reads its own numbers', () => {
    const read = (id, n) => Z.situationOf(id).read(n, 2);
    expect(read('phone', 7).value).toBe(`128\\ \\text{Go}`);
    expect(read('bacteria', 3).says).toContain(`9${NB}h`);
    expect(read('bacteria', 30).says).toContain('18');
    expect(read('pizza', -3).says).toContain('\\dfrac{1}{8}');
    expect(read('pizza', -3).value).toBe('0{,}125');
    expect(read('medicine', -3).says).toContain('62{,}5');
    expect(read('video', 17).value).toContain('10^{8}');
    expect(read('pixels', 11).says).toContain('2^{22}');
    expect(read('sound', 6).says).toContain('conversation');
    expect(Z.soundAt(10)).toContain('casque');
    expect(read('rice', 63).value).toContain('10^{18}');
  });
  it('keeps his situation, his base and his exponent', () => {
    expect(Z.lifeSet({}).sit.id).toBe('paper');
    const l = Z.lifeSet({ sit: 'free', freeBase: 5, life: { free: -2 } });
    expect([l.sit.id, l.base, l.n]).toEqual(['free', 5, -2]);
    expect(Z.lifeSet({ sit: 'pizza', life: { pizza: 7 } }).n).toBe(0);
  });
});

describe('the table', () => {
  it('walks from 1 to aⁿ, one hop a cell', () => {
    expect(Z.chainOf(10, 3).map((h) => h.value)).toEqual(['10', '100', '1\\,000']);
    expect(Z.chainOf(10, -2)).toEqual([
      { op: '\\div 10', value: '0{,}1' },
      { op: '\\div 10', value: '0{,}01' },
    ]);
    expect(Z.chainOf(3, -2).at(-1).value).toBe('\\dfrac{1}{9}');
    expect(Z.chainOf(2, 0)).toEqual([]);
    for (const k of ['zoom', 'wheels', 'product', 'power']) expect(Z.IDEAS[k].length).toBeGreaterThanOrEqual(2);
  });
  it('runs from a⁻⁴ to a⁶, each cell the one before × a', () => {
    for (const a of Z.LIFE_BASES) {
      const row = Z.rowOf(a);
      expect(row.map((c) => c.n)).toEqual([-4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6]);
      expect(row[4].value).toBe('1');
      expect(row[3].value).toBe(`\\dfrac{1}{${a}}`);
    }
    expect(Z.rowOf(10)[0].value).toBe('\\dfrac{1}{10\\,000}');
    expect(Z.tableSet(null)).toEqual({ base: 10, n: 0 });
    expect(Z.tableSays(10, 0)).toContain('10^{0} = 1');
    expect(Z.tableSays(2, -2)).toContain('2^{-2} = \\dfrac{1}{2^{2}}');
  });
});

describe('the atelier on screen', () => {
  it('opens on the zoom, at 10⁰ m: a teenager, its state on its root', () => {
    const html = draw(null);
    expect(html).toContain('data-lab-tool="power-winch"');
    expect(html).toContain('data-lab-view="zoom"');
    expect(html).toContain('data-lab-n="0"');
    expect(html).toContain('data-lab-thing="teen"');
    expect(html).toContain('data-lab-zoom="in"');
    expect(html).toContain('data-lab-zoom="out"');
    expect(count(html, /data-lab-landmark="/g)).toBe(Z.LANDMARKS.length);
    for (const v of Z.VIEWS) expect(html).toContain(`data-lab-tab="${v.id}"`);
  });
  it('writes the prefix of 10⁻³ m', () => {
    const html = draw({ zoom: -3 });
    expect(html).toContain('data-lab-prefix="milli"');
    expect(html).toContain('data-lab-face="fraction"');
  });
  it('compares the pitch and the ant: 10⁴', () => {
    const html = draw({ view: 'compare' });
    expect(html).toContain('data-lab-a="2"');
    expect(html).toContain('data-lab-b="-2"');
    expect(html).toContain('data-lab-ratio="4"');
    expect(html).toContain('data-lab-slot="a"');
    expect(html).toContain('data-lab-swap');
  });
  it('draws the winch with its wheels, its cabin and the « Simplifier » button', () => {
    const html = draw({ view: 'winch' });
    expect(html).toContain('data-lab-up="2"');
    expect(html).toContain('data-lab-down="5"');
    expect(html).toContain('data-lab-n="-3"');
    expect(html).toContain('data-lab-cabin="-3"');
    expect(count(html, /data-lab-wheel="up"/g)).toBe(2);
    expect(count(html, /data-lab-wheel="down"/g)).toBe(5);
    expect(html).toContain('data-lab-go');
    expect(html).toContain('data-lab-add="up"');
    expect(html).toContain('data-lab-remove="down"');
    const prod = draw({ view: 'winch', winch: { mode: 'product', merged: true } });
    expect(prod).toContain('data-lab-stack="merged"');
    expect(prod).toContain('data-lab-n="-2"');
    const pow = draw({ view: 'winch', winch: { mode: 'power', r: -2, times: 3 } });
    expect(pow).toContain('data-lab-n="-6"');
    expect(count(pow, /data-lab-stack="copy-/g)).toBe(3);
  });
  it('shows each situation with its picture and its slider', () => {
    for (const s of Z.SITUATIONS) {
      const html = draw({ view: 'life', life: { sit: s.id } });
      expect(html).toContain(`data-lab-situation="${s.id}"`);
      expect(html).toContain('data-lab-slider="n"');
      expect(html).toContain(`data-lab-n="${s.start}"`);
      expect(html).toContain(`data-lab-picture="${s.id}"`);
    }
  });
  it('lights the cell he chose in the table', () => {
    const html = draw({ view: 'table', table: { tbase: 2, tn: -1 } });
    expect(html).toContain('data-lab-base="2"');
    expect(html).toContain('data-lab-n="-1"');
    expect(count(html, /data-lab-cell="/g)).toBe(11);
    expect(html).toContain('data-lab-chain="-1"');
    expect(html).toMatch(/is-on[^"]*" [^>]*data-lab-cell="-1"/);
  });
});
