// THE WALK OF « Le festival de la BD » (`bd-festival`, lesson `oppose-d-une-expression`): played on a running vite of
// this tree, the API doubled in the browser (lib/walk.mjs). Every screen is checked (nothing scrolls or is cut, no text
// under 12 px, no raw formula). The rules of GAME_WORLD.md §0 every 2D lesson keeps: Zéro's card covers no control; no
// voice is cut; a wrong answer is never followed by the right one shown; the map as a teacher (every stop) and as a
// student (the stops reached); the lab opens and closes; the stage start, the check-up's parcel run and the ride (pure
// play) are kit2d's (Ligne Express's); the voice's words light up in the text shown for each line, and no line said has
// timings of another wording. EVERY GESTURE IS WALKED WITH THE REAL MOUSE (`mouseDrag`, page.mouse; the taps with
// page.mouse.click): the copies of pieces laid on the return note and taken off it, the school's bag poured and its
// pieces turned, the loan slip copied into the baskets, the factor's chip on each term (GAME_WORLD.md §0bis).
//   E2E_BASE=http://localhost:5173 node apps/web/e2e/bd-festival.mjs <outDir>   [BD_FROM=<place>] [BD_NOVOICE=1]
import { createWalk, lessonUrl } from './lib/walk.mjs';

const LESSON = 'oppose-d-une-expression';
const CHAPTER = 'nombres_calculs';
const w = createWalk('bd-festival');

