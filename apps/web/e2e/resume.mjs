// THE TAPE OF A STAGE, IN A REAL BROWSER (gameworld/kit2d/resume.js; founder, 2026-12-11: « must return exactly where he
// left in the stage not the begining of the stage »): a small place that draws its numbers, plans its steps and is
// dragged, left and opened again. The worlds' own stages are compared by their walks with `E2E_RESUME=1` (lib/twin.mjs).
//   E2E_BASE=http://localhost:5173 node apps/web/e2e/resume.mjs
import { chromium } from 'playwright';

const BASE = process.env.E2E_BASE || 'http://localhost:5173';
const browser = await chromium.launch();
const page = await browser.newPage();
await page.route('**/__tape', (r) => r.fulfill({ contentType: 'text/html', body: '<!doctype html><body></body>' }));
await page.goto(`${BASE}/__tape`);
const results = await page.evaluate(async () => {
  const { TAPE_MAX, createTape, nodeAt, pathOf } = await import('/src/lessons/common/gameworld/kit2d/resume.js');
  const { createLife, el } = await import('/src/lessons/common/gameworld/kit2d/dom.js');
  const out = [];
  const is = (name, got, want = true) =>
    out.push([JSON.stringify(got) === JSON.stringify(want), name, `${JSON.stringify(got)} / ${JSON.stringify(want)}`]);
  const copy = (x) => JSON.parse(JSON.stringify(x));

  /** A world: a stage, a modal, a top bar; its time is moved by hand (`pass`). */
  const world = ({ onChange } = {}) => {
    document.body.innerHTML = '';
    const root = el('<div><header><button>📘</button></header><div></div><div></div></div>');
    document.body.appendChild(root);
    const [, stage, modal] = root.children;
    const life = createLife();
    let t = 0;
    let waiting = [];
    const later = (fn, ms) => waiting.push({ at: t + ms, fn });
    const pass = (ms) => {
      const end = t + ms;
      for (;;) {
        const next = waiting.filter((w) => w.at <= end).sort((a, b) => a.at - b.at)[0];
        if (!next) break;
        waiting = waiting.filter((w) => w !== next);
        t = next.at;
        next.fn();
      }
      t = end;
    };
    const flow = (n) => stage.contains(n) || modal.contains(n) || n === document.body;
    const rec = createTape({ stage, modal, on: life.on, later, afterVoice: later, flow, onChange });
    const place = () => {
      const view = el(
        '<div><p></p><label>n <input/></label><button>Valider</button><svg width="400" height="100"><rect width="400" height="100"/></svg></div>',
      );
      stage.replaceChildren(view);
      const seen = [];
      const note = (x) => {
        seen.push(x);
        view.firstElementChild.textContent = seen.join(' | ');
      };
      const deal = () => note(`deal ${Math.floor(rec.rand() * 1000)}`);
      deal();
      const input = view.querySelector('input');
      const ok = view.querySelector('button');
      ok.onclick = () => {
        note(`typed ${input.value}`);
        rec.later(() => note('then'), 50);
        rec.afterVoice(deal, 200);
      };
      const svg = view.querySelector('svg');
      let down = false;
      svg.addEventListener('pointerdown', (e) => {
        svg.setPointerCapture(e.pointerId); // throws on a made-up pointer: the replay must not stop there
        down = true;
        note(`down ${Math.round(e.clientX)}`);
      });
      svg.addEventListener('pointermove', (e) => down && note(`at ${Math.round(e.clientX)}`));
      for (const [type, word] of [
        ['pointerup', 'up'],
        ['pointercancel', 'let go'],
      ])
        svg.addEventListener(type, () => {
          down = false;
          note(word);
        });
      return { view, input, ok, svg, log: () => seen.join(' | ') };
    };
    return { root, stage, modal, rec, place, life, pass };
  };
  const type = (n, v) => {
    n.value = v;
    n.dispatchEvent(new Event('input', { bubbles: true }));
  };
  const capture = Element.prototype.setPointerCapture;
  const pointer = (n, t, x) => {
    Element.prototype.setPointerCapture = () => {}; // his own pointer is real; ours here is not
    n.dispatchEvent(new PointerEvent(t, { bubbles: true, clientX: x, clientY: 60 }));
    Element.prototype.setPointerCapture = capture;
  };

  {
    const w = world();
    const tape = w.rec.begin(null, { keys: [] });
    const p = w.place();
    type(p.input, '12');
    p.ok.click();
    w.pass(60); // « then » has run, the new deal has not
    pointer(p.svg, 'pointerdown', 20);
    pointer(p.svg, 'pointermove', 200);
    pointer(p.svg, 'pointerup', 200);
    type(p.input, '7');
    const left = p.log();
    is('the place was really played', /typed 12 \| then \| down 20 \| at 200 \| up$/.test(left));
    const saved = copy(tape);
    w.life.dispose();
    const b = world();
    b.rec.begin(saved);
    const again = b.place();
    const r = b.rec.replay();
    is('every step is played back', [r.ran, r.of], [saved.l.length, saved.l.length]);
    is('the stage is in the very state he left', again.log(), left);
    is('what he had typed is still in its field', again.input.value, '7');
    b.pass(500);
    is('what was still to come comes, once', /^ \| deal \d+$/.test(again.log().slice(left.length)));
    type(again.input, '5');
    again.ok.click();
    b.pass(60);
    const later = again.log();
    const second = copy(b.rec.tape());
    b.life.dispose();
    const c = world();
    c.rec.begin(second);
    const third = c.place();
    c.rec.replay();
    is('a second return lands on the last point', third.log(), later);
    c.life.dispose();
  }
  {
    const w = world();
    const tape = w.rec.begin();
    const p = w.place();
    pointer(p.svg, 'pointerdown', 20);
    pointer(p.svg, 'pointermove', 150);
    w.life.dispose();
    const b = world();
    b.rec.begin(copy(tape));
    const again = b.place();
    b.rec.replay();
    is('a piece still in his hand when the page closed is let go', /down 20 \| at 150 \| let go$/.test(again.log()));
    b.life.dispose();
  }
  {
    const w = world();
    const tape = w.rec.begin();
    const p = w.place();
    type(p.input, '3');
    p.ok.click();
    const saved = JSON.parse(JSON.stringify(tape).replace('|Valider', '|Vérifier'));
    w.life.dispose();
    const b = world();
    const t = b.rec.begin(saved);
    const again = b.place();
    const r = b.rec.replay();
    is(
      'a lesson changed since: the replay stops there',
      [r.ran < r.of, again.input.value, again.log().includes('typed')],
      [true, '3', false],
    );
    is('and the tape goes on from there', t.l.length, r.ran);
    b.life.dispose();
  }
  {
    const w = world();
    const tape = w.rec.begin();
    const p = w.place();
    w.root.querySelector('header button').click();
    is('the top bar is not the stage', tape.l, []);
    const anchors = { s: w.stage, m: w.modal };
    const path = pathOf(p.ok, anchors);
    p.view.insertAdjacentHTML('afterbegin', '<span class="k2-w">mot</span><span class="k2-w">mot</span>');
    is('a node is found whatever words the voice has lit up around it', nodeAt(path, anchors) === p.ok);
    is('a node that is not there is not guessed', nodeAt('s9.9', anchors), null);
    for (let i = 0; i < TAPE_MAX + 50; i += 1) p.ok.click();
    w.pass(1000);
    is('a full tape stops growing', tape.l.length, TAPE_MAX);
  }
  {
    // a held key repeats; a place that ignores the repeats ignores them again (review T4)
    const w = world();
    const tape = w.rec.begin();
    const p = w.place();
    let plugs = 0;
    const plug = (e) => !e.repeat && e.key === ' ' && (plugs += 1);
    p.view.addEventListener('keydown', plug);
    const key = (repeat) =>
      p.ok.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', repeat, bubbles: true, cancelable: true }));
    key(false);
    for (let i = 0; i < 5; i += 1) key(true);
    const saved = copy(tape);
    w.life.dispose();
    const b = world();
    b.rec.begin(saved);
    const again = b.place();
    plugs = 0;
    again.view.addEventListener('keydown', plug);
    b.rec.replay();
    is('a held key is played back as one press and its repeats', plugs, 1);
    // the place's clock never goes back after a return (review T5)
    let during = 0;
    const c = world();
    c.rec.begin(saved);
    c.place().view.addEventListener('keydown', () => (during = Math.max(during, c.rec.now())));
    c.rec.replay();
    is('after a return the place’s clock goes on from the replay’s', c.rec.now() > during, true);
    b.life.dispose();
    c.life.dispose();
  }
  {
    // a key aimed at a button of the top bar (it keeps the focus) still moves the world (review T3)
    const w = world();
    const tape = w.rec.begin();
    w.place();
    const top = w.root.querySelector('header button');
    top.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    is('a key aimed at the top bar is the stage’s', [tape.l, tape.p], [['y0,ArrowRight'], ['b']]);
    w.life.dispose();
  }
  {
    // a motion: kept unrounded, and it never writes the save by itself (review T6, F4)
    let changes = 0;
    const w = world({ onChange: (kind) => kind !== 'motion' && (changes += 1) });
    const tape = w.rec.begin();
    w.place();
    for (let i = 0; i < 600; i += 1) w.rec.motion(1 / 60);
    is('ten seconds at 60 Hz are kept as ten seconds, to the microsecond', tape.l, [`w${(1e7).toString(36)}`]);
    is('a scene that only moves never writes the save', changes, 0);
    w.life.dispose();
  }
  {
    // the ▶ keys of a window are drawn only when the voice is on: a path never counts them (review T1)
    const w = world();
    w.rec.begin();
    const p = w.place();
    const anchors = { s: w.stage, m: w.modal };
    const path = pathOf(p.ok, anchors);
    p.view.insertAdjacentHTML('afterbegin', '<button data-k2-play="idea">▶</button>');
    is('a ▶ key beside a part never moves the path of what follows it', nodeAt(path, anchors) === p.ok);
    w.life.dispose();
  }
  return out;
});
await browser.close();
for (const [ok, name, what] of results) console.log(ok ? 'ok  ' : 'FAIL', name, ok ? '' : `— ${what}`);
const bad = results.filter(([ok]) => !ok).length;
console.log(`${results.length - bad} ok, ${bad} FAIL`);
process.exitCode = bad ? 1 : 0;
