// THE WALK OF « Le cadre extensible » (`cake-frame`, lesson `double-distributivite`): played on a running vite of this
// tree, the API doubled in the browser (lib/walk.mjs). Every screen is checked (nothing scrolls or is cut, no text under
// 12 px, no raw formula). The rules of GAME_WORLD.md §0 every 2D lesson keeps: Zéro's card covers no control; no voice
// is cut; a wrong answer is never followed by the right one shown; the map as a teacher (every stop) and as a student
// (the stops reached); the lab opens and closes; the stage start, the check-up's parcel run and the ride (pure play) are
// kit2d's (Ligne Express's); the voice's words light up in the text shown for each line, and no line said has timings
// of another wording. EVERY GESTURE IS WALKED WITH THE REAL MOUSE (`mouseDrag`, page.mouse): the knife on each joint,
// the four cards laid (one first on a wrong piece), the strip of 1 cut and thrown, the measuring frame's corner set to a
// value (GAME_WORLD.md §0bis).
//   E2E_BASE=http://localhost:5173 node apps/web/e2e/cake-frame.mjs <outDir>   [CK_FROM=<place>] [CK_NOVOICE=1]
import { createWalk, lessonUrl } from './lib/walk.mjs';

const LESSON = 'double-distributivite';
const CHAPTER = 'nombres_calculs';
const w = createWalk('cake-frame');

