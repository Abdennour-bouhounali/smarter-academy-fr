/**
 * The scene family « target » (lesson of method « A · Aim »). The repository has no DOM for tests: the scene's logic
 * (`createTarget`) is played alone, its drawing (`TargetView`) rendered on the server, both with the lesson's own props.
 * The last tests re-compute every number of the lesson's examples from its JSON.
 */
import { readFileSync } from 'node:fs';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, it, expect } from 'vitest';
import { createTarget, TargetView, Scene, landing, stoneBox, TX, TY, R } from './target';

const LESSON = JSON.parse(readFileSync(new URL('../../../../../../../content/thinking-lab/lessons/3-aim.json', import.meta.url), 'utf8'));
const BOARDS = LESSON.scene.props.boards;

const tick = () => new Promise((r) => setTimeout(r, 0));
/** A scene with no wait, and what the shell received. */
function make() {
  const log = [];
  const scene = createTarget({ boards: BOARDS, sleep: () => Promise.resolve(), fx: (n) => log.push(`fx ${n}`) });
  const ctx = {
    say: (id, mood) => { log.push(`say ${id} ${mood}`); return Promise.resolve(); },
    hush: () => log.push('hush'),
    zone: (z) => log.push(z ? `zone ${z.kind}` : 'zone -'),
    fx: () => {},
    wait: () => Promise.resolve(),
  };
  return { scene, ctx, log };
}
const draw = (state, ghost = null) => renderToStaticMarkup(<TargetView boards={BOARDS} state={state} ghost={ghost} />);
/** What is SEEN: the drawing without the scene's mode (the zone and the glow of a gesture being asked). */
const seen = (state) => draw({ ...state, mode: null, sel: null, back: null, flying: false, still: true });
const watch = (promise) => {
  const w = { done: false };
  promise.then(() => (w.done = true));
  return w;
};
const beats = () => LESSON.stages.flatMap((s) => s.beats);
const beatsOf = (verb) => beats().filter((b) => b[verb] !== undefined);
const acts = (name) => LESSON.stages.flatMap((s, i) => s.beats.map((b, k) => ({ b, i, k }))).filter(({ b }) => b.act === name);
/** The board a beat plays on: the last `show` before it in its stage. */
const boardAt = (i, k) => LESSON.stages[i].beats.slice(0, k).filter((x) => x.scene === 'show').at(-1)?.args.board;

