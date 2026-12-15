// The scene family « ladder » (scenes/ladder.jsx). The repository has no DOM environment for vitest (no jsdom, no
// @testing-library): the drawing is checked by a server render for the three variants of « L’échelle du peintre »,
// and the scene's behaviour — every action, the acts, settle, stop, the sandbox — on its React-free core
// `createLadder`, the very object the component's ref hands to the player.
import { describe, it, expect, vi } from 'vitest';
import { renderToString } from 'react-dom/server';
import { Scene, createLadder, ladderNumbers, angleAt } from './ladder';

// l (m), d (the first placement, cm), and the challenge's derived numbers: the greatest distance (l·cos 65°),
// Sophie's first idea (l·cos 75°)
const CASES = [
  { l: 4, d: 190, ans: 169, c75: 104 },
  { l: 5, d: 240, ans: 211, c75: 129 },
  { l: 8, d: 360, ans: 338, c75: 207 },
];
const VARIANTS = CASES.map(({ l, d }) => ({ l: String(l), d: String(d), lo: 65, hi: 75, who: 'Nadia' }));
const instantSleep = () => Promise.resolve();
const make = (props = VARIANTS[0]) => {
  const fx = vi.fn();
  const scene = createLadder({ props, onChange: () => {}, fx, sleep: instantSleep });
  return { scene, fx };
};
const ctx = () => ({ say: vi.fn(() => Promise.resolve()), hush: vi.fn(), zone: vi.fn(), fx: vi.fn(), wait: () => Promise.resolve() });
const settled = async (p) => {
  let done = false;
  p.then(() => (done = true));
  for (let i = 0; i < 60; i += 1) await Promise.resolve();
  return done;
};
const render = (props, sandbox = null) => renderToString(<Scene props={props} sandbox={sandbox} say={() => Promise.resolve()} hush={() => {}} fx={() => {}} />);

