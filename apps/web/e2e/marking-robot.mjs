// THE WALK OF « Le robot traceur » (`marking-robot`, lesson `programmer-des-blocs-personnalises`): played on a running vite of this tree, the API doubled in the
// browser (lib/walk.mjs). Every screen is checked (nothing scrolls or is cut, no text under 12 px, no raw formula). The
// rules of GAME_WORLD.md §0 every 2D lesson keeps: Zéro's card covers no control; no voice is cut; a wrong answer is
// never followed by the right one shown; the map as a teacher (every stop) and as a student (the stops reached); the lab
// opens and closes; the stage start, the check-up's parcel run and the ride (pure play) are kit2d's (Ligne Express's);
// the voice's words light up in the text shown for each line, and no line said has timings of another wording.
// EVERY GESTURE IS WALKED WITH THE REAL MOUSE AT LEAST ONCE (`mouseDrag`, page.mouse — never only a test handle: the
// owner could not move the hauban's pieces while a handle laid them, green; GAME_WORLD.md §0bis).
// Here: the ribbon CUT with the scissors (down on a seam, up), a block tapped, a card carried onto its twin (and one
// tapped onto a card that is not), the cards of the long pitch tapped, Romane's card carried onto the zone; Romane's
// script carried under the hat, the call carried (and tapped) into the marelle's holes, the number pulled out onto the
// hat, « relever le stylo » carried into the main programme then into the definition; the loop carried around the motif.
//   E2E_BASE=http://localhost:5173 node apps/web/e2e/marking-robot.mjs <outDir>   [RB_FROM=<place>] [RB_NOVOICE=1]
import { createWalk, lessonUrl } from './lib/walk.mjs';

const LESSON = 'programmer-des-blocs-personnalises';
const CHAPTER = 'algorithmique_programmation';
const w = createWalk('marking-robot');

// the places' geometry, in the scene's viewBox (gameworld/markingRobot/places/*.js, field.js)
const SEAM = { 7: [176, 474], 12: [926, 474], 15: [476, 534], 20: [326, 594] }; // ribbon({ n: 27, … }).seams
const BLOCK = (i) => [30 + 150 * (i % 6) + 71, 392 + 60 * Math.floor(i / 6) + 22];
const CARD = (i, n) => [480 + (i - (n - 1) / 2) * 184, 468];
const HAT = [590, 550]; // under Romane's hat « définir »
const SCRIPT = [570, 170]; // Romane's script, by its first block
const PALETTE_CASE = [815, 622];
const HOLE = (i) => [792, 168 + 50 * i + 22];
const HAT_TOP = [620, 100];
const UP_PIECE = [830, 492];
const MAIN_AFTER_CALL = [570, 518];
const DEF_END = [570, 340];
const LOOP_PIECE = [660, 492];
const MOTIF = [150, 482];