describe('la scène « target » — la cible et le drapeau', () => {
  it('se dessine avec chacun des tableaux de la leçon, sans trou', () => {
    expect(Object.keys(BOARDS).sort()).toEqual(['cake', 'prog', 'tarif', 'tri']);
    for (const key of Object.keys(BOARDS)) {
      const { scene } = make();
      scene.do('show', { board: key, notes: [{ text: '$1 + 1 = 2$' }] });
      let html = draw(scene.state);
      expect(html).not.toMatch(/undefined|NaN|\[object|\[\[/);
      expect(html).toContain(`data-tl-board="${key}"`);
      expect((html.match(/data-tl-goal=/g) ?? []).length).toBe(BOARDS[key].goals.length);
      expect(html).toContain('data-tl-flag');
      if (BOARDS[key].steps) {
        scene.do('show', { board: key, flag: BOARDS[key].goals.find((g) => g.land === 'center').key, path: true });
        html = draw(scene.state);
        expect((html.match(/data-tl-stone=/g) ?? []).length).toBe(BOARDS[key].steps.length);
        expect((html.match(/data-tl-card=/g) ?? []).length).toBe(BOARDS[key].steps.length);
        expect(html).not.toContain('data-tl-goal=');
      }
    }
    const { scene } = make();
    scene.do('show', { board: 'tri' });
    expect(draw(scene.state)).toContain('class="katex"');
    expect(draw(scene.state, { what: 'flag', x: 100, y: 100 })).toContain('tlp-tg-ghost flag');
    expect(renderToStaticMarkup(<Scene props={LESSON.scene.props} fx={() => {}} />)).toContain('data-tl-scene="target"');
  });

  it('la flèche : le but précis au centre, un vrai but sur un anneau, un but flou dans l’herbe — dans la scène', () => {
    for (const b of Object.values(BOARDS)) {
      expect(b.goals.filter((g) => g.land === 'center')).toHaveLength(1);
      for (const g of b.goals) {
        const p = landing(b, g.key);
        const d = Math.hypot(p.x - TX, p.y - TY);
        if (g.land === 'center') expect(d).toBe(0);
        if (g.land === 'ring') expect(d > R * 0.5 && d < R).toBe(true);
        if (g.land === 'grass') expect(p.y > TY + R).toBe(true);
        expect(p.x > 282 && p.x < 664 && p.y > 0 && p.y < 594).toBe(true);
      }
    }
    expect(landing(BOARDS.cake, 'none').land).toBe('grass');
    // the stones stay in the box, under the banner
    for (const n of [1, 2, 3, 4]) {
      const s = stoneBox(n, 4);
      expect(s.top >= 340 && s.top + s.height <= 594 && s.left + s.width <= 664).toBe(true);
    }
  });

  it('chaque action resolve, animée ou instantanée ; un nom inconnu resolve en silence', async () => {
    const names = ['show', 'shoot', 'plant', 'path', 'place', 'tick', 'note', 'strike', 'clear'];
    const args = {
      show: { board: 'tri' }, shoot: { at: 'pyth' }, plant: { at: 'pyth' }, path: {}, place: { key: 'sq' }, tick: { n: 2 },
      note: { text: '$1$' }, strike: {}, clear: {},
    };
    for (const instant of [false, true]) {
      const scene = createTarget({ boards: BOARDS }); // the real clock: the animations must end
      await scene.do('show', { board: 'tri' });
      for (const n of names) {
        if (n === 'clear') continue;
        await expect(scene.do(n, { ...args[n], instant })).resolves.toBeUndefined();
      }
      expect(scene.state.placed[2]).toBe('sq');
      await scene.do('clear', { instant });
      expect(scene.state.board).toBe(null);
      await expect(scene.do('dance', { instant })).resolves.toBeUndefined();
    }
    for (const b of beatsOf('scene')) expect(names).toContain(b.scene);
    for (const b of beatsOf('act')) expect(['spot', 'flag', 'path']).toContain(b.act);
  });

  it('chaque battement de scène de la leçon se joue en instantané', async () => {
    const { scene } = make();
    for (const b of beatsOf('scene')) await scene.do(b.scene, { ...(b.args ?? {}), instant: true });
    expect(draw(scene.state)).not.toMatch(/undefined|NaN/);
  });

  it('spot : un mot faux entend SA phrase et repart ; le bon resolve (la situation)', async () => {
    const { scene, ctx, log } = make();
    await scene.do('show', { board: 'cake' });
    const args = acts('spot')[0].b.args;
    const w = watch(scene.act('spot', args, ctx));
    expect(log).toContain('zone label');
    await scene.gesture.word('flour');
    expect(log).toContain('say flour bad');
    expect(scene.state.hits.flour).toBeUndefined();
    expect(w.done).toBe(false);
    await scene.gesture.word('eggs');
    await tick();
    expect(w.done).toBe(true);
    expect(log).toContain('say eggs good');
    expect(draw(scene.state)).toMatch(/tlp-tg-w hit" data-tl-word="eggs"/);
  });

  it('flag : un but flou envoie la flèche dans l’herbe, le drapeau revient ; le but précis resolve', async () => {
    const { scene, ctx, log } = make();
    await scene.do('show', { board: 'tri' });
    const args = acts('flag').find(({ i, k }) => boardAt(i, k) === 'tri').b.args;
    const w = watch(scene.act('flag', args, ctx));
    scene.gesture.grab();
    scene.gesture.drop('flag', 'vague');
    await tick();
    await tick();
    expect(log).toEqual(expect.arrayContaining(['hush', 'fx up', 'fx down', 'say e1vague bad']));
    expect(scene.state.flag).toBe(null);
    expect(scene.state.misses.vague).toBe(true);
    expect(draw(scene.state)).toMatch(/data-tl-arrow="vague" data-tl-land="grass"/);
    expect(w.done).toBe(false);
    // a goal already tried takes the flag no more
    scene.gesture.drop('flag', 'vague');
    await tick();
    expect(log.filter((x) => x === 'say e1vague bad')).toHaveLength(1);
    // tap the flag, then tap a plate: the ring
    scene.gesture.pick('flag');
    expect(scene.state.sel).toBe('flag');
    scene.gesture.to('angle');
    await tick();
    await tick();
    expect(log).toContain('say e1angle bad');
    expect(draw(scene.state)).toMatch(/data-tl-land="ring"/);
    scene.gesture.drop('flag', 'pyth');
    await tick();
    await tick();
    expect(w.done).toBe(true);
    expect(log).toEqual(expect.arrayContaining(['fx win', 'say e1pyth good']));
    expect(scene.state.flag).toBe('pyth');
    expect(draw(scene.state)).toMatch(/data-tl-land="center"/);
  });

  it('path : une carte mal placée revient avec SA raison (trop tôt ou trop tard) ; dans l’ordre, resolve', async () => {
    const { scene, ctx, log } = make();
    await scene.do('show', { board: 'tri', flag: 'pyth' });
    const args = { ...acts('path')[0].b.args, late: { cmp: 'late-cmp' }, right: 'yes' };
    const w = watch(scene.act('path', args, ctx));
    expect(scene.state.path).toBe(true);
    scene.gesture.drop('end', 1); // too early
    expect(log).toContain('say pend bad');
    expect(scene.state.back?.key).toBe('end');
    expect(scene.state.placed[1]).toBeUndefined();
    scene.gesture.drop('cmp', 4); // too late: its own line
    expect(log).toContain('say late-cmp bad');
    scene.gesture.pick('big');
    scene.gesture.to(1);
    expect(scene.state.placed[1]).toBe('big');
    expect(draw(scene.state)).toMatch(/data-tl-stone="1" data-tl-holds="big"/);
    scene.gesture.drop('sq', 1); // a stone already full: nothing
    scene.gesture.drop('sq', 2);
    scene.gesture.drop('cmp', 3);
    await tick();
    expect(w.done).toBe(false);
    scene.gesture.drop('end', 4);
    await tick();
    await tick();
    expect(w.done).toBe(true);
    expect(log).toContain('say yes good');
    expect(draw(scene.state)).not.toContain('data-tl-card=');
  });

  it('settle laisse ce que laisse son geste, pour chaque act de la leçon', async () => {
    for (const [i, stage] of LESSON.stages.entries()) {
      for (const [k, b] of stage.beats.entries()) {
        if (!b.act) continue;
        const setup = async (scene) => {
          for (const x of stage.beats.slice(0, k)) if (x.scene) await scene.do(x.scene, { ...(x.args ?? {}), instant: true });
        };
        const played = make();
        await setup(played.scene);
        const w = watch(played.scene.act(b.act, b.args ?? {}, played.ctx));
        const g = played.scene.gesture;
        if (b.act === 'spot') for (const key of b.args.good) await g.word(key);
        if (b.act === 'flag') g.drop('flag', b.args.answer);
        if (b.act === 'path') BOARDS[boardAt(i, k)].steps.forEach((st, n) => g.drop(st.key, n + 1));
        for (let t = 0; t < 4; t += 1) await tick();
        expect(w.done, `étape ${i}, battement ${k}`).toBe(true);
        const settled = make();
        await setup(settled.scene);
        await settled.scene.settle(b.act, b.args ?? {});
        expect(seen(settled.scene.state), `étape ${i}, battement ${k} (${b.act})`).toBe(seen(played.scene.state));
      }
    }
  });

  it('stop : une scène vide, et un act en cours n’écoute plus', async () => {
    const { scene, ctx } = make();
    await scene.do('show', { board: 'prog' });
    const w = watch(scene.act('flag', { answer: 'form', say: {} }, ctx));
    await scene.stop();
    scene.gesture.drop('flag', 'form');
    await tick();
    await tick();
    expect(w.done).toBe(false);
    expect(draw(scene.state)).toContain('data-tl-board=""');
  });
});

describe('la leçon « A · Aim » — chaque act et chaque nombre', () => {
  it('chaque act nomme une phrase pour chaque chose qu’il peut toucher', () => {
    for (const { b, i, k } of acts('flag')) {
      const board = BOARDS[boardAt(i, k)];
      expect(board.goals.find((g) => g.key === b.args.answer)?.land).toBe('center');
      expect(Object.keys(b.args.say).sort()).toEqual(board.goals.map((g) => g.key).sort());
    }
    for (const { b, i, k } of acts('path')) {
      const board = BOARDS[boardAt(i, k)];
      expect(Object.keys(b.args.say).sort()).toEqual(board.steps.map((s) => s.key).sort());
      expect([...board.tray].sort()).toEqual(board.steps.map((s) => s.key).sort());
      expect(board.tray).not.toEqual(board.steps.map((s) => s.key)); // the tray is not already in order
    }
    for (const { b, i, k } of acts('spot')) {
      const words = [...JSON.stringify(BOARDS[boardAt(i, k)]).matchAll(/\[\[([a-z0-9]+)\|/g)].map((m) => m[1]);
      expect(Object.keys(b.args.say).sort()).toEqual([...words].sort());
      for (const g of b.args.good) expect(words).toContain(g);
    }
  });

  it('chaque phrase avec des maths ou un symbole a sa version dite', () => {
    for (const [id, l] of Object.entries(LESSON.lines)) {
      if (/[$€[\]]|\d k?g |\bAB|\bAC|\bBC/.test(l.text)) expect(l.say, id).toBeTruthy();
      if (l.say) expect(l.say, id).not.toMatch(/[$\\^]/);
    }
  });

  it('la situation : il ne manque que les œufs', () => {
    const [recipe, cupboard] = BOARDS.cake.facts;
    const grams = (t, what) => {
      const m = t.match(new RegExp(`(\\d+) (g|kg) de ${what}`));
      return m ? Number(m[1]) * (m[2] === 'kg' ? 1000 : 1) : 0;
    };
    for (const what of ['farine', 'sucre', 'beurre']) expect(grams(cupboard, what)).toBeGreaterThanOrEqual(grams(recipe, what));
    expect(recipe).toMatch(/4 œufs/);
    expect(cupboard).toMatch(/aucun œuf/);
    expect(BOARDS.cake.goals.find((g) => g.land === 'center').text).toBe('4 œufs');
  });

  it('Exemple 1 : $13^2 = 5^2 + 12^2 = 169$, rectangle en A', () => {
    const [, ab, ac, bc] = BOARDS.tri.facts[0].match(/AB = (\d+) cm, AC = (\d+) cm et BC = (\d+) cm/).map(Number);
    const types = LESSON.stages[1].beats.filter((b) => b.type).map((b) => b.type);
    expect(bc).toBeGreaterThan(Math.max(ab, ac));
    expect(types[0].answer).toBe(bc * bc);
    expect(types[1].answer).toBe(ab * ab + ac * ac);
    expect(bc * bc).toBe(ab * ab + ac * ac);
    expect(types[0].wrongs[0].is).toBe(String(bc * 2));
    expect(types[1].wrongs[0].is).toBe(String((ab + ac) ** 2));
    expect(LESSON.stages[1].beats.find((b) => b.choose).choose.find((o) => o.ok).text).toMatch(/rectangle en A/);
  });

  it('Exemple 2 : $(n+1)^2 - (n-1)^2 = 4n$ pour tout entier ; avec 5, 20', () => {
    for (let n = -50; n <= 50; n += 1) {
      expect((n + 1) ** 2 - (n - 1) ** 2).toBe(4 * n);
      if (n !== 0) expect((n + 1) ** 2 - (n - 1) ** 2).not.toBe(0);
    }
    const t = LESSON.stages[3].beats.find((b) => b.type).type;
    expect(t.answer).toBe(6 ** 2 - 4 ** 2);
    expect(t.answer).toBe(4 * 5);
    expect(t.wrongs[0].is).toBe(String((6 - 4) ** 2));
    // the options: forgetting the double products gives 0, the sum of the squares 2n² + 2
    expect((5 ** 2 + 1) - (5 ** 2 + 1)).toBe(0);
    expect(6 ** 2 + 4 ** 2).toBe(2 * 5 ** 2 + 2);
    expect(LESSON.stages[3].beats.find((b) => b.choose).choose.find((o) => o.ok).text).toBe('$4n$');
    // « pair ne suffit pas » : 6 is even and not a multiple of 4
    expect(6 % 2 === 0 && 6 % 4 !== 0).toBe(true);
  });

  it('Exemple 3 : A = 96 €, B = 90 €, le tarif B', () => {
    const facts = BOARDS.tarif.facts.join(' ');
    const a = Number(facts.match(/Tarif A\s*: (\d+) €/)[1]);
    const [, card, b] = facts.match(/abonnement de (\d+) €, puis (\d+) €/).map(Number);
    const n = Number(BOARDS.tarif.question.match(/pour (\d+) entrées/)[1]);
    const [ta, tb] = LESSON.stages[4].beats.filter((x) => x.type).map((x) => x.type);
    expect(ta.answer).toBe(n * a);
    expect(tb.answer).toBe(card + n * b);
    expect(tb.wrongs[0].is).toBe(String(n * b));
    expect(tb.answer).toBeLessThan(ta.answer);
    expect(LESSON.stages[4].beats.find((x) => x.choose).choose.find((o) => o.ok).text).toMatch(/tarif B/);
    // the ring goal is a real calculation: the tariffs are level at card / (a - b) entries, not at n
    expect(card / (a - b)).not.toBe(n);
  });
});
