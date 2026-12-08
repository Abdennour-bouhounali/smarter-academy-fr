// THE WALK of a lesson of the flat world « Le Grand Zoom » (`grand-zoom`, gameworld/grandZoom), as a student, from the
// lesson's home to the top of the climb — this world's counterpart of `riddle-isle.mjs`.
//   E2E_BASE=http://localhost:<port> E2E_SIZE=1366x768 node apps/web/e2e/grand-zoom.mjs <outDir> [--lesson=<id>]
// Played BY HAND (real keyboard and mouse): the climb with ↑ and ← →, a wrong portal then a right one, and — when the
// first machine is a winch — a real drag of a wheel, a flag on the wrong side of 1, then the right floor. Everything
// else is played by « Démo ▸ » — but every machine whose step has a function in the lesson's descriptor
// `e2e/lessons/<id>.zoom.mjs`, played BY HAND by it (a machine with none is played by « Démo ▸ » and SAID so).
// Checked on the way: nothing of the road moves, nothing leaves the window, the sound.
//
// THE DESCRIPTOR (written by the lesson, never by this walk; the contract of `number-gallery.mjs`'s `.gallery.mjs`):
//   export default { machines: { <stepId>: async ({ page, w, shot, until, state }) => { … } } }
// called when the machine of `<stepId>` is open: it plays ALL its levels by hand, a wrong answer first, and returns when
// its last level is answered. `until(fn, arg?, timeout?)` runs `fn` in the browser (`window.__zoom.state()` is there);
// `state()` reads `window.__zoom.state()` from Node; `shot(name)` checks the fit, then takes a screenshot.
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createWalk, lessonUrl } from './lib/walk.mjs';

const flag = (name, fallback) =>
  process.argv.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3) ?? fallback;
const LESSON = flag('lesson', 'puissances-d-exposant-negatif');
const descriptorUrl = new URL(`./lessons/${LESSON}.zoom.mjs`, import.meta.url);
const DESCRIPTOR = existsSync(fileURLToPath(descriptorUrl)) ? (await import(descriptorUrl.href)).default : null;
if (!DESCRIPTOR) console.log(`NOTE: no descriptor e2e/lessons/${LESSON}.zoom.mjs — its machines go by « Démo ▸ »`);
const BY_HAND = DESCRIPTOR?.machines ?? {};
const CHAPTER = 'nombres_calculs';
const w = createWalk(`grand-zoom-${LESSON}`);
const EXIT = ['[data-il-quit]'];
const SOUND = ['[data-il-sound]'];

