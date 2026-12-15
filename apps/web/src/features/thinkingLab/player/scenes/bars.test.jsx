// The scene family « bars » (scenes/bars.jsx). No DOM environment in this repository's vitest: the drawing is checked
// by a server render for the three variants of « Les billes de Lina et Tom », and the behaviour — every action, the
// acts, settle, stop, the sandbox — on its React-free core `createBars`, the object the component's ref hands over.
import { describe, it, expect, vi } from 'vitest';
import { renderToString } from 'react-dom/server';
import { Scene, createBars, barNumbers, pieceWidth, pieceLabel, piecesOf, BAR_W, BAR_H } from './bars';

const VARIANTS = [4, 5, 6].map((k) => ({ k: String(k), g: String((k - 1) * (k - 1)), tom: 'Tom', lina: 'Lina' }));
const instantSleep = () => Promise.resolve();
const make = (props = VARIANTS[0]) => {
  const changes = [];
  const fx = vi.fn();
  const scene = createBars({ props, onChange: (v) => changes.push(v), fx, sleep: instantSleep });
  return { scene, changes, fx };
};
const ctx = () => ({ say: vi.fn(() => Promise.resolve()), hush: vi.fn(), zone: vi.fn(), fx: vi.fn(), wait: () => Promise.resolve() });
const settled = async (p) => {
  let done = false;
  p.then(() => (done = true));
  for (let i = 0; i < 30; i += 1) await Promise.resolve();
  return done;
};

