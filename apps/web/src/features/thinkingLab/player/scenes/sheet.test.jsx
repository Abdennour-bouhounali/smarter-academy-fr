/**
 * The scene family « sheet » (lesson of method « S · Scan »). The repository has no DOM for tests: the scene's logic
 * (`createSheet`) is played alone, its drawing (`SheetView`) rendered on the server, both with the lesson's own props.
 */
import { readFileSync } from 'node:fs';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, it, expect } from 'vitest';
import { createSheet, SheetView, Scene } from './sheet';

const LESSON = JSON.parse(readFileSync(new URL('../../../../../../../content/thinking-lab/lessons/1-scan.json', import.meta.url), 'utf8'));
const SHEETS = LESSON.scene.props.sheets;
const ROWS = [1, 2, 3].map((q) => ({ q, top: 120 + (q - 1) * 140, height: 128 }));

const tick = () => new Promise((r) => setTimeout(r, 0));
/** A scene with no wait, and what the shell received. */
function make() {
  const log = [];
  const sheet = createSheet({ sheets: SHEETS, sleep: () => Promise.resolve(), fx: (n) => log.push(`fx ${n}`) });
  const ctx = {
    say: (id, mood) => { log.push(`say ${id} ${mood}`); return Promise.resolve(); },
    hush: () => log.push('hush'),
    zone: (z) => log.push(z ? `zone ${z.kind}` : 'zone -'),
    fx: () => {},
    wait: () => Promise.resolve(),
  };
  return { sheet, ctx, log };
}
const draw = (state) => renderToStaticMarkup(<SheetView sheets={SHEETS} state={state} layout={{ rows: ROWS, top: 90, bot: 540 }} />);
/** What is SEEN: the drawing without the scene's mode (the zone and the glow of a question being asked). */
const seen = (state) => draw({ ...state, mode: null, scanY: null, still: true });
const watch = (promise) => {
  const w = { done: false };
  promise.then(() => (w.done = true));
  return w;
};
const beatsOf = (verb) => LESSON.stages.flatMap((s) => s.beats).filter((b) => b[verb] !== undefined);

