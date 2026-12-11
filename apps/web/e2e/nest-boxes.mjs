// THE WALK OF « L’atelier des nichoirs » (`nest-boxes`, lesson `trouver-le-pgcd`): played on a running vite of this tree,
// the API doubled in the browser (lib/walk.mjs). Every screen is checked (nothing scrolls or is cut, no text under 12 px,
// no raw formula, no formula wider than Zéro's card). The rules of GAME_WORLD.md §0 every 2D lesson keeps: Zéro's card
// covers no control; no voice is cut; a wrong answer is never followed by the right one shown; the map as a teacher
// (every stop) and as a student (the stops reached); the lab opens and closes; the stage start, the check-up's parcel run
// and the ride (pure play) are kit2d's (Ligne Express's); the voice's words light up in the text shown for each line.
// EVERY GESTURE IS WALKED WITH THE REAL MOUSE AT LEAST ONCE (`mouseDrag`, page.mouse — never only a test handle;
// GAME_WORLD.md §0bis). Here: the saw's stop slid along the ruler (a length that leaves an offcut first) and typed;
// the number of bags typed and set with − / + (a number that leaves pieces first); a prime card carried onto its twin
// (two different primes first) and paired by two clicks, « J’ai fini » pressed too early; a level line slid on each pair
// of stacks (one too high first); the template carried onto the panel's strip (once it no longer fits, refused) and the
// strip clicked, the big squares tapped; Euclid's lines typed (a wrong remainder first).
// WHAT HE DID STAYS (owner, 2026-12-11): every failed try of a place is looked at again 2.5 s later, unchanged, and leaves
// by his next gesture (`stays`); a missed prediction waits for his button. An entry that is no answer (empty, 0, 7,5) is
// told in its field and costs nothing (`oddEntries`).
//   E2E_BASE=http://localhost:5173 node apps/web/e2e/nest-boxes.mjs <outDir>   [NX_FROM=<place>] [NX_NOVOICE=1]
import { createWalk, lessonUrl } from './lib/walk.mjs';

const LESSON = 'trouver-le-pgcd';
const CHAPTER = 'nombres_calculs';
const w = createWalk('nest-boxes');

// the places' geometry, in the scene's viewBox (gameworld/nestBoxes/field.js)
const SAW = { x0: 70, cm: 10.6, ruler: 168, a: 218, b: 336, h: 46 };
const sawX = (cm) => SAW.x0 + cm * SAW.cm;
const SAW_Y = 290; // between the two battens: the stop's band
const CARTON = { L: [40, 120, 360, 250], R: [560, 120, 360, 250] };
const cardAt = (side, i, n) => {
  const [x, y, wd] = CARTON[side];
  const step = Math.min(72, (wd - 40) / Math.max(n, 1));
  return [x + wd / 2 + (i - (n - 1) / 2) * step, y + 172];
};
const STACK = { floor: 500, card: 56 };
const stackX = (i, n) => 480 + (i - (n - 1) / 2) * 205;
const levelY = (h) => STACK.floor - h * STACK.card;

