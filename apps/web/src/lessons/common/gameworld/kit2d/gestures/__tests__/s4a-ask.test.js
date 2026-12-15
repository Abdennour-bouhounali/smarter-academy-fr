// KIT2D GESTURES S4a — core/ask.js: a typed answer of one or several boxes (§5.6), and the S4a files' own lint.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { ask, askNumber } from '../core/ask';
import { el, installDom, sfxSpies } from './s3-tape-harness';

let undo;
beforeAll(() => {
  undo = installDom();
});
afterAll(() => undo());

function fakeEnv() {
  const svg = el('svg');
  const root = el('div', {}, svg);
  root.connectedRoot = true;
  const q = [];
  const said = [];
  const { sfx, played } = sfxSpies();
  const rec = { evidence: [], ok: [], miss: [] };
  const env = {
    prefix: 'fk',
    svg,
    on(target, type, fn, opts) {
      const h = (e) => svg.isConnected && fn(e);
      target.addEventListener(type, h, opts);
      return () => target.removeEventListener(type, h, opts);
    },
    later: (fn, ms) => q.push({ fn, ms }),
    sfx,
    touch: () => {},
    say: (text, tone) => said.push([text, tone]),
    evidence: (...a) => rec.evidence.push(a),
    learn: { ok: (...a) => rec.ok.push(a), miss: (...a) => rec.miss.push(a) },
  };
  return { env, root, q, said, played, rec };
}

const type = (input, text) => {
  input.value = text;
  input.dispatchEvent(new window.MouseEvent('input', { bubbles: true }));
};
const enter = (input) => input.dispatchEvent(new window.MouseEvent('keydown', { key: 'Enter', bubbles: true }));
const mount = (f, a) => f.root.append(a.node, a.go);

describe('ask — one box', () => {
  it('a right answer: is-ok, locked, good, done(v, firstTry), evidence and learning on the first try', () => {
    const f = fakeEnv();
    const got = [];
    const a = ask(
      f.env,
      { id: 'q1', fields: [{ id: 'v', unit: 'km' }], judge: (v) => v === 12.5, ev: ['k', 12.5], key: 'K', form: 'F' },
      (v, first) => got.push([v, first]),
    );
    mount(f, a);
    type(a.fields[0].input, '12,5');
    enter(a.fields[0].input);
    expect(got).toEqual([[12.5, true]]);
    expect(a.fields[0].node.classList.contains('is-ok')).toBe(true);
    expect(a.go.disabled).toBe(true);
    expect(a.fields[0].input.disabled).toBe(true);
    expect(f.played).toEqual(['good']);
    expect(f.rec.evidence).toEqual([[true, 'k', 12.5, 12.5]]);
    expect(f.rec.ok).toEqual([['K', 'F']]);
  });

  it('a wrong answer keeps HIS value, says the world’s sentence, bumps, never plays bad', () => {
    const f = fakeEnv();
    const a = ask(f.env, { fields: [{ id: 'v' }], judge: () => ({ say: 'Trop court.', family: 'fam' }) });
    mount(f, a);
    type(a.fields[0].input, '3');
    a.check();
    expect(a.fields[0].input.value).toBe('3');
    expect(a.fields[0].node.classList.contains('is-no')).toBe(true);
    expect(f.said).toEqual([['Trop court.', 'bad']]);
    expect(f.played).toEqual(['bump']);
    expect(f.played).not.toContain('bad');
    expect(f.rec.miss).toEqual([['fam', {}]]);
    expect(a.tries()).toBe(1);
  });

  it('a text that is not a value: the RULE is said, the try is not counted', () => {
    const f = fakeEnv();
    let judged = 0;
    const a = ask(f.env, {
      fields: [{ id: 'v', parse: 'whole', min: 0, max: 50 }],
      judge: () => {
        judged += 1;
        return true;
      },
    });
    mount(f, a);
    type(a.fields[0].input, '');
    expect(a.check()).toBe(null);
    type(a.fields[0].input, '77');
    a.check();
    expect(judged).toBe(0);
    expect(a.tries()).toBe(0);
    expect(f.said.at(-1)[0]).toMatch(/entier de 0 à 50/);
    expect(f.said.at(-1)[0]).not.toMatch(/77/);
  });

  it('what a box of a kind can hold is filtered as he types', () => {
    const f = fakeEnv();
    const a = ask(f.env, { fields: [{ id: 'w', parse: 'whole' }], judge: () => true });
    mount(f, a);
    type(a.fields[0].input, '1a2-3,4');
    expect(a.fields[0].input.value).toBe('1234');
  });

  it('the first box is focused through a taped later step', () => {
    const f = fakeEnv();
    const a = ask(f.env, { fields: [{ id: 'v' }], judge: () => true });
    expect(f.q.map((x) => x.ms)).toEqual([60]);
    let focused = 0;
    a.fields[0].input.focus = () => {
      focused += 1;
    };
    f.q.shift().fn();
    expect(focused).toBe(1);
  });
});

