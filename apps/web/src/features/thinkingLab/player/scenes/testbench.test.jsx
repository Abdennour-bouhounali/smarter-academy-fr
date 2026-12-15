/**
 * The scene family « testbench » (lesson of method « T · Test »). The repository has no DOM for tests: the scene's
 * logic (`createBench`) is played alone, its drawing (`BenchView`) rendered on the server, both with the lesson's own
 * props. The lesson's numbers are re-computed here from the JSON, independently of the scene's evaluator.
 */
import { readFileSync } from 'node:fs';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, it, expect } from 'vitest';
import { createBench, BenchView, Scene, evalNode, runTest, settledValues, substitute, frNumber, MACHINES } from './testbench';

const LESSON = JSON.parse(readFileSync(new URL('../../../../../../../content/thinking-lab/lessons/5-test.json', import.meta.url), 'utf8'));
const CARDS = LESSON.scene.props.cards;
const BEATS = LESSON.stages.flatMap((s) => s.beats);
const beatsOf = (verb) => BEATS.filter((b) => b[verb] !== undefined);
const typeBeat = (label) => beatsOf('type').find((b) => b.type.label.includes(label)).type;

const tick = () => new Promise((r) => setTimeout(r, 0));
const ticks = async (n = 4) => {
  for (let i = 0; i < n; i += 1) await tick();
};
/** A scene with no wait, and what the shell received. */
function make() {
  const log = [];
  const bench = createBench({ cards: CARDS, sleep: () => Promise.resolve(), fx: (n) => log.push(`fx ${n}`) });
  const ctx = {
    say: (id, mood) => {
      log.push(`say ${id} ${mood ?? ''}`.trim());
      return Promise.resolve();
    },
    hush: () => log.push('hush'),
    zone: (z) => log.push(z ? `zone ${z.kind}` : 'zone -'),
    fx: () => {},
    wait: () => Promise.resolve(),
  };
  return { bench, ctx, log };
}
const draw = (state) => renderToStaticMarkup(<BenchView cards={CARDS} state={state} />);
/** What is SEEN once a gesture is over: no mode, no field, no mark of a past try. */
const seen = (state) => draw({ ...state, mode: null, typed: '', mark: null, miss: null, missDock: null, missStamp: null, still: true });
const watch = (promise) => {
  const w = { done: false };
  promise.then(() => (w.done = true));
  return w;
};
const tryValue = async (bench, v) => {
  bench.gesture.typing(String(v));
  await bench.gesture.test();
};