// the places' geometry, in the scene's viewBox (gameworld/cakeFrame/field.js)
const KNIFE = [800, 600];
const JOINT = { v: [390, 320], h: [315, 410] }; // the frame (x + 3) by (x + 2)
const PIECE = { TL: [270, 290], TR: [443, 290], BL: [270, 448], BR: [443, 448] }; // once cut twice (8 px gaps)
const CARD_TO = { 'x²': 'TL', '3x': 'TR', '2x': 'BL', 6: 'BR' };
const CARD = (i) => [800, 200 + i * 78];
const STRIP_LINE = [330, 200]; // the frame (x + 4) by x, one from the top
const STRIP = [330, 169];
const BIN = [800, 470];
const HANDLE = (v, p, q) => [150 + (v + p) * 20, 160 + (v + q) * 20];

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

  const FROM = process.env.CK_FROM ?? '';
  const NOVOICE = Boolean(process.env.CK_NOVOICE);
  const ORDER = ['', 'gateau', 'cadre', 'controle', 'rush', 'teacher'];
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
        const s = document.querySelector('[data-k2-place]')?.ckState?.();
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
      return [...document.querySelectorAll('.k2-dock, .ck-q, .k2-q, .k2-copy, .ck-plate')]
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
      const z = document.querySelector('[data-k2-place] [data-ck-zero]')?.getBoundingClientRect().height ?? 0;
      const p = document.querySelector('[data-k2-place] [data-ck-person]')?.getBoundingClientRect().height ?? 0;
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
    if (to === 'gateau') {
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

  const state = () => page.evaluate(() => document.querySelector('[data-k2-place]')?.ckState?.());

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
    await ride('gateau');
  } else if (FROM !== 'teacher') await page.evaluate((id) => window.__k2.jump(id), FROM);

  // ── « Le gâteau »: the knife on HIS joint, the strips written, the other joint, the four cards laid ──
  if (from('gateau')) {
    await until(() => window.__k2.scene() === 'gateau', null, 60000);
    await page.waitForSelector('[data-k2-place] [data-ck-piece="knife"]', { state: 'attached', timeout: 90000 });
    await page.waitForTimeout(400);
    await w.shot(page, '11-gateau');
    await noCover('gateau');
    await dark('gateau');
    await zeroSize('gateau');
    // HIS first cut: the vertical joint
    await drag(KNIFE, JOINT.v);
    await placeState((s) => s.cut.v && s.first === 'v');
    await w.shot(page, '12-gateau-strips');
    await reason('ga-strips', true);
    // the other joint
    await page.waitForSelector('[data-k2-place] [data-ck-piece="knife"]', { state: 'attached', timeout: 90000 });
    await drag(KNIFE, JOINT.h);
    await placeState((s) => s.cut.h && Array.isArray(s.cards));
    await page.waitForTimeout(400);
    await w.shot(page, '13-gateau-cards');
    // a card on the wrong piece: told by the piece's sides, it glides back
    const cards = (await state()).cards;
    const at = (c) => CARD(cards.findIndex((x) => x.id === c.id));
    const x2 = cards.find((c) => c.text === 'x²');
    await drag(at(x2), PIECE.BR);
    await page.waitForTimeout(400);
    w.check(/n’y va pas/.test(await sayText()), 'gateau: a card on the wrong piece is told, it glides back');
    w.check(!(await state()).cards.find((c) => c.id === x2.id).on, 'gateau: the wrong card is not laid');
    await w.shot(page, '14-gateau-card-wrong');
    for (const c of cards) {
      await drag(at(c), PIECE[CARD_TO[c.text]]);
      await placeState((s, id) => s.cards.find((x) => x.id === id).on, c.id);
    }
    await w.shot(page, '15-gateau-named');
    await wrongThenRight('ga-a1', 6, 5, 'gateau, the x');
    await answer('ga-a0', 6);
    // the whole cake read: the chain of equalities stays inside Zéro's card (founder, 2026-12-11)
    await until(() => /le gâteau fait/.test(document.querySelector('[data-k2-say-text]')?.textContent ?? ''));
    await w.shot(page, '15b-gateau-read');
    await reason('ga-dire', true);
    // PRÉVOIR: HIS number told, a new frame; then the right number
    await answer('ga-pred-0', 4);
    await page.waitForTimeout(400);
    w.check(/4x/.test(await sayText()), 'gateau: a prediction is told by HIS number (4x)');
    await wrongNotFollowedByRight('gateau, a prediction', 'Bien vu');
    await page.waitForSelector('[data-k2-input="ga-pred-1"]', { timeout: 60000 });
    await w.shot(page, '16-gateau-predict');
    await answer('ga-pred-1', 7);
    await reason('ga-hugo', true);
    await w.shot(page, '17-gateau-hugo');
    await copy('gateau', '18-gateau-copy', 2);
  }

  // ── « Le cadre »: the strip of 1 cut off and thrown, what stays read ──
  if (from('cadre')) {
    if (FROM !== 'cadre') await ride('cadre');
    await until(() => window.__k2.scene() === 'cadre', null, 60000);
    await page.waitForSelector('[data-k2-place] [data-ck-piece="knife"]', { state: 'attached', timeout: 90000 });
    await page.waitForTimeout(400);
    await w.shot(page, '21-cadre');
    await noCover('cadre');
    await dark('cadre');
    await drag(KNIFE, STRIP_LINE);
    await placeState((s) => s.cut);
    await page.waitForSelector('[data-k2-place] [data-ck-piece="strip"]', { state: 'attached', timeout: 30000 });
    await w.shot(page, '22-cadre-strip');
    await drag(STRIP, BIN);
    await placeState((s) => s.gone);
    await w.shot(page, '23-cadre-thrown');
    await wrongThenRight('ca-a1', 5, 3, 'cadre, the x');
    await wrongThenRight('ca-a0', 4, -4, 'cadre, the number', '−4');
    await reason('ca-dire', true);
    await answer('ca-pred-0', 10);
    await page.waitForTimeout(400);
    w.check(/10/.test(await sayText()), 'cadre: a prediction is told by HIS number (10)');
    await wrongNotFollowedByRight('cadre, a prediction', 'Bien vu');
    await page.waitForSelector('[data-k2-input="ca-pred-1"]', { timeout: 60000 });
    await w.shot(page, '24-cadre-predict');
    await answer('ca-pred-1', -12);
    await reason('ca-hugo', true);
    await copy('cadre', '25-cadre-copy');
  }

  // ── « Le contrôle »: the measuring frame set to HIS value, its squares and Léo's formula typed ──
  if (from('controle')) {
    if (FROM !== 'controle') await ride('controle');
    await until(() => window.__k2.scene() === 'controle', null, 60000);
    await page.waitForSelector('[data-k2-btn="co-1-set"]', { timeout: 90000 });
    await page.waitForTimeout(400);
    await w.shot(page, '31-controle');
    await noCover('controle');
    await dark('controle');
    await btn('co-1-set'); // the frame not moved
    await page.waitForTimeout(300);
    w.check(/n’a pas bougé/.test(await sayText()), 'controle: a frame not set is told');
    await drag(HANDLE(4, 3, -2), HANDLE(10, 3, -2));
    await placeState((s) => s.set && s.v === 10);
    await w.shot(page, '32-controle-set');
    await btn('co-1-set');
    await wrongThenRight('co-1-area', 21, 104, 'controle, the squares');
    await answer('co-1-form', 104);
    await page.waitForSelector('[data-k2-btn="co-2-set"]', { timeout: 90000 });
    await drag(HANDLE(4, 5, -1), HANDLE(6, 5, -1));
    await placeState((s) => s.set && s.v === 6);
    await btn('co-2-set');
    await answer('co-2-area', 55);
    await answer('co-2-form', 65);
    await w.shot(page, '33-controle-disagree');
    await reason('co-verdict', true);
    await reason('co-dire', true);
    await reason('co-hugo', true);
    await w.shot(page, '34-controle-hugo');
    await copy('controle', '35-controle-copy');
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
    const keys = !FROM || FROM === 'gateau' ? await page.locator('[data-k2-end-key]').count() : 0;
    for (let k = 0; k < keys; k += 1) {
      await page.locator('[data-k2-end-key]').nth(k).click();
      await page.waitForSelector('[data-ck-lab-x]', { timeout: 15000 });
      const kind = await page.locator('[data-ck-lab]').getAttribute('data-ck-lab');
      await page
        .locator('[data-ck-lab-x]')
        .fill(String({ 'quatre-produits': 5, preuve: 4, signes: -3, controle: 7 }[kind]));
      await page.locator('[data-ck-lab-x]').press('Enter'); // the bench judges a number when he stops
      await page.waitForTimeout(250);
      await w.shot(page, `63-fiche-lab-${k}`);
      // the bench moved by hand: the frame stretched, the knife on a joint, a side shortened, the frame's corner slid
      const said = () => page.locator('[data-ck-lab-out]').innerText();
      // what the bench shows: its formula and its lines (a gesture may change only the formula)
      const shown = () => page.locator('[data-ck-lab]').innerText();
      const before = await shown();
      if (kind === 'preuve') await page.locator('[data-kb-scene] [data-press="cut:v"]').first().click();
      else {
        const id = { 'quatre-produits': 'p', signes: 'q', controle: 'x' }[kind];
        const grip = await page.locator(`[data-kb-scene] [data-drag="${id}"]`).first().boundingBox();
        const [gx, gy] = [grip.x + grip.width / 2, grip.y + grip.height / 2];
        const [dx, dy] = { 'quatre-produits': [-40, 0], signes: [0, -60], controle: [-45, 0] }[kind];
        await page.mouse.move(gx, gy);
        await page.mouse.down();
        await page.mouse.move(gx + dx, gy + dy, { steps: 8 });
        await page.mouse.up();
      }
      await page.waitForTimeout(200);
      w.check((await shown()) !== before, `the bench « ${kind} »: the scene answers his hand`);
      await w.shot(page, `64-fiche-lab-${k}-moved`);
      // the trap, shown: the scene says why it does not hold
      await page.locator('[data-kb-case]', { hasText: 'le piège' }).click();
      await page.waitForTimeout(200);
      w.check(
        /manque|ne multiplie plus|ce n’est pas|ne prouve rien/.test(await said()),
        `the bench « ${kind} »: the trap is shown with its reason (${(await said()).split('\n')[0]})`,
      );
      await w.shot(page, `65-fiche-lab-${k}-trap`);
      await page.keyboard.press('Escape');
      await page.waitForTimeout(300);
    }
    if (!FROM || FROM === 'gateau') w.check(keys === 4, `the end: the four windows open with their bench (${keys})`);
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
    for (const id of ['gateau', 'cadre', 'controle']) {
      await tp.locator('[data-k2-map]').click();
      await tp.waitForSelector(`[data-k2-map-stop="${id}"]`);
      const open = await tp.locator(`[data-k2-map-stop="${id}"]:not([disabled])`).count();
      if (id === 'gateau') await w.shot(tp, '70-teacher-map');
      w.check(open === 1, `teacher: the stop « ${id} » is open on his map from the start`);
      if (!open) {
        await tp.locator('[data-k2-map-close]').click();
        continue;
      }
      await tp.locator(`[data-k2-map-stop="${id}"]`).click();
      await tp.waitForFunction((id) => window.__k2.scene() === id, id, { timeout: 30000 });
      await tp.waitForSelector('[data-k2-place] [data-ck-layer="things"]', { state: 'attached', timeout: 30000 });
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
