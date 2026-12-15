/**
 * The scene family « board » (lesson of method « R · Relier »). The repository has no DOM for tests: the scene's logic
 * (`createBoard`) is played alone, its drawing (`BoardView`) rendered on the server, both with the lesson's own props.
 * The last tests re-compute the lesson's numbers from its JSON.
 */
import { readFileSync } from 'node:fs';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, it, expect } from 'vitest';
import { createBoard, BoardView, Scene, boardItems, KINDS } from './board';

const LESSON = JSON.parse(readFileSync(new URL('../../../../../../../content/thinking-lab/lessons/4-relate.json', import.meta.url), 'utf8'));
const BOARDS = LESSON.scene.props.boards;
const LINES = LESSON.lines;

const tick = () => new Promise((r) => setTimeout(r, 0));
/** A scene with no wait, and what the shell received. */
function make() {
  const log = [];
  const board = createBoard({ boards: BOARDS, sleep: () => Promise.resolve(), fx: (n) => log.push(`fx ${n}`) });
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
  return { board, ctx, log };
}
const draw = (state) => renderToStaticMarkup(<BoardView boards={BOARDS} state={state} />);
/** What is SEEN: the drawing without the scene's mode (the glow of what he may touch). */
const seen = (state) => draw({ ...state, mode: null, sel: null, miss: null, sortable: null, still: true });
const watch = (promise) => {
  const w = { done: false };
  promise.then(() => (w.done = true));
  return w;
};
const beats = LESSON.stages.flatMap((s) => s.beats);
const beatsOf = (verb) => beats.filter((b) => b[verb] !== undefined);
const actArgs = (stage, name, n = 0) => LESSON.stages[stage].beats.filter((b) => b.act === name)[n].args;
const plain = (t) => String(t).replace(/\$[^$]*\$/g, 'xxxx');

/** His right gestures for an act. */
async function playRight(board, name, args) {
  const g = board.gesture;
  if (name === 'tie') {
    for (const id of args.good) await g.tie(id);
    for (const [id, c] of Object.entries(board.state.cards)) if (c.shown && c.st !== 'drawer' && !args.good.includes(id)) await g.drop(id);
  }
  if (name === 'tool') await g.tie(args.answer);
  if (name === 'sort') for (const [id, k] of Object.entries(args.trays)) await g.sortTo(k, id);
  if (name === 'nearest') await g.pick(args.answer);
}

