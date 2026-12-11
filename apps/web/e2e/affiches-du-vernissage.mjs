// THE WALK OF « Les affiches du vernissage » (`affiches-du-vernissage`, lesson `pourcentage-d-evolution`): played on a running vite of this tree, the API doubled in the
// browser (lib/walk.mjs). Every screen is checked (nothing scrolls or is cut, no text under 12 px, no raw formula). The
// rules of GAME_WORLD.md §0 every 2D lesson keeps: Zéro's card covers no control; no voice is cut; a wrong answer is
// never followed by the right one shown; the map as a teacher (every stop) and as a student (the stops reached); the lab
// opens and closes; the stage start, the check-up's parcel run and the ride (pure play) are kit2d's (Ligne Express's);
// the voice's words light up in the text shown for each line, and no line said has timings of another wording.
// EVERY GESTURE IS WALKED WITH THE REAL MOUSE AT LEAST ONCE (`mouseDrag`, page.mouse — never only a test handle: the
// owner could not move the hauban's pieces while a handle laid them, green; GAME_WORLD.md §0bis).
// The three places: « La salle de repro » (a COPY of the photo then copies of its bands dragged onto the tray, the
// wall of prints — an orthonormal graph —, the multiplier typed), « La papeterie » (the pieces of the discount dragged
// back into the club's cash box), « Le grand traceur » (copies of the zoom cards into the job sheet, a copy of the
// removed band laid on the added one, the single multiplier, the starting value). Then the last round, the fiche's
// labs and a TEACHER's session that opens each stage from the map. `AV_FROM=repro|papeterie|traceur|rush|teacher`
// starts the walk there (a dev shortcut); `AV_NOVOICE=1` skips the checks that need the recorded voice.
//   E2E_BASE=http://localhost:5173 node apps/web/e2e/affiches-du-vernissage.mjs <outDir>
import { createWalk, lessonUrl } from './lib/walk.mjs';

const LESSON = 'pourcentage-d-evolution';
const CHAPTER = 'organisation_gestion_donnees_fonctions';
const w = createWalk('affiches-du-vernissage');