describe('ask — several boxes', () => {
  it('Enter goes to the next box; the last box judges; each box is marked on its own', () => {
    const f = fakeEnv();
    const focus = [];
    const a = ask(f.env, {
      layout: 'div',
      fields: [{ id: 'a' }, { id: 'b' }],
      judge: (v) => (v.a === 36 && v.b === 4 ? true : { say: 'Non.', wrong: ['b'] }),
    });
    mount(f, a);
    a.fields.forEach((x, i) => {
      x.input.focus = () => focus.push(i);
    });
    type(a.fields[0].input, '36');
    enter(a.fields[0].input);
    expect(focus).toEqual([1]);
    expect(a.tries()).toBe(0);
    type(a.fields[1].input, '5');
    enter(a.fields[1].input);
    expect(a.fields[0].node.classList.contains('is-ok')).toBe(true);
    expect(a.fields[1].node.classList.contains('is-no')).toBe(true);
    expect(a.tries()).toBe(1);
    type(a.fields[1].input, '4');
    enter(a.fields[1].input);
    expect(a.fields[1].node.classList.contains('is-ok')).toBe(true);
    expect(a.go.disabled).toBe(true);
  });

  it('fraction, pair, between: two boxes, each kind read on its own', () => {
    const f = fakeEnv();
    const got = [];
    const a = ask(
      f.env,
      {
        layout: 'fraction',
        fields: [
          { id: 'n', parse: 'signed' },
          { id: 'd', parse: 'whole', min: 1 },
        ],
        judge: (v) => v.n * 4 === v.d * -3,
      },
      (v) => got.push(v),
    );
    mount(f, a);
    type(a.fields[0].input, '−3');
    type(a.fields[1].input, '4');
    a.check();
    expect(got).toEqual([{ n: -3, d: 4 }]);
    expect(() => ask(f.env, { layout: 'pair', fields: [{ id: 'x' }], judge: () => true })).toThrow();
    expect(() => ask(f.env, { layout: 'grid', fields: [{ id: 'x' }], judge: () => true })).toThrow();
    const b = ask(f.env, {
      layout: 'between',
      middle: '$\\sqrt{2}$',
      fields: [{ id: 'lo' }, { id: 'hi' }],
      judge: () => true,
    });
    expect(b.node.children).toHaveLength(5);
  });

  it('reset empties only the boxes the world names; next locks for a new case', () => {
    const f = fakeEnv();
    const a = ask(f.env, {
      fields: [{ id: 'a' }, { id: 'b' }],
      judge: (v, tries) =>
        tries === 1 ? { say: 'Revois b.', wrong: ['b'], reset: ['b'] } : { next: true, say: 'Nouveau cas.' },
    });
    mount(f, a);
    type(a.fields[0].input, '1');
    type(a.fields[1].input, '2');
    a.check();
    expect(a.fields[0].input.value).toBe('1');
    expect(a.fields[1].input.value).toBe('');
    type(a.fields[1].input, '3');
    a.check();
    expect(a.go.disabled).toBe(true);
    expect(f.said.at(-1)).toEqual(['Nouveau cas.', 'bad']);
    expect(a.check()).toBe(null);
  });
});

describe('askNumber — placeKit’s contract on ask', () => {
  it('keeps good / bad and the kit sentences (§12), docks card, field and button', () => {
    const f = fakeEnv();
    const docked = [];
    const sh = { setDock: (...n) => docked.push(...n) };
    const ctx = { ...f.env, el: () => el('div'), tex: (s) => s };
    const cleared = [];
    const done = [];
    const r = askNumber(
      f.env,
      sh,
      { ctx, id: 'n', q: 'Combien ?', judge: (v) => v === 4, beforeJudge: () => cleared.push(1) },
      (v, first) => done.push([v, first]),
    );
    expect(docked).toHaveLength(3);
    type(r.field.input, 'x');
    r.check();
    expect(f.played).toEqual(['bad']);
    expect(f.said.at(-1)[1]).toBe('bad');
    type(r.field.input, '5');
    r.check();
    expect(f.played).toEqual(['bad', 'bad']);
    type(r.field.input, '4');
    r.check();
    expect(r.field.value()).toBe(4);
    expect(done).toEqual([[4, false]]);
    expect(cleared).toHaveLength(2);
    expect(f.played.at(-1)).toBe('good');
  });
});

describe('S4a files — no clock, no chance, no dispatched event (§3.2 C1, C7)', () => {
  const here = dirname(fileURLToPath(import.meta.url));
  for (const name of ['dial', 'hold', 'twin', 'ask']) {
    it(`core/${name}.js`, () => {
      const src = readFileSync(join(here, '..', 'core', `${name}.js`), 'utf8').replace(
        /\/\*[\s\S]*?\*\/|\/\/.*$/gm,
        '',
      );
      expect(src).not.toMatch(
        /setTimeout|setInterval|Math\.random|Date\.now|new Date|performance\.now|requestAnimationFrame/,
      );
      expect(src).not.toMatch(/\.click\(|dispatchEvent|timeStamp/);
    });
  }
});
