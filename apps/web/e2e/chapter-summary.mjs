// « LA RUE DU CHAPITRE » — the student's « Résumé du chapitre » (owner, 2026-12-10; REVISION_PAGE.md §5): opened from
// the chapter's screen, a shop per lesson, an idea opened in place (its method put back in order, its doors), the game
// « Trouve les intrus », the full-screen key, the printed sheet, the doors to the lessons; then its two other doors —
// the end of « Vers le brevet » and « Je m'entraîne ». The server is doubled in the browser.
//   E2E_BASE=http://localhost:<port> E2E_SIZE=1366x768 node apps/web/e2e/chapter-summary.mjs <outDir> \
//     [--unit=<unit>] [--chapter=<chapter>] [--brevet=<its « Vers le brevet » lesson, or none>] [--short]
// `--short`: the street, its ideas, the game and the paper only (the look at another chapter).
import { BASE, createWalk } from './lib/walk.mjs';

const arg = (name, dflt) => process.argv.find((a) => a.startsWith(`--${name}=`))?.split('=')[1] ?? dflt;
const UNIT = arg('unit', 'fonctions-lineaires-et-affines');
const CHAPTER = arg('chapter', 'organisation_gestion_donnees_fonctions');
const BREVET = arg('brevet', UNIT === 'fonctions-lineaires-et-affines' ? 'vers-le-brevet-fonctions-lineaires-et-affines' : 'none');
const SHORT = process.argv.includes('--short');
const unitUrl = `${BASE}/courses/college/3e/${CHAPTER}/units/${UNIT}`;
// HIS trays, for the default chapter: the first idea of « Fonction linéaire » known, a card of its third to see again
const SEEDED = UNIT === 'fonctions-lineaires-et-affines';
const SEED = SEEDED
  ? {
      'sa:revision:fonction-lineaire:deck': {
        known: ['reconnaitre:0', 'reconnaitre:1', 'reconnaitre:2', 'reconnaitre:3', 'representer:0'],
        again: ['coefficient:1'],
      },
    }
  : {};

