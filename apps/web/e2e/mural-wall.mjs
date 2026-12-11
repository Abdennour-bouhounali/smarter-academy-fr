// THE WALK OF « La fresque du préau » (`mural-wall`, lesson `fraction-irreductible`): played on a running vite of this tree,
// the API doubled in the browser (lib/walk.mjs). Every screen is checked (nothing scrolls or is cut, no text under 12 px,
// no raw formula). The rules of GAME_WORLD.md §0 every 2D lesson keeps: Zéro's card covers no control; no voice is cut; a
// wrong answer is never followed by the right one shown; the map as a teacher (every stop) and as a student (the stops
// reached); the lab opens and closes; the stage start, the check-up's parcel run and the ride (pure play) are kit2d's
// (Ligne Express's); the voice's words light up in the text shown for each line.
// EVERY GESTURE IS WALKED WITH THE REAL MOUSE AT LEAST ONCE (`mouseDrag`, page.mouse — never only a test handle;
// GAME_WORLD.md §0bis). Here: a stencil carried onto the wall (one that leaves tiles over first) and one clicked; prime
// cards clicked in pairs (two different primes first, which stay marked); Tim's marker dragged (a wrong joint first); six stencils tried;
// five easels carried onto two rails (both wrong rails first, the two ends of a rail, a press that slips); a stencil's size typed (one that does not finish first),
// Euclid's sheet filled; a wall's size typed (a quarter, then twelfths that do not fall right), prepared tiles clicked (a
// tile not prepared and a fourth one first), the cloud dragged onto the wall, fractions typed in two boxes.
//   E2E_BASE=http://localhost:5173 node apps/web/e2e/mural-wall.mjs <outDir>   [MW_FROM=<place>] [MW_NOVOICE=1]
import { createWalk, lessonUrl } from './lib/walk.mjs';

const LESSON = 'fraction-irreductible';
const CHAPTER = 'nombres_calculs';
const w = createWalk('mural-wall');

// the places' geometry, in the scene's viewBox (gameworld/muralWall/field.js and places/*.js)
const RACK = [2, 3, 5, 7, 11, 13];
const sten = (p) => [88, 136 + RACK.indexOf(p) * 70]; // a stencil's centre on the rack
const WALL_C = [560, 246];
const HIGH_C = [560, 201]; // place 2's first wall, above its two lists
const WALL3_C = [450, 246]; // place 3's wall, the sheet on its right
const easel = (i) => [560 + (i - 2) * 150, 160];
const RAIL = { encore: [565, 343], plus: [565, 515] };
const joint = (j, n = 38) => [200 + (j * 720) / n, 355]; // the joint j of Tim's wall
const CLOUD = [840, 62];
const KEYS = { pochoir: 'simplifier-facteurs', equipes: 'resultat-irreductible' };