describe('the scene « bars » — drawing', () => {
  for (const props of VARIANTS) {
    it(`draws the two bars for k = ${props.k}, with and without the sandbox`, () => {
      for (const sandbox of [null, { target: 2, title: 'Dessine : Lina a deux fois plus de billes que Tom', done: 'stop' }]) {
        const html = renderToString(<Scene props={props} sandbox={sandbox} say={() => Promise.resolve()} hush={() => {}} fx={() => {}} />);
        expect(html).toContain('data-tl-scene="bars"');
        expect(html).toContain(`data-tl-lina="${props.k}"`);
        expect(html).toContain(`${props.g} billes`);
        expect(html).not.toMatch(/NaN|undefined|\[object/);
        expect(html.includes('data-tl-sandbox')).toBe(Boolean(sandbox));
      }
    });
  }

  it('never shows a count of marbles or a part value before the session asks for it', () => {
    for (const props of VARIANTS) {
      const k = Number(props.k);
      const html = renderToString(<Scene props={props} sandbox={null} say={() => {}} hush={() => {}} fx={() => {}} />);
      expect(html).not.toContain(`${2 * k * (k - 1)} billes`);
      expect(html).not.toContain('data-tl-counter');
    }
  });

  it('fits every bar it can draw in its row, and a part still holds its marbles', () => {
    for (const props of VARIANTS) {
      const n = barNumbers(props);
      expect(n.maxParts * n.part).toBeLessThanOrEqual(BAR_W);
      expect(n.k * n.part).toBeLessThanOrEqual(BAR_W); // Tom after the whole gap
      expect(n.part).toBeGreaterThanOrEqual(40);
      expect(n.per).toBe(2 * (n.k - 1)); // a whole number of marbles in a part, even (half a part holds half of them)
      expect(BAR_H).toBeGreaterThanOrEqual(56);
    }
  });

  it('names the pieces by their width', () => {
    expect([1, 2, 3, 4, 5].map(pieceLabel)).toEqual(['½ part', '1 part', '1 part ½', '2 parts', '2 parts ½']);
    expect(piecesOf(['whole', 'half', 'right', 'one'], 5).map((p) => p.h)).toEqual([1, 2, 4, 8]);
    expect(piecesOf(['half', 'one', 'right', 'whole'], 3).map((p) => p.name)).toEqual(['half', 'one', 'whole']); // same width once
    expect(pieceWidth('right', 6)).toBe(5);
  });
});

describe('the scene « bars » — actions', () => {
  it('reads its numbers from its settings, never its own', () => {
    for (const props of VARIANTS) {
      const { scene } = make(props);
      expect(scene.view()).toMatchObject({ lina: Number(props.k), tom: 1, gift: 0, equal: false });
      expect(scene.numbers.g).toBe(Number(props.g));
    }
  });

  it('resolves each documented action, animated and with instant: true', async () => {
    const calls = [
      ['reset', { show: 'none', data: 0, arrow: false }],
      ['show', { what: 'tom', on: true }],
      ['grow', { to: 4 }],
      ['mark', { what: 'tom', on: true }],
      ['data', { n: 3 }],
      ['arrow', { on: true }],
      ['gap', { on: true }],
      ['gift', { piece: 'right' }],
      ['back', {}],
      ['fill', { value: 6, totals: true }],
      ['pour', {}],
      ['move', {}],
    ];
    for (const instant of [false, true]) {
      const { scene } = make();
      for (const [name, args] of calls) await expect(scene.do(name, { ...args, instant })).resolves.toBeUndefined();
      const v = scene.view();
      expect(v).toMatchObject({ lina: 4, gift: 3, data: 3, arrow: true, gap: true, value: 6, totals: true, equal: true });
      expect(v.marks.tom).toBe(true);
      expect(v.tomCount).toBe(15);
      expect(v.linaCount).toBe(15);
    }
  });

  it('grow adds Lina’s parts one by one from an empty row', async () => {
    const { scene, changes, fx } = make(VARIANTS[2]);
    await scene.do('reset', { show: 'tom' });
    expect(scene.view().show).toEqual({ tom: true, lina: false });
    await scene.do('grow', { to: '6' });
    expect(changes.map((c) => c.lina).filter((x, i, a) => a.indexOf(x) === i)).toEqual(expect.arrayContaining([1, 2, 3, 4, 5, 6]));
    expect(scene.view()).toMatchObject({ lina: 6, show: { tom: true, lina: true } });
    expect(fx).toHaveBeenCalledWith('up');
  });

  it('the right piece levels the bars for every variant, and the marbles agree', async () => {
    for (const props of VARIANTS) {
      const k = Number(props.k);
      const g = Number(props.g);
      const { scene } = make(props);
      await scene.do('pour', { instant: true });
      expect(scene.view()).toMatchObject({ tomCount: 2 * (k - 1), linaCount: 2 * k * (k - 1) });
      await scene.do('move');
      const v = scene.view();
      expect(v.equal).toBe(true);
      expect(v.linaCount).toBe(2 * k * (k - 1) - g);
      expect(v.tomCount).toBe(2 * (k - 1) + g);
      expect(v.tomCount).toBe(v.linaCount);
    }
  });

  it('resolves an unknown action quietly', async () => {
    const { scene } = make();
    await expect(scene.do('climb')).resolves.toBeUndefined();
    await expect(scene.act('nothing', {}, ctx())).resolves.toBeUndefined();
  });

  it('stop gives back the problem’s picture', async () => {
    const { scene } = make();
    await scene.do('gift', { piece: 'whole', instant: true });
    await scene.do('pour', { instant: true });
    await scene.do('mark', { what: 'gap', on: true });
    await scene.stop();
    expect(scene.view()).toMatchObject({ lina: 4, tom: 1, gift: 0, marks: {}, value: null, marbles: { tom: false, lina: false }, mode: null, data: 3, arrow: true });
  });
});

describe('the scene « bars » — his gestures', () => {
  it('act build: + and − change Lina’s parts; « prête » hears about HIS bar; the right count resolves', async () => {
    for (const props of VARIANTS) {
      const k = Number(props.k);
      const { scene } = make(props);
      await scene.do('reset', { lina: 1, data: 0, arrow: false });
      const c = ctx();
      const p = scene.act('build', { answer: k, low: 'low', high: 'high', right: 'ok' }, c);
      expect(scene.view().mode).toBe('build');
      expect(c.zone).toHaveBeenCalledWith(expect.objectContaining({ kind: 'label' }));
      scene.gesture.plus();
      scene.gesture.ready();
      expect(c.say).toHaveBeenLastCalledWith('low', 'bad');
      for (let i = 0; i < 10; i += 1) scene.gesture.plus();
      expect(scene.view().lina).toBe(k + 1); // no more than one part too many
      scene.gesture.ready();
      expect(c.say).toHaveBeenLastCalledWith('high', 'bad');
      expect(await settled(p)).toBe(false);
      scene.gesture.minus();
      scene.gesture.ready();
      expect(c.say).toHaveBeenLastCalledWith('ok', 'good');
      expect(await settled(p)).toBe(true);
      scene.gesture.plus(); // once built, the bar stays
      expect(scene.view()).toMatchObject({ lina: k, mode: null });
    }
  });

  it('act give: Sophie’s idea (the whole gap) is shown wrong by the bars themselves', async () => {
    for (const props of VARIANTS) {
      const { scene } = make(props);
      const c = ctx();
      const p = scene.act('give', { pieces: ['whole'], answer: 'whole', right: 'see' }, c);
      expect(scene.view().pieces.map((x) => x.name)).toEqual(['whole']);
      await scene.gesture.drop('whole');
      expect(c.say).toHaveBeenLastCalledWith('see', 'good');
      expect(await settled(p)).toBe(true);
      const v = scene.view();
      expect(v.T).toBeGreaterThan(v.L); // Tom now has more
      expect(v.equal).toBe(false);
    }
  });

  it('act give: a wrong piece shows HIS piece moved and hears low / high; the right one levels and resolves', async () => {
    for (const props of VARIANTS) {
      const k = Number(props.k);
      const { scene, fx } = make(props);
      const c = ctx();
      const p = scene.act('give', { pieces: ['half', 'one', 'right', 'whole'], answer: 'right', low: 'low', high: 'high', right: 'ok', say: { whole: 'twice' } }, c);
      expect(scene.view().pieces.map((x) => x.h)).toEqual([1, 2, k - 1, 2 * (k - 1)]);
      await scene.gesture.drop('half');
      expect(scene.view().gift).toBe(1);
      expect(c.say).toHaveBeenLastCalledWith('low', 'bad');
      await scene.gesture.drop('whole');
      expect(scene.view().gift).toBe(2 * (k - 1)); // the last piece went back first
      expect(c.say).toHaveBeenLastCalledWith('twice', 'bad');
      expect(c.hush).toHaveBeenCalledTimes(2);
      expect(await settled(p)).toBe(false);
      scene.gesture.select('right');
      expect(scene.view().sel).toBe('right');
      await scene.gesture.drop(); // the tapped piece, then a tap on Tom's bar
      expect(c.say).toHaveBeenLastCalledWith('ok', 'good');
      expect(await settled(p)).toBe(true);
      expect(scene.view()).toMatchObject({ gift: k - 1, equal: true, mode: null });
      expect(fx).toHaveBeenCalledWith('win');
      await scene.gesture.drop('half'); // once found, nothing moves
      expect(scene.view().gift).toBe(k - 1);
    }
  });

  it('act give: without a line for it, a piece too big hears « high »', async () => {
    const { scene } = make(VARIANTS[1]);
    const c = ctx();
    scene.act('give', { pieces: ['half', 'whole', 'right'], answer: 'right', low: 'low', high: 'high', right: 'ok' }, c);
    await scene.gesture.drop('whole');
    expect(c.say).toHaveBeenLastCalledWith('high', 'bad');
    await scene.gesture.drop('nothing'); // a piece not offered is ignored
    expect(scene.view().gift).toBe(8);
  });

  it('act pour: each bar touched fills with its marbles; both full resolves', async () => {
    const { scene } = make(VARIANTS[0]);
    const c = ctx();
    const p = scene.act('pour', { right: 'full' }, c);
    scene.gesture.tap('tom');
    expect(scene.view()).toMatchObject({ tomCount: 6, linaCount: null });
    expect(await settled(p)).toBe(false);
    scene.gesture.tap('tom'); // twice changes nothing
    scene.gesture.tap('lina');
    expect(scene.view()).toMatchObject({ tomCount: 6, linaCount: 24, mode: null });
    expect(await settled(p)).toBe(true);
    expect(c.say).toHaveBeenCalledWith('full', 'good');
  });

  it('settle leaves the scene as his finished gesture left it', async () => {
    const { scene } = make(VARIANTS[2]);
    await scene.do('reset', { lina: 1 });
    await scene.settle('build', { answer: 6 });
    expect(scene.view()).toMatchObject({ lina: 6, mode: null });
    await scene.settle('give', { answer: 'whole' });
    expect(scene.view()).toMatchObject({ gift: 10, equal: false });
    await scene.settle('give', { answer: 'right' });
    expect(scene.view()).toMatchObject({ gift: 5, equal: true });
    await scene.settle('pour', {});
    expect(scene.view()).toMatchObject({ tomCount: 35, linaCount: 35 });
  });

  it('the sandbox: he draws « deux fois plus » himself, and hears it once', async () => {
    const { scene } = make(VARIANTS[1]);
    expect(scene.sandbox.step(-1, 2)).toBe(false); // the easy sentence starts from one part each
    expect(scene.view()).toMatchObject({ easy: 1, lina: 1, equal: true, arrow: false, data: 0 });
    expect(scene.sandbox.step(1, 2)).toBe(true);
    expect(scene.view().lina).toBe(2);
    expect(scene.sandbox.step(1, 2)).toBe(false);
    expect(scene.sandbox.step(-1, 2)).toBe(false); // already said once
    for (let i = 0; i < 6; i += 1) scene.sandbox.step(1, 2);
    expect(scene.view().lina).toBe(4);
    scene.sandbox.reset();
    expect(scene.view()).toMatchObject({ easy: 1, lina: 1 });
    await scene.stop();
    expect(scene.view()).toMatchObject({ easy: 0, lina: 5 });
  });
});