await w.run(async () => {
  const { page } = await w.student({ uid: 9600, lessonId: LESSON, url: `${lessonUrl(CHAPTER, LESSON)}?monde=1` });
  const until = (fn, arg, timeout = 30000) => page.waitForFunction(fn, arg, { timeout });
  const sayText = () => page.locator('[data-k2-say-text]').innerText();
  const noCover = async (where) => {
    const hit = await page.evaluate(() => {
      const say = document.querySelector('[data-k2-say]');
      if (!say?.classList.contains('is-on')) return [];
      const s = say.getBoundingClientRect();
      return [...document.querySelectorAll('.k2-dock button, .k2-dock input, .k2-copy button, .k2-copy input')]
        .filter((n) => n.offsetParent && !n.hidden)
        .map((n) => n.getBoundingClientRect())
        .filter((r) => r.width && !(r.right <= s.left || r.left >= s.right || r.bottom <= s.top || r.top >= s.bottom))
        .map((r) => `${Math.round(r.left)},${Math.round(r.top)}`);
    });
    w.check(hit.length === 0, `${where}: Zéro's card covers no control${hit.length ? ` (${hit.join(' ')})` : ''}`);
  };
  const noCut = async (where) => {
    const v = await page.evaluate(() => window.__k2.voice());
    w.check(
      !v?.cuts?.length,
      `${where}: no sentence of the voice was cut${v?.cuts?.length ? ` (${v.cuts.join(', ')})` : ''}`,
    );
  };
  /** The screen point of an SVG polygon's centre (its vertices' mean), or of an element's box centre. */
  const centreOf = (sel) =>
    page.evaluate((sel) => {
      const n = document.querySelector(sel);
      if (!n) return null;
      if (n.points) {
        let x = 0;
        let y = 0;
        for (let k = 0; k < n.points.numberOfItems; k += 1) {
          x += n.points.getItem(k).x;
          y += n.points.getItem(k).y;
        }
        const p = n.ownerSVGElement.createSVGPoint();
        p.x = x / n.points.numberOfItems;
        p.y = y / n.points.numberOfItems;
        const q = p.matrixTransform(n.getScreenCTM());
        return [q.x, q.y];
      }
      const r = n.getBoundingClientRect();
      return [r.left + r.width / 2, r.top + r.height / 2];
    }, sel);
  /** A REAL drag (every gesture is walked with the mouse at least once): down on `from`, moved in steps, up on `to`. */
  const mouseDrag = async (from, to) => {
    await page.mouse.move(from[0], from[1]);
    await page.mouse.down();
    await page.mouse.move(to[0], to[1], { steps: 14 });
    await page.mouse.up();
  };
  /** The voice's highlight: the word said lights up in the text shown for its line (`data-k2-read`), and moves on. */
  const textLights = async (where) => {
    await until(() => window.__k2.voice()?.state === 'speaking', null, 15000);
    await until(() => window.__k2.voice().now !== null, null, 8000);
    const word1 = (await page.evaluate(() => window.__k2.voice())).now;
    const lit = await page.evaluate(() => Boolean(document.querySelector('[data-k2-read] .k2-w.is-now')));
    await page.waitForTimeout(900);
    const word2 = (await page.evaluate(() => window.__k2.voice())).now;
    w.check(
      lit && word1 && word2 && word1 !== word2,
      `${where}: its words light up one by one as he says them (« ${word1} » then « ${word2} »)`,
    );
  };
  /** The parcel run (kit2d, Ligne Express's): the first parcel wrong on purpose, the right one never marked after it. */
  const parcelRun = async (where, endSel) => {
    let n = 0;
    for (;;) {
      const at = await page
        .waitForFunction(
          (sel) => {
            if (document.querySelector(sel)) return 'end';
            const all = [...document.querySelectorAll('[data-k2-parcel]')];
            return window.__k2.right() >= 0 && all.length >= 2 && all.every((p) => p.classList.contains('is-ready'))
              ? 'choose'
              : null;
          },
          endSel,
          { timeout: 90000 },
        )
        .then((h) => h.jsonValue());
      if (at === 'end') break;
      const r = await page.evaluate(() => window.__k2.right());
      if (n === 0) {
        const wrong = r === 0 ? 1 : 0;
        await page.locator(`[data-k2-parcel="${wrong}"]`).click({ force: true });
        await until((i) => document.querySelector(`[data-k2-parcel="${i}"]`)?.classList.contains('is-wrong'), wrong);
        w.check(
          !(await page.locator(`[data-k2-parcel="${r}"]`).getAttribute('class')).includes('is-right'),
          `${where}: after a wrong parcel, the right one is not marked`,
        );
      }
      await page.locator(`[data-k2-parcel="${r}"]`).click({ force: true });
      await until((i) => window.__k2.right() !== i, r, 20000);
      n += 1;
    }
    w.check(n >= 1, `${where}: ${n} questions caught on parcels`);
  };

  const FROM = process.env.RB_FROM ?? '';
  const NOVOICE = Boolean(process.env.RB_NOVOICE);
  const ORDER = ['', 'city', 'cour', 'piste', 'rush', 'teacher'];
  const from = (id) => ORDER.indexOf(FROM) <= ORDER.indexOf(id);
  const btn = async (id) => {
    const b = page.locator(`[data-k2-btn="${id}"]:not([disabled])`).first();
    await b.waitFor({ timeout: 90000 });
    await b.click();
  };
  const field = async (id) => {
    const f = page.locator(`[data-k2-input="${id}"]:not([disabled])`).first();
    await f.waitFor({ timeout: 90000 });
    return f;
  };
  const answer = async (id, v) => {
    await (await field(id)).fill(String(v).replace('.', ','));
    await btn(`${id}-ok`);
  };
  const reason = async (id, wrongFirst = false) => {
    await page.waitForSelector(`[data-k2-reasons="${id}"]`, { timeout: 90000 });
    if (wrongFirst) {
      await page.evaluate((id) => {
        const box = document.querySelector(`[data-k2-reasons="${id}"]`);
        [...box.querySelectorAll('button')].find((b) => b !== box.k2Right).click();
      }, id);
      await page.waitForTimeout(400);
      const cls = await page.evaluate(
        (id) => document.querySelector(`[data-k2-reasons="${id}"]`).k2Right.className,
        id,
      );
      w.check(!/is-right/.test(cls), `${id}: after a wrong reason, the right one is not marked`);
      await w.shot(page, `r-${id}-wrong`);
    }
    await page.evaluate((id) => document.querySelector(`[data-k2-reasons="${id}"]`).k2Right.click(), id);
  };
  const state = () => page.evaluate(() => document.querySelector('[data-k2-place]')?.rbState?.());
  /** Waits until the place's state passes `fn(s, arg)`; a timeout names the test and the state it saw. */
  const placeState = (fn, arg, timeout = 30000) =>
    page
      .waitForFunction(
        ([src, a]) => {
          const s = document.querySelector('[data-k2-place]')?.rbState?.();
          // eslint-disable-next-line no-new-func
          return s ? new Function('s', 'a', `return (${src})(s, a)`)(s, a) : false;
        },
        [String(fn), arg],
        { timeout },
      )
      .catch(async (e) => {
        const seen = await state().catch(() => null);
        const scene = await page.evaluate(() => window.__k2?.scene?.()).catch(() => null);
        throw new Error(
          `waiting for ${String(fn)} in ${scene}, state ${JSON.stringify(seen)}: ${e.message.split('\n')[0]}`,
        );
      });
  const pt = (X, Y) =>
    page.evaluate(
      ([X, Y]) => {
        const svg = document.querySelector('[data-k2-place] [data-k2-svg]');
        const p = svg.createSVGPoint();
        p.x = X;
        p.y = Y;
        const q = p.matrixTransform(svg.getScreenCTM());
        return [q.x, q.y];
      },
      [X, Y],
    );
  const drag = async (a, b) => mouseDrag(await pt(...a), await pt(...b));
  const clickAt = async (a) => page.mouse.click(...(await pt(...a)));
  /** THE SCISSORS: the real mouse down on a seam, a small move along it, up — the seam opens. */
  const cut = async (k) => {
    const [x, y] = await pt(...SEAM[k]);
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x, y + 6, { steps: 3 });
    await page.mouse.up();
  };
  // a gesture is live once its question card is in the console (it comes after Zéro's sentence, never cutting it):
  // drawn is not yet live
  const live = (words) =>
    until((t) => (document.querySelector('[data-rb-q]')?.textContent || '').includes(t), words, 90000);
  const piece = async (id, words) => {
    await page.waitForSelector(`[data-k2-place] [data-rb-piece="${id}"]`, { state: 'attached', timeout: 90000 });
    await live(words);
    await page.waitForTimeout(300);
  };
  /** After a wrong answer: the right number is not in Zéro's card (as a whole number, « 17 » not inside « 170 »). */
  const notShown = async (where, right) => {
    const text = await sayText();
    const re = new RegExp(`(^|[^\\d,])${String(right).replace('.', ',')}(?![\\d,]*\\d)`);
    w.check(!re.test(text), `${where}: after a wrong answer, the right one (${right}) is not shown`);
  };
  const wrongThenRight = async (id, wrong, right, where) => {
    await answer(id, wrong);
    await page.waitForTimeout(500);
    await notShown(where, right);
    await w.shot(page, `w-${id}`);
    await answer(id, right);
  };
  const dark = async (where) => {
    const bad = await page.evaluate(() => {
      const lum = (c) => {
        const m = c.match(/[\d.]+/g)?.map(Number);
        if (!m || (m.length > 3 && m[3] < 0.5)) return 1;
        return (0.299 * m[0] + 0.587 * m[1] + 0.114 * m[2]) / 255;
      };
      return [...document.querySelectorAll('.k2-dock, .rb-q, .k2-q, .k2-copy, .rb-plate')]
        .filter((n) => n.offsetParent && lum(getComputedStyle(n).backgroundColor) < 0.5)
        .map((n) => n.className);
    });
    w.check(
      bad.length === 0,
      `${where}: the console and its cards are light${bad.length ? ` (${bad.join(' | ')})` : ''}`,
    );
  };
  const ride = async (to) => {
    await until(() => window.__k2.scene() === 'ride', null, 90000);
    w.check(
      (await page.locator('[data-k2-ride-calc], [data-k2-input^="ride"]').count()) === 0,
      `ride to ${to}: pure play, no calculation on the road`,
    );
    if (to === 'city') {
      await page.waitForTimeout(2500);
      await w.shot(page, '10-ride');
    }
    await page.evaluate(() => window.__k2.boost(4));
    await until(() => document.querySelector('[data-k2-arrive]')?.textContent, null, 120000);
    if (to !== 'rush') await until((id) => window.__k2.scene() === id, to, 60000);
  };
  const copy = async (where, shotName, windows = 1) => {
    await page.waitForSelector('[data-k2-copy]', { timeout: 120000 });
    const right = await page.evaluate(() => window.__k2.holes());
    w.check(right.length >= 3, `${where}: the copy has holes to fill (${right.length}: ${right.join(' | ')})`);
    const fill = async (wrong) => {
      const inputs = page.locator('[data-k2-copy] input[data-k2-hole]');
      const picks = page.locator('[data-k2-copy] .k2-pick');
      let k = 0;
      let p = 0;
      for (const r of right) {
        if (/^-?[\d,.]+$/.test(r)) {
          await inputs.nth(k).fill(wrong && k === 0 ? String(Number(r.replace(',', '.')) + 1).replace('.', ',') : r);
          k += 1;
        } else {
          // several picks may offer the same words (« zone », « ligne »): each pick is filled in ITS group
          await picks
            .nth(p)
            .locator(`[data-k2-word="${r.replace(/"/g, '\\"')}"]`)
            .click();
          p += 1;
        }
      }
    };
    await fill(true);
    await btn('copy-check');
    await page.waitForTimeout(300);
    const first = page.locator('[data-k2-copy] input[data-k2-hole]').first();
    if (await first.count())
      w.check(
        (await first.evaluate((n) => n.classList.contains('is-no'))) &&
          (await first.inputValue()) !== right.find((r) => /^-?[\d,.]+$/.test(r)),
        `${where}: a wrong hole is marked and keeps HIS number`,
      );
    await w.shot(page, shotName);
    await noCover(`${where} copy`);
    await dark(`${where} copy`);
    await fill(false);
    await btn('copy-check');
    for (let k = 0; k < windows; k += 1) {
      await page.waitForSelector('[data-k2-btn="understood"]', { timeout: 60000 });
      await page.waitForTimeout(700);
      await w.shot(page, `${shotName}-window${k || ''}`);
      await btn('understood');
      await page.waitForTimeout(500);
    }
  };

  await until(() => window.__k2?.scene());
  if (!FROM) {
    await w.shot(page, '01-intro');
    await noCover('intro');
    await page.evaluate(() => window.__k2.map(false));
    const studentOpen = await page.locator('[data-k2-map-stop]:not([disabled])').count();
    await w.shot(page, '02-map-student');
    await page.locator('[data-k2-map-close]').click();
    await page.evaluate(() => window.__k2.map(true));
    const teacherOpen = await page.locator('[data-k2-map-stop]:not([disabled])').count();
    await w.shot(page, '03-map-teacher');
    w.check(
      teacherOpen > studentOpen,
      `the map: a teacher opens every stop (${teacherOpen}), a student those reached (${studentOpen})`,
    );
    await page.locator('[data-k2-map-close]').click();
    // « 🧪 Labo » is the kit's door to « Mon labo » (this lesson has no atelier of its own): it opens and closes
    w.check((await page.locator('[data-k2-lab]').count()) === 1, 'the lab key is in the top bar');
    await page.locator('[data-k2-lab]').first().click();
    await page.waitForSelector('[data-k2-labhost] [data-lesson-lab]', { timeout: 20000 });
    w.check(await page.evaluate(() => window.__k2.state().lab), 'the lab opens over the lesson');
    await w.shot(page, '04-lab');
    await page.locator('[data-k2-labhost] [data-ll-close]').first().click();
    await until(() => !window.__k2.state().lab);
    w.check(true, 'the lab opens and closes');
    await btn('start');
    await page.waitForSelector('[data-k2-card="hook"]', { timeout: 30000 });
    if (!NOVOICE) await textLights('the opening question');
    await w.shot(page, '05-hook');
    await dark('the opening question');
    await btn('hook-bordure');
    await until(() => document.querySelector('[data-k2-arrive]')?.textContent, null, 30000);
    w.check(true, 'stage start: the arrival sign before the check-up');
    await w.shot(page, '05b-stage-start');
    await btn('check-start');
    await parcelRun('check-up', '[data-k2-btn="check-go"]');
    await w.shot(page, '06-check-done');
    await btn('check-go');
    await ride('city');
  } else if (FROM !== 'teacher') await page.evaluate((id) => window.__k2.jump(id), FROM);

  // ── « Le city-stade »: the ribbon cut, the twins stacked, the main programme, predictions, the long pitch ──
  if (from('city')) {
    await until(() => window.__k2.scene() === 'city', null, 60000);
    await btn('ci-run');
    // the whole programme paints the pitch (38,5 m) — caught before the screenshot, whose resume twin takes time
    await placeState((s) => s.painted > 38, null, 60000);
    await w.shot(page, '11-city');
    await noCover('city');
    await dark('city');
    await btn('ci-cut-ok'); // no cut at all: the world says so
    await page.waitForTimeout(400);
    await w.shot(page, '12-city-nocut');
    // a block tapped: its piece painted alone (the whole ribbon, one piece)
    await clickAt(BLOCK(3));
    await page.waitForTimeout(300);
    // the scissors, the real mouse: three seams — the fourth job is still with the fifth
    for (const k of [7, 12, 15]) {
      await cut(k);
      await placeState((s, k) => s.seams.includes(k), k);
    }
    await btn('ci-cut-ok');
    await page.waitForTimeout(400);
    await notShown('city, a cut', 20);
    await w.shot(page, '13-city-cut-wrong');
    await cut(20);
    await placeState((s) => s.seams.join() === '7,12,15,20');
    await w.shot(page, '14-city-cut');
    await btn('ci-cut-ok');
    // the cards: a way tapped onto the other way (not twins), then the zone CARRIED onto its twin
    await piece('c0', 'Pose l’un sur l’autre');
    await placeState((s) => s.cards?.length === 5, null, 60000);
    await page.waitForTimeout(600);
    await clickAt(CARD(1, 5));
    await clickAt(CARD(3, 5));
    await page.waitForTimeout(400);
    await w.shot(page, '15-city-ways-not-twins');
    await placeState((s) => s.cards.length === 5);
    await drag(CARD(0, 5), CARD(4, 5));
    await placeState((s) => s.cards.length === 4);
    await btn('ci-main');
    await w.shot(page, '16-city-main');
    await reason('ci-dire1', true);
    await reason('ci-dire2');
    // PRÉVOIR: the five pieces counted (a miss: a new ribbon), then the three different pieces of the next one
    await answer('ci-pred-0', 5);
    await page.waitForTimeout(500);
    await notShown('city, a prediction', 2);
    await w.shot(page, '17-city-predict-wrong');
    await answer('ci-pred-1', 3);
    await reason('ci-why');
    // VARIER: the long pitch — the zone tapped, then each way typed
    await page.waitForSelector('[data-k2-place] [data-rb-card="r0"]', { state: 'attached', timeout: 90000 });
    await page.waitForTimeout(800);
    await w.shot(page, '18-city-long');
    // the cards answer once Zéro has said the new pitch (the voice is never cut): their question is in the console
    await live('Clique sur une carte');
    await page.waitForTimeout(300);
    await clickAt(CARD(0, 4));
    await page.waitForTimeout(300);
    for (let k = 0; k < 40 && !(await page.locator('[data-k2-input="ci-way-B"]').count()); k += 1) {
      await clickAt(CARD(1, 4));
      await page.waitForTimeout(500);
    }
    await wrongThenRight('ci-way-B', 15, 17, 'city, the long pitch');
    await page.waitForTimeout(1500);
    for (let k = 0; k < 40 && !(await page.locator('[data-k2-input="ci-way-D"]').count()); k += 1) {
      await clickAt(CARD(3, 4));
      await page.waitForTimeout(500);
    }
    await answer('ci-way-D', 17);
    await btn('ci-long');
    await placeState((s) => s.painted > 38 || s.cards?.length === 2, null, 60000);
    await w.shot(page, '19-city-long-done');
    // Romane's zone carried onto the zone: refused; Victor's zone painted
    await page.waitForSelector('[data-k2-place] [data-rb-piece="romane"]', { state: 'attached', timeout: 90000 });
    // her card answers once Zéro has told her story
    await live('Pose sa carte');
    await page.waitForTimeout(300);
    await drag(CARD(1, 2), CARD(0, 2));
    await page.waitForTimeout(400);
    await w.shot(page, '20-city-romane');
    await btn('ci-victor');
    // L'ERREUR: Léon's piece 19–24 tapped (another piece first)
    await page.waitForSelector('[data-k2-place] [data-rb-block="18"]', { state: 'attached', timeout: 90000 });
    await placeState((s) => s.seams.join() === '6,12,18,24', null, 60000);
    await live('Clique sur son morceau');
    await page.waitForTimeout(300);
    await clickAt(BLOCK(2));
    await page.waitForTimeout(400);
    await clickAt(BLOCK(18));
    await w.shot(page, '21-city-leon');
    await reason('ci-leon', true);
    await copy('city', '22-city-copy');
    if (!NOVOICE) await noCut('city');
  }

  // ── « La cour »: the script defined once, called eight times; the input pulled; the slabs; the plot; Victor ──
  if (from('cour')) {
    if (FROM !== 'cour') await ride('cour');
    await until(() => window.__k2.scene() === 'cour', null, 60000);
    await btn('co-one');
    await w.shot(page, '30-cour');
    await noCover('cour');
    await dark('cour');
    await piece('stack', 'sous le chapeau');
    await page.waitForTimeout(800);
    await drag(SCRIPT, HAT);
    await placeState((s) => s.hat?.name === 'case');
    await w.shot(page, '31-cour-defined');
    await piece('case', 'dans chaque trou');
    await page.waitForTimeout(800);
    await drag(PALETTE_CASE, HOLE(0));
    await placeState((s) => s.holes === 1);
    for (let i = 1; i < 8; i += 1) {
      await clickAt(HOLE(i));
      await placeState((s, i) => s.holes === i + 1, i);
    }
    await w.shot(page, '32-cour-holes');
    await btn('co-marelle');
    await placeState((s) => s.painted > 19, null, 60000);
    await w.shot(page, '33-cour-marelle');
    // the number pulled out onto the hat: 90 first (the world says what HIS input would change), then 0,6
    await piece('num-90', 'Tire du corps');
    await page.waitForTimeout(600);
    const at90 = await centreOf('[data-k2-place] [data-rb-piece="num-90"] circle');
    await mouseDrag(at90, await pt(...HAT_TOP));
    await page.waitForTimeout(400);
    await w.shot(page, '34-cour-pull-90');
    await placeState((s) => s.hat?.name === 'case');
    await page.waitForTimeout(800);
    const at06 = await centreOf('[data-k2-place] [data-rb-piece="num-0.6"] circle');
    await mouseDrag(at06, await pt(...HAT_TOP));
    await placeState((s) => s.hat?.name === 'carré');
    await wrongThenRight('co-call-0', 0.6, 0.7, 'cour, a call');
    await answer('co-call-1', 1.3);
    await answer('co-call-2', 1.9);
    await placeState((s) => s.painted > 15.5, null, 60000);
    await w.shot(page, '35-cour-cible');
    await reason('co-dire1', true);
    await reason('co-dire2');
    await answer('co-pred-0', 2.2);
    await page.waitForTimeout(500);
    await notShown('cour, a prediction', 8.8);
    await w.shot(page, '36-cour-predict-wrong');
    await answer('co-pred-1', 8.4);
    await reason('co-why');
    await wrongThenRight('co-slab-0', 2, 0.8, 'cour, the slabs');
    await answer('co-slab-1', 1.6);
    await answer('co-slab-2', 2.4);
    await w.shot(page, '37-cour-slabs');
    await btn('co-plot');
    await piece('up', 'Où corriger');
    await page.waitForTimeout(800);
    await w.shot(page, '38-cour-plot');
    await drag(UP_PIECE, MAIN_AFTER_CALL);
    await page.waitForTimeout(500);
    await w.shot(page, '39-cour-plot-main');
    await page.waitForTimeout(1800);
    await drag(UP_PIECE, DEF_END);
    await placeState((s) => s.phase === 'plotted');
    await btn('co-victor');
    await reason('co-victor-q', true);
    await w.shot(page, '40-cour-victor');
    await copy('cour', '41-cour-copy');
    if (!NOVOICE) await noCut('cour');
  }

  // ── « La piste cyclable »: the loop around the motif, the teeth counted, the rosace, Inès ──
  if (from('piste')) {
    if (FROM !== 'piste') await ride('piste');
    await until(() => window.__k2.scene() === 'piste', null, 60000);
    await btn('pi-one');
    await w.shot(page, '50-piste');
    await noCover('piste');
    await dark('piste');
    await piece('loop', 'autour des deux blocs');
    await page.waitForTimeout(600);
    await drag(LOOP_PIECE, MOTIF);
    await wrongThenRight('pi-count-1', 6, 7, 'piste, the teeth');
    await placeState((s) => s.painted > 10, null, 60000);
    await w.shot(page, '51-piste-teeth');
    await answer('pi-count-2', 9);
    await wrongThenRight('pi-angle', 50, 60, 'piste, the rosace');
    await placeState((s) => s.ground === 'island' && s.painted > 21, null, 60000);
    await w.shot(page, '52-piste-rosace');
    await reason('pi-dire1', true);
    await reason('pi-dire2');
    await answer('pi-pred-0', 5);
    await page.waitForTimeout(500);
    await notShown('piste, a prediction', 4);
    await answer('pi-pred-1', 11);
    await reason('pi-why');
    await wrongThenRight('pi-step', 0.5, 0.7, 'piste, the move');
    await w.shot(page, '53-piste-reverse');
    await btn('pi-ines60');
    await btn('pi-ines');
    await reason('pi-ines-q', true);
    await w.shot(page, '54-piste-ines');
    await copy('piste', '55-piste-copy');
    if (!NOVOICE) await noCut('piste');
  }

  if (from('rush')) {
    if (FROM !== 'rush') await ride('rush');
    await btn('rush-start');
    await parcelRun('the last round', '[data-k2-reasons="rush-sort-0"]');
    await w.shot(page, '60-rush-sort');
    for (let k = 0; k < 4; k += 1) await reason(`rush-sort-${k}`);
    await page.waitForSelector('[data-k2-copy]', { timeout: 120000 });
    await w.shot(page, '60b-rush-problem');
    await noCover('the last round, the problem');
    await copy('the last round', '61-rush-copy', 0);
    await until(() => window.__k2.scene() === 'end', null, 60000);
    if (!FROM)
      w.check(await page.locator('[data-k2-end-pair]').count(), 'the end: the opening answer beside the proved one');
    await w.shot(page, '62-end');
    const keys = !FROM || FROM === 'city' ? await page.locator('[data-k2-end-key]').count() : 0;
    const benchText = () =>
      page.evaluate(() =>
        ['[data-kb-formula]', '[data-kb-scene]', '[data-kb-say]']
          .map((q) => document.querySelector(q).textContent)
          .join(),
      );
    const press = (id) => page.locator(`[data-kb-scene] [data-press="${id}"]`).first().click();
    const typeIn = (id, v) =>
      page.fill(`[data-kb-in="${id}"]`, String(v)).then(() => page.press(`[data-kb-in="${id}"]`, 'Enter'));
    const BENCHES = [
      [
        'decoupe',
        [
          ['opening the seam after block 7', () => press('seam:7')],
          ['opening the seam after block 12', () => press('seam:12')],
          ['opening the seam after block 15', () => press('seam:15')],
          ['opening the seam after block 20', () => press('seam:20')],
          ['tapping a block', () => press('block:13')],
        ],
      ],
      [
        'atelier',
        [
          ['typing one call', () => typeIn('calls', 1)],
          ['typing a side of 1,5', () => typeIn('side', '1,5')],
        ],
      ],
      [
        'frise',
        [
          ['the crossing of 7,65 m chosen', () => page.locator('[data-kb-case="0"]').click()],
          ['typing a gap of 0,35', () => typeIn('g', '0,35')],
          ['typing a rosace of 8 teeth', () => typeIn('m', 8)],
          ['typing a turn of 45°', () => typeIn('a', 45)],
          ['one more turn of the loop', () => press('more')],
          ['typing 9 turns', () => typeIn('n', 9)],
        ],
      ],
    ];
    for (let k = 0; k < keys; k += 1) {
      const [kind, moves] = BENCHES[k];
      await page.locator('[data-k2-end-key]').nth(k).click();
      await page.waitForSelector(
        `[data-rb-lab="${kind}"] [data-kb-scene] [data-drag], [data-rb-lab="${kind}"] [data-kb-scene] [data-press]`,
        { timeout: 15000 },
      );
      let was = await benchText();
      for (const [what, move] of moves) {
        await move();
        await page.waitForTimeout(200);
        const now = await benchText();
        w.check(
          now !== was && (await page.locator('[data-rb-lab-out] .katex').count()) >= 1,
          `fiche bench ${kind}: ${what} changes what it says`,
        );
        was = now;
      }
      w.check(
        (await page.locator('.kb__quest.is-won').count()) === 1,
        `fiche bench ${kind}: its challenge is won by his hand`,
      );
      await w.shot(page, `63-fiche-lab-${kind}`);
      await page.keyboard.press('Escape');
      await page.waitForTimeout(300);
    }
    if (!FROM || FROM === 'city') w.check(keys === 3, `the end: the three windows open with their bench (${keys})`);
  }

  if (FROM !== 'teacher' && !NOVOICE) {
    await noCut('the whole lesson');
    const v = await page.evaluate(() => window.__k2.voice());
    w.check(
      v.unread.length === 0,
      `voice: every line said had its text on screen to light up (${v.unread.join(' ') || 'all'})`,
    );
    w.check(v.stale.length === 0, `voice: no stale clip (${v.stale.join(' ') || 'none'})`);
    console.log(`voice: ${v.misses.length} card texts without a line${v.misses.map((t) => `\n  « ${t} »`).join('')}`);
    console.log(`voice: ${v.untimed?.length ?? '?'} lines without timings: ${(v.untimed ?? []).join(' ')}`);
  }

  // ── a TEACHER opens each stage straight from the map ──
  {
    const { page: tp } = await w.teacher({ uid: 9601, lessonId: LESSON, url: `${lessonUrl(CHAPTER, LESSON)}?monde=1` });
    await tp.waitForFunction(() => window.__k2?.scene(), null, { timeout: 30000 });
    for (const id of ['city', 'cour', 'piste']) {
      await tp.locator('[data-k2-map]').click();
      await tp.waitForSelector(`[data-k2-map-stop="${id}"]`);
      const open = await tp.locator(`[data-k2-map-stop="${id}"]:not([disabled])`).count();
      if (id === 'city') await w.shot(tp, '70-teacher-map');
      w.check(open === 1, `teacher: the stop « ${id} » is open on his map from the start`);
      if (!open) {
        await tp.locator('[data-k2-map-close]').click();
        continue;
      }
      await tp.locator(`[data-k2-map-stop="${id}"]`).click();
      await tp.waitForFunction((id) => window.__k2.scene() === id, id, { timeout: 30000 });
      await tp.waitForSelector('[data-k2-place] [data-rb-layer="things"]', { state: 'attached', timeout: 30000 });
      await tp.waitForTimeout(1500);
      w.check(true, `teacher: « ${id} » opens straight from the map`);
      await w.shot(tp, `71-teacher-${id}`);
    }
  }

  // a lesson has ONE world: the word of a former world opens NO world — the lesson's home
  {
    await page.goto(`${lessonUrl(CHAPTER, LESSON)}?monde=reglable`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(4000);
    const there = await page.evaluate(() => ({
      world: Boolean(window.__k2) || Boolean(document.querySelector('[data-gameworld]')),
      body: document.body.innerText.length,
    }));
    w.check(!there.world && there.body > 0, '?monde=reglable opens no former world: the lesson’s home');
    if (process.argv[2]) await page.screenshot({ path: `${process.argv[2]}/90-no-former-world.png` });
  }
});
