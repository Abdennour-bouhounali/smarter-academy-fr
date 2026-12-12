// THE WALK OF « Le fablab du collège » (`school-fablab`, lesson `frequence-et-probabilite`): played on a running vite of
// this tree, the API doubled in the browser (lib/walk.mjs). Every screen is checked (nothing scrolls or is cut, no text
// under 12 px, no raw formula). The rules of GAME_WORLD.md §0 every 2D lesson keeps: Zéro's card covers no control; no
// voice is cut; a wrong answer is never followed by the right one shown; the map as a teacher (every stop) and as a
// student (the stops reached); the lab opens and closes; the stage start, the check-up's parcel run and the ride (pure
// play) are kit2d's; the voice's words light up in the text shown for each line.
// EVERY GESTURE IS WALKED WITH THE REAL MOUSE AT LEAST ONCE (GAME_WORLD.md §0bis). Here: F9 pressed, then HELD; a
// bracket of the ribbon and the threshold marker dragged; the bounds typed; the wheel's parts tapped; the scissors
// carried onto the wheel; the bag pressed; the bundles carried (and clicked) onto the pile; the lever pulled; the flag
// dragged on the last row; the twin bag's tokens tapped and the open bag carried onto them; the dome tapped; the
// spreadsheet's row carried onto the label; the dice carried into the shaker's slot and onto the trays; the band dragged.
//   E2E_BASE=http://localhost:5173 node apps/web/e2e/school-fablab.mjs <outDir>   [FB_FROM=<place>] [FB_NOVOICE=1]
import { createWalk, lessonUrl } from './lib/walk.mjs';

const LESSON = 'frequence-et-probabilite';
const CHAPTER = 'organisation_gestion_donnees_fonctions';
const w = createWalk('school-fablab');

// the places' geometry, in the scene's viewBox (gameworld/schoolFablab/field.js)
const F9 = [466, 608];
const ribX = (n) => 246 + 15 * n;
const BRACKET_Y = 300; // a bracket's grip (RIB.y − 30)
const MARKER_Y = 368; // the threshold marker (RIB.y + 38)
const WHEEL = [840, 236];
const SCISSORS = [800, 582];
const BAG = [120, 516];
const bundleAt = (i) => [26 + 120 * (i % 2) + 55, 90 + 96 * Math.floor(i / 2) + 42];
const PILE = [520, 645];
const LEVER = [895, 640];
const pctX = (p) => 380 + 5.4 * p;
const rowY = (k) => 140 + 50 * k;
const OPEN_BAG = [890, 632];
const TOKENS = [596, 630];
const DOME = [860, 650];
const LABEL = [120, 404];
const SLOT = [490, 100];
const DIE_HOME = (i) => [48 + 56 * i, 380];
const OUT = [600, 200];
const KIT = [862, 390];
const REDO = [862, 580];
const valY = (v, top) => 660 - (380 * v) / top;