describe('the scene « ladder » — drawing', () => {
  for (const props of VARIANTS) {
    it(`draws the wall and the ladder of ${props.l} m, with and without the sandbox`, () => {
      for (const sandbox of [null, { title: 'Pose le pied de l’échelle', done: 'stop' }]) {
        const html = render(props, sandbox);
        expect(html).toContain('data-tl-scene="ladder"');
        expect(html).toContain(`data-tl-d="${props.d}"`);
        expect(html).toContain('LE COLLÈGE');
        expect(html).not.toMatch(/NaN|undefined|\[object/);
        expect(html.includes('data-tl-sandbox')).toBe(Boolean(sandbox));
        if (sandbox) for (const m of ladderNumbers(props).tries) expect(html).toContain(`data-tl-try="${m}"`);
      }
    });
  }

  it('keeps the angle hidden until it is asked for (question 2 is his to compute)', () => {
    const html = render(VARIANTS[0]);
    expect(html).toContain('data-tl-angle=""');
    expect(html).toContain('>?<');
  });

  it('keeps the ladder inside the yard at every distance it may show', () => {
    for (const props of VARIANTS) {
      const k = ladderNumbers(props);
      for (const m of [...k.tries, k.d]) {
        const r = m / k.cm;
        expect(318 - 380 * r).toBeGreaterThanOrEqual(10); // the foot stays in the yard
        expect(548 - 380 * Math.sqrt(1 - r * r)).toBeGreaterThan(100); // the top stays under the controls
      }
    }
  });
});

describe('the scene « ladder » — its numbers', () => {
  it('reads its numbers from its settings, never its own', async () => {
    for (const [i, props] of VARIANTS.entries()) {
      const { scene } = make(props);
      expect(scene.numbers).toMatchObject({ l: CASES[i].l, cm: 100 * CASES[i].l, d: CASES[i].d });
      await scene.do('angle', { on: true });
      expect(scene.view().deg).toBe(Math.round(angleAt(CASES[i].d, 100 * CASES[i].l)));
    }
  });

  it('colours the challenge’s distances as the rule says, for the three variants', () => {
    for (const { l, d, ans, c75 } of CASES) {
      const band = (m) => {
        const deg = Math.round(angleAt(m, 100 * l));
        return deg >= 65 && deg <= 75;
      };
      expect(band(d)).toBe(false); // question 2: the first placement breaks the rule
      expect(band(ans)).toBe(true); // the greatest distance is still inside…
      expect(band(45 * l)).toBe(false); // …a little farther is not
      expect(band(40 * l)).toBe(true);
      expect(band(c75)).toBe(true); // Sophie's first idea: inside, but not the farthest
      expect(band(35 * l)).toBe(true);
      expect(band(50 * l)).toBe(false);
      const t = ladderNumbers({ l }).tries.map(band);
      expect(t).toContain(true); // the sandbox shows both colours
      expect(t).toContain(false);
      expect(ladderNumbers({ l }).tries).not.toContain(ans); // and never the answer
    }
  });
});

describe('the scene « ladder » — actions', () => {
  it('resolves each documented action, animated and with instant: true', async () => {
    const calls = [
      ['reset', { ladder: false }],
      ['lean', { d: 80 }],
      ['lean', { d: 190 }],
      ['data', { n: 3 }],
      ['angle', { on: true }],
      ['tri', { on: true, roles: true }],
      ['mark', { what: 'band', on: true }],
    ];
    for (const instant of [false, true]) {
      const { scene } = make();
      for (const [name, args] of calls) await expect(scene.do(name, { ...args, instant })).resolves.toBeUndefined();
      expect(scene.view()).toMatchObject({ d: 190, data: 3, angle: true, tri: true, roles: true, deg: 62, inBand: false });
      expect(scene.view().marks.band).toBe(true);
    }
  });

  it('lean brings a ladder in when there is none, and slides its foot', async () => {
    const { scene, fx } = make();
    await scene.do('reset', { ladder: false });
    expect(scene.view().d).toBeNull();
    await scene.do('lean', { d: 104 });
    expect(scene.view()).toMatchObject({ d: 104, pop: false });
    expect(fx).toHaveBeenCalledWith('down');
    expect(scene.view().footX).toBeCloseTo(318 - (380 * 104) / 400, 6); // the drawn ladder keeps its length
    expect(Math.hypot(318 - scene.view().footX, 548 - scene.view().topY)).toBeCloseTo(380, 6);
  });

  it('resolves an unknown action quietly (the player asks every scene for « data »)', async () => {
    const { scene } = make();
    await expect(scene.do('climb')).resolves.toBeUndefined();
    await expect(scene.act('nothing', {}, ctx())).resolves.toBeUndefined();
  });

  it('stop puts the ladder back at the first placement, angle hidden, marks off', async () => {
    const { scene } = make(VARIANTS[1]);
    await scene.do('lean', { d: 100, instant: true });
    await scene.do('tri', { on: true, roles: true });
    await scene.do('angle', { on: true });
    await scene.do('mark', { what: 'dist', on: true });
    await scene.stop();
    expect(scene.view()).toMatchObject({ d: 240, tri: false, roles: false, angle: false, marks: {}, mode: null });
  });
});

describe('the scene « ladder » — his gestures', () => {
  it('act touch: a wrong side hears ITS line and waits; the right one resolves', async () => {
    const { scene } = make();
    const c = ctx();
    const p = scene.act('touch', { answer: 'ladder', right: 'ok', say: { ground: 'side', wall: 'side2' } }, c);
    expect(c.zone).toHaveBeenCalledWith(expect.objectContaining({ kind: 'label' }));
    expect(scene.view()).toMatchObject({ mode: 'touch', among: ['ladder', 'ground', 'wall'], tri: true });
    scene.touch('ground');
    expect(c.say).toHaveBeenLastCalledWith('side', 'bad');
    expect(scene.view().wrong).toBe('ground');
    scene.touch('wall');
    expect(c.say).toHaveBeenLastCalledWith('side2', 'bad');
    scene.touch('foot'); // not offered: nothing
    expect(c.say).toHaveBeenCalledTimes(2);
    expect(await settled(p)).toBe(false);
    scene.touch('ladder');
    expect(c.say).toHaveBeenLastCalledWith('ok', 'good');
    expect(await settled(p)).toBe(true);
    expect(scene.view()).toMatchObject({ mode: null, touched: 'ladder', wrong: null });
    expect(c.hush).toHaveBeenCalledTimes(3);
  });

  it('act touch: a corner offers the two corners; a wrong one without its line hears `wrong`', async () => {
    const { scene } = make();
    const c = ctx();
    const p = scene.act('touch', { answer: 'foot', right: 'ok', wrong: 'no' }, c);
    expect(scene.view().among).toEqual(['foot', 'top']);
    scene.touch('top');
    expect(c.say).toHaveBeenLastCalledWith('no', 'bad');
    scene.touch('foot');
    expect(await settled(p)).toBe(true);
  });

  it('act foot: the ladder goes where HE puts it; low, high, then right resolves', async () => {
    for (const { l, ans } of CASES) {
      const { scene } = make(VARIANTS[CASES.findIndex((x) => x.l === l)]);
      const c = ctx();
      const marks = [40 * l, ans, 45 * l];
      const p = scene.act('foot', { marks: marks.map(String), answer: String(ans), low: 'low', high: 'high', right: 'ok' }, c);
      expect(scene.view()).toMatchObject({ mode: 'foot', offer: marks });
      scene.foot(40 * l);
      await settled(Promise.resolve());
      expect(scene.view()).toMatchObject({ d: 40 * l, angle: true, inBand: true });
      expect(c.say).toHaveBeenLastCalledWith('low', 'bad');
      scene.foot(45 * l);
      await settled(Promise.resolve());
      expect(scene.view()).toMatchObject({ d: 45 * l, inBand: false });
      expect(c.say).toHaveBeenLastCalledWith('high', 'bad');
      scene.foot(123); // not offered
      expect(await settled(p)).toBe(false);
      scene.foot(ans);
      expect(await settled(p)).toBe(true);
      expect(c.say).toHaveBeenLastCalledWith('ok', 'good');
      expect(scene.view()).toMatchObject({ d: ans, deg: 65, inBand: true, mode: null });
    }
  });

  it('settle leaves the scene as his finished gesture left it', async () => {
    const { scene } = make(VARIANTS[2]);
    await scene.settle('touch', { answer: 'ground' });
    expect(scene.view()).toMatchObject({ touched: 'ground', tri: true, mode: null });
    await scene.settle('foot', { answer: '338' });
    expect(scene.view()).toMatchObject({ d: 338, angle: true, deg: 65, mode: null });
  });

  it('the sandbox moves the foot, shows the angle, and tells once both colours were seen', async () => {
    const { scene } = make();
    const [steep, , flat] = scene.numbers.tries;
    expect(await scene.tryAt(steep)).toBe(false); // 78°: orange
    expect(scene.view()).toMatchObject({ d: steep, angle: true, inBand: false });
    expect(await scene.tryAt(140)).toBe(true); // 70°: green — both seen
    expect(await scene.tryAt(flat)).toBe(false); // told once only
    await scene.do('reset');
    expect(scene.view()).toMatchObject({ d: 190, angle: false });
  });
});
