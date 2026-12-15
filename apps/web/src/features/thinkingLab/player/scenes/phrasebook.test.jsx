/**
 * The scene family « phrasebook » (lesson of method « M · Traduis »). The repository has no DOM for tests: the scene's
 * logic (`createPhrasebook`) is played alone, its drawing (`PhrasebookView`) rendered on the server, both with the
 * lesson's own props; the lesson's numbers are re-computed from its JSON.
 */
import { readFileSync } from 'node:fs';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, it, expect } from 'vitest';
import { createPhrasebook, cutsOf, wordsOf, segmentsOf, PhrasebookView, Scene } from './phrasebook';

const LESSON = JSON.parse(readFileSync(new URL('../../../../../../../content/thinking-lab/lessons/2-translate.json', import.meta.url), 'utf8'));
const PAGES = LESSON.scene.props.pages;

const tick = () => new Promise((r) => setTimeout(r, 0));
const settleDown = async () => {
  for (let i = 0; i < 6; i += 1) await tick();
};
/** A scene with no wait, and what the shell received. */
function make() {
  const log = [];
  const pb = createPhrasebook({ pages: PAGES, sleep: () => Promise.resolve(), fx: (n) => log.push(`fx ${n}`) });
  const ctx = {
    say: (id, mood) => {
      log.push(`say ${id} ${mood}`);
      return Promise.resolve();
    },
    hush: () => log.push('hush'),
    zone: (z) => log.push(z ? `zone ${z.kind}` : 'zone -'),
    fx: () => {},
    wait: () => Promise.resolve(),
  };
  return { pb, ctx, log };
}
const draw = (state) => renderToStaticMarkup(<PhrasebookView pages={PAGES} state={state} />);
/** What is SEEN once his gesture is over: the drawing without the mode (the zone, the tray, a selection). */
const seen = (state) => draw({ ...state, mode: null, sel: null, bounce: null, miss: null, still: true });
const watch = (promise) => {
  const w = { done: false };
  promise.then(() => (w.done = true));
  return w;
};
const beatsOf = (verb) => LESSON.stages.flatMap((s) => s.beats).flatMap((b) => [b, ...(b.with ?? [])]).filter((b) => b[verb] !== undefined);
const stageAct = (i, name, n = 0) => LESSON.stages[i].beats.filter((b) => b.act === name)[n].args;

