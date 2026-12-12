// THE WALK OF « Les coulisses de l’aquarium » (`aquarium-backstage`, lesson `notation-scientifique-en-probleme`): played
// on a running vite of this tree, the API doubled in the browser (lib/walk.mjs). Every screen is checked (nothing
// scrolls or is cut, no text under 12 px, no raw formula). The rules of GAME_WORLD.md §0 every 2D lesson keeps: Zéro's
// card covers no control; no voice is cut; a wrong answer is never followed by the right one shown; the map as a
// teacher (every stop) and as a student (the stops reached); the lab opens and closes; the stage start, the check-up's
// parcel run and the ride (pure play) are kit2d's (Ligne Express's); the voice's words light up in the text shown.
// EVERY GESTURE IS WALKED WITH THE REAL MOUSE AT LEAST ONCE (`mouseDrag`, page.mouse — GAME_WORLD.md §0bis). Here: the
// comma clip shown at a wrong stop (told by HIS writing), then slid by the mouse to the scientific stop, then moved by
// the keyboard's arrows; a magnet piece carried into the wrong tray (told), then into its own, the others clicked; a
// two-digit tile split by a click, its « × 10 » carried by the mouse into the powers tray; the small card carried by the
// mouse into the top of the frame (upside down: told), the frame turned by a click; Enzo's frame turned.
//   E2E_BASE=http://localhost:5173 node apps/web/e2e/aquarium-backstage.mjs <outDir>   [AQ_FROM=<place>] [AQ_NOVOICE=1]
import { createWalk, lessonUrl } from './lib/walk.mjs';

const LESSON = 'notation-scientifique-en-probleme';
const CHAPTER = 'nombres_calculs';
const w = createWalk('aquarium-backstage');