await w.run(async () => {
  const { page } = await w.student({ uid: 9620, lessonId: LESSON, url: `${lessonUrl(CHAPTER, LESSON)}?monde=1` });
  const until = (fn, arg, timeout = 30000) => page.waitForFunction(fn, arg, { timeout });
  const sayText = () => page.locator('[data-k2-say-text]').innerText();
  // every text Zéro's card shows during the whole walk is measured when it arrives: four lines at most
  await page.evaluate(() => {
    window.__mwLong = { seen: 0, long: new Set() };
    const measure = () => {
      const t = document.querySelector('[data-k2-say-text]');
      if (!t?.offsetParent || !t.textContent.trim()) return;
      // (the opening question is read from its own big card: the kit repeats it whole here, in every lesson)
      if (document.querySelector('[data-k2-card="hook"]')?.offsetParent) return;
      // (kit2d/feedback.js › runHint is the kit's own sentence, the same in every 2D lesson)
      if (t.textContent.startsWith('Les colis roulent avec toi')) return;
      const lines = Math.round(t.getBoundingClientRect().height / parseFloat(getComputedStyle(t).lineHeight));
      window.__mwLong.seen += 1;
      if (lines > 4) window.__mwLong.long.add(`${lines} lines « ${t.textContent.trim()} »`);
    };
    new MutationObserver(() => requestAnimationFrame(measure)).observe(document.body, {
      subtree: true,
      childList: true,
      characterData: true,
    });
  });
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
    // the brevet page and Zéro's verdict are read TOGETHER: neither lies on the other (a page with a table is tall)
    const gap = await page.evaluate(() => {
      const say = document.querySelector('[data-k2-say]');
      const sheet = document.querySelector('.k2-copy--scene');
      if (!say?.classList.contains('is-on') || !sheet?.offsetParent) return null;
      const s = say.getBoundingClientRect();
      const c = sheet.getBoundingClientRect();
      const apart = Math.max(c.left - s.right, s.left - c.right, c.top - s.bottom, s.top - c.bottom);
      return Math.round(apart);
    });
    if (gap !== null) w.check(gap >= 0, `${where}: the page and Zéro's card do not overlap (${gap} px apart)`);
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
    w.check(!text.includes(String(right)), `${where}: after a wrong answer, the right one (${right}) is not shown`);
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

  const FROM = process.env.MW_FROM ?? '';
  const NOVOICE = Boolean(process.env.MW_NOVOICE);
  const ORDER = ['', 'pochoir', 'tient', 'grand', 'equipes', 'rush', 'teacher'];
  const from = (id) => ORDER.indexOf(FROM) <= ORDER.indexOf(id);
  const btn = async (id) => {
    const b = page.locator(`[data-k2-btn="${id}"]:not([disabled])`).first();
    await b.waitFor({ timeout: 90000 });
    await b.click();
  };
  /** A number typed in a field, then its « Valider ✓ ». */
  const answer = async (id, v) => {
    const f = page.locator(`[data-k2-input="${id}"]:not([disabled])`).first();
    await f.waitFor({ timeout: 90000 });
    await f.fill(String(v));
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
          const s = document.querySelector('[data-k2-place]')?.mwState?.();
          // eslint-disable-next-line no-new-func
          return s ? new Function('s', 'a', `return (${src})(s, a)`)(s, a) : false;
        },
        [String(fn), arg],
        { timeout },
      )
      .catch(async (err) => {
        const s = await page.evaluate(() => document.querySelector('[data-k2-place]')?.mwState?.() ?? null);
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
  const said = async (re, what) => {
    await page.waitForTimeout(350);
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
      return [...document.querySelectorAll('.k2-dock, .mw-q, .k2-q, .k2-copy, .mw-plate')]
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
      const z = document.querySelector('[data-k2-place] [data-mw-zero]')?.getBoundingClientRect().height ?? 0;
      const p = document.querySelector('[data-k2-place] [data-mw-person]')?.getBoundingClientRect().height ?? 0;
      return [z, p];
    });
    w.check(
      r[0] > 0 && r[1] > 0 && r[0] / r[1] > 0.7,
      `${where}: Zéro at his size (${Math.round(r[0])} px, a person ${Math.round(r[1])} px)`,
    );
  };
  const ride = async (to) => {
    await until(() => window.__k2.scene() === 'ride', null, 90000);
    w.check(
      (await page.locator('[data-k2-ride-calc], [data-k2-input^="ride"]').count()) === 0,
      `ride to ${to}: pure play, no calculation on the road`,
    );
    if (to === 'pochoir') {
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
      // a word is clicked in ITS hole (the p-th pick): « est » and « n’est pas » come back in two holes of one copy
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
    // the grip MOVES the page by what the hand moves — it never jumps (it was centred by a translation the drag erased)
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
  /** A fraction typed in its two boxes, then « Valider ✓ ». */
  const fraction = async (id, n, d) => {
    const f = page.locator(`[data-k2-input="${id}-n"]:not([disabled])`).first();
    await f.waitFor({ timeout: 90000 });
    await f.fill(String(n));
    await page.locator(`[data-k2-input="${id}-d"]`).first().fill(String(d));
    await btn(`${id}-ok`);
  };
  /** The forms a key has earned so far (a first try only: kit2d/learning.js). */
  const formsOf = (key) => page.evaluate((k) => window.__k2.learn().skills[k].forms, key);

  await until(() => window.__k2?.scene());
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
      ['132', '198', '154', '231'].every((n) => hookText.includes(n)),
      'the opening question: the two walls are drawn with their numbers (132 of 198, 154 of 231)',
    );
    await w.shot(page, '05-hook');
    await dark('the opening question');
    await btn('hook-b');
    await until(() => document.querySelector('[data-k2-arrive]')?.textContent, null, 30000);
    w.check(true, 'stage start: the arrival sign before the check-up');
    await w.shot(page, '05b-stage-start');
    await btn('check-start');
    await parcelRun('check-up', '[data-k2-btn="check-go"]');
    w.check(
      (await page.locator('[data-k2-revise]').count()) === 0 &&
        (await page.locator('[data-k2-revise-name]').count()) >= 1,
      'check-up: a topic to revise with no lesson built is named, not a dead button',
    );
    await w.shot(page, '06-check-done');
    await btn('check-go');
    await ride('pochoir');
  } else if (FROM !== 'teacher') await page.evaluate((id) => window.__k2.jump(id), FROM);

  /** Two cards struck: the i-th of the top, the j-th of the bottom, clicked with the mouse. */
  const card = async (id) => {
    const b = await page.locator(`[data-mw-card="${id}"]`).boundingBox();
    await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2);
  };
  const strike = async (pairs) => {
    for (const [i, j] of pairs) {
      await placeState((s) => s.mode === 'cards' && s.cards?.length > 0);
      const before = await page.evaluate(() => document.querySelector('[data-k2-place]').mwState().cards.length);
      await card(`t-${i}`);
      await card(`b-${j}`);
      await placeState((s, n) => s.cards.length === n, before - 1);
    }
  };

  // ── « Le pochoir »: the tiles regrouped, the prime cards struck, Tim's two mistakes ──
  if (from('pochoir')) {
    await until(() => window.__k2.scene() === 'pochoir', null, 60000);
    await placeState((s) => s.mode === 'rack' && s.n === 42, null, 60000);
    await page.waitForTimeout(300);
    await w.shot(page, '11-pochoir');
    await noCover('pochoir');
    await dark('pochoir');
    await zeroSize('pochoir');
    // 7 carried onto 24 of 42: the wall fits, the painted tiles do not — the ones left over are shown
    await drag(sten(7), WALL_C);
    await said(
      /24 carreaux peints ne se regroupent pas par 7/,
      'pochoir: a stencil that leaves painted tiles over is told',
    );
    await page.waitForTimeout(250);
    w.check(
      (await placeState((s) => s.left || null).then((h) => h.jsonValue())) === 3,
      'pochoir: the 3 painted tiles left over are marked',
    );
    await w.shot(page, '12-pochoir-left');
    // what is left over stays in sight, counted, until his next gesture: no timer wipes it
    await page.waitForTimeout(2600);
    w.check(
      (await page.locator('[data-mw-left-count="3"]').count()) === 1 && (await placeState((s) => s.left === 3)),
      'pochoir: the 3 tiles left over stay, counted, until his next pose',
    );
    await drag(sten(3), WALL_C);
    await placeState((s) => s.n === 14 && s.k === 8);
    await w.shot(page, '13-pochoir-regrouped');
    await clickAt(sten(2));
    await placeState((s) => s.n === 7 && s.k === 4);
    // 72 of 120: the prime cards; a 3 with a 5 is refused, then four pairs
    await placeState((s) => s.mode === 'cards' && s.n === 120, null, 60000);
    await page.waitForTimeout(300);
    await w.shot(page, '14-pochoir-cards');
    await card('t-3');
    await card('b-4');
    await said(/pas le même facteur/, 'pochoir: two different primes are not struck');
    w.check((await page.locator('.mw-card.is-no').count()) === 2, 'pochoir: the refused pair stays marked');
    await strike([
      [0, 0],
      [3, 3],
      [1, 1],
      [2, 2],
    ]);
    await placeState((s) => s.n === 5 && s.k === 3);
    await page.waitForTimeout(300);
    await w.shot(page, '15-pochoir-struck');
    await page.waitForSelector('[data-k2-reasons="po-dire1"]', { timeout: 60000 });
    w.check(
      await placeState((s) => s.n === 14 && s.k === 8),
      'pochoir: « regroupés par 3 » is asked over the wall regrouped by 3',
    );
    w.check(
      (await page.locator('[data-mw-was]').count()) === 1,
      'pochoir: the contour of the paint before the stencil stays, dashed',
    );
    await w.shot(page, '15a-pochoir-dire1');
    await reason('po-dire1', true);
    await page.waitForSelector('[data-k2-reasons="po-dire2"]', { timeout: 60000 });
    w.check(
      await placeState((s) => s.n === 120 && s.cards?.length === 4),
      'pochoir: « quel facteur » is asked over the cards of 72 and 120',
    );
    await w.shot(page, '15b-pochoir-dire2');
    await reason('po-dire2', true);
    // PRÉVOIR: 20/28 for 40/56 is the same share, not finished — the cards play, another wall comes
    await fraction('po-pred-0', 20, 28);
    await said(/se regroupe encore/, 'pochoir: a prediction that stops early is told');
    await wrongNotFollowedByRight('pochoir, a prediction', '5 sur 7');
    await page.waitForTimeout(900);
    await w.shot(page, '16-pochoir-prediction');
    await fraction('po-pred-1', 3, 7);
    // the cards alone: 132 and 220
    await placeState((s) => s.mode === 'cards' && s.cards?.length === 3 && s.n === undefined, null, 60000);
    await page.waitForTimeout(300);
    await w.shot(page, '17-pochoir-alone');
    await strike([
      [0, 0],
      [1, 1],
      [3, 3],
    ]);
    await reason('po-tim1', true);
    await w.shot(page, '18-pochoir-tim-digit');
    // Tim takes 4 away on both sides: the marker dragged to a wrong joint, then where his paint ends
    await placeState((s) => s.mode === 'marker', null, 60000);
    await page.waitForTimeout(300);
    const head = async () => {
      const b = await page.locator('.mw-marker__head').boundingBox();
      return [b.x + b.width / 2, b.y + b.height / 2];
    };
    // a press on the marker that moves nothing is no answer
    const before19 = await sayText();
    await page.mouse.click(...(await head()));
    await page.waitForTimeout(400);
    w.check(
      (await sayText()) === before19 && !/joint 0/.test(await sayText()),
      'pochoir: the marker left at the edge is no answer',
    );
    await mouseDrag(await head(), await pt(...joint(24)));
    await said(/au joint 24/, 'pochoir: the marker at another joint is told by its joint');
    await w.shot(page, '19-pochoir-marker');
    await mouseDrag(await head(), await pt(...joint(20)));
    await said(/s’arrête avant/, 'pochoir: on Tim’s wall the paint stops before');
    w.check(
      !(await formsOf(KEYS.pochoir)).includes('decide'),
      'pochoir: « decide » is not earned after a wrong reason and a wrong joint',
    );
    await w.shot(page, '20-pochoir-two-walls');
    await copy('pochoir', '21-pochoir-copy');
    if (!NOVOICE) await noCut('pochoir');
  }

  // ── « Le mur qui tient »: every stencil tried, five walls sorted, the word born ──
  if (from('tient')) {
    if (FROM !== 'tient') await ride('tient');
    await until(() => window.__k2.scene() === 'tient', null, 60000);
    await placeState((s) => s.mode === 'try' && s.n === 16, null, 60000);
    await page.waitForTimeout(300);
    await w.shot(page, '31-tient');
    await noCover('tient');
    await dark('tient');
    await zeroSize('tient');
    for (const [k, p] of [2, 3, 5, 7, 11, 13].entries()) {
      await placeState((s) => s.mode === 'try');
      // dropped near the left end of the wall, near its right end, in its middle
      if (k % 2) await clickAt(sten(p));
      else await drag(sten(p), [[215, 190], [905, 290], HIGH_C][k / 2]);
      await placeState((s, n) => s.tried === n, k + 1);
      if (p === 2)
        await said(
          /regroupe tout le mur, mais pas les carreaux peints/,
          'tient: a stencil that fits the wall only is told',
        );
      if (p === 3)
        await said(
          /regroupe les carreaux peints, mais pas tout le mur/,
          'tient: a stencil that fits the paint only is told',
        );
      if (p === 5) await w.shot(page, '32-tient-lists');
    }
    // the easels: 20/33 on « encore » comes back, 28/35 on « plus » is regrouped in front of him
    await placeState((s) => s.mode === 'sort', null, 60000);
    await page.waitForTimeout(300);
    await w.shot(page, '33-tient-easels');
    // a press that slips by 10 is not a drop on the rail under it
    const beforeSlip = await sayText();
    await drag(easel(2), [easel(2)[0] + 8, easel(2)[1] + 10]);
    await page.waitForTimeout(500);
    w.check(
      (await sayText()) === beforeSlip && (await placeState((s) => s.rails.every((r) => r === null))),
      'tient: a press that slips a little sorts nothing',
    );
    // straight down from its place, at the left end of the rail
    await drag(easel(0), [easel(0)[0], RAIL.encore[1]]);
    await said(/Aucun pochoir ne regroupe 20 sur 33/, 'tient: a wall that holds does not go on « encore »');
    await drag(easel(1), RAIL.plus);
    await said(/Le pochoir de 7 regroupe 28 sur 35/, 'tient: a wall that regroups does not go on « plus »');
    await page.waitForTimeout(700);
    await w.shot(page, '34-tient-flash');
    await page.waitForTimeout(2500);
    w.check(
      await placeState((s) => s.flash === 1),
      'tient: the wall regrouped in front of him stays so until his next gesture',
    );
    for (const [i, rail] of ['plus', 'encore', 'plus', 'encore', 'encore'].entries()) {
      await placeState((s) => s.mode === 'sort');
      // the first and the last at the two ends of their rail
      await drag(easel(i), [i === 0 ? 212 : i === 4 ? 918 : easel(i)[0], RAIL[rail][1]]);
      await placeState((s, a) => s.rails[a[0]] === a[1], [i, rail]);
    }
    await page.waitForTimeout(300);
    await w.shot(page, '35-tient-sorted');
    await reason('ti-dire1', true);
    await reason('ti-dire2', true);
    w.check(await placeState((s) => s.n === 33 && s.k === 20), 'tient: « 20 et 33 » is asked over the wall 20 of 33');
    // PRÉVOIR: 33/56 announced « encore » — the six stencils play, none works; another wall
    await btn('ti-pred-0-encore');
    await until(
      () => /Aucun pochoir/.test(document.querySelector('[data-k2-say-text]')?.textContent ?? ''),
      null,
      20000,
    );
    await said(/Aucun pochoir ne regroupe 33 sur 56/, 'tient: a wrong announcement is told by the stencils');
    await w.shot(page, '36-tient-prediction');
    await btn('ti-pred-1-encore');
    // 14 and 15: a common divisor that is not one, then 1
    await answer('ti-next', 2);
    await said(/2 ne divise pas 14 et 15/, 'tient: 2 is not a common divisor of 14 and 15');
    await answer('ti-next', 1);
    await reason('ti-tim', true);
    await until(() => /irréductible/.test(document.querySelector('.mw-word')?.textContent ?? ''), null, 30000);
    await said(/irréductible/, 'tient: the word is born at the end of the place');
    await page.waitForTimeout(300);
    await w.shot(page, '37-tient-word');
    await copy('tient', '38-tient-copy');
    if (!NOVOICE) await noCut('tient');
  }

  // ── « Le grand pochoir »: one pose, Euclid's sheet ──
  if (from('grand')) {
    if (FROM !== 'grand') await ride('grand');
    await until(() => window.__k2.scene() === 'grand', null, 60000);
    await placeState((s) => s.n === 72, null, 60000);
    await page.waitForSelector('[data-k2-input="gr-size"]', { timeout: 60000 });
    await w.shot(page, '41-grand');
    await noCover('grand');
    await dark('grand');
    await zeroSize('grand');
    // an empty box, a decimal, a 0: each its own sentence, no try counted, the wall untouched
    await btn('gr-size-ok');
    await said(/Tape un nombre : le clavier/, 'grand: an empty box is told as such');
    await answer('gr-size', '2,5');
    await said(/la virgule ne sert pas/, 'grand: a decimal is told as such');
    await answer('gr-size', 0);
    await said(/plus grand que 0/, 'grand: a 0 is told as such');
    w.check(
      await placeState((s) => s.n === 72 && s.size === null),
      'grand: the wall has not moved for a number that counts nothing',
    );
    // 4 works and does not finish; 7 does not fit; 8 finishes in one pose
    await answer('gr-size', 4);
    await said(/10 sur 18/, 'grand: a stencil that does not finish is told by what is left');
    await wrongNotFollowedByRight('grand, the size', '5 sur 9');
    await page.waitForTimeout(2200);
    await w.shot(page, '42-grand-four');
    w.check(await placeState((s) => s.n === 18 && s.k === 10), 'grand: what he posed stays until his next pose');
    await answer('gr-size', 7);
    await said(/40 carreaux peints ne se regroupent pas par 7/, 'grand: a stencil that does not fit is told');
    await placeState((s) => s.n === 72 && s.left === 5);
    await w.shot(page, '42b-grand-seven');
    await answer('gr-size', 8);
    await placeState((s) => s.n === 9 && s.k === 5);
    await page.waitForTimeout(300);
    await w.shot(page, '43-grand-eight');
    // 221 of 323: three stencils of the rack fail, the sheet unfolds
    await placeState((s) => s.mode === 'rack' && s.n === 323, null, 60000);
    await page.waitForTimeout(300);
    await w.shot(page, '44-grand-323');
    await drag(sten(2), WALL3_C);
    await placeState((s) => s.tried === 1 && s.left === 1, null, 10000);
    await clickAt(sten(13));
    await said(/323 carreaux du mur ne se regroupent pas par 13/, 'grand: 13 fits the paint, not the wall');
    await placeState((s) => s.tried === 2 && s.left === 11, null, 10000);
    await clickAt(sten(5));
    await page.waitForSelector('[data-k2-input="gr-rest-0"]', { timeout: 90000 });
    w.check(
      (await placeState((s) => s.left === 0 && s.n === 323)) &&
        (await page.locator('[data-mw-left-count]').count()) === 0,
      'grand: no « carreaux de reste » of a stencil while Euclid’s remainder is asked',
    );
    await w.shot(page, '44b-grand-rest-asked');
    await answer('gr-rest-0', 400);
    await said(/trop grand/, 'grand: a rest bigger than the divisor is told');
    await answer('gr-rest-0', 102);
    await answer('gr-rest-1', 17);
    await answer('gr-rest-2', 0);
    await placeState((s) => s.lines === 3);
    await page.waitForTimeout(400);
    await w.shot(page, '45-grand-sheet');
    await answer('gr-euclid', 102);
    await wrongNotFollowedByRight('grand, Euclid', '17');
    await answer('gr-euclid', 17);
    await placeState((s) => s.n === 19 && s.k === 13);
    await w.shot(page, '46-grand-euclid');
    await reason('gr-dire1', true);
    w.check(
      await placeState((s) => s.n === 9 && s.size === 8),
      'grand: « le PGCD donne » is asked over the wall the 8 finished',
    );
    await page.waitForSelector('[data-k2-reasons="gr-dire2"]', { timeout: 60000 });
    w.check(
      await placeState((s) => s.n === 18 && s.size === 4),
      'grand: « avec un pochoir de 4 » is asked over the wall the 4 left',
    );
    await reason('gr-dire2', true);
    // PRÉVOIR: 4 for 48/88 leaves 12/22 — his stencil is posed; another wall
    await answer('gr-pred-0', 4);
    await said(/12 sur 22/, 'grand: a prediction that does not finish is told by what is left');
    await wrongNotFollowedByRight('grand, a prediction', '6 sur 11');
    await page.waitForTimeout(500);
    await w.shot(page, '47-grand-prediction');
    await answer('gr-pred-1', 9);
    // the filled sheet: 55 is a rest, not the last one; then the stencil of 1
    await answer('gr-read', 55);
    await said(/55 n’est pas le dernier reste non nul/, 'grand: another rest of the sheet is told');
    await w.shot(page, '48-grand-read');
    await answer('gr-read', 11);
    await placeState((s) => s.n === 23 && s.k === 17);
    await answer('gr-one', 2);
    await said(/2 ne divise pas 64 et 81/, 'grand: 2 is not a common divisor of 64 and 81');
    await answer('gr-one', 1);
    await reason('gr-tim', true);
    await w.shot(page, '49-grand-tim');
    await copy('grand', '50-grand-copy');
    if (!NOVOICE) await noCut('grand');
  }

  // ── « Les deux équipes »: a sum, a part of a part, the rain, a product on cards ──
  if (from('equipes')) {
    if (FROM !== 'equipes') await ride('equipes');
    await until(() => window.__k2.scene() === 'equipes', null, 60000);
    await page.waitForSelector('[data-k2-input="eq-size"]', { timeout: 60000 });
    await w.shot(page, '51-equipes');
    await noCover('equipes');
    await dark('equipes');
    await zeroSize('equipes');
    await answer('eq-size', 72);
    await said(/Ce mur-ci a 60 carreaux au plus/, 'equipes: the limit of this wall, announced under the question');
    await answer('eq-size', 1);
    await said(/Un quart de 1 carreau ne/, 'equipes: one tile, in the singular');
    await answer('eq-size', 10);
    await said(/Un quart de 10 carreaux ne tombe pas juste/, 'equipes: a wall a quarter of which is no whole tiles');
    await answer('eq-size', 20);
    await said(/cinq douzièmes de 20 carreaux/, 'equipes: a wall whose twelfths are no whole tiles');
    await answer('eq-size', 24);
    await placeState((s) => s.mode === 'rack' && s.n === 24 && s.k === 16, null, 20000);
    await page.waitForTimeout(300);
    await w.shot(page, '52-equipes-painted');
    await drag(sten(3), WALL_C);
    await said(/16 carreaux peints ne se regroupent pas par 3/, 'equipes: 3 fits the wall, not the paint');
    await placeState((s) => s.left === 1);
    w.check(
      /Rayan : 6 sur 24/.test(await page.locator('.mw-team-a').textContent()),
      'equipes: each team’s count under the wall it painted',
    );
    await drag(sten(2), [215, 110]);
    await placeState((s) => s.n === 12 && s.left === 0);
    w.check(
      (await page.locator('.mw-team-a').textContent()) === 'Rayan',
      'equipes: no count of the old tiles once they are regrouped',
    );
    await clickAt(sten(2));
    await placeState((s) => s.n === 6);
    await clickAt(sten(2));
    await placeState((s) => s.n === 3 && s.k === 2);
    await w.shot(page, '53-equipes-two-thirds');
    await page.waitForTimeout(1300);
    w.check(
      !(await formsOf(KEYS.equipes)).includes('choose'),
      'equipes: « choose » is not earned after a refused size and a refused stencil',
    );
    // the prepared wall: a bare tile, then 3 of each prepared row (a fourth one refused)
    await placeState((s) => s.mode === 'paint', null, 60000);
    await page.waitForTimeout(300);
    await w.shot(page, '54-equipes-prepared');
    const cell = async (j) => {
      const b = await page.locator(`[data-mw-cell="${j}"]`).boundingBox();
      await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2);
    };
    await cell(20);
    await said(/n’est pas préparé/, 'equipes: a tile that is not prepared is not painted');
    for (const j of [0, 1, 2]) await cell(j);
    await cell(3);
    await said(/déjà ses 3 carreaux/, 'equipes: a fourth tile of a row is refused');
    for (const j of [9, 11, 14]) await cell(j);
    await placeState((s) => s.k === 6 && s.mode === null);
    await w.shot(page, '55-equipes-six');
    await fraction('eq-product', 2, 8);
    await said(/se simplifie encore/, 'equipes: an answer that is not finished is told');
    await wrongNotFollowedByRight('equipes, the product', '1 sur 4');
    // with the keyboard alone: the number refused is replaced, never lengthened
    await page.keyboard.type('1');
    await page.keyboard.press('Enter');
    await page.keyboard.type('4');
    w.check(
      (await page.locator('[data-k2-input="eq-product-n"]').inputValue()) === '1' &&
        (await page.locator('[data-k2-input="eq-product-d"]').inputValue()) === '4',
      'equipes: typed again after a refusal, 1 then Entrée then 4 is 1 over 4',
    );
    await page.keyboard.press('Enter');
    // the same product, struck before multiplying
    await placeState((s) => s.mode === 'cards', null, 60000);
    await page.waitForTimeout(300);
    await w.shot(page, '56-equipes-cards');
    await strike([
      [0, 3],
      [1, 0],
    ]);
    await page.waitForSelector('[data-k2-reasons="eq-dire1"]', { timeout: 60000 });
    w.check(
      await placeState((s) => s.n === 3 && s.k === 2),
      'equipes: « un résultat se donne » is asked over the teams’ wall',
    );
    await w.shot(page, '56b-equipes-dire');
    await reason('eq-dire1', true);
    await page.waitForSelector('[data-k2-reasons="eq-dire2"]', { timeout: 60000 });
    w.check(
      await placeState((s) => s.n === undefined && s.cards?.length === 0),
      'equipes: « dans un produit » is asked over the struck cards',
    );
    await reason('eq-dire2', true);
    // PRÉVOIR: 2/9 for 1/6 + 1/3 (tops and bottoms added) — the teams paint the wall; another sum
    await fraction('eq-pred-0', 2, 9);
    await said(/ce n’est pas la part peinte/, 'equipes: the tops and the bottoms added are told');
    await wrongNotFollowedByRight('equipes, a prediction', '1 sur 2');
    await page.waitForTimeout(500);
    // read before the screenshot: with E2E_RESUME=1 the twin's page load takes a second, and the wall moves on
    const teamA = await page.locator('.mw-team-a').textContent();
    await w.shot(page, '57-equipes-prediction');
    w.check(teamA !== 'Rayan', 'equipes: the teams’ counts are told before the regrouping');
    // three sums missed: the product, whose cards strike themselves
    await fraction('eq-pred-1', 9, 12);
    await fraction('eq-pred-2', 4, 24);
    await fraction('eq-pred-3', 1, 4);
    await until(
      () => /cartes barrées/.test(document.querySelector('[data-k2-say-text]')?.textContent ?? ''),
      null,
      20000,
    );
    await said(
      /Les cartes barrées donnent ta fraction/,
      'equipes: for a product, the cards confirm — no wall is named',
    );
    await w.shot(page, '57b-equipes-product-predicted');
    // the rain: the cloud dragged onto the wall, 3 tiles washed run to the gutter
    await placeState((s) => s.mode === 'cloud', null, 60000);
    await page.waitForTimeout(300);
    await w.shot(page, '58-equipes-cloud');
    await drag(CLOUD, WALL_C);
    await page.waitForSelector('[data-mw-layer="front"] .mw-washed', { state: 'attached', timeout: 10000 });
    w.check(
      (await page.locator('[data-mw-layer="front"] .mw-washed').count()) === 3,
      'equipes: the 3 washed tiles are seen on their way',
    );
    await w.shot(page, '58b-equipes-washing');
    await placeState((s) => s.gutter === 3 && s.k === 2 && s.n === 6, null, 10000);
    await w.shot(page, '59-equipes-rain');
    await fraction('eq-rain', 2, 6);
    await said(/se simplifie encore/, 'equipes: 2 of 6 still simplifies');
    await fraction('eq-rain', 1, 3);
    await placeState((s) => s.mode === 'cards', null, 60000);
    await page.waitForTimeout(300);
    await w.shot(page, '59b-equipes-bigger');
    await strike([
      [2, 1],
      [0, 4],
    ]);
    await reason('eq-tim', true);
    await w.shot(page, '59c-equipes-tim');
    await copy('equipes', '59d-equipes-copy');
    if (!NOVOICE) await noCut('equipes');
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
        /2 sur 3/.test(await page.locator('[data-k2-end-pair]').innerText()),
        'the end: what he proved is written under it (the same share, 2 of 3)',
      );
    }
    await w.shot(page, '62-end');
    const keys = !FROM || FROM === 'pochoir' ? await page.locator('[data-k2-end-key]').count() : 0;
    for (let k = 0; k < keys; k += 1) {
      await page.locator('[data-k2-end-key]').nth(k).click();
      await page.waitForSelector('[data-mw-lab-x]', { timeout: 15000 });
      const kind = await page.locator('[data-mw-lab]').getAttribute('data-mw-lab');
      w.check(kind === ['strike', 'stays', 'pgcd', 'result'][k], `the bench ${k + 1} is « ${kind} »`);
      await w.shot(page, `63-fiche-lab-${k}`);
      const said = () => page.locator('[data-mw-lab-out]').innerText();
      const press = (sel) => page.locator(`[data-kb-scene] [data-press="${sel}"]`).first().click();
      if (kind === 'result') {
        await page.locator('[data-mw-lab-x]').fill('1');
        await page.locator('[data-mw-lab-y]').fill('3');
      } else {
        await page.locator('[data-mw-lab-x]').fill(['84', '20', '108'][k]);
        await page.locator('[data-mw-lab-y]').fill(['126', '33', '156'][k]);
      }
      // the numbers taken as when he leaves the field (`change`): a drag at once would keep the last ones (the kit's
      // pointerdown takes no focus, so nothing blurs and the 0.9 s commit is lost)
      await page.locator('[data-mw-lab-y]').dispatchEvent('change');
      await page.waitForTimeout(250);
      // moved by hand: a pair of cards struck, stencils pressed onto the wall, the stencil's size dragged, the steps of a sum
      const before = await said();
      if (kind === 'strike') {
        await press('card:t0');
        await press('card:b0');
        w.check(
          /la peinture s’arrête au même endroit/.test(await said()),
          'the strike bench: a pair struck, the same part of the wall',
        );
      } else if (kind === 'stays') {
        await press('st:2');
        await press('st:5');
        w.check(
          /est irréductible/.test(await said()),
          'the stays bench: the stencils of 20 tried, none regroups the wall: irreducible',
        );
      } else if (kind === 'pgcd') {
        const grip = await page.locator('[data-kb-scene] [data-drag]').first().boundingBox();
        const [gx, gy] = [grip.x + grip.width / 2, grip.y + grip.height / 2];
        await page.mouse.move(gx, gy);
        await page.mouse.down();
        await page.mouse.move(gx + 120, gy, { steps: 8 });
        await page.mouse.up();
        w.check((await said()) !== before, 'the pgcd bench: the stencil dragged along the rule');
        w.check(
          (await page.locator('[data-mw-lab-x]').inputValue()) === '108',
          'the pgcd bench: the wall he typed (108 sur 156) stays under the drag',
        );
        await w.shot(page, `64-fiche-lab-${k}-dragged`);
        await page.locator('[data-kb-in="d"]').fill('12'); // typed: the PGCD of 108 and 156
        await page.locator('[data-kb-in="d"]').dispatchEvent('change');
        await page.waitForTimeout(250);
        await press('cut');
        w.check(/irréductible/.test(await said()), 'the pgcd bench: one division by 12, the fraction is irreducible');
      } else {
        for (let i = 0; i < 3; i += 1) await press('go');
        w.check(
          /se simplifie par 3/.test(await said()),
          'the result bench: 1 sur 3 + 5 sur 12 taken to its end, 9 sur 12 simplified by 3',
        );
      }
      w.check((await said()) !== before, `the bench ${k + 1}: the scene answers his hand`);
      await w.shot(page, `64-fiche-lab-${k}-moved`);
      // the trap, one of the ready-made cases
      const trap = page.locator('[data-kb-case]', { hasText: 'le piège' });
      if (await trap.count()) {
        await trap.first().click();
        await page.waitForTimeout(200);
        w.check(
          (await page.locator('.kb[data-tone]').getAttribute('data-tone')) !== 'ok' || kind === 'stays',
          `the bench ${k + 1}: the trap shown`,
        );
        await w.shot(page, `65-fiche-lab-${k}-trap`);
      }
      await page.locator('[data-mw-lab-y]').fill('');
      w.check(
        /Il faut un nombre entier de/.test(await said()),
        `the bench ${k + 1}: an empty field says what it wants and never leaves the last result`,
      );
      await page.keyboard.press('Escape');
      await page.waitForTimeout(300);
    }
    if (!FROM || FROM === 'pochoir')
      w.check(keys === 4, `the end: the four windows open with their live lab (${keys})`);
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

  // ── Zéro's card: four lines at most, whatever was said on the way ──
  {
    const card = await page.evaluate(() => ({ seen: window.__mwLong.seen, long: [...window.__mwLong.long] }));
    w.check(
      card.seen > 0 && card.long.length === 0,
      `Zéro's card never took more than four lines (${card.seen} measures)${card.long.map((t) => `\n  ${t}`).join('')}`,
    );
  }

  // ── a TEACHER opens each stage straight from the map (lessonEntry.teacherInWorld), with the real button ──
  {
    const { page: tp } = await w.teacher({ uid: 9621, lessonId: LESSON, url: `${lessonUrl(CHAPTER, LESSON)}?monde=1` });
    await tp.waitForFunction(() => window.__k2?.scene(), null, { timeout: 30000 });
    for (const id of ['pochoir', 'tient', 'grand', 'equipes']) {
      await tp.locator('[data-k2-map]').click();
      await tp.waitForSelector(`[data-k2-map-stop="${id}"]`);
      const open = await tp.locator(`[data-k2-map-stop="${id}"]:not([disabled])`).count();
      if (id === 'pochoir') await w.shot(tp, '70-teacher-map');
      w.check(open === 1, `teacher: the stop « ${id} » is open on his map from the start`);
      if (!open) {
        await tp.locator('[data-k2-map-close]').click();
        continue;
      }
      await tp.locator(`[data-k2-map-stop="${id}"]`).click();
      await tp.waitForFunction((id) => window.__k2.scene() === id, id, { timeout: 30000 });
      await tp.waitForSelector('[data-k2-place] [data-mw-layer="things"]', { state: 'attached', timeout: 30000 });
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