describe('la scène « sheet » — la feuille d’exercice', () => {
  it('se dessine avec chacune des feuilles de la leçon, sans trou', () => {
    expect(Object.keys(SHEETS).sort()).toEqual(['ex1', 'ex2', 'ex3', 'stool']);
    for (const key of Object.keys(SHEETS)) {
      const { sheet } = make();
      sheet.do('show', { sheet: key, open: 'all' });
      const html = draw(sheet.state);
      expect(html).not.toMatch(/undefined|NaN|\[object|\[\[|!!/);
      expect(html).toContain(`data-tl-sheet="${key}"`);
      expect((html.match(/data-tl-flap=/g) ?? []).length).toBe(SHEETS[key].questions.length);
    }
    const { sheet } = make();
    sheet.do('show', { sheet: 'ex1' });
    expect(draw(sheet.state)).toContain('class="katex"');
    expect(draw(sheet.state)).toContain('data-tl-word="rect"');
    expect(renderToStaticMarkup(<Scene props={LESSON.scene.props} fx={() => {}} />)).toContain('data-tl-scene="sheet"');
  });

  it('chaque action resolve, animée ou instantanée ; un nom inconnu resolve en silence', async () => {
    const names = ['show', 'open', 'hand', 'strike', 'link', 'tag', 'stool', 'clear'];
    const args = {
      show: { sheet: 'ex1' }, open: { q: 2 }, hand: { q: 1, parts: [{ text: '$1$' }] }, strike: { q: 1 },
      link: { from: 2, to: 1, label: 'x' }, tag: { q: 3, text: 't' }, stool: { state: 'legs' }, clear: {},
    };
    for (const instant of [false, true]) {
      const sheet = createSheet({ sheets: SHEETS }); // the real clock: the animations must end
      await sheet.do('show', { sheet: 'stool' });
      for (const n of names) {
        if (n === 'clear') continue;
        await expect(sheet.do(n, { ...args[n], instant })).resolves.toBeUndefined();
      }
      await sheet.do('clear', { instant });
      expect(sheet.state.sheet).toBe(null);
      await expect(sheet.do('dance', { instant })).resolves.toBeUndefined();
    }
    // every scene beat of the lesson names a documented action
    for (const b of beatsOf('scene')) expect(names).toContain(b.scene);
  });

  it('chaque battement de scène de la leçon se joue en instantané', async () => {
    const { sheet } = make();
    for (const b of beatsOf('scene')) await sheet.do(b.scene, { ...(b.args ?? {}), instant: true });
    expect(draw(sheet.state)).not.toMatch(/undefined|NaN/);
  });

  it('flap : s’ouvre au bon cache, pas à un autre', async () => {
    const { sheet, ctx, log } = make();
    await sheet.do('show', { sheet: 'stool' });
    const w = watch(sheet.act('flap', { q: 2, wrong: 'x' }, ctx));
    sheet.gesture.flap(1);
    await tick();
    expect(w.done).toBe(false);
    expect(sheet.state.open[1]).toBeFalsy();
    expect(log).toContain('say x bad');
    sheet.gesture.flap(2);
    await tick();
    expect(w.done).toBe(true);
    expect(sheet.state.open[2]).toBe(true);
  });

  it('scan : le scanner glissé à moitié ne suffit pas ; jusqu’en bas, tout est lu', async () => {
    const { sheet, ctx, log } = make();
    await sheet.do('show', { sheet: 'ex1', open: [1] });
    const w = watch(sheet.act('scan', { hint: 'h' }, ctx));
    expect(log).toContain('zone label');
    expect(draw(sheet.state)).toContain('data-tl-scanner');
    sheet.gesture.grab();
    sheet.gesture.scanTo(330, ROWS); // past question 2 only
    await tick();
    expect(sheet.state.open[2]).toBe(true);
    expect(sheet.state.open[3]).toBeFalsy();
    expect(w.done).toBe(false);
    sheet.gesture.scanTo(540, ROWS);
    await tick();
    await tick();
    expect(w.done).toBe(true);
    expect(draw(sheet.state)).not.toContain('data-tl-scanner');
    expect(log).toContain('hush');
  });

  it('words : un mot faux entend SA phrase et repart ; tous les bons trouvés → resolve (Exemple 3)', async () => {
    const { sheet, ctx, log } = make();
    await sheet.do('show', { sheet: 'ex3', open: 'all' });
    const args = LESSON.stages[4].beats.find((b) => b.act === 'words').args;
    const w = watch(sheet.act('words', args, ctx));
    await sheet.gesture.word('dev');
    expect(log).toContain('say e3dev bad');
    expect(sheet.state.words.dev).toBeUndefined();
    await sheet.gesture.word('ded');
    expect(w.done).toBe(false);
    expect(sheet.state.links).toHaveLength(1);
    await sheet.gesture.word('mq');
    await tick();
    expect(w.done).toBe(true);
    expect(log).toContain('say e3mq good');
    expect(sheet.state.tags[3]).toBe('arrivée : 2000');
  });

  it('question : la question dont on parle et une autre ne suffisent pas ; la bonne resolve (Exemple 2)', async () => {
    const { sheet, ctx, log } = make();
    await sheet.do('show', { sheet: 'ex2', open: 'all' });
    const args = LESSON.stages[3].beats.find((b) => b.act === 'question').args;
    const w = watch(sheet.act('question', args, ctx));
    expect(draw(sheet.state)).toMatch(/class="tlp-sh-q open src"/);
    await sheet.gesture.question(1);
    await sheet.gesture.question(2);
    await tick();
    expect(w.done).toBe(false);
    expect(log).toEqual(expect.arrayContaining(['say e2self bad', 'say e2q2 bad']));
    await sheet.gesture.question(3);
    await tick();
    expect(w.done).toBe(true);
    expect(log).toContain('say e2q3 good');
  });

  it('settle laisse ce que laisse son geste, pour chaque act de la leçon', async () => {
    for (const [i, stage] of LESSON.stages.entries()) {
      const beats = stage.beats;
      for (const [k, b] of beats.entries()) {
        if (!b.act) continue;
        const setup = async (sheet) => {
          for (const x of beats.slice(0, k)) if (x.scene) await sheet.do(x.scene, { ...(x.args ?? {}), instant: true });
        };
        const played = make();
        await setup(played.sheet);
        const w = watch(played.sheet.act(b.act, b.args ?? {}, played.ctx));
        const g = played.sheet.gesture;
        if (b.act === 'flap') g.flap(b.args.q);
        if (b.act === 'scan') g.scanTo(540, ROWS);
        if (b.act === 'words') for (const key of b.args.good) await g.word(key);
        if (b.act === 'question') await g.question(b.args.answer);
        await tick();
        await tick();
        expect(w.done, `étape ${i}, battement ${k}`).toBe(true);
        const settled = make();
        await setup(settled.sheet);
        await settled.sheet.settle(b.act, b.args ?? {});
        expect(seen(settled.sheet.state), `étape ${i}, battement ${k} (${b.act})`).toBe(seen(played.sheet.state));
      }
    }
  });

  it('stop : une feuille vide, et un act en cours n’écoute plus', async () => {
    const { sheet, ctx } = make();
    await sheet.do('show', { sheet: 'ex2' });
    const w = watch(sheet.act('question', { from: 1, answer: 3, say: {} }, ctx));
    await sheet.stop();
    await sheet.gesture.question(3);
    await tick();
    expect(w.done).toBe(false);
    expect(draw(sheet.state)).toContain('data-tl-sheet=""');
  });
});