await w.run(async () => {
  const { page } = await w.student({ uid: 9610, lessonId: LESSON, url: `${lessonUrl(CHAPTER, LESSON)}?monde=1` });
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
  const mouseDrag = async (from, to) => {
    await page.mouse.move(from[0], from[1]);
    await page.mouse.down();
    await page.mouse.move(to[0], to[1], { steps: 14 });
    await page.mouse.up();
  };
  const wrongNotFollowedByRight = async (where, right) => {
    const text = await sayText();
    w.check(!text.includes(String(right)), `${where}: after a wrong answer, the right one (${right}) is not shown`);
  };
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

  const FROM = process.env.FB_FROM ?? '';
  const NOVOICE = Boolean(process.env.FB_NOVOICE);
  const ORDER = ['', 'tableur', 'sac', 'des', 'rush', 'teacher'];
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
  /** A number typed in a field (its twin on the scene follows), no button. */
  const type = async (id, v) => (await field(id)).fill(String(v));
  /** A number typed in a field, then its « Valider ✓ ». */
  const answer = async (id, v) => {
    await type(id, v);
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
  const est = async (id) => {
    const b = page.locator(`[data-k2-btn^="${id}-"]`).first();
    await b.waitFor({ timeout: 90000 });
    await b.click();
  };
  /** Waits until the place's state passes `fn(s, arg)` (a pure function, sent as its source). */
  const state = () => page.evaluate(() => document.querySelector('[data-k2-place]')?.fbState?.());
  /** Waits until the place's state passes `fn`; a timeout names the test and the state it saw. */
  const placeState = (fn, arg, timeout = 30000) =>
    page
      .waitForFunction(
        ([src, a]) => {
          const s = document.querySelector('[data-k2-place]')?.fbState?.();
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
  /** F9 pressed (a short press: one draw) or HELD (`ms`: the run goes on by itself). */
  const f9 = async (ms = 60) => {
    const [x, y] = await pt(...F9);
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.waitForTimeout(ms);
    await page.mouse.up();
  };
  /** Zéro's card says `re` (within a few seconds: a verdict may follow a run of draws). */
  const said = async (re, what) => {
    let text = '';
    for (let k = 0; k < 24; k += 1) {
      await page.waitForTimeout(350);
      text = await sayText();
      if (re.test(text)) break;
    }
    w.check(re.test(text), `${what} (« ${text.slice(0, 90)} »)`);
  };
  /** A real click inside a sector of the wheel (the mean of points along its outline: a sector is convex). */
  const clickPart = async (i) => {
    const at = await page.evaluate((i) => {
      const p = document.querySelector(`[data-k2-place] [data-fb-part="${i}"]`);
      const L = p.getTotalLength();
      let [x, y] = [0, 0];
      for (let k = 0; k < 24; k += 1) {
        const q = p.getPointAtLength((L * k) / 24);
        x += q.x / 24;
        y += q.y / 24;
      }
      return [x, y];
    }, i);
    await clickAt(at);
  };
  const dark = async (where) => {
    const bad = await page.evaluate(() => {
      const lum = (c) => {
        const m = c.match(/[\d.]+/g)?.map(Number);
        if (!m || (m.length > 3 && m[3] < 0.5)) return 1;
        return (0.299 * m[0] + 0.587 * m[1] + 0.114 * m[2]) / 255;
      };
      return [...document.querySelectorAll('.k2-dock, .fb-q, .k2-q, .k2-copy, .fb-plate')]
        .filter((n) => n.offsetParent && lum(getComputedStyle(n).backgroundColor) < 0.5)
        .map((n) => n.className);
    });
    w.check(
      bad.length === 0,
      `${where}: the console and its cards are light${bad.length ? ` (${bad.join(' | ')})` : ''}`,
    );
  };
  const zeroSize = async (where) => {
    const r = await page.evaluate(() => {
      const z = document.querySelector('[data-k2-place] [data-fb-zero]')?.getBoundingClientRect().height ?? 0;
      const p = document.querySelector('[data-k2-place] [data-fb-person]')?.getBoundingClientRect().height ?? 0;
      return [z, p];
    });
    w.check(
      r[0] > 0 && r[1] > 0 && r[0] / r[1] > 0.6,
      `${where}: Zéro at his size (${Math.round(r[0])} px, a person ${Math.round(r[1])} px)`,
    );
  };
  const ride = async (to) => {
    await until(() => window.__k2.scene() === 'ride', null, 90000);
    w.check(
      (await page.locator('[data-k2-ride-calc], [data-k2-input^="ride"]').count()) === 0,
      `ride to ${to}: pure play, no calculation on the road`,
    );
    if (to === 'tableur') {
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
      let k = 0;
      for (const r of right) {
        if (/^-?[\d,.]+$/.test(r)) {
          await inputs.nth(k).fill(wrong && k === 0 ? String(Number(r.replace(',', '.')) + 1) : r);
          k += 1;
        } else
          await page
            .locator(`[data-k2-copy] [data-k2-word="${r.replace(/"/g, '\\"')}"]`)
            .first()
            .click();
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
  const wrongThenRight = async (id, wrong, right, where, hide) => {
    await answer(id, wrong);
    await page.waitForTimeout(400);
    await wrongNotFollowedByRight(where, hide ?? right);
    await w.shot(page, `w-${id}`);
    await answer(id, right);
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
    if (await page.locator('[data-k2-lab]').count()) {
      await page.locator('[data-k2-lab]').first().click();
      await page.waitForSelector('[data-k2-labhost] [data-lesson-lab]', { timeout: 20000 });
      w.check(await page.evaluate(() => window.__k2.state().lab), 'the lab opens over the lesson');
      await w.shot(page, '04-lab');
      await page.locator('[data-k2-labhost] [data-ll-close]').first().click();
      await until(() => !window.__k2.state().lab);
      w.check(true, 'the lab opens and closes');
    }
    await btn('start');
    await page.waitForSelector('[data-k2-card="hook"]', { timeout: 30000 });
    if (!NOVOICE) await textLights('the opening question');
    w.check(
      (await page.locator('[data-k2-card="hook"] [data-fb-zero], [data-k2-card="hook"] .fb-die').count()) >= 1,
      'the opening question: Maëlle’s die and her twelve throws are drawn',
    );
    await w.shot(page, '05-hook');
    await dark('the opening question');
    await btn('hook-rate');
    await until(() => document.querySelector('[data-k2-arrive]')?.textContent, null, 30000);
    w.check(true, 'stage start: the arrival sign before the check-up');
    await w.shot(page, '05b-stage-start');
    await btn('check-start');
    await parcelRun('check-up', '[data-k2-btn="check-go"]');
    await w.shot(page, '06-check-done');
    await btn('check-go');
    await ride('tableur');
  } else if (FROM !== 'teacher') await page.evaluate((id) => window.__k2.jump(id), FROM);

  // ── « Le tableur »: the die's bounds, the wheel's threshold, PRÉVOIR, the program, the scissors, the loop ──
  if (from('tableur')) {
    await until(() => window.__k2.scene() === 'tableur', null, 60000);
    await page.waitForSelector('[data-k2-input="ta-lo"]', { timeout: 90000 });
    await placeState((s) => s.lo === 0 && s.hi === 6);
    await w.shot(page, '11-tableur');
    await noCover('tableur');
    await dark('tableur');
    await zeroSize('tableur');
    // Bastien's bounds 0…6: four presses of F9, the 0 falls on no face
    for (let k = 0; k < 4; k += 1) {
      await f9();
      await placeState((s, k) => s.n === k + 1, k);
      await page.waitForTimeout(250);
    }
    await said(/0/, 'tableur: a 0 drawn is told');
    await w.shot(page, '12-tableur-zero');
    // the low bracket dragged from 0 to 1 (the real mouse); then 1…5 typed: F9 held, the 6 never comes
    await drag([ribX(0), BRACKET_Y], [ribX(1), BRACKET_Y]);
    await placeState((s) => s.lo === 1 && s.n === 0);
    w.check(
      (await page.locator('[data-k2-input="ta-lo"]').inputValue()) === '1',
      'tableur: the bracket writes its bound',
    );
    await type('ta-hi', 5);
    await placeState((s) => s.hi === 5);
    await f9(700);
    await placeState((s) => s.n >= 20 && !s.auto, null, 60000);
    await said(/6/, 'tableur: 1…5 leaves the face 6 dark');
    await w.shot(page, '13-tableur-no-six');
    await type('ta-hi', 6);
    await placeState((s) => s.hi === 6 && s.n === 0);
    await f9(700);
    await placeState((s) => s.n === 60, null, 60000);
    await w.shot(page, '14-tableur-die-done');
    // the wheel of 12: the threshold marker dragged to 7 (one too many), then typed 5; F9 held: 240 draws
    await placeState((s) => s.piece === 'wheel', null, 60000);
    await page.waitForSelector('[data-k2-input="ta-cut"]', { timeout: 90000 });
    await type('ta-hi', 12);
    await placeState((s) => s.hi === 12);
    await drag([ribX(0) + 7.5, MARKER_Y], [ribX(7) + 7.5, MARKER_Y]);
    await placeState((s) => s.cut === 7);
    await said(/7/, 'tableur: a threshold of 7 is told by ITS parts');
    await wrongNotFollowedByRight('tableur, the threshold', 5);
    await w.shot(page, '15-tableur-cut7');
    await type('ta-cut', 5);
    await placeState((s) => s.cut === 5);
    await page.waitForTimeout(600);
    await f9(700);
    await placeState((s) => s.n >= 240, null, 90000);
    await w.shot(page, '16-tableur-wheel');
    await reason('ta-dire1', true);
    await reason('ta-dire2', true);
    // PRÉVOIR: the estimate, a wrong formula run (bounds 1…18, 6 green), then the new wheel right
    await est('ta-est');
    await page.waitForSelector('[data-k2-input="ta-pred-hi-0"]', { timeout: 90000 });
    await w.shot(page, '17-tableur-predict');
    await type('ta-pred-hi-0', 18);
    await type('ta-pred-k-0', 6);
    await btn('ta-pred-0-ok');
    await page.waitForTimeout(500);
    await wrongNotFollowedByRight('tableur, a prediction', 'n ⩽ 7');
    await page.waitForSelector('[data-k2-input="ta-pred-hi-1"]', { timeout: 90000 });
    await w.shot(page, '18-tableur-predict-next');
    await type('ta-pred-hi-1', 24);
    await type('ta-pred-k-1', 13);
    await btn('ta-pred-1-ok');
    await reason('ta-why');
    // the program 1…9, green if n ⩽ 4: three parts tapped (too few), a fourth
    await page.waitForSelector('[data-k2-btn="ta-rev-ok"]', { timeout: 90000 });
    for (const i of [0, 1, 2]) await clickPart(i);
    await placeState((s) => s.painted === 3);
    await btn('ta-rev-ok');
    await page.waitForTimeout(500);
    await w.shot(page, '19-tableur-program-three');
    await clickPart(3);
    await placeState((s) => s.painted === 4);
    await btn('ta-rev-ok');
    // the trap: Bastien's unequal wheel, then the scissors carried onto it, the marker typed 3 (wrong) then 2
    await reason('ta-trap', true);
    await page.waitForSelector('[data-k2-place] [data-fb-piece="scissors"]', { state: 'attached', timeout: 90000 });
    await w.shot(page, '20-tableur-scissors');
    await drag(SCISSORS, WHEEL);
    await page.waitForSelector('[data-k2-input="ta-cutmark"]', { timeout: 30000 });
    await type('ta-cutmark', 3);
    await page.waitForTimeout(400);
    await wrongNotFollowedByRight('tableur, the cut wheel', 'n ⩽ 2');
    await type('ta-cutmark', 2);
    await wrongThenRight('ta-loop', 2, 50, 'tableur, the loop');
    await copy('tableur', '21-tableur-copy');
    if (!NOVOICE) await noCut('tableur');
    await ride('sac');
  }

  // ── « Le sac d’or »: ten draws by hand, the pile, the lever, the flag, the sealed bag, the dome, the label ──
  if (from('sac')) {
    await until(() => window.__k2.scene() === 'sac', null, 60000);
    await page.waitForSelector('[data-k2-place] [data-fb-bag]', { state: 'attached', timeout: 60000 });
    await page.waitForTimeout(800);
    await w.shot(page, '30-sac');
    await noCover('sac');
    await dark('sac');
    await zeroSize('sac');
    for (let k = 1; k <= 10; k += 1) {
      await placeState((s, k) => s.hand.n === k - 1 && s.bagLive, k, 60000);
      await page.waitForTimeout(150);
      await clickAt(BAG);
      await placeState((s, k) => s.hand.n === k, k);
      await page.waitForTimeout(700);
    }
    w.check((await state()).hand.gold === 7, 'sac: ten draws by hand, seven golden');
    await w.shot(page, '31-sac-hand');
    await wrongThenRight('sa-hand', 7, 70, 'sac, ten draws');
    // the bundles: the first CARRIED, the others clicked; three frequencies typed (a wrong one each)
    await page.waitForSelector('[data-k2-place] [data-fb-piece="bundle"]', { state: 'attached', timeout: 90000 });
    await drag(bundleAt(0), PILE);
    await placeState((s) => s.pooled === 1);
    w.check(
      (await page.locator('[data-k2-place] [data-fb-dot="1"]').count()) === 0,
      'sac: the row’s dot waits for his answer (the board never answers for him)',
    );
    await wrongThenRight('sa-freq-0', 13, 52, 'sac, the first bundle');
    await page.waitForSelector('[data-k2-place] [data-fb-piece="bundle"]', { state: 'attached', timeout: 60000 });
    await page.locator('[data-k2-place] [data-fb-piece="bundle"]').click();
    await placeState((s) => s.pooled === 2);
    await answer('sa-freq-1', 68);
    await said(/plusieurs fiches/, 'sac: 17 over 25 told as a denominator of one card');
    await w.shot(page, '32-sac-denominator');
    await answer('sa-freq-1', 34);
    await page.waitForSelector('[data-k2-place] [data-fb-piece="bundle"]', { state: 'attached', timeout: 60000 });
    await page.locator('[data-k2-place] [data-fb-piece="bundle"]').click();
    await placeState((s) => s.pooled === 3);
    await answer('sa-freq-2', 0.38);
    await said(/pourcentage/, 'sac: 0,38 asked in percent');
    await answer('sa-freq-2', 38);
    for (const k of [4, 5, 6]) {
      await page.waitForSelector('[data-k2-place] [data-fb-piece="bundle"]', { state: 'attached', timeout: 60000 });
      await page.waitForTimeout(400);
      await page.locator('[data-k2-place] [data-fb-piece="bundle"]').click();
      await placeState((s, k) => s.pooled === k, k);
    }
    await w.shot(page, '33-sac-pile');
    await reason('sa-dire1', true);
    await reason('sa-dire2', true);
    await placeState((s) => s.lever, null, 60000);
    await clickAt(LEVER);
    await placeState((s) => s.rows[7] !== null && Math.abs(s.rows[7] - 35.94) < 1e-9);
    await page.waitForTimeout(900);
    await w.shot(page, '34-sac-lever');
    // PRÉVOIR: 4 typed for 4 red of 16 (a count, not a share): run, a new bag; the flag dragged to 38 on the next
    await answer('sa-pred-0', 4);
    await page.waitForTimeout(400);
    await wrongNotFollowedByRight('sac, a prediction', '25');
    await page.waitForSelector('[data-k2-input="sa-pred-1"]', { timeout: 90000 });
    await placeState((s) => s.flag === 50);
    await drag([pctX(50), rowY(7) - 14], [pctX(38), rowY(7) - 14]);
    await placeState((s) => s.flag === 38);
    w.check(
      (await page.locator('[data-k2-input="sa-pred-1"]').inputValue()) === '38',
      'sac: the flag dragged writes its percentage in the field',
    );
    await w.shot(page, '35-sac-flag');
    await btn('sa-pred-1-ok');
    await reason('sa-why');
    // the sealed bag: two tokens painted (too few), the open bag carried; then a third
    await page.waitForSelector('[data-k2-place] [data-fb-tok]', { state: 'attached', timeout: 90000 });
    for (const i of [0, 1]) await page.locator(`[data-k2-place] [data-fb-tok="${i}"]`).click();
    await placeState((s) => s.violet === 2);
    await drag(OPEN_BAG, TOKENS);
    await said(/plus bas/, 'sac: his bag of 2 violets lands lower than the sealed one');
    await w.shot(page, '36-sac-sealed-low');
    await page.waitForTimeout(800);
    await page.locator('[data-k2-place] [data-fb-tok="2"]').click();
    await placeState((s) => s.violet === 3);
    await drag(OPEN_BAG, TOKENS);
    // the dome: tapped once, then the class's sheet in three bundles, carried or clicked
    await placeState((s) => s.domeLive, null, 90000);
    await clickAt(DOME);
    await placeState((s) => Boolean(s.dome?.said));
    for (const k of [1, 2, 3]) {
      await page.waitForSelector('[data-k2-place] [data-fb-piece="bundle"]', { state: 'attached', timeout: 60000 });
      await page.waitForTimeout(300);
      if (k === 1) await drag(bundleAt(0), PILE);
      else await page.locator('[data-k2-place] [data-fb-piece="bundle"]').click();
      await placeState((s, k) => s.pooled === k, k);
    }
    await w.shot(page, '37-sac-dome');
    await reason('sa-dome', true);
    // Bastien's label: the spreadsheet's last row carried onto it
    await reason('sa-label', true);
    await page.waitForSelector('[data-k2-place] [data-fb-piece="row"]', { state: 'attached', timeout: 60000 });
    await drag([pctX(35.94), rowY(7)], LABEL);
    await placeState((s) => s.label === 'environ 36 %');
    await w.shot(page, '38-sac-label');
    await copy('sac', '39-sac-copy');
    if (!NOVOICE) await noCut('sac');
    await ride('des');
  }

  // ── « Les dés »: the blue die and its band, the trays, the red die cut, PRÉVOIR, the variations ──
  if (from('des')) {
    await until(() => window.__k2.scene() === 'des', null, 60000);
    await page.waitForSelector('[data-k2-place] [data-fb-piece="bleu"]', { state: 'attached', timeout: 90000 });
    await w.shot(page, '40-des');
    await noCover('des');
    await dark('des');
    await zeroSize('des');
    await drag(DIE_HOME(0), SLOT);
    await btn('de-start-bleu');
    await placeState((s) => !s.busy && s.thrown === 300, null, 60000);
    await answer('de-band', 6);
    await said(/faces/, 'des: a band at 6 is told as the number of faces');
    await w.shot(page, '41-des-band6');
    // the band dragged to 50 (the real mouse) writes 50 in the field
    await drag([286, valY(6, 100)], [286, valY(50, 100)]);
    await placeState((s) => s.band === 50);
    w.check((await page.locator('[data-k2-input="de-band"]').inputValue()) === '50', 'des: the band writes its count');
    await btn('de-band-ok');
    await page.waitForSelector('[data-k2-place] [data-fb-piece="bleu"]', { state: 'attached', timeout: 60000 });
    await page.waitForTimeout(600);
    await drag(OUT, REDO);
    await said(/46 et 55/, 'des: the blue die refused by « À réimprimer »: its tubes are told');
    await w.shot(page, '42-des-blue-redo');
    await page.waitForTimeout(800);
    await drag(OUT, KIT);
    await placeState((s) => s.dice.find((d) => d.id === 'bleu').at === 'kit');
    // the red die: loaded, thrown; refused by the kit, accepted to reprint, cut
    await page.waitForSelector('[data-k2-place] [data-fb-piece="rouge"]', { state: 'attached', timeout: 90000 });
    await drag(DIE_HOME(0), SLOT);
    await btn('de-start-rouge');
    await placeState((s) => !s.busy && s.thrown === 300 && s.tally[5] === 88, null, 60000);
    await page.waitForTimeout(600);
    await drag(OUT, KIT);
    await said(/88/, 'des: the red die refused by the kit, its 6 told');
    await page.waitForTimeout(800);
    await drag(OUT, REDO);
    await placeState((s) => s.cut);
    await w.shot(page, '43-des-red-cut');
    await reason('de-dire1', true);
    await reason('de-dire2', true);
    // PRÉVOIR: the estimate; a band of 6 for the green die (wrong: a new die), then 60 for the orange one
    await est('de-est');
    await page.waitForSelector('[data-k2-input="de-pred-0"]', { timeout: 90000 });
    await w.shot(page, '44-des-predict');
    await answer('de-pred-0', 6);
    await placeState((s) => !s.busy && s.thrown === 1380, null, 60000);
    await page.waitForTimeout(400);
    await wrongNotFollowedByRight('des, a prediction', '230');
    await page.waitForSelector('[data-k2-input="de-pred-1"]', { timeout: 90000 });
    await answer('de-pred-1', 60);
    await placeState((s) => !s.busy && s.thrown === 480, null, 60000);
    await reason('de-why');
    await page.waitForSelector('[data-k2-place] [data-fb-piece="p1"]', { state: 'attached', timeout: 60000 });
    await drag(OUT, KIT);
    // three red faces of ten in one tube; 70 per face; the yellow die; Bastien's note
    await wrongThenRight('de-red3', 110, 330, 'des, three red faces');
    await placeState((s) => !s.busy && s.thrown === 1100, null, 60000);
    await w.shot(page, '45-des-red3');
    await answer('de-asked', 600);
    await placeState((s) => !s.busy && s.thrown === 600, null, 60000);
    await said(/trop de lancers/, 'des: 600 throws for 70 per face — the tubes above the band');
    await w.shot(page, '46-des-asked-high');
    await answer('de-asked', 420);
    await reason('de-yellow', true);
    await placeState((s) => !s.busy && s.thrown === 900, null, 90000);
    await reason('de-note', true);
    await page.waitForSelector('[data-k2-place] [data-fb-piece="bleu"]', { state: 'attached', timeout: 60000 });
    await drag([820, 564], KIT);
    await placeState((s) => s.dice.find((d) => d.id === 'bleu').at === 'kit');
    await copy('des', '47-des-copy');
    if (!NOVOICE) await noCut('des');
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
    const keys = !FROM || FROM === 'tableur' ? await page.locator('[data-k2-end-key]').count() : 0;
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
        'simuler',
        [
          ['typing a wheel of 3 parts', () => typeIn('parts', 3)],
          ['tapping the second part', () => press('part:1')],
          ['running 100 draws', () => press('run')],
        ],
      ],
      [
        'stabiliser',
        [
          ['typing a bag of 20 tokens', () => typeIn('tokens', 20)],
          ['typing 5 golden', () => typeIn('k', 5)],
          ['drawing ten times more', () => press('more')],
        ],
      ],
      [
        'juger',
        [
          ['typing 450 throws', () => typeIn('throws', 450)],
          ['putting a hollow in the die', () => press('hollow')],
        ],
      ],
    ];
    for (let k = 0; k < keys; k += 1) {
      const [kind, moves] = BENCHES[k];
      await page.locator('[data-k2-end-key]').nth(k).click();
      await page.waitForSelector(
        `[data-fb-lab="${kind}"] [data-kb-scene] [data-drag], [data-fb-lab="${kind}"] [data-kb-scene] [data-press]`,
        { timeout: 15000 },
      );
      let was = await benchText();
      for (const [what, move] of moves) {
        await move();
        await page.waitForTimeout(200);
        const now = await benchText();
        w.check(
          now !== was && (await page.locator('[data-fb-lab-out] .katex').count()) >= 1,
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
    if (!FROM || FROM === 'tableur') w.check(keys === 3, `the end: the three windows open with their bench (${keys})`);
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
    const { page: tp } = await w.teacher({ uid: 9611, lessonId: LESSON, url: `${lessonUrl(CHAPTER, LESSON)}?monde=1` });
    await tp.waitForFunction(() => window.__k2?.scene(), null, { timeout: 30000 });
    for (const id of ['tableur', 'sac', 'des']) {
      await tp.locator('[data-k2-map]').click();
      await tp.waitForSelector(`[data-k2-map-stop="${id}"]`);
      const open = await tp.locator(`[data-k2-map-stop="${id}"]:not([disabled])`).count();
      if (id === 'tableur') await w.shot(tp, '70-teacher-map');
      w.check(open === 1, `teacher: the stop « ${id} » is open on his map from the start`);
      if (!open) {
        await tp.locator('[data-k2-map-close]').click();
        continue;
      }
      await tp.locator(`[data-k2-map-stop="${id}"]`).click();
      await tp.waitForFunction((id) => window.__k2.scene() === id, id, { timeout: 30000 });
      await tp.waitForSelector('[data-k2-place] [data-fb-layer="things"]', { state: 'attached', timeout: 30000 });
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