describe('la scène « board » — le tableau de liège', () => {
  it('se dessine avec chacun des tableaux de la leçon, vide ou plein, sans trou', async () => {
    expect(Object.keys(BOARDS).sort()).toEqual(['bike', 'ladder', 'sale', 'train']);
    for (const [key, d] of Object.entries(BOARDS)) {
      const { board } = make();
      await board.do('show', { board: key });
      const html = draw(board.state);
      expect(html).not.toMatch(/undefined|NaN|\[object/);
      expect(html).toContain(`data-tl-board="${key}"`);
      expect(html).toContain('data-tl-goal');
      expect(html).toContain('data-tl-drawer');
      expect((html.match(/data-tl-card=/g) ?? []).length).toBe(d.cards.filter((c) => !c.hidden).length);
      // full: every card pinned, every tool taken, sorted, flagged
      const all = d.cards.map((c) => c.id);
      const tools = (d.tools ?? []).map((t) => t.id);
      await board.do('show', { board: key, pinned: all, tied: all, tools, trays: Object.fromEntries([...all, ...tools].map((id, i) => [id, KINDS[i % 3]])), flag: all[0] });
      const full = draw(board.state);
      expect(full).not.toMatch(/undefined|NaN|\[object/);
      expect(boardItems(d, board.state)).toHaveLength(all.length + tools.length);
      expect(all.length + tools.length).toBeLessThanOrEqual(8);
      expect((full.match(/data-tl-string=/g) ?? []).length).toBe(all.length + tools.length);
      expect(full).toContain('la plus proche');
    }
    expect(renderToStaticMarkup(<Scene props={LESSON.scene.props} fx={() => {}} />)).toContain('data-tl-scene="board"');
  });

  it('ses textes tiennent dans leurs cases', () => {
    for (const d of Object.values(BOARDS)) {
      expect(plain(d.goal).length).toBeLessThanOrEqual(40);
      expect(plain(d.statement ?? '').length).toBeLessThanOrEqual(200);
      for (const c of [...d.cards, ...(d.tools ?? [])]) {
        expect(plain(c.text).length, c.text).toBeLessThanOrEqual(44);
        expect(plain(c.short ?? c.text).length, c.short).toBeLessThanOrEqual(16);
        expect(String(c.why ?? '').length, c.why).toBeLessThanOrEqual(26);
      }
    }
  });

  it('chaque action resolve, animée ou instantanée ; un nom inconnu resolve en silence', async () => {
    const names = ['show', 'tangle', 'pin', 'tie', 'flag', 'clear'];
    const args = { show: { board: 'sale' }, tangle: { on: true }, pin: { card: 'q1' }, tie: { card: 'rise' }, flag: { card: 'q1' }, clear: {} };
    for (const instant of [false, true]) {
      const board = createBoard({ boards: BOARDS }); // the real clock: the animations must end
      for (const n of names) await expect(board.do(n, { ...args[n], instant })).resolves.toBeUndefined();
      expect(board.state.board).toBe(null);
      await expect(board.do('dance', { instant })).resolves.toBeUndefined();
    }
    for (const b of beatsOf('scene')) expect(names).toContain(b.scene);
    for (const b of beats.flatMap((x) => x.with ?? [])) if (b.scene) expect(names).toContain(b.scene);
  });

  it('chaque battement de scène de la leçon se joue en instantané', async () => {
    const { board } = make();
    for (const b of [...beatsOf('scene'), ...beats.flatMap((x) => x.with ?? []).filter((x) => x.scene)]) {
      await board.do(b.scene, { ...(b.args ?? {}), instant: true });
      expect(draw(board.state)).not.toMatch(/undefined|NaN/);
    }
  });

  it('tie : la ficelle tient pour ce qui sert ; le reste est refusé puis va au tiroir (La situation)', async () => {
    const { board, ctx, log } = make();
    await board.do('show', { board: 'bike' });
    const args = actArgs(0, 'tie');
    const w = watch(board.act('tie', args, ctx));
    expect(log).toContain('zone label');
    // tap then tap: the bell is refused, with its own reason
    board.gesture.pick('bell');
    expect(board.state.sel).toBe('bell');
    await board.gesture.goal();
    expect(board.state.cards.bell.st).toBe('refused');
    expect(log).toContain('say b1bell bad');
    expect(draw(board.state)).toContain('data-tl-state="refused"');
    // a second tap: to the drawer, nothing said twice
    await board.gesture.pick('bell');
    expect(board.state.cards.bell.st).toBe('drawer');
    expect(log.filter((l) => l.startsWith('say b1bell'))).toHaveLength(1);
    expect(draw(board.state)).toContain('data-tl-in-drawer="bell"');
    // a useful card dropped in the drawer comes back, with the line `keep`
    await board.gesture.drop('patch');
    expect(board.state.cards.patch.st).toBe('free');
    expect(log).toContain('say keep bad');
    // the good ones tied by a drag
    for (const id of ['patch', 'glue', 'lever']) await board.gesture.tie(id);
    expect(draw(board.state)).toContain('✓ bouche le trou');
    // straight to the drawer: its reason is heard
    await board.gesture.drop('basket');
    expect(log).toContain('say b1basket good');
    await board.gesture.tie('pump');
    await tick();
    expect(w.done).toBe(false); // the glasses are still on the board
    await board.gesture.tie('glasses');
    expect(board.state.cards.glasses.st).toBe('refused');
    await board.gesture.drop('glasses');
    await tick();
    expect(w.done).toBe(true);
    expect(log).toContain('hush');
  });

  it('tool : un mauvais outil entend SA phrase et reste dans la boîte ; le bon est épinglé, relié (Exemple 1)', async () => {
    const { board, ctx, log } = make();
    await board.do('show', { board: 'ladder', tied: ['len', 'foot', 'right'], drawer: ['kg', 'wall'] });
    const args = actArgs(1, 'tool');
    const w = watch(board.act('tool', args, ctx));
    expect(draw(board.state)).toContain('data-tl-tool="thales"');
    await board.gesture.tie('thales');
    expect(log).toContain('say e1thales bad');
    expect(board.state.tools).toEqual([]);
    board.gesture.pick('area');
    await board.gesture.goal();
    expect(log).toContain('say e1area bad');
    board.gesture.pick('pyth');
    await board.gesture.goal();
    await tick();
    expect(w.done).toBe(true);
    expect(log).toContain('say e1pyth good');
    const html = draw(board.state);
    expect(html).toContain('data-tl-card="pyth"');
    expect(html).toContain('data-tl-string="pyth"');
    expect(html).not.toContain('data-tl-toolbox');
  });

  it('sort : un mauvais bac entend la phrase de ce bac ; tout rangé → resolve (Exemple 3)', async () => {
    const { board, ctx, log } = make();
    await board.do('show', { board: 'sale', pinned: ['q1', 'q2'], tied: ['q1', 'rise'], drawer: ['price', 'pct', 'sold', 'q2'], tools: ['inc'] });
    const args = actArgs(4, 'sort');
    const w = watch(board.act('sort', args, ctx));
    expect(draw(board.state)).toContain('data-tl-tray-box="result"');
    await board.gesture.sortTo('given', 'q1');
    expect(log).toContain('say wgiven bad');
    expect(board.state.trays.q1).toBeUndefined();
    await board.gesture.sortTo('known', 'rise');
    expect(log).toContain('say wknown bad');
    await board.gesture.sortTo('result', 'inc');
    expect(log).toContain('say wresult bad');
    board.gesture.pick('q1');
    await board.gesture.tray('result');
    await board.gesture.sortTo('given', 'rise');
    await tick();
    expect(w.done).toBe(false);
    await board.gesture.sortTo('known', 'inc');
    await tick();
    expect(w.done).toBe(true);
    expect(draw(board.state)).toContain('data-tl-tray="result"');
  });

  it('nearest : une autre carte entend sa phrase ; la plus proche reçoit le drapeau (Exemple 2)', async () => {
    const { board, ctx, log } = make();
    await board.do('show', { board: 'train', tied: ['dep', 'arr', 'dist'], drawer: ['price', 'cars'], tools: ['speed'] });
    const args = actArgs(3, 'nearest');
    const w = watch(board.act('nearest', args, ctx));
    await board.gesture.pick('dist');
    await board.gesture.pick('dep');
    await board.gesture.pick('price'); // in the drawer: not on the board
    await tick();
    expect(w.done).toBe(false);
    expect(log.filter((l) => l === 'say e2dist bad')).toHaveLength(2);
    expect(board.state.flag).toBe(null);
    await board.gesture.pick('speed');
    await tick();
    expect(w.done).toBe(true);
    expect(board.state.flag).toBe('speed');
    expect(log).toContain('say e2near good');
  });

  it('settle laisse ce que laisse son geste, pour chaque act de la leçon', async () => {
    for (const [i, stage] of LESSON.stages.entries()) {
      for (const [k, b] of stage.beats.entries()) {
        if (!b.act) continue;
        const setup = async (board) => {
          for (const x of stage.beats.slice(0, k)) {
            if (x.scene) await board.do(x.scene, { ...(x.args ?? {}), instant: true });
            for (const y of x.with ?? []) if (y.scene) await board.do(y.scene, { ...(y.args ?? {}), instant: true });
            if (x.act) await board.settle(x.act, x.args ?? {});
          }
        };
        const played = make();
        await setup(played.board);
        const w = watch(played.board.act(b.act, b.args ?? {}, played.ctx));
        await playRight(played.board, b.act, b.args);
        await tick();
        await tick();
        expect(w.done, `étape ${i}, battement ${k} (${b.act})`).toBe(true);
        const settled = make();
        await setup(settled.board);
        await settled.board.settle(b.act, b.args ?? {});
        expect(seen(settled.board.state), `étape ${i}, battement ${k} (${b.act})`).toBe(seen(played.board.state));
      }
    }
  });

  it('stop : un tableau vide, et un act en cours n’écoute plus', async () => {
    const { board, ctx } = make();
    await board.do('show', { board: 'bike' });
    const w = watch(board.act('nearest', { answer: 'patch', say: {} }, ctx));
    await board.stop();
    await board.gesture.pick('patch');
    await tick();
    expect(w.done).toBe(false);
    expect(draw(board.state)).toContain('data-tl-board=""');
  });

  it('chaque phrase nommée par un act existe, et chaque carte nommée est sur son tableau', () => {
    let board = null;
    for (const b of beats) {
      if (b.scene === 'show') board = BOARDS[b.args.board];
      if (!b.act) continue;
      const ids = [...board.cards, ...(board.tools ?? [])].map((c) => c.id);
      for (const map of [b.args.say, b.args.keep]) for (const id of Object.values(map ?? {})) expect(LINES[id], id).toBeTruthy();
      for (const id of [...(b.args.good ?? []), ...Object.keys(b.args.trays ?? {}), b.args.answer].filter(Boolean)) expect(ids, id).toContain(id);
      for (const [id] of Object.entries(b.args.say ?? {})) if (!id.startsWith('@') && id !== '*') expect(ids, id).toContain(id);
      for (const k of Object.values(b.args.trays ?? {})) expect(KINDS).toContain(k);
    }
  });
});

describe('les nombres de la leçon « Relier », re-calculés depuis son JSON', () => {
  const types = (stage) => LESSON.stages[stage].beats.filter((b) => b.type).map((b) => b.type);
  const num = (s) => Number(String(s).replace(/\s| /g, ''));
  const wrongOf = (t, v) => t.wrongs?.some((w) => Number(w.is) === v);

  it('l’échelle : Pythagore', () => {
    const d = BOARDS.ladder;
    const ladder = num(d.cards.find((c) => c.id === 'len').text.match(/(\d+) cm/)[1]);
    const foot = num(d.cards.find((c) => c.id === 'foot').text.match(/(\d+) cm/)[1]);
    expect(d.statement).toContain(`${ladder} cm`);
    expect(d.statement).toContain(`${foot} cm`);
    const h2 = ladder ** 2 - foot ** 2;
    const h = Math.sqrt(h2);
    expect(Number.isInteger(h)).toBe(true);
    const [t] = types(1);
    expect(t.answer).toBe(h); // 240
    expect(wrongOf(t, ladder - foot)).toBe(true); // 160
    expect(h).toBeLessThanOrEqual(num(d.cards.find((c) => c.id === 'wall').text.match(/(\d+) m/)[1]) * 100); // the wall is high enough
  });

  it('le train : la durée, puis la vitesse', () => {
    const d = BOARDS.train;
    const at = (id) => d.cards.find((c) => c.id === id).text.match(/(\d+)\s*h\s*(\d+)/).slice(1).map(Number);
    const [h1, m1] = at('dep');
    const [h2, m2] = at('arr');
    const minutes = h2 * 60 + m2 - (h1 * 60 + m1);
    const km = num(d.cards.find((c) => c.id === 'dist').text.match(/(\d+) km/)[1]);
    const [dur, speed] = types(3);
    expect(dur.answer).toBe(minutes); // 100
    expect(wrongOf(dur, h2 * 100 + m2 - (h1 * 100 + m1))).toBe(true); // 140: an hour of 100 minutes
    expect((km * 60) % minutes).toBe(0);
    expect(speed.answer).toBe((km * 60) / minutes); // 180
    expect(wrongOf(speed, km / minutes)).toBe(true); // 3 km per minute
  });

  it('les soldes : la baisse, la recette, la hausse', () => {
    const d = BOARDS.sale;
    const card = (id) => d.cards.find((c) => c.id === id).text;
    const start = num(card('price').match(/(\d+) €/)[1]);
    const down = num(card('pct').match(/(\d+) %/)[1]);
    const up = num(card('rise').match(/(\d+) %/)[1]);
    const n = num(card('sold').match(/(\d+) vélos/)[1]);
    const sale = (start * (100 - down)) / 100;
    const [q1, final] = types(4);
    expect(q1.answer).toBe(sale); // 340
    expect(wrongOf(q1, (start * down) / 100)).toBe(true); // 60
    expect(num(card('q1').match(/= ([\d\s ]+) €/)[1])).toBe(sale);
    expect(num(card('q2').match(/= ([\d\s ]+) €/)[1])).toBe(n * sale); // 10 200
    expect(final.answer).toBe((sale * (100 + up)) / 100); // 374
    expect(wrongOf(final, (start * (100 + up)) / 100)).toBe(true); // 440
    expect(wrongOf(final, (start * (100 - (down - up))) / 100)).toBe(true); // 380
    expect(d.statement).toContain(`${start} €`);
    expect(LINES.e3b.text.replace(/ /g, ' ')).toContain('10 200 €');
  });
});
