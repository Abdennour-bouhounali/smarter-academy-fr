/**
 * The scene family « pattern » (lesson of method « 👁 J’observe »). The repository has no DOM for tests: the scene's
 * logic (`createPattern`) is played alone, its drawing (`PatternView`) rendered on the server, both with the lesson's
 * own props — and the lesson's numbers are re-computed from the JSON.
 */
import { readFileSync } from 'node:fs';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, it, expect } from 'vitest';
import { createPattern, PatternView, Scene, figure, patternCount, formulaValue, smallestFactor, oddExpr } from './pattern';

const LESSON = JSON.parse(readFileSync(new URL('../../../../../../../content/thinking-lab/lessons/6-observe.json', import.meta.url), 'utf8'));
const BOARDS = LESSON.scene.props.boards;

const tick = () => new Promise((r) => setTimeout(r, 0));
/** A scene with no wait, and what the shell received. */
function make() {
  const log = [];
  const scene = createPattern({ boards: BOARDS, sleep: () => Promise.resolve(), fx: (n) => log.push(`fx ${n}`) });
  const ctx = {
    say: (id, mood) => { log.push(`say ${id} ${mood}`); return Promise.resolve(); },
    hush: () => log.push('hush'),
    zone: (z) => log.push(z ? `zone ${z.kind}` : 'zone -'),
    fx: () => {},
    wait: () => Promise.resolve(),
  };
  return { scene, ctx, log };
}
const draw = (state) => renderToStaticMarkup(<PatternView boards={BOARDS} state={state} />);
/** What is SEEN once his gesture is over: no mode, nothing in his hand, nothing flashing. */
const seen = (state) => draw({ ...state, mode: null, armed: null, miss: null, still: true });
const watch = (promise) => {
  const w = { done: false };
  promise.then(() => (w.done = true));
  return w;
};
const beatsOf = (verb) => LESSON.stages.flatMap((s) => s.beats).filter((b) => b[verb] !== undefined);
const isPrime = (v) => v > 1 && smallestFactor(v) === v;