describe('la leçon « T · Test » — ses nombres, recalculés', () => {
  it('le ticket : 3 croissants à 1,05 € font 315 centimes ; 315 € est hors de la zone possible', () => {
    expect(3 * 105).toBe(typeBeat('centimes').answer);
    expect(typeBeat('centimes').wrongs.map((w) => Number(w.is))).toEqual([105]);
    const sc = CARDS.receipt.scale;
    expect(sc.value).toBe(315);
    expect(sc.value > sc.band[1]).toBe(true);
    expect(3 * 1.05).toBeGreaterThanOrEqual(sc.band[0]);
    expect(3 * 1.05).toBeLessThanOrEqual(sc.band[1]);
  });

  it('(x+3)² = x² + 9 : vraie pour 0 seulement ; (x+3)² = x² + 6x + 9 : vraie pour tout x de −9 à 9', () => {
    const lhs = (x) => (x + 3) * (x + 3); // written again, not the scene's evaluator
    for (let x = -9; x <= 9; x += 1) {
      expect(runTest(CARDS.id1, x).l).toBe(lhs(x));
      expect(runTest(CARDS.id1, x).r).toBe(x * x + 9);
      expect(runTest(CARDS.id1, x).ok).toBe(x === 0); // 6x = 0
      expect(runTest(CARDS.id2, x).r).toBe(x * x + 6 * x + 9);
      expect(runTest(CARDS.id2, x).ok).toBe(true);
    }
    expect(substitute(CARDS.id1.test.left.sub, -2)).toBe('((-2)+3)^2');
    expect(substitute(CARDS.id1.test.right.sub, 2)).toBe('2^2 + 9');
  });

  it('3x − 5 = 10 : 4 donne 7, la solution est 5', () => {
    expect(runTest(CARDS.eq, 4)).toMatchObject({ l: 7, r: 10, ok: false });
    expect((10 + 5) / 3).toBe(5);
    expect(typeBeat('3x - 5').answer).toBe(5);
    expect(runTest(CARDS.eq, 5)).toMatchObject({ l: 10, r: 10, ok: true });
    expect(BEATS.find((b) => b.act === 'swap' && b.args.at !== undefined).args.at).toBe(4);
  });

  it('les cars : 170 ÷ 50 = 3,4 ; il en faut 4 ; 3 cars laissent 20 élèves', () => {
    expect(170 / 50).toBe(3.4);
    expect(Math.ceil(170 / 50)).toBe(typeBeat('cars').answer);
    expect(170 - 3 * 50).toBe(20);
    expect(4 * 50).toBe(200);
    expect(CARDS.bus.text).toContain('3{,}4');
    expect(CARDS.bus.statement).toContain('[[cars|');
  });

  it('la moyenne de 8, 11, 12, 13 est 11 ; 14,5 dépasse toutes les notes', () => {
    const notes = CARDS.mean.scale.dots;
    expect(notes).toEqual([8, 11, 12, 13]);
    const sum = notes.reduce((a, b) => a + b, 0);
    expect(sum).toBe(44);
    expect(sum / notes.length).toBe(typeBeat('moyenne').answer);
    expect(typeBeat('moyenne').wrongs.map((w) => Number(w.is))).toEqual([44]);
    expect(CARDS.mean.scale.band).toEqual([Math.min(...notes), Math.max(...notes)]);
    expect(CARDS.mean.scale.value).toBeGreaterThan(Math.max(...notes));
  });

  it('+20 % puis −20 % : −4 % pour tout prix de 1 à 999 €', () => {
    for (let p = 1; p <= 999; p += 1) {
      const t = runTest(CARDS.pct, p);
      expect(Math.abs(t.l - (p * 96) / 100)).toBeLessThan(1e-9);
      expect(t.ok).toBe(true);
    }
    expect(runTest(CARDS.pct, 100).l).toBeCloseTo(96, 9);
    expect(frNumber(runTest(CARDS.pct, 7).l)).toBe('6,72');
  });

  it('chaque règle a sa valeur entre ses bornes, et la tolérance ne touche pas la zone possible', () => {
    for (const c of Object.values(CARDS).filter((x) => x.scale)) {
      const sc = c.scale;
      expect(sc.value).toBeGreaterThanOrEqual(sc.min);
      expect(sc.value).toBeLessThanOrEqual(sc.max);
      expect(sc.value - sc.tol).toBeGreaterThan(sc.band[1]);
    }
  });

  it('le nœud de calcul : nombre, x, poly, add, mul, pow', () => {
    expect(evalNode({ add: [{ mul: [2, 'x'] }, { pow: [{ poly: [1, 1] }, 2] }] }, 3)).toBe(6 + 16);
    expect(Number.isNaN(evalNode('2*x', 3))).toBe(true); // a string is never evaluated
  });
});