await w.run(async () => {
  /**
   * `lessons/lessonIndex.generated.json` (a shared generated file: `npm run generate:lesson-index`, the main session's)
   * names each lesson's world. While it still says `tunable-world` for this lesson, the walk serves the page the same
   * index with THIS lesson's world set as its pack says — nothing on disk changes. Once the index is generated again
   * the pattern no longer matches and this does nothing.
   */
  let patched = false;
  const indexAsThePackSays = async (pg) => {
    await pg.route('**/lessonIndex.generated.json*', async (route) => {
      const res = await route.fetch();
      const body = await res.text();
      const fixed = body.replace(
        new RegExp(`(${LESSON}[^}]*?)tunable-world`),
        (m, head) => `${head}affiches-du-vernissage`,
      );
      patched = patched || fixed !== body;
      await route.fulfill({ response: res, body: fixed });
    });
  };
  const open = async (make, uid) => {
    const s = await make({ uid, lessonId: LESSON, url: lessonUrl(CHAPTER, LESSON) });
    await indexAsThePackSays(s.page);
    await s.page.goto(`${lessonUrl(CHAPTER, LESSON)}?monde=1`, { waitUntil: 'domcontentloaded' });
    return s;
  };
  const { page } = await open(w.student, 9600);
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

  const FROM = process.env.AV_FROM ?? '';
  const VOICE = !process.env.AV_NOVOICE;
  const ORDER = ['', 'repro', 'papeterie', 'traceur', 'rush', 'teacher'];
  const from = (id) => ORDER.indexOf(FROM) <= ORDER.indexOf(id);
  const btn = async (id) => {
    const b = page.locator(`[data-k2-btn="${id}"]:not([disabled])`).first();
    await b.waitFor({ timeout: 60000 });
    await b.click();
  };
  const type = async (id, v) => {
    const f = page.locator(`[data-k2-input="${id}"]:not([disabled])`).first();
    await f.waitFor({ timeout: 60000 });
    await f.fill(String(v).replace('.', ','));
  };
  /** A number typed in its field, then « Valider ». */
  const answer = async (id, v) => {
    await type(id, v);
    await btn(`${id}-ok`);
  };
  const frNum = (v) => String(v).replace('.', ',');
  /** A wrong number: it stays in its field, marked; the right one is nowhere in what Zéro says. */
  const wrongThen = async (id, wrong, right, where) => {
    await answer(id, wrong);
    await page.waitForTimeout(350);
    const text = await sayText();
    const re = new RegExp(`(^|[^\\d,])${frNum(right).replace(',', '[,.]')}(?![\\d,])`);
    w.check(
      !re.test(text),
      `${where}: after ${frNum(wrong)}, the right one (${frNum(right)}) is not said — « ${text.slice(0, 70)}… »`,
    );
    return text;
  };
  const reason = async (id, wrongFirst = false) => {
    await page.waitForSelector(`[data-k2-reasons="${id}"]`, { timeout: 60000 });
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
      w.check(!/is-right|is-ok/.test(cls), `${id}: after a wrong reason, the right one is not marked`);
      await w.shot(page, `r-${id}-wrong`);
    }
    await page.evaluate((id) => document.querySelector(`[data-k2-reasons="${id}"]`).k2Right.click(), id);
  };
  const estimate = async () => {
    await page.waitForSelector('[data-k2-estimate] [data-k2-btn]', { timeout: 60000 });
    await page.locator('[data-k2-estimate] [data-k2-btn]').first().click();
  };
  const state = () =>
    page.evaluate(() => document.querySelector('[data-k2-place]:not([data-k2-place="rush-copy"])')?.avState?.());
  const untilState = (fn, timeout = 60000) =>
    page.waitForFunction(
      (src) => {
        const s = document.querySelector('[data-k2-place]:not([data-k2-place="rush-copy"])')?.avState?.();
        return s && new Function('s', `return (${src})(s)`)(s);
      },
      fn.toString(),
      { timeout },
    );
  /** A point of the place's scene (its SVG units) → the screen. */
  const at = (x, y) =>
    page.evaluate(
      ([x, y]) => {
        const svg = document.querySelector('[data-av-main]').ownerSVGElement;
        const p = svg.createSVGPoint();
        p.x = x;
        p.y = y;
        const q = p.matrixTransform(svg.getScreenCTM());
        return [q.x, q.y];
      },
      [x, y],
    );
  const drag = async (a, b) => {
    await mouseDrag(await at(...a), await at(...b));
    await page.waitForTimeout(250);
  };
  const click = async (a) => {
    const [x, y] = await at(...a);
    await page.mouse.click(x, y);
    await page.waitForTimeout(200);
  };
  /** A ride: PURE PLAY — no question on the road; full speed, then the arrival sign and the place. */
  const ride = async (to) => {
    await until(() => window.__k2.scene() === 'ride', null, 60000);
    const plan = await page.evaluate(() => window.__k2.ride());
    w.check(
      plan?.calcs === undefined && (await page.locator('[data-k2-ride-calc], [data-k2-input^="ride"]').count()) === 0,
      `ride to ${to}: pure play, no calculation on the road`,
    );
    if (to === 'repro') {
      await page.waitForTimeout(2000);
      await w.shot(page, '10-ride');
    }
    await page.evaluate(() => window.__k2.boost(4));
    await until(() => document.querySelector('[data-k2-arrive]')?.textContent, null, 120000);
    const sign = await page.locator('[data-k2-arrive]').innerText();
    w.check(
      /⚡\s*\d+\s*\/\s*\d+/.test(sign),
      `ride to ${to}: the arrival sign counts his haul (${sign.replace(/\s+/g, ' ')})`,
    );
    if (to !== 'rush') await until((id) => window.__k2.scene() === id, to, 60000);
  };
  /** Reach a place: by its ride when the walk is whole, by a jump when it starts there. */
  const reach = async (id) => {
    if (FROM === id) {
      await until(() => window.__k2?.scene());
      await page.evaluate((id) => window.__k2.jump(id), id);
      await until((id) => window.__k2.scene() === id, id);
    } else await ride(id);
    await page.waitForSelector('[data-k2-place] [data-av-main]', { timeout: 30000 });
  };
  /**
   * The brevet copy: first a wrong number on purpose (marked, never replaced), then the right fill; then the window —
   * `readKey`: its idea is read by itself, its ⏸ shows, its words light up as said.
   */
  const copy = async (where, shotName, thenWindow = true, readKey = null) => {
    await page.waitForSelector('[data-k2-copy]', { timeout: 60000 });
    const right = await page.evaluate(() => window.__k2.holes());
    w.check(right.length >= 3, `${where}: the copy has holes to fill (${right.length})`);
    const fill = async (wrong) => {
      const inputs = page.locator('[data-k2-copy] [data-k2-hole]');
      let k = 0;
      for (const r of right) {
        if (/^[\d,.]+$/.test(r)) {
          await inputs.nth(k).fill(wrong && k === 0 ? String(Number(r.replace(',', '.')) + 1).replace('.', ',') : r);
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
    const first = page.locator('[data-k2-copy] [data-k2-hole]').first();
    w.check(
      (await first.evaluate((n) => n.classList.contains('is-no'))) && (await first.inputValue()) !== right[0],
      `${where}: a wrong hole is marked and keeps HIS number`,
    );
    await w.shot(page, shotName);
    await noCover(`${where} copy`);
    await fill(false);
    await btn('copy-check');
    if (thenWindow) {
      await page.waitForSelector('[data-k2-btn="understood"]', { timeout: 40000 });
      if (readKey && VOICE) {
        await until(() => window.__k2.voice().state === 'speaking', null, 15000);
        await until(() => window.__k2.voice().now !== null, null, 8000);
        const lit = await page.evaluate(
          () => document.querySelector('[data-k2-read] .k2-w.is-now')?.closest('[data-k2-read]')?.dataset.k2Read,
        );
        w.check(
          (lit ?? '').split(' ').includes(`win-${readKey}-idea`),
          `window ${readKey}: the idea's words light up as they are said (${lit})`,
        );
      }
      await page.waitForTimeout(500);
      await w.shot(page, `${shotName}-window`);
      await btn('understood');
    }
  };

  if (from('')) {
    await until(() => window.__k2?.scene());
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
      await page.locator('[data-k2-labhost] [data-wb-close]').click();
      await until(() => !window.__k2.state().lab);
      w.check(true, 'the lab opens and closes');
    }
    // the opening question (its words light up), by instinct: « 20 €, comme avant » — never judged
    await btn('start');
    await page.waitForSelector('[data-k2-card="hook"]');
    if (VOICE) await textLights('the opening question');
    await w.shot(page, '05-hook');
    await btn('hook-same');
    await until(() => document.querySelector('[data-k2-arrive]')?.textContent, null, 30000);
    w.check(
      (await page.locator('[data-k2-arrive]').innerText()).trim().length > 3,
      'stage start: the arrival sign before the check-up',
    );
    await w.shot(page, '05b-stage-start');
    await btn('check-start');
    await parcelRun('check-up', '[data-k2-btn="check-go"]');
    await w.shot(page, '06-check-report');
    await btn('check-go');
  }

  // ── « La salle de repro »: the template built with COPIES, the wall of prints, the multiplier typed ──
  if (from('repro')) {
    await reach('repro');
    await untilState((s) => s.live);
    await page.waitForTimeout(600);
    await w.shot(page, '11-repro');
    await noCover('repro');
    // « Lancer » on an empty tray: refused, by what is on the tray
    await btn('re-launch');
    await page.waitForTimeout(300);
    w.check(/vide/.test(await sayText()), 'repro: an empty tray is refused (« vide »)');
    // the REAL mouse: a COPY of the photo to the tray — the original stays on the mat
    await drag([285, 185], [300, 395]);
    w.check((await state()).whole, 'repro: the photo dragged with the mouse lays a copy on the tray');
    w.check((await page.locator('[data-av-photo]').count()) === 1, 'repro: the original photo stays on the mat');
    // three bands dragged (one too many), the launch refused by HIS template, never the right count said
    for (const x of [487, 440, 400]) await drag([x, 185], [560, 395]);
    w.check((await state()).bands === 3, 'repro: three copies of a band dragged with the mouse');
    await w.shot(page, '12-repro-three-bands');
    await btn('re-launch');
    await page.waitForTimeout(300);
    w.check(
      /130/.test(await sayText()) && !/120/.test(await sayText()),
      'repro: a template of 130 % is told as HIS, not the right one',
    );
    // an added band dragged away with the mouse
    await drag([60 + 450 + 45 * 2.5, 395], [700, 250]);
    w.check((await state()).bands === 2, 'repro: an added band dragged off the tray leaves it');
    await btn('re-launch');
    await untilState((s) => s.printed);
    await page.waitForTimeout(1200);
    await w.shot(page, '13-repro-printed');
    await wrongThen('re-cm', 70, 60, 'repro, the copy’s width');
    await answer('re-cm', 60);
    await reason('re-dire', true);
    // the second order (40 cm, +30 %): by clicks (the click does the gesture too)
    await untilState((s) => s.live && s.photo === 40 && !s.whole);
    await click([285, 185]);
    for (let k = 0; k < 3; k += 1) await click([285, 185]);
    w.check(
      (await state()).whole && (await state()).bands === 3,
      'repro: a click lays the copy, then bands (mouse-only student)',
    );
    await btn('re-launch');
    await untilState((s) => s.printed);
    await wrongThen('re-coef', 0.3, 1.3, 'repro, the multiplier of +30 %');
    await w.shot(page, '14-repro-coef-wrong');
    await answer('re-coef', 1.3);
    // the wall of prints: ORTHONORMAL (one px per cm across and up)
    await page.waitForSelector('[data-av-graph]', { timeout: 40000 });
    const unit = await page.evaluate(() => {
      const t = [...document.querySelectorAll('[data-av-graph] .k2-tick')].map((n) => [
        n.textContent,
        Number(n.getAttribute('x')),
        Number(n.getAttribute('y')),
      ]);
      const low = Math.max(...t.map((u) => u[2]));
      const xs = t.filter(([s, , y]) => s !== '0' && y === low).map((u) => u[1]);
      const ys = t.filter(([, , y]) => y !== low).map((u) => u[2]);
      return [xs[1] - xs[0], ys[0] - ys[1]];
    });
    w.check(
      Math.abs(unit[0] - unit[1]) < 0.5,
      `repro: the wall's graph is orthonormal (${unit[0]} px across, ${unit[1]} up)`,
    );
    await page.waitForSelector('[data-k2-input="re-wall1"]', { timeout: 40000 });
    await w.shot(page, '15-repro-wall');
    await noCover('repro, the wall');
    await wrongThen('re-wall1', 50, 36, 'repro, the wall');
    await answer('re-wall1', 36);
    await answer('re-wall2', 48);
    await page.waitForSelector('[data-k2-reasons="re-line"]', { timeout: 40000 });
    await w.shot(page, '16-repro-line');
    await reason('re-line');
    // prévoir: the copier prints at HIS multiplier; a new order is dealt
    await estimate();
    await wrongThen('re-pred', 1.8, 1.08, 'repro, the prediction');
    // read before the shot: a shot that also checks the return (E2E_RESUME) lasts long enough for the next order
    w.check((await state()).runK === 180, 'repro: the copier printed at HIS multiplier (180 % of the photo)');
    await w.shot(page, '17-repro-predict-wrong');
    await page.waitForTimeout(3200);
    const o = await state();
    w.check(o.runK === null && o.t !== 8, `repro: after a wrong prediction a NEW order is dealt (+${o.t} %)`);
    await answer('re-pred', (100 + o.t) / 100);
    await page.waitForTimeout(400);
    await w.shot(page, '18-repro-predict-right');
    await wrongThen('re-rev', 13, 26, 'repro, the reverse');
    await answer('re-rev', 26);
    await page.waitForSelector('[data-k2-reasons="re-trap"]', { timeout: 40000 });
    await w.shot(page, '19-repro-trap');
    await reason('re-trap');
    await page.waitForSelector('[data-k2-reasons="re-jade"]', { timeout: 40000 });
    await w.shot(page, '19b-repro-jade');
    await reason('re-jade');
    await wrongThen('re-jade-fix', 1.5, 1.05, 'repro, Jade’s slip');
    await answer('re-jade-fix', 1.05);
    await copy('repro', '20-repro-copy', true, 'hausse');
  }

  // ── « La papeterie »: the pieces of the discount go back into the club's cash box ──
  if (from('papeterie')) {
    await reach('papeterie');
    await untilState((s) => s.live);
    await page.waitForTimeout(600);
    await w.shot(page, '21-papeterie');
    await noCover('papeterie');
    // the REAL mouse: a coin from the counter into the cash box
    await drag([190 + 31 + 9 * 62, 340], [200, 600]);
    w.check((await state()).back === 1, 'papeterie: a coin dragged with the mouse goes back into the cash box');
    for (let k = 0; k < 6; k += 1) await click([190 + 31, 340]);
    w.check((await state()).back === 7, 'papeterie: a click sends a coin back too');
    await w.shot(page, '22-papeterie-seven-back');
    await btn('pa-pay');
    await page.waitForTimeout(300);
    w.check(
      /laissé la remise/.test(await sayText()),
      'papeterie: leaving the discount on the counter is told by HIS counter',
    );
    // coins dragged OUT of the cash box with the mouse, then by clicks
    await drag([80, 564], [500, 340]);
    w.check((await state()).back === 6, 'papeterie: a coin dragged out of the cash box goes back on the counter');
    for (let k = 0; k < 3; k += 1) await click([80, 564]);
    await btn('pa-pay');
    await untilState((s) => s.paid);
    await page.waitForTimeout(500);
    await w.shot(page, '23-papeterie-paid');
    await wrongThen('pa-sum20', 6, 14, 'papeterie, the sum paid');
    await answer('pa-sum20', 14);
    await untilState((s) => s.live && s.price === 50);
    for (let k = 0; k < 2; k += 1) await click([190 + 31, 340]);
    await w.shot(page, '24-papeterie-frame');
    await btn('pa-pay');
    await answer('pa-sum50', 40);
    await reason('pa-dire', true);
    await estimate();
    await wrongThen('pa-pred', 0.25, 0.75, 'papeterie, the prediction');
    await w.shot(page, '25-papeterie-ticket-wrong');
    await page.waitForTimeout(3200);
    const o = await state();
    w.check(o.runK === null && o.t !== 25, `papeterie: after a wrong ticket a NEW article is dealt (−${o.t} %)`);
    await answer('pa-pred', (100 - o.t) / 100);
    await page.waitForTimeout(400);
    await w.shot(page, '26-papeterie-ticket-right');
    await wrongThen('pa-rev', 3, 15, 'papeterie, the reverse');
    await wrongThen('pa-rev', 85, 15, 'papeterie, the reverse (what remains)');
    await answer('pa-rev', 15);
    await page.waitForSelector('[data-k2-reasons="pa-trap"]', { timeout: 40000 });
    await w.shot(page, '27-papeterie-trap');
    await reason('pa-trap');
    await page.waitForSelector('[data-k2-reasons="pa-malik"]', { timeout: 40000 });
    await reason('pa-malik');
    await wrongThen('pa-malik-fix', 0.2, 0.8, 'papeterie, Malik’s ticket');
    await w.shot(page, '28-papeterie-malik');
    await answer('pa-malik-fix', 0.8);
    await copy('papeterie', '29-papeterie-copy', true, 'baisse');
  }

  // ── « Le grand traceur »: two zooms in a row are ONE multiplication ──
  if (from('traceur')) {
    const cardX = (k) => 386 + k * 62; // +10 +20 +25 +50 −20 −25 −50
    const SLOT = [
      [115, 612],
      [255, 612],
    ];
    await reach('traceur');
    await untilState((s) => s.cards);
    await page.waitForTimeout(600);
    await w.shot(page, '31-traceur');
    await noCover('traceur');
    await btn('tr-launch');
    await page.waitForTimeout(300);
    w.check(/chaque case/.test(await sayText()), 'traceur: the plotter waits for a card on each slot');
    // the REAL mouse: COPIES of the cards into the slots — the deck stays whole
    await drag([cardX(4), 612], SLOT[0]);
    await drag([cardX(1), 612], SLOT[1]);
    w.check(
      JSON.stringify((await state()).slots) === '[-20,20]',
      'traceur: two cards dragged with the mouse into the slots',
    );
    w.check((await page.locator('[data-av-card]').count()) === 7, 'traceur: the deck stays whole (copies are dragged)');
    await btn('tr-launch');
    await page.waitForTimeout(300);
    w.check(/d’abord/.test(await sayText()), 'traceur: the cards in the wrong order are not Nour’s job');
    // a card dragged from one slot onto the other: they swap
    await drag(SLOT[0], SLOT[1]);
    w.check(
      JSON.stringify((await state()).slots) === '[20,-20]',
      'traceur: a card dragged onto the other slot swaps them',
    );
    await btn('tr-launch');
    await untilState((s) => s.ran && s.overlay === 'ask');
    await page.waitForTimeout(500);
    await w.shot(page, '32-traceur-ran');
    // BUILD THE PROOF: a copy of the removed band (red) dragged onto the added band (green) — it sticks out
    await drag([50 + 108 * 4, 383], [50 + 110 * 4, 283]);
    w.check(
      (await state()).overlay === 'done',
      'traceur: a copy of the red band dragged with the mouse onto the green one',
    );
    w.check(
      (await page.locator('[data-av-removed]').count()) === 1 && (await page.locator('[data-av-out]').count()) === 1,
      'traceur: the removed band stays in place, its copy sticks out of the added band',
    );
    await page.waitForSelector('[data-k2-input="tr-end"]', { timeout: 40000 });
    await w.shot(page, '33-traceur-overlay');
    await wrongThen('tr-end', 50, 48, 'traceur, the width after the two zooms');
    await answer('tr-end', 48);
    // the pair that comes back: +20 % / −20 % first (it does not), then +25 % / −20 %
    await untilState((s) => s.cards && s.slots[0] === null);
    await click([cardX(1), 612]);
    await click([cardX(4), 612]);
    await btn('tr-launch2');
    await page.waitForTimeout(300);
    w.check(
      /96/.test(await sayText()) && !/25/.test(await sayText()),
      'traceur: a pair that does not come back is told by where IT ends',
    );
    await w.shot(page, '34-traceur-pair-wrong');
    await click(SLOT[0]);
    await click([cardX(2), 612]);
    w.check(
      JSON.stringify((await state()).slots) === '[25,-20]',
      'traceur: a click takes a card back, a click lays another',
    );
    await btn('tr-launch2');
    await page.waitForTimeout(500);
    await w.shot(page, '35-traceur-pair-right');
    await reason('tr-dire', true);
    await wrongThen('tr-one', 1, 0.96, 'traceur, the single multiplier');
    await answer('tr-one', 0.96);
    await wrongThen('tr-pct', 96, 4, 'traceur, the percentage');
    await w.shot(page, '36-traceur-pct-wrong');
    await answer('tr-pct', 4);
    await estimate();
    await wrongThen('tr-pred', 1.2, 1.21, 'traceur, the prediction');
    await w.shot(page, '37-traceur-predict-wrong');
    await page.waitForTimeout(3200);
    const j = (await state()).slots;
    w.check(
      !(await state()).ran && JSON.stringify(j) !== '[10,10]',
      `traceur: after a wrong prediction a NEW job is dealt (${j})`,
    );
    const chain = (100 + j[0]) * (100 + j[1]);
    await answer('tr-pred', chain / 10000);
    await page.waitForTimeout(400);
    await w.shot(page, '38-traceur-predict-right');
    // its percentage: the direction picked, the value typed — the wrong direction first
    await page.waitForSelector('[data-k2-btn="tr-up"]', { timeout: 40000 });
    const rate = Math.abs(chain - 10000) / 100;
    await btn(chain > 10000 ? 'tr-down' : 'tr-up');
    await wrongThen('tr-pct2', rate, 'xx', 'traceur, the direction of the evolution');
    await w.shot(page, '39-traceur-direction');
    await btn(chain > 10000 ? 'tr-up' : 'tr-down');
    await answer('tr-pct2', rate);
    // the STARTING value: a frame of 60 cm at +25 %
    await untilState((s) => s.mode === 'frame');
    await page.waitForSelector('[data-k2-input="tr-rev"]', { timeout: 40000 });
    await w.shot(page, '40-traceur-frame');
    await wrongThen('tr-rev', 45, 48, 'traceur, the starting value');
    await w.shot(page, '41-traceur-frame-short');
    await answer('tr-rev', 48);
    await page.waitForTimeout(150);
    await w.shot(page, '42-traceur-frame-fits');
    await page.waitForSelector('[data-k2-reasons="tr-trap"]', { timeout: 40000 });
    await reason('tr-trap');
    await page.waitForSelector('[data-k2-reasons="tr-theo"]', { timeout: 40000 });
    await w.shot(page, '43-traceur-theo');
    await reason('tr-theo');
    await wrongThen('tr-theo-fix', 1.05, 1.035, 'traceur, Théo’s sheet');
    await answer('tr-theo-fix', 1.035);
    await copy('traceur', '44-traceur-copy', true, 'suite');
    // the second window (the percentage read in a multiplier) follows the first
    await page.waitForTimeout(900);
    await w.shot(page, '45-traceur-window-taux');
    await btn('understood');
  }

  // ── the last round: on the road, the sort, the opening problem written ──
  if (from('rush')) {
    if (FROM === 'rush') {
      await until(() => window.__k2?.scene());
      await page.evaluate(() => window.__k2.rideTo('rush'));
    }
    await ride('rush');
    await btn('rush-start');
    await parcelRun('the last round', '[data-k2-reasons="rush-sort-0"]');
    await w.shot(page, '50-rush-sort');
    for (let k = 0; k < 4; k += 1) await reason(`rush-sort-${k}`, k === 0);
    await copy('the last round', '51-rush-copy', false);
    await until(() => window.__k2.scene() === 'end', null, 60000);
    // (a walk started mid-way never answered the opening question: nothing to pair)
    if (!FROM)
      w.check(await page.locator('[data-k2-end-pair]').count(), 'the end: the opening answer beside the proved one');
    await w.shot(page, '52-end');
    // the fiche's benches (owner, 2026-12-11): each window's own objects, moved by hand and typed
    const benchText = () =>
      page.evaluate(() =>
        ['[data-kb-formula]', '[data-kb-scene]', '[data-kb-say]']
          .map((q) => document.querySelector(q).textContent)
          .join(),
      );
    const pull = async (sel, dx) => {
      const b = await page.locator(sel).first().boundingBox();
      const [x, y] = [b.x + b.width / 2, b.y + b.height / 2];
      await page.mouse.move(x, y);
      await page.mouse.down();
      await page.mouse.move(x + dx, y, { steps: 8 });
      await page.mouse.up();
    };
    const BENCHES = [
      [
        'line',
        [
          ['pulling the evolution', () => pull('[data-drag="t"]', 49)],
          // the photo is already 40 cm: the evolution typed makes the poster of 50 cm
          [
            'typing the evolution, 25 %',
            () => page.fill('[data-av-lab-t]', '25').then(() => page.press('[data-av-lab-t]', 'Enter')),
          ],
        ],
      ],
      [
        'line',
        [
          ['pulling the discount', () => pull('[data-drag="t"]', 39)],
          [
            'typing the price',
            () => page.fill('[data-av-lab-x]', '50').then(() => page.press('[data-av-lab-x]', 'Enter')),
          ],
          [
            'typing the discount, −20 %',
            () => page.fill('[data-av-lab-t]', '-20').then(() => page.press('[data-av-lab-t]', 'Enter')),
          ],
        ],
      ],
      [
        'chain',
        [
          ['a first card', () => page.locator('[data-press="card:25"]').click()],
          ['a second card', () => page.locator('[data-press="card:-20"]').click()],
        ],
      ],
      [
        'read',
        [
          ['moving the coefficient', () => pull('[data-drag="k"]', -100)],
          [
            'typing 0,96',
            () => page.fill('[data-av-lab-c]', '0,96').then(() => page.press('[data-av-lab-c]', 'Enter')),
          ],
        ],
      ],
    ];
    for (const [k, [kind, moves]] of BENCHES.entries()) {
      await page.locator('[data-k2-end-key]').nth(k).click();
      await page.waitForSelector(
        `[data-av-lab="${kind}"] [data-kb-scene] [data-drag], [data-av-lab="${kind}"] [data-kb-scene] [data-press]`,
      );
      let was = await benchText();
      for (const [what, move] of moves) {
        await move();
        await page.waitForTimeout(150);
        const now = await benchText();
        w.check(
          now !== was && (await page.locator('[data-av-lab-out] .katex').count()) >= 1,
          `fiche bench ${k}: ${what} changes what it says`,
        );
        was = now;
      }
      w.check(
        (await page.locator('.kb__quest.is-won').count()) === 1,
        `fiche bench ${k}: its challenge is won by his hand`,
      );
      await w.shot(page, `53-fiche-lab-${k}`);
      await page.keyboard.press('Escape');
      await page.waitForTimeout(300);
    }
  }

  await noCut('the whole lesson');
  const v = await page.evaluate(() => window.__k2.voice());
  w.check(
    v.unread.length === 0,
    `voice: every line said had its text on screen to light up (${v.unread.join(' ') || 'all'})`,
  );
  // no STALE clip at all (kit2d/voice.js clipStale): a clip made for another text never plays; make the clips again
  w.check(v.stale.length === 0, `voice: no stale clip (${v.stale.join(' ') || 'none'})`);
  // what a card showed with no line (a sentence built on his numbers may; a FIXED one must not — SOUND.md §7)
  console.log(`voice: ${v.misses.length} card texts without a line${v.misses.map((t) => `\n  « ${t} »`).join('')}`);
  console.log(`voice: ${v.untimed.length} lines without timings: ${v.untimed.join(' ')}`);

  // ── a TEACHER opens each stage straight from the map (lessonEntry.teacherInWorld), with the real button ──
  if (from('teacher')) {
    const { page: tp } = await open(w.teacher, 9601);
    await tp.waitForFunction(() => window.__k2?.scene(), null, { timeout: 30000 });
    for (const id of ['repro', 'papeterie', 'traceur']) {
      await tp.locator('[data-k2-map]').click();
      await tp.waitForSelector(`[data-k2-map-stop="${id}"]`);
      const open = await tp.locator(`[data-k2-map-stop="${id}"]:not([disabled])`).count();
      if (id === 'repro') await w.shot(tp, '70-teacher-map');
      w.check(open === 1, `teacher: the stop « ${id} » is open on his map from the start`);
      if (!open) {
        await tp.locator('[data-k2-map-close]').click();
        continue;
      }
      await tp.locator(`[data-k2-map-stop="${id}"]`).click();
      await tp.waitForFunction((id) => window.__k2.scene() === id, id, { timeout: 30000 });
      await tp.waitForSelector('[data-k2-place] [data-av-main]', { timeout: 30000 });
      await tp.waitForTimeout(1500);
      w.check(true, `teacher: « ${id} » opens straight from the map, without playing`);
      await w.shot(tp, `71-teacher-${id}`);
    }
  }

  if (patched)
    console.log(
      'NOTE: lessonIndex.generated.json still names tunable-world for this lesson — the walk served it patched; run `npm run generate:lesson-index`.',
    );
  // a lesson has ONE world (founder, 2026-12-10): the word of a former world opens NO world — the lesson's home
  for (const word of ['reglable']) {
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