// the multiples chapter's words are the pilot's own: on its street they are at home
const w = createWalk('chapter-summary', { pilot: UNIT === 'multiples-et-diviseurs' });
await w.run(async () => {
  const { page } = await w.student({ uid: 9573, lessonId: 'fonction-lineaire', url: unitUrl, seed: SEED });
  const railShown = () =>
    page.evaluate(() => {
      const rail = document.querySelector('.sa-workspace-sidebar');
      return Boolean(rail) && getComputedStyle(rail).display !== 'none' && rail.getBoundingClientRect().width > 40;
    });
  const noScroll = () => page.evaluate(() => document.documentElement.scrollHeight <= window.innerHeight + 1);
  const snap = async (name, opts = {}) => {
    await w.shot(page, name, { exit: ['[data-street-back]'], ...opts });
    await page.screenshot({ path: `${w.out}/${name}.png` });
  };
  const say = () => page.locator('[data-street-say]').innerText();

  // ── 1. from the chapter's screen to its street ──
  await page.waitForSelector('[data-unit-summary-link]');
  await page.click('[data-unit-summary-link]');
  await page.waitForSelector('[data-chapter-street][data-street-ready="1"]');
  await page.waitForTimeout(1500);
  w.expect((await railShown()) && (await noScroll()), 'the street lies beside the nav bar and does not scroll');
  const shops = await page.$$eval('[data-street-shop]', (els) =>
    els.map((el) => ({
      id: el.dataset.streetShop,
      kind: el.dataset.shopKind,
      title: el.querySelector('.hb-st-sign b')?.innerText.trim(),
      windows: el.querySelectorAll('[data-street-window]').length,
    })),
  );
  console.log('   shops:', shops.map((s) => `${s.id} (${s.kind}, ${s.windows})`).join(' · '));
  w.expect(shops.length >= 2, `a shop per lesson (${shops.length})`);
  w.expect(shops.every((s) => s.title && s.title.length > 3), 'every shop’s sign shows its lesson’s title');
  const clipped = await page.$$eval('.hb-st-sign b', (els) =>
    els.filter((el) => el.scrollHeight > el.clientHeight + 1 || parseFloat(getComputedStyle(el).fontSize) < 13).map((el) => el.innerText.trim()),
  );
  w.expect(clipped.length === 0, `every sign holds its whole title, 13 px at least${clipped.length ? ` — ${clipped.join(' | ')}` : ''}`);
  w.expect(shops.filter((s) => s.kind === 'open').every((s) => s.windows > 0), 'every open shop shows its ideas in windows');
  const shut = shops.filter((s) => s.kind === 'soon' || s.kind === 'hidden').length;
  w.expect((await page.locator('[data-street-shutter]').count()) === shut, `a lesson to come or hidden is a shutter down (${shut})`);
  await snap('street');

  if (SEEDED) {
    const states = await page.$$eval('[data-street-window^="fonction-lineaire:"]', (els) => els.map((el) => el.dataset.ideaState).join(''));
    w.expect(states === 'kuau', `his trays border the windows: « Je sais », not yet, « À revoir » (${states})`);
    const today = await page.getAttribute('[data-street-today]', 'href');
    w.expect(today === '/espace/revision/fonction-lineaire?arret=3', `« Aujourd’hui » opens the cards of the idea to see again (${today})`);
  }

  // ── 2. an idea opened in place: its method put back in order, its doors ──
  const windows = await page.$$eval('[data-street-window]', (els) => els.map((el) => el.dataset.streetWindow));
  let method = false;
  for (const win of windows) {
    await page.click(`[data-street-window="${win}"]`);
    await page.waitForSelector('[data-street-panel]');
    if (win === windows[0]) await snap('idea', { exit: ['[data-street-close]'] });
    if ((await page.locator('[data-method-step]').count()) >= 3) {
      method = true;
      break;
    }
    await page.keyboard.press('Escape');
    await page.waitForTimeout(200);
  }
  // a method is a game only when its sentence is made of real steps (street.js › methodSteps): the default chapter has
  // three; another may have none (« Trigonométrie » on 2026-12-10), its ideas then show the brevet sentence whole
  if (SEEDED) w.expect(method, 'an idea of the chapter has a method of three steps or more to put back in order');
  else if (!method) console.log('   (no method game in this chapter: every idea shows its brevet sentence whole)');
  if (method) {
    const shopId = (await page.getAttribute('[data-street-panel]', 'data-street-panel')).split(':')[0];
    await snap('idea-method', { exit: ['[data-street-close]'] });
    const order = await page.$$eval('[data-method-step]', (els) => els.map((el) => Number(el.dataset.methodStep)));
    w.expect(order.some((n, k) => n !== k), `its steps are dealt out of order (${order.join()})`);
    await page.click(`[data-method-step="${order.find((n) => n !== 0)}"]`);
    await page.waitForTimeout(300);
    const line = await page.locator('.hb-st-mline').innerText();
    w.expect(/Pas encore/.test(line), `a step clicked too early gets its reason (« ${line} »)`);
    w.expect((await page.locator('.hb-st-placed').count()) === 0, '…and places nothing: the right one is not shown');
    await snap('idea-method-wrong', { exit: ['[data-street-close]'] });
    for (let k = 0; k < order.length; k++) {
      await page.click(`[data-method-step="${k}"]`);
      await page.waitForTimeout(250);
    }
    w.expect((await page.getAttribute('[data-street-method]', 'data-street-method')) === 'done', 'the method in order is done');
    await snap('idea-method-done', { exit: ['[data-street-close]'] });
    const doors = await page.$$eval('[data-street-door]', (els) => Object.fromEntries(els.map((el) => [el.dataset.streetDoor, el.getAttribute('href')])));
    console.log('   doors:', JSON.stringify(doors));
    w.expect(Boolean(doors.cartes?.startsWith(`/espace/revision/${shopId}`)), '« Ses cartes » opens its lesson’s deck');
    w.expect(/\?outil=labo$/.test(doors.labo ?? ''), '« Mon labo » opens its lesson’s lab');
    w.expect(/\?monde=1$/.test(doors.jeu ?? ''), '« Le jeu » opens its lesson’s game');
    if (doors.entrainement) w.expect(/\?outil=entrainement$/.test(doors.entrainement), '« Espace brevet » opens its lesson’s brevet space');
  }
  await page.keyboard.press('Escape');
  await page.waitForTimeout(300);
  w.expect((await page.locator('[data-street-panel]').count()) === 0, 'Échap closes the idea');

  // ── 3. « Trouve les intrus » ──
  if (await page.locator('[data-street-game]').count()) {
    await page.click('[data-street-game]');
    await page.waitForTimeout(500);
    const hosts = await page.$$eval('[data-street-shop]:not(.hb-st-dim)', (els) => els.map((el) => el.dataset.streetShop));
    let reasons = 0;
    // the walk does not know where the intruders are: it clicks the windows in order, and plays again (a new deal)
    // until one click was wrong — with two shops of two ideas, every intruder may sit first
    for (let round = 0; round < 6; round++) {
      if (round > 0) {
        if (reasons > 0) break;
        await page.click('[data-street-replay]');
        await page.waitForTimeout(400);
      }
      for (const host of hosts) {
        const wins = await page.$$eval(`[data-street-shop="${host}"] [data-street-window]`, (els) => els.map((e) => e.dataset.streetWindow));
        for (const win of wins) {
          await page.click(`[data-street-window="${win}"]`);
          await page.waitForTimeout(350);
          if (await page.locator(`[data-street-window="${win}"].hb-st-found`).count()) break;
          if (/Elle est bien d’ici/.test(await say())) {
            reasons += 1;
            if (reasons === 1) await snap('game-wrong');
          }
        }
      }
    }
    w.expect(reasons > 0, `a window clicked wrongly gets ITS reason, never the intruder (${reasons} times)`);
    w.expect((await page.locator('[data-street-replay]').count()) === 1, 'every intruder found: the game is won, « Rejouer » deals anew');
    await snap('game-won');
    await page.click('[data-street-stop]');
    await page.waitForTimeout(300);
  } else console.log('   (no intruder game: fewer than two shops with two ideas)');

  // ── 4. the full screen, only on its key ──
  await page.click('[data-game-full-toggle]');
  await page.waitForTimeout(600);
  w.expect(!(await railShown()), 'the full-screen key hides the nav bar');
  await snap('full');
  await page.click('[data-game-full-toggle]');
  await page.waitForTimeout(400);
  w.expect(await railShown(), '…and gives it back');

  // ── 5. the printed sheet: the tables, alone on paper ──
  w.expect((await page.locator('[data-unit-summary].rv--paper').count()) === 1, 'the tables are in the page for the paper');
  w.expect(!(await page.locator('[data-unit-summary]').isVisible()), '…and not on screen');
  await page.emulateMedia({ media: 'print' });
  await page.waitForTimeout(300);
  w.expect(await page.locator('[data-unit-summary]').isVisible(), 'on paper the tables print');
  w.expect(!(await page.locator('[data-chapter-street]').isVisible()), '…and the street does not');
  await page.screenshot({ path: `${w.out}/print.png`, fullPage: true });
  await page.emulateMedia({ media: 'screen' });
  if (SHORT) return;

  // ── 6. the doors to the lessons ──
  const first = shops.find((s) => s.kind === 'open');
  const href = await page.getAttribute(`[data-street-lesson="${first.id}"]`, 'href');
  w.expect(Boolean(href?.includes(`/${first.id}`)), `a shop’s door opens its lesson (${href})`);
  if (SEEDED) {
    await page.click('[data-street-window="fonction-lineaire:2"]');
    await page.waitForSelector('[data-street-door="cartes"]');
    await page.click('[data-street-door="cartes"]');
    await page.waitForSelector('[data-revision-deck]');
    const at = await page.getAttribute('[data-revision-deck]', 'data-deck-at');
    w.expect(Boolean(at?.startsWith('coefficient:')), `« Ses cartes » opens the deck on that idea’s stop (${at})`);
    await page.goBack();
    await page.waitForSelector('[data-chapter-street][data-street-ready="1"]');
  }
  await page.click(`[data-street-lesson="${first.id}"]`);
  await page.waitForSelector('[data-lesson-home-enter]');
  w.expect(true, 'the door lands on the lesson’s home');

  // ── 7. the street's two other doors ──
  await page.goto(`${BASE}/espace/entrainement`);
  await page.waitForSelector('[data-hub-stand="summary"]');
  const train = await page.getAttribute('[data-hub-stand="summary"]', 'href');
  w.expect(/^\/espace\/revision\/unite\//.test(train ?? ''), `« Je m’entraîne » has the summary of a chapter (${train})`);
  await page.waitForTimeout(1500);
  await page.screenshot({ path: `${w.out}/train.png` });
  await page.click('[data-hub-stand="summary"]');
  await page.waitForSelector('[data-chapter-street]');
  w.expect(true, '…and it opens its street');

  if (BREVET !== 'none') {
    await page.goto(`${BASE}/courses/college/3e/${CHAPTER}/${BREVET}?etape=3`);
    await page.waitForSelector('.vb-quiz', { timeout: 20000 });
    for (let q = 0; q < 40; q += 1) {
      if (!(await page.locator('.vb-quiz').count())) break;
      await page.locator('.vb-quiz .vb-choice').first().click();
      await page.waitForTimeout(250);
      await page.click('.vb-actions .vb-key');
      await page.waitForTimeout(250);
    }
    await page.waitForSelector('[data-vb-summary]', { timeout: 20000 });
    await page.screenshot({ path: `${w.out}/brevet-end.png` });
    await page.click('[data-vb-summary]');
    await page.waitForSelector('[data-chapter-street]');
    w.expect(true, 'the end of « Vers le brevet » opens the chapter’s street');
  }
});