await w.run(async () => {
  const { page } = await w.student({ uid: 9610, lessonId: LESSON, url: `${lessonUrl(CHAPTER, LESSON)}?monde=1` });
  const until = (fn, arg, timeout = 30000) => page.waitForFunction(fn, arg, { timeout });
  const sayText = () => page.locator('[data-k2-say-text]').innerText();
  // every text Zéro's card shows during the whole walk is measured when it arrives: four lines at most
  const watchCard = () =>
    page.evaluate(() => {
      if (window.__aqLong) return;
      window.__aqLong = { seen: 0, long: new Set() };
      const measure = () => {
        const t = document.querySelector('[data-k2-say-text]');
        if (!t?.offsetParent || !t.textContent.trim()) return;
        // (the opening question is read from its own big card: the kit repeats it whole here, in every lesson)
        if (document.querySelector('[data-k2-card="hook"]')?.offsetParent) return;
        // (kit2d/feedback.js › runHint is the kit's own sentence, the same in every 2D lesson)
        if (t.textContent.startsWith('Les colis roulent avec toi')) return;
        const lines = Math.round(t.getBoundingClientRect().height / parseFloat(getComputedStyle(t).lineHeight));
        window.__aqLong.seen += 1;
        if (lines > 4) window.__aqLong.long.add(`${lines} lines « ${t.textContent.trim()} »`);
      };
      new MutationObserver(() => requestAnimationFrame(measure)).observe(document.body, {
        subtree: true,
        childList: true,
        characterData: true,
      });
    });
  await watchCard();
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
    await page.waitForTimeout(350);
    const text = await sayText();
    w.check(
      !text.includes(String(right)),
      `${where}: after a wrong answer, the right one (${right}) is not shown (« ${text.slice(0, 80)} »)`,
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

  const FROM = process.env.AQ_FROM ?? '';
  const NOVOICE = Boolean(process.env.AQ_NOVOICE);
  const ORDER = ['', 'panneaux', 'cuisine', 'pompes', 'rush', 'teacher'];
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
  /** Two numbers typed together (a front and an exponent, or the two trays' results), then « Valider ✓ ». */
  const two = async (id, a, b) => {
    const fa = page.locator(`[data-k2-input="${id}-a"]:not([disabled])`).first();
    await fa.waitFor({ timeout: 90000 });
    await fa.fill(String(a));
    const second = (await page.locator(`[data-k2-input="${id}-n"]`).count()) ? 'n' : 'b';
    await page.locator(`[data-k2-input="${id}-${second}"]`).first().fill(String(b));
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
  const placeState = (fn, arg, timeout = 30000) =>
    page
      .waitForFunction(
        ([src, a]) => {
          const s = document.querySelector('[data-k2-place]')?.aqState?.();
          // eslint-disable-next-line no-new-func
          return s ? new Function('s', 'a', `return (${src})(s, a)`)(s, a) : false;
        },
        [String(fn), arg],
        { timeout },
      )
      .catch(async (err) => {
        const s = await page.evaluate(() => document.querySelector('[data-k2-place]')?.aqState?.() ?? null);
        throw new Error(
          `${err.message} — waiting for ${String(fn)}; state ${JSON.stringify(s)}; Zéro « ${await sayText()} »`,
        );
      });
  const state = () => page.evaluate(() => document.querySelector('[data-k2-place]')?.aqState?.() ?? null);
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
      return [...document.querySelectorAll('.k2-dock, .aq-q, .k2-q, .k2-copy, .aq-plate')]
        .filter((n) => n.offsetParent && lum(getComputedStyle(n).backgroundColor) < 0.5)
        .map((n) => n.className);
    });
    w.check(
      bad.length === 0,
      `${where}: the console and its cards are light${bad.length ? ` (${bad.join(' | ')})` : ''}`,
    );
  };
  /** Zéro stands at his size in the place: as tall as a person there, never tiny. */
  const zeroSize = async (where) => {
    const r = await page.evaluate(() => {
      const z = document.querySelector('[data-k2-place] [data-aq-zero]')?.getBoundingClientRect().height ?? 0;
      const p = document.querySelector('[data-k2-place] [data-aq-person]')?.getBoundingClientRect().height ?? 0;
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
    if (to === 'panneaux') {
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
      const holes = page.locator('[data-k2-copy] input[data-k2-hole], [data-k2-copy] .k2-pick');
      let k = 0;
      for (const [i, r] of right.entries()) {
        const hole = holes.nth(i);
        if ((await hole.evaluate((n) => n.tagName)) === 'INPUT') {
          await hole.fill(wrong && k === 0 ? String(Number(r.replace(',', '.').replace('−', '-')) + 1) : r);
          k += 1;
        } else await hole.locator(`[data-k2-word="${r.replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"]`).click();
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
          (await first.inputValue()) !== right.find((r) => /^[-−]?[\d,.]+$/.test(r)),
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
      /2 400 000 L/.test(hookText) && /400 L par minute/.test(hookText),
      'the opening question: the big tank is drawn with its 2 400 000 L and the pump’s 400 L a minute',
    );
    await w.shot(page, '05-hook');
    await dark('the opening question');
    await btn('hook-heures');
    await until(() => document.querySelector('[data-k2-arrive]')?.textContent, null, 30000);
    w.check(true, 'stage start: the arrival sign before the check-up');
    await w.shot(page, '05b-stage-start');
    await btn('check-start');
    await parcelRun('check-up', '[data-k2-btn="check-go"]');
    w.check(
      (await page.locator('[data-k2-revise-name]').count()) >= 1,
      'check-up: a topic to revise with no lesson built is named, not a dead button',
    );
    await w.shot(page, '06-check-done');
    await btn('check-go');
    await ride('panneaux');
  } else if (FROM !== 'teacher') await page.evaluate((id) => window.__k2.jump(id), FROM);

  /** The comma clip moved by the keyboard's arrows until the exponent is `n` (← raises it, → lowers it). */
  const clipTo = async (n) => {
    for (let k = 0; k < 14; k += 1) {
      const s = await state();
      if (s.n === n) return;
      await page.keyboard.press(s.n < n ? 'ArrowLeft' : 'ArrowRight');
      await page.waitForTimeout(80);
    }
    await placeState((s, a) => s.n === a, n, 3000);
  };
  const showPanel = async () => {
    await page.locator('[data-k2-place] [data-aq-act="show"]').click();
  };
  /** A panel: its writing reaches `n` by the arrows, then « Afficher ▸ »; the place goes on to the next one. */
  const panel = async (title, n) => {
    await placeState((s, t) => s.title === t && s.live, title, 60000);
    await clipTo(n);
    await showPanel();
    await placeState((s, t) => s.title !== t || !s.live, title, 30000);
  };

  // ── « Les panneaux »: the comma clip slid along the panel's digits ──
  if (from('panneaux')) {
    await until(() => window.__k2.scene() === 'panneaux', null, 60000);
    await placeState((s) => s.title === 'Volume du grand bassin' && s.live, null, 60000);
    await page.waitForTimeout(300);
    await w.shot(page, '11-panneaux');
    await noCover('panneaux');
    await dark('panneaux');
    await zeroSize('panneaux');
    // a stop that is not the scientific one: one rank by the arrow, shown — told by HIS writing (6 digits before)
    await page.keyboard.press('ArrowLeft');
    await placeState((s) => s.n === 1);
    await showPanel();
    await said(/240\s?000/, 'panneaux: a stop with six digits before the comma is told by HIS writing');
    await wrongNotFollowedByRight('panneaux, a wrong stop', '2,4');
    await w.shot(page, '12-panneaux-wrong-stop');
    // the clip slid by the MOUSE to the scientific stop: between the first and the second tile
    const clip = await page.locator('[data-k2-place] [data-aq-handle="clip"]').boundingBox();
    const t1 = await page.locator('[data-k2-place] [data-aq-tile="1"]').boundingBox();
    await mouseDrag([clip.x + clip.width / 2, clip.y + clip.height / 2], [t1.x - 3, clip.y + clip.height / 2]);
    await placeState((s) => s.n === 6);
    w.check(true, 'panneaux: the clip slid by the hand to 2,4 × 10⁶');
    await w.shot(page, '13-panneaux-clip');
    await showPanel();
    await panel('Visiteurs par an', 5);
    await panel('Eau de mer changée chaque semaine', 4);
    // the nursery: the clip to the right
    await placeState((s) => s.title === 'Larve de poisson-clown' && s.live, null, 60000);
    await w.shot(page, '14-panneaux-nursery');
    await panel('Larve de poisson-clown', -3);
    await panel('Rotifère', -4);
    await panel('Phytoplancton', -5);
    await reason('pa-dire1', true);
    await reason('pa-dire2', true);
    // PRÉVOIR: 85 000 L — 8,5 × 10³ announced, the clip runs to HIS exponent, another panel comes
    await est('pa-est-0');
    await two('pa-pred-0', '8,5', 3);
    await said(/8\s?500/, 'panneaux: a prediction missed is told by what HIS writing is worth');
    await wrongNotFollowedByRight('panneaux, a prediction', '10⁴');
    await placeState((s) => s.n === 3, null, 10000);
    await w.shot(page, '15-panneaux-prediction');
    await est('pa-est-1');
    // the ± key: « 3 » typed, then made negative by the key
    {
      const fa = page.locator('[data-k2-input="pa-pred-1-a"]:not([disabled])').first();
      await fa.waitFor({ timeout: 90000 });
      await fa.fill('1,5');
      await page.locator('[data-k2-input="pa-pred-1-n"]').fill('3');
      await page.locator('[data-k2-btn="pa-pred-1-pm"]').click();
      w.check(
        (await page.locator('[data-k2-input="pa-pred-1-n"]').inputValue()) === '-3',
        'panneaux: the ± key makes his exponent negative',
      );
      await btn('pa-pred-1-ok');
    }
    await placeState((s) => s.n === -3, null, 10000);
    // the reverse: the panel's decimals come back as the clip moves, until no power of ten is left
    await placeState((s) => s.title === 'Visiteurs cet été' && s.live, null, 60000);
    await showPanel();
    await said(/puissance de 10/, 'panneaux: the reverse shown too early is told');
    await clipTo(0);
    await w.shot(page, '16-panneaux-reverse');
    await showPanel();
    await panel('Diatomée', 0);
    // the otter: 1,1 — a wrong exponent typed, then 0
    await answer('pa-otter', 1);
    await said(/0,11/, 'panneaux: the otter’s wrong exponent is told by HIS writing (0,11 × 10¹)');
    await answer('pa-otter', 0);
    // Enzo's panel: he counted the zeros
    await reason('pa-enzo', true);
    await placeState((s) => s.live && s.n === 4, null, 30000);
    await w.shot(page, '17-panneaux-enzo');
    await clipTo(5);
    await showPanel();
    await copy('panneaux', '18-panneaux-copy');
    if (!NOVOICE) await noCut('panneaux');
  }

  // ── « La cuisine »: magnet pieces into two trays, the results typed, a tile split on the slate ──
  /** Every piece of the case still on the counter clicked into its tray (a click carries it, kit2d's carry). */
  const sortAll = async () => {
    for (const id of ['a', 'm', 'b', 'n']) {
      const p = page.locator(`[data-k2-place] [data-aq-piece="${id}"]`);
      if (await p.count()) await p.click();
      await page.waitForTimeout(120);
    }
  };
  const TRAYC = { nums: [300 + 75, 470 + 40], pows: [560 + 75, 470 + 40] };
  /** The tile split by a click, its « × 10 » clicked (or carried by the mouse) into the powers tray. */
  const split = async (byMouse = false) => {
    await page.waitForSelector('[data-k2-place] [data-aq-split="tile"]', { timeout: 60000 });
    await page.locator('[data-k2-place] [data-aq-split="tile"]').click();
    await placeState((s) => s.tile?.split && s.ten !== null);
    if (byMouse) {
      const b = await page.locator('[data-k2-place] [data-aq-piece="ten"]').boundingBox();
      const to = await pt(...TRAYC.pows);
      await mouseDrag([b.x + b.width / 2, b.y + b.height / 2], [to[0] + 35, to[1] + 28]);
    } else await page.locator('[data-k2-place] [data-aq-piece="ten"]').click();
    await placeState((s) => s.slate.ok);
  };
  if (from('cuisine')) {
    if (FROM !== 'cuisine') await ride('cuisine');
    await until(() => window.__k2.scene() === 'cuisine', null, 60000);
    await page.waitForSelector('[data-k2-place] [data-aq-piece="a"]', { timeout: 60000 });
    await w.shot(page, '20-cuisine');
    await noCover('cuisine');
    await dark('cuisine');
    await zeroSize('cuisine');
    // the true trays' places (field.js › TRAYS), read from the drawing
    const trays = await page.evaluate(() =>
      Object.fromEntries(
        [...document.querySelectorAll('[data-k2-place] [data-aq-tray]')].map((g) => {
          const r = g.querySelector('rect');
          return [g.dataset.aqTray, [Number(r.getAttribute('x')) + 75, Number(r.getAttribute('y')) + 40]];
        }),
      ),
    );
    Object.assign(TRAYC, trays);
    // the number « 3 » carried by the MOUSE into the powers tray: it glides back, told
    const pa = await page.locator('[data-k2-place] [data-aq-piece="a"]').boundingBox();
    const toPows = await pt(...TRAYC.pows);
    await mouseDrag([pa.x + pa.width / 2, pa.y + pa.height / 2], [toPows[0] + 35, toPows[1] + 28]);
    await said(/nombre de devant/, 'cuisine: a number dropped on the powers tray is told');
    await w.shot(page, '21-cuisine-wrong-tray');
    const toNums = await pt(...TRAYC.nums);
    await mouseDrag([pa.x + pa.width / 2, pa.y + pa.height / 2], [toNums[0] + 35, toNums[1] + 28]);
    await placeState((s) => s.trays.a === 'nums');
    await sortAll();
    // the fronts ADDED: told by HIS number
    await two('cu-bacA', 5, 6);
    await said(/somme/, 'cuisine: the fronts added is told');
    await wrongNotFollowedByRight('cuisine, the fronts added', '6 ×');
    await two('cu-bacA', 6, 6);
    await placeState((s) => s.slate.ok);
    // bac B: the exponents multiplied (told), then 20 × 10⁷ — the tile bounces, split by a click, « × 10 » by the mouse
    await page.waitForSelector('[data-k2-place] [data-aq-piece="a"]', { timeout: 60000 });
    await sortAll();
    await two('cu-bacB', 20, 10);
    await said(/multiplié les exposants/, 'cuisine: the exponents multiplied are told');
    await two('cu-bacB', 20, 7);
    await page.waitForSelector('[data-k2-place] [data-aq-split="tile"]', { timeout: 60000 });
    await w.shot(page, '22-cuisine-bounce');
    await split(true);
    await w.shot(page, '23-cuisine-slate');
    // the artemias: 20 × 10¹ → 2 × 10²
    await page.waitForSelector('[data-k2-place] [data-aq-piece="a"]', { timeout: 60000 });
    await sortAll();
    await two('cu-artemias', 20, 1);
    await w.shot(page, '23b-cuisine-artemias');
    await split();
    // the sharing: 3 × 10⁵, then 0,4 × 10⁵ (the exponent of the bottom added first: told)
    await page.waitForSelector('[data-k2-place] [data-aq-piece="a"]', { timeout: 60000 });
    await sortAll();
    await w.shot(page, '24-cuisine-quotient');
    await two('cu-share30', 3, 5);
    await page.waitForSelector('[data-k2-place] [data-aq-piece="a"]', { timeout: 60000 });
    await sortAll();
    await two('cu-share70', '0,4', 7);
    await said(/ajouté l’exposant du bas/, 'cuisine: the bottom’s exponent added is told');
    await two('cu-share70', '0,4', 5);
    await split();
    await reason('cu-dire1', true);
    await reason('cu-dire2', true);
    // PRÉVOIR: 3,4 × 10¹² announced for the jellyfish (wrong), the slate unfolds it, another case comes
    await est('cu-est-0');
    await two('cu-pred-0', '3,4', 12);
    await said(/déplie/, 'cuisine: a prediction missed is unfolded on the slate');
    await wrongNotFollowedByRight('cuisine, a prediction', '10⁸');
    await w.shot(page, '25-cuisine-prediction');
    await est('cu-est-1');
    await two('cu-pred-1', '3,5', 2);
    // the missing label: 4 × 10³ L first (the slate multiplies it back), then 4 × 10²
    await two('cu-rev', 4, 3);
    await said(/l’ardoise trouve/, 'cuisine: the missing label is multiplied back');
    await two('cu-rev', 4, 2);
    // the trap: negative exponents in a quotient
    await two('cu-granules', '0,5', -5);
    await said(/exposant du bas/, 'cuisine: −1 + (−4) in a quotient is told');
    await two('cu-granules', '0,5', 3);
    await split();
    await w.shot(page, '26-cuisine-trap');
    await reason('cu-enzo', true);
    await split();
    await copy('cuisine', '27-cuisine-copy');
    if (!NOVOICE) await noCut('cuisine');
  }

  // ── « Les pompes »: two cards in the frame « combien de fois ? », the strip, the spare pump ──
  const cards = async () => {
    for (const id of ['big', 'small']) {
      await page.locator(`[data-k2-place] [data-aq-piece="${id}"]`).click();
      await page.waitForTimeout(150);
    }
  };
  if (from('pompes')) {
    if (FROM !== 'pompes') await ride('pompes');
    await until(() => window.__k2.scene() === 'pompes', null, 60000);
    await page.waitForSelector('[data-k2-place] [data-aq-piece="small"]', { timeout: 60000 });
    await w.shot(page, '30-pompes');
    await noCover('pompes');
    await dark('pompes');
    await zeroSize('pompes');
    // the copepod's card carried by the MOUSE into the top of the frame, the shark's clicked under it: upside down
    const sb = await page.locator('[data-k2-place] [data-aq-piece="small"]').boundingBox();
    const top = await page.evaluate(() => {
      const r = document.querySelector('[data-k2-place] [data-aq-fslot="top"]').getBoundingClientRect();
      return [r.x + r.width / 2, r.y + r.height / 2];
    });
    await mouseDrag([sb.x + sb.width / 2, sb.y + sb.height / 2], top);
    await placeState((s) => s.top === 'small');
    await page.locator('[data-k2-place] [data-aq-piece="big"]').click();
    await said(/plus petit que 1/, 'pompes: the small card on top is told');
    await w.shot(page, '31-pompes-upside');
    await page.locator('[data-k2-place] [data-aq-frame]').click();
    await placeState((s) => s.top === 'big' && s.bottom === 'small');
    // 2 × 10² copepods: laid under the shark, they stop far short (told by HIS number)
    await two('po-shark', 2, 2);
    await placeState((s) => s.strip !== null, null, 10000);
    await said(/couvrent/, 'pompes: HIS count laid under the shark is told');
    await wrongNotFollowedByRight('pompes, the shark', '000');
    await w.shot(page, '32-pompes-strip-short');
    await two('po-shark', 2, 3);
    await placeState((s) => s.strip === '2 000' || s.strip === '2 000', null, 10000);
    await w.shot(page, '33-pompes-strip');
    // the pump room: 3 × 10² minutes first (short), then 3 × 10³
    await placeState((s) => s.room === 'pump', null, 60000);
    await page.waitForSelector('[data-k2-place] [data-aq-piece="big"]', { timeout: 60000 });
    await zeroSize('pompes, the pump room');
    await cards();
    await two('po-pump', 3, 2);
    await said(/pas filtré en entier/, 'pompes: HIS minutes run short');
    await w.shot(page, '34-pompes-pump-short');
    await two('po-pump', 3, 3);
    await placeState((s) => s.level >= 0.999, null, 15000);
    await w.shot(page, '35-pompes-pump');
    await reason('po-size', true);
    await reason('po-dire1', true);
    await reason('po-dire2', true);
    // PRÉVOIR: the reef's pump — 2 × 10⁴ announced, the pump runs ten times, another case comes
    await est('po-est-0');
    await two('po-reef0', 2, 4);
    await said(/plusieurs fois/, 'pompes: a prediction missed runs HIS minutes');
    await wrongNotFollowedByRight('pompes, a prediction', '10³');
    await w.shot(page, '36-pompes-prediction');
    await est('po-est-1');
    await two('po-phyto1', 3, 1);
    // the rotifers along the shark: 9,6 × 10³, about 10⁴
    await page.waitForSelector('[data-k2-place] [data-aq-piece="big"]', { timeout: 60000 });
    await cards();
    await two('po-rotifers', '9,6', 3);
    await reason('po-about', true);
    await w.shot(page, '37-pompes-rotifers');
    // the reverse: the rate for 500 minutes — 1,7 × 10³ first (over), then 1,7 × 10²
    await two('po-rev', '1,7', 3);
    await said(/plus d’une fois/, 'pompes: a rate too high is told by HIS rate');
    await two('po-rev', '1,7', 2);
    await placeState((s) => s.level >= 0.999, null, 15000);
    await w.shot(page, '38-pompes-rate');
    // a « combien » that is a product
    await reason('po-op', true);
    await two('po-prod', 9, 6);
    await said(/produit/, 'pompes: a wrong product is told by HIS writing');
    await two('po-prod', 9, 5);
    // Enzo's frame, upside down: turned by a click
    await reason('po-enzo', true);
    await page.waitForSelector('[data-k2-place] [data-aq-frame]', { timeout: 30000 });
    await page.waitForTimeout(1200);
    await w.shot(page, '39-pompes-enzo');
    await page.locator('[data-k2-place] [data-aq-frame]').click();
    await placeState((s) => s.top === 'big', null, 10000);
    await copy('pompes', '40-pompes-copy');
    if (!NOVOICE) await noCut('pompes');
  }

  if (from('rush')) {
    if (FROM !== 'rush') await ride('rush');
    await btn('rush-start');
    await parcelRun('the last round', '[data-k2-reasons="rush-sort-0"]');
    await w.shot(page, '60-rush-sort');
    for (let k = 0; k < 4; k += 1) await reason(`rush-sort-${k}`, k === 0);
    await page.waitForSelector('[data-k2-copy]', { timeout: 120000 });
    await w.shot(page, '60b-rush-problem');
    await noCover('the last round, the problem');
    await copy('the last round', '61-rush-copy', 0);
    await until(() => window.__k2.scene() === 'end', null, 60000);
    if (!FROM) {
      w.check(await page.locator('[data-k2-end-pair]').count(), 'the end: the opening answer beside the proved one');
      w.check(
        /jours/.test(await page.locator('[data-k2-end-pair]').innerText()),
        'the end: what he proved is written under it (100 heures, environ 4 jours)',
      );
    }
    await w.shot(page, '62-end');
    const keys = !FROM || FROM === 'panneaux' ? await page.locator('[data-k2-end-key]').count() : 0;
    // the fiche's benches: each window's own objects — the comma clip, the trays, the frame — moved by hand
    const benchText = () =>
      page.evaluate(() =>
        ['[data-kb-formula]', '[data-kb-scene]', '[data-kb-say]']
          .map((q) => document.querySelector(q).textContent)
          .join(),
      );
    const pull = async (sel, dx, dy) => {
      const b = await page.locator(sel).first().boundingBox();
      const [x, y] = [b.x + b.width / 2, b.y + b.height / 2];
      await page.mouse.move(x, y);
      await page.mouse.down();
      await page.mouse.move(x + dx, y + dy, { steps: 8 });
      await page.mouse.up();
    };
    const press =
      (...ids) =>
      async () => {
        for (const id of ids) await page.locator(`[data-kb-scene] [data-press="${id}"]`).first().click();
      };
    const type = (hook, n) => async () => {
      await page.fill(`[${hook}]`, n);
      await page.press(`[${hook}]`, 'Enter');
    };
    const BENCHES = [
      [
        'ecrire',
        [
          ['the comma pulled to the left', () => pull('[data-drag="comma"]', -140, 0)],
          ['0,00025 typed', type('data-aq-lab-x', '0,00025')],
          [
            'the comma pressed right five times (from 1 rank, clamped on 0,00025)',
            press('right', 'right', 'right', 'right', 'right'),
          ],
        ],
      ],
      [
        'calculer',
        [
          ['the tile split', press('split')],
          ['the quotient pressed', press('op:÷')],
          ['the product pressed back', press('op:×')],
          ['the first exponent −3 typed', type('data-aq-lab-m', '-3')],
        ],
      ],
      [
        'ordre',
        [
          ['the frame turned', press('turn')],
          ['the small card pulled down again', () => pull('[data-drag="card-small"]', 0, 70)],
          ['the big 1 200 typed', type('data-aq-lab-big', '1200')],
        ],
      ],
    ];
    for (let k = 0; k < keys; k += 1) {
      const [kind, moves] = BENCHES[k];
      await page.locator('[data-k2-end-key]').nth(k).click();
      await page.waitForSelector(
        `[data-aq-lab="${kind}"] [data-kb-scene] [data-drag], [data-aq-lab="${kind}"] [data-kb-scene] [data-press]`,
        { timeout: 15000 },
      );
      let was = await benchText();
      for (const [what, move] of moves) {
        await move();
        await page.waitForTimeout(150);
        const now = await benchText();
        w.check(
          now !== was && (await page.locator('[data-aq-lab] [data-kb-formula] .katex').count()) >= 1,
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
    if (!FROM || FROM === 'panneaux') w.check(keys === 3, `the end: the three windows open with their bench (${keys})`);
  }

  if (FROM !== 'teacher' && !NOVOICE) {
    const card = await page.evaluate(
      () => window.__aqLong && { seen: window.__aqLong.seen, long: [...window.__aqLong.long] },
    );
    w.check(
      card?.seen > 50 && card.long.length === 0,
      `Zéro's card: four lines at most (${card?.seen} texts measured)${card?.long.length ? ` — ${card.long.join(' | ')}` : ''}`,
    );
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
    const { page: tp } = await w.teacher({ uid: 9611, lessonId: LESSON, url: `${lessonUrl(CHAPTER, LESSON)}?monde=1` });
    await tp.waitForFunction(() => window.__k2?.scene(), null, { timeout: 30000 });
    for (const id of ['panneaux', 'cuisine', 'pompes']) {
      await tp.locator('[data-k2-map]').click();
      await tp.waitForSelector(`[data-k2-map-stop="${id}"]`);
      const open = await tp.locator(`[data-k2-map-stop="${id}"]:not([disabled])`).count();
      if (id === 'panneaux') await w.shot(tp, '70-teacher-map');
      w.check(open === 1, `teacher: the stop « ${id} » is open on his map from the start`);
      if (!open) {
        await tp.locator('[data-k2-map-close]').click();
        continue;
      }
      await tp.locator(`[data-k2-map-stop="${id}"]`).click();
      await tp.waitForFunction((id) => window.__k2.scene() === id, id, { timeout: 30000 });
      await tp.waitForSelector('[data-k2-place] [data-aq-layer="things"]', { state: 'attached', timeout: 30000 });
      await tp.waitForTimeout(1500);
      w.check(true, `teacher: « ${id} » opens straight from the map`);
      await w.shot(tp, `71-teacher-${id}`);
    }
    // a place left by the map says nothing more: its plans die with it (kit2d/dom.js › createTurns)
    const stop = async (id) => {
      await tp.locator('[data-k2-map]').click();
      await tp.locator(`[data-k2-map-stop="${id}"]`).click();
      await tp.waitForFunction((id) => window.__k2.scene() === id, id, { timeout: 30000 });
    };
    await stop('panneaux');
    await tp.waitForTimeout(250);
    await stop('pompes');
    const heard = await tp.evaluate(
      () =>
        new Promise((done) => {
          const said = new Set();
          const t = setInterval(() => said.add(document.querySelector('[data-k2-say-text]')?.textContent ?? ''), 100);
          setTimeout(() => {
            clearInterval(t);
            done([...said].filter(Boolean));
          }, 12000);
        }),
    );
    w.check(
      heard.length > 0 && !heard.some((x) => /couloir du public|sept chiffres|panneaux/i.test(x)),
      `a place left by the map says nothing more (${heard.length} sentences heard in the next one)`,
    );
  }

  // a lesson has ONE world (founder, 2026-12-10): the word of its former world opens NO world — the lesson's home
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