describe('la scène « pattern » — le tableau des petits cas', () => {
  it('les figures comptent juste : 2n + 2 chaises, 3n + 1 allumettes, n² carreaux', () => {
    for (let n = 1; n <= 120; n += 1) {
      expect(patternCount('tables', n)).toBe(2 * n + 2);
      expect(patternCount('matches', n)).toBe(3 * n + 1);
      expect(patternCount('odd', n)).toBe(n * n);
      // what stage n adds is drawn new: 2 chairs, 3 sticks, an L of 2n − 1 tiles (stage 1: the whole figure)
      const added = (k) => figure(k, n).items.filter((it) => it.born === n).reduce((s, it) => s + it.w, 0);
      if (n > 1) {
        expect(added('tables')).toBe(2);
        expect(added('matches')).toBe(3);
      }
      expect(added('odd')).toBe(2 * n - 1);
      // the sum of the first n odd numbers, by hand
      expect(Array.from({ length: n }, (_, i) => 2 * i + 1).reduce((a, b) => a + b, 0)).toBe(n * n);
    }
    expect(oddExpr(4)).toBe('1 + 3 + 5 + 7');
    expect(oddExpr(10)).toBe('1 + 3 + … + 19');
  });

  it('les nombres de la leçon, recalculés depuis le JSON', () => {
    const p = BOARDS.primes;
    // n² + n + 11 is prime for n = 1…9 and breaks at n = 10: 121 = 11 × 11
    const values = p.cols.map((n) => formulaValue(p, n));
    expect(values).toEqual([13, 17, 23, 31, 41, 53, 67, 83, 101, 121]);
    for (const v of values.slice(0, 9)) expect(isPrime(v)).toBe(true);
    expect(isPrime(121)).toBe(false);
    expect(smallestFactor(121)).toBe(11);
    expect(10 * 10 + 10).toBe(10 * 11);
    expect(10 * 11 + 11).toBe(11 * 11);
    // every typed answer followed by a far case or a cell equals what the scene counts
    for (const stage of LESSON.stages) {
      const show = stage.beats.find((b) => b.scene === 'show');
      const board = BOARDS[show.args.board];
      stage.beats.forEach((b, i) => {
        if (!b.type) return;
        const next = stage.beats.slice(i + 1).find((x) => x.scene === 'far' || x.scene === 'cell');
        expect(next, `${stage.title}: ${b.type.label}`).toBeTruthy();
        const n = next.args.n;
        const truth = board.kind === 'values' ? formulaValue(board, n) : patternCount(board.kind, n);
        expect(b.type.answer, `${stage.title}: ${b.type.label}`).toBe(truth);
      });
    }
    expect(beatsOf('type').map((b) => b.type.answer)).toEqual([22, 31, 301, 121, 100]);
    // the numbers said aloud
    expect([1, 2, 3].map((n) => patternCount('tables', n))).toEqual([4, 6, 8]);
    expect([1, 2, 3, 4].map((n) => patternCount('matches', n))).toEqual([4, 7, 10, 13]);
    expect([1, 2, 3, 4].map((n) => patternCount('odd', n))).toEqual([1, 4, 9, 16]);
    expect(1 + 3 + 5 + 7 + 9 + 11 + 13 + 15 + 17 + 19).toBe(100);
    expect(10 * 4 - patternCount('tables', 10)).toBe(18); // « 18 chaises de trop »
    expect(LESSON.lines.p3.text).toContain('13, 17, 23, 31, 41');
    expect(LESSON.lines.p4.text).toContain('53, 67, 83, 101');
  });

  it('se dessine avec chacun des tableaux de la leçon, sans trou', () => {
    expect(Object.keys(BOARDS).sort()).toEqual(['chairs', 'matches', 'odd', 'primes']);
    for (const key of Object.keys(BOARDS)) {
      const { scene } = make();
      const b = BOARDS[key];
      const n = b.kind === 'values' ? 10 : b.cols.at(-1);
      scene.do('show', b.kind === 'values' ? { board: key, cells: b.cols, dots: 10 } : { board: key, panels: [1, 2, 3], counts: b.cols, glow: [3], far: n });
      const html = draw(scene.state);
      expect(html).not.toMatch(/undefined|NaN|\[object/);
      expect(html).toContain(`data-tl-board="${key}"`);
      if (b.kind !== 'values') expect(html).toContain(`data-tl-far="${n}"`);
    }
    const { scene } = make();
    scene.do('show', { board: 'primes', cells: [10], dots: 10 });
    const html = draw(scene.state);
    expect(html).toContain('class="katex"');
    expect(html).toContain('11 × 11');
    expect((html.match(/<i style/g) ?? []).length).toBe(121);
    expect(renderToStaticMarkup(<Scene props={LESSON.scene.props} fx={() => {}} />)).toContain('data-tl-scene="pattern"');
  });

  it('chaque action resolve, animée ou instantanée ; un nom inconnu resolve en silence', async () => {
    const names = ['show', 'add', 'count', 'glow', 'far', 'cell', 'dots', 'clear'];
    const args = { show: { board: 'matches' }, add: { n: 2 }, count: { n: 3 }, glow: { n: 2 }, far: { n: 100 }, cell: { n: 4 }, dots: { n: 10 } };
    for (const instant of [false, true]) {
      const scene = createPattern({ boards: BOARDS, sleep: () => Promise.resolve() });
      await scene.do('show', { board: 'matches' });
      for (const n of names) {
        if (n === 'clear') continue;
        await expect(scene.do(n, { ...args[n], instant })).resolves.toBeUndefined();
      }
      expect(scene.state.far).toEqual({ n: 100, k: 100, shown: 301, done: true });
      expect(scene.state.counts[100]).toBe(301);
      await scene.do('clear', { instant });
      expect(scene.state.board).toBe(null);
      await expect(scene.do('dance', { instant })).resolves.toBeUndefined();
    }
    // the real clock: an animation ends
    const real = createPattern({ boards: BOARDS });
    await real.do('show', { board: 'chairs' });
    await expect(real.do('add', { n: 1 })).resolves.toBeUndefined();
    for (const b of beatsOf('scene')) expect(names).toContain(b.scene);
  });

  it('le cas lointain se construit sous ses yeux : le compteur monte jusqu’au bon nombre', async () => {
    const frames = [];
    const scene = createPattern({ boards: BOARDS, sleep: () => Promise.resolve(), onChange: (st) => st.far && frames.push(st.far.shown) });
    await scene.do('show', { board: 'chairs' });
    await scene.do('far', { n: 10 });
    expect(frames.slice(0, 3)).toEqual([4, 6, 8]);
    expect(frames.at(-1)).toBe(22);
    expect(frames.every((v, i) => i === 0 || v >= frames[i - 1])).toBe(true);
  });

  it('chaque battement de scène de la leçon se joue en instantané', async () => {
    const { scene } = make();
    for (const b of beatsOf('scene')) await scene.do(b.scene, { ...(b.args ?? {}), instant: true });
    expect(draw(scene.state)).not.toMatch(/undefined|NaN/);
  });

  it('build : à côté des places, il entend SA phrase ; chaque place remplie → le compte s’écrit, resolve', async () => {
    const { scene, ctx, log } = make();
    await scene.do('show', { board: 'chairs' });
    const w = watch(scene.act('build', { n: 1, hint: 'h', say: { miss: 'miss' } }, ctx));
    expect(log).toContain('zone label');
    let html = draw(scene.state);
    expect((html.match(/data-tl-slot=/g) ?? []).length).toBe(4);
    expect(html).toContain('data-tl-tray');
    scene.gesture.arm({ type: 'piece' });
    expect(scene.state.armed).toEqual({ type: 'piece' });
    await scene.gesture.drop({ type: 'piece' }, null);
    expect(log).toContain('say miss bad');
    for (const id of ['l', 't1', 'b1']) await scene.gesture.drop({ type: 'piece' }, { slot: id });
    await scene.gesture.drop({ type: 'piece' }, { slot: 'l' }); // already filled: nothing
    await tick();
    expect(w.done).toBe(false);
    expect(scene.state.counts[1]).toBeUndefined();
    await scene.gesture.drop({ type: 'piece' }, { slot: 'r' });
    await tick();
    expect(w.done).toBe(true);
    expect(scene.state.counts[1]).toBe(4);
    html = draw(scene.state);
    expect(html).not.toContain('data-tl-slot=');
    expect(html).not.toContain('data-tl-tray');
    // stage 2: only the two new chairs are slots
    const w2 = watch(scene.act('build', { n: 2 }, ctx));
    expect((draw(scene.state).match(/data-tl-slot=/g) ?? []).sort()).toHaveLength(2);
    expect(draw(scene.state)).toContain('data-tl-slot="t2"');
    await scene.gesture.drop({ type: 'piece' }, { slot: 't2' });
    await scene.gesture.drop({ type: 'piece' }, { slot: 'b2' });
    await tick();
    expect(w2.done).toBe(true);
    expect(scene.state.counts[2]).toBe(6);
  });

  it('grow : chaque appui ajoute l’étape suivante et son compte, jusqu’à la dernière', async () => {
    const { scene, ctx } = make();
    await scene.do('show', { board: 'matches', panels: [1], counts: [1] });
    const w = watch(scene.act('grow', { upto: 4 }, ctx));
    expect(draw(scene.state)).toContain('data-tl-grow');
    await scene.gesture.grow();
    await scene.gesture.grow();
    expect(w.done).toBe(false);
    expect(scene.state.counts).toEqual({ 1: 4, 2: 7, 3: 10 });
    await scene.gesture.grow();
    await tick();
    expect(w.done).toBe(true);
    expect(scene.state.panels.map((p) => p.n)).toEqual([1, 2, 3, 4]);
    expect(draw(scene.state)).not.toContain('data-tl-grow');
  });

  it('mark : une pièce ancienne entend `old` ; une pièce nouvelle fait tout briller et resolve', async () => {
    const { scene, ctx, log } = make();
    await scene.do('show', { board: 'matches', panels: [1, 2, 3, 4] });
    const args = LESSON.stages[1].beats.find((b) => b.act === 'mark').args;
    const w = watch(scene.act('mark', args, ctx));
    await scene.gesture.touch(3, 'v3'); // another panel: nothing
    await scene.gesture.touch(4, 'h2');
    await tick();
    expect(w.done).toBe(false);
    expect(log).toContain('say m3old bad');
    expect(log).not.toContain('say m3new good');
    await scene.gesture.touch(4, 'v4');
    await tick();
    expect(w.done).toBe(true);
    expect(log).toContain('say m3new good');
    expect(scene.state.glow[4]).toBe(true);
    expect(draw(scene.state)).toMatch(/tlp-pt-pc glow/);
  });

  it('order : une fiche dans la mauvaise colonne entend SA phrase ; toutes rangées → resolve', async () => {
    const { scene, ctx, log } = make();
    await scene.do('show', { board: 'primes' });
    const args = LESSON.stages[3].beats.find((b) => b.act === 'order').args;
    const w = watch(scene.act('order', args, ctx));
    expect((draw(scene.state).match(/data-tl-card=/g) ?? []).length).toBe(5);
    await scene.gesture.drop({ type: 'card', n: 3 }, { cell: 2 });
    expect(log).toContain('say p2wrong bad');
    expect(scene.state.cells[3]).toBeFalsy();
    for (const n of [3, 1, 5, 2]) await scene.gesture.drop({ type: 'card', n }, { cell: n });
    await tick();
    expect(w.done).toBe(false);
    await scene.gesture.drop({ type: 'card', n: 4 }, { cell: 4 });
    await tick();
    expect(w.done).toBe(true);
    expect(draw(scene.state)).not.toContain('data-tl-card=');
  });

  it('try : chaque case touchée montre sa valeur et son verdict ; toutes → resolve', async () => {
    const { scene, ctx } = make();
    await scene.do('show', { board: 'primes', cells: [1, 2, 3, 4, 5] });
    const w = watch(scene.act('try', { cells: [6, 7, 8, 9] }, ctx));
    await scene.gesture.cell(10); // not asked: nothing
    expect(scene.state.cells[10]).toBeFalsy();
    for (const n of [6, 7, 8]) await scene.gesture.cell(n);
    await tick();
    expect(w.done).toBe(false);
    await scene.gesture.cell(9);
    await tick();
    expect(w.done).toBe(true);
    const html = draw(scene.state);
    expect(html).toContain('101');
    expect((html.match(/class="yes"/g) ?? []).length).toBe(9);
  });

  it('settle laisse ce que laisse son geste, pour chaque act de la leçon', async () => {
    for (const [i, stage] of LESSON.stages.entries()) {
      const beats = stage.beats;
      for (const [k, b] of beats.entries()) {
        if (!b.act) continue;
        const setup = async (scene) => {
          for (const x of beats.slice(0, k)) {
            if (x.scene) await scene.do(x.scene, { ...(x.args ?? {}), instant: true });
            if (x.act) await scene.settle(x.act, x.args ?? {});
          }
        };
        const played = make();
        await setup(played.scene);
        const w = watch(played.scene.act(b.act, b.args ?? {}, played.ctx));
        const g = played.scene.gesture;
        const board = BOARDS[played.scene.state.board];
        if (b.act === 'build') for (const it of figure(board.kind, b.args.n).items.filter((x) => x.born === b.args.n)) await g.drop({ type: 'piece' }, { slot: it.id });
        if (b.act === 'grow') for (let n = 0; n < b.args.upto; n += 1) await g.grow();
        if (b.act === 'mark') await g.touch(b.args.n, figure(board.kind, b.args.n).items.find((x) => x.born === b.args.n).id);
        if (b.act === 'order') for (const n of board.cards) await g.drop({ type: 'card', n }, { cell: n });
        if (b.act === 'try') for (const n of b.args.cells) await g.cell(n);
        await tick();
        await tick();
        expect(w.done, `étape ${i}, battement ${k}`).toBe(true);
        const settled = make();
        await setup(settled.scene);
        await settled.scene.settle(b.act, b.args ?? {});
        expect(seen(settled.scene.state), `étape ${i}, battement ${k} (${b.act})`).toBe(seen(played.scene.state));
      }
    }
  });

  it('stop : un tableau vide, et un act en cours n’écoute plus', async () => {
    const { scene, ctx } = make();
    await scene.do('show', { board: 'primes' });
    const w = watch(scene.act('try', { cells: [6] }, ctx));
    await scene.stop();
    await scene.gesture.cell(6);
    await tick();
    expect(w.done).toBe(false);
    expect(draw(scene.state)).toContain('data-tl-board=""');
  });
});
