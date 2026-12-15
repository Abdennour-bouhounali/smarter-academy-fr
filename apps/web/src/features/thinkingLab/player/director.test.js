import { describe, it, expect } from 'vitest';
import { createDirector, shuffled, typedInteger } from './director';

/** A screen that records what the director does, and lets the test play the student. */
function stage() {
  const log = [];
  let waiting = null;
  const ui = {
    say: (id, mood) => { log.push(mood ? `say ${id} ${mood}` : `say ${id}`); return Promise.resolve(); },
    hush: () => log.push('hush'),
    wait: (ms) => { log.push(`wait ${ms}`); return Promise.resolve(); },
    thought: (i) => log.push(`thought ${i}`),
    jot: (j) => log.push(`jot ${j.text}${j.as ? ` as ${j.as}` : ''}${j.tone ? ` ${j.tone}` : ''}`),
    strike: (id) => log.push(`strike ${id}`),
    statement: () => log.push('statement'),
    search: () => log.push('search'),
    card: () => log.push('card'),
    zone: (z) => log.push(z ? `zone ${z.kind}${z.options ? ` [${z.options.map((o) => o.text).join('|')}]` : ''}${z.done ? ` done ${z.done}` : ''}` : 'zone -'),
    pick: () => new Promise((resolve) => { waiting = resolve; }),
    mark: (i, s) => log.push(`mark ${i} ${s}`),
    fx: (n) => log.push(`fx ${n}`),
  };
  const scene = {
    do: (name, args) => { log.push(`scene ${name} ${JSON.stringify(args)}`); return Promise.resolve(); },
    act: (name) => { log.push(`act ${name}`); return Promise.resolve(); },
  };
  const tick = () => new Promise((r) => setTimeout(r, 0));
  /** The student's gesture, once the director is waiting for one. */
  const gesture = async (value) => {
    for (let i = 0; i < 20 && !waiting; i += 1) await tick();
    const w = waiting;
    waiting = null;
    w(value);
    await tick();
  };
  return { ui, scene, log, gesture, tick };
}

describe('le directeur d’un défi raconté', () => {
  it('joue les battements dans l’ordre, la scène à côté de la phrase', async () => {
    const s = stage();
    const d = createDirector(s);
    const done = await d.run([{ wait: 400 }, { say: 'p1' }, { say: 'p3', with: [{ scene: 'climb' }] }, { statement: true }, { search: true }]);
    expect(done).toBe(true);
    expect(s.log).toEqual(['hush', 'wait 400', 'say p1', 'say p3', 'scene climb {}', 'statement', 'search']);
  });

  it('un mauvais choix reste faux à l’écran, entend ce qui cloche, et ne montre jamais le bon', async () => {
    const s = stage();
    const d = createDirector({ ...s, random: () => 0.999 }); // the deal keeps the written order
    const run = d.run([{ choose: [{ text: 'A', say: 'qa' }, { text: 'B', ok: true, say: 'qok' }, { text: 'C', say: 'qc' }] }, { jot: 'fin' }]);
    await s.gesture(0);
    expect(s.log).toContain('mark 0 no');
    expect(s.log).toContain('say qa bad');
    expect(s.log.filter((l) => l.startsWith('mark')).length).toBe(1); // the right one is NOT lit
    expect(s.log).not.toContain('jot fin');
    await s.gesture(1);
    expect(await run).toBe(true);
    expect(s.log.slice(-3)).toEqual(['mark 1 yes', 'say qok good', 'jot fin']);
  });

  it('les choix sont distribués à nouveau à chaque affichage', () => {
    const seen = new Set();
    for (let i = 0; i < 40; i += 1) seen.add(shuffled(['a', 'b', 'c']).join(''));
    expect(seen.size).toBeGreaterThan(1);
    expect(shuffled(['a', 'b', 'c'], () => 0).sort()).toEqual(['a', 'b', 'c']);
  });

  it('un nombre se TAPE : un texte illisible ne compte pas, un nombre faux entend sa remarque', async () => {
    const s = stage();
    const d = createDirector(s);
    const run = d.run([{ type: { label: 'jour n°', answer: '10', wrong: 'no', right: 'ok' } }, { card: true }]);
    await s.gesture('dix');
    expect(s.log).not.toContain('say no bad');
    await s.gesture('12');
    expect(s.log).toContain('say no bad');
    await s.gesture(' 10 ');
    expect(await run).toBe(true);
    expect(s.log.slice(-3)).toEqual(['zone type done 10', 'say ok good', 'card']);
    expect(typedInteger('−3')).toBe(-3);
    expect(typedInteger('3,5')).toBeNull();
  });

  it('« suite » attend son geste ; une nouvelle scène abandonne tout ce qui attendait', async () => {
    const s = stage();
    const d = createDirector(s);
    const first = d.run([{ thought: 0 }, { next: true }, { jot: 'jamais' }]);
    await s.tick();
    const second = d.run([{ say: 'p6' }]);
    expect(await second).toBe(true);
    await s.gesture(true); // the old « suite » is pressed too late
    expect(await first).toBe(false);
    expect(s.log).not.toContain('jot jamais');
  });

  it('la question de la scène reçoit de quoi parler et couper', async () => {
    const s = stage();
    let ctx = null;
    s.scene.act = (name, args, c) => { ctx = { name, args, keys: Object.keys(c).sort() }; return Promise.resolve(); };
    await createDirector(s).run([{ act: 'pick', args: { answer: '9' } }]);
    expect(ctx).toEqual({ name: 'pick', args: { answer: '9' }, keys: ['fx', 'hush', 'say', 'wait', 'zone'] });
  });
});