// ── the maths of the lesson, re-computed ──
/** A tile's LaTeX → a JS expression of x (only what the lesson writes: ×, implicit products, decimal comma). */
const js = (tex) =>
  String(tex)
    .replace(/\$/g, '')
    .replace(/\\times/g, '*')
    .replace(/\\,/g, '')
    .replace(/\{,\}/g, '.')
    .replace(/(\d)\s*([x(])/g, '$1*$2')
    .replace(/\^2/g, '**2');
const val = (expr, x = 0) => Function('x', `return (${expr});`)(x);
/** The brouillon line of a bench, with a tile in each slot (`pick`: other tiles than the right ones). */
const lineOf = (key, pick = {}) => {
  const pg = PAGES[key];
  return pg.line
    .filter((it) => String(it).startsWith('@'))
    .map((it) => {
      const k = it.slice(1);
      return js(pg.tiles[pick[k] ?? pg.answers[k]]);
    })
    .join(' ');
};
const holds = (line, x) => {
  const [l, r] = line.split('=');
  return Math.abs(val(l, x) - val(r, x)) < 1e-9;
};
const typed = (i) => LESSON.stages[i].beats.find((b) => b.type).type;

describe('la scène « phrasebook » — l’établi de traduction', () => {
  it('se dessine avec chacune des pages de la leçon, sans trou', () => {
    expect(Object.keys(PAGES).sort()).toEqual(['cake', 'dict', 'ex1', 'ex3']);
    for (const key of Object.keys(PAGES)) {
      const { pb } = make();
      pb.do('show', { page: key, done: true, linked: 'all' });
      const html = draw(pb.state);
      expect(html).not.toMatch(/undefined|NaN|\[object|\[\[|@/);
      expect(html).toContain(`data-tl-page="${key}"`);
      expect(html).toContain('class="katex"');
      if (PAGES[key].kind === 'dict') expect((html.match(/data-tl-linked="1"/g) ?? []).length).toBe(PAGES[key].rows.length);
      else expect((html.match(/data-tl-slot=/g) ?? []).length).toBe(Object.keys(PAGES[key].answers).length);
    }
    expect(renderToStaticMarkup(<Scene props={LESSON.scene.props} fx={() => {}} />)).toContain('data-tl-scene="phrasebook"');
  });

  it('la phrase : morceaux, mots, coupes justes', () => {
    expect(segmentsOf(PAGES.cake.sentence).filter((s) => s.key).map((s) => s.key)).toEqual(['dbl', 'plus']);
    expect(wordsOf('le double de $x$, plus 3')).toEqual(['le', 'double', 'de', '$x$,', 'plus', '3']);
    expect(cutsOf(PAGES.cake).good).toEqual(['dbl.end']);
    expect(cutsOf(PAGES.ex1).good).toEqual(['nb.end', 'dbl.end', 'plus.end']);
    expect(cutsOf(PAGES.ex3).good).toEqual(['moins.end', 'fois.end']);
    // every answer is a tile of its page, every piece has its answer, every row's math is a tile
    for (const pg of Object.values(PAGES)) {
      if (pg.kind === 'dict') for (const r of pg.rows) expect(pg.tiles[r.math], r.key).toBeTruthy();
      else {
        expect(Object.keys(pg.answers).sort()).toEqual(cutsOf(pg).pieces.slice().sort());
        for (const t of Object.values(pg.answers)) expect(pg.tiles[t]).toBeTruthy();
      }
    }
  });

  it('chaque action resolve, animée ou instantanée ; un nom inconnu resolve en silence', async () => {
    const names = ['show', 'pour', 'fill', 'lock', 'clear'];
    const args = { show: { page: 'cake' }, pour: { grams: 300, tone: 'bad', note: 'x' }, fill: { piece: 'dbl' }, lock: {} };
    for (const instant of [false, true]) {
      const pb = createPhrasebook({ pages: PAGES }); // the real clock: the animations must end
      await pb.do('show', { page: 'cake', instant });
      for (const n of ['pour', 'fill', 'lock']) await expect(pb.do(n, { ...args[n], instant })).resolves.toBeUndefined();
      expect(pb.state.filled.dbl).toBe('t2x100');
      expect(pb.state.scale.grams).toBe(300);
      await pb.do('clear', { instant });
      expect(pb.state.page).toBe(null);
      await expect(pb.do('dance', { instant })).resolves.toBeUndefined();
    }
    for (const b of beatsOf('scene')) expect(names).toContain(b.scene);
    for (const b of beatsOf('act')) expect(['cut', 'build', 'link']).toContain(b.act);
  });

  it('chaque battement de scène de la leçon se joue en instantané', async () => {
    const { pb } = make();
    for (const b of beatsOf('scene')) {
      await pb.do(b.scene, { ...(b.args ?? {}), instant: true });
      expect(draw(pb.state)).not.toMatch(/undefined|NaN/);
    }
  });

  it('cut : une coupe au milieu d’un morceau entend SA phrase ; la bonne coupe colore les morceaux (la situation)', async () => {
    const { pb, ctx, log } = make();
    await pb.do('show', { page: 'cake', cut: false });
    expect(draw(pb.state)).not.toContain('data-tl-slot');
    const w = watch(pb.act('cut', stageAct(0, 'cut'), ctx));
    const html = draw(pb.state);
    expect(html).toContain('data-tl-gap="dbl.2"');
    expect(html).toContain('data-tl-gap="dbl.end"');
    await pb.gesture.gap('dbl.2');
    await pb.gesture.gap('plus.1');
    await tick();
    expect(w.done).toBe(false);
    expect(log).toEqual(expect.arrayContaining(['say cutdbl bad', 'say cutplus bad']));
    expect(pb.state.cuts['dbl.2']).toBeFalsy();
    await pb.gesture.gap('dbl.end');
    await settleDown();
    expect(w.done).toBe(true);
    expect(pb.state.cut).toBe(true);
    expect(draw(pb.state)).toContain('data-tl-slot="dbl"');
  });

  it('cut : la phrase générale « * » quand le morceau n’a pas la sienne (exemple 3)', async () => {
    const { pb, ctx, log } = make();
    await pb.do('show', { page: 'ex3', cut: false });
    const w = watch(pb.act('cut', stageAct(4, 'cut'), ctx));
    await pb.gesture.gap('moins.1');
    await pb.gesture.gap('fois.0');
    expect(log).toEqual(expect.arrayContaining(['say e3cm bad', 'say e3c bad']));
    await pb.gesture.gap('moins.end');
    await tick();
    expect(w.done).toBe(false);
    await pb.gesture.gap('fois.end');
    await settleDown();
    expect(w.done).toBe(true);
  });

  it('build : une tuile fausse repart avec SA phrase ; une tuile d’un autre morceau entend « misplaced » ; tout juste → la ligne se verrouille (la situation)', async () => {
    const { pb, ctx, log } = make();
    await pb.do('show', { page: 'cake' });
    const w = watch(pb.act('build', stageAct(0, 'build'), ctx));
    expect(draw(pb.state)).toContain('data-tl-tray');
    await pb.gesture.drop('t2x150', 'dbl');
    expect(log).toContain('say t2x150 bad');
    expect(pb.state.filled.dbl).toBeUndefined();
    await pb.gesture.drop('tp50', 'dbl');
    expect(log).toContain('say mis bad');
    await pb.gesture.drop('t100p2', 'dbl');
    await pb.gesture.drop('tx50', 'plus');
    expect(log).toEqual(expect.arrayContaining(['say tp2 bad', 'say tx50 bad']));
    await pb.gesture.drop('t2x100', 'dbl');
    await tick();
    expect(w.done).toBe(false);
    expect(pb.state.locked).toBe(false);
    await pb.gesture.drop('tp50', 'plus');
    await settleDown();
    expect(w.done).toBe(true);
    expect(pb.state.locked).toBe(true);
    expect(log).toContain('say lock1 good');
    expect(draw(pb.state)).toContain('data-tl-locked="1"');
  });

  it('build : toucher une tuile puis une case, ou une case puis une tuile (exemple 1)', async () => {
    const { pb, ctx, log } = make();
    await pb.do('show', { page: 'ex1' });
    const w = watch(pb.act('build', stageAct(1, 'build'), ctx));
    pb.gesture.tile('tx');
    expect(pb.state.sel).toEqual({ kind: 'tile', key: 'tx' });
    expect(draw(pb.state)).toContain('data-tl-sel="1"');
    await pb.gesture.target('nb');
    expect(pb.state.filled.nb).toBe('tx');
    pb.gesture.target('dbl');
    await pb.gesture.tile('t2xp3');
    expect(log).toContain('say e1par bad');
    expect(pb.state.sel).toBe(null);
    await pb.gesture.drop('t2x', 'dbl');
    await pb.gesture.drop('tp17', 'plus');
    expect(log).toContain('say e1p17 bad');
    await pb.gesture.drop('tp3', 'plus');
    await pb.gesture.drop('te17', 'eq');
    await settleDown();
    expect(w.done).toBe(true);
    expect(log).toContain('say e1lock good');
  });

  it('link : un piège entend SA phrase, une traduction d’une autre ligne « dmis » ; tout relié → resolve (exemple 2)', async () => {
    const { pb, ctx, log } = make();
    const show = LESSON.stages[3].beats.find((b) => b.scene === 'show').args;
    await pb.do('show', show);
    const w = watch(pb.act('link', stageAct(3, 'link'), ctx));
    const html = draw(pb.state);
    expect((html.match(/data-tl-tile=/g) ?? []).length).toBe(show.pool.length);
    expect(html).not.toContain('data-tl-row="moins"');
    await pb.gesture.drop('mp20', 'prix');
    await pb.gesture.drop('mpyth', 'rect');
    await pb.gesture.drop('mcons2', 'cons');
    await pb.gesture.drop('m2n', 'prix');
    expect(log).toEqual(expect.arrayContaining(['say mp20 bad', 'say mpyth bad', 'say mcons bad', 'say dmis bad']));
    expect(pb.state.linked).toEqual([]);
    pb.gesture.target('prix');
    await pb.gesture.tile('mx12');
    await pb.gesture.drop('mrect', 'rect');
    await pb.gesture.drop('mcons', 'cons');
    await tick();
    expect(w.done).toBe(false);
    await pb.gesture.drop('m2n', 'pair');
    await settleDown();
    expect(w.done).toBe(true);
    expect(log).toEqual(expect.arrayContaining(['say dprix good', 'say drect good', 'say dcons good', 'say dpair good']));
  });

  it('settle laisse ce que laisse son geste, pour chaque act de la leçon', async () => {
    for (const [i, stage] of LESSON.stages.entries()) {
      const beats = stage.beats;
      for (const [k, b] of beats.entries()) {
        if (!b.act) continue;
        const setup = async (pb) => {
          for (const x of beats.slice(0, k)) {
            if (x.scene) await pb.do(x.scene, { ...(x.args ?? {}), instant: true });
            if (x.act) await pb.settle(x.act, x.args ?? {});
          }
        };
        const played = make();
        await setup(played.pb);
        const w = watch(played.pb.act(b.act, b.args ?? {}, played.ctx));
        const g = played.pb.gesture;
        const st = played.pb.state;
        const pg = PAGES[st.page];
        if (b.act === 'cut') for (const id of cutsOf(pg).good) await g.gap(id);
        if (b.act === 'build') for (const [piece, tile] of Object.entries(pg.answers)) await g.drop(tile, piece);
        if (b.act === 'link') for (const r of pg.rows.filter((x) => !st.rows || st.rows.includes(x.key))) if (!st.linked.includes(r.key)) await g.drop(r.math, r.key);
        await settleDown();
        expect(w.done, `étape ${i}, battement ${k}`).toBe(true);
        const settled = make();
        await setup(settled.pb);
        await settled.pb.settle(b.act, b.args ?? {});
        expect(seen(settled.pb.state), `étape ${i}, battement ${k} (${b.act})`).toBe(seen(played.pb.state));
      }
    }
  });

  it('stop : un établi vide, et un act en cours n’écoute plus', async () => {
    const { pb, ctx } = make();
    await pb.do('show', { page: 'ex3' });
    const w = watch(pb.act('build', { say: {} }, ctx));
    await pb.stop();
    await pb.gesture.drop('txm3', 'moins');
    await tick();
    expect(w.done).toBe(false);
    expect(draw(pb.state)).toContain('data-tl-page=""');
  });

  it('les nombres de la leçon, recalculés depuis le JSON', () => {
    // the situation: F = 2 × 100 + 50 = 250; Zéro's 300 is the tile that doubles the 50 too
    expect(val(lineOf('cake'))).toBe(250);
    expect(typed(0).answer).toBe(250);
    expect(val(js(PAGES.cake.tiles.t2x150))).toBe(300);
    expect(typed(0).wrongs.map((x) => Number(x.is))).toEqual([300]);
    // exemple 1: 2x + 3 = 17 → x = 7; 14 is the double
    expect(lineOf('ex1')).toBe('x 2*x +3 = 17');
    const eq1 = lineOf('ex1').replace(/^x /, '');
    expect(holds(eq1, typed(1).answer)).toBe(true);
    expect(typed(1).answer).toBe(7);
    expect(holds(eq1, 14)).toBe(false);
    expect(2 * 7).toBe(14);
    // exemple 2: 40 € + 20 % = 40 × 1,2 = 48; the trap « + 20 » gives 60
    expect(val(`40 ${js(PAGES.dict.tiles.mx12)}`)).toBeCloseTo(48, 9);
    expect(typed(3).answer).toBe(48);
    expect(val(`40 ${js(PAGES.dict.tiles.mp20)}`)).toBe(60);
    expect(typed(3).wrongs.map((x) => Number(x.is))).toEqual([60]);
    // exemple 3: (x − 3) × 4 = 20 → x = 8; 5 is x − 3; −2 solves the trap (3 − x) × 4 = 20
    const eq3 = lineOf('ex3');
    expect(holds(eq3, 8)).toBe(true);
    expect(typed(4).answer).toBe(8);
    expect(val(js(PAGES.ex3.tiles.txm3), 8)).toBe(5);
    expect(holds(lineOf('ex3', { moins: 't3mx' }), -2)).toBe(true);
    expect(typed(4).wrongs.map((x) => Number(x.is))).toEqual([5, -2]);
    for (const w of [5, -2]) expect(holds(eq3, w)).toBe(false);
    // the parentheses: with 10, (10 − 3) × 4 = 28 but 10 − 3 × 4 = −2 (line e3pno)
    expect((10 - 3) * 4).toBe(28);
    expect(10 - 3 * 4).toBe(-2);
    expect(LESSON.lines.e3pno.text).toContain('28');
    // the dictionary's « 3 de moins que x » and « le double de x, plus 3 », against their traps, with x = 5
    expect(val(js(PAGES.dict.tiles.mxm3), 5)).toBe(2);
    expect(val(js(PAGES.dict.tiles.m3mx), 5)).toBe(-2);
    expect(val(js(PAGES.dict.tiles.m2xp3), 5)).toBe(13);
    expect(val(js(PAGES.dict.tiles.m2xp3b), 5)).toBe(16);
    // Pythagore's right form puts BC, the side facing the right angle in A, alone (3-4-5 checks the form)
    expect(PAGES.dict.tiles.mrect).toBe('$BC^2 = AB^2 + AC^2$');
    expect(5 ** 2).toBe(3 ** 2 + 4 ** 2);
  });
});