await w.run(async () => {
  const { page } = await w.student({ uid: 9431, lessonId: LESSON, url: lessonUrl(CHAPTER, LESSON) });
  const state = () => page.evaluate(() => window.__zoom.state());
  const until = (fn, arg, timeout = 30000) => page.waitForFunction(fn, arg, { timeout });
  const fits = async (label) => {
    const bad = await page.evaluate(() => {
      const out = [];
      if (document.documentElement.scrollHeight > window.innerHeight + 1) out.push('the page scrolls');
      for (const el of document.querySelectorAll(
        '.gz-root .gz-plate, .gz-root .il-say, .gz-root .il-card > div, .gz-root .il-signbox',
      )) {
        if (!el.offsetParent) continue;
        const r = el.getBoundingClientRect();
        if (r.right > window.innerWidth + 1 || r.bottom > window.innerHeight + 1 || r.left < -1 || r.top < -1)
          out.push(`leaves the window: .${el.className}`);
        for (const k of el.querySelectorAll('.katex-html')) {
          const b = k.getBoundingClientRect();
          if (b.width && (b.left < r.left - 2 || b.right > r.right + 2)) out.push(`a formula leaves .${el.className}`);
        }
      }
      // a label « 10ⁿ m » of the ruler never shows behind the top bar or behind Zéro's face and bubble (2026-12-03)
      const over = (a, b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
      const covers = ['.gz-root .il-hud', '#il-face', '#il-say']
        .map((s) => document.querySelector(s))
        .filter((e) => e && e.offsetParent)
        .map((e) => [e.id || e.className, e.getBoundingClientRect()]);
      for (const t of document.querySelectorAll('.gz-root .gz-tick')) {
        if (Number(getComputedStyle(t).opacity) < 0.05) continue;
        const r = t.getBoundingClientRect();
        for (const [name, c] of covers)
          if (over(r, c)) out.push(`the ruler's « ${t.textContent.slice(-8)} » shows behind ${name}`);
      }
      return [...new Set(out)];
    });
    w.check(bad.length === 0, `${label}: everything fits, nothing scrolls${bad.length ? ' — ' + bad.join(' | ') : ''}`);
  };
  const shot = async (label, opts = { exit: EXIT, sound: SOUND }) => {
    await fits(label);
    await w.shot(page, label, opts);
  };
  /** Where every thing of the road stands IN THE WORLD (the camera taken out): it must never change. */
  const places = () =>
    page.evaluate(() => {
      const t = document
        .querySelector('#il-things')
        .style.transform.match(/-?[\d.]+/g)
        .map(Number);
      const stage = document.querySelector('#il-stage').getBoundingClientRect();
      const k = stage.width / parseFloat(document.querySelector('#il-stage').style.width);
      return [...document.querySelectorAll('.gz-thing:not(.gz-out)')].map((e) => {
        const r = e.getBoundingClientRect();
        return `${e.textContent.slice(0, 12)}@${Math.round((r.left + r.width / 2 - stage.left) / k - t[0])},${Math.round((r.top + r.height / 2 - stage.top) / k - t[1])}`;
      });
    });
  const demoUntil = async (pred, label, max = 120) => {
    for (let i = 0; i < max; i += 1) {
      if (pred(await state())) return true;
      await page.evaluate(() => window.__zoom.demo());
      await page.waitForTimeout(700);
    }
    w.check(false, `${label}: reached by the demo solver`);
    return false;
  };

  await page.waitForSelector(`[data-lesson-home="${LESSON}"]`, { timeout: 30000 });
  await page.goto(`${lessonUrl(CHAPTER, LESSON)}?monde=1`);
  await until(() => window.__zoom, null, 60000);
  await page.waitForTimeout(700);
  w.check(
    (await page.getAttribute('[data-gameworld]', 'data-gameworld')) === 'grand-zoom',
    'the lesson opens the climb',
  );
  const steps = await page.evaluate(() => window.__zoom.steps);
  w.check(
    steps[0].quiz && steps.filter((s) => s.machine).length >= 1,
    `the warm-up first, then machines (${steps.map((s) => s.id).join(', ')})`,
  );
  await shot('the take-off');

  // —— the steering (owner, 2026-12-02: « it keeps going to the left even when I click the right button ») ——
  const xNow = async () => (await state()).x;
  await page.keyboard.down('ArrowLeft');
  await page.waitForTimeout(350);
  const wentLeft = await xNow();
  w.check(wentLeft < -60, `← steers him to the left (${wentLeft})`);
  await page.keyboard.down('ArrowRight'); // ← is still held: the LAST key pressed steers
  await page.waitForTimeout(500);
  const turned = await xNow();
  w.check(turned > wentLeft + 80, `→ pressed while ← is still held: he goes right (${wentLeft} → ${turned})`);
  await page.keyboard.up('ArrowRight');
  await page.keyboard.up('ArrowLeft');
  await page.waitForTimeout(150);
  const rest = await xNow();
  await page.waitForTimeout(500);
  w.check(Math.abs((await xNow()) - rest) < 2, 'no key held: he does not slide by himself');

  // —— the warm-up road, by hand: ↑ climbs; a wrong portal on purpose, then the right ones ——
  await page.keyboard.down('ArrowUp');
  await until(() => window.__zoom.state().mode === 'quiz');
  const snd = (await state()).audio;
  w.check(snd.on && snd.ctx === 'running', `the first key unlocks the sound (${JSON.stringify(snd)})`);
  const steer = async (x) => {
    for (let n = 0; n < 80; n += 1) {
      const d = x - (await state()).x;
      if (Math.abs(d) < 20) break;
      const key = d > 0 ? 'ArrowRight' : 'ArrowLeft';
      await page.keyboard.down(key);
      await page.waitForTimeout(45);
      await page.keyboard.up(key);
    }
  };
  await page.waitForTimeout(500);
  const before = await places();
  const s0 = await state();
  await steer(s0.boards.find((b) => !b.ok).x);
  const right0 = await page.$eval('.gz-choice[data-ok="1"]:not(.gz-out)', (e) => e.textContent);
  await shot('the warm-up: three portals');
  await until(() => window.__zoom.state().miss === 1, null, 20000);
  // he stops just past the portals: what the world says and hangs next is read before he climbs on
  await page.keyboard.up('ArrowUp');
  w.check((await state()).s > s0.s + 200, 'he flew through a wrong portal: it is counted, and he goes on climbing');
  const after = await places();
  w.check(
    before.every((p) => after.includes(p) || !after.some((q) => q.split('@')[0] === p.split('@')[0])),
    'nothing of the road moved while he climbed',
  );
  // a wrong portal NEVER shows the right answer (the owner's rule): no portal is lit, the bubble says what is wrong
  // with HIS choice — and one other question on the same idea hangs higher, on his way
  const said0 = await page.locator('#il-sayt').innerText();
  w.check(
    !(await page.$('.gz-choice.gz-right')) && !said0.includes(right0) && !/La bonne réponse/.test(said0),
    `a wrong portal: the right answer is not shown, the bubble speaks of his choice (« ${said0.slice(0, 70)} »)`,
  );
  await shot('a wrong portal: what is wrong with his choice');
  await until(() => window.__zoom.state().again && window.__zoom.state().gate != null, null, 8000);
  const again = await state();
  w.check(
    again.at === s0.at && again.gate > s0.gate && again.gate > again.s,
    `after the miss, one other question on the same idea hangs higher (${s0.gate} → ${again.gate})`,
  );
  w.check(
    (await page.$eval('#il-signcap', (e) => e.textContent)).includes('la même idée'),
    'the sign says the second question is on the same idea',
  );
  await page.waitForTimeout(500);
  await shot('the warm-up: the second question');
  await steer(again.boards.find((b) => b.ok).x);
  await page.keyboard.down('ArrowUp');
  await until(() => !window.__zoom.state().again, null, 20000);
  for (let q = 1; q < 40; q += 1) {
    const s = await state();
    if (s.mode !== 'quiz') break;
    // he stops to read each question, steers under its answer, then climbs through it
    if (s.boards?.length && s.gate) {
      await page.keyboard.up('ArrowUp');
      await steer(s.boards.find((b) => b.ok).x);
      await page.keyboard.down('ArrowUp');
      await until((g) => window.__zoom.state().gate !== g, s.gate, 20000);
    }
    await page.waitForTimeout(250);
  }
  await until(() => window.__zoom.state().mode === 'card', null, 60000);
  await page.keyboard.up('ArrowUp');
  // under a card he stays where he is: he used to slide to the left by himself, as if parked beside a machine
  const underCard = await xNow();
  await page.waitForTimeout(600);
  w.check(Math.abs((await xNow()) - underCard) < 2, `a card is open: he does not move (${underCard})`);
  // the report: the miss was saved by its second question — counted apart, nothing left to revise
  const report = await page.evaluate(() => ({
    score: document.querySelector('#il-card [data-il-score]')?.textContent ?? '',
    weak: document.querySelectorAll('#il-card [data-il-weak]').length,
  }));
  w.check(
    /^\d sur \d du premier coup, 1 rattrapée/.test(report.score) && report.weak === 0,
    `the warm-up's report: the miss saved by its second question (${report.score} | ${report.weak})`,
  );
  await shot('the warm-up: its card');
  await page.click('#il-card [data-il-continue]');

  // —— the first machine, by hand when it is a winch ——
  await page.keyboard.down('ArrowUp');
  await until(() => window.__zoom.state().mode === 'machine', null, 40000);
  await page.keyboard.up('ArrowUp');
  await page.waitForTimeout(900);
  await shot('the first machine');
  if (steps.find((s) => s.machine)?.machine === 'winch') {
    const mid = async (sel) => {
      const r = await page.locator(sel).first().boundingBox();
      return [r.x + r.width / 2, r.y + r.height / 2];
    };
    const pairs = await page.locator('.gz-wh.gz-up').count();
    for (let i = 0; i < pairs; i += 1) {
      const [a, b] = [await mid('.gz-wh.gz-up:not(.gz-gone)'), await mid('.gz-wh.gz-dn:not(.gz-gone)')];
      await page.mouse.move(...a);
      await page.mouse.down();
      await page.mouse.move((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, { steps: 5 });
      await page.mouse.move(...b, { steps: 5 });
      await page.mouse.up();
      await page.waitForTimeout(500);
    }
    w.check(
      (await page.locator('.gz-wh.gz-up').count()) === 0,
      `${pairs} real drags: every wheel « × » met a wheel « ÷ »`,
    );
    const m0 = (await state()).miss;
    const left = await page.locator('.gz-wh.gz-dn').count();
    await page.click(`[data-gz-floor="${left}"]`);
    await page.waitForTimeout(1600);
    w.check((await state()).miss === m0 + 1, `a flag ${left} floors ABOVE 1: counted`);
    // a wrong flag never shows the answer (owner, 2026-12-02): the cabin went to HIS floor and stays there
    const [cab, zero, answer] = await Promise.all(
      ['[data-gz-cab]', `[data-gz-floor="${left}"]`, `[data-gz-floor="${-left}"]`].map((s) =>
        page.locator(s).boundingBox(),
      ),
    );
    const inRow = (row) => cab.y + cab.height / 2 > row.y && cab.y + cab.height / 2 < row.y + row.height;
    w.check(
      inRow(zero) && !inRow(answer),
      'after a wrong flag the cabin is on the floor HE chose and stays there, not on the right floor',
    );
    const said = await page.locator('#il-sayt').innerText();
    w.check(!/s’arrête à/.test(said), `Zéro's words do not give the floor (« ${said.slice(0, 60)}… »)`);
    await shot('the flag on the wrong side of 1');
    await page.waitForTimeout(900);
    await page.click(`[data-gz-floor="${-left}"]`);
    await page.waitForTimeout(1400);
    await shot('the cabin under 1');
  }

  // —— the first square of `racine-carree-en-probleme`, by hand: √30 caught on the ruler with REAL clicks (a click on
  // the ruler's own line used to be lost), a length that is not the nearest, one of another precision, the right one ——
  if (LESSON === 'racine-carree-en-probleme') {
    await page.click('[data-gz-gap="5"]');
    await page.waitForTimeout(900);
    await page.click('[data-gz-gap="4"]');
    await page.waitForTimeout(900);
    w.check(
      (await page.locator('[data-gz-len]').count()) === 3,
      'two real clicks on the ruler: √30 is held between 5,4 and 5,5, three lengths are offered',
    );
    const m0 = (await state()).miss;
    await page.click('[data-gz-len="5.4"]');
    await page.waitForTimeout(1300);
    const line = await page.locator('[data-gz-cable]').boundingBox();
    w.check(
      (await state()).miss === m0 + 1 && line && line.width > 100,
      'a length that is not the nearest: counted, and the side stays drawn at HIS length',
    );
    const said = await page.locator('#il-sayt').innerText();
    w.check(!/5,5/.test(said), `Zéro's words do not give the length (« ${said.slice(0, 60)}… »)`);
    await shot('the square: a length that is not the nearest');
    await page.click('[data-gz-len="5.47"]');
    await page.waitForTimeout(1300);
    w.check((await state()).miss === m0 + 2, 'a length of another precision: counted');
    await shot('the square: another precision');
    await page.click('[data-gz-len="5.5"]');
    await page.waitForTimeout(1200);
  }

  // —— the rest by « Démo ▸ », a picture at each new stop; a machine of the descriptor BY HAND ——
  const handled = new Set();
  const unknown = Object.keys(BY_HAND).filter((id) => !steps.some((s) => s.id === id && s.machine));
  w.check(
    unknown.length === 0,
    `the descriptor names machine steps of the lesson${unknown.length ? ` — not: ${unknown}` : ''}`,
  );
  let seen = '';
  // a key is followed by its LESSON WINDOW: what he has just lived, stated — read and measured once each
  const lessonsSeen = [];
  for (let i = 0; i < 400; i += 1) {
    const s = await state();
    if (s.finished && s.mode !== 'card') break;
    if (s.mode === 'card' && s.lesson && !lessonsSeen.includes(s.lesson)) {
      lessonsSeen.push(s.lesson);
      await page.waitForTimeout(450);
      const L = await page.evaluate(() => {
        const box = document.querySelector('#il-card > div');
        const r = box.getBoundingClientRect();
        return {
          labels: [...box.querySelectorAll('[data-il-block]')].map((b) => b.dataset.ilBlock),
          text: box.textContent,
          fits: box.scrollHeight <= box.clientHeight + 1 && r.top >= 56 && r.bottom <= window.innerHeight,
          raw: /\$|\*|undefined|NaN/.test(box.textContent),
        };
      });
      w.check(
        L.labels.length >= 2 && L.labels.at(-1) === 'Exemple' && L.text.includes('Ce que tu viens de vivre'),
        `${s.lesson}: its lesson window states what he has just lived (${L.labels.join(', ')})`,
      );
      w.check(L.fits && !L.raw, `${s.lesson}: the lesson window fits the screen, every formula drawn`);
      await shot(`${s.lesson}: its lesson window`);
    }
    if (s.mode === 'machine' && BY_HAND[s.at] && !handled.has(s.at)) {
      const id = s.at;
      handled.add(id);
      console.log(`… machine ${id}: played BY HAND (e2e/lessons/${LESSON}.zoom.mjs)`);
      await BY_HAND[id]({ page, w, shot, until, state });
      try {
        await until(() => window.__zoom.state().mode !== 'machine', null, 20000);
        w.check(true, `machine ${id}: done by hand`);
      } catch {
        w.check(false, `machine ${id}: done by hand (it was not, 20 s after the descriptor — finished by « Démo ▸ »)`);
      }
      continue;
    }
    if (s.mode === 'machine' && !BY_HAND[s.at] && !handled.has(s.at)) {
      handled.add(s.at);
      console.log(`NOT played by hand: ${s.at} (no function for it in e2e/lessons/${LESSON}.zoom.mjs) — « Démo ▸ »`);
    }
    const at = `${s.mode}:${s.at ?? ''}`;
    if (at !== seen && ['machine', 'round', 'card'].includes(s.mode) && !/q\d/.test(at)) {
      seen = at;
      await page.waitForTimeout(500);
      await shot(`demo — ${at}`, s.mode === 'round' ? { exit: ['[data-il-back]'] } : undefined);
    }
    await page.evaluate(() => window.__zoom.demo());
    await page.waitForTimeout(650);
  }
  w.check(
    lessonsSeen.join(',') ===
      steps
        .filter((x) => x.key)
        .map((x) => x.id)
        .join(','),
    `every key is followed by its lesson window (${lessonsSeen.join(', ')})`,
  );
  const end = await state();
  w.check(end.finished, `every step has a star (${JSON.stringify(end.stars)})`);
  await demoUntil((s) => s.mode === 'walk' || s.mode === 'card', 'the end');
  await shot('the top of the climb');
});