describe('le directeur — la copie, la fenêtre de règle, le retour où il était', () => {
  it('une valeur fausse attendue reçoit SA phrase, une autre la phrase générale', async () => {
    const s = stage();
    const run = createDirector(s).run([{ type: { label: 'B', answer: '54', wrong: 'no', right: 'ok', wrongs: [{ is: '24', say: 'card' }] } }]);
    await s.gesture('24');
    await s.gesture('50');
    await s.gesture('54');
    expect(await run).toBe(true);
    expect(s.log.filter((l) => l.startsWith('say'))).toEqual(['say card bad', 'say no bad', 'say ok good']);
  });

  it('la règle s’ouvre, ses lignes se montrent, elle se ferme', async () => {
    const s = stage();
    s.ui.rule = (r) => s.log.push(r ? `rule ${r.title} ${r.items.length}` : 'rule -');
    s.ui.reveal = (n) => s.log.push(`reveal ${n}`);
    await createDirector(s).run([{ rule: { title: 'La règle', items: ['a', 'b'] } }, { reveal: 0 }, { reveal: 1 }, { rule: null }]);
    expect(s.log).toEqual(['hush', 'rule La règle 2', 'reveal 0', 'reveal 1', 'rule -']);
  });

  it('il revient au battement qui l’attendait : avant lui, rien n’est dit ni demandé, la scène est remise d’un coup', async () => {
    const s = stage();
    s.ui.show = (id, mood) => s.log.push(mood ? `show ${id} ${mood}` : `show ${id}`);
    s.ui.at = (i) => s.log.push(`at ${i}`);
    s.scene.settle = (name) => { s.log.push(`settle ${name}`); return Promise.resolve(); };
    const beats = [
      { say: 'a', with: [{ scene: 'climb' }] },
      { next: true },
      { jot: 'ligne', as: 'x' },
      { choose: [{ text: 'A', ok: true, say: 'yes' }, { text: 'B', say: 'no' }] },
      { act: 'pick', args: { answer: '9' } },
      { say: 'q' },
      { type: { label: 'n', answer: '3', wrong: 'w', right: 'r' } },
      { card: true },
    ];
    const run = createDirector(s).run(beats, { from: 6 });
    await s.gesture('3');
    expect(await run).toBe(true);
    expect(s.log).toEqual([
      'hush', 'show a', 'scene climb {"instant":true}', 'jot ligne as x', 'show yes good', 'settle pick', 'show q',
      'at 6', 'zone type', 'hush', 'zone type done 3', 'say r good', 'at 7', 'card',
    ]);
  });

  it('il dit où il attend l’élève, à chaque battement qui l’attend, puis le battement d’après une fois le geste fait', async () => {
    const s = stage();
    const seen = [];
    s.ui.at = (i) => seen.push(i);
    const run = createDirector(s).run([{ say: 'a' }, { next: true }, { say: 'b' }, { press: 'Go' }]);
    await s.gesture(true);
    await s.gesture(true);
    await run;
    // 1 waits, 2 once it is done; 3 waits, and nothing after the last beat.
    expect(seen).toEqual([1, 2, 3]);
  });
});