await w.run(async () => {
  const { page } = await w.student({ uid: 9620, lessonId: LESSON, url: `${lessonUrl(CHAPTER, LESSON)}?monde=1` });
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
    // the brevet page and Zéro's verdict are read TOGETHER: neither lies on the other
    const gap = await page.evaluate(() => {
      const say = document.querySelector('[data-k2-say]');
      const sheet = document.querySelector('.k2-copy--scene');
      if (!say?.classList.contains('is-on') || !sheet?.offsetParent) return null;
      const s = say.getBoundingClientRect();
      const c = sheet.getBoundingClientRect();
      return Math.round(Math.max(c.left - s.right, s.left - c.right, c.top - s.bottom, s.top - c.bottom));
    });
    if (gap !== null) w.check(gap >= 0, `${where}: the page and Zéro's card do not overlap (${gap} px apart)`);
  };
  /** Every field and button of the console stands inside its card (a row of two fields was once wider than it). */
  const dockHolds = async (where) => {
    const out = await page.evaluate(() => {
      const d = document.querySelector('.k2-dock')?.getBoundingClientRect();
      return [...document.querySelectorAll('.k2-dock input, .k2-dock button, .k2-dock .katex')]
        .filter((n) => n.offsetParent)
        .filter((n) => n.getBoundingClientRect().right > d.right + 1 || n.getBoundingClientRect().left < d.left - 1)
        .map((n) => n.className || n.dataset.k2Input);
    });
    w.check(out.length === 0, `${where}: the console holds its fields${out.length ? ` (out: ${out.join(' ')})` : ''}`);
  };
  const noCut = async (where) => {
    const v = await page.evaluate(() => window.__k2.voice());
    w.check(
      !v?.cuts?.length,
      `${where}: no sentence of the voice was cut${v?.cuts?.length ? ` (${v.cuts.join(', ')})` : ''}`,
    );
  };
  /** A REAL drag (every gesture is walked with the mouse at least once): down on `from`, moved in steps, up on `to`. */
  const mouseDrag = async (from, to) => {
    await page.mouse.move(from[0], from[1]);
    await page.mouse.down();
    await page.mouse.move(to[0], to[1], { steps: 14 });
    await page.mouse.up();
  };
  /** A wrong answer, then: the right one is NOT on screen (his value stays, the world says what is wrong with it). */
  const wrongNotFollowedByRight = async (where, right) => {
    const text = await sayText();
    w.check(
      !new RegExp(`(?<![0-9])${right}(?![0-9])`).test(text),
      `${where}: after a wrong answer, the right one (${right}) is not shown`,
    );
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

  const FROM = process.env.NX_FROM ?? '';
  const NOVOICE = Boolean(process.env.NX_NOVOICE);
  const ORDER = ['', 'scie', 'sachets', 'cartons', 'panneau', 'rush', 'teacher'];
  const from = (id) => ORDER.indexOf(FROM) <= ORDER.indexOf(id);
  const btn = async (id) => {
    const b = page.locator(`[data-k2-btn="${id}"]:not([disabled])`).first();
    await b.waitFor({ timeout: 90000 });
    await b.click();
  };
  /** A number typed in a field (the console's), nothing pressed. */
  const type = async (id, v) => {
    const f = page.locator(`[data-k2-input="${id}"]:not([disabled])`).first();
    await f.waitFor({ timeout: 90000 });
    await f.fill(String(v));
  };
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
  /** Waits until the place's state passes `fn(s, arg)` (a pure function, sent as its source); on a timeout the error
   * names the wait and the state the place was in, and what Zéro said. */
  const placeState = (fn, arg, timeout = 30000) =>
    page
      .waitForFunction(
        ([src, a]) => {
          const s = document.querySelector('[data-k2-place]')?.nxState?.();
          // eslint-disable-next-line no-new-func
          return s ? new Function('s', 'a', `return (${src})(s, a)`)(s, a) : false;
        },
        [String(fn), arg],
        { timeout },
      )
      .catch(async (err) => {
        const s = await page.evaluate(() => document.querySelector('[data-k2-place]')?.nxState?.() ?? null);
        throw new Error(
          `${err.message} — waiting for ${String(fn)}; state ${JSON.stringify(s)}; Zéro « ${await sayText()} »`,
        );
      });
  /** A point of the place's viewBox → the screen. */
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
  /** The centre of a thing of the scene on the screen. */
  const centre = async (sel) => {
    const b = await page.locator(`[data-k2-place] ${sel}`).first().boundingBox();
    return [b.x + b.width / 2, b.y + b.height / 2];
  };
  const said = async (re, what) => {
    // a sentence may follow another one that is given the time to be read
    await page
      .waitForFunction(
        ([src, flags]) => new RegExp(src, flags).test(document.querySelector('[data-k2-say-text]')?.innerText ?? ''),
        [re.source, re.flags],
        { timeout: 5000 },
      )
      .catch(() => {});
    const text = await sayText();
    w.check(re.test(text), `${what} (« ${text.slice(0, 90)} »)`);
  };
  const dark = async (where) => {
    const bad = await page.evaluate(() => {
      const lum = (c) => {
        const m = c.match(/[\d.]+/g)?.map(Number);
        if (!m || (m.length > 3 && m[3] < 0.5)) return 1;
        return (0.299 * m[0] + 0.587 * m[1] + 0.114 * m[2]) / 255;
      };
      return [...document.querySelectorAll('.k2-dock, .nx-q, .k2-q, .k2-copy, .nx-plate')]
        .filter((n) => n.offsetParent && lum(getComputedStyle(n).backgroundColor) < 0.5)
        .map((n) => n.className);
    });
    w.check(
      bad.length === 0,
      `${where}: the console and its cards are light${bad.length ? ` (${bad.join(' | ')})` : ''}`,
    );
  };
  /** Zéro stands at his size in the place: as tall as a friend, never tiny. */
  const zeroSize = async (where) => {
    const r = await page.evaluate(() => {
      const z = document.querySelector('[data-k2-place] [data-nx-zero]')?.getBoundingClientRect().height ?? 0;
      const p = document.querySelector('[data-k2-place] [data-nx-person]')?.getBoundingClientRect().height ?? 0;
      return [z, p];
    });
    w.check(
      r[0] > 0 && (r[1] === 0 || r[0] / r[1] > 0.7),
      `${where}: Zéro at his size (${Math.round(r[0])} px, a person ${Math.round(r[1])} px)`,
    );
  };
  const ride = async (to) => {
    await until(() => window.__k2.scene() === 'ride', null, 90000);
    w.check(
      (await page.locator('[data-k2-ride-calc], [data-k2-input^="ride"]').count()) === 0,
      `ride to ${to}: pure play, no calculation on the road`,
    );
    if (to === 'scie') {
      await page.waitForTimeout(2500);
      await w.shot(page, '10-ride');
    }
    await page.evaluate(() => window.__k2.boost(4));
    await until(() => document.querySelector('[data-k2-arrive]')?.textContent, null, 120000);
    if (to !== 'rush') await until((id) => window.__k2.scene() === id, to, 60000);
  };
  /** The brevet copy: a wrong first hole on purpose (marked, HIS value kept), then the right fill; then the windows. */
  const copy = async (where, shotName, windows = 1) => {
    await page.waitForSelector('[data-k2-copy]', { timeout: 120000 });
    const right = await page.evaluate(() => window.__k2.holes());
    w.check(right.length >= 3, `${where}: the copy has holes to fill (${right.length}: ${right.join(' | ')})`);
    const fill = async (wrong) => {
      const inputs = page.locator('[data-k2-copy] input[data-k2-hole]');
      let k = 0;
      let p = 0;
      for (const r of right) {
        if (/^-?[\d,.]+$/.test(r)) {
          await inputs.nth(k).fill(wrong && k === 0 ? String(Number(r.replace(',', '.')) + 1) : r);
          k += 1;
        } else {
          await page
            .locator('[data-k2-copy] .k2-pick')
            .nth(p)
            .locator(`[data-k2-word="${r.replace(/"/g, '\\"')}"]`)
            .click();
          p += 1;
        }
      }
    };
    // the grip MOVES the page by what the hand moves — it never jumps
    const grip = page.locator('.k2-copy--scene [data-k2-grip]');
    const boxOf = () => page.evaluate(() => document.querySelector('.k2-copy--scene').getBoundingClientRect().toJSON());
    const b0 = await boxOf();
    const g = await grip.boundingBox();
    await page.mouse.move(g.x + g.width / 2, g.y + g.height / 2);
    await page.mouse.down();
    await page.mouse.move(g.x + g.width / 2 - 30, g.y + g.height / 2 + 12, { steps: 4 });
    const b1 = await boxOf();
    await page.mouse.move(g.x + g.width / 2, g.y + g.height / 2, { steps: 4 });
    await page.mouse.up();
    const b2 = await boxOf();
    w.check(
      Math.abs(b1.x - b0.x + 30) <= 2 && Math.abs(b1.y - b0.y - 12) <= 2 && Math.abs(b2.x - b0.x) <= 2,
      `${where}: the grip moves the page with the hand (${Math.round(b1.x - b0.x)}, ${Math.round(b1.y - b0.y)}), and back`,
    );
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
  /** A wrong number typed, HIS number told (the right one not shown), then the right one. */
  const wrongThenRight = async (id, wrong, right, where, hide) => {
    await answer(id, wrong);
    await page.waitForTimeout(400);
    await wrongNotFollowedByRight(where, hide ?? right);
    await answer(id, right);
  };

  const stateNow = () => page.evaluate(() => document.querySelector('[data-k2-place]').nxState());
  /** What he did is still on the scene 2.5 s later: nothing of the place's state has changed (no timer wipes it). */
  const stays = async (where) => {
    const before = JSON.stringify(await stateNow());
    await page.waitForTimeout(2500);
    const after = JSON.stringify(await stateNow());
    w.check(
      before === after,
      `${where}: what he did is still there 2.5 s later${before === after ? '' : ` (${before} → ${after})`}`,
    );
  };
  /** An entry that is no answer: told by its own sentence, kept in its field; the case, the scene and the button stay. */
  const oddEntries = async (
    id,
    go,
    where,
    list = [
      ['', /Tape un nombre/],
      ['0', /entier/],
      ['7,5', /entier/],
    ],
  ) => {
    for (const [v, re] of list) {
      await type(id, v);
      const before = JSON.stringify(await stateNow());
      await btn(go);
      await said(re, `${where}: « ${v || 'rien'} » is told for what it is`);
      const kept = await page.locator(`[data-k2-input="${id}"]`).inputValue();
      w.check(
        kept.replace('.', ',') === v &&
          before === JSON.stringify(await stateNow()) &&
          (await page.locator(`[data-k2-btn="${go}"]:not([disabled])`).count()) === 1,
        `${where}: « ${v || 'rien'} » stays in its field and spends nothing (« ${kept} »)`,
      );
    }
  };
  /** A missed prediction: it waits for HIS button, then the next case comes. */
  const nextCase = async (id, where) => {
    await page.waitForSelector(`[data-k2-btn="${id}-next"]`, { timeout: 30000 });
    await stays(where);
    await btn(`${id}-next`);
  };
  /** The text of the scene's things matching `sel`, one space between the words. */
  const sceneText = (sel) =>
    page.evaluate(
      (sel) =>
        [...document.querySelectorAll(`[data-k2-place] ${sel}`)].map((n) => n.textContent.replace(/\s+/g, ' ').trim()),
      sel,
    );

  await until(() => window.__k2?.scene());
  // Zéro's card is four lines at most: every text it shows in the whole walk is measured
  await page.evaluate(() => {
    window.__nxLong = new Map();
    const measure = () => {
      const p = document.querySelector('[data-k2-say-text]');
      if (!p?.offsetParent) return;
      const lines = Math.round(p.getBoundingClientRect().height / parseFloat(getComputedStyle(p).lineHeight));
      if (lines > 4) window.__nxLong.set(p.innerText.replace(/\s+/g, ' ').slice(0, 90), lines);
    };
    new MutationObserver(() => requestAnimationFrame(measure)).observe(document.body, {
      subtree: true,
      childList: true,
      characterData: true,
    });
  });
  if (!FROM) {
    await w.shot(page, '01-intro');
    await noCover('intro');
    // the map: as a student, only the stops reached are open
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
    const hookText = await page.locator('[data-k2-card="hook"] svg').first().textContent();
    w.check(
      /105 cm/.test(hookText) && /75 cm/.test(hookText),
      'the opening question: the panel is drawn with its two sides (105 cm and 75 cm)',
    );
    await w.shot(page, '05-hook');
    await dark('the opening question');
    await btn('hook-c5');
    await until(() => document.querySelector('[data-k2-arrive]')?.textContent, null, 30000);
    w.check(true, 'stage start: the arrival sign before the check-up');
    await w.shot(page, '05b-stage-start');
    await btn('check-start');
    await parcelRun('check-up', '[data-k2-btn="check-go"]');
    w.check(
      (await page.locator('[data-k2-revise-name], [data-k2-revise]').count()) >= 1,
      'check-up: the topics to revise are listed',
    );
    await w.shot(page, '06-check-done');
    await btn('check-go');
    await ride('scie');
  } else if (FROM !== 'teacher') await page.evaluate((id) => window.__k2.jump(id), FROM);

  /** The saw: the stop slid to `cm` by the real mouse (or typed), then « Scier ». */
  const sawAt = async (cm, how = 'slide') => {
    await placeState((s) => s.live && !s.busy, null, 20000);
    if (how === 'slide') {
      const s = await page.evaluate(() => document.querySelector('[data-k2-place]').nxState().stop);
      await drag([sawX(s), SAW_Y], [sawX(cm), SAW_Y]);
      await placeState((s, c) => s.stop === c, cm, 5000);
    } else await type('nx-saw', cm);
    await btn('nx-saw-go');
    await placeState((s) => !s.busy, null, 10000);
  };

  // ── « La scie »: the stop slid or typed, the saw cuts both battens ──
  if (from('scie')) {
    await until(() => window.__k2.scene() === 'scie', null, 60000);
    await placeState((s) => s.live && s.a === 20 && s.b === 30, null, 60000);
    await page.waitForTimeout(300);
    await w.shot(page, '11-scie');
    await noCover('scie');
    await dark('scie');
    await zeroSize('scie');
    await oddEntries('nx-saw', 'nx-saw-go', 'scie, the length');
    await type('nx-saw', 40);
    await btn('nx-saw-go');
    await said(/40 cm est plus long que le tasseau de 20 cm/, 'scie: a length longer than the batten is told so');
    // 3 cm: an offcut on the 20 cm batten — told by what is left
    await sawAt(3);
    await said(/chute de 2 cm sur le tasseau de 20 cm/, 'scie: a length that leaves an offcut is told by the offcut');
    await placeState((s) => s.cut === 3 && s.stop === 3 && s.formula === '', null, 3000);
    {
      const sawnText = await sceneText('[data-nx-sawn]');
      w.check(
        sawnText.join(' | ') === '6 morceaux de 3 cm · chute : 2 cm | 10 morceaux de 3 cm · sans chute',
        `scie: each batten says its pieces and its offcut (${sawnText.join(' | ')})`,
      );
    }
    await w.shot(page, '12-scie-offcut');
    await stays('scie, the battens sawn at 3 cm');
    // 5 cm works, but a longer length works too
    await sawAt(5);
    await said(/plus grande marche-t-elle/, 'scie: a smaller common length is answered « une plus grande ? »');
    await sawAt(10, 'type');
    await said(/la plus grande longueur/, 'scie: 10 cm is the longest');
    // 36 and 60: every length without an offcut on the board
    await placeState((s) => s.live && s.a === 36 && s.b === 60, null, 60000);
    await sawAt(7);
    await said(/chute sur les deux tasseaux/, 'scie: 7 cm leaves an offcut on both battens');
    for (const [c, how] of [
      [1, 'slide'],
      [2, 'type'],
      [3, 'slide'],
      [4, 'type'],
      [6, 'slide'],
      [12, 'type'],
    ])
      await sawAt(c, how);
    await placeState((s) => s.pinned.length === 6 && !s.live, null, 20000);
    await page.waitForTimeout(300);
    await w.shot(page, '13-scie-board');
    await reason('sc-dire1', true);
    await reason('sc-dire2', true);
    // PRÉVOIR: 5 for 45 and 75 — the saw cuts at 5, works, but is not the longest; other battens come
    await oddEntries('sc-pred-0', 'sc-pred-0-ok', 'scie, a prediction');
    await answer('sc-pred-0', 5);
    await said(/marche aussi|plus grande/, 'scie: a smaller prediction is told by the saw');
    await wrongNotFollowedByRight('scie, a prediction', 15);
    await w.shot(page, '14-scie-prediction');
    await nextCase('sc-pred-0', 'scie, the missed prediction');
    await answer('sc-pred-1', 14);
    await answer('sc-coprime', 7);
    await page.waitForTimeout(400);
    await wrongNotFollowedByRight('scie, 35 and 48', 1);
    await page.waitForTimeout(1800);
    await stays('scie, 35 and 48 sawn at 7 cm');
    await answer('sc-coprime', 1);
    await wrongThenRight('sc-divides', 12, 24, 'scie, 24 and 72');
    await reason('sc-mael', true);
    await w.shot(page, '15-scie-mael');
    await copy('scie', '16-scie-copy');
    if (!NOVOICE) await noCut('scie');
  }

  /** The table: the number of bags typed (or set with − / +), then « Distribuer ». */
  const dealInto = async (k, how = 'type') => {
    await placeState((s) => s.live && !s.busy, null, 30000);
    if (how === 'type') await type('nx-bags', k);
    else {
      const now = Number(await page.locator('[data-k2-input="nx-bags"]').inputValue());
      for (let i = now; i !== k; i += k > now ? 1 : -1) await btn(k > now ? 'nx-dial-plus' : 'nx-dial-minus');
    }
    await btn('nx-deal');
    await placeState((s) => s.busy, null, 5000).catch(() => {});
    await placeState((s) => !s.busy, null, 20000);
  };

  // ── « Les sachets »: the number of bags, the deal ──
  if (from('sachets')) {
    if (FROM !== 'sachets') await ride('sachets');
    await until(() => window.__k2.scene() === 'sachets', null, 60000);
    await placeState((s) => s.live && s.v === 30 && s.c === 18, null, 60000);
    await page.waitForTimeout(300);
    await w.shot(page, '21-sachets');
    await noCover('sachets');
    await dark('sachets');
    await zeroSize('sachets');
    await oddEntries('nx-bags', 'nx-deal', 'sachets, the number of bags');
    // 4 bags: the pieces are seen travelling from the trays; 2 of each are left, and they stay there
    await type('nx-bags', 4);
    await btn('nx-deal');
    await page.waitForSelector('.nx-fly', { state: 'attached', timeout: 5000 });
    await page.waitForTimeout(120);
    // counted before the shot: with E2E_RESUME=1 a shot also opens the twin, and the pieces have landed by then
    const flying = await page.locator('.nx-fly').count();
    await w.shot(page, '22a-sachets-flying');
    w.check(flying >= 4, 'sachets: the pieces are seen travelling, a round at a time');
    await placeState((s) => !s.busy && s.left, null, 20000);
    await said(/Il reste 2 vis et 2 crochets/, 'sachets: 4 bags leave pieces, told by what is left');
    await dockHolds('sachets, the number of bags');
    {
      const [trays, s] = [await sceneText('.nx-tray__name'), await stateNow()];
      w.check(
        trays.join(' | ') === 'Reste : 2 vis | Reste : 2 crochets' && s.inV === 2 && s.inC === 2 && s.formula === '',
        `sachets: each tray says what is left in it, no formula above a failed try (${trays.join(' | ')})`,
      );
    }
    await w.shot(page, '22-sachets-left');
    await stays('sachets, the failed deal into 4 bags');
    // his next gesture — another number — sends the pieces back, in front of him
    await type('nx-bags', 3);
    await page.waitForSelector('.nx-fly', { state: 'attached', timeout: 3000 });
    await placeState((s) => s.inV === 30 && s.inC === 18 && s.held.length === 0 && s.k === 3, null, 5000);
    {
      const trays = await sceneText('.nx-tray__name');
      w.check(trays.join(' | ') === '30 vis | 18 crochets', `sachets: the pieces are back (${trays.join(' | ')})`);
    }
    await dealInto(3);
    await said(/Peut-on faire plus/, 'sachets: 3 bags work, « more ? »');
    // − / + : 3 → 6 by the buttons
    await dealInto(6, 'dial');
    await said(/Six sachets/, 'sachets: six bags, the most');
    w.check(
      (await page
        .locator('[data-k2-btn="nx-dial-plus"]:not([disabled]), [data-k2-btn="nx-dial-minus"]:not([disabled])')
        .count()) === 0,
      'sachets: the goal reached, the dial is still',
    );
    await placeState((s) => s.live && s.v === 45 && s.c === 30, null, 60000);
    await dealInto(5, 'dial');
    await said(/Peut-on faire plus/, 'sachets: 5 bags of 45 and 30 work, « more ? »');
    await dealInto(15);
    await said(/Quinze sachets/, 'sachets: fifteen bags');
    await page.waitForTimeout(300);
    await w.shot(page, '23-sachets-fifteen');
    await wrongThenRight('sa-hold-v', 4, 3, 'sachets, the screws of a bag');
    await answer('sa-hold-c', 2);
    // DIRE speaks of 30 and 18: the table shows them, in their six bags
    await page.waitForSelector('[data-k2-reasons="sa-dire1"]', { timeout: 90000 });
    {
      const s = await stateNow();
      w.check(
        s.v === 30 &&
          s.c === 18 &&
          s.k === 6 &&
          s.held.every(([v, c]) => v === 5 && c === 3) &&
          /^\$30 = 6 .*18 = 6 /.test(s.formula),
        `sachets, DIRE: the table shows 30 and 18 in 6 bags (${s.v}, ${s.c}, ${s.k} bags, ${s.formula})`,
      );
      await w.shot(page, '23b-sachets-dire');
    }
    await reason('sa-dire1', true);
    await reason('sa-dire2', true);
    // PRÉVOIR: 5 for 50 and 20 — the table deals into 5: it works, more is possible; another delivery
    await oddEntries('sa-pred-0', 'sa-pred-0-ok', 'sachets, a prediction');
    await answer('sa-pred-0', 5);
    await said(/on peut en faire plus/, 'sachets: a smaller prediction is told by the deal');
    await wrongNotFollowedByRight('sachets, a prediction', 10);
    await page.waitForSelector('[data-k2-btn="sa-pred-0-next"]', { timeout: 30000 });
    await w.shot(page, '24-sachets-prediction');
    await nextCase('sa-pred-0', 'sachets, the missed prediction');
    await answer('sa-pred-1', 8);
    await answer('sa-coprime', 5);
    await page.waitForTimeout(400);
    await wrongNotFollowedByRight('sachets, 35 and 24', 1);
    await placeState((s) => !s.busy && s.k === 5 && s.inC === 4, null, 20000);
    await stays('sachets, 35 and 24 dealt into 5 bags');
    await answer('sa-coprime', 1);
    await oddEntries('sa-light', 'sa-light-ok', 'sachets, the lightest bags');
    await wrongThenRight('sa-light', 10, 5, 'sachets, the lightest bags');
    await page.waitForSelector('[data-k2-reasons="sa-mael"]', { timeout: 90000 });
    {
      const s = await stateNow();
      w.check(
        s.k === 18 && s.inV === 12 && s.inC === 0,
        `sachets: Maël's 18 bags leave 12 screws in the tray (${s.inV})`,
      );
    }
    await reason('sa-mael', true);
    await w.shot(page, '25-sachets-mael');
    await copy('sachets', '26-sachets-copy');
    if (!NOVOICE) await noCut('sachets');
  }

  // ── « Les cartons »: pairs of prime cards, the level lines of the stacks ──
  if (from('cartons')) {
    if (FROM !== 'cartons') await ride('cartons');
    await until(() => window.__k2.scene() === 'cartons', null, 60000);
    await placeState((s) => s.mode === 'pairs' && s.live && s.L.length === 4, null, 60000);
    await page.waitForTimeout(300);
    await w.shot(page, '31-cartons');
    await noCover('cartons');
    await dark('cartons');
    await zeroSize('cartons');
    // 126 = 2 × 3 × 3 × 7 and 90 = 2 × 3 × 3 × 5: the 7 onto the 5 is refused
    await drag(cardAt('L', 3, 4), cardAt('R', 3, 4));
    await said(/ne font pas une paire/, 'cartons: two different primes make no pair');
    await btn('nx-done');
    await said(/le diviseur commun peut encore grandir/, 'cartons: « J’ai fini » with a pair left is answered');
    await drag(cardAt('L', 0, 4), cardAt('R', 0, 4));
    await placeState((s) => s.common.length === 1);
    await clickAt(cardAt('L', 1, 4));
    await clickAt(cardAt('R', 1, 4));
    await placeState((s) => s.common.length === 2);
    await drag(cardAt('R', 2, 4), cardAt('L', 2, 4));
    await placeState((s) => s.common.length === 3);
    await w.shot(page, '32-cartons-pairs');
    await btn('nx-done');
    await said(/un 7 et un 5/, 'cartons: the cards left, 7 and 5, share nothing');
    // 504 and 540 as stacks: a level line per prime (2, 3, 5, 7)
    await placeState((s) => s.mode === 'stacks' && s.live, null, 60000);
    await page.waitForTimeout(300);
    await w.shot(page, '33-cartons-stacks');
    const lv = async (i, h) => {
      await drag([stackX(i, 4), STACK.floor - 10], [stackX(i, 4), levelY(h)]);
      await page.waitForTimeout(250);
    };
    await lv(0, 3);
    await said(/n’a pas 3 facteurs 2/, 'cartons: a level of 2 above the smaller stack is answered');
    await w.shot(page, '34-cartons-too-high');
    await placeState((s) => s.stacks[0].cls === 'is-no');
    await lv(0, 2);
    await placeState((s) => s.stacks[0].cls === 'is-ok');
    // « J’ai fini » judges every line, the untouched ones at 0: the 3 still needs its line, 5 and 7 do not
    await btn('nx-levels-done');
    await said(/encore un facteur 3/, 'cartons: « J’ai fini » with a common factor left at 0 is answered');
    await placeState((s) => s.stacks.map((t) => t.cls).join() === 'is-ok,is-no,is-ok,is-ok');
    await w.shot(page, '34b-cartons-untouched');
    await lv(1, 1);
    await said(/encore un facteur 3/, 'cartons: a line too low is answered');
    await lv(1, 2);
    if (await page.locator('[data-k2-btn="nx-levels-done"]').count()) await btn('nx-levels-done');
    await placeState((s) => s.stacks.every((t) => t.cls === 'is-ok'), null, 10000);
    w.check(true, 'cartons: the lines of 5 and 7, never touched, count as 0');
    await said(/atteignent ta ligne/, 'cartons: every level line set');
    await w.shot(page, '35-cartons-levels');
    await reason('ca-dire1', true);
    await reason('ca-dire2', true);
    // PRÉVOIR: 10 for 300 and 90 — a common divisor, not the greatest; the cards pair by themselves
    await oddEntries('ca-pred-0', 'ca-pred-0-ok', 'cartons, a prediction');
    await answer('ca-pred-0', 10);
    await said(/carte|paire|plus grand/, 'cartons: a smaller prediction is told by the cards');
    await wrongNotFollowedByRight('cartons, a prediction', 30);
    await page.waitForSelector('[data-k2-btn="ca-pred-0-next"]', { timeout: 30000 });
    await w.shot(page, '36-cartons-prediction');
    {
      const line = await page.locator('[data-k2-place] .nx-formula').innerText();
      w.check(!/30/.test(line), 'cartons, the missed prediction: the tray shows the common cards, not their product');
    }
    await nextCase('ca-pred-0', 'cartons, the missed prediction');
    await answer('ca-pred-1', 20);
    await wrongThenRight('ca-coprime', 7, 1, 'cartons, 28 and 15');
    await wrongThenRight('ca-divides', 10, 30, 'cartons, 30 and 300');
    await reason('ca-mael', true);
    await w.shot(page, '37-cartons-mael');
    await copy('cartons', '38-cartons-copy');
    if (!NOVOICE) await noCut('cartons');
  }

  // ── « Le panneau »: the template, the squares, the sheet of cuts ──
  if (from('panneau')) {
    if (FROM !== 'panneau') await ride('panneau');
    await until(() => window.__k2.scene() === 'panneau', null, 60000);
    await placeState((s) => s.live && s.a === 40 && s.tpl === 24, null, 60000);
    await page.waitForTimeout(300);
    await w.shot(page, '41-panneau');
    await noCover('panneau');
    await dark('panneau');
    await zeroSize('panneau');
    // the template carried onto the strip: a square of 24
    await mouseDrag(await centre('[data-nx-piece="tpl"]'), await centre('[data-nx-strip]'));
    await placeState((s) => s.done === 1);
    // again: 24 no longer fits — refused, the line written, the template shrinks
    await mouseDrag(await centre('[data-nx-piece="tpl"]'), await centre('[data-nx-strip]'));
    await said(/ne passe plus/, 'panneau: a template wider than the strip is refused');
    await page.waitForTimeout(1500);
    await said(/ne passe plus/, 'panneau: … and the reason stays the time to be read');
    await placeState((s) => s.tpl === 16 && s.lines === 1);
    await w.shot(page, '42-panneau-nofit');
    await page.mouse.click(...(await centre('[data-nx-strip]')));
    await placeState((s) => s.done === 2);
    await page.mouse.click(...(await centre('[data-nx-strip]')));
    await placeState((s) => s.tpl === 8);
    await page.mouse.click(...(await centre('[data-nx-strip]')));
    await mouseDrag(await centre('[data-nx-piece="tpl"]'), await centre('[data-nx-strip]'));
    await placeState((s) => s.done === 4 && !s.live, null, 10000);
    // the proof: the big squares tapped break into squares of 8
    await page.waitForFunction(
      () => /Clique sur chaque grand carré/.test(document.querySelector('.k2-dock')?.innerText ?? ''),
      null,
      {
        timeout: 30000,
      },
    );
    await page.mouse.click(...(await centre('[data-nx-sq="0"]')));
    await placeState((s) => s.broken.length === 1);
    await page.mouse.click(...(await centre('[data-nx-sq="1"]')));
    await placeState((s) => s.broken.length === 2);
    await said(/15 carrés de 8 cm/, 'panneau: the panel is made of 15 squares of 8 cm');
    await w.shot(page, '43-panneau-proof');
    // 72 by 42: each line typed — a wrong remainder first
    const line = async (k, q, r) => {
      await type(`pa-q-${k}`, q);
      await type(`pa-r-${k}`, r);
      await btn(`pa-line-${k}`);
    };
    await page.waitForSelector('[data-k2-input="pa-q-0"]', { timeout: 60000 });
    for (const [q, rest, re, what] of [
      ['', '', /Tape un nombre/, 'nothing typed'],
      ['1,5', '30', /nombre entier de carrés/, 'a decimal number of squares'],
      ['1', '', /Tape un nombre/, 'no remainder'],
      ['1', '7,5', /centimètres entiers/, 'a decimal remainder'],
    ]) {
      await line(0, q, rest);
      await said(re, `panneau, a line: ${what} is told for what it is`);
      w.check((await stateNow()).done === 0, `panneau, a line: ${what} cuts nothing`);
    }
    await line(0, 1, 20);
    await said(/ne fait pas 72/, 'panneau: a wrong remainder is told by HIS line');
    await wrongNotFollowedByRight('panneau, a line', 30);
    await dockHolds('panneau, a line of the sheet');
    await w.shot(page, '44-panneau-line-wrong');
    await line(0, 1, 30);
    await line(1, 1, 12);
    // one square too few: the saw runs HIS line, and it stays on the panel until he changes it
    await line(2, 1, 18);
    await said(/passe encore/, 'panneau: a line with one square too few is told by what is left');
    await placeState((s) => s.done === 3, null, 3000);
    await w.shot(page, '44b-panneau-one-too-few');
    await stays('panneau, the line with one square too few');
    await type('pa-q-2', 2);
    await placeState((s) => s.done === 2, null, 3000);
    await line(2, 2, 6);
    await placeState((s) => s.done === 4, null, 5000);
    await line(3, 2, 0);
    await placeState((s) => s.lines === 4, null, 10000);
    await w.shot(page, '45-panneau-lines');
    await reason('pa-dire1', true);
    await reason('pa-dire2', true);
    // PRÉVOIR: 28 for 91 by 63 — a remainder, but the saw has not finished; another panel
    await oddEntries('pa-pred-0', 'pa-pred-0-ok', 'panneau, a prediction', [
      ['', /Tape un nombre/],
      ['7,5', /entier/],
    ]);
    await answer('pa-pred-0', 28);
    await said(/la scie continue après lui/, 'panneau: the first remainder is told as a remainder');
    await wrongNotFollowedByRight('panneau, a prediction', 7);
    await page.waitForSelector('[data-k2-btn="pa-pred-0-next"]', { timeout: 30000 });
    await w.shot(page, '46-panneau-prediction');
    await nextCase('pa-pred-0', 'panneau, the missed prediction');
    // 0: the remainder where the saw stops, not the side of a square — nothing says « the saw has not finished »
    await answer('pa-pred-1', 0);
    await said(/Au reste 0, la scie a fini/, 'panneau: 0 is told as the last remainder, not as a side');
    await wrongNotFollowedByRight('panneau, 0 predicted', 17);
    await nextCase('pa-pred-1', 'panneau, the second missed prediction');
    await answer('pa-pred-2', 9);
    await page.waitForTimeout(1600);
    await w.shot(page, '46b-panneau-wide');
    // the numbers alone: 1 078 and 322
    await page.waitForSelector('[data-k2-input="pa-num-0"]', { timeout: 60000 });
    await dockHolds('panneau, the numbers alone');
    await wrongThenRight('pa-num-0', 400, 112, 'panneau, a remainder too big', 112);
    await answer('pa-num-1', 98);
    await answer('pa-num-2', 14);
    await answer('pa-num-3', 0);
    await page.waitForTimeout(300);
    await w.shot(page, '47-panneau-numbers');
    await wrongThenRight('pa-num-last', 0, 14, 'panneau, the PGCD of 1 078 and 322');
    await said(/algorithme d’Euclide/, 'panneau: the algorithm is named');
    await wrongThenRight('pa-coprime', 9, 1, 'panneau, 49 by 20');
    await reason('pa-mael', true);
    await w.shot(page, '48-panneau-mael');
    await copy('panneau', '49-panneau-copy');
    if (!NOVOICE) await noCut('panneau');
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
    if (!FROM) {
      w.check(await page.locator('[data-k2-end-pair]').count(), 'the end: the opening answer beside the proved one');
      w.check(
        /15/.test(await page.locator('[data-k2-end-pair]').innerText()),
        'the end: what he proved is written under it (105 = 15 × 7, 75 = 15 × 5)',
      );
    }
    await w.shot(page, '62-end');
    const keys = !FROM || FROM === 'scie' ? await page.locator('[data-k2-end-key]').count() : 0;
    for (let k = 0; k < keys; k += 1) {
      await page.locator('[data-k2-end-key]').nth(k).click();
      await page.waitForSelector('[data-nx-lab-a]', { timeout: 15000 });
      const [a, b] = [
        ['48', '72'],
        ['40', '24'],
        ['360', '300'],
        ['72', '24'],
      ][k];
      await page.locator('[data-nx-lab-a]').fill(a);
      await page.locator('[data-nx-lab-b]').fill(b);
      await page.waitForTimeout(250);
      await w.shot(page, `63-fiche-lab-${k}`);
      // moved by hand: the stop, the number of bags, an exponent; Euclid's panel is cut by a press
      const said = () => page.locator('[data-nx-lab-out]').innerText();
      const before = await said();
      if (k === 3) await page.locator('[data-press="cut"]').first().click();
      else {
        const grip = await page.locator('[data-kb-scene] [data-drag]').first().boundingBox();
        const [gx, gy] = [grip.x + grip.width / 2, grip.y + grip.height / 2];
        await page.mouse.move(gx, gy);
        await page.mouse.down();
        await page.mouse.move(k === 2 ? gx : gx + 70, k === 2 ? gy - 90 : gy, { steps: 6 });
        await page.mouse.up();
      }
      w.check((await said()) !== before, `the bench ${k + 1}: the scene answers his hand`);
      await w.shot(page, `64-fiche-lab-${k}-moved`);
      if (k === 3)
        w.check(
          /Reste 0 dès la première division/.test(await page.locator('[data-nx-lab-out]').innerText()),
          'the lab of Euclid: 72 and 24, one division, no « dernier reste non nul »',
        );
      await page.locator('[data-nx-lab-b]').fill('');
      w.check(
        /Il faut un nombre entier de/.test(await page.locator('[data-nx-lab-out]').innerText()),
        `the bench ${k + 1}: an empty field says what it wants and never leaves the last pair's result`,
      );
      await page.keyboard.press('Escape');
      await page.waitForTimeout(300);
    }
    if (!FROM || FROM === 'scie') w.check(keys === 4, `the end: the four windows open with their live lab (${keys})`);
  }

  {
    // « Les colis roulent avec toi… » is the shared parcel run's own sentence (kit2d), not this lesson's
    const long = (await page.evaluate(() => [...window.__nxLong])).filter(([t]) => !t.startsWith('Les colis roulent'));
    w.check(long.length === 0, `Zéro's card is four lines at most${long.map(([t, n]) => `\n    ${n}: ${t}`).join('')}`);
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

  // ── a TEACHER opens each stage straight from the map (lessonEntry.teacherInWorld), with the real button ──
  {
    const { page: tp } = await w.teacher({ uid: 9621, lessonId: LESSON, url: `${lessonUrl(CHAPTER, LESSON)}?monde=1` });
    await tp.waitForFunction(() => window.__k2?.scene(), null, { timeout: 30000 });
    for (const id of ['scie', 'sachets', 'cartons', 'panneau']) {
      await tp.locator('[data-k2-map]').click();
      await tp.waitForSelector(`[data-k2-map-stop="${id}"]`);
      const open = await tp.locator(`[data-k2-map-stop="${id}"]:not([disabled])`).count();
      if (id === 'scie') await w.shot(tp, '70-teacher-map');
      w.check(open === 1, `teacher: the stop « ${id} » is open on his map from the start`);
      if (!open) {
        await tp.locator('[data-k2-map-close]').click();
        continue;
      }
      await tp.locator(`[data-k2-map-stop="${id}"]`).click();
      await tp.waitForFunction((id) => window.__k2.scene() === id, id, { timeout: 30000 });
      await tp.waitForSelector('[data-k2-place] [data-nx-layer="things"]', { state: 'attached', timeout: 30000 });
      await tp.waitForTimeout(1500);
      w.check(true, `teacher: « ${id} » opens straight from the map`);
      await w.shot(tp, `71-teacher-${id}`);
    }
  }

  // a lesson has ONE world (founder, 2026-12-10): the word of a former world opens NO world — the lesson's home
  {
    await page.goto(`${lessonUrl(CHAPTER, LESSON)}?monde=archipel`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(4000);
    const there = await page.evaluate(() => ({
      world: Boolean(window.__k2) || Boolean(document.querySelector('[data-gameworld]')),
      body: document.body.innerText.length,
    }));
    w.check(!there.world && there.body > 0, '?monde=archipel opens no former world: the lesson’s home');
    if (process.argv[2]) await page.screenshot({ path: `${process.argv[2]}/90-no-former-world.png` });
  }
});