describe('la scène « testbench » — le banc de test', () => {
  it('se dessine avec chaque carte et chaque machine, sans trou', () => {
    for (const key of Object.keys(CARDS)) {
      for (const m of [null, ...MACHINES.map((x) => x.kind)]) {
        const { bench } = make();
        bench.do('show', { card: key, machine: m, tests: CARDS[key].test ? [2, -3] : [], placed: true, hit: CARDS[key].statement ? 'cars' : null, stamp: 'breaks', fix: '$1$ ✓' });
        const html = draw(bench.state);
        expect(html, `${key} ${m}`).not.toMatch(/undefined|NaN|\[object|\[\[/);
        expect(html).toContain(`data-tl-showing="${key}"`);
        expect((html.match(/data-tl-card=/g) ?? []).length).toBe(1);
      }
    }
    const { bench } = make();
    bench.do('show', { card: 'id1', machine: 'swap', tests: [2] });
    const html = draw(bench.state);
    expect(html).toContain('class="katex"');
    expect(html).toContain('data-tl-lamp="no"');
    expect(html).toContain('data-tl-crack="1"');
    expect((html.match(/data-tl-dock=/g) ?? []).length).toBe(3);
    expect(renderToStaticMarkup(<Scene props={LESSON.scene.props} fx={() => {}} />)).toContain('data-tl-scene="testbench"');
  });

  it('chaque action resolve, animée ou instantanée ; un nom inconnu resolve en silence', async () => {
    const names = ['show', 'machine', 'swap', 'place', 'stamp', 'fix', 'clear'];
    const args = { show: { card: 'id1' }, machine: { kind: 'swap' }, swap: { x: 2 }, place: {}, stamp: { as: 'breaks' }, fix: { text: 'x' }, clear: {} };
    for (const instant of [false, true]) {
      const bench = createBench({ cards: CARDS }); // the real clock: the animations must end
      for (const n of names) {
        if (n === 'clear') continue;
        await expect(bench.do(n, { ...args[n], instant })).resolves.toBeUndefined();
      }
      await bench.do('show', { card: 'mean', instant });
      await expect(bench.do('place', { instant })).resolves.toBeUndefined();
      await bench.do('clear', { instant });
      expect(bench.state.card).toBe(null);
      await expect(bench.do('dance', { instant })).resolves.toBeUndefined();
    }
    for (const b of beatsOf('scene')) expect(names).toContain(b.scene);
    for (const b of beatsOf('act')) expect(['feed', 'swap', 'place', 'read', 'stamp']).toContain(b.act);
  });

  it('chaque battement de scène de la leçon se joue en instantané', async () => {
    const { bench } = make();
    for (const b of beatsOf('scene')) await bench.do(b.scene, { ...(b.args ?? {}), instant: true });
    expect(draw(bench.state)).not.toMatch(/undefined|NaN/);
  });

  it('feed : une machine qui ne convient pas dit SA phrase ; la bonne est montée', async () => {
    const { bench, ctx, log } = make();
    await bench.do('show', { card: 'mean' });
    const args = BEATS.find((b) => b.act === 'feed').args;
    const w = watch(bench.act('feed', args, ctx));
    await bench.gesture.feed('swap');
    await bench.gesture.feed('read');
    await ticks();
    expect(w.done).toBe(false);
    expect(log).toEqual(expect.arrayContaining(['say e3fswap bad', 'say e3fread bad']));
    expect(bench.state.machine).toBe(null);
    await bench.gesture.feed('sense');
    await ticks();
    expect(w.done).toBe(true);
    expect(bench.state.machine).toBe('sense');
  });

  it('swap jusqu’à l’échec : hors limites, puis 0 qui réussit, puis un nombre qui casse la carte', async () => {
    const { bench, ctx, log } = make();
    await bench.do('show', { card: 'id1', machine: 'swap' });
    const args = BEATS.find((b) => b.act === 'swap' && b.args.until === 'differ' && b.args.at === undefined).args;
    const w = watch(bench.act('swap', args, ctx));
    await tryValue(bench, 12);
    await tryValue(bench, 'a');
    expect(log.filter((l) => l === 'say range bad')).toHaveLength(2);
    expect(bench.state.tests).toHaveLength(0);
    await tryValue(bench, 0);
    await ticks();
    expect(log).toContain('say e1agree');
    expect(w.done).toBe(false);
    expect(draw(bench.state)).toContain('data-tl-crack="0"');
    await tryValue(bench, -4);
    await ticks();
    expect(w.done).toBe(true);
    expect(log).toContain('say e1crack good');
    expect(bench.state.tests.at(-1)).toMatchObject({ x: -4, l: 1, r: 25, ok: false });
    expect(draw(bench.state)).toContain('data-tl-crack="1"');
  });

  it('swap d’une solution : un autre nombre que 4 dit SA phrase ; 4 casse la carte', async () => {
    const { bench, ctx, log } = make();
    await bench.do('show', { card: 'eq', machine: 'swap' });
    const args = BEATS.find((b) => b.act === 'swap' && b.args.at !== undefined).args;
    const w = watch(bench.act('swap', args, ctx));
    await tryValue(bench, 5);
    expect(log).toContain('say e2other bad');
    expect(bench.state.tests).toHaveLength(0);
    await tryValue(bench, 4);
    await ticks();
    expect(w.done).toBe(true);
    expect(log).toContain('say e2crack good');
  });

  it('swap de n tests : un nombre déjà testé ne compte pas ; n nombres différents → resolve', async () => {
    const { bench, ctx, log } = make();
    await bench.do('show', { card: 'id2', machine: 'swap' });
    const args = BEATS.find((b) => b.act === 'swap' && b.args.n === 3).args;
    const w = watch(bench.act('swap', args, ctx));
    await tryValue(bench, 2);
    await tryValue(bench, 2);
    expect(log).toContain('say same bad');
    await tryValue(bench, -7);
    await ticks();
    expect(w.done).toBe(false);
    await tryValue(bench, 9);
    await ticks();
    expect(w.done).toBe(true);
    expect(log).toContain('say e1three good');
    expect(draw(bench.state)).toContain('data-tl-crack="0"');
  });

  it('place : sa marque trop à gauche ou trop à droite RESTE et dit sa phrase ; à sa place, la carte casse', async () => {
    const { bench, ctx, log } = make();
    await bench.do('show', { card: 'receipt', machine: 'sense', docks: false });
    const args = BEATS.find((b) => b.act === 'place').args;
    const w = watch(bench.act('place', args, ctx));
    await bench.gesture.drop(120);
    expect(log).toContain('say below bad');
    expect(bench.state.mark).toBe(120);
    expect(draw(bench.state)).toContain('data-tl-token="miss"');
    await bench.gesture.drop(390);
    expect(log).toContain('say above bad');
    await ticks();
    expect(w.done).toBe(false);
    await bench.gesture.drop(322);
    await ticks();
    expect(w.done).toBe(true);
    const html = draw(bench.state);
    expect(html).toContain('data-tl-band');
    expect(html).toContain('data-tl-token="no"');
    expect(html).toContain('data-tl-crack="1"');
  });

  it('read : une condition respectée dit SA phrase ; la bonne casse la carte', async () => {
    const { bench, ctx, log } = make();
    await bench.do('show', { card: 'bus', machine: 'read', docks: false });
    const args = BEATS.find((b) => b.act === 'read').args;
    const w = watch(bench.act('read', args, ctx));
    expect(draw(bench.state)).toMatch(/class="tlp-tb-chip can" data-tl-chip="cars"/);
    await bench.gesture.chip('eleves');
    await bench.gesture.chip('places');
    await ticks();
    expect(w.done).toBe(false);
    expect(log).toEqual(expect.arrayContaining(['say e2heleves bad', 'say e2hplaces bad']));
    await bench.gesture.chip('cars');
    await ticks();
    expect(w.done).toBe(true);
    expect(log).toContain('say e2hcars good');
    expect(draw(bench.state)).toContain('ne respecte pas');
  });

  it('stamp : le mauvais tampon dit sa raison et repart ; le bon marque la carte', async () => {
    const { bench, ctx, log } = make();
    await bench.do('show', { card: 'id1', machine: 'swap', tests: [1] });
    const args = BEATS.find((b) => b.act === 'stamp').args;
    const w = watch(bench.act('stamp', args, ctx));
    await bench.gesture.stamp('holds');
    await ticks();
    expect(w.done).toBe(false);
    expect(bench.state.stamp).toBe(null);
    expect(log).toContain('say s1holds bad');
    await bench.gesture.stamp('breaks');
    await ticks();
    expect(w.done).toBe(true);
    expect(draw(bench.state)).toContain('data-tl-imprint="breaks"');
  });

  it('settle laisse ce que laisse son geste, pour chaque act de la leçon', async () => {
    for (const [i, stage] of LESSON.stages.entries()) {
      const beats = stage.beats;
      for (const [k, b] of beats.entries()) {
        if (!b.act) continue;
        const setup = async (bench) => {
          for (const x of beats.slice(0, k)) {
            if (x.scene) await bench.do(x.scene, { ...(x.args ?? {}), instant: true });
            if (x.act) await bench.settle(x.act, x.args ?? {});
          }
        };
        const played = make();
        await setup(played.bench);
        const w = watch(played.bench.act(b.act, b.args ?? {}, played.ctx));
        const g = played.bench.gesture;
        const card = CARDS[played.bench.state.card];
        if (b.act === 'feed') await g.feed(b.args.good[0]);
        if (b.act === 'swap') for (const v of settledValues(card, b.args)) await tryValue(played.bench, v);
        if (b.act === 'place') await g.drop(card.scale.value);
        if (b.act === 'read') await g.chip(b.args.good);
        if (b.act === 'stamp') await g.stamp(b.args.answer);
        await ticks();
        expect(w.done, `étape ${i}, battement ${k} (${b.act})`).toBe(true);
        const settled = make();
        await setup(settled.bench);
        await settled.bench.settle(b.act, b.args ?? {});
        expect(seen(settled.bench.state), `étape ${i}, battement ${k} (${b.act})`).toBe(seen(played.bench.state));
      }
    }
  });

  it('stop : un banc vide, et un act en cours n’écoute plus', async () => {
    const { bench, ctx } = make();
    await bench.do('show', { card: 'id1' });
    const w = watch(bench.act('stamp', { answer: 'breaks', say: {} }, ctx));
    await bench.stop();
    await bench.gesture.stamp('breaks');
    await ticks();
    expect(w.done).toBe(false);
    expect(draw(bench.state)).toContain('data-tl-showing=""');
  });
});
