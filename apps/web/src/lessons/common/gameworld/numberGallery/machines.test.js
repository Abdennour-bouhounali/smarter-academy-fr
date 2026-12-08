// « La galerie des nombres » — the three machines, played in a DOM with a fake world (`ctx`): every level reaches its
// end by « Démo » (`solve`), by the keys, and by clicks; after a wrong answer NOTHING right is played, shown or lit.
// No DOM library is installed in this repository: below, the SMALLEST DOM the machines use (innerHTML parsing,
// compound selectors, classList, dataset, click). It does not lay out anything: the LOOK is not tested here.
import { describe, it, expect, beforeEach } from 'vitest';
import { MACHINES } from './machines';

// ───────────────────────── a minimal DOM ─────────────────────────
const kebab = (s) => s.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);
class Text {
  constructor(t) {
    this.text = t;
    this.parentNode = null;
  }
  get textContent() {
    return this.text;
  }
}
class El {
  constructor(tag) {
    this.tag = tag.toLowerCase();
    this.attrs = {};
    this.children = [];
    this.parentNode = null;
    this.style = {};
    this.onclick = null;
    const self = this;
    this.classList = {
      list: () => (self.attrs.class ?? '').split(/\s+/).filter(Boolean),
      set: (l) => (self.attrs.class = l.join(' ')),
      contains: (c) => self.classList.list().includes(c),
      add: (...cs) => self.classList.set([...new Set([...self.classList.list(), ...cs])]),
      remove: (...cs) => self.classList.set(self.classList.list().filter((c) => !cs.includes(c))),
      toggle: (c, on) => {
        const want = on ?? !self.classList.contains(c);
        if (want) self.classList.add(c);
        else self.classList.remove(c);
        return want;
      },
    };
    this.dataset = new Proxy(
      {},
      {
        get: (_, k) => self.attrs[`data-${kebab(String(k))}`],
        set: (_, k, v) => {
          self.attrs[`data-${kebab(String(k))}`] = String(v);
          return true;
        },
        deleteProperty: (_, k) => delete self.attrs[`data-${kebab(String(k))}`],
      },
    );
  }
  get className() {
    return this.attrs.class ?? '';
  }
  get disabled() {
    return 'disabled' in this.attrs;
  }
  set disabled(v) {
    if (v) this.attrs.disabled = '';
    else delete this.attrs.disabled;
  }
  get offsetWidth() {
    return 0;
  }
  setAttribute(k, v) {
    this.attrs[k] = String(v);
  }
  getAttribute(k) {
    return this.attrs[k] ?? null;
  }
  get firstElementChild() {
    return this.children.find((c) => c instanceof El) ?? null;
  }
  get textContent() {
    return this.children.map((c) => c.textContent).join('');
  }
  set textContent(t) {
    this.children = [];
    this.appendChild(new Text(String(t)));
  }
  get innerHTML() {
    return this.textContent;
  }
  set innerHTML(h) {
    this.children.forEach((c) => (c.parentNode = null));
    this.children = [];
    parse(String(h)).forEach((c) => this.appendChild(c));
  }
  insertAdjacentHTML(_, h) {
    parse(String(h)).forEach((c) => this.appendChild(c));
  }
  appendChild(c) {
    c.parentNode = this;
    this.children.push(c);
    return c;
  }
  remove() {
    if (this.parentNode) this.parentNode.children = this.parentNode.children.filter((c) => c !== this);
    this.parentNode = null;
  }
  get isConnected() {
    let n = this;
    while (n.parentNode) n = n.parentNode;
    return n === DOC.body;
  }
  contains(o) {
    for (let n = o; n; n = n.parentNode) if (n === this) return true;
    return false;
  }
  closest(sel) {
    for (let n = this; n instanceof El; n = n.parentNode) if (matches(n, sel)) return n;
    return null;
  }
  *walk() {
    for (const c of this.children)
      if (c instanceof El) {
        yield c;
        yield* c.walk();
      }
  }
  querySelectorAll(sel) {
    return [...this.walk()].filter((e) => matches(e, sel));
  }
  querySelector(sel) {
    return this.querySelectorAll(sel)[0] ?? null;
  }
  click() {
    if (!this.disabled && this.onclick) this.onclick({ target: this });
  }
}
function parse(html) {
  const root = new El('root');
  let cur = root;
  const re =
    /<!--[\s\S]*?-->|<\/([a-zA-Z0-9]+)\s*>|<([a-zA-Z0-9]+)((?:\s+[^\s=/>]+(?:\s*=\s*"[^"]*")?)*)\s*(\/?)>|([^<]+)/g;
  let t;
  while ((t = re.exec(html))) {
    if (t[1]) cur = cur.parentNode ?? root;
    else if (t[2]) {
      const e = new El(t[2]);
      for (const a of t[3].matchAll(/([^\s=/>]+)(?:\s*=\s*"([^"]*)")?/g)) e.attrs[a[1]] = a[2] ?? '';
      cur.appendChild(e);
      if (!t[4] && !['br', 'img', 'input'].includes(e.tag)) cur = e;
    } else if (t[5]) cur.appendChild(new Text(t[5]));
  }
  const out = root.children;
  out.forEach((c) => (c.parentNode = null));
  return out;
}
function matches(e, sel) {
  const parts = sel.match(/:not\([^)]*\)|\[[^\]]+\]|\.[\w-]+|^[a-zA-Z][\w-]*/g) ?? [];
  return parts.every((p) => {
    if (p.startsWith(':not(')) return !matches(e, p.slice(5, -1));
    if (p.startsWith('.')) return e.classList.contains(p.slice(1));
    if (p.startsWith('[')) {
      const [, k, v] = p.match(/^\[([^=\]]+)(?:="([^"]*)")?\]$/);
      return v == null ? k in e.attrs : e.attrs[k] === v;
    }
    return e.tag === p.toLowerCase();
  });
}
const DOC = { body: new El('body'), createElement: (t) => new El(t) };
const document = DOC;

const G = {
  name: 'g',
  ops: [
    ['times', 4],
    ['plus', 3],
  ],
  unit: '€',
  x: 'menus',
  labels: ['$4$ € par menu', '$3$ € de livraison'],
};
const BAT = {
  name: 'f',
  tex: '5x(8 - x)',
  f: (x) => 5 * x * (8 - x),
  xMax: 8,
  yMax: 90,
  yStep: 10,
  snap: 5,
  xUnit: 'h',
  yUnit: '%',
  xLabel: 'heures',
  yLabel: 'batterie (%)',
  what: 'la batterie',
};
const flush = () => new Promise((r) => setTimeout(r, 0));

function world() {
  const box = document.createElement('div');
  document.body.children = [];
  document.body.appendChild(box);
  const W = { box, said: [], missed: [], signs: [], done: 0 };
  W.ctx = {
    box,
    m: (s) => `<span class="k">${s}</span>`,
    tex: (s) => s,
    say: (t) => W.said.push(t),
    sign: (c, f) => W.signs.push(f),
    chest: () => {},
    miss: (t) => W.missed.push(t),
    good: () => {},
    tick: () => {},
    later: (fn) => setTimeout(fn, 0),
    wait: () => flush(),
    drag: () => {},
  };
  W.open = (kind, spec) => {
    W.api = MACHINES[kind](W.ctx, spec, () => (W.done += 1));
    return W.api;
  };
  W.root = () => box.querySelector('.ng-machine');
  W.level = () => W.root()?.dataset.ngLevel;
  W.settle = async (n = 40) => {
    for (let i = 0; i < n; i++) await flush();
  };
  return W;
}

let W;
beforeEach(() => {
  W = world();
});

/** Plays every level with « Démo », and checks that each opens with its root hook. */
async function demoAll(kind, spec) {
  W.open(kind, spec);
  const seen = [];
  for (let i = 0; i < spec.levels.length; i++) {
    seen.push(W.level());
    await W.api.solve();
    await W.settle(80);
  }
  expect(seen).toEqual(spec.levels.map((l) => l.mode));
  expect(W.done).toBe(1);
  expect(W.missed).toEqual([]);
}

describe('« Démo » plays every level to its end, without a miss', () => {
  it('kiosk', () =>
    demoAll('kiosk', {
      kind: 'kiosk',
      fn: G,
      levels: [
        { mode: 'ticket', x: 3 },
        { mode: 'write', x: 3 },
        { mode: 'order', target: 31 },
        { mode: 'words', x: 7 },
      ],
    }));
  it('battery', () =>
    demoAll('battery', {
      kind: 'battery',
      curve: BAT,
      levels: [
        { mode: 'trace', ask: [1, 3, 6] },
        { mode: 'image', x: 2 },
        { mode: 'antecedents', y: 60 },
        { mode: 'meaning', x: 2 },
      ],
    }));
  it('reverse', () =>
    demoAll('reverse', {
      kind: 'reverse',
      levels: [
        { mode: 'pipe', fn: G, target: 31 },
        {
          mode: 'product',
          name: 'h',
          factors: [
            [1, -3],
            [2, 8],
          ],
        },
        { mode: 'check', fn: G, target: 18, read: 3.5 },
      ],
    }));
});

describe('a wrong answer: his choice stays, nothing right is shown', () => {
  it('ticket: the kiosk runs FIRST, he sees its ticket is not his; then another order, and the right one wins', async () => {
    W.open('kiosk', { fn: G, levels: [{ mode: 'ticket', x: 3 }] });
    const go = () => W.box.querySelector('[data-ng-go]');
    expect(go().disabled).toBe(true);
    const wrong = W.box.querySelector('[data-ng-ticket="24"]');
    wrong.click();
    go().click();
    await W.settle(80);
    // the machine computed: 15 is printed, his 24 is marked, and nothing is won
    expect(W.box.querySelector('[data-ng-print]').textContent).toContain('15');
    expect(W.missed).toHaveLength(1);
    expect(W.missed[0]).toContain('24');
    expect(wrong.classList.contains('ng-refused')).toBe(true);
    expect(wrong.classList.contains('ng-sel')).toBe(true); // his choice stays selected
    expect(W.box.querySelector('[data-ng-ticket="15"]').className).not.toMatch(/ng-open|ng-sel/);
    expect(W.root().dataset.ngDone).toBe('0');
    expect(W.root().dataset.ngAgain).toBe('1');
    // another order: a new x, three new tickets, nothing chosen
    go().click();
    const x = +W.root().dataset.ngX;
    expect(x).not.toBe(3);
    expect(W.root().dataset.ngAgain).toBe('0');
    expect(W.box.querySelectorAll('[data-ng-ticket]')).toHaveLength(3);
    expect(W.box.querySelector('.ng-refused, .ng-sel')).toBeNull();
    expect(go().disabled).toBe(true);
    W.box.querySelector(`[data-ng-ticket="${4 * x + 3}"]`).click();
    go().click();
    await W.settle(80);
    expect(W.root().dataset.ngDone).toBe('1');
  });
  it('order: his x runs, shows HIS price; then the keys reach the right one', async () => {
    W.open('kiosk', { fn: G, levels: [{ mode: 'order', target: 31 }] });
    for (let i = 0; i < 5; i++) W.api.onKey('up');
    W.api.onKey('enter');
    await W.settle();
    expect(W.root().dataset.ngX).toBe('5');
    expect(W.root().dataset.ngY).toBe('23');
    expect(W.missed[0]).toContain('$23$');
    expect(W.box.querySelector('[data-ng-log]').textContent).toContain('23');
    expect(W.box.querySelector('[data-ng-want]').classList.contains('ng-open')).toBe(false);
    W.api.onKey('up');
    W.api.onKey('up');
    W.api.onKey('enter');
    await W.settle(60);
    expect(W.done).toBe(1);
  });
  it('write: a wrong token stays in its gap, marked; the right one replaces it', async () => {
    W.open('kiosk', { fn: G, levels: [{ mode: 'write', x: 3 }] });
    const gap = W.box.querySelector('[data-ng-drop="in"]');
    W.box.querySelector('[data-ng-tok="out"]').click();
    gap.click();
    expect(W.missed).toHaveLength(1);
    expect(gap.classList.contains('ng-wrong')).toBe(true);
    expect(gap.dataset.ngHas).toBe('out');
    W.box.querySelector('[data-ng-tok="x"]').click();
    gap.click();
    expect(gap.classList.contains('ng-ok')).toBe(true);
  });
  it('words: by the keys too', async () => {
    W.open('kiosk', { fn: G, levels: [{ mode: 'words', x: 7 }] });
    // ← → until the wanted word is marked, ↑ ↓ until its gap is, Enter (the order of the words is shuffled)
    const sel = (cls) => W.box.querySelector(`.${cls}`)?.dataset;
    for (const word of ['img', 'ant']) {
      for (let i = 0; i < 4 && sel('ng-ksel')?.ngTok !== word; i++) W.api.onKey('right');
      for (let i = 0; i < 4 && sel('ng-kgap')?.ngDrop !== word; i++) W.api.onKey('down');
      expect(sel('ng-ksel')?.ngTok).toBe(word);
      expect(sel('ng-kgap')?.ngDrop).toBe(word);
      W.api.onKey('enter');
      await W.settle(5);
    }
    await W.settle(60);
    expect(W.done).toBe(1);
  });
  it('trace: a wrong height stays where he put it', async () => {
    W.open('battery', { curve: BAT, levels: [{ mode: 'trace', ask: [1] }] });
    W.api.onKey('right');
    expect(W.root().dataset.ngPhase).toBe('set');
    W.api.onKey('up');
    W.api.onKey('up');
    W.api.onKey('enter');
    expect(W.root().dataset.ngY).toBe('10');
    expect(W.missed[0]).toContain('ne fait pas $10$');
    expect(W.missed[0]).not.toContain('35');
    expect(W.root().dataset.ngPhase).toBe('set');
    W.api.onKey('right'); // forward is closed until the point is set
    expect(W.root().dataset.ngX).toBe('1');
  });
  it('antecedents: a wrong flag stays; a missing one is asked', async () => {
    W.open('battery', { curve: BAT, levels: [{ mode: 'antecedents', y: 60 }] });
    W.api.onKey('right');
    W.api.onKey('up'); // a flag at 1
    W.api.onKey('enter');
    expect(W.missed[0]).toContain('ce drapeau-là');
    expect(W.root().dataset.ngFlags).toBe('1');
    W.api.onKey('up'); // removed by him
    W.api.onKey('right');
    W.api.onKey('up'); // at 2
    W.api.onKey('enter');
    expect(W.missed[1]).toContain('ailleurs aussi');
    expect(W.box.querySelector('[data-ng-door]').classList.contains('ng-half')).toBe(true);
  });
  it('pipe: wrong order — his values stay on the bulbs, the check shows HIS result', async () => {
    W.open('reverse', { levels: [{ mode: 'pipe', fn: G, target: 31 }] });
    W.box.querySelector('[data-ng-tok="div4"]').click();
    W.box.querySelector('[data-ng-drop="last"]').click();
    W.box.querySelector('[data-ng-tok="minus3"]').click();
    W.box.querySelector('[data-ng-drop="first"]').click();
    W.box.querySelector('[data-ng-go]').click();
    await W.settle(60);
    expect(W.missed[0]).toContain('$4{,}75$');
    expect(W.missed[0]).toContain('$22$');
    expect(W.box.querySelector('[data-ng-bulb="rin"]').textContent).toContain('4{,}75');
    expect(W.box.querySelector('[data-ng-bulb="kout"]').textContent).toContain('22');
    expect(W.root().dataset.ngDone).toBe('0');
    expect(W.root().textContent).not.toMatch(/(^|[^\d,{}])7([^\d,{}]|$)/);
  });
  it('product: a non-zero x is named with its own factors', async () => {
    W.open('reverse', {
      levels: [
        {
          mode: 'product',
          name: 'h',
          factors: [
            [1, -3],
            [2, 8],
          ],
        },
      ],
    });
    W.api.onKey('up');
    W.api.onKey('up');
    W.api.onKey('enter');
    expect(W.missed[0]).toBe('Avec $x = 2$ : $-1$ et $12$, leur produit vaut $-12$, pas $0$.');
    W.api.onKey('up');
    W.api.onKey('enter');
    expect(W.root().dataset.ngFound).toBe('3');
  });
  it('check: a wrong verdict is compared with what the kiosk shows', async () => {
    W.open('reverse', { levels: [{ mode: 'check', fn: G, target: 18, read: 3.5 }] });
    W.api.onKey('enter');
    await W.settle(60);
    W.box.querySelector('[data-ng-verdict="exact"]').click();
    expect(W.missed[0]).toContain('$17$');
    W.box.querySelector('[data-ng-verdict="approx"]').click();
    await W.settle(60);
    expect(W.done).toBe(1);
  });
  it('refuses data it cannot play, at opening', () => {
    expect(() => W.open('kiosk', { fn: G, levels: [{ mode: 'order', target: 30 }] })).toThrow();
    expect(() => W.open('battery', { curve: BAT, levels: [{ mode: 'antecedents', y: 50 }] })).toThrow();
    expect(() => W.open('reverse', { levels: [{ mode: 'pipe', fn: G, target: 32 }] })).toThrow();
    expect(() => W.open('kiosk', { fn: G, levels: [{ mode: 'dance' }] })).toThrow();
  });
});