// the places' geometry, in the scene's viewBox (gameworld/bdFestival/field.js)
const SRC = { 'src-xp': [750, 520], 'src-xn': [870, 520], 'src-1p': [750, 596], 'src-1n': [870, 596] };
const NOTE_C = [810, 305];
const BAG = [820, 330];
const TABLE_C = [405, 492];
const SLIP = [840, 300];
const BASKET = (i) => [240 + i * 180, 300];
const CHIP = [260, 208];
const TERM = (j) => [440 + j * 124, 208];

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
      const atNow = await page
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
      if (atNow === 'end') break;
      const r = await page.evaluate(() => window.__k2.right());
      if (n === 0) {
        const wrong = r === 0 ? 1 : 0;
        await page.locator(`[data-k2-parcel="${wrong}"]`).click({ force: true });
        await until((i) => document.querySelector(`[data-k2-parcel="${i}"]`)?.classList.contains('is-wrong'), wrong);
        w.check(
          !(await page.locator(`[data-k2-parcel="${r}"]`).getAttribute('class')).includes('is-right'),
          `${where}: after a wrong parcel, the right one is not marked`,
        );
        // the reason of HIS choice is SPOKEN, not only shown (founder, 2026-12-10; SOUND.md §7)
        const said = await page.evaluate(() => window.__k2.voice());
        w.check(
          said.seq.some((id) => /^why-\d+$/.test(id)),
          `${where}: the wrong answer's reason is spoken (${said.seq.join(' ') || 'nothing'})`,
        );
      }
      await page.locator(`[data-k2-parcel="${r}"]`).click({ force: true });
      if (n === 0) {
        // a quick second try: « Trouvé ! On repart. » is said (his gesture may cut the reason, never the lesson)
        const found = await page
          .waitForFunction(() => window.__k2.voice().seq.includes('kit-found'), null, { timeout: 15000 })
          .then(
            () => true,
            () => false,
          );
        w.check(found, `${where}: the right answer after a wrong one is spoken (« Trouvé ! On repart. »)`);
      }
      await until((i) => window.__k2.right() !== i, r, 20000);
      n += 1;
    }
    w.check(n >= 1, `${where}: ${n} questions caught on parcels`);
  };

  const FROM = process.env.BD_FROM ?? '';
  const NOVOICE = Boolean(process.env.BD_NOVOICE);
  const ORDER = ['', 'retour', 'commande', 'stands', 'rush', 'teacher'];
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
  /** Waits until the place's state passes `fn(s, arg)` (a pure function, sent as its source). */
  const placeState = (fn, arg, timeout = 30000) =>
    page.waitForFunction(
      ([src, a]) => {
        const s = document.querySelector('[data-k2-place]')?.bdState?.();
        // eslint-disable-next-line no-new-func
        return s ? new Function('s', 'a', `return (${src})(s, a)`)(s, a) : false;
      },
      [String(fn), arg],
      { timeout },
    );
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
  const dark = async (where) => {
    const bad = await page.evaluate(() => {
      const lum = (c) => {
        const m = c.match(/[\d.]+/g)?.map(Number);
        if (!m || (m.length > 3 && m[3] < 0.5)) return 1;
        return (0.299 * m[0] + 0.587 * m[1] + 0.114 * m[2]) / 255;
      };
      return [...document.querySelectorAll('.k2-dock, .bd-q, .k2-q, .k2-copy, .bd-plate')]
        .filter((n) => n.offsetParent && lum(getComputedStyle(n).backgroundColor) < 0.5)
        .map((n) => n.className);
    });
    w.check(
      bad.length === 0,
      `${where}: the console and its cards are light${bad.length ? ` (${bad.join(' | ')})` : ''}`,
    );
  };
  /** Zéro stands at his size on the field: as tall as a friend, never tiny. */
  const zeroSize = async (where) => {
    const r = await page.evaluate(() => {
      const z = document.querySelector('[data-k2-place] [data-bd-zero]')?.getBoundingClientRect().height ?? 0;
      const p = document.querySelector('[data-k2-place] [data-bd-person]')?.getBoundingClientRect().height ?? 0;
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
    if (to === 'retour') {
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

  const state = () => page.evaluate(() => document.querySelector('[data-k2-place]')?.bdState?.());

  /** A REAL tap of the mouse on a piece of the place (its box centre). */
  const tapPiece = async (sel) => {
    const n = page.locator(`[data-k2-place] ${sel}`).first();
    await n.waitFor({ state: 'attached', timeout: 30000 });
    const b = await n.boundingBox();
    await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2);
    await page.waitForTimeout(150);
  };
  /** A wrong number typed, HIS number told (the right one not shown), then the right one. */
  const wrongThenRight = async (id, wrong, right, where, hide) => {
    await answer(id, wrong);
    await page.waitForTimeout(400);
    await wrongNotFollowedByRight(where, hide ?? right);
    await answer(id, right);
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
      await page.locator('[data-k2-labhost] [data-wb-close]').click();
      await until(() => !window.__k2.state().lab);
      w.check(true, 'the lab opens and closes');
    }
    await btn('start');
    await page.waitForSelector('[data-k2-card="hook"]', { timeout: 30000 });
    if (!NOVOICE) await textLights('the opening question');
    await w.shot(page, '05-hook');
    await dark('the opening question');
    await btn('hook-yes');
    await until(() => document.querySelector('[data-k2-arrive]')?.textContent, null, 30000);
    w.check(true, 'stage start: the arrival sign before the check-up');
    await w.shot(page, '05b-stage-start');
    await btn('check-start');
    await parcelRun('check-up', '[data-k2-btn="check-go"]');
    await w.shot(page, '06-check-done');
    await btn('check-go');
    await ride('retour');
  } else if (FROM !== 'teacher') await page.evaluate((id) => window.__k2.jump(id), FROM);

  // ── « Le retour »: the return note filled with COPIES until the table is empty ──
  if (from('retour')) {
    await until(() => window.__k2.scene() === 'retour', null, 60000);
    await page.waitForSelector('[data-k2-btn="re-send"]', { timeout: 90000 });
    await placeState((s) => s.table.a === 3 && s.table.b === 5);
    await page.waitForTimeout(400);
    await w.shot(page, '11-retour');
    await noCover('retour');
    await dark('retour');
    await zeroSize('retour');
    await btn('re-send'); // an empty note
    await page.waitForTimeout(300);
    w.check(/bon est vide/.test(await sayText()), 'retour: an empty note is told, nothing sent');
    // HIS note, with the mouse: three red cartons, then five BLUE albums (copies: the tray keeps its pieces)
    for (let k = 0; k < 3; k += 1) {
      await drag(SRC['src-xn'], NOTE_C);
      await placeState((s, n) => s.notes === n, k + 1);
    }
    for (let k = 0; k < 5; k += 1) {
      await drag(SRC['src-1p'], NOTE_C);
      await placeState((s, n) => s.notes === n, k + 4);
    }
    w.check(
      (await page.locator('[data-k2-place] [data-bd-piece="src-1p"]').count()) === 1,
      'retour: the tray keeps its piece — what lands on the note is a copy',
    );
    await w.shot(page, '12-retour-note');
    await btn('re-send');
    await page.waitForTimeout(400);
    w.check(/resterait 10/.test(await sayText()), 'retour: HIS note is told by what it leaves on the table (10)');
    await wrongNotFollowedByRight('retour, the note', '−5');
    await w.shot(page, '13-retour-left');
    // he mends it: a tap takes each blue album off the note, then five red ones
    await placeState((s) => s.table.a === 3, null, 15000);
    for (let k = 0; k < 5; k += 1) {
      await tapPiece('[data-bd-pc="n3"]');
      await placeState((s, n) => s.notes === n, 7 - k);
    }
    for (let k = 0; k < 5; k += 1) {
      await drag(SRC['src-1n'], NOTE_C);
      await placeState((s, n) => s.notes === n, k + 4);
    }
    await btn('re-send');
    await placeState((s) => s.table.a === 0 && s.table.b === 0);
    await w.shot(page, '14-retour-empty');
    await reason('re-dire', true);
    await reason('re-write', true);
    // PRÉVOIR: a wrong note first (a new delivery comes), then the right one
    await page.waitForSelector('[data-k2-btn="re-pred-0-1"]', { timeout: 90000 });
    await w.shot(page, '15-retour-predict');
    await btn('re-pred-0-1');
    await page.waitForTimeout(400);
    await wrongNotFollowedByRight('retour, a prediction', 'vide');
    await btn('re-pred-1-0');
    await reason('re-hugo', true);
    await w.shot(page, '16-retour-hugo');
    await copy('retour', '17-retour-copy');
  }

  // ── « La commande »: the bag poured, every piece of it turned, the table read ──
  if (from('commande')) {
    if (FROM !== 'commande') await ride('commande');
    await until(() => window.__k2.scene() === 'commande', null, 60000);
    await page.waitForSelector('[data-k2-btn="co-tidy"]', { timeout: 90000 });
    await page.waitForTimeout(400);
    await w.shot(page, '21-commande');
    await noCover('commande');
    await dark('commande');
    await btn('co-tidy'); // the bag still beside the table
    await page.waitForTimeout(300);
    w.check(/pose-le d’abord/.test(await sayText()), 'commande: the bag not poured is told');
    await drag(BAG, TABLE_C);
    await placeState((s) => s.bag === null && s.bagPieces.length === 5);
    await w.shot(page, '22-commande-poured');
    // a stock piece tapped: it stays
    await tapPiece('[data-bd-pc="0"]');
    w.check(/au stand/.test(await sayText()), 'commande: a stock piece tapped is told, it stays');
    // HIS turn: only the two cartons
    const bagIdx = (await state()).bagPieces;
    await tapPiece(`[data-bd-pc="${bagIdx[0]}"]`);
    await tapPiece(`[data-bd-pc="${bagIdx[1]}"]`);
    await placeState((s) => s.turned === 2);
    await btn('co-tidy');
    await page.waitForTimeout(300);
    w.check(/2 pièces sur 5/.test(await sayText()), 'commande: HIS turn is told by ITS count (2 of 5)');
    await wrongNotFollowedByRight('commande, the bag', '5x + 1');
    await w.shot(page, '23-commande-notall');
    for (const i of bagIdx.slice(2)) await tapPiece(`[data-bd-pc="${i}"]`);
    await placeState((s) => s.turned === 5);
    await btn('co-tidy');
    await wrongThenRight('co-cartons', 9, 5, 'commande, the cartons');
    await w.shot(page, '24-commande-read');
    await answer('co-albums', 1);
    await reason('co-dire', true);
    // PRÉVOIR: HIS number told (the stock's albums plus the bag's), a new order; then the right number
    await answer('co-pred-0', -2);
    const told = await until(() =>
      /Avec\s[\s\S]{0,60}?2[\s\S]{0,60}?albums/.test(document.querySelector('[data-k2-say-text]')?.textContent ?? ''),
    )
      .then(() => true)
      .catch(() => false);
    w.check(told, `commande: a prediction is told by HIS number (${told ? '−2' : await sayText()})`);
    await wrongNotFollowedByRight('commande, a prediction', 'Bien vu');
    await page.waitForSelector('[data-k2-input="co-pred-1"]', { timeout: 60000 });
    await w.shot(page, '25-commande-predict');
    await answer('co-pred-1', 5);
    await reason('co-hugo', true);
    await copy('commande', '26-commande-copy');
  }

  // ── « Les stands »: the slip copied into three baskets; the factor's chip on each term ──
  if (from('stands')) {
    if (FROM !== 'stands') await ride('stands');
    await until(() => window.__k2.scene() === 'stands', null, 60000);
    await page.waitForSelector('[data-k2-place] [data-bd-piece="slip"]', { state: 'attached', timeout: 90000 });
    await page.waitForTimeout(1500);
    await w.shot(page, '31-stands');
    await noCover('stands');
    await dark('stands');
    for (let i = 0; i < 3; i += 1) {
      await drag(SLIP, BASKET(i));
      await placeState((s, n) => s.baskets === n, i + 1);
    }
    await w.shot(page, '32-stands-baskets');
    await wrongThenRight('st-x', 6, -6, 'stands, the x', '−6');
    await w.shot(page, '33-stands-x');
    await answer('st-n', -15);
    await page.waitForSelector('[data-k2-place] [data-bd-piece="chip"]', { state: 'attached', timeout: 60000 });
    await drag(CHIP, TERM(0));
    await placeState((s) => s.board && s.board.done.length === 1);
    await drag(CHIP, TERM(1));
    await placeState((s) => s.board && s.board.done.length === 2);
    await page.waitForTimeout(600);
    await w.shot(page, '34-stands-board');
    await reason('st-dire', true);
    await answer('st-pred-0', -15);
    await page.waitForTimeout(400);
    await wrongNotFollowedByRight('stands, a prediction', 'Bien vu');
    await page.waitForSelector('[data-k2-input="st-pred-1"]', { timeout: 60000 });
    await answer('st-pred-1', 14);
    await reason('st-hugo', true);
    await w.shot(page, '35-stands-hugo');
    await copy('stands', '36-stands-copy');
  }

  if (from('rush')) {
    if (FROM !== 'rush') await ride('rush');
    await btn('rush-start');
    await parcelRun('the last round', '[data-k2-reasons="rush-sort-0"]');
    await w.shot(page, '60-rush-sort');
    for (let k = 0; k < 4; k += 1) await reason(`rush-sort-${k}`);
    await copy('the last round', '61-rush-copy', 0);
    await until(() => window.__k2.scene() === 'end', null, 60000);
    if (!FROM)
      w.check(await page.locator('[data-k2-end-pair]').count(), 'the end: the opening answer beside the proved one');
    await w.shot(page, '62-end');
    const keys = !FROM || FROM === 'retour' ? await page.locator('[data-k2-end-key]').count() : 0;
    for (let k = 0; k < keys; k += 1) {
      await page.locator('[data-k2-end-key]').nth(k).click();
      await page.waitForSelector('[data-bd-lab-x]', { timeout: 15000 });
      await page.locator('[data-bd-lab-x]').fill(String([5, -2, -4][k]));
      await page.locator('[data-bd-lab-x]').press('Enter'); // the bench judges a number when he stops
      await page.waitForTimeout(250);
      await w.shot(page, `63-fiche-lab-${k}`);
      // the bench moved by hand: the note's grip, the bag poured on the table, the factor slid under zero
      const said = () => page.locator('[data-bd-lab-out]').innerText();
      const before = await said();
      const grip = await page
        .locator(`[data-kb-scene] [data-drag="${['c', 'bag', 'k'][k]}"]`)
        .first()
        .boundingBox();
      const [gx, gy] = [grip.x + grip.width / 2, grip.y + grip.height / 2];
      await page.mouse.move(gx, gy);
      await page.mouse.down();
      await page.mouse.move(gx + [-90, -110, 0][k], gy + [0, 190, 140][k], { steps: 8 });
      await page.mouse.up();
      await page.waitForTimeout(200);
      w.check((await said()) !== before, `the bench ${k + 1}: the scene answers his hand`);
      await w.shot(page, `64-fiche-lab-${k}-moved`);
      if (k === 1) {
        // a press turns the bag's cartons over: the line under the scene says which sign is left
        const turned = await said();
        await page.locator('[data-kb-scene] [data-press="turn:tc"]').first().click();
        w.check((await said()) !== turned, 'the bench 2: a press on the bag’s cartons turns them over');
      }
      // the trap, shown: the scene says why it does not hold
      await page.locator('[data-kb-case]', { hasText: 'le piège' }).click();
      await page.waitForTimeout(200);
      w.check(
        /pas|n’a pas changé|reste/.test(await said()),
        `the bench ${k + 1}: the trap is shown with its reason (${(await said()).split('\n')[0]})`,
      );
      await w.shot(page, `65-fiche-lab-${k}-trap`);
      await page.keyboard.press('Escape');
      await page.waitForTimeout(300);
    }
    if (!FROM || FROM === 'retour') w.check(keys === 3, `the end: the three windows open with their bench (${keys})`);
  }

  if (FROM !== 'teacher' && !NOVOICE) {
    await noCut('the whole lesson');
    const v = await page.evaluate(() => window.__k2.voice());
    w.check(
      v.unread.length === 0,
      `voice: every line said had its text on screen to light up (${v.unread.join(' ') || 'all'})`,
    );
    w.check(v.stale.length === 0, `voice: no stale clip (${v.stale.join(' ') || 'none'})`);
    // what a card showed with no line (a sentence built on his numbers may; a FIXED one must not — SOUND.md §7)
    console.log(`voice: ${v.misses.length} card texts without a line${v.misses.map((t) => `\n  « ${t} »`).join('')}`);
    console.log(`voice: ${v.untimed?.length ?? '?'} lines without timings: ${(v.untimed ?? []).join(' ')}`);
  }

  // ── a TEACHER opens each stage straight from the map (lessonEntry.teacherInWorld), with the real button ──
  {
    const { page: tp } = await w.teacher({ uid: 9601, lessonId: LESSON, url: `${lessonUrl(CHAPTER, LESSON)}?monde=1` });
    await tp.waitForFunction(() => window.__k2?.scene(), null, { timeout: 30000 });
    for (const id of ['retour', 'commande', 'stands']) {
      await tp.locator('[data-k2-map]').click();
      await tp.waitForSelector(`[data-k2-map-stop="${id}"]`);
      const open = await tp.locator(`[data-k2-map-stop="${id}"]:not([disabled])`).count();
      if (id === 'retour') await w.shot(tp, '70-teacher-map');
      w.check(open === 1, `teacher: the stop « ${id} » is open on his map from the start`);
      if (!open) {
        await tp.locator('[data-k2-map-close]').click();
        continue;
      }
      await tp.locator(`[data-k2-map-stop="${id}"]`).click();
      await tp.waitForFunction((id) => window.__k2.scene() === id, id, { timeout: 30000 });
      await tp.waitForSelector('[data-k2-place] [data-bd-layer="things"]', { state: 'attached', timeout: 30000 });
      await tp.waitForTimeout(1500);
      w.check(true, `teacher: « ${id} » opens straight from the map`);
      await w.shot(tp, `71-teacher-${id}`);
    }
  }

  // a lesson has ONE world (founder, 2026-12-10): the word of a former world opens NO world — the lesson's home
  for (const word of ['reglable', 'dalles']) {
    await page.goto(`${lessonUrl(CHAPTER, LESSON)}?monde=${word}`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(4000);
    const there = await page.evaluate(() => ({
      world: Boolean(window.__k2) || Boolean(document.querySelector('[data-gameworld]')),
      body: document.body.innerText.length,
    }));
    w.check(!there.world && there.body > 0, `?monde=${word} opens no former world: the lesson’s home`);
    // the home is not a world: a plain picture, its own walk (`lesson-doors.mjs`) checks that screen
    if (process.argv[2]) await page.screenshot({ path: `${process.argv[2]}/90-no-former-world-${word}.png` });
  }
});
